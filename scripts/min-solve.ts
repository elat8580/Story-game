/** Usage: npx vite-node scripts/min-solve.ts S32 S35 … [--budget=400000] — see min-solve-lib.ts. */
import { LEVELS_BY_ID } from '../src/data/levels';
import { minSolve } from './min-solve-lib';

const budget = Number(process.argv.find((a) => a.startsWith('--budget='))?.split('=')[1] ?? 400000);
for (const id of process.argv.slice(2).filter((a) => !a.startsWith('--') && LEVELS_BY_ID[a])) {
  const r = minSolve(LEVELS_BY_ID[id], undefined, budget);
  console.log(JSON.stringify({ id, options: r.options, exhaustiveNoSolutionUpTo: r.provenNoneUpTo, minimum: r.found ? r.found.length : null, story: r.found?.map((p) => [p.scene, ...p.slots].join(' ')), sims: r.sims }));
}
