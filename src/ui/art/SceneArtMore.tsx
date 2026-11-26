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

function ThroneRoom({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {[14, 146].map((x) => (
        <g key={x}>
          <rect x={x - 6} y={4} width={12} height={74} fill="#d9c79a" stroke={INK} strokeWidth={0.7} />
          <path d={`M${x - 8} 18 h16 v24 l-8 6 l-8 -6 Z`} fill="#8a1c2c" stroke={INK} strokeWidth={0.6} />
          <circle cx={x} cy={30} r={3} fill={p.accent} />
        </g>
      ))}
      <rect x={0} y={78} width={160} height={22} fill={p.ground} />
      <path d="M62 100 L68 78 H92 L98 100 Z" fill="#a3222f" />
      <rect x={64} y={70} width={32} height={8} fill="#a07a3a" stroke={INK} strokeWidth={0.6} />
      <path d="M68 70 V28 Q80 14 92 28 V70 Z" fill="#c9a227" stroke={INK} strokeWidth={0.9} />
      <path d="M72 66 V32 Q80 22 88 32 V66 Z" fill="#7a1420" stroke={INK} strokeWidth={0.6} />
      <path d="M74 20 l2 -6 l4 4 l4 -4 l2 6 Z" fill={p.accent} stroke={INK} strokeWidth={0.5} />
    </>
  );
}

function RoyalHall({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {[20, 60, 100, 140].map((x) => (
        <g key={x}>
          <path d={`M${x - 12} 60 V22 Q${x} 6 ${x + 12} 22 V60`} fill="#cfe4f2" stroke={INK} strokeWidth={0.7} />
          <path d={`M${x} 10 V60 M${x - 12} 36 H${x + 12}`} stroke={INK} strokeWidth={0.5} />
        </g>
      ))}
      {[40, 80, 120].map((x) => (
        <path key={x} d={`M${x - 4} 6 h8 v10 l-4 4 l-4 -4 Z`} fill={p.accent} stroke={INK} strokeWidth={0.5} />
      ))}
      <rect x={0} y={60} width={160} height={40} fill={p.ground} />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={i * 20} y={60 + (i % 2) * 10} width={20} height={10} fill="#a8865e" opacity={0.6} />
      ))}
      <path d="M60 100 L70 60 H90 L100 100 Z" fill="#3b5aa0" opacity={0.85} />
    </>
  );
}

function Castle({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <circle cx={130} cy={18} r={8} fill={p.accent} />
      {[[22, 10], [60, 24], [96, 8], [146, 40]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={0.8} fill="#fff" />
      ))}
      <path d="M10 100 V40 h8 v-6 h6 v6 h8 v-6 h6 v6 h8 V100 Z" fill={p.ground} stroke={INK} strokeWidth={0.7} />
      <path d="M100 100 V30 h8 v-6 h6 v6 h8 v-6 h6 v6 h8 V100 Z" fill={p.ground} stroke={INK} strokeWidth={0.7} />
      <rect x={46} y={56} width={54} height={44} fill="#4a4e5c" stroke={INK} strokeWidth={0.7} />
      <rect x={28} y={56} width={5} height={8} fill="#f6d77c" />
      <rect x={118} y={46} width={5} height={8} fill="#f6d77c" />
      <path d="M66 100 V80 Q73 72 80 80 V100 Z" fill="#2a1d14" />
      <rect x={0} y={94} width={160} height={6} fill="#2b2f3a" />
    </>
  );
}

function SecretChamber({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {Array.from({ length: 6 }, (_, r) =>
        Array.from({ length: 9 }, (_, c) => (
          <rect key={`${r}-${c}`} x={c * 18 + (r % 2) * 9 - 9} y={r * 12} width={18} height={12} fill="none" stroke="#4a3626" strokeWidth={0.8} />
        )),
      )}
      <rect x={0} y={72} width={160} height={28} fill={p.ground} />
      <rect x={58} y={60} width={44} height={6} fill="#5b3a1e" stroke={INK} strokeWidth={0.6} />
      <rect x={62} y={66} width={4} height={14} fill="#5b3a1e" />
      <rect x={94} y={66} width={4} height={14} fill="#5b3a1e" />
      <path d="M76 52 h8 v8 h-8 Z" fill="#e9dcc0" stroke={INK} strokeWidth={0.5} />
      <rect x={78} y={44} width={4} height={8} fill="#f4efe3" stroke={INK} strokeWidth={0.4} />
      <path d="M80 38 q3 3 0 6 q-3 -3 0 -6 Z" fill={p.accent} />
      <circle cx={80} cy={46} r={22} fill={p.accent} opacity={0.12} />
    </>
  );
}

Object.assign(MORE_ART, { throne_room: ThroneRoom, royal_hall: RoyalHall, castle: Castle, secret_chamber: SecretChamber });

function Library({ p }: P) {
  const shelf = (x: number) => (
    <g key={x}>
      <rect x={x} y={8} width={36} height={66} fill="#5a3b22" stroke={INK} strokeWidth={0.7} />
      {[0, 1, 2, 3].map((r) =>
        Array.from({ length: 7 }, (_, i) => (
          <rect key={`${r}-${i}`} x={x + 2 + i * 4.8} y={11 + r * 16} width={4} height={13 - (i % 3)} fill={['#a3222f', '#2f5d8a', '#3f7a3d', '#c9a227', '#7b3fa8'][(i + r) % 5]} />
        )),
      )}
      {[0, 1, 2, 3].map((r) => (
        <rect key={r} x={x} y={24 + r * 16} width={36} height={2} fill="#3a2414" />
      ))}
    </g>
  );
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {shelf(4)}
      {shelf(120)}
      <path d="M56 8 h48 v40 Q80 30 56 48 Z" fill="#cfe4f2" stroke={INK} strokeWidth={0.7} opacity={0.7} />
      <rect x={0} y={74} width={160} height={26} fill={p.ground} />
      <rect x={58} y={60} width={44} height={5} fill="#7a5233" stroke={INK} strokeWidth={0.6} />
      <path d="M66 58 q7 -5 14 0 q7 -5 14 0 v3 h-28 Z" fill="#f4efe3" stroke={INK} strokeWidth={0.5} />
      <circle cx={100} cy={56} r={3} fill={p.accent} />
      <circle cx={100} cy={56} r={12} fill={p.accent} opacity={0.15} />
    </>
  );
}

