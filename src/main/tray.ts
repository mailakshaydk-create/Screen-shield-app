import { join } from 'node:path'
import { Menu, nativeImage, Tray } from 'electron'
import type { Texts } from '@shared/i18n'

export interface TrayActions {
  edit: () => void
  toggle: () => void
  clear: () => void
  settings: () => void
  quit: () => void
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

  update(t: Texts, state: { hasShields: boolean; hotkey: string | null }): void {
    this.tray.setToolTip(t.tray.tooltip)
    this.tray.setContextMenu(
      Menu.buildFromTemplate([
        {
          label: t.tray.edit,
          click: this.actions.edit,
          // Vises kun som hjælp. Selve genvejen registreres globalt af HotkeyManager.
          ...(state.hotkey ? { accelerator: state.hotkey, registerAccelerator: false } : {})
        },
        { label: t.tray.toggle, click: this.actions.toggle, enabled: state.hasShields },
        { label: t.tray.clear, click: this.actions.clear, enabled: state.hasShields },
        { type: 'separator' },
        { label: t.tray.settings, click: this.actions.settings },
        { type: 'separator' },
        { label: t.tray.quit, click: this.actions.quit }
      ])
    )
  }
}
