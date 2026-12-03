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
    id: 'S31', mode: 'story', chapter: 7, index: 1, difficulty: 1, panels: 6, slotsPerPanel: 3,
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
    id: 'S32', mode: 'story', chapter: 7, index: 2, difficulty: 1, panels: 6, slotsPerPanel: 3,
    cast: ['rose', 'beast', 'eleanor', 'victor', 'oliver'],
    scenes: ['village', 'forest', 'garden', 'ball', 'library'],
    items: [],
    // The Beast trusts nobody (he was driven out once): trust has to be earned before love can be returned.
    initial: { relations: ['rose', 'eleanor', 'oliver', 'victor'].map((x) => ({ a: 'beast', b: x, trust: -2 })) },
    // Beauty and the Beast: love that sees past the monster — and is returned.
    win: {
      exists: {
        vars: ['x', 'y'],
        where: { all: [{ flag: { who: '$y', flag: 'monster' } }, HUMAN('$x'), { loves: { a: '$x', b: '$y' }, hint: 'hint.beauty_needs_trust' }, { romance: { a: '$x', b: '$y', status: ['together', 'engaged', 'married'] }, hint: 'hint.beast_must_love_back' }] },
      },
      hint: 'hint.beauty_needs_trust',
    },
    parPanels: 3,
    solutions: [
      [P('forest', 'rose', 'beast'), P('village', 'rose', 'beast'), P('garden', 'rose', 'beast')],
      [P('forest', 'rose', 'beast'), P('forest', 'rose', 'beast'), P('ball', 'rose', 'beast')],
    ],
    counterexamples: [
      [P('garden', 'rose', 'beast'), P('garden', 'rose', 'beast')],
      [P('ball', 'beast', 'eleanor')],
      [P('village', 'rose', 'beast', 'eleanor'), P('ball', 'beast', 'victor')],
    ],
  },
  {
    id: 'S33', mode: 'story', chapter: 7, index: 3, difficulty: 5, panels: 6, slotsPerPanel: 3,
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
    id: 'S34', mode: 'story', chapter: 7, index: 4, difficulty: 2, panels: 6, slotsPerPanel: 3,
    cast: ['dracula', 'alice', 'rose', 'eleanor', 'roland'],
    scenes: ['vampire_manor', 'ball', 'garden', 'tavern', 'village', 'cemetery'],
    items: [],
    // Centuries of torches and stakes: Dracula does not trust the living — until someone keeps him company.
    initial: { relations: ['alice', 'rose', 'eleanor', 'roland'].map((x) => ({ a: 'dracula', b: x, trust: -1 })) },
    // The vampire's heart is won — and he wins a human heart in return.
    win: {
      exists: { vars: ['y'], where: { all: [HUMAN('$y'), { loves: { a: 'dracula', b: '$y' }, hint: 'hint.vampire_needs_trust' }, { romance: { a: 'dracula', b: '$y', status: ['together', 'engaged', 'married'] }, hint: 'hint.vampire_love_returned' }] } },
      hint: 'hint.vampire_needs_trust',
    },
    parPanels: 3,
    solutions: [
      [P('tavern', 'dracula', 'alice'), P('vampire_manor', 'dracula', 'alice'), P('vampire_manor', 'alice', 'dracula')],
      [P('tavern', 'dracula', 'eleanor'), P('village', 'dracula', 'eleanor'), P('vampire_manor', 'dracula', 'eleanor'), P('vampire_manor', 'eleanor', 'dracula')],
      [P('cemetery', 'dracula', 'eleanor', 'roland'), P('tavern', 'dracula', 'alice'), P('vampire_manor', 'dracula', 'alice'), P('vampire_manor', 'eleanor', 'dracula', 'alice')],
    ],
    counterexamples: [
      [P('vampire_manor', 'dracula', 'rose'), P('vampire_manor', 'dracula', 'rose')],
      [P('garden', 'dracula', 'eleanor'), P('garden', 'dracula', 'eleanor')],
      [P('vampire_manor', 'dracula', 'alice'), P('vampire_manor', 'alice', 'dracula')],
    ],
  },
  {
    id: 'S35', mode: 'story', chapter: 7, index: 5, difficulty: 1, panels: 6, slotsPerPanel: 3,
    cast: ['fenrir', 'rose', 'oliver', 'felix', 'roland'],
    scenes: ['village', 'forest', 'tavern', 'marketplace', 'garden'],
    items: [],
    // The villagers once hunted his pack: Fenrir resents them, so one good deed is not yet friendship.
    initial: { relations: ['rose', 'oliver', 'roland'].map((x) => ({ a: 'fenrir', b: x, aff: -3, trust: -2 })) },
    // The feared werewolf proves good — and the people who feared him become his friends.
    win: {
      exists: {
        vars: ['x'],
        where: {
          all: [
            { flag: { who: '$x', flag: 'monster' } },
            { event: { type: 'revealed_good', actor: '$x' }, hint: 'hint.monster_needs_fear_first' },
            { countWhere: { vars: ['z'], where: { friends: { a: '$x', b: '$z' } }, min: 2 }, hint: 'hint.monster_needs_friends' },
          ],
        },
      },
      hint: 'hint.monster_needs_fear_first',
    },
    parPanels: 3,
    solutions: [
      [P('village', 'fenrir', 'rose'), P('forest', 'fenrir', 'rose', 'oliver'), P('tavern', 'fenrir', 'rose', 'oliver')],
      [P('village', 'fenrir', 'rose'), P('forest', 'fenrir', 'rose'), P('forest', 'fenrir', 'rose', 'felix')],
    ],
    counterexamples: [
      [P('village', 'fenrir', 'rose'), P('forest', 'fenrir', 'rose')],
      [P('forest', 'fenrir', 'rose', 'oliver')],
      [P('village', 'fenrir', 'rose'), P('forest', 'fenrir', 'rose'), P('garden', 'fenrir', 'oliver')],
    ],
  },
];
