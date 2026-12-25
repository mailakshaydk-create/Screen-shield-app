import type { ReactNode } from 'react'

/** Stregikoner i ét fælles 24-gitter. */
const paths = {
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  menu: <path d="M4 8h16M4 16h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.5v.1" />
    </>
  ),
  keyboard: (
    <>
      <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
      <path d="M6.5 10h.1M10.2 10h.1M13.8 10h.1M17.4 10h.1M8 14h8" />
    </>
  ),
  draw: (
    <>
      <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M8 20H6a2 2 0 0 1-2-2v-2" />
      <path d="m12 12 8.5 3.2-3.7 1.6-1.6 3.7z" />
    </>
  ),
  share: (
    <>
      <rect x="2.5" y="4" width="19" height="13" rx="2.5" />
      <path d="M8.5 20.5h7M12 13.5V8M9.5 10.2 12 7.7l2.5 2.5" />
    </>
  ),
  noRecord: (
    <>
      <path d="M15.5 15.5V16a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2H6M10 6h3.5a2 2 0 0 1 2 2v3.5l6-3.5v8" />
      <path d="m3 3 18 18" />
    </>
  ),
  noCloud: (
    <>
      <path d="M6.7 8.2A5 5 0 0 0 7 18h10M9.6 5.7A6 6 0 0 1 17.6 10a4 4 0 0 1 2.9 6.4" />
      <path d="m3 3 18 18" />
    </>
  ),
  noStore: (
    <>
      <path d="M10 6.1A9.6 9.6 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-2.4 3M6.2 7.6A15.5 15.5 0 0 0 2.5 12S6 18 12 18a9 9 0 0 0 4.3-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="m3 3 18 18" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15.5" r="4.5" />
      <path d="M11.3 12.3 20 3.500M16 7.500l3 3" />
    </>
  )
} satisfies Record<string, ReactNode>

export type IconName = keyof typeof paths

export function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

/** Ikon i en lille afrundet glasflise, brugt i bento-kortene. */
export function IconTile({ name }: { name: IconName }) {
  return (
    <span className="inline-flex size-11 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
      <Icon name={name} />
    </span>
  )
}

export function AppleIcon({ className = 'size-[1.125rem]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="currentColor" aria-hidden="true">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  )
}

export function WindowsIcon({ className = 'size-[1.0625rem]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="currentColor" aria-hidden="true">
      <path d="M2 2h9.500v9.500H2zM12.5 2H22v9.500h-9.500zM2 12.500h9.500V22H2zM12.5 12.500H22V22h-9.500z" />
    </svg>
  )
}
