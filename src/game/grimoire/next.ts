/** Where "Continue" leads in the Grimoire: the first untold tale of the active branch (Prologue first). */
import { PROLOGUE, WOLF_CYCLE } from '../../data/grimoire/wolf';
import { activeBranch, defaultGrimoire, type GrimoireState } from './state';

export function nextTale(g: GrimoireState | undefined): string | null {
  const b = activeBranch(g ?? defaultGrimoire());
  if (!b.canon[PROLOGUE.id] && !WOLF_CYCLE.tales.some((t) => b.canon[t])) return PROLOGUE.id;
  return WOLF_CYCLE.tales.find((t) => !b.canon[t]) ?? null;
}
