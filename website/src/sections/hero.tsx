import { useState } from 'react'
import { Container } from '../components/container'
import { Demo } from '../components/demo'
import { config, isPlaceholder } from '../config'
import { useLanguage } from '../i18n'

const { downloads } = config
const anyMissing = Object.values(downloads).some(isPlaceholder)

export function Hero() {
  const { t } = useLanguage()
  const [asked, setAsked] = useState(false)

  const download = (href: string, label: string, look: string) => {
    const className = `cursor-pointer rounded-md px-5 py-3 text-center font-semibold ${look}`
    return isPlaceholder(href) ? (
      <button type="button" aria-describedby="download-note" onClick={() => setAsked(true)} className={className}>
        {label}
      </button>
    ) : (
      <a href={href} className={className}>
        {label}
      </a>
    )
  }

  return (
    <section id="top" className="on-dark bg-deep text-white">
      <Container className="grid items-center gap-12 pt-12 pb-16 lg:grid-cols-[1fr_1.25fr] lg:gap-14 lg:pt-20 lg:pb-24">
        <div>
          <h1 className="text-[2.6rem] leading-[1.05] font-bold tracking-tight sm:text-6xl lg:text-[3.6rem]">
            <span className="block">{t.hero.titleShare}</span>
            <span className="block text-signal">{t.hero.titleHide}</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-pretty text-white/90">{t.hero.lead}</p>
          <div id="download" className="mt-8 flex scroll-mt-32 flex-col gap-3 sm:flex-row">
            {download(downloads.macosAppleSilicon, t.hero.downloadMac, 'bg-signal text-ink hover:bg-signal-strong')}
            {download(downloads.windows, t.hero.downloadWindows, 'bg-white text-ink hover:bg-frost')}
          </div>
          {!isPlaceholder(downloads.macosIntel) && (
            <a href={downloads.macosIntel} className="mt-3 inline-block rounded underline underline-offset-4">
              {t.hero.intel}
            </a>
          )}
          {anyMissing && (
            <p
              id="download-note"
              role="status"
              className={`mt-3 text-sm ${asked ? 'font-semibold text-signal' : 'text-white/75'}`}
            >
              {t.hero.comingSoon}
            </p>
          )}
          <p className="mt-5 max-w-md text-white/90">{t.hero.reassurance}</p>
        </div>
        <Demo />
      </Container>
    </section>
  )
}
