import { app, BrowserWindow, type BrowserWindowConstructorOptions, type WebContents } from 'electron'
import type { EventMap } from '@shared/ipc'
import { log } from '../diagnostics/logger'
import { loadView, secureWebPreferences } from './load-view'

/** De almindelige vinduer med én side hver, og den besked, siden følger sin tilstand på. */
const CHANNELS = { settings: 'settings:snapshot', onboarding: 'onboarding:state' } as const
type View = keyof typeof CHANNELS

interface Hooks {
  onFocus?: () => void
  onBlur?: () => void
  /** crashed: siden gik ned, så det var ikke brugeren, der lukkede vinduet. */
  onClosed?: (crashed: boolean) => void
}

/** Et vindue, der højst findes én gang. Laves først, når det åbnes, og lukkes helt igen. */
export class ViewWindow<V extends View> {
  private win: BrowserWindow | null = null

  constructor(
    private readonly view: V,
    private readonly options: Omit<BrowserWindowConstructorOptions, 'webPreferences' | 'show'>,
    private readonly hooks: Hooks = {}
  ) {}

  get isOpen(): boolean {
    return this.win !== null
  }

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
      ...this.options,
      show: false,
      title,
      maximizable: false,
      fullscreenable: false,
      autoHideMenuBar: true,
      webPreferences: secureWebPreferences
    })
    this.win = win
    let crashed = false
    win.once('ready-to-show', () => win.show())
    win.on('focus', () => this.hooks.onFocus?.())
    win.on('blur', () => this.hooks.onBlur?.())
    win.webContents.on('render-process-gone', (_event, { reason, exitCode }) => {
      if (reason === 'clean-exit') return
      // Et vindue uden side er tomt for altid. Når det lukkes, laver næste åbning et nyt.
      log.error(`Vinduet ${this.view} gik ned`, { reason, exitCode })
      crashed = true
      setImmediate(() => {
        if (!win.isDestroyed()) win.destroy()
      })
    })
    win.on('closed', () => {
      if (this.win === win) this.win = null
      this.hooks.onClosed?.(crashed)
    })
    void loadView(win, this.view)
  }

  close(): void {
    this.win?.close()
  }

  send(state: EventMap[(typeof CHANNELS)[V]]): void {
    if (this.win && !this.win.isDestroyed()) {
      this.win.webContents.send(CHANNELS[this.view], state)
    }
  }

  owns(contents: WebContents): boolean {
    return this.win?.webContents === contents
  }
}
