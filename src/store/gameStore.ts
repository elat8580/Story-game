import { create } from 'zustand';
import type { Board } from '../engine/types';
import { LEVELS_BY_ID } from '../data/levels';
import { addPiece, clearPanel, emptyBoard, fitBoard, movePiece, removePiece, setScene, swapPanels, toggleDream, type AddResult } from './boardOps';
import type { HintTier } from '../engine/hints';

const HISTORY_LIMIT = 100;

export interface GameState {
  levelId: string | null;
  board: Board;
  past: Board[];
  future: Board[];
  hintTier: 0 | HintTier;
  hintsUsed: number;
  /** Palette piece selected for tap-to-place. */
  selected: string | null;
  load(levelId: string, draft?: Board): void;
  select(id: string | null): void;
  placeScene(panel: number, scene: string): void;
  placePiece(panel: number, id: string): AddResult['status'];
  removePiece(panel: number, id: string): void;
  movePiece(from: number, to: number, id: string): AddResult['status'];
  swapPanels(i: number, j: number): void;
  clearPanel(panel: number): void;
  /** Grimoire: dream / wake a panel. */
  toggleDream(panel: number): void;
  undo(): void;
  redo(): void;
  reset(): void;
  nextHint(): HintTier;
}

export const useGame = create<GameState>((set, get) => {
  /** Apply a board edit; records history only when the board actually changes. */
  const commit = (next: Board) => {
    const { board, past } = get();
    if (next === board) return;
    set({ board: next, past: [...past, board].slice(-HISTORY_LIMIT), future: [] });
  };
  const max = () => LEVELS_BY_ID[get().levelId!]?.slotsPerPanel ?? 3;

  return {
    levelId: null,
    board: [],
    past: [],
    future: [],
    hintTier: 0,
    hintsUsed: 0,
    selected: null,
    load(levelId, draft) {
      const level = LEVELS_BY_ID[levelId];
      set({ levelId, board: fitBoard(draft, level.panels), past: [], future: [], hintTier: 0, hintsUsed: 0, selected: null });
    },
    select(id) {
      set({ selected: get().selected === id ? null : id });
    },
    placeScene(panel, scene) {
      commit(setScene(get().board, panel, scene));
    },
    placePiece(panel, id) {
      const r = addPiece(get().board, panel, id, max());
      commit(r.board);
      return r.status;
    },
    removePiece(panel, id) {
      commit(removePiece(get().board, panel, id));
    },
    movePiece(from, to, id) {
      const r = movePiece(get().board, from, to, id, max());
      commit(r.board);
      return r.status;
    },
    swapPanels(i, j) {
      commit(swapPanels(get().board, i, j));
    },
    clearPanel(panel) {
      commit(clearPanel(get().board, panel));
    },
    toggleDream(panel) {
      commit(toggleDream(get().board, panel));
    },
    undo() {
      const { past, board, future } = get();
      if (!past.length) return;
      set({ board: past[past.length - 1], past: past.slice(0, -1), future: [board, ...future] });
    },
    redo() {
      const { past, board, future } = get();
      if (!future.length) return;
      set({ board: future[0], future: future.slice(1), past: [...past, board] });
    },
    reset() {
      const level = LEVELS_BY_ID[get().levelId!];
      commit(emptyBoard(level.panels));
      set({ hintTier: 0 });
    },
    nextHint() {
      const t = Math.min(3, get().hintTier + 1) as HintTier;
      set({ hintTier: t, hintsUsed: get().hintsUsed + 1 });
      return t;
    },
  };
});
