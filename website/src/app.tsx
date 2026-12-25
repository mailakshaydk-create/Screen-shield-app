import { LanguageContext, useLanguageState } from './i18n'
import { Faq } from './sections/faq'
import { Footer } from './sections/footer'
import { Hero } from './sections/hero'
import { How } from './sections/how'
import { Limitation } from './sections/limitation'
import { Pricing } from './sections/pricing'
import { Privacy } from './sections/privacy'
import { Topbar } from './sections/topbar'

export function App() {
  const language = useLanguageState()
  return (
    <LanguageContext value={language}>
      <Topbar />
      <main id="content">
        <Hero />
        <How />
        <Limitation />
        <Pricing />
        <Privacy />
        <Faq />
      </main>
      <Footer />
    </LanguageContext>
  )
}
