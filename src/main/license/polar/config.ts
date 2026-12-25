import { POLAR_PRODUCTION_URL } from './api-contract'

export interface PolarConfig {
  apiUrl: string
  organizationId: string
  /** Nøgler til andre ydelser i samme organisation afvises. */
  benefitIds: readonly string[]
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

function toOrigin(value: string): string | null {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' ? url.origin : null
  } catch {
    return null
  }
}

/**
 * Offentlige værdier fra .env, bagt ind ved build. Der skal aldrig ligge en hemmelighed her.
 * Mangler en værdi, eller er den ugyldig, er aktivering slået fra.
 */
export function readPolarConfig(env: {
  apiUrl: string | undefined
  organizationId: string | undefined
  benefitIds: string | undefined
}): PolarConfig | null {
  const apiUrl = toOrigin(env.apiUrl?.trim() || POLAR_PRODUCTION_URL)
  const organizationId = env.organizationId?.trim().toLowerCase() ?? ''
  const benefitIds = (env.benefitIds ?? '')
    .split(',')
    .map((id) => id.trim().toLowerCase())
    .filter(Boolean)
  const valid = UUID.test(organizationId) && benefitIds.length > 0 && benefitIds.every((id) => UUID.test(id))
  return apiUrl && valid ? { apiUrl, organizationId, benefitIds } : null
}
