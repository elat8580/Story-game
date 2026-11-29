/**
 * Dreams (Grimoire of Fate).
 *
 * A dreaming panel is simulated with the normal rules, then the physical world wakes
 * exactly as it was. What survives, for the dreamers only:
 *  - their emotion when the dream ended,
 *  - their feelings (affection, trust, jealousy — never love, which needs the waking world),
 *  - the memory of the dream (notes `dreams:<id>`, events in `world.dreams`),
 *  - the flag `dreamt` (and `dreamt_death` with fear for whoever died in the dream).
 * Dreamt events never count as real: they leave `world.events`, so win conditions,
 * gossip, whispers and Echoes cannot see them. One drop of ink per dream.
 */
import type { CharState, StoryEvent, WorldState } from '../types';
import { addUnique, emptyRelation } from '../world';

export function wakeFromDream(world: WorldState, before: WorldState, dreamers: string[], dreamt: StoryEvent[]) {
  const after = structuredClone(world);
  const restored = structuredClone(before);
  Object.assign(world, restored);
  world.dreams = [...(before.dreams ?? []), ...dreamt];
  for (const d of dreamers) {
    const was: CharState | undefined = before.chars[d];
    const now = after.chars[d];
    if (!was || !now) continue;
    const c = world.chars[d];
    c.emotion = now.emotion;
    for (const [other, r] of Object.entries(now.rel)) {
      const base = c.rel[other] ?? emptyRelation();
      c.rel[other] = { ...base, aff: r.aff, trust: r.trust, jeal: r.jeal };
    }
    addUnique(c.flags, 'dreamt');
    // Dying in a dream is a nightmare: the dreamer wakes up afraid, and knows it.
    if (was.alive && !now.alive) {
      c.emotion = 'fear';
      addUnique(c.flags, 'dreamt_death');
    }
    const mem = (world.notes[`dreams:${d}`] ??= []);
    for (const e of dreamt) if (e.witnesses.includes(d) || e.actor === d || e.target === d) addUnique(mem, e.id);
  }
}
