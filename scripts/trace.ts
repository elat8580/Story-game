/** Dev tool: print the story of a reference solution. Usage: npx vite-node scripts/trace.ts S12 [solutionIndex|counter:N] */
import { DB } from '../src/data/world';
import { LEVELS_BY_ID } from '../src/data/levels';
import { simulate } from '../src/engine/simulate';
import { isWin } from '../src/engine/conditions';
const [id, which = '0'] = process.argv.slice(2);
const l = LEVELS_BY_ID[id];
const b = which.startsWith('counter:') ? l.counterexamples[Number(which.slice(8))] : l.solutions[Number(which)];
const sim = simulate(l, b, DB);
sim.panelEvents.forEach((evs, i) => console.log(`P${i + 1} ${b[i]?.scene}[${b[i]?.slots.join(',')}]: ` + evs.map((e) => `${e.type}(${e.actor}${e.target ? '>' + e.target : ''}${e.other ? '/' + e.other : ''})`).join(' ')));
console.log('ruler', sim.final.ruler, 'objects', JSON.stringify(sim.final.objects), 'win', isWin({ sim, level: l }));
console.log(Object.values(sim.final.chars).map((c) => `${c.id}:${c.role}:${c.emotion}${c.flags.length ? '[' + c.flags.join(',') + ']' : ''}`).join(' '));
