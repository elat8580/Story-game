/**
 * Rewards (cosmetic unlocks) and achievements (meta goals independent of the
 * 50 Achievement-Mode challenges). Both are pure functions of the save, so
 * they are deterministic, testable and can never be bought.
 */
import { ACHIEVEMENT_LEVELS, DEVIL_LEVELS, LEVELS, STORY_LEVELS } from '../data/levels';
import { CHARACTERS } from '../data/characters';
import { SCENES } from '../data/world';
import type { SaveData } from '../persistence/progress';
import { EASTER_EGGS } from './eggs';
import { chapterDone, completedCount, sealCount } from './progression';

type Req = (s: SaveData) => boolean;
const done = (s: SaveData, id: string) => !!s.levels[id]?.completed;
const allDone = (s: SaveData, ids: string[]) => ids.every((id) => done(s, id));
const actDone = (s: SaveData, act: number) => allDone(s, DEVIL_LEVELS.filter((l) => l.chapter === act).map((l) => l.id));
const catDone = (s: SaveData, cat: number) => allDone(s, ACHIEVEMENT_LEVELS.filter((l) => l.chapter === cat).map((l) => l.id));
const fullSeals = (s: SaveData) => LEVELS.filter((l) => { const x = s.levels[l.id]?.seals; return x && x.written && x.unaided && x.economy; }).length;

export type RewardKind = 'frame' | 'cover' | 'title' | 'skin' | 'illustration' | 'note';

export interface Reward {
  id: string;
  kind: RewardKind;
  /** For skins: which character, and the look (a CSS filter applied to every art tier). */
  character?: string;
  filter?: string;
  /** For illustrations: the scene painted, and its mood. */
  scene?: string;
  /** Localisation key describing how to earn it. */
  how: string;
  req: Req;
}

const R = (r: Reward) => r;
export const REWARDS: Reward[] = [
  // Story frames
  R({ id: 'classic', kind: 'frame', how: 'reward.how.start', req: () => true }),
  R({ id: 'gilded', kind: 'frame', how: 'reward.how.seals_30', req: (s) => sealCount(s) >= 30 }),
  R({ id: 'rose_vine', kind: 'frame', how: 'reward.how.chapter_2', req: (s) => chapterDone(s, 2) }),
  R({ id: 'infernal', kind: 'frame', how: 'reward.how.act_1', req: (s) => actDone(s, 1) }),
  R({ id: 'starlit', kind: 'frame', how: 'reward.how.cat_1', req: (s) => catDone(s, 1) }),
  R({ id: 'gothic', kind: 'frame', how: 'reward.how.chapter_6', req: (s) => chapterDone(s, 6) }),
  // Book covers
  R({ id: 'storybook', kind: 'cover', how: 'reward.how.start', req: () => true }),
  R({ id: 'royal', kind: 'cover', how: 'reward.how.chapter_3', req: (s) => chapterDone(s, 3) }),
  R({ id: 'grimoire', kind: 'cover', how: 'reward.how.chapter_5', req: (s) => chapterDone(s, 5) }),
  R({ id: 'infernal_cover', kind: 'cover', how: 'reward.how.act_5', req: (s) => actDone(s, 5) }),
  R({ id: 'astral', kind: 'cover', how: 'reward.how.ach_25', req: (s) => completedCount(s, ACHIEVEMENT_LEVELS) >= 25 }),
  // Titles
  R({ id: 'none', kind: 'title', how: 'reward.how.start', req: () => true }),
  R({ id: 'apprentice', kind: 'title', how: 'reward.how.first_story', req: (s) => completedCount(s) >= 1 }),
  R({ id: 'storyteller', kind: 'title', how: 'reward.how.story_all', req: (s) => allDone(s, STORY_LEVELS.map((l) => l.id)) }),
  R({ id: 'devils_advocate', kind: 'title', how: 'reward.how.devil_all', req: (s) => allDone(s, DEVIL_LEVELS.map((l) => l.id)) }),
  R({ id: 'mastermind', kind: 'title', how: 'reward.how.cat_5', req: (s) => catDone(s, 5) }),
  R({ id: 'secret_keeper', kind: 'title', how: 'reward.how.eggs_10', req: (s) => s.eggs.length >= 10 }),
  R({ id: 'perfectionist', kind: 'title', how: 'reward.how.perfect_25', req: (s) => fullSeals(s) >= 25 }),
  // Alternative looks
  R({ id: 'adrian_moonlit', kind: 'skin', character: 'adrian', filter: 'saturate(0.75) brightness(0.92) contrast(1.1)', how: 'reward.how.chapter_1', req: (s) => chapterDone(s, 1) }),
  R({ id: 'rose_royal', kind: 'skin', character: 'rose', filter: 'hue-rotate(-35deg) saturate(1.25)', how: 'reward.how.chapter_3', req: (s) => chapterDone(s, 3) }),
  R({ id: 'cedric_hero', kind: 'skin', character: 'cedric', filter: 'sepia(0.5) saturate(1.8) hue-rotate(-15deg)', how: 'reward.how.egg_coward_courage', req: (s) => s.eggs.includes('coward_courage') }),
  R({ id: 'grim_festive', kind: 'skin', character: 'grim', filter: 'invert(0.85) hue-rotate(180deg)', how: 'reward.how.egg_death_at_wedding', req: (s) => s.eggs.includes('death_at_wedding') }),
  R({ id: 'ember_gold', kind: 'skin', character: 'ember', filter: 'hue-rotate(35deg) saturate(1.6) brightness(1.1)', how: 'reward.how.egg_dragon_crown', req: (s) => s.eggs.includes('dragon_crown') }),
  R({ id: 'lucifer_fallen', kind: 'skin', character: 'lucifer', filter: 'grayscale(0.85) brightness(1.25)', how: 'reward.how.devil_all', req: (s) => allDone(s, DEVIL_LEVELS.map((l) => l.id)) }),
  R({ id: 'morgana_spring', kind: 'skin', character: 'morgana', filter: 'hue-rotate(90deg) saturate(1.4) brightness(1.1)', how: 'reward.how.chapter_5', req: (s) => chapterDone(s, 5) }),
  R({ id: 'victor_humbled', kind: 'skin', character: 'victor', filter: 'saturate(0.35) sepia(0.4)', how: 'reward.how.cat_2', req: (s) => catDone(s, 2) }),
  // Collectible illustrations (one per chapter, act and category)
  ...STORY_LEVELS.filter((l) => l.index === 5).map((l) =>
    R({ id: `ill_story_${l.chapter}`, kind: 'illustration', scene: l.scenes[0], how: `reward.how.chapter_${l.chapter}`, req: (s) => chapterDone(s, l.chapter) }),
  ),
  ...[1, 2, 3, 4, 5].map((act) => R({ id: `ill_devil_${act}`, kind: 'illustration', scene: ['devil_contract', 'hall_of_illusions', 'throne_room', 'hell', 'church'][act - 1], how: `reward.how.act_${act}`, req: (s) => actDone(s, act) })),
  ...[1, 2, 3, 4, 5].map((cat) => R({ id: `ill_ach_${cat}`, kind: 'illustration', scene: ['ball', 'throne_room', 'magic_mirror', 'tavern', 'crossroads'][cat - 1], how: `reward.how.cat_${cat}`, req: (s) => catDone(s, cat) })),
  // Hidden chronicle entries: one per easter egg
  ...EASTER_EGGS.map((e) => R({ id: `note_${e.id}`, kind: 'note', how: 'reward.how.secret', req: (s) => s.eggs.includes(e.id) })),
];

