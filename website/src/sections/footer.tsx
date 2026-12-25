import { Container } from '../components/container'
import { Logo } from '../components/logo'
import { config, hasPlaceholders, isPlaceholder } from '../config'
import { useLanguage } from '../i18n'

export function Footer() {
  const { footer } = useLanguage().t
  const links = [
    { label: footer.support, href: `mailto:${config.supportEmail}` },
    { label: footer.privacy, href: config.legal.privacy },
    { label: footer.terms, href: config.legal.terms },
    { label: footer.refunds, href: config.legal.refunds }
  ]
  return (
    <footer className="on-dark bg-deep py-12 text-white">
      <Container>
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div>
            <Logo />
            <p className="mt-3 text-white/80">{footer.tagline}</p>
          </div>
          <nav aria-label={footer.links}>
            <ul className="flex flex-wrap gap-x-7 gap-y-3">
              {links.map(({ label, href }) => (
                <li key={label}>
                  {isPlaceholder(href) ? (
                    <span title={footer.placeholderLink} className="text-white/80">
                      {label}
                    </span>
                  ) : (
                    <a href={href} className="rounded underline-offset-4 hover:underline">
                      {label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="mt-10 text-sm text-white/75">© 2026 ScreenShield</p>
        {hasPlaceholders && <p className="mt-1 text-sm text-white/75">{footer.draft}</p>}
      </Container>
    </footer>
  )
}
