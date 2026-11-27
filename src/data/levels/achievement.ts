import type { Condition, LevelDef } from '../../engine/types';
import { P } from './chapter1';

/**
 * Achievement Mode — 50 stand-alone challenges in five categories.
 * Each has its own rules (board constraints, slot and panel limits, cast
 * restrictions) on top of a goal, and every one is verified by the engine.
 * Categories unlock progressively during Story Mode (see progression.ts).
 */
const A = (l: Omit<LevelDef, 'mode'>): LevelDef => ({ mode: 'achievement', ...l });
const ACTIVE = ['together', 'engaged', 'married'] as const;
const couple = (a: string, b: string, hint?: string): Condition => ({ romance: { a, b, status: [...ACTIVE] }, ...(hint && { hint }) });
const married = (a: string, b: string): Condition => ({ romance: { a, b, status: ['married'] } });
const SPEECH = ['became_couple', 'rejected', 'lie', 'gossip_spread', 'news_spread', 'promised', 'argued', 'confessed', 'testified', 'whispered', 'persuaded', 'named_culprit', 'too_shy', 'secrets_spilled'];

export const ACHIEVEMENT_LEVELS: LevelDef[] = [
  // ───────────────────────── Romance Challenges ─────────────────────────
  A({
    id: 'A01', chapter: 1, index: 1, difficulty: 5, panels: 6, slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'lucian', 'elara', 'cedric', 'felix', 'victor'],
    scenes: ['ball', 'garden', 'wedding', 'engagement', 'village'],
    items: ['ring'],
    constraints: [{ kind: 'forbidEvents', types: ['wedding_objection'], key: 'constraint.no_objection' }],
    win: { count: { event: { type: 'married' }, min: 3 }, hint: 'hint.a.three_weddings' },
    parPanels: 6,
    solutions: [
      [P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose'), P('ball', 'lucian', 'elara', 'ring'), P('wedding', 'lucian', 'elara'), P('ball', 'cedric', 'felix', 'ring'), P('wedding', 'cedric', 'felix')],
      [P('ball', 'adrian', 'rose', 'ring'), P('ball', 'lucian', 'elara', 'ring'), P('ball', 'cedric', 'felix', 'ring'), P('wedding', 'adrian', 'rose'), P('wedding', 'elara', 'lucian'), P('wedding', 'felix', 'cedric')],
      [P('garden', 'rose', 'adrian', 'ring'), P('wedding', 'rose', 'adrian'), P('garden', 'elara', 'cedric', 'ring'), P('wedding', 'elara', 'cedric'), P('ball', 'lucian', 'felix', 'ring'), P('wedding', 'lucian', 'felix')],
    ],
    counterexamples: [
      [P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose'), P('ball', 'lucian', 'elara', 'ring'), P('wedding', 'lucian', 'elara')],
      [P('ball', 'adrian', 'rose'), P('wedding', 'adrian', 'rose'), P('ball', 'lucian', 'elara', 'ring'), P('wedding', 'lucian', 'elara'), P('ball', 'cedric', 'felix', 'ring'), P('wedding', 'cedric', 'felix')],
      [P('ball', 'adrian', 'rose', 'lucian'), P('wedding', 'adrian', 'rose')],
    ],
  }),
  A({
    id: 'A02', chapter: 1, index: 2, difficulty: 3, panels: 4, slotsPerPanel: 3,
    cast: ['oliver', 'sebastian', 'rose', 'eleanor'],
    scenes: ['garden', 'village', 'magic_mirror', 'balcony', 'ball'],
    items: ['love_letter'],
    constraints: [{ kind: 'forbidEvents', types: ['became_couple', 'rejected'], key: 'constraint.no_confession' }],
    win: {
      all: [
        { event: { type: 'mirror_revealed', actor: 'oliver', target: 'sebastian' }, hint: 'hint.a.silent_love' },
        { event: { type: 'mirror_revealed', actor: 'sebastian', target: 'oliver' }, hint: 'hint.a.silent_love' },
      ],
    },
    parPanels: 3,
    solutions: [
      [P('garden', 'oliver', 'sebastian'), P('garden', 'sebastian', 'oliver'), P('magic_mirror', 'oliver', 'sebastian')],
      [P('village', 'oliver', 'sebastian'), P('garden', 'oliver', 'sebastian'), P('magic_mirror', 'sebastian', 'oliver')],
      [P('village', 'sebastian', 'oliver', 'rose'), P('garden', 'sebastian', 'oliver'), P('magic_mirror', 'oliver', 'sebastian', 'eleanor')],
    ],
    counterexamples: [
      [P('garden', 'oliver', 'sebastian'), P('garden', 'sebastian', 'oliver'), P('balcony', 'oliver', 'sebastian'), P('magic_mirror', 'oliver', 'sebastian')],
      [P('garden', 'oliver', 'sebastian'), P('magic_mirror', 'oliver', 'sebastian')],
      [P('garden', 'oliver', 'sebastian', 'love_letter'), P('garden', 'sebastian', 'oliver'), P('magic_mirror', 'oliver', 'sebastian')],
    ],
  }),
  A({
    id: 'A03', chapter: 1, index: 3, difficulty: 3, panels: 4, slotsPerPanel: 3,
    cast: ['dracula', 'alice', 'rose', 'oliver', 'cedric'],
    scenes: ['vampire_manor', 'ball', 'garden', 'bedroom', 'village'],
    items: [],
    constraints: [{ kind: 'maxCast', n: 2 }],
    win: couple('dracula', 'alice', 'hint.a.unlikely'),
    parPanels: 3,
    solutions: [
      [P('vampire_manor', 'dracula', 'alice'), P('vampire_manor', 'alice', 'dracula'), P('vampire_manor', 'dracula', 'alice')],
      [P('bedroom', 'dracula', 'alice'), P('vampire_manor', 'dracula', 'alice'), P('vampire_manor', 'alice', 'dracula')],
      [P('vampire_manor', 'alice', 'dracula'), P('bedroom', 'alice', 'dracula'), P('vampire_manor', 'dracula', 'alice')],
    ],
    counterexamples: [
      [P('garden', 'dracula', 'alice'), P('garden', 'dracula', 'alice'), P('garden', 'dracula', 'alice')],
      [P('vampire_manor', 'dracula', 'alice', 'rose'), P('vampire_manor', 'alice', 'dracula'), P('vampire_manor', 'dracula', 'alice')],
      [P('vampire_manor', 'dracula', 'alice'), P('vampire_manor', 'alice', 'dracula')],
    ],
  }),
  A({
    id: 'A04', chapter: 1, index: 4, difficulty: 5, panels: 7, slotsPerPanel: 2,
    cast: ['adrian', 'rose', 'oliver', 'sebastian', 'victor', 'aurora'],
    scenes: ['ball', 'garden', 'balcony', 'village', 'tavern'],
    items: [],
    win: { every: { vars: ['x'], where: { exists: { vars: ['y'], where: couple('$x', '$y') } } }, hint: 'hint.a.everyone_love' },
    parPanels: 6,
    solutions: [
      [P('ball', 'adrian', 'rose'), P('garden', 'victor', 'aurora'), P('garden', 'aurora', 'victor'), P('garden', 'oliver', 'sebastian'), P('garden', 'sebastian', 'oliver'), P('balcony', 'oliver', 'sebastian')],
      [P('garden', 'oliver', 'sebastian'), P('village', 'oliver', 'sebastian'), P('garden', 'sebastian', 'oliver'), P('balcony', 'sebastian', 'oliver'), P('garden', 'rose', 'adrian'), P('village', 'victor', 'aurora'), P('garden', 'aurora', 'victor')],
      [P('village', 'aurora', 'victor'), P('garden', 'victor', 'aurora'), P('tavern', 'oliver', 'sebastian'), P('garden', 'oliver', 'sebastian'), P('balcony', 'oliver', 'sebastian'), P('ball', 'rose', 'adrian')],
    ],
    counterexamples: [
      [P('ball', 'adrian', 'rose'), P('garden', 'victor', 'aurora'), P('garden', 'aurora', 'victor'), P('garden', 'oliver', 'sebastian'), P('garden', 'sebastian', 'oliver')],
      [P('ball', 'adrian', 'rose'), P('ball', 'victor', 'aurora'), P('balcony', 'oliver', 'sebastian')],
      [P('ball', 'adrian', 'victor'), P('garden', 'rose', 'aurora'), P('garden', 'rose', 'aurora'), P('balcony', 'oliver', 'sebastian')],
    ],
  }),
  A({
    id: 'A05', chapter: 1, index: 5, difficulty: 3, panels: 4, slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'lucian', 'grim', 'morgana', 'lucifer', 'beast'],
    scenes: ['ball', 'garden', 'balcony', 'wedding'],
    items: [],
    constraints: [{ kind: 'allPanels' }, { kind: 'uniqueScenes' }, { kind: 'minCast', n: 7 }],
    win: { count: { event: { type: 'fell_in_love' }, max: 0 }, hint: 'hint.a.nobody_loves' },
    parPanels: 4,
    solutions: [
      [P('ball', 'grim', 'morgana'), P('garden', 'lucifer', 'grim'), P('balcony', 'morgana', 'adrian'), P('wedding', 'rose', 'lucian', 'beast')],
      [P('wedding', 'adrian', 'rose', 'lucian'), P('ball', 'grim', 'lucifer'), P('garden', 'morgana', 'beast'), P('balcony', 'adrian', 'rose')],
      [P('garden', 'grim', 'adrian'), P('ball', 'morgana', 'lucifer'), P('wedding', 'beast', 'rose'), P('balcony', 'lucian', 'grim')],
    ],
    counterexamples: [
      [P('ball', 'adrian', 'rose'), P('garden', 'lucifer', 'grim'), P('balcony', 'morgana', 'lucian'), P('wedding', 'beast', 'grim')],
      [P('ball', 'grim', 'morgana'), P('garden', 'lucifer', 'grim'), P('balcony', 'morgana', 'adrian')],
      [P('ball', 'grim', 'morgana'), P('ball', 'lucifer', 'grim'), P('balcony', 'morgana', 'adrian'), P('wedding', 'rose', 'lucian', 'beast')],
    ],
  }),
  A({
    id: 'A06', chapter: 1, index: 6, difficulty: 2, panels: 5, slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'echo', 'chronos', 'victor'],
    scenes: ['garden', 'ball', 'time_portal', 'argument', 'village'],
    items: [],
    win: {
      exists: { vars: ['x', 'y'], where: { count: { event: { type: 'fell_in_love', actor: '$x', target: '$y' }, min: 2 } } },
      hint: 'hint.a.love_twice',
    },
    parPanels: 3,
    solutions: [
      [P('garden', 'adrian', 'rose'), P('time_portal', 'adrian', 'echo'), P('ball', 'adrian', 'rose')],
      [P('ball', 'rose', 'adrian'), P('time_portal', 'echo', 'rose'), P('garden', 'rose', 'adrian')],
      [P('ball', 'adrian', 'rose'), P('argument', 'adrian', 'rose'), P('time_portal', 'adrian', 'rose', 'echo'), P('ball', 'adrian', 'rose')],
    ],
    counterexamples: [
      [P('garden', 'adrian', 'rose'), P('ball', 'adrian', 'rose')],
      [P('garden', 'adrian', 'rose'), P('time_portal', 'adrian', 'echo', 'chronos'), P('ball', 'adrian', 'rose')],
      [P('garden', 'adrian', 'rose'), P('time_portal', 'adrian', 'echo')],
    ],
  }),
  A({
    id: 'A07', chapter: 1, index: 7, difficulty: 5, panels: 6, slotsPerPanel: 2,
    cast: ['adrian', 'rose', 'victor', 'eleanor'],
    scenes: ['ball', 'garden', 'breakup', 'balcony', 'argument'],
    items: [],
    constraints: [{ kind: 'maxCast', n: 2 }],
    win: { exists: { vars: ['x', 'y'], where: { count: { event: { type: 'became_couple', actor: '$x', target: '$y', data: { reunited: true } }, min: 2 } } }, hint: 'hint.a.endless_romance' },
    parPanels: 5,
    solutions: [
      [P('ball', 'adrian', 'rose'), P('breakup', 'adrian', 'rose'), P('garden', 'adrian', 'rose'), P('breakup', 'adrian', 'rose'), P('balcony', 'adrian', 'rose')],
      [P('garden', 'rose', 'adrian'), P('breakup', 'rose', 'adrian'), P('ball', 'rose', 'adrian'), P('breakup', 'rose', 'adrian'), P('garden', 'rose', 'adrian')],
      [P('ball', 'adrian', 'rose'), P('breakup', 'rose', 'adrian'), P('balcony', 'adrian', 'rose'), P('breakup', 'adrian', 'rose'), P('ball', 'adrian', 'rose')],
    ],
    counterexamples: [
      [P('ball', 'adrian', 'rose'), P('breakup', 'adrian', 'rose'), P('garden', 'adrian', 'rose')],
      [P('ball', 'adrian', 'rose'), P('argument', 'adrian', 'rose'), P('garden', 'adrian', 'rose'), P('argument', 'adrian', 'rose'), P('garden', 'adrian', 'rose')],
      [P('ball', 'adrian', 'rose'), P('breakup', 'adrian', 'rose'), P('garden', 'adrian', 'victor'), P('breakup', 'adrian', 'rose'), P('balcony', 'adrian', 'rose')],
    ],
  }),
  A({
    id: 'A08', chapter: 1, index: 8, difficulty: 4, panels: 5, slotsPerPanel: 3,
    cast: ['rose', 'victor', 'adrian', 'oliver', 'elara'],
    scenes: ['ball', 'garden', 'engagement', 'wedding', 'village'],
    items: ['love_potion', 'ring'],
    initial: {
      romances: [{ a: 'rose', b: 'victor', status: 'engaged' }],
      relations: [{ a: 'rose', b: 'victor', aff: 3, trust: 2, love: true }, { a: 'victor', b: 'rose', aff: 2, love: true }],
    },
    win: { exists: { vars: ['y'], where: { all: [{ not: { same: { a: '$y', b: 'victor' } } }, married('rose', '$y')] } }, hint: 'hint.a.no_groom' },
    parPanels: 3,
    solutions: [
      [P('ball', 'rose', 'adrian', 'love_potion'), P('ball', 'rose', 'adrian', 'ring'), P('wedding', 'rose', 'adrian')],
      [P('garden', 'rose', 'adrian', 'love_potion'), P('garden', 'adrian', 'rose'), P('engagement', 'rose', 'adrian'), P('wedding', 'adrian', 'rose')],
      [P('ball', 'rose', 'elara', 'love_potion'), P('ball', 'elara', 'rose', 'ring'), P('wedding', 'rose', 'elara', 'adrian')],
    ],
    counterexamples: [
      [P('wedding', 'rose', 'victor')],
      [P('ball', 'rose', 'adrian', 'ring'), P('engagement', 'rose', 'adrian'), P('wedding', 'rose', 'adrian')],
      [P('ball', 'rose', 'adrian', 'love_potion'), P('ball', 'rose', 'adrian', 'ring'), P('wedding', 'rose', 'adrian', 'victor')],
    ],
  }),
  A({
    id: 'A09', chapter: 1, index: 9, difficulty: 1, panels: 6, slotsPerPanel: 3,
    cast: ['roland', 'felix', 'lilith', 'rose', 'sebastian', 'aurora'],
    scenes: ['garden', 'ball', 'reconciliation', 'village', 'tavern', 'balcony'],
    items: [],
    initial: { relations: [{ a: 'roland', b: 'felix', aff: -3, trust: -3, mutual: true }] },
    win: couple('roland', 'felix', 'hint.a.enemies_lovers'),
    parPanels: 2,
    solutions: [
      [P('garden', 'roland', 'felix', 'lilith'), P('garden', 'roland', 'felix')],
      [P('ball', 'felix', 'lilith', 'roland'), P('balcony', 'felix', 'roland')],
      [P('village', 'roland', 'lilith', 'felix'), P('balcony', 'roland', 'felix')],
    ],
    counterexamples: [
      [P('garden', 'roland', 'felix'), P('garden', 'roland', 'felix')],
      [P('garden', 'roland', 'felix', 'lilith')],
      [P('reconciliation', 'roland', 'felix', 'rose'), P('garden', 'roland', 'felix')],
    ],
  }),
  A({
    id: 'A10', chapter: 1, index: 10, difficulty: 2, panels: 4, slotsPerPanel: 4,
    cast: ['adrian', 'rose', 'oliver', 'eleanor', 'victor', 'sebastian'],
    scenes: ['ball', 'garden', 'engagement', 'wedding', 'village'],
    items: ['ring'],
    constraints: [{ kind: 'forbidEvents', types: ['heartache', 'jealous', 'rejected', 'too_shy', 'wedding_objection', 'suspicious'], key: 'constraint.no_heartbreak' }, { kind: 'minCast', n: 4 }],
    win: {
      exists: {
        vars: ['x', 'y'],
        where: { all: [married('$x', '$y'), { every: { vars: ['z'], where: { emotion: { who: '$z', is: ['joy', 'love', 'neutral'] } } }, hint: 'hint.a.everyone_happy' }] },
      },
      hint: 'hint.a.perfect_couple',
    },
    parPanels: 2,
    solutions: [
      [P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose', 'oliver', 'eleanor')],
      [P('garden', 'rose', 'adrian', 'ring'), P('wedding', 'sebastian', 'adrian', 'rose', 'eleanor')],
      [P('ball', 'adrian', 'rose'), P('engagement', 'adrian', 'rose'), P('wedding', 'adrian', 'rose', 'eleanor', 'sebastian')],
    ],
    counterexamples: [
      [P('ball', 'adrian', 'rose', 'oliver', 'ring'), P('wedding', 'adrian', 'rose', 'oliver', 'eleanor')],
      [P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose')],
      [P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose', 'oliver', 'eleanor'), P('village', 'oliver')],
    ],
  }),

  // ───────────────────────── Royal Challenges ─────────────────────────
  A({
    id: 'A11', chapter: 2, index: 1, difficulty: 4, panels: 8, slotsPerPanel: 3,
    cast: ['aldric', 'victor', 'isadora', 'felix', 'lucifer', 'roland', 'lucian'],
    scenes: ['argument', 'devil_contract', 'throne_room', 'castle', 'tavern', 'village'],
    items: [],
    initial: {
      ruler: 'aldric',
      objects: { crown: 'aldric' },
      relations: [{ a: 'aldric', b: 'felix', trust: 1 }, { a: 'victor', b: 'felix', trust: 1 }, { a: 'isadora', b: 'felix', trust: 1 }],
    },
    win: { count: { event: { type: 'crowned' }, distinct: 'actor', min: 3 }, hint: 'hint.a.three_kings' },
    parPanels: 4,
    solutions: [
      [P('argument', 'victor', 'isadora'), P('devil_contract', 'victor', 'isadora', 'lucifer'), P('castle', 'isadora', 'felix'), P('throne_room', 'felix')],
      [P('castle', 'aldric', 'felix'), P('throne_room', 'felix'), P('argument', 'victor', 'isadora'), P('devil_contract', 'lucifer', 'victor', 'isadora')],
      [P('argument', 'victor', 'roland'), P('devil_contract', 'victor', 'lucifer'), P('argument', 'isadora', 'roland'), P('devil_contract', 'isadora', 'lucifer'), P('castle', 'isadora', 'felix'), P('throne_room', 'felix', 'lucian')],
    ],
    counterexamples: [
      [P('argument', 'victor', 'isadora'), P('devil_contract', 'victor', 'isadora', 'lucifer')],
      [P('argument', 'victor', 'isadora'), P('devil_contract', 'victor', 'isadora', 'lucifer'), P('castle', 'isadora', 'felix', 'roland'), P('throne_room', 'felix')],
      [P('castle', 'aldric', 'felix'), P('throne_room', 'felix', 'roland'), P('argument', 'victor', 'isadora'), P('devil_contract', 'lucifer', 'victor', 'isadora')],
    ],
  }),
  A({
    id: 'A12', chapter: 2, index: 2, difficulty: 4, panels: 7, slotsPerPanel: 3,
    cast: ['aldric', 'felix', 'ember', 'eleanor', 'roland', 'rose'],
    scenes: ['castle', 'library', 'dragon_cave', 'throne_room', 'tavern', 'village'],
    items: [],
    initial: {
      ruler: 'aldric',
      objects: { crown: 'aldric' },
      flags: [{ who: 'ember', flag: 'asleep' }],
      relations: [{ a: 'aldric', b: 'felix', trust: 1 }],
    },
    win: {
      all: [
        { before: [{ type: ['stole_crown', 'lost_wager'] }, { type: 'dragon_took_crown' }], hint: 'hint.a.crown_journey' },
        { event: { type: 'crown_reclaimed', actor: 'aldric' }, hint: 'hint.a.crown_home' },
      ],
    },
    parPanels: 4,
    solutions: [
      [P('castle', 'aldric', 'felix'), P('library', 'felix', 'eleanor'), P('dragon_cave', 'felix', 'ember'), P('throne_room', 'aldric', 'ember')],
      [P('castle', 'aldric', 'felix'), P('library', 'eleanor', 'felix', 'rose'), P('dragon_cave', 'ember', 'felix'), P('throne_room', 'ember', 'aldric')],
      [P('library', 'felix', 'eleanor'), P('castle', 'aldric', 'felix'), P('dragon_cave', 'felix', 'ember', 'eleanor'), P('throne_room', 'aldric', 'ember', 'rose')],
    ],
    counterexamples: [
      [P('castle', 'aldric', 'felix'), P('dragon_cave', 'felix', 'ember'), P('throne_room', 'aldric', 'ember')],
      [P('castle', 'aldric', 'felix', 'roland'), P('library', 'felix', 'eleanor'), P('dragon_cave', 'felix', 'ember'), P('throne_room', 'aldric', 'ember')],
      [P('castle', 'aldric', 'felix'), P('library', 'felix', 'eleanor'), P('dragon_cave', 'felix', 'ember')],
    ],
  }),
  A({
    id: 'A13', chapter: 2, index: 3, difficulty: 1, panels: 4, slotsPerPanel: 3,
    cast: ['isadora', 'aldric', 'sebastian', 'victor', 'roland'],
    scenes: ['castle', 'throne_room', 'royal_hall', 'village', 'tavern'],
    items: [],
    constraints: [{ kind: 'maxCast', n: 3 }],
    initial: {
      ruler: 'aldric',
      objects: { crown: 'aldric' },
      romances: [{ a: 'aldric', b: 'isadora', status: 'married' }],
      relations: [{ a: 'aldric', b: 'isadora', aff: 2, trust: 2 }],
    },
    win: {
      all: [
        { ruler: { is: 'isadora' }, hint: 'hint.a.queen_rules' },
        { countWhere: { vars: ['x'], where: { role: { who: '$x', is: ['monarch'] } }, max: 1 }, hint: 'hint.a.alone' },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('castle', 'aldric', 'isadora'), P('throne_room', 'isadora')],
      [P('castle', 'isadora', 'aldric', 'victor'), P('throne_room', 'isadora', 'victor')],
      [P('royal_hall', 'aldric', 'isadora'), P('castle', 'aldric', 'isadora'), P('throne_room', 'isadora')],
    ],
    counterexamples: [
      [P('castle', 'aldric', 'isadora', 'sebastian'), P('throne_room', 'isadora')],
      [P('castle', 'aldric', 'isadora'), P('throne_room', 'isadora', 'aldric')],
      [P('royal_hall', 'aldric', 'isadora'), P('throne_room', 'isadora')],
    ],
  }),
  A({
    id: 'A14', chapter: 2, index: 4, difficulty: 4, panels: 8, slotsPerPanel: 3,
    cast: ['oliver', 'aurora', 'victor', 'rose', 'sebastian'],
    scenes: ['garden', 'village', 'balcony', 'engagement', 'wedding', 'ball'],
    items: ['love_letter', 'ring'],
    initial: { ruler: 'aurora', objects: { crown: 'aurora' }, roles: [{ who: 'aurora', role: 'monarch' }] },
    win: { role: { who: 'oliver', is: ['monarch'] }, hint: 'hint.a.peasant_king' },
    parPanels: 4,
    solutions: [
      [P('village', 'oliver', 'aurora'), P('garden', 'aurora', 'oliver'), P('balcony', 'oliver', 'aurora', 'ring'), P('wedding', 'oliver', 'aurora')],
      [P('village', 'aurora', 'oliver'), P('garden', 'oliver', 'aurora'), P('village', 'oliver', 'aurora', 'love_letter'), P('engagement', 'aurora', 'oliver'), P('wedding', 'aurora', 'oliver')],
      [P('garden', 'oliver', 'aurora'), P('garden', 'oliver', 'aurora'), P('balcony', 'aurora', 'oliver'), P('village', 'oliver', 'aurora', 'ring'), P('wedding', 'oliver', 'aurora', 'rose')],
    ],
    counterexamples: [
      [P('garden', 'oliver', 'aurora'), P('village', 'oliver', 'aurora'), P('garden', 'aurora', 'oliver'), P('wedding', 'oliver', 'aurora')],
      [P('ball', 'oliver', 'aurora'), P('balcony', 'oliver', 'aurora', 'ring'), P('wedding', 'oliver', 'aurora')],
      [P('garden', 'oliver', 'aurora'), P('village', 'oliver', 'aurora'), P('garden', 'aurora', 'oliver'), P('balcony', 'oliver', 'aurora'), P('wedding', 'oliver', 'aurora')],
    ],
  }),
  A({
    id: 'A15', chapter: 2, index: 5, difficulty: 2, panels: 6, slotsPerPanel: 3,
    cast: ['aldric', 'isadora', 'lucian', 'morgana', 'grim', 'elara', 'roland'],
    scenes: ['village', 'witch_hut', 'throne_room', 'forest', 'castle', 'church'],
    items: [],
    initial: {
      ruler: 'aldric',
      objects: { crown: 'aldric' },
      flags: [{ who: 'aldric', flag: 'doomed' }],
      relations: [{ a: 'morgana', b: 'lucian', aff: -3 }, { a: 'morgana', b: 'isadora', aff: -3 }],
    },
    win: {
      all: [
        { ruler: { is: null }, hint: 'hint.a.empty_kingdom' },
        {
          every: {
            vars: ['x'],
            of: ['aldric', 'isadora', 'lucian'],
            where: { any: [{ alive: { who: '$x', is: false } }, { cursed: { who: '$x', is: true } }, { flag: { who: '$x', flag: 'imprisoned' } }] },
          },
          hint: 'hint.a.royals_gone',
        },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('village', 'aldric', 'isadora'), P('forest', 'aldric', 'isadora', 'grim')],
      [P('village', 'aldric', 'grim'), P('witch_hut', 'morgana', 'lucian'), P('witch_hut', 'morgana', 'isadora')],
      [P('witch_hut', 'morgana', 'isadora'), P('witch_hut', 'lucian', 'morgana'), P('forest', 'aldric', 'grim')],
      [P('witch_hut', 'morgana', 'lucian'), P('village', 'grim', 'aldric', 'roland'), P('witch_hut', 'isadora', 'morgana')],
    ],
    counterexamples: [
      [P('village', 'aldric', 'grim'), P('witch_hut', 'morgana', 'lucian', 'isadora')],
      [P('village', 'aldric', 'grim'), P('witch_hut', 'morgana', 'lucian', 'elara'), P('witch_hut', 'morgana', 'isadora')],
      [P('forest', 'aldric', 'grim', 'roland'), P('witch_hut', 'morgana', 'lucian'), P('witch_hut', 'morgana', 'isadora')],
    ],
  }),
  A({
    id: 'A16', chapter: 2, index: 6, difficulty: 2, panels: 5, slotsPerPanel: 3,
    cast: ['aldric', 'felix', 'victor', 'sebastian', 'roland', 'rose'],
    scenes: ['royal_hall', 'castle', 'throne_room', 'tavern', 'village'],
    items: [],
    constraints: [{ kind: 'maxCast', n: 2 }],
    initial: { ruler: 'aldric', objects: { crown: 'aldric' } },
    win: { exists: { vars: ['x'], where: { all: [{ ruler: { is: '$x' } }, { flag: { who: '$x', flag: 'usurper' } }] } }, hint: 'hint.a.impostor' },
    parPanels: 2,
    solutions: [
      [P('tavern', 'aldric', 'felix'), P('throne_room', 'felix')],
      [P('royal_hall', 'aldric', 'felix'), P('castle', 'aldric', 'felix'), P('throne_room', 'felix')],
      [P('village', 'aldric', 'felix'), P('castle', 'felix', 'aldric'), P('throne_room', 'felix')],
      [P('tavern', 'aldric', 'felix'), P('royal_hall', 'aldric', 'felix'), P('throne_room', 'felix')],
    ],
    counterexamples: [
      [P('castle', 'aldric', 'felix'), P('throne_room', 'felix')],
      [P('royal_hall', 'aldric', 'felix'), P('castle', 'aldric', 'felix', 'sebastian'), P('throne_room', 'felix')],
      [P('royal_hall', 'aldric', 'felix'), P('castle', 'aldric', 'felix'), P('throne_room', 'felix', 'aldric')],
    ],
  }),
  A({
    id: 'A17', chapter: 2, index: 7, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['aldric', 'felix', 'lucian', 'roland', 'isadora', 'sebastian'],
    scenes: ['castle', 'throne_room', 'tavern', 'royal_hall', 'village'],
    items: [],
    initial: {
      ruler: 'aldric',
      objects: { crown: 'aldric' },
      relations: [{ a: 'aldric', b: 'felix', trust: 1 }, { a: 'roland', b: 'lucian', aff: 2, trust: 2 }, { a: 'lucian', b: 'isadora', trust: 1 }, { a: 'felix', b: 'sebastian', aff: -2 }],
    },
    win: { count: { event: { type: ['stole_crown', 'lost_wager', 'crown_reclaimed', 'dragon_took_crown', 'crowned'] }, min: 4 }, hint: 'hint.a.crown_hands' },
    parPanels: 4,
    solutions: [
      [P('castle', 'aldric', 'felix'), P('throne_room', 'felix'), P('throne_room', 'felix', 'lucian', 'roland'), P('castle', 'lucian', 'isadora')],
      [P('tavern', 'aldric', 'felix'), P('throne_room', 'felix'), P('throne_room', 'lucian', 'roland', 'felix'), P('castle', 'isadora', 'lucian')],
      [P('castle', 'aldric', 'felix'), P('throne_room', 'aldric', 'felix'), P('tavern', 'aldric', 'isadora'), P('castle', 'aldric', 'isadora'), P('throne_room', 'isadora')],
    ],
    counterexamples: [
      [P('castle', 'aldric', 'felix'), P('throne_room', 'felix'), P('throne_room', 'felix', 'lucian')],
      [P('castle', 'aldric', 'felix', 'sebastian'), P('throne_room', 'felix'), P('throne_room', 'felix', 'lucian', 'roland'), P('castle', 'lucian', 'isadora')],
      [P('castle', 'aldric', 'felix'), P('throne_room', 'felix', 'sebastian'), P('throne_room', 'felix', 'lucian', 'roland'), P('castle', 'lucian', 'isadora')],
    ],
  }),
  A({
    id: 'A18', chapter: 2, index: 8, difficulty: 2, panels: 5, slotsPerPanel: 3,
    cast: ['sebastian', 'aldric', 'felix', 'roland', 'rose'],
    scenes: ['royal_hall', 'castle', 'tavern', 'village', 'garden'],
    items: [],
    initial: { ruler: 'aldric', objects: { crown: 'aldric' }, relations: [{ a: 'sebastian', b: 'aldric', aff: 2, trust: 1 }, { a: 'felix', b: 'rose', aff: -2 }] },
    win: {
      all: [
        { event: { type: 'theft_foiled', actor: 'sebastian' }, hint: 'hint.a.servant_guard' },
        { friends: { a: 'aldric', b: 'sebastian' }, hint: 'hint.a.servant_friend' },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('village', 'sebastian', 'aldric', 'felix'), P('castle', 'sebastian', 'aldric', 'felix')],
      [P('garden', 'aldric', 'felix'), P('castle', 'aldric', 'felix', 'sebastian'), P('village', 'aldric', 'sebastian')],
      [P('royal_hall', 'aldric', 'felix', 'sebastian'), P('castle', 'sebastian', 'aldric', 'felix'), P('tavern', 'sebastian', 'aldric')],
      [P('village', 'sebastian', 'aldric'), P('garden', 'felix', 'aldric'), P('castle', 'felix', 'sebastian', 'aldric')],
    ],
    counterexamples: [
      [P('castle', 'aldric', 'felix', 'sebastian'), P('village', 'aldric', 'sebastian')],
      [P('garden', 'aldric', 'felix'), P('castle', 'aldric', 'felix', 'roland'), P('village', 'aldric', 'sebastian')],
      [P('royal_hall', 'aldric', 'felix'), P('royal_hall', 'aldric', 'felix'), P('castle', 'aldric', 'felix', 'sebastian')],
    ],
  }),
  A({
    id: 'A19', chapter: 2, index: 9, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['felix', 'aurora', 'aldric', 'rose', 'oliver', 'roland'],
    scenes: ['garden', 'ball', 'village', 'engagement', 'wedding', 'throne_room'],
    items: ['ring'],
    constraints: [{ kind: 'forbidEvents', types: ['crowned'], key: 'constraint.no_coronation' }],
    initial: { ruler: 'aldric', objects: { crown: 'aldric' } },
    win: { all: [{ role: { who: 'felix', is: ['royal', 'monarch'] }, hint: 'hint.a.outcast_royal' }, { role: { who: 'felix', is: ['outcast'], initial: true } }] },
    parPanels: 3,
    solutions: [
      [P('garden', 'felix', 'aurora'), P('garden', 'aurora', 'felix', 'ring'), P('wedding', 'felix', 'aurora')],
      [P('village', 'aurora', 'felix'), P('garden', 'felix', 'aurora'), P('engagement', 'felix', 'aurora'), P('wedding', 'aurora', 'felix')],
      [P('garden', 'aurora', 'felix'), P('village', 'felix', 'aurora'), P('ball', 'felix', 'aurora', 'ring'), P('wedding', 'felix', 'aurora', 'oliver')],
    ],
    counterexamples: [
      [P('ball', 'felix', 'aurora', 'ring'), P('wedding', 'felix', 'aurora')],
      [P('garden', 'felix', 'rose'), P('garden', 'rose', 'felix', 'ring'), P('wedding', 'felix', 'rose')],
      [P('garden', 'felix', 'aurora'), P('garden', 'aurora', 'felix', 'ring'), P('engagement', 'felix', 'aurora')],
    ],
  }),
  A({
    id: 'A20', chapter: 2, index: 10, difficulty: 2, panels: 5, slotsPerPanel: 3,
    cast: ['aldric', 'roland', 'sebastian', 'rose', 'felix', 'isadora'],
    scenes: ['tavern', 'village', 'royal_hall', 'castle', 'throne_room'],
    items: [],
    initial: { ruler: 'aldric', objects: { crown: 'aldric' } },
    win: {
      all: [
        { holds: { who: 'aldric', object: 'crown' }, hint: 'hint.a.king_keeps_crown' },
        { every: { vars: ['x'], of: ['roland', 'sebastian', 'rose'], where: { friends: { a: 'aldric', b: '$x' } } }, hint: 'hint.a.kingdom_friends' },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('tavern', 'aldric', 'roland', 'sebastian'), P('tavern', 'aldric', 'rose')],
      [P('tavern', 'rose', 'aldric', 'roland'), P('tavern', 'sebastian', 'aldric')],
      [P('village', 'aldric', 'rose'), P('tavern', 'aldric', 'sebastian', 'roland'), P('village', 'rose', 'aldric', 'sebastian'), P('tavern', 'rose', 'aldric')],
    ],
    counterexamples: [
      [P('tavern', 'aldric', 'roland', 'felix'), P('tavern', 'aldric', 'rose', 'sebastian')],
      [P('tavern', 'aldric', 'roland', 'sebastian')],
      [P('royal_hall', 'aldric', 'roland', 'isadora'), P('tavern', 'aldric', 'roland', 'sebastian'), P('tavern', 'aldric', 'rose')],
    ],
  }),

  // ───────────────────────── Supernatural Challenges ─────────────────────────
  A({
    id: 'A21', chapter: 3, index: 1, difficulty: 3, panels: 7, slotsPerPanel: 4,
    cast: ['grim', 'oliver', 'adrian', 'rose', 'cedric', 'elara'],
    scenes: ['ball', 'forest', 'village', 'garden', 'cemetery'],
    items: [],
    initial: { flags: ['oliver', 'adrian', 'rose', 'cedric'].map((who) => ({ who, flag: 'doomed' })) },
    win: { every: { vars: ['x'], of: ['oliver', 'adrian', 'rose', 'cedric'], where: { ghost: { who: '$x', is: true } } }, hint: 'hint.a.all_ghosts' },
    parPanels: 3,
    solutions: [
      [P('forest', 'adrian', 'rose', 'cedric'), P('ball', 'grim', 'oliver', 'adrian', 'rose'), P('ball', 'grim', 'cedric', 'elara')],
      [P('forest', 'cedric', 'rose', 'adrian'), P('ball', 'cedric', 'elara'), P('village', 'grim', 'oliver', 'adrian', 'rose'), P('village', 'grim', 'cedric')],
      [P('ball', 'cedric', 'elara'), P('forest', 'adrian', 'rose', 'cedric'), P('village', 'oliver', 'grim'), P('garden', 'grim', 'adrian', 'rose', 'cedric')],
      [P('ball', 'cedric', 'elara'), P('forest', 'rose', 'cedric', 'adrian'), P('village', 'grim', 'adrian', 'rose', 'oliver'), P('village', 'cedric', 'grim', 'elara')],
    ],
    counterexamples: [
      [P('village', 'grim', 'oliver', 'adrian', 'rose'), P('village', 'grim', 'cedric')],
      [P('ball', 'adrian', 'rose'), P('ball', 'cedric', 'elara'), P('village', 'grim', 'oliver', 'adrian', 'rose'), P('village', 'grim', 'cedric')],
      [P('ball', 'adrian', 'rose'), P('forest', 'cedric', 'rose', 'adrian'), P('village', 'grim', 'oliver', 'adrian', 'rose'), P('village', 'grim', 'cedric')],
    ],
  }),
  A({
    id: 'A22', chapter: 3, index: 2, difficulty: 1, panels: 4, slotsPerPanel: 3,
    cast: ['dracula', 'adrian', 'eleanor', 'aurora', 'rose', 'cedric', 'oliver'],
    scenes: ['tavern', 'vampire_manor', 'village', 'garden', 'ball'],
    items: [],
    win: { countWhere: { vars: ['x'], where: { friends: { a: 'dracula', b: '$x' } }, min: 3 }, hint: 'hint.a.vampire_friends' },
    parPanels: 2,
    solutions: [
      [P('tavern', 'dracula', 'adrian', 'aurora'), P('tavern', 'dracula', 'eleanor')],
      [P('tavern', 'adrian', 'eleanor', 'dracula'), P('tavern', 'aurora', 'dracula')],
      [P('tavern', 'aurora', 'eleanor', 'dracula'), P('tavern', 'adrian', 'dracula')],
    ],
    counterexamples: [
      [P('tavern', 'dracula', 'rose', 'cedric'), P('tavern', 'dracula', 'oliver')],
      [P('village', 'dracula', 'adrian', 'aurora'), P('garden', 'dracula', 'eleanor')],
      [P('tavern', 'dracula', 'adrian', 'aurora')],
    ],
  }),
  A({
    id: 'A23', chapter: 3, index: 3, difficulty: 1, panels: 4, slotsPerPanel: 3,
    cast: ['victor', 'morgana', 'rose', 'oliver', 'eleanor', 'roland'],
    scenes: ['witch_hut', 'village', 'tavern', 'garden', 'laboratory'],
    items: [],
    initial: { relations: [{ a: 'morgana', b: 'victor', aff: -3 }] },
    win: {
      all: [
        { cursed: { who: 'victor', curse: 'beast_form', is: true }, hint: 'hint.a.make_monster' },
        { count: { event: { type: 'frightened', target: 'victor' }, min: 2 }, hint: 'hint.a.scare_town' },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('witch_hut', 'morgana', 'victor'), P('village', 'victor', 'rose', 'oliver')],
      [P('witch_hut', 'victor', 'morgana', 'oliver'), P('garden', 'rose', 'oliver', 'victor')],
      [P('witch_hut', 'morgana', 'victor'), P('tavern', 'oliver', 'victor', 'rose')],
    ],
    counterexamples: [
      [P('witch_hut', 'morgana', 'victor'), P('village', 'victor', 'eleanor', 'roland')],
      [P('witch_hut', 'morgana', 'victor'), P('garden', 'victor', 'rose')],
      [P('village', 'victor', 'rose', 'oliver'), P('witch_hut', 'morgana', 'victor')],
    ],
  }),
  A({
    id: 'A24', chapter: 3, index: 4, difficulty: 1, panels: 4, slotsPerPanel: 3,
    cast: ['gabriel', 'lucifer', 'lilith', 'grim', 'chronos', 'rose'],
    scenes: ['garden', 'ball', 'village', 'heaven', 'church'],
    items: [],
    win: {
      exists: {
        vars: ['x', 'y'],
        where: { all: [{ any: [{ same: { a: '$x', b: 'gabriel' } }, { same: { a: '$x', b: 'lucifer' } }, { same: { a: '$x', b: 'lilith' } }, { same: { a: '$x', b: 'grim' } }, { same: { a: '$x', b: 'chronos' } }] }, { any: [{ same: { a: '$y', b: 'gabriel' } }, { same: { a: '$y', b: 'lucifer' } }, { same: { a: '$y', b: 'lilith' } }, { same: { a: '$y', b: 'grim' } }, { same: { a: '$y', b: 'chronos' } }] }, couple('$x', '$y')] },
      },
      hint: 'hint.a.immortal_love',
    },
    parPanels: 2,
    solutions: [
      [P('garden', 'gabriel', 'lucifer'), P('garden', 'lucifer', 'gabriel')],
      [P('village', 'lilith', 'gabriel'), P('garden', 'gabriel', 'lilith')],
      [P('garden', 'lucifer', 'gabriel', 'rose'), P('village', 'gabriel', 'lucifer'), P('ball', 'gabriel', 'lucifer')],
    ],
    counterexamples: [
      [P('garden', 'lucifer', 'lilith'), P('garden', 'lucifer', 'lilith')],
      [P('garden', 'grim', 'chronos'), P('garden', 'grim', 'chronos')],
      [P('garden', 'gabriel', 'lucifer')],
    ],
  }),
  A({
    id: 'A25', chapter: 3, index: 5, difficulty: 2, panels: 4, slotsPerPanel: 3,
    cast: ['morgana', 'lucian', 'eleanor', 'rose', 'elara', 'aurora'],
    scenes: ['witch_hut', 'magic_mirror', 'laboratory', 'magic_circle', 'village'],
    items: [],
    constraints: [{ kind: 'maxCast', n: 3 }],
    initial: { relations: [{ a: 'morgana', b: 'lucian', aff: -3 }] },
    win: { cursed: { who: 'morgana', is: true }, hint: 'hint.a.witch_cursed' },
    parPanels: 2,
    solutions: [
      [P('witch_hut', 'morgana', 'lucian', 'eleanor'), P('magic_mirror', 'morgana', 'eleanor')],
      [P('witch_hut', 'rose', 'morgana', 'lucian'), P('magic_mirror', 'rose', 'morgana', 'lucian')],
      [P('witch_hut', 'morgana', 'lucian', 'eleanor'), P('village', 'eleanor', 'morgana'), P('magic_mirror', 'eleanor', 'morgana')],
    ],
    counterexamples: [
      [P('witch_hut', 'morgana', 'lucian'), P('magic_mirror', 'morgana', 'eleanor')],
      [P('witch_hut', 'morgana', 'lucian', 'eleanor'), P('magic_mirror', 'eleanor', 'lucian')],
      [P('witch_hut', 'morgana', 'lucian', 'elara'), P('magic_mirror', 'morgana', 'elara')],
    ],
  }),
  A({
    id: 'A26', chapter: 3, index: 6, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['ember', 'aurora', 'lucian', 'rose', 'roland', 'isadora'],
    scenes: ['garden', 'ball', 'dragon_cave', 'wedding', 'engagement', 'village'],
    items: ['ring'],
    win: { exists: { vars: ['y'], where: married('ember', '$y') }, hint: 'hint.a.dragon_wedding' },
    parPanels: 4,
    solutions: [
      [P('garden', 'ember', 'aurora'), P('garden', 'aurora', 'ember'), P('garden', 'ember', 'aurora', 'ring'), P('wedding', 'ember', 'aurora')],
      [P('village', 'ember', 'aurora'), P('garden', 'aurora', 'ember'), P('garden', 'ember', 'aurora'), P('engagement', 'ember', 'aurora'), P('wedding', 'aurora', 'ember')],
      [P('garden', 'ember', 'aurora'), P('village', 'aurora', 'ember'), P('garden', 'aurora', 'ember', 'ring'), P('wedding', 'ember', 'aurora', 'rose')],
    ],
    counterexamples: [
      [P('garden', 'ember', 'aurora'), P('garden', 'aurora', 'ember', 'ring'), P('wedding', 'ember', 'aurora')],
      [P('garden', 'ember', 'lucian'), P('garden', 'ember', 'lucian'), P('garden', 'ember', 'lucian', 'ring'), P('wedding', 'ember', 'lucian')],
      [P('garden', 'ember', 'aurora'), P('garden', 'aurora', 'ember'), P('garden', 'ember', 'aurora', 'ring')],
    ],
  }),
  A({
    id: 'A27', chapter: 3, index: 7, difficulty: 1, panels: 5, slotsPerPanel: 3,
    cast: ['phantom', 'aldric', 'lilith', 'rose', 'eleanor', 'roland'],
    scenes: ['argument', 'hall_of_illusions', 'throne_room', 'cemetery', 'library'],
    items: [],
    initial: { ruler: 'aldric', objects: { crown: 'aldric' } },
    win: { exists: { vars: ['x'], where: { all: [{ ghost: { who: '$x', is: true } }, { ruler: { is: '$x' } }] } }, hint: 'hint.a.ghost_king' },
    parPanels: 2,
    solutions: [
      [P('argument', 'aldric', 'rose'), P('hall_of_illusions', 'lilith', 'aldric', 'phantom')],
      [P('argument', 'phantom', 'roland'), P('hall_of_illusions', 'phantom', 'aldric', 'lilith')],
      [P('argument', 'aldric', 'phantom'), P('hall_of_illusions', 'lilith', 'phantom', 'aldric')],
    ],
    counterexamples: [
      [P('hall_of_illusions', 'lilith', 'aldric', 'phantom')],
      [P('argument', 'aldric', 'rose'), P('hall_of_illusions', 'lilith', 'aldric', 'phantom'), P('library', 'phantom', 'eleanor')],
      [P('argument', 'aldric', 'rose'), P('hall_of_illusions', 'lilith', 'aldric', 'rose')],
    ],
  }),
  A({
    id: 'A28', chapter: 3, index: 8, difficulty: 1, panels: 4, slotsPerPanel: 3,
    cast: ['morgana', 'victor', 'elara', 'rose', 'eleanor'],
    scenes: ['witch_hut', 'magic_circle', 'laboratory', 'magic_mirror', 'village'],
    items: [],
    initial: { relations: [{ a: 'morgana', b: 'victor', aff: -3 }] },
    win: {
      exists: {
        vars: ['v'],
        where: {
          all: [
            { event: { type: 'spell_misfired', target: '$v' }, hint: 'hint.a.clumsy_spell' },
            { event: { type: 'curse_broken', target: '$v' }, hint: 'hint.a.fix_accident' },
          ],
        },
      },
      hint: 'hint.a.clumsy_spell',
    },
    parPanels: 2,
    solutions: [
      [P('witch_hut', 'morgana', 'victor', 'elara'), P('magic_circle', 'morgana', 'elara')],
      [P('witch_hut', 'morgana', 'elara', 'victor'), P('magic_circle', 'victor', 'morgana')],
      [P('witch_hut', 'morgana', 'victor', 'elara'), P('village', 'elara', 'rose'), P('magic_circle', 'elara', 'morgana', 'rose')],
    ],
    counterexamples: [
      [P('witch_hut', 'morgana', 'victor'), P('magic_circle', 'morgana', 'victor')],
      [P('witch_hut', 'morgana', 'victor', 'elara'), P('laboratory', 'elara', 'eleanor')],
      [P('witch_hut', 'morgana', 'victor', 'elara')],
    ],
  }),
  A({
    id: 'A29', chapter: 3, index: 9, difficulty: 2, panels: 4, slotsPerPanel: 3,
    cast: ['eleanor', 'morgana', 'lucian', 'aurora', 'rose', 'felix'],
    scenes: ['witch_hut', 'magic_mirror', 'village', 'ball', 'library'],
    items: ['mask'],
    constraints: [{ kind: 'lastScene', scenes: ['magic_mirror'] }, { kind: 'uniqueScenes' }],
    initial: { relations: [{ a: 'morgana', b: 'lucian', aff: -3 }, { a: 'aurora', b: 'lucian', aff: 2, love: true }] },
    win: {
      count: { event: { type: ['mirror_revealed', 'identity_revealed', 'curse_reflected', 'curse_broken', 'illusion_dispelled'], inLastPanel: true }, distinct: 'type', min: 3 },
      hint: 'hint.a.three_truths',
    },
    parPanels: 2,
    solutions: [
      [P('witch_hut', 'morgana', 'lucian', 'eleanor'), P('magic_mirror', 'eleanor', 'morgana', 'lucian')],
      [P('witch_hut', 'eleanor', 'morgana', 'lucian'), P('magic_mirror', 'lucian', 'eleanor', 'morgana')],
      [P('witch_hut', 'rose', 'morgana', 'lucian'), P('magic_mirror', 'rose', 'morgana', 'lucian')],
    ],
    counterexamples: [
      [P('witch_hut', 'morgana', 'lucian', 'eleanor'), P('magic_mirror', 'eleanor', 'morgana')],
      [P('witch_hut', 'morgana', 'lucian', 'eleanor'), P('magic_mirror', 'eleanor', 'morgana', 'lucian'), P('village', 'rose', 'felix')],
      [P('witch_hut', 'morgana', 'lucian'), P('magic_mirror', 'eleanor', 'morgana', 'lucian')],
    ],
  }),
  A({
    id: 'A30', chapter: 3, index: 10, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'lucian', 'eleanor', 'isadora', 'aldric', 'morgana'],
    scenes: ['garden', 'laboratory', 'funeral', 'afterlife_gate', 'cemetery', 'village'],
    items: [],
    initial: {
      dead: ['aldric'],
      romances: [{ a: 'adrian', b: 'rose', status: 'broken' }],
      curses: [{ who: 'lucian', curse: 'eternal_sleep' }],
      notes: { 'curse:lucian': ['morgana', 'eternal_sleep'] },
      relations: [
        { a: 'adrian', b: 'rose', aff: 2, trust: 1, love: true, mutual: true },
        { a: 'isadora', b: 'aldric', aff: 3, love: true },
      ],
    },
    win: {
      all: [
        { event: { type: 'became_couple', data: { reunited: true } }, hint: 'hint.a.second_love' },
        { event: { type: 'curse_broken' }, hint: 'hint.a.second_curse' },
        { event: { type: 'returned_from_beyond' }, hint: 'hint.a.second_life' },
      ],
    },
    parPanels: 4,
    solutions: [
      [P('garden', 'adrian', 'rose'), P('laboratory', 'lucian', 'eleanor'), P('funeral', 'isadora', 'aldric'), P('afterlife_gate', 'isadora', 'aldric')],
      [P('cemetery', 'aldric', 'isadora'), P('afterlife_gate', 'aldric', 'isadora'), P('laboratory', 'eleanor', 'lucian', 'morgana'), P('garden', 'rose', 'adrian')],
      [P('laboratory', 'morgana', 'lucian'), P('funeral', 'aldric', 'isadora', 'adrian'), P('afterlife_gate', 'isadora', 'aldric', 'adrian'), P('garden', 'adrian', 'rose', 'isadora')],
    ],
    counterexamples: [
      [P('garden', 'adrian', 'rose'), P('laboratory', 'lucian', 'eleanor'), P('afterlife_gate', 'isadora', 'aldric')],
      [P('garden', 'adrian', 'rose'), P('laboratory', 'lucian', 'rose'), P('funeral', 'isadora', 'aldric'), P('afterlife_gate', 'isadora', 'aldric')],
      [P('village', 'adrian', 'rose'), P('laboratory', 'lucian', 'eleanor'), P('funeral', 'isadora', 'aldric'), P('afterlife_gate', 'isadora', 'aldric')],
    ],
  }),

  // ───────────────────────── Chaos Challenges ─────────────────────────
  A({
    id: 'A31', chapter: 4, index: 1, difficulty: 1, panels: 5, slotsPerPanel: 3,
    cast: ['isadora', 'felix', 'rose', 'oliver', 'lucian', 'eleanor', 'aldric'],
    scenes: ['tavern', 'marketplace', 'royal_hall', 'library', 'village'],
    items: [],
    constraints: [{ kind: 'forbidEvents', types: ['lie_exposed', 'truth_revealed', 'testified', 'confessed', 'mirror_revealed', 'identity_revealed'], key: 'constraint.no_truth' }],
    initial: { relations: [{ a: 'rose', b: 'isadora', trust: 1 }, { a: 'oliver', b: 'isadora', trust: 1 }, { a: 'isadora', b: 'aldric', aff: -2 }] },
    win: { all: [{ count: { event: { type: 'believed_lie' }, min: 3 }, hint: 'hint.a.nobody_truth' }, { count: { event: { type: 'lie' }, max: 1 }, hint: 'hint.a.one_liar' }] },
    parPanels: 2,
    solutions: [
      [P('tavern', 'isadora', 'lucian'), P('marketplace', 'lucian')],
      [P('village', 'isadora', 'rose', 'oliver'), P('tavern', 'rose', 'lucian')],
      [P('marketplace', 'isadora', 'lucian', 'rose'), P('tavern', 'oliver', 'lucian')],
    ],
    counterexamples: [
      [P('tavern', 'isadora', 'lucian')],
      [P('tavern', 'isadora', 'lucian'), P('marketplace', 'isadora'), P('library', 'eleanor', 'lucian')],
      [P('village', 'isadora', 'eleanor'), P('village', 'isadora', 'eleanor')],
    ],
  }),
  A({
    id: 'A32', chapter: 4, index: 2, difficulty: 3, panels: 6, slotsPerPanel: 3,
    cast: ['felix', 'aldric', 'blake', 'arthur', 'rose', 'roland'],
    scenes: ['castle', 'crime_scene', 'detective_office', 'court', 'prison', 'village'],
    items: [],
    initial: { ruler: 'aldric', objects: { crown: 'aldric' }, relations: [{ a: 'aldric', b: 'felix', trust: 1 }] },
    win: {
      all: [
        { event: { type: 'named_culprit' }, hint: 'hint.a.someone_accused' },
        { event: { type: 'acquitted' }, hint: 'hint.a.all_acquitted' },
        { count: { event: { type: ['convicted', 'wrongly_convicted'] }, max: 0 } },
        { every: { vars: ['x'], where: { not: { flag: { who: '$x', flag: 'imprisoned' } } } } },
      ],
    },
    parPanels: 3,
    solutions: [
      [P('castle', 'felix', 'aldric', 'arthur'), P('detective_office', 'blake', 'arthur', 'rose'), P('court', 'felix', 'arthur', 'rose')],
      [P('castle', 'aldric', 'felix'), P('crime_scene', 'blake', 'aldric'), P('detective_office', 'blake'), P('court', 'arthur', 'felix')],
      [P('castle', 'felix', 'aldric'), P('detective_office', 'blake', 'aldric', 'rose'), P('crime_scene', 'blake', 'rose', 'roland'), P('court', 'arthur', 'rose', 'roland')],
      [P('castle', 'aldric', 'felix'), P('crime_scene', 'aldric', 'blake'), P('detective_office', 'blake', 'felix'), P('court', 'felix', 'arthur')],
    ],
    counterexamples: [
      [P('castle', 'aldric', 'felix'), P('crime_scene', 'blake', 'aldric'), P('detective_office', 'blake'), P('court', 'aldric', 'felix')],
      [P('castle', 'aldric', 'felix'), P('detective_office', 'blake', 'aldric', 'rose'), P('court', 'arthur', 'rose')],
      [P('castle', 'aldric', 'felix'), P('crime_scene', 'blake', 'aldric')],
    ],
  }),
  A({
    id: 'A33', chapter: 4, index: 3, difficulty: 5, panels: 8, slotsPerPanel: 3,
    cast: ['roland', 'felix', 'rose', 'sebastian', 'isadora'],
    scenes: ['argument', 'reconciliation', 'tavern', 'village'],
    items: [],
    constraints: [{ kind: 'maxCast', n: 3 }],
    win: {
      all: [
        { count: { event: { type: 'argued', between: ['roland', 'felix'] }, min: 3 }, hint: 'hint.a.argue_more' },
        { friends: { a: 'roland', b: 'felix' }, hint: 'hint.a.still_friends' },
      ],
    },
    parPanels: 6,
    solutions: [
      [P('argument', 'roland', 'felix'), P('argument', 'roland', 'felix'), P('argument', 'roland', 'felix'), P('reconciliation', 'roland', 'felix', 'rose'), P('reconciliation', 'roland', 'felix', 'rose'), P('tavern', 'roland', 'felix')],
      [P('argument', 'felix', 'roland'), P('argument', 'felix', 'roland'), P('argument', 'roland', 'felix'), P('reconciliation', 'roland', 'felix', 'sebastian'), P('reconciliation', 'felix', 'roland', 'sebastian'), P('tavern', 'felix', 'roland')],
      [P('argument', 'roland', 'felix'), P('argument', 'roland', 'felix'), P('reconciliation', 'roland', 'felix', 'rose'), P('argument', 'roland', 'felix'), P('reconciliation', 'roland', 'felix', 'rose'), P('tavern', 'roland', 'felix')],
    ],
    counterexamples: [
      [P('argument', 'roland', 'felix'), P('argument', 'roland', 'felix'), P('argument', 'roland', 'felix'), P('reconciliation', 'roland', 'felix', 'isadora'), P('tavern', 'roland', 'felix')],
      [P('argument', 'roland', 'felix'), P('argument', 'roland', 'felix'), P('argument', 'roland', 'felix'), P('reconciliation', 'roland', 'felix'), P('tavern', 'roland', 'felix')],
      [P('argument', 'roland', 'felix', 'sebastian'), P('reconciliation', 'roland', 'felix', 'sebastian'), P('tavern', 'roland', 'felix', 'sebastian')],
    ],
  }),
  A({
    id: 'A34', chapter: 4, index: 4, difficulty: 4, panels: 5, slotsPerPanel: 3,
    cast: ['cedric', 'adrian', 'rose', 'oliver', 'victor'],
    scenes: ['bridge', 'forest', 'breakup', 'ball', 'village'],
    items: [],
    initial: {
      romances: [{ a: 'adrian', b: 'rose', status: 'together' }],
      friendships: [{ a: 'cedric', b: 'adrian', status: 'friends' }, { a: 'cedric', b: 'rose', status: 'friends' }],
      relations: [
        { a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true, mutual: true },
        { a: 'cedric', b: 'adrian', aff: 3, trust: 2, mutual: true },
        { a: 'cedric', b: 'rose', aff: 3, trust: 2, mutual: true },
      ],
    },
    win: { count: { event: { type: 'promise_broken' }, min: 3 }, hint: 'hint.a.three_promises' },
    parPanels: 3,
    solutions: [
      [P('bridge', 'cedric', 'rose', 'adrian'), P('forest', 'cedric', 'rose', 'adrian'), P('breakup', 'adrian', 'rose')],
      [P('bridge', 'adrian', 'rose', 'cedric'), P('breakup', 'rose', 'adrian'), P('forest', 'rose', 'cedric', 'adrian')],
      [P('bridge', 'cedric', 'adrian'), P('bridge', 'cedric', 'rose'), P('bridge', 'adrian', 'rose'), P('forest', 'adrian', 'rose', 'cedric'), P('breakup', 'adrian', 'rose')],
    ],
    counterexamples: [
      [P('bridge', 'cedric', 'rose', 'adrian'), P('forest', 'cedric', 'rose', 'adrian')],
      [P('forest', 'cedric', 'rose', 'adrian'), P('breakup', 'adrian', 'rose')],
      [P('bridge', 'cedric', 'rose', 'adrian'), P('breakup', 'adrian', 'rose')],
    ],
  }),
  A({
    id: 'A35', chapter: 4, index: 5, difficulty: 3, panels: 5, slotsPerPanel: 4,
    cast: ['adrian', 'rose', 'victor', 'eleanor', 'lilith', 'cedric'],
    scenes: ['ball', 'wedding', 'engagement', 'bedroom', 'garden', 'village'],
    items: ['mask'],
    constraints: [{ kind: 'lastScene', scenes: ['wedding'] }],
    initial: { romances: [{ a: 'adrian', b: 'rose', status: 'engaged' }], relations: [{ a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true, mutual: true }] },
    win: {
      count: { event: { type: ['wedding_objection', 'secrets_spilled', 'heart_inverted', 'broke_up', 'jealous', 'heartache', 'brawl'], inLastPanel: true }, distinct: 'type', min: 3 },
      hint: 'hint.a.worst_wedding',
    },
    parPanels: 2,
    solutions: [
      [P('ball', 'adrian', 'lilith', 'cedric'), P('wedding', 'adrian', 'rose', 'lilith', 'cedric')],
      [P('village', 'rose', 'mask'), P('ball', 'victor', 'rose'), P('wedding', 'adrian', 'rose', 'victor', 'lilith')],
      [P('garden', 'rose', 'mask', 'cedric'), P('ball', 'rose', 'victor', 'cedric'), P('wedding', 'victor', 'adrian', 'rose', 'lilith')],
      [P('village', 'rose', 'mask'), P('bedroom', 'victor', 'rose'), P('wedding', 'lilith', 'rose', 'adrian', 'victor')],
    ],
    counterexamples: [
      [P('wedding', 'adrian', 'rose', 'lilith')],
      [P('village', 'rose', 'mask'), P('ball', 'victor', 'rose', 'eleanor'), P('wedding', 'adrian', 'rose', 'victor', 'lilith')],
      [P('village', 'rose', 'mask'), P('ball', 'victor', 'rose'), P('wedding', 'adrian', 'rose', 'victor')],
    ],
  }),
  A({
    id: 'A36', chapter: 4, index: 6, difficulty: 1, panels: 5, slotsPerPanel: 3,
    cast: ['cedric', 'roland', 'rose', 'echo', 'oliver', 'ember'],
    scenes: ['forest', 'alt_reality', 'village', 'dragon_cave', 'tavern'],
    items: [],
    initial: { relations: [{ a: 'echo', b: 'cedric', trust: 1 }] },
    win: { event: { type: 'rescued', actor: 'cedric' }, hint: 'hint.a.coward_hero' },
    parPanels: 2,
    solutions: [
      [P('alt_reality', 'echo', 'cedric'), P('forest', 'cedric', 'rose')],
      [P('alt_reality', 'cedric', 'echo', 'oliver'), P('forest', 'oliver', 'cedric', 'rose')],
      [P('village', 'echo', 'cedric'), P('alt_reality', 'echo', 'cedric'), P('forest', 'rose', 'oliver', 'cedric')],
    ],
    counterexamples: [
      [P('forest', 'cedric', 'rose')],
      [P('alt_reality', 'echo', 'cedric'), P('forest', 'roland', 'cedric', 'rose')],
      [P('alt_reality', 'echo', 'oliver'), P('forest', 'cedric', 'rose')],
    ],
  }),
  A({
    id: 'A37', chapter: 4, index: 7, difficulty: 2, panels: 5, slotsPerPanel: 3,
    cast: ['fenrir', 'cedric', 'rose', 'sebastian', 'felix'],
    scenes: ['village', 'reconciliation', 'tavern', 'forest', 'garden'],
    items: [],
    win: { friends: { a: 'fenrir', b: 'cedric' }, hint: 'hint.a.coward_wolf' },
    parPanels: 2,
    solutions: [
      [P('reconciliation', 'fenrir', 'cedric', 'rose'), P('tavern', 'fenrir', 'cedric')],
      [P('reconciliation', 'cedric', 'fenrir', 'sebastian'), P('tavern', 'fenrir', 'cedric', 'rose')],
      [P('garden', 'cedric', 'fenrir'), P('reconciliation', 'fenrir', 'cedric', 'sebastian'), P('tavern', 'cedric', 'fenrir', 'rose')],
    ],
    counterexamples: [
      [P('village', 'fenrir', 'cedric'), P('tavern', 'fenrir', 'cedric')],
      [P('village', 'fenrir', 'cedric'), P('reconciliation', 'fenrir', 'cedric', 'felix'), P('tavern', 'fenrir', 'cedric')],
      [P('village', 'fenrir', 'cedric'), P('reconciliation', 'fenrir', 'cedric'), P('tavern', 'fenrir', 'cedric')],
    ],
  }),
  A({
    id: 'A38', chapter: 4, index: 8, difficulty: 5, panels: 7, slotsPerPanel: 3,
    cast: ['victor', 'rose', 'isadora', 'lucian', 'morgana', 'blake', 'arthur', 'aldric', 'felix'],
    scenes: ['ball', 'tavern', 'witch_hut', 'funeral', 'castle', 'detective_office', 'court'],
    items: ['mask'],
    initial: { ruler: 'aldric', objects: { crown: 'aldric' }, relations: [{ a: 'morgana', b: 'lucian', aff: -3 }, { a: 'aldric', b: 'felix', trust: 1 }] },
    win: {
      count: { event: { type: ['funeral_mistake', 'wrongly_convicted', 'fooled_by_disguise', 'believed_lie', 'spell_misfired'] }, distinct: 'type', min: 3 },
      hint: 'hint.a.misunderstandings',
    },
    parPanels: 5,
    solutions: [
      [P('tavern', 'felix', 'lucian'), P('witch_hut', 'morgana', 'lucian'), P('funeral', 'lucian', 'rose'), P('ball', 'rose', 'mask'), P('ball', 'victor', 'rose')],
      [P('ball', 'rose', 'mask'), P('ball', 'rose', 'victor'), P('tavern', 'lucian', 'felix'), P('witch_hut', 'morgana', 'lucian'), P('funeral', 'rose', 'lucian')],
      [P('tavern', 'felix', 'lucian'), P('castle', 'aldric', 'felix'), P('detective_office', 'blake', 'aldric', 'rose'), P('court', 'arthur', 'rose'), P('witch_hut', 'morgana', 'lucian'), P('funeral', 'lucian', 'victor')],
    ],
    counterexamples: [
      [P('ball', 'rose', 'mask', 'victor'), P('witch_hut', 'morgana', 'lucian')],
      [P('witch_hut', 'morgana', 'lucian'), P('funeral', 'lucian', 'rose')],
      [P('ball', 'victor', 'mask', 'rose'), P('witch_hut', 'morgana', 'lucian'), P('funeral', 'lucian', 'rose')],
    ],
  }),
  A({
    id: 'A39', chapter: 4, index: 9, difficulty: 5, panels: 8, slotsPerPanel: 3,
    cast: ['lucifer', 'eleanor', 'felix', 'victor', 'oliver', 'aldric', 'rose'],
    scenes: ['argument', 'devil_contract', 'village', 'tavern', 'garden', 'balcony'],
    items: [],
    initial: { ruler: 'aldric', objects: { jewel: 'aldric', crown: 'aldric' } },
    win: {
      all: [
        { every: { vars: ['x'], of: ['felix', 'victor', 'oliver'], where: { satisfied: { who: '$x', is: true } } }, hint: 'hint.a.devil_helps' },
        { count: { event: { type: 'devil_outwitted' }, min: 2 }, hint: 'hint.a.devil_tricked_help' },
        { every: { vars: ['x'], where: { not: { flag: { who: '$x', flag: 'soul_sold' } } } }, hint: 'hint.a.keep_souls' },
      ],
    },
    parPanels: 4,
    solutions: [
      [P('argument', 'felix', 'victor'), P('devil_contract', 'lucifer', 'eleanor', 'felix'), P('devil_contract', 'lucifer', 'eleanor', 'victor'), P('tavern', 'oliver', 'rose')],
      [P('tavern', 'oliver', 'rose'), P('argument', 'victor', 'felix'), P('devil_contract', 'victor', 'lucifer', 'eleanor'), P('devil_contract', 'felix', 'eleanor', 'lucifer')],
      [P('argument', 'felix', 'oliver'), P('devil_contract', 'eleanor', 'felix', 'lucifer'), P('argument', 'victor', 'rose'), P('devil_contract', 'eleanor', 'victor', 'lucifer'), P('tavern', 'rose', 'oliver')],
    ],
    counterexamples: [
      [P('argument', 'felix', 'victor'), P('devil_contract', 'lucifer', 'felix', 'victor'), P('tavern', 'oliver', 'rose')],
      [P('argument', 'felix', 'victor'), P('devil_contract', 'lucifer', 'eleanor', 'felix'), P('devil_contract', 'lucifer', 'eleanor', 'victor')],
      [P('argument', 'felix', 'victor'), P('devil_contract', 'lucifer', 'eleanor', 'felix'), P('tavern', 'oliver', 'rose')],
    ],
  }),
  A({
    id: 'A40', chapter: 4, index: 10, difficulty: 1, panels: 5, slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'oliver', 'victor', 'eleanor', 'roland'],
    scenes: ['argument', 'tavern', 'breakup', 'ball', 'village', 'garden'],
    items: [],
    constraints: [{ kind: 'forbidEvents', types: ['lie', 'whispered', 'persuaded', 'heart_inverted', 'secrets_spilled', 'cursed'], key: 'constraint.no_villainy' }],
    initial: {
      romances: [{ a: 'victor', b: 'eleanor', status: 'together' }],
      relations: [{ a: 'victor', b: 'eleanor', aff: 2, trust: 1, love: true, mutual: true }],
    },
    win: { count: { event: { type: ['broke_up', 'brawl', 'argued', 'jealous_rage', 'reconcile_failed'] }, min: 5 }, hint: 'hint.a.innocent_chaos' },
    parPanels: 2,
    solutions: [
      [P('argument', 'adrian', 'rose', 'oliver'), P('argument', 'victor', 'eleanor', 'roland')],
      [P('argument', 'victor', 'eleanor', 'adrian'), P('tavern', 'victor', 'eleanor', 'adrian')],
      [P('ball', 'adrian', 'rose'), P('argument', 'adrian', 'rose', 'roland'), P('argument', 'victor', 'eleanor')],
    ],
    counterexamples: [
      [P('argument', 'adrian', 'rose', 'oliver')],
      [P('argument', 'adrian', 'rose'), P('argument', 'victor', 'oliver')],
      [P('tavern', 'adrian', 'rose', 'oliver'), P('village', 'victor', 'eleanor')],
    ],
  }),

  // ───────────────────────── Mastermind Challenges ─────────────────────────
  A({
    id: 'A41', chapter: 5, index: 1, difficulty: 3, panels: 3, slotsPerPanel: 3,
    cast: ['aldric', 'felix', 'isadora', 'blake', 'arthur', 'roland'],
    scenes: ['castle', 'detective_office', 'court', 'crime_scene', 'tavern'],
    items: [],
    constraints: [{ kind: 'allPanels' }],
    initial: { ruler: 'aldric', objects: { crown: 'aldric' }, relations: [{ a: 'aldric', b: 'felix', trust: 1 }] },
    win: { event: { type: 'convicted', target: 'felix' }, hint: 'hint.a.theft_trial' },
    parPanels: 3,
    solutions: [
      [P('castle', 'aldric', 'felix', 'isadora'), P('detective_office', 'blake', 'isadora'), P('court', 'aldric', 'felix')],
      [P('castle', 'felix', 'isadora', 'aldric'), P('detective_office', 'isadora', 'blake', 'aldric'), P('court', 'felix', 'aldric', 'blake')],
      [P('castle', 'aldric', 'isadora', 'felix'), P('detective_office', 'blake', 'isadora', 'felix'), P('court', 'aldric', 'felix', 'isadora')],
    ],
    counterexamples: [
      [P('castle', 'aldric', 'felix', 'isadora'), P('detective_office', 'blake', 'isadora'), P('court', 'arthur', 'felix')],
      [P('castle', 'aldric', 'felix', 'roland'), P('detective_office', 'blake', 'roland'), P('court', 'aldric', 'felix')],
      [P('castle', 'aldric', 'felix'), P('detective_office', 'blake', 'aldric'), P('court', 'aldric', 'felix')],
    ],
  }),
  A({
    id: 'A42', chapter: 5, index: 2, difficulty: 2, panels: 5, slotsPerPanel: 3,
    cast: ['aurora', 'lucian', 'morgana', 'rose', 'oliver'],
    scenes: ['village', 'garden', 'witch_hut', 'ball', 'balcony'],
    items: [],
    constraints: [{ kind: 'forbidEvents', types: SPEECH, key: 'constraint.no_dialogue' }],
    initial: { relations: [{ a: 'morgana', b: 'lucian', aff: -3 }, { a: 'lucian', b: 'rose', aff: 2, love: true }] },
    win: { event: { type: 'curse_broken', target: 'lucian', data: { how: 'kiss' } }, hint: 'hint.a.silent_kiss' },
    parPanels: 3,
    solutions: [
      [P('garden', 'lucian', 'oliver'), P('witch_hut', 'lucian', 'morgana', 'oliver'), P('balcony', 'aurora', 'lucian', 'oliver')],
      [P('village', 'aurora', 'lucian'), P('garden', 'aurora', 'lucian'), P('witch_hut', 'morgana', 'lucian'), P('garden', 'aurora', 'lucian')],
      [P('garden', 'lucian', 'aurora'), P('garden', 'aurora', 'lucian'), P('witch_hut', 'lucian', 'morgana'), P('ball', 'aurora', 'lucian')],
      [P('village', 'lucian', 'aurora', 'oliver'), P('garden', 'aurora', 'lucian'), P('witch_hut', 'morgana', 'lucian'), P('balcony', 'lucian', 'aurora')],
    ],
    counterexamples: [
      [P('witch_hut', 'morgana', 'lucian'), P('garden', 'aurora', 'lucian')],
      [P('village', 'aurora', 'lucian'), P('garden', 'aurora', 'lucian'), P('witch_hut', 'morgana', 'lucian'), P('garden', 'rose', 'lucian')],
      [P('garden', 'lucian', 'rose'), P('witch_hut', 'morgana', 'lucian'), P('garden', 'rose', 'lucian')],
    ],
  }),
  A({
    id: 'A43', chapter: 5, index: 3, difficulty: 3, panels: 4, slotsPerPanel: 3,
    cast: ['rose', 'adrian', 'cedric', 'grim', 'lucian'],
    scenes: ['funeral', 'afterlife_gate', 'ball', 'garden', 'cemetery'],
    items: [],
    constraints: [{ kind: 'firstScene', scenes: ['funeral'] }, { kind: 'lastScene', scenes: ['ball', 'garden'] }],
    initial: { dead: ['rose'], relations: [{ a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true }] },
    win: {
      all: [
        { event: { type: 'returned_from_beyond', actor: 'rose' }, hint: 'hint.a.reverse_return' },
        { event: { type: 'fell_in_love', actor: 'rose', data: { firstSight: true }, inLastPanel: true }, hint: 'hint.a.reverse_meet' },
      ],
    },
    parPanels: 3,
    solutions: [
      [P('funeral', 'adrian', 'rose'), P('afterlife_gate', 'adrian', 'rose'), P('ball', 'rose', 'cedric')],
      [P('funeral', 'rose', 'adrian', 'cedric'), P('afterlife_gate', 'rose', 'adrian', 'grim'), P('garden', 'lucian', 'rose')],
      [P('funeral', 'adrian', 'rose', 'lucian'), P('cemetery', 'adrian', 'rose'), P('afterlife_gate', 'adrian', 'rose'), P('ball', 'cedric', 'rose')],
    ],
    counterexamples: [
      [P('cemetery', 'adrian', 'rose'), P('afterlife_gate', 'adrian', 'rose'), P('ball', 'rose', 'cedric')],
      [P('funeral', 'adrian', 'rose'), P('afterlife_gate', 'adrian', 'rose'), P('ball', 'rose', 'adrian')],
      [P('funeral', 'adrian', 'rose'), P('afterlife_gate', 'cedric', 'rose'), P('ball', 'rose', 'lucian')],
    ],
  }),
  A({
    id: 'A44', chapter: 5, index: 4, difficulty: 4, panels: 4, slotsPerPanel: 4,
    cast: ['adrian', 'rose', 'lucian', 'elara', 'victor', 'aurora'],
    scenes: ['ball', 'garden', 'engagement', 'wedding', 'village'],
    items: ['ring'],
    constraints: [{ kind: 'lastScene', scenes: ['wedding'] }],
    win: { count: { event: { type: 'married', inLastPanel: true }, min: 2 }, hint: 'hint.a.double_wedding' },
    parPanels: 3,
    solutions: [
      [P('ball', 'adrian', 'rose', 'ring'), P('ball', 'lucian', 'elara', 'ring'), P('wedding', 'adrian', 'rose', 'lucian', 'elara')],
      [P('garden', 'rose', 'adrian', 'ring'), P('garden', 'elara', 'lucian', 'ring'), P('wedding', 'lucian', 'elara', 'rose', 'adrian')],
      [P('ball', 'adrian', 'rose'), P('ball', 'lucian', 'elara'), P('engagement', 'adrian', 'rose', 'lucian', 'elara'), P('wedding', 'elara', 'adrian', 'rose', 'lucian')],
    ],
    counterexamples: [
      [P('ball', 'adrian', 'rose', 'ring'), P('ball', 'lucian', 'elara', 'ring'), P('wedding', 'adrian', 'rose'), P('wedding', 'lucian', 'elara')],
      [P('ball', 'adrian', 'rose', 'lucian', 'elara'), P('wedding', 'adrian', 'rose', 'lucian', 'elara')],
      [P('ball', 'adrian', 'rose', 'ring'), P('ball', 'lucian', 'elara', 'ring'), P('wedding', 'adrian', 'rose', 'lucian', 'elara'), P('village', 'adrian')],
    ],
  }),
  A({
    id: 'A45', chapter: 5, index: 5, difficulty: 5, panels: 8, slotsPerPanel: 3,
    cast: ['aldric', 'oliver', 'rose', 'lucian', 'lilith', 'roland'],
    scenes: ['argument', 'hall_of_illusions', 'ball', 'wedding', 'throne_room', 'garden', 'village'],
    items: ['ring'],
    initial: {
      ruler: 'aldric',
      objects: { crown: 'aldric' },
      relations: [{ a: 'roland', b: 'lucian', aff: 2, trust: 2 }],
    },
    win: { every: { vars: ['x'], of: ['aldric', 'oliver', 'rose', 'lucian'], where: { roleChanged: { who: '$x', is: true } } }, hint: 'hint.a.roles_change' },
    parPanels: 5,
    solutions: [
      [P('argument', 'aldric', 'roland'), P('hall_of_illusions', 'lilith', 'aldric', 'oliver'), P('ball', 'rose', 'lucian', 'ring'), P('wedding', 'rose', 'lucian'), P('throne_room', 'oliver', 'lucian', 'roland')],
      [P('ball', 'lucian', 'rose', 'ring'), P('wedding', 'lucian', 'rose'), P('argument', 'oliver', 'roland'), P('hall_of_illusions', 'oliver', 'aldric', 'lilith'), P('throne_room', 'lucian', 'roland', 'oliver')],
      [P('garden', 'rose', 'lucian', 'ring'), P('argument', 'aldric', 'oliver'), P('wedding', 'lucian', 'rose'), P('hall_of_illusions', 'lilith', 'aldric', 'oliver'), P('throne_room', 'roland', 'lucian', 'oliver')],
    ],
    counterexamples: [
      [P('argument', 'aldric', 'roland'), P('hall_of_illusions', 'lilith', 'aldric', 'oliver'), P('ball', 'rose', 'lucian', 'ring'), P('wedding', 'rose', 'lucian')],
      [P('argument', 'aldric', 'roland'), P('hall_of_illusions', 'lilith', 'aldric', 'oliver'), P('throne_room', 'oliver', 'lucian', 'roland')],
      [P('ball', 'rose', 'lucian', 'ring'), P('wedding', 'rose', 'lucian'), P('throne_room', 'aldric', 'lucian', 'roland')],
    ],
  }),
  A({
    id: 'A46', chapter: 5, index: 6, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['isadora', 'morgana', 'lucian', 'rose', 'eleanor', 'oliver'],
    scenes: ['tavern', 'witch_hut', 'funeral', 'village', 'library', 'marketplace'],
    items: [],
    initial: { relations: [{ a: 'morgana', b: 'isadora', trust: 1 }, { a: 'isadora', b: 'lucian', aff: -2 }] },
    win: {
      all: [
        { count: { event: { type: 'lie' }, max: 1 }, hint: 'hint.a.one_lie' },
        { event: { type: 'cursed', data: { fromLie: true } }, hint: 'hint.a.lie_to_curse' },
        { event: { type: 'funeral_mistake' }, hint: 'hint.a.curse_to_funeral' },
      ],
    },
    parPanels: 3,
    solutions: [
      [P('tavern', 'isadora', 'morgana'), P('witch_hut', 'morgana', 'lucian'), P('funeral', 'lucian', 'rose')],
      [P('village', 'morgana', 'isadora'), P('witch_hut', 'lucian', 'morgana'), P('funeral', 'oliver', 'lucian')],
      [P('marketplace', 'isadora', 'morgana', 'oliver'), P('witch_hut', 'morgana', 'lucian', 'oliver'), P('funeral', 'lucian', 'oliver', 'rose')],
    ],
    counterexamples: [
      [P('tavern', 'isadora', 'morgana'), P('tavern', 'isadora', 'morgana'), P('witch_hut', 'morgana', 'lucian'), P('funeral', 'lucian', 'rose')],
      [P('tavern', 'isadora', 'eleanor'), P('witch_hut', 'morgana', 'lucian'), P('funeral', 'lucian', 'rose')],
      [P('tavern', 'isadora', 'morgana'), P('witch_hut', 'morgana', 'lucian'), P('funeral', 'lucian')],
    ],
  }),
  A({
    id: 'A47', chapter: 5, index: 7, difficulty: 5, panels: 9, slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'victor', 'aldric', 'felix', 'aurora'],
    scenes: ['ball', 'garden', 'wedding', 'throne_room', 'castle', 'village', 'engagement'],
    items: ['ring'],
    initial: {
      ruler: 'aldric',
      objects: { crown: 'aldric', jewel: 'aldric' },
      roles: [{ who: 'victor', role: 'royal' }],
      family: [{ a: 'victor', b: 'aldric', rel: 'parent' }],
      relations: [{ a: 'aldric', b: 'felix', trust: 1 }],
    },
    win: { every: { vars: ['x'], of: ['adrian', 'rose', 'victor', 'aldric', 'felix'], where: { satisfied: { who: '$x', is: true } } }, hint: 'hint.a.everyone_wins' },
    parPanels: 6,
    solutions: [
      [P('ball', 'adrian', 'rose'), P('garden', 'victor', 'aurora'), P('garden', 'aurora', 'victor', 'ring'), P('wedding', 'victor', 'aurora'), P('throne_room', 'aldric', 'victor'), P('castle', 'aldric', 'felix')],
      [P('garden', 'victor', 'aurora'), P('village', 'aurora', 'victor'), P('ball', 'victor', 'aurora', 'ring'), P('wedding', 'aurora', 'victor'), P('throne_room', 'victor', 'aldric'), P('garden', 'rose', 'adrian'), P('castle', 'felix', 'aldric')],
      [P('garden', 'aurora', 'victor'), P('garden', 'victor', 'aurora'), P('engagement', 'victor', 'aurora'), P('wedding', 'victor', 'aurora'), P('ball', 'rose', 'adrian'), P('throne_room', 'aldric', 'victor', 'rose'), P('castle', 'aldric', 'felix')],
    ],
    counterexamples: [
      [P('ball', 'adrian', 'rose'), P('castle', 'aldric', 'felix'), P('garden', 'victor', 'aurora'), P('garden', 'aurora', 'victor', 'ring'), P('wedding', 'victor', 'aurora'), P('throne_room', 'aldric', 'victor')],
      [P('ball', 'adrian', 'rose'), P('garden', 'victor', 'aurora'), P('garden', 'aurora', 'victor', 'ring'), P('wedding', 'victor', 'aurora'), P('castle', 'aldric', 'felix')],
      [P('ball', 'adrian', 'rose'), P('garden', 'victor', 'aurora'), P('garden', 'aurora', 'victor', 'ring'), P('throne_room', 'aldric', 'victor'), P('castle', 'aldric', 'felix')],
    ],
  }),
  A({
    id: 'A48', chapter: 5, index: 8, difficulty: 5, panels: 8, slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'echo', 'chronos', 'victor'],
    scenes: ['garden', 'ball', 'time_portal', 'wedding', 'engagement', 'breakup'],
    items: ['ring'],
    win: {
      all: [
        { event: { type: 'time_loop' }, hint: 'hint.a.loop_twice' },
        { event: { type: 'recognized_loop' }, hint: 'hint.a.loop_noticed' },
        { exists: { vars: ['x', 'y'], where: married('$x', '$y') }, hint: 'hint.a.loop_wedding' },
      ],
    },
    parPanels: 4,
    solutions: [
      [P('time_portal', 'echo', 'adrian'), P('time_portal', 'echo', 'adrian'), P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose')],
      [P('time_portal', 'rose', 'echo'), P('time_portal', 'echo', 'rose'), P('garden', 'rose', 'adrian', 'ring'), P('wedding', 'rose', 'adrian')],
      [P('ball', 'adrian', 'rose', 'ring'), P('breakup', 'adrian', 'rose'), P('time_portal', 'adrian', 'rose'), P('time_portal', 'echo', 'adrian'), P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose')],
    ],
    counterexamples: [
      [P('garden', 'adrian', 'rose'), P('time_portal', 'echo', 'adrian'), P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose')],
      [P('garden', 'adrian', 'rose'), P('time_portal', 'echo', 'adrian'), P('time_portal', 'echo', 'adrian', 'chronos'), P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose')],
      [P('time_portal', 'echo', 'adrian'), P('time_portal', 'echo', 'adrian'), P('ball', 'victor', 'rose', 'ring'), P('wedding', 'adrian', 'rose')],
    ],
  }),
  A({
    id: 'A49', chapter: 5, index: 9, difficulty: 4, panels: 6, slotsPerPanel: 2,
    cast: ['narrator', 'aldric', 'rose', 'lucian', 'oliver', 'adrian', 'eleanor', 'grim'],
    scenes: ['crossroads', 'laboratory', 'funeral', 'afterlife_gate', 'village', 'church'],
    items: [],
    initial: {
      dead: ['rose'],
      flags: [{ who: 'aldric', flag: 'doomed' }, { who: 'oliver', flag: 'doomed' }],
      curses: [{ who: 'lucian', curse: 'eternal_sleep' }],
      notes: { 'curse:lucian': ['morgana', 'eternal_sleep'] },
      contracts: [{ signer: 'oliver', devil: 'lucifer', wish: 'comfort', clause: 'no_mirror' }],
      relations: [{ a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true }],
    },
    win: {
      every: {
        vars: ['x'],
        of: ['aldric', 'rose', 'lucian', 'oliver'],
        where: { all: [{ alive: { who: '$x', is: true } }, { not: { flag: { who: '$x', flag: 'doomed' } } }, { cursed: { who: '$x', is: false } }, { not: { flag: { who: '$x', flag: 'soul_sold' } } }] },
      },
      hint: 'hint.a.rewrite_all',
    },
    parPanels: 4,
    solutions: [
      [P('crossroads', 'narrator', 'oliver'), P('laboratory', 'lucian', 'eleanor'), P('funeral', 'adrian', 'rose'), P('afterlife_gate', 'adrian', 'rose')],
      [P('funeral', 'rose', 'adrian'), P('afterlife_gate', 'rose', 'adrian'), P('laboratory', 'eleanor', 'lucian'), P('crossroads', 'oliver', 'narrator')],
      [P('laboratory', 'lucian', 'eleanor'), P('crossroads', 'narrator', 'oliver'), P('funeral', 'adrian', 'rose'), P('afterlife_gate', 'adrian', 'rose')],
    ],
    counterexamples: [
      [P('crossroads', 'narrator', 'aldric'), P('laboratory', 'lucian', 'eleanor'), P('funeral', 'adrian', 'rose'), P('afterlife_gate', 'adrian', 'rose')],
      [P('crossroads', 'narrator', 'oliver'), P('laboratory', 'lucian', 'eleanor'), P('afterlife_gate', 'adrian', 'rose')],
      [P('village', 'aldric', 'grim'), P('crossroads', 'narrator', 'oliver'), P('laboratory', 'lucian', 'eleanor'), P('funeral', 'adrian', 'rose'), P('afterlife_gate', 'adrian', 'rose')],
    ],
  }),
  A({
    id: 'A50', chapter: 5, index: 10, difficulty: 5, panels: 10, slotsPerPanel: 3,
    cast: ['narrator', 'adrian', 'rose', 'lucifer', 'oliver', 'eleanor', 'phantom', 'grim'],
    scenes: ['crossroads', 'ball', 'wedding', 'village', 'devil_contract', 'cemetery', 'heaven', 'garden'],
    items: ['ring'],
    initial: {
      flags: [{ who: 'rose', flag: 'doomed' }],
      ghosts: ['phantom'],
      notes: { 'business:phantom': ['lonely'] },
    },
    win: {
      all: [
        { event: { type: 'destiny_rewritten' }, hint: 'hint.a.ult_destiny' },
        { exists: { vars: ['x', 'y'], where: married('$x', '$y') }, hint: 'hint.a.ult_wedding' },
        { event: { type: 'devil_outwitted' }, hint: 'hint.a.ult_devil' },
        { event: { type: 'ascended' }, hint: 'hint.a.ult_peace' },
        { alive: { who: 'rose', is: true } },
      ],
    },
    parPanels: 7,
    solutions: [
      [P('crossroads', 'narrator', 'rose'), P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose'), P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer', 'eleanor'), P('cemetery', 'phantom', 'oliver'), P('heaven', 'phantom')],
      [P('village', 'oliver'), P('devil_contract', 'lucifer', 'oliver', 'eleanor'), P('cemetery', 'oliver', 'phantom'), P('heaven', 'phantom'), P('crossroads', 'rose', 'narrator'), P('garden', 'rose', 'adrian', 'ring'), P('wedding', 'rose', 'adrian')],
      [P('crossroads', 'narrator'), P('garden', 'adrian', 'rose', 'ring'), P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer', 'eleanor'), P('wedding', 'adrian', 'rose', 'grim'), P('cemetery', 'phantom', 'oliver', 'rose'), P('heaven', 'phantom', 'grim')],
    ],
    counterexamples: [
      [P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose', 'grim'), P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer', 'eleanor'), P('cemetery', 'phantom', 'oliver'), P('heaven', 'phantom')],
      [P('crossroads', 'narrator', 'rose'), P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose'), P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer'), P('cemetery', 'phantom', 'oliver'), P('heaven', 'phantom')],
      [P('crossroads', 'narrator', 'rose'), P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose'), P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer', 'eleanor'), P('heaven', 'phantom')],
    ],
  }),
];
