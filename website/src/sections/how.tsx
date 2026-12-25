import { Container } from '../components/container'
import { useLanguage } from '../i18n'

export function How() {
  const { how } = useLanguage().t
  return (
    <section id="features" className="pt-20 pb-14 lg:pt-28">
      <Container>
        <h2 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">{how.title}</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {[how.steps.open, how.steps.draw, how.steps.share].map((step, index) => (
            <li key={step.title} className="border-t-4 border-teal pt-5">
              <h3 className="text-xl font-bold">
                {index + 1}. {step.title}
              </h3>
              <p className="mt-2 text-pretty text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
