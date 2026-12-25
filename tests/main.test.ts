import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { HotkeyManager } from '../src/main/hotkey-manager'
import { JsonStore } from '../src/main/json-store'
import { LemonSqueezyClient } from '../src/main/license/lemon-squeezy'
import {
  LicenseService,
  OFFLINE_GRACE_MS,
  type LicenseRecord
} from '../src/main/license/license-service'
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
  it('gemmer, læser og overlever en ødelagt fil', () => {
    const dir = mkdtempSync(join(tmpdir(), 'screenshield-'))
    const file = join(dir, 'a.json')
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const store = new JsonStore(file, (raw) => (raw as { n: number } | undefined) ?? { n: 0 })
    store.save({ n: 5 })
    expect(store.load()).toEqual({ n: 5 })
    writeFileSync(file, '{halv')
    expect(store.load()).toEqual({ n: 0 })
    expect(readdirSync(dir)).toEqual(['a.json.corrupt'])
  })
})

describe('LicenseService', () => {
  const NOW = 1_800_000_000_000
  const reply = (over: object = {}, license: object = {}, productId = 4) => ({
    error: null,
    license_key: { status: 'active', activation_limit: 2, activation_usage: 1, ...license },
    instance: { id: 'inst' },
    meta: { store_id: 1, product_id: productId },
    ...over
  })
  const setup = (
    respond: (action: string) => Response | Promise<Response>,
    record: LicenseRecord | null = null,
    config: { storeId: number; productId: number } | null = { storeId: 1, productId: 4 }
  ) => {
    const calls: string[] = []
    const saved: { value: LicenseRecord | null } = { value: record }
    const client = new LemonSqueezyClient(async (url) => {
      const action = url.split('/').pop() ?? ''
      calls.push(action)
      return respond(action)
    })
    const service = new LicenseService({
      config,
      client,
      store: { load: () => record, save: (r) => void (saved.value = r) },
      devPro: false,
      platform: 'macos',
      onChange: () => undefined,
      now: () => NOW
    })
    return { service, calls, saved }
  }
  const active = (age: number): LicenseRecord => ({
    key: 'abcd-1234',
    instanceId: 'inst',
    state: 'active',
    lastValidatedAt: NOW - age
  })

  it('kalder ikke netværket uden konfiguration', async () => {
    const { service, calls } = setup(() => Response.json({}), null, null)
    expect(await service.activate('k')).toEqual({ ok: false, error: 'not-configured' })
    expect(calls).toEqual([])
    expect(service.plan).toBe('free')
  })
  it('aktiverer Pro og viser kun en maskeret nøgle', async () => {
    const { service, saved } = setup(() => Response.json(reply({ activated: true })))
    expect(await service.activate(' abcd-1234 ')).toEqual({ ok: true })
    expect(service.plan).toBe('pro')
    expect(saved.value?.key).toBe('abcd-1234')
    expect(service.view.maskedKey).toBe('••••1234')
  })
  it('afviser nøgler til andre produkter og frigiver pladsen', async () => {
    const { service, calls } = setup(() => Response.json(reply({ activated: true }, {}, 99)))
    expect(await service.activate('k')).toEqual({ ok: false, error: 'wrong-product' })
    expect(calls).toEqual(['activate', 'deactivate'])
    expect(service.plan).toBe('free')
  })
  it('skelner mellem ukendt nøgle, opbrugt grænse og netværksfejl', async () => {
    const unknown = setup(() => Response.json({ activated: false, error: 'nope' }, { status: 404 }))
    expect(await unknown.service.activate('k')).toEqual({ ok: false, error: 'invalid-key' })
    const full = setup(() =>
      Response.json(reply({ activated: false, error: 'limit' }, { activation_usage: 2 }), { status: 400 })
    )
    expect(await full.service.activate('k')).toEqual({ ok: false, error: 'activation-limit' })
    const down = setup(() => new Response('<html>', { status: 502 }))
    expect(await down.service.activate('k')).toEqual({ ok: false, error: 'network' })
  })
  it('beholder Pro offline i 14 dage og ikke længere', async () => {
    const offline = () => Promise.reject(new Error('offline'))
    const fresh = setup(offline, active(OFFLINE_GRACE_MS - 1))
    await fresh.service.revalidate(true)
    expect(fresh.service.plan).toBe('pro')
    const stale = setup(offline, active(OFFLINE_GRACE_MS))
    expect(stale.service.plan).toBe('free')
    expect(stale.service.view.problem).toBe('needs-online-check')
  })
  it('fjerner Pro, når serveren melder licensen udløbet', async () => {
    const { service } = setup(
      () => Response.json(reply({ valid: false }, { status: 'expired' })),
      active(0)
    )
    await service.revalidate(true)
    expect(service.plan).toBe('free')
    expect(service.view.problem).toBe('expired')
  })
})
