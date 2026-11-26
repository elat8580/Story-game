/** Writes docs/graphics/ASSET_PROMPTS.md (the art team's work order). Usage: npx vite-node scripts/asset-prompts.ts */
import { writeFileSync } from 'node:fs';
import { CHARACTER_DESIGNS, fullManifest, RIGS } from '../src/art/manifest';

const all = fullManifest(CHARACTER_DESIGNS);
const groups = new Map<string, typeof all>();
for (const a of all) {
  const g = a.path.split('/').slice(0, 2).join('/');
  groups.set(g, [...(groups.get(g) ?? []), a]);
}
let md = `# Asset work order (generated — do not edit by hand)\n\n`;
md += `Total assets: **${all.length}** (${all.filter((a) => a.required).length} required). Format: WebP, sRGB, quality 85; transparent = alpha channel.\n`;
md += `Drop files into \`src/assets/art/<path>.webp\`; they are used automatically. Validate with \`npx vite-node scripts/validate-assets.ts\`.\n\n`;
md += `## Character rigs\n| id | scale | z | pivots (feet / neck / hands) |\n|---|---|---|---|\n`;
for (const r of RIGS) md += `| ${r.id} | ${r.scale} | ${r.zOrder} | ${r.pivots.feet} / ${r.pivots.neck} / ${r.pivots.handNear}, ${r.pivots.handFar} |\n`;
for (const [g, list] of groups) {
  md += `\n## ${g}\n| file | size | alpha | req. | prompt |\n|---|---|---|---|---|\n`;
  for (const a of list) md += `| \`${a.path}.webp\` | ${a.width}×${a.height} | ${a.transparent ? 'yes' : 'no'} | ${a.required ? '✓' : ''} | ${a.prompt.replace(/\|/g, '/')} |\n`;
}
writeFileSync('docs/graphics/ASSET_PROMPTS.md', md);
console.log(`wrote ${all.length} assets`);
