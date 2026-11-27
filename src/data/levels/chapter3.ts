import type { LevelDef } from '../../engine/types';
import { P } from './chapter1';

/**
 * Chapter 3 — The Royal Crown.
 * New mechanics: a ruler and a crown that changes hands; charm and whispers at
 * court; theft at night (needs the holder's trust, foiled by guards); tavern
 * wagers; persuasion in the secret chamber; coronation (rightful vs usurper,
 * refused by loyal guards); abdication to a married heir; overthrowing a
 * usurper needs an ally.
 */
const KING = { ruler: 'aldric', objects: { crown: 'aldric' } };

export const CHAPTER_3: LevelDef[] = [
  {
    id: 'S11', mode: 'story', chapter: 3, index: 1, difficulty: 3, panels: 4, slotsPerPanel: 3,
    cast: ['aldric', 'felix', 'roland', 'sebastian'],
    scenes: ['royal_hall', 'castle', 'tavern', 'village', 'throne_room'],
    items: [],
    initial: { ...KING, relations: [{ a: 'aldric', b: 'felix', trust: -2 }] },
    win: {
      all: [
        { not: { holds: { who: 'aldric', object: 'crown' } }, hint: 'hint.crown_still_on_head' },
        { event: { type: ['stole_crown', 'lost_wager'], target: 'aldric' } },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('royal_hall', 'aldric', 'felix'), P('tavern', 'aldric', 'felix')],
      [P('royal_hall', 'aldric', 'felix'), P('royal_hall', 'felix', 'aldric'), P('castle', 'aldric', 'felix')],
      [P('royal_hall', 'aldric', 'felix'), P('village', 'aldric', 'felix'), P('castle', 'felix', 'aldric')],
      // Found by the engine: Felix's lie gets the guard jailed before the theft.
      [P('royal_hall', 'aldric', 'felix'), P('royal_hall', 'aldric', 'felix'), P('castle', 'aldric', 'felix', 'roland')],
    ],
    counterexamples: [
      [P('castle', 'aldric', 'felix')],
      [P('tavern', 'aldric', 'felix')],
      [P('royal_hall', 'aldric', 'felix'), P('royal_hall', 'aldric', 'felix'), P('castle', 'aldric', 'felix', 'sebastian')],
      [P('royal_hall', 'aldric', 'felix'), P('tavern', 'aldric', 'felix', 'sebastian'), P('throne_room', 'aldric', 'felix')],
    ],
  },
  {
    id: 'S12', mode: 'story', chapter: 3, index: 2, difficulty: 5, panels: 5, slotsPerPanel: 3,
    cast: ['rose', 'lucian', 'aldric', 'oliver'],
    scenes: ['ball', 'garden', 'wedding', 'throne_room', 'tavern'],
    items: ['ring'],
    initial: { ...KING, family: [{ a: 'lucian', b: 'aldric', rel: 'parent' }] },
    win: {
      exists: {
        vars: ['x'],
        where: {
          all: [{ role: { who: '$x', is: ['peasant', 'commoner', 'servant'], initial: true } }, { role: { who: '$x', is: ['monarch'] }, hint: 'hint.queen_needs_crown' }],
        },
      },
      hint: 'hint.queen_needs_crown',
    },
    parPanels: 3,
    solutions: [
      [P('ball', 'lucian', 'rose', 'ring'), P('wedding', 'lucian', 'rose'), P('throne_room', 'aldric', 'lucian')],
      [P('garden', 'rose', 'lucian'), P('garden', 'rose', 'lucian', 'ring'), P('wedding', 'rose', 'lucian'), P('throne_room', 'lucian', 'aldric', 'rose')],
      [P('garden', 'lucian', 'rose', 'ring'), P('wedding', 'rose', 'lucian'), P('throne_room', 'lucian', 'aldric')],
    ],
    counterexamples: [
      [P('ball', 'lucian', 'rose', 'aldric'), P('wedding', 'lucian', 'rose'), P('throne_room', 'aldric', 'lucian')],
      [P('ball', 'lucian', 'rose', 'ring'), P('throne_room', 'aldric', 'lucian')],
      [P('ball', 'lucian', 'rose', 'ring'), P('wedding', 'lucian', 'rose'), P('tavern', 'aldric', 'rose'), P('throne_room', 'aldric', 'lucian')],
    ],
  },
  {
    id: 'S13', mode: 'story', chapter: 3, index: 3, difficulty: 2, panels: 5, slotsPerPanel: 3,
    cast: ['aldric', 'isadora', 'lucian', 'sebastian', 'roland'],
    scenes: ['castle', 'secret_chamber', 'garden', 'royal_hall', 'throne_room'],
    items: [],
    initial: {
      ...KING,
      family: [
        { a: 'isadora', b: 'aldric', rel: 'spouse' },
        { a: 'lucian', b: 'aldric', rel: 'parent' },
        { a: 'lucian', b: 'isadora', rel: 'parent' },
      ],
      romances: [{ a: 'aldric', b: 'isadora', status: 'married' }],
      relations: [
        { a: 'aldric', b: 'isadora', aff: 2, trust: 0, love: true },
        { a: 'isadora', b: 'aldric', aff: 0, trust: 1, love: true },
        { a: 'aldric', b: 'lucian', aff: 3, trust: 3 },
      ],
    },
    win: { exists: { vars: ['x'], where: { event: { type: 'betrayed', actor: '$x', target: 'aldric' } } }, hint: 'hint.betrayal_needs_trust' },
    parPanels: 2,
    solutions: [
      [P('secret_chamber', 'isadora', 'lucian'), P('castle', 'aldric', 'lucian')],
      [P('garden', 'aldric', 'isadora'), P('castle', 'aldric', 'isadora')],
      [P('secret_chamber', 'lucian', 'isadora'), P('garden', 'aldric', 'sebastian'), P('castle', 'lucian', 'aldric')],
    ],
    counterexamples: [
      [P('castle', 'aldric', 'isadora')],
      [P('castle', 'aldric', 'lucian')],
      [P('secret_chamber', 'isadora', 'lucian'), P('castle', 'aldric', 'lucian', 'sebastian')],
      [P('royal_hall', 'aldric', 'isadora', 'lucian'), P('castle', 'aldric', 'lucian')],
    ],
  },
  {
    id: 'S14', mode: 'story', chapter: 3, index: 4, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['felix', 'aldric', 'roland', 'sebastian', 'oliver'],
    scenes: ['royal_hall', 'castle', 'throne_room', 'tavern', 'village'],
    items: [],
    initial: { ...KING, relations: [{ a: 'aldric', b: 'felix', trust: 0 }] },
    win: {
      exists: {
        vars: ['x'],
        where: {
          all: [
            { event: { type: 'crowned', actor: '$x', data: { rightful: false } }, hint: 'hint.impostor_needs_throne' },
            { ruler: { is: '$x' } },
          ],
        },
      },
      hint: 'hint.impostor_needs_crown',
    },
    parPanels: 2,
    solutions: [
      [P('tavern', 'aldric', 'felix'), P('throne_room', 'felix', 'oliver')],
      [P('royal_hall', 'aldric', 'felix'), P('castle', 'aldric', 'felix'), P('throne_room', 'felix')],
      [P('village', 'felix', 'aldric'), P('castle', 'felix', 'aldric', 'oliver'), P('throne_room', 'oliver', 'felix')],
      // Found by the engine: the lie in the tavern jails Roland, so he cannot refuse the coronation later.
      [P('tavern', 'aldric', 'felix'), P('throne_room', 'felix', 'roland')],
    ],
    counterexamples: [
      [P('tavern', 'aldric', 'felix', 'roland'), P('throne_room', 'felix', 'roland')],
      [P('tavern', 'aldric', 'felix'), P('throne_room', 'felix', 'aldric')],
      [P('castle', 'aldric', 'felix'), P('throne_room', 'felix')],
      [P('royal_hall', 'aldric', 'felix'), P('castle', 'aldric', 'felix', 'sebastian'), P('throne_room', 'felix')],
    ],
  },
  {
    id: 'S15', mode: 'story', chapter: 3, index: 5, difficulty: 3, panels: 4, slotsPerPanel: 3,
    cast: ['aurora', 'felix', 'roland', 'sebastian', 'oliver'],
    scenes: ['throne_room', 'tavern', 'forest', 'garden', 'village'],
    items: [],
    initial: {
      ruler: 'felix',
      objects: { crown: 'felix' },
      roles: [{ who: 'felix', role: 'monarch' }],
      flags: [{ who: 'felix', flag: 'usurper' }, { who: 'aurora', flag: 'heir' }],
      relations: [{ a: 'roland', b: 'aurora', aff: -1 }],
    },
    win: {
      exists: {
        vars: ['x'],
        where: { all: [{ flag: { who: '$x', flag: 'heir', initial: true } }, { ruler: { is: '$x' }, hint: 'hint.heir_needs_ally' }] },
      },
    },
    parPanels: 2,
    solutions: [
      [P('forest', 'aurora', 'roland'), P('throne_room', 'aurora', 'roland', 'felix')],
      [P('garden', 'aurora', 'sebastian'), P('throne_room', 'felix', 'aurora', 'sebastian')],
      [P('tavern', 'aurora', 'sebastian'), P('throne_room', 'sebastian', 'felix', 'aurora')],
    ],
    counterexamples: [
      [P('throne_room', 'aurora', 'felix')],
      [P('throne_room', 'aurora', 'roland', 'felix')],
      [P('tavern', 'aurora', 'roland'), P('throne_room', 'aurora', 'roland', 'felix')],
      [P('garden', 'aurora', 'oliver'), P('throne_room', 'aurora', 'oliver', 'felix')],
    ],
  },
];
