import { memo } from 'react';
import type { CharacterDef, Emotion, PortraitSpec } from '../../engine/types';

const INK = '#2b1a10';

/** Build → [shoulder half-width, body height scale, head radius] — silhouettes differ at a glance. */
const BUILD: Record<PortraitSpec['build'], [number, number, number]> = {
  slim: [17, 1.0, 15],
  regular: [20, 1.0, 16],
  broad: [26, 1.0, 17],
  small: [17, 0.85, 15],
  tall: [19, 1.12, 15],
};

function Hair({ s, r, back }: { s: PortraitSpec; r: number; back: boolean }) {
  const c = s.hair.color;
  const cy = 46;
  if (s.hair.style === 'bald') return null;
  if (back) {
    if (s.hair.style === 'long') return <path d={`M${50 - r - 3} ${cy} Q${50 - r - 6} ${cy + 34} ${50 - r + 2} ${cy + 40} L${50 + r - 2} ${cy + 40} Q${50 + r + 6} ${cy + 34} ${50 + r + 3} ${cy} Z`} fill={c} stroke={INK} strokeWidth={1.5} />;
    if (s.hair.style === 'braid') return <path d={`M${50 + r - 2} ${cy + 4} q8 14 2 30 q-4 6 2 10`} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" />;
    if (s.hair.style === 'bun') return <circle cx={50} cy={cy - r - 2} r={7} fill={c} stroke={INK} strokeWidth={1.5} />;
    return null;
  }
  switch (s.hair.style) {
    case 'short':
      return <path d={`M${50 - r} ${cy - 2} Q50 ${cy - r - 10} ${50 + r} ${cy - 2} Q${50 + r - 4} ${cy - r + 2} 50 ${cy - r + 4} Q${50 - r + 4} ${cy - r + 2} ${50 - r} ${cy - 2} Z`} fill={c} stroke={INK} strokeWidth={1.5} />;
    case 'slick':
      return <path d={`M${50 - r} ${cy} Q${50 - r} ${cy - r - 4} 50 ${cy - r - 3} Q${50 + r} ${cy - r - 4} ${50 + r} ${cy} L${50 + r - 3} ${cy - 6} Q50 ${cy - r + 4} 52 ${cy - r + 1} L50 ${cy - 4} Z`} fill={c} stroke={INK} strokeWidth={1.5} />;
    case 'wild':
      return <path d={`M${50 - r - 2} ${cy + 2} l-2 -9 l6 2 l-1 -9 l7 4 l3 -9 l5 7 l5 -8 l3 9 l7 -5 l-1 9 l6 -1 l-3 9 Q50 ${cy - r + 6} ${50 - r - 2} ${cy + 2} Z`} fill={c} stroke={INK} strokeWidth={1.5} />;
    case 'curly':
      return (
        <g fill={c} stroke={INK} strokeWidth={1.2}>
          {[-r, -r / 2, 0, r / 2, r].map((dx, i) => (
            <circle key={i} cx={50 + dx * 0.9} cy={cy - r + 4 + Math.abs(dx) * 0.35} r={6} />
          ))}
        </g>
      );
    case 'long':
    case 'braid':
    case 'bun':
      return <path d={`M${50 - r - 1} ${cy + 6} Q${50 - r} ${cy - r - 6} 50 ${cy - r - 2} Q${50 + r} ${cy - r - 6} ${50 + r + 1} ${cy + 6} Q${50 + r - 4} ${cy - r + 6} 50 ${cy - r + 5} Q${50 - r + 4} ${cy - r + 6} ${50 - r - 1} ${cy + 6} Z`} fill={c} stroke={INK} strokeWidth={1.5} />;
  }
}

