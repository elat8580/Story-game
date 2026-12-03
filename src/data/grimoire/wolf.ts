/**
 * Grimoire of Fate — Prologue and the Wolf cycle (Little Red, the Wolf, the Hunter).
 *
 * Each tale has three endings — Bright, Bitter, Twisted — none of them "correct".
 * The canon ending of each tale of the cycle flows into the next as an Echo
 * (src/engine/fate/echo.ts). Reference stories per canon path are found and verified
 * by scripts/grimoire-audit.ts (stored in solutions.json, checked by tests/grimoire-content.test.ts).
 */
import { anyEnding } from '../../engine/fate/endings';
import type { Board, Condition, EndingDef, EventPattern, LevelDef, Panel, StoryMap } from '../../engine/types';
import { WOLF_MAP } from '../locations';

/** The Wolf cycle's places with the tale's starting positions. */
const mapWith = (positions: Record<string, string>): StoryMap => ({ ...WOLF_MAP, positions });
/** Little Red knows the way to Grandmother's; the Hunter is a woodsman. Others learn it from the story. */
const WAYFINDERS = [
  { who: 'redhood', flag: 'knows_way' },
  { who: 'hunter', flag: 'knows_way' },
];

const P = (scene: string, ...slots: string[]): Panel => ({ scene, slots });
const B = (...panels: Panel[]): Board => panels;
/** Endings judge what happens in this tale; Echoes of earlier tales are the starting state, not the outcome. */
const ev = (type: string, more: Omit<EventPattern, 'type'> = {}): Condition => ({ event: { type, inThisTale: true, ...more } });
const not = (c: Condition): Condition => ({ not: c });
const TALE_NOTES = { tales: ['wolf'] };

/** What really happened between the Wolf and the others in the woods — the truth the village has to learn to forgive. */
const CYCLE_FACTS = ['drove_off', 'slew', 'freed_grandma', 'cut_free', 'asked_the_way', 'shared_bread', 'devoured', 'devoured_grandma', 'spared'];
const knowsEchoTruth = (who: string): Condition => ({ belief: { who, event: { type: CYCLE_FACTS, data: { echo: true } }, is: ['witnessed', 'told'] } });
const believesLie = (who: string): Condition => ({ belief: { who, event: { type: 'lie' }, is: ['believed_lie'] } });

const tale = (l: Omit<LevelDef, 'win' | 'mode' | 'chapter' | 'solutions' | 'counterexamples'> & { endings: EndingDef[] }): LevelDef => ({
  mode: 'grimoire',
  chapter: 1,
  solutions: Object.values(l.endingSolutions ?? {}).flat(),
  counterexamples: [],
  ...l,
  win: anyEnding(l.endings),
});

// ---------------------------------------------------------------------------
// Prologue — the Quill wakes. Teaches: placing, how the engine reacts, three endings.
// ---------------------------------------------------------------------------
export const PROLOGUE = tale({
  id: 'G00',
  index: 0,
  difficulty: 1,
  panels: 2,
  slotsPerPanel: 3,
  cast: ['redhood', 'wolf', 'hunter'],
  scenes: ['cottage'],
  items: [],
  initial: { notes: TALE_NOTES },
  endings: [
    { id: 'visit', tier: 'bright', win: { all: [ev('visited_grandma', { actor: 'redhood' }), not(ev('devoured'))] } },
    { id: 'rescued', tier: 'bitter', win: ev('cut_free', { target: 'redhood' }) },
    { id: 'in_the_belly', tier: 'twisted', win: { all: [ev('devoured', { target: 'redhood' }), not(ev('cut_free'))] } },
  ],
  parPanels: 1,
  endingSolutions: {
    visit: [B(P('cottage', 'redhood'))],
    rescued: [B(P('cottage', 'wolf', 'redhood'), P('cottage', 'hunter', 'wolf'))],
    in_the_belly: [B(P('cottage', 'wolf', 'redhood'))],
  },
});

