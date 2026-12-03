import { memo } from 'react';
import type { SceneDef } from '../../engine/types';
import { MORE_ART } from './SceneArtMore';

const INK = '#2b1a10';

/** Hand-authored vector backdrops, drawn in a 160×100 box (stretched with preserveAspectRatio="xMidYMid slice"). */
function Garden({ p }: { p: SceneDef['palette'] }) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <circle cx={130} cy={22} r={10} fill="#fff6c9" />
      <path d="M0 70 Q40 58 80 66 T160 62 V100 H0 Z" fill={p.ground} />
      <path d="M40 100 V46 Q60 22 80 46 V100" fill="none" stroke="#7a5a3a" strokeWidth={3} />
      {[44, 52, 62, 72, 78].map((x, i) => (
        <circle key={i} cx={x} cy={44 - Math.sin((i / 4) * Math.PI) * 14} r={3.4} fill={p.accent} stroke={INK} strokeWidth={0.6} />
      ))}
      {[10, 26, 104, 122, 146].map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={70} rx={10} ry={8} fill="#3f7a3d" stroke={INK} strokeWidth={0.8} />
          <circle cx={x - 3} cy={67} r={1.8} fill={p.accent} />
          <circle cx={x + 4} cy={71} r={1.8} fill={p.accent} />
        </g>
      ))}
    </>
  );
}

function Ball({ p }: { p: SceneDef['palette'] }) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {[16, 56, 104, 144].map((x) => (
        <rect key={x} x={x - 5} y={8} width={10} height={70} fill="#e9dcc0" stroke={INK} strokeWidth={0.8} />
      ))}
      <path d="M0 78 H160 V100 H0 Z" fill={p.ground} />
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={i} x={i * 16} y={78 + (i % 2) * 11} width={16} height={11} fill="#a3844e" opacity={0.6} />
      ))}
      <g transform="translate(80 14)">
        <path d="M-18 0 Q0 14 18 0" fill="none" stroke={p.accent} strokeWidth={2} />
        {[-16, -8, 0, 8, 16].map((x) => (
          <circle key={x} cx={x} cy={6 - Math.abs(x) * 0.2} r={2} fill="#fff3b0" />
        ))}
      </g>
      <path d="M0 0 Q10 30 0 60 Z M160 0 Q150 30 160 60 Z" fill="#8a1c2c" />
    </>
  );
}

function Balcony({ p }: { p: SceneDef['palette'] }) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <circle cx={118} cy={24} r={13} fill={p.accent} />
      <circle cx={113} cy={21} r={13} fill={p.sky} opacity={0.35} />
      {[[20, 14], [44, 30], [70, 12], [150, 40], [90, 34]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={0.9} fill="#fff" />
      ))}
      <rect x={0} y={66} width={160} height={6} fill={p.ground} stroke={INK} strokeWidth={0.8} />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} d={`M${6 + i * 11.5} 72 q-3 6 0 10 q3 4 0 10`} fill="none" stroke={p.ground} strokeWidth={4} />
      ))}
      <rect x={0} y={92} width={160} height={8} fill={p.ground} />
      <path d="M0 0 V66 Q8 40 4 0 Z" fill="#4a6a3a" />
    </>
  );
}

function Village({ p }: { p: SceneDef['palette'] }) {
  const house = (x: number, w: number, roof: string) => (
    <g key={x} stroke={INK} strokeWidth={0.8}>
      <rect x={x} y={44} width={w} height={26} fill="#efe1c4" />
      <path d={`M${x - 3} 46 L${x + w / 2} 30 L${x + w + 3} 46 Z`} fill={roof} />
      <rect x={x + w / 2 - 3} y={58} width={6} height={12} fill="#7a5233" />
      <rect x={x + 4} y={50} width={5} height={5} fill="#f6d77c" />
    </g>
  );
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <path d="M0 52 Q40 36 80 48 T160 42 V70 H0 Z" fill="#8fb06a" opacity={0.7} />
      {house(8, 30, p.accent)}
      {house(58, 26, '#8a6a4a')}
      {house(114, 34, p.accent)}
      <path d="M0 70 H160 V100 H0 Z" fill={p.ground} />
      <path d="M70 100 Q80 84 90 70 L100 70 Q92 84 96 100 Z" fill="#d7c08a" />
    </>
  );
}

