import type { WorldState } from './types';

/**
 * Did a character get what they originally wanted? One deterministic predicate
 * per motivation (used by "Everyone Loses" and the achievements).
 */
export function motivationMet(world: WorldState, who: string): boolean {
  const c = world.chars[who];
  if (!c) return false;
  const inLove = Object.values(world.romances).some((r) => ['together', 'engaged', 'married'].includes(r.status) && (r.a === who || r.b === who));
  const free = c.alive && !c.flags.includes('imprisoned') && c.curses.length === 0;
  const holds = Object.values(world.objects).includes(who);
  const children = Object.entries(c.family).filter(([, r]) => r === 'child').map(([k]) => k);
  switch (c.motivation) {
    case 'true_love':
    case 'companionship':
    case 'family':
      return c.alive && inLove;
    case 'belonging':
      return c.alive && (inLove || Object.values(world.friendships).some((f) => f.status === 'friends' && (f.a === who || f.b === who)));
    case 'power':
      return world.ruler === who;
    case 'legacy':
      return !!world.ruler && (world.ruler === who || children.includes(world.ruler));
    case 'approval':
      return Object.entries(c.family).some(([p, r]) => r === 'parent' && (world.chars[p]?.rel[who]?.aff ?? 0) >= 2);
    case 'freedom':
      return free && !Object.values(world.romances).some((r) => r.status === 'married' && (r.a === who || r.b === who));
    case 'safety':
      return free && c.emotion !== 'fear';
    case 'gold':
    case 'treasure':
      return holds;
    case 'revenge':
      return Object.entries(c.rel).some(([x, r]) => r.aff <= -2 && (world.chars[x]?.curses.length || world.chars[x]?.flags.includes('imprisoned') || !world.chars[x]?.alive));
    case 'duty':
      return !!world.ruler && world.chars[world.ruler]?.alive === true && world.objects.crown === world.ruler;
    case 'redemption':
    case 'peace':
      return c.curses.length === 0 && (c.flags.includes('at_peace') || c.alive);
    case 'souls':
      return Object.values(world.chars).some((x) => x.flags.includes('soul_sold'));
    case 'chaos':
      return world.events.filter((e) => ['broke_up', 'brawl', 'argued', 'jealous_rage'].includes(e.type)).length >= 3;
    // Grimoire (Wolf cycle)
    case 'atonement':
      return c.alive && !c.flags.includes('exiled') && !Object.values(world.chars).some((o) => o.id !== who && (o.rel[who]?.aff ?? 0) <= -3);
    case 'protect':
      return c.alive && !Object.values(world.chars).some((o) => o.flags.includes('swallowed'));
    case 'hunger':
      return Object.entries(world.notes).some(([k, v]) => k === `belly:${who}` && v.length > 0) || c.flags.includes('tamed');
    default:
      return false;
  }
}

