import type { LevelDef } from '../../engine/types';
import { P } from './chapter1';

/**
 * Chapter 10 — The Final Story. Combines everything, plus: a whole kingdom
 * believing one lie, deals with the devil, hell, motivations ("what everyone
 * originally wanted"), an empty throne, and the Narrator rewriting destiny.
 */
const LOSES = (who: string) => ({ satisfied: { who, is: false }, hint: 'hint.everyone_must_lose' });

export const CHAPTER_10: LevelDef[] = [
  {
    id: 'S46', mode: 'story', chapter: 10, index: 1, difficulty: 5, panels: 8, slotsPerPanel: 3,
    cast: ['isadora', 'adrian', 'rose', 'lucian', 'aldric', 'oliver', 'sebastian'],
    scenes: ['garden', 'tavern', 'marketplace', 'royal_hall', 'village', 'library'],
    items: [],
    initial: {
      ruler: 'aldric',
      objects: { crown: 'aldric' },
      romances: [{ a: 'adrian', b: 'rose', status: 'together' }],
      relations: [
        { a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true, mutual: true },
        { a: 'isadora', b: 'adrian', aff: -3 },
        { a: 'aldric', b: 'isadora', trust: 1 },
        { a: 'sebastian', b: 'isadora', trust: 1 },
      ],
    },
    win: { event: { type: 'kingdom_deceived' }, hint: 'hint.kingdom_needs_trust' },
    parPanels: 4,
    solutions: [
      [P('garden', 'isadora', 'rose', 'oliver'), P('garden', 'isadora', 'rose'), P('tavern', 'isadora', 'lucian'), P('marketplace', 'lucian')],
      [P('garden', 'isadora', 'rose', 'oliver'), P('garden', 'rose', 'isadora'), P('marketplace', 'isadora', 'lucian'), P('marketplace', 'lucian')],
      [P('garden', 'isadora', 'rose', 'oliver'), P('garden', 'isadora', 'rose', 'oliver'), P('tavern', 'isadora', 'sebastian'), P('marketplace', 'sebastian')],
    ],
    counterexamples: [
      [P('tavern', 'isadora', 'lucian'), P('marketplace', 'lucian')],
      [P('tavern', 'isadora', 'rose'), P('garden', 'isadora', 'rose'), P('tavern', 'isadora', 'lucian'), P('marketplace', 'lucian')],
      [P('garden', 'isadora', 'rose', 'oliver'), P('tavern', 'isadora', 'lucian'), P('marketplace', 'lucian')],
    ],
  },
  {
    id: 'S47', mode: 'story', chapter: 10, index: 2, difficulty: 5, panels: 8, slotsPerPanel: 3,
    cast: ['rose', 'adrian', 'grim', 'lucifer', 'gabriel', 'cedric'],
    scenes: ['village', 'funeral', 'afterlife_gate', 'wedding', 'devil_contract', 'cemetery', 'hell'],
    items: [],
    initial: {
      flags: [{ who: 'rose', flag: 'doomed' }],
      romances: [{ a: 'adrian', b: 'rose', status: 'engaged' }],
      relations: [{ a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true, mutual: true }],
    },
    win: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [
            { event: { type: 'taken_by_death', target: '$x' }, hint: 'hint.love_needs_loss' },
            { alive: { who: '$x', is: true }, hint: 'hint.love_needs_return' },
            { romance: { a: '$x', b: '$y', status: ['married'] }, hint: 'hint.love_needs_wedding' },
          ],
        },
      },
      hint: 'hint.love_needs_loss',
    },
    parPanels: 2,
    solutions: [
      [P('village', 'rose', 'grim'), P('funeral', 'rose', 'adrian'), P('afterlife_gate', 'adrian', 'rose'), P('wedding', 'adrian', 'rose')],
      [P('village', 'rose', 'adrian', 'grim'), P('devil_contract', 'adrian', 'lucifer'), P('wedding', 'adrian', 'rose')],
      [P('village', 'rose', 'grim'), P('cemetery', 'adrian', 'rose'), P('afterlife_gate', 'adrian', 'rose', 'gabriel'), P('wedding', 'rose', 'adrian')],
      // Found by the solver: Death comes to the wedding itself; despair leads Adrian to the devil.
      [P('wedding', 'rose', 'adrian', 'grim'), P('devil_contract', 'adrian', 'lucifer')],
    ],
    counterexamples: [
      [P('village', 'rose', 'grim'), P('wedding', 'adrian', 'rose')],
      [P('village', 'rose', 'adrian', 'grim'), P('devil_contract', 'adrian', 'lucifer', 'gabriel'), P('wedding', 'adrian', 'rose')],
      [P('village', 'rose', 'grim'), P('afterlife_gate', 'adrian', 'rose'), P('wedding', 'adrian', 'rose')],
    ],
  },
  {
    id: 'S48', mode: 'story', chapter: 10, index: 3, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['oliver', 'victor', 'rose', 'lucifer', 'gabriel', 'aldric'],
    scenes: ['village', 'ball', 'argument', 'devil_contract', 'church', 'hell', 'tavern'],
    items: [],
    initial: { ruler: 'aldric', objects: { crown: 'aldric' } },
    win: { event: { type: 'deal_struck' }, hint: 'hint.devil_needs_despair' },
    parPanels: 2,
    solutions: [
      [P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer')],
      [P('argument', 'victor', 'oliver'), P('devil_contract', 'victor', 'lucifer')],
      [P('ball', 'oliver', 'rose'), P('devil_contract', 'lucifer', 'oliver')],
    ],
    counterexamples: [
      [P('devil_contract', 'oliver', 'lucifer')],
      [P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer', 'gabriel')],
      [P('argument', 'victor', 'rose'), P('devil_contract', 'rose', 'lucifer')],
    ],
  },
  {
    id: 'S49', mode: 'story', chapter: 10, index: 4, difficulty: 5, panels: 8, slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'victor', 'aldric', 'felix', 'grim'],
    scenes: ['breakup', 'argument', 'village', 'tavern', 'throne_room', 'forest', 'ball'],
    items: [],
    initial: {
      ruler: 'aldric',
      objects: { crown: 'aldric' },
      flags: [{ who: 'aldric', flag: 'doomed' }],
      romances: [{ a: 'adrian', b: 'rose', status: 'together' }],
      relations: [{ a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true, mutual: true }],
    },
    win: { all: [LOSES('adrian'), LOSES('rose'), LOSES('victor'), LOSES('aldric'), LOSES('felix')], hint: 'hint.everyone_must_lose' },
    parPanels: 2,
    solutions: [
      [P('breakup', 'adrian', 'rose'), P('village', 'aldric', 'grim')],
      [P('argument', 'adrian', 'rose'), P('argument', 'rose', 'adrian'), P('forest', 'aldric', 'grim')],
      [P('breakup', 'rose', 'adrian'), P('forest', 'aldric', 'grim', 'felix')],
    ],
    counterexamples: [
      [P('village', 'aldric', 'grim')],
      [P('breakup', 'adrian', 'rose'), P('tavern', 'aldric', 'felix'), P('throne_room', 'felix')],
      [P('breakup', 'adrian', 'rose'), P('village', 'aldric', 'grim'), P('ball', 'adrian', 'rose')],
    ],
  },
  {
    id: 'S50', mode: 'story', chapter: 10, index: 5, difficulty: 5, panels: 10, slotsPerPanel: 2,
    cast: ['aldric', 'rose', 'lucian', 'adrian', 'chronos', 'narrator', 'grim', 'morgana'],
    scenes: ['crossroads', 'laboratory', 'ball', 'engagement', 'wedding', 'village', 'magic_circle', 'church'],
    items: [],
    initial: {
      flags: [{ who: 'aldric', flag: 'doomed' }, { who: 'rose', flag: 'doomed' }, { who: 'adrian', flag: 'lonely' }],
      curses: [{ who: 'lucian', curse: 'eternal_sleep' }],
      notes: { 'curse:lucian': ['morgana', 'eternal_sleep'] },
      relations: [{ a: 'morgana', b: 'lucian', aff: -3 }],
    },
    win: {
      all: [
        { not: { flag: { who: 'aldric', flag: 'doomed' } }, hint: 'hint.destiny_king' },
        { alive: { who: 'aldric', is: true } },
        { not: { flag: { who: 'rose', flag: 'doomed' } }, hint: 'hint.destiny_rose' },
        { alive: { who: 'rose', is: true } },
        { cursed: { who: 'lucian', is: false }, hint: 'hint.destiny_prince' },
        { exists: { vars: ['y'], where: { romance: { a: 'adrian', b: '$y', status: ['married'] } } }, hint: 'hint.destiny_adrian' },
      ],
    },
    parPanels: 5,
    solutions: [
      [P('crossroads', 'narrator'), P('laboratory', 'lucian', 'chronos'), P('ball', 'adrian', 'rose'), P('engagement', 'adrian', 'rose'), P('wedding', 'adrian', 'rose')],
      [P('crossroads', 'aldric', 'chronos'), P('crossroads', 'rose', 'chronos'), P('laboratory', 'morgana', 'lucian'), P('ball', 'rose', 'adrian'), P('engagement', 'rose', 'adrian'), P('wedding', 'adrian', 'rose')],
      [P('ball', 'adrian', 'rose'), P('engagement', 'adrian', 'rose'), P('crossroads', 'grim', 'narrator'), P('laboratory', 'chronos', 'lucian'), P('wedding', 'rose', 'adrian')],
    ],
    counterexamples: [
      [P('ball', 'adrian', 'rose'), P('engagement', 'adrian', 'rose'), P('wedding', 'adrian', 'rose'), P('laboratory', 'lucian', 'chronos')],
      [P('village', 'aldric', 'grim'), P('crossroads', 'narrator'), P('laboratory', 'lucian', 'chronos'), P('ball', 'adrian', 'rose'), P('engagement', 'adrian', 'rose'), P('wedding', 'adrian', 'rose')],
      [P('crossroads', 'narrator'), P('magic_circle', 'morgana'), P('ball', 'adrian', 'rose'), P('engagement', 'adrian', 'rose'), P('wedding', 'adrian', 'rose')],
    ],
  },
];
