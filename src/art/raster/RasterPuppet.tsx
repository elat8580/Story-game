import { safePose } from '../specialRigs';
import { DragonPuppet } from './DragonPuppet';
/**
 * Raster rig renderer: assembles imported painted layers (torso, arms, hands,
 * legs or skirt, face per emotion, back hair, cape) into a posed character.
 * Uses exactly the same pose data as the vector puppet, so engine-driven
 * staging works unchanged — the art is just swapped underneath.
 * Coordinates are the production rig space (1024 × 1536, feet at y = 1500).
 */
import { memo, type ReactNode } from 'react';
import type { Emotion } from '../../engine/types';
import type { Pose } from '../../story/staging';
import { RIG_BONES, RIG_SPACE } from '../production';
import { POSES, type Arm, type Leg } from '../puppet/Puppet';
import { ObjectArt } from '../objects';
import { RIGS } from '../manifest';
import { layerUrl, type RasterPart, type RasterRig } from './rig';

/** Vector-rig units → raster pixels (the vector puppet is 320 units tall). */
const U = RIG_SPACE.height / 320;
const bone = (name: string) => RIG_BONES.find((b) => b.bone === name)!.at as [number, number];
const HIP = bone('hip');
const HIP_NEAR = bone('hip.near');
const HIP_FAR = bone('hip.far');
type P = [number, number];
const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];

const HAND_PART: Record<string, string> = { open: 'hand_open', fist: 'hand_fist', point: 'hand_point', hold: 'hand_hold', heart: 'hand_open' };

export interface RasterPuppetProps {
  rig: RasterRig;
  emotion?: Emotion;
  pose?: Pose;
  facing?: 'left' | 'right';
  holding?: string | null;
  crop?: 'full' | 'bust';
  height?: number;
  title?: string;
  /** Dev Pivot screen: draw pivot markers. */
  showPivots?: boolean;
  /** Resolve a layer file to a URL (default: the bundled asset registry). */
  resolve?: (file: string) => string | null;
}

