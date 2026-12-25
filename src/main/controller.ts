import { join } from 'node:path'
import { app, clipboard, globalShortcut, nativeTheme, net, screen, shell, type Display } from 'electron'
import { acceleratorKeys, defaultHotkey, formatAccelerator } from '@shared/accelerator'
import { resolveLocale, textsFor, type Texts } from '@shared/i18n'
import { allowedPatch, appearanceForPlan, PLAN_RULES } from '@shared/plans'
import { defaultSettings, mergeAppearance, parseSettings } from '@shared/settings'
import type {
  Appearance,
  CreateShieldResult,
  HotkeyChangeResult,
  LanguagePreference,
  LicenseActionResult,
  LoginItemStatus,
  Locale,
  OnboardingState,
  OsFocusResult,
  OsFocusStatus,
  OverlayState,
  ProfileResult,
  Rect,
  Settings,
  SettingsSnapshot
} from '@shared/types'
import { installAppMenu } from './app-menu'
import { log } from './diagnostics/logger'
import { buildReport } from './diagnostics/report'
import { HotkeyManager } from './hotkey-manager'
import { JsonStore } from './json-store'
import { createLicenseProvider } from './license/create-provider'
import { isDevPro } from './license/dev-flags'
import { LicenseService, parseLicenseRecord } from './license/license-service'
import { Notifier } from './notifications'
import { platform } from './platform'
import { parseProfiles, placeProfile, ProfileStore } from './profile-store'
import { ShieldStore } from './shield-store'
import { AppTray, type TrayState } from './tray'
import { createUpdateSource } from './updates/create-update-source'
import { UpdateService } from './updates/update-service'
import { BlurManager } from './windows/blur-manager'
import { OverlayManager } from './windows/overlay-manager'
import { ViewWindow } from './windows/view-window'

const LICENSE_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000
/** Systemet melder ofte en skærm, før dens størrelse og skalering er faldet på plads. */
const DISPLAY_SETTLE_MS = 1000

/** Ejer appens tilstand. Vinduer, tray og IPC læser og ændrer den kun herigennem. */
export class Controller {
  private readonly settingsStore: JsonStore<Settings>
  private settings: Settings
  private locale: Locale
  private readonly shields = new ShieldStore()
  private readonly profiles: ProfileStore
  private displays: Display[] = []
  private editing = false
  private visible = true
  private quitting = false
  private osFocus: OsFocusStatus = 'unsupported'
  private loginItem: LoginItemStatus = 'unsupported'
  private settleTimer: NodeJS.Timeout | undefined
  private licenseTimer: NodeJS.Timeout | undefined

  private readonly hotkey: HotkeyManager
  private readonly license: LicenseService
  private readonly notifier = new Notifier(() => this.settings.silentMode)
  private readonly blur = new BlurManager(platform)
  readonly overlays = new OverlayManager(
    platform,
    (id) => this.overlayState(id),
    () => this.setEditing(false)
  )
  readonly updates = new UpdateService(createUpdateSource(platform.id), () => this.onUpdateChange())
  readonly settingsWindow: ViewWindow<'settings'>
  readonly onboardingWindow: ViewWindow<'onboarding'>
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
    this.profiles = new ProfileStore(new JsonStore(join(userData, 'profiles.json'), parseProfiles))

