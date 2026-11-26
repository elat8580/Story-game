/** Checks raster assets against the manifest. Usage: npx vite-node scripts/validate-assets.ts */
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { CHARACTER_DESIGNS, fullManifest } from '../src/art/manifest';

const root = 'src/assets/art';
const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const present = walk(root).filter((f) => /\.(webp|png)$/.test(f)).map((f) => f.slice(root.length + 1).replace(/\.(webp|png)$/, ''));
const manifest = fullManifest(CHARACTER_DESIGNS);
const known = new Set(manifest.map((a) => a.path));
const unknown = present.filter((p) => !known.has(p));
const missingRequired = manifest.filter((a) => a.required && !present.includes(a.path));
console.log(`assets present: ${present.length} / ${manifest.length} (required missing: ${missingRequired.length})`);
if (unknown.length) {
  console.log('UNKNOWN files (not in manifest — check naming):\n  ' + unknown.join('\n  '));
  process.exitCode = 1;
}
