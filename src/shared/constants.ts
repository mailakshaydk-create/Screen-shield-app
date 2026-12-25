import type { Plan } from './types'

/** Mindste skjold i DIP. Skal kunne rumme luk-knap og hjørnehåndtag. */
export const MIN_SHIELD_SIZE = { width: 56, height: 40 } as const

export const MAX_LABEL_LENGTH = 60

export const SHIELD_LIMIT: Record<Plan, number> = { free: 1, pro: Number.POSITIVE_INFINITY }

/** Navne på de to genveje, brugeren selv opretter i macOS-appen Genveje. */
export const FOCUS_SHORTCUTS = { on: 'ScreenShield Fokus til', off: 'ScreenShield Fokus fra' } as const
