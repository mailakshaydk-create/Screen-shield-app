// Statisk kontrol af build-output. Starter ikke Electron.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { builtinModules, createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'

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

/**
 * Indlæser det rigtige build som Windows og macOS med en simuleret Electron. Låsen til én kørende
 * app afvises, så appen selv stopper med det samme, og kun electron-updater bliver prøvet.
 */
function checkUpdater(file) {
  const require = createRequire(import.meta.url)
  const Module = require('node:module')
  const load = Module._load
  const platform = Object.getOwnPropertyDescriptor(process, 'platform')
  const app = {
    isPackaged: true,
    requestSingleInstanceLock: () => false,
    quit: () => undefined,
    getVersion: () => '1.0.0',
    getName: () => 'ScreenShield'
  }
  const electron = { app, autoUpdater: { on: () => undefined } }
  Module._load = (id, ...rest) => (id === 'electron' ? electron : load(id, ...rest))
  try {
    for (const [os, expected] of [['win32', 'NsisUpdater'], ['darwin', 'MacUpdater']]) {
      Object.defineProperty(process, 'platform', { value: os })
      for (const path of Object.keys(require.cache)) {
        if (path.startsWith(resolve(root, 'out'))) delete require.cache[path]
      }
      require(resolve(root, 'out/main/index.js'))
      const { autoUpdater } = require(resolve(root, file)).default
      check(autoUpdater.constructor.name === expected, `electron-updater virker ikke på ${os}`)
    }
  } catch (error) {
    check(false, `electron-updater kan ikke indlæses fra buildet: ${error.message}`)
  } finally {
    Object.defineProperty(process, 'platform', platform)
    Module._load = load
  }
}

if (errors.length === 0) {
  // Den pakkede app har ingen node_modules, så alt andet end electron og Node skal være bundlet.
  const allowed = new Set(['electron', ...builtinModules, ...builtinModules.map((m) => `node:${m}`)])
  const chunks = existsSync(resolve(root, 'out/main/chunks')) ? readdirSync(resolve(root, 'out/main/chunks')) : []
  const mainFiles = ['out/main/index.js', ...chunks.map((f) => `out/main/chunks/${f}`)]
  for (const file of [...mainFiles, 'out/preload/index.js']) {
    const code = read(file)
    check(!/^\s*(import|export)\s/m.test(code), `${file} er ikke CommonJS`)
    for (const [, name] of code.matchAll(/\brequire\(["'`]([^"'`]+)["'`]\)/g)) {
      const local = name.startsWith('.') && existsSync(resolve(root, dirname(file), name))
      const ok = file.includes('preload') ? name === 'electron' : allowed.has(name) || local
      check(ok, `${file} kræver ${name}, som ikke er tilgængelig`)
    }
  }
  const main = mainFiles.map(read).join('\n')
  const updaterFile = mainFiles.slice(1).find((file) => read(file).includes('NsisUpdater'))
  check(updaterFile, 'electron-updater ligger ikke i sin egen fil, så den indlæses ved hver opstart')
  if (updaterFile) checkUpdater(updaterFile)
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
