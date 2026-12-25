import { config } from './config.ts'

/** Alle sider. Buildet laver en HTML-fil til hver af dem, og sitemap.xml bygges af listen. */
export const PATHS = {
  home: '/',
  privacy: '/privacy',
  terms: '/terms',
  refunds: '/refunds'
} as const

export type Page = keyof typeof PATHS
export type LegalPage = Exclude<Page, 'home'>

export const PAGES = Object.keys(PATHS) as Page[]

/** Fuld adresse til en sti på siden, fx `/og.png`. */
export const siteUrl = (path: string): string => config.siteUrl.replace(/\/+$/, '') + path

export const pageUrl = (page: Page): string => siteUrl(PATHS[page])

/** Ukendte adresser viser forsiden. */
export function pageFromPath(pathname: string): Page {
  const path = pathname.replace(/(\.html)?\/*$/, '') || '/'
  return PAGES.find((page) => PATHS[page] === path) ?? 'home'
}
