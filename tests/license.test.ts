import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  LicenseService,
  OFFLINE_GRACE_MS,
  parseLicenseRecord,
  type LicenseRecord
} from '../src/main/license/license-service'
import { readPolarConfig, type PolarConfig } from '../src/main/license/polar/config'
import { PolarProvider } from '../src/main/license/polar/polar-provider'

const NOW = 1_800_000_000_000
const ORG = '11111111-1111-4111-8111-111111111111'
const BENEFIT = '22222222-2222-4222-8222-222222222222'
const ACTIVATION = '33333333-3333-4333-8333-333333333333'
const config: PolarConfig = {
  apiUrl: 'https://sandbox-api.polar.sh',
  organizationId: ORG,
  benefitIds: [BENEFIT]
}

const activated = (benefit = BENEFIT) =>
  Response.json({ id: ACTIVATION, license_key: { benefit_id: benefit, status: 'granted' } })
const validated = (benefit = BENEFIT) => Response.json({ benefit_id: benefit, status: 'granted' })
const notFound = (detail = 'Not found') =>
  Response.json({ error: 'ResourceNotFound', detail }, { status: 404 })
const notPermitted = (detail: string) =>
  Response.json({ error: 'NotPermitted', detail }, { status: 403 })

const active = (over: Partial<LicenseRecord> = {}): LicenseRecord => ({
  provider: 'polar',
  key: 'SHIELD-abcd-1234',
  activationId: ACTIVATION,
  deviceName: 'ScreenShield macos ab12',
  state: 'active',
  lastValidatedAt: NOW,
  ...over
})

function setup(
  respond: (action: string) => Response | Promise<Response>,
  record: LicenseRecord | null = null,
  configured = true
) {
  const calls: { action: string; url: string; init: RequestInit; body: Record<string, unknown> }[] = []
  const saved: { value: LicenseRecord | null } = { value: record }
  const provider = new PolarProvider(config, async (url, init) => {
    const action = url.split('/').pop() ?? ''
    calls.push({ action, url, init, body: JSON.parse(String(init.body)) as Record<string, unknown> })
    return respond(action)
  })
  const service = new LicenseService({
    provider: configured ? provider : null,
    store: { load: () => record, save: (r) => void (saved.value = r) },
    devPro: false,
    platform: 'macos',
    onChange: () => undefined,
    now: () => NOW
  })
  return { service, calls, saved }
}

afterEach(() => void vi.restoreAllMocks())

describe('aktivering', () => {
  it('giver Pro, sender enhedsnavn og viser kun en maskeret nøgle', async () => {
    const { service, calls, saved } = setup(() => activated())
    expect(await service.activate(' SHIELD-abcd-1234 ')).toEqual({ ok: true })
    expect(service.plan).toBe('pro')
    expect(service.view.maskedKey).toBe('••••1234')
    expect(service.view.deviceName).toMatch(/^ScreenShield macos [0-9a-f]{8}$/)
    expect(saved.value).toMatchObject({ provider: 'polar', activationId: ACTIVATION })
    expect(calls[0]?.url).toBe(
      'https://sandbox-api.polar.sh/v1/customer-portal/license-keys/activate'
    )
    expect(calls[0]?.body).toEqual({
      key: 'SHIELD-abcd-1234',
      organization_id: ORG,
      label: service.view.deviceName
    })
  })
  it('sender aldrig en token eller en fast API-version', async () => {
    const { service, calls } = setup(() => activated())
    await service.activate('k')
    const headers = new Headers(calls[0]?.init.headers)
    expect(headers.has('authorization')).toBe(false)
    expect(headers.has('polar-version')).toBe(false)
  })
  it.each([
    ['ukendt nøgle', notFound, 'invalid-key'],
    ['enhedsgrænse', () => notPermitted('License key activation limit already reached'), 'activation-limit'],
    ['udløbet', () => notPermitted('License key has expired.'), 'expired'],
    [
      'annulleret',
      () => notPermitted('License key is no longer active. This license key can not be activated.'),
      'revoked'
    ],
    ['ukendt årsag', () => notPermitted('Noget nyt'), 'refused'],
    ['serverfejl', () => new Response('<html>', { status: 502 }), 'unavailable'],
    ['for mange kald', () => Response.json({}, { status: 429 }), 'unavailable'],
    ['uventet svar', () => Response.json({}), 'unavailable'],
    ['ingen forbindelse', () => Promise.reject(new TypeError('offline')), 'network']
  ])('melder %s', async (_name, respond, error) => {
    const { service, saved } = setup(() => respond())
    expect(await service.activate('k')).toEqual({ ok: false, error })
    expect(service.plan).toBe('free')
    expect(saved.value).toBeNull()
  })
  it('skelner timeout fra manglende forbindelse', async () => {
    vi.spyOn(AbortSignal, 'timeout').mockReturnValue(AbortSignal.abort())
    const { service } = setup(() => Promise.reject(new Error('aborted')))
    expect(await service.activate('k')).toEqual({ ok: false, error: 'timeout' })
  })
  it('afviser nøgler til andre produkter og frigiver pladsen', async () => {
    const { service, calls } = setup((action) =>
      action === 'activate' ? activated(ORG) : new Response(null, { status: 204 })
    )
    expect(await service.activate('k')).toEqual({ ok: false, error: 'wrong-product' })
    expect(calls.map((c) => c.action)).toEqual(['activate', 'deactivate'])
    expect(service.plan).toBe('free')
  })
  it('kalder ikke netværket uden opsætning eller nøgle', async () => {
    const off = setup(() => activated(), null, false)
    expect(await off.service.activate('k')).toEqual({ ok: false, error: 'not-configured' })
    const on = setup(() => activated())
    expect(await on.service.activate('  ')).toEqual({ ok: false, error: 'empty-key' })
    expect([...off.calls, ...on.calls]).toEqual([])
  })
  it('afviser en ny handling, mens en anden er i gang', async () => {
    const { service } = setup(() => activated())
    const first = service.activate('k')
    expect(await service.activate('k')).toEqual({ ok: false, error: 'busy' })
    expect(await first).toEqual({ ok: true })
  })
})

