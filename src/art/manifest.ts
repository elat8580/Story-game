/**
 * Central asset manifest: every raster asset the game can use, with sizes,
 * transparency, anchor points and the generation prompt. The registry picks
 * up files that exist; `scripts/asset-prompts.ts` turns this into the art
 * team's work order; `scripts/validate-assets.ts` checks coverage.
 */
import { CHARACTERS } from '../data/characters';
import { SCENES, ITEMS } from '../data/world';
import type { Emotion } from '../engine/types';
import { POSES } from '../story/staging';
import type { SceneMood } from '../story/visualState';

export const EMOTIONS: Emotion[] = ['neutral', 'joy', 'love', 'sadness', 'anger', 'fear', 'jealousy', 'surprise', 'guilt', 'regret', 'hatred'];
export const MOODS: SceneMood[] = ['romance', 'celebration', 'ruined', 'storm', 'danger', 'gossip', 'peace'];

export interface AssetEntry {
  path: string; // relative to src/assets/art, without extension
  width: number;
  height: number;
  transparent: boolean;
  prompt: string;
  required: boolean;
}

export interface CharacterRig {
  id: string;
  designRef: string; // anchor in ART_BIBLE.md
  /** Anchor points in the 1024×1536 pose sprite (px). */
  pivots: { feet: [number, number]; neck: [number, number]; handNear: [number, number]; handFar: [number, number] };
  /** Relative on-screen height (1 = standard adult). */
  scale: number;
  /** Horizontal distance kept to a partner in intimate poses, as a fraction of panel width. */
  interactionOffset: number;
  /** Draw order when overlapping (higher = in front). */
  zOrder: number;
}

const STYLE =
  'hand-painted storybook fantasy illustration, premium animated fairytale look, soft painterly brushwork, warm key light from upper left, subtle rim light, ' +
  'medieval book-illumination influence, stylised proportions (about 5.5 heads tall, slightly large head), expressive face, clean readable silhouette';

const HEIGHTS: Record<string, number> = { victor: 1.06, rose: 0.93, aldric: 1.08, roland: 1.08, grim: 1.15, gabriel: 1.12, beast: 1.18, fenrir: 1.2, ember: 1.6, alice: 0.88, elara: 0.9, cedric: 0.95 };

export const RIGS: CharacterRig[] = CHARACTERS.map((c, i) => ({
  id: c.id,
  designRef: `ART_BIBLE.md#design-sheets-all-30 (${c.id})`,
  pivots: { feet: [512, 1500], neck: [512, 330], handNear: [700, 860], handFar: [330, 860] },
  scale: HEIGHTS[c.id] ?? 1,
  interactionOffset: c.species === 'dragon' ? 0.3 : 0.14,
  zOrder: 10 + i,
}));

export function characterAssets(id: string, design: string): AssetEntry[] {
  const out: AssetEntry[] = [];
  for (const p of POSES)
    out.push({
      path: `characters/${id}/pose_${p}`,
      width: 1024,
      height: 1536,
      transparent: true,
      required: p === 'stand',
      prompt: `${STYLE}. Full-body character "${id}": ${design}. Pose: ${p.replace(/_/g, ' ')}, three-quarter view facing right, head and face painted BLANK SKIN (the face is a separate layer), transparent background, feet at the bottom centre.`,
    });
  for (const e of EMOTIONS)
    out.push({
      path: `characters/${id}/face_${e}`,
      width: 512,
      height: 512,
      transparent: true,
      required: true,
      prompt: `${STYLE}. Head and hair of "${id}": ${design}. Three-quarter view facing right, emotion: ${e} (eyes, brows, mouth and head angle clearly show it), transparent background, neck cut at the collar line.`,
    });
  out.push({ path: `characters/${id}/card`, width: 512, height: 640, transparent: false, required: true, prompt: `${STYLE}. Portrait card of "${id}": ${design}, waist-up, calm expression, parchment vignette background.` });
  return out;
}

export function sceneAssets(id: string, brief: string): AssetEntry[] {
  const layer = (part: string, what: string, transparent: boolean): AssetEntry => ({
    path: `scenes/${id}/${part}`,
    width: 1600,
    height: 2000,
    transparent,
    required: true,
    prompt: `${STYLE}. Environment "${id}" — ${brief}. Layer: ${what}. Portrait 4:5 composition, one-point perspective, vanishing point slightly above centre, characters will stand on the floor at 60–70 % of the height. No characters.`,
  });
  return [
    layer('back', 'far background & sky, full bleed', false),
    layer('mid', 'architecture / set pieces and floor, transparent where the background shows', true),
    layer('front', 'foreground framing elements only (curtains, foliage, pillars) at the edges, rest transparent', true),
    ...MOODS.map((m) => ({ ...layer(`light_${m}`, `lighting overlay for mood "${m}" (screen/multiply light, transparent)`, true), required: false })),
  ];
}

export const itemAsset = (id: string, brief: string): AssetEntry => ({
  path: `items/${id}`,
  width: 512,
  height: 512,
  transparent: true,
  required: true,
  prompt: `${STYLE}. Single object "${id}": ${brief}. Three-quarter view, consistent top-left light, material detail, transparent background, centred with soft contact shadow.`,
});

