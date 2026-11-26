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
};

export const ItemArt = memo(function ItemArt({ id, size = 48 }: { id: string; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      {ART[id] ?? <circle cx={50} cy={50} r={20} fill="#ccc" />}
    </svg>
  );
});
