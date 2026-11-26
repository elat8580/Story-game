import type { Badge, Effect, SceneMood } from '../../story/visualState';

const INK = '#2b1a10';
const heart = (x: number, y: number, s: number) => {
  const h = s / 2;
  return `M${x} ${y + s * 0.3} C${x} ${y} ${x - h} ${y} ${x - h} ${y + s * 0.3} C${x - h} ${y + s * 0.6} ${x} ${y + s * 0.75} ${x} ${y + s} C${x} ${y + s * 0.75} ${x + h} ${y + s * 0.6} ${x + h} ${y + s * 0.3} C${x + h} ${y} ${x} ${y} ${x} ${y + s * 0.3} Z`;
};

/** Reaction effects drawn over a character (viewBox 0 0 60 80, centred on the figure). */
const EFFECT_ART: Record<Effect, JSX.Element> = {
  hearts: (
    <g fill="#e0405a" stroke={INK} strokeWidth={0.6}>
      <path className="fx-rise d0" d={heart(14, 20, 8)} />
      <path className="fx-rise d1" d={heart(44, 14, 10)} />
      <path className="fx-rise d2" d={heart(30, 6, 6)} />
    </g>
  ),
  blush: (
    <g fill="#f08a9a" opacity={0.8}>
      <ellipse className="fx-pulse" cx={22} cy={30} rx={5} ry={2.4} />
      <ellipse className="fx-pulse" cx={38} cy={30} rx={5} ry={2.4} />
    </g>
  ),
  crack: (
    <g className="fx-pop">
      <path d={heart(30, 2, 14)} fill="#b32a3a" stroke={INK} strokeWidth={0.8} />
      <path d="M30 4 l-3 5 l4 3 l-3 5 l3 3" fill="none" stroke="#fffaf0" strokeWidth={1.6} />
    </g>
  ),
  dust: (
    <g className="fx-puff" fill="#e9dcc0" stroke={INK} strokeWidth={0.6}>
      <circle cx={10} cy={66} r={7} />
      <circle cx={22} cy={70} r={8} />
      <circle cx={40} cy={70} r={8} />
      <circle cx={52} cy={65} r={6} />
      <path d="M20 40 l6 4 M40 38 l-5 5 M30 34 v6" stroke="#d13a2a" strokeWidth={1.6} />
    </g>
  ),
  sparkle: (
    <g fill="#f6d24a" stroke={INK} strokeWidth={0.4}>
      {[
        [8, 22, 'd0'],
        [52, 28, 'd1'],
        [30, 4, 'd2'],
      ].map(([x, y, d]) => (
        <path key={d as string} className={`fx-twinkle ${d}`} d={`M${x} ${y} l1.6 4 l4 1.6 l-4 1.6 l-1.6 4 l-1.6 -4 l-4 -1.6 l4 -1.6 Z`} />
      ))}
    </g>
  ),
  run: (
    <g className="fx-run" stroke={INK} strokeWidth={1.4} strokeLinecap="round">
      <path d="M2 40 h10 M0 48 h14 M4 56 h9" />
    </g>
  ),
  sweat: (
    <g className="fx-drip" fill="#a8dcf5" stroke={INK} strokeWidth={0.5}>
      <path d="M48 18 q-3 5 0 7 q3 -2 0 -7 Z" />
      <path d="M12 22 q-2 4 0 5 q2 -1 0 -5 Z" />
    </g>
  ),
  vow: (
    <g className="fx-pop">
      <path d="M4 50 q26 -14 52 0" fill="none" stroke="#c9a227" strokeWidth={3} />
      <path d="M4 50 q26 -14 52 0" fill="none" stroke={INK} strokeWidth={0.6} />
      <circle cx={30} cy={43} r={3} fill="#e8c860" stroke={INK} strokeWidth={0.6} />
    </g>
  ),
  snap: (
    <g className="fx-shake" stroke="#c9a227" strokeWidth={2.6} fill="none" strokeLinecap="round">
      <path d="M6 46 q8 -6 16 -4" />
      <path d="M38 42 q8 -2 16 4" />
      <path d="M26 38 l4 6 M34 38 l-4 6" stroke="#d13a2a" strokeWidth={1.8} />
    </g>
  ),
  exclaim: (
    <g className="fx-pop">
      <ellipse cx={46} cy={10} rx={9} ry={8} fill="#fffaf0" stroke={INK} strokeWidth={1} />
      <path d="M46 5 v6 M46 14 v1" stroke="#d13a2a" strokeWidth={2.6} strokeLinecap="round" />
    </g>
  ),
  storm: (
    <g className="fx-shake">
      <path d="M14 8 q4 -6 10 -2 q4 -6 10 0 q6 0 4 6 h-26 q-4 -2 2 -4 Z" fill="#5b5f6e" stroke={INK} strokeWidth={0.6} />
      <path d="M26 12 l-3 6 h4 l-3 6" fill="none" stroke="#f6e27a" strokeWidth={1.4} />
    </g>
  ),
  aura: <ellipse className="fx-pulse" cx={30} cy={44} rx={26} ry={36} fill="none" stroke="#5fae4a" strokeWidth={3} strokeDasharray="4 3" opacity={0.85} />,
  swirl: (
    <g className="fx-spin" fill="none" stroke="#7b3fa8" strokeWidth={1.8}>
      <path d="M48 14 a5 5 0 1 1 -5 -5 a8 8 0 1 1 -8 8" />
    </g>
  ),
  speech: (
    <g className="fx-pop">
      <path d="M36 2 h22 v12 h-12 l-5 5 v-5 h-5 Z" fill="#fffaf0" stroke={INK} strokeWidth={0.8} />
      <path d="M40 7 h14 M40 10 h10" stroke={INK} strokeWidth={0.8} />
    </g>
  ),
  shine: <circle className="fx-glow" cx={30} cy={40} r={28} fill="url(#fx-shine)" />,
};

