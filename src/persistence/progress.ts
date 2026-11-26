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
  haptics: boolean;
  reducedMotion: boolean;
}

export interface SaveData {
  version: 1;
  levels: Record<string, LevelProgress>;
  settings: Settings;
  /** Characters and scenes the player has placed at least once. */
  seenCharacters: string[];
  seenScenes: string[];
}

export const SAVE_KEY = 'save-v1';

export function defaultSave(lang: Lang): SaveData {
  return {
    version: 1,
    levels: {},
    settings: { lang, sound: true, haptics: true, reducedMotion: false },
    seenCharacters: [],
    seenScenes: [],
  };
}

export async function loadSave(lang: Lang): Promise<SaveData> {
  const s = await kvGet<SaveData>(SAVE_KEY);
  if (!s || s.version !== 1) return defaultSave(lang);
  return { ...defaultSave(lang), ...s, settings: { ...defaultSave(lang).settings, ...s.settings } };
}

export function writeSave(s: SaveData) {
  return kvSet(SAVE_KEY, s);
}
