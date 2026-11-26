import type { Condition, EventPattern, LevelDef, Ref, SimulationResult, StoryEvent } from './types';
import { pairKey, peekRel } from './world';
import { motivationMet } from './motivation';

type Bindings = Record<string, string>;

export interface EvalEnv {
  sim: SimulationResult;
  level: LevelDef;
}

function resolve(ref: Ref, b: Bindings): string {
  if (ref.startsWith('$')) {
    const v = b[ref.slice(1)];
    if (v === undefined) throw new Error(`Unbound variable ${ref}`);
    return v;
  }
  return ref;
}

function matchEvent(e: StoryEvent, p: EventPattern, b: Bindings, env: EvalEnv): boolean {
  const types = Array.isArray(p.type) ? p.type : [p.type];
  if (!types.includes(e.type)) return false;
  if (p.actor && e.actor !== resolve(p.actor, b)) return false;
  if (p.target && e.target !== resolve(p.target, b)) return false;
  if (p.other && e.other !== resolve(p.other, b)) return false;
  if (p.inLastPanel && e.panel !== env.sim.lastPanel) return false;
  if (p.data) for (const [k, v] of Object.entries(p.data)) if (e.data?.[k] !== v) return false;
  return true;
}

function* permutations(pool: string[], n: number, prefix: string[] = []): Generator<string[]> {
  if (n === 0) {
    yield prefix;
    return;
  }
  for (const id of pool) if (!prefix.includes(id)) yield* permutations(pool, n - 1, [...prefix, id]);
}

/** Deterministic evaluation of a win condition against a finished simulation. */
export function evaluate(c: Condition, env: EvalEnv, b: Bindings = {}): boolean {
  const w = env.sim.final;
  if ('all' in c) return c.all.every((x) => evaluate(x, env, b));
  if ('any' in c) return c.any.some((x) => evaluate(x, env, b));
  if ('not' in c) return !evaluate(c.not, env, b);
  if ('exists' in c) {
    for (const combo of permutations(env.level.cast, c.exists.vars.length)) {
      const nb = { ...b };
      c.exists.vars.forEach((v, i) => (nb[v] = combo[i]));
      if (evaluate(c.exists.where, env, nb)) return true;
    }
    return false;
  }
  if ('romance' in c) {
    const s = w.romances[pairKey(resolve(c.romance.a, b), resolve(c.romance.b, b))]?.status;
    return !!s && c.romance.status.includes(s);
  }
  if ('friends' in c)
    return w.friendships[pairKey(resolve(c.friends.a, b), resolve(c.friends.b, b))]?.status === 'friends';
  if ('loves' in c) return peekRel(w, resolve(c.loves.a, b), resolve(c.loves.b, b)).love;
  if ('emotion' in c) return c.emotion.is.includes(w.chars[resolve(c.emotion.who, b)].emotion);
  if ('alive' in c) return (c.alive.initial ? env.sim.initial : w).chars[resolve(c.alive.who, b)].alive === c.alive.is;
  if ('flag' in c) {
    const src = c.flag.initial ? env.sim.initial : w;
    return src.chars[resolve(c.flag.who, b)].flags.includes(c.flag.flag);
  }
  if ('initialRel' in c) {
    const r = peekRel(env.sim.initial, resolve(c.initialRel.a, b), resolve(c.initialRel.b, b));
    if (c.initialRel.maxAff !== undefined && r.aff > c.initialRel.maxAff) return false;
    if (c.initialRel.minAff !== undefined && r.aff < c.initialRel.minAff) return false;
    return true;
  }
  if ('initialRomance' in c) {
    const s = env.sim.initial.romances[pairKey(resolve(c.initialRomance.a, b), resolve(c.initialRomance.b, b))]?.status;
    return !!s && c.initialRomance.status.includes(s);
  }
  if ('role' in c) {
    const src = c.role.initial ? env.sim.initial : w;
    return c.role.is.includes(src.chars[resolve(c.role.who, b)].role);
  }
  if ('ruler' in c) return w.ruler === (c.ruler.is === null ? null : resolve(c.ruler.is, b));
  if ('holds' in c) return w.objects[c.holds.object] === (c.holds.who === null ? null : resolve(c.holds.who, b));
  if ('cursed' in c) {
    const cs = w.chars[resolve(c.cursed.who, b)].curses;
    const has = c.cursed.curse ? cs.includes(c.cursed.curse) : cs.length > 0;
    return has === c.cursed.is;
  }
  if ('ghost' in c) return w.chars[resolve(c.ghost.who, b)].ghost === c.ghost.is;
  if ('knows' in c) {
    const who = w.chars[resolve(c.knows.who, b)];
    return w.events.some((e) => who.knows.includes(e.id) && matchEvent(e, c.knows.event, b, env));
  }
  if ('count' in c) {
    const n = w.events.filter((e) => matchEvent(e, c.count.event, b, env)).length;
    return n >= (c.count.min ?? 0) && n <= (c.count.max ?? Infinity);
  }
  if ('satisfied' in c) return motivationMet(w, resolve(c.satisfied.who, b)) === c.satisfied.is;
  if ('event' in c) return w.events.some((e) => matchEvent(e, c.event, b, env));
  if ('before' in c) {
    const [p1, p2] = c.before;
    const i1 = w.events.findIndex((e) => matchEvent(e, p1, b, env));
    if (i1 < 0) return false;
    return w.events.some((e, i) => i > i1 && matchEvent(e, p2, b, env));
  }
  if ('promise' in c) {
    return w.promises.some(
      (p) =>
        p.broken === c.promise.broken &&
        (!c.promise.from || p.from === resolve(c.promise.from, b)) &&
        (!c.promise.to || p.to === resolve(c.promise.to, b)),
    );
  }
  throw new Error(`Unknown condition ${JSON.stringify(c)}`);
}

export function isWin(env: EvalEnv) {
  return env.sim.lastPanel >= 0 && evaluate(env.level.win, env);
}

/**
 * Finds the most useful hint key for the current story: the hint of the
 * first failing clause (depth-first through `all` nodes).
 */
export function explainFailure(c: Condition, env: EvalEnv, b: Bindings = {}): string | null {
  if (evaluate(c, env, b)) return null;
  if ('exists' in c) {
    // Use the binding that gets furthest through the clause list: "closest" story.
    const where = c.exists.where;
    const clauses = 'all' in where ? where.all : [where];
    let best: Bindings | null = null;
    let bestScore = 0;
    for (const combo of permutations(env.level.cast, c.exists.vars.length)) {
      const nb = { ...b };
      c.exists.vars.forEach((v, i) => (nb[v] = combo[i]));
      let score = 0;
      while (score < clauses.length && evaluate(clauses[score], env, nb)) score++;
      if (score > bestScore) {
        best = nb;
        bestScore = score;
      }
    }
    return (best && explainFailure(where, env, best)) ?? c.hint ?? null;
  }
  if ('all' in c) {
    for (const x of c.all) {
      const h = explainFailure(x, env, b);
      if (h) return h;
      if (!evaluate(x, env, b)) return x.hint ?? c.hint ?? null;
    }
  }
  return c.hint ?? null;
}

/** Collect every hint key and literal reference (for the validator). */
export function walkCondition(c: Condition, visit: (c: Condition) => void) {
  visit(c);
  if ('all' in c) c.all.forEach((x) => walkCondition(x, visit));
  if ('any' in c) c.any.forEach((x) => walkCondition(x, visit));
  if ('not' in c) walkCondition(c.not, visit);
  if ('exists' in c) walkCondition(c.exists.where, visit);
}
