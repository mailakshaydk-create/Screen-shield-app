import type { EventChannel, EventMap, InvokeChannel, InvokeMap } from '@shared/ipc'

type Call<C extends InvokeChannel> = (...args: InvokeMap[C]['args']) => Promise<InvokeMap[C]['result']>
type Subscribe<C extends EventChannel> = (listener: (payload: EventMap[C]) => void) => () => void

export interface ScreenShieldApi {
  overlay: {
    getState: Call<'overlay:get-state'>
    createShield: Call<'overlay:create-shield'>
    updateShield: Call<'overlay:update-shield'>
    removeShield: Call<'overlay:remove-shield'>
    exitEdit: Call<'overlay:exit-edit'>
    onState: Subscribe<'overlay:state'>
  }
  settings: {
    getSnapshot: Call<'settings:get-snapshot'>
    setLanguage: Call<'settings:set-language'>
    setAppearance: Call<'settings:set-appearance'>
    saveProfile: Call<'settings:save-profile'>
    activateProfile: Call<'settings:activate-profile'>
    renameProfile: Call<'settings:rename-profile'>
    deleteProfile: Call<'settings:delete-profile'>
    setHotkey: Call<'settings:set-hotkey'>
    captureHotkey: Call<'settings:capture-hotkey'>
    setSilentMode: Call<'settings:set-silent-mode'>
    setLoginItem: Call<'settings:set-login-item'>
    setAutoCheckUpdates: Call<'settings:set-auto-check-updates'>
    checkForUpdates: Call<'settings:check-for-updates'>
    downloadUpdate: Call<'settings:download-update'>
    installUpdate: Call<'settings:install-update'>
    copyDiagnostics: Call<'settings:copy-diagnostics'>
    openLogs: Call<'settings:open-logs'>
    openOnboarding: Call<'settings:open-onboarding'>
    openOsFocus: Call<'settings:open-os-focus'>
    activateLicense: Call<'settings:activate-license'>
    deactivateLicense: Call<'settings:deactivate-license'>
    onSnapshot: Subscribe<'settings:snapshot'>
  }
  onboarding: {
    getState: Call<'onboarding:get-state'>
    finish: Call<'onboarding:finish'>
    onState: Subscribe<'onboarding:state'>
  }
}