function Headwear({ s, r }: { s: PortraitSpec; r: number }) {
  const top = 46 - r;
  const a = s.outfit.accent;
  switch (s.headwear) {
    case 'crown':
      return <path d={`M${50 - 12} ${top + 3} l0 -12 l6 6 l6 -9 l6 9 l6 -6 l0 12 Z`} fill="#e9c13b" stroke={INK} strokeWidth={1.5} />;
    case 'tiara':
      return <path d={`M${50 - 11} ${top + 4} Q50 ${top - 8} ${50 + 11} ${top + 4} Q50 ${top - 2} ${50 - 11} ${top + 4} Z`} fill="#f3dd7a" stroke={INK} strokeWidth={1.2} />;
    case 'helmet':
      return <path d={`M${50 - r - 2} ${46} Q50 ${top - 14} ${50 + r + 2} ${46} L${50 + r + 2} ${40} Q50 ${top - 4} ${50 - r - 2} ${40} Z`} fill="#b8c1cc" stroke={INK} strokeWidth={1.5} />;
    case 'hood':
      return <path d={`M${50 - r - 6} ${70} Q${50 - r - 8} ${top - 8} 50 ${top - 10} Q${50 + r + 8} ${top - 8} ${50 + r + 6} ${70} L${50 + r - 2} ${66} Q${50 + r} ${top + 4} 50 ${top + 2} Q${50 - r} ${top + 4} ${50 - r + 2} ${66} Z`} fill={s.outfit.color} stroke={INK} strokeWidth={1.5} />;
    case 'witchhat':
      return (
        <g stroke={INK} strokeWidth={1.5}>
          <path d={`M${50 - 6} ${top + 2} L${50 + 14} ${top - 26} L${50 + 9} ${top + 2} Z`} fill={s.outfit.color} />
          <ellipse cx={50} cy={top + 3} rx={r + 9} ry={4} fill={s.outfit.color} />
          <rect x={50 - 8} y={top - 2} width={17} height={3} fill={a} strokeWidth={0.8} />
        </g>
      );
    case 'horns':
      return (
        <g fill="#2a1414" stroke={INK} strokeWidth={1.2}>
          <path d={`M${50 - 9} ${top + 5} q-8 -6 -6 -16 q3 8 10 12 Z`} />
          <path d={`M${50 + 9} ${top + 5} q8 -6 6 -16 q-3 8 -10 12 Z`} />
        </g>
      );
    case 'halo':
      return <ellipse cx={50} cy={top - 6} rx={12} ry={3.5} fill="none" stroke="#f2cf55" strokeWidth={3} />;
    case 'tophat':
      return (
        <g stroke={INK} strokeWidth={1.5} fill="#1a1416">
          <rect x={50 - 9} y={top - 18} width={18} height={18} />
          <rect x={50 - 15} y={top - 1} width={30} height={4} rx={2} />
          <rect x={50 - 9} y={top - 5} width={18} height={3} fill={a} strokeWidth={0.6} />
        </g>
      );
    case 'cap':
      return <path d={`M${50 - r} ${top + 7} Q50 ${top - 8} ${50 + r} ${top + 7} L${50 + r + 8} ${top + 9} Z`} fill={a} stroke={INK} strokeWidth={1.5} />;
    case 'flower':
      return (
        <g transform={`translate(${50 + r - 3} ${top + 5})`} stroke={INK} strokeWidth={0.8}>
          {[0, 72, 144, 216, 288].map((d) => (
            <ellipse key={d} rx={2.6} ry={4.2} transform={`rotate(${d}) translate(0 -3.5)`} fill="#f4f0e6" />
          ))}
          <circle r={2.2} fill="#f2c94c" />
        </g>
      );
    case 'deerstalker':
      return <path d={`M${50 - r - 1} ${top + 8} Q50 ${top - 9} ${50 + r + 1} ${top + 8} L${50 + r + 6} ${top + 10} L${50 - r - 6} ${top + 10} Z`} fill="#8a7550" stroke={INK} strokeWidth={1.4} />;
    case 'wig':
      return (
        <g fill="#f2f2f2" stroke={INK} strokeWidth={1}>
          {[-1, 1].map((side) => [0, 8, 16].map((dy) => <circle key={`${side}${dy}`} cx={50 + side * (r + 2)} cy={top + 10 + dy} r={4.5} />))}
        </g>
      );
    default:
      return null;
  }
}

