import { PanelContext } from './context';
import { runPanel } from './rules/index';
import type { Board, ContentDB, LevelDef, SimulationResult, StoryEvent } from './types';
import { cloneWorld, createInitialWorld } from './world';
import { isFateToken, parseToken } from './fate/tokens';
import { wakeFromDream } from './fate/dreams';

/**
 * Re-simulates the whole story from scratch. Called on every board change:
 * removing or reordering a panel therefore always recomputes everything after
 * it. Pure and deterministic — no randomness, no clocks, no I/O.
 */
export function simulate(level: LevelDef, board: Board, db: ContentDB): SimulationResult {
  const initial = createInitialWorld(level, db);
  const world = cloneWorld(initial);
  const snapshots = [];
  const panelEvents: StoryEvent[][] = [];
  const skipped: SimulationResult['skipped'] = [];
  let lastPanel = -1;
  const ink = { total: level.ink ?? 0, spent: 0, dreams: [] as number[], unpaid: [] as { panel: number; token: string }[] };
  const rumourOk = (token: string) => {
    const t = parseToken(token);
    return !!t && (level.rumours ?? []).some((r) => r.type === t.type && r.actor === t.actor && (r.target ?? undefined) === (t.target ?? undefined));
  };

  for (let i = 0; i < board.length; i++) {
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
      const ctx = new PanelContext(world, db, i, db.scenes[panel.scene], actors, items, [], initial);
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
      runPanel(ctx);
      if (before) wakeFromDream(world, before, [...actors], ctx.events);
      panelEvents.push(ctx.events);
      snapshots.push(cloneWorld(world));
      lastPanel = i;
      continue;
    }
    panelEvents.push([]);
    snapshots.push(cloneWorld(world));
  }

  return { board, initial, snapshots, final: world, panelEvents, lastPanel, skipped, ...((ink.total > 0 || ink.unpaid.length) && { ink }) };
}
