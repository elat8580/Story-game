import type { Condition, LevelDef } from '../../engine/types';
import { P } from './chapter1';

/**
 * Chapter 9 — Time and Reality.
 * New mechanics: the time portal rewinds the whole story (travellers keep their
 * memories; Chronos forbids it; Echo guides anyone), erased timelines, memories
 * that prevent crimes, déjà vu, other realities where characters meet their
 * other selves and come back changed, the crossroads of fate.
 */
const BAD = ['stole_crown', 'stole_jewel', 'accused', 'wrongly_convicted', 'broke_up', 'taken_by_death', 'cursed', 'betrayed', 'believed_lie', 'promise_broken', 'lie_spiraled'];
const KING = { ruler: 'aldric', objects: { crown: 'aldric' } };

const differentDestiny: Condition = {
  all: [
    { count: { event: { type: BAD }, min: 3 }, hint: 'hint.destiny_needs_tragedy' },
    { event: { type: 'prevented' }, hint: 'hint.destiny_needs_prevention' },
    { not: { event: { type: BAD, data: { timeline: 1 } } }, hint: 'hint.destiny_must_stay_clean' },
  ],
  hint: 'hint.destiny_needs_tragedy',
};

export const CHAPTER_9: LevelDef[] = [
  {
    id: 'S41', mode: 'story', chapter: 9, index: 1, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['aldric', 'felix', 'echo', 'chronos', 'oliver'],
    scenes: ['castle', 'time_portal', 'tavern', 'village', 'alt_reality'],
    items: [],
    initial: { ...KING, relations: [{ a: 'aldric', b: 'felix', trust: 2 }] },
    win: { event: { type: 'prevented' }, hint: 'hint.future_must_warn' },
    parPanels: 3,
    solutions: [
      [P('castle', 'aldric', 'felix', 'oliver'), P('time_portal', 'oliver', 'echo'), P('castle', 'aldric', 'felix', 'oliver')],
      [P('castle', 'aldric', 'felix', 'echo'), P('time_portal', 'echo', 'aldric'), P('castle', 'aldric', 'felix', 'echo')],
      [P('castle', 'aldric', 'felix', 'oliver'), P('village', 'oliver'), P('time_portal', 'oliver'), P('castle', 'oliver', 'aldric', 'felix')],
    ],
    counterexamples: [
      [P('castle', 'aldric', 'felix', 'oliver'), P('time_portal', 'oliver'), P('castle', 'aldric', 'felix', 'oliver')],
      [P('castle', 'aldric', 'felix', 'oliver'), P('time_portal', 'oliver', 'echo', 'chronos'), P('castle', 'aldric', 'felix', 'oliver')],
      [P('castle', 'aldric', 'felix', 'oliver'), P('time_portal', 'echo', 'aldric'), P('castle', 'aldric', 'felix', 'oliver')],
    ],
  },
  {
    id: 'S42', mode: 'story', chapter: 9, index: 2, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'chronos', 'victor', 'eleanor'],
    scenes: ['breakup', 'argument', 'time_portal', 'wedding', 'garden'],
    items: [],
    initial: {
      romances: [{ a: 'adrian', b: 'rose', status: 'engaged' }],
      relations: [{ a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true, mutual: true }],
    },
    win: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [
            { any: [{ event: { type: 'broke_up', actor: '$x', target: '$y' } }, { event: { type: 'broke_up', actor: '$y', target: '$x' } }], hint: 'hint.past_needs_mistake' },
            { event: { type: 'time_rewound', actor: '$x' }, hint: 'hint.past_needs_rewind' },
            { romance: { a: '$x', b: '$y', status: ['married'] }, hint: 'hint.past_needs_new_ending' },
          ],
        },
      },
      hint: 'hint.past_needs_mistake',
    },
    parPanels: 3,
    solutions: [
      [P('breakup', 'adrian', 'rose'), P('time_portal', 'adrian'), P('wedding', 'adrian', 'rose')],
      [P('argument', 'rose', 'adrian'), P('argument', 'rose', 'adrian'), P('time_portal', 'rose'), P('wedding', 'rose', 'adrian')],
      [P('breakup', 'rose', 'adrian'), P('time_portal', 'rose', 'adrian'), P('wedding', 'rose', 'adrian', 'eleanor')],
    ],
    counterexamples: [
      [P('breakup', 'adrian', 'rose'), P('wedding', 'adrian', 'rose')],
      [P('time_portal', 'adrian'), P('wedding', 'adrian', 'rose')],
      [P('breakup', 'adrian', 'rose'), P('time_portal', 'adrian', 'chronos'), P('wedding', 'adrian', 'rose')],
    ],
  },
  {
    id: 'S43', mode: 'story', chapter: 9, index: 3, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['echo', 'cedric', 'rose', 'eleanor', 'felix'],
    scenes: ['alt_reality', 'tavern', 'forest', 'village', 'library'],
    items: [],
    win: {
      exists: {
        vars: ['x'],
        where: {
          all: [
            { event: { type: 'met_other_self', target: '$x' }, hint: 'hint.other_self_needs_guide' },
            { before: [{ type: 'met_other_self', target: '$x' }, { type: 'rescued', actor: '$x' }], hint: 'hint.other_self_must_change' },
          ],
        },
      },
      hint: 'hint.other_self_needs_guide',
    },
    parPanels: 3,
    solutions: [
      [P('tavern', 'echo', 'cedric'), P('alt_reality', 'echo', 'cedric'), P('forest', 'cedric', 'rose')],
      [P('village', 'echo', 'cedric'), P('alt_reality', 'cedric', 'echo'), P('forest', 'rose', 'cedric')],
      [P('tavern', 'cedric', 'echo'), P('alt_reality', 'cedric', 'echo', 'eleanor'), P('forest', 'cedric', 'eleanor')],
    ],
    counterexamples: [
      [P('alt_reality', 'echo', 'cedric'), P('forest', 'cedric', 'rose')],
      [P('forest', 'cedric', 'rose')],
      [P('tavern', 'echo', 'cedric'), P('forest', 'cedric', 'rose'), P('alt_reality', 'echo', 'cedric')],
    ],
  },
  {
    id: 'S44', mode: 'story', chapter: 9, index: 4, difficulty: 5, panels: 6, slotsPerPanel: 3,
    cast: ['oliver', 'rose', 'chronos', 'victor', 'eleanor'],
    scenes: ['village', 'ball', 'time_portal', 'garden', 'balcony'],
    items: [],
    win: { event: { type: 'time_loop' }, hint: 'hint.loop_needs_two_wishes' },
    parPanels: 4,
    solutions: [
      [P('village', 'oliver'), P('time_portal', 'oliver'), P('village', 'oliver'), P('time_portal', 'oliver')],
      [P('ball', 'oliver', 'rose'), P('time_portal', 'oliver'), P('ball', 'oliver', 'rose'), P('time_portal', 'oliver')],
      [P('ball', 'oliver', 'rose'), P('time_portal', 'oliver', 'rose'), P('village', 'oliver'), P('time_portal', 'oliver', 'victor')],
    ],
    counterexamples: [
      [P('village', 'oliver'), P('time_portal', 'oliver'), P('time_portal', 'oliver')],
      [P('village', 'oliver'), P('time_portal', 'oliver', 'chronos'), P('village', 'oliver'), P('time_portal', 'oliver')],
      [P('village', 'oliver'), P('time_portal', 'oliver')],
    ],
  },
  {
    id: 'S45', mode: 'story', chapter: 9, index: 5, difficulty: 5, panels: 8, slotsPerPanel: 3,
    cast: ['aldric', 'felix', 'oliver', 'echo', 'chronos'],
    scenes: ['castle', 'royal_hall', 'time_portal', 'village', 'tavern'],
    items: [],
    initial: { ...KING, relations: [{ a: 'aldric', b: 'felix', trust: 1 }] },
    win: differentDestiny,
    parPanels: 4,
    solutions: [
      [P('castle', 'aldric', 'felix', 'echo'), P('royal_hall', 'aldric', 'felix'), P('time_portal', 'echo', 'aldric'), P('castle', 'aldric', 'felix', 'echo')],
      [P('castle', 'aldric', 'felix', 'echo'), P('village', 'aldric', 'felix'), P('time_portal', 'echo', 'felix'), P('castle', 'aldric', 'felix', 'echo')],
      [P('castle', 'felix', 'aldric', 'echo'), P('village', 'felix', 'aldric'), P('time_portal', 'aldric', 'echo'), P('castle', 'aldric', 'echo', 'felix')],
    ],
    counterexamples: [
      [P('castle', 'aldric', 'felix', 'echo'), P('royal_hall', 'aldric', 'felix'), P('time_portal', 'echo', 'aldric')],
      [P('castle', 'aldric', 'felix', 'echo'), P('royal_hall', 'aldric', 'felix'), P('time_portal', 'echo', 'aldric'), P('royal_hall', 'aldric', 'felix'), P('castle', 'aldric', 'felix', 'echo')],
      [P('castle', 'aldric', 'felix', 'oliver'), P('royal_hall', 'aldric', 'felix'), P('time_portal', 'echo', 'aldric'), P('castle', 'aldric', 'felix', 'oliver')],
    ],
  },
];
