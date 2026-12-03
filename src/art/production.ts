import { extensionLayoutOf, DRAGON_BODY } from './specialRigs';
/**
 * Production manifest v2 — MODULAR raster pipeline (approved technical direction).
 *
 * Instead of one painting per pose × emotion, every character is delivered as:
 *   1. a model sheet (reference only, never shipped),
 *   2. a BODY PARTS sheet (cut-out rig parts in fixed rectangles),
 *   3. a FACES sheet (11 emotions + blink, full painted heads),
 *   4. optionally a BACK HAIR layer (long hair that falls behind the body).
 * Poses are rig data (joint angles) — zero images. Mood lighting is code — zero images.
 * Environments are a full background painting + a transparent foreground frame.
 *
 * This file is the single source of truth: scripts/production-package.ts turns it into
 * MANIFEST_S05.json, ASSET_PROMPTS.md, layout templates and the ZIP for the art team;
 * scripts/validate-delivery.ts checks delivered files against it.
 */
import type { Emotion } from '../engine/types';
import { POSES, type Pose } from '../story/staging';
import { CHARACTERS } from '../data/characters';
import { CHARACTER_DESIGNS } from './manifest';

// ---------------------------------------------------------------------------
// Image-generator constraints (ChatGPT image generation supports these sizes)
// ---------------------------------------------------------------------------
export const SIZES = {
  square: [1024, 1024],
  portrait: [1024, 1536],
  landscape: [1536, 1024],
} as const;

/** If true transparency is not available, use this flat key colour; the importer removes it. */
export const CHROMA_KEY = '#FF00FF';

export interface Rect {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** How the importer finds pivots inside the part's opaque bounding box. */
  pivots: Record<string, [number, number]>; // fractions of the trimmed bbox (0..1)
  /** Which rig bone the part is attached to. */
  bone: string;
  /** Draw order inside the character (higher = in front). */
  z: number;
  /** Rendering note for the artist. */
  note: string;
  optional?: boolean;
}

/** Parts sheet for characters wearing trousers/coats (Adrian, Victor). Portrait 1024×1536. */
export const BODY_TROUSERED: Rect[] = [
  { name: 'torso', x: 0, y: 0, w: 512, h: 768, bone: 'torso', z: 30, pivots: { neck: [0.5, 0], shoulder_near: [0.8, 0.1], shoulder_far: [0.24, 0.1], hip: [0.5, 0.8] }, note: 'Neck stub at the very top, shoulders, coat/waistcoat down to the hips INCLUDING coat tails. NO arms, NO head, NO legs. Sleeve openings hidden by the shoulder seam.' },
  { name: 'upper_arm', x: 512, y: 0, w: 256, h: 384, bone: 'arm.upper', z: 40, pivots: { shoulder: [0.5, 0.04], elbow: [0.5, 0.96] }, note: 'Upper arm in sleeve, hanging straight DOWN, shoulder end rounded at the top, elbow at the bottom.' },
  { name: 'forearm', x: 768, y: 0, w: 256, h: 384, bone: 'arm.fore', z: 41, pivots: { elbow: [0.5, 0.04], wrist: [0.5, 0.96] }, note: 'Forearm in sleeve straight DOWN, rounded elbow cap at the top, cuff at the bottom, NO hand.' },
  { name: 'thigh', x: 512, y: 384, w: 256, h: 384, bone: 'leg.thigh', z: 20, pivots: { hip: [0.5, 0.04], knee: [0.5, 0.96] }, note: 'Upper leg in trousers straight DOWN, rounded hip cap at the top, knee at the bottom.' },
  { name: 'shin', x: 768, y: 384, w: 256, h: 384, bone: 'leg.shin', z: 21, pivots: { knee: [0.5, 0.03], heel: [0.38, 0.97] }, note: 'Lower leg straight DOWN with the boot; the toe points to the RIGHT.' },
  { name: 'hand_open', x: 0, y: 768, w: 256, h: 256, bone: 'hand', z: 42, pivots: { wrist: [0.5, 0.04] }, note: 'Relaxed open hand, fingers pointing DOWN, back of the hand to the viewer, thumb on the right.' },
  { name: 'hand_fist', x: 256, y: 768, w: 256, h: 256, bone: 'hand', z: 42, pivots: { wrist: [0.5, 0.04] }, note: 'Closed fist, wrist at the top.' },
  { name: 'hand_point', x: 512, y: 768, w: 256, h: 256, bone: 'hand', z: 42, pivots: { wrist: [0.5, 0.04] }, note: 'Pointing hand, index finger extended DOWN.' },
  { name: 'hand_hold', x: 768, y: 768, w: 256, h: 256, bone: 'hand', z: 42, pivots: { wrist: [0.5, 0.04], grip: [0.5, 0.7] }, note: 'Hand gently curled as if holding a small object (ring / bouquet stem), empty grip.' },
  { name: 'accessory', x: 0, y: 1024, w: 512, h: 512, bone: 'torso', z: 31, pivots: { anchor: [0.5, 0.5] }, note: 'Signature accessory as a separate piece (e.g. Victor’s gold monocle on a chain). Leave empty if none.', optional: true },
  { name: 'cape_back', x: 512, y: 1024, w: 512, h: 512, bone: 'torso', z: 10, pivots: { neck: [0.5, 0.02] }, note: 'Cape / cloak hanging BEHIND the body (drawn behind everything). Leave empty if none.', optional: true },
];

