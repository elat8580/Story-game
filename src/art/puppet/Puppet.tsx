/**
 * Rigged character renderer (interim vector art, layered like a cut-out rig).
 *
 * Skeleton: hips → legs (thigh/shin/foot), torso (leans), shoulders → arms
 * (upper arm / forearm / hand), neck → head (tilt / turn). Every joint is a
 * CSS-transformed group, so pose and emotion changes animate smoothly with an
 * eased, slightly overshooting transition (anticipation / follow-through).
 */
import { memo, useId } from 'react';
import type { Emotion } from '../../engine/types';
import type { Pose } from '../../story/staging';
import { PUPPET_STYLES, type PuppetStyle } from './styles';
import { ObjectArt } from '../objects';

const INK = '#2b1a10';
const GROUND = 312;
const HIP_Y = 190;
const SHOULDER_Y = 112;
const NECK_Y = 104;
const THIGH = 56;
const SHIN = 54;
const UPPER = 42;
const FORE = 38;

export type Hand = 'open' | 'fist' | 'point' | 'hold' | 'heart';
export interface Arm {
  a: number; // shoulder angle, degrees: 0 = down, + = forward
  b: number; // elbow bend, degrees, + = forearm forward/up
  hand: Hand;
}
export interface Leg {
  t: number; // thigh angle, + = backward, - = forward
  s: number; // knee bend, + = shin backward
}
export interface BodyPose {
  lean: number;
  tilt: number; // head tilt, + = down/forward
  turn: number; // head turn towards facing (-1..1)
  drop: number;
  shrug: number;
  near: Arm;
  far: Arm;
  legs: [Leg, Leg]; // [near, far]
  crossed?: boolean;
  glow?: boolean;
}

const ARM = (a: number, b: number, hand: Hand = 'open'): Arm => ({ a, b, hand });
const STAND: [Leg, Leg] = [{ t: -3, s: 3 }, { t: 4, s: -2 }];
const STEP: [Leg, Leg] = [{ t: -16, s: 14 }, { t: 9, s: -3 }];

export const POSES: Record<Pose, BodyPose> = {
  stand: { lean: 0, tilt: 0, turn: 0, drop: 0, shrug: 0, near: ARM(9, 12), far: ARM(-7, 10), legs: STAND },
  lean_in: { lean: 7, tilt: 7, turn: 0.4, drop: 0, shrug: 0, near: ARM(28, 118, 'heart'), far: ARM(-4, 14), legs: STEP },
  shy: { lean: -2, tilt: 14, turn: -0.5, drop: 0, shrug: 2, near: ARM(22, 46, 'fist'), far: ARM(14, 58, 'fist'), legs: [{ t: -2, s: 6 }, { t: -6, s: 8 }] },
  kneel_propose: { lean: 5, tilt: -9, turn: 0.4, drop: 46, shrug: 0, near: ARM(74, 8, 'hold'), far: ARM(36, 62, 'open'), legs: [{ t: -84, s: 84 }, { t: 2, s: 88 }] },
  receive_proposal: { lean: -3, tilt: 5, turn: 0.2, drop: 0, shrug: 3, near: ARM(14, 150, 'open'), far: ARM(8, 148, 'open'), legs: STAND },
  wed: { lean: 4, tilt: 4, turn: 0.5, drop: 0, shrug: 0, near: ARM(42, 6, 'open'), far: ARM(18, 72, 'hold'), legs: STEP },
  embrace: { lean: 13, tilt: 8, turn: 0.6, drop: 0, shrug: 1, near: ARM(78, 34, 'open'), far: ARM(62, 46, 'open'), legs: STEP },
  kiss: { lean: 17, tilt: 13, turn: 0.8, drop: 0, shrug: 1, near: ARM(80, 38, 'open'), far: ARM(66, 50, 'open'), legs: STEP },
  dance: { lean: 6, tilt: -3, turn: 0.5, drop: 0, shrug: 0, near: ARM(66, 24, 'open'), far: ARM(-140, -14, 'open'), legs: [{ t: -20, s: 10 }, { t: 22, s: 22 }] },
  argue: { lean: 9, tilt: -5, turn: 0.7, drop: 0, shrug: 2, near: ARM(96, 0, 'point'), far: ARM(-12, 34, 'fist'), legs: STEP },
  glare: { lean: -4, tilt: 3, turn: 0.9, drop: 0, shrug: 2, near: ARM(0, 0), far: ARM(0, 0), legs: STAND, crossed: true },
  cry: { lean: 8, tilt: 18, turn: -0.3, drop: 2, shrug: -3, near: ARM(30, 140, 'open'), far: ARM(3, 2, 'open'), legs: [{ t: -1, s: 5 }, { t: 2, s: 4 }] },
  laugh: { lean: -7, tilt: -11, turn: 0.3, drop: 0, shrug: 1, near: ARM(52, 40, 'open'), far: ARM(22, 104, 'open'), legs: STAND },
  celebrate: { lean: -4, tilt: -10, turn: 0.2, drop: 0, shrug: 0, near: ARM(158, 8, 'fist'), far: ARM(-156, -8, 'open'), legs: STEP },
  flee: { lean: 19, tilt: 2, turn: -0.2, drop: 6, shrug: 1, near: ARM(-42, 64, 'fist'), far: ARM(54, 70, 'fist'), legs: [{ t: -62, s: 72 }, { t: 32, s: 42 }] },
  cower: { lean: -9, tilt: 11, turn: -0.4, drop: 12, shrug: 4, near: ARM(112, 82, 'open'), far: ARM(98, 92, 'open'), legs: [{ t: -30, s: 42 }, { t: -10, s: 30 }] },
  surprised: { lean: -9, tilt: -7, turn: 0.2, drop: 0, shrug: 4, near: ARM(48, 112, 'open'), far: ARM(-44, -108, 'open'), legs: STAND },
  reject: { lean: -5, tilt: -2, turn: -0.8, drop: 0, shrug: 1, near: ARM(-86, 4, 'open'), far: ARM(-6, 12), legs: STEP },
  reconcile: { lean: 7, tilt: 3, turn: 0.5, drop: 0, shrug: 0, near: ARM(70, 20, 'open'), far: ARM(-4, 18), legs: STEP },
  give: { lean: 7, tilt: 4, turn: 0.5, drop: 0, shrug: 0, near: ARM(82, 10, 'hold'), far: ARM(-6, 14), legs: STEP },
  cast: { lean: 7, tilt: -4, turn: 0.6, drop: 0, shrug: 1, near: ARM(112, -12, 'open'), far: ARM(100, -10, 'open'), legs: STEP, glow: true },
  crowned: { lean: -4, tilt: -7, turn: 0.1, drop: 0, shrug: -1, near: ARM(36, 22, 'open'), far: ARM(-34, -20, 'open'), legs: STAND },
  protect: { lean: 7, tilt: -3, turn: 0.6, drop: 0, shrug: 2, near: ARM(88, 0, 'open'), far: ARM(-20, 30, 'fist'), legs: STEP },
  sign: { lean: 11, tilt: 10, turn: 0.4, drop: 0, shrug: 0, near: ARM(56, 42, 'point'), far: ARM(30, 70, 'open'), legs: STAND },
};

