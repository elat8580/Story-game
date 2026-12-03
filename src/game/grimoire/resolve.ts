/**
 * Resolving a tale of a cycle on a branch: the tale is played after the Echo of the
 * previous tale's canon. Deterministic and memoised by canon path.
 */
import { evaluate } from '../../engine/conditions';
import { reachedEnding } from '../../engine/fate/endings';
import { withEcho, worldToInitial } from '../../engine/fate/echo';
import { simulate } from '../../engine/simulate';
import type { Board, ContentDB, LevelDef } from '../../engine/types';
import { canonPath, type Branch } from './state';

export interface CycleDef {
  id: string;
  tales: string[];
}

const cache = new Map<string, LevelDef>();

/**
 * The tale as it plays on this branch. If a stored canon board no longer reaches its
 * recorded ending (content changed), the tale's reference story for that ending is used,
 * so an Echo is always well defined.
 */
export function resolveTale(taleId: string, cycle: CycleDef, branch: Pick<Branch, 'canon'>, tales: Record<string, LevelDef>, db: ContentDB): LevelDef {
  const base = tales[taleId];
  const i = cycle.tales.indexOf(taleId);
  if (!base?.echo || i <= 0) return base;
  const path = canonPath(branch as Branch, cycle.tales, taleId);
  const key = `${taleId}|${JSON.stringify(path.map((p) => [p, branch.canon[p.split(':')[0]]?.board]))}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const prevId = base.echo.from;
  const record = branch.canon[prevId];
  if (!record) return base;
  const prev = resolveTale(prevId, cycle, branch, tales, db);
  const board = canonBoard(prev, record.ending, record.board, db);
  const sim = simulate(prev, board, db);
  const canon = [...canonPath(branch as Branch, cycle.tales, prevId), `${prevId}:${record.ending}`];
  const echo = worldToInitial(sim.final, base.cast, { chars: base.echo.chars, notes: base.echo.notes, canon });
  // Where the previous tale left each character (the next tale's map may put some of them elsewhere).
  if (base.map) for (const c of base.cast) if (sim.final.notes[`at:${c}`]) echo.notes![`at:${c}`] = [...sim.final.notes[`at:${c}`]];
  // What the previous tale did to a character's heart changes what they want now.
  for (const m of base.echo.motivations ?? []) if (base.cast.includes(m.who) && evaluate(m.when, { sim, level: prev })) echo.motivations!.push({ who: m.who, motivation: m.motivation });
  const resolved = withEcho(base, echo);
  cache.set(key, resolved);
  return resolved;
}

/** The board that tells this ending: the stored one if it still does, else a reference story. */
export function canonBoard(level: LevelDef, ending: string, board: Board, db: ContentDB): Board {
  if (reachedEnding({ sim: simulate(level, board, db), level })?.id === ending) return board;
  for (const b of level.endingSolutions?.[ending] ?? []) if (reachedEnding({ sim: simulate(level, b, db), level })?.id === ending) return b;
  return board;
}
