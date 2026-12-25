import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { JsonStore } from '../src/main/json-store'
import { cleanProfileName, parseProfiles, placeProfile, ProfileStore } from '../src/main/profile-store'
import { ShieldStore } from '../src/main/shield-store'
import { BlurManager } from '../src/main/windows/blur-manager'
import { MAX_PROFILE_NAME_LENGTH, MAX_PROFILES } from '@shared/constants'
import { da } from '@shared/i18n/da'
import { en } from '@shared/i18n/en'
import { defaultSettings } from '@shared/settings'

const windowLog = vi.hoisted((): string[] => [])
vi.mock('electron', () => ({
  app: {},
  shell: {},
  BrowserWindow: class {
    constructor({ x }: { x: number }) {
      windowLog.push(`åbn ${x}`)
      this.destroy = () => void windowLog.push(`luk ${x}`)
    }
    destroy: () => void
    setBounds = () => undefined
    setIgnoreMouseEvents = () => undefined
    showInactive = () => undefined
    on = () => undefined
    loadURL = async () => undefined
  }
}))

const { appearance } = defaultSettings('')
const rect = { x: 10, y: 20, width: 300, height: 200 }
const displays = [{ id: 1, width: 1000, height: 800, shields: [rect] }]
const ID = '11111111-1111-4111-8111-111111111111'

let directory = ''
const file = () => join(directory, 'profiles.json')
const open = () => new ProfileStore(new JsonStore(file(), parseProfiles))
beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), 'screenshield-'))
})

describe('ProfileStore', () => {
  it('gemmer, omdøber og sletter, så det overlever en genstart', () => {
    const store = open()
    expect(store.create('  Teams\n møde ', { ...appearance, customLabel: 'Løn' }, displays)).toBe('ok')
    const [view] = open().views
    expect(view).toMatchObject({ name: 'Teams møde', shieldCount: 1 })
    const id = view?.id ?? ''
    expect(open().get(id)).toMatchObject({ displays, appearance: { customLabel: 'Løn' } })

    expect(store.rename(id, 'Netbank')).toBe('ok')
    expect(store.rename(id, 'NETBANK')).toBe('ok')
    expect(open().views[0]?.name).toBe('NETBANK')
    expect(store.remove(id)).toBe('ok')
    expect(open().views).toEqual([])
    expect(readdirSync(directory)).toEqual(['profiles.json'])
  })
  it('afviser tomme, for lange og brugte navne samt profiler uden skjolde', () => {
    const store = open()
    store.create('A', appearance, displays)
    store.create('B', appearance, displays)
    expect(store.create('a', appearance, displays)).toBe('duplicate-name')
    expect(store.rename(store.views[1]?.id ?? '', 'a')).toBe('duplicate-name')
    expect(store.create('C', appearance, [])).toBe('no-shields')
    expect(store.create(' \n ', appearance, displays)).toBe('invalid-name')
    expect(cleanProfileName('x'.repeat(MAX_PROFILE_NAME_LENGTH))).not.toBeNull()
    expect(cleanProfileName('x'.repeat(MAX_PROFILE_NAME_LENGTH + 1))).toBeNull()
    expect(store.rename(ID, 'D')).toBe('not-found')
    expect(store.remove(ID)).toBe('not-found')
    for (let i = 2; i < MAX_PROFILES; i++) expect(store.create(`P${i}`, appearance, displays)).toBe('ok')
    expect(store.create('En for meget', appearance, displays)).toBe('limit')
  })
  it('gemmer en ødelagt fil som backup og starter tomt', () => {
    writeFileSync(file(), '{"profiles": [{"na')
    const store = open()
    expect(store.views).toEqual([])
    expect(readFileSync(`${file()}.corrupt`, 'utf8')).toBe('{"profiles": [{"na')
    expect(store.create('Ny', appearance, displays)).toBe('ok')
    expect(open().views).toHaveLength(1)
  })
  it('melder fejl og ændrer intet, når filen ikke kan skrives', () => {
    const store = open()
    store.create('A', appearance, displays)
    rmSync(file())
    mkdirSync(join(file(), 'optaget'), { recursive: true })
    expect(store.create('B', appearance, displays)).toBe('failed')
    expect(store.remove(store.views[0]?.id ?? '')).toBe('failed')
    expect(store.views.map((v) => v.name)).toEqual(['A'])
  })
  it('springer ugyldige profiler over og beholder de gyldige', () => {
    const good = { id: ID, name: 'God', appearance: { style: 'ukendt' }, displays }
    const bad = [
      null,
      { ...good },
      { ...good, id: 'x' },
      { ...good, id: ID.replace('1', '2'), name: 5 },
      { ...good, id: ID.replace('1', '3'), displays: [{ ...displays[0], shields: [{ ...rect, x: 1e9 }] }] },
      { ...good, id: ID.replace('1', '4'), displays: [{ ...displays[0], id: '1' }] }
    ]
    expect(parseProfiles({ profiles: [good, ...bad] })).toEqual({
      profiles: [{ id: ID, name: 'God', appearance, displays }]
    })
    for (const input of [undefined, null, {}, { profiles: 'x' }]) {
      expect(parseProfiles(input)).toEqual({ profiles: [] })
    }
  })
})

