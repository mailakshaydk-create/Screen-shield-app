import { app } from 'electron'

/**
 * UDVIKLER-FLAG: `npm run dev:pro` starter appen med Pro slået til uden licens.
 * Virker aldrig i en pakket app. Sæt konstanten til false for at fjerne muligheden helt.
 */
const ALLOW_DEV_PRO = true

export const isDevPro = (): boolean =>
  ALLOW_DEV_PRO && !app.isPackaged && process.argv.includes('--dev-pro')
