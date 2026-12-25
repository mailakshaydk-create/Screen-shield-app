import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'
import type { Plugin } from 'vite'

const shared = resolve(import.meta.dirname, 'src/shared')
const rendererRoot = resolve(import.meta.dirname, 'src/renderer')

/** Streng CSP i produktion. I dev kræver Vites hot reload inline-scripts og websockets. */
function productionCsp(): Plugin {
  const policy = [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    "base-uri 'none'",
    "form-action 'none'"
  ].join('; ')
  return {
    name: 'screenshield-csp',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend'
      }
    ]
  }
}

// main og preload bygges til CommonJS (.js, og package.json har ikke "type": "module").
// Et sandboxet preload-script SKAL være én CommonJS-fil, så hold preload fri for runtime-pakker.
export default defineConfig({
  main: {
    resolve: { alias: { '@shared': shared } },
    build: {
      rollupOptions: {
        input: { index: resolve(import.meta.dirname, 'src/main/index.ts') },
        output: { format: 'cjs', entryFileNames: '[name].js' }
      }
    }
  },
  preload: {
    resolve: { alias: { '@shared': shared } },
    build: {
      rollupOptions: {
        input: { index: resolve(import.meta.dirname, 'src/preload/index.ts') },
        output: { format: 'cjs', entryFileNames: '[name].js' }
      }
    }
  },
  renderer: {
    root: rendererRoot,
    resolve: { alias: { '@shared': shared } },
    plugins: [react(), tailwindcss(), productionCsp()],
    build: {
      rollupOptions: {
        input: {
          overlay: resolve(rendererRoot, 'overlay.html'),
          settings: resolve(rendererRoot, 'settings.html'),
          onboarding: resolve(rendererRoot, 'onboarding.html')
        }
      }
    }
  }
})
