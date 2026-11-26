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

function Cemetery({ p }: P) {
  const stone = (x: number, h: number) => (
    <g key={x} stroke={INK} strokeWidth={0.7}>
      <path d={`M${x - 8} 82 V${82 - h} Q${x} ${74 - h} ${x + 8} ${82 - h} V82 Z`} fill="#9aa3ad" />
      <path d={`M${x} ${86 - h} v10 M${x - 4} ${90 - h} h8`} stroke="#5b636d" strokeWidth={1.4} />
    </g>
  );
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <circle cx={30} cy={20} r={9} fill={p.accent} />
      <path d="M0 80 Q80 66 160 80 V100 H0 Z" fill={p.ground} />
      {stone(28, 22)}
      {stone(62, 18)}
      {stone(98, 24)}
      {stone(134, 16)}
      <path d="M150 80 V30 M150 40 q-12 -6 -18 6 M150 50 q10 -8 16 2" stroke="#2b2420" strokeWidth={2.4} fill="none" />
      <rect width={160} height={100} fill="#c9d6e3" opacity={0.12} />
    </>
  );
}

function Funeral({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {[24, 136].map((x) => (
        <g key={x}>
          <rect x={x - 2} y={30} width={4} height={40} fill="#c9b48a" />
          <path d={`M${x} 22 q3 4 0 8 q-3 -4 0 -8 Z`} fill="#f2c94c" />
          <circle cx={x} cy={26} r={8} fill="#f2c94c" opacity={0.18} />
        </g>
      ))}
      <rect x={0} y={74} width={160} height={26} fill={p.ground} />
      <path d="M40 70 L120 70 L112 80 L48 80 Z" fill="#3a2414" stroke={INK} strokeWidth={0.8} />
      <path d="M44 64 h72 l4 6 h-80 Z" fill="#5a3b22" stroke={INK} strokeWidth={0.8} />
      {[60, 72, 84, 96].map((x) => (
        <circle key={x} cx={x} cy={62} r={3} fill={p.accent} stroke={INK} strokeWidth={0.4} />
      ))}
    </>
  );
}

function Church({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {[20, 140].map((x) => (
        <path key={x} d={`M${x - 10} 70 V24 Q${x} 8 ${x + 10} 24 V70 Z`} fill="#9fc3e8" stroke={INK} strokeWidth={0.7} />
      ))}
      <circle cx={80} cy={22} r={14} fill="#f2a6b8" stroke={INK} strokeWidth={0.8} />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d={`M80 22 L${80 + Math.cos((i / 8) * Math.PI * 2) * 14} ${22 + Math.sin((i / 8) * Math.PI * 2) * 14}`} stroke={INK} strokeWidth={0.6} />
      ))}
      <rect x={0} y={70} width={160} height={30} fill={p.ground} />
      <rect x={60} y={56} width={40} height={14} fill="#f4efe3" stroke={INK} strokeWidth={0.7} />
      <path d="M80 40 v14 M74 46 h12" stroke={p.accent} strokeWidth={2.4} />
      {[34, 50, 110, 126].map((x) => (
        <rect key={x} x={x - 6} y={78} width={12} height={10} fill="#7a5233" stroke={INK} strokeWidth={0.5} />
      ))}
    </>
  );
}

function AfterlifeGate({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {Array.from({ length: 20 }, (_, i) => (
        <circle key={i} cx={(i * 47) % 160} cy={(i * 23) % 60} r={0.8} fill="#fff" />
      ))}
      <path d="M0 84 Q80 74 160 84 V100 H0 Z" fill={p.ground} />
      <path d="M48 84 V30 Q80 0 112 30 V84" fill="none" stroke="#c9d6e3" strokeWidth={5} />
      <path d="M56 84 V34 Q80 10 104 34 V84 Z" fill={p.accent} opacity={0.35} />
      {[62, 70, 78, 86, 94].map((x) => (
        <path key={x} d={`M${x} 84 V40`} stroke="#e8f3ff" strokeWidth={1.2} />
      ))}
      <ellipse cx={80} cy={60} rx={30} ry={34} fill={p.accent} opacity={0.12} />
    </>
  );
}

