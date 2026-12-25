// Statisk kontrol af build-output. Starter ikke Electron.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { builtinModules } from 'node:module'
import { resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const read = (file) => readFileSync(resolve(root, file), 'utf8')
const errors = []
const check = (ok, message) => {
  if (!ok) errors.push(message)
}

const required = [
  'out/main/index.js',
  'out/preload/index.js',
  'out/renderer/overlay.html',
  'out/renderer/settings.html',
  'out/renderer/onboarding.html',
  'build/icon.png',
  'build/icon.ico',
  'build/entitlements.mac.plist',
  'build/installer.nsh',
  'resources/tray.png',
  'resources/tray@2x.png',
  'resources/trayTemplate.png',
  'resources/trayTemplate@2x.png'
]
for (const file of required) check(existsSync(resolve(root, file)), `Mangler ${file}`)

if (errors.length === 0) {
  // Den pakkede app har ingen node_modules, så alt andet end electron og Node skal være bundlet.
  const allowed = new Set(['electron', ...builtinModules, ...builtinModules.map((m) => `node:${m}`)])
  for (const file of ['out/main/index.js', 'out/preload/index.js']) {
    const code = read(file)
    check(!/^\s*(import|export)\s/m.test(code), `${file} er ikke CommonJS`)
    for (const [, name] of code.matchAll(/\brequire\(["'`]([^"'`]+)["'`]\)/g)) {
      const ok = file.includes('preload') ? name === 'electron' : allowed.has(name)
      check(ok, `${file} kræver ${name}, som ikke er tilgængelig`)
    }
  }
  const main = read('out/main/index.js')
  check(!main.includes('--dev-pro'), 'Udvikler-flaget til Pro er med i produktions-buildet')
  check(!/polar_[a-z]+_\w{8}/.test(main), 'Der ligger en Polar-token i buildet. Tilbagekald den hos Polar')
  for (const page of ['overlay', 'settings', 'onboarding']) {
    const html = read(`out/renderer/${page}.html`)
    check(html.includes('Content-Security-Policy'), `${page}.html mangler CSP`)
    check(/default-src (?:'|&#39;)none/.test(html) && !html.includes('unsafe-'), `${page}.html har en for løs CSP`)
    for (const [, src] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      check(src.startsWith('./'), `${page}.html: ${src} er ikke en relativ sti`)
      check(existsSync(resolve(root, 'out/renderer', src)), `${page}.html: ${src} findes ikke`)
    }
  }
  const css = readdirSync(resolve(root, 'out/renderer/assets')).filter((f) => f.endsWith('.css'))
  check(
    css.some((f) => read(`out/renderer/assets/${f}`).includes('cursor-crosshair')),
    'Tailwind-klasserne mangler i CSS'
  )
  // Renderer og main skal bruge de samme kanaler.
  const channels = [...read('src/shared/ipc.ts').matchAll(/'((?:overlay|settings|onboarding):[a-z-]+)'/g)]
  for (const [, channel] of channels) {
    for (const file of ['out/main/index.js', 'out/preload/index.js']) {
      check(read(file).includes(channel), `${file} mangler kanalen ${channel}`)
    }
  }
}

if (errors.length > 0) {
  console.error(errors.map((e) => `FEJL: ${e}`).join('\n'))
  process.exit(1)
}
console.log('Build-kontrol bestået')
