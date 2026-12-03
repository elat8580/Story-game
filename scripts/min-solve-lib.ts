/**
 * True minimum of a level (same engine as the game: simulate + isWin).
 *  - depth 1 and 2: EXHAUSTIVE over every scene × every ordered choice of pieces (up to slotsPerPanel)
 *    → "no story of ≤ N panels wins" is a proof;
 *  - depth 3+: breadth-first over DISTINCT story states (states are deduplicated), bounded by a budget
 *    → a found story proves the minimum is at most its length.
 * CLI: scripts/min-solve.ts
 */
import { DB } from '../src/data/world';
import { isWin } from '../src/engine/conditions';
import { simulate } from '../src/engine/simulate';
import type { Board, LevelDef, Panel } from '../src/engine/types';


function panelOptions(l: LevelDef): Panel[] {
  const pieces = [...l.cast, ...l.items];
  const out: Panel[] = [];
  const rec = (pre: string[]) => {
    if (pre.length) for (const scene of l.scenes) out.push({ scene, slots: [...pre] });
    if (pre.length >= l.slotsPerPanel) return;
    for (const p of pieces) if (!pre.includes(p)) rec([...pre, p]);
  };
  rec([]);
  return out;
}

const stateKey = (b: Board, l: LevelDef) => {
  const f = simulate(l, b, DB, { incremental: true }).final;
  // Positions in the story do not matter, only what the world IS: drop panel numbers from facts.
  return JSON.stringify(f, (k, v) => (k === 'id' || k === 'panel' || k === 'knows' || k === 'history' ? undefined : v));
};

export function minSolve(l: LevelDef, maxDepth = Math.min(l.panels, 6), budget = 400000, collect = 1) {
  const opts = panelOptions(l);
  let sims = 0;
  let frontier: Board[] = [[]];
  const seen = new Set<string>();
  const result: { level: string; options: number; provenNoneUpTo: number; found: Board | null; all: Board[]; sims: number; exhaustiveUpTo: number } = { level: l.id, options: opts.length, provenNoneUpTo: 0, found: null, all: [], sims: 0, exhaustiveUpTo: 0 };
  for (let depth = 1; depth <= maxDepth; depth++) {
    const next: Board[] = [];
    let exhaustive = true;
    for (const pre of frontier) {
      for (const p of opts) {
        if (sims >= budget) {
          exhaustive = false;
          break;
        }
        const b = [...pre, p];
        sims++;
        const sim = simulate(l, b, DB, { incremental: true });
        if (isWin({ sim, level: l })) {
          result.found ??= b;
          result.all.push(b);
          if (result.all.length >= collect) {
            result.sims = sims;
            return result;
          }
          continue;
        }
        if (depth < maxDepth) {
          const k = stateKey(b, l);
          if (!seen.has(k)) {
            seen.add(k);
            next.push(b);
          }
        }
      }
      if (!exhaustive) break;
    }
    if (result.found) {
      result.sims = sims;
      return result;
    }
    if (exhaustive) {
      result.provenNoneUpTo = depth;
      result.exhaustiveUpTo = depth;
    } else break;
    frontier = next;
  }
  result.sims = sims;
  return result;
}

