import { join } from 'node:path'
import { app, globalShortcut, nativeTheme, net, screen, type Display } from 'electron'
import { defaultHotkey, formatAccelerator } from '@shared/accelerator'
import { resolveLocale, textsFor, type Texts } from '@shared/i18n'
import { defaultSettings, mergeAppearance, parseSettings } from '@shared/settings'
import type {
  Appearance,
  CreateShieldResult,
  HotkeyChangeResult,
  LanguagePreference,
  LicenseActionResult,
  Locale,
  OsFocusResult,
  OsFocusStatus,
  OverlayState,
  Rect,
  Settings,
  SettingsSnapshot
} from '@shared/types'
import { installAppMenu } from './app-menu'
import { HotkeyManager } from './hotkey-manager'
import { JsonStore } from './json-store'
import { readLicenseConfig } from './license/config'
import { isDevPro } from './license/dev-flags'
import { LemonSqueezyClient } from './license/lemon-squeezy'
import { LicenseService, parseLicenseRecord } from './license/license-service'
import { Notifier } from './notifications'
import { platform } from './platform'
import { ShieldStore } from './shield-store'
import { AppTray } from './tray'
import { BlurManager } from './windows/blur-manager'
import { OverlayManager } from './windows/overlay-manager'
import { SettingsWindow } from './windows/settings-window'

const LICENSE_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000

/** Ejer appens tilstand. Vinduer, tray og IPC læser og ændrer den kun herigennem. */
export class Controller {
  private readonly settingsStore: JsonStore<Settings>
  private settings: Settings
  private locale: Locale
  private readonly shields = new ShieldStore()
  private displays: Display[] = []
  private editing = false
  private visible = true
  private quitting = false
  private osFocus: OsFocusStatus = 'unsupported'

  private readonly hotkey: HotkeyManager
  private readonly license: LicenseService
  private readonly notifier = new Notifier(() => this.settings.silentMode)
  private readonly blur = new BlurManager(platform)
  readonly overlays = new OverlayManager(
    platform,
    (id) => this.overlayState(id),
    () => this.setEditing(false)
  )
  readonly settingsWindow: SettingsWindow
  private readonly tray: AppTray

  constructor() {
    const userData = app.getPath('userData')
    const defaults = defaultSettings(defaultHotkey(platform.id))
    this.settingsStore = new JsonStore(join(userData, 'settings.json'), (raw) =>
      parseSettings(raw, defaults)
    )
    this.settings = this.settingsStore.load()
    this.locale = this.localeFor(this.settings.language)
    installAppMenu(this.texts)

    this.license = new LicenseService({
      config: readLicenseConfig(
        import.meta.env.MAIN_VITE_LEMONSQUEEZY_STORE_ID,
        import.meta.env.MAIN_VITE_LEMONSQUEEZY_PRODUCT_ID
      ),
      client: new LemonSqueezyClient((url, init) => net.fetch(url, init)),
      store: new JsonStore(join(userData, 'license.json'), parseLicenseRecord),
      devPro: isDevPro(),
      platform: platform.id,
      onChange: () => this.refresh()
    })
    this.hotkey = new HotkeyManager(globalShortcut, this.settings.hotkey, () => this.toggleEdit())
    this.settingsWindow = new SettingsWindow({
      onFocus: () => void this.refreshOsFocus(),
      onInactive: () => this.captureHotkey(false)
    })
    this.tray = new AppTray(platform.trayIcon, {
      edit: () => this.setEditing(true),
      toggle: () => this.toggleVisible(),
      clear: () => this.clearShields(),
      settings: () => this.openSettings(),
      quit: () => app.quit()
    })
  }

  start(): void {
    this.syncDisplays()
    screen.on('display-added', () => this.syncDisplays())
    screen.on('display-removed', () => this.syncDisplays())
    screen.on('display-metrics-changed', () => this.syncDisplays())
    nativeTheme.on('updated', () => this.refresh())

    if (!this.hotkey.activate()) {
      this.notifier.show(
        this.texts.notifications.hotkeyConflictTitle,
        this.texts.notifications.hotkeyConflictBody(this.hotkeyLabel)
      )
    }
    this.refresh()

    void this.license.revalidate(true)
    setInterval(() => {
      void this.license.revalidate()
      // Opdaterer også planen, når offline-perioden udløber.
      this.refresh()
    }, LICENSE_CHECK_INTERVAL_MS)
  }

  /** Vinduerne nedlægges samlet, så ingen sen opdatering rammer et lukket vindue. */
  stop(): void {
    this.quitting = true
    globalShortcut.unregisterAll()
    this.overlays.destroy()
    this.blur.sync([])
  }

  // Redigering og synlighed

  toggleEdit(): void {
    this.setEditing(!this.editing)
  }

  setEditing(editing: boolean): void {
    if (editing === this.editing) return
    this.editing = editing
    if (editing) {
      this.visible = true
      // Global, så Esc også virker, hvis fokus ligger på en anden skærm eller app.
      globalShortcut.register('Escape', () => this.setEditing(false))
    } else {
      globalShortcut.unregister('Escape')
    }
    this.refresh()
    if (editing) this.overlays.focusActive()
  }

  toggleVisible(): void {
    this.visible = this.editing ? false : !this.visible
    if (this.editing) this.setEditing(false)
    else this.refresh()
  }

  clearShields(): void {
    this.shields.clear()
    this.refresh()
  }

  // Skjolde

  createShield(displayId: number, rect: Rect): CreateShieldResult {
    const display = this.displays.find((d) => d.id === displayId)
    if (!display || !this.editing) return 'invalid'
    const result = this.shields.create(
      displayId,
      rect,
      display.bounds,
      this.license.plan,
      this.displayIds
    )
    if (result === 'ok') this.refresh()
    return result
  }