// ---------------------------------------------------------------------------
// Tale I — The Invitation. Woods + cottage: charm, the way, Grandmother, the hunter.
// ---------------------------------------------------------------------------
export const WOLF_I = tale({
  id: 'G01',
  index: 1,
  difficulty: 2,
  panels: 5,
  slotsPerPanel: 3,
  cast: ['redhood', 'wolf', 'hunter'],
  scenes: ['forest_edge', 'deep_woods', 'cottage'],
  items: [],
  map: mapWith({ redhood: 'village', hunter: 'forest_edge', wolf: 'deep_woods' }),
  initial: { notes: TALE_NOTES, flags: WAYFINDERS },
  endings: [
    {
      id: 'hungry_wolf',
      tier: 'bright',
      // The Wolf really was a threat (he learned the way) — and still Grandmother is visited, nobody swallowed, the Wolf driven off alive.
      win: { all: [ev('asked_the_way'), ev('visited_grandma', { actor: 'redhood' }), { flag: { who: 'wolf', flag: 'wary' } }, { alive: { who: 'wolf', is: true } }, not(ev('devoured')), not(ev('devoured_grandma')), not(ev('shared_bread'))] },
    },
    { id: 'stones', tier: 'bitter', win: { all: [ev('slew', { target: 'wolf' }), ev('freed_grandma')] } },
    { id: 'guest', tier: 'twisted', win: ev('shared_bread', { actor: 'wolf' }) },
  ],
  parPanels: 3,
  endingSolutions: {
    hungry_wolf: [B(P('forest_edge', 'redhood'), P('deep_woods', 'redhood', 'wolf'), P('deep_woods', 'hunter', 'wolf'), P('cottage', 'redhood'))],
    stones: [B(P('forest_edge', 'redhood'), P('deep_woods', 'redhood', 'wolf'), P('cottage', 'wolf'), P('deep_woods', 'hunter'), P('cottage', 'hunter', 'wolf'))],
    guest: [B(P('forest_edge', 'redhood'), P('deep_woods', 'redhood', 'wolf'), P('cottage', 'redhood', 'wolf'))],
  },
});

// ---------------------------------------------------------------------------
// Tale II — Distrust. The village learns (or is told) what happened in the woods.
// ---------------------------------------------------------------------------
export const WOLF_II = tale({
  id: 'G02',
  index: 2,
  difficulty: 3,
  panels: 5,
  slotsPerPanel: 4,
  cast: ['redhood', 'wolf', 'hunter', 'rose', 'oliver'],
  scenes: ['village', 'tavern', 'forest_edge', 'deep_woods', 'cottage'],
  map: mapWith({ redhood: 'village', rose: 'village', oliver: 'village', hunter: 'forest_edge' }),
  items: [],
  ink: 1,
  rumours: [
    { type: 'devoured', actor: 'wolf' },
    { type: 'shared_bread', actor: 'redhood', target: 'wolf' },
  ],
  echo: {
    from: 'G01',
    notes: ['grandma'],
    motivations: [
      // She told the Wolf the way and Grandmother was swallowed: now she wants to make it right.
      { who: 'redhood', motivation: 'atonement', when: { all: [ev('asked_the_way', { target: 'redhood' }), ev('devoured_grandma')] } },
      // A wolf who was given bread wants company more than meat.
      { who: 'wolf', motivation: 'companionship', when: ev('shared_bread', { actor: 'wolf' }) },
    ],
  },
  initial: {
    notes: TALE_NOTES,
    flags: WAYFINDERS,
    family: [{ a: 'rose', b: 'redhood', rel: 'parent' }],
    relations: [
      { a: 'rose', b: 'redhood', aff: 3, trust: 3, mutual: true },
      { a: 'rose', b: 'oliver', aff: 1, trust: 1, mutual: true },
      { a: 'oliver', b: 'hunter', aff: 1, trust: 2, mutual: true },
      { a: 'rose', b: 'hunter', aff: 1, trust: 2, mutual: true },
    ],
  },
  endings: [
    {
      id: 'forgiveness',
      tier: 'bright',
      win: {
        all: [
          not(ev('banished')),
          not(believesLie('rose')),
          not(believesLie('oliver')),
          knowsEchoTruth('rose'),
          knowsEchoTruth('oliver'),
          { rel: { a: 'oliver', b: 'redhood', minAff: -2 } },
          { alive: { who: 'redhood', is: true } },
          // If the Wolf lives, forgiving means taking him in: Rose and Oliver have faced him here and he was not driven out.
          {
            any: [
              { alive: { who: 'wolf', is: false } },
              { all: [ev('met', { between: ['wolf', 'rose'] }), ev('met', { between: ['wolf', 'oliver'] }), not({ flag: { who: 'wolf', flag: 'exiled' } })] },
            ],
          },
        ],
      },
    },
    { id: 'banishment', tier: 'bitter', win: { all: [ev('banished'), not(believesLie('rose')), not(believesLie('oliver'))] } },
    { id: 'witch_hunt', tier: 'twisted', win: { all: [{ any: [believesLie('rose'), believesLie('oliver')] }, { any: [ev('banished'), ev('slew')] }] } },
  ],
  parPanels: 1,
  endingSolutions: {},
});

