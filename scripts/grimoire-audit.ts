/**
 * Grimoire of Fate content audit (deterministic, seeded).
 *
 * For the Prologue and every tale of the Wolf cycle, under EVERY canon reachable from
 * the previous tale (several different boards per previous ending, so Echoes are tested
 * for robustness, not only for one reference story), it searches stories and records:
 *  - which endings are reachable (every canon must leave at least one, the goal is all three),
 *  - the shortest stories found per ending (become reference "roads", checked by tests),
 *  - how often a random story reaches each ending (accidental-ending risk).
 *
 * Usage: npx vite-node scripts/grimoire-audit.ts [samples=20000]
 * Writes src/data/grimoire/roads.json and docs/GRIMOIRE_AUDIT.md.
 */
import { writeFileSync } from 'node:fs';
import { DB } from '../src/data/world';
import { GRIMOIRE_BY_ID, PROLOGUE, WOLF_CYCLE } from '../src/data/grimoire/wolf';
import { reachedEnding } from '../src/engine/fate/endings';
import { isMemorable, rumourOf, whisperOf } from '../src/engine/fate/tokens';
import { simulate } from '../src/engine/simulate';
import type { Board, LevelDef, Panel } from '../src/engine/types';
import { resolveTale } from '../src/game/grimoire/resolve';
import type { TaleRecord } from '../src/game/grimoire/state';

const SAMPLES = Number(process.argv[2] ?? 20000);
const KEEP = 2; // boards kept per ending (fed to the next tale as different canons)

