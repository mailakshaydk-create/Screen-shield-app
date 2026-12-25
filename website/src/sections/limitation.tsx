import { Container } from '../components/container'
import { useLanguage } from '../i18n'

function Screen({ whole }: { whole: boolean }) {
  return (
    <svg viewBox="0 0 120 80" className="w-28 shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="116" height="76" rx="5" fill="#fff" stroke={whole ? '#0b4b56' : '#cdd8db'} strokeWidth="4" />
      <rect x="16" y="16" width="62" height="42" rx="3" fill="#e6ecee" stroke={whole ? '#cdd8db' : '#0b4b56'} strokeWidth={whole ? 2 : 4} />
      <path d="M26 28h42M26 37h42M26 46h26" stroke="#4b5e66" strokeWidth="3" />
      {whole && <rect x="50" y="32" width="50" height="34" rx="2" fill="#ffb224" />}
    </svg>
  )
}

export function Limitation() {
  const { limitation } = useLanguage().t
  return (
    <section>
      <Container>
        <div className="flex flex-col gap-6 rounded-xl border border-line bg-white p-6 sm:p-8 lg:flex-row lg:items-center lg:gap-10">
          <div className="flex gap-4">
            <Screen whole />
            <Screen whole={false} />
          </div>
          <div>
            <h2 className="text-xl font-bold">{limitation.title}</h2>
            <p className="mt-2 max-w-2xl text-pretty text-muted">{limitation.body}</p>
          </div>
        </div>
      </Container>
    </section>
  )
}
