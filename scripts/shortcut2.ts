/** Exhaustive check: does a 2-panel winning story exist? Prints the first one. Usage: npx vite-node scripts/shortcut2.ts ID… */
import { DB } from '../src/data/world';
import { LEVELS_BY_ID } from '../src/data/levels';
import { simulate } from '../src/engine/simulate';
import { isWin } from '../src/engine/conditions';
import type { Panel } from '../src/engine/types';
for (const id of process.argv.slice(2)) {
  const l = LEVELS_BY_ID[id];
  const pool = [...l.cast, ...l.items];
  const combos: string[][] = [];
  const rec = (s: number, c: string[]) => { if (c.length) combos.push(c); if (c.length === l.slotsPerPanel) return; for (let i = s; i < pool.length; i++) rec(i + 1, [...c, pool[i]]); };
  rec(0, []);
  const opts: Panel[] = l.scenes.flatMap((scene) => combos.filter((c) => c.some((x) => l.cast.includes(x))).map((slots) => ({ scene, slots })));
  let found = '';
  const t0 = Date.now();
  outer: for (const a of opts) for (const b of opts) if (isWin({ sim: simulate(l, [a, b], DB), level: l })) { found = `${a.scene}[${a.slots}] → ${b.scene}[${b.slots}]`; break outer; }
  console.log(`${id} par ${l.parPanels}: ${found ? 'SHORTCUT ' + found : 'no 2-panel story'} (${opts.length} options, ${Math.round((Date.now() - t0) / 1000)} s)`);
}
