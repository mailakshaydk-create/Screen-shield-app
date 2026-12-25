import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { LicenseRecord } from '../src/main/license/license-service'
import { textsFor } from '@shared/i18n'
import type { OverlayState, Rect, SettingsSnapshot } from '@shared/types'

/** Starter hele main-processen mod en simuleret Electron og styrer den gennem de rigtige IPC-kald. */
type Listener = (...args: never[]) => void
interface MenuItem {
  label?: string
  enabled?: boolean
  click?: () => void
  submenu?: MenuItem[]
}
interface FakeWindow {
  options: { webPreferences: Record<string, unknown> }
  webContents: { mainFrame: object; emit: (name: string, ...args: unknown[]) => void }
  bounds: Rect
  destroyed: boolean
  shows: number
  mouse: unknown[]
  messages: { channel: string; payload: unknown }[]
  emit: (name: string, ...args: unknown[]) => void
}

const fake = vi.hoisted(() => {
  class Emitter {
    readonly listeners = new Map<string, Set<Listener>>()
    on = (name: string, listener: Listener): void => {
      this.listeners.set(name, (this.listeners.get(name) ?? new Set()).add(listener))
    }
    once = this.on
    off = (name: string, listener: Listener): void => void this.listeners.get(name)?.delete(listener)
    emit = (name: string, ...args: unknown[]): void => {
      for (const listener of [...(this.listeners.get(name) ?? [])]) listener(...(args as never[]))
    }
    count = (): number => [...this.listeners.values()].reduce((sum, set) => sum + set.size, 0)
  }
  const state = {
    userData: '',
    lock: true,
    packaged: true,
    quits: 0,
    trays: 0,
    traysDestroyed: 0,
    taken: [] as string[],
    shortcuts: new Map<string, () => void>(),
    login: { openAtLogin: false } as Record<string, unknown>,
    loginCalls: [] as unknown[],
    opened: [] as string[],
    menu: [] as MenuItem[],
    notifications: [] as string[],
    copied: '',
    openedPaths: [] as string[],
    openPathError: '',
    displays: [] as { id: number; bounds: Rect }[],
    windows: [] as FakeWindow[],
    handlers: new Map<string, (event: unknown, ...args: unknown[]) => unknown>(),
    fetch: vi.fn<(url: string, init: RequestInit) => Promise<Response>>(),
    app: new Emitter(),
    screen: new Emitter(),
    theme: new Emitter()
  }
  return { Emitter, state }
})
const { state } = fake

vi.mock('electron', () => {
  class BrowserWindow extends fake.Emitter {
    messages: FakeWindow['messages'] = []
    mouse: unknown[] = []
    destroyed = false
    shows = 0
    bounds: Rect
    webContents = Object.assign(new fake.Emitter(), {
      mainFrame: {},
      getURL: () => 'file:///app/overlay.html',
      setWindowOpenHandler: () => undefined,
      send: (channel: string, payload: unknown) => {
        if (this.destroyed) throw new TypeError('Object has been destroyed')
        this.messages.push({ channel, payload })
      }
    })
    constructor(readonly options: Rect & { webPreferences: Record<string, unknown> }) {
      super()
      const { x, y, width, height } = options
      this.bounds = { x, y, width, height }
      state.windows.push(this as unknown as FakeWindow)
    }
    destroy = () => {
      this.destroyed = true
      this.emit('closed')
    }
    close = () => this.destroy()
    isDestroyed = () => this.destroyed
    getBounds = () => this.bounds
    setBounds = (bounds: Rect) => void (this.bounds = { ...bounds })
    setIgnoreMouseEvents = (...args: unknown[]) => void (this.mouse = args)
    show = () => void this.shows++
    showInactive = () => undefined
    isMinimized = () => false
    isVisible = () => true
    isFocused = () => false
    focus = () => undefined
    blur = () => undefined
    hide = () => undefined
    setFocusable = () => undefined
    setSkipTaskbar = () => undefined
    setAlwaysOnTop = () => undefined
    loadFile = async () => undefined
    loadURL = async () => undefined
  }
  const { app, screen, theme } = state
  Object.defineProperty(app, 'isPackaged', { get: () => state.packaged, configurable: true })
  return {
    app: Object.assign(app, {
      requestSingleInstanceLock: () => state.lock,
      quit: () => void state.quits++,
      exit: (code: number) => {
        throw new Error(`app.exit(${code})`)
      },
      whenReady: async () => undefined,
      getPath: () => state.userData,
      getVersion: () => '1.0.0',
      getPreferredSystemLanguages: () => ['en-US'],
      getLoginItemSettings: () => state.login,
      setLoginItemSettings: (settings: { openAtLogin: boolean }) => {
        state.loginCalls.push(settings)
        state.login = { ...state.login, openAtLogin: settings.openAtLogin }
      }
    }),
    BrowserWindow,
    clipboard: { writeText: (text: string) => void (state.copied = text) },
    globalShortcut: {
      register: (key: string, press: () => void) =>
        !state.taken.includes(key) && !!state.shortcuts.set(key, press),
      unregister: (key: string) => void state.shortcuts.delete(key),
      unregisterAll: () => state.shortcuts.clear()
    },
    ipcMain: {
      handle: (channel: string, handler: (event: unknown) => unknown) =>
        void state.handlers.set(channel, handler)
    },
    Menu: { buildFromTemplate: (items: unknown) => items, setApplicationMenu: () => undefined },
    nativeImage: { createFromPath: () => ({}) },
    nativeTheme: Object.assign(theme, { prefersReducedTransparency: false }),
    net: { fetch: (url: string, init: RequestInit) => state.fetch(url, init) },
    Notification: class {
      static isSupported = () => true
      constructor(readonly options: { title: string }) {}
      on = () => undefined
      once = () => undefined
      show = () => void state.notifications.push(this.options.title)
    },
    screen: Object.assign(screen, {
      getAllDisplays: () => state.displays,
      getPrimaryDisplay: () => state.displays[0],
      getCursorScreenPoint: () => ({ x: 0, y: 0 }),
      getDisplayNearestPoint: () => state.displays[0]
    }),
    session: {
      defaultSession: {
        setPermissionRequestHandler: () => undefined,
        setPermissionCheckHandler: () => undefined,
        setDevicePermissionHandler: () => undefined
      }
    },
    shell: {
      openExternal: async (url: string) => void state.opened.push(url),
      openPath: async (path: string) => {
        state.openedPaths.push(path)
        return state.openPathError
      }
    },
    Tray: class {
      constructor() {
        state.trays++
      }
      on = () => undefined
      setToolTip = () => undefined
      setContextMenu = (menu: MenuItem[]) => void (state.menu = menu)
      destroy = () => void state.traysDestroyed++
    }
  }
})

