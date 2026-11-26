import { brokenConstraints, explainFailure, isWin } from './conditions';
import { simulate } from './simulate';
import type { Board, ContentDB, LevelDef, Panel } from './types';

export type HintTier = 1 | 2 | 3;

export interface Hint {
  tier: HintTier;
  /** Localisation key of the hint text. */
  key: string;
  /** Tier 3: the panel to fill and its content. */
  reveal?: { panel: number; scene: string; slots: string[] };
}

const norm = (p: Panel | undefined) =>
  p && p.scene ? `${p.scene}:${[...p.slots.filter(Boolean)].sort().join(',')}` : '';

/** How many panels of the board already agree with a reference solution (by position). */
export function similarity(board: Board, solution: Board): number {
  let n = 0;
  for (let i = 0; i < solution.length; i++) if (norm(board[i]) === norm(solution[i])) n++;
  return n;
}

/**
 * Picks the reference solution closest to what the player already built,
 * so the hint continues *their* story rather than forcing a fixed one.
 */
export function closestSolution(level: LevelDef, board: Board): Board {
  let best = level.solutions[0];
  let bestScore = -1;
  for (const s of level.solutions) {
    if (s.length > level.panels) continue;
    const score = similarity(board, s) * 10 - s.length; // prefer matches, then shorter
    if (score > bestScore) {
      best = s;
      bestScore = score;
    }
  }
  return best;
}

export function getHint(level: LevelDef, board: Board, tier: HintTier, db: ContentDB): Hint {
  const sim = simulate(level, board, db);
  const env = { sim, level };
  if (tier === 1) return { tier, key: `level.${level.id}.hint1` };
  if (tier === 2) {
    if (isWin(env)) return { tier, key: 'hint.already_solved' };
    const broken = brokenConstraints(env);
    if (sim.lastPanel >= 0 && broken.length) return { tier, key: `constraint.${level.constraints![broken[0]].kind}.broken` };
    const k = sim.lastPanel >= 0 ? explainFailure(level.win, env) : null;
    return { tier, key: k ?? `level.${level.id}.hint2` };
  }
  const sol = closestSolution(level, board);
  for (let i = 0; i < sol.length; i++) {
    if (norm(board[i]) !== norm(sol[i])) {
      return {
        tier,
        key: 'hint.reveal',
        reveal: { panel: i, scene: sol[i].scene!, slots: sol[i].slots.filter((s): s is string => !!s) },
      };
    }
  }
  // Solution panels all present: the extra panels must be what breaks it.
  return { tier, key: 'hint.clear_extra' };
}
