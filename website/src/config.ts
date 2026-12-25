/**
 * ALT, DER SKAL UDFYLDES FØR LANCERING, STÅR HER.
 *
 * Et link er en pladsholder, så længe det indeholder REPLACE_ME. Siden viser det da som
 * "klar ved lancering" og sender ingen videre. Filen er offentlig: læg aldrig hemmelige nøgler her.
 */
const PLACEHOLDER = 'REPLACE_ME'

export const config = {
  /** Sidens adresse uden skråstreg til sidst, fx https://screenshield.app. Bruges i delings-tags, robots.txt og sitemap.xml. */
  siteUrl: 'https://REPLACE_ME',
  downloads: {
    /** Appens build laver én dmg til Apple Silicon (arm64) og én til Intel (x64). */
    macosAppleSilicon: 'https://REPLACE_ME/ScreenShield-mac-arm64.dmg',
    macosIntel: 'https://REPLACE_ME/ScreenShield-mac-x64.dmg',
    windows: 'https://REPLACE_ME/ScreenShield-win-x64-setup.exe'
  },
  /** Checkout Links fra Polar.sh-dashboardet i produktion, ikke fra sandbox. */
  checkout: {
    monthly: 'https://REPLACE_ME/polar-checkout-pro-monthly',
    yearly: 'https://REPLACE_ME/polar-checkout-pro-yearly',
    lifetime: 'https://REPLACE_ME/polar-checkout-pro-lifetime'
  },
  /** USD. Skal svare til priserne i Polar.sh og i appens src/shared/plans.ts. */
  prices: { free: 0, monthly: 4.99, yearly: 30, lifetime: 60 },
  proDeviceLimit: 3,
  refundDays: 14,
  supportEmail: 'support@REPLACE_ME',
  /** Her opsiger kunderne deres abonnement. Skift REPLACE_ME ud med organisationens navn i Polar-adressen. */
  customerPortal: 'https://polar.sh/REPLACE_ME/portal',
  /** Vises på de juridiske sider. */
  legal: {
    companyName: 'REPLACE_ME',
    address: 'REPLACE_ME',
    cvr: 'REPLACE_ME',
    /** Datoen, hvor du sidst har godkendt teksterne, som ÅÅÅÅ-MM-DD. */
    lastUpdated: 'REPLACE_ME'
  }
}

export const isPlaceholder = (value: string): boolean => value.includes(PLACEHOLDER)

export const hasPlaceholders = JSON.stringify(config).includes(PLACEHOLDER)

/** Besparelsen ved et år i forhold til tolv måneder, i hele procent. */
export const yearlySavingPercent = Math.round(
  (1 - config.prices.yearly / (config.prices.monthly * 12)) * 100
)
