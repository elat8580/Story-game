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
  /** 'low' disables painterly filters and particles (weak devices). */
  quality: 'high' | 'low';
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
    settings: { lang, sound: true, haptics: true, reducedMotion: false, quality: defaultQuality() },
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
