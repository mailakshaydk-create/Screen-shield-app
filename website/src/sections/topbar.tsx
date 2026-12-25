import { Container } from '../components/container'
import { Logo } from '../components/logo'
import { LOCALES, useLanguage } from '../i18n'

const LANGUAGE_NAMES = { en: 'English', da: 'Dansk' } as const

export function Topbar() {
  const { locale, t, setLocale } = useLanguage()
  return (
    <header className="on-dark sticky top-0 z-10 bg-deep text-white">
      <a
        href="#content"
        className="absolute top-2 left-2 z-20 -translate-y-20 rounded bg-white px-4 py-2 font-semibold text-ink focus:translate-y-0"
      >
        {t.nav.skip}
      </a>
      <Container className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 sm:gap-x-6">
        <a href="#top" aria-label={t.nav.home} className="mr-auto flex rounded">
          <Logo />
        </a>
        {/* Tvinger menuen ned på sin egen linje på små skærme. */}
        <span className="order-1 w-full md:hidden" />
        <nav
          aria-label={t.nav.main}
          className="order-1 mr-auto flex gap-4 font-medium md:order-none md:mr-0 md:gap-7"
        >
          {(['features', 'pricing', 'faq'] as const).map((id) => (
            <a key={id} href={`#${id}`} className="rounded py-1.5 text-white/85 hover:text-white">
              {t.nav[id]}
            </a>
          ))}
        </nav>
        <div role="group" aria-label={t.nav.language} className="flex rounded-md bg-white/10 p-0.5">
          {LOCALES.map((option) => (
            <button
              key={option}
              type="button"
              lang={option}
              aria-label={LANGUAGE_NAMES[option]}
              aria-pressed={option === locale}
              onClick={() => setLocale(option)}
              className="cursor-pointer rounded px-2.5 py-1.5 text-sm font-semibold uppercase aria-pressed:bg-white aria-pressed:text-ink"
            >
              {option}
            </button>
          ))}
        </div>
        <a
          href="#download"
          className="order-1 hidden rounded-md bg-signal px-3 py-1.5 font-semibold text-ink hover:bg-signal-strong min-[350px]:block md:order-none md:px-4 md:py-2"
        >
          {t.nav.download}
        </a>
      </Container>
    </header>
  )
}
