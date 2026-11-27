/**
 * Turns tmp-difficulty/shard-*.json (scripts/difficulty.ts) into docs/DIFFICULTY_AUDIT.md
 * and prints suggested difficulty ratings. Usage: npx vite-node scripts/difficulty-report.ts [--apply]
 *
 * Difficulty index (documented in the report):
 *   raw = 1.0·shortest + 0.35·decisions + 1.2·rarity + 0.25·rule modules + 0.15·event types + 0.4·board rules
 *   rarity = −log10(random-win probability), capped at 4 (a random board almost never wins)
 * then mapped to 1–5 by quintiles over all 130 levels.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { LEVELS } from '../src/data/levels';
import { walkCondition } from '../src/engine/conditions';
import type { LevelDef } from '../src/engine/types';
import type { Metrics } from './difficulty';

const rows: Metrics[] = readdirSync('tmp-difficulty')
  .filter((f) => f.startsWith('shard-'))
  .flatMap((f) => JSON.parse(readFileSync(`tmp-difficulty/${f}`, 'utf8')) as Metrics[]);
const byId = Object.fromEntries(rows.map((r) => [r.id, r]));
const en = JSON.parse(readFileSync('src/i18n/locales/en.json', 'utf8')) as Record<string, string>;

const rarity = (pct: number) => Math.min(4, -Math.log10(Math.max(pct, 0.005) / 100));
const raw = (r: Metrics) => 1.0 * r.shortest + 0.35 * r.decisions + 1.2 * rarity(r.randomWinPct) + 0.25 * r.modules.length + 0.15 * r.eventTypes + 0.4 * r.constraints;
const sorted = [...rows].map(raw).sort((a, b) => a - b);
const q = (k: number) => sorted[Math.floor((sorted.length - 1) * k)];
const cuts = [q(0.2), q(0.4), q(0.6), q(0.8)];
const index = (r: Metrics) => 1 + cuts.filter((c) => raw(r) > c).length;

/** Structural fingerprint for similarity: goal condition kinds + event types + scenes + cast. */
function features(l: LevelDef) {
  const f = new Set<string>();
  walkCondition(l.win, (c) => {
    const k = Object.keys(c).find((x) => x !== 'hint')!;
    f.add(`c:${k}`);
    const v = (c as Record<string, unknown>)[k] as Record<string, unknown> | undefined;
    if (v && typeof v === 'object' && 'type' in v) f.add(`e:${String(v.type)}`);
    if (k === 'event' || k === 'count' || k === 'knows') {
      const ev = (k === 'event' ? v : (v as { event: Record<string, unknown> }).event) as Record<string, unknown>;
      f.add(`e:${String(ev?.type)}`);
    }
  });
  for (const s of l.scenes) f.add(`s:${s}`);
  for (const c of l.cast) f.add(`p:${c}`);
  for (const k of l.constraints ?? []) f.add(`r:${k.kind}`);
  return f;
}
const feats = Object.fromEntries(LEVELS.map((l) => [l.id, features(l)]));
const goalFeats = Object.fromEntries(LEVELS.map((l) => [l.id, new Set([...feats[l.id]].filter((x) => x.startsWith('c:') || x.startsWith('e:')))]));
const jac = (a: Set<string>, b: Set<string>) => [...a].filter((x) => b.has(x)).length / new Set([...a, ...b]).size;
function closest(l: LevelDef) {
  let best = { id: '', sim: 0 };
  for (const o of LEVELS) {
    if (o.id === l.id) continue;
    const s = 0.6 * jac(goalFeats[l.id], goalFeats[o.id]) + 0.4 * jac(feats[l.id], feats[o.id]);
    if (s > best.sim) best = { id: o.id, sim: s };
  }
  return best;
}

/** Expected rating from the position in each mode (the intended curve). */
function expected(l: LevelDef) {
  if (l.mode === 'story') return Math.min(5, 1 + Math.floor((l.chapter - 1) / 2));
  if (l.mode === 'devil') return Math.min(5, 1 + l.chapter - 1 + (l.index >= 5 ? 1 : 0));
  return Math.min(5, 1 + Math.floor((l.chapter - 1) * 0.9) + (l.index >= 8 ? 1 : 0));
}

const lines: string[] = [];
const notes: Record<string, string[]> = {};
const note = (id: string, s: string) => (notes[id] ??= []).push(s);
for (const l of LEVELS) {
  const r = byId[l.id];
  if (!r) continue;
  if (r.shortest < l.parPanels) note(l.id, `**par too high**: a ${r.shortest}-panel story exists`);
  if (r.randomWinPct >= 2 && l.chapter > 1) note(l.id, `random boards win ${r.randomWinPct} % of the time`);
  if (r.decisions <= 4 && !(l.mode === 'story' && l.chapter === 1)) note(l.id, 'few meaningful decisions');
  const c = closest(l);
  if (c.sim >= 0.62) note(l.id, `structurally close to ${c.id} (${Math.round(c.sim * 100)} %)`);
  const words = (en[`level.${l.id}.goal`] ?? '').split(/\s+/).length;
  if (words > 30) note(l.id, `goal text long (${words} words)`);
  const idx = index(r);
  if (Math.abs(idx - expected(l)) >= 2) note(l.id, `measured ${idx} vs. expected ${expected(l)} for its position`);
}

