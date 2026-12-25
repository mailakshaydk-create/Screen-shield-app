import { app, session } from 'electron'
import { installAppMenu } from './app-menu'
import { Controller } from './controller'
import { registerIpc } from './ipc'
import { platform } from './platform'

let controller: Controller | null = null

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  platform.configureApp()

  app.on('web-contents-created', (_event, contents) => {
    contents.setWindowOpenHandler(() => ({ action: 'deny' }))
    contents.on('will-navigate', (event) => {
      // Genindlæsning af samme side er tilladt (Vite i dev). Alt andet afvises.
      if (event.url !== contents.getURL()) event.preventDefault()
    })
  })
  // Appen har ikke noget hovedvindue. En lytter her forhindrer, at Electron afslutter den.
  app.on('window-all-closed', () => undefined)
  app.on('second-instance', () => controller?.openSettings())
  app.on('before-quit', () => controller?.stop())

  app
    .whenReady()
    .then(() => {
      session.defaultSession.setPermissionRequestHandler((_contents, _permission, done) =>
        done(false)
      )
      installAppMenu()
      controller = new Controller()
      registerIpc(controller)
      controller.start()
    })
    .catch((error: unknown) => {
      console.error('Opstart fejlede', error)
      app.exit(1)
    })
}
