import { isValidAccelerator } from './accelerator'
import { isHexColor } from './color'
import { MAX_LABEL_LENGTH } from './constants'
import { isLanguagePreference } from './i18n'
import { SHIELD_STYLES, STANDARD_STYLE } from './plans'
import type { Appearance, Settings, ShieldStyle } from './types'

export function defaultSettings(hotkey: string): Settings {
  return {
    language: 'auto',
    hotkey,
    appearance: {
      style: STANDARD_STYLE,
      tintColor: '#1f4e5f',
      tintStrength: 25,
      showLabel: true,
      customLabel: ''
    },
    silentMode: false,
    hasCompletedOnboarding: false,
    autoCheckUpdates: false
  }
}

const asObject = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}

/** Tager kun gyldige felter fra input og beholder base for resten. */
export function mergeAppearance(base: Appearance, input: unknown): Appearance {
  const raw = asObject(input)
  return {
    style: SHIELD_STYLES.includes(raw.style as ShieldStyle) ? (raw.style as ShieldStyle) : base.style,
    tintColor: isHexColor(raw.tintColor) ? raw.tintColor.toLowerCase() : base.tintColor,
    tintStrength:
      typeof raw.tintStrength === 'number' && Number.isFinite(raw.tintStrength)
        ? Math.round(Math.min(Math.max(raw.tintStrength, 0), 100))
        : base.tintStrength,
    showLabel: typeof raw.showLabel === 'boolean' ? raw.showLabel : base.showLabel,
    customLabel:
      typeof raw.customLabel === 'string'
        ? raw.customLabel.slice(0, MAX_LABEL_LENGTH)
        : base.customLabel
  }
}

/** Gør vilkårligt JSON-indhold til gyldige indstillinger. */
export function parseSettings(input: unknown, fallback: Settings): Settings {
  const raw = asObject(input)
  return {
    language: isLanguagePreference(raw.language) ? raw.language : fallback.language,
    hotkey: isValidAccelerator(raw.hotkey) ? raw.hotkey : fallback.hotkey,
    appearance: mergeAppearance(fallback.appearance, raw.appearance),
    silentMode: typeof raw.silentMode === 'boolean' ? raw.silentMode : fallback.silentMode,
    hasCompletedOnboarding:
      typeof raw.hasCompletedOnboarding === 'boolean'
        ? raw.hasCompletedOnboarding
        : fallback.hasCompletedOnboarding,
    autoCheckUpdates:
      typeof raw.autoCheckUpdates === 'boolean' ? raw.autoCheckUpdates : fallback.autoCheckUpdates
  }
}