function Face({ s, r, emotion }: { s: PortraitSpec; r: number; emotion: Emotion }) {
  const cy = 47;
  const eye = s.eyes ?? INK;
  const ex = r * 0.42;
  const eyeY = cy - 1;
  let mouth = `M${50 - 5} ${cy + 8} Q50 ${cy + 10} ${50 + 5} ${cy + 8}`;
  let brows: [string, string] = [`M${50 - ex - 4} ${eyeY - 6} L${50 - ex + 3} ${eyeY - 6}`, `M${50 + ex - 3} ${eyeY - 6} L${50 + ex + 4} ${eyeY - 6}`];
  let eyes: JSX.Element = (
    <g fill={eye}>
      <ellipse cx={50 - ex} cy={eyeY} rx={2} ry={2.6} />
      <ellipse cx={50 + ex} cy={eyeY} rx={2} ry={2.6} />
    </g>
  );
  switch (emotion) {
    case 'joy':
    case 'love':
      mouth = `M${50 - 6} ${cy + 6} Q50 ${cy + 14} ${50 + 6} ${cy + 6} Z`;
      eyes = (
        <g fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round">
          <path d={`M${50 - ex - 3} ${eyeY + 1} Q${50 - ex} ${eyeY - 3} ${50 - ex + 3} ${eyeY + 1}`} />
          <path d={`M${50 + ex - 3} ${eyeY + 1} Q${50 + ex} ${eyeY - 3} ${50 + ex + 3} ${eyeY + 1}`} />
        </g>
      );
      break;
    case 'sadness':
    case 'regret':
      mouth = `M${50 - 5} ${cy + 10} Q50 ${cy + 5} ${50 + 5} ${cy + 10}`;
      brows = [`M${50 - ex - 4} ${eyeY - 4} L${50 - ex + 3} ${eyeY - 7}`, `M${50 + ex - 3} ${eyeY - 7} L${50 + ex + 4} ${eyeY - 4}`];
      break;
    case 'anger':
    case 'hatred':
      mouth = `M${50 - 6} ${cy + 10} L${50 + 6} ${cy + 10}`;
      brows = [`M${50 - ex - 4} ${eyeY - 8} L${50 - ex + 3} ${eyeY - 4}`, `M${50 + ex - 3} ${eyeY - 4} L${50 + ex + 4} ${eyeY - 8}`];
      break;
    case 'fear':
      mouth = `M${50 - 4} ${cy + 10} q2 -4 4 0 q2 -4 4 0`;
      eyes = (
        <g fill="#fff" stroke={INK} strokeWidth={1}>
          <circle cx={50 - ex} cy={eyeY} r={3.4} />
          <circle cx={50 + ex} cy={eyeY} r={3.4} />
          <circle cx={50 - ex} cy={eyeY} r={1.2} fill={eye} />
          <circle cx={50 + ex} cy={eyeY} r={1.2} fill={eye} />
        </g>
      );
      brows = [`M${50 - ex - 4} ${eyeY - 6} L${50 - ex + 3} ${eyeY - 9}`, `M${50 + ex - 3} ${eyeY - 9} L${50 + ex + 4} ${eyeY - 6}`];
      break;
    case 'surprise':
      mouth = '';
      eyes = (
        <g fill={eye}>
          <circle cx={50 - ex} cy={eyeY} r={2.6} />
          <circle cx={50 + ex} cy={eyeY} r={2.6} />
        </g>
      );
      brows = [`M${50 - ex - 4} ${eyeY - 9} Q${50 - ex} ${eyeY - 11} ${50 - ex + 3} ${eyeY - 9}`, `M${50 + ex - 3} ${eyeY - 9} Q${50 + ex} ${eyeY - 11} ${50 + ex + 4} ${eyeY - 9}`];
      break;
    case 'jealousy':
      mouth = `M${50 - 5} ${cy + 9} Q${50 - 2} ${cy + 7} 50 ${cy + 9} Q${50 + 2} ${cy + 11} ${50 + 5} ${cy + 9}`;
      eyes = (
        <g fill={eye}>
          <rect x={50 - ex - 3} y={eyeY - 0.5} width={6} height={2} rx={1} />
          <rect x={50 + ex - 3} y={eyeY - 0.5} width={6} height={2} rx={1} />
        </g>
      );
      break;
    case 'guilt':
      mouth = `M${50 - 4} ${cy + 9} L${50 + 4} ${cy + 9}`;
      brows = [`M${50 - ex - 4} ${eyeY - 4} L${50 - ex + 3} ${eyeY - 7}`, `M${50 + ex - 3} ${eyeY - 7} L${50 + ex + 4} ${eyeY - 4}`];
      eyes = (
        <g fill={eye}>
          <ellipse cx={50 - ex + 1} cy={eyeY + 1.5} rx={1.8} ry={1.8} />
          <ellipse cx={50 + ex + 1} cy={eyeY + 1.5} rx={1.8} ry={1.8} />
        </g>
      );
      break;
  }
  return (
    <g>
      {eyes}
      <g stroke={INK} strokeWidth={1.6} strokeLinecap="round" fill="none">
        <path d={brows[0]} />
        <path d={brows[1]} />
      </g>
      {mouth && <path d={mouth} fill={emotion === 'joy' || emotion === 'love' ? '#7a2a2a' : 'none'} stroke={INK} strokeWidth={1.6} strokeLinecap="round" />}
      {(emotion === 'joy' || emotion === 'love') && (
        <g fill="#e88a8a" opacity={0.55}>
          <ellipse cx={50 - r * 0.62} cy={cy + 5} rx={3} ry={2} />
          <ellipse cx={50 + r * 0.62} cy={cy + 5} rx={3} ry={2} />
        </g>
      )}
    </g>
  );
}