// ---------------------------------------------------------------------------
// Tale III — The Hunter. Dreams: a nightmare can stay a hand; hatred can make a beast.
// ---------------------------------------------------------------------------
export const WOLF_III = tale({
  id: 'G03',
  index: 3,
  difficulty: 4,
  panels: 6,
  slotsPerPanel: 4,
  cast: ['redhood', 'wolf', 'hunter', 'fenrir', 'rose'],
  scenes: ['village', 'forest_edge', 'deep_woods', 'thicket', 'cottage', 'wolf_den'],
  map: mapWith({ redhood: 'village', rose: 'village', hunter: 'forest_edge', fenrir: 'wolf_den' }),
  items: [],
  ink: 2,
  rumours: [
    { type: 'devoured', actor: 'fenrir' },
    { type: 'devoured', actor: 'wolf' },
  ],
  echo: {
    from: 'G02',
    chars: ['redhood', 'wolf', 'hunter', 'rose'],
    notes: ['grandma'],
    // A hunter who became the beast wants to be human again.
    motivations: [{ who: 'hunter', motivation: 'redemption', when: { flag: { who: 'hunter', flag: 'monster' } } }],
  },
  initial: {
    notes: TALE_NOTES,
    flags: WAYFINDERS,
    family: [{ a: 'rose', b: 'redhood', rel: 'parent' }],
    relations: [
      { a: 'rose', b: 'redhood', aff: 3, trust: 3, mutual: true },
      { a: 'rose', b: 'hunter', aff: 1, trust: 2, mutual: true },
    ],
  },
  endings: [
    { id: 'laid_down', tier: 'bright', win: { all: [ev('spared', { actor: 'hunter' }), not(ev('slew')), not({ flag: { who: 'hunter', flag: 'monster' } })] } },
    { id: 'hollow_victory', tier: 'bitter', win: { all: [ev('slew', { actor: 'hunter', data: { innocent: false } }), not({ flag: { who: 'hunter', flag: 'monster' } })] } },
    { id: 'the_beast', tier: 'twisted', win: { all: [{ flag: { who: 'hunter', flag: 'monster' } }, not(ev('spared'))] } },
  ],
  parPanels: 1,
  endingSolutions: {},
});

export const WOLF_CYCLE = { id: 'wolf', tales: ['G01', 'G02', 'G03'] };
export const GRIMOIRE_TALES: LevelDef[] = [PROLOGUE, WOLF_I, WOLF_II, WOLF_III];
export const GRIMOIRE_BY_ID: Record<string, LevelDef> = Object.fromEntries(GRIMOIRE_TALES.map((l) => [l.id, l]));