function Heaven({ p }: P) {
  const cloud = (x: number, y: number, s: number) => (
    <g key={`${x}-${y}`} fill="#fff" stroke="#d9e2ee" strokeWidth={0.6}>
      <ellipse cx={x} cy={y} rx={16 * s} ry={8 * s} />
      <ellipse cx={x - 10 * s} cy={y + 3 * s} rx={10 * s} ry={6 * s} />
      <ellipse cx={x + 12 * s} cy={y + 3 * s} rx={11 * s} ry={6 * s} />
    </g>
  );
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <circle cx={80} cy={30} r={24} fill={p.accent} opacity={0.35} />
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M80 30 L${80 + Math.cos((i / 10) * Math.PI * 2) * 60} ${30 + Math.sin((i / 10) * Math.PI * 2) * 60}`} stroke={p.accent} strokeWidth={1} opacity={0.4} />
      ))}
      {cloud(30, 70, 1.2)}
      {cloud(130, 74, 1.1)}
      {cloud(80, 88, 1.6)}
      {cloud(110, 40, 0.7)}
    </>
  );
}

function AbandonedHouse({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <rect x={0} y={76} width={160} height={24} fill={p.ground} />
      <path d="M28 76 V36 L80 12 L132 36 V76 Z" fill="#4a4038" stroke={INK} strokeWidth={0.8} />
      <path d="M22 38 L80 8 L138 38" fill="none" stroke="#2b241e" strokeWidth={4} />
      <rect x={44} y={44} width={14} height={14} fill="#1d1a18" stroke={INK} strokeWidth={0.5} />
      <path d="M44 44 l14 14 M58 44 l-14 14" stroke="#6b5a48" strokeWidth={1.4} />
      <rect x={102} y={44} width={14} height={14} fill={p.accent} opacity={0.55} stroke={INK} strokeWidth={0.5} />
      <path d="M72 76 V56 h16 v20" fill="#2b241e" stroke={INK} strokeWidth={0.6} />
      <path d="M132 36 q8 -2 10 6 M140 40 l6 -4" stroke="#6b5a48" strokeWidth={1} fill="none" />
      <path d="M120 20 q4 -6 8 0 q4 -6 8 0" stroke="#2b241e" strokeWidth={1} fill="none" />
    </>
  );
}

Object.assign(MORE_ART, {
  cemetery: Cemetery,
  funeral: Funeral,
  church: Church,
  afterlife_gate: AfterlifeGate,
  heaven: Heaven,
  abandoned_house: AbandonedHouse,
});

function DragonCave({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill="#1a0c08" />
      <path d="M0 100 V30 Q20 6 50 14 Q80 0 110 12 Q140 4 160 26 V100 Z" fill={p.sky} />
      {[[24, 30], [60, 22], [100, 20], [136, 30]].map(([x, y], i) => (
        <path key={i} d={`M${x - 6} ${y} l6 14 l6 -14`} fill="#2a140c" />
      ))}
      <rect x={0} y={78} width={160} height={22} fill={p.ground} />
      {Array.from({ length: 18 }, (_, i) => (
        <circle key={i} cx={56 + ((i * 13) % 56)} cy={74 + (i % 3) * 3} r={3} fill={p.accent} stroke="#8a5a10" strokeWidth={0.4} />
      ))}
      <path d="M48 80 Q84 56 120 80 Z" fill={p.accent} opacity={0.85} stroke="#8a5a10" strokeWidth={0.6} />
      <circle cx={84} cy={60} r={28} fill={p.accent} opacity={0.12} />
    </>
  );
}

function VampireManor({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <circle cx={126} cy={18} r={9} fill="#e8e3d6" />
      <path d="M118 14 l-8 -4 l4 4 l-6 2 l6 0 Z M136 22 l8 -3 l-3 4 l5 2 l-6 0 Z" fill="#000" />
      {[20, 140].map((x) => (
        <path key={x} d={`M${x - 12} 76 V24 Q${x} 6 ${x + 12} 24 V76 Z`} fill="#3a1424" stroke={INK} strokeWidth={0.7} />
      ))}
      <rect x={0} y={76} width={160} height={24} fill={p.ground} />
      <path d="M60 100 L66 76 H94 L100 100 Z" fill={p.accent} opacity={0.8} />
      <path d="M44 20 Q80 4 116 20" fill="none" stroke="#5a1424" strokeWidth={3} />
      {[56, 80, 104].map((x) => (
        <g key={x}>
          <path d={`M${x - 6} 30 h12 v4 h-12 Z`} fill="#c9a227" />
          {[-4, 0, 4].map((d) => (
            <path key={d} d={`M${x + d} 30 q1.5 -3 0 -5 q-1.5 2 0 5 Z`} fill="#f2c94c" />
          ))}
        </g>
      ))}
    </>
  );
}

Object.assign(MORE_ART, { dragon_cave: DragonCave, vampire_manor: VampireManor });

function Court({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {[18, 142].map((x) => (
        <rect key={x} x={x - 6} y={6} width={12} height={70} fill="#efe3c6" stroke={INK} strokeWidth={0.7} />
      ))}
      <rect x={52} y={8} width={56} height={22} fill={p.accent} stroke={INK} strokeWidth={0.7} />
      <path d="M80 12 v14 M70 16 h20 M70 16 l-4 8 h8 Z M90 16 l-4 8 h8 Z" stroke="#e9c13b" strokeWidth={1.2} fill="none" />
      <rect x={0} y={76} width={160} height={24} fill={p.ground} />
      <rect x={46} y={46} width={68} height={30} fill="#5a3b22" stroke={INK} strokeWidth={0.8} />
      <rect x={42} y={42} width={76} height={6} fill="#7a5233" stroke={INK} strokeWidth={0.6} />
      <rect x={10} y={66} width={26} height={12} fill="#7a5233" stroke={INK} strokeWidth={0.6} />
      <rect x={124} y={66} width={26} height={12} fill="#7a5233" stroke={INK} strokeWidth={0.6} />
    </>
  );
}

function Prison({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {Array.from({ length: 5 }, (_, r) =>
        Array.from({ length: 8 }, (_, c) => (
          <rect key={`${r}-${c}`} x={c * 20 + (r % 2) * 10 - 10} y={r * 15} width={20} height={15} fill="none" stroke="#2b2d33" strokeWidth={1} />
        )),
      )}
      <rect x={58} y={14} width={44} height={22} fill="#1d1f24" stroke={INK} strokeWidth={0.8} />
      {[64, 72, 80, 88, 96].map((x) => (
        <rect key={x} x={x - 1.2} y={14} width={2.4} height={22} fill="#8a8f99" />
      ))}
      <rect x={0} y={76} width={160} height={24} fill={p.ground} />
      <path d="M0 76 h160" stroke="#8a8f99" strokeWidth={1} />
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x={i * 10 + 2} y={40} width={2.4} height={36} fill="#8a8f99" stroke={INK} strokeWidth={0.3} />
      ))}
      <rect x={0} y={40} width={160} height={3} fill="#6b707a" />
    </>
  );
}

function DetectiveOffice({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <rect x={100} y={10} width={44} height={36} fill="#9fb4d0" stroke={INK} strokeWidth={0.8} />
      <path d="M122 10 v36 M100 28 h44" stroke={INK} strokeWidth={0.8} />
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M${104 + i * 4} 14 l-3 6`} stroke="#d9e2ee" strokeWidth={0.6} />
      ))}
      <rect x={14} y={12} width={40} height={28} fill="#c9a87a" stroke={INK} strokeWidth={0.6} />
      <path d="M20 18 L34 30 L48 20 M34 30 V36" stroke="#a3222f" strokeWidth={0.8} fill="none" />
      {[[20, 18], [34, 30], [48, 20]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.6} fill="#a3222f" />
      ))}
      <rect x={0} y={74} width={160} height={26} fill={p.ground} />
      <rect x={40} y={58} width={80} height={6} fill="#5a3b22" stroke={INK} strokeWidth={0.6} />
      <circle cx={64} cy={54} r={4} fill="#efe3c6" stroke={INK} strokeWidth={0.5} />
      <path d="M100 56 h10 v-8 l6 4" stroke={INK} strokeWidth={0.8} fill={p.accent} />
    </>
  );
}

