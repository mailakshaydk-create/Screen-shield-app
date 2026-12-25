import { Fragment, type ReactNode } from 'react'
import { Container } from '../components/container'
import { Icon } from '../components/icons'
import { config, hasPlaceholders, isPlaceholder } from '../config'
import { useLanguage } from '../i18n'
import { daLegal } from '../i18n/legal/da'
import { enLegal, type LegalFacts } from '../i18n/legal/en'
import { PATHS, type LegalPage } from '../pages'
import { Link } from '../router'

const legalTexts = { en: enLegal, da: daLegal }

/** Fremhæver felter, der mangler i config.ts, så de ikke bliver overset. */
function Value({ children }: { children: string }) {
  return isPlaceholder(children) ? (
    <mark className="rounded bg-accent/15 px-1.5 py-0.5 font-medium break-words text-accent">{children}</mark>
  ) : (
    children
  )
}

const LINK = 'rounded text-accent underline decoration-accent/40 underline-offset-4 break-words hover:decoration-accent'

/** Gør adresser og emails klikbare. Punktummet efter en adresse hører til sætningen. */
function Rich({ children }: { children: string }): ReactNode {
  return children.split(/(https?:\/\/\S*[^\s.,:]|[^\s@]+@[^\s@]*[^\s@.,:]|REPLACE_ME)/).map((part, index) => {
    if (index % 2 === 0) return part
    if (isPlaceholder(part)) return <Value key={index}>{part}</Value>
    const web = part.startsWith('http')
    return (
      <a key={index} href={web ? part : `mailto:${part}`} className={LINK}>
        {web ? part.replace(/^https?:\/\/(www\.)?/, '') : part}
      </a>
    )
  })
}

function Body({ lines }: { lines: string[] }) {
  return lines.map((line, index) => {
    if (!line.startsWith('- ')) {
      return (
        <p key={index} className="mt-4">
          <Rich>{line}</Rich>
        </p>
      )
    }
    // Hele listen tegnes ved det første punkt.
    if (lines[index - 1]?.startsWith('- ')) return <Fragment key={index} />
    const rest = lines.slice(index)
    const end = rest.findIndex((item) => !item.startsWith('- '))
    return (
      <ul key={index} className="mt-4 list-disc space-y-2 pl-5 marker:text-accent">
        {rest.slice(0, end === -1 ? undefined : end).map((item) => (
          <li key={item} className="pl-1">
            <Rich>{item.slice(2)}</Rich>
          </li>
        ))}
      </ul>
    )
  })
}

export function Legal({ page }: { page: LegalPage }) {
  const { locale, t } = useLanguage()
  const { prices, legal, supportEmail } = config
  const usd = (price: number): string =>
    `${price.toLocaleString(locale, { minimumFractionDigits: Number.isInteger(price) ? 0 : 2 })} USD`
  const facts: LegalFacts = {
    company: legal.companyName,
    email: supportEmail,
    portal: config.customerPortal,
    monthly: usd(prices.monthly),
    yearly: usd(prices.yearly),
    lifetime: usd(prices.lifetime),
    devices: config.proDeviceLimit,
    refundDays: config.refundDays
  }
  const text = legalTexts[locale](facts)[page]
  const updated = isPlaceholder(legal.lastUpdated)
    ? legal.lastUpdated
    : new Date(legal.lastUpdated).toLocaleDateString(locale === 'da' ? 'da-DK' : 'en-GB', {
        dateStyle: 'long',
        timeZone: 'UTC'
      })
  const details = [
    [t.legal.company, legal.companyName],
    [t.legal.address, legal.address],
    [t.legal.cvr, legal.cvr],
    [t.legal.email, supportEmail]
  ] as const

  return (
    <article className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-16 h-[32rem] bg-[radial-gradient(50%_50%_at_50%_20%,rgb(56_150_255/0.16),transparent)]"
      />
      <Container className="relative max-w-3xl pt-10 pb-20 sm:pt-14 lg:pb-28">
        <Link href={PATHS.home} className="btn btn-secondary px-4 py-2.5 text-sm">
          <Icon name="back" className="size-4" />
          {t.legal.back}
        </Link>
        {hasPlaceholders && (
          <div role="note" className="mt-8 flex gap-3.5 rounded-2xl border border-accent/35 bg-accent/8 p-5 text-[0.9375rem] leading-relaxed">
            <Icon name="info" className="mt-0.5 size-5 text-accent" />
            <div>
              <p className="font-semibold text-head">{t.legal.draftTitle}</p>
              <p className="mt-1 text-pretty">{t.legal.draftBody}</p>
            </div>
          </div>
        )}
        <h1 className="mt-10 text-4xl leading-[1.1] font-semibold tracking-[-0.04em] sm:text-5xl">{text.title}</h1>
        <p className="mt-4 text-sm text-faint">
          {t.legal.updated} <Value>{updated}</Value>
        </p>
        <p className="mt-6 text-lg leading-relaxed text-pretty">{text.intro}</p>
        <div className="mt-12 space-y-11 leading-relaxed">
          {Object.entries(text.sections).map(([id, section]) => (
            <section key={id} id={id}>
              <h2 className="text-xl font-semibold tracking-[-0.02em]">{section.title}</h2>
              <Body lines={section.body} />
            </section>
          ))}
        </div>
        <section className="glass mt-14 rounded-2xl p-6">
          <h2 className="font-semibold">{t.legal.contact}</h2>
          <dl className="mt-4 grid gap-x-6 gap-y-3 text-[0.9375rem] sm:grid-cols-[auto_1fr]">
            {details.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-faint max-sm:-mb-2">{label}</dt>
                <dd className="text-head">
                  {label === t.legal.email ? <Rich>{value}</Rich> : <Value>{value}</Value>}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </Container>
    </article>
  )
}
