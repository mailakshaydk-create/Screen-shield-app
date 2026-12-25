import { useEffect, useState } from 'react'
import { Container } from '../components/container'
import { Icon } from '../components/icons'
import { Logo } from '../components/logo'
import { LOCALES, useLanguage } from '../i18n'
import { Link } from '../router'

const LANGUAGE_NAMES = { en: 'English', da: 'Dansk' } as const
const SECTIONS = ['features', 'pricing', 'faq'] as const

export function Topbar() {
  const { locale, t, setLocale } = useLanguage()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const update = (): void => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  const surface = open
    ? 'border-line bg-canvas'
    : scrolled
      ? 'border-line'
      : 'border-transparent'

  return (
    <header
      className={`sticky top-0 z-20 border-b transition-colors duration-300 ${surface}`}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false)
      }}
    >
      {/* Sløringen går ud over kanten og klippes til, så tekst ikke står skarpt langs bundlinjen. */}
      {scrolled && !open && (
        <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute inset-x-0 top-0 -bottom-16 bg-canvas/75 backdrop-blur-xl backdrop-saturate-150" />
        </div>
      )}
      <a
        href="#content"
        className="absolute top-2 left-2 z-30 -translate-y-20 rounded-lg bg-head px-4 py-2 font-semibold text-canvas focus:translate-y-0"
      >
        {t.nav.skip}
      </a>
      <Container className="flex h-16 max-w-7xl items-center gap-3 md:gap-5">
        <Link href="/#top" aria-label={t.nav.home} className="mr-auto flex rounded-md">
          <Logo />
        </Link>
        <nav aria-label={t.nav.main} className="hidden gap-1 text-sm font-medium md:flex">
          {SECTIONS.map((id) => (
            <Link
              key={id}
              href={`/#${id}`}
              className="rounded-lg px-3 py-2 transition-colors hover:bg-white/6 hover:text-head"
            >
              {t.nav[id]}
            </Link>
          ))}
        </nav>
        <div
          role="group"
          aria-label={t.nav.language}
          className="flex rounded-[10px] border border-line bg-white/4 p-0.5"
        >
          {LOCALES.map((option) => (
            <button
              key={option}
              type="button"
              lang={option}
              aria-label={LANGUAGE_NAMES[option]}
              aria-pressed={option === locale}
              onClick={() => setLocale(option)}
              className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold uppercase transition-colors hover:text-head aria-pressed:bg-white/14 aria-pressed:text-head"
            >
              {option}
            </button>
          ))}
        </div>
        <Link href="/#download" className="btn btn-primary rounded-[10px] px-4 py-2 text-sm max-sm:hidden">
          {t.nav.download}
        </Link>
        <button
          type="button"
          aria-label={t.nav.menu}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(!open)}
          className="-mr-2 cursor-pointer rounded-lg p-2 text-head md:hidden"
        >
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </Container>
      <nav id="mobile-menu" aria-label={t.nav.main} hidden={!open} className="border-t border-line md:hidden">
        <Container className="flex flex-col py-3">
          {[...SECTIONS, 'download' as const].map((id) => (
            <Link
              key={id}
              href={`/#${id}`}
              onClick={() => setOpen(false)}
              className="rounded-lg py-3 font-medium text-head"
            >
              {t.nav[id]}
            </Link>
          ))}
        </Container>
      </nav>
    </header>
  )
}
