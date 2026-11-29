import type { Condition, Constraint, EventPattern, LevelDef, Ref, SimulationResult, StoryEvent } from './types';
import { pairKey, peekRel } from './world';
import { motivationMet } from './motivation';
import { gradeOf } from './fate/minds';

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
  if (p.between) {
    const [x, y] = p.between.map((r) => resolve(r, b));
    if (!((e.actor === x && e.target === y) || (e.actor === y && e.target === x))) return false;
  }
  if (p.inLastPanel && e.panel !== env.sim.lastPanel) return false;
  if (p.inThisTale && e.panel < 0) return false;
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
    const hits = w.events.filter((e) => matchEvent(e, c.count.event, b, env));
    const n = c.count.distinct ? new Set(hits.map((e) => e[c.count.distinct!])).size : hits.length;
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
  if ('every' in c) return (c.every.of ?? env.level.cast).every((x) => evaluate(c.every.where, env, { ...b, [c.every.vars[0]]: x }));
  if ('countWhere' in c) {
    const n = (c.countWhere.of ?? env.level.cast).filter((x) => evaluate(c.countWhere.where, env, { ...b, [c.countWhere.vars[0]]: x })).length;
    return n >= (c.countWhere.min ?? 0) && n <= (c.countWhere.max ?? Infinity);
  }
  if ('roleChanged' in c) {
    const who = resolve(c.roleChanged.who, b);
    return (env.sim.initial.chars[who].role !== w.chars[who].role) === c.roleChanged.is;
  }
  if ('contract' in c) {
    const k = c.contract;
    return w.contracts.some(
      (x) =>
        (!k.signer || x.signer === resolve(k.signer, b)) &&
        (!k.devil || x.devil === resolve(k.devil, b)) &&
        (!k.wish || k.wish.includes(x.wish)) &&
        (!k.status || k.status.includes(x.status)),
    );
  }
  if ('rel' in c) {
    const r = peekRel(w, resolve(c.rel.a, b), resolve(c.rel.b, b));
    const k = c.rel;
    return (k.minAff === undefined || r.aff >= k.minAff) && (k.maxAff === undefined || r.aff <= k.maxAff) && (k.minTrust === undefined || r.trust >= k.minTrust) && (k.maxTrust === undefined || r.trust <= k.maxTrust);
  }
  if ('same' in c) return resolve(c.same.a, b) === resolve(c.same.b, b);
  if ('swapped' in c) return w.chars[resolve(c.swapped.who, b)].flags.includes('swapped') === c.swapped.is;
  if ('echo' in c) {
    const canon = env.sim.initial.notes.canon ?? [];
    return c.echo.ending.some((e) => canon.includes(`${c.echo.tale}:${e}`));
  }
  if ('belief' in c) {
    const who = resolve(c.belief.who, b);
    return w.events.some((e) => {
      if (!matchEvent(e, c.belief.event, b, env)) return false;
      const g = gradeOf(w, who, e);
      return !!g && c.belief.is.includes(g === 'echo' ? 'witnessed' : g);
    });
  }
  if ('dreamt' in c) {
    const who = resolve(c.dreamt.who, b);
    const mem = w.notes[`dreams:${who}`] ?? [];
    return (w.dreams ?? []).some((e) => mem.includes(e.id) && matchEvent(e, c.dreamt.event, b, env));
  }
  throw new Error(`Unknown condition ${JSON.stringify(c)}`);
}

const placedCharacters = (env: EvalEnv) => {
  const used = new Set<string>();
  for (const p of env.sim.board) if (p.scene) for (const s of p.slots) if (s && env.level.cast.includes(s)) used.add(s);
  return used;
};

/** Is one board-level rule of a challenge kept? */
export function constraintHolds(k: Constraint, env: EvalEnv): boolean {
  const board = env.sim.board.filter((p) => p.scene || p.slots.some(Boolean));
  const scenes = board.map((p) => p.scene).filter((s): s is string => !!s);
  switch (k.kind) {
    case 'maxCast':
      return placedCharacters(env).size <= k.n;
    case 'minCast':
      return placedCharacters(env).size >= k.n;
    case 'uniqueScenes':
      return new Set(scenes).size === scenes.length;
    case 'allPanels':
      return env.sim.board.length >= env.level.panels && env.sim.board.slice(0, env.level.panels).every((p) => p.scene && p.slots.some(Boolean));
    case 'forbidEvents':
      return !env.sim.final.events.some((e) => k.types.includes(e.type) && !e.data?.erased);
    case 'firstScene':
      return !!scenes.length && k.scenes.includes(scenes[0]);
    case 'lastScene':
      return !!scenes.length && k.scenes.includes(scenes[scenes.length - 1]);
    case 'maxItems':
      return board.reduce((n, p) => n + p.slots.filter((s) => s && env.level.items.includes(s)).length, 0) <= k.n;
    case 'soloPanels':
      return board.every((p) => p.slots.filter((s) => s && env.level.cast.includes(s)).length <= 1);
    case 'everyCharacterOnce': {
      const seen: string[] = [];
      for (const p of board) for (const s of p.slots) if (s && env.level.cast.includes(s)) seen.push(s);
      return new Set(seen).size === seen.length;
    }
  }
}

/** Indexes of broken constraints (for the UI). */
export function brokenConstraints(env: EvalEnv): number[] {
  return (env.level.constraints ?? []).flatMap((k, i) => (constraintHolds(k, env) ? [] : [i]));
}

export function isWin(env: EvalEnv) {
  return env.sim.lastPanel >= 0 && evaluate(env.level.win, env) && brokenConstraints(env).length === 0;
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
  if ('every' in c) walkCondition(c.every.where, visit);
  if ('countWhere' in c) walkCondition(c.countWhere.where, visit);
}
