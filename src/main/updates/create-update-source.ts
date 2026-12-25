import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { app } from 'electron'
import type { PlatformId } from '@shared/types'
import type { Updater, UpdateSource } from './update-service'

/** Kun en pakket app på macOS eller Windows kan opdateres. I dev og på Linux røres biblioteket aldrig. */
export function createUpdateSource(platform: PlatformId): UpdateSource {
  const supported = app.isPackaged && (platform === 'macos' || platform === 'windows')
  const availability = !supported ? 'unsupported' : isConfigured() ? 'ready' : 'not-configured'
  return { availability, load: loadElectronUpdater }
}

/** electron-builder laver filen ud fra publish i electron-builder.yml. Pladsholderne tæller ikke. */
function isConfigured(): boolean {
  try {
    const config = readFileSync(join(process.resourcesPath, 'app-update.yml'), 'utf8')
    return config.includes('provider:') && !config.includes('REPLACE_ME')
  } catch {
    return false
  }
}

async function loadElectronUpdater(): Promise<Updater> {
  const { autoUpdater } = await import('electron-updater')
  autoUpdater.autoDownload = false
  // Ellers ville en hentet version blive installeret af sig selv, næste gang appen lukkes.
  autoUpdater.autoInstallOnAppQuit = false
  autoUpdater.allowPrerelease = false
  autoUpdater.allowDowngrade = false
  // Bibliotekets egne linjer indeholder stier og adresser. UpdateService logger det vigtige.
  autoUpdater.logger = null

  let onInstallError: ((error: unknown) => void) | null = null
  // Fejl ved tjek og hentning kommer også som afviste promises. Uden en lytter ville de blive kastet.
  autoUpdater.on('error', (error) => onInstallError?.(error))

  return {
    async check() {
      const result = await autoUpdater.checkForUpdates()
      return result?.isUpdateAvailable ? result.updateInfo.version : null
    },
    async download(onProgress) {
      const listener = ({ percent }: { percent: number }): void => onProgress(percent)
      autoUpdater.on('download-progress', listener)
      try {
        await autoUpdater.downloadUpdate()
      } finally {
        autoUpdater.off('download-progress', listener)
      }
    },
    install(onError) {
      onInstallError = onError
      // Brugeren har allerede bekræftet, så installationen kører uden flere spørgsmål og starter appen igen.
      autoUpdater.quitAndInstall(true, true)
    }
  }
}
