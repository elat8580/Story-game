/** Dev tool: report redundant panels / characters in reference solutions. Usage: npx vite-node scripts/redundant.ts A05 … */
import { DB } from '../src/data/world';
import { LEVELS_BY_ID } from '../src/data/levels';
import { simulate } from '../src/engine/simulate';
import { isWin } from '../src/engine/conditions';
for (const id of process.argv.slice(2)) {
  const l = LEVELS_BY_ID[id];
  const w = (b: typeof l.solutions[0]) => isWin({ sim: simulate(l, b, DB), level: l });
  l.solutions.forEach((sol, si) => {
    const out: string[] = [];
    sol.forEach((_, i) => w(sol.filter((__, j) => j !== i)) && out.push(`panel ${i + 1} removable`));
    if (w(sol.map((p, i) => (i === sol.length - 1 ? { ...p, scene: null } : p)))) out.push('final scene not needed');
    const used = [...new Set(sol.flatMap((p) => p.slots.filter((s): s is string => !!s && l.cast.includes(s))))];
    if (used.every((who) => w(sol.map((p) => ({ ...p, slots: p.slots.filter((s) => s !== who) }))))) out.push('no essential character');
    if (out.length) console.log(`${id} sol${si + 1}: ${out.join(', ')}`);
  });
}
