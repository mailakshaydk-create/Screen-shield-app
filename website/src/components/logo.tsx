export function ShieldMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 1.8 21 5.2v6.6c0 5.3-3.7 9-9 10.6-5.3-1.6-9-5.3-9-10.6V5.2z" className="fill-accent" />
      <path d="M7.6 12h8.8" className="stroke-on-accent" strokeWidth="2.5" strokeLinecap="round" />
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
