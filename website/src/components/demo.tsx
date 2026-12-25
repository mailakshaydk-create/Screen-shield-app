import { useState, type ReactNode } from 'react'
import { useLanguage } from '../i18n'
import { AppleIcon } from './icons'
import { ShieldMark } from './logo'

const STYLES = ['frosted', 'pattern', 'solid'] as const
type DemoStyle = (typeof STYLES)[number]

function Shielded({ shield, label, className = '', children }: {
  /** null, når ScreenShield er slået fra. */
  shield: DemoStyle | null
  label?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={`relative ${className}`}>
      {children}
      <div className="absolute -inset-x-2 -inset-y-1.5 rounded-lg">
        {/* Browseren slører dårligt helt ude ved kanten. Laget er derfor større end skjoldet og klippes til. */}
        <div className="absolute inset-0 overflow-hidden rounded-lg">
          <div className="absolute -inset-8">
            <div className="shield-layer shield-frosted" data-show={shield === 'frosted'} />
          </div>
        </div>
        <div className="shield-layer shield-rim" data-show={shield === 'frosted'} />
        <div className="shield-layer shield-pattern" data-show={shield === 'pattern'} />
        <div className="shield-layer shield-solid" data-show={shield === 'solid'} />
        <div
          className="shield-layer flex items-center justify-center p-1.5"
          data-show={shield !== null}
        >
          <span className="flex items-center gap-1.5 rounded-full bg-[#0b111b] p-1.5 text-[11px] leading-none font-medium whitespace-nowrap text-head shadow-lg shadow-black/40">
            <ShieldMark className="size-3.5" />
            {label && <span className="pr-1">{label}</span>}
          </span>
        </div>
      </div>
    </div>
  )
}

function AppWindow({ title, className = '', children }: {
  title: string
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={`flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/12 bg-[#151b27] shadow-xl shadow-black/40 ${className}`}
    >
      <div className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-white/8 bg-[#1d2432] px-3 py-2.5">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="text-[11px] font-medium text-[#b9c3d3]">{title}</span>
      </div>
      {children}
    </div>
  )
}

function Avatar({ className = 'size-8 text-xs' }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#ffb38a] to-[#e0608a] font-semibold text-[#2b0d18] ${className}`}
    >
      E
    </span>
  )
}

const BUBBLE = 'w-fit rounded-2xl px-3 py-2 leading-snug'

function Chat({ shield }: { shield: DemoStyle | null }) {
  const text = useLanguage().t.demo
  return (
    <AppWindow title={text.chatTitle} className="sm:row-span-2">
      <div className="flex items-center gap-2.5 border-b border-white/8 px-3.5 py-2.5">
        <Avatar />
        <div className="leading-tight">
          <p className="font-semibold text-head">{text.chatName}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px]">
            <span className="size-1.5 rounded-full bg-[#28c840]" />
            {text.chatStatus}
          </p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 px-3.5 py-3">
        <p className="text-center text-[11px]">{text.chatToday}</p>
        <p className={`${BUBBLE} max-w-[88%] rounded-bl-md bg-[#283143] text-head`}>{text.chatPublic}</p>
        <p className={`${BUBBLE} max-w-[88%] self-end rounded-br-md bg-[#1674d1] text-white`}>
          {text.chatReply}
        </p>
        <Shielded shield={shield} label={text.shieldLabel} className="mx-1 mt-2">
          <div className="flex items-end gap-2">
            <Avatar className="size-6 text-[10px]" />
            <div className="space-y-1.5">
              <p className={`${BUBBLE} bg-[#33405a] text-head`}>{text.chatPrivate}</p>
              <p className={`${BUBBLE} rounded-bl-md bg-[#33405a] text-head`}>{text.chatPrivateMore}</p>
            </div>
          </div>
        </Shielded>
        <p className="mt-auto rounded-full border border-white/12 px-3.5 py-1.5 text-faint max-sm:mt-3">
          {text.chatInput}
        </p>
      </div>
    </AppWindow>
  )
}

function Bank({ shield }: { shield: DemoStyle | null }) {
  const text = useLanguage().t.demo
  const { salary, rent, pharmacy } = text.bankEntries
  return (
    <AppWindow title={text.bankTitle}>
      <div className="p-4">
        <p className="mb-3 flex items-center justify-between gap-3">
          <span className="font-semibold text-head">{text.bankAccount}</span>
          <span className="text-[11px] tabular-nums">•••• 4021</span>
        </p>
        <Shielded shield={shield} label={text.shieldLabel}>
          <p className="text-[11px]">{text.bankAvailable}</p>
          <p className="text-xl font-semibold tracking-tight text-head tabular-nums">{text.bankBalance}</p>
          <ul className="mt-2">
            {[salary, rent, pharmacy].map(({ label, amount }, index) => (
              <li key={label} className="flex justify-between gap-3 border-t border-white/8 py-1.5">
                <span>{label}</span>
                <span className={`tabular-nums ${index === 0 ? 'text-[#5fdc8a]' : 'text-head'}`}>{amount}</span>
              </li>
            ))}
          </ul>
        </Shielded>
      </div>
    </AppWindow>
  )
}

