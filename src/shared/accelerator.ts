import type { PlatformId } from './types'

const MODIFIERS = ['Command', 'Control', 'Alt', 'Shift'] as const
const NAMED_KEYS: Record<string, string> = {
  Space: 'Space',
  Tab: 'Tab',
  Enter: 'Enter',
  Backspace: 'Backspace',
  Delete: 'Delete',
  Insert: 'Insert',
  Home: 'Home',
  End: 'End',
  PageUp: 'PageUp',
  PageDown: 'PageDown',
  ArrowUp: 'Up',
  ArrowDown: 'Down',
  ArrowLeft: 'Left',
  ArrowRight: 'Right'
}
const KEY_PATTERN = new RegExp(
  `^([A-Z]|[0-9]|F([1-9]|1[0-9]|2[0-4])|${Object.values(NAMED_KEYS).join('|')})$`
)

export function defaultHotkey(platform: PlatformId): string {
  return platform === 'macos' ? 'Command+Shift+H' : 'Control+Shift+H'
}

/** Kræver mindst én af Cmd/Ctrl/Alt plus én almindelig tast, så normal skrivning aldrig kapres. */
export function isValidAccelerator(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const parts = value.split('+')
  const key = parts.pop()
  if (!key || !KEY_PATTERN.test(key)) return false
  if (new Set(parts).size !== parts.length) return false
  if (!parts.every((p) => (MODIFIERS as readonly string[]).includes(p))) return false
  return parts.some((p) => p !== 'Shift')
}

export interface KeyInput {
  key: string
  code: string
  metaKey: boolean
  ctrlKey: boolean
  altKey: boolean
  shiftKey: boolean
}

function keyName(input: KeyInput): string | null {
  // event.key følger tastaturlayoutet, men Option på Mac laver specialtegn: brug da den fysiske tast.
  if (/^[a-z]$/i.test(input.key)) return input.key.toUpperCase()
  const letter = /^Key([A-Z])$/.exec(input.code)
  if (letter && input.altKey) return letter[1] ?? null
  const digit = /^Digit([0-9])$/.exec(input.code)
  if (digit) return digit[1] ?? null
  if (/^F([1-9]|1[0-9]|2[0-4])$/.test(input.key)) return input.key
  return NAMED_KEYS[input.code] ?? null
}

/** Returnerer null, indtil tastetrykket udgør en gyldig genvej. */
export function acceleratorFromKey(input: KeyInput, platform: PlatformId): string | null {
  const key = keyName(input)
  if (!key) return null
  // Windows-tasten er reserveret af systemet og kan ikke bruges pålideligt.
  if (input.metaKey && platform !== 'macos') return null
  const parts: string[] = []
  if (input.metaKey) parts.push('Command')
  if (input.ctrlKey) parts.push('Control')
  if (input.altKey) parts.push('Alt')
  if (input.shiftKey) parts.push('Shift')
  const accelerator = [...parts, key].join('+')
  return isValidAccelerator(accelerator) ? accelerator : null
}

/** Tasterne, som de står på tastaturet, i systemets rækkefølge. */
export function acceleratorKeys(accelerator: string, platform: PlatformId): string[] {
  const parts = accelerator.split('+')
  if (platform === 'macos') {
    const symbols: Record<string, string> = { Control: '⌃', Alt: '⌥', Shift: '⇧', Command: '⌘' }
    const key = parts.pop() ?? ''
    const order = ['Control', 'Alt', 'Shift', 'Command']
    return [...order.filter((m) => parts.includes(m)).map((m) => symbols[m] ?? m), key]
  }
  return parts.map((p) => (p === 'Control' ? 'Ctrl' : p))
}

export function formatAccelerator(accelerator: string, platform: PlatformId): string {
  return acceleratorKeys(accelerator, platform).join(platform === 'macos' ? '' : '+')
}
