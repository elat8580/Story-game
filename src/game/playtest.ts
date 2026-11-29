/**
 * Optional, anonymous, LOCAL playtest statistics.
 *
 * Off by default; recorded only after the player opts in (Settings). Nothing
 * here touches the network: data lives in IndexedDB on the device and leaves it
 * only when the player presses "Export" (a JSON download they can share by hand).
 * No names, no device identifiers, no free text — only level ids, counts, times
 * and board signatures built from game content ids.
 */
import type { Board } from '../engine/types';
import { kvGet, kvSet } from '../persistence/db';

export interface LevelPlaytest {
  opens: number;
  edits: number;
  resets: number;
  hints: [number, number, number];
  /** Complete stories (at least par panels) that did not meet the goal. */
  attempts: number;
  /** Sessions that ended without finishing the level (the player left). */
  quits: number;
  activeMs: number;
  /** Active time until the first win (null = not won yet). */
  timeToWinMs: number | null;
  completed: boolean;
  /** Failed complete stories by signature, most frequent first when exported. */
  failed: Record<string, number>;
  /** Grimoire: endings sealed (by id), cards and dreams placed, branches forked. */
  endings?: Record<string, number>;
  whispers?: number;
  rumours?: number;
  dreams?: number;
  forks?: number;
}
export interface PlaytestData {
  version: 1;
  startedAt: string;
  levels: Record<string, LevelPlaytest>;
}

export const PLAYTEST_KEY = 'playtest-v1';
const MAX_FAILED = 40;

export const emptyPlaytest = (now = new Date()): PlaytestData => ({ version: 1, startedAt: now.toISOString().slice(0, 10), levels: {} });
const emptyLevel = (): LevelPlaytest => ({ opens: 0, edits: 0, resets: 0, hints: [0, 0, 0], attempts: 0, quits: 0, activeMs: 0, timeToWinMs: null, completed: false, failed: {} });

/** Stable, content-only signature of a board: "scene:a+b | scene:c". */
export function boardSignature(board: Board): string {
  return board
    .filter((p) => p.scene || p.slots.some(Boolean))
    .map((p) => `${p.scene ?? '-'}:${p.slots.filter(Boolean).slice().sort().join('+')}`)
    .join(' | ');
}

/** Pure reducer: every recordable action of a play session. */
export type PlaytestEvent =
  | { type: 'open'; level: string }
  | { type: 'edit'; level: string }
  | { type: 'reset'; level: string }
  | { type: 'hint'; level: string; tier: 1 | 2 | 3 }
  | { type: 'attempt'; level: string; board: Board }
  | { type: 'win'; level: string; activeMs: number }
  | { type: 'leave'; level: string; activeMs: number; won: boolean }
  | { type: 'ending'; level: string; ending: string; fork: boolean }
  | { type: 'card'; level: string; kind: 'whisper' | 'rumour' | 'dream' };

export function reduce(d: PlaytestData, e: PlaytestEvent): PlaytestData {
  const l = { ...(d.levels[e.level] ?? emptyLevel()) };
  l.hints = [...l.hints] as LevelPlaytest['hints'];
  switch (e.type) {
    case 'open':
      l.opens++;
      break;
    case 'edit':
      l.edits++;
      break;
    case 'reset':
      l.resets++;
      break;
    case 'hint':
      l.hints[e.tier - 1]++;
      break;
    case 'attempt': {
      l.attempts++;
      const sig = boardSignature(e.board);
      const failed = { ...l.failed, [sig]: (l.failed[sig] ?? 0) + 1 };
      // keep the file small: drop the rarest signatures
      const keys = Object.keys(failed);
      if (keys.length > MAX_FAILED) for (const k of keys.sort((a, b) => failed[a] - failed[b]).slice(0, keys.length - MAX_FAILED)) delete failed[k];
      l.failed = failed;
      break;
    }
    case 'win':
      if (l.timeToWinMs === null) l.timeToWinMs = l.activeMs + e.activeMs;
      l.completed = true;
      break;
    case 'leave':
      l.activeMs += e.activeMs;
      if (!e.won && !l.completed) l.quits++;
      break;
    case 'ending':
      l.completed = true;
      l.endings = { ...(l.endings ?? {}), [e.ending]: (l.endings?.[e.ending] ?? 0) + 1 };
      if (e.fork) l.forks = (l.forks ?? 0) + 1;
      break;
    case 'card': {
      const k = e.kind === 'whisper' ? 'whispers' : e.kind === 'rumour' ? 'rumours' : 'dreams';
      l[k] = (l[k] ?? 0) + 1;
      break;
    }
  }
  return { ...d, levels: { ...d.levels, [e.level]: l } };
}

/** Export format: per level, failed combinations sorted by frequency; plus the levels where players most often gave up. */
export function exportPlaytest(d: PlaytestData) {
  const levels = Object.fromEntries(
    Object.entries(d.levels).map(([id, l]) => [
      id,
      { ...l, failed: Object.entries(l.failed).sort((a, b) => b[1] - a[1]).map(([board, count]) => ({ board, count })) },
    ]),
  );
  const abandoned = Object.entries(d.levels)
    .filter(([, l]) => l.quits > 0 && !l.completed)
    .sort((a, b) => b[1].quits - a[1].quits)
    .map(([id, l]) => ({ id, quits: l.quits, activeMs: l.activeMs }));
  return { format: 'twisted-tales-playtest', version: 1, anonymous: true, startedAt: d.startedAt, exportedAt: new Date().toISOString().slice(0, 10), abandoned, levels };
}

// ---- persistence (local only) ----
let cache: PlaytestData | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
export async function loadPlaytest(): Promise<PlaytestData> {
  cache ??= (await kvGet<PlaytestData>(PLAYTEST_KEY).catch(() => undefined)) ?? emptyPlaytest();
  return cache;
}
export function recordPlaytest(e: PlaytestEvent) {
  void loadPlaytest().then((d) => {
    cache = reduce(d, e);
    if (!timer)
      timer = setTimeout(() => {
        timer = null;
        if (cache) void kvSet(PLAYTEST_KEY, cache).catch(() => undefined);
      }, 500);
  });
}
export async function clearPlaytest() {
  cache = emptyPlaytest();
  await kvSet(PLAYTEST_KEY, cache);
}
