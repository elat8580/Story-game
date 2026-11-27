import type { LevelDef } from '../../engine/types';
import { P } from './chapter1';

/**
 * Chapter 4 — Secrets and Lies.
 * New mechanics: private scenes keep secrets out of gossip; a letter carries
 * secrets across time; lies (who tells them, who believes them, a ruler jailing
 * the innocent, lies spiralling through gossip); masks and the wise who see
 * through them; honest witnesses and friends revealing crimes in public; the
 * library debunking lies.
 */
const KING = { ruler: 'aldric', objects: { crown: 'aldric' } };

export const CHAPTER_4: LevelDef[] = [
  {
    id: 'S16', mode: 'story', chapter: 4, index: 1, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['victor', 'eleanor', 'aurora', 'sebastian', 'adrian'],
    scenes: ['bedroom', 'ball', 'garden', 'village', 'tavern'],
    items: ['letter'],
    initial: {
      relations: [{ a: 'victor', b: 'eleanor', aff: 3, trust: 2, love: true, mutual: true }],
      romances: [{ a: 'victor', b: 'eleanor', status: 'engaged' }],
    },
    win: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [
            { initialRomance: { a: '$x', b: '$y', status: ['engaged'] } },
            { event: { type: 'read_letter', actor: '$x' }, hint: 'hint.letter_must_be_read' },
            { romance: { a: '$x', b: '$y', status: ['broken'] }, hint: 'hint.letter_must_matter' },
          ],
        },
      },
      hint: 'hint.letter_must_be_read',
    },
    parPanels: 2,
    solutions: [
      [P('ball', 'victor', 'aurora', 'letter'), P('garden', 'eleanor', 'letter')],
      [P('bedroom', 'victor', 'aurora', 'sebastian'), P('village', 'sebastian', 'letter'), P('garden', 'eleanor', 'letter')],
      [P('ball', 'aurora', 'victor'), P('village', 'aurora', 'letter'), P('tavern', 'eleanor', 'adrian', 'letter')],
    ],
    counterexamples: [
      [P('ball', 'victor', 'aurora', 'eleanor')],
      [P('bedroom', 'victor', 'aurora', 'sebastian'), P('tavern', 'sebastian', 'eleanor')],
      [P('village', 'sebastian', 'letter'), P('ball', 'victor', 'aurora'), P('garden', 'eleanor', 'letter')],
    ],
  },
  {
    id: 'S17', mode: 'story', chapter: 4, index: 2, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['felix', 'aldric', 'roland', 'oliver', 'eleanor'],
    scenes: ['royal_hall', 'tavern', 'village', 'library', 'castle'],
    items: [],
    initial: { ...KING, relations: [{ a: 'aldric', b: 'felix', trust: -3 }, { a: 'felix', b: 'roland', aff: -2 }] },
    win: {
      exists: {
        vars: ['x'],
        where: {
          all: [
            { event: { type: 'accused', target: '$x', data: { truthful: false } }, hint: 'hint.ruler_must_believe' },
            { flag: { who: '$x', flag: 'imprisoned' }, hint: 'hint.innocent_still_jailed' },
          ],
        },
      },
      hint: 'hint.ruler_must_believe',
    },
    parPanels: 2,
    solutions: [
      [P('royal_hall', 'aldric', 'felix'), P('royal_hall', 'aldric', 'felix')],
      [P('royal_hall', 'aldric', 'felix'), P('royal_hall', 'felix', 'aldric', 'roland')],
      [P('royal_hall', 'felix', 'aldric', 'eleanor'), P('village', 'oliver', 'eleanor'), P('royal_hall', 'aldric', 'felix')],
    ],
    counterexamples: [
      [P('royal_hall', 'aldric', 'felix')],
      [P('royal_hall', 'aldric', 'felix', 'eleanor'), P('royal_hall', 'aldric', 'felix', 'eleanor'), P('library', 'eleanor', 'aldric')],
      [P('tavern', 'aldric', 'felix'), P('tavern', 'aldric', 'felix')],
    ],
  },
  {
    id: 'S18', mode: 'story', chapter: 4, index: 3, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['aldric', 'felix', 'oliver', 'rose', 'eleanor'],
    scenes: ['castle', 'tavern', 'marketplace', 'village', 'library'],
    items: ['letter'],
    initial: { ...KING, relations: [{ a: 'aldric', b: 'felix', trust: 2 }] },
    win: { exists: { vars: ['x'], where: { event: { type: 'truth_revealed', actor: '$x' } } }, hint: 'hint.witness_must_speak' },
    parPanels: 3,
    solutions: [
      [P('tavern', 'aldric', 'oliver'), P('castle', 'aldric', 'felix', 'oliver'), P('marketplace', 'oliver')],
      [P('castle', 'aldric', 'felix', 'oliver'), P('village', 'oliver', 'letter'), P('marketplace', 'eleanor', 'letter')],
      [P('castle', 'aldric', 'felix', 'oliver'), P('village', 'oliver', 'letter'), P('village', 'rose', 'letter'), P('marketplace', 'rose')],
    ],
    counterexamples: [
      [P('castle', 'aldric', 'felix', 'rose'), P('marketplace', 'rose')],
      [P('castle', 'aldric', 'felix', 'oliver'), P('marketplace', 'oliver')],
      [P('castle', 'aldric', 'felix', 'oliver'), P('tavern', 'oliver', 'rose'), P('marketplace', 'rose')],
    ],
  },
  {
    id: 'S19', mode: 'story', chapter: 4, index: 4, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['rose', 'victor', 'eleanor', 'oliver', 'lucian'],
    scenes: ['ball', 'garden', 'village', 'library', 'marketplace'],
    items: ['mask'],
    win: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [
            { event: { type: 'fooled_by_disguise', actor: '$y', target: '$x' }, hint: 'hint.disguise_must_fool' },
            { flag: { who: '$x', flag: 'disguised' }, hint: 'hint.disguise_must_hold' },
          ],
        },
      },
      hint: 'hint.disguise_must_fool',
    },
    parPanels: 2,
    solutions: [
      [P('village', 'rose', 'mask'), P('ball', 'rose', 'victor')],
      [P('marketplace', 'oliver', 'mask'), P('garden', 'victor', 'oliver')],
      [P('ball', 'rose', 'victor', 'mask'), P('ball', 'victor', 'rose')],
    ],
    counterexamples: [
      [P('ball', 'rose', 'victor', 'mask')],
      [P('village', 'rose', 'mask'), P('ball', 'rose', 'victor', 'eleanor')],
      [P('village', 'rose', 'mask'), P('ball', 'rose', 'victor'), P('library', 'eleanor', 'rose')],
      [P('village', 'rose', 'mask'), P('ball', 'rose', 'lucian')],
    ],
  },
  {
    id: 'S20', mode: 'story', chapter: 4, index: 5, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['isadora', 'adrian', 'rose', 'lucian', 'aldric', 'sebastian', 'eleanor'],
    scenes: ['royal_hall', 'tavern', 'marketplace', 'village', 'library', 'garden'],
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
    // One lie, two consequences: Rose leaves Adrian because of it, and the king throws him in prison.
    win: {
      all: [
        { event: { type: 'broke_up', actor: 'rose', target: 'adrian', data: { reason: 'lie' } }, hint: 'hint.lie_breaks_love' },
        { flag: { who: 'adrian', flag: 'imprisoned' }, hint: 'hint.lie_reaches_king' },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('village', 'isadora', 'rose', 'aldric'), P('village', 'isadora', 'rose')],
      [P('village', 'isadora', 'rose', 'eleanor'), P('village', 'isadora', 'rose', 'eleanor'), P('royal_hall', 'aldric', 'isadora')],
      [P('village', 'rose', 'isadora'), P('tavern', 'isadora', 'rose'), P('marketplace', 'rose')],
    ],
    counterexamples: [
      [P('tavern', 'isadora', 'lucian'), P('marketplace', 'lucian')],
      [P('village', 'isadora', 'rose', 'aldric')],
      [P('garden', 'rose', 'isadora'), P('royal_hall', 'aldric', 'isadora', 'rose')],
      [P('royal_hall', 'aldric', 'isadora'), P('library', 'eleanor', 'aldric'), P('village', 'isadora', 'rose')],
    ],
  },
];
