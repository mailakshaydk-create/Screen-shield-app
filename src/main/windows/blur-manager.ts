import { BrowserWindow } from 'electron'
import type { Rect } from '@shared/types'
import type { PlatformAdapter } from '../platform'

export interface BlurTarget {
  id: string
  /** Skærmkoordinater i DIP. */
  bounds: Rect
}

/**
 * Vibrancy og acrylic gælder altid et helt vindue. Hvert skjold får derfor sit eget lille
 * vindue under overlayet. Lå materialet på overlayet, ville hele skærmen blive sløret.
 */
export class BlurManager {
  private readonly windows = new Map<string, BrowserWindow>()

  constructor(private readonly platform: PlatformAdapter) {}

  /** Returnerer true, hvis der er kommet nye vinduer, så overlayet skal øverst igen. */
  sync(targets: BlurTarget[]): boolean {
    const wanted = new Set(targets.map((t) => t.id))
    let created = false
    for (const { id, bounds } of targets) {
      const existing = this.windows.get(id)
      if (existing) {
        existing.setBounds(bounds)
        continue
      }
      this.windows.set(id, this.createWindow(id, bounds))
      created = true
    }
    // De gamle lukkes til sidst, så et profilskift ikke afdækker noget imens.
    for (const [id, win] of this.windows) {
      if (wanted.has(id)) continue
      this.windows.delete(id)
      win.destroy()
    }
    return created
  }

  private createWindow(id: string, bounds: Rect): BrowserWindow {
    const win = new BrowserWindow({
      ...bounds,
      show: false,
      frame: false,
      hasShadow: false,
      roundedCorners: false,
      resizable: false,
      movable: false,
      minimizable: false,
      maximizable: false,
      fullscreenable: false,
      focusable: false,
      skipTaskbar: true,
      alwaysOnTop: true,
      ...this.platform.blurOptions(),
      webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
    })
    win.setBounds(bounds)
    win.setIgnoreMouseEvents(true)
    win.loadURL('about:blank').catch(() => undefined)
    win.showInactive()
    this.platform.pinOnTop(win, 'blur')
    // Lukkes vinduet udefra, laver næste sync et nyt.
    win.on('closed', () => {
      if (this.windows.get(id) === win) this.windows.delete(id)
    })
    return win
  }
}
