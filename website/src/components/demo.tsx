import { useState, type ReactNode } from 'react'
import { useLanguage } from '../i18n'

function Shielded({ on, label, className = '', children }: {
  on: boolean
  label?: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={`relative ${className}`}>
      {children}
      {on && (
        <div className="shield absolute -inset-1.5 flex items-center justify-center overflow-hidden px-1 text-center text-[11px] leading-tight font-semibold text-ink">
          {label}
        </div>
      )}
    </div>
  )
}

function AppWindow({ title, className = '', children }: {
  title: string
  className?: string
  children: ReactNode
}) {
  return (
    <div className={`overflow-hidden rounded-md border border-line bg-white ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-line bg-canvas px-3 py-2 font-semibold">
        <span className="size-2 rounded-full bg-line" />
        <span className="size-2 rounded-full bg-line" />
        <span className="ml-1.5 truncate">{title}</span>
      </div>
      {children}
    </div>
  )
}

/** Simuleret skærmdeling. Alt indhold er opdigtet. */
export function Demo() {
  const { t } = useLanguage()
  const [on, setOn] = useState(true)
  const text = t.demo
  const rows = [
    ['Anna', text.roles.design, text.salaries.a],
    ['Jonas', text.roles.sales, text.salaries.b],
    ['Sofie', text.roles.support, text.salaries.c],
    ['Omar', text.roles.finance, text.salaries.d]
  ]
  return (
    <figure>
      <div
        role="img"
        aria-label={on ? text.describeOn : text.describeOff}
        className="overflow-hidden rounded-xl bg-frost text-xs text-ink shadow-2xl shadow-black/30 select-none sm:text-[13px]"
      >
        <div className="flex items-center justify-center gap-2 bg-ink px-3 py-2 font-medium text-white">
          <span className="size-2 rounded-full bg-signal" />
          {text.sharing}
        </div>
        <div className="grid gap-3 p-3 sm:grid-cols-[1fr_1.15fr] sm:gap-4 sm:p-5">
          <AppWindow title={text.chatTitle} className="sm:row-span-2">
            <div className="flex h-full flex-col gap-3 p-4">
              <p className="font-semibold">{text.chatName}</p>
              <p className="max-w-[90%] self-start rounded-lg bg-frost px-3 py-2">{text.chatPublic}</p>
              <p className="max-w-[90%] self-end rounded-lg bg-teal px-3 py-2 text-white">
                {text.chatReply}
              </p>
              <Shielded on={on} label={text.shieldLabel} className="mt-1 max-w-[90%] self-start">
                <p className="rounded-lg bg-frost px-3 py-2 sm:py-3">{text.chatPrivate}</p>
              </Shielded>
            </div>
          </AppWindow>
          <AppWindow title={text.bankTitle}>
            <div className="flex items-center justify-between gap-4 px-4 py-3.5">
              <span>{text.bankAccount}</span>
              <Shielded on={on}>
                <span className="text-base font-bold">{text.bankBalance}</span>
              </Shielded>
            </div>
          </AppWindow>
          <AppWindow title={text.sheetTitle}>
            <div className="flex px-4 py-2">
              <table className="flex-1 text-left">
                <thead>
                  <tr className="text-muted">
                    <th className="py-1.5 font-medium">{text.sheetName}</th>
                    <th className="py-1.5 font-medium">{text.sheetRole}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(([name, role]) => (
                    <tr key={name}>
                      <td className="border-t border-line py-1.5">{name}</td>
                      <td className="border-t border-line py-1.5">{role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="text-right">
                <p className="py-1.5 font-medium text-muted">{text.sheetSalary}</p>
                <Shielded on={on} label={text.shieldLabel}>
                  {rows.map(([name, , salary]) => (
                    <p key={name} className="border-t border-line py-1.5 pl-3">
                      {salary}
                    </p>
                  ))}
                </Shielded>
              </div>
            </div>
          </AppWindow>
        </div>
      </div>
      <figcaption className="mt-5 flex flex-col-reverse items-start gap-2">
        <span aria-live="polite" className="text-white/85">
          {on ? text.captionOn : text.captionOff}
        </span>
        <label className="flex cursor-pointer items-center gap-3 font-semibold">
          {text.toggle}
          <input
            type="checkbox"
            role="switch"
            checked={on}
            onChange={(event) => setOn(event.target.checked)}
            className="relative h-8 w-14 cursor-pointer appearance-none rounded-full bg-white/30 before:absolute before:top-1 before:left-1 before:size-6 before:rounded-full before:bg-white checked:bg-signal checked:before:translate-x-6 checked:before:bg-ink motion-safe:before:transition-transform"
          />
          <span aria-hidden="true" className="w-7">
            {on ? text.on : text.off}
          </span>
        </label>
      </figcaption>
    </figure>
  )
}
