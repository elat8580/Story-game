/**
 * Unified art production package for the whole game structure (Grimoire of Fate + Classic Tales).
 * Usage: npx vite-node scripts/grimoire-package.ts
 * Output: docs/graphics/production/GRIMOIRE/ and docs/graphics/production/TwistedTales_Grimoire_ArtProductionPackage.zip
 */
import { execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { DELIVERED, P0_CHARACTERS, P0_SCENES, packageEntries, type Entry, type Prio } from '../src/art/package';

const OUT = 'docs/graphics/production/GRIMOIRE';
const ZIP = 'docs/graphics/production/TwistedTales_Grimoire_ArtProductionPackage.zip';
const entries = packageEntries();

// ----------------------------------------------------------------------------- write
if (existsSync(OUT)) rmSync(OUT, { recursive: true });
for (const p of ['P0', 'P1', 'P2']) mkdirSync(`${OUT}/${p}`, { recursive: true });
const count = (p: Prio) => entries.filter((e) => e.priority === p);
const byGroup = (list: Entry[]) => [...new Set(list.map((e) => e.group))].map((g) => [g, list.filter((e) => e.group === g)] as const);
for (const p of ['P0', 'P1', 'P2'] as Prio[]) {
  const list = count(p);
  let md = `# ${p} — asset prompts (${list.length} files)\n\n${p === 'P0' ? 'Needed to finish the Wolf cycle and run the playtest.' : p === 'P1' ? 'Needed for the 10-cycle main campaign.' : 'Supplementary art and visual improvements (Classic-only scenes/items, loops).'}\n`;
  for (const [g, xs] of byGroup(list)) {
    md += `\n## ${g}\n`;
    for (const e of xs)
      md += `\n### ${e.dir}/${e.file} — ${e.width}×${e.height}${e.transparent ? ', transparent' : ''}${e.status === 'delivered' ? ' — **DELIVERED, keep**' : ''}\n\n\`\`\`\n${e.prompt}\n\`\`\`\n`;
  }
  writeFileSync(`${OUT}/${p}/ASSET_PROMPTS.md`, md);
}
writeFileSync(`${OUT}/MANIFEST.json`, JSON.stringify({ package: 'Twisted Tales: Rewrite Destiny — Grimoire of Fate + Classic Tales', version: 3, formatUnchanged: true, delivered: DELIVERED, totals: { P0: count('P0').length, P1: count('P1').length, P2: count('P2').length }, entries: entries.map(({ prompt: _p, ...e }) => e) }, null, 2));
writeFileSync(`${OUT}/CHECKLIST.csv`, ['priority,group,subject,file,dir,width,height,transparent,status', ...entries.map((e) => [e.priority, e.group, e.subject, e.file, e.dir, e.width, e.height, e.transparent, e.status].join(','))].join('\n') + '\n');
const chars = [...new Set(entries.filter((e) => e.kind === 'faces').map((e) => e.subject))];
writeFileSync(
  `${OUT}/README.md`,
  `# Twisted Tales: Rewrite Destiny — unified art production package (v3)

Covers the whole game: **Grimoire of Fate** (main campaign, 10 cycles; cycle 1 *Wolf* is playable) and **Classic Tales**.

**The technical format is unchanged** (S05 / v2): already delivered assets stay valid — do not redo them.
- Character: \`<id>_model_sheet.png\` (1536×1024, reference), \`<id>_body_parts.png\` (1024×1536, transparent, layout
  \`templates/<trousered|gowned>_body_template.png\`), \`<id>_faces.png\` (1536×1024, 4×3 cells of 384×341, 11 emotions + blink,
  \`templates/faces_template.png\`), \`<id>_hair_back.png\` (1024×1024) for long hair.
- Scene: \`<id>_back.png\` and \`<id>_front.png\`, 1024×1536 portrait (\`templates/scene_composition_guide.png\`).
- Item: \`<id>.png\` 1024×1024 transparent. UI / effects: transparent PNG, animation strips are one row of equal frames.
- Transparency or a perfectly flat chroma key \`#FF00FF\`. Files go to the \`dir\` given for each entry (\`art-source/...\`),
  then \`npx vite-node scripts/validate-delivery.ts\` and \`npm run art:import\`.

## Priorities
| Priority | Files | Meaning |
|---|---|---|
| **P0** | ${count('P0').length} | needed to finish the Wolf cycle and run the playtest |
| **P1** | ${count('P1').length} | needed for the 10-cycle main campaign |
| **P2** | ${count('P2').length} | supplementary art and visual improvements |

Characters: ${chars.length} (39 planned characters + 4 canon variants). Already delivered (keep): ${DELIVERED.join(', ')}.
P0 characters: ${P0_CHARACTERS.join(', ')}. P0 scenes: ${P0_SCENES.join(', ')}.

## Contents
- \`P0/ASSET_PROMPTS.md\`, \`P1/ASSET_PROMPTS.md\`, \`P2/ASSET_PROMPTS.md\` — one ready-to-use prompt per file
- \`MANIFEST.json\` — every file with size, folder, priority, status · \`CHECKLIST.csv\` — the same as a spreadsheet
- \`templates/\` — body, face and scene layout templates and the rig skeleton (unchanged from S05)
- \`ART_BIBLE.md\`, \`RIG_SPEC.md\` — style and rig rules (the Grimoire section of the art bible is new)
- \`PRODUCTION_MANIFEST.md\` — the overview by category, \`GRIMOIRE_CAMPAIGN_DESIGN.md\` — where every asset is used
`,
);
// Shared references
mkdirSync(`${OUT}/templates`, { recursive: true });
execSync(`unzip -o -j -q docs/graphics/production/TwistedTales_S05_ArtProductionPackage.zip 'S05/templates/*' -d ${OUT}/templates`);
cpSync('docs/graphics/ART_BIBLE.md', `${OUT}/ART_BIBLE.md`);
cpSync('docs/graphics/production/S05/RIG_SPEC.md', `${OUT}/RIG_SPEC.md`);
cpSync('docs/graphics/PRODUCTION_MANIFEST.md', `${OUT}/PRODUCTION_MANIFEST.md`);
cpSync('GRIMOIRE_CAMPAIGN_DESIGN.md', `${OUT}/GRIMOIRE_CAMPAIGN_DESIGN.md`);
if (existsSync(ZIP)) rmSync(ZIP);
execSync(`cd docs/graphics/production && zip -q -r ${ZIP.split('/').pop()} GRIMOIRE`);
console.log(`P0 ${count('P0').length} · P1 ${count('P1').length} · P2 ${count('P2').length} files · ${chars.length} characters · zip ${ZIP}`);
