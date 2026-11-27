/**
 * Dev/test tool: writes a synthetic, VALID delivery (flat-coloured placeholder
 * shapes on the #FF00FF key) for one character, so the import → rig → render
 * pipeline can be exercised before real art exists. Never shipped.
 * Usage: npx vite-node scripts/fake-delivery.ts <id> <outDir>
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { FACE_CELLS, FACE_GRID, hasBackHair, layoutOf } from '../src/art/production';

const [id = 'adrian', out = 'tmp-delivery'] = process.argv.slice(2);
const dir = join(out, 'characters', id);
mkdirSync(dir, { recursive: true });

function canvas(w: number, h: number) {
  const png = new PNG({ width: w, height: h });
  for (let i = 0; i < png.data.length; i += 4) png.data.set([255, 0, 255, 255], i);
  return png;
}
function ellipse(png: PNG, cx: number, cy: number, rx: number, ry: number, rgb: [number, number, number]) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      if (x < 0 || y < 0 || x >= png.width || y >= png.height) continue;
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) png.data.set([...rgb, 255], (y * png.width + x) * 4);
    }
}
const colours: Record<string, [number, number, number]> = { torso: [47, 90, 166], upper_arm: [60, 100, 170], forearm: [70, 110, 180], thigh: [230, 220, 200], shin: [110, 70, 40], skirt_stand: [224, 122, 146], skirt_kneel: [224, 122, 146], skirt_flare: [224, 122, 146] };
const parts = canvas(1024, 1536);
for (const r of layoutOf(id)) {
  if (r.optional) continue;
  ellipse(parts, r.x + r.w / 2, r.y + r.h / 2, r.w / 2 - 24, r.h / 2 - 24, colours[r.name] ?? [241, 201, 165]);
}
writeFileSync(join(dir, `${id}_body_parts.png`), PNG.sync.write(parts));
const faces = canvas(1536, 1024);
FACE_CELLS.forEach((_, i) => {
  const cx = (i % FACE_GRID.cols) * FACE_GRID.cellW + FACE_GRID.cellW / 2;
  const cy = Math.floor(i / FACE_GRID.cols) * FACE_GRID.cellH + FACE_GRID.cellH / 2;
  ellipse(faces, cx, cy - 10, 110, 130, [241, 201, 165]);
  ellipse(faces, cx, cy + 128, 30, 22, [230, 190, 155]);
  ellipse(faces, cx + 30, cy - 30, 12, 12, [40, 30, 20]);
});
writeFileSync(join(dir, `${id}_faces.png`), PNG.sync.write(faces));
if (hasBackHair(id)) {
  const hair = canvas(1024, 1024);
  ellipse(hair, 512, 520, 300, 420, [192, 96, 42]);
  writeFileSync(join(dir, `${id}_hair_back.png`), PNG.sync.write(hair));
}
console.log(`fake delivery for ${id} written to ${dir}`);
