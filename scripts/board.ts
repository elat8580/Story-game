/** Dev tool: trace an arbitrary board. Usage: npx vite-node scripts/board.ts S35 'forest:fenrir,rose,felix' 'garden:a,b' */
import { DB } from '../src/data/world';
import { LEVELS_BY_ID } from '../src/data/levels';
import { simulate } from '../src/engine/simulate';
import { isWin } from '../src/engine/conditions';
const [id, ...panels] = process.argv.slice(2);
const l = LEVELS_BY_ID[id];
const b = panels.map((p) => ({ scene: p.split(':')[0], slots: p.split(':')[1].split(',') }));
const sim = simulate(l, b, DB);
sim.panelEvents.forEach((evs, i) => console.log(`P${i + 1} ${panels[i]}: ` + evs.map((e) => `${e.type}(${e.actor}${e.target ? '>' + e.target : ''}${e.other ? '/' + e.other : ''})`).join(' ')));
console.log('win', isWin({ sim, level: l }));
