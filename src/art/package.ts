/**
 * The unified art production package (all 39 characters + 4 canon variants, scenes, items, Grimoire UI/VFX),
 * by priority. Used by scripts/grimoire-package.ts (writes the ZIP) and scripts/validate-delivery.ts (knows every file).
 * The technical format is the approved S05 format; delivered assets stay valid.
 */
import {
  ALL_CHARACTER_SPECS,
  CAMPAIGN_NEW_CHARACTER_SPECS,
  CAMPAIGN_SCENE_SPECS,
  CAMPAIGN_VARIANT_SPECS,
  GRIMOIRE_SCENE_SPECS,
  S05_ITEMS,
  S05_SCENES,
  STYLE_PROMPT,
  characterDeliverables,
  itemDeliverable,
  sceneDeliverables,
  type CharacterSpec,
  type Deliverable,
  type SceneSpec,
} from './production';
import { ITEM_BRIEFS, SCENE_BRIEFS } from './manifest';
import { ITEMS, SCENES } from '../data/world';
import { LATER_LOCATIONS, LOCATIONS } from '../data/locations';

export type Prio = 'P0' | 'P1' | 'P2';

/** Delivered by ChatGPT Work (first four characters): keep as they are. */
export const DELIVERED = ['adrian', 'eleanor', 'rose', 'victor'];

export const P0_CHARACTERS = ['redhood', 'wolf', 'hunter', 'rose', 'oliver', 'fenrir', 'hunter_beast'];
export const P0_SCENES = ['deep_woods', 'cottage', 'village', 'tavern', 'forest_edge', 'thicket', 'wolf_den'];
/** Existing scenes the 10-cycle campaign reuses (GRIMOIRE_CAMPAIGN_DESIGN.md §4). */
const CAMPAIGN_SCENES = ['throne_room', 'royal_hall', 'castle', 'secret_chamber', 'library', 'magic_mirror', 'hall_of_illusions', 'garden', 'ball', 'balcony', 'witch_hut', 'magic_circle', 'cemetery', 'funeral', 'church', 'afterlife_gate', 'heaven', 'abandoned_house', 'hell', 'devil_contract', 'time_portal', 'alt_reality', 'crossroads', 'forest', 'marketplace', 'prison', 'court'];
const CAMPAIGN_ITEMS = ['ring', 'love_potion', 'sleeping_draught', 'mask', 'letter', 'devils_gift', 'holy_water'];

/** Story locations (src/data/locations.ts) are the source of truth for the places of the campaign. */
const locationSpec = (id: string): SceneSpec | undefined => {
  const l = [...LOCATIONS, ...LATER_LOCATIONS].find((x) => x.id === id);
  return l && { id: l.id, name: l.name.en, brief: l.composition, front: l.front, light: l.light };
};
const sceneSpec = (id: string): SceneSpec =>
  [...GRIMOIRE_SCENE_SPECS, ...S05_SCENES, ...CAMPAIGN_SCENE_SPECS].find((s) => s.id === id) ?? locationSpec(id) ?? {
    id,
    name: id.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()),
    brief: id === 'tavern' ? 'low-beamed village tavern at night: long wooden tables, barrels, a big fireplace, tankards, hanging lanterns, a stair to the upper floor' : (SCENE_BRIEFS[id] ?? id.replace(/_/g, ' ')),
    front: 'one dark framing element in a bottom corner and one hanging into a top corner, matching the place',
    light: 'one warm key light from the upper left, cool violet shadows (Grimoire lighting)',
  };

