/**
 * Progression rules (pure, testable): which levels are open, what comes next,
 * how many seals the player holds. No UI and no storage in here.
 *
 *  - Story Mode: linear; the first level of a chapter needs the previous chapter finished.
 *  - Devil Mode: opens when Story chapter 5 is finished; linear inside.
 *  - Achievement Mode: category k opens when Story chapter 2k is finished; challenges
 *    inside an open category can be played in any order.
 *  - Nothing is ever locked behind payment (see docs/MONETIZATION.md).
 */
import { ACHIEVEMENT_LEVELS, DEVIL_LEVELS, LEVELS, LEVELS_BY_ID, STORY_LEVELS } from '../data/levels';
import type { LevelDef, LevelMode } from '../engine/types';

export interface ProgressView {
  levels: Record<string, { completed: boolean; seals: { written: boolean; unaided: boolean; economy: boolean } } | undefined>;
}

export const MODE_LEVELS: Record<LevelMode, LevelDef[]> = { story: STORY_LEVELS, devil: DEVIL_LEVELS, achievement: ACHIEVEMENT_LEVELS, grimoire: [] };

const done = (p: ProgressView, id: string) => !!p.levels[id]?.completed;
export const chapterDone = (p: ProgressView, chapter: number) => STORY_LEVELS.filter((l) => l.chapter === chapter).every((l) => done(p, l.id));

/** Story chapter that must be finished to open Devil Mode. */
export const DEVIL_UNLOCK_CHAPTER = 5;
/** Story chapter that opens Achievement category `cat`. */
export const achievementUnlockChapter = (cat: number) => cat * 2;

export function modeUnlocked(p: ProgressView, mode: LevelMode): boolean {
  if (mode === 'story') return true;
  if (mode === 'devil') return chapterDone(p, DEVIL_UNLOCK_CHAPTER);
  return chapterDone(p, achievementUnlockChapter(1));
}

export function categoryUnlocked(p: ProgressView, cat: number) {
  return chapterDone(p, achievementUnlockChapter(cat));
}

export function levelUnlocked(p: ProgressView, levelId: string): boolean {
  const level = LEVELS_BY_ID[levelId];
  if (!level) return false;
  if (level.custom) return true;
  const list = MODE_LEVELS[level.mode];
  if (level.mode === 'achievement') return categoryUnlocked(p, level.chapter);
  if (level.mode === 'devil' && !modeUnlocked(p, 'devil')) return false;
  const i = list.findIndex((l) => l.id === levelId);
  return i <= 0 || done(p, list[i - 1].id);
}

/** The next level in the same mode (for the completion screen). */
export function nextLevel(levelId: string): LevelDef | undefined {
  const level = LEVELS_BY_ID[levelId];
  if (!level || level.custom) return undefined;
  const list = MODE_LEVELS[level.mode];
  return list[list.findIndex((l) => l.id === levelId) + 1];
}

export function sealCount(p: ProgressView, levels: LevelDef[] = LEVELS) {
  let n = 0;
  for (const l of levels) {
    const s = p.levels[l.id]?.seals;
    if (s) n += Number(s.written) + Number(s.unaided) + Number(s.economy);
  }
  return n;
}

export function completedCount(p: ProgressView, levels: LevelDef[] = LEVELS) {
  return levels.filter((l) => done(p, l.id)).length;
}

/** Where "Continue" leads: the first unlocked, unfinished level (Story first, then the other modes). */
export function continueLevel(p: ProgressView): LevelDef | undefined {
  for (const mode of ['story', 'devil', 'achievement'] as LevelMode[]) {
    if (!modeUnlocked(p, mode)) continue;
    const l = MODE_LEVELS[mode].find((x) => !done(p, x.id) && levelUnlocked(p, x.id));
    if (l) return l;
  }
  return undefined;
}
