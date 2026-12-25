import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { HotkeyManager } from '../src/main/hotkey-manager'
import { JsonStore } from '../src/main/json-store'
import { ShieldStore } from '../src/main/shield-store'

const rect = { x: 0, y: 0, width: 100, height: 100 }
const bounds = { width: 1000, height: 800 }

describe('ShieldStore', () => {
  it('håndhæver Free-grænsen på tværs af skærme', () => {
    const store = new ShieldStore()
    expect(store.create(1, rect, bounds, 'free', [1, 2])).toBe('ok')
    expect(store.create(2, rect, bounds, 'free', [1, 2])).toBe('limit')
    expect(store.create(2, rect, bounds, 'pro', [1, 2])).toBe('ok')
    expect(store.count([1, 2])).toBe(2)
  })
  it('spærrer ikke for nye skjolde på grund af en frakoblet skærm', () => {
    const store = new ShieldStore()
    store.create(2, rect, bounds, 'free', [1, 2])
    expect(store.canAdd('free', [1])).toBe(true)
    expect(store.list(2)).toHaveLength(1)
  })
})

describe('HotkeyManager', () => {
  const setup = (taken: string[]) => {
    const active = new Set<string>()
    const registry = {
      register: (a: string) => !taken.includes(a) && !!active.add(a),
      unregister: (a: string) => void active.delete(a)
    }
    const manager = new HotkeyManager(registry, 'Control+Shift+H', () => undefined)
    return { active, manager }
  }
  it('beholder den gamle genvej ved konflikt', () => {
    const { active, manager } = setup(['Control+K'])
    manager.activate()
    expect(manager.change('Control+K')).toBe('conflict')
    expect([...active]).toEqual(['Control+Shift+H'])
    expect(manager.change('Control+J')).toBe('ok')
    expect([...active]).toEqual(['Control+J'])
  })
  it('frigiver genvejen under optagelse', () => {
    const { active, manager } = setup([])
    manager.activate()
    manager.setCapturing(true)
    manager.activate()
    expect(active.size).toBe(0)
    manager.setCapturing(false)
    expect(active.size).toBe(1)
  })
  it('melder konflikt ved opstart', () => {
    const { manager } = setup(['Control+Shift+H'])
    expect(manager.activate()).toBe(false)
    expect(manager.status.registered).toBe(false)
  })
})

describe('JsonStore', () => {
  const setup = () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const dir = mkdtempSync(join(tmpdir(), 'screenshield-'))
    const file = join(dir, 'a.json')
    const store = new JsonStore(file, (raw) => (raw as { n: number } | undefined) ?? { n: 0 })
    return { dir, file, store }
  }
  it('gemmer, læser og overlever en ødelagt fil', () => {
    const { dir, file, store } = setup()
    store.save({ n: 5 })
    expect(store.load()).toEqual({ n: 5 })
    writeFileSync(file, '{halv')
    expect(store.load()).toEqual({ n: 0 })
    expect(readdirSync(dir)).toEqual(['a.json.corrupt'])
    expect(readFileSync(`${file}.corrupt`, 'utf8')).toBe('{halv')
    store.save({ n: 7 })
    expect(store.load()).toEqual({ n: 7 })
    expect(readdirSync(dir).sort()).toEqual(['a.json', 'a.json.corrupt'])
  })
  it.each(['', '[1,2]', '"tekst"', '5'])('behandler %j som ødelagt', (content) => {
    const { dir, file, store } = setup()
    writeFileSync(file, content)
    expect(store.load()).toEqual({ n: 0 })
    expect(readdirSync(dir)).toEqual(['a.json.corrupt'])
  })
  it('lader en fil, der ikke kan læses, blive liggende', () => {
    const { dir, file, store } = setup()
    mkdirSync(file)
    expect(store.load()).toEqual({ n: 0 })
    expect(readdirSync(dir)).toEqual(['a.json'])
  })
  it('beholder den gamle fil og rydder op, når en gemning fejler', () => {
    const { dir, file, store } = setup()
    mkdirSync(join(file, 'optaget'), { recursive: true })
    expect(() => store.save({ n: 1 })).not.toThrow()
    expect(readdirSync(dir)).toEqual(['a.json'])
  })
  it('samler hurtige ændringer og gemmer den sidste ved flush', () => {
    const { dir, store } = setup()
    store.saveSoon({ n: 1 })
    store.saveSoon({ n: 2 })
    expect(readdirSync(dir)).toEqual([])
    store.flush()
    expect(store.load()).toEqual({ n: 2 })
  })
})
