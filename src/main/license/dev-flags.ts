import { app } from 'electron'

/**
 * UDVIKLER-FLAG: `npm run dev:pro` starter appen med Pro slået til uden licens.
 * Sæt konstanten til false for at fjerne muligheden helt.
 *
 * I et produktions-build er import.meta.env.DEV false, så hele tjekket fjernes fra koden.
 * `npm run verify` kontrollerer det. app.isPackaged er en ekstra spærring.
 */
const ALLOW_DEV_PRO = true

export const isDevPro = (): boolean =>
  import.meta.env.DEV && ALLOW_DEV_PRO && !app.isPackaged && process.argv.includes('--dev-pro')