export const rewardUnlocked = (s: SaveData, id: string) => !!REWARDS.find((r) => r.id === id)?.req(s);
export const unlockedRewards = (s: SaveData) => REWARDS.filter((r) => r.req(s)).map((r) => r.id);

/** Achievements: meta goals across the whole game (not the Achievement-Mode challenges). */
export interface Achievement {
  id: string;
  req: Req;
  /** Progress towards the goal, for the achievement list. */
  progress?: (s: SaveData) => [number, number];
}

const count = (n: (s: SaveData) => number, max: number): Pick<Achievement, 'req' | 'progress'> => ({ req: (s) => n(s) >= max, progress: (s) => [Math.min(n(s), max), max] });
const unaided = (s: SaveData) => LEVELS.filter((l) => s.levels[l.id]?.seals.unaided).length;
const economy = (s: SaveData) => LEVELS.filter((l) => s.levels[l.id]?.seals.economy).length;
const noHintChapter = (s: SaveData) => [...new Set(STORY_LEVELS.map((l) => l.chapter))].some((ch) => STORY_LEVELS.filter((l) => l.chapter === ch).every((l) => s.levels[l.id]?.seals.unaided));

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_story', ...count((s) => completedCount(s), 1) },
  { id: 'story_10', ...count((s) => completedCount(s, STORY_LEVELS), 10) },
  { id: 'story_half', ...count((s) => completedCount(s, STORY_LEVELS), 25) },
  { id: 'story_all', ...count((s) => completedCount(s, STORY_LEVELS), STORY_LEVELS.length) },
  { id: 'devil_open', req: (s) => chapterDone(s, 5) },
  { id: 'devil_first', ...count((s) => completedCount(s, DEVIL_LEVELS), 1) },
  { id: 'devil_all', ...count((s) => completedCount(s, DEVIL_LEVELS), DEVIL_LEVELS.length) },
  { id: 'ach_first', ...count((s) => completedCount(s, ACHIEVEMENT_LEVELS), 1) },
  { id: 'ach_all', ...count((s) => completedCount(s, ACHIEVEMENT_LEVELS), ACHIEVEMENT_LEVELS.length) },
  { id: 'seals_50', ...count((s) => sealCount(s), 50) },
  { id: 'seals_150', ...count((s) => sealCount(s), 150) },
  { id: 'seals_all', ...count((s) => sealCount(s), LEVELS.length * 3) },
  { id: 'unaided_10', ...count(unaided, 10) },
  { id: 'economy_20', ...count(economy, 20) },
  { id: 'no_hint_chapter', req: noHintChapter },
  { id: 'eggs_5', ...count((s) => s.eggs.length, 5) },
  { id: 'eggs_all', ...count((s) => s.eggs.length, EASTER_EGGS.length) },
  { id: 'all_characters', ...count((s) => s.seenCharacters.length, CHARACTERS.length) },
  { id: 'all_scenes', ...count((s) => s.seenScenes.length, SCENES.length) },
  { id: 'hint_master', req: (s) => s.stats.maxHintTier >= 3 },
  { id: 'sandbox_epic', ...count((s) => s.stats.sandboxBest, 12) },
  { id: 'cinema', ...count((s) => s.stats.playbacks, 10) },
  { id: 'busy_hands', ...count((s) => s.stats.panelsPlaced, 300) },
  { id: 'perfect_chapter', req: (s) => [...new Set(STORY_LEVELS.map((l) => l.chapter))].some((ch) => STORY_LEVELS.filter((l) => l.chapter === ch).every((l) => { const x = s.levels[l.id]?.seals; return x?.written && x.unaided && x.economy; })) },
];

export const earnedAchievements = (s: SaveData) => ACHIEVEMENTS.filter((a) => a.req(s)).map((a) => a.id);
