import { Container } from '../components/container'
import { Icon } from '../components/icons'
import { useLanguage } from '../i18n'

/** Den blå ramme viser, hvad mødet kan se: hele skærmen med skjold eller kun vinduet uden. */
function Screen({ whole }: { whole: boolean }) {
  return (
    <svg viewBox="0 0 120 80" className="w-28 shrink-0 sm:w-32" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="116" height="76" rx="8" fill="#121926" stroke={whole ? '#58c4ff' : '#364257'} strokeWidth="2.5" />
      <rect x="16" y="15" width="64" height="44" rx="5" fill="#1d2636" stroke={whole ? '#46546c' : '#58c4ff'} strokeWidth={whole ? 1.5 : 2.5} />
      <path d="M26 27h42M26 37h42M26 47h26" stroke="#8793a8" strokeWidth="3" strokeLinecap="round" />
      {whole && <rect x="46" y="31" width="52" height="34" rx="5" fill="#3d5273" stroke="#7f9cc6" strokeWidth="1.5" />}
      {whole && <path d="m65 48 5 5 9-10" stroke="#f2f6fc" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  )
}

export function Limitation() {
  const { limitation } = useLanguage().t
  return (
    <section>
      <Container>
        <div className="flex flex-col gap-7 rounded-2xl border border-accent/25 bg-accent/5 p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
          <div className="flex flex-col gap-4 sm:flex-row">
            <Icon name="info" className="size-6 text-accent" />
            <div>
              <h2 className="text-lg font-semibold tracking-[-0.02em]">{limitation.title}</h2>
              <p className="mt-2 max-w-2xl leading-relaxed text-pretty">{limitation.body}</p>
            </div>
          </div>
          <div className="flex gap-4 sm:max-lg:pl-10">
            <Screen whole />
            <Screen whole={false} />
          </div>
        </div>
      </Container>
    </section>
  )
}
