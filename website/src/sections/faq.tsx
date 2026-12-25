import { Container } from '../components/container'
import { config } from '../config'
import { useLanguage } from '../i18n'

export function Faq() {
  const { faq } = useLanguage().t
  const { apps, fullScreen, displays, devices, lifetime, payment } = faq.items
  const items = [
    apps,
    fullScreen,
    displays,
    { q: devices.q, a: devices.a(config.proDeviceLimit) },
    lifetime,
    { q: payment.q, a: payment.a(config.refundDays) }
  ]
  return (
    <section id="faq" className="py-20 lg:py-28">
      <Container className="max-w-4xl">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{faq.title}</h2>
        <div className="mt-10 divide-y divide-line border-y border-line">
          {items.map(({ q, a }, index) => (
            // Nøglen er pladsen, så et åbent svar forbliver åbent ved sprogskift.
            <details key={index} name="faq" className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-teal group-open:rotate-180" aria-hidden="true">
                  <path d="M2 5l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.25" />
                </svg>
              </summary>
              <p className="max-w-3xl pb-6 text-pretty text-muted">{a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  )
}