    this.license = new LicenseService({
      provider: createLicenseProvider((url, init) => net.fetch(url, init)),
      store: new JsonStore(join(userData, 'license.json'), parseLicenseRecord),
      devPro: isDevPro(),
      platform: platform.id,
      onChange: () => this.refresh()
    })
    this.hotkey = new HotkeyManager(globalShortcut, this.settings.hotkey, () => this.toggleEdit())
    // Mister vinduet fokus, eller lukkes det, skal en igangværende genvejsoptagelse stoppe.
    this.settingsWindow = new ViewWindow(
      'settings',
      { width: 620, height: 760, minWidth: 480, minHeight: 480, backgroundColor: '#eef2f3' },
      {
        onFocus: () => void this.refreshSystemStatus(),
        onBlur: () => this.captureHotkey(false),
        onClosed: () => this.captureHotkey(false)
      }
    )
    this.onboardingWindow = new ViewWindow(
      'onboarding',
      {
        width: 560,
        height: 560,
        resizable: false,
        backgroundColor: '#080b11',
        // Systemets lyse titellinje passer ikke til den mørke guide. Luk-knappen bliver.
        titleBarStyle: platform.id === 'macos' ? 'hiddenInset' : 'hidden',
        titleBarOverlay: { color: '#080b11', symbolColor: '#a6b2c5', height: 36 }
      },
      { onClosed: (crashed) => this.onOnboardingClosed(crashed) }
    )
    this.tray = new AppTray(platform.trayIcon, {
      edit: () => this.setEditing(true),
      toggle: () => this.toggleVisible(),
      clear: () => this.clearShields(),
      activateProfile: (id) => this.activateProfileFromTray(id),
      settings: () => this.openSettings(),
      quit: () => app.quit()
    })
  }

  start(): void {
    log.protect(() => [
      this.settings.appearance.customLabel,
      ...this.profiles.secrets,
      ...this.license.secrets
    ])
    this.syncDisplays()
    this.logDisplays('Skærme ved start')
    screen.on('display-added', this.onDisplayChange)
    screen.on('display-removed', this.onDisplayChange)
    screen.on('display-metrics-changed', this.onDisplayChange)
    nativeTheme.on('updated', this.refresh)
    this.loginItem = platform.loginItem.getStatus()

    if (!this.hotkey.activate()) {
      log.warn('Genvejstasten er optaget af en anden app')
      this.notifier.show(
        this.texts.notifications.hotkeyConflictTitle,
        this.texts.notifications.hotkeyConflictBody(this.hotkeyLabel)
      )
    }
    this.refresh()
    if (!this.settings.hasCompletedOnboarding) this.openOnboarding()

    if (this.settings.autoCheckUpdates) void this.updates.check({ automatic: true })
    void this.license.revalidate(true)
    this.licenseTimer = setInterval(() => {
      void this.license.revalidate()
      // Opdaterer også planen, når offline-perioden udløber.
      this.refresh()
    }, LICENSE_CHECK_INTERVAL_MS)
  }

  /** Vinduerne nedlægges samlet, så ingen sen opdatering rammer et lukket vindue. */
  stop(): void {
    if (this.quitting) return
    this.quitting = true
    log.info('Appen afsluttes')
    clearInterval(this.licenseTimer)
    clearTimeout(this.settleTimer)
    screen.off('display-added', this.onDisplayChange)
    screen.off('display-removed', this.onDisplayChange)
    screen.off('display-metrics-changed', this.onDisplayChange)
    nativeTheme.off('updated', this.refresh)
    globalShortcut.unregisterAll()
    this.settingsStore.flush()
    this.overlays.destroy()
    this.blur.sync([])
    this.tray.destroy()
  }

  // Redigering og synlighed

  toggleEdit(): void {
    this.setEditing(!this.editing)
  }

  setEditing(editing: boolean): void {
    if (editing === this.editing || this.quitting) return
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

  // Profiler. Planen kontrolleres her, så hverken menuen eller en side kan omgå den.

  /** Gemmer skjoldene på de tilsluttede skærme, som de ser ud lige nu, sammen med udseendet. */
  saveProfile(name: string): ProfileResult {
    if (!this.canUseProfiles) return 'pro-required'
    const displays = this.displays
      .map(({ id, bounds: { width, height } }) => ({
        id,
        width,
        height,
        shields: this.shields
          .list(id)
          .map((s) => ({ x: s.x, y: s.y, width: s.width, height: s.height }))
      }))
      .filter((display) => display.shields.length > 0)
    return this.afterProfileChange(
      this.profiles.create(name, this.settings.appearance, displays)
    )
  }

  /** Erstatter de nuværende skjolde og udseendet og viser skjoldene med det samme. */
  activateProfile(id: string): ProfileResult {
    if (!this.canUseProfiles) return 'pro-required'
    const profile = this.profiles.get(id)
    if (!profile) return 'not-found'
    const { placements, moved } = placeProfile(
      profile.displays,
      this.displays,
      screen.getPrimaryDisplay().id
    )
    if (placements.length === 0) return 'failed'
    this.setEditing(false)
    this.shields.replace(placements)
    this.visible = true
    log.info('Profil aktiveret', { skærme: placements.length, flyttet: moved })
    this.saveSettings({ appearance: { ...profile.appearance } })
    return moved ? 'moved' : 'ok'
  }

  renameProfile(id: string, name: string): ProfileResult {
    if (!this.canUseProfiles) return 'pro-required'
    return this.afterProfileChange(this.profiles.rename(id, name))
  }

  deleteProfile(id: string): ProfileResult {
    if (!this.canUseProfiles) return 'pro-required'
    return this.afterProfileChange(this.profiles.remove(id))
  }

  /** Menuen kan ikke selv vise et svar, så flyttede skjolde meldes som notifikation. */
  private activateProfileFromTray(id: string): void {
    const result = this.activateProfile(id)
    if (result === 'moved') {
      const { profileMovedTitle, profileMovedBody } = this.texts.notifications
      this.notifier.show(profileMovedTitle, profileMovedBody)
    } else if (result !== 'ok') {
      this.openSettings()
    }
  }

  private afterProfileChange(result: ProfileResult): ProfileResult {
    if (result === 'ok') this.refresh()
    return result
  }

  private get canUseProfiles(): boolean {
    return PLAN_RULES[this.license.plan].profiles
  }

  // Indstillinger

  openSettings(): void {
    if (this.quitting) return
    // Overlayet ligger over alt andet i redigering og ville dække vinduet.
    this.setEditing(false)
    this.hotkey.activate()
    this.settingsWindow.open(this.texts.settings.windowTitle)
    this.refresh()
  }

  /** Appen blev startet igen, mens den kørte. Er guiden i gang, er det den, der mangler et svar. */
  reopen(): void {
    if (this.onboardingWindow.isOpen) this.openOnboarding()
    else this.openSettings()
  }

  openOnboarding(): void {
    if (this.quitting) return
    this.setEditing(false)
    this.onboardingWindow.open(this.texts.onboarding.windowTitle)
  }

  /**
   * Guiden er set, når brugeren afslutter eller lukker den. Går den ned, eller afsluttes appen
   * undervejs, kommer den igen ved næste start, for det sidste trin er det vigtigste.
   */
  private onOnboardingClosed(crashed: boolean): void {
    if (crashed || this.quitting || this.settings.hasCompletedOnboarding) return
    this.saveSettings({ hasCompletedOnboarding: true })
  }

  /** Gemmer valget og opdaterer menuer og åbne vinduer med det samme. */
  setLanguage(language: LanguagePreference): void {
    this.locale = this.localeFor(language)
    installAppMenu(this.texts)
    this.saveSettings({ language })
  }

  setAppearance(patch: Partial<Appearance>): void {
    const allowed = allowedPatch(patch, this.license.plan)
    // Farve og toning kommer mange gange i sekundet, mens de trækkes.
    this.saveSettings({ appearance: mergeAppearance(this.settings.appearance, allowed) }, 'soon')
  }

  setHotkey(accelerator: string): HotkeyChangeResult {
    const result = this.hotkey.change(accelerator)
    if (result === 'ok') this.saveSettings({ hotkey: accelerator })
    else {
      log.warn('Ny genvejstast afvist', { result })
      this.refresh()
    }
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

  setLoginItem(enabled: boolean): LoginItemStatus {
    this.loginItem = platform.loginItem.setEnabled(enabled)
    this.refresh()
    return this.loginItem
  }

  // Opdateringer

  setAutoCheckUpdates(enabled: boolean): void {
    this.saveSettings({ autoCheckUpdates: enabled })
  }

  installUpdate(): Promise<void> {
    return this.updates.install(() => this.saveNow())
  }

  private onUpdateChange(): void {
    // Under hentning kommer der op til 100 ændringer. Menuen skal ikke bygges om hver gang.
    if (this.updates.status.state === 'downloading') this.settingsWindow.send(this.snapshot())
    else this.refresh()
  }

  private get trayUpdate(): TrayState['update'] {
    const { status } = this.updates
    if (status.state !== 'available' && status.state !== 'ready') return null
    return { version: status.version, downloaded: status.state === 'ready' }
  }

  // Diagnostik

  /** Efter en uventet fejl: skriver ændringer, der ellers ville vente et øjeblik. */
  saveNow(): void {
    this.settingsStore.flush()
  }

  copyDiagnostics(): boolean {
    try {
      const report = { snapshot: this.snapshot(), packaged: app.isPackaged, displays: this.displays.length }
      clipboard.writeText(buildReport(report))
      return true
    } catch (error) {
      log.error('Kunne ikke kopiere diagnostik', error)
      return false
    }
  }

  async openLogs(): Promise<boolean> {
    if (!log.directory) return false
    // Skriver først, så mappen findes, også hvis brugeren har slettet den.
    log.info('Logmappen åbnes')
    const problem = await shell.openPath(log.directory)
    if (problem) log.error('Kunne ikke åbne logmappen', { problem })
    return problem === ''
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
    const appearance = this.appearance
    const nativeFallback = appearance.style === 'native' && !platform.nativeBlurSupport().supported
    return {
      locale: this.locale,
      editing: this.editing,
      visible: this.visible,
      shields: this.shields.list(displayId),
      effectiveStyle: nativeFallback ? 'solid' : appearance.style,
      nativeFallback,
      tintColor: appearance.tintColor,
      tintStrength: appearance.tintStrength,
      label: appearance.showLabel ? appearance.customLabel.trim() || this.texts.shield.defaultLabel : null,
      plan: this.license.plan,
      canAddShield: this.shields.canAdd(this.license.plan, this.displayIds),
      hotkeyLabel: this.hotkeyLabel
    }
  }

  onboardingState(): OnboardingState {
    const { accelerator, registered } = this.hotkey.status
    return {
      locale: this.locale,
      platform: platform.id,
      hotkeyLabel: this.hotkeyLabel,
      hotkeyKeys: acceleratorKeys(accelerator, platform.id),
      hotkeyRegistered: registered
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
      loginItem: this.loginItem,
      profiles: this.profiles.views,
      shieldCount: this.shields.count(this.displayIds),
      update: this.updates.status,
      version: app.getVersion()
    }
  }

  /** Gemt udseende, begrænset til det planen giver adgang til. */
  private get appearance(): Appearance {
    return appearanceForPlan(this.settings.appearance, this.license.plan)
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

  private saveSettings(patch: Partial<Settings>, when: 'now' | 'soon' = 'now'): void {
    this.settings = { ...this.settings, ...patch }
    if (when === 'soon') this.settingsStore.saveSoon(this.settings)
    else this.settingsStore.save(this.settings)
    this.refresh()
  }

  /** Begge dele kan være ændret i systemets indstillinger, siden vinduet sidst var fremme. */
  private async refreshSystemStatus(): Promise<void> {
    this.loginItem = platform.loginItem.getStatus()
    this.settingsWindow.send(this.snapshot())
    this.osFocus = await platform.focus.getStatus()
    this.settingsWindow.send(this.snapshot())
  }

  private readonly onDisplayChange = (): void => {
    this.syncDisplays()
    clearTimeout(this.settleTimer)
    this.settleTimer = setTimeout(() => {
      this.syncDisplays()
      this.logDisplays('Skærmene er ændret')
    }, DISPLAY_SETTLE_MS)
  }

  private logDisplays(message: string): void {
    log.info(message, {
      antal: this.displays.length,
      skærme: this.displays.map(({ bounds, scaleFactor, rotation }) => ({
        x: bounds.x,
        y: bounds.y,
        width: bounds.width,
        height: bounds.height,
        scaleFactor,
        rotation
      }))
    })
  }

  private syncDisplays(): void {
    if (this.quitting) return
    this.displays = screen.getAllDisplays()
    for (const display of this.displays) this.shields.fitTo(display.id, display.bounds)
    this.overlays.syncDisplays(this.displays)
    this.refresh()
  }

  private readonly refresh = (): void => {
    if (this.quitting) return
    this.refreshOverlays()
    this.tray.update(this.texts, {
      hasShields: this.shields.count(this.displayIds) > 0,
      hotkey: this.hotkey.status.registered ? this.hotkey.status.accelerator : null,
      profiles: this.canUseProfiles ? this.profiles.views : null,
      update: this.trayUpdate
    })
    this.settingsWindow.send(this.snapshot())
    this.onboardingWindow.send(this.onboardingState())
  }

  private refreshOverlays(): void {
    // Sløringen skal ligge klar, før overlayet holder op med at tegne en dækkende flade.
    const native =
      this.appearance.style === 'native' && platform.nativeBlurSupport().supported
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
