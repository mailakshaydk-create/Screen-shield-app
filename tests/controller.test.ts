import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { OverlayState, SettingsSnapshot } from '@shared/types'

interface MenuItem {
  label?: string
}

const fake = vi.hoisted(() => ({
  userData: '',
  systemLanguage: 'en-US',
  trayMenus: [] as MenuItem[][],
  appMenus: [] as MenuItem[][],
  sent: [] as { channel: string; payload: unknown }[]
}))

vi.mock('electron', () => {
  class BrowserWindow {
    readonly webContents = {
      on: () => undefined,
      send: (channel: string, payload: unknown) => void fake.sent.push({ channel, payload })
    }
    on = () => undefined
    once = () => undefined
    show = () => undefined
    hide = () => undefined
    blur = () => undefined
    isFocused = () => false
    isDestroyed = () => false
    setBounds = () => undefined
    setFocusable = () => undefined
    setIgnoreMouseEvents = () => undefined
    loadFile = async () => undefined
  }
  class Tray {
    on = () => undefined
    setToolTip = () => undefined
    setContextMenu = (menu: MenuItem[]) => void fake.trayMenus.push(menu)
  }
  return {
    app: {
      isPackaged: true,
      focus: () => undefined,
      getPath: () => fake.userData,
      getVersion: () => '1.0.0',
      getPreferredSystemLanguages: () => [fake.systemLanguage]
    },
    BrowserWindow,
    globalShortcut: { register: () => true, unregister: () => undefined },
    Menu: {
      buildFromTemplate: (items: MenuItem[]) => items,
      setApplicationMenu: (menu: MenuItem[] | null) => void (menu && fake.appMenus.push(menu))
    },
    nativeImage: { createFromPath: () => ({}) },
    nativeTheme: { on: () => undefined, prefersReducedTransparency: false },
    net: {},
    Notification: { isSupported: () => false },
    screen: {
      on: () => undefined,
      getAllDisplays: () => [{ id: 1, bounds: { x: 0, y: 0, width: 1000, height: 800 } }]
    },
    shell: {},
    Tray
  }
})

const { Controller } = await import('../src/main/controller')
const { installAppMenu } = await import('../src/main/app-menu')
const { textsFor } = await import('@shared/i18n')

const last = <T>(channel: string): T =>
  fake.sent.filter((message) => message.channel === channel).at(-1)?.payload as T
const trayLabels = () => fake.trayMenus.at(-1)?.flatMap((item) => item.label ?? [])
const labels = (locale: 'da' | 'en') => {
  const { edit, toggle, clear, profiles, settings, quit } = textsFor(locale).tray
  return [edit, toggle, clear, profiles, settings, quit]
}

describe('sprogskift i Controller', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    fake.userData = mkdtempSync(join(tmpdir(), 'screenshield-'))
    fake.systemLanguage = 'en-US'
    fake.trayMenus = []
    fake.appMenus = []
    fake.sent = []
    return () => void vi.useRealTimers()
  })

  it('gemmer valget og opdaterer tray, overlay og indstillinger uden genstart', () => {
    const controller = new Controller()
    controller.start()
    controller.openSettings()
    expect(trayLabels()).toEqual(labels('en'))
    expect(last<OverlayState>('overlay:state').label).toBe(textsFor('en').shield.defaultLabel)

    controller.setLanguage('da')
    expect(trayLabels()).toEqual(labels('da'))
    expect(last<OverlayState>('overlay:state')).toMatchObject({
      locale: 'da',
      label: textsFor('da').shield.defaultLabel
    })
    expect(last<SettingsSnapshot>('settings:snapshot')).toMatchObject({
      locale: 'da',
      settings: { language: 'da' }
    })
    const saved: unknown = JSON.parse(readFileSync(join(fake.userData, 'settings.json'), 'utf8'))
    expect(saved).toMatchObject({ language: 'da' })

    controller.setLanguage('auto')
    expect(trayLabels()).toEqual(labels('en'))
  })

  it('åbner en gammel indstillingsfil uden sprog og følger et dansk system', () => {
    fake.systemLanguage = 'da-DK'
    const appearance = { customLabel: 'Løntal' }
    writeFileSync(join(fake.userData, 'settings.json'), JSON.stringify({ appearance }))
    const controller = new Controller()
    expect(controller.snapshot()).toMatchObject({
      locale: 'da',
      settings: { language: 'auto', appearance }
    })
    controller.setLanguage('en')
    expect(controller.snapshot().settings.appearance.customLabel).toBe('Løntal')
  })

  it('genopbygger menulinjen på macOS', () => {
    const original = process.platform
    Object.defineProperty(process, 'platform', { value: 'darwin' })
    try {
      installAppMenu(textsFor('da'))
      installAppMenu(textsFor('en'))
    } finally {
      Object.defineProperty(process, 'platform', { value: original })
    }
    expect(fake.appMenus.map((menu) => menu[1]?.label)).toEqual(['Rediger', 'Edit'])
  })
})
