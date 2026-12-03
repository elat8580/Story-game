/** The 33 delivered character sets (30 classic + Little Red, the Wolf, the Hunter) load as raster art in the game. */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { CHARACTERS } from '../src/data/characters';
import { GRIMOIRE_CHARACTERS } from '../src/data/grimoireCharacters';
import { IMPORTED_RIGS, layerUrl } from '../src/art/raster/rig';
import { characterTier } from '../src/art/characters';
import { RasterPuppet } from '../src/art/raster/RasterPuppet';
import { FACE_CELLS } from '../src/art/production';
import { POSES } from '../src/story/staging';

const CAST = [...CHARACTERS, ...GRIMOIRE_CHARACTERS].map((c) => c.id);

describe('33 delivered character rigs', () => {
  it('every character of the game has a raster rig and is drawn with it', () => {
    expect(Object.keys(IMPORTED_RIGS).sort()).toEqual([...CAST].sort());
    for (const id of CAST) expect(characterTier(id), id).toBe('raster');
  });
  it('every layer and all 12 faces resolve to a bundled file', () => {
    for (const id of CAST) {
      const r = IMPORTED_RIGS[id];
      expect(Object.keys(r.faces).sort()).toEqual([...FACE_CELLS].sort());
      for (const f of [...Object.values(r.parts), ...Object.values(r.faces)]) expect(layerUrl(id, f.file), `${id}/${f.file}`).toBeTruthy();
    }
  });
  it('every rig renders every story pose without broken transforms', () => {
    for (const id of CAST)
      for (const pose of POSES) {
        const html = renderToStaticMarkup(createElement(RasterPuppet, { rig: IMPORTED_RIGS[id], pose, resolve: (f: string) => layerUrl(id, f) }));
        expect(html, `${id} ${pose}`).not.toMatch(/NaN|Infinity/);
      }
  });
});
