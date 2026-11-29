import { create } from 'zustand';
import { LEVELS, LEVELS_BY_ID, registerCustomLevel } from '../data/levels';
import { loadEditorLevels } from '../editor/storage';
import { requestPersistentStorage } from '../persistence/db';
import type { Board, LevelMode } from '../engine/types';
import { detectLang, translate } from '../i18n';
import { defaultSave, loadSave, writeSave, type Cosmetics, type LevelProgress, type SaveData, type Settings } from '../persistence/progress';
import { levelUnlocked } from '../game/progression';
import { earnedAchievements, REWARDS, unlockedRewards } from '../game/rewards';
import { completeTale, defaultGrimoire, saveTaleDraft as saveDraftG, switchBranch as switchBranchG } from '../game/grimoire/state';
import { PROLOGUE, WOLF_CYCLE } from '../data/grimoire/wolf';

export type Screen =
  | { name: 'menu' }
  | { name: 'book'; mode?: LevelMode }
  | { name: 'game'; levelId: string }
  | { name: 'playback'; levelId: string }
  | { name: 'complete'; levelId: string }
  | { name: 'characters' }
  | { name: 'scenes' }
  | { name: 'settings' }
  | { name: 'stats' }
  | { name: 'achievements' }
  | { name: 'collection' }
  | { name: 'editor' }
  | { name: 'artsheet' }
  | { name: 'pivots' }
  | { name: 'grimoire' }
  | { name: 'classic' }
  | { name: 'chronicle' }
  | { name: 'feedback' }
  | { name: 'tale'; levelId: string };

/** Something worth a banner: a new achievement, reward or secret. */
export interface Notice {
  kind: 'achievement' | 'reward' | 'egg';
  id: string;
}

interface AppState {
  ready: boolean;
  screen: Screen;
  save: SaveData;
  /** Board snapshot shown in playback / completion. */
  finishedBoard: Board | null;
  lastSeals: LevelProgress['seals'] | null;
  notices: Notice[];
  init(): Promise<void>;
  go(s: Screen): void;
  t(key: string, params?: Record<string, string | number>): string;
  setSetting<K extends keyof Settings>(k: K, v: Settings[K]): void;
  setCosmetic<K extends keyof Cosmetics>(k: K, v: Cosmetics[K]): void;
  setSkin(character: string, skin: string | null): void;
  saveDraft(levelId: string, board: Board): void;
  markSeen(ids: { characters?: string[]; scenes?: string[] }): void;
  finishLevel(levelId: string, board: Board, hintsUsed: number): LevelProgress['seals'];
  recordEggs(ids: string[]): void;
  recordPlacement(): void;
  recordHint(tier: number): void;
  recordPlayback(board: Board, levelId: string): void;
  recordSandbox(visibleEvents: number): void;
  dismissNotice(): void;
  markShown(key: string): void;
  resetProgress(): void;
  /** Replace the whole save (imported backup file). */
  replaceSave(s: SaveData): void;
  /** Dev tool (?dev only): mark every campaign level as completed. */
  devCompleteAll(): void;
  isUnlocked(levelId: string): boolean;
  /** Grimoire: seal the ending reached (forks a new branch when re-telling canon). */
  sealTale(taleId: string, ending: string, board: Board): void;
  saveTaleDraft(taleId: string, board: Board): void;
  switchBranch(id: string): void;
  /** Remember what was played last (for "Continue"). */
  setLast(last: NonNullable<SaveData['last']>): void;
}

/** Saves are coalesced (one IndexedDB write per burst of edits) and flushed when the page is hidden. */
let pending: SaveData | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
const flush = () => {
  if (timer) clearTimeout(timer);
  timer = null;
  if (pending) void writeSave(pending).catch(() => undefined);
  pending = null;
};
/** Important changes are written at once; only drafts and counters are coalesced. */
const persist = (s: SaveData, lazy = false) => {
  pending = s;
  if (!lazy) return flush();
  if (!timer) timer = setTimeout(flush, 200);
};
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());
}
export const flushSave = flush;

/** Apply a save update, announce anything newly earned, persist. */
function commit(get: () => AppState, set: (p: Partial<AppState>) => void, next: SaveData, extra: Partial<AppState> = {}, lazy = false) {
  const before = get().save;
  const notices: Notice[] = [];
  const earned = earnedAchievements(next).filter((a) => !next.achievements.includes(a));
  if (earned.length) next = { ...next, achievements: [...next.achievements, ...earned] };
  for (const a of earned) notices.push({ kind: 'achievement', id: a });
  const had = new Set(unlockedRewards(before));
  for (const r of unlockedRewards(next)) {
    const def = REWARDS.find((x) => x.id === r)!;
    if (!had.has(r) && def.kind !== 'note' && def.how !== 'reward.how.start') notices.push({ kind: 'reward', id: r });
  }
  set({ save: next, ...extra, ...(notices.length && { notices: [...get().notices, ...notices] }) });
  persist(next, lazy && !earned.length);
}

