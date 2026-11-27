import type { LevelDef } from '../../engine/types';
import { P } from './chapter1';

/**
 * Chapter 5 — Magic and Curses.
 * New mechanics: curses chosen by the victim's nature (beast / sleep / stone
 * heart), grudges from quarrels or believed lies, clumsy misfires, sleepers who
 * cannot act, true love's kiss vs potion love, the mirror (hidden loves, secrets,
 * reflecting a curse for a knowing honest asker), the laboratory, forgiveness in
 * the magic circle.
 */
const LOVE: ['together', 'engaged', 'married'] = ['together', 'engaged', 'married'];

export const CHAPTER_5: LevelDef[] = [
  {
    id: 'S21', mode: 'story', chapter: 5, index: 1, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['lucian', 'morgana', 'aurora', 'felix', 'roland'],
    scenes: ['witch_hut', 'argument', 'tavern', 'garden', 'village'],
    items: [],
    initial: { relations: [{ a: 'felix', b: 'lucian', aff: -2 }] },
    win: {
      exists: {
        vars: ['x'],
        where: { all: [{ flag: { who: '$x', flag: 'royal_blood', initial: true } }, { cursed: { who: '$x', is: true }, hint: 'hint.witch_needs_grudge' }] },
      },
      hint: 'hint.witch_needs_grudge',
    },
    parPanels: 2,
    solutions: [
      [P('argument', 'lucian', 'morgana'), P('witch_hut', 'morgana', 'lucian')],
      [P('tavern', 'morgana', 'felix'), P('witch_hut', 'morgana', 'lucian')],
      [P('argument', 'aurora', 'morgana'), P('village', 'roland', 'felix'), P('witch_hut', 'aurora', 'morgana')],
    ],
    counterexamples: [
      [P('witch_hut', 'morgana', 'lucian')],
      [P('argument', 'lucian', 'morgana'), P('witch_hut', 'morgana', 'felix')],
      [P('argument', 'felix', 'morgana'), P('witch_hut', 'morgana', 'felix', 'lucian')],
    ],
  },
  {
    id: 'S22', mode: 'story', chapter: 5, index: 2, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['morgana', 'elara', 'felix', 'oliver', 'victor'],
    scenes: ['witch_hut', 'tavern', 'argument', 'village', 'library'],
    items: [],
    initial: { relations: [{ a: 'felix', b: 'oliver', aff: -2 }] },
    win: { exists: { vars: ['x'], where: { event: { type: 'cursed', target: '$x', data: { mistaken: true } } } }, hint: 'hint.curse_must_miss' },
    parPanels: 2,
    solutions: [
      [P('tavern', 'morgana', 'felix'), P('witch_hut', 'morgana', 'oliver')],
      [P('argument', 'victor', 'morgana'), P('witch_hut', 'morgana', 'victor', 'elara')],
      [P('argument', 'morgana', 'victor'), P('witch_hut', 'victor', 'elara', 'morgana')],
    ],
    counterexamples: [
      [P('witch_hut', 'morgana', 'oliver')],
      [P('argument', 'victor', 'morgana'), P('witch_hut', 'morgana', 'victor')],
      [P('tavern', 'morgana', 'felix'), P('witch_hut', 'morgana', 'victor')],
    ],
  },
  {
    id: 'S23', mode: 'story', chapter: 5, index: 3, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['lucian', 'rose', 'morgana', 'oliver', 'adrian'],
    scenes: ['witch_hut', 'garden', 'balcony', 'ball', 'laboratory'],
    items: ['love_potion'],
    initial: {
      romances: [{ a: 'lucian', b: 'rose', status: 'together' }],
      relations: [
        { a: 'lucian', b: 'rose', aff: 3, trust: 2, love: true, mutual: true },
        { a: 'morgana', b: 'lucian', aff: -3 },
      ],
    },
    win: { exists: { vars: ['x'], where: { event: { type: 'curse_broken', target: '$x', data: { how: 'kiss' } } } }, hint: 'hint.kiss_needs_true_love' },
    parPanels: 2,
    solutions: [
      [P('witch_hut', 'morgana', 'lucian'), P('garden', 'rose', 'lucian')],
      [P('witch_hut', 'morgana', 'lucian', 'rose'), P('balcony', 'lucian', 'rose')],
      [P('witch_hut', 'lucian', 'morgana'), P('ball', 'rose', 'lucian', 'oliver')],
    ],
    counterexamples: [
      [P('garden', 'rose', 'lucian'), P('witch_hut', 'morgana', 'lucian')],
      [P('witch_hut', 'morgana', 'lucian'), P('garden', 'oliver', 'lucian', 'love_potion')],
      [P('witch_hut', 'morgana', 'lucian'), P('laboratory', 'morgana', 'lucian'), P('garden', 'adrian', 'lucian')],
    ],
  },
  {
    id: 'S24', mode: 'story', chapter: 5, index: 4, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['sebastian', 'aurora', 'lucian', 'isadora', 'roland'],
    scenes: ['magic_mirror', 'garden', 'village', 'ball', 'balcony', 'engagement', 'wedding'],
    items: ['ring'],
    initial: { relations: [{ a: 'sebastian', b: 'aurora', aff: 3, love: true }] },
    // The mirror's secret changes two lives: the shy servant and the princess end up married.
    win: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [
            { event: { type: 'mirror_revealed', actor: '$x', target: '$y' }, hint: 'hint.mirror_must_reveal' },
            { romance: { a: '$x', b: '$y', status: ['married'] }, hint: 'hint.mirror_must_matter' },
          ],
        },
      },
      hint: 'hint.mirror_must_reveal',
    },
    parPanels: 3,
    solutions: [
      [P('magic_mirror', 'aurora', 'sebastian'), P('garden', 'aurora', 'sebastian', 'ring'), P('wedding', 'aurora', 'sebastian')],
      [P('magic_mirror', 'sebastian', 'aurora'), P('ball', 'aurora', 'sebastian'), P('engagement', 'sebastian', 'aurora'), P('wedding', 'sebastian', 'aurora')],
      [P('village', 'aurora', 'sebastian'), P('magic_mirror', 'aurora', 'lucian', 'sebastian'), P('ball', 'aurora', 'sebastian', 'ring'), P('wedding', 'aurora', 'sebastian', 'roland')],
    ],
    counterexamples: [
      [P('garden', 'aurora', 'sebastian', 'ring'), P('wedding', 'aurora', 'sebastian')],
      [P('magic_mirror', 'aurora', 'sebastian'), P('garden', 'aurora', 'sebastian')],
      [P('magic_mirror', 'aurora', 'sebastian'), P('garden', 'aurora', 'sebastian'), P('wedding', 'aurora', 'sebastian')],
    ],
  },
  {
    id: 'S25', mode: 'story', chapter: 5, index: 5, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['victor', 'morgana', 'elara', 'rose', 'eleanor'],
    scenes: ['magic_mirror', 'magic_circle', 'reconciliation', 'tavern', 'garden', 'witch_hut'],
    items: [],
    initial: {
      curses: [{ who: 'victor', curse: 'beast_form' }],
      notes: { 'curse:victor': ['morgana', 'beast_form'] },
      relations: [{ a: 'morgana', b: 'victor', aff: -3 }],
      events: [{ type: 'cursed', actor: 'morgana', target: 'victor', data: { curse: 'beast_form' }, knownBy: ['morgana', 'victor'] }],
    },
    win: {
      exists: {
        vars: ['x'],
        where: {
          any: [
            { event: { type: 'curse_broken', target: '$x', data: { how: 'reflected' } } },
            { event: { type: 'curse_broken', target: '$x', data: { how: 'forgiveness' } } },
            { event: { type: 'curse_broken', target: '$x', data: { how: 'potion' } } },
          ],
        },
      },
      hint: 'hint.unexpected_break',
    },
    parPanels: 2,
    solutions: [
      [P('tavern', 'eleanor', 'victor'), P('magic_mirror', 'eleanor', 'morgana')],
      [P('reconciliation', 'victor', 'morgana', 'rose'), P('magic_circle', 'morgana')],
      [P('tavern', 'rose', 'victor'), P('garden', 'elara', 'eleanor'), P('magic_mirror', 'rose', 'morgana')],
    ],
    counterexamples: [
      [P('magic_mirror', 'eleanor', 'morgana')],
      [P('magic_circle', 'morgana', 'victor')],
      [P('reconciliation', 'victor', 'morgana'), P('magic_circle', 'morgana')],
      [P('garden', 'rose', 'victor'), P('garden', 'rose', 'victor')],
    ],
  },
];