/** Selve biblioteket og platformsvalget testes i updates.test.ts. */
const updates = vi.hoisted(() => ({
  availability: 'unsupported' as 'ready' | 'unsupported',
  check: vi.fn<() => Promise<string | null>>(),
  download: vi.fn<() => Promise<void>>(),
  install: vi.fn<() => void>()
}))
vi.mock('../src/main/updates/create-update-source', () => ({
  createUpdateSource: () => ({ availability: updates.availability, load: async () => updates })
}))

const HOTKEY = 'Control+Shift+H'
const MAIN = { id: 1, bounds: { x: 0, y: 0, width: 1000, height: 800 } }
const EXTERNAL = { id: 2, bounds: { x: 1000, y: 0, width: 1920, height: 1080 } }
const BENEFIT = '11111111-1111-4111-8111-111111111111'
const rect = { x: 100, y: 100, width: 300, height: 200 }

const open = () => state.windows.filter((win) => !win.destroyed)
const overlayOn = (display: { bounds: Rect }) => {
  const win = open().find((w) => w.bounds.x === display.bounds.x && w.bounds.width === display.bounds.width)
  if (!win) throw new Error('Intet overlay på skærmen')
  return win
}
const settingsWindow = () => open().find((win) => win.bounds.width === 620)
const invoke = async <T = unknown>(win: FakeWindow, channel: string, ...args: unknown[]): Promise<T> => {
  const event = { sender: win.webContents, senderFrame: win.webContents.mainFrame }
  return (await state.handlers.get(channel)?.(event, ...args)) as T
}
const overlayState = (win: FakeWindow) => invoke<OverlayState>(win, 'overlay:get-state')
const press = (key: string) => {
  const callback = state.shortcuts.get(key)
  if (!callback) throw new Error(`${key} er ikke registreret`)
  callback()
}
const changeDisplays = (displays: typeof state.displays, event = 'display-metrics-changed') => {
  state.displays = displays
  state.screen.emit(event)
}

async function start(): Promise<void> {
  await import('../src/main/index')
  await vi.advanceTimersByTimeAsync(0)
}
async function openSettings(): Promise<FakeWindow> {
  state.app.emit('second-instance')
  const win = settingsWindow()
  if (!win) throw new Error('Indstillingsvinduet blev ikke åbnet')
  return win
}
/** Guiden er set, medmindre testen siger andet, så den ikke er i vejen for de andre vinduer. */
function writeSettings(settings: object): void {
  const file = join(state.userData, 'settings.json')
  writeFileSync(file, JSON.stringify({ hasCompletedOnboarding: true, ...settings }))
}
function savePro(settings: object = {}): void {
  const license: LicenseRecord = {
    provider: 'polar',
    key: 'NØGLE-1234',
    activationId: 'a',
    deviceName: 'ScreenShield other ab12cd34',
    state: 'active',
    lastValidatedAt: Date.now()
  }
  writeFileSync(join(state.userData, 'license.json'), JSON.stringify(license))
  writeSettings(settings)
}
const reply = (status: number, body: object) => new Response(JSON.stringify(body), { status })

/** Appen lytter på hele processen. Testværktøjets egne lyttere skal blive. */
const runnerListeners = new Set<unknown>([
  ...process.listeners('uncaughtException'),
  ...process.listeners('unhandledRejection')
])

