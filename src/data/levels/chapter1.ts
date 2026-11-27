import type { Board, LevelDef, Panel } from '../../engine/types';

/** Shorthand for authoring boards: P('ball', 'adrian', 'rose'). */
export const P = (scene: string, ...slots: string[]): Panel => ({ scene, slots });
const B = (...panels: Panel[]): Board => panels;

/**
 * Chapter 1 — The Beginning.
 * Teaches: first sight & love styles (1), shyness & confession (2),
 * promises & consequences (3), turning enemies into friends (4),
 * proposals, objections and "the story must END with…" (5).
 */
export const CHAPTER_1: LevelDef[] = [
  {
    id: 'S01',
    mode: 'story',
    chapter: 1,
    index: 1,
    difficulty: 1,
    panels: 3,
    slotsPerPanel: 3,
    cast: ['adrian', 'eleanor', 'victor', 'rose'],
    scenes: ['garden', 'ball', 'village'],
    items: [],
    win: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [
            { event: { type: 'fell_in_love', actor: '$x', target: '$y', data: { firstSight: true } }, hint: 'hint.need_first_sight' },
            { event: { type: 'fell_in_love', actor: '$y', target: '$x', data: { firstSight: true } } },
          ],
        },
      },
      hint: 'hint.need_mutual_first_sight',
    },
    parPanels: 1,
    solutions: [
      B(P('ball', 'adrian', 'rose')),
      B(P('garden', 'rose', 'adrian')),
      B(P('village', 'eleanor', 'victor'), P('ball', 'adrian', 'rose')),
    ],
    counterexamples: [
      B(P('village', 'adrian', 'rose'), P('ball', 'adrian', 'rose')),
      B(P('ball', 'adrian', 'eleanor')),
      B(P('ball', 'victor', 'rose')),
      B(P('village', 'adrian', 'rose')),
    ],
  },
  {
    id: 'S02',
    mode: 'story',
    chapter: 1,
    index: 2,
    difficulty: 1,
    panels: 3,
    slotsPerPanel: 3,
    cast: ['oliver', 'rose', 'eleanor', 'victor'],
    scenes: ['village', 'ball', 'balcony', 'tavern'],
    items: ['love_letter'],
    win: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [
            { flag: { who: '$x', flag: 'lonely', initial: true } },
            { romance: { a: '$x', b: '$y', status: ['together', 'engaged', 'married'] }, hint: 'hint.lonely_needs_couple' },
          ],
        },
      },
      hint: 'hint.lonely_needs_couple',
    },
    parPanels: 1,
    solutions: [
      B(P('ball', 'oliver', 'rose'), P('balcony', 'oliver', 'rose')),
      B(P('ball', 'oliver', 'rose', 'love_letter')),
      B(P('village', 'oliver', 'eleanor'), P('village', 'eleanor', 'oliver'), P('ball', 'oliver', 'eleanor', 'love_letter')),
    ],
    counterexamples: [
      B(P('ball', 'oliver', 'rose')),
      B(P('balcony', 'oliver', 'rose')),
      B(P('ball', 'rose', 'eleanor'), P('balcony', 'rose', 'eleanor')),
      B(P('ball', 'oliver', 'victor', 'love_letter')),
    ],
  },
  {
    id: 'S03',
    mode: 'story',
    chapter: 1,
    index: 3,
    difficulty: 5,
    panels: 4,
    slotsPerPanel: 3,
    cast: ['cedric', 'rose', 'roland', 'eleanor'],
    scenes: ['ball', 'bridge', 'forest', 'argument', 'tavern'],
    items: [],
    win: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [
            {
              any: [{ promise: { from: '$x', to: '$y', broken: false } }, { promise: { from: '$x', to: '$y', broken: true } }],
              hint: 'hint.need_promise',
            },
            { event: { type: 'promise_broken', actor: '$x', target: '$y' }, hint: 'hint.need_promise_broken' },
            {
              any: [
                { romance: { a: '$x', b: '$y', status: ['broken'] } },
                { event: { type: 'friendship_ended', actor: '$x', target: '$y' } },
                { event: { type: 'friendship_ended', actor: '$y', target: '$x' } },
              ],
              hint: 'hint.need_falling_apart',
            },
          ],
        },
      },
    },
    parPanels: 3,
    solutions: [
      B(P('ball', 'cedric', 'rose'), P('bridge', 'cedric', 'rose'), P('forest', 'cedric', 'rose')),
      B(P('ball', 'cedric', 'rose'), P('bridge', 'rose', 'cedric'), P('forest', 'cedric', 'rose', 'roland')),
      B(P('ball', 'cedric', 'rose'), P('bridge', 'cedric', 'rose'), P('argument', 'cedric', 'rose'), P('argument', 'rose', 'cedric')),
    ],
    counterexamples: [
      B(P('ball', 'cedric', 'rose'), P('forest', 'cedric', 'rose')),
      B(P('ball', 'cedric', 'rose'), P('bridge', 'cedric', 'rose'), P('forest', 'cedric', 'roland')),
      B(P('bridge', 'cedric', 'rose'), P('forest', 'cedric', 'rose')),
      B(P('ball', 'cedric', 'rose'), P('bridge', 'cedric', 'rose'), P('argument', 'cedric', 'rose')),
    ],
  },
  {
    id: 'S04',
    mode: 'story',
    chapter: 1,
    index: 4,
    difficulty: 2,
    panels: 4,
    slotsPerPanel: 3,
    cast: ['roland', 'felix', 'rose', 'cedric'],
    scenes: ['forest', 'tavern', 'reconciliation', 'village'],
    items: [],
    initial: {
      relations: [{ a: 'roland', b: 'felix', aff: -3, trust: -2, mutual: true }],
    },
    win: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [{ initialRel: { a: '$x', b: '$y', maxAff: -2 } }, { friends: { a: '$x', b: '$y' }, hint: 'hint.enemies_need_friendship' }],
        },
      },
    },
    parPanels: 2,
    solutions: [
      B(P('forest', 'roland', 'felix'), P('tavern', 'roland', 'felix')),
      B(P('reconciliation', 'roland', 'felix', 'rose'), P('tavern', 'felix', 'roland')),
      B(P('forest', 'felix', 'roland', 'cedric'), P('village', 'rose', 'cedric'), P('tavern', 'roland', 'felix')),
    ],
    counterexamples: [
      B(P('reconciliation', 'roland', 'felix')),
      B(P('reconciliation', 'roland', 'felix', 'cedric'), P('tavern', 'roland', 'felix')),
      B(P('tavern', 'roland', 'felix'), P('tavern', 'roland', 'felix')),
      B(P('reconciliation', 'roland', 'felix', 'rose'), P('reconciliation', 'roland', 'felix', 'rose')),
      B(P('forest', 'roland', 'felix')),
    ],
  },
  {
    id: 'S05',
    mode: 'story',
    chapter: 1,
    index: 5,
    difficulty: 3,
    panels: 4,
    slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'victor', 'eleanor'],
    scenes: ['ball', 'garden', 'village', 'wedding'],
    items: ['ring', 'bouquet'],
    initial: {
      relations: [{ a: 'victor', b: 'rose', aff: 2, love: true }],
    },
    win: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [
            { romance: { a: '$x', b: '$y', status: ['married'] }, hint: 'hint.need_wedding' },
            { event: { type: 'married', actor: '$x', target: '$y', inLastPanel: true }, hint: 'hint.wedding_must_end' },
            { emotion: { who: '$x', is: ['joy'] }, hint: 'hint.need_happy' },
            { emotion: { who: '$y', is: ['joy'] }, hint: 'hint.need_happy' },
          ],
        },
      },
      hint: 'hint.need_wedding',
    },
    parPanels: 2,
    solutions: [
      B(P('ball', 'adrian', 'rose'), P('garden', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose')),
      B(P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'rose', 'adrian')),
      B(P('garden', 'adrian', 'eleanor'), P('garden', 'adrian', 'eleanor', 'ring'), P('wedding', 'adrian', 'eleanor')),
      // Alternative found by the engine: Victor's secret love is returned at the ball.
      B(P('ball', 'victor', 'rose', 'ring'), P('wedding', 'victor', 'rose')),
    ],
    counterexamples: [
      B(P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose', 'victor')),
      B(P('ball', 'adrian', 'rose'), P('wedding', 'adrian', 'rose')),
      B(P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose'), P('village', 'rose', 'eleanor')),
      B(P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose'), P('wedding', 'adrian', 'rose', 'eleanor')),
    ],
  },
];
