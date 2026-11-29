/**
 * Playtest feedback form (local only). Answers are kept on the device and leave it only
 * when the player presses "Export" — together with the anonymous opt-in statistics and a
 * summary of the Grimoire progress (endings sealed, branches). No names, no identifiers.
 */
import { GRIMOIRE_TALES } from '../data/grimoire/wolf';
import type { GrimoireState } from './grimoire/state';
import { exportPlaytest, type PlaytestData } from './playtest';
import { kvGet, kvSet } from '../persistence/db';

export interface FeedbackAnswers {
  fun: number | null; // 1–5
  clarity: number | null; // 1–5: did you understand why things happened?
  difficulty: number | null; // 1 too easy … 5 too hard
  continueIntent: 'yes' | 'maybe' | 'no' | null;
  confusing: 'minds' | 'whispers' | 'rumours' | 'dreams' | 'echoes' | 'branches' | 'none' | null;
  favourite: 'minds' | 'whispers' | 'rumours' | 'dreams' | 'echoes' | 'branches' | 'none' | null;
  device: 'phone' | 'tablet' | 'desktop' | null;
  /** Optional free text, written by the player themselves. */
  comment: string;
}

export const FEEDBACK_KEY = 'feedback-v1';
export const emptyFeedback = (): FeedbackAnswers => ({ fun: null, clarity: null, difficulty: null, continueIntent: null, confusing: null, favourite: null, device: null, comment: '' });

export async function loadFeedback(): Promise<FeedbackAnswers> {
  return { ...emptyFeedback(), ...((await kvGet<FeedbackAnswers>(FEEDBACK_KEY).catch(() => undefined)) ?? {}) };
}
export const saveFeedback = (f: FeedbackAnswers) => kvSet(FEEDBACK_KEY, { ...f, comment: f.comment.slice(0, 2000) });

/** Anonymous summary of the campaign: per tale the endings sealed on any branch, and the number of branches. */
export function grimoireSummary(g: GrimoireState | undefined) {
  const tales = Object.fromEntries(
    GRIMOIRE_TALES.map((l) => [l.id, [...new Set((g?.branches ?? []).flatMap((b) => (b.canon[l.id] ? [b.canon[l.id].ending] : [])))]]),
  );
  return { branches: g?.branches.length ?? 0, endingsSealed: tales };
}

export function exportFeedbackFile(f: FeedbackAnswers, playtest: PlaytestData | null, g: GrimoireState | undefined, build: string) {
  return {
    format: 'twisted-tales-feedback',
    version: 1,
    anonymous: true,
    build,
    exportedAt: new Date().toISOString().slice(0, 10),
    answers: f,
    grimoire: grimoireSummary(g),
    statistics: playtest ? exportPlaytest(playtest) : null,
  };
}
