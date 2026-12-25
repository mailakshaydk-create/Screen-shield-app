import { useState, type ReactNode } from 'react'
import { textsFor, type Texts } from '@shared/i18n'
import type { OnboardingState } from '@shared/types'
import type { ScreenShieldApi } from '../../preload/api'
import { DrawPicture, SharePicture, ShieldMark, TrayPicture } from './illustrations'

interface Props {
  state: OnboardingState
  api: ScreenShieldApi['onboarding']
  /** Kun til test. */
  initialStep?: number
}

type StepProps = { text: Texts['onboarding']; state: OnboardingState }

const buttonClass = 'rounded-lg px-4 py-2 font-semibold transition-colors'

function StartStep({ text, state }: StepProps) {
  const onMac = state.platform === 'macos'
  return (
    <>
      <div className="flex items-center justify-center gap-2 py-3" role="img" aria-label={state.hotkeyLabel}>
        {state.hotkeyKeys.map((key) => (
          <kbd key={key} className="keycap">
            {key}
          </kbd>
        ))}
      </div>
      {state.hotkeyRegistered ? (
        <p>{text.start.hotkey}</p>
      ) : (
        <p role="status" className="rounded-lg border border-signal/60 bg-signal/10 px-3 py-2 text-night-head">
          {text.start.hotkeyTaken}
        </p>
      )}
      <TrayPicture atTop={onMac} />
      <p>{onMac ? text.start.trayMac : text.start.trayWindows}</p>
    </>
  )
}

function DrawStep({ text }: StepProps) {
  const { draw } = text
  const point = (title: string, body: string, badge?: ReactNode) => (
    <li>
      <h2 className="font-semibold text-night-head">
        {title} {badge}
      </h2>
      <p>{body}</p>
    </li>
  )
  return (
    <>
      <DrawPicture />
      <ul className="space-y-3">
        {point(draw.dragTitle, draw.dragBody)}
        {point(draw.clickTitle, draw.clickBody)}
        {point(
          draw.profilesTitle,
          draw.profilesBody,
          <span className="ml-1 rounded-full bg-glow/15 px-2 py-0.5 text-xs text-glow">Pro</span>
        )}
      </ul>
    </>
  )
}

function ShareStep({ text }: StepProps) {
  const { share } = text
  return (
    <>
      <p className="rounded-xl border border-signal/60 bg-signal/10 px-4 py-3 text-base font-semibold text-night-head">
        {share.warning}
      </p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2 rounded-xl border border-glow/50 bg-glow/8 p-3">
          <SharePicture covered />
          <h2 className="font-semibold text-night-head">
            <span aria-hidden="true" className="text-glow">✓ </span>
            {share.screenTitle}
          </h2>
          <p>{share.screenBody}</p>
        </div>
        <div className="space-y-2 rounded-xl border border-white/10 bg-white/4 p-3">
          <SharePicture covered={false} />
          <h2 className="font-semibold text-night-head">
            <span aria-hidden="true" className="text-signal">✕ </span>
            {share.windowTitle}
          </h2>
          <p>{share.windowBody}</p>
        </div>
      </div>
      <p>{share.tip}</p>
    </>
  )
}

const STEPS = [
  { key: 'start', Content: StartStep },
  { key: 'draw', Content: DrawStep },
  { key: 'share', Content: ShareStep }
] as const

export function OnboardingView({ state, api, initialStep = 0 }: Props) {
  const text = textsFor(state.locale).onboarding
  const [index, setIndex] = useState(initialStep)
  const step = STEPS[index] ?? STEPS[0]
  const isLast = index === STEPS.length - 1

  return (
    <main className="flex h-full flex-col">
      {/* Vinduet har ingen titellinje, så det flyttes med feltet her. */}
      <div className="drag-region h-9 shrink-0" />
      <div key={step.key} aria-live="polite" className="min-h-0 flex-1 space-y-4 overflow-y-auto px-8 pt-1 pb-4">
        <header className="space-y-1">
          <p className="flex items-center gap-2 text-xs font-medium text-glow">
            <ShieldMark className="size-4" />
            {text.progress(index + 1, STEPS.length)}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-night-head">{text[step.key].title}</h1>
        </header>
        <step.Content text={text} state={state} />
      </div>
      <footer className="flex shrink-0 items-center justify-between border-t border-white/10 px-8 py-4">
        <div aria-hidden="true" className="flex gap-1.5">
          {STEPS.map(({ key }, i) => (
            <span
              key={key}
              className={`h-1.5 rounded-full ${i === index ? 'w-5 bg-glow' : 'w-1.5 bg-white/20'}`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          {index > 0 && (
            <button
              type="button"
              onClick={() => setIndex(index - 1)}
              className={`${buttonClass} border border-white/17 bg-white/5 text-night-head hover:bg-white/10`}
            >
              {text.back}
            </button>
          )}
          <button
            type="button"
            autoFocus
            onClick={() => (isLast ? void api.finish() : setIndex(index + 1))}
            className={`${buttonClass} bg-glow text-[#04121e] hover:bg-[#8ad7ff]`}
          >
            {isLast ? text.finish : text.next}
          </button>
        </div>
      </footer>
    </main>
  )
}