let seed = 12345;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const pick = <T,>(xs: T[]) => xs[Math.floor(rnd() * xs.length)];
const shuffle = <T,>(xs: T[]) => xs.map((x) => [rnd(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

function randomPanel(level: LevelDef, prefix: Board): Panel {
  const sim = simulate(level, prefix, DB);
  const tokens = [...new Set(sim.final.events.filter(isMemorable).map(whisperOf)), ...(level.rumours ?? []).map(rumourOf)];
  const n = 1 + Math.floor(rnd() * level.slotsPerPanel);
  const chars = shuffle(level.cast).slice(0, n);
  const slots: string[] = [...chars];
  if (tokens.length && rnd() < 0.45) {
    if (slots.length >= level.slotsPerPanel) slots.pop();
    slots.splice(Math.floor(rnd() * (slots.length + 1)), 0, pick(tokens));
  }
  return { scene: pick(level.scenes), slots, ...((level.ink ?? 0) > 0 && rnd() < 0.2 && { dream: true }) };
}

/** Designer seed stories, tried first under every canon (cheap, and they document intended routes). */
const SEEDS: Record<string, Board[]> = {
  G01: [
    [{ scene: 'forest_edge', slots: ['redhood'] }, { scene: 'deep_woods', slots: ['redhood', 'wolf'] }, { scene: 'deep_woods', slots: ['hunter', 'wolf'] }, { scene: 'cottage', slots: ['redhood'] }],
    [{ scene: 'forest_edge', slots: ['redhood'] }, { scene: 'deep_woods', slots: ['redhood', 'wolf'] }, { scene: 'cottage', slots: ['wolf'] }, { scene: 'deep_woods', slots: ['hunter'] }, { scene: 'cottage', slots: ['hunter', 'wolf'] }],
    [{ scene: 'forest_edge', slots: ['redhood'] }, { scene: 'deep_woods', slots: ['redhood', 'wolf'] }, { scene: 'cottage', slots: ['redhood', 'wolf'] }],
  ],
  G02: [
    [{ scene: 'village', slots: ['hunter'] }, { scene: 'tavern', slots: ['oliver', 'rose', 'hunter', 'rumour:shared_bread:redhood:wolf'] }, { scene: 'village', slots: ['oliver', 'redhood', 'whisper:asked_the_way:wolf:redhood'] }, { scene: 'village', slots: ['hunter', 'oliver', 'redhood', 'whisper:asked_the_way:wolf:redhood'] }],
    [{ scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf', 'hunter'] }, { scene: 'village', slots: ['oliver', 'rose', 'hunter', 'rumour:devoured:wolf:'] }, { scene: 'village', slots: ['wolf', 'rose', 'hunter'] }],
    [{ scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['hunter', 'wolf', 'rose'] }],
    [{ scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf', 'redhood', 'rose', 'oliver'] }, { scene: 'village', slots: ['redhood', 'rose', 'oliver', 'whisper:asked_the_way:wolf:redhood'] }],
    [{ scene: 'village', slots: ['hunter'] }, { scene: 'tavern', slots: ['oliver', 'rose', 'hunter', 'rumour:shared_bread:redhood:wolf'] }, { scene: 'village', slots: ['oliver', 'rose', 'hunter'] }, { scene: 'village', slots: ['redhood', 'oliver', 'hunter', 'whisper:asked_the_way:wolf:redhood'] }],
    [{ scene: 'village', slots: ['hunter'] }, { scene: 'village', slots: ['hunter', 'rose', 'oliver', 'whisper:slew:hunter:wolf'] }],
    [{ scene: 'village', slots: ['hunter'] }, { scene: 'village', slots: ['hunter', 'rose', 'oliver', 'whisper:freed_grandma:hunter:wolf'] }],
    [{ scene: 'village', slots: ['hunter'] }, { scene: 'village', slots: ['redhood', 'oliver', 'hunter', 'whisper:shared_bread:wolf:redhood'] }],
    [{ scene: 'village', slots: ['hunter'] }, { scene: 'tavern', slots: ['oliver', 'rose', 'hunter', 'rumour:shared_bread:redhood:wolf'] }, { scene: 'village', slots: ['oliver', 'rose', 'hunter'] }, { scene: 'village', slots: ['redhood', 'oliver', 'hunter', 'whisper:shared_bread:wolf:redhood'] }],
    [{ scene: 'village', slots: ['hunter'] }, { scene: 'village', slots: ['redhood', 'oliver', 'hunter', 'whisper:asked_the_way:wolf:redhood'] }],
    [{ scene: 'village', slots: ['redhood', 'oliver', 'hunter', 'whisper:asked_the_way:wolf:redhood'] }],
    [{ scene: 'village', slots: ['hunter', 'rose', 'oliver', 'whisper:slew:hunter:wolf'] }],
    [{ scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf', 'hunter', 'rose'] }],
    [{ scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf', 'hunter', 'rose'] }],
    [{ scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf', 'redhood', 'rose', 'oliver'] }, { scene: 'village', slots: ['redhood', 'rose', 'oliver', 'whisper:asked_the_way:wolf:redhood'] }],
    [{ scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf', 'redhood', 'rose', 'oliver'] }, { scene: 'village', slots: ['redhood', 'rose', 'oliver', 'whisper:shared_bread:wolf:redhood'] }],
    [{ scene: 'tavern', slots: ['oliver', 'rose', 'hunter', 'rumour:shared_bread:redhood:wolf'] }, { scene: 'village', slots: ['redhood', 'oliver', 'hunter', 'whisper:asked_the_way:wolf:redhood'] }],
    [{ scene: 'tavern', slots: ['oliver', 'rose', 'hunter', 'rumour:devoured:wolf:'] }, { scene: 'village', slots: ['wolf'] }, { scene: 'village', slots: ['wolf', 'rose', 'hunter'] }],
  ],
  G03: [
    [{ scene: 'deep_woods', slots: ['rose', 'hunter'] }, { scene: 'deep_woods', slots: ['rose', 'hunter'] }, { scene: 'wolf_den', slots: ['hunter', 'rose'] }, { scene: 'wolf_den', slots: ['fenrir', 'rose'] }, { scene: 'wolf_den', slots: ['hunter', 'fenrir'] }],
    [{ scene: 'deep_woods', slots: ['rose'] }, { scene: 'deep_woods', slots: ['rose', 'hunter'] }, { scene: 'deep_woods', slots: ['fenrir', 'rose'] }, { scene: 'thicket', slots: ['fenrir', 'rose'] }, { scene: 'thicket', slots: ['hunter', 'fenrir'] }],
    [{ scene: 'village', slots: ['hunter'] }, { scene: 'village', slots: ['rose', 'hunter', 'rumour:devoured:fenrir:'] }, { scene: 'deep_woods', slots: ['hunter'] }, { scene: 'wolf_den', slots: ['hunter'] }, { scene: 'wolf_den', slots: ['hunter', 'fenrir'] }],
    [{ scene: 'village', slots: ['hunter'] }, { scene: 'cottage', slots: ['rose', 'hunter'] }, { scene: 'cottage', slots: ['rose', 'hunter'] }, { scene: 'cottage', slots: ['rose', 'hunter'] }, { scene: 'cottage', slots: ['rose', 'hunter'] }],
    [{ scene: 'wolf_den', slots: ['hunter'] }, { scene: 'wolf_den', slots: ['hunter', 'fenrir'], dream: true }, { scene: 'wolf_den', slots: ['hunter', 'fenrir'] }],
    [{ scene: 'village', slots: ['rose', 'hunter', 'rumour:devoured:fenrir:'] }, { scene: 'deep_woods', slots: ['hunter'] }, { scene: 'wolf_den', slots: ['hunter'] }, { scene: 'wolf_den', slots: ['hunter', 'fenrir'] }],
    [{ scene: 'deep_woods', slots: ['rose'] }, { scene: 'deep_woods', slots: ['rose'] }, { scene: 'deep_woods', slots: ['fenrir', 'rose'] }, { scene: 'thicket', slots: ['fenrir', 'rose'] }, { scene: 'deep_woods', slots: ['hunter'] }, { scene: 'thicket', slots: ['hunter', 'fenrir'] }],
    [{ scene: 'cottage', slots: ['rose', 'hunter'] }, { scene: 'wolf_den', slots: ['hunter'] }, { scene: 'wolf_den', slots: ['hunter', 'fenrir'], dream: true }, { scene: 'wolf_den', slots: ['hunter', 'fenrir'] }],
  ],
};

function search(level: LevelDef) {
  const found: Record<string, Board[]> = {};
  const hits: Record<string, number> = {};
  for (const seed of [...(SEEDS[level.id] ?? []), ...Object.values(level.endingSolutions ?? {}).flat()]) {
    for (let k = 1; k <= seed.length; k++) {
      const b = seed.slice(0, k);
      const e = reachedEnding({ sim: simulate(level, b, DB), level });
      if (e && !(found[e.id] ??= []).some((x) => JSON.stringify(x) === JSON.stringify(b))) found[e.id].push(structuredClone(b));
    }
  }
  for (let i = 0; i < SAMPLES; i++) {
    const len = 1 + Math.floor(rnd() * level.panels);
    const board: Board = [];
    for (let k = 0; k < len; k++) {
      board.push(randomPanel(level, board));
      const e = reachedEnding({ sim: simulate(level, board, DB), level });
      if (e) {
        if (k === len - 1) hits[e.id] = (hits[e.id] ?? 0) + 1;
        const list = (found[e.id] ??= []);
        const key = JSON.stringify(board);
        if (list.length < 400 && !list.some((b) => JSON.stringify(b) === key)) list.push(structuredClone(board));
      }
    }
  }
  // Shortest first, then fewest pieces, keep a few that differ.
  for (const id of Object.keys(found)) {
    const cost = (b: Board) => b.length * 100 + b.reduce((n, p) => n + p.slots.length, 0) + (b.some((p) => p.dream) ? 1 : 0);
    found[id] = found[id].sort((a, b) => cost(a) - cost(b) || JSON.stringify(a).localeCompare(JSON.stringify(b))).slice(0, 4);
  }
  return { found, hits };
}

export interface Road {
  tale: string;
  canon: { tale: string; ending: string; board: Board }[];
  ending: string;
  board: Board;
}
const roads: Road[] = [];
const report: string[] = [];
const tales = Object.fromEntries(Object.entries(GRIMOIRE_BY_ID));

function audit(level: LevelDef, canon: Road['canon']) {
  const { found, hits } = search(level);
  const label = canon.map((c) => `${c.tale}:${c.ending}`).join(' → ') || '(start)';
  const missing = level.endings!.filter((e) => !found[e.id]).map((e) => e.id);
  const pct = (id: string) => (((hits[id] ?? 0) / SAMPLES) * 100).toFixed(2);
  report.push(
    `| ${level.id} | ${label} | ${level.endings!.map((e) => (found[e.id] ? `${e.id} (${found[e.id][0].length}p, ${pct(e.id)} %)` : `~~${e.id}~~`)).join(' · ')} | ${missing.length ? '**' + missing.join(', ') + ' unreachable**' : 'all three'} |`,
  );
  console.log(level.id, label, Object.fromEntries(Object.entries(found).map(([k, v]) => [k, v[0].length])), missing.length ? `MISSING ${missing}` : '');
  if (missing.length === level.endings!.length) console.log('  NO ENDING under canon boards:', JSON.stringify(canon.map((c) => [c.tale, c.ending, c.board])));
  for (const [ending, boards] of Object.entries(found)) roads.push({ tale: level.id, canon, ending, board: boards[0] });
  return found;
}

audit(PROLOGUE, []);
function walk(i: number, canon: Road['canon']) {
  const id = WOLF_CYCLE.tales[i];
  if (!id) return;
  const branch = { canon: Object.fromEntries(canon.map((c) => [c.tale, { ending: c.ending, board: c.board } as TaleRecord])) };
  const level = resolveTale(id, WOLF_CYCLE, branch, tales, DB);
  const found = audit(level, canon);
  for (const [ending, boards] of Object.entries(found)) for (const board of boards.slice(0, KEEP)) walk(i + 1, [...canon, { tale: id, ending, board }]);
}
walk(0, []);

writeFileSync('src/data/grimoire/roads.json', JSON.stringify(roads, null, 1) + '\n');
writeFileSync(
  'docs/GRIMOIRE_AUDIT.md',
  `# Grimoire of Fate — content audit\n\nGenerated by \`scripts/grimoire-audit.ts\` (${SAMPLES} seeded random stories per canon; ${KEEP} different canon boards per earlier ending).\nEach row is one canon state. Per ending: shortest story found (panels) and the share of random stories that reach it.\n\n| Tale | Canon so far | Endings reachable | Verdict |\n|---|---|---|---|\n${report.join('\n')}\n\nReference roads (one per tale × canon × ending): \`src/data/grimoire/roads.json\` (${roads.length}), replayed by \`tests/grimoire-content.test.ts\`.\n`,
);
console.log(`roads: ${roads.length}`);