/** Parts sheet for characters wearing gowns (Rose, Eleanor). Portrait 1024×1536. */
export const BODY_GOWNED: Rect[] = [
  { name: 'torso', x: 0, y: 0, w: 512, h: 512, bone: 'torso', z: 30, pivots: { neck: [0.5, 0], shoulder_near: [0.8, 0.14], shoulder_far: [0.22, 0.14], waist: [0.5, 1] }, note: 'Neck stub, neckline, bodice down to the WAIST. NO arms, NO head, NO skirt.' },
  { name: 'upper_arm', x: 0, y: 512, w: 256, h: 256, bone: 'arm.upper', z: 40, pivots: { shoulder: [0.5, 0.05], elbow: [0.5, 0.95] }, note: 'Upper arm hanging straight DOWN with the sleeve (puff or long sleeve).' },
  { name: 'forearm', x: 256, y: 512, w: 256, h: 256, bone: 'arm.fore', z: 41, pivots: { elbow: [0.5, 0.05], wrist: [0.5, 0.95] }, note: 'Forearm straight DOWN (bare skin or sleeve + cuff), NO hand.' },
  { name: 'skirt_stand', x: 512, y: 0, w: 512, h: 768, bone: 'skirt', z: 25, pivots: { waist: [0.5, 0], hem: [0.5, 1] }, note: 'Full skirt from the waist (top) to the floor (bottom), standing still, shoe tips just visible.' },
  { name: 'skirt_kneel', x: 0, y: 768, w: 512, h: 384, bone: 'skirt', z: 25, pivots: { waist: [0.5, 0], hem: [0.5, 1] }, note: 'Skirt pooled on the floor for a KNEELING pose, waist at the top centre.' },
  { name: 'skirt_flare', x: 512, y: 768, w: 512, h: 768, bone: 'skirt', z: 25, pivots: { waist: [0.5, 0], hem: [0.5, 1] }, note: 'Skirt swirling to the RIGHT (dancing / running), waist at the top centre.' },
  { name: 'hand_open', x: 0, y: 1152, w: 256, h: 192, bone: 'hand', z: 42, pivots: { wrist: [0.5, 0.05] }, note: 'Relaxed open hand, fingers DOWN.' },
  { name: 'hand_fist', x: 256, y: 1152, w: 256, h: 192, bone: 'hand', z: 42, pivots: { wrist: [0.5, 0.05] }, note: 'Closed hand / soft fist, wrist at the top.' },
  { name: 'hand_point', x: 0, y: 1344, w: 256, h: 192, bone: 'hand', z: 42, pivots: { wrist: [0.5, 0.05] }, note: 'Pointing hand, index finger DOWN.' },
  { name: 'hand_hold', x: 256, y: 1344, w: 256, h: 192, bone: 'hand', z: 42, pivots: { wrist: [0.5, 0.05], grip: [0.5, 0.7] }, note: 'Hand curled as if holding a bouquet stem, empty grip.' },
];

/** Faces sheet: landscape 1536×1024, 4 columns × 3 rows, cells 384×341. */
export const FACE_CELLS: (Emotion | 'blink')[] = ['neutral', 'joy', 'love', 'sadness', 'anger', 'fear', 'jealousy', 'surprise', 'guilt', 'regret', 'hatred', 'blink'];
export const FACE_GRID = { cols: 4, rows: 3, cellW: 384, cellH: 341 };
export const FACE_PIVOTS = { neck: [0.5, 1] as [number, number], note: 'The neck stub is the LOWEST opaque point; no hair may fall below it.' };

export const EMOTION_ACTING: Record<Emotion | 'blink', string> = {
  neutral: 'calm: relaxed brows, open eyes looking to the right, soft closed mouth',
  joy: 'joy: eyes smiling into crescents, brows lifted, open happy smile showing upper teeth, cheeks raised and flushed, head slightly tilted up',
  love: 'love: soft half-lidded eyes looking to the right, gentle closed smile, rosy cheeks, head tilted slightly forward',
  sadness: 'sadness: inner brows raised, eyes lowered and glistening with a tear, corners of the mouth down, head lowered',
  anger: 'anger: brows pulled down and together, narrowed eyes, clenched teeth visible, flared nostrils, chin forward',
  fear: 'fear: eyes wide with small pupils, brows raised high, mouth open in a gasp, head pulled back',
  jealousy: 'jealousy: eyes sliding sideways to the right in a suspicious glare, one brow lowered, lips pressed tight',
  surprise: 'surprise: very wide eyes, brows arched high, round open mouth',
  guilt: 'guilt: eyes looking down and away to the left, brows tilted up in the middle, small uneasy frown, slight blush',
  regret: 'regret: eyes nearly closed, inner brows up, trembling down-turned mouth, a tear on the cheek',
  hatred: 'hatred: deep furrowed brows, narrow eyes staring right, upper lip raised in a sneer',
  blink: 'calm face exactly like "neutral" but with the eyes CLOSED (for blinking)',
};

/** Pose catalogue — rig data, no images. `needsPart` lists special parts the pose uses. */
export const POSE_CATALOGUE: Record<Pose, { description: string; needsPart?: string[] }> = {
  stand: { description: 'standing, arms relaxed' },
  lean_in: { description: 'leans towards the beloved, hand on heart' },
  shy: { description: 'head down, hands clasped low' },
  kneel_propose: { description: 'one knee on the ground, offering the ring forward', needsPart: ['hand_hold', 'skirt_kneel (gowns)'] },
  receive_proposal: { description: 'hands raised to the mouth in delight' },
  wed: { description: 'holds the partner’s hand, other hand holds the bouquet', needsPart: ['hand_hold'] },
  embrace: { description: 'leans in, arms around the partner' },
  kiss: { description: 'leans close, head tilted' },
  dance: { description: 'stepping, one arm on the partner, one raised', needsPart: ['skirt_flare (gowns)'] },
  argue: { description: 'leans forward pointing', needsPart: ['hand_point', 'hand_fist'] },
  glare: { description: 'arms crossed, head turned to the rival' },
  cry: { description: 'slumped, hand to the face' },
  laugh: { description: 'leans back, hand on belly' },
  celebrate: { description: 'both arms up', needsPart: ['hand_fist'] },
  flee: { description: 'running away', needsPart: ['hand_fist', 'skirt_flare (gowns)'] },
  cower: { description: 'crouched, hands raised defensively' },
  surprised: { description: 'leans back, open hands raised' },
  reject: { description: 'turns away, palm out behind' },
  reconcile: { description: 'offers a handshake' },
  give: { description: 'offers an item forward', needsPart: ['hand_hold'] },
  cast: { description: 'both hands forward, magic glow (code effect)' },
  crowned: { description: 'chin up, arms open' },
  protect: { description: 'arm out shielding someone' },
  sign: { description: 'leans over writing', needsPart: ['hand_point'] },
};