function CrimeScene({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <rect x={0} y={64} width={160} height={36} fill={p.ground} />
      <path d="M60 86 q-6 -10 2 -16 q4 -8 12 -2 q8 -4 10 4 q8 4 2 12 q-4 6 -12 4 q-8 4 -14 -2 Z" fill="none" stroke="#e8e3d6" strokeWidth={1.2} strokeDasharray="2 2" />
      {[[30, 80], [110, 84], [130, 74]].map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x} ${y} l-4 -8 h8 Z`} fill={p.accent} stroke={INK} strokeWidth={0.5} />
          <text x={x} y={y - 2} fontSize={4} textAnchor="middle" fill={INK}>{i + 1}</text>
        </g>
      ))}
      <path d="M0 40 L160 52" stroke={p.accent} strokeWidth={4} />
      <path d="M0 40 L160 52" stroke={INK} strokeWidth={4} strokeDasharray="6 6" opacity={0.6} />
      <circle cx={96} cy={30} r={8} fill="none" stroke="#c9d6e3" strokeWidth={1.6} />
      <path d="M102 36 l8 8" stroke="#c9d6e3" strokeWidth={2.4} />
    </>
  );
}

Object.assign(MORE_ART, { court: Court, prison: Prison, detective_office: DetectiveOffice, crime_scene: CrimeScene });

function TimePortal({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {Array.from({ length: 24 }, (_, i) => (
        <circle key={i} cx={(i * 41) % 160} cy={(i * 29) % 100} r={0.7} fill="#fff" />
      ))}
      <rect x={0} y={82} width={160} height={18} fill={p.ground} />
      {[30, 24, 18, 12, 6].map((r, i) => (
        <ellipse key={r} cx={80} cy={48} rx={r} ry={r * 1.2} fill="none" stroke={p.accent} strokeWidth={1.4 - i * 0.15} opacity={0.4 + i * 0.12} />
      ))}
      <circle cx={80} cy={48} r={5} fill="#fff" opacity={0.9} />
      <circle cx={80} cy={48} r={12} fill="none" stroke="#c9a227" strokeWidth={1} />
      <path d="M80 40 V48 L86 52" stroke="#c9a227" strokeWidth={1.4} fill="none" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${40 + i * 26} 82 v-6 h6 v6`} fill="#3a4a6a" stroke={INK} strokeWidth={0.5} />
      ))}
    </>
  );
}

