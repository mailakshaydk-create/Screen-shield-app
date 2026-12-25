/**
 * ALT, DER AFHÆNGER AF POLARS API, STÅR HER. Tjek filen mod dokumentationen før lancering.
 *
 * Kontrolleret 25.12.2026 mod API-version 2026-10:
 *   https://polar.sh/docs/features/benefits/validate-license-keys.md
 *   https://polar.sh/docs/api-reference/customer-portal/license-keys/activate.md
 *   https://polar.sh/docs/api-reference/customer-portal/license-keys/validate.md
 *   https://polar.sh/docs/api-reference/customer-portal/license-keys/deactivate.md
 *
 * Endepunkterne under customer-portal er lavet til desktop-apps og kræver ingen token.
 * De må ALDRIG udskiftes med /v1/license-keys/..., som kræver en hemmelig token.
 *
 * Polar-Version sendes bevidst ikke. En fast version bliver fjernet efter højst ni måneder
 * og ville låse alle installerede apps ude. Uden headeren bruger Polar den nyeste version.
 */
export const POLAR_PRODUCTION_URL = 'https://api.polar.sh'

export const POLAR_PATHS = {
  activate: '/v1/customer-portal/license-keys/activate',
  validate: '/v1/customer-portal/license-keys/validate',
  deactivate: '/v1/customer-portal/license-keys/deactivate'
} as const

export interface PolarRequests {
  activate: { key: string; organization_id: string; label: string }
  validate: { key: string; organization_id: string; activation_id: string }
  deactivate: { key: string; organization_id: string; activation_id: string }
}

/** Værdien af `error` i afvisninger. Mangler den, er svaret ikke et rigtigt nej om licensen. */
export const POLAR_ERRORS = { notFound: 'ResourceNotFound', notPermitted: 'NotPermitted' } as const

/**
 * 403 ved aktivering og 404 ved validering dækker flere årsager. Dokumentationen siger, at
 * `detail` viser årsagen, men ikke ordlyden. Mønstrene er fra Polars åbne kildekode
 * (server/polar/license_key/service.py) og kan ændre sig. Så vises en generel besked.
 */
export const POLAR_DETAILS = {
  activationLimit: /limit already reached/i,
  expired: /has expired/i,
  revoked: /no longer active/i
} as const
