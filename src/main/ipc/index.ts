import { ipcMain, type IpcMainInvokeEvent } from 'electron'
import { isRect } from '@shared/geometry'
import { isLanguagePreference } from '@shared/i18n'
import type { InvokeChannel, InvokeMap } from '@shared/ipc'
import type { Controller } from '../controller'

type Handler<C extends InvokeChannel, Context> = (
  context: Context,
  ...args: InvokeMap[C]['args']
) => InvokeMap[C]['result'] | Promise<InvokeMap[C]['result']>

/** Kun appens egne vinduer må kalde, og hvert vindue kun sine egne kanaler. */
export function registerIpc(controller: Controller): void {
  const isMainFrame = (event: IpcMainInvokeEvent): boolean =>
    event.senderFrame !== null && event.senderFrame === event.sender.mainFrame

  const overlay = <C extends InvokeChannel & `overlay:${string}`>(
    channel: C,
    handler: Handler<C, number>
  ): void => {
    ipcMain.handle(channel, (event, ...args) => {
      const displayId = controller.overlays.displayIdFor(event.sender)
      if (displayId === null || !isMainFrame(event)) throw new Error(`Afvist kald: ${channel}`)
      return handler(displayId, ...(args as InvokeMap[C]['args']))
    })
  }

  const settings = <C extends InvokeChannel & `settings:${string}`>(
    channel: C,
    handler: Handler<C, null>
  ): void => {
    ipcMain.handle(channel, (event, ...args) => {
      if (!controller.settingsWindow.owns(event.sender) || !isMainFrame(event)) {
        throw new Error(`Afvist kald: ${channel}`)
      }
      return handler(null, ...(args as InvokeMap[C]['args']))
    })
  }

  overlay('overlay:get-state', (displayId) => controller.overlayState(displayId))
  overlay('overlay:create-shield', (displayId, rect) =>
    isRect(rect) ? controller.createShield(displayId, rect) : 'invalid'
  )
  overlay('overlay:update-shield', (displayId, id, rect) => {
    if (typeof id === 'string' && isRect(rect)) controller.updateShield(displayId, id, rect)
  })
  overlay('overlay:remove-shield', (displayId, id) => {
    if (typeof id === 'string') controller.removeShield(displayId, id)
  })
  overlay('overlay:exit-edit', () => controller.setEditing(false))

  // Værdierne valideres i mergeAppearance og HotkeyManager.
  settings('settings:get-snapshot', () => controller.snapshot())
  settings('settings:set-language', (_, language) => {
    if (isLanguagePreference(language)) controller.setLanguage(language)
  })
  settings('settings:set-appearance', (_, patch) => controller.setAppearance(patch))
  settings('settings:set-hotkey', (_, accelerator) => controller.setHotkey(accelerator))
  settings('settings:capture-hotkey', (_, active) => controller.captureHotkey(active === true))
  settings('settings:set-silent-mode', (_, enabled) => controller.setSilentMode(enabled === true))
  settings('settings:open-os-focus', () => controller.openOsFocusSettings())
  settings('settings:activate-license', (_, key) =>
    controller.activateLicense(typeof key === 'string' ? key : '')
  )
  settings('settings:deactivate-license', () => controller.deactivateLicense())
}
