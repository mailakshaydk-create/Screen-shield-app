import { Container } from '../components/container'
import { useLanguage } from '../i18n'

export function Privacy() {
  const { privacy } = useLanguage().t
  const { record, cloud, store } = privacy.promises
  return (
    <section className="bg-frost py-20 lg:py-24">
      <Container className="grid gap-12 lg:grid-cols-[1fr_1.25fr] lg:gap-14">
        <div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{privacy.title}</h2>
          <p className="mt-5 max-w-md text-lg text-pretty text-muted">{privacy.body}</p>
        </div>
        <div>
          <ul className="divide-y divide-line border-y border-line">
            {[record, cloud, store].map((promise) => (
              <li key={promise.title} className="py-5">
                <h3 className="text-xl font-bold">{promise.title}</h3>
                <p className="mt-1 text-muted">{promise.body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-pretty text-muted">{privacy.license}</p>
        </div>
      </Container>
    </section>
  )
}