describe('placering af en profil', () => {
  const screen = (id: number, width: number, height: number) => ({ id, bounds: { width, height } })
  const saved = [
    { id: 1, width: 1000, height: 800, shields: [rect] },
    { id: 2, width: 1920, height: 1080, shields: [{ ...rect, x: 1600, y: 850 }] }
  ]

  it('bruger de samme skærme, når de er tilsluttet', () => {
    const { placements, moved } = placeProfile(saved, [screen(1, 1000, 800), screen(2, 1920, 1080)], 1)
    expect(placements.map((p) => p.displayId)).toEqual([1, 2])
    expect(moved).toBe(false)
  })
  it('finder en skærm, der har fået nyt ID, på størrelsen', () => {
    const connected = [screen(1, 1000, 800), screen(8, 1280, 720), screen(9, 1920, 1080)]
    const { placements, moved } = placeProfile(saved, connected, 1)
    expect(placements.map((p) => p.displayId)).toEqual([1, 9])
    expect(moved).toBe(true)
  })
  it('samler alt på hovedskærmen, når de andre mangler, og holder det inden for den', () => {
    const small = screen(5, 640, 360)
    const { placements } = placeProfile(saved, [small], 5)
    const shields = new ShieldStore()
    shields.replace(placements)
    expect(shields.list(5)).toHaveLength(2)
    for (const s of shields.list(5)) {
      expect(s.x).toBeGreaterThanOrEqual(0)
      expect(s.y).toBeGreaterThanOrEqual(0)
      expect(s.x + s.width).toBeLessThanOrEqual(640)
      expect(s.y + s.height).toBeLessThanOrEqual(360)
    }
  })
  it('klemmer skjolde ind, når samme skærm er blevet mindre', () => {
    const { placements, moved } = placeProfile(saved.slice(1), [screen(2, 1280, 720)], 2)
    const shields = new ShieldStore()
    shields.replace(placements)
    expect(shields.list(2)).toMatchObject([{ x: 980, y: 520, width: 300, height: 200 }])
    expect(moved).toBe(false)
  })
  it('tåler, at ingen skærm er tilsluttet', () => {
    expect(placeProfile(saved, [], 1).placements).toEqual([])
  })
})

describe('systemsløring ved profilskift', () => {
  it('åbner de nye vinduer, før de gamle lukkes', () => {
    const platform = { blurOptions: () => ({}), pinOnTop: () => undefined }
    const blur = new BlurManager(platform as unknown as ConstructorParameters<typeof BlurManager>[0])
    blur.sync([{ id: 'a', bounds: { ...rect, x: 1 } }])
    blur.sync([{ id: 'b', bounds: { ...rect, x: 2 } }])
    expect(windowLog).toEqual(['åbn 1', 'åbn 2', 'luk 1'])
  })
})

describe('tekster til profiler', () => {
  it('har de samme nøgler på dansk og engelsk', () => {
    const keys = (texts: typeof da) => [
      Object.keys(texts.settings.profiles),
      Object.keys(texts.settings.profiles.results),
      Object.keys(texts.tray),
      Object.keys(texts.notifications)
    ]
    expect(keys(en)).toEqual(keys(da))
  })
  it('nævner den rigtige grænse for navne', () => {
    for (const texts of [da, en]) {
      expect(texts.settings.profiles.results['invalid-name']).toContain(String(MAX_PROFILE_NAME_LENGTH))
    }
  })
})
