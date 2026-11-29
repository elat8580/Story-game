import type { LevelDef } from '../../engine/types';
import { registerTexts } from '../../i18n';
import { CHARACTERS } from '../characters';
import { ITEMS, SCENES } from '../world';
import { CHAPTER_1 } from './chapter1';
import { CHAPTER_2 } from './chapter2';
import { CHAPTER_3 } from './chapter3';
import { CHAPTER_4 } from './chapter4';
import { CHAPTER_5 } from './chapter5';
import { CHAPTER_6 } from './chapter6';
import { CHAPTER_7 } from './chapter7';
import { CHAPTER_8 } from './chapter8';
import { CHAPTER_9 } from './chapter9';
import { CHAPTER_10 } from './chapter10';
import { DEVIL_LEVELS } from './devil';
import { ACHIEVEMENT_LEVELS } from './achievement';

/** Story Mode: 10 chapters × 5 levels. */
export const STORY_LEVELS: LevelDef[] = [...CHAPTER_1, ...CHAPTER_2, ...CHAPTER_3, ...CHAPTER_4, ...CHAPTER_5, ...CHAPTER_6, ...CHAPTER_7, ...CHAPTER_8, ...CHAPTER_9, ...CHAPTER_10];
export { DEVIL_LEVELS, ACHIEVEMENT_LEVELS };

/** Every campaign level of all three modes. New chapters are appended here as data only. */
export const LEVELS: LevelDef[] = [...STORY_LEVELS, ...DEVIL_LEVELS, ...ACHIEVEMENT_LEVELS];
export const ALL_LEVELS = LEVELS;

/** All playable levels by id, including editor-made levels registered at runtime. */
import { GRIMOIRE_TALES } from '../grimoire/wolf';
export const LEVELS_BY_ID: Record<string, LevelDef> = Object.fromEntries(LEVELS.map((l) => [l.id, l]));

/** Sandbox: every character, scene and item, ten panels, no goal. */
export const SANDBOX: LevelDef = {
  id: 'SANDBOX', mode: 'story', chapter: 0, index: 0, difficulty: 1, panels: 10, slotsPerPanel: 4,
  cast: CHARACTERS.map((c) => c.id),
  scenes: SCENES.map((s) => s.id),
  items: ITEMS.map((i) => i.id),
  win: { event: { type: '__sandbox__' } },
  parPanels: 1, solutions: [], counterexamples: [], sandbox: true,
};
LEVELS_BY_ID.SANDBOX = SANDBOX;
/** Grimoire of Fate tales are playable by id (the hub resolves their Echoes); they are not part of the 130 classic levels. */
for (const l of GRIMOIRE_TALES) LEVELS_BY_ID[l.id] = l;

/** Register (or replace) an editor level so the game screen can play-test it. */
export function registerCustomLevel(level: LevelDef) {
  if (LEVELS.some((l) => l.id === level.id)) throw new Error(`"${level.id}" is a campaign level id`);
  LEVELS_BY_ID[level.id] = { ...level, custom: true };
  for (const [lang, tx] of Object.entries(level.texts ?? {})) {
    registerTexts(lang, {
      [`level.${level.id}.title`]: tx.title,
      [`level.${level.id}.goal`]: tx.goal,
      [`level.${level.id}.hint1`]: tx.hint1,
      [`level.${level.id}.hint2`]: tx.hint2,
    });
  }
}

/** Panel-count ranges per chapter from the design brief (validator enforces them). */
export const PANEL_RANGE: Record<number, [number, number]> = {
  1: [3, 4], 2: [3, 4], 3: [4, 6], 4: [4, 6], 5: [5, 7], 6: [5, 7], 7: [6, 8], 8: [6, 8], 9: [6, 10], 10: [6, 10],
};
