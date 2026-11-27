/**
 * Character art facade. Priority: painted raster rig (pose sprite + face layer
 * from the manifest) → rigged vector puppet → legacy procedural portrait.
 */
import { memo } from 'react';
import type { Emotion } from '../engine/types';
import type { Pose } from '../story/staging';
import { DB } from '../data/world';
import { Portrait } from '../ui/art/Portrait';
import { Puppet } from './puppet/Puppet';
import { hasPuppet } from './puppet/styles';
import { rasterUrl } from './registry';
import { RIGS } from './manifest';
import { useApp } from '../store/appStore';
import { REWARDS } from '../game/rewards';

export interface CharacterArtProps {
  id: string;
  emotion?: Emotion;
  pose?: Pose;
  facing?: 'left' | 'right';
  holding?: string | null;
  crop?: 'full' | 'bust';
  /** px height; omit to fill the parent's height. */
  height?: number;
  title?: string;
  paint?: boolean;
}

export const characterTier = (id: string): 'raster' | 'rig' | 'legacy' =>
  rasterUrl('characters', id, 'pose_stand') ? 'raster' : hasPuppet(id) ? 'rig' : 'legacy';

/** Alternative looks unlocked in the Collection are applied to every art tier. */
export const CharacterArt = memo(function CharacterArt(p: CharacterArtProps) {
  const skin = useApp((s) => s.save.cosmetics.skins[p.id]);
  const filter = skin ? REWARDS.find((r) => r.id === skin)?.filter : undefined;
  if (!filter) return <CharacterArtInner {...p} />;
  return (
    <div className="skinned" style={{ filter, height: '100%', display: 'inline-flex', justifyContent: 'center' }}>
      <CharacterArtInner {...p} />
    </div>
  );
});

const CharacterArtInner = memo(function CharacterArtInner(p: CharacterArtProps) {
  const { id, emotion = 'neutral', pose = 'stand', facing = 'right', crop = 'full', height, title } = p;
  const tier = characterTier(id);
  if (tier === 'raster') {
    const body = rasterUrl('characters', id, `pose_${pose}`) ?? rasterUrl('characters', id, 'pose_stand')!;
    const face = rasterUrl('characters', id, `face_${emotion}`) ?? rasterUrl('characters', id, 'face_neutral');
    const rig = RIGS.find((r) => r.id === id)!;
    return (
      <div className={`raster-char ${facing}`} style={{ height: height ?? '100%', aspectRatio: '1024 / 1536' }} role="img" aria-label={title}>
        <img src={body} alt="" loading="lazy" decoding="async" />
        {face && (
          <img
            src={face}
            alt=""
            loading="lazy"
            decoding="async"
            className="raster-face"
            style={{ left: `${(rig.pivots.neck[0] / 1024) * 100 - 25}%`, top: `${(rig.pivots.neck[1] / 1536) * 100 - 30}%`, width: '50%' }}
          />
        )}
      </div>
    );
  }
  if (tier === 'rig') {
    return (
      <div className="rig-char" style={{ height: height ?? '100%', aspectRatio: crop === 'bust' ? '112 / 120' : '200 / 320' }}>
        <Puppet {...p} height={height ?? 320} />
      </div>
    );
  }
  const def = DB.characters[id];
  return (
    <div className="legacy-char" style={{ height: height ?? '100%', aspectRatio: '100 / 140' }}>
      <Portrait def={def} emotion={emotion} size={100} title={title} />
    </div>
  );
});
