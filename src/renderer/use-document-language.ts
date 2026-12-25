import { useLayoutEffect } from 'react'
import type { Locale } from '@shared/types'

/** Holder <html lang> og vinduets titel i takt med det valgte sprog. */
export function useDocumentLanguage(locale: Locale | undefined, title: string | undefined): void {
  useLayoutEffect(() => {
    if (locale) document.documentElement.lang = locale
    if (title) document.title = title
  }, [locale, title])
}
