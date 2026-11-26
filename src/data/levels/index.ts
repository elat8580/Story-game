import type { LevelDef } from '../../engine/types';
import { CHAPTER_1 } from './chapter1';

/** All playable levels. New chapters are appended here as data only. */
export const LEVELS: LevelDef[] = [...CHAPTER_1];

export const LEVELS_BY_ID: Record<string, LevelDef> = Object.fromEntries(LEVELS.map((l) => [l.id, l]));

/** Panel-count ranges per chapter from the design brief (validator enforces them). */
export const PANEL_RANGE: Record<number, [number, number]> = {
  1: [3, 4], 2: [3, 4], 3: [4, 6], 4: [4, 6], 5: [5, 7], 6: [5, 7], 7: [6, 8], 8: [6, 8], 9: [6, 10], 10: [6, 10],
};
