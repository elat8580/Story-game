import { memo } from 'react';

const INK = '#2b1a10';

const ART: Record<string, JSX.Element> = {
  ring: (
    <g>
      <ellipse cx={50} cy={60} rx={22} ry={20} fill="none" stroke="#d9a92a" strokeWidth={7} />
      <ellipse cx={50} cy={60} rx={22} ry={20} fill="none" stroke={INK} strokeWidth={1.2} />
      <path d="M40 34 L50 22 L60 34 L50 44 Z" fill="#bfe8ff" stroke={INK} strokeWidth={1.4} />
      <path d="M44 34 H56" stroke="#fff" strokeWidth={1} />
    </g>
  ),
  love_letter: (
    <g stroke={INK} strokeWidth={1.6}>
      <rect x={18} y={32} width={64} height={44} rx={3} fill="#f6ecd6" />
      <path d="M18 34 L50 58 L82 34" fill="none" />
      <path d="M50 56 c-4 -7 -14 -3 -11 4 c2 4 11 10 11 10 c0 0 9 -6 11 -10 c3 -7 -7 -11 -11 -4 Z" fill="#c8323c" strokeWidth={1.2} />
    </g>
  ),
  bouquet: (
    <g stroke={INK} strokeWidth={1.2}>
      <path d="M38 60 L50 92 L62 60 Z" fill="#e9dcc0" />
      {[
        [40, 44, '#d8465e'],
        [56, 40, '#f2a6b8'],
        [48, 30, '#d8465e'],
        [62, 54, '#f6e27a'],
        [36, 56, '#f2a6b8'],
      ].map(([x, y, c], i) => (
        <circle key={i} cx={x as number} cy={y as number} r={8} fill={c as string} />
      ))}
      <path d="M44 66 q6 4 12 0" fill="none" stroke="#3f7a3d" strokeWidth={3} />
    </g>
  ),
  letter: (
    <g stroke={INK} strokeWidth={1.4}>
      <path d="M22 26 h50 l8 8 v42 h-58 Z" fill="#efe3c6" />
      <path d="M72 26 v8 h8" fill="#d9c89f" />
      <path d="M30 42 h40 M30 50 h40 M30 58 h28" strokeWidth={1.2} />
      <circle cx={64} cy={68} r={8} fill="#a3222f" />
      <path d="M60 68 l4 -4 l4 4 l-4 4 Z" fill="#d84a55" strokeWidth={0.8} />
    </g>
  ),
  mask: (
    <g stroke={INK} strokeWidth={1.4}>
      <path d="M14 44 Q30 30 50 42 Q70 30 86 44 Q84 64 66 64 Q56 64 50 56 Q44 64 34 64 Q16 64 14 44 Z" fill="#3b2a5c" />
      <ellipse cx={34} cy={48} rx={8} ry={5} fill="#f3e6cc" />
      <ellipse cx={66} cy={48} rx={8} ry={5} fill="#f3e6cc" />
      <path d="M86 44 q8 -10 4 -22" fill="none" stroke="#c9a227" strokeWidth={2.4} />
      <path d="M50 42 q-2 -12 6 -18" fill="none" stroke="#e0405a" strokeWidth={3} />
    </g>
  ),
  love_potion: (
    <g stroke={INK} strokeWidth={1.4}>
      <path d="M42 20 h16 v14 q18 8 18 28 q0 22 -26 22 q-26 0 -26 -22 q0 -20 18 -28 Z" fill="#f2a6c8" opacity={0.9} />
      <path d="M30 58 q20 8 40 0 q2 22 -20 22 q-22 0 -20 -22 Z" fill="#d8465e" />
      <rect x={40} y={14} width={20} height={7} rx={2} fill="#8a5a2b" />
      <path d="M50 52 c-3 -5 -10 -2 -8 3 c1 3 8 7 8 7 c0 0 7 -4 8 -7 c2 -5 -5 -8 -8 -3 Z" fill="#fff" strokeWidth={0.8} />
    </g>
  ),
  sleeping_draught: (
    <g stroke={INK} strokeWidth={1.4}>
      <path d="M40 30 h20 v10 l10 12 v32 h-40 v-32 l10 -12 Z" fill="#5b6bb0" />
      <rect x={38} y={22} width={24} height={9} rx={2} fill="#3a2a1a" />
      <path d="M44 60 q6 -6 12 0 q-6 6 -12 0 Z" fill="#f6e6a8" strokeWidth={0.8} />
      <path d="M62 16 l8 -6 M70 22 l8 -4" stroke="#9fb4d0" strokeWidth={2} />
    </g>
  ),
  devils_gift: (
    <g stroke={INK} strokeWidth={1.4}>
      <rect x={24} y={42} width={52} height={40} rx={3} fill="#2a0c10" />
      <rect x={20} y={34} width={60} height={12} rx={2} fill="#7d0f14" />
      <path d="M46 34 v48 M54 34 v48" stroke="#e2b33c" strokeWidth={3} />
      <path d="M50 34 q-14 -14 -16 -4 q4 6 16 4 q14 2 16 -4 q-2 -10 -16 4 Z" fill="#e2b33c" />
      <path d="M38 60 l4 6 l4 -6 M58 60 l4 6 l4 -6" stroke="#e2b33c" strokeWidth={1} fill="none" />
    </g>
  ),
  holy_water: (
    <g stroke={INK} strokeWidth={1.4}>
      <path d="M40 26 h20 v12 q14 8 14 24 q0 22 -24 22 q-24 0 -24 -22 q0 -16 14 -24 Z" fill="#cfe8ff" opacity={0.95} />
      <path d="M30 60 q20 6 40 0 q0 20 -20 20 q-20 0 -20 -20 Z" fill="#8cc8f0" />
      <rect x={42} y={18} width={16} height={9} rx={2} fill="#e0b84c" />
      <path d="M50 46 v20 M42 54 h16" stroke="#fff" strokeWidth={2.4} />
    </g>
  ),
};

export const ItemArt = memo(function ItemArt({ id, size = 48 }: { id: string; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      {ART[id] ?? <circle cx={50} cy={50} r={20} fill="#ccc" />}
    </svg>
  );
});
