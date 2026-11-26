/** Which poses / emotions / held items can actually occur in a level? Exhaustive over 1- and 2-panel boards.
 *  Usage: npx vite-node scripts/s05-coverage.ts S05 */
import { DB } from '../src/data/world';
import { LEVELS_BY_ID } from '../src/data/levels';
import { simulate } from '../src/engine/simulate';
import { stagePanel } from '../src/story/staging';
import type { Panel } from '../src/engine/types';

const id = process.argv[2] ?? 'S05';
const l = LEVELS_BY_ID[id];
const pool = [...l.cast, ...l.items];
const combos: string[][] = [];
const rec = (start: number, cur: string[]) => {
  if (cur.length) combos.push(cur);
  if (cur.length === l.slotsPerPanel) return;
  for (let i = start; i < pool.length; i++) rec(i + 1, [...cur, pool[i]]);
};
rec(0, []);
const panels: Panel[] = l.scenes.flatMap((scene) => combos.filter((c) => c.some((x) => l.cast.includes(x))).map((slots) => ({ scene, slots })));
const poses: Record<string, Map<string, number>> = {};
const emos: Record<string, Set<string>> = {};
const holds = new Set<string>();
const moods = new Map<string, Set<string>>();
let boards = 0;
const visit = (b: Panel[]) => {
  boards++;
  const sim = simulate(l, b, DB);
  const i = b.length - 1;
  const p = b[i];
  const st = stagePanel(p.slots.filter((s) => DB.characters[s]) as string[], p.slots.filter((s) => DB.items[s]) as string[], sim.panelEvents[i], sim.snapshots[i], p.scene);
  for (const s of st) {
    (poses[s.id] ??= new Map()).set(s.pose, (poses[s.id].get(s.pose) ?? 0) + 1);
    (emos[s.id] ??= new Set()).add(sim.snapshots[i].chars[s.id].emotion);
    if (s.holding) holds.add(`${s.id}:${s.holding}:${s.pose}`);
  }
};
for (const a of panels) {
  visit([a]);
  for (const b of panels) visit([a, b]);
}
console.log(`${id}: ${boards} boards`);
for (const c of l.cast) console.log(`${c}: poses [${[...(poses[c]?.keys() ?? [])].join(', ')}] | emotions [${[...(emos[c] ?? [])].join(', ')}]`);
console.log('held:', [...holds].join(' '));
