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
};

export const ItemArt = memo(function ItemArt({ id, size = 48 }: { id: string; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden>
      {ART[id] ?? <circle cx={50} cy={50} r={20} fill="#ccc" />}
    </svg>
  );
});
