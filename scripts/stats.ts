/** Dev tool: content statistics. Usage: npx vite-node scripts/stats.ts */
import { DB, SCENES, ITEMS } from '../src/data/world';
import { LEVELS } from '../src/data/levels';
import { CHARACTERS } from '../src/data/characters';
const used = new Set(LEVELS.flatMap((l) => l.scenes));
console.log(`levels ${LEVELS.length} | scenes ${SCENES.length} (used ${used.size}) | items ${ITEMS.length} | characters ${CHARACTERS.length}`);
const castUsed = new Set(LEVELS.flatMap((l) => l.cast));
console.log('characters never used:', CHARACTERS.filter((c) => !castUsed.has(c.id)).map((c) => c.id).join(', ') || '—');
console.log('scenes never used:', SCENES.filter((s) => !used.has(s.id)).map((s) => s.id).join(', ') || '—');
for (const ch of [...new Set(LEVELS.map((l) => l.chapter))]) {
  const ls = LEVELS.filter((l) => l.chapter === ch);
  console.log(`ch${ch}: panels ${ls.map((l) => l.panels).join('/')} par ${ls.map((l) => l.parPanels).join('/')} diff ${ls.map((l) => l.difficulty).join('/')}`);
}
void DB;