export const RasterPuppet = memo(function RasterPuppet({ rig, emotion = 'neutral', pose = 'stand', facing = 'right', holding = null, crop = 'full', height, title, showPivots, resolve = (f) => layerUrl(rig.id, f) }: RasterPuppetProps) {
  if(rig.id==='ember') return <DragonPuppet rig={rig} emotion={emotion} pose={pose} facing={facing} crop={crop} height={height} title={title} resolve={resolve} />;
  pose = safePose(rig.id, pose);
  const p = POSES[pose];
  const cal = rig.calibration;
  const drop = p.drop * U;
  const hip: P = [HIP[0], HIP[1] + drop];
  const marks: P[] = [];

  /** Place a part so that its pivot `at` lands on point `pt`. */
  const layer = (name: string, at: string, pt: P, extra?: { className?: string; dim?: boolean }): { node: ReactNode; origin: P; part: RasterPart; s: number } | null => {
    const part = rig.parts[name];
    const url = part && resolve(part.file);
    if (!part || !url) return null;
    const c = cal.parts[name] ?? {};
    const pv = part.pivots[at] ?? [part.w / 2, 0];
    const s = c.scale ?? 1;
    const x = pt[0] - pv[0] * s + (c.dx ?? 0);
    const y = pt[1] - pv[1] * s + (c.dy ?? 0);
    if (showPivots) marks.push(pt);
    return {
      origin: [x, y],
      part,
      s,
      node: (
        <image
          key={`${name}-${at}`}
          href={url}
          x={x}
          y={y}
          width={part.w * s}
          height={part.h * s}
          className={extra?.className}
          style={extra?.dim ? { filter: 'brightness(0.8) saturate(0.9)' } : undefined}
          transform={c.rot ? `rotate(${c.rot} ${pt[0]} ${pt[1]})` : undefined}
        />
      ),
    };
  };
  /** Where another pivot of a placed part ends up. */
  const pivotOf = (l: { origin: P; part: RasterPart; s: number } | null, name: string, fallback: P): P => {
    if (!l || !l.part.pivots[name]) return fallback;
    const s = l.s;
    return [l.origin[0] + l.part.pivots[name][0] * s, l.origin[1] + l.part.pivots[name][1] * s];
  };

  const anchorName = rig.body === 'trousered' ? 'hip' : 'waist';
  const torso = rig.parts.torso;
  const anchor = torso?.pivots[anchorName] ?? [0, 0];
  const rel = (k: string, d: P): P => (torso?.pivots[k] ? add(hip, sub(torso.pivots[k], anchor)) : add(hip, d));
  const neck = rel('neck', [0, -410]);
  const shNear = rel('shoulder_near', [128, -370]);
  const shFar = rel('shoulder_far', [-112, -370]);

  const arm = (a: Arm, sh: P, far: boolean, withItem: string | null) => {
    const up = layer('upper_arm', 'shoulder', sh, { dim: far });
    const elbow = pivotOf(up, 'elbow', add(sh, [0, 210]));
    const fore = layer('forearm', 'elbow', elbow, { dim: far });
    const wrist = pivotOf(fore, 'wrist', add(elbow, [0, 190]));
    const hand = layer(HAND_PART[a.hand] ?? 'hand_open', 'wrist', wrist, { dim: far });
    const grip = pivotOf(hand, 'grip', add(wrist, [0, 80]));
    return (
      <g className="pp-joint" style={{ transform: `rotate(${-a.a}deg)`, transformOrigin: `${sh[0]}px ${sh[1]}px` }}>
        {up?.node}
        <g className="pp-joint" style={{ transform: `rotate(${-a.b}deg)`, transformOrigin: `${elbow[0]}px ${elbow[1]}px` }}>
          {fore?.node}
          {hand?.node}
          {withItem && (
            <g transform={`translate(${grip[0] - 70} ${grip[1] - 70}) scale(5.8)`}>
              <ObjectArt id={withItem} size={24} inline />
            </g>
          )}
        </g>
      </g>
    );
  };
  const leg = (l: Leg, at: P, far: boolean) => {
    const pt: P = [at[0], at[1] + drop];
    const thigh = layer('thigh', 'hip', pt, { dim: far });
    const knee = pivotOf(thigh, 'knee', add(pt, [0, 280]));
    const shin = layer('shin', 'knee', knee, { dim: far });
    const paw = layer('hind_paw','hock',pivotOf(shin,'hock',add(knee,[0,270])),{dim:far});
    return (
      <g className="pp-joint" style={{ transform: `rotate(${l.t}deg)`, transformOrigin: `${pt[0]}px ${pt[1]}px` }}>
        {thigh?.node}
        <g className="pp-joint" style={{ transform: `rotate(${l.s}deg)`, transformOrigin: `${knee[0]}px ${knee[1]}px` }}>
          {shin?.node}
          {paw?.node}
        </g>
      </g>
    );
  };

  const face = rig.faces[emotion] ?? rig.faces.neutral;
  const blink = rig.faces.blink;
  const hs = cal.head.scale;
  const headAt: P = [neck[0] + cal.head.dx, neck[1] + cal.head.dy];
  const tilt = p.tilt;
  const faceImg = (f: typeof face, className?: string) => {
    const url = f && resolve(f.file);
    return url ? <image href={url} x={headAt[0] - f.neck[0] * hs} y={headAt[1] - f.neck[1] * hs} width={f.w * hs} height={f.h * hs} className={className} /> : null;
  };
  const crown: P = face ? [headAt[0], headAt[1] - face.neck[1] * hs + 30] : add(headAt, [0, -280]);
  const hair = layer('hair_back', 'crown', crown);
  const cape = layer('cape_back', 'neck', neck);
  const tail = layer('tail','root',hip);
  const wingRoot=add(neck,[-20,110]);
  const wingFar=layer('wing_far','root',wingRoot,{dim:true});
  const wingNear=layer('wing_near','root',wingRoot);
  const wingAngle=['cast','protect','celebrate'].includes(pose)?-28:pose==='flee'?-14:8;
  const braid=layer('braid_front','crown',add(headAt,[55,-80]));
  const joint=(node:ReactNode,at:P,angle:number)=><g className="pp-joint" style={{transform:`rotate(${angle}deg)`,transformOrigin:`${at[0]}px ${at[1]}px`}}>{node}</g>;

  const torsoLayer = layer('torso', anchorName, hip);
  const accessory = torso?.pivots.anchor ? layer('accessory', 'anchor', rel('anchor', [0, 0])) : layer('accessory', 'anchor', add(neck, [60, 140]));
  const skirtName = rig.body === 'gowned' ? (pose === 'kneel_propose' ? 'skirt_kneel' : pose === 'dance' || pose === 'flee' ? 'skirt_flare' : 'skirt_stand') : null;
  const skirt = skirtName ? layer(skirtName, 'waist', rig.parts[skirtName] ? rel('waist', [0, 0]) : hip) ?? layer('skirt_stand', 'waist', rel('waist', [0, 0])) : null;
  const near = p.crossed ? { a: 62, b: 118, hand: 'fist' as const } : p.near;
  const farArm = p.crossed ? { a: 48, b: 124, hand: 'fist' as const } : p.far;
  const scale = cal.scale * (RIGS.find((r) => r.id === rig.id)?.scale ?? 1);
  const view = crop === 'bust' ? `${neck[0] - 300} ${neck[1] - 360} 600 680` : `0 0 ${RIG_SPACE.width} ${RIG_SPACE.height}`;
  const [, , vw, vh] = view.split(' ').map(Number);

  return (
    <svg
      viewBox={view}
      width={height ? (height * vw) / vh : undefined}
      height={height ?? '100%'}
      className={`raster-puppet pose-${pose} emo-${emotion}`}
      role="img"
      aria-label={title}
      style={{ overflow: crop === 'bust' ? 'hidden' : 'visible' }}
    >
      <g style={{ transform: facing === 'left' ? 'scale(-1,1)' : undefined, transformOrigin: `${RIG_SPACE.width / 2}px 0px` }}>
        <g style={{ transform: `scale(${scale})`, transformOrigin: `${RIG_SPACE.ground[0]}px ${RIG_SPACE.ground[1]}px` }}>
          <ellipse cx={RIG_SPACE.ground[0]} cy={RIG_SPACE.ground[1] - 4} rx={rig.body === 'gowned' ? 250 : 170} ry={24} fill="#000" opacity={0.22} />
          <g className="pp-body">
            {tail && joint(tail.node,hip,pose==='kneel_propose'?48:pose==='cower'?25:pose==='flee'?-18:pose==='argue'?12:0)}
            {rig.id!=='redhood' && cape?.node}
            {rig.body === 'trousered' && leg(p.legs[1], HIP_FAR, true)}
            {rig.body === 'trousered' && leg(p.legs[0], HIP_NEAR, false)}
            {skirt?.node}
            <g className="pp-joint pp-torso" style={{ transform: `rotate(${p.lean}deg)`, transformOrigin: `${hip[0]}px ${hip[1]}px` }}>
              <g className="pp-joint" style={{ transform: `rotate(${tilt}deg)`, transformOrigin: `${headAt[0]}px ${headAt[1]}px` }}>
                {hair?.node}
              </g>
              {wingFar && joint(wingFar.node,wingRoot,-wingAngle)}
              {rig.id==='redhood' && cape?.node}
              {wingNear && joint(wingNear.node,wingRoot,wingAngle)}
              {arm(farArm, shFar, true, pose === 'wed' ? holding : null)}
              {torsoLayer?.node}
              {accessory?.node}
              <g className="pp-joint pp-head" style={{ transform: `rotate(${tilt}deg)`, transformOrigin: `${headAt[0]}px ${headAt[1]}px` }}>
                {faceImg(face)}
                {braid?.node}
                {blink && emotion !== 'sadness' && faceImg(blink, 'rr-blink')}
              </g>
              {arm(near, shNear, false, pose === 'wed' ? null : holding)}
            </g>
          </g>
          {showPivots && marks.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill="#ff2d8a" stroke="#fff" strokeWidth={3} />)}
        </g>
      </g>
    </svg>
  );
});