/** Poses / emotions that can actually occur in S05 (exhaustive search over all 1- and 2-panel stories, scripts/s05-coverage.ts). */
export const S05_COVERAGE = {
  poses: ['stand', 'lean_in', 'embrace', 'kneel_propose', 'receive_proposal', 'wed', 'dance', 'argue', 'glare', 'cry', 'laugh', 'surprised', 'reject', 'reconcile'] as Pose[],
  emotions: ['neutral', 'joy', 'love', 'sadness', 'surprise', 'jealousy', 'regret'] as Emotion[],
};

// ---------------------------------------------------------------------------
// Rig anchors (shared skeleton). Units: px in the 1024×1536 "assembled character" space,
// feet at the bottom centre; the importer scales delivered parts into this space.
// ---------------------------------------------------------------------------
export const RIG_SPACE = { width: 1024, height: 1536, ground: [512, 1500] as [number, number], headHeight: 270 };
export const RIG_BONES = [
  { bone: 'root', parent: null, at: [512, 1500], note: 'ground contact, centre between the feet' },
  { bone: 'hip', parent: 'root', at: [512, 930], note: 'pelvis; kneeling lowers it by ~230 px' },
  { bone: 'torso', parent: 'hip', at: [512, 930], note: 'rotates for leaning (−20°…+20°)' },
  { bone: 'neck', parent: 'torso', at: [512, 520], note: 'head pivot; tilt −15°…+20°' },
  { bone: 'shoulder.near', parent: 'torso', at: [640, 560], note: 'viewer-side shoulder' },
  { bone: 'shoulder.far', parent: 'torso', at: [400, 560], note: 'far shoulder (drawn behind, darkened 15 %)' },
  { bone: 'elbow', parent: 'shoulder', at: [0, 210], note: 'relative to the shoulder (upper arm length)' },
  { bone: 'wrist', parent: 'elbow', at: [0, 190], note: 'relative to the elbow (forearm length)' },
  { bone: 'hip.near', parent: 'hip', at: [545, 935], note: 'near leg' },
  { bone: 'hip.far', parent: 'hip', at: [480, 935], note: 'far leg (behind, darkened)' },
  { bone: 'knee', parent: 'hip.leg', at: [0, 280], note: 'thigh length' },
  { bone: 'heel', parent: 'knee', at: [0, 270], note: 'shin length' },
];

// ---------------------------------------------------------------------------
// S05 content
// ---------------------------------------------------------------------------
export const STYLE_PROMPT =
  'Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, ' +
  'rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, ' +
  'stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, ' +
  'inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.';

export interface CharacterSpec {
  id: string;
  name: string;
  body: 'trousered' | 'gowned';
  backHair: boolean;
  design: string;
  palette: string;
  silhouette: string;
  personality: string;
}

export const S05_CHARACTERS: CharacterSpec[] = [
  {
    id: 'adrian',
    name: 'Adrian',
    body: 'trousered',
    backHair: false,
    design:
      'young romantic nobleman (early twenties), slim and tall, soft jaw, warm blue eyes, wavy chestnut-brown hair falling over the forehead, ' +
      'royal-blue tailcoat with intricate gold embroidery along the front edges and cuffs, cream waistcoat with gold buttons, white silk cravat, ' +
      'cream breeches, dark brown riding boots with a gold rim',
    palette: 'royal blue #2F5AA6, gold #E2B64E, cream #F3EAD8, chestnut #6B4126',
    silhouette: 'slim, tall, wavy hair volume, coat tails behind',
    personality: 'open, warm, impulsive, romantic; gestures are open and generous',
  },
  {
    id: 'rose',
    name: 'Rose',
    body: 'gowned',
    backHair: true,
    design:
      'kind romantic young village woman (about twenty), petite with soft round features, green eyes, freckles, long wavy copper hair with a circlet of small pink and white flowers, ' +
      'rose-pink gown with a sweetheart neckline, short puff sleeves, cream floral embroidery along the hem',
    palette: 'rose pink #E07A92, cream #FFF1E6, copper #C0602A, leaf green #5F9E5A',
    silhouette: 'small, soft curves, long copper hair mass, bell skirt',
    personality: 'gentle, honest, joyful; gestures are soft and close to the body',
  },
  {
    id: 'victor',
    name: 'Victor',
    body: 'trousered',
    backHair: false,
    design:
      'ambitious aristocrat (about thirty), tall and narrow, sharp features, aquiline nose, high cheekbones, dark brown eyes, slicked-back black hair with a widow’s peak, ' +
      'wine-red knee-length frock coat with a high standing collar, double row of gold buttons, black cravat with a ruby pin, black trousers, polished black boots, gold monocle on a chain',
    palette: 'wine #6A1A2C, black #1D1715, gold #C9A227, ivory #EFE6DA',
    silhouette: 'tallest, narrow, stiff upright posture, long coat skirt',
    personality: 'haughty, jealous, controlled; chin up, arms close, sharp gestures',
  },
  {
    id: 'eleanor',
    name: 'Eleanor',
    body: 'gowned',
    backHair: false,
    design:
      'confident intelligent woman (mid twenties), upright posture, square jaw, fine nose, dark brown eyes, dark hair in an elegant high bun with two loose strands, ' +
      'emerald high-necked gown with an ivory lace collar, long fitted sleeves with ivory cuffs, small gold buttons down the bodice, gold belt with a little red book hanging from a chain',
    palette: 'emerald #1E6B52, ivory #EFE3C8, gold #C9A227, dark brown #2A1C16',
    silhouette: 'upright, tall bun, A-line skirt',
    personality: 'independent, wise, reserved; precise, economical gestures',
  },
];

