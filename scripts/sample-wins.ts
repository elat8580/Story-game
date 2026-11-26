import { DB } from '../src/data/world';
import { LEVELS_BY_ID } from '../src/data/levels';
import { simulate } from '../src/engine/simulate';
import { isWin } from '../src/engine/conditions';
import type { Panel } from '../src/engine/types';
const [id, nArg] = process.argv.slice(2);
const level = LEVELS_BY_ID[id];
const pool = [...level.cast, ...level.items];
const combos: string[][] = [];
const rec = (s: number, c: string[]) => { if (c.length) combos.push(c); if (c.length === level.slotsPerPanel) return; for (let i = s; i < pool.length; i++) rec(i + 1, [...c, pool[i]]); };
rec(0, []);
const opts: Panel[] = level.scenes.flatMap((scene) => combos.filter((c) => c.some((x) => level.cast.includes(x))).map((slots) => ({ scene, slots })));
let shown = 0; const per = new Map<string, number>();
for (const a of opts) for (const b of opts) {
  const sim = simulate(level, [a, b], DB);
  if (!isWin({ sim, level })) continue;
  const k = `${a.scene}→${b.scene}`; per.set(k, (per.get(k) ?? 0) + 1);
  if (shown++ < Number(nArg ?? 6)) console.log(`${a.scene}[${a.slots}] → ${b.scene}[${b.slots}] :: ` + sim.final.events.filter((e) => !e.quiet).map((e) => `${e.type}(${e.actor}${e.target ? '>' + e.target : ''})`).join(' '));
}
console.log([...per].sort((x, y) => y[1] - x[1]).slice(0, 12).map(([k, v]) => `${k}:${v}`).join('  '));
