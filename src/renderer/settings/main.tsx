import { createRoot } from 'react-dom/client'
import { textsFor } from '@shared/i18n'
import '../styles.css'
import { useDocumentLanguage } from '../use-document-language'
import { useRemote } from '../use-remote'
import { SettingsView } from './settings-view'

const api = window.screenShield.settings

function SettingsApp() {
  const snapshot = useRemote(api.getSnapshot, api.onSnapshot)
  useDocumentLanguage(snapshot?.locale, snapshot ? textsFor(snapshot.locale).settings.windowTitle : undefined)
  return snapshot && <SettingsView snapshot={snapshot} api={api} />
}

const root = document.getElementById('root')
if (root) createRoot(root).render(<SettingsApp />)