export function EffectLayer({ effects }: { effects: Effect[] }) {
  if (!effects.length) return null;
  return (
    <svg className="fx-layer" viewBox="0 0 60 80" aria-hidden>
      <defs>
        <radialGradient id="fx-shine">
          <stop offset="0%" stopColor="#fff3b0" stopOpacity={0.9} />
          <stop offset="100%" stopColor="#fff3b0" stopOpacity={0} />
        </radialGradient>
      </defs>
      {effects.map((e) => (
        <g key={e}>{EFFECT_ART[e]}</g>
      ))}
    </svg>
  );
}

/** Scene-wide overlay expressing the panel's mood (viewBox 160×100 like SceneArt). */
export function MoodOverlay({ mood }: { mood: SceneMood }) {
  if (mood === 'none') return null;
  return (
    <svg className={`mood-layer mood-${mood}`} viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {mood === 'celebration' &&
        Array.from({ length: 24 }, (_, i) => (
          <rect
            key={i}
            className={`confetti c${i % 4}`}
            x={(i * 41) % 160}
            y={(i * 17) % 50}
            width={2.4}
            height={4}
            fill={['#e0405a', '#f2c94c', '#5f9fd8', '#7fc16b'][i % 4]}
            transform={`rotate(${i * 37} ${(i * 41) % 160} ${(i * 17) % 50})`}
          />
        ))}
      {mood === 'romance' &&
        Array.from({ length: 10 }, (_, i) => (
          <ellipse key={i} className={`petal c${i % 4}`} cx={(i * 53) % 160} cy={(i * 29) % 60} rx={2} ry={1.2} fill="#f2a6b8" />
        ))}
      {mood === 'ruined' && (
        <g>
          <rect width={160} height={100} fill="#3a2030" opacity={0.28} />
          <path d="M20 22 q60 30 120 0" fill="none" stroke="#8a6a5a" strokeWidth={2} strokeDasharray="10 6" />
        </g>
      )}
      {mood === 'storm' && (
        <g>
          <rect width={160} height={100} fill="#1d2230" opacity={0.25} />
          {Array.from({ length: 24 }, (_, i) => (
            <path key={i} className="rain" d={`M${(i * 23) % 160} ${(i * 13) % 80} l-3 8`} stroke="#9fb4d0" strokeWidth={0.8} />
          ))}
        </g>
      )}
      {mood === 'danger' && (
        <g className="eyes-blink" fill="#ffd34a">
          <ellipse cx={26} cy={30} rx={3} ry={1.6} />
          <ellipse cx={36} cy={30} rx={3} ry={1.6} />
          <ellipse cx={124} cy={24} rx={2.4} ry={1.3} />
          <ellipse cx={132} cy={24} rx={2.4} ry={1.3} />
        </g>
      )}
      {mood === 'gossip' && (
        <g fill="#fffaf0" stroke={INK} strokeWidth={0.6}>
          <path className="fx-pop" d="M10 8 h26 v12 h-16 l-5 5 v-5 h-5 Z" />
          <path className="fx-pop d1" d="M120 12 h30 v12 h-6 v5 l-5 -5 h-19 Z" />
        </g>
      )}
      {mood === 'peace' && <rect width={160} height={100} fill="#fff3c4" opacity={0.18} />}
    </svg>
  );
}

const BADGE_ART: Record<Badge, JSX.Element> = {
  couple: <path d={heart(12, 4, 14)} fill="#e0405a" stroke={INK} strokeWidth={1} />,
  crush: <path d={heart(12, 6, 11)} fill="none" stroke="#e0405a" strokeWidth={1.6} strokeDasharray="2 1.5" />,
  engaged: (
    <g stroke={INK} strokeWidth={0.8}>
      <circle cx={12} cy={13} r={6} fill="none" stroke="#d9a92a" strokeWidth={2.4} />
      <path d="M9 6 l3 -3 l3 3 l-3 3 Z" fill="#bfe8ff" />
    </g>
  ),
  married: (
    <g fill="none" stroke="#d9a92a" strokeWidth={2.4}>
      <circle cx={9} cy={12} r={5.5} />
      <circle cx={15} cy={12} r={5.5} />
    </g>
  ),
  friends: (
    <g fill="#f2c94c" stroke={INK} strokeWidth={0.8}>
      <path d="M3 13 l5 -5 h5 l4 4 l4 -4 v8 l-6 5 h-6 Z" />
    </g>
  ),
  enemies: <path d="M14 2 l-6 11 h5 l-3 10 l9 -13 h-5 l3 -8 Z" fill="#d13a2a" stroke={INK} strokeWidth={0.8} />,
  broken: (
    <g>
      <path d={heart(12, 4, 14)} fill="#8a6a6a" stroke={INK} strokeWidth={1} />
      <path d="M12 6 l-2 4 l3 2 l-2 4" fill="none" stroke="#fffaf0" strokeWidth={1.4} />
    </g>
  ),
};

export function BondBadge({ badge, label }: { badge: Badge; label: string }) {
  return (
    <svg className={`bond-badge bond-${badge}`} viewBox="0 0 24 24" width={20} height={20} role="img" aria-label={label}>
      {BADGE_ART[badge]}
    </svg>
  );
}