  updateShield(displayId: number, id: string, rect: Rect): void {
    const display = this.displays.find((d) => d.id === displayId)
    if (!display || !this.editing) return
    if (this.shields.update(displayId, id, rect, display.bounds)) this.refreshOverlays()
  }

  removeShield(displayId: number, id: string): void {
    if (!this.editing) return
    this.shields.remove(displayId, id)
    this.refresh()
  }

  // Indstillinger

  openSettings(): void {
    // Overlayet ligger over alt andet i redigering og ville dække vinduet.
    this.setEditing(false)
    this.hotkey.activate()
    this.settingsWindow.open(this.texts.settings.windowTitle)
    this.refresh()
  }

  /** Gemmer valget og opdaterer menuer og åbne vinduer med det samme. */
  setLanguage(language: LanguagePreference): void {
    this.locale = this.localeFor(language)
    installAppMenu(this.texts)
    this.saveSettings({ language })
  }

  setAppearance(patch: Partial<Appearance>): void {
    const next = mergeAppearance(this.settings.appearance, patch)
    if (this.license.plan !== 'pro') next.customLabel = this.settings.appearance.customLabel
    this.saveSettings({ appearance: next })
  }

  setHotkey(accelerator: string): HotkeyChangeResult {
    const result = this.hotkey.change(accelerator)
    if (result === 'ok') this.saveSettings({ hotkey: accelerator })
    else this.refresh()
    return result
  }

  captureHotkey(active: boolean): void {
    if (this.quitting) return
    this.hotkey.setCapturing(active)
    // Under optagelse er genvejen frigivet med vilje, og det skal ikke vises som en konflikt.
    if (!active) this.refresh()
  }

  async setSilentMode(enabled: boolean): Promise<OsFocusResult> {
    this.saveSettings({ silentMode: enabled })
    return platform.focus.setEnabled(enabled)
  }

  openOsFocusSettings(): Promise<void> {
    return platform.focus.openSystemSettings()
  }

  activateLicense(key: string): Promise<LicenseActionResult> {
    return this.license.activate(key)
  }

  deactivateLicense(): Promise<LicenseActionResult> {
    return this.license.deactivate()
  }

  // Udledt tilstand

  overlayState(displayId: number): OverlayState {
    const { appearance } = this.settings
    const nativeFallback = appearance.style === 'native' && !platform.nativeBlurSupport().supported
    const pro = this.license.plan === 'pro'
    const customLabel = pro ? appearance.customLabel.trim() : ''
    return {
      locale: this.locale,
      editing: this.editing,
      visible: this.visible,
      shields: this.shields.list(displayId),
      effectiveStyle: nativeFallback ? 'solid' : appearance.style,
      nativeFallback,
      tintColor: appearance.tintColor,
      tintStrength: appearance.tintStrength,
      label: appearance.showLabel ? customLabel || this.texts.shield.defaultLabel : null,
      plan: this.license.plan,
      canAddShield: this.shields.canAdd(this.license.plan, this.displayIds),
      hotkeyLabel: this.hotkeyLabel
    }
  }

  snapshot(): SettingsSnapshot {
    return {
      locale: this.locale,
      settings: this.settings,
      hotkey: this.hotkey.status,
      hotkeyLabel: this.hotkeyLabel,
      license: this.license.view,
      platform: platform.id,
      nativeBlur: platform.nativeBlurSupport(),
      osFocus: this.osFocus,
      version: app.getVersion()
    }
  }

  private get texts(): Texts {
    return textsFor(this.locale)
  }

  private localeFor(language: LanguagePreference): Locale {
    return resolveLocale(language, app.getPreferredSystemLanguages()[0])
  }

  private get hotkeyLabel(): string {
    return formatAccelerator(this.hotkey.status.accelerator, platform.id)
  }

  private get displayIds(): number[] {
    return this.displays.map((d) => d.id)
  }

  private saveSettings(patch: Partial<Settings>): void {
    this.settings = { ...this.settings, ...patch }
    this.settingsStore.save(this.settings)
    this.refresh()
  }

  private async refreshOsFocus(): Promise<void> {
    this.osFocus = await platform.focus.getStatus()
    this.settingsWindow.send(this.snapshot())
  }

  private syncDisplays(): void {
    if (this.quitting) return
    this.displays = screen.getAllDisplays()
    for (const display of this.displays) this.shields.fitTo(display.id, display.bounds)
    this.overlays.syncDisplays(this.displays)
    this.refresh()
  }

  private refresh(): void {
    if (this.quitting) return
    this.refreshOverlays()
    this.tray.update(this.texts, {
      hasShields: this.shields.count(this.displayIds) > 0,
      hotkey: this.hotkey.status.registered ? this.hotkey.status.accelerator : null
    })
    this.settingsWindow.send(this.snapshot())
  }

  private refreshOverlays(): void {
    // Sløringen skal ligge klar, før overlayet holder op med at tegne en dækkende flade.
    const native =
      this.settings.appearance.style === 'native' && platform.nativeBlurSupport().supported
    const targets =
      native && this.visible
        ? this.displays.flatMap(({ id, bounds }) =>
            this.shields.list(id).map((s) => ({
              id: s.id,
              bounds: {
                x: bounds.x + s.x,
                y: bounds.y + s.y,
                width: s.width,
                height: s.height
              }
            }))
          )
        : []
    if (native) {
      const created = this.blur.sync(targets)
      this.overlays.refresh()
      if (created) this.overlays.raise()
    } else {
      this.overlays.refresh()
      this.blur.sync([])
    }
  }
}
