import { createRoot } from 'react-dom/client'
import { locale, t } from '@shared/i18n'
import '../styles.css'
import { useRemote } from '../use-remote'
import { OverlayView } from './overlay-view'

const api = window.screenShield.overlay

function OverlayApp() {
  const state = useRemote(api.getState, api.onState)
  return state && <OverlayView state={state} api={api} />
}

document.documentElement.lang = locale
document.title = t.overlay.windowTitle
const root = document.getElementById('root')
if (root) createRoot(root).render(<OverlayApp />)
