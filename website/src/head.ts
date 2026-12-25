import type { Texts } from './i18n/en'
import { pageUrl, siteUrl, type Page } from './pages.ts'

const escape = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Titel, beskrivelse og delings-tags. Skrives i HTML-filerne af buildet, fordi delingstjenester ikke kører JavaScript. */
export function headTags(page: Page, t: Texts): string {
  const { title, description } = t.meta[page]
  const url = escape(pageUrl(page))
  const image = escape(siteUrl('/og.png'))
  const meta = (kind: 'name' | 'property', key: string, value: string): string =>
    `<meta ${kind}="${key}" content="${escape(value)}" />`
  return [
    `<title>${escape(title)}</title>`,
    meta('name', 'description', description),
    `<link rel="canonical" href="${url}" />`,
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', 'ScreenShield'),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:url', url),
    meta('property', 'og:locale', 'en_US'),
    meta('property', 'og:locale:alternate', 'da_DK'),
    meta('property', 'og:image', image),
    meta('property', 'og:image:type', 'image/png'),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', t.meta.imageAlt),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', image),
    meta('name', 'twitter:image:alt', t.meta.imageAlt)
  ].join('\n    ')
}
