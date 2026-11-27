import type { LevelDef } from '../../engine/types';
import { P } from './chapter1';

/**
 * Chapter 8 — Crime and Justice.
 * New mechanics: the royal jewel; crime scenes (sharing reports, clues for
 * investigators); the detective's office (interrogation, naming a culprit — or
 * the most suspicious person present); trials (bribes by a greedy judge, honest
 * testimony, conviction without evidence); prisons; the innocent freed when the
 * real culprit is jailed.
 */
const KING = { ruler: 'aldric', objects: { crown: 'aldric' } };

export const CHAPTER_8: LevelDef[] = [
  {
    id: 'S36', mode: 'story', chapter: 8, index: 1, difficulty: 2, panels: 6, slotsPerPanel: 3,
    cast: ['aurora', 'felix', 'eleanor', 'ember', 'roland'],
    scenes: ['castle', 'tavern', 'library', 'dragon_cave', 'village', 'marketplace'],
    items: [],
    initial: { objects: { jewel: 'aurora' }, flags: [{ who: 'ember', flag: 'asleep' }] },
    win: {
      all: [
        { not: { holds: { who: 'aurora', object: 'jewel' } }, hint: 'hint.jewel_still_safe' },
        { event: { type: ['stole_jewel', 'dragon_took_jewel'] } },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('tavern', 'aurora', 'felix'), P('castle', 'aurora', 'felix')],
      [P('library', 'eleanor', 'aurora'), P('dragon_cave', 'aurora', 'ember')],
      [P('village', 'felix', 'aurora'), P('castle', 'felix', 'aurora')],
    ],
    counterexamples: [
      [P('castle', 'aurora', 'felix')],
      [P('tavern', 'aurora', 'felix'), P('castle', 'aurora', 'felix', 'roland')],
      [P('dragon_cave', 'aurora', 'ember')],
    ],
  },
  {
    id: 'S37', mode: 'story', chapter: 8, index: 2, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['felix', 'oliver', 'blake', 'arthur', 'aldric'],
    scenes: ['castle', 'detective_office', 'court', 'crime_scene', 'prison'],
    items: [],
    initial: { ...KING, relations: [{ a: 'aldric', b: 'felix', trust: 1 }] },
    win: {
      exists: {
        vars: ['x'],
        where: {
          all: [
            { event: { type: 'wrongly_convicted', target: '$x' }, hint: 'hint.court_needs_defendant' },
            { flag: { who: '$x', flag: 'imprisoned' } },
          ],
        },
      },
      hint: 'hint.court_needs_defendant',
    },
    parPanels: 3,
    solutions: [
      [P('castle', 'aldric', 'felix'), P('detective_office', 'blake', 'aldric', 'oliver'), P('court', 'oliver', 'arthur')],
      [P('castle', 'aldric', 'felix'), P('detective_office', 'blake', 'aldric', 'oliver'), P('court', 'oliver', 'aldric')],
      [P('castle', 'aldric', 'felix'), P('detective_office', 'blake', 'aldric', 'arthur'), P('court', 'arthur', 'aldric')],
    ],
    counterexamples: [
      [P('castle', 'aldric', 'felix'), P('court', 'oliver', 'arthur')],
      [P('castle', 'aldric', 'felix'), P('crime_scene', 'blake', 'aldric'), P('detective_office', 'blake', 'oliver'), P('court', 'felix', 'aldric')],
      [P('detective_office', 'blake', 'aldric', 'oliver'), P('court', 'oliver', 'arthur')],
    ],
  },
  {
    id: 'S38', mode: 'story', chapter: 8, index: 3, difficulty: 5, panels: 7, slotsPerPanel: 3,
    cast: ['felix', 'arthur', 'blake', 'rose', 'aldric'],
    scenes: ['castle', 'crime_scene', 'detective_office', 'court', 'marketplace', 'prison'],
    items: [],
    initial: { ...KING, relations: [{ a: 'aldric', b: 'felix', trust: 1 }] },
    win: {
      all: [
        { event: { type: 'bribed', actor: 'arthur' }, hint: 'hint.judge_must_take_bribe' },
        { flag: { who: 'arthur', flag: 'imprisoned' }, hint: 'hint.bribe_must_come_out' },
      ],
      hint: 'hint.judge_must_take_bribe',
    },
    parPanels: 5,
    solutions: [
      [P('castle', 'aldric', 'felix'), P('crime_scene', 'blake', 'aldric'), P('detective_office', 'blake'), P('court', 'felix', 'arthur', 'rose'), P('marketplace', 'rose')],
      [P('castle', 'aldric', 'felix'), P('crime_scene', 'blake', 'aldric'), P('detective_office', 'blake'), P('court', 'felix', 'arthur', 'blake'), P('marketplace', 'blake')],
      [P('castle', 'aldric', 'felix'), P('crime_scene', 'blake', 'aldric', 'rose'), P('detective_office', 'blake', 'rose'), P('court', 'arthur', 'felix', 'rose'), P('marketplace', 'aldric', 'rose')],
    ],
    counterexamples: [
      [P('castle', 'aldric', 'felix'), P('court', 'felix', 'arthur', 'rose'), P('marketplace', 'rose')],
      [P('castle', 'aldric', 'felix'), P('crime_scene', 'blake', 'aldric'), P('detective_office', 'blake'), P('court', 'felix', 'arthur', 'rose')],
      [P('castle', 'aldric', 'felix'), P('crime_scene', 'blake', 'aldric'), P('detective_office', 'blake'), P('court', 'felix', 'aldric', 'blake'), P('marketplace', 'blake')],
    ],
  },
  {
    id: 'S39', mode: 'story', chapter: 8, index: 4, difficulty: 3, panels: 6, slotsPerPanel: 3,
    cast: ['blake', 'oliver', 'felix', 'isadora', 'sebastian'],
    scenes: ['castle', 'detective_office', 'crime_scene', 'tavern', 'village'],
    items: [],
    initial: { objects: { jewel: 'isadora' }, relations: [{ a: 'isadora', b: 'felix', trust: 1 }] },
    win: { exists: { vars: ['x'], where: { event: { type: 'named_culprit', target: '$x', data: { truthful: false } } } }, hint: 'hint.detective_needs_crime' },
    parPanels: 2,
    solutions: [
      [P('castle', 'isadora', 'felix'), P('detective_office', 'blake', 'isadora', 'oliver')],
      [P('castle', 'isadora', 'felix'), P('tavern', 'isadora', 'sebastian'), P('detective_office', 'blake', 'sebastian')],
      [P('castle', 'felix', 'isadora'), P('detective_office', 'oliver', 'isadora', 'blake')],
    ],
    counterexamples: [
      [P('castle', 'isadora', 'felix'), P('crime_scene', 'blake', 'isadora'), P('detective_office', 'blake', 'oliver')],
      [P('detective_office', 'blake', 'oliver')],
      [P('castle', 'isadora', 'felix'), P('detective_office', 'blake', 'isadora')],
    ],
  },
  {
    id: 'S40', mode: 'story', chapter: 8, index: 5, difficulty: 1, panels: 6, slotsPerPanel: 3,
    cast: ['felix', 'oliver', 'blake', 'aldric', 'sebastian', 'rose'],
    scenes: ['detective_office', 'court', 'marketplace', 'prison', 'village', 'tavern'],
    items: ['letter'],
    initial: {
      ruler: 'aldric',
      objects: { crown: 'felix' },
      flags: [{ who: 'oliver', flag: 'imprisoned' }],
      notes: { 'accusedOf:oliver': ['-1.0'] },
      events: [
        { type: 'stole_crown', actor: 'felix', target: 'aldric', data: { crime: true, secret: true, object: 'crown' }, knownBy: ['felix', 'sebastian'] },
        { type: 'crown_missing', actor: 'aldric', knownBy: ['aldric'] },
      ],
    },
    win: {
      all: [
        { flag: { who: 'felix', flag: 'imprisoned' }, hint: 'hint.culprit_must_be_jailed' },
        { not: { flag: { who: 'oliver', flag: 'imprisoned' } } },
      ],
      hint: 'hint.culprit_must_be_jailed',
    },
    parPanels: 2,
    solutions: [
      [P('detective_office', 'blake', 'sebastian'), P('court', 'felix', 'aldric')],
      [P('village', 'sebastian', 'letter'), P('village', 'rose', 'letter'), P('marketplace', 'rose')],
      [P('tavern', 'sebastian', 'aldric'), P('marketplace', 'sebastian')],
    ],
    counterexamples: [
      [P('court', 'felix', 'aldric')],
      [P('detective_office', 'blake', 'rose'), P('court', 'felix', 'aldric')],
      [P('marketplace', 'sebastian')],
    ],
  },
];
