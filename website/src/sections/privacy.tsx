import { Container } from '../components/container'
import { Icon, IconTile } from '../components/icons'
import { useLanguage } from '../i18n'

export function Privacy() {
  const { privacy } = useLanguage().t
  const { record, cloud, store } = privacy.promises
  const promises = [
    { ...record, icon: 'noRecord' },
    { ...cloud, icon: 'noCloud' },
    { ...store, icon: 'noStore' }
  ] as const
  return (
    <section className="py-20 lg:py-28">
      <Container>
        <h2 className="section-title max-w-2xl">{privacy.title}</h2>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty">{privacy.body}</p>
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {promises.map(({ icon, title, body }) => (
            <li key={icon} className="glass glass-hover rounded-2xl p-6">
              <IconTile name={icon} />
              <h3 className="mt-6 text-lg font-semibold tracking-[-0.02em]">{title}</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-pretty">{body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 flex max-w-3xl gap-3 text-sm leading-relaxed text-pretty">
          <Icon name="key" className="mt-0.5 size-[1.125rem] text-faint" />
          {privacy.license}
        </p>
      </Container>
    </section>
  )
}
