import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-4 border-t border-line py-6">
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function Button({
  primary = false,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean }) {
  const look = primary
    ? 'bg-accent text-white hover:bg-accent-strong'
    : 'border border-line bg-surface hover:border-accent'
  return (
    <button
      type="button"
      {...props}
      className={`rounded-md px-3 py-1.5 font-medium disabled:cursor-not-allowed disabled:opacity-50 ${look}`}
    />
  )
}

export function Toggle(props: {
  label: string
  checked: boolean
  disabled?: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 font-medium has-disabled:cursor-not-allowed has-disabled:opacity-60">
      {props.label}
      <input
        type="checkbox"
        role="switch"
        checked={props.checked}
        disabled={props.disabled}
        onChange={(event) => props.onChange(event.target.checked)}
        className="relative h-6 w-10 shrink-0 cursor-pointer appearance-none disabled:cursor-not-allowed rounded-full bg-muted before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-white before:transition-transform checked:bg-accent checked:before:translate-x-4"
      />
    </label>
  )
}

export function Message({ tone, children }: { tone: 'info' | 'warning' | 'error'; children: ReactNode }) {
  const look = {
    info: 'border-accent',
    warning: 'border-signal',
    error: 'border-danger'
  }[tone]
  return (
    <p role="status" className={`rounded-md border bg-surface px-3 py-2 ${look}`}>
      {children}
    </p>
  )
}

export const inputClass =
  'w-full rounded-md border border-line bg-surface px-3 py-1.5 disabled:cursor-not-allowed disabled:opacity-60'