/** Short briefs used in prompts (the art bible holds the full design sheets). */
export const SCENE_BRIEFS: Record<string, string> = {
  ball: 'grand royal ballroom, high vaulted ceiling, crystal chandeliers, velvet drapes, gilded ornaments, stained glass, reflective marble floor',
  garden: 'romantic castle garden, rose arches, stone paths, fountain, trees, flowers, butterflies, warm sunlight',
  wedding: 'monumental fairytale cathedral, stained glass, flower garlands, candles, festive aisle',
  cemetery: 'ancient graveyard, fog, moonlight, stone headstones, twisted trees',
  throne_room: 'majestic throne, marble columns, red carpet, royal banners, tall windows',
  witch_hut: "witch's cottage interior, books, candles, hanging herbs, potion bottles, glowing crystals",
  hell: 'monumental gothic infernal hall, dark architecture, red light, smoke, embers',
};
export const ITEM_BRIEFS: Record<string, string> = {
  ring: 'real gold engagement ring with a faceted diamond, prongs, polished highlights',
  bouquet: 'bridal bouquet of red, pink and ivory roses with leaves, wrapped in cream paper with a red ribbon',
  love_letter: 'folded parchment love letter with red wax heart seal',
  letter: 'sealed parchment letter with red wax seal',
  mask: 'venetian masquerade mask, violet velvet, gold filigree, ribbon',
  love_potion: 'pink love potion in a heart-shaped glass flask, cork, glow',
  sleeping_draught: 'midnight-blue sleeping draught in a slim bottle, wax seal, faint mist',
};

export function fullManifest(designs: Record<string, string>): AssetEntry[] {
  return [
    ...CHARACTERS.flatMap((c) => characterAssets(c.id, designs[c.id] ?? c.id)),
    ...SCENES.flatMap((s) => sceneAssets(s.id, SCENE_BRIEFS[s.id] ?? s.id.replace(/_/g, ' '))),
    ...ITEMS.map((i) => itemAsset(i.id, ITEM_BRIEFS[i.id] ?? i.id)),
  ];
}

/** Visual identity of every character (from the brief / art bible) used in prompts. */
export const CHARACTER_DESIGNS: Record<string, string> = {
  adrian: 'young romantic nobleman, wavy brown hair, elegant royal-blue tailcoat with gold embroidery, white cravat',
  eleanor: 'confident woman, dark hair in a high bun, emerald high-necked gown with ivory lace, intelligent gaze',
  victor: 'ambitious aristocrat, sharp features, slicked black hair, wine-red frock coat, gold monocle, haughty posture',
  rose: 'kind romantic young woman, copper wavy hair with a flower circlet, rose-pink gown with floral details',
  aldric: 'massive elderly king, full grey beard, heavy red ermine-trimmed mantle, detailed gold crown with gems',
  isadora: 'majestic queen, piercing eyes, violet royal gown, high lace collar, tiara',
  lucian: 'young naive prince, light golden curls, pale ivory and sky-blue noble attire, slim circlet',
  aurora: 'brave princess, long blonde hair, green travelling gown, sword at the hip, confident stance',
  roland: 'big honest knight, detailed polished steel plate armour, navy tabard, helmet under the arm',
  cedric: 'thin nervous knight, oversized tarnished armour, olive tabard, unsure posture, expressive face',
  morgana: 'mysterious older witch, dark green robes, tall pointed hat, gnarled staff, green magical aura',
  elara: 'young sorceress, wild violet hair, blue-violet star-dusted robe, spellbook and charms',
  grim: 'elegant supernatural personification of death, skull face, detailed flowing black cloak, scythe, ice-blue eye lights',
  lucifer: 'charismatic devil, curved horns, elegant black and crimson tailored suit, confident smile, tail',
  lilith: 'mysterious demoness, glowing eyes, dark violet bat wings, flowing gown',
  dracula: 'gothic aristocrat vampire, pale skin, slicked hair, elegant black high-collared cape with red lining',
  fenrir: 'huge stylised werewolf, detailed grey-brown fur, torn peasant clothes, yellow eyes',
  ember: 'proper fantasy dragon, red-gold scales, large wings, horns, expressive face, treasure-loving',
  blake: 'experienced detective, long tan coat, deerstalker, pipe, attentive look, magnifying glass',
  sebastian: 'elegant royal butler, black tailcoat, white gloves, silver tray, discreet expression',
  felix: 'charismatic swindler, wiry, patched rust coat, flat cap, playful grin',
  arthur: 'dignified elderly judge, white curled wig, black and red robes, gavel',
  oliver: 'ordinary friendly villager, olive tunic, flat cap, kind shy face',
  alice: 'energetic adventurous girl, blonde hair with a ribbon, sky-blue dress with white apron',
  chronos: 'majestic keeper of time, long silver hair and beard, midnight-blue robe with astronomical gold ornaments, hourglass',
  echo: 'mysterious traveller between realities, short teal hair, indigo shimmering coat, glowing teal eyes',
  phantom: 'translucent ghost, pale blue, porcelain half-mask, trailing soft light',
  redhood: 'trusting peasant girl in a deep crimson hooded wool cape, chestnut braid, cream blouse, moss bodice, wicker basket',
  wolf: 'tall lean grey wolf standing upright, amber eyes, tattered charcoal traveller coat and brass-buttoned waistcoat, bushy tail',
  hunter: 'weathered bearded woodsman, olive felt cap with a feather, waxed olive hunting coat, leather belt with knife and powder horn, rifle on the shoulder',
  gabriel: 'angel, detailed white feathered wings, gold halo and trims, white robes, kind face',
  beast: 'huge cursed nobleman beast, horns, fur, navy coat with gold, red cape, gentle human eyes',
  narrator: 'mysterious storyteller, historical brown coat with gold buttons, spectacles, quill and open book',
};
