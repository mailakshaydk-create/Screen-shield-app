import { join } from 'node:path'
import type { BrowserWindow, WebPreferences } from 'electron'
import { log } from '../diagnostics/logger'

export const secureWebPreferences: WebPreferences = {
  preload: join(__dirname, '../preload/index.js'),
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: true,
  webviewTag: false
}

export async function loadView(
  win: BrowserWindow,
  view: 'overlay' | 'settings' | 'onboarding'
): Promise<void> {
  const devServer = process.env.ELECTRON_RENDERER_URL
  try {
    if (devServer) await win.loadURL(`${devServer}/${view}.html`)
    else await win.loadFile(join(__dirname, `../renderer/${view}.html`))
  } catch (error) {
    // Rammer også, når vinduet lukkes under indlæsning.
    if (!win.isDestroyed()) log.error(`Kunne ikke indlæse ${view}`, error)
  }
}
