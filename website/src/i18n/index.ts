import { createContext, useContext, useLayoutEffect, useState } from 'react'
import { da } from './da'
import { en, type Texts } from './en'

const locales = { en, da } satisfies Record<string, Texts>
export type Locale = keyof typeof locales
export const LOCALES: readonly Locale[] = ['en', 'da']

const STORAGE_KEY = 'screenshield-language'

/** Engelsk, medmindre den besøgende selv har valgt dansk før. */
function savedLocale(): Locale {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'da' ? 'da' : 'en'
  } catch {
    // Lagring kan være spærret i browseren.
    return 'en'
  }
}

interface Language {
  locale: Locale
  t: Texts
  setLocale: (locale: Locale) => void
}

export function useLanguageState(): Language {
  const [locale, setLocaleState] = useState(savedLocale)
  const t = locales[locale]
  useLayoutEffect(() => {
    document.documentElement.lang = locale
    document.title = t.meta.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', t.meta.description)
  }, [locale, t])
  const setLocale = (next: Locale): void => {
    setLocaleState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Valget gælder så kun for dette besøg.
    }
  }
  return { locale, t, setLocale }
}

export const LanguageContext = createContext<Language>({
  locale: 'en',
  t: en,
  setLocale: () => undefined
})

export const useLanguage = (): Language => useContext(LanguageContext)
