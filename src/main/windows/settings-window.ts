import { app, BrowserWindow, type WebContents } from 'electron'
import type { SettingsSnapshot } from '@shared/types'
import { log } from '../diagnostics/logger'
import { loadView, secureWebPreferences } from './load-view'

interface Hooks {
  onFocus: () => void
  /** Vinduet lukkes, mister fokus eller går ned: en igangværende genvejsoptagelse skal stoppe. */
  onInactive: () => void
}

export class SettingsWindow {
  private win: BrowserWindow | null = null

  constructor(private readonly hooks: Hooks) {}

  /** title gælder, til siden er indlæst. Derefter følger vinduet sidens egen titel. */
  open(title: string): void {
    if (process.platform === 'darwin') app.focus({ steal: true })
    if (this.win) {
      if (this.win.isMinimized()) this.win.restore()
      this.win.show()
      this.win.focus()
      return
    }
    const win = new BrowserWindow({
      width: 620,
      height: 760,
      minWidth: 480,
      minHeight: 480,
      show: false,
      title,
      backgroundColor: '#eef2f3',
      maximizable: false,
      fullscreenable: false,
      autoHideMenuBar: true,
      webPreferences: secureWebPreferences
    })
    this.win = win
    win.once('ready-to-show', () => win.show())
    win.on('focus', this.hooks.onFocus)
    win.on('blur', this.hooks.onInactive)
    win.webContents.on('render-process-gone', (_event, details) => {
      if (details.reason === 'clean-exit') return
      // Et vindue uden side er tomt for altid. Når det lukkes, laver næste åbning et nyt.
      log.error('Indstillingsvinduet gik ned', { reason: details.reason, exitCode: details.exitCode })
      setImmediate(() => {
        if (!win.isDestroyed()) win.destroy()
      })
    })
    win.on('closed', () => {
      if (this.win === win) this.win = null
      this.hooks.onInactive()
    })
    void loadView(win, 'settings')
  }

  send(snapshot: SettingsSnapshot): void {
    if (this.win && !this.win.isDestroyed()) this.win.webContents.send('settings:snapshot', snapshot)
  }

  owns(contents: WebContents): boolean {
    return this.win?.webContents === contents
  }
}
