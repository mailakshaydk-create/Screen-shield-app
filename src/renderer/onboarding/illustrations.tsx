import type { ReactNode } from 'react'

/** Rene illustrationer. Alt, de viser, står også som tekst ved siden af. */

export function ShieldMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M8 1 14 3.3V7.8C14 11.4 11.5 13.8 8 15 4.5 13.8 2 11.4 2 7.8V3.3ZM6 5A1 1 0 0 0 6 7H10A1 1 0 0 0 10 5ZM7 9A1 1 0 0 0 7 11H9A1 1 0 0 0 9 9Z"
      />
    </svg>
  )
}

const Lines = () => (
  <div className="space-y-1.5">
    <div className="h-1.5 w-3/4 rounded-full bg-white/15" />
    <div className="h-1.5 w-1/2 rounded-full bg-white/10" />
    <div className="h-1.5 w-2/3 rounded-full bg-white/10" />
  </div>
)

const Shield = ({ className }: { className: string }) => (
  <div
    className={`absolute flex items-center justify-center rounded-md border border-glow/70 bg-[#24405a] ${className}`}
  >
    <ShieldMark className="size-4 text-glow" />
  </div>
)

/** En menulinje øverst (macOS) eller proceslinje nederst (Windows) med appens ikon fremhævet. */
export function TrayPicture({ atTop }: { atTop: boolean }) {
  const bar = (
    <div className="flex h-7 items-center justify-end gap-2 bg-white/8 px-3">
      <span className="size-2 rounded-full bg-white/20" />
      <span className="flex size-5 items-center justify-center rounded bg-glow/20 text-glow ring-1 ring-glow/60">
        <ShieldMark className="size-3.5" />
      </span>
      <span className="size-2 rounded-full bg-white/20" />
      <span className="h-1.5 w-8 rounded-full bg-white/20" />
    </div>
  )
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-xl border border-white/10 bg-night-panel">
      {atTop && bar}
      <div className="h-9" />
      {!atTop && bar}
    </div>
  )
}

/** Et skjold, der er ved at blive tegnet hen over et vindue. */
export function DrawPicture() {
  return (
    <div
      aria-hidden="true"
      className="relative h-28 rounded-xl border border-white/10 bg-night-panel p-4"
    >
      <Lines />
      <Shield className="top-6 right-16 bottom-5 left-2/5" />
      <svg viewBox="0 0 16 16" className="absolute right-12 bottom-1 size-5 text-white">
        <path
          fill="currentColor"
          stroke="#080b11"
          d="M2 1 13 9 8 9.7 10.6 14.4 8.6 15.4 6.1 10.7 2.6 14Z"
        />
      </svg>
    </div>
  )
}

/** Det, mødedeltagerne ser. Uden skjold er linjerne synlige. */
export function SharePicture({ covered }: { covered: boolean }): ReactNode {
  return (
    <div
      aria-hidden="true"
      className="relative h-16 overflow-hidden rounded-lg border border-white/10 bg-night p-3"
    >
      <Lines />
      {covered && <Shield className="inset-2" />}
    </div>
  )
}
