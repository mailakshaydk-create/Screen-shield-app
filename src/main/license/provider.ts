export type ActivationFailure =
  | 'invalid-key'
  | 'expired'
  | 'revoked'
  | 'activation-limit'
  | 'wrong-product'
  /** Udbyderen afviste nøglen uden en årsag, vi kender. */
  | 'refused'

export type ActivationResult =
  | { ok: true; activationId: string }
  | { ok: false; reason: ActivationFailure }

export type ValidationResult =
  | { ok: true }
  | { ok: false; reason: 'expired' | 'revoked' | 'invalid' }

/**
 * Alt, appen ved om betalingsudbyderen. En ny udbyder kræver kun en ny implementering
 * af denne grænseflade og én ændret linje i create-provider.ts.
 *
 * Et klart nej returneres som { ok: false }. Alt andet kastes som LicenseProviderError,
 * så en teknisk fejl aldrig bliver tolket som en ugyldig licens.
 */
export interface LicenseProvider {
  /** Gemmes sammen med licensen, så en licens fra en anden udbyder aldrig genbruges. */
  readonly id: string
  activate(key: string, deviceName: string): Promise<ActivationResult>
  validate(key: string, activationId: string): Promise<ValidationResult>
  /** Lykkes også, hvis enheden allerede er fjernet. */
  deactivate(key: string, activationId: string): Promise<void>
}

/** network: ingen forbindelse. timeout: intet svar i tide. unavailable: serveren svarede, men ikke brugbart. */
export type ProviderErrorCode = 'network' | 'timeout' | 'unavailable'

export class LicenseProviderError extends Error {
  constructor(
    readonly code: ProviderErrorCode,
    message: string,
    options?: ErrorOptions
  ) {
    super(message, options)
  }
}
