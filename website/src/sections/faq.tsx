import { Container } from '../components/container'
import { Icon } from '../components/icons'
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
        <h2 className="section-title text-center">{faq.title}</h2>
        <div className="mt-12 space-y-3">
          {items.map(({ q, a }, index) => (
            // Nøglen er pladsen, så et åbent svar forbliver åbent ved sprogskift.
            <details key={index} name="faq" className="faq-item glass glass-hover group rounded-2xl">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-5 rounded-2xl px-5 py-4.5 font-medium tracking-[-0.01em] text-head sm:px-6 [&::-webkit-details-marker]:hidden">
                {q}
                <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-white/7 text-body transition-colors group-open:bg-accent/15 group-open:text-accent group-hover:text-accent">
                  <Icon name="plus" className="size-4 duration-300 group-open:rotate-45 motion-safe:transition-transform" />
                </span>
              </summary>
              <p className="max-w-3xl px-5 pb-5 leading-relaxed text-pretty sm:px-6">{a}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  )
}
