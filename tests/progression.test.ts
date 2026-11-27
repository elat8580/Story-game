import { describe, expect, it } from 'vitest';
import { ACHIEVEMENT_LEVELS, DEVIL_LEVELS, LEVELS, LEVELS_BY_ID, STORY_LEVELS } from '../src/data/levels';
import { DB } from '../src/data/world';
import { simulate } from '../src/engine/simulate';
import { defaultSave, type SaveData } from '../src/persistence/progress';
import { categoryUnlocked, levelUnlocked, modeUnlocked, nextLevel, sealCount } from '../src/game/progression';
import { detectEggs, EASTER_EGGS } from '../src/game/eggs';
import { ACHIEVEMENTS, earnedAchievements, REWARDS, unlockedRewards } from '../src/game/rewards';
import { LOCALES } from '../src/i18n';
import { P } from '../src/data/levels/chapter1';

const withDone = (ids: string[], s: SaveData = defaultSave('en')): SaveData => ({
  ...s,
  levels: { ...s.levels, ...Object.fromEntries(ids.map((id) => [id, { completed: true, seals: { written: true, unaided: true, economy: true }, hintsUsed: 0, bestPanels: 1 }])) },
});
const upToChapter = (ch: number) => STORY_LEVELS.filter((l) => l.chapter <= ch).map((l) => l.id);

describe('game scope', () => {
  it('has exactly 130 levels: 50 story, 30 devil, 50 achievement', () => {
    expect(STORY_LEVELS).toHaveLength(50);
    expect(DEVIL_LEVELS).toHaveLength(30);
    expect(ACHIEVEMENT_LEVELS).toHaveLength(50);
    expect(LEVELS).toHaveLength(130);
    expect(new Set(LEVELS.map((l) => l.id)).size).toBe(130);
  });
});

describe('unlocking', () => {
  it('story is linear; devil opens after chapter 5; achievement categories open every two chapters', () => {
    const fresh = defaultSave('en');
    expect(levelUnlocked(fresh, 'S01')).toBe(true);
    expect(levelUnlocked(fresh, 'S02')).toBe(false);
    expect(modeUnlocked(fresh, 'devil')).toBe(false);
    expect(levelUnlocked(fresh, 'D01')).toBe(false);
    const ch4 = withDone(upToChapter(4));
    expect(modeUnlocked(ch4, 'devil')).toBe(false);
    expect(categoryUnlocked(ch4, 2)).toBe(true);
    expect(categoryUnlocked(ch4, 3)).toBe(false);
    expect(levelUnlocked(ch4, 'A15')).toBe(true);
    expect(levelUnlocked(ch4, 'A21')).toBe(false);
    const ch5 = withDone(upToChapter(5));
    expect(levelUnlocked(ch5, 'D01')).toBe(true);
    expect(levelUnlocked(ch5, 'D02')).toBe(false);
    expect(levelUnlocked(withDone(['D01'], ch5), 'D02')).toBe(true);
  });
  it('next level stays within its mode', () => {
    expect(nextLevel('S50')).toBeUndefined();
    expect(nextLevel('D06')?.id).toBe('D07');
    expect(nextLevel('A10')?.id).toBe('A11');
  });
});

describe('rewards and achievements', () => {
  it('everything starts locked except the defaults, and all of it is earnable by playing', () => {
    const fresh = defaultSave('en');
    expect(unlockedRewards(fresh).sort()).toEqual(['classic', 'none', 'storybook']);
    expect(earnedAchievements(fresh)).toEqual([]);
    const all: SaveData = {
      ...withDone(LEVELS.map((l) => l.id)),
      eggs: EASTER_EGGS.map((e) => e.id),
      seenCharacters: Object.keys(DB.characters),
      seenScenes: Object.keys(DB.scenes),
      stats: { storiesFinished: 130, hintsUsed: 3, maxHintTier: 3, panelsPlaced: 999, playbacks: 99, sandboxBest: 20, sandboxStories: 3 },
    };
    expect(sealCount(all)).toBe(390);
    expect(unlockedRewards(all)).toHaveLength(REWARDS.length);
    expect(earnedAchievements(all)).toHaveLength(ACHIEVEMENTS.length);
  });
  it('every reward, achievement and secret is translated', () => {
    for (const d of Object.values(LOCALES)) {
      for (const r of REWARDS) {
        expect(d[`reward.${r.kind}.${r.id}`], r.id).toBeTruthy();
        expect(d[r.how], r.how).toBeTruthy();
      }
      for (const a of ACHIEVEMENTS) expect(d[`achievement.${a.id}.title`] && d[`achievement.${a.id}.desc`], a.id).toBeTruthy();
      for (const e of EASTER_EGGS) expect(d[`egg.${e.id}`] && d[`reward.note_text.note_${e.id}`], e.id).toBeTruthy();
    }
  });
});

describe('easter eggs', () => {
  const S = LEVELS_BY_ID.SANDBOX;
  const eggs = (b: Parameters<typeof simulate>[1]) => detectEggs(simulate(S, b, DB), S);
  it('there are at least 20 secrets', () => expect(EASTER_EGGS.length).toBeGreaterThanOrEqual(20));
  it('detects secrets without changing the story', () => {
    const b = [P('garden', 'lucifer', 'gabriel')];
    const before = JSON.stringify(simulate(S, b, DB).final);
    expect(eggs(b)).toContain('devil_loves_angel');
    expect(JSON.stringify(simulate(S, b, DB).final)).toBe(before);
    expect(eggs([P('church', 'lucifer', 'rose')])).toContain('devil_in_church');
    expect(eggs([P('village', 'narrator', 'rose')])).toContain('narrator_in_story');
    expect(eggs([P('village', 'dracula', 'rose')])).toContain('vampire_noon');
    expect(eggs([P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose', 'grim')])).toContain('death_at_wedding');
    expect(eggs([P('ball', 'adrian', 'rose')])).toEqual([]);
  });
  it('a winning level stays winning however many secrets it reveals', () => {
    for (const l of LEVELS) for (const s of l.solutions) detectEggs(simulate(l, s, DB), l);
  });
});