function SpecialHead({ s, r }: { s: PortraitSpec; r: number }) {
  const cy = 46;
  switch (s.head) {
    case 'skull':
      return <path d={`M${50 - r} ${cy} Q${50 - r} ${cy - r - 2} 50 ${cy - r - 2} Q${50 + r} ${cy - r - 2} ${50 + r} ${cy} Q${50 + r} ${cy + 9} ${50 + 7} ${cy + 12} L${50 + 6} ${cy + 17} L${50 - 6} ${cy + 17} L${50 - 7} ${cy + 12} Q${50 - r} ${cy + 9} ${50 - r} ${cy} Z`} fill={s.skin} stroke={INK} strokeWidth={1.6} />;
    case 'wolf':
      return (
        <g stroke={INK} strokeWidth={1.6} fill={s.skin}>
          <path d={`M${50 - r} ${cy - 6} l-2 -16 l10 9 Z M${50 + r} ${cy - 6} l2 -16 l-10 9 Z`} />
          <path d={`M${50 - r} ${cy - 4} Q50 ${cy - r - 6} ${50 + r} ${cy - 4} Q${50 + r} ${cy + 6} ${50 + 6} ${cy + 16} L50 ${cy + 20} L${50 - 6} ${cy + 16} Q${50 - r} ${cy + 6} ${50 - r} ${cy - 4} Z`} />
          <ellipse cx={50} cy={cy + 15} rx={3} ry={2} fill={INK} />
        </g>
      );
    case 'dragon':
      return (
        <g stroke={INK} strokeWidth={1.6} fill={s.skin}>
          <path d={`M${50 - 8} ${cy - r + 2} l-4 -14 l8 9 Z M${50 + 8} ${cy - r + 2} l4 -14 l-8 9 Z`} fill="#f2d48a" />
          <path d={`M${50 - r} ${cy - 2} Q50 ${cy - r - 6} ${50 + r} ${cy - 2} L${50 + r + 4} ${cy + 12} Q50 ${cy + 22} ${50 - r - 4} ${cy + 12} Z`} />
          <circle cx={50 - 5} cy={cy + 12} r={1.2} fill={INK} />
          <circle cx={50 + 5} cy={cy + 12} r={1.2} fill={INK} />
        </g>
      );
    case 'beast':
      return (
        <g stroke={INK} strokeWidth={1.6}>
          <circle cx={50} cy={cy} r={r + 6} fill={s.hair.color} />
          <circle cx={50} cy={cy + 1} r={r} fill={s.skin} />
          <path d={`M${50 - 4} ${cy + 11} l1.5 4 l1.5 -4 M${50 + 1} ${cy + 11} l1.5 4 l1.5 -4`} fill="#fff" strokeWidth={0.8} />
        </g>
      );
    case 'mask':
      return <circle cx={50} cy={cy} r={r} fill={s.skin} stroke={INK} strokeWidth={1.6} />;
    default:
      return <circle cx={50} cy={cy} r={r} fill={s.skin} stroke={INK} strokeWidth={1.6} />;
  }
}