beforeEach(() => {
  vi.useFakeTimers()
  vi.resetModules()
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
  vi.stubEnv('MAIN_VITE_POLAR_ORGANIZATION_ID', BENEFIT)
  vi.stubEnv('MAIN_VITE_POLAR_BENEFIT_IDS', BENEFIT)
  for (const emitter of [state.app, state.screen, state.theme]) emitter.listeners.clear()
  state.shortcuts.clear()
  state.handlers.clear()
  state.fetch.mockReset().mockResolvedValue(reply(200, { benefit_id: BENEFIT }))
  Object.assign(state, {
    userData: mkdtempSync(join(tmpdir(), 'screenshield-')),
    lock: true,
    packaged: true,
    quits: 0,
    trays: 0,
    traysDestroyed: 0,
    taken: [],
    login: { openAtLogin: false },
    loginCalls: [],
    opened: [],
    menu: [],
    notifications: [],
    copied: '',
    openedPaths: [],
    openPathError: '',
    displays: [MAIN],
    windows: []
  })
  updates.availability = 'unsupported'
  updates.check.mockReset().mockResolvedValue('1.1.0')
  updates.download.mockReset().mockResolvedValue()
  updates.install.mockReset()
  writeSettings({})
})
afterEach(() => {
  for (const event of ['uncaughtException', 'unhandledRejection'] as const) {
    for (const listener of process.listeners(event as 'uncaughtException')) {
      if (!runnerListeners.has(listener)) process.off(event, listener)
    }
  }
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('én kørende app', () => {
  it('afslutter en ekstra proces uden at lave et tray-ikon', async () => {
    state.lock = false
    await start()
    expect(state.quits).toBe(1)
    expect(state.trays).toBe(0)
  })
  it.each(['second-instance', 'activate'])('viser indstillingerne ved %s', async (event) => {
    await start()
    state.app.emit(event)
    state.app.emit(event)
    expect(state.trays).toBe(1)
    expect(open().filter((win) => win.bounds.width === 620)).toHaveLength(1)
    expect(settingsWindow()?.shows).toBe(1)
  })
  it('husker en genåbning, der kommer midt i opstarten', async () => {
    const starting = start()
    await vi.waitFor(() => expect(state.app.listeners.has('second-instance')).toBe(true))
    state.app.emit('second-instance')
    await starting
    expect(settingsWindow()).toBeDefined()
  })
  it('laver et nyt indstillingsvindue, hvis siden er gået ned', async () => {
    await start()
    const first = await openSettings()
    first.webContents.emit('render-process-gone', {}, { reason: 'crashed' })
    await vi.advanceTimersByTimeAsync(1)
    expect(first.destroyed).toBe(true)
    expect(await openSettings()).not.toBe(first)
  })
})

describe('skærme, der skifter under drift', () => {
  it('har altid præcis ét overlay pr. skærm', async () => {
    await start()
    changeDisplays([MAIN, EXTERNAL], 'display-added')
    expect(open()).toHaveLength(2)
    const external = overlayOn(EXTERNAL)
    changeDisplays([MAIN], 'display-removed')
    expect(open()).toHaveLength(1)
    expect(external.destroyed).toBe(true)
    await vi.advanceTimersByTimeAsync(5000)
    expect(open()).toHaveLength(1)
  })
  it('holder skjolde synlige efter rotation og lægger dem på plads igen bagefter', async () => {
    await start()
    press(HOTKEY)
    const win = overlayOn(MAIN)
    const corner = { x: 700, y: 600, width: 300, height: 200 }
    await invoke(win, 'overlay:create-shield', corner)

    changeDisplays([{ id: 1, bounds: { x: 0, y: 0, width: 600, height: 500 } }])
    expect(win.bounds).toMatchObject({ width: 600, height: 500 })
    expect((await overlayState(win)).shields[0]).toMatchObject({ x: 300, y: 300, width: 300, height: 200 })

    changeDisplays([MAIN])
    expect((await overlayState(win)).shields[0]).toMatchObject(corner)
  })
  it('retter ind igen, hvis skærmens mål først falder på plads senere', async () => {
    await start()
    changeDisplays([{ id: 1, bounds: { ...MAIN.bounds, width: 640 } }])
    state.displays = [MAIN]
    await vi.advanceTimersByTimeAsync(1000)
    expect(overlayOn(MAIN).bounds).toEqual(MAIN.bounds)
  })
  it('laver et nyt overlay, hvis systemet selv har lukket det gamle', async () => {
    await start()
    const win = overlayOn(MAIN)
    win.destroyed = true
    win.emit('closed')
    expect(() => changeDisplays([MAIN])).not.toThrow()
    expect(open()).toHaveLength(1)
  })
  it('lader ikke Free komme over ét skjold ved at frakoble en skærm', async () => {
    state.displays = [MAIN, EXTERNAL]
    await start()
    press(HOTKEY)
    expect(await invoke(overlayOn(EXTERNAL), 'overlay:create-shield', rect)).toBe('ok')
    changeDisplays([MAIN])
    expect(await invoke(overlayOn(MAIN), 'overlay:create-shield', rect)).toBe('ok')
    changeDisplays([MAIN, EXTERNAL])
    expect((await overlayState(overlayOn(MAIN))).shields).toHaveLength(1)
    expect((await overlayState(overlayOn(EXTERNAL))).shields).toHaveLength(0)
  })
})

describe('klik igennem skjoldene', () => {
  const passive = [true, { forward: true }]
  it.each(['Escape', HOTKEY])('slår klik igennem til igen, når redigering slutter med %s', async (key) => {
    state.displays = [MAIN, EXTERNAL]
    await start()
    press(HOTKEY)
    await invoke(overlayOn(MAIN), 'overlay:create-shield', rect)
    expect(open().map((win) => win.mouse)).toEqual([[false], [false]])
    press(key)
    expect(open().map((win) => win.mouse)).toEqual([passive, passive])
    expect(state.shortcuts.has('Escape')).toBe(false)
  })
  it('sætter det igen efter et nedbrud og via siden selv', async () => {
    await start()
    const win = overlayOn(MAIN)
    press(HOTKEY)
    await invoke(win, 'overlay:exit-edit')
    expect(win.mouse).toEqual(passive)
    win.mouse = []
    win.webContents.emit('render-process-gone', {}, { reason: 'crashed' })
    await vi.advanceTimersByTimeAsync(500)
    expect(win.mouse).toEqual(passive)
  })
})

describe('IPC', () => {
  it('kører alle vinduer isoleret og i sandbox', async () => {
    await start()
    await openSettings()
    expect(open()).toHaveLength(2)
    for (const { options } of open()) {
      expect(options.webPreferences).toMatchObject({
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true
      })
    }
  })
  it('afviser fremmede vinduer, underrammer og andre vinduers kanaler', async () => {
    await start()
    const settings = await openSettings()
    await expect(invoke(settings, 'overlay:get-state')).rejects.toThrow('Afvist')
    await expect(invoke(overlayOn(MAIN), 'settings:get-snapshot')).rejects.toThrow('Afvist')
    const handler = state.handlers.get('settings:get-snapshot')
    expect(() => handler?.({ sender: settings.webContents, senderFrame: {} })).toThrow('Afvist')
  })
  it('afviser ugyldige skjolde uden at ændre noget', async () => {
    await start()
    press(HOTKEY)
    const win = overlayOn(MAIN)
    for (const bad of [
      null,
      'x',
      { ...rect, width: Number.NaN },
      { ...rect, x: 1e9 },
      { ...rect, height: -5 },
      { ...rect, y: '1' }
    ]) {
      expect(await invoke(win, 'overlay:create-shield', bad)).toBe('invalid')
    }
    expect(await invoke(win, 'overlay:create-shield', rect)).toBe('ok')
    const before = (await overlayState(win)).shields
    await invoke(win, 'overlay:update-shield', before[0]?.id, { ...rect, x: Number.POSITIVE_INFINITY })
    await invoke(win, 'overlay:update-shield', { id: 1 }, rect)
    await invoke(win, 'overlay:remove-shield', '__proto__')
    expect((await overlayState(win)).shields).toEqual(before)
  })
  it('afviser ugyldige indstillinger uden at ændre noget', async () => {
    await start()
    const win = await openSettings()
    const before = await invoke<SettingsSnapshot>(win, 'settings:get-snapshot')
    for (const patch of [
      null,
      [],
      { style: 'glass' },
      { tintColor: 'red' },
      { tintStrength: 101 },
      { tintStrength: Number.NaN },
      { customLabel: 'x'.repeat(61) },
      { ukendt: true },
      { showLabel: false, tintColor: 5 }
    ]) {
      await invoke(win, 'settings:set-appearance', patch)
    }
    await invoke(win, 'settings:set-language', 'fr')
    await invoke(win, 'settings:set-silent-mode', 'ja')
    await invoke(win, 'settings:set-login-item', 1)
    expect(await invoke(win, 'settings:set-hotkey', { toString: 1 })).toBe('invalid')
    expect(await invoke(win, 'settings:activate-license', 'x'.repeat(5000))).toEqual({
      ok: false,
      error: 'invalid-key'
    })
    expect(await invoke(win, 'settings:get-snapshot')).toEqual(before)
    expect(state.fetch).not.toHaveBeenCalled()
    expect(state.loginCalls).toEqual([])
  })
})

describe('genvejstast', () => {
  it.each([
    ['en optaget genvej', 'Control+K', 'conflict'],
    ['en ugyldig genvej', 'H', 'invalid']
  ])('beholder den gamle ved %s, også efter optagelse', async (_, next, expected) => {
    state.taken = ['Control+K']
    await start()
    const win = await openSettings()
    await invoke(win, 'settings:capture-hotkey', true)
    expect(state.shortcuts.has(HOTKEY)).toBe(false)
    expect(await invoke(win, 'settings:set-hotkey', next)).toBe(expected)
    expect([...state.shortcuts.keys()]).toEqual([HOTKEY])
    expect((await invoke<SettingsSnapshot>(win, 'settings:get-snapshot')).settings.hotkey).toBe(HOTKEY)
  })
})

describe('Free og Pro i main', () => {
  it('håndhæver Free, selv om en side forsøger at omgå det', async () => {
    await start()
    const settings = await openSettings()
    await invoke(settings, 'settings:set-appearance', { style: 'pattern', customLabel: 'Hemmeligt' })
    press(HOTKEY)
    const win = overlayOn(MAIN)
    expect(await invoke(win, 'overlay:create-shield', rect)).toBe('ok')
    expect(await invoke(win, 'overlay:create-shield', rect)).toBe('limit')
    expect(await overlayState(win)).toMatchObject({
      plan: 'free',
      effectiveStyle: 'solid',
      label: 'Hidden by ScreenShield'
    })
  })
  it('ignorerer Pro-valg, der er skrevet direkte i filen', async () => {
    const appearance = { style: 'pattern', customLabel: 'Løntal' }
    writeSettings({ appearance })
    await start()
    expect(await overlayState(overlayOn(MAIN))).toMatchObject({
      effectiveStyle: 'solid',
      label: 'Hidden by ScreenShield'
    })
  })
  it('beholder skjolde og gemte valg, når Pro udløber midt i et møde', async () => {
    savePro({ appearance: { style: 'pattern', customLabel: 'Løntal' } })
    await start()
    press(HOTKEY)
    const win = overlayOn(MAIN)
    for (let i = 0; i < 3; i++) expect(await invoke(win, 'overlay:create-shield', rect)).toBe('ok')
    expect(await overlayState(win)).toMatchObject({ effectiveStyle: 'pattern', label: 'Løntal' })

    state.fetch.mockImplementation(async () =>
      reply(404, { error: 'ResourceNotFound', detail: 'License key has expired.' })
    )
    await vi.advanceTimersByTimeAsync(31 * 60 * 60 * 1000)
    const after = await overlayState(win)
    expect(after).toMatchObject({
      plan: 'free',
      effectiveStyle: 'solid',
      label: 'Hidden by ScreenShield',
      canAddShield: false
    })
    expect(after.shields).toHaveLength(3)
    expect(await invoke(win, 'overlay:create-shield', rect)).toBe('limit')
    // Skjoldene kan stadig flyttes og fjernes.
    const [first] = after.shields
    await invoke(win, 'overlay:update-shield', first?.id, { ...rect, x: 5 })
    expect((await overlayState(win)).shields[0]?.x).toBe(5)

    const { settings, license } = await invoke<SettingsSnapshot>(await openSettings(), 'settings:get-snapshot')
    expect(license.problem).toBe('expired')
    expect(settings.appearance).toMatchObject({ style: 'pattern', customLabel: 'Løntal' })
  })
})

describe('profiler', () => {
  const da = textsFor('da')
  const en = textsFor('en')
  const profileMenu = () =>
    state.menu.find((item) => [da.tray.profiles, en.tray.profiles].includes(item.label ?? ''))?.submenu ?? []
  const labels = () => profileMenu().flatMap((item) => item.label ?? [])
  const snapshotOf = (win: FakeWindow) => invoke<SettingsSnapshot>(win, 'settings:get-snapshot')
  const profileFile = () => join(state.userData, 'profiles.json')

  /** Pro med ét skjold på hver skærm og profilen gemt. */
  async function withProfile(name = 'Teams-møde') {
    savePro({ language: 'da', appearance: { style: 'pattern', customLabel: 'Løntal' } })
    state.displays = [MAIN, EXTERNAL]
    await start()
    press(HOTKEY)
    await invoke(overlayOn(MAIN), 'overlay:create-shield', rect)
    await invoke(overlayOn(EXTERNAL), 'overlay:create-shield', { ...rect, x: 1600, y: 850 })
    const win = await openSettings()
    expect(await invoke(win, 'settings:save-profile', name)).toBe('ok')
    const id = (await snapshotOf(win)).profiles[0]?.id ?? ''
    return { win, id }
  }

  it('gemmer og henter placering, skærm, stil og tekst, også efter genstart', async () => {
    const { win } = await withProfile()
    await invoke(win, 'settings:set-appearance', { style: 'solid', customLabel: 'Andet' })
    state.app.emit('before-quit')
    expect(JSON.parse(readFileSync(profileFile(), 'utf8'))).toMatchObject({
      profiles: [{ name: 'Teams-møde', displays: [{ id: 1 }, { id: 2 }] }]
    })

    for (const emitter of [state.app, state.screen, state.theme]) emitter.listeners.clear()
    state.windows = []
    vi.resetModules()
    await start()
    expect((await overlayState(overlayOn(MAIN))).shields).toEqual([])
    profileMenu().find((item) => item.label === 'Teams-møde')?.click?.()
    expect(await overlayState(overlayOn(MAIN))).toMatchObject({
      shields: [rect],
      effectiveStyle: 'pattern',
      label: 'Løntal',
      visible: true,
      editing: false
    })
    expect((await overlayState(overlayOn(EXTERNAL))).shields).toMatchObject([{ ...rect, x: 1600, y: 850 }])
    expect(state.notifications).toEqual([])
  })
  it('erstatter skjoldene i stedet for at lægge flere oveni og viser dem, hvis de var skjult', async () => {
    const { win, id } = await withProfile()
    state.menu.find((item) => item.label === da.tray.toggle)?.click?.()
    expect((await overlayState(overlayOn(MAIN))).visible).toBe(false)
    expect(await invoke(win, 'settings:activate-profile', id)).toBe('ok')
    expect(await invoke(win, 'settings:activate-profile', id)).toBe('ok')
    const after = await overlayState(overlayOn(MAIN))
    expect(after.visible).toBe(true)
    expect(after.shields).toHaveLength(1)
  })
  it('flytter skjolde fra en frakoblet skærm ind på hovedskærmen og siger det', async () => {
    const { win, id } = await withProfile()
    changeDisplays([MAIN])
    expect(await invoke(win, 'settings:activate-profile', id)).toBe('moved')
    const { shields } = await overlayState(overlayOn(MAIN))
    expect(shields).toHaveLength(2)
    for (const s of shields) {
      expect(s.x + s.width).toBeLessThanOrEqual(1000)
      expect(s.y + s.height).toBeLessThanOrEqual(800)
    }
    profileMenu()[0]?.click?.()
    expect(state.notifications).toEqual([da.notifications.profileMovedTitle])
    // Kommer skærmen igen, må de flyttede skjolde ikke dukke op to gange.
    changeDisplays([MAIN, EXTERNAL])
    expect((await overlayState(overlayOn(EXTERNAL))).shields).toEqual([])
  })
  it('omdøber og sletter og opdaterer menuen med det samme', async () => {
    const { win, id } = await withProfile()
    expect(await invoke(win, 'settings:save-profile', ' teams-MØDE ')).toBe('duplicate-name')
    expect(await invoke(win, 'settings:rename-profile', id, 'Bank & demo')).toBe('ok')
    // && vises som ét & i en menu.
    expect(labels()[0]).toBe('Bank && demo')
    expect(await invoke(win, 'settings:delete-profile', id)).toBe('ok')
    expect(labels()).toEqual([da.tray.noProfiles, da.tray.manageProfiles])
    expect(await invoke(win, 'settings:activate-profile', id)).toBe('not-found')
    // Skjoldene bliver, selv om profilen er slettet.
    expect((await overlayState(overlayOn(MAIN))).shields).toHaveLength(1)
  })
  it('skifter sprog i undermenuen med det samme', async () => {
    const { win } = await withProfile()
    expect(labels()).toEqual(['Teams-møde', da.tray.manageProfiles])
    await invoke(win, 'settings:set-language', 'en')
    expect(state.menu.map((item) => item.label)).toContain(en.tray.profiles)
    expect(labels()).toEqual(['Teams-møde', en.tray.manageProfiles])
  })
  it('låser alt i Free, også ved direkte kald', async () => {
    const profile = {
      id: BENEFIT,
      name: 'Gammel',
      displays: [{ id: 1, width: 1000, height: 800, shields: [rect, rect] }]
    }
    const saved = JSON.stringify({ profiles: [profile] })
    writeFileSync(profileFile(), saved)
    await start()
    press(HOTKEY)
    await invoke(overlayOn(MAIN), 'overlay:create-shield', rect)
    const win = await openSettings()
    for (const [channel, ...args] of [
      ['settings:save-profile', 'Ny'],
      ['settings:activate-profile', BENEFIT],
      ['settings:rename-profile', BENEFIT, 'Ny'],
      ['settings:delete-profile', BENEFIT]
    ] as [string, ...string[]][]) {
      expect(await invoke(win, channel, ...args)).toBe('pro-required')
    }
    expect((await overlayState(overlayOn(MAIN))).shields).toHaveLength(1)
    expect(labels()).toEqual([en.tray.profilesPro])
    expect(readFileSync(profileFile(), 'utf8')).toBe(saved)
  })
  it('beholder profilerne låst, når Pro udløber', async () => {
    const { win, id } = await withProfile()
    state.fetch.mockImplementation(async () =>
      reply(404, { error: 'ResourceNotFound', detail: 'License key has expired.' })
    )
    await vi.advanceTimersByTimeAsync(31 * 60 * 60 * 1000)
    expect(labels()).toEqual([da.tray.profilesPro])
    expect(await invoke(win, 'settings:activate-profile', id)).toBe('pro-required')
    expect((await snapshotOf(win)).profiles).toHaveLength(1)
    expect((await overlayState(overlayOn(MAIN))).shields).toHaveLength(1)
  })
  it('afviser ugyldige data og skriver aldrig navne i loggen', async () => {
    const { win, id } = await withProfile('Fyringsrunde')
    for (const name of ['', '   ', 'x'.repeat(41), 'x'.repeat(5000), null, {}]) {
      expect(await invoke(win, 'settings:save-profile', name)).toBe('invalid-name')
      expect(await invoke(win, 'settings:rename-profile', id, name)).toBe('invalid-name')
    }
    for (const bad of ['__proto__', null, 1]) {
      expect(await invoke(win, 'settings:activate-profile', bad)).toBe('not-found')
      expect(await invoke(win, 'settings:delete-profile', bad)).toBe('not-found')
    }
    await invoke(win, 'settings:activate-profile', id)
    await invoke(win, 'settings:copy-diagnostics')
    const text = readFileSync(join(state.userData, 'logs/screenshield.log'), 'utf8') + state.copied
    expect(text).toContain('Profil aktiveret')
    expect(text).not.toMatch(/Fyringsrunde|Løntal/)
  })
})

describe('guiden ved første start', () => {
  const guide = () => open().find((win) => win.bounds.width === 560)
  const saved = () =>
    JSON.parse(readFileSync(join(state.userData, 'settings.json'), 'utf8')) as Record<string, unknown>
  const restart = async () => {
    state.app.emit('before-quit')
    for (const emitter of [state.app, state.screen, state.theme]) emitter.listeners.clear()
    state.windows = []
    vi.resetModules()
    await start()
  }
  const firstStart = async () => {
    rmSync(join(state.userData, 'settings.json'))
    await start()
    const win = guide()
    if (!win) throw new Error('Guiden blev ikke åbnet')
    return win
  }

  it('åbner selv første gang og aldrig igen efter Kom i gang', async () => {
    const win = await firstStart()
    expect(settingsWindow()).toBeUndefined()
    await invoke(win, 'onboarding:finish')
    expect(guide()).toBeUndefined()
    expect(saved()).toMatchObject({ hasCompletedOnboarding: true })
    await restart()
    expect(guide()).toBeUndefined()
  })
  it('regnes som set, når brugeren selv lukker vinduet', async () => {
    const win = await firstStart()
    win.emit('closed')
    expect(saved()).toMatchObject({ hasCompletedOnboarding: true })
  })
  it('kommer igen, hvis appen afsluttes undervejs', async () => {
    const win = await firstStart()
    state.app.emit('before-quit')
    win.emit('closed')
    expect(existsSync(join(state.userData, 'settings.json'))).toBe(false)
    await restart()
    expect(guide()).toBeDefined()
  })
  it('regnes ikke som set, hvis siden går ned', async () => {
    const win = await firstStart()
    win.webContents.emit('render-process-gone', {}, { reason: 'crashed' })
    await vi.advanceTimersByTimeAsync(1)
    expect(win.destroyed).toBe(true)
    expect(existsSync(join(state.userData, 'settings.json'))).toBe(false)
  })
  it('hentes frem, når appen startes igen, mens den er åben', async () => {
    await firstStart()
    state.app.emit('second-instance')
    expect(guide()?.shows).toBe(1)
    expect(settingsWindow()).toBeUndefined()
  })
  it('kan åbnes igen fra indstillingerne, højst én gang ad gangen', async () => {
    await start()
    const win = await openSettings()
    expect(guide()).toBeUndefined()
    await invoke(win, 'settings:open-onboarding')
    await invoke(win, 'settings:open-onboarding')
    expect(open().filter((w) => w.bounds.width === 560)).toHaveLength(1)
    await invoke(guide() as FakeWindow, 'onboarding:finish')
    expect(settingsWindow()).toBeDefined()
  })
  it('følger sprog og genvejstast live', async () => {
    const win = await firstStart()
    const last = () => win.messages.filter((m) => m.channel === 'onboarding:state').at(-1)?.payload
    expect(await invoke(win, 'onboarding:get-state')).toMatchObject({
      locale: 'en',
      hotkeyKeys: ['Ctrl', 'Shift', 'H'],
      hotkeyRegistered: true
    })
    state.menu.find((item) => item.label === textsFor('en').tray.settings)?.click?.()
    const settings = settingsWindow() as FakeWindow
    await invoke(settings, 'settings:set-language', 'da')
    expect(last()).toMatchObject({ locale: 'da' })
    await invoke(settings, 'settings:set-language', 'auto')
    expect(last()).toMatchObject({ locale: 'en' })
    await invoke(settings, 'settings:set-hotkey', 'Control+Alt+K')
    expect(last()).toMatchObject({ hotkeyKeys: ['Ctrl', 'Alt', 'K'], hotkeyLabel: 'Ctrl+Alt+K' })
  })
  it('er isoleret og kan kun bruge sine egne kanaler', async () => {
    const win = await firstStart()
    expect(win.options.webPreferences).toMatchObject({
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: false
    })
    await expect(invoke(win, 'settings:get-snapshot')).rejects.toThrow('Afvist')
    await expect(invoke(win, 'overlay:get-state')).rejects.toThrow('Afvist')
    await expect(invoke(overlayOn(MAIN), 'onboarding:finish')).rejects.toThrow('Afvist')
  })
})

describe('opdateringer', () => {
  const da = textsFor('da').tray
  const en = textsFor('en').tray
  const label = () => state.menu[0]?.label

  it('tjekker kun ved opstart, når brugeren har slået det til', async () => {
    updates.availability = 'ready'
    await start()
    expect(updates.check).not.toHaveBeenCalled()
    const win = await openSettings()
    await invoke(win, 'settings:set-auto-check-updates', 'ja')
    expect((await invoke<SettingsSnapshot>(win, 'settings:get-snapshot')).settings.autoCheckUpdates).toBe(false)
    await invoke(win, 'settings:set-auto-check-updates', true)
    expect(readFileSync(join(state.userData, 'settings.json'), 'utf8')).toContain('"autoCheckUpdates": true')
  })
  it('viser en ny version i menuen på det valgte sprog og henter intet selv', async () => {
    updates.availability = 'ready'
    writeSettings({ autoCheckUpdates: true })
    await start()
    expect(updates.check).toHaveBeenCalledTimes(1)
    expect(label()).toBe(en.updateAvailable('1.1.0'))
    const win = await openSettings()
    await invoke(win, 'settings:set-language', 'da')
    expect(label()).toBe(da.updateAvailable('1.1.0'))
    await vi.advanceTimersByTimeAsync(24 * 60 * 60 * 1000)
    expect(updates.download).not.toHaveBeenCalled()
    expect(state.notifications).toEqual([])
  })
  it('genstarter aldrig fra menuen, kun fra indstillingerne, og gemmer først', async () => {
    updates.availability = 'ready'
    await start()
    press(HOTKEY)
    await invoke(overlayOn(MAIN), 'overlay:create-shield', rect)
    const win = await openSettings()
    await invoke(win, 'settings:install-update')
    await invoke(win, 'settings:check-for-updates')
    await invoke(win, 'settings:download-update')
    expect(label()).toBe(en.updateReady('1.1.0'))
    state.menu[0]?.click?.()
    await vi.advanceTimersByTimeAsync(24 * 60 * 60 * 1000)
    state.app.emit('second-instance')
    expect(updates.install).not.toHaveBeenCalled()
    expect((await overlayState(overlayOn(MAIN))).shields).toHaveLength(1)

    await invoke(win, 'settings:set-appearance', { tintStrength: 61 })
    updates.install.mockImplementation(() => {
      expect(readFileSync(join(state.userData, 'settings.json'), 'utf8')).toContain('"tintStrength": 61')
    })
    await expect(invoke(overlayOn(MAIN), 'settings:install-update')).rejects.toThrow('Afvist')
    await invoke(win, 'settings:install-update')
    expect(updates.install).toHaveBeenCalledTimes(1)
  })
  it('er slået fra, når appen ikke kan opdateres', async () => {
    writeSettings({ autoCheckUpdates: true })
    await start()
    await invoke(await openSettings(), 'settings:check-for-updates')
    expect(updates.check).not.toHaveBeenCalled()
    expect(label()).toBe(en.edit)
  })
})

describe('Start ved login', () => {
  const load = async (platform: 'macos' | 'windows' | 'other') => {
    const { macos } = await import('../src/main/platform/macos')
    const { windows } = await import('../src/main/platform/windows')
    const { other } = await import('../src/main/platform/other')
    return { macos, windows, other }[platform].loginItem
  }

  it('rører aldrig systemet i udvikling eller på Linux', async () => {
    expect((await load('other')).setEnabled(true)).toBe('unsupported')
    state.packaged = false
    for (const platform of ['macos', 'windows'] as const) {
      expect((await load(platform)).setEnabled(true)).toBe('unsupported')
    }
    expect(state.loginCalls).toEqual([])
  })
  it('er slået fra som standard og melder systemets svar', async () => {
    const macos = await load('macos')
    expect(macos.getStatus()).toBe('off')
    expect(macos.setEnabled(true)).toBe('on')
    expect(state.loginCalls).toEqual([{ openAtLogin: true }])
    state.login = { openAtLogin: false, status: 'requires-approval' }
    expect(macos.getStatus()).toBe('needs-approval')
  })
  it('ser, når appen er slået fra i Jobliste på Windows', async () => {
    const windows = await load('windows')
    state.login = { openAtLogin: true, executableWillLaunchAtLogin: false }
    expect(windows.getStatus()).toBe('off')
    state.login = { openAtLogin: true, executableWillLaunchAtLogin: true }
    expect(windows.getStatus()).toBe('on')
    windows.setEnabled(false)
    const installer = readFileSync(join(import.meta.dirname, '../build/installer.nsh'), 'utf8')
    const { name } = state.loginCalls[0] as { name: string }
    expect(installer.split(`"${name}"`)).toHaveLength(3)
  })
})

describe('afslutning', () => {
  it('rydder vinduer, genveje, lyttere og timere og gemmer det sidste', async () => {
    await start()
    const win = await openSettings()
    await invoke(win, 'settings:set-appearance', { tintStrength: 77 })
    changeDisplays([MAIN, EXTERNAL])
    press(HOTKEY)
    state.app.emit('before-quit')
    state.app.emit('before-quit')
    expect(state.shortcuts.size).toBe(0)
    expect(state.screen.count() + state.theme.count()).toBe(0)
    expect(state.traysDestroyed).toBe(1)
    expect(open().every((w) => w === win)).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
    const saved: unknown = JSON.parse(readFileSync(join(state.userData, 'settings.json'), 'utf8'))
    expect(saved).toMatchObject({ appearance: { tintStrength: 77 } })
    // Sene hændelser må ikke genoplive noget.
    state.app.emit('second-instance')
    state.app.emit('activate')
    expect(state.shortcuts.size).toBe(0)
  })
  it('bliver kørende, når alle vinduer er lukket', async () => {
    await start()
    state.app.emit('window-all-closed')
    expect(state.app.listeners.get('window-all-closed')?.size).toBe(1)
    expect(state.quits).toBe(0)
  })
})

describe('diagnostik', () => {
  const logText = () => readFileSync(join(state.userData, 'logs/screenshield.log'), 'utf8')

  it('kopierer system, skærme, sprog og log uden følsomme data', async () => {
    savePro({ language: 'da', appearance: { style: 'pattern', customLabel: 'Fyringsrunde' } })
    state.displays = [MAIN, EXTERNAL]
    await start()
    const win = await openSettings()
    state.app.emit('web-contents-created', {}, win.webContents)
    // Fejl, der citerer nøglen og teksten, som en uheldig fremtidig fejl kunne gøre.
    win.webContents.emit('console-message', {
      level: 'error',
      message: 'Fejl ved Fyringsrunde og NØGLE-1234\n<div>Fyringsrunde</div>',
      lineNumber: 7,
      sourceId: 'file:///C:/Users/Jens/settings.js'
    })
    expect(await invoke(win, 'settings:copy-diagnostics')).toBe(true)
    for (const expected of [
      'App: 1.0.0',
      'System: other ',
      `Node: ${process.versions.node}`,
      'Displays: 2',
      'Language: da (da)',
      'Plan: pro',
      'Appen starter',
      '(settings.js:7)'
    ]) {
      expect(state.copied).toContain(expected)
    }
    for (const text of [state.copied, logText()]) {
      for (const secret of ['Fyringsrunde', 'NØGLE', '1234', 'ab12cd34', 'Jens', '<div>']) {
        expect(text).not.toContain(secret)
      }
    }
  })
  it('lækker ikke nøglen fra en ødelagt licensfil', async () => {
    writeFileSync(join(state.userData, 'license.json'), 'HEMMELIG')
    await start()
    expect(logText()).toContain('license.json er ødelagt')
    expect(logText()).not.toContain('HEMMELIG')
  })
  it('gemmer ventende ændringer og kører videre efter en uventet fejl', async () => {
    await start()
    const win = await openSettings()
    await invoke(win, 'settings:set-appearance', { tintStrength: 42 })
    const added = process.listeners('uncaughtException').filter((l) => !runnerListeners.has(l))
    expect(added).toHaveLength(1)
    added[0]?.(new Error('uheld'), 'uncaughtException')
    expect(readFileSync(join(state.userData, 'settings.json'), 'utf8')).toContain('"tintStrength": 42')
    expect(logText()).toContain('Uventet fejl Error: uheld')
    expect(state.quits).toBe(0)
  })
  it('åbner logmappen og melder, hvis det ikke kan lade sig gøre', async () => {
    await start()
    const win = await openSettings()
    expect(await invoke(win, 'settings:open-logs')).toBe(true)
    expect(state.openedPaths).toEqual([join(state.userData, 'logs')])
    state.openPathError = 'Ingen adgang'
    expect(await invoke(win, 'settings:open-logs')).toBe(false)
    await expect(invoke(overlayOn(MAIN), 'settings:copy-diagnostics')).rejects.toThrow('Afvist')
  })
  it('skriver ikke i loggen fra den ekstra proces', async () => {
    state.lock = false
    await start()
    expect(() => logText()).toThrow()
  })
})

describe('links og navigation', () => {
  it('åbner kun https uden for appen', async () => {
    const { openExternalLink } = await import('../src/main/security')
    for (const url of [
      'http://example.com',
      'file:///etc/passwd',
      'javascript:alert(1)',
      'ms-settings:privacy',
      'https://bruger:kode@example.com',
      'https:',
      ''
    ]) {
      openExternalLink(url)
    }
    expect(state.opened).toEqual([])
    openExternalLink('https://polar.sh/docs')
    expect(state.opened).toEqual(['https://polar.sh/docs'])
  })
  it('blokerer popups, navigation, omdirigering og webview', async () => {
    const { hardenWebContents } = await import('../src/main/security')
    const { app } = await import('electron')
    hardenWebContents(app)
    let popup: ((details: { url: string }) => { action: string }) | undefined
    const contents = Object.assign(new fake.Emitter(), {
      getURL: () => 'file:///app/settings.html',
      setWindowOpenHandler: (handler: typeof popup) => void (popup = handler)
    })
    state.app.emit('web-contents-created', {}, contents)
    expect(popup?.({ url: 'file:///x' })).toEqual({ action: 'deny' })
    const blocked = (name: string, over: object = {}) => {
      const preventDefault = vi.fn()
      contents.emit(name, { isMainFrame: true, url: 'https://example.com', preventDefault, ...over })
      return preventDefault.mock.calls.length === 1
    }
    expect(blocked('will-frame-navigate')).toBe(true)
    expect(blocked('will-frame-navigate', { isMainFrame: false, url: contents.getURL() })).toBe(true)
    expect(blocked('will-frame-navigate', { url: contents.getURL() })).toBe(false)
    expect(blocked('will-redirect')).toBe(true)
    expect(blocked('will-attach-webview')).toBe(true)
  })
})
