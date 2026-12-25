export interface LicenseConfig {
  storeId: number
  productId: number
}

const toId = (value: string | undefined): number | null => {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

/**
 * Offentlige ID'er fra .env, bagt ind ved build. License API'et kræver ingen API-nøgle,
 * så der skal aldrig ligge en hemmelighed her. Uden ID'er er aktivering slået fra.
 */
export function readLicenseConfig(
  store: string | undefined,
  product: string | undefined
): LicenseConfig | null {
  const storeId = toId(store)
  const productId = toId(product)
  return storeId !== null && productId !== null ? { storeId, productId } : null
}
