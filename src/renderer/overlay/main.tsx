import { createRoot } from 'react-dom/client'
import { textsFor } from '@shared/i18n'
import '../styles.css'
import { useDocumentLanguage } from '../use-document-language'
import { useRemote } from '../use-remote'
import { OverlayView } from './overlay-view'

const api = window.screenShield.overlay

function OverlayApp() {
  const state = useRemote(api.getState, api.onState)
  useDocumentLanguage(state?.locale, state ? textsFor(state.locale).overlay.windowTitle : undefined)
  return state && <OverlayView state={state} api={api} />
}

const root = document.getElementById('root')
if (root) createRoot(root).render(<OverlayApp />)
