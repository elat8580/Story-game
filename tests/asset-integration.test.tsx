import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/levels';
import { DB } from '../src/data/world';
import { isWin } from '../src/engine/conditions';
import { simulate } from '../src/engine/simulate';
import { IMPORTED_RIGS, type RasterRig } from '../src/art/raster/rig';
import { characterTier } from '../src/art/characters';
import { PanelView } from '../src/ui/components/PanelView';
import { visibleEvents } from '../src/story/narrate';

const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

/**
 * Painted assets arrive gradually. These tests prove that adding them never
 * touches game logic and never breaks a level.
 */
describe('incremental raster assets', () => {
  it('the story engine does not depend on any art, UI or audio code', () => {
    for (const f of walk('src/engine')) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).not.toMatch(/from '\.\.\/(\.\.\/)?(art|ui|audio|assets)\//);
      expect(src, f).not.toMatch(/from 'react/);
    }
  });

  it('with raster rigs for some characters, every panel of every reference story still renders and still wins', () => {
    const src = mkdtempSync(join(tmpdir(), 'tt-src-'));
    const out = mkdtempSync(join(tmpdir(), 'tt-out-'));
    for (const id of ['adrian', 'rose']) execFileSync('npx', ['vite-node', 'scripts/fake-delivery.ts', id, src], { stdio: 'pipe' });
    execFileSync('npx', ['vite-node', 'scripts/import-art.ts', `--src=${src}`, `--out=${out}`], { stdio: 'pipe' });
    const before = LEVELS.map((l) => l.solutions.map((s) => isWin({ sim: simulate(l, s, DB), level: l })));
    const saved = { adrian: IMPORTED_RIGS.adrian, rose: IMPORTED_RIGS.rose };
    const victorTier = characterTier('victor');
    for (const id of ['adrian', 'rose']) IMPORTED_RIGS[id] = JSON.parse(readFileSync(join(out, `characters/${id}/rig.json`), 'utf8')) as RasterRig;
    try {
      expect(characterTier('adrian')).toBe('raster');
      expect(characterTier('victor')).toBe(victorTier); // unrelated delivered art remains unchanged
      let rasterPanels = 0;
      for (const l of LEVELS) {
        const sol = l.solutions[0];
        const sim = simulate(l, sol, DB);
        sol.forEach((p, i) => {
          const m = renderToStaticMarkup(
            <PanelView index={i} panel={p} state={sim.snapshots[i] ?? null} events={visibleEvents(sim.panelEvents[i] ?? [])} allEvents={sim.panelEvents[i] ?? []} />,
          );
          if (m.includes('raster-puppet')) rasterPanels++;
        });
      }
      expect(rasterPanels).toBeGreaterThan(40);
      const after = LEVELS.map((l) => l.solutions.map((s) => isWin({ sim: simulate(l, s, DB), level: l })));
      expect(after).toEqual(before);
    } finally {
      for (const id of ['adrian', 'rose'] as const) {
        if (saved[id]) IMPORTED_RIGS[id] = saved[id];
        else delete IMPORTED_RIGS[id];
      }
    }
  }, 120000);
});
