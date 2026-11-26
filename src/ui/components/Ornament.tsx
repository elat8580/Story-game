/** Gold corner flourish used on frames and cards (original vector ornament). */
export function Corner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path d="M2 38 V14 Q2 2 14 2 H38" fill="none" stroke="currentColor" strokeWidth={2.2} />
      <path d="M8 38 V18 Q8 8 18 8 H38" fill="none" stroke="currentColor" strokeWidth={0.9} />
      <path d="M14 14 q6 -8 12 0 q-6 8 -12 0 Z" fill="currentColor" opacity={0.85} />
      <circle cx={6} cy={6} r={2.2} fill="currentColor" />
    </svg>
  );
}

export function Frame({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`frame ${className}`}>
      <Corner className="corner tl" />
      <Corner className="corner tr" />
      <Corner className="corner bl" />
      <Corner className="corner br" />
      {children}
    </div>
  );
}

export function Seal({ on, label }: { on: boolean; label: string }) {
  return (
    <div className={`seal ${on ? 'on' : 'off'}`} title={label} aria-label={label}>
      <svg viewBox="0 0 60 60" aria-hidden>
        <path d="M30 2 l6 6 8 -2 3 8 8 3 -2 8 6 6 -6 6 2 8 -8 3 -3 8 -8 -2 -6 6 -6 -6 -8 2 -3 -8 -8 -3 2 -8 -6 -6 6 -6 -2 -8 8 -3 3 -8 8 2 Z" />
        <circle cx={30} cy={30} r={15} fill="none" strokeWidth={2} />
        <path d="M22 31 l6 6 11 -13" fill="none" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
