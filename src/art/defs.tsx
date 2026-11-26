/** Shared SVG definitions (painterly filter, iris shading, magic glow). Rendered once at app root. */
export function ArtDefs() {
  return (
    <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
      <defs>
        {/* Painterly edge: slight brush wobble + paper grain */}
        <filter id="tt-paint" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={3} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={1.1} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves={1} seed={9} result="g" />
          <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.12  0 0 0 0 0.05  0 0 0 0.10 0" result="grain" />
          <feComposite in="grain" in2="d" operator="in" result="grainIn" />
          <feMerge>
            <feMergeNode in="d" />
            <feMergeNode in="grainIn" />
          </feMerge>
        </filter>
        <radialGradient id="tt-iris-shade" cx="50%" cy="35%" r="65%">
          <stop offset="0" stopColor="#fff" stopOpacity={0.25} />
          <stop offset="0.6" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.45} />
        </radialGradient>
        <radialGradient id="tt-magic-glow">
          <stop offset="0" stopColor="#fff6c4" stopOpacity={0.95} />
          <stop offset="0.5" stopColor="#b88cff" stopOpacity={0.5} />
          <stop offset="1" stopColor="#b88cff" stopOpacity={0} />
        </radialGradient>
      </defs>
    </svg>
  );
}