function Sheet({ shield }: { shield: DemoStyle | null }) {
  const text = useLanguage().t.demo
  const rows = [
    ['Anna', text.roles.design, text.salaries.a],
    ['Jonas', text.roles.sales, text.salaries.b],
    ['Sofie', text.roles.support, text.salaries.c],
    ['Omar', text.roles.finance, text.salaries.d]
  ] as const
  const cell = 'flex h-7 items-center border-b border-white/8 px-2.5'
  const letter = 'flex h-6 items-center justify-center border-b border-white/8 bg-[#1d2432] text-[10px]'
  const column = 'min-w-0 border-l border-white/8'
  return (
    <AppWindow title={text.sheetTitle}>
      <div className="grid grid-cols-[1.75rem_1fr_1fr_1.15fr]">
        <div>
          <p className={letter} />
          {[1, 2, 3, 4, 5].map((row) => (
            <p key={row} className="flex h-7 items-center justify-center border-b border-white/8 bg-[#1d2432] text-[10px] tabular-nums">
              {row}
            </p>
          ))}
        </div>
        <div className={column}>
          <p className={letter}>A</p>
          <p className={`${cell} font-semibold text-head`}>{text.sheetName}</p>
          {rows.map(([name]) => (
            <p key={name} className={cell}>
              {name}
            </p>
          ))}
        </div>
        <div className={column}>
          <p className={letter}>B</p>
          <p className={`${cell} font-semibold text-head`}>{text.sheetRole}</p>
          {rows.map(([name, role]) => (
            <p key={name} className={cell}>
              {role}
            </p>
          ))}
        </div>
        <div className={column}>
          <p className={letter}>C</p>
          <p className={`${cell} justify-end font-semibold text-head`}>{text.sheetSalary}</p>
          <Shielded shield={shield} className="mx-2.5 my-1.5">
            <div className="-mx-2.5 -my-1.5">
              {rows.map(([name, , salary]) => (
                <p key={name} className={`${cell} justify-end text-head tabular-nums`}>
                  {salary}
                </p>
              ))}
            </div>
          </Shielded>
        </div>
      </div>
    </AppWindow>
  )
}

/** Simuleret skærmdeling. Alt indhold er opdigtet. */
export function Demo() {
  const { t } = useLanguage()
  const text = t.demo
  const [on, setOn] = useState(true)
  const [style, setStyle] = useState<DemoStyle>('frosted')
  const shield = on ? style : null
  return (
    <figure className="min-w-0 text-left">
      <div
        role="img"
        aria-label={on ? text.describeOn : text.describeOff}
        className="overflow-hidden rounded-2xl border border-white/14 bg-[radial-gradient(90%_80%_at_15%_0%,#2a5e96,transparent),radial-gradient(80%_90%_at_100%_100%,#3b3f8f,transparent),linear-gradient(#111c30,#111c30)] text-xs text-body shadow-2xl shadow-black/60 select-none"
      >
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 bg-black/45 px-3.5 py-1.5 text-[11px] font-medium text-white">
          <AppleIcon className="size-3.5" />
          <span className="flex items-center gap-1.5 rounded-full bg-accent/20 px-2.5 py-1">
            <span className="size-1.5 rounded-full bg-accent" />
            {text.sharing}
          </span>
          <span className="text-right tabular-nums">09:58</span>
        </div>
        <div className="grid gap-3 p-3 sm:grid-cols-[1fr_1.15fr] sm:gap-4 sm:p-4">
          <Chat shield={shield} />
          <Bank shield={shield} />
          <Sheet shield={shield} />
        </div>
      </div>
      <figcaption className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
          <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-head">
            <input
              type="checkbox"
              role="switch"
              checked={on}
              onChange={(event) => setOn(event.target.checked)}
              className="relative h-7 w-12 cursor-pointer appearance-none rounded-full border border-line-strong bg-white/12 transition-colors before:absolute before:top-[3px] before:left-[3px] before:size-5 before:rounded-full before:bg-white before:shadow-md checked:border-accent checked:bg-accent checked:before:translate-x-5 motion-safe:before:transition-transform"
            />
            {text.toggle}
            <span aria-hidden="true" className="-ml-1.5 w-7 font-medium text-body">
              {on ? text.on : text.off}
            </span>
          </label>
          <div
            role="group"
            aria-label={text.styleLegend}
            className="flex rounded-xl border border-line bg-white/4 p-1 text-[13px] font-medium"
          >
            {STYLES.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={shield === option}
                onClick={() => {
                  setStyle(option)
                  setOn(true)
                }}
                className="cursor-pointer rounded-lg px-3 py-1.5 whitespace-nowrap transition-colors hover:text-head aria-pressed:bg-white/12 aria-pressed:text-head"
              >
                {text.styles[option]}
              </button>
            ))}
          </div>
        </div>
        {/* Fast højde til to linjer, så siden ikke hopper, når teksten skifter. */}
        <div aria-live="polite" className="mt-3 min-h-16 text-sm text-pretty sm:min-h-11">
          <p className="text-head">{on ? text.captionOn : text.captionOff}</p>
          {on && <p className="mt-0.5 text-[13px] text-faint">{text.styleHints[style]}</p>}
        </div>
      </figcaption>
    </figure>
  )
}
