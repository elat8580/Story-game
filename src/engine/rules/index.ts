/**
 * Rule registry. Each themed module contributes scene handlers, item handlers,
 * reactions and promise violations; the engine composes them here.
 * Adding a chapter = adding a module to MODULES (levels stay pure data).
 */
import type { PanelContext } from '../context';
import { arrival, type ItemHandler, type Reaction, type RuleModule, type SceneHandler, type Violation } from './core';
import { baseViolations, romanceReactions, runReactions, updateFriendships, type ReactionCursor } from './reactions';
import { romance, tavernGossip } from './romance';
import { royal } from './royal';
import { secrets } from './secrets';
import { magic } from './magic';
import { death } from './death';
import { monsters } from './monsters';
import { crime } from './crime';
import { time } from './time';
import { devil } from './devil';
import { whispers } from '../fate/whispers';
import { tales } from './tales';

export const MODULES: RuleModule[] = [
  romance,
  { reactions: romanceReactions, violations: baseViolations, afterScene: [tavernGossip] },
  royal,
  secrets,
  magic,
  death,
  monsters,
  crime,
  time,
  devil,
  tales,
  whispers,
];

const merge = <T,>(pick: (m: RuleModule) => Record<string, T> | undefined) =>
  Object.assign({}, ...MODULES.map((m) => pick(m) ?? {})) as Record<string, T>;

export const SCENE_RULES: Record<string, SceneHandler> = merge((m) => m.scenes);
export const ITEM_RULES: Record<string, ItemHandler> = merge((m) => m.items);
const REACTIONS: Reaction[] = MODULES.flatMap((m) => m.reactions ?? []);
const VIOLATIONS: Violation[] = MODULES.flatMap((m) => m.violations ?? []);
const AFTER: SceneHandler[] = MODULES.flatMap((m) => m.afterScene ?? []);
const BEFORE: SceneHandler[] = MODULES.flatMap((m) => m.beforeScene ?? []);
const AFTER_REACT: SceneHandler[] = MODULES.flatMap((m) => m.afterReactions ?? []);

/** Run one complete panel. Mutates ctx.world. */
export function runPanel(ctx: PanelContext) {
  arrival(ctx);
  for (const h of BEFORE) h(ctx);
  const handler = SCENE_RULES[ctx.scene.rule];
  if (!handler) throw new Error(`No rule handler "${ctx.scene.rule}" for scene ${ctx.scene.id}`);
  handler(ctx);
  for (const item of ctx.items) {
    const h = ITEM_RULES[ctx.db.items[item].rule];
    if (!h) throw new Error(`No item handler "${ctx.db.items[item].rule}"`);
    h(ctx);
  }
  for (const h of AFTER) h(ctx);
  const cur: ReactionCursor = { events: 0, facts: new Set() };
  runReactions(ctx, cur, REACTIONS, VIOLATIONS);
  updateFriendships(ctx);
  runReactions(ctx, cur, REACTIONS, VIOLATIONS);
  for (const h of AFTER_REACT) h(ctx);
  runReactions(ctx, cur, REACTIONS, VIOLATIONS);
}

export { canFallFor } from './core';