describe('validering', () => {
  it('sender aktiveringens ID og fornyer perioden uden internet', async () => {
    const { service, calls, saved } = setup(() => validated(), active({ lastValidatedAt: NOW - 1000 }))
    await service.revalidate(true)
    expect(calls[0]?.body.activation_id).toBe(ACTIVATION)
    expect(saved.value?.lastValidatedAt).toBe(NOW)
    expect(service.plan).toBe('pro')
  })
  it.each([
    ['udløbet', () => notFound('License key has expired.'), 'expired'],
    ['annulleret', () => notFound('License key is no longer active.'), 'revoked'],
    ['fjernet enhed', () => notFound(), 'invalid'],
    ['andet produkt', () => validated(ORG), 'invalid']
  ])('fjerner Pro ved %s', async (_name, respond, problem) => {
    const { service } = setup(respond, active())
    await service.revalidate(true)
    expect(service.plan).toBe('free')
    expect(service.view.problem).toBe(problem)
  })
  it.each([
    ['manglende internet', () => Promise.reject(new Error('offline'))],
    ['serverfejl', () => new Response('', { status: 503 })],
    ['en fjernet API-version', () => Response.json({ detail: 'Not Found' }, { status: 404 })],
    ['en login-side på et hotelnetværk', () => new Response('<html>')]
  ])('beholder Pro ved %s', async (_name, respond) => {
    const { service, saved } = setup(respond, active({ lastValidatedAt: NOW - OFFLINE_GRACE_MS + 1 }))
    await service.revalidate(true)
    expect(service.plan).toBe('pro')
    expect(saved.value?.state).toBe('active')
  })
  it('kræver et nyt tjek efter 14 dage uden internet', () => {
    const { service } = setup(() => validated(), active({ lastValidatedAt: NOW - OFFLINE_GRACE_MS }))
    expect(service.plan).toBe('free')
    expect(service.view.problem).toBe('needs-online-check')
  })
})

describe('deaktivering', () => {
  it.each([
    ['når Polar bekræfter', () => new Response(null, { status: 204 })],
    ['når enheden allerede er fjernet', () => notFound()]
  ])('rydder licensen %s', async (_name, respond) => {
    const { service, calls, saved } = setup(respond, active())
    expect(await service.deactivate()).toEqual({ ok: true })
    expect(calls[0]?.body.activation_id).toBe(ACTIVATION)
    expect(saved.value).toBeNull()
    expect(service.plan).toBe('free')
  })
  it('beholder licensen ved netværksfejl, så pladsen ikke går tabt', async () => {
    const { service, saved } = setup(() => Promise.reject(new Error('offline')), active())
    expect(await service.deactivate()).toEqual({ ok: false, error: 'network' })
    expect(saved.value).not.toBeNull()
    expect(service.plan).toBe('pro')
  })
})

describe('gemt licens og opsætning', () => {
  it('ignorerer licenser fra en anden udbyder og i gammelt format', () => {
    expect(setup(() => validated(), active({ provider: 'anden' })).service.plan).toBe('free')
    expect(
      parseLicenseRecord({ key: 'k', instanceId: 'i', state: 'active', lastValidatedAt: NOW })
    ).toBeNull()
    expect(parseLicenseRecord(active())).toEqual(active())
  })
  it('kræver gyldige offentlige ID’er og https', () => {
    const env = { apiUrl: undefined, organizationId: ORG, benefitIds: `${BENEFIT}, ${ORG}` }
    expect(readPolarConfig(env)).toEqual({
      apiUrl: 'https://api.polar.sh',
      organizationId: ORG,
      benefitIds: [BENEFIT, ORG]
    })
    expect(readPolarConfig({ ...env, apiUrl: 'http://api.polar.sh' })).toBeNull()
    expect(readPolarConfig({ ...env, organizationId: 'polar_oat_hemmelig' })).toBeNull()
    expect(readPolarConfig({ ...env, benefitIds: '' })).toBeNull()
  })
})