function Tavern({ p }: { p: SceneDef['palette'] }) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {[0, 40, 80, 120].map((x) => (
        <rect key={x} x={x} y={0} width={4} height={70} fill="#2e1c10" />
      ))}
      <rect x={0} y={20} width={160} height={4} fill="#2e1c10" />
      <circle cx={80} cy={30} r={14} fill={p.accent} opacity={0.25} />
      <path d="M76 22 h8 l-2 10 h-4 Z" fill={p.accent} stroke={INK} strokeWidth={0.6} />
      <rect x={0} y={70} width={160} height={30} fill={p.ground} />
      <rect x={20} y={62} width={120} height={8} fill="#8a5a33" stroke={INK} strokeWidth={0.8} />
      {[10, 146].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={56} rx={9} ry={12} fill="#7a4a24" stroke={INK} strokeWidth={0.8} />
          <path d={`M${x - 9} 52 H${x + 9} M${x - 9} 60 H${x + 9}`} stroke="#3a2212" strokeWidth={1.2} />
        </g>
      ))}
      <path d="M46 58 h6 v4 h-6 Z M104 58 h6 v4 h-6 Z" fill="#f2c45a" stroke={INK} strokeWidth={0.5} />
    </>
  );
}

function Forest({ p }: { p: SceneDef['palette'] }) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      {[6, 30, 58, 96, 122, 150].map((x, i) => (
        <g key={x}>
          <rect x={x - 3} y={20} width={6} height={70} fill="#1b1410" />
          <path d={`M${x} ${4 + (i % 2) * 6} L${x - 16} 46 L${x + 16} 46 Z`} fill="#16301f" stroke="#0c1a10" strokeWidth={0.8} />
        </g>
      ))}
      <path d="M0 80 Q80 70 160 82 V100 H0 Z" fill={p.ground} />
      <g fill={p.accent}>
        <ellipse cx={78} cy={56} rx={2.2} ry={1.2} />
        <ellipse cx={86} cy={56} rx={2.2} ry={1.2} />
        <ellipse cx={138} cy={64} rx={1.6} ry={0.9} />
        <ellipse cx={144} cy={64} rx={1.6} ry={0.9} />
      </g>
      <rect width={160} height={100} fill="url(#vignette)" />
    </>
  );
}

function Bridge({ p }: { p: SceneDef['palette'] }) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <circle cx={34} cy={60} r={16} fill="#f7a76a" opacity={0.8} />
      <rect x={0} y={64} width={160} height={36} fill={p.ground} />
      {[70, 78, 88].map((y) => (
        <path key={y} d={`M0 ${y} q20 -3 40 0 t40 0 t40 0 t40 0`} stroke="#9cc4e0" strokeWidth={0.8} fill="none" />
      ))}
      <path d="M10 70 Q80 30 150 70 L150 76 Q80 38 10 76 Z" fill={p.accent} stroke={INK} strokeWidth={0.8} />
      {Array.from({ length: 9 }, (_, i) => {
        const x = 20 + i * 15;
        const y = 70 - Math.sin(((x - 10) / 140) * Math.PI) * 26;
        return <rect key={i} x={x - 1} y={y - 10} width={2} height={10} fill={p.accent} />;
      })}
    </>
  );
}

function Wedding({ p }: { p: SceneDef['palette'] }) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <path d="M50 80 V36 Q80 6 110 36 V80" fill="none" stroke="#c9b48a" strokeWidth={4} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = Math.PI - (i / 11) * Math.PI;
        return <circle key={i} cx={80 + Math.cos(a) * 30} cy={36 - Math.sin(a) * 26 + 4} r={3} fill={i % 2 ? p.accent : '#fff'} stroke={INK} strokeWidth={0.5} />;
      })}
      <path d="M0 80 H160 V100 H0 Z" fill={p.ground} />
      <path d="M72 100 L76 80 H84 L88 100 Z" fill="#b52a3a" />
      {[18, 142].map((x) => (
        <g key={x} stroke={INK} strokeWidth={0.6}>
          <path d={`M${x - 6} 14 q6 -8 12 0 v8 h-12 Z`} fill="#e9c13b" />
        </g>
      ))}
    </>
  );
}

