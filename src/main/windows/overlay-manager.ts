import { BrowserWindow, screen, type Display, type WebContents } from 'electron'
import type { OverlayState } from '@shared/types'
import { log } from '../diagnostics/logger'
import type { PlatformAdapter } from '../platform'
import { loadView, secureWebPreferences } from './load-view'

type Mode = 'hidden' | 'passive' | 'editing'

interface Overlay {
  win: BrowserWindow
  mode: Mode | null
}

/** Ét gennemsigtigt overlay-vindue pr. tilsluttet skærm. */
export class OverlayManager {
  private readonly overlays = new Map<number, Overlay>()

  constructor(
    private readonly platform: PlatformAdapter,
    private readonly stateFor: (displayId: number) => OverlayState,
    private readonly onCloseRequest: () => void
  ) {}

  /** Opretter, flytter og lukker vinduer, så de passer til de tilsluttede skærme. */
  syncDisplays(displays: Display[]): void {
    const connected = new Set(displays.map((d) => d.id))
    for (const [id, overlay] of this.overlays) {
      if (connected.has(id)) continue
      this.overlays.delete(id)
      overlay.win.destroy()
    }
    for (const display of displays) {
      const existing = this.overlays.get(display.id)
      if (existing) this.fit(existing.win, display)
      else this.overlays.set(display.id, { win: this.createWindow(display), mode: null })
    }
  }

  /** Sender ny tilstand og skifter vinduernes adfærd, når den har ændret sig. */
  refresh(): void {
    for (const [displayId, overlay] of this.overlays) {
      if (overlay.win.isDestroyed()) continue
      const state = this.stateFor(displayId)
      overlay.win.webContents.send('overlay:state', state)
      const mode: Mode = state.editing
        ? 'editing'
        : state.visible && state.shields.length > 0
          ? 'passive'
          : 'hidden'
      if (mode !== overlay.mode) {
        overlay.mode = mode
        this.applyMode(overlay.win, mode)
      }
    }
  }

  /** Giver skærmen med musen tastaturfokus. */
  focusActive(): void {
    const display = screen.getDisplayNearestPoint(screen.getCursorScreenPoint())
    this.overlays.get(display.id)?.win.focus()
  }

  /** Lægger overlay øverst igen, efter at nye sløringsvinduer er kommet til. */
  raise(): void {
    for (const { win } of this.overlays.values()) {
      if (win.isVisible()) this.platform.pinOnTop(win, 'overlay')
    }
  }

  displayIdFor(contents: WebContents): number | null {
    for (const [id, { win }] of this.overlays) if (win.webContents === contents) return id
    return null
  }

  destroy(): void {
    for (const { win } of this.overlays.values()) win.destroy()
    this.overlays.clear()
  }

  /** Efter et skift i skalering kan Windows regne den første størrelse ud fra den gamle. */
  private fit(win: BrowserWindow, { bounds }: Display): void {
    for (let attempt = 0; attempt < 2; attempt++) {
      const now = win.getBounds()
      const same =
        now.x === bounds.x &&
        now.y === bounds.y &&
        now.width === bounds.width &&
        now.height === bounds.height
      if (same) return
      win.setBounds(bounds)
    }
  }

  private applyMode(win: BrowserWindow, mode: Mode): void {
    if (mode === 'editing') {
      win.setIgnoreMouseEvents(false)
      win.setFocusable(true)
      // På Windows kan setFocusable(true) lægge vinduet på proceslinjen igen.
      win.setSkipTaskbar(true)
      win.showInactive()
      this.platform.pinOnTop(win, 'overlay')
      return
    }
    win.setIgnoreMouseEvents(true, { forward: true })
    if (win.isFocused()) win.blur()
    win.setFocusable(false)
    if (mode === 'passive') {
      win.showInactive()
      this.platform.pinOnTop(win, 'overlay')
    } else {
      win.hide()
    }
  }

  private createWindow(display: Display): BrowserWindow {
    const win = new BrowserWindow({
      ...display.bounds,
      show: false,
      frame: false,
      transparent: true,
      backgroundColor: '#00000000',
      hasShadow: false,
      roundedCorners: false,
      resizable: false,
      movable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      skipTaskbar: true,
      alwaysOnTop: true,
      acceptFirstMouse: true,
      ...this.platform.overlayOptions(),
      webPreferences: { ...secureWebPreferences, backgroundThrottling: false }
    })
    // Gentages efter oprettelse: ved blandet DPI kan den første størrelse blive forkert på Windows.
    win.setBounds(display.bounds)
    // Cmd+W og Alt+F4 skal afslutte redigering, ikke fjerne overlayet.
    win.on('close', (event) => {
      event.preventDefault()
      this.onCloseRequest()
    })
    win.webContents.on('render-process-gone', (_event, details) => {
      log.error('Overlay gik ned og genindlæses', { reason: details.reason, exitCode: details.exitCode })
      setTimeout(() => {
        if (win.isDestroyed()) return
        void loadView(win, 'overlay')
        // Sæt museadfærd og placering igen, så et nedbrud aldrig efterlader et vindue, der fanger klik.
        const overlay = this.overlays.get(display.id)
        if (overlay?.win === win) overlay.mode = null
        this.refresh()
      }, 500)
    })
    // Lukkes vinduet udefra, laver næste ændring af skærmene et nyt.
    win.on('closed', () => {
      if (this.overlays.get(display.id)?.win === win) this.overlays.delete(display.id)
    })
    void loadView(win, 'overlay')
    return win
  }
}
