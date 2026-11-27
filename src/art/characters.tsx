/**
 * Character art facade. Priority: imported painted raster rig (rig.json +
 * layers, see scripts/import-art.ts) → rigged vector puppet → legacy portrait.
 * Every tier uses the same poses, so the story engine and staging never change.
 */
import { memo } from 'react';
import type { Emotion } from '../engine/types';
import type { Pose } from '../story/staging';
import { DB } from '../data/world';
import { Portrait } from '../ui/art/Portrait';
import { Puppet } from './puppet/Puppet';
import { hasPuppet } from './puppet/styles';
import { hasRasterRig, IMPORTED_RIGS, useRigEdits } from './raster/rig';
import { RasterPuppet } from './raster/RasterPuppet';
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

export const characterTier = (id: string): 'raster' | 'rig' | 'legacy' => (hasRasterRig(id) ? 'raster' : hasPuppet(id) ? 'rig' : 'legacy');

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
  const edit = useRigEdits((s) => s.edits[id]);
  if (tier === 'raster') {
    const rig = edit ? { ...IMPORTED_RIGS[id], calibration: edit } : IMPORTED_RIGS[id];
    return (
      <div className="raster-char" style={{ height: height ?? '100%', aspectRatio: crop === 'bust' ? '600 / 680' : '1024 / 1536' }}>
        <RasterPuppet rig={rig} emotion={emotion} pose={pose} facing={facing} holding={p.holding} crop={crop} title={title} />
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