function Body({ s, w, h }: { s: PortraitSpec; w: number; h: number }) {
  const top = 60;
  const bottom = 60 + 70 * h;
  const { color, accent, style } = s.outfit;
  const flare = style === 'gown' || style === 'robe' || style === 'cloak' || style === 'dress' ? 10 : 2;
  const d = `M${50 - w} ${top + 8} Q${50 - w} ${top} ${50 - 6} ${top} L${50 + 6} ${top} Q${50 + w} ${top} ${50 + w} ${top + 8} L${50 + w + flare} ${bottom} L${50 - w - flare} ${bottom} Z`;
  return (
    <g stroke={INK} strokeWidth={1.6}>
      <path d={d} fill={color} />
      {style === 'armor' && (
        <g fill="none" stroke={accent} strokeWidth={2}>
          <path d={`M${50 - w + 4} ${top + 16} H${50 + w - 4}`} />
          <path d={`M${50 - w + 3} ${top + 28} H${50 + w - 3}`} />
          <path d={`M50 ${top + 2} V${bottom - 6}`} />
        </g>
      )}
      {(style === 'suit' || style === 'coat') && <path d={`M${50 - 6} ${top} L50 ${top + 18} L${50 + 6} ${top} Z`} fill={accent} strokeWidth={1} />}
      {(style === 'gown' || style === 'dress') && <path d={`M${50 - w + 2} ${top + 20} Q50 ${top + 26} ${50 + w - 2} ${top + 20}`} fill="none" stroke={accent} strokeWidth={2.4} />}
      {style === 'robe' && <path d={`M50 ${top} V${bottom}`} stroke={accent} strokeWidth={3} />}
      {style === 'tunic' && <path d={`M${50 - w + 1} ${top + 30} H${50 + w - 1}`} stroke={accent} strokeWidth={3} />}
      {style === 'cloak' && <path d={`M${50 - 7} ${top + 2} Q50 ${top + 8} ${50 + 7} ${top + 2}`} fill={accent} strokeWidth={1} />}
      {style === 'rags' && <path d={`M${50 - w - 2} ${bottom} l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6 l4 6`} fill="none" stroke={accent} strokeWidth={1.4} />}
    </g>
  );
}