export interface Entry extends Deliverable {
  priority: Prio;
  status: 'delivered' | 'to do';
  group: string;
}
/** Every file of the unified production package, with priority and status. Pure (no I/O). */
export function packageEntries(): Entry[] {
const entries: Entry[] = [];
const add = (d: Deliverable[], priority: Prio, group: string) =>
  entries.push(...d.map((x) => ({ ...x, priority, group, status: (DELIVERED.includes(x.subject) && x.kind !== 'scene_back' ? 'delivered' : 'to do') as Entry['status'] })));

// Characters: 33 existing + 6 new = 39, plus 4 state variants.
const all: CharacterSpec[] = [...ALL_CHARACTER_SPECS, ...CAMPAIGN_NEW_CHARACTER_SPECS];
for (const c of all) add(characterDeliverables(c), P0_CHARACTERS.includes(c.id) ? 'P0' : 'P1', CAMPAIGN_NEW_CHARACTER_SPECS.includes(c) ? 'new character' : 'character');
for (const v of CAMPAIGN_VARIANT_SPECS) add(characterDeliverables(v), P0_CHARACTERS.includes(v.id) ? 'P0' : 'P1', `variant of ${v.base}`);
// Scenes
for (const id of [...new Set([...P0_SCENES, ...CAMPAIGN_SCENE_SPECS.map((s) => s.id), ...CAMPAIGN_SCENES, ...SCENES.map((s) => s.id)])])
  add(sceneDeliverables(sceneSpec(id)), P0_SCENES.includes(id) ? 'P0' : CAMPAIGN_SCENE_SPECS.some((s) => s.id === id) || CAMPAIGN_SCENES.includes(id) ? 'P1' : 'P2', CAMPAIGN_SCENE_SPECS.some((s) => s.id === id) || GRIMOIRE_SCENE_SPECS.some((s) => s.id === id) ? 'new scene' : 'scene');
// Items
for (const it of ITEMS) {
  const s05 = S05_ITEMS.find((x) => x.id === it.id);
  add([itemDeliverable(s05 ?? { id: it.id, name: it.id.replace(/_/g, ' '), brief: ITEM_BRIEFS[it.id] ?? it.id.replace(/_/g, ' ') })], CAMPAIGN_ITEMS.includes(it.id) ? 'P1' : 'P2', 'item');
}

// Grimoire UI, cards, VFX, dreams, branches, animations (docs/graphics/PRODUCTION_MANIFEST.md §4–8).
const ui = (file: string, w: number, h: number, frames: number, priority: Prio, group: string, brief: string): Entry => ({
  file,
  dir: `art-source/ui/${group.replace(/\s+/g, '_')}`,
  width: w * Math.max(1, frames),
  height: h,
  transparent: true,
  shipped: true,
  kind: 'item',
  subject: file.replace(/\.(png|webp)$/, ''),
  priority,
  group,
  status: 'to do',
  prompt: `${STYLE_PROMPT}\n\n${frames > 1 ? `ANIMATION STRIP: ${frames} frames of ${w}×${h} px side by side in ONE row (total ${w * frames}×${h}), equal spacing, the motion loops/plays left to right` : `SINGLE ELEMENT ${w}×${h} px`}, TRANSPARENT background (fallback: flat #FF00FF). ${brief}. Grimoire look: ink, parchment, tarnished gold; the golden thread is the only glowing element.`,
});
const UI: Entry[] = [
  ui('fx_whisper_ink.png', 256, 256, 12, 'P0', 'vfx', 'smoky black ink curling from a speaker towards a listener\'s ear, thin wisps with gold flecks'),
  ui('fx_rumour_smoke.png', 256, 256, 12, 'P0', 'vfx', 'dirty red-brown smoke of a rumour spreading, with tiny torn paper scraps'),
  ui('fx_doubt.png', 128, 128, 8, 'P0', 'vfx', 'an ink question mark above a head that dissolves into drops'),
  ui('fx_thread_gold.png', 512, 32, 1, 'P0', 'vfx', 'horizontally tileable golden thread of fate, slightly glowing, a little frayed'),
  ui('fx_echo_scar.png', 128, 128, 8, 'P0', 'vfx', 'a thin golden scar shimmering on, flickering softly (overlay on a character from an earlier ending)'),
  ui('fx_swallowed.png', 256, 256, 10, 'P0', 'vfx', 'a shadow with a wolf-jaw silhouette closing over a figure'),
  ui('fx_cut_free.png', 256, 256, 10, 'P0', 'vfx', 'warm light bursting out of a torn shadow, someone being freed'),
  ui('fx_beast_turn.png', 256, 256, 12, 'P0', 'vfx', 'grey fur and amber eyes creeping over a human silhouette'),
  ui('fx_banished.png', 256, 256, 8, 'P1', 'vfx', 'footprints leaving in dust, a door closing'),
  ui('card_whisper_frame.png', 440, 176, 1, 'P0', 'cards', 'empty parchment card frame with a gold edge and a small ink curl in the top-left corner, flat centre for text'),
  ui('card_rumour_frame.png', 440, 176, 1, 'P0', 'cards', 'stained card frame with a torn corner and a red wax blot, flat centre for text'),
  ui('card_type_icons.png', 64, 64, 6, 'P0', 'cards', 'six small ink icons on transparent: a deed (hand), love (heart), death (skull), betrayal (broken ring), secret (keyhole), beast (wolf head)'),
  ui('ink_drop_full.png', 64, 64, 1, 'P0', 'cards', 'one glossy drop of blue-black ink'),
  ui('ink_drop_spent.png', 64, 64, 1, 'P0', 'cards', 'an empty dry ink-drop outline'),
  ui('dream_overlay.png', 1024, 1024, 1, 'P0', 'dreams', 'blue vignette with soft blurred edges and faint stars, centre fully transparent, overlay for a dreaming panel'),
  ui('dream_enter.png', 512, 512, 12, 'P0', 'dreams', 'a ripple of blue ink spreading from the centre as a scene turns into a dream'),
  ui('dream_wake.png', 512, 512, 12, 'P0', 'dreams', 'a dream tearing like paper and dissolving to transparency'),
  ui('dream_badge.png', 96, 96, 2, 'P0', 'dreams', 'two states: a crescent moon in an ink circle (off: dim, on: lit blue)'),
  ui('nightmare_overlay.png', 1024, 1024, 1, 'P1', 'dreams', 'red-violet vignette with thorn-like cracks at the edges, centre transparent, for dreams of death or killing'),
  ui('canon_map_bg.png', 1024, 1536, 1, 'P0', 'branches', 'the inside cover of an old grimoire with faint drawn roots and branches, NOT transparent, parchment'),
  ui('branch_node_seals.png', 96, 96, 3, 'P0', 'branches', 'three wax seals: bright (gold wax), bitter (iron-grey wax), twisted (wine-red wax), each with a small engraved quill'),
  ui('branch_fork.png', 256, 128, 1, 'P0', 'branches', 'a golden thread splitting into two'),
  ui('branch_locked.png', 96, 96, 1, 'P0', 'branches', 'a blank unstamped wax seal'),
  ui('seal_crack.png', 256, 256, 10, 'P1', 'branches', 'a wax seal cracking and a new thread sprouting from the crack'),
  ui('book_open.png', 1024, 768, 16, 'P0', 'grimoire animations', 'a heavy leather grimoire with gold corners opening towards the viewer'),
  ui('page_turn.png', 1024, 768, 12, 'P0', 'grimoire animations', 'one parchment page turning from right to left'),
  ui('seal_press.png', 384, 384, 12, 'P0', 'grimoire animations', 'a wax seal being pressed and lifted (neutral wax colour; the game tints it per ending)'),
  ui('ink_drop_fall.png', 128, 256, 8, 'P0', 'grimoire animations', 'a drop of ink falling and splashing'),
  ui('book_close.png', 1024, 768, 16, 'P1', 'grimoire animations', 'the grimoire closing for the last time, dust rising'),
  ui('quill_write_loop.png', 256, 256, 16, 'P2', 'grimoire animations', 'a quill writing by itself, looping'),
];
entries.push(...UI);
return entries;
}
