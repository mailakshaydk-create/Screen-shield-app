import { join } from 'node:path'
import { app, session } from 'electron'
import { Controller } from './controller'
import { installErrorHandlers, watchRenderers } from './diagnostics/error-handlers'
import { log } from './diagnostics/logger'
import { registerIpc } from './ipc'
import { platform } from './platform'
import { denyPermissions, hardenWebContents } from './security'

let controller: Controller | null = null
/** Appen blev åbnet igen, før den var færdig med at starte. */
let openWhenReady = false

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  log.open({ directory: join(app.getPath('userData'), 'logs'), echo: !app.isPackaged })
  log.info('Appen starter', { version: app.getVersion(), platform: platform.id, arch: process.arch })
  installErrorHandlers(process, () => controller?.saveNow())
  watchRenderers(app)

  platform.configureApp()
  hardenWebContents(app)

  // Appen har ikke noget hovedvindue. En lytter her forhindrer, at Electron afslutter den.
  app.on('window-all-closed', () => undefined)
  app.on('second-instance', () => {
    if (controller) controller.openSettings()
    else openWhenReady = true
  })
  // På macOS starter Finder ikke en ny proces, når appen kører, men sender activate i stedet.
  app.on('activate', () => controller?.openSettings())
  app.on('before-quit', () => controller?.stop())

  app
    .whenReady()
    .then(() => {
      denyPermissions(session.defaultSession)
      controller = new Controller()
      registerIpc(controller)
      controller.start()
      if (openWhenReady) controller.openSettings()
    })
    .catch((error: unknown) => {
      log.error('Opstart fejlede', error)
      app.exit(1)
    })
}