export interface SceneSpec {
  id: string;
  name: string;
  brief: string;
  front: string;
  light: string;
}

export const S05_SCENES: SceneSpec[] = [
  {
    id: 'ball',
    name: 'Royal Ball',
    brief:
      'grand royal ballroom: high vaulted ceiling with gilded ribs, two crystal chandeliers with lit candles, three tall stained-glass windows (blue, violet, amber) in the back wall, ' +
      'cream marble columns with gold capitals receding in perspective, polished marble floor with soft reflections of the windows and candles',
    front: 'heavy deep-red velvet curtains with gold tassels framing the left and right edges and a valance across the top',
    light: 'warm golden candlelight from above, coloured light spilling from the windows onto the floor',
  },
  {
    id: 'garden',
    name: 'Castle Garden',
    brief:
      'romantic castle garden in late-afternoon sun: a stone path leading to a fountain, a rose-covered arch over the path, clipped hedges, flower beds, ' +
      'tall trees and a distant castle silhouette on a hill, butterflies',
    front: 'blooming rose bushes in the bottom-left and bottom-right corners and leafy branches hanging into the top corners',
    light: 'warm sunlight from the upper right, long soft shadows, golden haze',
  },
  {
    id: 'wedding',
    name: 'Wedding Cathedral',
    brief:
      'monumental fairytale cathedral nave: a large rose window above the altar, tall stained-glass windows, stone pillars receding, wooden pews with flower bouquets, ' +
      'a red carpet aisle leading to an altar with white candles and flowers, light shafts falling through the windows',
    front: 'a floral garland of white and pink roses swagging across the top edge and two tall golden candle stands at the left and right edges',
    light: 'soft heavenly light from the rose window, warm candle glow at the altar',
  },
  {
    id: 'village',
    name: 'Village',
    brief:
      'cosy medieval village square in daylight: half-timbered houses with steep red-brown roofs on both sides, a dirt path leading into the distance, a small tree, flower boxes, ' +
      'rolling green hills and a far church spire, fluffy clouds',
    front: 'a wooden fence post in the bottom-left corner and an overhanging leafy branch in the top-right corner',
    light: 'fresh midday light, gentle shadows',
  },
];

export const S05_ITEMS = [
  { id: 'ring', name: 'Engagement Ring', brief: 'a real gold engagement ring with a brilliant-cut diamond held by four prongs, polished gold with warm reflections, three-quarter view' },
  { id: 'bouquet', name: 'Bridal Bouquet', brief: 'a bridal bouquet of red, pink and ivory roses with green leaves and baby’s breath, wrapped in cream paper with a red satin ribbon, stems at the bottom' },
];

// ---------------------------------------------------------------------------
// Deliverables
// ---------------------------------------------------------------------------
export interface Deliverable {
  file: string; // delivered file name
  dir: string; // target directory in the repo
  width: number;
  height: number;
  transparent: boolean;
  shipped: boolean; // false = reference only
  kind: 'model_sheet' | 'body_parts' | 'faces' | 'hair_back' | 'scene_back' | 'scene_front' | 'item';
  subject: string;
  layout?: Rect[] | { grid: typeof FACE_GRID; cells: string[] };
  prompt: string;
}

const refLine = (c: CharacterSpec) =>
  `Use the attached model sheet "${c.id}_model_sheet.png" as the exact character reference (same face, hair, costume, colours). Character: ${c.name} — ${c.design}. Palette: ${c.palette}.`;

export function s05Deliverables(): Deliverable[] {
  return [...S05_CHARACTERS.flatMap(characterDeliverables), ...S05_SCENES.flatMap(sceneDeliverables), ...S05_ITEMS.map(itemDeliverable)];
}