function AltReality({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <path d="M0 70 Q40 50 80 70 T160 66 V100 H0 Z" fill={p.ground} />
      <path d="M0 30 Q40 50 80 30 T160 34 V0 H0 Z" fill="#5b3a8a" opacity={0.7} />
      {[30, 80, 130].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 70 v-16 l-8 -10 h16 l-8 10`} fill="#efe1c4" stroke={INK} strokeWidth={0.6} />
          <path d={`M${x} 30 v16 l-8 10 h16 l-8 -10`} fill="#efe1c4" stroke={INK} strokeWidth={0.6} opacity={0.75} />
          <circle cx={x + (i - 1) * 4} cy={50} r={2} fill={p.accent} />
        </g>
      ))}
      <path d="M0 50 H160" stroke={p.accent} strokeWidth={0.8} strokeDasharray="4 3" />
    </>
  );
}

function Crossroads({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <rect x={0} y={56} width={160} height={44} fill={p.ground} />
      <path d="M70 100 L76 56 H84 L90 100 Z M0 80 Q40 74 76 62 L84 62 Q120 74 160 80 V88 Q120 82 84 70 L76 70 Q40 82 0 88 Z" fill="#c9b48a" />
      <rect x={78} y={24} width={4} height={40} fill={p.accent} stroke={INK} strokeWidth={0.5} />
      <path d="M82 28 h24 l5 4 l-5 4 h-24 Z" fill="#c69c6d" stroke={INK} strokeWidth={0.6} />
      <path d="M78 40 h-24 l-5 4 l5 4 h24 Z" fill="#c69c6d" stroke={INK} strokeWidth={0.6} />
      <path d="M82 50 h18 l4 3 l-4 3 h-18 Z" fill="#c69c6d" stroke={INK} strokeWidth={0.6} />
      <circle cx={130} cy={20} r={10} fill="#f7a76a" opacity={0.8} />
    </>
  );
}

Object.assign(MORE_ART, { time_portal: TimePortal, alt_reality: AltReality, crossroads: Crossroads });

function Hell({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <path d="M0 0 H160 V24 Q140 34 120 22 T80 26 T40 20 T0 28 Z" fill="#1a0404" />
      <rect x={0} y={70} width={160} height={30} fill={p.ground} />
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${i * 18 + 4} 76 q4 -16 8 -6 q2 -14 6 0 q4 -10 4 6 Z`} fill={i % 2 ? p.accent : '#ffb347'} opacity={0.9} />
      ))}
      <path d="M50 70 L60 30 L70 70 Z M90 70 L100 22 L110 70 Z" fill="#2b0606" stroke={INK} strokeWidth={0.6} />
      <rect width={160} height={100} fill={p.accent} opacity={0.08} />
    </>
  );
}

