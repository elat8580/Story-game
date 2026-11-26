/**
 * Level authoring helper: runs every reference solution and counterexample of
 * the given levels, prints the story of anything that behaves unexpectedly and
 * (optionally) searches for winning stories shorter than par.
 * Usage: npx vite-node scripts/check.ts D01 D02 … [--solve=2] [--trace]
 */
import { DB } from '../src/data/world';
import { LEVELS_BY_ID } from '../src/data/levels';
import { simulate } from '../src/engine/simulate';
import { brokenConstraints, explainFailure, isWin } from '../src/engine/conditions';
import { validateLevel } from '../src/engine/validator';
import { LOCALES } from '../src/i18n';
import type { Board, LevelDef, Panel } from '../src/engine/types';

const args = process.argv.slice(2);
const solveDepth = Number(args.find((a) => a.startsWith('--solve='))?.slice(8) ?? 0);
const traceAll = args.includes('--trace');
const ids = args.filter((a) => !a.startsWith('--'));

const story = (level: LevelDef, b: Board) => {
  const sim = simulate(level, b, DB);
  return sim.panelEvents
    .map((evs, i) => `  P${i + 1} ${b[i]?.scene}[${b[i]?.slots.join(',')}]: ${evs.filter((e) => !e.quiet).map((e) => `${e.type}(${e.actor}${e.target ? '>' + e.target : ''}${e.other ? '/' + e.other : ''})`).join(' ')}`)
    .join('\n');
};

function options(level: LevelDef): Panel[] {
  const pool = [...level.cast, ...level.items];
  const combos: string[][] = [];
  const rec = (start: number, cur: string[]) => {
    if (cur.length) combos.push(cur);
    if (cur.length === level.slotsPerPanel) return;
    for (let i = start; i < pool.length; i++) rec(i + 1, [...cur, pool[i]]);
  };
  rec(0, []);
  return level.scenes.flatMap((scene) => combos.filter((c) => c.some((x) => level.cast.includes(x))).map((slots) => ({ scene, slots })));
}

for (const id of ids) {
  const level = LEVELS_BY_ID[id];
  if (!level) {
    console.log(`${id}: unknown`);
    continue;
  }
  const issues = validateLevel(level, DB, { ...(args.includes('--locales') && { locales: LOCALES }), checkPar: true }).filter((i) => i.severity === 'error');
  console.log(`\n=== ${id} (par ${level.parPanels}) ${issues.length ? '✗ ' + issues.map((i) => i.message).join(' | ') : '✓ valid'}`);
  level.solutions.forEach((s, i) => {
    const sim = simulate(level, s, DB);
    const ok = isWin({ sim, level });
    if (!ok || traceAll) {
      const why = explainFailure(level.win, { sim, level });
      console.log(` solution ${i + 1}: ${ok ? 'wins' : 'FAILS'} ${why ?? ''} ${brokenConstraints({ sim, level }).length ? 'constraints ' + brokenConstraints({ sim, level }) : ''}\n${story(level, s)}`);
    }
  });
  level.counterexamples.forEach((s, i) => {
    const ok = isWin({ sim: simulate(level, s, DB), level });
    if (ok || traceAll) console.log(` counter ${i + 1}: ${ok ? 'WINS (!)' : 'fails'}\n${story(level, s)}`);
  });
  if (solveDepth) {
    const opts = options(level);
    const found: Board[] = [];
    for (let d = 1; d <= solveDepth && !found.length; d++) {
      const walk = (b: Board) => {
        if (found.length >= 5) return;
        if (b.length === d) {
          if (isWin({ sim: simulate(level, b, DB), level })) found.push(b);
          return;
        }
        for (const p of opts) walk([...b, p]);
      };
      walk([]);
      if (found.length) console.log(` shortest ${d}: ` + found.map((b) => b.map((p) => `${p.scene}[${p.slots}]`).join(' → ')).join('\n            '));
    }
    if (!found.length) console.log(` no story within ${solveDepth} panels (${opts.length} options)`);
  }
}