interface Face {
  open: number;
  happy?: boolean;
  brow: [number, number, number]; // inner raise, outer raise, overall y lift
  mouth: 'soft' | 'smile' | 'grin' | 'frown' | 'teeth' | 'pressed' | 'o' | 'o_wide' | 'small_frown' | 'tremble' | 'sneer';
  gaze: [number, number];
  blush: number;
  tears?: boolean;
  shrug?: number;
  tilt?: number;
}

const FACES: Record<Emotion, Face> = {
  neutral: { open: 1, brow: [0, 0, 0], mouth: 'soft', gaze: [0.4, 0], blush: 0.15 },
  joy: { open: 0.35, happy: true, brow: [0.35, 0.25, 1.2], mouth: 'grin', gaze: [0.4, -0.2], blush: 0.6, tilt: -2 },
  love: { open: 0.62, happy: true, brow: [0.55, 0.1, 0.8], mouth: 'smile', gaze: [1, 0], blush: 0.9, tilt: 3 },
  sadness: { open: 0.55, brow: [1.2, -0.6, 0], mouth: 'frown', gaze: [0.2, 1], blush: 0.3, tears: true, shrug: -2, tilt: 5 },
  anger: { open: 0.72, brow: [-1.3, 0.5, -1.5], mouth: 'teeth', gaze: [0.8, 0], blush: 0.5, shrug: 2 },
  fear: { open: 1.32, brow: [1.3, 0.7, 2], mouth: 'o_wide', gaze: [-0.4, 0], blush: 0, shrug: 3 },
  jealousy: { open: 0.5, brow: [-0.7, 0.3, -0.5], mouth: 'pressed', gaze: [1.6, 0.1], blush: 0.2 },
  surprise: { open: 1.38, brow: [1.4, 1.2, 3], mouth: 'o', gaze: [0.6, 0], blush: 0.2 },
  guilt: { open: 0.58, brow: [0.9, -0.2, 0], mouth: 'small_frown', gaze: [-0.8, 0.9], blush: 0.5, tilt: 6 },
  regret: { open: 0.22, brow: [1.4, -0.3, 0.5], mouth: 'tremble', gaze: [0, 1], blush: 0.35, tears: true, tilt: 7 },
  hatred: { open: 0.45, brow: [-1.6, 0.2, -2], mouth: 'sneer', gaze: [1, 0], blush: 0.1, shrug: 1 },
};

// ---------------------------------------------------------------------------
// Drawing helpers
// ---------------------------------------------------------------------------

/** Tapered limb outline from (x, y0) down to (x, y1), widths w0 → w1. */
const limb = (x: number, y0: number, y1: number, w0: number, w1: number) =>
  `M${x - w0 / 2} ${y0} C${x - w0 / 2 - 1} ${(y0 + y1) / 2} ${x - w1 / 2 - 1} ${y1 - 4} ${x - w1 / 2} ${y1}
   L${x + w1 / 2} ${y1} C${x + w1 / 2 + 1} ${y1 - 4} ${x + w0 / 2 + 1} ${(y0 + y1) / 2} ${x + w0 / 2} ${y0} Z`;