function Accessory({ s, w, behind }: { s: PortraitSpec; w: number; behind: boolean }) {
  const a = s.outfit.accent;
  switch (s.accessory) {
    case 'cape':
      return behind ? <path d={`M${50 - w - 4} 62 L${50 - w - 14} 138 L${50 + w + 14} 138 L${50 + w + 4} 62 Z`} fill={a === '#d4af37' ? '#6d1414' : '#7a1616'} stroke={INK} strokeWidth={1.5} /> : null;
    case 'wings':
      return behind ? (
        <g fill={s.outfit.color === '#f4f1ea' ? '#ffffff' : s.head === 'dragon' ? '#9c3220' : '#3a1020'} stroke={INK} strokeWidth={1.4}>
          <path d={`M${50 - w} 70 Q${50 - w - 30} 50 ${50 - w - 34} 92 Q${50 - w - 18} 84 ${50 - w} 96 Z`} />
          <path d={`M${50 + w} 70 Q${50 + w + 30} 50 ${50 + w + 34} 92 Q${50 + w + 18} 84 ${50 + w} 96 Z`} />
        </g>
      ) : null;
    case 'tail':
      return behind ? <path d={`M${50 + w - 4} 120 q22 4 20 -22 l4 -2 l-2 8`} fill="none" stroke={s.head === 'wolf' ? s.hair.color : '#7d0f14'} strokeWidth={4} strokeLinecap="round" /> : null;
    case 'sword':
      return behind ? null : (
        <g stroke={INK} strokeWidth={1.2}>
          <rect x={50 + w + 2} y={70} width={3.4} height={48} fill="#dfe6ee" />
          <rect x={50 + w - 3} y={68} width={13} height={3.4} fill="#c9a227" />
        </g>
      );
    case 'staff':
      return behind ? null : (
        <g stroke={INK} strokeWidth={1.2}>
          <rect x={50 + w + 3} y={44} width={3.4} height={92} fill="#5b3a1e" />
          <circle cx={50 + w + 4.7} cy={42} r={5} fill={a} />
        </g>
      );
    case 'scythe':
      return behind ? null : (
        <g stroke={INK} strokeWidth={1.2}>
          <rect x={50 + w + 3} y={30} width={3} height={106} fill="#4a3a2a" />
          <path d={`M${50 + w + 4} 30 Q${50 + w - 22} 22 ${50 + w - 30} 44 Q${50 + w - 14} 32 ${50 + w + 4} 36 Z`} fill="#cfd6dd" />
        </g>
      );
    case 'book':
      return behind ? null : <rect x={50 - 8} y={92} width={16} height={12} fill={a} stroke={INK} strokeWidth={1.2} rx={1} />;
    case 'glasses':
      return behind ? null : (
        <g fill="none" stroke={INK} strokeWidth={1.2}>
          <circle cx={50 - 6.5} cy={46} r={4.2} />
          <circle cx={50 + 6.5} cy={46} r={4.2} />
          <path d="M47.7 46 H52.3" />
        </g>
      );
    case 'monocle':
      return behind ? null : <circle cx={50 + 6.5} cy={46} r={4.4} fill="none" stroke="#c9a227" strokeWidth={1.4} />;
    case 'pipe':
      return behind ? null : <path d="M53 56 q6 2 9 0 v-4 h4 v6 q-4 4 -13 0" fill="#5b3a1e" stroke={INK} strokeWidth={1} />;
    case 'hourglass':
      return behind ? null : <path d={`M${50 - 6} 88 h12 l-6 9 l6 9 h-12 l6 -9 Z`} fill="#f2d48a" stroke={INK} strokeWidth={1.2} />;
    case 'quill':
      return behind ? null : <path d={`M${50 + w - 2} 100 q10 -24 18 -34 q-4 16 -16 34 Z`} fill="#f4efe3" stroke={INK} strokeWidth={1} />;
    case 'gavel':
      return behind ? null : (
        <g stroke={INK} strokeWidth={1}>
          <rect x={50 + w - 2} y={92} width={3} height={18} fill="#6b4226" transform={`rotate(-30 ${50 + w} 100)`} />
          <rect x={50 + w - 6} y={86} width={12} height={7} fill="#8b5a2b" transform={`rotate(-30 ${50 + w} 100)`} />
        </g>
      );
    case 'tray':
      return behind ? null : <ellipse cx={50 + w + 4} cy={78} rx={11} ry={2.6} fill="#d9d9d9" stroke={INK} strokeWidth={1} />;
    case 'fangs':
      return null;
    default:
      return null;
  }
}

/** Arm poses per emotion — body language reads even at thumbnail size. */
type Pose = 'down' | 'up' | 'heart' | 'shield' | 'hips' | 'droop' | 'wide' | 'crossed';
const POSE: Record<Emotion, Pose> = {
  neutral: 'down',
  joy: 'up',
  love: 'heart',
  fear: 'shield',
  anger: 'hips',
  hatred: 'hips',
  sadness: 'droop',
  regret: 'droop',
  guilt: 'droop',
  surprise: 'wide',
  jealousy: 'crossed',
};

