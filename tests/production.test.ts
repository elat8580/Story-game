import { describe, expect, it } from 'vitest';
import { BODY_GOWNED, BODY_TROUSERED, FACE_CELLS, FACE_GRID, POSE_CATALOGUE, S05_CHARACTERS, S05_COVERAGE, S05_SCENES, SIZES, productionEstimate, s05Deliverables } from '../src/art/production';
import { LEVELS_BY_ID } from '../src/data/levels';
import { POSES } from '../src/story/staging';
import { EMOTIONS } from '../src/art/manifest';

const allowed = Object.values(SIZES).map(([w, h]) => `${w}x${h}`);

describe('S05 production manifest', () => {
  const D = s05Deliverables();
  it('covers every character, scene and item of S05', () => {
    const l = LEVELS_BY_ID.S05;
    expect(S05_CHARACTERS.map((c) => c.id).sort()).toEqual([...l.cast].sort());
    expect(S05_SCENES.map((s) => s.id).sort()).toEqual([...l.scenes].sort());
    for (const it of l.items) expect(D.some((d) => d.file === `${it}.png`)).toBe(true);
    for (const c of l.cast) for (const k of ['body_parts', 'faces', 'model_sheet']) expect(D.some((d) => d.file === `${c}_${k}.png`)).toBe(true);
  });
  it('uses only sizes the image generator supports, unique file names', () => {
    for (const d of D) expect(allowed).toContain(`${d.width}x${d.height}`);
    expect(new Set(D.map((d) => `${d.dir}/${d.file}`)).size).toBe(D.length);
  });
  it('part boxes lie inside their sheet and never overlap', () => {
    for (const layout of [BODY_TROUSERED, BODY_GOWNED]) {
      for (const r of layout) {
        expect(r.x + r.w).toBeLessThanOrEqual(1024);
        expect(r.y + r.h).toBeLessThanOrEqual(1536);
      }
      for (let i = 0; i < layout.length; i++)
        for (let j = i + 1; j < layout.length; j++) {
          const a = layout[i], b = layout[j];
          const overlap = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
          expect(overlap, `${a.name} / ${b.name}`).toBe(false);
        }
    }
    expect(FACE_GRID.cols * FACE_GRID.cellW).toBeLessThanOrEqual(1536);
    expect(FACE_GRID.rows * FACE_GRID.cellH).toBeLessThanOrEqual(1024);
  });
  it('faces sheet holds all 11 emotions + blink; every pose is described', () => {
    for (const e of EMOTIONS) expect(FACE_CELLS).toContain(e);
    expect(FACE_CELLS).toContain('blink');
    for (const p of POSES) expect(POSE_CATALOGUE[p]).toBeDefined();
    for (const p of S05_COVERAGE.poses) expect(POSES).toContain(p);
  });
  it('modular pipeline needs far fewer images than one painting per pose/emotion', () => {
    const e = productionEstimate();
    expect(D.length).toBeLessThan(40);
    expect(e.modularGenerations).toBeLessThan(e.oldTotal / 5);
  });
});