/** Model sheet (reference), body parts, faces and (long hair) back hair — the approved character format. */
export function characterDeliverables(c: CharacterSpec): Deliverable[] {
  const out: Deliverable[] = [];
  {
    const dir = `art-source/characters/${c.id}`;
    out.push({
      file: `${c.id}_model_sheet.png`,
      dir,
      width: 1536,
      height: 1024,
      transparent: false,
      shipped: false,
      kind: 'model_sheet',
      subject: c.id,
      prompt: `${STYLE_PROMPT}\n\nCHARACTER MODEL SHEET (turnaround) on a plain light parchment background: the same character shown full-body four times side by side, same scale, feet on one baseline: front view, three-quarter view facing RIGHT, side profile facing RIGHT, back view. Neutral standing pose, arms slightly away from the body, calm expression.\nCharacter: ${c.name} — ${c.design}.\nPalette: ${c.palette}. Silhouette key: ${c.silhouette}. Personality (show in posture): ${c.personality}.`,
    });
    const layout = layoutOf(c.id);
    out.push({
      file: `${c.id}_body_parts.png`,
      dir,
      width: 1024,
      height: 1536,
      transparent: true,
      shipped: true,
      kind: 'body_parts',
      subject: c.id,
      layout,
      prompt: `${STYLE_PROMPT}\n\nCUT-OUT ANIMATION PARTS SHEET for a 2D game rig, TRANSPARENT background (if transparency is impossible use a perfectly flat ${CHROMA_KEY} background).\n${refLine(c)}\nThree-quarter view facing RIGHT, the same scale for every part (a full assembled character would be about 1400 px tall). Every part is a separate, cleanly cut piece with soft painted edges, NO outlines of other parts, NO shadows cast on the background, nothing touching the edge of its box.\nPlace each part inside its box exactly as shown on the attached layout template "${c.body}_body_template.png":\n${layout
        .map((r) => `- ${r.name} (box x${r.x} y${r.y} ${r.w}×${r.h}): ${r.note}`)
        .join('\n')}\nJoint ends (shoulder, elbow, hip, knee) are rounded caps so that rotated pieces overlap seamlessly.`,
    });
    out.push({
      file: `${c.id}_faces.png`,
      dir,
      width: 1536,
      height: 1024,
      transparent: true,
      shipped: true,
      kind: 'faces',
      subject: c.id,
      layout: { grid: FACE_GRID, cells: FACE_CELLS },
      prompt: `${STYLE_PROMPT}\n\nFACIAL EXPRESSION SHEET, TRANSPARENT background (fallback: flat ${CHROMA_KEY}).\n${refLine(c)}\nTwelve heads of the SAME character in a 4×3 grid (cells 384×341 px, see "faces_template.png"), every head the same size, the same three-quarter angle facing RIGHT, the same lighting and the same hairstyle, each centred in its cell with the short neck stub at the bottom centre as the lowest point. Head + hair + ears + short neck only (no shoulders, no collar). ${c.backHair ? 'Only the front locks of hair; the long hair behind the shoulders is a separate layer.' : ''}\nRow 1: ${FACE_CELLS.slice(0, 4).map((e) => EMOTION_ACTING[e]).join(' | ')}\nRow 2: ${FACE_CELLS.slice(4, 8).map((e) => EMOTION_ACTING[e]).join(' | ')}\nRow 3: ${FACE_CELLS.slice(8, 12).map((e) => EMOTION_ACTING[e]).join(' | ')}\nThe emotions must read clearly through the eyes, brows, mouth and head angle.`,
    });
    if (c.backHair)
      out.push({
        file: `${c.id}_hair_back.png`,
        dir,
        width: 1024,
        height: 1024,
        transparent: true,
        shipped: true,
        kind: 'hair_back',
        subject: c.id,
        prompt: `${STYLE_PROMPT}\n\nSINGLE CUT-OUT LAYER, TRANSPARENT background (fallback: flat ${CHROMA_KEY}).\n${refLine(c)}\nOnly the back mass of the long hair as it falls BEHIND the head and shoulders down to the waist, seen from the three-quarter view facing RIGHT; the top of the layer is the crown of the head (top centre), no face, no body. Centred, nothing touching the edges.`,
      });
  }
  const extra = extensionLayoutOf(c.id);
  if(extra.length) out.push({file:`${c.id}_extensions.png`,dir:`art-source/characters/${c.id}`,width:1024,height:1536,transparent:true,shipped:true,kind:'body_parts',subject:c.id,layout:extra,prompt:`${STYLE_PROMPT}\nRequired separate anatomy layers; transparent background. Match model sheet. ${extra.map(r=>`${r.name}: rectangle ${r.x},${r.y},${r.w},${r.h}. ${r.note}`).join('\n')}`});
  return out;
}

/** Background + foreground framing layer, 1024×1536 portrait — the approved scene format. */
export function sceneDeliverables(s: SceneSpec): Deliverable[] {
  const out: Deliverable[] = [];
  {
    const dir = `art-source/scenes/${s.id}`;
    out.push({
      file: `${s.id}_back.png`,
      dir,
      width: 1024,
      height: 1536,
      transparent: false,
      shipped: true,
      kind: 'scene_back',
      subject: s.id,
      prompt: `${STYLE_PROMPT}\n\nGAME ENVIRONMENT BACKGROUND, portrait, NO characters, NO people.\n${s.name}: ${s.brief}.\nLighting: ${s.light}.\nComposition (see "scene_composition_guide.png"): one-point perspective with the vanishing point slightly above the centre; the floor/ground occupies the lower 40 %; characters will be added later standing with their feet between 88 % and 95 % of the height and their heads around 30–40 % — keep that central zone readable and uncluttered (no objects in front of where characters stand). Important content inside the central 4:5 safe area; edges may be cropped. Do NOT paint the foreground framing elements (${s.front}) — they are a separate layer.`,
    });
    out.push({
      file: `${s.id}_front.png`,
      dir,
      width: 1024,
      height: 1536,
      transparent: true,
      shipped: true,
      kind: 'scene_front',
      subject: s.id,
      prompt: `${STYLE_PROMPT}\n\nFOREGROUND FRAMING LAYER, TRANSPARENT background (fallback: flat ${CHROMA_KEY}). Same scene, palette and lighting as "${s.id}_back.png" (attached).\nOnly: ${s.front}. Everything else fully transparent; the centre 60 % of the width must stay EMPTY so characters remain visible. Slightly darker and more saturated than the background (it is closer to the viewer).`,
    });
  }
  return out;
}

export function itemDeliverable(it: { id: string; name: string; brief: string }): Deliverable {
  return {
      file: `${it.id}.png`,
      dir: 'art-source/items',
      width: 1024,
      height: 1024,
      transparent: true,
      shipped: true,
      kind: 'item',
      subject: it.id,
      prompt: `${STYLE_PROMPT}\n\nSINGLE GAME OBJECT, TRANSPARENT background (fallback: flat ${CHROMA_KEY}). ${it.name}: ${it.brief}. Centred, filling about 70 % of the canvas, consistent upper-left key light, rich material detail, no cast shadow on the background. It must stay readable when shown as small as 24 px.`,
  };
}

