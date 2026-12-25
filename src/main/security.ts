import { shell, type App, type Session } from 'electron'
import { log } from './diagnostics/logger'

/** Kun almindelige https-adresser må forlade appen. Aldrig file:, javascript: eller andre protokoller. */
export function isSafeExternalUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && url.hostname !== '' && !url.username && !url.password
  } catch {
    return false
  }
}

export function openExternalLink(url: string): void {
  if (!isSafeExternalUrl(url)) {
    log.warn('Afviste et usikkert link')
    return
  }
  shell.openExternal(url).catch((error: unknown) => log.error('Kunne ikke åbne linket', error))
}

/** Gælder alle vinduer: ingen popups, navigation, indlejrede sider eller browser-tilladelser. */
export function hardenWebContents(app: App): void {
  app.on('web-contents-created', (_event, contents) => {
    contents.setWindowOpenHandler(({ url }) => {
      openExternalLink(url)
      return { action: 'deny' }
    })
    contents.on('will-frame-navigate', (event) => {
      // Genindlæsning af samme side er tilladt (Vite i dev). Alt andet afvises.
      if (!event.isMainFrame || event.url !== contents.getURL()) event.preventDefault()
    })
    contents.on('will-redirect', (event) => event.preventDefault())
    contents.on('will-attach-webview', (event) => event.preventDefault())
  })
}

export function denyPermissions(session: Session): void {
  session.setPermissionRequestHandler((_contents, _permission, done) => done(false))
  session.setPermissionCheckHandler(() => false)
  session.setDevicePermissionHandler(() => false)
}