function Engagement({ p }: { p: SceneDef['palette'] }) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <path d="M40 76 V36 L80 16 L120 36 V76" fill="none" stroke="#fff" strokeWidth={3} />
      <path d="M36 38 L80 14 L124 38 Z" fill="#fff" stroke={INK} strokeWidth={0.8} />
      <path d="M0 76 H160 V100 H0 Z" fill={p.ground} />
      {Array.from({ length: 14 }, (_, i) => (
        <ellipse key={i} cx={(i * 37) % 160} cy={40 + ((i * 23) % 50)} rx={1.6} ry={1} fill="#e57a96" transform={`rotate(${i * 30} ${(i * 37) % 160} ${40 + ((i * 23) % 50)})`} />
      ))}
      <circle cx={80} cy={32} r={4} fill="none" stroke={p.accent} strokeWidth={1.6} />
    </>
  );
}

function Argument({ p }: { p: SceneDef['palette'] }) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <path d="M0 0 H160 V30 Q120 40 80 28 T0 34 Z" fill="#3a3d48" />
      <path d="M96 0 L86 26 L96 24 L84 52" fill="none" stroke="#f6e27a" strokeWidth={2} />
      <path d="M0 78 H160 V100 H0 Z" fill={p.ground} />
      <path d="M40 40 l8 6 l-6 4 l10 6 M118 38 l-8 6 l6 4 l-10 6" stroke={p.accent} strokeWidth={2} fill="none" />
    </>
  );
}

function Reconciliation({ p }: { p: SceneDef['palette'] }) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <circle cx={80} cy={70} r={30} fill={p.accent} opacity={0.6} />
      <path d="M0 70 Q80 56 160 70 V100 H0 Z" fill={p.ground} />
      <rect x={58} y={66} width={44} height={4} fill="#7a5233" stroke={INK} strokeWidth={0.6} />
      <rect x={62} y={70} width={3} height={8} fill="#7a5233" />
      <rect x={95} y={70} width={3} height={8} fill="#7a5233" />
      <path d="M130 30 q6 -10 12 0 q-6 8 -12 0 Z" fill="#fff" opacity={0.7} />
    </>
  );
}

function Breakup({ p }: { p: SceneDef['palette'] }) {
  return (
    <>
      <rect width={160} height={100} fill={p.sky} />
      <path d="M0 76 H160 V100 H0 Z" fill={p.ground} />
      <rect x={76} y={20} width={4} height={58} fill="#2b2f36" />
      <path d="M70 20 h16 l-4 8 h-8 Z" fill="#f6e6a8" stroke={INK} strokeWidth={0.6} />
      {Array.from({ length: 30 }, (_, i) => (
        <path key={i} d={`M${(i * 53) % 160} ${(i * 31) % 90} l-2 6`} stroke={p.accent} strokeWidth={0.8} />
      ))}
    </>
  );
}

const ART: Record<string, (props: { p: SceneDef['palette'] }) => JSX.Element> = {
  garden: Garden,
  ball: Ball,
  balcony: Balcony,
  village: Village,
  tavern: Tavern,
  forest: Forest,
  bridge: Bridge,
  wedding: Wedding,
  engagement: Engagement,
  argument: Argument,
  reconciliation: Reconciliation,
  breakup: Breakup,
  ...MORE_ART,
  // Grimoire scenes reuse existing illustrations (recoloured by their palette) until their raster art is delivered.
  deep_woods: Forest,
  cottage: MORE_ART.witch_hut,
  forest_edge: Forest,
  thicket: Forest,
  wolf_den: MORE_ART.dragon_cave ?? Forest,
};

export const SceneArt = memo(function SceneArt({ scene, className }: { scene: SceneDef; className?: string }) {
  const Art = ART[scene.id];
  return (
    <svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <radialGradient id="vignette" cx="50%" cy="50%" r="70%">
          <stop offset="60%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.55} />
        </radialGradient>
      </defs>
      {Art ? <Art p={scene.palette} /> : <rect width={160} height={100} fill={scene.palette.sky} />}
    </svg>
  );
});

export const hasSceneArt = (id: string) => id in ART;
