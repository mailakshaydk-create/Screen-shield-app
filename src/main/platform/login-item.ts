import { app, type LoginItemSettings } from 'electron'
import type { LoginItemStatus } from '@shared/types'
import { log } from '../diagnostics/logger'

export interface LoginItemAdapter {
  getStatus(): LoginItemStatus
  /** Returnerer den status, systemet faktisk melder bagefter. */
  setEnabled(enabled: boolean): LoginItemStatus
}

export const unsupportedLoginItem: LoginItemAdapter = {
  getStatus: () => 'unsupported',
  setEnabled: () => 'unsupported'
}

/**
 * Systemet ejer indstillingen, for brugeren kan også ændre den dér. Den gemmes derfor ikke i appen.
 * I udvikling ville selve Electron blive tilføjet, så kaldet sker kun i en pakket app.
 */
export function createLoginItem(
  read: (settings: LoginItemSettings) => LoginItemStatus,
  /** Navnet i registreringsdatabasen på Windows. Afinstallationen i build/installer.nsh sletter det. */
  name?: string
): LoginItemAdapter {
  const adapter: LoginItemAdapter = {
    getStatus() {
      if (!app.isPackaged) return 'unsupported'
      try {
        return read(app.getLoginItemSettings())
      } catch (error) {
        log.error('Kunne ikke læse Start ved login', error)
        return 'unsupported'
      }
    },
    setEnabled(enabled) {
      if (!app.isPackaged) return 'unsupported'
      try {
        app.setLoginItemSettings({ openAtLogin: enabled, ...(name ? { name } : {}) })
      } catch (error) {
        log.error('Kunne ikke ændre Start ved login', error)
      }
      return adapter.getStatus()
    }
  }
  return adapter
}
