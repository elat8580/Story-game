/**
 * Alternative endings (Grimoire of Fate): Bright, Bitter and Twisted. A tale is
 * "won" by reaching any of them; none is marked as the right one. Endings of a tale
 * are authored to be mutually exclusive (checked by the validator tests), so the
 * ending a story reached is well defined.
 */
import { brokenConstraints, evaluate, type EvalEnv } from '../conditions';
import type { Condition, EndingDef } from '../types';

/** The ending this story reached, or null (unfinished, or a board rule broken). */
export function reachedEnding(env: EvalEnv): EndingDef | null {
  const endings = env.level.endings;
  if (!endings || env.sim.lastPanel < 0 || brokenConstraints(env).length) return null;
  return endings.find((e) => evaluate(e.win, env)) ?? null;
}

/** Every ending this story satisfies (used to check that endings exclude each other). */
export function satisfiedEndings(env: EvalEnv): EndingDef[] {
  if (!env.level.endings || env.sim.lastPanel < 0) return [];
  return env.level.endings.filter((e) => evaluate(e.win, env));
}

/** The win condition of a tale: any of its endings. */
export const anyEnding = (endings: EndingDef[]): Condition => ({ any: endings.map((e) => e.win) });
