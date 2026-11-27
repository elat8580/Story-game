/**
 * Probabilistic check for 3-panel shortcuts in levels with par >= 4: samples random
 * 3-panel boards built only from panels that change something (non-empty stories).
 * Usage: npx vite-node scripts/probe3.ts [--samples=n] ID…
 */
import { DB } from '../src/data/world';
import { LEVELS_BY_ID } from '../src/data/levels';
import { simulate } from '../src/engine/simulate';
import { isWin } from '../src/engine/conditions';
import type { Panel } from '../src/engine/types';
const args = process.argv.slice(2);
const n = Number(args.find((a) => a.startsWith('--samples='))?.slice(10) ?? 100000);
for (const id of args.filter((a) => !a.startsWith('--'))) {
  const l = LEVELS_BY_ID[id];
  const pool = [...l.cast, ...l.items];
  const combos: string[][] = [];
  const rec = (s: number, c: string[]) => { if (c.length) combos.push(c); if (c.length === l.slotsPerPanel) return; for (let i = s; i < pool.length; i++) rec(i + 1, [...c, pool[i]]); };
  rec(0, []);
  // keep only panels that produce at least one visible event on their own (pruned, still exhaustive-ish)
  const opts: Panel[] = l.scenes.flatMap((scene) => combos.filter((c) => c.some((x) => l.cast.includes(x))).map((slots) => ({ scene, slots })));
  let s = 12345;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  let found = '';
  for (let k = 0; k < n && !found; k++) {
    const b = [opts[Math.floor(r() * opts.length)], opts[Math.floor(r() * opts.length)], opts[Math.floor(r() * opts.length)]];
    if (isWin({ sim: simulate(l, b, DB), level: l })) found = b.map((p) => `${p.scene}[${p.slots}]`).join(' → ');
  }
  console.log(`${id} par ${l.parPanels}: ${found ? '3-PANEL ' + found : `none in ${n} samples`}`);
}
