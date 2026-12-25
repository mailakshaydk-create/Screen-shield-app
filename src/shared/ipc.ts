import type {
  Appearance,
  CreateShieldResult,
  HotkeyChangeResult,
  LanguagePreference,
  LicenseActionResult,
  LoginItemStatus,
  OnboardingState,
  OsFocusResult,
  OverlayState,
  ProfileResult,
  Rect,
  SettingsSnapshot
} from './types'

/** Alle kald fra renderer til main: argumenter og returtype. Main og preload typetjekkes mod dette. */
export interface InvokeMap {
  'overlay:get-state': { args: []; result: OverlayState }
  'overlay:create-shield': { args: [rect: Rect]; result: CreateShieldResult }
  'overlay:update-shield': { args: [id: string, rect: Rect]; result: void }
  'overlay:remove-shield': { args: [id: string]; result: void }
  'overlay:exit-edit': { args: []; result: void }
  'settings:get-snapshot': { args: []; result: SettingsSnapshot }
  'settings:set-language': { args: [language: LanguagePreference]; result: void }
  'settings:set-appearance': { args: [patch: Partial<Appearance>]; result: void }
  'settings:save-profile': { args: [name: string]; result: ProfileResult }
  'settings:activate-profile': { args: [id: string]; result: ProfileResult }
  'settings:rename-profile': { args: [id: string, name: string]; result: ProfileResult }
  'settings:delete-profile': { args: [id: string]; result: ProfileResult }
  'settings:set-hotkey': { args: [accelerator: string]; result: HotkeyChangeResult }
  'settings:capture-hotkey': { args: [active: boolean]; result: void }
  'settings:set-silent-mode': { args: [enabled: boolean]; result: OsFocusResult }
  'settings:set-login-item': { args: [enabled: boolean]; result: LoginItemStatus }
  'settings:set-auto-check-updates': { args: [enabled: boolean]; result: void }
  /** Status og fejl kommer i settings:snapshot. */
  'settings:check-for-updates': { args: []; result: void }
  'settings:download-update': { args: []; result: void }
  'settings:install-update': { args: []; result: void }
  /** false: udklipsholderen eller mappen kunne ikke bruges. */
  'settings:copy-diagnostics': { args: []; result: boolean }
  'settings:open-logs': { args: []; result: boolean }
  'settings:open-onboarding': { args: []; result: void }
  'settings:open-os-focus': { args: []; result: void }
  'settings:activate-license': { args: [key: string]; result: LicenseActionResult }
  'settings:deactivate-license': { args: []; result: LicenseActionResult }
  'onboarding:get-state': { args: []; result: OnboardingState }
  'onboarding:finish': { args: []; result: void }
}

/** Beskeder fra main til renderer. */
export interface EventMap {
  'overlay:state': OverlayState
  'settings:snapshot': SettingsSnapshot
  'onboarding:state': OnboardingState
}

export type InvokeChannel = keyof InvokeMap
export type EventChannel = keyof EventMap
