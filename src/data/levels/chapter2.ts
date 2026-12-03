import type { LevelDef } from '../../engine/types';
import { P } from './chapter1';

/**
 * Chapter 2 — Broken Hearts.
 * New mechanics: limited slots (2 per panel), town news (marketplace) vs private
 * meetings (bedroom), jealousy that escalates into rage, forbidden love with
 * disapproving parents (defy vs obey), bitterness blocking confessions,
 * reunions of broken couples, rejection freeing a heart, "too late".
 */
const LOVE: ['together', 'engaged', 'married'] = ['together', 'engaged', 'married'];

export const CHAPTER_2: LevelDef[] = [
  {
    id: 'S06', mode: 'story', chapter: 2, index: 1, difficulty: 3, panels: 4, slotsPerPanel: 2,
    cast: ['adrian', 'rose', 'cedric', 'eleanor'],
    scenes: ['ball', 'garden', 'village', 'marketplace', 'tavern'],
    items: [],
    win: {
      exists: {
        vars: ['x', 'y', 'z'],
        where: {
          all: [
            { loves: { a: '$z', b: '$x' }, hint: 'hint.triangle_core' },
            { loves: { a: '$x', b: '$z' } },
            { loves: { a: '$y', b: '$z' }, hint: 'hint.triangle_rival' },
            { event: { type: ['heartache', 'jealous', 'too_late'], actor: '$y', target: '$z' }, hint: 'hint.triangle_knows' },
          ],
        },
      },
    },
    parPanels: 3,
    solutions: [
      [P('ball', 'adrian', 'rose'), P('ball', 'cedric', 'rose'), P('marketplace', 'adrian')],
      [P('ball', 'cedric', 'rose'), P('ball', 'adrian', 'rose'), P('tavern', 'adrian', 'cedric')],
      [P('garden', 'rose', 'adrian'), P('ball', 'rose', 'cedric'), P('tavern', 'rose', 'cedric')],
    ],
    counterexamples: [
      [P('ball', 'adrian', 'rose'), P('ball', 'cedric', 'rose')],
      [P('ball', 'adrian', 'eleanor'), P('ball', 'cedric', 'eleanor'), P('marketplace', 'eleanor')],
      [P('ball', 'adrian', 'rose'), P('marketplace', 'adrian'), P('ball', 'cedric', 'eleanor')],
    ],
  },
  {
    id: 'S07', mode: 'story', chapter: 2, index: 2, difficulty: 4, panels: 4, slotsPerPanel: 3,
    cast: ['aurora', 'lucian', 'aldric', 'adrian', 'rose'],
    scenes: ['garden', 'ball', 'village', 'bedroom', 'marketplace', 'tavern'],
    items: [],
    initial: {
      family: [
        { a: 'aurora', b: 'aldric', rel: 'parent' },
        { a: 'lucian', b: 'aldric', rel: 'parent' },
        { a: 'aurora', b: 'lucian', rel: 'sibling' },
      ],
    },
    win: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [
            { event: { type: 'forbidden_romance', actor: '$x', target: '$y' }, hint: 'hint.forbidden_need_love' },
            { event: { type: 'defied', actor: '$x', other: '$y' }, hint: 'hint.forbidden_need_defiance' },
            { romance: { a: '$x', b: '$y', status: LOVE } },
          ],
        },
      },
    },
    parPanels: 3,
    solutions: [
      [P('garden', 'aurora', 'adrian'), P('garden', 'aurora', 'adrian'), P('marketplace', 'adrian')],
      [P('village', 'aurora', 'adrian'), P('garden', 'adrian', 'aurora'), P('tavern', 'aurora', 'aldric')],
      [P('bedroom', 'aurora', 'adrian'), P('garden', 'aurora', 'adrian'), P('marketplace', 'rose', 'aurora')],
    ],
    counterexamples: [
      [P('ball', 'lucian', 'rose'), P('marketplace', 'rose')],
      [P('garden', 'aurora', 'adrian'), P('garden', 'aurora', 'adrian', 'aldric')],
      [P('garden', 'aurora', 'adrian'), P('garden', 'aurora', 'adrian')],
      [P('bedroom', 'aurora', 'adrian'), P('bedroom', 'aurora', 'adrian'), P('marketplace', 'adrian')],
    ],
  },
  {
    id: 'S08', mode: 'story', chapter: 2, index: 3, difficulty: 3, panels: 4, slotsPerPanel: 3,
    cast: ['victor', 'eleanor', 'adrian', 'cedric'],
    scenes: ['ball', 'garden', 'tavern', 'village'],
    items: [],
    initial: {
      relations: [{ a: 'victor', b: 'eleanor', aff: 3, trust: 2, love: true, mutual: true }],
      romances: [{ a: 'victor', b: 'eleanor', status: 'together' }],
    },
    win: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [
            { event: { type: 'jealous_rage', actor: '$x', target: '$y' }, hint: 'hint.jealousy_needs_more' },
            { romance: { a: '$x', b: '$y', status: ['broken'] } },
          ],
        },
      },
      hint: 'hint.jealousy_needs_admirer',
    },
    parPanels: 2,
    solutions: [
      [P('ball', 'adrian', 'eleanor', 'victor'), P('ball', 'cedric', 'eleanor', 'victor')],
      [P('ball', 'adrian', 'eleanor'), P('tavern', 'adrian', 'victor'), P('ball', 'cedric', 'eleanor', 'victor')],
      [P('garden', 'cedric', 'eleanor', 'victor'), P('ball', 'eleanor', 'adrian', 'victor')],
    ],
    counterexamples: [
      [P('ball', 'adrian', 'eleanor', 'victor')],
      [P('ball', 'adrian', 'eleanor'), P('ball', 'cedric', 'eleanor')],
      [P('ball', 'adrian', 'eleanor', 'victor'), P('ball', 'adrian', 'eleanor', 'victor')],
    ],
  },
  {
    id: 'S09', mode: 'story', chapter: 2, index: 4, difficulty: 2, panels: 4, slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'oliver', 'felix'],
    scenes: ['reconciliation', 'garden', 'balcony', 'forest', 'tavern'],
    items: [],
    initial: {
      // A bitter break-up: they still love each other, but neither trusts the other any more.
      relations: [{ a: 'adrian', b: 'rose', aff: -5, trust: -3, love: true, mutual: true }],
      romances: [{ a: 'adrian', b: 'rose', status: 'broken' }],
    },
    win: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [{ initialRomance: { a: '$x', b: '$y', status: ['broken'] } }, { romance: { a: '$x', b: '$y', status: LOVE }, hint: 'hint.second_chance' }],
        },
      },
    },
    parPanels: 3,
    solutions: [
      [P('forest', 'adrian', 'rose'), P('reconciliation', 'adrian', 'rose', 'oliver'), P('garden', 'adrian', 'rose')],
      [P('forest', 'adrian', 'rose'), P('forest', 'adrian', 'rose'), P('balcony', 'adrian', 'rose')],
    ],
    counterexamples: [
      [P('balcony', 'adrian', 'rose')],
      [P('reconciliation', 'adrian', 'rose', 'felix'), P('garden', 'adrian', 'rose')],
      [P('reconciliation', 'adrian', 'rose'), P('garden', 'adrian', 'rose')],
      [P('reconciliation', 'adrian', 'rose', 'oliver'), P('balcony', 'adrian', 'rose')],
    ],
  },
  {
    id: 'S10', mode: 'story', chapter: 2, index: 5, difficulty: 4, panels: 4, slotsPerPanel: 3,
    cast: ['adrian', 'eleanor', 'rose', 'victor'],
    scenes: ['balcony', 'ball', 'garden', 'village'],
    items: ['ring'],
    initial: {
      relations: [
        { a: 'adrian', b: 'eleanor', aff: 3, trust: 1, love: true },
        { a: 'eleanor', b: 'adrian', aff: 1, trust: 1 },
      ],
    },
    win: { exists: { vars: ['x'], where: { event: { type: 'too_late', actor: '$x' } } }, hint: 'hint.too_late' },
    parPanels: 3,
    solutions: [
      [P('balcony', 'adrian', 'eleanor'), P('ball', 'adrian', 'rose'), P('garden', 'eleanor', 'adrian')],
      [P('balcony', 'eleanor', 'adrian'), P('ball', 'rose', 'adrian', 'ring'), P('village', 'eleanor', 'adrian'), P('ball', 'eleanor', 'adrian')],
      [P('balcony', 'adrian', 'eleanor'), P('garden', 'adrian', 'rose'), P('garden', 'eleanor', 'adrian')],
    ],
    counterexamples: [
      [P('ball', 'adrian', 'rose'), P('garden', 'eleanor', 'adrian')],
      [P('balcony', 'adrian', 'eleanor'), P('ball', 'adrian', 'rose')],
      [P('garden', 'eleanor', 'adrian'), P('ball', 'adrian', 'rose'), P('garden', 'eleanor', 'adrian')],
    ],
  },
];
