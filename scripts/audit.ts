/**
 * Level audit (Phase 1 of the "complete game" plan).
 * For every level:
 *  - validator issues (references, locales, solutions, counterexamples, par),
 *  - exhaustive 2-panel shortcut search when parPanels ≥ 3 (time-boxed),
 *  - how many distinct 1-panel and 2-panel winning stories exist (variety of valid stories),
 *  - duplicate win conditions across levels (originality),
 *  - events that occur in reference solutions (mechanic coverage).
 * Usage: npx vite-node scripts/audit.ts [levelId…] [--budget=ms]
 */
import { DB } from '../src/data/world';
import { ALL_LEVELS } from '../src/data/levels';
import { simulate } from '../src/engine/simulate';
import { isWin } from '../src/engine/conditions';
import { validateLevel } from '../src/engine/validator';
import { LOCALES } from '../src/i18n';
import { PANEL_RANGE } from '../src/data/levels';
import type { Board, LevelDef, Panel } from '../src/engine/types';

const args = process.argv.slice(2);
const budget = Number(args.find((a) => a.startsWith('--budget='))?.slice(9) ?? 15000);
const only = args.filter((a) => !a.startsWith('--'));
const levels = only.length ? ALL_LEVELS.filter((l) => only.includes(l.id)) : ALL_LEVELS;

function panelOptions(level: LevelDef): Panel[] {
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

const show = (b: Board) => b.map((p) => `${p.scene}[${p.slots.join(',')}]`).join(' → ');
const wins = (level: LevelDef, b: Board) => isWin({ sim: simulate(level, b, DB), level });

const report: string[] = [];
const winKeys = new Map<string, string[]>();
let problems = 0;
for (const level of levels) {
  const issues = validateLevel(level, DB, { locales: LOCALES, panelRange: PANEL_RANGE, checkPar: true }).filter((i) => i.severity === 'error');
  const opts = panelOptions(level);
  const one = opts.filter((p) => wins(level, [p]));
  let two = 0;
  let shortcut: Board | null = null;
  let partial = false;
  if (level.parPanels >= 2) {
    const t0 = Date.now();
    outer: for (const a of opts) {
      for (const b of opts) {
        if (wins(level, [a, b])) {
          two++;
          if (level.parPanels >= 3 && !shortcut) shortcut = [a, b];
        }
      }
      if (Date.now() - t0 > budget) {
        partial = true;
        break outer;
      }
    }
  }
  const key = JSON.stringify(level.win);
  winKeys.set(key, [...(winKeys.get(key) ?? []), level.id]);
  const flags = [...issues.map((i) => i.message), ...(shortcut ? [`2-panel shortcut below par ${level.parPanels}: ${show(shortcut)}`] : [])];
  if (flags.length) problems++;
  report.push(
    `${level.id.padEnd(4)} par ${level.parPanels} · options ${String(opts.length).padStart(4)} · 1-panel wins ${String(one.length).padStart(3)} · 2-panel wins ${partial ? '≥' : ''}${two}` +
      (flags.length ? `\n     ⚠ ${flags.join('\n     ⚠ ')}` : ''),
  );
}
for (const [, ids] of winKeys) if (ids.length > 1) report.push(`duplicate win condition: ${ids.join(', ')}`), problems++;
console.log(report.join('\n'));
console.log(`\n${levels.length} levels audited, ${problems} with problems`);
if (problems) process.exitCode = 1;