/** Production estimate: modular pipeline vs. one image per pose/emotion (old manifest). */
export function productionEstimate(characters = 30, scenes = 40, items = 7, longHair = 10, special = 4) {
  const perPoseCharacter = 24 + 11 + 1; // old: 24 pose paintings + 11 faces + card
  const oldTotal = characters * perPoseCharacter + scenes * (3 + 7) + items;
  const modularShipped = characters * 2 + longHair + special * 2 + scenes * 2 + items; // parts + faces (+hair) (+ extra sheets for non-humanoids)
  const modularGenerations = modularShipped + characters; // + model sheets (reference)
  return { oldTotal, modularShipped, modularGenerations, poses: POSES.length };
}

// ---------------------------------------------------------------------------
// Grimoire of Fate — Wolf cycle (same rig, same style, same deliverables as S05)
// ---------------------------------------------------------------------------
export const GRIMOIRE_CHARACTER_SPECS: CharacterSpec[] = [
  {
    id: 'redhood',
    name: 'Little Red (Karkulka)',
    body: 'gowned',
    backHair: true,
    design:
      'trusting peasant girl (about thirteen, never childish or cute-cartoon), small and slight, round open face, large hazel eyes, light freckles, ' +
      'long chestnut hair in a single thick braid over the shoulder, deep crimson hooded wool cape fastened with a pewter clasp, the hood resting on her head and framing the face, ' +
      'cream linen blouse, moss-brown laced bodice, ankle-length undyed wool skirt with a darned hem, worn leather shoes, a small wicker basket with a cloth over bread',
    palette: 'crimson #A3202C, cream linen #F1E4C8, moss brown #5B4A2E, chestnut #7A3B1C, pewter #9AA0A6',
    silhouette: 'small, triangular cape silhouette, hood point, braid falling forward, basket on the arm',
    personality: 'curious, warm, trusting to a fault; gestures are open, quick and eager, leaning towards whoever speaks',
  },
  {
    id: 'wolf',
    name: 'The Wolf (Vlk)',
    body: 'trousered',
    backHair: false,
    design:
      'tall lean grey wolf standing upright like a man, believable semi-realistic wolf head and fur (no cartoon muzzle), long elegant snout, amber-gold eyes, ' +
      'ragged silver-grey fur with darker ash streaks along the back, a once-fine charcoal traveller’s coat now tattered at the hem, a faded brass-buttoned waistcoat, ' +
      'torn breeches, bare clawed feet, a long bushy tail visible below the coat',
    palette: 'ash grey #5D5A57, charcoal #3A3836, faded brass #C9B27A, amber eyes #E8C547',
    silhouette: 'tall and thin, long snout, pointed ears, tail, coat tails',
    personality: 'hungry, lonely, courteous and silver-tongued; moves slowly and smoothly, bows and smiles too long',
  },
  {
    id: 'hunter',
    name: 'The Hunter (Lovec)',
    body: 'trousered',
    backHair: false,
    design:
      'weathered woodsman (about forty), broad and solid, square jaw with a short dark beard flecked with grey, deep-set grey eyes, a scar across one eyebrow, ' +
      'olive-green felt cap with a grouse feather, olive hunting coat of waxed wool with leather elbow patches, wide leather belt with a hunting knife and a powder horn, ' +
      'tan breeches, tall scuffed boots, a long hunting rifle carried on a strap over the shoulder (not aimed)',
    palette: 'olive #4F5B34, leather brown #8A5A32, tan #B89A6A, dark beard #4B3A2A',
    silhouette: 'broad shoulders, cap with feather, rifle barrel rising behind one shoulder',
    personality: 'brave, loyal, slow to speak and slow to forgive; stands planted, gestures are short and heavy',
  },
];

export const GRIMOIRE_SCENE_SPECS: SceneSpec[] = [
  {
    id: 'deep_woods',
    name: 'Deep Woods',
    brief:
      'ancient dark forest at dusk: huge moss-covered oaks and black firs, a narrow path of fallen leaves winding into fog, roots like grasping hands, ' +
      'a few pale mushrooms, faint golden light between the trunks far behind',
    front: 'black fir branches hanging into the top corners and a thick gnarled root with ferns across the bottom-left corner',
    light: 'cold blue-green dusk with one warm golden shaft from the upper left (candlelight motif of the Grimoire)',
  },
  {
    id: 'cottage',
    name: "Grandmother's Cottage",
    brief:
      'interior of a small timber cottage at night: a curtained box bed with a patchwork quilt, a stone hearth with embers, a wooden table with bread and a jug, ' +
      'drying herbs from the beams, a small window with moonlight, a half-open door to the dark woods',
    front: 'a hanging bunch of dried herbs in the top-left corner and the edge of a wooden chair back in the bottom-right corner',
    light: 'warm amber firelight from the left, cold moonlight from the window on the right',
  },
];

// ---------------------------------------------------------------------------
// All 30 characters (Phase 6): every character is ready for raster delivery.
// The S05 specs above are the detailed briefs; the others derive from the
// design notes in manifest.ts and the character data, and use the same rig.
// ---------------------------------------------------------------------------

