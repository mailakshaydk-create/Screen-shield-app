import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { headTags } from './src/head.ts'
import { en } from './src/i18n/en.ts'
import { PAGES, PATHS, pageUrl, siteUrl } from './src/pages.ts'

/**
 * Laver en HTML-fil til hver side, så direkte links og delings-tags virker uden serverregler,
 * samt robots.txt, sitemap.xml og en 404.html, som hostene selv bruger til ukendte adresser.
 */
function staticPages(): Plugin {
  const home = headTags('home', en)
  let outDir = ''
  return {
    name: 'static-pages',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    transformIndexHtml: (html) => html.replace('<!-- head -->', () => home),
    writeBundle() {
      const write = (file: string, content: string): void => writeFileSync(resolve(outDir, file), content)
      const index = readFileSync(resolve(outDir, 'index.html'), 'utf8')
      if (!index.includes(home)) throw new Error('Delings-tags mangler i index.html')
      for (const page of PAGES) {
        if (page !== 'home') write(`${PATHS[page].slice(1)}.html`, index.replace(home, () => headTags(page, en)))
      }
      const { title, description } = en.meta.home
      write(
        '404.html',
        index.replace(
          home,
          () => `<title>${title}</title>\n    <meta name="description" content="${description}" />\n    <meta name="robots" content="noindex" />`
        )
      )
      write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl('/sitemap.xml')}\n`)
      write(
        'sitemap.xml',
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGES.map((page) => `  <url><loc>${pageUrl(page)}</loc></url>`).join('\n')}\n</urlset>\n`
      )
    }
  }
}

export default defineConfig({
  // Siden skal ligge i roden af et domæne eller subdomæne.
  base: '/',
  plugins: [react(), tailwindcss(), staticPages()]
})
