import { release } from 'node:os'
import type { LicenseView, SettingsSnapshot } from '@shared/types'
import { log } from './logger'

const LINES = 100

interface ReportInput {
  snapshot: SettingsSnapshot
  packaged: boolean
  displays: number
}

const plan = ({ plan, problem }: LicenseView): string => (problem ? `${plan} (${problem})` : plan)

/** Ren tekst til support. Felterne er på engelsk, uanset appens sprog, så alle rapporter er ens. */
export function buildReport({ snapshot, packaged, displays }: ReportInput): string {
  const { settings, hotkey, platform, version, license, locale } = snapshot
  // Findes kun i Electron. På macOS giver release() versionen af kernen og ikke af systemet.
  const system = (process.getSystemVersion as (() => string) | undefined)?.() ?? release()
  const { electron = '?', chrome = '?', node } = process.versions
  const lines = log.recent(LINES)
  return [
    'ScreenShield diagnostics',
    `Created: ${new Date().toISOString()}`,
    `App: ${version}${packaged ? '' : ' (development)'}`,
    `System: ${platform} ${system} ${process.arch}`,
    `Electron: ${electron}, Chrome: ${chrome}, Node: ${node}`,
    `Displays: ${displays}`,
    `Language: ${locale} (${settings.language})`,
    `Plan: ${plan(license)}`,
    `Updates: ${snapshot.update.state}`,
    `Shortcut active: ${hotkey.registered ? 'yes' : 'no'}`,
    '',
    `Latest log lines (${lines.length}):`,
    ...lines,
    ''
  ].join('\n')
}
