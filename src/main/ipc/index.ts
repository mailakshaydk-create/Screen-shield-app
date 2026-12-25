import { ipcMain, type IpcMainInvokeEvent, type WebContents } from 'electron'
import { isLanguagePreference } from '@shared/i18n'
import type { InvokeChannel, InvokeMap } from '@shared/ipc'
import type { Controller } from '../controller'
import { log } from '../diagnostics/logger'
import {
  isAppearancePatch,
  isBoolean,
  isHotkey,
  isLicenseKey,
  isProfileName,
  isShieldId,
  isShieldRect
} from './validate'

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

  const windowHandler = <C extends InvokeChannel>(
    window: { owns: (contents: WebContents) => boolean },
    channel: C,
    handler: Handler<C, null>
  ): void => {
    ipcMain.handle(channel, (event, ...args) => {
      if (!window.owns(event.sender) || !isMainFrame(event)) {
        throw new Error(`Afvist kald: ${channel}`)
      }
      return handler(null, ...(args as InvokeMap[C]['args']))
    })
  }

  const settings = <C extends InvokeChannel & `settings:${string}`>(
    channel: C,
    handler: Handler<C, null>
  ): void => windowHandler(controller.settingsWindow, channel, handler)

  const onboarding = <C extends InvokeChannel & `onboarding:${string}`>(
    channel: C,
    handler: Handler<C, null>
  ): void => windowHandler(controller.onboardingWindow, channel, handler)

  /** Et ugyldigt kald ændrer intet og vælter intet, men kan ses i loggen. */
  const reject = <R>(channel: InvokeChannel, result: R): R => {
    log.warn(`Ugyldige data afvist: ${channel}`)
    return result
  }

  overlay('overlay:get-state', (displayId) => controller.overlayState(displayId))
  overlay('overlay:create-shield', (displayId, rect) =>
    isShieldRect(rect)
      ? controller.createShield(displayId, rect)
      : reject('overlay:create-shield', 'invalid')
  )
  overlay('overlay:update-shield', (displayId, id, rect) =>
    isShieldId(id) && isShieldRect(rect)
      ? controller.updateShield(displayId, id, rect)
      : reject('overlay:update-shield', undefined)
  )
  overlay('overlay:remove-shield', (displayId, id) =>
    isShieldId(id)
      ? controller.removeShield(displayId, id)
      : reject('overlay:remove-shield', undefined)
  )
  overlay('overlay:exit-edit', () => controller.setEditing(false))

  settings('settings:get-snapshot', () => controller.snapshot())
  settings('settings:set-language', (_, language) =>
    isLanguagePreference(language)
      ? controller.setLanguage(language)
      : reject('settings:set-language', undefined)
  )
  settings('settings:set-appearance', (_, patch) =>
    isAppearancePatch(patch)
      ? controller.setAppearance(patch)
      : reject('settings:set-appearance', undefined)
  )
  settings('settings:save-profile', (_, name) =>
    isProfileName(name)
      ? controller.saveProfile(name)
      : reject('settings:save-profile', 'invalid-name')
  )
  settings('settings:activate-profile', (_, id) =>
    isShieldId(id)
      ? controller.activateProfile(id)
      : reject('settings:activate-profile', 'not-found')
  )
  settings('settings:rename-profile', (_, id, name) =>
    isShieldId(id) && isProfileName(name)
      ? controller.renameProfile(id, name)
      : reject('settings:rename-profile', 'invalid-name')
  )
  settings('settings:delete-profile', (_, id) =>
    isShieldId(id)
      ? controller.deleteProfile(id)
      : reject('settings:delete-profile', 'not-found')
  )
  settings('settings:set-hotkey', (_, accelerator) => {
    if (isHotkey(accelerator)) return controller.setHotkey(accelerator)
    // Den gamle genvej er frigivet under optagelsen og skal virke igen.
    controller.captureHotkey(false)
    return reject('settings:set-hotkey', 'invalid')
  })
  settings('settings:capture-hotkey', (_, active) =>
    isBoolean(active)
      ? controller.captureHotkey(active)
      : reject('settings:capture-hotkey', undefined)
  )
  settings('settings:set-silent-mode', (_, enabled) =>
    isBoolean(enabled)
      ? controller.setSilentMode(enabled)
      : reject('settings:set-silent-mode', 'not-applied')
  )
  settings('settings:set-login-item', (_, enabled) =>
    isBoolean(enabled)
      ? controller.setLoginItem(enabled)
      : reject('settings:set-login-item', controller.snapshot().loginItem)
  )
  settings('settings:set-auto-check-updates', (_, enabled) =>
    isBoolean(enabled)
      ? controller.setAutoCheckUpdates(enabled)
      : reject('settings:set-auto-check-updates', undefined)
  )
  settings('settings:check-for-updates', () => controller.updates.check())
  settings('settings:download-update', () => controller.updates.download())
  settings('settings:install-update', () => controller.installUpdate())
  settings('settings:copy-diagnostics', () => controller.copyDiagnostics())
  settings('settings:open-logs', () => controller.openLogs())
  settings('settings:open-onboarding', () => controller.openOnboarding())
  settings('settings:open-os-focus', () => controller.openOsFocusSettings())
  settings('settings:activate-license', (_, key) =>
    isLicenseKey(key)
      ? controller.activateLicense(key)
      : reject('settings:activate-license', { ok: false, error: 'invalid-key' })
  )
  settings('settings:deactivate-license', () => controller.deactivateLicense())

  onboarding('onboarding:get-state', () => controller.onboardingState())
  onboarding('onboarding:finish', () => controller.onboardingWindow.close())
}
