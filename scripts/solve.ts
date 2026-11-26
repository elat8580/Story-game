/**
 * Dev tool: exhaustive search for the shortest solutions of a level
 * (piece sets per panel are unordered combinations in cast order).
 * Usage: npx vite-node scripts/solve.ts S06 [maxPanels=2]
 */
import { DB } from '../src/data/world';
import { LEVELS_BY_ID } from '../src/data/levels';
import { simulate } from '../src/engine/simulate';
import { isWin } from '../src/engine/conditions';
import type { Board, Panel } from '../src/engine/types';

const [id, maxArg] = process.argv.slice(2);
const level = LEVELS_BY_ID[id];
if (!level) throw new Error(`unknown level ${id}`);
const max = Number(maxArg ?? 2);
const pool = [...level.cast, ...level.items];
const combos: string[][] = [];
const rec = (start: number, cur: string[]) => {
  if (cur.length) combos.push(cur);
  if (cur.length === level.slotsPerPanel) return;
  for (let i = start; i < pool.length; i++) rec(i + 1, [...cur, pool[i]]);
};
rec(0, []);
const panels: Panel[] = level.scenes.flatMap((scene) => combos.filter((c) => c.some((x) => level.cast.includes(x))).map((slots) => ({ scene, slots })));
console.log(`${level.id}: ${panels.length} panel options`);
const found: Board[] = [];
const show = (b: Board) => b.map((p) => `${p.scene}[${p.slots.join(',')}]`).join(' → ');
for (let depth = 1; depth <= max && !found.length; depth++) {
  const walk = (b: Board) => {
    if (b.length === depth) {
      if (isWin({ sim: simulate(level, b, DB), level })) found.push(b);
      return;
    }
    for (const p of panels) {
      walk([...b, p]);
      if (found.length >= 12) return;
    }
  };
  walk([]);
  if (found.length) console.log(`shortest = ${depth} panels:\n  ` + found.map(show).join('\n  '));
}
if (!found.length) console.log(`no solution within ${max} panels`);
