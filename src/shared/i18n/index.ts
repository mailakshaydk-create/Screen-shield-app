import type { LanguagePreference, Locale } from '../types'
import { da, type Texts } from './da'
import { en } from './en'

export type { Texts } from './da'

const locales: Record<Locale, Texts> = { da, en }

export const LANGUAGE_PREFERENCES: readonly LanguagePreference[] = ['auto', 'da', 'en']

export const isLanguagePreference = (value: unknown): value is LanguagePreference =>
  (LANGUAGE_PREFERENCES as readonly unknown[]).includes(value)

export const textsFor = (locale: Locale): Texts => locales[locale]

/** systemLanguage er en sprogkode fra OS'et, fx "da-DK". Alt andet end dansk giver engelsk. */
export function resolveLocale(
  preference: LanguagePreference,
  systemLanguage: string | undefined
): Locale {
  if (preference !== 'auto') return preference
  return /^da(?:$|[-_])/i.test(systemLanguage ?? '') ? 'da' : 'en'
}
