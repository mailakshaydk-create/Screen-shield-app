import { Container } from '../components/container'
import { Icon } from '../components/icons'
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
  const button = `btn w-full ${featured ? 'btn-primary' : 'btn-secondary'}`
  return (
    // Kortene deler rækker via subgrid, så pris, fordele og knapper flugter på tværs.
    <li
      className={`relative row-span-5 mb-6 grid grid-rows-subgrid gap-y-0 rounded-2xl p-6 pt-8 ${featured ? 'glass-featured max-sm:mt-4' : 'glass glass-hover'}`}
    >
      <div>
        {badge && (
          <p className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent px-3.5 py-1.5 text-xs leading-none font-semibold whitespace-nowrap text-on-accent shadow-[0_6px_20px_-6px_var(--color-accent)]">
            {badge}
          </p>
        )}
        <h3 className="font-semibold tracking-[-0.01em]">{name}</h3>
      </div>
      <p className="mt-4">
        <span className="text-5xl font-semibold tracking-[-0.045em] text-head tabular-nums">{amount}</span>{' '}
        <span className="text-sm font-semibold text-head">USD</span>{' '}
        <span className="mt-1.5 block text-sm">{period}</span>
      </p>
      <div>{saving && <p className="mt-3 text-sm font-medium text-pretty text-accent">{saving}</p>}</div>
      <ul className="mt-6 space-y-3 border-t border-line pt-6 text-[0.9375rem]">
        {features.map((feature) => (
          <li key={feature} className="flex gap-2.5">
            <Icon name="check" className="mt-[3px] size-4 stroke-[2.25] text-accent" />
            {feature}
          </li>
        ))}
      </ul>
      <div className="mt-8 self-end">
        {isPlaceholder(href) ? (
          <button
            type="button"
            disabled
            aria-label={`${name}: ${t.pricing.comingSoon}`}
            className={`${button} cursor-not-allowed`}
          >
            {t.pricing.comingSoon}
          </button>
        ) : (
          <a href={href} className={button}>
            {cta}
          </a>
        )}
      </div>
    </li>
  )
}

export function Pricing() {
  const { pricing } = useLanguage().t
  const { free, monthly, yearly, lifetime } = pricing.plans
  const pro = monthly.features
  return (
    <section id="pricing" className="relative py-24 lg:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_45%_at_55%_50%,rgb(56_130_255/0.17),transparent)]"
      />
      <Container className="relative max-w-7xl">
        <h2 className="section-title mx-auto max-w-2xl text-center">{pricing.title}</h2>
        <ul className="mt-16 grid gap-x-5 sm:grid-cols-2 xl:grid-cols-4">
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
        <div className="mt-4 space-y-1.5 text-center text-sm text-pretty">
          <p>{pricing.note(config.refundDays)}</p>
          {notLive && <p className="text-faint">{pricing.notLive}</p>}
        </div>
      </Container>
    </section>
  )
}
