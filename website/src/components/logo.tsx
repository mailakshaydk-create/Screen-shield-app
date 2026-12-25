/** Samme mærke som i appens ikon og public/favicon.svg. */
export function ShieldMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path
        className="fill-accent"
        fillRule="evenodd"
        d="M8 1 14 3.3V7.8C14 11.4 11.5 13.8 8 15 4.5 13.8 2 11.4 2 7.8V3.3ZM6 5A1 1 0 0 0 6 7H10A1 1 0 0 0 10 5ZM7 9A1 1 0 0 0 7 11H9A1 1 0 0 0 9 9Z"
      />
    </svg>
  )
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-[1.0625rem] font-semibold tracking-[-0.025em] text-head">
      <ShieldMark className="size-6" />
      ScreenShield
    </span>
  )
}
