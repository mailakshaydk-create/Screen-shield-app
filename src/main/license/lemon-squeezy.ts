const API = 'https://api.lemonsqueezy.com/v1/licenses'
const TIMEOUT_MS = 10_000

export type Fetch = (url: string, init: RequestInit) => Promise<Response>

export interface LicenseReply {
  /** Svaret på handlingen: activated, valid eller deactivated. */
  ok: boolean
  error: string
  status: string | null
  limitReached: boolean
  instanceId: string | null
  storeId: number | null
  productId: number | null
}

/** Ingen brugbar kontakt til serveren. Må aldrig tolkes som en ugyldig licens. */
export class LicenseNetworkError extends Error {}

const asObject = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {}
const asNumber = (value: unknown): number | null => (typeof value === 'number' ? value : null)
const asString = (value: unknown): string | null => (typeof value === 'string' ? value : null)

/** Klient til https://docs.lemonsqueezy.com/api/license-api */
export class LemonSqueezyClient {
  constructor(private readonly fetch: Fetch) {}

  activate(key: string, instanceName: string): Promise<LicenseReply> {
    return this.post('activate', 'activated', { license_key: key, instance_name: instanceName })
  }

  validate(key: string, instanceId: string): Promise<LicenseReply> {
    return this.post('validate', 'valid', { license_key: key, instance_id: instanceId })
  }

  deactivate(key: string, instanceId: string): Promise<LicenseReply> {
    return this.post('deactivate', 'deactivated', { license_key: key, instance_id: instanceId })
  }

  private async post(
    action: string,
    flag: string,
    params: Record<string, string>
  ): Promise<LicenseReply> {
    let response: Response
    let body: Record<string, unknown>
    try {
      response = await this.fetch(`${API}/${action}`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams(params).toString(),
        signal: AbortSignal.timeout(TIMEOUT_MS)
      })
      body = asObject(await response.json())
    } catch (error) {
      throw new LicenseNetworkError('Licensserveren svarede ikke', { cause: error })
    }
    const temporary = response.status >= 500 || response.status === 429 || response.status === 408
    const recognised = typeof body[flag] === 'boolean' || typeof body.error === 'string'
    if (temporary || !recognised) {
      throw new LicenseNetworkError(`Uventet svar fra licensserveren (${response.status})`)
    }

    const license = asObject(body.license_key)
    const meta = asObject(body.meta)
    const limit = asNumber(license.activation_limit)
    const usage = asNumber(license.activation_usage)
    return {
      ok: response.ok && body[flag] === true,
      error: asString(body.error) ?? '',
      status: asString(license.status),
      limitReached: limit !== null && usage !== null && usage >= limit,
      instanceId: asString(asObject(body.instance).id),
      storeId: asNumber(meta.store_id),
      productId: asNumber(meta.product_id)
    }
  }
}
