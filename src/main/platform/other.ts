import { unsupportedLoginItem } from './login-item'
import type { PlatformAdapter } from './types'

/** Ikke-understøttede systemer (fx Linux under udvikling): ingen OS-integration. */
export const other: PlatformAdapter = {
  id: 'other',
  trayIcon: 'tray.png',
  focus: {
    getStatus: async () => 'unsupported',
    setEnabled: async () => 'not-applied',
    openSystemSettings: async () => undefined
  },
  loginItem: unsupportedLoginItem,
  configureApp: () => undefined,
  nativeBlurSupport: () => ({ supported: false, reason: 'unsupported-platform' }),
  overlayOptions: () => ({}),
  blurOptions: () => ({}),
  pinOnTop: (win) => win.setAlwaysOnTop(true, 'screen-saver')
}