export const useApp = create<AppState>((set, get) => ({
  ready: false,
  screen: { name: 'menu' },
  save: defaultSave(detectLang()),
  finishedBoard: null,
  lastSeals: null,
  notices: [],
  async init() {
    void requestPersistentStorage();
    const save = await loadSave(detectLang());
    // Editor levels are registered so play-tests survive a reload (dev only, never in the campaign).
    for (const l of await loadEditorLevels().catch(() => [])) {
      try {
        registerCustomLevel(l);
      } catch {
        /* id clash with a newer campaign level: ignore */
      }
    }
    // Achievements already earned by an older save are recorded silently.
    set({ save: { ...save, achievements: [...new Set([...save.achievements, ...earnedAchievements(save)])] }, ready: true });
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
  setCosmetic(k, v) {
    const save = { ...get().save, cosmetics: { ...get().save.cosmetics, [k]: v } };
    set({ save });
    persist(save);
  },
  setSkin(character, skin) {
    const skins = { ...get().save.cosmetics.skins };
    if (skin) skins[character] = skin;
    else delete skins[character];
    get().setCosmetic('skins', skins);
  },
  saveDraft(levelId, board) {
    const prev = get().save.levels[levelId];
    const lp: LevelProgress = prev
      ? { ...prev, draft: board }
      : { completed: false, seals: { written: false, unaided: false, economy: false }, hintsUsed: 0, bestPanels: null, draft: board };
    const save = { ...get().save, levels: { ...get().save.levels, [levelId]: lp } };
    set({ save });
    persist(save, true);
  },
  markSeen({ characters = [], scenes = [] }) {
    const s = get().save;
    const nc = characters.filter((c) => !s.seenCharacters.includes(c));
    const ns = scenes.filter((c) => !s.seenScenes.includes(c));
    if (!nc.length && !ns.length) return;
    commit(get, set, { ...s, seenCharacters: [...s.seenCharacters, ...nc], seenScenes: [...s.seenScenes, ...ns] });
  },
  finishLevel(levelId, board, hintsUsed) {
    const level = LEVELS_BY_ID[levelId];
    const used = board.filter((p) => p.scene && p.slots.some(Boolean)).length;
    const s = get().save;
    const prev = s.levels[levelId];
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
    const stats = { ...s.stats, storiesFinished: s.stats.storiesFinished + 1, hintsUsed: s.stats.hintsUsed + hintsUsed };
    commit(get, set, { ...s, stats, levels: { ...s.levels, [levelId]: lp } }, {
      finishedBoard: board,
      lastSeals: { written: true, unaided: hintsUsed === 0, economy: used <= level.parPanels },
    });
    return seals;
  },
  recordEggs(ids) {
    const s = get().save;
    const fresh = ids.filter((id) => !s.eggs.includes(id));
    if (!fresh.length) return;
    set({ notices: [...get().notices, ...fresh.map((id) => ({ kind: 'egg' as const, id }))] });
    commit(get, set, { ...s, eggs: [...s.eggs, ...fresh] });
  },
  recordPlacement() {
    const s = get().save;
    commit(get, set, { ...s, stats: { ...s.stats, panelsPlaced: s.stats.panelsPlaced + 1 } }, {}, true);
  },
  recordHint(tier) {
    const s = get().save;
    if (tier <= s.stats.maxHintTier) return;
    commit(get, set, { ...s, stats: { ...s.stats, maxHintTier: tier } });
  },
  recordPlayback(board, levelId) {
    const s = get().save;
    commit(get, set, { ...s, stats: { ...s.stats, playbacks: s.stats.playbacks + 1 } }, { finishedBoard: board, screen: { name: 'playback', levelId } });
  },
  recordSandbox(n) {
    const s = get().save;
    commit(get, set, { ...s, stats: { ...s.stats, sandboxStories: s.stats.sandboxStories + 1, sandboxBest: Math.max(s.stats.sandboxBest, n) } });
  },
  markShown(key) {
    const s = get().save;
    if (s.seen.includes(key)) return;
    const save = { ...s, seen: [...s.seen, key] };
    set({ save });
    persist(save);
  },
  dismissNotice() {
    set({ notices: get().notices.slice(1) });
  },
  replaceSave(save) {
    set({ save: { ...save, settings: get().save.settings }, notices: [] });
    persist({ ...save, settings: get().save.settings });
  },
  resetProgress() {
    const save = { ...defaultSave(get().save.settings.lang), settings: get().save.settings };
    set({ save, notices: [] });
    persist(save);
  },
  devCompleteAll() {
    const s = get().save;
    const levels = { ...s.levels };
    for (const l of LEVELS) levels[l.id] = { completed: true, seals: { written: true, unaided: true, economy: true }, hintsUsed: 0, bestPanels: l.parPanels, draft: levels[l.id]?.draft };
    commit(get, set, { ...s, levels });
  },
  isUnlocked(levelId) {
    return levelUnlocked(get().save, levelId);
  },
  sealTale(taleId, ending, board) {
    const s = get().save;
    const g = s.grimoire ?? defaultGrimoire();
    const tales = taleId === PROLOGUE.id ? [PROLOGUE.id] : WOLF_CYCLE.tales;
    const next = completeTale(g, tales, taleId, ending, board);
    const seen = [...new Set([...s.seen, `ending:${taleId}:${ending}`])];
    commit(get, set, { ...s, grimoire: next, seen, stats: { ...s.stats, storiesFinished: s.stats.storiesFinished + 1 } });
  },
  saveTaleDraft(taleId, board) {
    const s = get().save;
    const save = { ...s, grimoire: saveDraftG(s.grimoire ?? defaultGrimoire(), taleId, board) };
    set({ save });
    persist(save, true);
  },
  setLast(last) {
    const s = get().save;
    if (s.last?.kind === last.kind && s.last.id === last.id) return;
    const save = { ...s, last };
    set({ save });
    persist(save, true);
  },
  switchBranch(id) {
    const s = get().save;
    commit(get, set, { ...s, grimoire: switchBranchG(s.grimoire ?? defaultGrimoire(), id) });
  },
}));
