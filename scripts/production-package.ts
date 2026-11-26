/**
 * Builds the S05 art production package from src/art/production.ts.
 * Usage: npx vite-node scripts/production-package.ts
 * Output: docs/graphics/production/S05/ (templates + screenshots are added by scripts/production-templates.cjs)
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import {
  BODY_GOWNED,
  BODY_TROUSERED,
  CHROMA_KEY,
  EMOTION_ACTING,
  FACE_CELLS,
  FACE_GRID,
  FACE_PIVOTS,
  POSE_CATALOGUE,
  RIG_BONES,
  RIG_SPACE,
  S05_CHARACTERS,
  S05_COVERAGE,
  S05_ITEMS,
  S05_SCENES,
  SIZES,
  STYLE_PROMPT,
  productionEstimate,
  s05Deliverables,
  type Rect,
} from '../src/art/production';
import { POSES } from '../src/story/staging';

const OUT = 'docs/graphics/production/S05';
mkdirSync(OUT, { recursive: true });
const D = s05Deliverables();
const shipped = D.filter((d) => d.shipped);
const est = productionEstimate();

// ---------------------------------------------------------------- manifest JSON
const manifest = {
  package: 'Twisted Tales: Rewrite Destiny — S05 "Happily Ever After" vertical slice',
  version: 2,
  pipeline: 'modular cut-out rig (body parts + face sheet per character), layered environments, code-driven poses and lighting',
  imageSizes: SIZES,
  chromaKeyFallback: CHROMA_KEY,
  format: { deliver: 'PNG, sRGB, 8-bit RGBA (transparent) or RGB (opaque)', shipped: 'trimmed WebP q≈88 produced by the importer' },
  viewAngle: 'three-quarter view facing RIGHT for every character part and face; left-facing is produced by mirroring in code',
  rigSpace: RIG_SPACE,
  bones: RIG_BONES,
  bodyLayouts: { trousered: BODY_TROUSERED, gowned: BODY_GOWNED },
  faces: { grid: FACE_GRID, cells: FACE_CELLS, pivots: FACE_PIVOTS, acting: EMOTION_ACTING },
  poses: POSE_CATALOGUE,
  s05Coverage: S05_COVERAGE,
  characters: S05_CHARACTERS,
  scenes: S05_SCENES,
  items: S05_ITEMS,
  deliverables: D.map(({ prompt, ...d }) => ({ ...d, promptRef: `ASSET_PROMPTS.md#${d.file}`, prompt })),
  counts: { generations: D.length, shipped: shipped.length, referenceOnly: D.length - shipped.length },
};
writeFileSync(`${OUT}/MANIFEST_S05.json`, JSON.stringify(manifest, null, 2));

// ---------------------------------------------------------------- prompts
let p = `# ASSET_PROMPTS — S05 "Happily Ever After" (generated from src/art/production.ts)

Total generations: **${D.length}** (${shipped.length} shipped + ${D.length - shipped.length} reference model sheets).
Generate in this order: **model sheets → body parts → faces → hair → items → backgrounds → foregrounds.**
Always attach the listed reference images (model sheet, layout template) to keep the character consistent.

## Global style block (prepended to every prompt)
> ${STYLE_PROMPT}

## Rules for every image
- Exact canvas size as listed (ChatGPT sizes: 1024×1024, 1024×1536, 1536×1024).
- Transparent PNG where marked; if the tool cannot produce transparency, use a perfectly flat **${CHROMA_KEY}** background (no gradient, no shadow on it).
- Characters: **three-quarter view facing RIGHT** — always.
- No text, labels, numbers, frames, signatures or watermarks inside the image.
- Keep the same character proportions across all sheets (compare with the model sheet).

`;
for (const d of D) {
  p += `\n---\n\n## ${d.file}\n| target | size | background | shipped |\n|---|---|---|---|\n| \`${d.dir}/${d.file}\` | ${d.width}×${d.height} | ${d.transparent ? `transparent (fallback ${CHROMA_KEY})` : 'opaque'} | ${d.shipped ? 'yes' : 'reference only'} |\n\nAttach: ${
    d.kind === 'model_sheet'
      ? '—'
      : d.kind === 'body_parts'
        ? `\`${d.subject}_model_sheet.png\`, \`templates/${S05_CHARACTERS.find((c) => c.id === d.subject)!.body}_body_template.png\``
        : d.kind === 'faces'
          ? `\`${d.subject}_model_sheet.png\`, \`templates/faces_template.png\``
          : d.kind === 'hair_back'
            ? `\`${d.subject}_model_sheet.png\``
            : d.kind === 'scene_back'
              ? '`templates/scene_composition_guide.png`'
              : d.kind === 'scene_front'
                ? `\`${d.subject}_back.png\``
                : '—'
  }\n\n\`\`\`text\n${d.prompt}\n\`\`\`\n`;
}
writeFileSync(`${OUT}/ASSET_PROMPTS.md`, p);

// ---------------------------------------------------------------- rig spec
const rectTable = (rs: Rect[]) =>
  `| part | box (x, y, w, h) | bone | z | pivots (fractions of the trimmed part) | notes |\n|---|---|---|---|---|---|\n` +
  rs.map((r) => `| ${r.name}${r.optional ? ' *(optional)*' : ''} | ${r.x}, ${r.y}, ${r.w}, ${r.h} | ${r.bone} | ${r.z} | ${Object.entries(r.pivots).map(([k, v]) => `${k} (${v[0]}, ${v[1]})`).join('; ')} | ${r.note} |`).join('\n');
writeFileSync(
  `${OUT}/RIG_SPEC.md`,
  `# Rig specification (characters)

## View angle
Every part and every face is painted in **three-quarter view facing RIGHT**. The engine mirrors the whole character for left-facing
staging, so avoid asymmetric text or insignia. Far-side limbs reuse the same images, darkened by 15 % in code.

## Layers (back → front)
1. \`cape_back\` / \`hair_back\` (behind everything)
2. far arm (upper arm → forearm → hand), far leg (thigh → shin)
3. near leg (thigh → shin) — trousered characters
4. skirt (\`skirt_stand\` / \`skirt_kneel\` / \`skirt_flare\`) — gowned characters
5. torso (+ \`accessory\`)
6. head (face sheet cell for the current emotion; \`blink\` cell every 4–6 s)
7. near arm (upper arm → forearm → hand) + held item at the hand's \`grip\` pivot

## Assembled character space
${RIG_SPACE.width}×${RIG_SPACE.height} px, ground contact at (${RIG_SPACE.ground}), head height ≈ ${RIG_SPACE.headHeight} px (≈ 5.5 heads).

| bone | parent | anchor | note |
|---|---|---|---|
${RIG_BONES.map((b) => `| ${b.bone} | ${b.parent ?? '—'} | ${b.at.join(', ')} | ${b.note} |`).join('\n')}

## Pivots — how they are found
Parts do not need pixel-perfect placement. The importer:
1. cuts every box of the sheet,
2. trims it to the opaque bounding box (alpha > 8 or non-key colour),
3. places the pivots at the listed **fractions of the trimmed box** (e.g. an upper arm's shoulder at (0.5, 0.04) = top centre),
4. writes \`rig.json\` with every part's pivots, size and z-order; a dev calibration screen allows nudging a pivot if a painting needs it.

Therefore: **paint limbs straight down, keep every part fully inside its box, and keep the box free of anything else.**

## Body sheet — trousered (Adrian, Victor) · 1024×1536 · transparent
${rectTable(BODY_TROUSERED)}

## Body sheet — gowned (Rose, Eleanor) · 1024×1536 · transparent
${rectTable(BODY_GOWNED)}

## Faces sheet · 1536×1024 · transparent · grid ${FACE_GRID.cols}×${FACE_GRID.rows}, cells ${FACE_GRID.cellW}×${FACE_GRID.cellH}
Cell order (left→right, top→bottom): ${FACE_CELLS.join(', ')}.
Pivot: neck = bottom centre of the trimmed head (${FACE_PIVOTS.note}).

## Back hair (long hair only) · 1024×1024 · transparent
Pivot: crown = top centre of the trimmed layer; attached to the head bone, drawn behind the torso.

## Held items
Ring and bouquet are drawn at the \`grip\` pivot of \`hand_hold\`, scaled to the hand (ring ≈ 0.25 × hand height, bouquet ≈ 1.6 ×).
`,
);

// ---------------------------------------------------------------- emotions & poses
writeFileSync(
  `${OUT}/EMOTIONS_AND_POSES.md`,
  `# Emotions and contextual poses

## 11 emotions (+ blink) — one painted face each, per character
| cell | emotion | acting |
|---|---|---|
${FACE_CELLS.map((e, i) => `| ${i + 1} | ${e} | ${EMOTION_ACTING[e]} |`).join('\n')}

The body language of an emotion (lean, shoulders, head tilt, arms) is produced by the rig — the face only carries the face.

## ${POSES.length} contextual poses — rig data, no images
Poses are joint angles applied to the same parts, chosen by the story engine (\`src/story/staging.ts\`).
| pose | what the body does | special parts used |
|---|---|---|
${POSES.map((k) => `| ${k} | ${POSE_CATALOGUE[k].description} | ${POSE_CATALOGUE[k].needsPart?.join(', ') ?? '—'} |`).join('\n')}

## What S05 actually needs
An exhaustive search over all 1- and 2-panel stories of S05 (23 256 boards, \`scripts/s05-coverage.ts\`) found:
- poses: ${S05_COVERAGE.poses.join(', ')}
- emotions: ${S05_COVERAGE.emotions.join(', ')}
All 11 emotions are still produced (one sheet), so the characters are ready for the rest of the game.
`,
);

// ---------------------------------------------------------------- environments
writeFileSync(
  `${OUT}/ENVIRONMENTS.md`,
  `# Environments (S05)

## Layering
| layer | file | size | background | content |
|---|---|---|---|---|
| background | \`<scene>_back.png\` | 1024×1536 | opaque | sky, far scenery, architecture, floor — everything behind the characters |
| characters | (rig) | — | — | placed by the story engine on the stage, feet at 88–95 % of the height |
| foreground | \`<scene>_front.png\` | 1024×1536 | transparent | framing elements at the edges only (curtains, foliage, garlands); centre 60 % empty |
| lighting | (code) | — | — | mood light & colour grading: celebration (gold), romance (rose), ruined (cool, desaturated), storm, danger, peace |
| particles | (code) | — | — | petals, confetti, dust motes, rain, embers |

A separate **middle layer is not needed** in S05: characters never stand behind set pieces, and panels do not scroll (no parallax).
It can be added later per scene (\`<scene>_mid.png\`, transparent) if a scene needs occlusion.

## Composition rules (see templates/scene_composition_guide.png)
- One-point perspective, vanishing point at ≈ (50 %, 40 %).
- Floor / ground fills the lower ≈ 40 %.
- Character zone: feet 88–95 %, heads 30–40 % of the height — keep it uncluttered.
- Panels crop the painting to between 4:5 and 3:5 — keep important content inside the central 4:5 safe area (1024×1280).

## Scenes
${S05_SCENES.map((s) => `### ${s.name} (\`${s.id}\`)\n- background: ${s.brief}\n- foreground: ${s.front}\n- light: ${s.light}`).join('\n\n')}
`,
);

// ---------------------------------------------------------------- import & validation
writeFileSync(
  `${OUT}/IMPORT_AND_VALIDATION.md`,
  `# Import & validation

## Where to put delivered files
Raw deliveries go to the repository folder \`art-source/\` exactly as listed in MANIFEST_S05.json:
${D.map((d) => `- \`${d.dir}/${d.file}\` — ${d.width}×${d.height}, ${d.transparent ? 'transparent' : 'opaque'}${d.shipped ? '' : ' (reference only)'}`).join('\n')}

## Validation (automatic)
\`npx vite-node scripts/validate-delivery.ts\` checks every delivered file:
1. file name and folder match the manifest (unknown files are reported);
2. PNG format, exact pixel size;
3. transparent files really have alpha (or a flat ${CHROMA_KEY} key, which the importer removes);
4. opaque files have no transparency;
5. parts sheets: every required box contains a part, the part does not touch the box edge (≥ 4 px margin), nothing is painted between boxes;
6. faces sheet: all 12 cells filled, heads of similar size (± 12 %), the neck is the lowest point of each head;
7. reports missing required deliverables.

## Import (runs after validation)
1. Key out ${CHROMA_KEY} if used; premultiply edges to avoid fringes.
2. Slice sheets into parts/faces, trim to the opaque box, compute pivots → \`src/assets/art/characters/<id>/rig.json\`.
3. Export trimmed WebP (q≈88) to \`src/assets/art/...\`; scenes are resized to 1024×1536 WebP; items to 512×512.
4. The game picks up the files automatically (\`src/art/registry.ts\`); characters switch from the interim vector rig to the raster rig
   with the same poses and staging; nothing in the story engine changes.
5. Performance budget (S05): ≤ 6 MB total WebP; characters render as transformed <img> layers (GPU-composited); target 60 fps (measured).

## Acceptance checklist per character
- [ ] silhouette and costume match the model sheet in every part
- [ ] parts line up at the joints in stand, kneel_propose, embrace and dance (checked in the dev art sheet)
- [ ] all 12 faces read correctly at panel size (≈ 60 px head height)
- [ ] colours consistent between body and faces
`,
);

// ---------------------------------------------------------------- analysis (Czech, for the producer)
writeFileSync(
  `${OUT}/MODULAR_ANALYSIS.md`,
  `# Analýza: je nutných 160 / 1 487 samostatných obrázků?

**Ne.** Původní manifest počítal s jedním malovaným obrázkem pro každou pózu (24) a každou emoci (11) každé postavy a se třemi
vrstvami + sedmi světelnými variantami každé scény. Schválený technický směr (rig, režie, oddělení grafiky od enginu) umožňuje
generovat **díly, ne výsledné kombinace**.

## Doporučený systém
| oblast | rozhodnutí | důvod |
|---|---|---|
| Samostatné části těla | **ANO** — 1 list dílů na postavu (trup, paže, předloktí, 4 ruce, stehno, holeň / 3 sukně) | pózy vznikají rotací dílů v kódu → 24 póz = 0 obrázků |
| Sdílený animační rig | **ANO** — jedna kostra (\`RIG_BONES\`) a jedna knihovna póz pro všechny humanoidy | nové postavy nepotřebují nové animace |
| Skeletální animace | **ANO, jako cut-out (2D kosti + rotace dílů)**; mesh deformace (Spine) zatím ne | stačí pro naše pózy; mesh by vyžadoval ruční rigging v nástroji a licenci |
| Vyměnitelné výrazy obličeje | **ANO** — celá hlava na emoci (12 buněk v 1 listu) | generátor maluje celé obličeje konzistentněji než samostatné oči/ústa |
| Vyměnitelné oči a ústa zvlášť | **NE (zatím)** | u generovaných obrázků hrozí nesoulad stylu a posunutí; hra nemá mluvený dialog (lip-sync); mrkání řeší buňka \`blink\` |
| Sprite atlasy | **ANO** — dodávky jsou listy (atlasy); importér je rozřeže, ořízne a uloží jako WebP | 1 generace = 10–12 použitelných dílů |
| Opakovaně použitelné kontextové pózy | **ANO** — 24 póz je data, sdílená všemi postavami | žádné obrázky na pózu |
| Vrstvená prostředí | **ANO, 2 vrstvy** (pozadí + popředí); střední vrstva jen tam, kde je potřeba zákryt | postavy nestojí za kulisami, panely nescrollují |
| Dynamické osvětlení | **ANO** — nálady (svatba, zmar, kletba…) řeší kód, ne obrázky | 7 nálad × 40 scén = 0 obrázků |

## Počty
| | původní plán | modulární systém |
|---|---|---|
| S05 vertical slice | 160 souborů | **${shipped.length} použitých souborů + ${D.length - shipped.length} referenční model sheety = ${D.length} generací** |
| celá hra (30 postav, 40 scén, 7 předmětů) | ${est.oldTotal} souborů | **≈ ${est.modularShipped} souborů (≈ ${est.modularGenerations} generací vč. model sheetů)** |

Úspora ≈ ${Math.round((1 - est.modularGenerations / est.oldTotal) * 100)} % generací při zachování všech 24 póz × 11 emocí (= 264 kombinací na postavu, 7 920 pro celou hru).

## Rizika a jak je řešíme
- **Konzistence postavy mezi listy** → vždy přikládat model sheet; validátor porovnává velikosti hlav; akceptační kontrola v dev přehledu póz.
- **Spoje kloubů** → kulaté „čepičky“ na koncích dílů, překryv dílů, rukávy přes lokty; kalibrace pivotů v \`rig.json\`.
- **Průhlednost** → když nástroj nevytvoří alfa kanál, plochá barva ${CHROMA_KEY} a odklíčování v importéru.
- **Nehumanoidní postavy** (drak Ember, vlkodlak Fenrir, Netvor, okřídlení) → vlastní listy dílů (křídla, ocas, hlava zvířete); v odhadu je rezerva pro 4 takové postavy.
- **Kvalita v malém** → obličeje se kontrolují při výšce hlavy ≈ 60 px (velikost v panelu na telefonu).

## Doporučený postup
1. Model sheet jedné postavy (Adrian) → schválení vzhledu.
2. Jeho list dílů + list obličejů → import, kontrola spojů a emocí ve hře.
3. Teprve potom ostatní tři postavy, scény a předměty S05.
`,
);

// ---------------------------------------------------------------- art bible (copy + production rules)
const bible = readFileSync('docs/graphics/ART_BIBLE.md', 'utf8');
writeFileSync(`${OUT}/ART_BIBLE.md`, bible);

// ---------------------------------------------------------------- README
writeFileSync(
  `${OUT}/README.md`,
  `# Twisted Tales: Rewrite Destiny — produkční balíček grafiky pro S05 „Happily Ever After"

## Pro koho
Pro generování rastrových assetů v ChatGPT (nástroj pro generování obrázků) a pro jejich následnou integraci do hry.

## Obsah
| soubor | k čemu |
|---|---|
| \`MANIFEST_S05.json\` | strojově čitelný manifest: všech ${D.length} dodávek, rozměry, průhlednost, názvy, cílové složky, obdélníky dílů, pivoty, kosti rigu, emoce, pózy, scény, prompty |
| \`ASSET_PROMPTS.md\` | přesné prompty v pořadí generování + co k nim přiložit |
| \`ART_BIBLE.md\` | výtvarná pravidla celé hry (palety, světlo, proporce, typografie, design sheety 30 postav) |
| \`RIG_SPEC.md\` | rozdělení postav na animační vrstvy, úhel pohledu, kosti, kotevní souřadnice, pivoty, pořadí vykreslení |
| \`EMOTIONS_AND_POSES.md\` | 11 emocí (+ mrknutí) s popisem herectví, 24 kontextových póz, co S05 skutečně potřebuje |
| \`ENVIRONMENTS.md\` | rozdělení prostředí na vrstvy, kompoziční pravidla, popisy 4 scén |
| \`IMPORT_AND_VALIDATION.md\` | kam soubory uložit, automatická validace, import, akceptační kontrola |
| \`MODULAR_ANALYSIS.md\` | analýza: proč ${D.length} generací místo 160 (a ≈ ${est.modularGenerations} místo ${est.oldTotal} pro celou hru) |
| \`templates/\` | rozvržení listů (díly těla, obličeje) a kompoziční průvodce scény — přikládat k promptům |
| \`screenshots/\` | aktuální S05 v běžící hře (interní vektorová grafika — **jen orientačně, ne jako styl**) |

## Jak postupovat v ChatGPT
1. Do konverzace vložte \`README.md\`, \`ART_BIBLE.md\` a \`ASSET_PROMPTS.md\` jako kontext.
2. Generujte po jednom souboru v pořadí z \`ASSET_PROMPTS.md\`; vždy přiložte uvedené reference (model sheet, šablona).
3. Stáhněte PNG v přesném rozměru, pojmenujte přesně podle manifestu.
4. Nahrajte do repozitáře do \`art-source/...\` (cesty v manifestu) a dejte vědět — spustím validaci, import a nasazení do hry.

## Pro ChatGPT (English)
You are producing game-ready raster assets. Follow ART_BIBLE.md for style, RIG_SPEC.md and the templates for layout,
and the prompts in ASSET_PROMPTS.md verbatim (adapt only if the tool refuses a size). Characters are always in three-quarter
view facing RIGHT. Deliver PNG at the exact size; transparent where required (fallback: flat ${CHROMA_KEY}). Never add text.
Start with \`adrian_model_sheet.png\` and wait for approval before producing the other files.
`,
);
console.log(`package written to ${OUT}: ${D.length} deliverables (${shipped.length} shipped); full game ≈ ${est.modularGenerations} vs ${est.oldTotal}`);
