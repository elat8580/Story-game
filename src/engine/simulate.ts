import { PanelContext } from './context';
import { runPanel } from './rules/index';
import type { Board, ContentDB, LevelDef, SimulationResult, StoryEvent } from './types';
import { cloneWorld, createInitialWorld } from './world';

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
      runPanel(ctx);
      panelEvents.push(ctx.events);
      snapshots.push(cloneWorld(world));
      lastPanel = i;
      continue;
    }
    panelEvents.push([]);
    snapshots.push(cloneWorld(world));
  }

  return { board, initial, snapshots, final: world, panelEvents, lastPanel, skipped };
}
