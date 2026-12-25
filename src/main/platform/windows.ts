import { release } from 'node:os'
import { app, nativeTheme, shell } from 'electron'
import type { PlatformAdapter } from './types'

/** Windows 11 22H2, første version med backgroundMaterial. */
const MIN_ACRYLIC_BUILD = 22621

const buildNumber = (): number => Number(release().split('.')[2] ?? 0)

export const windows: PlatformAdapter = {
  id: 'windows',
  trayIcon: 'tray.png',
  focus: {
    // Windows har ingen offentlig API til Forstyr ikke. Udokumenterede registry-hacks er bevidst fravalgt.
    getStatus: async () => 'unsupported',
    setEnabled: async () => 'not-applied',
    openSystemSettings: () => shell.openExternal('ms-settings:quiethours')
  },
  configureApp() {
    // Skal matche appId i electron-builder.yml, ellers vises notifikationer ikke korrekt.
    app.setAppUserModelId('com.screenshield.app')
  },
  nativeBlurSupport() {
    if (buildNumber() < MIN_ACRYLIC_BUILD) return { supported: false, reason: 'windows-too-old' }
    return nativeTheme.prefersReducedTransparency
      ? { supported: false, reason: 'reduced-transparency' }
      : { supported: true }
  },
  overlayOptions: () => ({ thickFrame: false }),
  blurOptions: () => ({ backgroundMaterial: 'acrylic', backgroundColor: '#00000000' }),
  pinOnTop(win, layer) {
    win.setAlwaysOnTop(true, 'screen-saver')
    if (layer === 'overlay') win.moveTop()
  }
}