function HandShape({ x, y, kind, skin, shade }: { x: number; y: number; kind: Hand; skin: string; shade: string }) {
  const common = { fill: skin, stroke: INK, strokeWidth: 0.9, strokeLinejoin: 'round' as const };
  if (kind === 'fist' || kind === 'hold')
    return (
      <g>
        <path d={`M${x - 5.5} ${y} q-1 7 1 10 q5 3 10 0 q2 -4 0 -10 Z`} {...common} />
        <path d={`M${x - 3} ${y + 6} h6 M${x - 3.5} ${y + 8.5} h6`} stroke={shade} strokeWidth={0.8} />
        <path d={`M${x + 4.5} ${y + 1} q4 2 2 6`} {...common} />
      </g>
    );
  if (kind === 'point')
    return (
      <g>
        <path d={`M${x - 5} ${y} q-1 6 1 9 q4 2 8 0 q1 -4 0 -9 Z`} {...common} />
        <path d={`M${x - 1} ${y + 8} l0.5 10 q1.5 1.5 3 0 l-0.5 -10`} {...common} />
      </g>
    );
  // open hand with fingers
  return (
    <g>
      <path d={`M${x - 5.5} ${y} q-1.5 6 0 10 q5 2 11 0 q1.5 -5 0 -10 Z`} {...common} />
      {[-4, -1.3, 1.4, 4.1].map((fx, i) => (
        <path key={i} d={`M${x + fx - 1.2} ${y + 9} q-0.2 ${5 + (i === 1 || i === 2 ? 1.5 : 0)} 1.2 ${6 + (i === 1 || i === 2 ? 1.5 : 0)} q1.4 -0.6 1.2 -${6 + (i === 1 || i === 2 ? 1.5 : 0)}`} {...common} />
      ))}
      <path d={`M${x + 5} ${y + 2} q5 1 4 6 q-2 1 -4 -2`} {...common} />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Head
// ---------------------------------------------------------------------------

function faceOutline(s: PuppetStyle, cx: number, cy: number) {
  const chin = { soft: [9, 27], square: [8, 26], sharp: [12, 29], delicate: [8, 25] }[s.jaw];
  const jawBack = { soft: [-13, 15], square: [-10, 20], sharp: [-12, 12], delicate: [-13, 14] }[s.jaw];
  const [chx, chy] = chin;
  const [jx, jy] = jawBack;
  return `M${cx - 2} ${cy - 26} C${cx + 12} ${cy - 26} ${cx + 20} ${cy - 18} ${cx + 20} ${cy - 8}
    C${cx + 21} ${cy + 2} ${cx + 22} ${cy + 10} ${cx + 18} ${cy + 18}
    C${cx + 15} ${cy + chy - 3} ${cx + chx + 2} ${cy + chy} ${cx + chx - 4} ${cy + chy}
    C${cx + chx - 10} ${cy + chy} ${cx + jx + 2} ${cy + jy + 4} ${cx + jx} ${cy + jy}
    C${cx - 20} ${cy + 8} ${cx - 23} ${cy - 4} ${cx - 21} ${cy - 12}
    C${cx - 19} ${cy - 22} ${cx - 12} ${cy - 26} ${cx - 2} ${cy - 26} Z`;
}

function Eye({ x, y, w, h, f, iris, far, uid, feminine }: { x: number; y: number; w: number; h: number; f: Face; iris: string; far: boolean; uid: string; feminine: boolean }) {
  const open = f.open;
  if (f.happy && open < 0.7) {
    return (
      <g className="pp-eye">
        <path d={`M${x - w / 2} ${y + 1} Q${x} ${y - h * 0.9} ${x + w / 2} ${y + 0.5}`} fill="none" stroke={INK} strokeWidth={far ? 1.3 : 1.7} strokeLinecap="round" />
        {feminine && <path d={`M${x + (far ? w / 2 : -w / 2)} ${y + 0.6} l${far ? 2 : -2} -1.6`} stroke={INK} strokeWidth={1} strokeLinecap="round" />}
      </g>
    );
  }
  const top = y - h * open;
  const bottom = y + h * 0.55 * Math.min(open, 1.1);
  const almond = `M${x - w / 2} ${y} Q${x - w * 0.1} ${top} ${x + w / 2} ${y - 0.6} Q${x + w * 0.1} ${bottom} ${x - w / 2} ${y} Z`;
  const r = Math.min(h * 0.68, w * 0.36);
  const ix = x + f.gaze[0] * w * 0.17 + (far ? 0.6 : 0);
  const iy = y + f.gaze[1] * h * 0.18 - h * 0.05;
  const clip = `${uid}-eye-${far ? 'f' : 'n'}`;
  const pupil = r * (f.mouth === 'o_wide' ? 0.3 : 0.46);
  return (
    <g className="pp-eye">
      <clipPath id={clip}>
        <path d={almond} />
      </clipPath>
      <path d={almond} fill="#fbf6ee" />
      <g clipPath={`url(#${clip})`} className="pp-pupil">
        <circle cx={ix} cy={iy} r={r} fill={iris} />
        <circle cx={ix} cy={iy} r={r} fill="url(#tt-iris-shade)" />
        <circle cx={ix} cy={iy} r={pupil} fill="#160d08" />
        <circle cx={ix - r * 0.35} cy={iy - r * 0.38} r={r * 0.28} fill="#fff" />
        <circle cx={ix + r * 0.3} cy={iy + r * 0.25} r={r * 0.12} fill="#fff" opacity={0.8} />
        <path d={`M${x - w / 2} ${top - 2} H${x + w / 2} V${top + h * 0.35} H${x - w / 2} Z`} fill="#000" opacity={0.08} />
      </g>
      <path d={`M${x - w / 2 - 0.4} ${y + 0.2} Q${x - w * 0.1} ${top - 0.4} ${x + w / 2 + 0.3} ${y - 0.8}`} fill="none" stroke={INK} strokeWidth={far ? 1.4 : 1.9} strokeLinecap="round" />
      <path d={`M${x - w / 2 + 1} ${y + 0.6} Q${x + w * 0.1} ${bottom + 0.2} ${x + w / 2 - 1} ${y}`} fill="none" stroke={INK} strokeWidth={0.55} opacity={0.55} />
      {feminine &&
        (far ? (
          <path d={`M${x + w / 2} ${y - 0.8} l2.2 -1.8 M${x + w / 2 - 1} ${y - 1.6} l1.6 -2.2`} stroke={INK} strokeWidth={0.9} strokeLinecap="round" />
        ) : (
          <path d={`M${x - w / 2} ${y + 0.1} l-2.4 -1.8 M${x - w / 2 + 1.2} ${y - 1.3} l-1.8 -2.4`} stroke={INK} strokeWidth={0.95} strokeLinecap="round" />
        ))}
    </g>
  );
}

function Brow({ x, y, w, inner, outer, nearSide, color, heavy }: { x: number; y: number; w: number; inner: number; outer: number; nearSide: boolean; color: string; heavy: boolean }) {
  // inner end sits towards the nose (+x for the near eye, -x for the far eye)
  const ix = nearSide ? x + w / 2 : x - w / 2;
  const ox = nearSide ? x - w / 2 - 1 : x + w / 2 + 1;
  const iy = y - inner * 2.4;
  const oy = y - outer * 2 + 0.6;
  const t0 = heavy ? 2.6 : 2;
  const t1 = heavy ? 1.2 : 0.8;
  const mx = (ix + ox) / 2;
  const my = Math.min(iy, oy) - 1.4;
  return (
    <path
      d={`M${ix} ${iy - t0 / 2} Q${mx} ${my - t0 / 2} ${ox} ${oy - t1 / 2} L${ox} ${oy + t1 / 2} Q${mx} ${my + t0 / 2} ${ix} ${iy + t0 / 2} Z`}
      fill={color}
      stroke={INK}
      strokeWidth={0.4}
    />
  );
}

function Mouth({ x, y, f, lips, feminine }: { x: number; y: number; f: Face; lips: string; feminine: boolean }) {
  const s = { fill: 'none', stroke: INK, strokeWidth: 1.25, strokeLinecap: 'round' as const };
  switch (f.mouth) {
    case 'smile':
      return (
        <g>
          {feminine && <path d={`M${x - 3.5} ${y + 0.8} Q${x} ${y + 3.6} ${x + 3.5} ${y + 0.4} Q${x} ${y + 2} ${x - 3.5} ${y + 0.8} Z`} fill={lips} opacity={0.8} />}
          <path d={`M${x - 5} ${y - 0.6} Q${x} ${y + 3} ${x + 4.6} ${y - 1.4}`} {...s} />
        </g>
      );
    case 'grin':
      return (
        <g>
          <path d={`M${x - 5.5} ${y - 1.2} Q${x} ${y + 0.6} ${x + 5.2} ${y - 2} Q${x + 1} ${y + 7} ${x - 5.5} ${y - 1.2} Z`} fill="#7a2730" stroke={INK} strokeWidth={1} />
          <path d={`M${x - 4.6} ${y - 0.6} Q${x} ${y + 1.4} ${x + 4.4} ${y - 1.3} L${x + 3.8} ${y + 0.4} Q${x} ${y + 2.2} ${x - 4} ${y + 0.6} Z`} fill="#fffaf2" />
          <path d={`M${x - 2} ${y + 4} Q${x + 0.5} ${y + 2.6} ${x + 2.5} ${y + 3.6}`} fill="#d86870" />
        </g>
      );
    case 'frown':
      return <path d={`M${x - 4.5} ${y + 1.6} Q${x} ${y - 1.6} ${x + 4.2} ${y + 1.4}`} {...s} />;
    case 'small_frown':
      return <path d={`M${x - 3} ${y + 1} Q${x} ${y - 0.6} ${x + 3} ${y + 1}`} {...s} />;
    case 'teeth':
      return (
        <g>
          <path d={`M${x - 5} ${y - 1} L${x + 5} ${y - 1.4} L${x + 4} ${y + 3} L${x - 4.4} ${y + 3} Z`} fill="#fffaf2" stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />
          <path d={`M${x - 4.6} ${y + 1} H${x + 4.4} M${x - 1.5} ${y - 1} v4 M${x + 1.6} ${y - 1.1} v4`} stroke={INK} strokeWidth={0.5} />
        </g>
      );
    case 'pressed':
      return <path d={`M${x - 4} ${y + 0.4} Q${x} ${y - 0.4} ${x + 3.8} ${y + 1}`} {...s} strokeWidth={1.6} />;
    case 'o':
      return <ellipse cx={x} cy={y + 1} rx={2.4} ry={3} fill="#6a2128" stroke={INK} strokeWidth={0.9} />;
    case 'o_wide':
      return <ellipse cx={x} cy={y + 1.5} rx={3.4} ry={4.4} fill="#5a1a22" stroke={INK} strokeWidth={1} />;
    case 'tremble':
      return <path d={`M${x - 4.5} ${y + 1} q1.1 -1.4 2.2 0 t2.2 0 t2.2 0 t2.2 0`} {...s} />;
    case 'sneer':
      return <path d={`M${x - 4.5} ${y + 1.4} Q${x - 1} ${y + 0.6} ${x + 1} ${y - 0.4} Q${x + 3} ${y - 2} ${x + 4.6} ${y - 1.2}`} {...s} strokeWidth={1.5} />;
    default:
      return (
        <g>
          {feminine && <path d={`M${x - 3} ${y + 0.6} Q${x} ${y + 2.6} ${x + 3} ${y + 0.4} Q${x} ${y + 1.2} ${x - 3} ${y + 0.6} Z`} fill={lips} opacity={0.75} />}
          <path d={`M${x - 3.8} ${y + 0.2} Q${x} ${y + 1.4} ${x + 3.6} ${y - 0.4}`} {...s} strokeWidth={1.1} />
        </g>
      );
  }
}

function HairBack({ s, cx, cy, uid }: { s: PuppetStyle; cx: number; cy: number; uid: string }) {
  const g = `url(#${uid}-hair)`;
  const st = { stroke: INK, strokeWidth: 1.1, strokeLinejoin: 'round' as const };
  switch (s.hair.style) {
    case 'copper_waves':
      return (
        <g className="pp-hair">
          <path
            d={`M${cx - 4} ${cy - 30} C${cx - 30} ${cy - 30} ${cx - 34} ${cy} ${cx - 30} ${cy + 30}
              C${cx - 36} ${cy + 52} ${cx - 26} ${cy + 70} ${cx - 34} ${cy + 92} q8 6 14 -2 q4 10 14 6 q4 -10 0 -22
              C${cx - 4} ${cy + 58} ${cx - 6} ${cy + 36} ${cx + 2} ${cy + 22} L${cx + 6} ${cy - 20} Z`}
            fill={g}
            {...st}
          />
          {[-22, -14, -6].map((d, i) => (
            <path key={i} d={`M${cx + d} ${cy - 10} q-6 30 ${-2 - i * 2} 56 q-6 16 ${2 - i} 30`} fill="none" stroke={s.hair.shade} strokeWidth={1} opacity={0.7} />
          ))}
          <path d={`M${cx - 26} ${cy + 10} q-4 26 0 52`} fill="none" stroke={s.hair.light} strokeWidth={1.4} opacity={0.6} />
        </g>
      );
    case 'high_bun':
      return (
        <g className="pp-hair">
          <ellipse cx={cx - 9} cy={cy - 32} rx={12} ry={10} fill={g} {...st} />
          <path d={`M${cx - 19} ${cy - 34} q10 -8 20 0 M${cx - 18} ${cy - 29} q9 6 18 -2`} fill="none" stroke={s.hair.shade} strokeWidth={1} />
          <path d={`M${cx - 21} ${cy - 4} C${cx - 26} ${cy - 24} ${cx - 10} ${cy - 30} ${cx} ${cy - 29} L${cx - 4} ${cy + 12} Z`} fill={g} {...st} />
        </g>
      );
    case 'slick_peak':
      return <path d={`M${cx - 22} ${cy + 6} C${cx - 26} ${cy - 22} ${cx - 8} ${cy - 31} ${cx + 4} ${cy - 30} L${cx - 4} ${cy + 16} Z`} fill={g} {...st} />;
    default:
      return (
        <path
          d={`M${cx - 22} ${cy + 10} C${cx - 28} ${cy - 18} ${cx - 12} ${cy - 34} ${cx + 4} ${cy - 32} L${cx - 2} ${cy + 18} q-8 4 -14 0 Z`}
          fill={g}
          {...st}
          className="pp-hair"
        />
      );
  }
}

function HairFront({ s, cx, cy, uid }: { s: PuppetStyle; cx: number; cy: number; uid: string }) {
  const g = `url(#${uid}-hair)`;
  const st = { stroke: INK, strokeWidth: 1.1, strokeLinejoin: 'round' as const };
  const strand = (d: string, c = s.hair.shade, w = 0.9, o = 0.8) => <path d={d} fill="none" stroke={c} strokeWidth={w} opacity={o} strokeLinecap="round" />;
  switch (s.hair.style) {
    case 'wavy_short':
      return (
        <g className="pp-hair">
          <path
            d={`M${cx - 21} ${cy + 2} C${cx - 25} ${cy - 22} ${cx - 8} ${cy - 34} ${cx + 8} ${cy - 30}
              C${cx + 22} ${cy - 28} ${cx + 26} ${cy - 16} ${cx + 21} ${cy - 6}
              q-3 -7 -8 -6 q2 5 -2 8 q-1 -8 -9 -9 q1 6 -4 9 q-2 -7 -8 -8 q0 7 -6 8 q-2 4 -2 12 Z`}
            fill={g}
            {...st}
          />
          {strand(`M${cx - 12} ${cy - 24} q8 -6 18 -2`, s.hair.light, 1.4, 0.7)}
          {strand(`M${cx - 4} ${cy - 20} q6 2 6 10`)}
          {strand(`M${cx + 6} ${cy - 22} q8 2 9 11`)}
          {strand(`M${cx - 16} ${cy - 14} q2 8 -2 14`)}
          <path d={`M${cx - 13} ${cy + 2} q-2 8 1 12 l2 -2 q-1 -5 1 -9 Z`} fill={s.hair.base} {...st} strokeWidth={0.8} />
        </g>
      );
    case 'slick_peak':
      return (
        <g className="pp-hair">
          <path
            d={`M${cx - 20} ${cy - 2} C${cx - 22} ${cy - 24} ${cx - 6} ${cy - 32} ${cx + 8} ${cy - 30}
              C${cx + 18} ${cy - 28} ${cx + 22} ${cy - 20} ${cx + 21} ${cy - 13}
              L${cx + 9} ${cy - 17} L${cx + 4} ${cy - 11} L${cx - 2} ${cy - 18} Q${cx - 12} ${cy - 16} ${cx - 14} ${cy - 2} Z`}
            fill={g}
            {...st}
          />
          {strand(`M${cx + 14} ${cy - 22} Q${cx} ${cy - 30} ${cx - 16} ${cy - 18}`, s.hair.light, 1.2, 0.8)}
          {strand(`M${cx + 6} ${cy - 18} Q${cx - 4} ${cy - 24} ${cx - 16} ${cy - 10}`)}
          <path d={`M${cx - 12} ${cy} l1 12 l3 -1 l-1 -11 Z`} fill={s.hair.base} {...st} strokeWidth={0.7} />
        </g>
      );
    case 'copper_waves':
      return (
        <g className="pp-hair">
          <path
            d={`M${cx - 22} ${cy + 8} C${cx - 26} ${cy - 22} ${cx - 6} ${cy - 34} ${cx + 10} ${cy - 30}
              C${cx + 24} ${cy - 26} ${cx + 26} ${cy - 10} ${cx + 22} ${cy + 2}
              Q${cx + 18} ${cy - 14} ${cx + 4} ${cy - 18} Q${cx - 6} ${cy - 10} ${cx - 14} ${cy - 4} Q${cx - 16} ${cy + 6} ${cx - 14} ${cy + 12} Z`}
            fill={g}
            {...st}
          />
          <path
            d={`M${cx + 20} ${cy - 2} C${cx + 26} ${cy + 14} ${cx + 18} ${cy + 26} ${cx + 24} ${cy + 40} q4 12 -2 22 q-4 -10 -10 -14 q6 -10 2 -22 Q${cx + 12} ${cy + 14} ${cx + 18} ${cy + 2} Z`}
            fill={g}
            {...st}
          />
          {strand(`M${cx - 10} ${cy - 24} q10 -6 22 0`, s.hair.light, 1.5, 0.75)}
          {strand(`M${cx + 18} ${cy + 6} q4 14 0 26 q-2 10 4 20`, s.hair.light, 1, 0.6)}
          {strand(`M${cx - 4} ${cy - 18} q-6 6 -8 16`)}
          {/* flower circlet */}
          {[
            [-14, -26],
            [-4, -31],
            [7, -31],
          ].map(([dx, dy], i) => (
            <g key={i} transform={`translate(${cx + dx} ${cy + dy})`}>
              {[0, 72, 144, 216, 288].map((r) => (
                <ellipse key={r} rx={2.1} ry={3.4} transform={`rotate(${r}) translate(0 -2.6)`} fill={i === 1 ? '#fff4e8' : '#f6b3c2'} stroke={INK} strokeWidth={0.45} />
              ))}
              <circle r={1.6} fill="#f2c94c" stroke={INK} strokeWidth={0.4} />
            </g>
          ))}
          <path d={`M${cx - 18} ${cy - 22} q2 -3 5 -1 M${cx + 13} ${cy - 30} q3 -2 5 1`} stroke="#5f9e5a" strokeWidth={1.4} fill="none" />
        </g>
      );
    case 'high_bun':
      return (
        <g className="pp-hair">
          <path
            d={`M${cx - 20} ${cy} C${cx - 22} ${cy - 24} ${cx - 4} ${cy - 31} ${cx + 9} ${cy - 29}
              C${cx + 20} ${cy - 27} ${cx + 23} ${cy - 18} ${cx + 21} ${cy - 11}
              Q${cx + 10} ${cy - 22} ${cx - 4} ${cy - 20} Q${cx - 13} ${cy - 16} ${cx - 15} ${cy} Z`}
            fill={g}
            {...st}
          />
          {strand(`M${cx + 16} ${cy - 22} Q${cx + 2} ${cy - 28} ${cx - 12} ${cy - 22}`, s.hair.light, 1.2, 0.8)}
          {strand(`M${cx + 18} ${cy - 12} q4 10 1 20 q-2 6 1 10`, s.hair.base, 1.2, 1)}
          {strand(`M${cx - 15} ${cy - 2} q-3 10 0 18`, s.hair.base, 1.2, 1)}
        </g>
      );
  }
}

function Head({ s, f, uid, turn }: { s: PuppetStyle; f: Face; uid: string; turn: number }) {
  const cx = 103;
  const cy = 66;
  const d = turn * 2.5;
  const nose = {
    straight: `M${cx + 17 + d} ${cy + 1} L${cx + 21.5 + d} ${cy + 10} Q${cx + 19 + d} ${cy + 12.5} ${cx + 15.5 + d} ${cy + 11.5}`,
    button: `M${cx + 17 + d} ${cy + 3} Q${cx + 21 + d} ${cy + 9} ${cx + 19.5 + d} ${cy + 11} Q${cx + 17.5 + d} ${cy + 12} ${cx + 15.5 + d} ${cy + 11}`,
    aquiline: `M${cx + 16 + d} ${cy - 1} Q${cx + 21 + d} ${cy + 3} ${cx + 22.5 + d} ${cy + 11} Q${cx + 19 + d} ${cy + 13} ${cx + 15.5 + d} ${cy + 11.5}`,
    fine: `M${cx + 17 + d} ${cy + 1} L${cx + 20.5 + d} ${cy + 10} Q${cx + 18.5 + d} ${cy + 12} ${cx + 16 + d} ${cy + 11}`,
  }[s.nose];
  const heavy = !s.feminine;
  return (
    <g>
      <path d={faceOutline(s, cx, cy)} fill={`url(#${uid}-skin)`} stroke={INK} strokeWidth={1.25} strokeLinejoin="round" />
      {/* cheek shadow & jaw shading */}
      <path d={`M${cx - 18} ${cy - 2} Q${cx - 14} ${cy + 16} ${cx + 2} ${cy + 24} Q${cx - 6} ${cy + 10} ${cx - 8} ${cy - 4} Z`} fill={s.skin.shade} opacity={0.35} />
      {/* ear */}
      <path d={`M${cx - 11} ${cy - 2} q-7 -2 -7 6 q0 8 7 8 q2 -6 0 -14 Z`} fill={`url(#${uid}-skin)`} stroke={INK} strokeWidth={1} />
      <path d={`M${cx - 13} ${cy + 1} q-3 3 0 7`} fill="none" stroke={s.skin.shade} strokeWidth={1} />
      {/* blush */}
      <ellipse cx={cx + 6 + d} cy={cy + 9} rx={5} ry={2.6} fill={s.skin.blush} opacity={f.blush * 0.55} />
      <ellipse cx={cx + 20 + d} cy={cy + 9} rx={2.4} ry={2} fill={s.skin.blush} opacity={f.blush * 0.45} />
      <g className="pp-blink">
        <Eye x={cx + 4 + d} y={cy + 1} w={10.5} h={4.6} f={f} iris={s.eyes} far={false} uid={uid} feminine={s.feminine} />
        <Eye x={cx + 17.6 + d} y={cy + 1} w={6.4} h={4.2} f={f} iris={s.eyes} far uid={uid} feminine={s.feminine} />
      </g>
      <Brow x={cx + 4 + d} y={cy - 6 - f.brow[2]} w={11} inner={f.brow[0]} outer={f.brow[1]} nearSide color={s.hair.shade} heavy={heavy} />
      <Brow x={cx + 17.8 + d} y={cy - 6 - f.brow[2]} w={6.5} inner={f.brow[0]} outer={f.brow[1]} nearSide={false} color={s.hair.shade} heavy={heavy} />
      <path d={nose} fill="none" stroke={INK} strokeWidth={1.05} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${cx + 15 + d} ${cy + 4} q2 4 1 7`} fill="none" stroke={s.skin.shade} strokeWidth={1.4} opacity={0.6} />
      <Mouth x={cx + 12.5 + d} y={cy + 17} f={f} lips={s.lips} feminine={s.feminine} />
      {f.tears && <path d={`M${cx + 1 + d} ${cy + 6} q-2 5 0 7 q2 -2 0 -7 Z`} fill="#bfe3f5" stroke="#6aa6c8" strokeWidth={0.5} className="pp-tear" />}
      {s.id === 'victor' && (
        <g>
          <circle cx={cx + 4 + d} cy={cy + 1} r={6.4} fill="none" stroke="#c9a227" strokeWidth={1.3} />
          <path d={`M${cx - 2 + d} ${cy + 4} q-6 14 -2 30`} fill="none" stroke="#c9a227" strokeWidth={0.6} />
        </g>
      )}
      <HairFront s={s} cx={cx} cy={cy} uid={uid} />
    </g>
  );
}

// ---------------------------------------------------------------------------
// Body
// ---------------------------------------------------------------------------

function torsoPath(s: PuppetStyle, drop: number) {
  const sw = s.shoulders;
  const w = s.waist;
  const ty = SHOULDER_Y + drop;
  const hy = HIP_Y + drop;
  return `M${100 - sw} ${ty + 6} Q${100 - sw} ${ty - 2} ${100 - sw + 8} ${ty - 3} L${100 + sw - 6} ${ty - 3} Q${100 + sw + 2} ${ty - 2} ${100 + sw} ${ty + 8}
    C${100 + sw - 2} ${ty + 30} ${100 + w + 3} ${hy - 40} ${100 + w} ${hy - 22} L${100 + w + 3} ${hy} L${100 - w - 2} ${hy}
    L${100 - w} ${hy - 22} C${100 - w - 3} ${hy - 40} ${100 - sw + 2} ${ty + 30} ${100 - sw} ${ty + 6} Z`;
}

function Garment({ s, uid, drop, pose }: { s: PuppetStyle; uid: string; drop: number; pose: Pose }) {
  const c = s.cloth;
  const sw = s.shoulders;
  const w = s.waist;
  const ty = SHOULDER_Y + drop;
  const hy = HIP_Y + drop;
  const cloth = `url(#${uid}-cloth)`;
  const st = { stroke: INK, strokeWidth: 1.2, strokeLinejoin: 'round' as const };
  switch (s.garment) {
    case 'tailcoat':
      return (
        <g>
          {/* coat tails behind */}
          <path d={`M${100 - w - 2} ${hy - 6} L${100 - w - 14} ${hy + 58} Q${100 - w - 4} ${hy + 64} ${100 - 4} ${hy + 50} L${100 - 2} ${hy - 4} Z`} fill={c.shade} {...st} />
          <path d={torsoPath(s, drop)} fill={cloth} {...st} />
          {/* waistcoat & shirt */}
          <path d={`M${100 + 2} ${ty - 2} L${100 + 14} ${ty - 2} L${100 + w + 2} ${hy - 4} L${100 + 6} ${hy + 2} Z`} fill={c.under} {...st} strokeWidth={0.9} />
          <path d={`M${100 + 8} ${ty + 30} V${hy - 4}`} stroke={c.underShade} strokeWidth={0.8} />
          {[ty + 34, ty + 46, ty + 58].map((y) => (
            <circle key={y} cx={100 + 10} cy={y} r={1.6} fill={c.trim} stroke={INK} strokeWidth={0.5} />
          ))}
          {/* lapel with gold trim */}
          <path d={`M${100 + 2} ${ty - 3} L${100 + 9} ${ty + 30} L${100 + 1} ${ty + 22} L${100 - 4} ${ty + 4} Z`} fill={c.shade} {...st} strokeWidth={0.9} />
          <path d={`M${100 + 2} ${ty - 2} L${100 + 9} ${ty + 30}`} stroke={c.trim} strokeWidth={1.6} />
          {/* embroidery along the front edge */}
          <path d={`M${100 + 4} ${ty + 34} q-6 6 0 12 q6 6 0 12 q-6 6 0 12`} fill="none" stroke={c.trim} strokeWidth={0.9} opacity={0.9} />
          <path d={`M${100 - sw + 6} ${ty + 6} q8 4 10 14`} fill="none" stroke={c.light} strokeWidth={1.4} opacity={0.6} />
          {/* cravat */}
          <path d={`M${100 + 1} ${ty - 6} q6 -2 10 0 q-2 6 -5 10 q-3 -4 -5 -10 Z`} fill="#fffdf6" {...st} strokeWidth={0.8} />
          <path d={`M${100 + 4} ${ty + 2} q2 8 0 14 q3 -2 5 0 q-2 -6 -1 -14 Z`} fill="#fffdf6" {...st} strokeWidth={0.8} />
        </g>
      );
    case 'frock_coat':
      return (
        <g>
          <path
            d={`M${100 - sw} ${ty + 6} Q${100 - sw} ${ty - 2} ${100 - sw + 8} ${ty - 3} L${100 + sw - 6} ${ty - 3} Q${100 + sw + 2} ${ty - 2} ${100 + sw} ${ty + 8}
              C${100 + sw - 2} ${ty + 30} ${100 + w + 3} ${hy - 40} ${100 + w} ${hy - 22} L${100 + w + 9} ${hy + 56} Q${100} ${hy + 64} ${100 - w - 12} ${hy + 56}
              L${100 - w} ${hy - 22} C${100 - w - 3} ${hy - 40} ${100 - sw + 2} ${ty + 30} ${100 - sw} ${ty + 6} Z`}
            fill={cloth}
            {...st}
          />
          <path d={`M${100 + 3} ${ty + 2} V${hy + 58}`} stroke={c.shade} strokeWidth={1.2} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <circle cx={100 - 3} cy={ty + 18 + i * 14} r={1.7} fill={c.trim} stroke={INK} strokeWidth={0.5} />
              <circle cx={100 + 9} cy={ty + 18 + i * 14} r={1.7} fill={c.trim} stroke={INK} strokeWidth={0.5} />
            </g>
          ))}
          {/* high standing collar */}
          <path d={`M${100 - 12} ${ty - 4} L${100 - 10} ${ty - 16} L${100 + 16} ${ty - 14} L${100 + 14} ${ty - 3} Z`} fill={c.shade} {...st} />
          <path d={`M${100 - 10} ${ty - 15} L${100 + 16} ${ty - 13}`} stroke={c.trim} strokeWidth={1.3} />
          <path d={`M${100 + 1} ${ty - 6} q5 3 10 0 l-2 10 q-3 2 -6 0 Z`} fill="#1a1416" {...st} strokeWidth={0.8} />
          <circle cx={100 + 6} cy={ty + 1} r={1.4} fill="#c4182b" />
          <path d={`M${100 - w - 4} ${hy + 6} q4 22 0 46 M${100 + w + 4} ${hy + 8} q2 22 4 44`} fill="none" stroke={c.shade} strokeWidth={1} />
          <path d={`M${100 + sw - 4} ${ty + 10} q-6 20 -6 46`} fill="none" stroke={c.light} strokeWidth={1.3} opacity={0.5} />
        </g>
      );
    case 'flower_gown':
    case 'scholar_gown': {
      const scholar = s.garment === 'scholar_gown';
      const kneel = pose === 'kneel_propose';
      const swirl = pose === 'dance' ? 14 : pose === 'flee' ? -10 : 0;
      const hemY = kneel ? GROUND - 2 : GROUND - 4;
      const flare = scholar ? 30 : 40;
      const skirt = `M${100 - w - 2} ${hy - 22} C${100 - w - 10} ${hy + 10} ${100 - flare - 6 + swirl} ${hemY - 50} ${100 - flare - 10 + swirl} ${hemY}
        Q${100 + swirl} ${hemY + 8} ${100 + flare + 10 + swirl} ${hemY - 2}
        C${100 + flare + 4 + swirl} ${hemY - 50} ${100 + w + 8} ${hy + 10} ${100 + w} ${hy - 22} Z`;
      return (
        <g>
          <g className="pp-skirt" style={{ transformOrigin: `100px ${hy - 22}px` }}>
            <path d={skirt} fill={cloth} {...st} />
            {/* folds */}
            {[-18, -4, 10, 22].map((dx, i) => (
              <path key={i} d={`M${100 + dx * 0.4} ${hy - 10} Q${100 + dx + swirl * 0.6} ${hemY - 40} ${100 + dx * 1.4 + swirl} ${hemY - 2}`} fill="none" stroke={c.shade} strokeWidth={1.1} opacity={0.7} />
            ))}
            <path d={`M${100 + flare - 6 + swirl} ${hemY - 30} q2 16 6 26`} fill="none" stroke={c.light} strokeWidth={1.6} opacity={0.55} />
            {/* hem */}
            <path d={`M${100 - flare - 10 + swirl} ${hemY} Q${100 + swirl} ${hemY + 8} ${100 + flare + 10 + swirl} ${hemY - 2} l1 -6 Q${100 + swirl} ${hemY} ${100 - flare - 9 + swirl} ${hemY - 6} Z`} fill={c.trim} {...st} strokeWidth={0.8} />
            {!scholar &&
              [-28, -12, 6, 22].map((dx, i) => (
                <g key={i} transform={`translate(${100 + dx + swirl} ${hemY - 16 - (i % 2) * 8})`}>
                  {[0, 72, 144, 216, 288].map((r) => (
                    <ellipse key={r} rx={1.8} ry={3} transform={`rotate(${r}) translate(0 -2.2)`} fill="#fff1e6" stroke={INK} strokeWidth={0.35} />
                  ))}
                  <circle r={1.2} fill="#f2c94c" />
                </g>
              ))}
            {scholar && <path d={`M${100 - 2} ${hy - 20} v${hemY - hy + 16}`} stroke={c.shade} strokeWidth={1} />}
          </g>
          <path d={torsoPath(s, drop)} fill={cloth} {...st} />
          {scholar ? (
            <g>
              <path d={`M${100 - 8} ${ty - 6} q10 8 22 0 l-2 8 q-9 6 -18 0 Z`} fill={c.trim} {...st} strokeWidth={0.8} />
              {[0, 1, 2, 3, 4].map((i) => (
                <circle key={i} cx={100 + 4} cy={ty + 8 + i * 10} r={1.3} fill={c.trim} stroke={INK} strokeWidth={0.4} />
              ))}
              <path d={`M${100 - w} ${hy - 22} H${100 + w}`} stroke="#c9a227" strokeWidth={2.2} />
              <path d={`M${100 + w - 4} ${hy - 22} q2 12 -2 22`} fill="none" stroke="#c9a227" strokeWidth={0.7} />
              <rect x={100 + w - 10} y={hy - 2} width={9} height={11} rx={1} fill="#7a1f2b" stroke={INK} strokeWidth={0.6} />
            </g>
          ) : (
            <g>
              <path d={`M${100 - sw + 6} ${ty + 2} Q${100} ${ty + 16} ${100 + sw - 4} ${ty + 2} Q${100} ${ty + 8} ${100 - sw + 6} ${ty + 2} Z`} fill={`url(#${uid}-skin)`} stroke={INK} strokeWidth={0.8} />
              <path d={`M${100 - sw + 6} ${ty + 3} Q${100} ${ty + 17} ${100 + sw - 4} ${ty + 3}`} fill="none" stroke={c.trim} strokeWidth={1.6} />
              <path d={`M${100 - w} ${hy - 22} Q${100} ${hy - 18} ${100 + w} ${hy - 22}`} fill="none" stroke={c.trim} strokeWidth={2} />
              <circle cx={100 + 2} cy={ty + 13} r={2.2} fill="#f6b3c2" stroke={INK} strokeWidth={0.4} />
            </g>
          )}
        </g>
      );
    }
  }
}

function LegGroup({ s, leg, near, drop, gown, uid }: { s: PuppetStyle; leg: Leg; near: boolean; drop: number; gown: boolean; uid: string }) {
  const hx = near ? 106 : 94;
  const hy = HIP_Y + drop;
  const fill = near ? `url(#${uid}-legs)` : s.legs.shade;
  const tr = 'pp-joint';
  return (
    <g className={tr} style={{ transform: `rotate(${leg.t}deg)`, transformOrigin: `${hx}px ${hy}px` }}>
      {!gown && <path d={limb(hx, hy - 4, hy + THIGH, 16, 12)} fill={fill} stroke={INK} strokeWidth={1.1} />}
      <g className={tr} style={{ transform: `rotate(${leg.s}deg)`, transformOrigin: `${hx}px ${hy + THIGH}px` }}>
        {!gown && <path d={limb(hx, hy + THIGH - 4, hy + THIGH + SHIN - 8, 12, 10)} fill={fill} stroke={INK} strokeWidth={1.1} />}
        {/* boot / slipper */}
        <path
          d={
            gown
              ? `M${hx - 4} ${hy + THIGH + SHIN - 6} q8 -2 13 3 q-6 3 -13 1 Z`
              : `M${hx - 6} ${hy + THIGH + SHIN - 22} L${hx + 5} ${hy + THIGH + SHIN - 22} L${hx + 6} ${hy + THIGH + SHIN - 6} q8 1 9 5 L${hx - 6} ${hy + THIGH + SHIN} Z`
          }
          fill={s.legs.boots}
          stroke={INK}
          strokeWidth={1}
          strokeLinejoin="round"
        />
        {!gown && <path d={`M${hx - 5} ${hy + THIGH + SHIN - 20} h10`} stroke="#c9a227" strokeWidth={0.8} opacity={0.7} />}
      </g>
    </g>
  );
}

function ArmGroup({ s, arm, near, drop, uid, holding }: { s: PuppetStyle; arm: Arm; near: boolean; drop: number; uid: string; holding: string | null }) {
  const sx = near ? 100 + s.shoulders - 4 : 100 - s.shoulders + 6;
  const sy = SHOULDER_Y + drop + 4;
  const gown = s.garment === 'flower_gown';
  const sleeve = near ? `url(#${uid}-cloth)` : s.cloth.shade;
  const skin = near ? `url(#${uid}-skin)` : s.skin.shade;
  return (
    <g className="pp-joint" style={{ transform: `rotate(${-arm.a}deg)`, transformOrigin: `${sx}px ${sy}px` }}>
      {gown ? (
        <g>
          <path d={limb(sx, sy + 6, sy + UPPER, 9, 8)} fill={skin} stroke={INK} strokeWidth={1} />
          <ellipse cx={sx} cy={sy + 4} rx={9} ry={8} fill={`url(#${uid}-cloth)`} stroke={INK} strokeWidth={1} />
          <path d={`M${sx - 7} ${sy + 9} q7 3 14 0`} fill="none" stroke={s.cloth.trim} strokeWidth={1.2} />
        </g>
      ) : (
        <path d={limb(sx, sy - 2, sy + UPPER, 14, 11)} fill={sleeve} stroke={INK} strokeWidth={1.1} />
      )}
      <g className="pp-joint" style={{ transform: `rotate(${-arm.b}deg)`, transformOrigin: `${sx}px ${sy + UPPER}px` }}>
        <path d={limb(sx, sy + UPPER - 4, sy + UPPER + FORE, gown ? 8 : 11, gown ? 6.5 : 9)} fill={gown ? skin : sleeve} stroke={INK} strokeWidth={1.1} />
        {!gown && <path d={`M${sx - 5.5} ${sy + UPPER + FORE - 6} h11 v6 h-11 Z`} fill={s.garment === 'scholar_gown' ? s.cloth.trim : s.cloth.trim} stroke={INK} strokeWidth={0.7} />}
        <HandShape x={sx} y={sy + UPPER + FORE} kind={arm.hand} skin={near ? s.skin.base : s.skin.shade} shade={s.skin.shade} />
        {holding && (
          <g transform={`translate(${sx - 14} ${sy + UPPER + FORE - 2})`}>
            <ObjectArt id={holding} size={holding === 'ring' ? 18 : 30} inline />
          </g>
        )}
      </g>
    </g>
  );
}

function CrossedArms({ s, drop }: { s: PuppetStyle; drop: number }) {
  const y = SHOULDER_Y + drop + 40;
  const sleeve = s.garment === 'flower_gown' ? s.skin.base : s.cloth.base;
  return (
    <g>
      <path d={`M${100 - s.shoulders + 4} ${y - 30} q-4 24 6 30 L${100 + s.shoulders - 2} ${y - 4} q4 6 -2 10 L${100 - 8} ${y + 8} q-14 -2 -16 -16 Z`} fill={sleeve} stroke={INK} strokeWidth={1.1} />
      <path d={`M${100 + s.shoulders - 4} ${y - 30} q6 22 -2 30 L${100 - s.shoulders + 6} ${y + 2} q-6 -4 0 -10 Z`} fill={s.cloth.shade} stroke={INK} strokeWidth={1.1} />
      <ellipse cx={100 + s.shoulders - 2} cy={y + 1} rx={4.5} ry={5} fill={s.skin.base} stroke={INK} strokeWidth={0.9} />
      <ellipse cx={100 - s.shoulders + 7} cy={y - 4} rx={4} ry={4.5} fill={s.skin.shade} stroke={INK} strokeWidth={0.9} />
    </g>
  );
}

// ---------------------------------------------------------------------------

export interface PuppetProps {
  id: string;
  emotion?: Emotion;
  pose?: Pose;
  facing?: 'left' | 'right';
  holding?: string | null;
  /** Rendered height in px. */
  height?: number;
  /** 'bust' crops to the upper body (cards, libraries). */
  crop?: 'full' | 'bust';
  title?: string;
  paint?: boolean;
}

/** Deterministic per-character timing offset so idle animations never move in lockstep. */
const seedOf = (id: string) => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 997, 7);