Object.assign(MORE_ART, { library: Library });

function WitchHut({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <path d="M0 0 H160 V30 Q120 18 80 26 T0 22 Z" fill="#1d2818" />
      <rect x={0} y={74} width={160} height={26} fill={p.ground} />
      <path d="M20 74 V40 L50 20 L80 40 V74 Z" fill="#5b4a3a" stroke={INK} strokeWidth={0.8} />
      <path d="M14 42 L50 14 L86 42" fill="none" stroke="#2c2016" strokeWidth={5} />
      <rect x={34} y={50} width={10} height={10} fill={p.accent} opacity={0.8} stroke={INK} strokeWidth={0.5} />
      <path d="M100 74 q20 -16 40 0 Z" fill="#2b2b2b" stroke={INK} strokeWidth={0.8} />
      <ellipse cx={120} cy={66} rx={20} ry={4} fill={p.accent} opacity={0.85} />
      {[112, 120, 128].map((x, i) => (
        <circle key={x} cx={x} cy={56 - i * 4} r={2 + i} fill={p.accent} opacity={0.5} />
      ))}
      <path d="M106 80 l4 -6 l4 6 M126 80 l4 -6 l4 6" stroke="#e0603a" strokeWidth={2} fill="none" />
    </>
  );
}

function Laboratory({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <rect x={0} y={20} width={160} height={4} fill="#5b3a1e" />
      {[16, 36, 56, 110, 132].map((x, i) => (
        <g key={x} stroke={INK} strokeWidth={0.6}>
          <path d={`M${x - 3} 6 h6 v6 l4 8 h-14 l4 -8 Z`} fill={['#5fd0c8', '#e0405a', '#f2c94c', '#7fc16b', '#8a5cf0'][i]} />
        </g>
      ))}
      <rect x={0} y={70} width={160} height={30} fill={p.ground} />
      <rect x={30} y={56} width={100} height={6} fill="#6b4226" stroke={INK} strokeWidth={0.6} />
      <path d="M60 56 v-14 h6 v14 M58 42 h10" fill="none" stroke={INK} strokeWidth={1} />
      <path d="M90 56 q-10 0 -10 -10 q0 -8 10 -10 q10 2 10 10 q0 10 -10 10 Z" fill={p.accent} opacity={0.7} stroke={INK} strokeWidth={0.8} />
      <path d="M86 30 q4 -6 8 0" fill="none" stroke={p.accent} strokeWidth={1.2} />
      <rect x={104} y={44} width={18} height={12} fill="#e9dcc0" stroke={INK} strokeWidth={0.5} />
    </>
  );
}

function MagicMirror({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <path d="M0 0 Q20 40 0 80 Z M160 0 Q140 40 160 80 Z" fill="#5a2a6a" />
      <rect x={0} y={80} width={160} height={20} fill={p.ground} />
      <ellipse cx={80} cy={46} rx={26} ry={36} fill="#c9a227" stroke={INK} strokeWidth={1} />
      <ellipse cx={80} cy={46} rx={20} ry={30} fill={p.accent} stroke={INK} strokeWidth={0.8} />
      <path d="M68 30 q8 -10 18 -4" stroke="#fff" strokeWidth={2} fill="none" opacity={0.8} />
      <path d="M72 70 q8 4 16 0" stroke="#fff" strokeWidth={1} fill="none" opacity={0.6} />
      <path d="M76 8 l4 -6 l4 6 Z" fill="#c9a227" stroke={INK} strokeWidth={0.6} />
      {[[40, 20], [120, 26], [30, 60], [130, 60]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y} l1.4 3 l3 1.4 l-3 1.4 l-1.4 3 l-1.4 -3 l-3 -1.4 l3 -1.4 Z`} fill="#fff3b0" />
      ))}
    </>
  );
}

function MagicCircle({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={(i * 37) % 160} cy={(i * 19) % 40} r={0.8} fill="#fff" />
      ))}
      <rect x={0} y={60} width={160} height={40} fill={p.ground} />
      <ellipse cx={80} cy={80} rx={56} ry={14} fill="none" stroke={p.accent} strokeWidth={2} />
      <ellipse cx={80} cy={80} rx={44} ry={10} fill="none" stroke={p.accent} strokeWidth={1} />
      <path d="M80 70 L92 88 L66 76 H94 L68 88 Z" fill="none" stroke={p.accent} strokeWidth={1} />
      {[[30, 78], [130, 78], [80, 66], [56, 90], [104, 90]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 1.5} y={y - 8} width={3} height={8} fill="#f4efe3" />
          <path d={`M${x} ${y - 12} q2 2 0 4 q-2 -2 0 -4 Z`} fill="#f2c94c" />
        </g>
      ))}
      <ellipse cx={80} cy={80} rx={56} ry={14} fill={p.accent} opacity={0.12} />
    </>
  );
}

Object.assign(MORE_ART, { witch_hut: WitchHut, laboratory: Laboratory, magic_mirror: MagicMirror, magic_circle: MagicCircle });
