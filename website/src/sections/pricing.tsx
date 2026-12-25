import { Container } from '../components/container'
import { config, isPlaceholder, yearlySavingPercent } from '../config'
import { useLanguage } from '../i18n'

const { checkout, prices } = config
const notLive = Object.values(checkout).some(isPlaceholder)

interface PlanProps {
  name: string
  price: number
  period: string
  cta: string
  href: string
  features: string[]
  badge?: string
  saving?: string
}

function Plan({ name, price, period, cta, href, features, badge, saving }: PlanProps) {
  const { locale, t } = useLanguage()
  const featured = badge !== undefined
  const amount = price.toLocaleString(locale, {
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2
  })
  const button = 'mt-8 block rounded-md px-4 py-3 text-center font-semibold'
  return (
    <li
      className={`flex flex-col rounded-xl p-6 ${featured ? 'on-dark bg-deep text-white' : 'border border-line bg-white'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold">{name}</h3>
        {badge && (
          <span className="rounded bg-signal px-2 py-0.5 text-sm font-semibold text-ink">{badge}</span>
        )}
      </div>
      <p className="mt-4">
        <span className="text-4xl font-bold tracking-tight">{amount}</span>{' '}
        <span className="font-semibold">USD</span>{' '}
        <span className={`block ${featured ? 'text-white/85' : 'text-muted'}`}>{period}</span>
      </p>
      {saving && <p className="mt-3 font-semibold text-signal">{saving}</p>}
      <ul className="mt-6 flex-1 space-y-2.5">
        {features.map((feature) => (
          <li key={feature} className="flex gap-2.5">
            <svg
              viewBox="0 0 16 16"
              className={`mt-1 size-4 shrink-0 ${featured ? 'text-signal' : 'text-teal'}`}
              aria-hidden="true"
            >
              <path d="M2.5 8.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" strokeWidth="2.25" />
            </svg>
            {feature}
          </li>
        ))}
      </ul>
      {isPlaceholder(href) ? (
        <button
          type="button"
          disabled
          aria-label={`${name}: ${t.pricing.comingSoon}`}
          className={`${button} border ${featured ? 'border-white/50' : 'border-line bg-canvas text-muted'}`}
        >
          {t.pricing.comingSoon}
        </button>
      ) : (
        <a
          href={href}
          className={`${button} ${featured ? 'bg-signal text-ink hover:bg-signal-strong' : 'bg-teal text-white hover:bg-deep'}`}
        >
          {cta}
        </a>
      )}
    </li>
  )
}

export function Pricing() {
  const { pricing } = useLanguage().t
  const { free, monthly, yearly, lifetime } = pricing.plans
  const pro = monthly.features
  return (
    <section id="pricing" className="py-20 lg:py-28">
      <Container>
        <h2 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">{pricing.title}</h2>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <Plan {...free} price={prices.free} href="#download" features={Object.values(free.features)} />
          <Plan
            {...monthly}
            price={prices.monthly}
            href={checkout.monthly}
            features={[pro.shields, pro.styles, pro.labels, pro.devices(config.proDeviceLimit), pro.cancel]}
          />
          <Plan
            {...yearly}
            price={prices.yearly}
            href={checkout.yearly}
            features={Object.values(yearly.features)}
            badge={pricing.popular}
            saving={pricing.saving(yearlySavingPercent)}
          />
          <Plan
            {...lifetime}
            price={prices.lifetime}
            href={checkout.lifetime}
            features={Object.values(lifetime.features)}
          />
        </ul>
        <div className="mt-8 space-y-1 text-muted">
          <p>{pricing.note(config.refundDays)}</p>
          {notLive && <p>{pricing.notLive}</p>}
        </div>
      </Container>
    </section>
  )
}
