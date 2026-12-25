import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron'
import type { EventChannel, EventMap, InvokeChannel, InvokeMap } from '@shared/ipc'
import type { ScreenShieldApi } from './api'

const call =
  <C extends InvokeChannel>(channel: C) =>
  (...args: InvokeMap[C]['args']): Promise<InvokeMap[C]['result']> =>
    ipcRenderer.invoke(channel, ...args)

const subscribe =
  <C extends EventChannel>(channel: C) =>
  (listener: (payload: EventMap[C]) => void): (() => void) => {
    const handler = (_event: IpcRendererEvent, payload: EventMap[C]): void => listener(payload)
    ipcRenderer.on(channel, handler)
    return () => void ipcRenderer.removeListener(channel, handler)
  }

const api: ScreenShieldApi = {
  overlay: {
    getState: call('overlay:get-state'),
    createShield: call('overlay:create-shield'),
    updateShield: call('overlay:update-shield'),
    removeShield: call('overlay:remove-shield'),
    exitEdit: call('overlay:exit-edit'),
    onState: subscribe('overlay:state')
  },
  settings: {
    getSnapshot: call('settings:get-snapshot'),
    setLanguage: call('settings:set-language'),
    setAppearance: call('settings:set-appearance'),
    saveProfile: call('settings:save-profile'),
    activateProfile: call('settings:activate-profile'),
    renameProfile: call('settings:rename-profile'),
    deleteProfile: call('settings:delete-profile'),
    setHotkey: call('settings:set-hotkey'),
    captureHotkey: call('settings:capture-hotkey'),
    setSilentMode: call('settings:set-silent-mode'),
    setLoginItem: call('settings:set-login-item'),
    setAutoCheckUpdates: call('settings:set-auto-check-updates'),
    checkForUpdates: call('settings:check-for-updates'),
    downloadUpdate: call('settings:download-update'),
    installUpdate: call('settings:install-update'),
    copyDiagnostics: call('settings:copy-diagnostics'),
    openLogs: call('settings:open-logs'),
    openOnboarding: call('settings:open-onboarding'),
    openOsFocus: call('settings:open-os-focus'),
    activateLicense: call('settings:activate-license'),
    deactivateLicense: call('settings:deactivate-license'),
    onSnapshot: subscribe('settings:snapshot')
  },
  onboarding: {
    getState: call('onboarding:get-state'),
    finish: call('onboarding:finish'),
    onState: subscribe('onboarding:state')
  }
}

contextBridge.exposeInMainWorld('screenShield', api)
