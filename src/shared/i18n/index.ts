import { da } from './da'

/** Et nyt sprog skal opfylde denne type, så manglende tekster giver en typefejl. */
export type Texts = typeof da

const locales = { da } satisfies Record<string, Texts>
export type Locale = keyof typeof locales

// Engelsk tilføjes ved at oprette en.ts (`export const en: Texts = {…}`), lægge den i
// `locales` og vælge sprog her, fx ud fra app.getLocale().
export const locale: Locale = 'da'
export const t: Texts = locales[locale]
