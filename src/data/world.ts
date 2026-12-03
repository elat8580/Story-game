import type { ContentDB, ItemDef, SceneDef } from '../engine/types';
import { CHARACTERS } from './characters';
import { GRIMOIRE_CHARACTERS } from './grimoireCharacters';

/**
 * Scenes implemented with full rules so far. The remaining scenes of the
 * design (see docs/CONTENT_PLAN.md) are added together with the levels
 * that use them, each with its own handler and tests.
 */
export const SCENES: SceneDef[] = [
  { id: 'garden', rule: 'garden', tags: ['romantic', 'calm', 'day'], palette: { sky: '#bfe3d0', ground: '#5f9e5a', accent: '#d8465e' } },
  { id: 'ball', rule: 'ball', tags: ['romantic', 'social'], palette: { sky: '#3b2a5c', ground: '#c9a86a', accent: '#f4d27a' } },
  { id: 'balcony', rule: 'balcony', tags: ['romantic', 'confession'], palette: { sky: '#1d2d5c', ground: '#c7bfae', accent: '#f6e6a8' } },
  { id: 'village', rule: 'village', tags: ['social', 'calm', 'day'], palette: { sky: '#cfe4f2', ground: '#9bb36a', accent: '#b5643c' } },
  { id: 'tavern', rule: 'tavern', tags: ['social', 'gossip'], palette: { sky: '#4a2e1c', ground: '#6b4428', accent: '#f0a73c' } },
  { id: 'forest', rule: 'forest', tags: ['danger'], palette: { sky: '#1e3326', ground: '#2c4a2e', accent: '#e6d36b' } },
  { id: 'bridge', rule: 'bridge', tags: ['promise', 'calm', 'day'], palette: { sky: '#f3c6a0', ground: '#4f7fa8', accent: '#8d6b4a' } },
  { id: 'engagement', rule: 'engagement', tags: ['proposal', 'ceremony', 'day'], palette: { sky: '#f7d8e0', ground: '#e9c9a1', accent: '#d4af37' } },
  { id: 'wedding', rule: 'wedding', tags: ['ceremony', 'day'], palette: { sky: '#f6f0e4', ground: '#d8c7a6', accent: '#e9a3b5' } },
  { id: 'argument', rule: 'argument', tags: ['conflict'], palette: { sky: '#5b5f6e', ground: '#3d3a40', accent: '#e05a3a' } },
  { id: 'reconciliation', rule: 'reconciliation', tags: ['peace'], palette: { sky: '#f8c98a', ground: '#a7b86a', accent: '#f39a5b' } },
  { id: 'breakup', rule: 'breakup', tags: ['separation'], palette: { sky: '#7d8796', ground: '#4b5563', accent: '#8fb4d9' } },
  // Chapter 2
  { id: 'marketplace', rule: 'marketplace', tags: ['social', 'public', 'day'], palette: { sky: '#f2dcae', ground: '#c9a87a', accent: '#c0453a' } },
  { id: 'bedroom', rule: 'bedroom', tags: ['romantic', 'private', 'calm'], palette: { sky: '#5b3a5e', ground: '#7a4f3a', accent: '#e8b6c8' } },
  // Chapter 3
  { id: 'throne_room', rule: 'throne_room', tags: ['royal', 'ceremony'], palette: { sky: '#5a1622', ground: '#c9a86a', accent: '#e9c13b' } },
  { id: 'royal_hall', rule: 'royal_hall', tags: ['royal', 'social'], palette: { sky: '#e8d9b5', ground: '#8a6a4a', accent: '#3b5aa0' } },
  { id: 'castle', rule: 'castle', tags: ['royal', 'private'], palette: { sky: '#1a2140', ground: '#5c6170', accent: '#f6e6a8' } },
  { id: 'secret_chamber', rule: 'secret_chamber', tags: ['private'], palette: { sky: '#2a1d14', ground: '#3d2a1c', accent: '#d98a3a' } },
  // Chapter 4
  { id: 'library', rule: 'library', tags: ['calm'], palette: { sky: '#6b4a2e', ground: '#4a3220', accent: '#e9c46a' } },
  // Chapter 5
  { id: 'witch_hut', rule: 'witch_hut', tags: ['magic'], palette: { sky: '#2c3a26', ground: '#3b2f22', accent: '#7fd36b' } },
  { id: 'laboratory', rule: 'laboratory', tags: ['magic', 'calm'], palette: { sky: '#2b3550', ground: '#3d3a40', accent: '#5fd0c8' } },
  { id: 'magic_mirror', rule: 'magic_mirror', tags: ['magic'], palette: { sky: '#3a2650', ground: '#2a1d3a', accent: '#c9e6ff' } },
  { id: 'magic_circle', rule: 'magic_circle', tags: ['magic'], palette: { sky: '#1c1838', ground: '#2b2440', accent: '#e0be55' } },
  // Chapter 6
  { id: 'cemetery', rule: 'cemetery', tags: ['death', 'calm'], palette: { sky: '#5d6b7d', ground: '#4a5a42', accent: '#c9d6e3' } },
  { id: 'funeral', rule: 'funeral', tags: ['death', 'ceremony'], palette: { sky: '#3d3a46', ground: '#2e2b33', accent: '#e8e3d6' } },
  { id: 'church', rule: 'church', tags: ['holy', 'calm', 'day'], palette: { sky: '#e9e1cf', ground: '#a89574', accent: '#d9a92a' } },
  { id: 'afterlife_gate', rule: 'afterlife_gate', tags: ['death'], palette: { sky: '#1b2a3f', ground: '#2a3550', accent: '#9be7ff' } },
  { id: 'heaven', rule: 'heaven', tags: ['death', 'holy'], palette: { sky: '#fdf6e3', ground: '#e9eef6', accent: '#f2cf55' } },
  // Chapter 8
  { id: 'court', rule: 'court', tags: ['justice'], palette: { sky: '#d9cdb4', ground: '#6b4a2e', accent: '#7a1420' } },
  { id: 'prison', rule: 'prison', tags: ['justice', 'private'], palette: { sky: '#3d4048', ground: '#2b2d33', accent: '#c9b48a' } },
  { id: 'detective_office', rule: 'detective_office', tags: ['justice', 'calm'], palette: { sky: '#6b5a44', ground: '#4a3a2a', accent: '#e8c860' } },
  { id: 'crime_scene', rule: 'crime_scene', tags: ['justice'], palette: { sky: '#2e3440', ground: '#3b3540', accent: '#e8c860' } },
  // Chapter 9
  { id: 'time_portal', rule: 'time_portal', tags: ['time', 'magic'], palette: { sky: '#14213d', ground: '#1f2a44', accent: '#47e0d0' } },
  { id: 'alt_reality', rule: 'alt_reality', tags: ['time'], palette: { sky: '#3c2f6b', ground: '#5b3a8a', accent: '#f6e27a' } },
  { id: 'crossroads', rule: 'crossroads', tags: ['time', 'calm'], palette: { sky: '#d9b88f', ground: '#8a7a5a', accent: '#5a3b22' } },
  // Chapter 10
  { id: 'hell', rule: 'hell', tags: ['infernal', 'death'], palette: { sky: '#3a0808', ground: '#1a0404', accent: '#ff6a2a' } },
  { id: 'devil_contract', rule: 'devil_contract', tags: ['infernal', 'private'], palette: { sky: '#1d0c0e', ground: '#2b1013', accent: '#d4a63a' } },
  // Chapter 7
  { id: 'dragon_cave', rule: 'dragon_cave', tags: ['monster', 'danger'], palette: { sky: '#3a1a12', ground: '#5a2a1a', accent: '#f2b33d' } },
  { id: 'vampire_manor', rule: 'vampire_manor', tags: ['romantic', 'private', 'monster'], palette: { sky: '#1a0f1e', ground: '#2a1424', accent: '#c4182b' } },
  // Devil Mode
  { id: 'hall_of_illusions', rule: 'hall_of_illusions', tags: ['infernal', 'private'], palette: { sky: '#1a0a14', ground: '#2a1018', accent: '#d94c7a' } },
  { id: 'abandoned_house', rule: 'abandoned_house', tags: ['death', 'private'], palette: { sky: '#3a3f47', ground: '#3b322a', accent: '#a9c8ea' } },
  // Grimoire of Fate — Wolf cycle
  { id: 'deep_woods', rule: 'deep_woods', tags: ['danger', 'monster'], palette: { sky: '#17241c', ground: '#24331f', accent: '#c9a54a' } },
  { id: 'cottage', rule: 'cottage', tags: ['private', 'calm'], palette: { sky: '#3b2a22', ground: '#5a4030', accent: '#e9a94a' } },
  { id: 'forest_edge', rule: 'forest_edge', tags: ['calm', 'day'], palette: { sky: '#c9b98f', ground: '#6f7f45', accent: '#8a5a32' } },
  { id: 'thicket', rule: 'thicket', tags: ['danger', 'monster'], palette: { sky: '#0e1610', ground: '#1a2416', accent: '#7f8c6a' } },
  { id: 'wolf_den', rule: 'wolf_den', tags: ['danger', 'monster', 'private'], palette: { sky: '#1c1f1a', ground: '#3a3328', accent: '#b9a27a' } },
];

export const ITEMS: ItemDef[] = [
  { id: 'ring', rule: 'ring' },
  { id: 'love_letter', rule: 'love_letter' },
  { id: 'bouquet', rule: 'bouquet' },
  { id: 'letter', rule: 'letter' },
  { id: 'mask', rule: 'mask' },
  { id: 'love_potion', rule: 'love_potion' },
  { id: 'sleeping_draught', rule: 'sleeping_draught' },
  { id: 'devils_gift', rule: 'devils_gift' },
  { id: 'holy_water', rule: 'holy_water' },
];

const byId = <T extends { id: string }>(xs: T[]) => Object.fromEntries(xs.map((x) => [x.id, x])) as Record<string, T>;

export const DB: ContentDB = {
  characters: byId([...CHARACTERS, ...GRIMOIRE_CHARACTERS]),
  scenes: byId(SCENES),
  items: byId(ITEMS),
};
