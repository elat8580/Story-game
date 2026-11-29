/**
 * Grimoire of Fate — versioned story state.
 *
 * The campaign keeps branches of fate. A branch is a canon: for every tale already
 * told, the ending it reached and the board that told it. Re-telling a tale that is
 * already canon never overwrites it: it forks a new branch that keeps the earlier
 * tales and diverges from there, so the original road is never lost.
 *
 * Stored inside the existing save (SaveData.grimoire) with its own schema version.
 */
import type { Board } from '../../engine/types';

export const STORY_STATE_VERSION = 1;

export interface TaleRecord {
  ending: string;
  board: Board;
}

export interface Branch {
  id: string;
  /** Branch it was forked from (null for the first road). */
  parent: string | null;
  /** Tale at which it diverged from the parent. */
  forkedAt: string | null;
  canon: Record<string, TaleRecord>;
  drafts: Record<string, Board>;
}

export interface GrimoireState {
  v: typeof STORY_STATE_VERSION;
  active: string;
  branches: Branch[];
  /** Next branch number (ids stay unique even after deletions). */
  seq: number;
}

export function defaultGrimoire(): GrimoireState {
  return { v: STORY_STATE_VERSION, active: 'b1', branches: [{ id: 'b1', parent: null, forkedAt: null, canon: {}, drafts: {} }], seq: 2 };
}

const isBoard = (b: unknown): b is Board =>
  Array.isArray(b) && b.every((p) => p && typeof p === 'object' && Array.isArray((p as { slots?: unknown }).slots));

/** Accept any stored value; anything unreadable becomes a fresh grimoire (never throws). */
export function migrateGrimoire(raw: unknown): GrimoireState {
  if (!raw || typeof raw !== 'object') return defaultGrimoire();
  const g = raw as Partial<GrimoireState>;
  if (g.v !== STORY_STATE_VERSION || !Array.isArray(g.branches) || !g.branches.length) return defaultGrimoire();
  const branches: Branch[] = g.branches
    .filter((b): b is Branch => !!b && typeof b.id === 'string')
    .map((b) => ({
      id: b.id,
      parent: typeof b.parent === 'string' ? b.parent : null,
      forkedAt: typeof b.forkedAt === 'string' ? b.forkedAt : null,
      canon: Object.fromEntries(
        Object.entries(b.canon ?? {}).filter(([, r]) => r && typeof r.ending === 'string' && isBoard(r.board)),
      ),
      drafts: Object.fromEntries(Object.entries(b.drafts ?? {}).filter(([, d]) => isBoard(d))),
    }));
  if (!branches.length) return defaultGrimoire();
  const active = branches.some((b) => b.id === g.active) ? g.active! : branches[0].id;
  const seq = Math.max(typeof g.seq === 'number' ? g.seq : 0, ...branches.map((b) => Number(b.id.slice(1)) + 1 || 0));
  return { v: STORY_STATE_VERSION, active, branches, seq };
}

export const activeBranch = (g: GrimoireState): Branch => g.branches.find((b) => b.id === g.active) ?? g.branches[0];

/** Canon entries in tale order, as `tale:ending` (the Echo condition reads these). */
export function canonPath(branch: Branch, tales: string[], upTo?: string): string[] {
  const out: string[] = [];
  for (const t of tales) {
    if (t === upTo) break;
    const r = branch.canon[t];
    if (!r) break;
    out.push(`${t}:${r.ending}`);
  }
  return out;
}

/** A tale can be told once the previous tale of its cycle is canon on the active branch. */
export function taleOpen(g: GrimoireState, tales: string[], tale: string): boolean {
  const i = tales.indexOf(tale);
  if (i <= 0) return i === 0;
  return !!activeBranch(g).canon[tales[i - 1]];
}

/**
 * Record an ending. If the tale is already canon on this branch (or a later tale is),
 * a new branch is forked: it keeps the tales before this one and takes the new ending.
 */
export function completeTale(g: GrimoireState, tales: string[], tale: string, ending: string, board: Board): GrimoireState {
  const b = activeBranch(g);
  const i = tales.indexOf(tale);
  const later = tales.slice(i + 1).some((t) => b.canon[t]);
  const prior = b.canon[tale];
  const same = prior && prior.ending === ending && JSON.stringify(prior.board) === JSON.stringify(board);
  if (same) return g;
  const record = { ending, board: structuredClone(board) };
  if (!prior && !later) {
    const nb = { ...b, canon: { ...b.canon, [tale]: record }, drafts: withoutKey(b.drafts, tale) };
    return { ...g, branches: g.branches.map((x) => (x.id === b.id ? nb : x)) };
  }
  const keep = Object.fromEntries(tales.slice(0, i).filter((t) => b.canon[t]).map((t) => [t, structuredClone(b.canon[t])]));
  const fork: Branch = { id: `b${g.seq}`, parent: b.id, forkedAt: tale, canon: { ...keep, [tale]: record }, drafts: {} };
  return { ...g, active: fork.id, seq: g.seq + 1, branches: [...g.branches, fork] };
}

export function switchBranch(g: GrimoireState, id: string): GrimoireState {
  return g.branches.some((b) => b.id === id) ? { ...g, active: id } : g;
}

export function saveTaleDraft(g: GrimoireState, tale: string, board: Board): GrimoireState {
  const b = activeBranch(g);
  const nb = { ...b, drafts: { ...b.drafts, [tale]: structuredClone(board) } };
  return { ...g, branches: g.branches.map((x) => (x.id === b.id ? nb : x)) };
}

function withoutKey<T>(o: Record<string, T>, k: string): Record<string, T> {
  const { [k]: _, ...rest } = o;
  return rest;
}
