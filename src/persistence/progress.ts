import { migrateGrimoire, type GrimoireState } from '../game/grimoire/state';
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
  /** Grimoire of Fate: branches of canon (own schema version, see game/grimoire/state.ts). Absent in older saves. */
  grimoire?: GrimoireState;
  /** What the player played last (for "Continue"): a Grimoire tale or a Classic level. */
  last?: { kind: 'tale' | 'level'; id: string };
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

/** Small, fast checksum (FNV-1a) to detect truncated or corrupted save records. */
export function checksum(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}

interface SealedSave {
  sum: string;
  json: string;
  savedAt: number;
}
export const BACKUP_KEY = 'save-v1-backup';

function unseal(rec: unknown): SaveData | null {
  if (!rec || typeof rec !== 'object') return null;
  // Legacy saves (before checksums) were the bare object.
  if ('version' in rec && (rec as SaveData).version === 1) return rec as SaveData;
  const r = rec as SealedSave;
  if (typeof r.json !== 'string' || checksum(r.json) !== r.sum) return null;
  try {
    const d = JSON.parse(r.json) as SaveData;
    return d.version === 1 ? d : null;
  } catch {
    return null;
  }
}

function migrate(s: SaveData, lang: Lang): SaveData {
  const d = defaultSave(lang);
  return {
    ...d,
    ...s,
    settings: { ...d.settings, ...s.settings },
    stats: { ...d.stats, ...s.stats },
    cosmetics: { ...d.cosmetics, ...s.cosmetics, skins: { ...(s.cosmetics?.skins ?? {}) } },
    seen: s.seen ?? [],
    ...(s.grimoire !== undefined && { grimoire: migrateGrimoire(s.grimoire) }),
  };
}

/** Load the save; a corrupted main record falls back to the previous good copy. */
export async function loadSave(lang: Lang): Promise<SaveData> {
  const main = unseal(await kvGet<unknown>(SAVE_KEY));
  if (main) return migrate(main, lang);
  const backup = unseal(await kvGet<unknown>(BACKUP_KEY));
  return backup ? migrate(backup, lang) : defaultSave(lang);
}

/** Write the save with a checksum; the previous good record becomes the backup. Writes are serialised. */
let queue: Promise<void> = Promise.resolve();
export function writeSave(s: SaveData): Promise<void> {
  queue = queue
    .catch(() => undefined)
    .then(async () => {
      const prev = await kvGet<unknown>(SAVE_KEY);
      if (unseal(prev)) await kvSet(BACKUP_KEY, prev);
      const json = JSON.stringify(s);
      await kvSet<SealedSave>(SAVE_KEY, { sum: checksum(json), json, savedAt: Date.now() });
    });
  return queue;
}

/** Manual backup: the whole save as a file the player keeps (Settings → export / import). */
export function exportSaveFile(s: SaveData): string {
  const json = JSON.stringify(s);
  return JSON.stringify({ format: 'twisted-tales-save', sum: checksum(json), json });
}
export function importSaveFile(text: string, lang: Lang): SaveData | null {
  try {
    const f = JSON.parse(text) as { format?: string; sum: string; json: string };
    if (f.format !== 'twisted-tales-save') return null;
    const d = unseal({ sum: f.sum, json: f.json, savedAt: 0 });
    return d ? migrate(d, lang) : null;
  } catch {
    return null;
  }
}