function Arms({ s, w, emotion }: { s: PortraitSpec; w: number; emotion: Emotion }) {
  const L = 50 - w + 2;
  const R = 50 + w - 2;
  const y = 66;
  // [left path, right path, left hand, right hand]
  const P: Record<Pose, [string, string, [number, number], [number, number]]> = {
    down: [`M${L} ${y} Q${L - 5} ${y + 18} ${L - 3} ${y + 34}`, `M${R} ${y} Q${R + 5} ${y + 18} ${R + 3} ${y + 34}`, [L - 3, y + 36], [R + 3, y + 36]],
    up: [`M${L} ${y} Q${L - 10} ${y - 8} ${L - 12} ${y - 24}`, `M${R} ${y} Q${R + 10} ${y - 8} ${R + 12} ${y - 24}`, [L - 12, y - 26], [R + 12, y - 26]],
    heart: [`M${L} ${y} Q${L - 5} ${y + 18} ${L - 3} ${y + 34}`, `M${R} ${y} Q${R + 4} ${y + 16} 54 ${y + 12}`, [L - 3, y + 36], [53, y + 12]],
    shield: [`M${L} ${y} Q${L - 8} ${y + 10} ${L + 4} ${y - 6}`, `M${R} ${y} Q${R + 8} ${y + 10} ${R - 4} ${y - 6}`, [L + 5, y - 8], [R - 5, y - 8]],
    hips: [`M${L} ${y} L${L - 11} ${y + 14} L${L - 1} ${y + 26}`, `M${R} ${y} L${R + 11} ${y + 14} L${R + 1} ${y + 26}`, [L, y + 27], [R, y + 27]],
    droop: [`M${L} ${y} Q${L - 1} ${y + 20} ${L + 6} ${y + 36}`, `M${R} ${y} Q${R + 1} ${y + 20} ${R - 6} ${y + 36}`, [L + 7, y + 38], [R - 7, y + 38]],
    wide: [`M${L} ${y} Q${L - 14} ${y + 2} ${L - 20} ${y - 4}`, `M${R} ${y} Q${R + 14} ${y + 2} ${R + 20} ${y - 4}`, [L - 21, y - 5], [R + 21, y - 5]],
    crossed: [`M${L} ${y} Q${L + 2} ${y + 16} ${R - 6} ${y + 14}`, `M${R} ${y} Q${R - 2} ${y + 20} ${L + 6} ${y + 18}`, [R - 5, y + 14], [L + 5, y + 18]],
  };
  const [a, b, ha, hb] = P[POSE[emotion]];
  const hand = s.head === 'wolf' || s.head === 'beast' || s.head === 'dragon' ? s.skin : s.skin;
  return (
    <g className={`arms pose-${POSE[emotion]}`} strokeLinecap="round" fill="none">
      {[a, b].map((d, i) => (
        <g key={i}>
          <path d={d} stroke={INK} strokeWidth={8.6} />
          <path d={d} stroke={s.outfit.color} strokeWidth={6} />
        </g>
      ))}
      <circle cx={ha[0]} cy={ha[1]} r={3.6} fill={hand} stroke={INK} strokeWidth={1.2} />
      <circle cx={hb[0]} cy={hb[1]} r={3.6} fill={hand} stroke={INK} strokeWidth={1.2} />
    </g>
  );
}

/** Personality idle animation chosen from traits (priority order). */
export function idleStyle(def: CharacterDef): string {
  const t = def.traits;
  if (def.portrait.translucent || def.species === 'ghost') return 'float';
  if (t.includes('cowardly')) return 'tremble';
  if (t.includes('shy')) return 'sway';
  if (t.includes('magical') || def.species === 'angel') return 'shimmer';
  if (t.includes('beastly')) return 'heave';
  if (t.includes('proud') || t.includes('ambitious')) return 'proud';
  if (t.includes('naive') || t.includes('curious')) return 'bounce';
  return 'breathe';
}

function Sparkles() {
  return (
    <g className="sparkles" fill="#fff3b0" stroke="#c9a227" strokeWidth={0.4}>
      <path d="M18 40 l1.2 3 l3 1.2 l-3 1.2 l-1.2 3 l-1.2 -3 l-3 -1.2 l3 -1.2 Z" />
      <path d="M84 70 l1 2.4 l2.4 1 l-2.4 1 l-1 2.4 l-1 -2.4 l-2.4 -1 l2.4 -1 Z" />
      <path d="M22 96 l0.8 2 l2 0.8 l-2 0.8 l-0.8 2 l-0.8 -2 l-2 -0.8 l2 -0.8 Z" />
    </g>
  );
}

interface Props {
  def: CharacterDef;
  emotion?: Emotion;
  size?: number;
  title?: string;
}

