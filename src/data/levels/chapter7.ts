import type { LevelDef } from '../../engine/types';
import { P } from './chapter1';

/**
 * Chapter 7 — Heroes and Monsters.
 * New mechanics: fear at first sight of a monster (not for the brave, wise,
 * magical or undead), the dragon's cave (map knowledge, sleeping dragon woken
 * by the greedy or bold, driven off by heroes or tamed with kindness, courage
 * found for love), vampires shunning daylight and their manor's hospitality,
 * monsters who can only be loved by the kind/wise or after deep trust, feared
 * figures revealed as good by saving someone.
 */
const HUMAN = (v: string) => ({ not: { flag: { who: v, flag: 'monster' } } });

export const CHAPTER_7: LevelDef[] = [
  {
    id: 'S31', mode: 'story', chapter: 7, index: 1, difficulty: 3, panels: 6, slotsPerPanel: 3,
    cast: ['ember', 'felix', 'eleanor', 'alice', 'cedric'],
    scenes: ['library', 'dragon_cave', 'tavern', 'village', 'forest', 'marketplace'],
    items: [],
    initial: { flags: [{ who: 'ember', flag: 'asleep' }] },
    win: { event: { type: 'dragon_woke' }, hint: 'hint.dragon_needs_waker' },
    parPanels: 2,
    solutions: [
      [P('library', 'alice'), P('dragon_cave', 'alice', 'ember')],
      [P('library', 'eleanor', 'felix'), P('dragon_cave', 'felix', 'ember')],
      [P('library', 'eleanor'), P('tavern', 'eleanor', 'felix'), P('dragon_cave', 'ember', 'felix')],
    ],
    counterexamples: [
      [P('dragon_cave', 'felix', 'ember')],
      [P('library', 'eleanor'), P('dragon_cave', 'eleanor', 'ember')],
      [P('library', 'eleanor', 'cedric'), P('dragon_cave', 'cedric', 'ember')],
    ],
  },
  {
    id: 'S32', mode: 'story', chapter: 7, index: 2, difficulty: 3, panels: 6, slotsPerPanel: 3,
    cast: ['rose', 'beast', 'eleanor', 'victor', 'oliver'],
    scenes: ['village', 'forest', 'garden', 'ball', 'library'],
    items: [],
    win: {
      exists: {
        vars: ['x', 'y'],
        where: { all: [{ flag: { who: '$y', flag: 'monster' } }, HUMAN('$x'), { loves: { a: '$x', b: '$y' }, hint: 'hint.beauty_needs_trust' }] },
      },
      hint: 'hint.beauty_needs_trust',
    },
    parPanels: 2,
    solutions: [
      [P('forest', 'rose', 'beast'), P('garden', 'rose', 'beast')],
      [P('garden', 'eleanor', 'beast'), P('garden', 'beast', 'eleanor')],
      [P('village', 'eleanor', 'beast'), P('village', 'beast', 'eleanor'), P('ball', 'eleanor', 'beast')],
    ],
    counterexamples: [
      [P('ball', 'rose', 'beast')],
      [P('village', 'oliver', 'beast'), P('garden', 'oliver', 'beast')],
      [P('village', 'victor', 'beast'), P('ball', 'victor', 'beast')],
    ],
  },
  {
    id: 'S33', mode: 'story', chapter: 7, index: 3, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['cedric', 'rose', 'eleanor', 'ember', 'roland', 'felix'],
    scenes: ['ball', 'garden', 'library', 'dragon_cave', 'tavern', 'forest'],
    items: [],
    win: {
      exists: {
        vars: ['x'],
        where: {
          all: [
            { event: { type: 'found_courage', actor: '$x' }, hint: 'hint.coward_needs_reason' },
            { event: { type: ['dragon_driven_off', 'dragon_tamed'] } },
          ],
        },
      },
      hint: 'hint.coward_needs_reason',
    },
    parPanels: 3,
    solutions: [
      [P('ball', 'cedric', 'rose'), P('library', 'eleanor', 'cedric', 'rose'), P('dragon_cave', 'cedric', 'rose', 'ember')],
      [P('library', 'eleanor', 'rose'), P('garden', 'cedric', 'rose'), P('tavern', 'cedric', 'rose'), P('dragon_cave', 'cedric', 'rose', 'ember')],
      [P('garden', 'rose', 'cedric'), P('library', 'eleanor', 'cedric'), P('tavern', 'rose', 'cedric'), P('dragon_cave', 'rose', 'ember', 'cedric')],
    ],
    counterexamples: [
      [P('library', 'eleanor', 'cedric', 'roland'), P('dragon_cave', 'cedric', 'roland', 'ember')],
      [P('ball', 'cedric', 'rose'), P('dragon_cave', 'cedric', 'rose', 'ember')],
      [P('ball', 'cedric', 'rose'), P('library', 'eleanor', 'cedric', 'rose'), P('dragon_cave', 'cedric', 'ember')],
    ],
  },
  {
    id: 'S34', mode: 'story', chapter: 7, index: 4, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['dracula', 'alice', 'rose', 'eleanor', 'roland'],
    scenes: ['vampire_manor', 'ball', 'garden', 'tavern', 'village', 'cemetery'],
    items: [],
    win: {
      exists: { vars: ['y'], where: { all: [HUMAN('$y'), { loves: { a: 'dracula', b: '$y' }, hint: 'hint.vampire_needs_trust' }] } },
      hint: 'hint.vampire_needs_trust',
    },
    parPanels: 2,
    solutions: [
      [P('vampire_manor', 'dracula', 'alice'), P('vampire_manor', 'alice', 'dracula')],
      [P('tavern', 'dracula', 'eleanor'), P('vampire_manor', 'dracula', 'eleanor')],
      [P('tavern', 'alice', 'dracula'), P('tavern', 'dracula', 'alice'), P('ball', 'dracula', 'alice')],
    ],
    counterexamples: [
      [P('ball', 'dracula', 'rose')],
      [P('garden', 'dracula', 'alice'), P('garden', 'dracula', 'alice')],
      [P('vampire_manor', 'dracula', 'rose'), P('vampire_manor', 'dracula', 'rose')],
    ],
  },
  {
    id: 'S35', mode: 'story', chapter: 7, index: 5, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['fenrir', 'rose', 'oliver', 'felix', 'roland'],
    scenes: ['village', 'forest', 'tavern', 'marketplace', 'garden'],
    items: [],
    win: {
      exists: {
        vars: ['x'],
        where: { all: [{ flag: { who: '$x', flag: 'monster' } }, { event: { type: 'revealed_good', actor: '$x' }, hint: 'hint.monster_needs_fear_first' }] },
      },
      hint: 'hint.monster_needs_fear_first',
    },
    parPanels: 2,
    solutions: [
      [P('village', 'fenrir', 'rose'), P('forest', 'fenrir', 'rose')],
      [P('tavern', 'felix', 'oliver'), P('forest', 'fenrir', 'oliver')],
      [P('marketplace', 'oliver', 'fenrir'), P('forest', 'oliver', 'fenrir', 'rose')],
    ],
    counterexamples: [
      [P('forest', 'fenrir', 'rose')],
      [P('village', 'fenrir', 'roland'), P('forest', 'fenrir', 'roland')],
      [P('village', 'fenrir', 'rose'), P('forest', 'roland', 'rose', 'fenrir')],
    ],
  },
];
