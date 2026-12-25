import { createRoot } from 'react-dom/client'
import { locale, t } from '@shared/i18n'
import '../styles.css'
import { useRemote } from '../use-remote'
import { SettingsView } from './settings-view'

const api = window.screenShield.settings

function SettingsApp() {
  const snapshot = useRemote(api.getSnapshot, api.onSnapshot)
  return snapshot && <SettingsView snapshot={snapshot} api={api} />
}

document.documentElement.lang = locale
document.title = t.settings.windowTitle
const root = document.getElementById('root')
if (root) createRoot(root).render(<SettingsApp />)
