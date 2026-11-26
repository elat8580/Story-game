import { create } from 'zustand';
import { LEVELS, LEVELS_BY_ID, registerCustomLevel } from '../data/levels';
import { loadEditorLevels } from '../editor/storage';
import type { Board } from '../engine/types';
import { detectLang, translate } from '../i18n';
import { defaultSave, loadSave, writeSave, type LevelProgress, type SaveData, type Settings } from '../persistence/progress';

export type Screen =
  | { name: 'menu' }
  | { name: 'book' }
  | { name: 'game'; levelId: string }
  | { name: 'playback'; levelId: string }
  | { name: 'complete'; levelId: string }
  | { name: 'characters' }
  | { name: 'scenes' }
  | { name: 'settings' }
  | { name: 'editor' }
  | { name: 'artsheet' };

interface AppState {
  ready: boolean;
  screen: Screen;
  save: SaveData;
  /** Board snapshot shown in playback / completion. */
  finishedBoard: Board | null;
  lastSeals: LevelProgress['seals'] | null;
  init(): Promise<void>;
  go(s: Screen): void;
  t(key: string, params?: Record<string, string | number>): string;
  setSetting<K extends keyof Settings>(k: K, v: Settings[K]): void;
  saveDraft(levelId: string, board: Board): void;
  markSeen(ids: { characters?: string[]; scenes?: string[] }): void;
  finishLevel(levelId: string, board: Board, hintsUsed: number): LevelProgress['seals'];
  resetProgress(): void;
  isUnlocked(levelId: string): boolean;
}

const persist = (s: SaveData) => {
  void writeSave(s).catch(() => undefined);
};

export const useApp = create<AppState>((set, get) => ({
  ready: false,
  screen: { name: 'menu' },
  save: defaultSave(detectLang()),
  finishedBoard: null,
  lastSeals: null,
  async init() {
    const save = await loadSave(detectLang());
    // Editor levels are registered so play-tests survive a reload (dev only, never in the campaign).
    for (const l of await loadEditorLevels().catch(() => [])) {
      try {
        registerCustomLevel(l);
      } catch {
        /* id clash with a newer campaign level: ignore */
      }
    }
    set({ save, ready: true });
  },
  go(screen) {
    set({ screen });
  },
  t(key, params) {
    return translate(get().save.settings.lang, key, params);
  },
  setSetting(k, v) {
    const save = { ...get().save, settings: { ...get().save.settings, [k]: v } };
    set({ save });
    persist(save);
  },
  saveDraft(levelId, board) {
    const prev = get().save.levels[levelId];
    const lp: LevelProgress = prev
      ? { ...prev, draft: board }
      : { completed: false, seals: { written: false, unaided: false, economy: false }, hintsUsed: 0, bestPanels: null, draft: board };
    const save = { ...get().save, levels: { ...get().save.levels, [levelId]: lp } };
    set({ save });
    persist(save);
  },
  markSeen({ characters = [], scenes = [] }) {
    const s = get().save;
    const nc = characters.filter((c) => !s.seenCharacters.includes(c));
    const ns = scenes.filter((c) => !s.seenScenes.includes(c));
    if (!nc.length && !ns.length) return;
    const save = { ...s, seenCharacters: [...s.seenCharacters, ...nc], seenScenes: [...s.seenScenes, ...ns] };
    set({ save });
    persist(save);
  },
  finishLevel(levelId, board, hintsUsed) {
    const level = LEVELS_BY_ID[levelId];
    const used = board.filter((p) => p.scene && p.slots.some(Boolean)).length;
    const prev = get().save.levels[levelId];
    const seals = {
      written: true,
      unaided: (prev?.seals.unaided ?? false) || hintsUsed === 0,
      economy: (prev?.seals.economy ?? false) || used <= level.parPanels,
    };
    const lp: LevelProgress = {
      completed: true,
      seals,
      hintsUsed: Math.min(prev?.hintsUsed ?? Infinity, hintsUsed),
      bestPanels: Math.min(prev?.bestPanels ?? Infinity, used),
      draft: board,
    };
    const save = { ...get().save, levels: { ...get().save.levels, [levelId]: lp } };
    set({ save, finishedBoard: board, lastSeals: { written: true, unaided: hintsUsed === 0, economy: used <= level.parPanels } });
    persist(save);
    return seals;
  },
  resetProgress() {
    const save = { ...defaultSave(get().save.settings.lang), settings: get().save.settings };
    set({ save });
    persist(save);
  },
  isUnlocked(levelId) {
    const i = LEVELS.findIndex((l) => l.id === levelId);
    if (i <= 0) return true;
    // Linear unlock inside a chapter; the first level of a chapter needs the previous chapter's last.
    return !!get().save.levels[LEVELS[i - 1].id]?.completed;
  },
}));
