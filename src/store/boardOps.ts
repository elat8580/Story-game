import type { Board, Panel } from '../engine/types';

/** Pure board edits. Every function returns a new board (or the same one when nothing changes). */

export const emptyBoard = (n: number): Board => Array.from({ length: n }, () => ({ scene: null, slots: [] }));

const replacePanel = (b: Board, i: number, p: Panel): Board => b.map((x, j) => (j === i ? p : x));

export function setScene(b: Board, i: number, scene: string | null): Board {
  if (!b[i] || b[i].scene === scene) return b;
  return replacePanel(b, i, { ...b[i], scene });
}

export type AddResult = { board: Board; status: 'ok' | 'full' | 'duplicate' | 'invalid' };

export function addPiece(b: Board, i: number, id: string, max: number, at?: number): AddResult {
  const p = b[i];
  if (!p) return { board: b, status: 'invalid' };
  if (p.slots.includes(id)) return { board: b, status: 'duplicate' };
  const filled = p.slots.filter(Boolean) as string[];
  if (filled.length >= max) return { board: b, status: 'full' };
  const slots = [...filled];
  slots.splice(at === undefined ? slots.length : Math.min(at, slots.length), 0, id);
  return { board: replacePanel(b, i, { ...p, slots }), status: 'ok' };
}

export function removePiece(b: Board, i: number, id: string): Board {
  const p = b[i];
  if (!p || !p.slots.includes(id)) return b;
  return replacePanel(b, i, { ...p, slots: p.slots.filter((s) => s && s !== id) });
}

export function clearPanel(b: Board, i: number): Board {
  if (!b[i] || (!b[i].scene && b[i].slots.length === 0)) return b;
  return replacePanel(b, i, { scene: null, slots: [] });
}

/** Move a placed piece between panels (or within one). */
export function movePiece(b: Board, from: number, to: number, id: string, max: number): AddResult {
  if (from === to) return { board: b, status: 'ok' };
  const removed = removePiece(b, from, id);
  const r = addPiece(removed, to, id, max);
  return r.status === 'ok' ? r : { board: b, status: r.status };
}

/** Swap two whole panels (reordering the story). */
export function swapPanels(b: Board, i: number, j: number): Board {
  if (i === j || !b[i] || !b[j]) return b;
  const c = [...b];
  [c[i], c[j]] = [c[j], c[i]];
  return c;
}

/** Normalise a saved draft to the level's panel count. */
export function fitBoard(b: Board | undefined, n: number): Board {
  const base = emptyBoard(n);
  if (!b) return base;
  return base.map((p, i) => (b[i] ? { scene: b[i].scene, slots: [...b[i].slots], ...(b[i].dream && { dream: true }) } : p));
}

/** Grimoire: turn a panel into a Dream (or wake it). */
export function toggleDream(b: Board, i: number): Board {
  if (!b[i]) return b;
  const { dream, ...rest } = b[i];
  return replacePanel(b, i, dream ? rest : { ...rest, dream: true });
}
