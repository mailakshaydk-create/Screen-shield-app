import { release } from 'node:os'
import { app, nativeTheme, shell } from 'electron'
import { createLoginItem } from './login-item'
import type { PlatformAdapter } from './types'

/** Windows 11 22H2, første version med backgroundMaterial. */
const MIN_ACRYLIC_BUILD = 22621

/** Skal matche appId i electron-builder.yml, ellers vises notifikationer ikke korrekt. */
const APP_ID = 'com.screenshield.app'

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
  loginItem: createLoginItem(
    // Brugeren kan også slå appen fra i Jobliste. Så er openAtLogin stadig sand.
    ({ openAtLogin, executableWillLaunchAtLogin }) =>
      openAtLogin && executableWillLaunchAtLogin ? 'on' : 'off',
    APP_ID
  ),
  configureApp() {
    app.setAppUserModelId(APP_ID)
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
