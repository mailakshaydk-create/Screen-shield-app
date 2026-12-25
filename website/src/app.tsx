import { LanguageContext, useLanguageState } from './i18n'
import { usePage, usePageScroll } from './router'
import { Faq } from './sections/faq'
import { Footer } from './sections/footer'
import { Hero } from './sections/hero'
import { How } from './sections/how'
import { Legal } from './sections/legal'
import { Limitation } from './sections/limitation'
import { Pricing } from './sections/pricing'
import { Privacy } from './sections/privacy'
import { Topbar } from './sections/topbar'

export function App() {
  const page = usePage()
  const language = useLanguageState(page)
  usePageScroll(page)
  return (
    <LanguageContext value={language}>
      <Topbar />
      <main id="content" tabIndex={-1} className="outline-none">
        {page === 'home' ? (
          <>
            <Hero />
            <How />
            <Limitation />
            <Pricing />
            <Privacy />
            <Faq />
          </>
        ) : (
          <Legal page={page} />
        )}
      </main>
      <Footer />
    </LanguageContext>
  )
}
