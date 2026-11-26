/**
 * Object art facade: raster asset from the manifest if present, otherwise the
 * best available vector art (premium for the vertical slice, legacy otherwise).
 */
import { memo, useId } from 'react';
import { ItemArt } from '../ui/art/ItemArt';
import { rasterUrl } from './registry';

const INK = '#2b1a10';

function Ring({ uid }: { uid: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff2b8" />
          <stop offset="30%" stopColor="#e8c04a" />
          <stop offset="60%" stopColor="#a8761c" />
          <stop offset="85%" stopColor="#f2d374" />
          <stop offset="100%" stopColor="#7a5210" />
        </linearGradient>
        <linearGradient id={`${uid}-gem`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#bfe6ff" />
          <stop offset="70%" stopColor="#6fb3e8" />
          <stop offset="100%" stopColor="#e9f6ff" />
        </linearGradient>
      </defs>
      <ellipse cx={50} cy={86} rx={26} ry={5} fill="#000" opacity={0.18} />
      {/* band: back half, then front half for depth */}
      <path d="M22 62 A28 22 0 0 1 78 62 L72 62 A22 16 0 0 0 28 62 Z" fill="#8a6014" stroke={INK} strokeWidth={1.2} />
      <path d="M22 62 A28 22 0 0 0 78 62 L72 62 A22 16 0 0 1 28 62 Z" fill={`url(#${uid}-gold)`} stroke={INK} strokeWidth={1.2} />
      <path d="M30 70 A24 17 0 0 0 66 74" fill="none" stroke="#fff7d0" strokeWidth={1.6} opacity={0.8} />
      {/* setting prongs */}
      <path d="M40 46 L44 36 M60 46 L56 36 M50 47 V35" stroke="#c99a2a" strokeWidth={2.4} strokeLinecap="round" />
      {/* faceted gem */}
      <path d="M36 30 L42 20 H58 L64 30 L50 48 Z" fill={`url(#${uid}-gem)`} stroke={INK} strokeWidth={1.2} strokeLinejoin="round" />
      <path d="M36 30 H64 M42 20 L46 30 L50 48 L54 30 L58 20 M46 30 L50 20 L54 30" fill="none" stroke="#5a8fbf" strokeWidth={0.7} />
      <path d="M44 23 L47 28" stroke="#fff" strokeWidth={1.6} strokeLinecap="round" />
      <g className="obj-sparkle" fill="#fff">
        <path d="M66 18 l1.2 3 l3 1.2 l-3 1.2 l-1.2 3 l-1.2 -3 l-3 -1.2 l3 -1.2 Z" />
        <path d="M30 40 l0.8 2 l2 0.8 l-2 0.8 l-0.8 2 l-0.8 -2 l-2 -0.8 l2 -0.8 Z" />
      </g>
    </g>
  );
}

function Rosebud({ x, y, r, c, dark }: { x: number; y: number; r: number; c: string; dark: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={c} stroke={INK} strokeWidth={0.9} />
      <path d={`M${-r * 0.7} ${-r * 0.1} Q0 ${-r * 0.9} ${r * 0.7} ${-r * 0.1}`} fill="none" stroke={dark} strokeWidth={1.1} />
      <path d={`M${-r * 0.55} ${r * 0.25} Q${-r * 0.1} ${-r * 0.45} ${r * 0.35} ${r * 0.05} Q${r * 0.1} ${r * 0.45} ${-r * 0.3} ${r * 0.35}`} fill="none" stroke={dark} strokeWidth={1} />
      <path d={`M${-r * 0.2} ${-r * 0.05} q${r * 0.25} ${-r * 0.3} ${r * 0.35} ${r * 0.1}`} fill="none" stroke={dark} strokeWidth={0.9} />
      <ellipse cx={-r * 0.35} cy={-r * 0.45} rx={r * 0.25} ry={r * 0.12} fill="#fff" opacity={0.45} />
    </g>
  );
}

function Bouquet() {
  const leaf = (x: number, y: number, rot: number) => (
    <path key={`${x}-${y}`} d="M0 0 q8 -6 16 0 q-8 6 -16 0 Z M0 0 h14" transform={`translate(${x} ${y}) rotate(${rot})`} fill="#4f8a3f" stroke={INK} strokeWidth={0.8} />
  );
  return (
    <g>
      <ellipse cx={50} cy={94} rx={18} ry={3.5} fill="#000" opacity={0.18} />
      {/* stems + wrapping */}
      <path d="M44 62 L48 92 M50 62 V93 M56 62 L52 92" stroke="#3f7a3d" strokeWidth={2.2} />
      <path d="M34 58 L46 90 Q50 93 54 90 L66 58 Z" fill="#f3e9d2" stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />
      <path d="M40 60 L48 88 M60 60 L52 88" stroke="#d9c89f" strokeWidth={1} />
      {/* ribbon */}
      <path d="M42 74 Q50 78 58 74 L57 79 Q50 82 43 79 Z" fill="#c8455a" stroke={INK} strokeWidth={0.9} />
      <path d="M50 78 q-8 6 -10 14 l4 -1 q2 -7 6 -11 q4 4 6 11 l4 1 q-2 -8 -10 -14" fill="#c8455a" stroke={INK} strokeWidth={0.9} />
      {leaf(26, 50, -30)}
      {leaf(58, 44, 20)}
      {leaf(30, 34, -60)}
      {leaf(64, 56, 40)}
      <Rosebud x={40} y={44} r={9} c="#d8465e" dark="#8e2236" />
      <Rosebud x={58} y={38} r={9.5} c="#f2a6b8" dark="#b85a74" />
      <Rosebud x={49} y={27} r={8.5} c="#d8465e" dark="#8e2236" />
      <Rosebud x={62} y={56} r={7.5} c="#fff1e6" dark="#c9a98a" />
      <Rosebud x={36} y={58} r={7} c="#f2a6b8" dark="#b85a74" />
      {[[30, 30], [70, 34], [46, 52]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2} fill="#fffaf0" stroke={INK} strokeWidth={0.4} />
      ))}
    </g>
  );
}

const PREMIUM: Record<string, (p: { uid: string }) => JSX.Element> = {
  ring: Ring,
  bouquet: () => <Bouquet />,
};

export const hasPremiumObject = (id: string) => id in PREMIUM;

/**
 * @param inline render as a nested <svg> inside another SVG (held items)
 */
export const ObjectArt = memo(function ObjectArt({ id, size = 48, inline = false }: { id: string; size?: number; inline?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const url = rasterUrl('items', id);
  if (url) return inline ? <image href={url} width={size} height={size} /> : <img src={url} width={size} height={size} alt="" />;
  const Art = PREMIUM[id];
  if (!Art) return inline ? <g transform={`scale(${size / 48})`}><ItemArtInline id={id} /></g> : <ItemArt id={id} size={size} />;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={`object-art obj-${id}`} aria-hidden overflow="visible">
      <Art uid={uid} />
    </svg>
  );
});

/** Legacy item art nested in an SVG. */
function ItemArtInline({ id }: { id: string }) {
  return (
    <foreignObject width={48} height={48}>
      <ItemArt id={id} size={48} />
    </foreignObject>
  );
}
