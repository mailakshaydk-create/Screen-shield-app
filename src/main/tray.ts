import { join } from 'node:path'
import { Menu, nativeImage, Tray, type MenuItemConstructorOptions } from 'electron'
import type { Texts } from '@shared/i18n'
import type { ProfileView } from '@shared/types'

export interface TrayActions {
  edit: () => void
  toggle: () => void
  clear: () => void
  activateProfile: (id: string) => void
  settings: () => void
  quit: () => void
}

export interface TrayState {
  hasShields: boolean
  hotkey: string | null
  /** null: planen giver ikke adgang til profiler. */
  profiles: ProfileView[] | null
  /** En ny version, der kan hentes eller installeres. */
  update: { version: string; downloaded: boolean } | null
}

export class AppTray {
  private readonly tray: Tray

  constructor(
    icon: string,
    private readonly actions: TrayActions
  ) {
    // out/main -> projektets rod, både i dev og inde i app.asar.
    const image = nativeImage.createFromPath(join(__dirname, '../../resources', icon))
    this.tray = new Tray(image)
    // På macOS åbner venstreklik selv menuen. På Windows gør kun højreklik det.
    if (process.platform !== 'darwin') this.tray.on('click', () => this.tray.popUpContextMenu())
  }

  destroy(): void {
    this.tray.destroy()
  }

  update(t: Texts, state: TrayState): void {
    this.tray.setToolTip(t.tray.tooltip)
    this.tray.setContextMenu(
      Menu.buildFromTemplate([
        // Åbner kun indstillingerne. Et klik i menuen må ikke genstarte appen og fjerne skjoldene.
        ...(state.update
          ? [
              {
                label: state.update.downloaded
                  ? t.tray.updateReady(state.update.version)
                  : t.tray.updateAvailable(state.update.version),
                click: this.actions.settings
              },
              { type: 'separator' as const }
            ]
          : []),
        {
          label: t.tray.edit,
          click: this.actions.edit,
          // Vises kun som hjælp. Selve genvejen registreres globalt af HotkeyManager.
          ...(state.hotkey ? { accelerator: state.hotkey, registerAccelerator: false } : {})
        },
        { label: t.tray.toggle, click: this.actions.toggle, enabled: state.hasShields },
        { label: t.tray.clear, click: this.actions.clear, enabled: state.hasShields },
        { type: 'separator' },
        { label: t.tray.profiles, submenu: this.profileItems(t, state.profiles) },
        { label: t.tray.settings, click: this.actions.settings },
        { type: 'separator' },
        { label: t.tray.quit, click: this.actions.quit }
      ])
    )
  }

  private profileItems(t: Texts, profiles: ProfileView[] | null): MenuItemConstructorOptions[] {
    if (!profiles) return [{ label: t.tray.profilesPro, click: this.actions.settings }]
    return [
      ...(profiles.length > 0
        ? profiles.map(({ id, name }) => ({
            // Et enkelt & ville blive læst som en genvejstast og forsvinde.
            label: name.replaceAll('&', '&&'),
            click: () => this.actions.activateProfile(id)
          }))
        : [{ label: t.tray.noProfiles, enabled: false }]),
      { type: 'separator' },
      { label: t.tray.manageProfiles, click: this.actions.settings }
    ]
  }
}