/** Long garments (gowns, robes, cloaks) use the gowned sheet: the skirt part becomes the robe/cloak hem. */
export const bodyOf = (id: string): 'trousered' | 'gowned' => {
  const s = S05_CHARACTERS.find((c) => c.id === id) ?? GRIMOIRE_CHARACTER_SPECS.find((c) => c.id === id) ?? campaignSpec(id);
  if (s) return s.body;
  const o = CHARACTERS.find((c) => c.id === id)!.portrait.outfit.style;
  return ['gown', 'dress', 'robe', 'cloak'].includes(o) ? 'gowned' : 'trousered';
};
export const layoutOf = (id: string): Rect[] => {
  if(id === 'ember') return DRAGON_BODY;
  const base = bodyOf(id) === 'trousered' ? BODY_TROUSERED : BODY_GOWNED;
  if (!['fenrir','beast','wolf'].includes(id)) return base;
  return base.map(r => id==='beast' && r.name==='cape_back' ? {...r,optional:false} : r.name === 'shin' ? {...r, note: id === 'wolf' ? 'Digitigrade lower leg and complete bare clawed paw, no human shoe.' : 'Lower leg from knee to raised hock; NO paw (separate hind_paw layer).', pivots: {...r.pivots, ...(id !== 'wolf' ? {hock:[.38,.97] as [number,number]} : {})}} : {...r, note:r.note.replace('trousers','fur / torn cloth').replace('sleeve','fur / costume')});
};
export const hasBackHair = (id: string) => (S05_CHARACTERS.find((c) => c.id === id) ?? GRIMOIRE_CHARACTER_SPECS.find((c) => c.id === id) ?? campaignSpec(id))?.backHair ?? ['long', 'braid'].includes(CHARACTERS.find((c) => c.id === id)!.portrait.hair.style);

export const ALL_CHARACTER_SPECS: CharacterSpec[] = [...CHARACTERS.map((c) => {
  const s05 = S05_CHARACTERS.find((x) => x.id === c.id);
  if (s05) return s05;
  const p = c.portrait;
  return {
    id: c.id,
    name: c.id[0].toUpperCase() + c.id.slice(1),
    body: bodyOf(c.id),
    backHair: hasBackHair(c.id),
    design: CHARACTER_DESIGNS[c.id] ?? c.id,
    palette: `main ${p.outfit.color}, accent ${p.outfit.accent}, hair ${p.hair.color}, skin ${p.skin}`,
    silhouette: `${p.build} build, ${p.headwear !== 'none' ? p.headwear + ', ' : ''}${p.accessory !== 'none' ? p.accessory : 'no accessory'}`,
    personality: c.traits.join(', '),
  };
}), ...GRIMOIRE_CHARACTER_SPECS];

/** Deliverables for every character (model sheet, parts, faces, back hair). Scenes/items of S05 come from s05Deliverables. */
export function allCharacterDeliverables(): Deliverable[] { return ALL_CHARACTER_SPECS.flatMap(characterDeliverables); }

// ---------------------------------------------------------------------------
// Grimoire of Fate — campaign cast and places still to be produced (GRIMOIRE_CAMPAIGN_DESIGN.md).
// Same rig, same sheets, same naming as every other character / scene.
// ---------------------------------------------------------------------------
export const CAMPAIGN_NEW_CHARACTER_SPECS: CharacterSpec[] = [
  { id: 'jester', name: 'The Jester (Šašek)', body: 'trousered', backHair: false,
    design: 'thin court jester (about thirty), sharp clever face, ink-black and tarnished-gold harlequin doublet faded with age, a two-pointed cap whose bells are muffled with thread, a quill tucked behind one ear, thin striped hose, soft pointed shoes; he looks slightly past the viewer, as if at the reader',
    palette: 'ink black #1E1A2B, tarnished gold #B48A3C, faded red #8E1F2C', silhouette: 'thin, two-pointed cap, long limbs', personality: 'mocking, restless, the first to sense the Quill; gestures are theatrical and pointing' },
  { id: 'godmother', name: 'The Godmother (Kmotra)', body: 'gowned', backHair: true,
    design: 'tall ageless fairy godmother, silver hair in a loose braid down the back, pale grey eyes, moth-grey gown embroidered with tiny contract-script in silver thread, a long silver sewing needle as a wand, a thimble ring',
    palette: 'moth grey #8B8892, silver #C9CDD3, thread white #EDEAE3', silhouette: 'tall, narrow, needle wand, trailing gown', personality: 'kind voice, cold bargain; still, precise gestures' },
  { id: 'ferryman', name: 'The Ferryman (Převozník)', body: 'gowned', backHair: false,
    design: 'tall hooded boatman in wet black oilcloth robes reaching the ground, only a lean bearded jaw visible under the hood, a long punting pole, a lantern with a blue flame, a string of old coins at the belt',
    palette: 'oil black #15171C, lantern blue #6FA8DC, coin bronze #9C7A3C', silhouette: 'tall hood, pole rising above the head, lantern', personality: 'patient, silent, inevitable; slow movements' },
  { id: 'forgotten', name: 'The Forgotten (Zapomenutá)', body: 'gowned', backHair: true,
    design: 'young woman whose face is an unwritten page: smooth pale parchment with faint pencil guidelines where features should be (no eyes, no mouth drawn), long ash-blonde hair, gown made of blank paper sheets with torn edges',
    palette: 'parchment #E9DCC0, pencil grey #8A8A8A, ash blonde #C9B79A', silhouette: 'slender, paper-layered skirt, long hair', personality: 'searching, gentle, uncanny; expressions read through head tilt and hands (face cells show pencil-line expressions)' },
  { id: 'archivist', name: 'The Archivist (Archivářka)', body: 'gowned', backHair: false,
    design: 'stern middle-aged archivist, grey hair in a tight bun, magnifying spectacles, dark blue high-collared gown with ink-stained cuffs, a ring of many keys at the waist, a ledger under the arm',
    palette: 'archive blue #2B3A5C, ink #1E1A2B, brass keys #B48A3C', silhouette: 'upright, bun, ledger and keys', personality: 'exact, guarded, protective of memories; small careful gestures' },
  { id: 'author', name: 'The Author (Autor)', body: 'trousered', backHair: false,
    design: 'the Narrator as the other characters see him: gaunt and very tall, hollow cheeks, dark hair streaked with grey, a long coat made of overlapping handwritten pages, ink dripping from the fingertips, a broken quill in one hand',
    palette: 'page cream #E9DCC0, ink #1E1A2B, gold thread #B48A3C', silhouette: 'very tall, coat of fluttering pages', personality: 'tired, guilty, grand; gestures are slow and heavy' },
];