/** Procedural vector portrait. Pure function of spec + emotion. */
export const Portrait = memo(function Portrait({ def, emotion = 'neutral', size = 64, title }: Props) {
  const s = def.portrait;
  const [w, h, r] = BUILD[s.build];
  const specialFace = s.head && s.head !== 'human' && s.head !== 'mask';
  return (
    <svg
      viewBox="0 0 100 140"
      width={size}
      height={size * 1.4}
      className={`portrait emo-${emotion} idle-${idleStyle(def)}`}
      {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}
      style={{ opacity: s.translucent ? 0.82 : 1, overflow: 'visible' }}
    >
      <ellipse cx={50} cy={137} rx={w + 10} ry={3} fill="#000" opacity={0.18} />
      <Accessory s={s} w={w} behind />
      <Hair s={s} r={r} back />
      <g className="body-idle">
      <Body s={s} w={w} h={h} />
      <Arms s={s} w={w} emotion={emotion} />
      {/* neck */}
      <rect x={46} y={56} width={8} height={7} fill={s.skin} stroke={INK} strokeWidth={1.2} />
      <SpecialHead s={s} r={r} />
      {!specialFace && <Hair s={s} r={r} back={false} />}
      {s.head === 'skull' || s.head === 'wolf' || s.head === 'dragon' ? (
        <g fill={s.eyes ?? INK}>
          <circle cx={50 - 6} cy={45} r={s.head === 'skull' ? 3.6 : 2.2} fill={s.head === 'skull' ? '#111' : s.eyes} />
          <circle cx={50 + 6} cy={45} r={s.head === 'skull' ? 3.6 : 2.2} fill={s.head === 'skull' ? '#111' : s.eyes} />
          {s.head === 'skull' && (
            <>
              <circle cx={44} cy={45} r={1.1} fill={s.eyes} />
              <circle cx={56} cy={45} r={1.1} fill={s.eyes} />
            </>
          )}
        </g>
      ) : (
        <Face s={s} r={r} emotion={emotion} />
      )}
      {s.accessory === 'fangs' && <path d="M47 56 l1 3 l1 -3 M51 56 l1 3 l1 -3" fill="#fff" stroke={INK} strokeWidth={0.6} />}
      <Headwear s={s} r={r} />
      <Accessory s={s} w={w} behind={false} />
      </g>
      {idleStyle(def) === 'shimmer' && <Sparkles />}
      <EmotionMark emotion={emotion} />
    </svg>
  );
});

/** Comic emotion marks drawn above the head. */
function EmotionMark({ emotion }: { emotion: Emotion }) {
  switch (emotion) {
    case 'love':
      return (
        <g className="mark mark-love" fill="#e0405a" stroke={INK} strokeWidth={0.8}>
          <path d="M74 18 c-3 -5 -10 -2 -8 3 c1 3 8 8 8 8 c0 0 7 -5 8 -8 c2 -5 -5 -8 -8 -3 Z" />
          <path d="M82 6 c-2 -3 -6 -1 -5 2 c0.6 2 5 5 5 5 c0 0 4 -3 5 -5 c1 -3 -3 -5 -5 -2 Z" />
        </g>
      );
    case 'anger':
    case 'hatred':
      return <path className="mark mark-anger" d="M72 14 l4 4 m4 -6 l-4 4 m10 2 l-4 -4 m-2 10 l-4 -4" stroke="#d13a2a" strokeWidth={2.6} strokeLinecap="round" />;
    case 'sadness':
    case 'regret':
      return <path className="mark mark-tear" d="M66 54 q-3 5 0 7 q3 -2 0 -7 Z" fill="#7ec8f2" stroke={INK} strokeWidth={0.6} />;
    case 'fear':
      return <path className="mark mark-sweat" d="M70 30 q-4 6 0 9 q4 -3 0 -9 Z" fill="#a8dcf5" stroke={INK} strokeWidth={0.6} />;
    case 'surprise':
      return <path className="mark mark-surprise" d="M76 6 v14 M76 25 v2" stroke={INK} strokeWidth={3} strokeLinecap="round" />;
    case 'jealousy':
      return <path className="mark mark-jealous" d="M70 18 q4 -8 8 0 t8 0" fill="none" stroke="#5fae4a" strokeWidth={2.4} strokeLinecap="round" />;
    case 'joy':
      return (
        <g className="mark mark-joy" fill="#f2c94c" stroke={INK} strokeWidth={0.6}>
          <path d="M76 10 l1.6 4 l4 1.6 l-4 1.6 l-1.6 4 l-1.6 -4 l-4 -1.6 l4 -1.6 Z" />
        </g>
      );
    case 'guilt':
      return <path className="mark mark-guilt" d="M68 20 h18 M70 25 h14 M72 30 h10" stroke="#6b6b8a" strokeWidth={1.6} strokeLinecap="round" />;
    default:
      return null;
  }
}