const fmt = (l: LevelDef) => {
  const r = byId[l.id];
  const c = closest(l);
  return `| ${l.id} | ${en[`level.${l.id}.title`]} | ${l.parPanels}/${r.shortest} | ${r.one} | ${r.twoPartial ? '≥' : ''}${r.two} | ${r.randomWinPct} | ${r.decisions} | ${r.modules.length}·${r.eventTypes} | ${c.id} ${Math.round(c.sim * 100)} % | ${l.difficulty} → **${index(r)}** (exp. ${expected(l)}) | ${(notes[l.id] ?? []).join('; ') || '—'} |`;
};
const header =
  '| Level | Title | par/shortest | 1-panel wins | 2-panel wins | random win % | decisions | modules·events | closest level | rating → measured | findings |\n|---|---|---|---|---|---|---|---|---|---|---|';
const section = (title: string, ls: LevelDef[]) => {
  lines.push(`\n## ${title}\n`, header, ...ls.map(fmt));
  const groups = [...new Set(ls.map((l) => l.chapter))];
  lines.push('', `Average measured rating per ${title.startsWith('Story') ? 'chapter' : title.startsWith('Devil') ? 'act' : 'category'}: ` +
    groups.map((g) => {
      const xs = ls.filter((l) => l.chapter === g).map((l) => index(byId[l.id]));
      return `${g}: ${(xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1)}`;
    }).join(' · '));
};
section('Story Mode', LEVELS.filter((l) => l.mode === 'story'));
section('Devil Mode', LEVELS.filter((l) => l.mode === 'devil'));
section('Achievement Mode', LEVELS.filter((l) => l.mode === 'achievement'));

const flagged = LEVELS.filter((l) => notes[l.id]?.length);
const doc = `# Difficulty audit — all 130 levels

Generated by \`scripts/difficulty.ts\` + \`scripts/difficulty-report.ts\` (reproducible: deterministic Monte-Carlo seeds).
2-panel shortcuts were additionally checked exhaustively (\`scripts/shortcut2.ts\`) for every level with par ≥ 3, and
3-panel shortcuts probabilistically (\`scripts/probe3.ts\`, 60 000 random 3-panel stories) for every level with par ≥ 4.

**How to read the columns**
- *par/shortest*: the panels needed for the Economy seal / the shortest winning story found by the engine.
- *1-/2-panel wins*: how many distinct 1- and 2-panel stories win (≥ = time-boxed search). Many = several roads, few = a precise puzzle.
- *random win %*: share of 3 000 random boards (random panel count, scenes and pieces) that win — the "solved by accident" risk.
- *decisions*: in the shortest reference story: pieces that cannot be removed + scenes that cannot be swapped + order dependence.
- *modules·events*: rule modules and distinct story events the solution relies on (depth of reasoning).
- *closest level*: most similar level by goal structure (60 %) and scenes/cast (40 %).
- *rating → measured*: the rating shown to players → measured index (1–5 quintiles) and the rating expected from the position.

Quintile cut-offs of the raw index: ${cuts.map((c) => c.toFixed(2)).join(', ')}.

## Summary
- Levels audited: ${rows.length}. Levels with findings: ${flagged.length}.
- Accidental-solve risk ≥ 2 %: ${LEVELS.filter((l) => byId[l.id]?.randomWinPct >= 2).map((l) => l.id).join(', ') || 'none'}.
- Par discrepancies left: ${LEVELS.filter((l) => byId[l.id] && byId[l.id].shortest < l.parPanels).map((l) => l.id).join(', ') || 'none'}.
${lines.join('\n')}
`;
writeFileSync('docs/DIFFICULTY_AUDIT.md', doc);
console.log(`written docs/DIFFICULTY_AUDIT.md — ${flagged.length} levels with findings`);
const suggestions = LEVELS.filter((l) => byId[l.id] && l.difficulty !== index(byId[l.id])).map((l) => `${l.id}:${l.difficulty}->${index(byId[l.id])}`);
console.log(`ratings that differ from measurement (${suggestions.length}): ${suggestions.join(' ')}`);
/** Player-facing rating: quintiles of the raw index inside each mode (players compare levels within a mode). */
const modeRating: Record<string, number> = {};
for (const mode of ['story', 'devil', 'achievement']) {
  const ls = LEVELS.filter((l) => l.mode === mode && byId[l.id]);
  const xs = ls.map((l) => raw(byId[l.id])).sort((a, b) => a - b);
  const mc = [0.2, 0.4, 0.6, 0.8].map((k) => xs[Math.floor((xs.length - 1) * k)]);
  for (const l of ls) modeRating[l.id] = 1 + mc.filter((c) => raw(byId[l.id]) > c).length;
}
if (process.argv.includes('--apply')) writeFileSync('tmp-difficulty/measured.json', JSON.stringify(modeRating));