/** Characters changed by the canon: full sheets (same format) so they can replace the base character at runtime. */
export const CAMPAIGN_VARIANT_SPECS: (CharacterSpec & { base: string })[] = [
  { id: 'hunter_beast', base: 'hunter', name: 'The Hunter turned beast (Lovec-šelma)', body: 'trousered', backHair: false,
    design: 'the Hunter (same costume, cap and rifle) after hatred changed him: coarse grey wolf fur creeping up his neck, jaw and the backs of his hands, amber wolf eyes, sharper teeth, a slight hunch',
    palette: 'olive #4F5B34, leather #8A5A32, wolf grey #5D5A57, amber #E8C547', silhouette: 'as the Hunter, hunched, fur ruff at the collar', personality: 'tormented, feral flashes of the man he was' },
  { id: 'redhood_adult', base: 'redhood', name: 'Little Red, ten years later (Karkulka dospělá)', body: 'gowned', backHair: true,
    design: 'Little Red as a young woman (about twenty-three): the same crimson hooded cape, now patched and faded, the chestnut braid longer, a calm sad face, a traveller\'s satchel instead of the basket',
    palette: 'faded crimson #8E2A30, linen #E9DCC0, chestnut #7A3B1C', silhouette: 'taller, cape and hood, braid, satchel', personality: 'calm, guarded, kind; gestures are measured' },
  { id: 'wolf_ghost', base: 'wolf', name: 'The Wolf as a ghost (Vlk-duch)', body: 'trousered', backHair: false,
    design: 'the Wolf exactly as designed (coat, waistcoat, tail) but translucent pale blue with a soft inner glow, fur dissolving into mist at the edges (the same ghost treatment as Phantom)',
    palette: 'ghost blue #A9C8EA, mist white #EEF4FB', silhouette: 'as the Wolf, edges fading', personality: 'lonely, quiet, without hunger' },
  { id: 'forgotten_face', base: 'forgotten', name: 'The Forgotten, remembered (Zapomenutá s tváří)', body: 'gowned', backHair: true,
    design: 'the Forgotten with her face finally drawn: the Narrator\'s lost past self — a young woman with dark eyes and a faint ink smudge on the cheek, the paper gown now written over with lines of handwriting',
    palette: 'parchment #E9DCC0, ink #1E1A2B, ash blonde #C9B79A', silhouette: 'as the Forgotten, written-over gown', personality: 'alive, sorrowful, resolute' },
];

export const CAMPAIGN_SCENE_SPECS: SceneSpec[] = [
  { id: 'royal_crypt', name: 'Royal Crypt', brief: 'vaulted crypt under the throne room, stone effigies of kings with crowns on stone pillows, iron candelabra, worn steps leading up', front: 'the corner of a carved sarcophagus in the bottom-left and a hanging chain in the top-right', light: 'cold torchlight from the left, deep shadows' },
  { id: 'thorn_maze', name: 'Thorn Maze', brief: 'tall hedge maze of black roses and long thorns at night, a moonlit gravel path leading to a small dry fountain', front: 'thorny rose branches reaching into the top corners and bottom-right', light: 'silver moonlight from the upper left' },
  { id: 'spindle_tower', name: 'Spindle Tower', brief: 'round tower room, a dusty spinning wheel with a sharp spindle, cobwebs, a canopy bed with a sleeping silhouette shape left empty, a narrow window', front: 'a cobwebbed beam across the top and a fallen spool in the bottom-left', light: 'a dusty shaft of light from the window on the left' },
  { id: 'river_lethe', name: 'River of Forgetting', brief: 'black still river in mist, a wooden ferry jetty, floating paper lanterns, the far shore lost in fog', front: 'tall reeds at both bottom corners', light: 'blue lantern glow, faint moon behind fog' },
  { id: 'archive', name: 'The Archive', brief: 'endless shelves of identical leather-bound tales receding into darkness, rolling ladders, a reading desk with an open ledger and a lamp', front: 'a stack of books in the bottom-right and a ladder edge on the left', light: 'warm lamp light in the centre fading to dark depth' },
  { id: 'blank_page', name: 'The Blank Page', brief: 'a landscape (village, trees, a road) drawn only in faint pencil on cream paper, parts half-erased, eraser crumbs on the ground', front: 'pencil-line grass in the bottom corners', light: 'flat, almost shadowless paper light' },
  { id: 'page_margin', name: 'The Margin', brief: 'the margin of a giant open book seen from inside: handwritten notes as hills, crossed-out lines as fences, a drop of ink as a black lake, the spine as a distant cliff', front: 'a curling page edge across the top and a giant quill tip in the bottom-left', light: 'one candle from the upper left' },
  { id: 'scriptorium', name: 'Scriptorium', brief: 'the Narrator\'s writing room inside the book: a heavy desk with quills and inkwells, scattered pages, the Grimoire itself open on a lectern, shelves of sealed tales', front: 'a candle stand on the left and a hanging page on the right', light: 'a single candle, warm and close' },
  { id: 'trial_hall', name: 'The Trial of Characters', brief: 'a court made of book pages: tiered benches of folded paper, a judge\'s seat that is an open book, gilded balustrades, empty places for a jury of characters', front: 'a gilded balustrade across the bottom', light: 'golden light from above' },
];

/** Campaign characters and canon variants (looked up lazily: defined after the classic specs). */
function campaignSpec(id: string): CharacterSpec | undefined {
  if (CHARACTERS.some((c) => c.id === id)) return undefined; // classic characters are resolved before these lists exist
  return CAMPAIGN_NEW_CHARACTER_SPECS.find((c) => c.id === id) ?? CAMPAIGN_VARIANT_SPECS.find((c) => c.id === id);
}