export const Puppet = memo(function Puppet({ id, emotion = 'neutral', pose = 'stand', facing = 'right', holding = null, height = 160, crop = 'full', title, paint = true }: PuppetProps) {
  const s = PUPPET_STYLES[id];
  const uid = useId().replace(/:/g, '');
  const p = POSES[pose];
  const f = FACES[emotion];
  const drop = p.drop;
  const shrug = p.shrug + (f.shrug ?? 0);
  const tilt = p.tilt + (f.tilt ?? 0) + s.bearing;
  const gown = s.garment === 'flower_gown' || s.garment === 'scholar_gown';
  const hy = HIP_Y + drop;
  const seed = seedOf(id);
  const view = crop === 'bust' ? `48 ${18 + drop} 112 120` : '0 0 200 320';
  const ratio = crop === 'bust' ? 120 / 112 : 320 / 200;
  const H = s.height;
  return (
    <svg
      viewBox={view}
      width={height / ratio}
      height={height}
      className={`puppet pose-${pose} emo-${emotion}`}
      role="img"
      aria-label={title}
      style={{ overflow: crop === 'bust' ? 'hidden' : 'visible', ['--pp-seed' as string]: `${(seed % 40) / 10}s` }}
    >
      <defs>
        <radialGradient id={`${uid}-skin`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor={s.skin.light} />
          <stop offset="55%" stopColor={s.skin.base} />
          <stop offset="100%" stopColor={s.skin.shade} />
        </radialGradient>
        <linearGradient id={`${uid}-cloth`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={s.cloth.light} />
          <stop offset="45%" stopColor={s.cloth.base} />
          <stop offset="100%" stopColor={s.cloth.shade} />
        </linearGradient>
        <linearGradient id={`${uid}-hair`} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor={s.hair.light} />
          <stop offset="40%" stopColor={s.hair.base} />
          <stop offset="100%" stopColor={s.hair.shade} />
        </linearGradient>
        <linearGradient id={`${uid}-legs`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={s.legs.base} />
          <stop offset="100%" stopColor={s.legs.shade} />
        </linearGradient>
      </defs>
      <g style={{ transform: `${facing === 'left' ? 'scale(-1,1)' : ''}`, transformOrigin: '100px 0px' }} data-paint={paint ? '1' : undefined}>
        <g style={{ transform: `scale(${H})`, transformOrigin: `100px ${GROUND}px` }}>
          <ellipse cx={100 + (pose === 'kneel_propose' ? 4 : 0)} cy={GROUND - 1} rx={gown ? 50 : 34} ry={5} fill="#000" opacity={0.22} />
          <g className="pp-body" style={{ ['--pp-delay' as string]: `${(seed % 17) / 10}s` }}>
            <LegGroup s={s} leg={p.legs[1]} near={false} drop={drop} gown={gown} uid={uid} />
            <LegGroup s={s} leg={p.legs[0]} near drop={drop} gown={gown} uid={uid} />
            <g className="pp-joint pp-torso" style={{ transform: `rotate(${p.lean}deg)`, transformOrigin: `100px ${hy}px` }}>
              <g style={{ transform: `rotate(${tilt}deg)`, transformOrigin: `100px ${NECK_Y + drop}px` }} className="pp-joint">
                <g style={{ transform: `translateY(${drop - shrug * 0.4}px)` }}>
                  <HairBack s={s} cx={103} cy={66} uid={uid} />
                </g>
              </g>
              {!p.crossed && <ArmGroup s={s} arm={p.far} near={false} drop={drop - shrug} uid={uid} holding={pose === 'wed' ? holding : null} />}
              <Garment s={s} uid={uid} drop={drop} pose={pose} />
              {/* neck */}
              <path d={`M${96} ${NECK_Y - 14 + drop} L${95} ${SHOULDER_Y + drop - 1} Q100 ${SHOULDER_Y + drop + 3} ${108} ${SHOULDER_Y + drop - 2} L${107} ${NECK_Y - 14 + drop} Z`} fill={`url(#${uid}-skin)`} stroke={INK} strokeWidth={1} />
              <path d={`M${96} ${NECK_Y - 12 + drop} q6 6 11 2`} fill="none" stroke={s.skin.shade} strokeWidth={2} opacity={0.6} />
              <g className="pp-joint pp-head" style={{ transform: `translateY(${drop - shrug * 0.4}px) rotate(${tilt}deg)`, transformOrigin: `100px ${NECK_Y}px` }}>
                <Head s={s} f={f} uid={uid} turn={p.turn} />
              </g>
              {p.crossed ? (
                <CrossedArms s={s} drop={drop - shrug} />
              ) : (
                <ArmGroup s={s} arm={p.near} near drop={drop - shrug} uid={uid} holding={pose === 'wed' ? null : holding} />
              )}
              {p.glow && <circle cx={150} cy={130 + drop} r={16} fill="url(#tt-magic-glow)" className="pp-cast" />}
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
});
