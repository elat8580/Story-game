/**
 * Scene facade with explicit render layers:
 * background → environment (mid) → characters/objects (children) → foreground → lighting → particles.
 * Raster layers from the manifest win over the vector paintings.
 */
import { memo, type ReactNode } from 'react';
import { DB } from '../../data/world';
import type { SceneMood } from '../../story/visualState';
import { SceneArt } from '../../ui/art/SceneArt';
import { rasterUrl } from '../registry';
import { SLICE_SCENES } from './SliceScenes';
import { Particles } from './Particles';

export const sceneTier = (id: string): 'raster' | 'painted' | 'legacy' =>
  rasterUrl('scenes', id, 'back') ? 'raster' : id in SLICE_SCENES ? 'painted' : 'legacy';

const Layer = ({ children, className }: { children: ReactNode; className: string }) => (
  <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" className={`layer ${className}`} aria-hidden>
    {children}
  </svg>
);

export const SceneStage = memo(function SceneStage({
  sceneId,
  mood = 'none',
  children,
  particles = true,
  thumb = false,
  crowd = false,
}: {
  sceneId: string;
  mood?: SceneMood;
  children?: ReactNode;
  particles?: boolean;
  thumb?: boolean;
  crowd?: boolean;
}) {
  const tier = sceneTier(sceneId);
  const scene = DB.scenes[sceneId];
  const r = (part: string) => rasterUrl('scenes', sceneId, part);
  const Painted = SLICE_SCENES[sceneId];
  return (
    <div className={`stage mood-${mood} tier-${tier} ${thumb ? 'thumb' : ''}`}>
      <div className="stage-scenery">
        {tier === 'raster' && (
          <>
            <img className="layer" src={r('back')!} alt="" loading="lazy" decoding="async" />
            {r('mid') && <img className="layer" src={r('mid')!} alt="" loading="lazy" decoding="async" />}
          </>
        )}
        {tier === 'painted' && (
          <>
            <Layer className="layer-back">{Painted.back()}</Layer>
            <Layer className="layer-mid">{Painted.mid()}</Layer>
          </>
        )}
        {tier === 'legacy' && scene && <SceneArt scene={scene} className="layer layer-back" />}
      </div>
      {children && <div className={`stage-actors ${crowd ? 'crowd' : ''}`}>{children}</div>}
      {tier === 'raster' && r('front') && <img className="layer layer-front" src={r('front')!} alt="" loading="lazy" />}
      {tier === 'painted' && !thumb && <Layer className="layer-front">{Painted.front()}</Layer>}
      {tier === 'raster' && mood !== 'none' && r(`light_${mood}`) && <img className="layer layer-light-img" src={r(`light_${mood}`)!} alt="" />}
      <div className="stage-light" />
      {particles && !thumb && <Particles mood={mood} />}
    </div>
  );
});
