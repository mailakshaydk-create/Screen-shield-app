import { Container } from '../components/container'
import { Logo } from '../components/logo'
import { config, hasPlaceholders, isPlaceholder } from '../config'
import { useLanguage } from '../i18n'
import { PATHS } from '../pages'
import { Link } from '../router'

export function Footer() {
  const { footer } = useLanguage().t
  const legal = [
    { label: footer.privacy, href: PATHS.privacy },
    { label: footer.terms, href: PATHS.terms },
    { label: footer.refunds, href: PATHS.refunds }
  ]
  const look = 'rounded transition-colors hover:text-head'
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
              <li>
                {isPlaceholder(config.supportEmail) ? (
                  <span title={footer.placeholderLink} className="text-faint">
                    {footer.support}
                  </span>
                ) : (
                  <a href={`mailto:${config.supportEmail}`} className={look}>
                    {footer.support}
                  </a>
                )}
              </li>
              {legal.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} className={look}>
                    {label}
                  </Link>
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
