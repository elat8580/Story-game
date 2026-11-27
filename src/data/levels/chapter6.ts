import type { LevelDef } from '../../engine/types';
import { P } from './chapter1';

/**
 * Chapter 6 — Death and Destiny (all violence stylised: Grim simply "takes" someone).
 * New mechanics: Grim's appointments with the doomed, the lost in the forest,
 * restless ghosts bound by unfinished business (love, wrongs, loneliness),
 * haunting, goodbyes, peace and ascension, funerals (and mistaken ones),
 * mourning, the gate where true love can call the dead back, angels averting fate.
 */
export const CHAPTER_6: LevelDef[] = [
  {
    id: 'S26', mode: 'story', chapter: 6, index: 1, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['rose', 'adrian', 'grim', 'cedric', 'roland'],
    scenes: ['forest', 'abandoned_house', 'cemetery', 'village', 'tavern'],
    items: [],
    initial: { relations: [{ a: 'rose', b: 'adrian', aff: 3, love: true }] },
    win: {
      exists: { vars: ['x'], where: { all: [{ alive: { who: '$x', is: true, initial: true } }, { event: { type: 'haunted', actor: '$x' }, hint: 'hint.ghost_must_haunt' }] } },
      hint: 'hint.ghost_needs_business',
    },
    parPanels: 2,
    solutions: [
      [P('forest', 'rose', 'cedric', 'grim'), P('abandoned_house', 'rose', 'cedric')],
      [P('forest', 'rose', 'grim'), P('abandoned_house', 'roland', 'rose')],
      [P('forest', 'cedric', 'rose', 'grim'), P('village', 'adrian', 'roland'), P('abandoned_house', 'cedric', 'rose')],
    ],
    counterexamples: [
      [P('forest', 'rose', 'roland', 'grim'), P('abandoned_house', 'rose', 'cedric')],
      [P('forest', 'rose', 'grim'), P('abandoned_house', 'rose', 'adrian')],
      [P('forest', 'rose', 'grim'), P('cemetery', 'rose', 'roland')],
    ],
  },
  {
    id: 'S27', mode: 'story', chapter: 6, index: 2, difficulty: 4, panels: 5, slotsPerPanel: 2,
    cast: ['rose', 'adrian', 'grim', 'oliver', 'eleanor'],
    scenes: ['ball', 'village', 'garden', 'cemetery', 'forest', 'church'],
    items: [],
    initial: { flags: [{ who: 'rose', flag: 'doomed' }] },
    win: { exists: { vars: ['x', 'y'], where: { event: { type: 'final_goodbye', actor: '$x', target: '$y' } } }, hint: 'hint.goodbye_needs_love' },
    parPanels: 3,
    solutions: [
      [P('ball', 'rose', 'adrian'), P('village', 'rose', 'grim'), P('cemetery', 'adrian', 'rose')],
      [P('ball', 'rose', 'adrian'), P('forest', 'rose', 'grim'), P('cemetery', 'rose', 'adrian')],
      [P('garden', 'oliver', 'rose'), P('church', 'rose', 'grim'), P('cemetery', 'oliver', 'rose')],
    ],
    counterexamples: [
      [P('village', 'rose', 'grim'), P('cemetery', 'rose', 'adrian')],
      [P('ball', 'rose', 'adrian'), P('village', 'rose', 'grim'), P('village', 'adrian', 'eleanor')],
      [P('ball', 'rose', 'adrian'), P('cemetery', 'rose', 'adrian')],
      [P('ball', 'rose', 'grim')],
    ],
  },
  {
    id: 'S28', mode: 'story', chapter: 6, index: 3, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['lucian', 'morgana', 'rose', 'aldric', 'grim', 'eleanor'],
    scenes: ['witch_hut', 'funeral', 'village', 'cemetery', 'garden', 'laboratory'],
    items: ['sleeping_draught'],
    initial: { relations: [{ a: 'morgana', b: 'lucian', aff: -3 }] },
    // The mourners bury someone who is only asleep — and then the "dead" wakes up.
    win: {
      exists: {
        vars: ['x'],
        where: { before: [{ type: 'funeral_mistake', target: '$x' }, { type: 'curse_broken', target: '$x' }] },
      },
      hint: 'hint.funeral_needs_sleeper',
    },
    parPanels: 3,
    solutions: [
      [P('witch_hut', 'morgana', 'lucian'), P('funeral', 'lucian', 'rose'), P('laboratory', 'lucian', 'eleanor')],
      [P('garden', 'rose', 'lucian'), P('village', 'rose', 'sleeping_draught'), P('funeral', 'rose', 'aldric'), P('garden', 'rose', 'lucian')],
      [P('witch_hut', 'lucian', 'morgana', 'aldric'), P('funeral', 'aldric', 'lucian', 'grim'), P('laboratory', 'morgana', 'lucian')],
    ],
    counterexamples: [
      [P('witch_hut', 'morgana', 'lucian'), P('funeral', 'lucian', 'rose')],
      [P('witch_hut', 'morgana', 'lucian'), P('laboratory', 'lucian', 'eleanor'), P('funeral', 'lucian', 'rose')],
      [P('village', 'rose', 'sleeping_draught'), P('funeral', 'rose', 'aldric'), P('garden', 'rose', 'lucian')],
    ],
  },
  {
    id: 'S29', mode: 'story', chapter: 6, index: 4, difficulty: 1, panels: 5, slotsPerPanel: 3,
    cast: ['rose', 'adrian', 'cedric', 'grim', 'gabriel'],
    scenes: ['funeral', 'cemetery', 'afterlife_gate', 'church', 'village'],
    items: [],
    initial: {
      dead: ['rose'],
      relations: [
        { a: 'adrian', b: 'rose', aff: 3, love: true },
        { a: 'cedric', b: 'rose', aff: 3, love: true },
      ],
    },
    win: {
      exists: { vars: ['x'], where: { all: [{ alive: { who: '$x', is: false, initial: true } }, { alive: { who: '$x', is: true }, hint: 'hint.return_needs_mourner' }] } },
    },
    parPanels: 2,
    solutions: [
      [P('funeral', 'rose', 'adrian'), P('afterlife_gate', 'adrian', 'rose')],
      [P('cemetery', 'rose', 'cedric'), P('afterlife_gate', 'cedric', 'rose', 'gabriel')],
      [P('funeral', 'rose', 'adrian'), P('afterlife_gate', 'adrian', 'rose', 'grim')],
    ],
    counterexamples: [
      [P('afterlife_gate', 'adrian', 'rose')],
      [P('cemetery', 'rose', 'cedric'), P('afterlife_gate', 'cedric', 'rose', 'grim')],
      [P('funeral', 'rose', 'gabriel'), P('afterlife_gate', 'gabriel', 'rose')],
    ],
  },
  {
    id: 'S30', mode: 'story', chapter: 6, index: 5, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['aldric', 'grim', 'gabriel', 'roland', 'sebastian'],
    scenes: ['church', 'forest', 'village', 'castle'],
    items: [],
    initial: { flags: [{ who: 'aldric', flag: 'doomed' }] },
    // The king tries everything — a blessing and a brave rescue — and fate still keeps its appointment.
    win: {
      exists: {
        vars: ['x'],
        where: {
          all: [
            { event: { type: 'fate_averted', target: '$x', data: { how: 'blessing' } }, hint: 'hint.fate_must_be_averted' },
            { event: { type: 'fate_averted', target: '$x', data: { how: 'rescue' } }, hint: 'hint.fate_try_rescue' },
            { before: [{ type: 'fate_averted', target: '$x' }, { type: 'taken_by_death', target: '$x' }], hint: 'hint.fate_must_win' },
          ],
        },
      },
      hint: 'hint.fate_must_be_averted',
    },
    parPanels: 3,
    solutions: [
      [P('church', 'aldric', 'grim', 'gabriel'), P('forest', 'aldric', 'grim', 'roland'), P('village', 'aldric', 'grim')],
      [P('forest', 'roland', 'aldric', 'grim'), P('church', 'gabriel', 'aldric'), P('castle', 'grim', 'aldric')],
      [P('church', 'aldric', 'gabriel'), P('forest', 'aldric', 'roland'), P('village', 'sebastian', 'aldric', 'grim')],
    ],
    counterexamples: [
      [P('church', 'aldric', 'grim', 'gabriel'), P('village', 'aldric', 'grim')],
      [P('forest', 'aldric', 'grim', 'roland'), P('village', 'aldric', 'grim')],
      [P('church', 'aldric', 'gabriel'), P('forest', 'aldric', 'roland')],
    ],
  },
];
