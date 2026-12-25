import {
  LicenseProviderError,
  type ActivationResult,
  type LicenseProvider,
  type ValidationResult
} from '../provider'
import { POLAR_DETAILS, POLAR_ERRORS, POLAR_PATHS, type PolarRequests } from './api-contract'
import type { PolarConfig } from './config'

const TIMEOUT_MS = 10_000

export type Fetch = (url: string, init: RequestInit) => Promise<Response>

interface Reply {
  status: number
  body: Record<string, unknown>
}

const asObject = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}

const unexpected = ({ status }: Reply): LicenseProviderError =>
  new LicenseProviderError('unavailable', `Uventet svar fra licensserveren (${status})`)

/** Kun svar med både den rigtige status og den rigtige fejlkode er et klart nej fra Polar. */
const isNotFound = ({ status, body }: Reply): boolean =>
  status === 404 && body.error === POLAR_ERRORS.notFound
const isNotPermitted = ({ status, body }: Reply): boolean =>
  status === 403 && body.error === POLAR_ERRORS.notPermitted

const matches = ({ body }: Reply, pattern: RegExp): boolean =>
  typeof body.detail === 'string' && pattern.test(body.detail)

export class PolarProvider implements LicenseProvider {
  readonly id = 'polar'

  constructor(
    private readonly config: PolarConfig,
    private readonly fetch: Fetch
  ) {}

  async activate(key: string, deviceName: string): Promise<ActivationResult> {
    const reply = await this.post('activate', { ...this.credentials(key), label: deviceName })
    if (isNotFound(reply)) return { ok: false, reason: 'invalid-key' }
    if (isNotPermitted(reply)) {
      if (matches(reply, POLAR_DETAILS.activationLimit)) return { ok: false, reason: 'activation-limit' }
      if (matches(reply, POLAR_DETAILS.expired)) return { ok: false, reason: 'expired' }
      if (matches(reply, POLAR_DETAILS.revoked)) return { ok: false, reason: 'revoked' }
      return { ok: false, reason: 'refused' }
    }
    const { id } = reply.body
    if (reply.status !== 200 || typeof id !== 'string') throw unexpected(reply)
    if (!this.hasBenefit(asObject(reply.body.license_key))) {
      // Nøglen hører til noget andet. Frigiv den plads, vi lige har brugt.
      await this.deactivate(key, id).catch(() => undefined)
      return { ok: false, reason: 'wrong-product' }
    }
    return { ok: true, activationId: id }
  }

  async validate(key: string, activationId: string): Promise<ValidationResult> {
    const reply = await this.post('validate', {
      ...this.credentials(key),
      activation_id: activationId
    })
    if (isNotFound(reply)) {
      if (matches(reply, POLAR_DETAILS.expired)) return { ok: false, reason: 'expired' }
      if (matches(reply, POLAR_DETAILS.revoked)) return { ok: false, reason: 'revoked' }
      return { ok: false, reason: 'invalid' }
    }
    if (reply.status !== 200 || typeof reply.body.benefit_id !== 'string') throw unexpected(reply)
    return this.hasBenefit(reply.body) ? { ok: true } : { ok: false, reason: 'invalid' }
  }

  async deactivate(key: string, activationId: string): Promise<void> {
    const reply = await this.post('deactivate', {
      ...this.credentials(key),
      activation_id: activationId
    })
    if (reply.status !== 204 && !isNotFound(reply)) throw unexpected(reply)
  }

  private credentials(key: string): { key: string; organization_id: string } {
    return { key, organization_id: this.config.organizationId }
  }

  private hasBenefit(licenseKey: Record<string, unknown>): boolean {
    return this.config.benefitIds.includes(String(licenseKey.benefit_id).toLowerCase())
  }

  private async post<A extends keyof PolarRequests>(
    action: A,
    request: PolarRequests[A]
  ): Promise<Reply> {
    const signal = AbortSignal.timeout(TIMEOUT_MS)
    let status: number
    let text: string
    try {
      const response = await this.fetch(`${this.config.apiUrl}${POLAR_PATHS[action]}`, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
        signal
      })
      status = response.status
      text = await response.text()
    } catch (error) {
      throw signal.aborted
        ? new LicenseProviderError('timeout', 'Licensserveren svarede ikke i tide', { cause: error })
        : new LicenseProviderError('network', 'Ingen kontakt til licensserveren', { cause: error })
    }
    try {
      // Deaktivering svarer 204 uden indhold.
      return { status, body: text ? asObject(JSON.parse(text)) : {} }
    } catch {
      // Fx en HTML-side fra en proxy eller et hotelnetværk.
      return { status, body: {} }
    }
  }
}
