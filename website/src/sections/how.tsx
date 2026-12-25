import type { ReactNode } from 'react'
import { Container } from '../components/container'
import { AppleIcon, Icon, WindowsIcon, type IconName } from '../components/icons'
import { ShieldMark } from '../components/logo'
import { useLanguage } from '../i18n'

function Keys({ icon, keys }: { icon: ReactNode; keys: string[] }) {
  return (
    <div className="flex items-center gap-2">
      <span className="mr-1.5 text-faint">{icon}</span>
      {keys.map((key) => (
        <kbd key={key} className="keycap font-sans">
          {key}
        </kbd>
      ))}
    </div>
  )
}

function ShortcutVisual() {
  return (
    <div className="space-y-4">
      <Keys icon={<AppleIcon />} keys={['⌘ Cmd', '⇧ Shift', 'H']} />
      <Keys icon={<WindowsIcon />} keys={['Ctrl', '⇧ Shift', 'H']} />
    </div>
  )
}

const TEXT_LINES = ['w-4/5', 'w-full', 'w-3/5', 'w-11/12', 'w-2/3']

function DrawVisual() {
  const handle = 'absolute size-2.5 rounded-[3px] border border-on-accent bg-head'
  return (
    <div className="relative h-32 w-60 rounded-lg border border-line-strong bg-[#151b27] p-4">
      <div className="space-y-3">
        {TEXT_LINES.map((width) => (
          <div key={width} className={`h-2 rounded-full bg-white/18 ${width}`} />
        ))}
      </div>
      <div className="absolute inset-x-9 top-7 bottom-6 flex items-center justify-center rounded border border-accent bg-accent/12 backdrop-blur-[5px]">
        <ShieldMark className="size-7" />
        <span className={`${handle} -top-1.5 -left-1.5`} />
        <span className={`${handle} -top-1.5 -right-1.5`} />
        <span className={`${handle} -bottom-1.5 -left-1.5`} />
        <span className={`${handle} -right-1.5 -bottom-1.5`} />
      </div>
      <svg viewBox="0 0 16 16" className="absolute right-3.5 bottom-0.5 size-5">
        <path d="M2 1.5 13.5 7 8.3 8.4 6 13.5z" className="fill-head stroke-canvas" strokeWidth="1.2" />
      </svg>
    </div>
  )
}

function ShareVisual({ label }: { label: string }) {
  return (
    <div className="relative h-32 w-60 rounded-lg border-2 border-accent bg-[#151b27] shadow-[0_0_28px_-6px_var(--color-accent)]">
      <p className="absolute inset-x-0 top-2.5 mx-auto flex w-fit items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[11px] leading-none font-semibold whitespace-nowrap text-on-accent">
        <span className="size-1.5 rounded-full bg-on-accent" />
        {label}
      </p>
      <div className="absolute top-11 bottom-3 left-3.5 w-24 space-y-2 rounded-md border border-line-strong bg-white/5 p-2.5">
        <div className="h-1.5 w-4/5 rounded-full bg-white/20" />
        <div className="h-1.5 w-full rounded-full bg-white/20" />
        <div className="h-1.5 w-3/5 rounded-full bg-white/20" />
      </div>
      <div className="shield-solid absolute top-11 right-3.5 bottom-3 flex w-24 items-center justify-center rounded-md">
        <ShieldMark className="size-5" />
      </div>
    </div>
  )
}

export function How() {
  const { how, demo } = useLanguage().t
  const steps: { title: string; body: string; icon: IconName; visual: ReactNode }[] = [
    { ...how.steps.open, icon: 'keyboard', visual: <ShortcutVisual /> },
    { ...how.steps.draw, icon: 'draw', visual: <DrawVisual /> },
    { ...how.steps.share, icon: 'share', visual: <ShareVisual label={demo.sharing} /> }
  ]
  return (
    <section id="features" className="pt-20 pb-8 lg:pt-28">
      <Container>
        <h2 className="section-title max-w-2xl">{how.title}</h2>
        <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {steps.map((step, index) => (
            // På iPad fylder det sidste trin hele bredden med teksten ved siden af billedet.
            <li
              key={step.icon}
              className="glass glass-hover flex flex-col overflow-hidden rounded-2xl md:max-lg:last:col-span-2 md:max-lg:last:flex-row"
            >
              <div
                aria-hidden="true"
                className="flex h-52 items-center justify-center bg-[radial-gradient(50%_50%_at_50%_50%,rgb(88_196_255/0.11),transparent)] md:max-lg:in-[li:last-child]:w-1/2"
              >
                {step.visual}
              </div>
              <div className="flex-1 p-6 pt-2 md:max-lg:in-[li:last-child]:self-center md:max-lg:in-[li:last-child]:pt-6">
                <div className="flex items-center justify-between">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-7 items-center justify-center rounded-full border border-accent/35 bg-accent/10 text-[13px] font-semibold text-accent tabular-nums"
                  >
                    {index + 1}
                  </span>
                  <Icon name={step.icon} className="size-5 text-faint" />
                </div>
                <h3 className="mt-4 text-lg font-semibold tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-pretty">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  )
}
