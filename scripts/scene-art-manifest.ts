/**
 * Scene art brief + machine manifest for the art team (Work), generated from src/data/locations.ts.
 * Usage: npx vite-node scripts/scene-art-manifest.ts
 * Output: docs/graphics/scenes/scene-art-manifest.json, docs/graphics/scenes/SCENE_ART_BRIEF.md
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { LATER_LOCATIONS, LOCATIONS, WOLF_MAP, type LocationSpec } from '../src/data/locations';
import { STYLE_PROMPT } from '../src/art/production';

const OUT = 'docs/graphics/scenes';
mkdirSync(OUT, { recursive: true });
const all = [...LOCATIONS, ...LATER_LOCATIONS];
const delivered = (id: string, part: string) => existsSync(`src/assets/art/scenes/${id}/${part}.webp`);
const files = (l: LocationSpec) => [
  { layer: 'back', deliver: `art-source/scenes/${l.id}/${l.id}_back.png`, ingame: `src/assets/art/scenes/${l.id}/back.webp`, width: 1024, height: 1536, transparent: false, required: true, delivered: delivered(l.id, 'back') },
  { layer: 'front', deliver: `art-source/scenes/${l.id}/${l.id}_front.png`, ingame: `src/assets/art/scenes/${l.id}/front.webp`, width: 1024, height: 1536, transparent: true, required: false, delivered: delivered(l.id, 'front') },
];
const promptBack = (l: LocationSpec) =>
  `${STYLE_PROMPT}\n\nGAME ENVIRONMENT BACKGROUND, portrait 1024×1536, NO characters, NO people.\n${l.name.en}: ${l.composition}.\nLighting: ${l.light}.\nComposition: one-point perspective, vanishing point slightly above the centre; the ground fills the lower 40 %; characters are added later (${l.actorZone}). Do NOT paint the foreground framing (${l.front}) — separate layer.`;
const promptFront = (l: LocationSpec) =>
  `${STYLE_PROMPT}\n\nFOREGROUND FRAMING LAYER, TRANSPARENT background (fallback: flat #FF00FF), 1024×1536. Same scene, palette and light as "${l.id}_back.png" (attach it).\nOnly: ${l.front}. The centre 60 % of the width must stay EMPTY.`;

const manifest = {
  format: 'twisted-tales-scene-art',
  version: 1,
  renderer: {
    layers: 'back (opaque) + optional front (transparent); in-game WebP produced by `npm run art:import`',
    size: '1024×1536 portrait', delivery: 'PNG, sRGB; front layer transparent or flat #FF00FF',
    fallback: 'until a file is delivered the game shows the vector backdrop of the same place (see `fallback`)',
    loading: 'scene images are fetched only when a panel shows that place (not at the main menu, not precached)',
  },
  wolfMap: WOLF_MAP,
  locations: all.map((l) => ({
    id: l.id,
    name: l.name,
    chapter: l.chapter,
    priority: l.priority,
    neededNow: l.priority === 'P0',
    implementedInEngine: l.implemented,
    visit: l.visit,
    interactions: l.interactions,
    composition: l.composition,
    foreground: l.front,
    light: l.light,
    actorZone: l.actorZone,
    files: files(l),
    prompts: { back: promptBack(l), front: promptFront(l) },
  })),
};
writeFileSync(`${OUT}/scene-art-manifest.json`, JSON.stringify(manifest, null, 2) + '\n');

const row = (l: LocationSpec) => `| \`${l.id}\` | ${l.name.cs} / ${l.name.en} | ${l.chapter} | **${l.priority}** | ${l.visit} | \`${l.id}_back.png\`${'' } + \`${l.id}_front.png\` |`;
const p0 = LOCATIONS.filter((l) => l.priority === 'P0');
let md = `# Scene art brief — Twisted Tales: Rewrite Destiny

**For Work.** Generated from \`src/data/locations.ts\` (the same data the engine uses). Machine version: \`scene-art-manifest.json\`.

## Format (unchanged, as the renderer reads it)
- Background \`art-source/scenes/<id>/<id>_back.png\`, **1024×1536 portrait**, opaque.
- Foreground \`art-source/scenes/<id>/<id>_front.png\`, 1024×1536, transparent (or flat \`#FF00FF\`); the centre 60 % stays empty.
- Characters stand with their feet at 88–95 % of the height, heads around 30–40 %; keep that zone readable.
- Import: \`npx vite-node scripts/validate-delivery.ts\`, then \`npm run art:import\` → \`src/assets/art/scenes/<id>/back.webp\`, \`front.webp\`.
- Missing file = the game shows its vector backdrop; nothing breaks. Scene images load only when a panel shows the place.

## Needed now — Wolf cycle (P0, ${p0.length} places)
The story, not the player, decides where a panel happens: the scene card is where the characters try to go.
One panel is one step along a path; paths can need someone who **knows the way**, a **guide** or a **tracker**.

\`\`\`
tavern — village — forest edge — deep woods ──(knows the way)──► cottage
                                   │   ▲  └──(nobody knows it)──► thicket ──(guide)──► deep woods
                                   └──(tracker)──► wolves' den
\`\`\`

| Id | Name CZ / EN | Cycle | Prio | How the story gets there | Files |
|---|---|---|---|---|---|
${p0.map(row).join('\n')}

### Per place
${p0.map((l) => `#### ${l.name.cs} — \`${l.id}\`\n- **Story:** ${l.visit}\n- **What it changes:** ${l.interactions}\n- **Composition:** ${l.composition}\n- **Foreground:** ${l.front}\n- **Light:** ${l.light}\n- **Characters:** ${l.actorZone}\n- **Status:** ${delivered(l.id, 'back') ? 'delivered' : 'to do'}${l.implemented ? '' : ' (new place — the vector fallback reuses a related backdrop until delivered)'}`).join('\n\n')}

## Later chapters (P1 — designed cycles, not implemented yet)
| Id | Name CZ / EN | Cycle | Prio | Story | Files |
|---|---|---|---|---|---|
${LATER_LOCATIONS.map(row).join('\n')}

Prompts for every file: \`scene-art-manifest.json\` → \`locations[].prompts\`.
`;
writeFileSync(`${OUT}/SCENE_ART_BRIEF.md`, md);
console.log(`${all.length} locations (${p0.length} P0) → ${OUT}`);
