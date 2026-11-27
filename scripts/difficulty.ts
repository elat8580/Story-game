/**
 * Difficulty audit (production polish). For every level it measures:
 *  - shortest winning story (exhaustive 1-panel, time-boxed exhaustive 2-panel, else the verified par),
 *  - how many 1- and 2-panel winning stories exist (explored space),
 *  - chance that a random board wins (Monte-Carlo "button mashing"),
 *  - meaningful decisions in the par solution (essential pieces, scene choices that matter, order sensitivity),
 *  - reasoning depth (distinct story events and rule modules the par story relies on),
 *  - similarity to the closest other level (goal structure + scenes + cast).
 * Writes JSON per shard to tmp-difficulty/; scripts/difficulty-report.ts turns them into docs/DIFFICULTY_AUDIT.md.
 * Usage: npx vite-node scripts/difficulty.ts [--shard=i/n] [--budget=ms] [--samples=n] [ids…]
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { DB } from '../src/data/world';
import { LEVELS } from '../src/data/levels';
import { simulate } from '../src/engine/simulate';
import { isWin, walkCondition } from '../src/engine/conditions';
import type { Board, LevelDef, Panel } from '../src/engine/types';

const args = process.argv.slice(2);
const get = (k: string, d: string) => args.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const [si, sn] = get('shard', '0/1').split('/').map(Number);
const budget = Number(get('budget', '6000'));
const samples = Number(get('samples', '3000'));
const only = args.filter((a) => !a.startsWith('--'));
const levels = (only.length ? LEVELS.filter((l) => only.includes(l.id)) : LEVELS).filter((_, i) => i % sn === si);

const wins = (l: LevelDef, b: Board) => isWin({ sim: simulate(l, b, DB), level: l });
function options(l: LevelDef): Panel[] {
  const pool = [...l.cast, ...l.items];
  const combos: string[][] = [];
  const rec = (s: number, c: string[]) => {
    if (c.length) combos.push(c);
    if (c.length === l.slotsPerPanel) return;
    for (let i = s; i < pool.length; i++) rec(i + 1, [...c, pool[i]]);
  };
  rec(0, []);
  return l.scenes.flatMap((scene) => combos.filter((c) => c.some((x) => l.cast.includes(x))).map((slots) => ({ scene, slots })));
}
/** Deterministic PRNG so the audit is reproducible. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

export interface Metrics {
  id: string; mode: string; chapter: number; index: number; difficulty: number; panels: number; par: number;
  options: number; one: number; two: number; twoPartial: boolean; shortest: number;
  randomWinPct: number; decisions: number; essentialPieces: number; scenesThatMatter: number; orderMatters: boolean;
  eventTypes: number; modules: string[]; constraints: number; goalWords: number;
}

const MODULE_OF: Record<string, string> = {};
// event type → rule module (approximation from the emitting file) for "mechanics involved"
import { readdirSync, readFileSync } from 'node:fs';
for (const f of readdirSync('src/engine/rules')) for (const m of readFileSync(`src/engine/rules/${f}`, 'utf8').matchAll(/emit\('(\w+)'/g)) MODULE_OF[m[1]] ??= f.replace('.ts', '');

const en = JSON.parse(readFileSync('src/i18n/locales/en.json', 'utf8')) as Record<string, string>;
const out: Metrics[] = [];
for (const l of levels) {
  const t0 = Date.now();
  const opts = options(l);
  let one = 0;
  for (const p of opts) if (wins(l, [p])) one++;
  let two = 0;
  let twoPartial = false;
  if (l.parPanels >= 2) {
    const start = Date.now();
    outer: for (const a of opts) {
      for (const b of opts) if (wins(l, [a, b])) two++;
      if (Date.now() - start > budget) {
        twoPartial = true;
        break outer;
      }
    }
  }
  const shortest = one ? 1 : two ? 2 : l.parPanels;
  // Monte-Carlo random boards
  const r = rng(l.id.split('').reduce((h, c) => h * 31 + c.charCodeAt(0), 7));
  const pool = [...l.cast, ...l.items];
  let rw = 0;
  for (let k = 0; k < samples; k++) {
    const n = 1 + Math.floor(r() * l.panels);
    const b: Board = [];
    for (let i = 0; i < n; i++) {
      const m = 1 + Math.floor(r() * l.slotsPerPanel);
      const slots: string[] = [];
      while (slots.length < m) {
        const x = pool[Math.floor(r() * pool.length)];
        if (!slots.includes(x)) slots.push(x);
      }
      b.push({ scene: l.scenes[Math.floor(r() * l.scenes.length)], slots });
    }
    if (wins(l, b)) rw++;
  }
  // Decisions in the shortest reference solution
  const sol = l.solutions.reduce((a, b) => (b.length < a.length ? b : a));
  let essentialPieces = 0;
  let scenesThatMatter = 0;
  sol.forEach((p, i) => {
    for (const s of p.slots) if (s && !wins(l, sol.map((q, j) => (j === i ? { ...q, slots: q.slots.filter((x) => x !== s) } : q)))) essentialPieces++;
    const alt = l.scenes.filter((x) => x !== p.scene);
    const stillWin = alt.filter((x) => wins(l, sol.map((q, j) => (j === i ? { ...q, scene: x } : q)))).length;
    if (alt.length && stillWin / alt.length < 0.5) scenesThatMatter++;
  });
  const orderMatters = sol.length > 1 && !wins(l, [...sol].reverse());
  const sim = simulate(l, sol, DB);
  const types = new Set(sim.final.events.filter((e) => !e.quiet).map((e) => e.type));
  const modules = [...new Set([...types].map((t) => MODULE_OF[t]).filter(Boolean))].sort();
  let conds = 0;
  walkCondition(l.win, () => conds++);
  out.push({
    id: l.id, mode: l.mode, chapter: l.chapter, index: l.index, difficulty: l.difficulty, panels: l.panels, par: l.parPanels,
    options: opts.length, one, two, twoPartial, shortest,
    randomWinPct: Math.round((rw / samples) * 10000) / 100,
    decisions: essentialPieces + scenesThatMatter + (orderMatters ? sol.length - 1 : 0),
    essentialPieces, scenesThatMatter, orderMatters,
    eventTypes: types.size, modules, constraints: l.constraints?.length ?? 0,
    goalWords: (en[`level.${l.id}.goal`] ?? '').split(/\s+/).length,
  });
  console.log(`${l.id} done in ${Date.now() - t0} ms`);
}
mkdirSync('tmp-difficulty', { recursive: true });
writeFileSync(`tmp-difficulty/shard-${si}.json`, JSON.stringify(out, null, 1));
