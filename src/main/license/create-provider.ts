import { readPolarConfig } from './polar/config'
import { PolarProvider, type Fetch } from './polar/polar-provider'
import type { LicenseProvider } from './provider'

/** Eneste sted, hvor udbyderen vælges. null betyder, at aktivering ikke er sat op i dette build. */
export function createLicenseProvider(fetch: Fetch): LicenseProvider | null {
  const config = readPolarConfig({
    apiUrl: import.meta.env.MAIN_VITE_POLAR_API_URL,
    organizationId: import.meta.env.MAIN_VITE_POLAR_ORGANIZATION_ID,
    benefitIds: import.meta.env.MAIN_VITE_POLAR_BENEFIT_IDS
  })
  return config && new PolarProvider(config, fetch)
}
