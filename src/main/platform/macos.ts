import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { app, nativeTheme, shell } from 'electron'
import { FOCUS_SHORTCUTS } from '@shared/constants'
import { log } from '../diagnostics/logger'
import { createLoginItem } from './login-item'
import type { FocusAdapter, PlatformAdapter } from './types'

const run = promisify(execFile)
const SHORTCUTS_CLI = '/usr/bin/shortcuts'

/**
 * macOS har ingen offentlig API til at slå Fokus til. Den understøttede vej er appen Genveje:
 * brugeren opretter selv to genveje med faste navne, og vi kører dem.
 */
const focus: FocusAdapter = {
  async getStatus() {
    try {
      const { stdout } = await run(SHORTCUTS_CLI, ['list'], { timeout: 10_000 })
      const names = stdout.split('\n').map((line) => line.trim())
      const ready = names.includes(FOCUS_SHORTCUTS.on) && names.includes(FOCUS_SHORTCUTS.off)
      return ready ? 'ready' : 'needs-setup'
    } catch {
      return 'needs-setup'
    }
  },
  async setEnabled(enabled) {
    if ((await focus.getStatus()) !== 'ready') return 'not-applied'
    try {
      const name = enabled ? FOCUS_SHORTCUTS.on : FOCUS_SHORTCUTS.off
      await run(SHORTCUTS_CLI, ['run', name], { timeout: 20_000 })
      return 'applied'
    } catch (error) {
      log.error('Fokus-genvejen fejlede', error)
      return 'failed'
    }
  },
  async openSystemSettings() {
    await shell.openExternal('x-apple.systempreferences:com.apple.Focus-Settings.extension')
  }
}

export const macos: PlatformAdapter = {
  id: 'macos',
  focus,
  loginItem: createLoginItem(({ status, openAtLogin }) =>
    status === 'requires-approval' ? 'needs-approval' : openAtLogin ? 'on' : 'off'
  ),
  trayIcon: 'trayTemplate.png',
  configureApp() {
    // I den pakkede app sørger LSUIElement for det samme allerede ved opstart.
    app.setActivationPolicy('accessory')
  },
  nativeBlurSupport() {
    return nativeTheme.prefersReducedTransparency
      ? { supported: false, reason: 'reduced-transparency' }
      : { supported: true }
  },
  overlayOptions: () => ({
    // Et panel kan få tastaturfokus og ligge over fuldskærmsapps uden at aktivere hele appen.
    type: 'panel',
    enableLargerThanScreen: true,
    hiddenInMissionControl: true
  }),
  blurOptions: () => ({
    type: 'panel',
    enableLargerThanScreen: true,
    hiddenInMissionControl: true,
    vibrancy: 'fullscreen-ui',
    // Ellers bliver sløringen inaktiv, fordi vinduet aldrig har fokus.
    visualEffectState: 'active',
    backgroundColor: '#00000000'
  }),
  pinOnTop(win, layer) {
    win.setAlwaysOnTop(true, 'screen-saver', layer === 'overlay' ? 1 : 0)
    win.setVisibleOnAllWorkspaces(true, {
      visibleOnFullScreen: true,
      skipTransformProcessType: true
    })
  }
}
