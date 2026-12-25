import { useState, type ReactNode } from 'react'
import { Container } from '../components/container'
import { Demo } from '../components/demo'
import { AppleIcon, WindowsIcon } from '../components/icons'
import { config, isPlaceholder } from '../config'
import { useLanguage } from '../i18n'

const { downloads } = config
const anyMissing = Object.values(downloads).some(isPlaceholder)

export function Hero() {
  const { t } = useLanguage()
  const [asked, setAsked] = useState(false)

  const download = (href: string, label: string, icon: ReactNode, look: string) => {
    const className = `btn ${look}`
    return isPlaceholder(href) ? (
      <button type="button" aria-describedby="download-note" onClick={() => setAsked(true)} className={className}>
        {icon}
        {label}
      </button>
    ) : (
      <a href={href} className={className}>
        {icon}
        {label}
      </a>
    )
  }

  return (
    <section id="top" className="relative">
      {/* Lyset starter bag topbaren og toner helt ud, før sektionen slutter. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-16 bottom-0 bg-[radial-gradient(55%_50%_at_72%_42%,rgb(56_150_255/0.2),transparent),radial-gradient(45%_40%_at_20%_12%,rgb(88_196_255/0.12),transparent)]"
      />
      <Container className="relative grid max-w-7xl items-center gap-14 pt-14 pb-16 sm:pt-20 wide:grid-cols-[1fr_1.25fr] wide:gap-12 wide:pb-24">
        <div className="flex flex-col items-center text-center wide:items-start wide:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white/5 px-3.5 py-1.5 text-[13px] font-medium text-head">
            <span className="size-1.5 rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]" />
            {t.hero.pill}
          </p>
          <h1 className="mt-6 text-[clamp(2.1rem,10vw,4rem)] leading-[1.04] font-semibold tracking-[-0.045em] wide:text-[clamp(2.75rem,4.1vw,3.4rem)]">
            <span className="block">{t.hero.titleShare}</span>
            <span className="block bg-linear-to-r from-[#d9f1ff] via-[#8ad7ff] to-[#58b4ff] bg-clip-text pb-[0.12em] text-transparent">
              {t.hero.titleHide}
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-pretty">{t.hero.lead}</p>
          <div
            id="download"
            className="mt-8 flex scroll-mt-32 flex-col gap-3 self-stretch sm:flex-row sm:flex-wrap sm:justify-center wide:justify-start"
          >
            {download(downloads.macosAppleSilicon, t.hero.downloadMac, <AppleIcon />, 'btn-primary')}
            {download(downloads.windows, t.hero.downloadWindows, <WindowsIcon />, 'btn-secondary')}
          </div>
          {!isPlaceholder(downloads.macosIntel) && (
            <a
              href={downloads.macosIntel}
              className="mt-4 rounded text-sm underline decoration-white/30 underline-offset-4 hover:text-head"
            >
              {t.hero.intel}
            </a>
          )}
          {anyMissing && (
            <p
              id="download-note"
              role="status"
              className={`mt-4 text-sm transition-colors ${asked ? 'font-medium text-accent' : 'text-faint'}`}
            >
              {t.hero.comingSoon}
            </p>
          )}
          <p className="mt-6 max-w-md text-sm leading-relaxed text-balance">{t.hero.reassurance}</p>
        </div>
        <div className="mx-auto w-full max-w-3xl min-w-0">
          <Demo />
        </div>
      </Container>
    </section>
  )
}
