import { PanelContext } from './context';
import { runPanel } from './rules/index';
import type { Board, ContentDB, LevelDef, SimulationResult, StoryEvent } from './types';
import { cloneWorld, createInitialWorld } from './world';
import { isFateToken, parseToken } from './fate/tokens';
import { wakeFromDream } from './fate/dreams';
import { resolveRoute, settle, type Route } from './fate/routes';
import type { WorldState } from './types';

/** One simulated panel, cached by the board prefix that produced it. */
interface Step {
  world: WorldState;
  events: StoryEvent[];
  skipped: SimulationResult['skipped'][number] | null;
  ink: NonNullable<SimulationResult['ink']>;
  location: string | null;
}
const CACHE = new WeakMap<LevelDef, WeakMap<ContentDB, Map<string, Step>>>();
const MAX_STEPS = 4000;

export interface SimulateOptions {
  /** Reuse the simulated panels before the first changed one (the UI uses this on every edit). */
  incremental?: boolean;
}

/**
 * Re-simulates the whole story from scratch. Called on every board change:
 * removing or reordering a panel therefore always recomputes everything after
 * it. Pure and deterministic — no randomness, no clocks, no I/O.
 */
export function simulate(level: LevelDef, board: Board, db: ContentDB, opts: SimulateOptions = {}): SimulationResult {
  const initial = createInitialWorld(level, db);
  let world = cloneWorld(initial);
  const snapshots: WorldState[] = [];
  const panelEvents: StoryEvent[][] = [];
  const skipped: SimulationResult['skipped'] = [];
  const locations: (string | null)[] = [];
  let lastPanel = -1;
  let ink = { total: level.ink ?? 0, spent: 0, dreams: [] as number[], unpaid: [] as { panel: number; token: string }[] };
  // Incremental: start after the longest already-simulated prefix of this board (same level, same content).
  let cache: Map<string, Step> | undefined;
  let start = 0;
  if (opts.incremental) {
    const byDb = CACHE.get(level) ?? new WeakMap<ContentDB, Map<string, Step>>();
    CACHE.set(level, byDb);
    cache = byDb.get(db) ?? new Map<string, Step>();
    byDb.set(db, cache);
    if (cache.size > MAX_STEPS) cache.clear();
    const keys = board.map((_, i) => JSON.stringify(board.slice(0, i + 1)));
    while (start < board.length && cache.has(keys[start])) {
      const st = cache.get(keys[start])!;
      snapshots.push(st.world);
      panelEvents.push(st.events);
      if (st.skipped) skipped.push(st.skipped);
      else lastPanel = start;
      locations.push(st.location);
      start++;
    }
    if (start > 0) {
      const st = cache.get(keys[start - 1])!;
      world = cloneWorld(st.world);
      ink = structuredClone(st.ink);
    }
  }
  const remember = (i: number, location: string | null) => {
    if (!cache) return;
    const sk = skipped.at(-1)?.panel === i ? skipped.at(-1)! : null;
    cache.set(JSON.stringify(board.slice(0, i + 1)), { world: snapshots[i], events: panelEvents[i], skipped: sk, ink: structuredClone(ink), location });
  };
  const rumourOk = (token: string) => {
    const t = parseToken(token);
    return !!t && (level.rumours ?? []).some((r) => r.type === t.type && r.actor === t.actor && (r.target ?? undefined) === (t.target ?? undefined));
  };

  for (let i = start; i < board.length; i++) {
    const panel = board[i];
    const placed = panel.slots.filter((s): s is string => !!s);
    const actors: string[] = [];
    const items: string[] = [];
    for (const id of placed) {
      if (level.cast.includes(id) && db.characters[id]) {
        const c = world.chars[id];
        const scene = panel.scene ? db.scenes[panel.scene] : undefined;
        const jailed = c.flags.includes('imprisoned') && !scene?.tags.includes('justice');
        const dead = !c.alive && !scene?.tags.includes('death');
        if (!dead && !jailed && !actors.includes(id)) actors.push(id);
      } else if (level.items.includes(id) && db.items[id] && !items.includes(id)) {
        items.push(id);
      }
    }
    if (!panel.scene && placed.length === 0) {
      skipped.push({ panel: i, reason: 'empty' });
    } else if (!panel.scene || !level.scenes.includes(panel.scene) || !db.scenes[panel.scene]) {
      skipped.push({ panel: i, reason: 'no_scene' });
    } else if (actors.length === 0) {
      skipped.push({ panel: i, reason: 'no_actors' });
    } else {
      // Grimoire: the story decides where the panel happens (the card is the destination).
      let route: Route | null = null;
      if (level.map) {
        route = resolveRoute(level.map, world, panel.scene, actors, db);
        actors.splice(0, actors.length, ...route.present);
      }
      const place = route && db.scenes[route.location] ? db.scenes[route.location] : db.scenes[panel.scene];
      const ctx = new PanelContext(world, db, i, place, actors, items, [], initial);
      // Grimoire: a Dream is paid for first, then Rumours; Whispers are free. Ink runs out in board order.
      const dreaming = !!panel.dream && ink.spent < ink.total;
      if (dreaming) {
        ink.spent++;
        ink.dreams.push(i);
      } else if (panel.dream) ink.unpaid.push({ panel: i, token: 'dream' });
      for (const token of placed.filter(isFateToken)) {
        if (token.startsWith('whisper:') && parseToken(token)) ctx.whispers.push(token);
        else if (token.startsWith('rumour:') && rumourOk(token) && ink.spent < ink.total) {
          ink.spent++;
          ctx.whispers.push(token);
        } else ink.unpaid.push({ panel: i, token });
      }
      const before = dreaming ? cloneWorld(world) : null;
      ctx.dream = dreaming;
      if (route) {
        if (route.lost === 'astray') ctx.emit('went_astray', actors[0], { data: { to: panel.scene, at: place.id } });
        if (route.lost === 'stuck') ctx.emit('still_lost', actors[0], { data: { to: panel.scene } });
        for (const x of route.left) ctx.emit('too_far', x, { witnesses: [x], data: { to: place.id } });
      }
      runPanel(ctx);
      if (route && !dreaming) settle(level.map!, world, route, ctx.events, db, (type, actor, data) => ctx.emit(type, actor, { data }));
      if (before) wakeFromDream(world, before, [...actors], ctx.events);
      panelEvents.push(ctx.events);
      snapshots.push(cloneWorld(world));
      lastPanel = i;
      locations.push(place.id);
      remember(i, place.id);
      continue;
    }
    panelEvents.push([]);
    snapshots.push(cloneWorld(world));
    locations.push(null);
    remember(i, null);
  }

  return {
    board,
    initial,
    snapshots,
    final: world,
    panelEvents,
    lastPanel,
    skipped,
    ...((ink.total > 0 || ink.unpaid.length) && { ink }),
    ...(level.map && { locations }),
    ...(opts.incremental && { recomputedFrom: start }),
  };
}
