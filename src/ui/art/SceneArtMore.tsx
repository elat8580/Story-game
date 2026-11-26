import type { SceneDef } from '../../engine/types';

const INK = '#2b1a10';
type P = { p: SceneDef['palette'] };

/** Backdrops for chapters 2–10 (same 160×100 box and ink style as SceneArt). */

function Marketplace({ p }: P) {
  const stall = (x: number, c: string) => (
    <g key={x} stroke={INK} strokeWidth={0.7}>
      <rect x={x} y={52} width={30} height={20} fill="#c69c6d" />
      <path d={`M${x - 3} 52 h36 l-4 -10 h-28 Z`} fill={c} />
      {[0, 8, 16, 24].map((d) => (
        <path key={d} d={`M${x + d - 1} 42 v10`} stroke="#fff" strokeWidth={2} />
      ))}
      <circle cx={x + 8} cy={50} r={2.4} fill="#e0603a" />
      <circle cx={x + 15} cy={50} r={2.4} fill="#f2c94c" />
      <circle cx={x + 22} cy={50} r={2.4} fill="#7fc16b" />
    </g>
  );
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <path d="M0 46 L20 30 L40 46 Z M120 44 L140 26 L160 44 Z" fill="#b5643c" stroke={INK} strokeWidth={0.6} />
      <rect x={4} y={46} width={32} height={24} fill="#efe1c4" stroke={INK} strokeWidth={0.6} />
      <rect x={124} y={44} width={32} height={26} fill="#efe1c4" stroke={INK} strokeWidth={0.6} />
      <rect x={0} y={72} width={160} height={28} fill={p.ground} />
      {stall(28, p.accent)}
      {stall(92, '#3f6fb5')}
      <rect x={74} y={30} width={4} height={42} fill="#6b4226" />
      <path d="M78 32 h16 l-4 5 l4 5 h-16 Z" fill="#e9c13b" stroke={INK} strokeWidth={0.5} />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={i * 21} y={84 + (i % 2) * 6} width={18} height={4} fill="#b8946a" opacity={0.6} />
      ))}
    </>
  );
}

function Bedroom({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <rect x={112} y={14} width={30} height={36} fill="#1d2d5c" stroke={INK} strokeWidth={1} />
      <path d="M127 14 v36 M112 32 h30" stroke={INK} strokeWidth={1} />
      <circle cx={133} cy={22} r={4} fill="#f6e6a8" />
      <path d="M10 8 Q40 30 30 70 L10 70 Z" fill="#8a2c4a" stroke={INK} strokeWidth={0.7} />
      <path d="M150 8 Q120 30 130 70 L150 70" fill="none" />
      <rect x={0} y={72} width={160} height={28} fill={p.ground} />
      <rect x={40} y={56} width={64} height={18} rx={3} fill="#f4ead8" stroke={INK} strokeWidth={0.8} />
      <rect x={40} y={40} width={8} height={34} fill="#6b3f2a" stroke={INK} strokeWidth={0.6} />
      <ellipse cx={58} cy={58} rx={9} ry={4} fill="#fff" stroke={INK} strokeWidth={0.6} />
      <path d="M48 62 h56 v8 h-56 Z" fill={p.accent} stroke={INK} strokeWidth={0.6} />
      <rect x={110} y={58} width={10} height={14} fill="#6b3f2a" />
      <path d="M113 52 h4 l1 6 h-6 Z" fill="#f6e6a8" stroke={INK} strokeWidth={0.4} />
      <circle cx={115} cy={50} r={6} fill="#f6e6a8" opacity={0.25} />
    </>
  );
}

export const MORE_ART: Record<string, (props: P) => JSX.Element> = {
  marketplace: Marketplace,
  bedroom: Bedroom,
};
