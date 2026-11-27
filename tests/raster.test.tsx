import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../src/data/characters';
import { allCharacterDeliverables, bodyOf, layoutOf } from '../src/art/production';
import { POSES } from '../src/art/puppet/Puppet';
import { RasterPuppet } from '../src/art/raster/RasterPuppet';
import type { RasterRig } from '../src/art/raster/rig';

const run = (script: string, ...args: string[]) => execFileSync('npx', ['vite-node', script, ...args], { encoding: 'utf8', stdio: 'pipe' });

describe('production package covers all 30 characters', () => {
  it('every character has a body type, a parts layout and model sheet / parts / faces deliverables', () => {
    const d = allCharacterDeliverables();
    for (const c of CHARACTERS) {
      expect(['trousered', 'gowned']).toContain(bodyOf(c.id));
      expect(layoutOf(c.id).length).toBeGreaterThan(5);
      for (const kind of ['model_sheet', 'body_parts', 'faces']) expect(d.some((x) => x.subject === c.id && x.kind === kind), `${c.id} ${kind}`).toBe(true);
    }
    expect(new Set(d.map((x) => x.file)).size).toBe(d.length);
  });
});

describe('import → rig → render', () => {
  const src = mkdtempSync(join(tmpdir(), 'tt-src-'));
  const out = mkdtempSync(join(tmpdir(), 'tt-out-'));
  let rig: RasterRig;
  it('imports a delivery (chroma key, trimming, pivots, WebP, rig.json)', () => {
    run('scripts/fake-delivery.ts', 'rose', src);
    const log = run('scripts/import-art.ts', `--src=${src}`, `--out=${out}`);
    expect(log).toContain('✓ rose');
    rig = JSON.parse(readFileSync(join(out, 'characters/rose/rig.json'), 'utf8'));
    expect(rig.body).toBe('gowned');
    expect(Object.keys(rig.faces)).toHaveLength(12);
    for (const p of ['torso', 'upper_arm', 'forearm', 'skirt_stand', 'hand_open', 'hair_back']) expect(rig.parts[p], p).toBeDefined();
    // trimmed: the torso layer is smaller than its 512×512 box, and its neck pivot is at the top centre
    expect(rig.parts.torso.w).toBeLessThan(512);
    expect(Math.abs(rig.parts.torso.pivots.neck[0] - rig.parts.torso.w / 2)).toBeLessThan(3);
    // faces: the neck pivot is the lowest opaque point
    expect(rig.faces.joy.neck[1]).toBeGreaterThan(rig.faces.joy.h - 8);
    expect(existsSync(join(out, 'characters/rose/faces/joy.webp'))).toBe(true);
  }, 60000);
  it('keeps calibration across re-imports', () => {
    const p = join(out, 'characters/rose/rig.json');
    const edited = { ...rig, calibration: { ...rig.calibration, head: { scale: 1.2, dx: 5, dy: -3 } } };
    writeFileSync(p, JSON.stringify(edited));
    run('scripts/import-art.ts', `--src=${src}`, `--out=${out}`);
    expect(JSON.parse(readFileSync(p, 'utf8')).calibration.head.scale).toBe(1.2);
  }, 60000);
  it('renders every pose and emotion from the same pose data as the vector rig', () => {
    const resolve = (f: string) => `/fake/${f}`;
    const marks = new Set<string>();
    for (const pose of Object.keys(POSES) as (keyof typeof POSES)[]) {
      const m = renderToStaticMarkup(<RasterPuppet rig={rig} pose={pose} emotion="joy" resolve={resolve} />);
      expect(m).toContain('/fake/parts/torso.webp');
      expect(m).toContain('/fake/faces/joy.webp');
      marks.add(m);
    }
    expect(marks.size).toBe(Object.keys(POSES).length);
    expect(renderToStaticMarkup(<RasterPuppet rig={rig} pose="kneel_propose" resolve={resolve} />)).toContain('skirt_kneel');
    expect(renderToStaticMarkup(<RasterPuppet rig={rig} pose="dance" resolve={resolve} />)).toContain('skirt_flare');
  });
});
