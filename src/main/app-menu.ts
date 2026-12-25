import { Menu } from 'electron'
import type { Texts } from '@shared/i18n'

/** På macOS virker Cmd+C og Cmd+V kun i tekstfelter, når appen har en Rediger-menu. */
export function installAppMenu(t: Texts): void {
  if (process.platform !== 'darwin') {
    Menu.setApplicationMenu(null)
    return
  }
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      { label: t.appName, submenu: [{ role: 'quit', label: t.tray.quit }] },
      {
        label: t.menu.edit,
        submenu: [
          { role: 'undo', label: t.menu.undo },
          { role: 'redo', label: t.menu.redo },
          { type: 'separator' },
          { role: 'cut', label: t.menu.cut },
          { role: 'copy', label: t.menu.copy },
          { role: 'paste', label: t.menu.paste },
          { role: 'selectAll', label: t.menu.selectAll },
          { type: 'separator' },
          { role: 'close', label: t.menu.closeWindow }
        ]
      }
    ])
  )
}
