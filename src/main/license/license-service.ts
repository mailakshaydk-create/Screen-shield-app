import { randomUUID } from 'node:crypto'
import type { LicenseActionResult, LicenseView, Plan } from '@shared/types'
import { log } from '../diagnostics/logger'
import { LicenseProviderError, type LicenseProvider } from './provider'

const DAY = 24 * 60 * 60 * 1000
/** Så længe virker Pro uden kontakt til licensserveren. */
export const OFFLINE_GRACE_MS = 14 * DAY
const RECHECK_AFTER_MS = DAY

const STATES = ['active', 'expired', 'revoked', 'invalid'] as const

export interface LicenseRecord {
  provider: string
  key: string
  activationId: string
  deviceName: string
  state: (typeof STATES)[number]
  lastValidatedAt: number
}

export function parseLicenseRecord(input: unknown): LicenseRecord | null {
  if (typeof input !== 'object' || input === null) return null
  const raw = input as Record<string, unknown>
  const { provider, key, activationId, deviceName, lastValidatedAt } = raw
  const state = STATES.find((s) => s === raw.state)
  if (typeof provider !== 'string' || typeof key !== 'string') return null
  if (typeof activationId !== 'string' || typeof deviceName !== 'string') return null
  if (!state || typeof lastValidatedAt !== 'number') return null
  return { provider, key, activationId, deviceName, state, lastValidatedAt }
}

interface Deps {
  /** null, når aktivering ikke er sat op i dette build. */
  provider: LicenseProvider | null
  store: { load(): LicenseRecord | null; save(record: LicenseRecord | null): void }
  devPro: boolean
  /** Fx "macos". Indgår i enhedens navn hos udbyderen. Computerens eget navn sendes ikke. */
  platform: string
  onChange: () => void
  now?: () => number
}

export class LicenseService {
  private record: LicenseRecord | null
  private busy = false
  private readonly now: () => number

  constructor(private readonly deps: Deps) {
    const record = deps.store.load()
    // En licens fra en anden udbyder kan ikke valideres og giver derfor ikke Pro.
    this.record = record && record.provider === deps.provider?.id ? record : null
    this.now = deps.now ?? Date.now
  }

  get plan(): Plan {
    if (this.deps.devPro) return 'pro'
    return this.record?.state === 'active' && this.withinGrace(this.record) ? 'pro' : 'free'
  }

  get view(): LicenseView {
    const { record } = this
    let problem: LicenseView['problem'] = null
    if (record && record.state !== 'active') problem = record.state
    else if (record && !this.withinGrace(record)) problem = 'needs-online-check'
    return {
      plan: this.plan,
      maskedKey: record ? `••••${record.key.slice(-4)}` : null,
      deviceName: record?.deviceName ?? null,
      configured: this.deps.provider !== null,
      devOverride: this.deps.devPro,
      problem
    }
  }

  /** Værdier, der aldrig må stå i loggen. */
  get secrets(): string[] {
    const { record } = this
    return record ? [record.key, record.activationId, record.deviceName] : []
  }

  activate(rawKey: string): Promise<LicenseActionResult> {
    return this.exclusive(async () => {
      const key = rawKey.trim()
      const { provider } = this.deps
      if (!provider) return { ok: false, error: 'not-configured' }
      if (!key) return { ok: false, error: 'empty-key' }

      const deviceName = `ScreenShield ${this.deps.platform} ${randomUUID().slice(0, 8)}`
      const result = await provider.activate(key, deviceName)
      if (!result.ok) return { ok: false, error: result.reason }
      this.setRecord({
        provider: provider.id,
        key,
        activationId: result.activationId,
        deviceName,
        state: 'active',
        lastValidatedAt: this.now()
      })
      return { ok: true }
    })
  }

  deactivate(): Promise<LicenseActionResult> {
    return this.exclusive(async () => {
      const { provider } = this.deps
      if (!provider || !this.record) return { ok: true }
      // En teknisk fejl kastes videre, så pladsen ikke går tabt hos udbyderen.
      await provider.deactivate(this.record.key, this.record.activationId)
      this.setRecord(null)
      return { ok: true }
    })
  }

  /** Kaldes ved opstart og jævnligt. Tekniske fejl ændrer aldrig licensens tilstand. */
  async revalidate(force = false): Promise<void> {
    const { record } = this
    const { provider } = this.deps
    if (!record || !provider) return
    const age = this.now() - record.lastValidatedAt
    if (!force && age >= 0 && age < RECHECK_AFTER_MS) return
    await this.exclusive(async () => {
      const result = await provider.validate(record.key, record.activationId)
      this.setRecord(
        result.ok
          ? { ...record, state: 'active', lastValidatedAt: this.now() }
          : { ...record, state: result.reason }
      )
      return { ok: true }
    })
  }

  private withinGrace(record: LicenseRecord): boolean {
    const age = this.now() - record.lastValidatedAt
    // Et tidspunkt langt ude i fremtiden tyder på, at uret er stillet.
    return age > -DAY && age < OFFLINE_GRACE_MS
  }

  private setRecord(record: LicenseRecord | null): void {
    if (record?.state !== this.record?.state) {
      log.info('Licensens status er ændret', { status: record?.state ?? 'ingen' })
    }
    this.record = record
    this.deps.store.save(record)
    this.deps.onChange()
  }

  private async exclusive(
    action: () => Promise<LicenseActionResult>
  ): Promise<LicenseActionResult> {
    if (this.busy) return { ok: false, error: 'busy' }
    this.busy = true
    try {
      return await action()
    } catch (error) {
      if (error instanceof LicenseProviderError) {
        log.warn('Licensserveren kunne ikke bruges', { code: error.code, reason: error.message })
        return { ok: false, error: error.code }
      }
      log.error('Licensfejl', error)
      return { ok: false, error: 'unavailable' }
    } finally {
      this.busy = false
    }
  }
}