function DevilContract({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {[20, 140].map((x) => (
        <g key={x}>
          <rect x={x - 2} y={40} width={4} height={30} fill="#3a0a0a" />
          <path d={`M${x} 32 q3 4 0 8 q-3 -4 0 -8 Z`} fill="#ff6a2a" />
          <circle cx={x} cy={36} r={8} fill="#ff6a2a" opacity={0.18} />
        </g>
      ))}
      <rect x={0} y={74} width={160} height={26} fill={p.ground} />
      <rect x={46} y={58} width={68} height={6} fill="#3a0a0a" stroke={INK} strokeWidth={0.6} />
      <path d="M58 26 h44 v34 l-4 -3 l-4 3 l-4 -3 l-4 3 l-4 -3 l-4 3 l-4 -3 l-4 3 l-4 -3 l-4 3 Z" fill="#efe1c4" stroke={INK} strokeWidth={0.7} />
      {[32, 38, 44].map((y) => (
        <path key={y} d={`M64 ${y} h32`} stroke="#7a1420" strokeWidth={0.8} />
      ))}
      <circle cx={90} cy={52} r={4} fill="#a3222f" />
      <path d="M100 50 l14 -14" stroke={p.accent} strokeWidth={1.6} />
    </>
  );
}

Object.assign(MORE_ART, { hell: Hell, devil_contract: DevilContract });

/** Devil Mode: a gallery of tall, slightly wrong mirrors under red candlelight. */
function HallOfIllusions({ p }: P) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <rect x={0} y={74} width={160} height={26} fill={p.ground} />
      <path d="M0 74 L160 74" stroke={p.accent} strokeWidth={0.8} opacity={0.6} />
      {[14, 50, 86, 122].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i % 2 ? 18 : 14})`}>
          <path d="M0 58 V12 Q12 -6 24 12 V58 Z" fill="#1a0a12" stroke={p.accent} strokeWidth={1.4} />
          <path d="M4 56 V14 Q12 0 20 14 V56 Z" fill={i % 2 ? '#4a2a5a' : '#5a2034'} opacity={0.85} />
          <path d={`M7 ${44 - i * 3} q5 -10 10 0`} fill="none" stroke="#e8c0d8" strokeWidth={0.8} opacity={0.6} />
          <circle cx={12} cy={30 + (i % 3) * 4} r={3} fill="#f0d8e8" opacity={0.35} />
        </g>
      ))}
      {[8, 44, 80, 116, 152].map((x) => (
        <g key={x}>
          <rect x={x - 1.2} y={62} width={2.4} height={10} fill="#e9dcc0" />
          <path d={`M${x} 56 q2 3 0 6 q-2 -3 0 -6 Z`} fill="#ff8a3a" />
        </g>
      ))}
      <rect width={160} height={100} fill="#c4182b" opacity={0.07} />
    </>
  );
}
Object.assign(MORE_ART, { hall_of_illusions: HallOfIllusions });
