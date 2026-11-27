import type { Board } from '../engine/types';
import type { Lang } from '../i18n';
import { kvGet, kvSet } from './db';

export interface LevelProgress {
  completed: boolean;
  seals: { written: boolean; unaided: boolean; economy: boolean };
  hintsUsed: number;
  bestPanels: number | null;
  /** Last board the player built (restored when re-opening the level). */
  draft?: Board;
}

export interface Settings {
  lang: Lang;
  sound: boolean;
  /** Music on/off and volumes (0..1), independent of the effects. */
  music: boolean;
  musicVolume: number;
  sfxVolume: number;
  haptics: boolean;
  /** Opt-in: record anonymous local playtest statistics (never sent anywhere). */
  playtest: boolean;
  reducedMotion: boolean;
  /** 'low' disables painterly filters and particles (weak devices). */
  quality: 'high' | 'low';
}

export interface PlayerStats {
  storiesFinished: number;
  hintsUsed: number;
  /** Highest hint tier ever requested (for the 'hint master' achievement). */
  maxHintTier: number;
  panelsPlaced: number;
  playbacks: number;
  /** Largest number of visible events in one Sandbox story. */
  sandboxBest: number;
  sandboxStories: number;
}

/** Cosmetic choices unlocked through play (never sold for gameplay advantage). */
export interface Cosmetics {
  frame: string;
  cover: string;
  title: string;
  /** characterId -> skin id */
  skins: Record<string, string>;
}

export interface SaveData {
  version: 1;
  stats: PlayerStats;
  /** Discovered easter eggs (ids from game/eggs.ts). */
  eggs: string[];
  /** Achievements already announced (ids from game/rewards.ts). */
  achievements: string[];
  cosmetics: Cosmetics;
  /** One-time things already shown (tutorial steps, mode introductions). */
  seen: string[];
  levels: Record<string, LevelProgress>;
  settings: Settings;
  /** Characters and scenes the player has placed at least once. */
  seenCharacters: string[];
  seenScenes: string[];
}

export const SAVE_KEY = 'save-v1';

/** Weak devices (few cores / little memory) start in battery-saver graphics (measured: keeps 60 fps at 4× CPU slowdown). */
export function defaultQuality(): 'high' | 'low' {
  if (typeof navigator === 'undefined') return 'high';
  const cores = navigator.hardwareConcurrency ?? 8;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return cores <= 4 || mem <= 3 ? 'low' : 'high';
}

export function defaultSave(lang: Lang): SaveData {
  return {
    version: 1,
    levels: {},
    stats: { storiesFinished: 0, hintsUsed: 0, maxHintTier: 0, panelsPlaced: 0, playbacks: 0, sandboxBest: 0, sandboxStories: 0 },
    eggs: [],
    achievements: [],
    cosmetics: { frame: 'classic', cover: 'storybook', title: 'none', skins: {} },
    seen: [],
    settings: { lang, sound: true, music: true, musicVolume: 0.6, sfxVolume: 0.8, haptics: true, playtest: false, reducedMotion: false, quality: defaultQuality() },
    seenCharacters: [],
    seenScenes: [],
  };
}

export async function loadSave(lang: Lang): Promise<SaveData> {
  const s = await kvGet<SaveData>(SAVE_KEY);
  if (!s || s.version !== 1) return defaultSave(lang);
  const d = defaultSave(lang);
  return {
    ...d,
    ...s,
    settings: { ...d.settings, ...s.settings },
    stats: { ...d.stats, ...s.stats },
    cosmetics: { ...d.cosmetics, ...s.cosmetics, skins: { ...(s.cosmetics?.skins ?? {}) } },
  };
}

export function writeSave(s: SaveData) {
  return kvSet(SAVE_KEY, s);
}
