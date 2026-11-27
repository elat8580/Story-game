/**
 * Easter eggs: hidden interactions recognised *after* a simulation. Detectors
 * are pure functions of the finished story, so they never change the story's
 * logic or whether a level is won — they only add a discovery (and its own
 * animation in the UI).
 */
import { DB } from '../data/world';
import type { LevelDef, SimulationResult, StoryEvent } from '../engine/types';

export interface EasterEgg {
  id: string;
  /** Visual treatment of the discovery banner (each egg has its own). */
  anim: 'hearts' | 'frost' | 'flame' | 'ghost' | 'gold' | 'ink' | 'stars' | 'clock' | 'bat' | 'mirror' | 'crown' | 'wings';
  detect(sim: SimulationResult, level: LevelDef): boolean;
}

const evs = (sim: SimulationResult) => sim.final.events.filter((e) => !e.data?.erased || e.type === 'recognized_loop');
const has = (sim: SimulationResult, type: string, f: (e: StoryEvent) => boolean = () => true) => evs(sim).some((e) => e.type === type && f(e));
const species = (id: string | undefined) => (id ? DB.characters[id]?.species : undefined);
const traits = (id: string) => DB.characters[id]?.traits ?? [];

/** Panels that actually ran, with the characters placed in them. */
function ranPanels(sim: SimulationResult) {
  const skipped = new Set(sim.skipped.map((s) => s.panel));
  return sim.board.flatMap((p, i) => (skipped.has(i) || !p.scene ? [] : [{ i, scene: p.scene, who: p.slots.filter((s): s is string => !!s && !!DB.characters[s]) }]));
}
const panelWith = (sim: SimulationResult, scene: string | null, ids: string[] | ((who: string[]) => boolean)) =>
  ranPanels(sim).some((p) => (scene === null || p.scene === scene) && (typeof ids === 'function' ? ids(p.who) : ids.every((x) => p.who.includes(x))));

const MONSTERS = ['dragon', 'beast', 'werewolf', 'vampire'];

export const EASTER_EGGS: EasterEgg[] = [
  { id: 'devil_loves_angel', anim: 'wings', detect: (s) => has(s, 'fell_in_love', (e) => species(e.actor) === 'demon' && species(e.target) === 'angel') },
  { id: 'death_at_wedding', anim: 'ghost', detect: (s) => ranPanels(s).some((p) => p.scene === 'wedding' && p.who.includes('grim') && s.panelEvents[p.i].some((e) => e.type === 'married')) },
  { id: 'dragon_crown', anim: 'crown', detect: (s) => has(s, 'dragon_took_crown') || has(s, 'crowned', (e) => species(e.actor) === 'dragon') },
  {
    id: 'ghost_scares_ghost',
    anim: 'ghost',
    detect: (s) => ranPanels(s).some((p) => p.scene === 'abandoned_house' && p.who.filter((w) => s.snapshots[p.i]?.chars[w]?.ghost).length >= 2),
  },
  { id: 'narrator_in_story', anim: 'ink', detect: (s) => panelWith(s, null, (who) => who.includes('narrator')) && ranPanels(s).some((p) => p.who.includes('narrator') && p.scene !== 'crossroads') },
  { id: 'silent_mirror', anim: 'mirror', detect: (s) => ranPanels(s).some((p) => p.scene === 'magic_mirror' && s.panelEvents[p.i].every((e) => e.quiet || e.type === 'met')) },
  { id: 'loop_recognized', anim: 'clock', detect: (s) => has(s, 'recognized_loop') },
  {
    id: 'villain_saves',
    anim: 'gold',
    detect: (s) => evs(s).some((e) => ['theft_foiled', 'usurper_overthrown', 'rescued', 'dragon_driven_off'].includes(e.type) && ['deceitful', 'manipulative', 'vengeful'].some((t) => traits(e.actor).includes(t as never))),
  },
  { id: 'hell_frozen', anim: 'frost', detect: (s) => has(s, 'hell_froze') },
  { id: 'devil_in_church', anim: 'flame', detect: (s) => panelWith(s, 'church', (who) => who.some((w) => species(w) === 'demon')) },
  { id: 'angel_in_hell', anim: 'wings', detect: (s) => panelWith(s, 'hell', (who) => who.some((w) => species(w) === 'angel')) },
  { id: 'not_on_my_list', anim: 'ghost', detect: (s) => has(s, 'not_on_my_list') },
  { id: 'time_guarded', anim: 'clock', detect: (s) => has(s, 'time_guarded') },
  { id: 'coward_courage', anim: 'gold', detect: (s) => has(s, 'found_courage') || has(s, 'met_other_self', (e) => e.data?.change === 'courage') },
  { id: 'dragon_tamed', anim: 'flame', detect: (s) => has(s, 'dragon_tamed') },
  { id: 'vampire_noon', anim: 'bat', detect: (s) => has(s, 'hid_from_sun') },
  { id: 'double_swap', anim: 'mirror', detect: (s) => evs(s).filter((e) => e.type === 'identity_swapped').length >= 2 },
  { id: 'immortal_potion', anim: 'stars', detect: (s) => has(s, 'potion_no_effect') },
  { id: 'monster_wedding', anim: 'hearts', detect: (s) => has(s, 'married', (e) => MONSTERS.includes(species(e.actor) ?? '') || MONSTERS.includes(species(e.target) ?? '')) },
  { id: 'double_wedding', anim: 'hearts', detect: (s) => s.panelEvents.some((p) => p.filter((e) => e.type === 'married').length >= 2) },
  { id: 'soulless_signer', anim: 'bat', detect: (s) => has(s, 'devil_outwitted', (e) => e.data?.how === 'no_soul') },
  { id: 'death_mourns', anim: 'ghost', detect: (s) => ranPanels(s).some((p) => p.scene === 'funeral' && p.who.includes('grim') && s.panelEvents[p.i].some((e) => e.type === 'funeral')) },
  { id: 'narrator_reads_fine_print', anim: 'ink', detect: (s) => has(s, 'devil_outwitted', (e) => e.actor === 'narrator') || panelWith(s, 'devil_contract', ['narrator']) },
  { id: 'kingdom_of_lies', anim: 'crown', detect: (s) => has(s, 'kingdom_deceived') },
];

/** Every egg this story reveals. */
export function detectEggs(sim: SimulationResult, level: LevelDef): string[] {
  return EASTER_EGGS.filter((e) => e.detect(sim, level)).map((e) => e.id);
}
