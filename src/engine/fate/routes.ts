/**
 * Story-driven places (Grimoire of Fate).
 *
 * In a tale with a map the scene card is where the characters TRY to go. Where the panel really
 * happens follows from where everyone is (notes `at:<id>`), what they know and who leads them:
 *  - one panel = one step along a path, led by the first character placed;
 *  - a path may need someone present who knows the way, a guide or a tracker; if nobody does,
 *    the group goes where that path leads astray (`otherwise`, e.g. the thicket) or stays;
 *  - others are in the panel only if they are already there or travel with the leader;
 *  - fleeing moves a character by the map's flee rules (to the cottage if they know the way…).
 * Pure and deterministic; levels without a map are untouched.
 */
import type { ContentDB, MapEdge, RouteNeed, StoryEvent, StoryMap, WorldState } from '../types';

/** Facts that tell you where Grandmother's cottage is. */
const WAY_FACTS = ['visited_grandma', 'asked_the_way', 'shared_bread', 'devoured_grandma', 'freed_grandma', 'found_grandma_gone'];

export const positionOf = (world: WorldState, map: StoryMap, id: string) => world.notes[`at:${id}`]?.[0] ?? map.positions?.[id] ?? map.start;

/** Does this character know the way (flag, or a believed fact about the cottage)? */
export function knowsWay(world: WorldState, id: string): boolean {
  const c = world.chars[id];
  if (!c) return false;
  if (c.flags.includes('knows_way')) return true;
  const doubts = world.notes[`doubts:${id}`] ?? [];
  return world.events.some((e) => WAY_FACTS.includes(e.type) && c.knows.includes(e.id) && !doubts.includes(e.id));
}

const isHunter = (db: ContentDB, world: WorldState, id: string) => {
  const t = db.characters[id]?.traits ?? [];
  return t.includes('brave') && !t.includes('beastly') && !world.chars[id]?.flags.includes('monster');
};

export function needMet(need: RouteNeed, who: string[], world: WorldState, db: ContentDB): boolean {
  switch (need.kind) {
    case 'knowsWay':
      return who.some((x) => knowsWay(world, x));
    case 'guide':
      return who.some((x) => isHunter(db, world, x) || (knowsWay(world, x) && !world.notes[`lost:${x}`]));
    case 'tracker':
      return who.some((x) => isHunter(db, world, x));
  }
}

/** Outgoing paths of a place: explicit a→b edges, plus b→a of edges that have no explicit reverse. */
export function pathsFrom(map: StoryMap, from: string): MapEdge[] {
  const out = map.edges.filter((e) => e.a === from);
  for (const e of map.edges) if (e.b === from && !map.edges.some((r) => r.a === e.b && r.b === e.a)) out.push({ a: e.b, b: e.a });
  return out;
}

/** First path on a shortest route (needs ignored: the group TRIES the way it believes is right). */
export function firstStep(map: StoryMap, from: string, to: string): MapEdge | null {
  if (from === to) return null;
  const prev = new Map<string, MapEdge>();
  const queue = [from];
  const seen = new Set([from]);
  while (queue.length) {
    const x = queue.shift()!;
    for (const e of pathsFrom(map, x)) {
      if (seen.has(e.b)) continue;
      seen.add(e.b);
      prev.set(e.b, e);
      if (e.b === to) {
        let step = e;
        while (step.a !== from) step = prev.get(step.a)!;
        return step;
      }
      queue.push(e.b);
    }
  }
  return null;
}

export interface Route {
  /** Where the panel happens. */
  location: string;
  /** Characters who are there (in slot order). */
  present: string[];
  /** Characters who could not get there. */
  left: string[];
  /** The group went astray (`otherwise`) or could not take the path. */
  lost: 'astray' | 'stuck' | null;
}

export function resolveRoute(map: StoryMap, world: WorldState, target: string, actors: string[], db: ContentDB): Route {
  if (!map.nodes.includes(target) || !actors.length) return { location: target, present: actors, left: [], lost: null };
  const lead = actors[0];
  const from = positionOf(world, map, lead);
  const company = actors.filter((x) => positionOf(world, map, x) === from);
  let location = from;
  let lost: Route['lost'] = null;
  const step = firstStep(map, from, target);
  if (step) {
    if (!step.needs || needMet(step.needs, company, world, db)) location = step.b;
    else if (step.otherwise) {
      location = step.otherwise;
      lost = 'astray';
    } else lost = 'stuck';
  }
  const present: string[] = [];
  const left: string[] = [];
  for (const x of actors) {
    const at = positionOf(world, map, x);
    // Only those already there, or travelling with the leader, are in the panel: everyone else has to get there first.
    const joins = x === lead || at === location || at === from;
    (joins ? present : left).push(x);
  }
  return { location, present, left, lost };
}

/** After the panel: everyone present is where it happened; those who fled run by the flee rules. */
export function settle(map: StoryMap, world: WorldState, route: Route, events: StoryEvent[], db: ContentDB, emit: (type: string, actor: string, data: Record<string, string>) => void) {
  for (const x of route.present) {
    world.notes[`at:${x}`] = [route.location];
    if (route.location === 'thicket' && !needMet({ kind: 'guide' }, route.present, world, db)) world.notes[`lost:${x}`] = ['1'];
    else delete world.notes[`lost:${x}`];
  }
  for (const e of events) {
    if (e.type !== 'fled' || !route.present.includes(e.actor)) continue;
    const rule = map.flee?.find((f) => f.from.includes(route.location));
    if (!rule) continue;
    const to = !rule.needs || needMet(rule.needs, [e.actor], world, db) ? rule.to : (rule.otherwise ?? route.location);
    world.notes[`at:${e.actor}`] = [to];
    if (to === 'thicket') world.notes[`lost:${e.actor}`] = ['1'];
    emit('fled_to', e.actor, { to });
  }
}
