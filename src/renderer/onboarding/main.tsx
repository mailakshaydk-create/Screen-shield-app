import { createRoot } from 'react-dom/client'
import { textsFor } from '@shared/i18n'
import '../styles.css'
import { useDocumentLanguage } from '../use-document-language'
import { useRemote } from '../use-remote'
import { OnboardingView } from './onboarding-view'

const api = window.screenShield.onboarding

function OnboardingApp() {
  const state = useRemote(api.getState, api.onState)
  useDocumentLanguage(state?.locale, state ? textsFor(state.locale).onboarding.windowTitle : undefined)
  return state && <OnboardingView state={state} api={api} />
}

const root = document.getElementById('root')
if (root) createRoot(root).render(<OnboardingApp />)
