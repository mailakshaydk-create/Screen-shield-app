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
    <footer className="border-t border-line py-14">
      <Container>
        <div className="flex flex-col justify-between gap-8 md:flex-row">
          <div>
            <Logo />
            <p className="mt-3 text-sm">{footer.tagline}</p>
          </div>
          <nav aria-label={footer.links}>
            <ul className="flex flex-wrap gap-x-7 gap-y-3 text-sm md:flex-nowrap md:whitespace-nowrap font-medium">
              {links.map(({ label, href }) => (
                <li key={label}>
                  {isPlaceholder(href) ? (
                    <span title={footer.placeholderLink} className="text-faint">
                      {label}
                    </span>
                  ) : (
                    <a href={href} className="rounded transition-colors hover:text-head">
                      {label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="mt-12 text-[13px] text-faint">© 2026 ScreenShield</p>
        {hasPlaceholders && <p className="mt-1.5 text-[13px] text-faint">{footer.draft}</p>}
      </Container>
    </footer>
  )
}
