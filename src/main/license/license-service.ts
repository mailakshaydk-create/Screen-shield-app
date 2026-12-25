import { randomUUID } from 'node:crypto'
import type { LicenseActionResult, LicenseView, Plan } from '@shared/types'
import type { LicenseConfig } from './config'
import { LicenseNetworkError, type LemonSqueezyClient, type LicenseReply } from './lemon-squeezy'

const DAY = 24 * 60 * 60 * 1000
/** Så længe virker Pro uden kontakt til licensserveren. */
export const OFFLINE_GRACE_MS = 14 * DAY
const RECHECK_AFTER_MS = DAY

export interface LicenseRecord {
  key: string
  instanceId: string
  state: 'active' | 'expired' | 'invalid'
  lastValidatedAt: number
}

export function parseLicenseRecord(input: unknown): LicenseRecord | null {
  if (typeof input !== 'object' || input === null) return null
  const raw = input as Record<string, unknown>
  if (typeof raw.key !== 'string' || typeof raw.instanceId !== 'string') return null
  if (raw.state !== 'active' && raw.state !== 'expired' && raw.state !== 'invalid') return null
  if (typeof raw.lastValidatedAt !== 'number') return null
  return {
    key: raw.key,
    instanceId: raw.instanceId,
    state: raw.state,
    lastValidatedAt: raw.lastValidatedAt
  }
}

interface Deps {
  config: LicenseConfig | null
  client: Pick<LemonSqueezyClient, 'activate' | 'validate' | 'deactivate'>
  store: { load(): LicenseRecord | null; save(record: LicenseRecord | null): void }
  devPro: boolean
  /** Fx "macos". Sendes til Lemon Squeezy som navn på enheden. Computerens navn sendes ikke. */
  platform: string
  onChange: () => void
  now?: () => number
}

export class LicenseService {
  private record: LicenseRecord | null
  private busy = false
  private readonly now: () => number

  constructor(private readonly deps: Deps) {
    this.record = deps.store.load()
    this.now = deps.now ?? Date.now
  }

  get plan(): Plan {
    if (this.deps.devPro) return 'pro'
    return this.record?.state === 'active' && this.withinGrace(this.record) ? 'pro' : 'free'
  }

  get view(): LicenseView {
    const { record } = this
    let problem: LicenseView['problem'] = null
    if (record?.state === 'expired' || record?.state === 'invalid') problem = record.state
    else if (record && !this.withinGrace(record)) problem = 'needs-online-check'
    return {
      plan: this.plan,
      maskedKey: record ? `••••${record.key.slice(-4)}` : null,
      configured: this.deps.config !== null,
      devOverride: this.deps.devPro,
      problem
    }
  }

  activate(rawKey: string): Promise<LicenseActionResult> {
    return this.exclusive(async () => {
      const key = rawKey.trim()
      const { config, client } = this.deps
      if (!config) return { ok: false, error: 'not-configured' }
      if (!key) return { ok: false, error: 'empty-key' }

      const name = `ScreenShield ${this.deps.platform} ${randomUUID().slice(0, 8)}`
      const reply = await client.activate(key, name)
      if (!reply.ok || !reply.instanceId) {
        if (reply.status === 'expired') return { ok: false, error: 'expired' }
        return { ok: false, error: reply.limitReached ? 'activation-limit' : 'invalid-key' }
      }
      if (!this.matchesProduct(reply, config)) {
        // Nøglen hører til noget andet. Frigiv den plads, vi lige har brugt.
        await client.deactivate(key, reply.instanceId).catch(() => undefined)
        return { ok: false, error: 'wrong-product' }
      }
      this.setRecord({
        key,
        instanceId: reply.instanceId,
        state: 'active',
        lastValidatedAt: this.now()
      })
      return { ok: true }
    })
  }

  deactivate(): Promise<LicenseActionResult> {
    return this.exclusive(async () => {
      if (!this.record) return { ok: true }
      // En netværksfejl kastes videre, så pladsen ikke går tabt på serveren.
      // Et afslag betyder, at enheden allerede er fjernet, og så ryddes den også lokalt.
      await this.deps.client.deactivate(this.record.key, this.record.instanceId)
      this.setRecord(null)
      return { ok: true }
    })
  }

  /** Kaldes ved opstart og jævnligt. Netværksfejl ændrer aldrig licensens tilstand. */
  async revalidate(force = false): Promise<void> {
    const { record } = this
    const { config } = this.deps
    if (!record || !config) return
    const age = this.now() - record.lastValidatedAt
    if (!force && age >= 0 && age < RECHECK_AFTER_MS) return
    await this.exclusive(async () => {
      const reply = await this.deps.client.validate(record.key, record.instanceId)
      if (reply.ok && this.matchesProduct(reply, config)) {
        this.setRecord({ ...record, state: 'active', lastValidatedAt: this.now() })
      } else {
        this.setRecord({ ...record, state: reply.status === 'expired' ? 'expired' : 'invalid' })
      }
      return { ok: true }
    })
  }

  private matchesProduct(reply: LicenseReply, config: LicenseConfig): boolean {
    return reply.storeId === config.storeId && reply.productId === config.productId
  }

  private withinGrace(record: LicenseRecord): boolean {
    const age = this.now() - record.lastValidatedAt
    // Et tidspunkt langt ude i fremtiden tyder på, at uret er stillet.
    return age > -DAY && age < OFFLINE_GRACE_MS
  }

  private setRecord(record: LicenseRecord | null): void {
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
      if (!(error instanceof LicenseNetworkError)) console.error('Licensfejl', error)
      return { ok: false, error: 'network' }
    } finally {
      this.busy = false
    }
  }
}
