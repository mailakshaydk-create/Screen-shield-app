/** Samme motiv som appens ikon: en skærm med et skjold over hjørnet. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight">
      <svg viewBox="0 0 66 54" className="h-6 w-auto" aria-hidden="true">
        <rect x="3" y="3" width="49" height="37" rx="4" fill="none" stroke="currentColor" strokeWidth="6" />
        <rect x="26" y="20" width="40" height="34" rx="4" className="fill-signal" />
      </svg>
      ScreenShield
    </span>
  )
}
