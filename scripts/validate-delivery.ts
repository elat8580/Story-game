/**
 * Validates delivered raster art in art-source/ against the production manifest.
 * Usage: npx vite-node scripts/validate-delivery.ts [--strict]
 * Exit code 1 on any error (missing required files only fail with --strict).
 */
import { packageEntries } from '../src/art/package';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { allCharacterDeliverables, CHROMA_KEY, FACE_GRID, s05Deliverables, type Deliverable, type Rect } from '../src/art/production';

const strict = process.argv.includes('--strict');
const selected = process.argv.find(a=>a.startsWith('--characters='))?.split('=')[1].split(',');
const key = [parseInt(CHROMA_KEY.slice(1, 3), 16), parseInt(CHROMA_KEY.slice(3, 5), 16), parseInt(CHROMA_KEY.slice(5, 7), 16)];
const errors: string[] = [];
const warnings: string[] = [];
const ok: string[] = [];

type Img = { w: number; h: number; data: Buffer; keyed: boolean };
const isOpaque = (img: Img, i: number) => {
  const a = img.data[i + 3];
  if (a <= 8) return false;
  if (img.keyed && Math.abs(img.data[i] - key[0]) < 24 && Math.abs(img.data[i + 1] - key[1]) < 24 && Math.abs(img.data[i + 2] - key[2]) < 24) return false;
  return true;
};

/** Opaque bounding box inside a rectangle. */
function bbox(img: Img, x0: number, y0: number, w: number, h: number) {
  let minX = Infinity, minY = Infinity, maxX = -1, maxY = -1, n = 0;
  for (let y = y0; y < y0 + h; y++)
    for (let x = x0; x < x0 + w; x++) {
      if (!isOpaque(img, (y * img.w + x) * 4)) continue;
      n++;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  return n ? { minX, minY, maxX, maxY, n } : null;
}

function checkRects(d: Deliverable, img: Img, rects: Rect[]) {
  const covered = new Uint8Array(img.w * img.h);
  for (const r of rects) {
    for (let y = r.y; y < r.y + r.h; y++) covered.fill(1, y * img.w + r.x, y * img.w + r.x + r.w);
    const b = bbox(img, r.x, r.y, r.w, r.h);
    if (!b) {
      (r.optional ? warnings : errors).push(`${d.file}: part "${r.name}" is empty`);
      continue;
    }
    const m = 4;
    if (b.minX < r.x + m || b.minY < r.y + m || b.maxX > r.x + r.w - 1 - m || b.maxY > r.y + r.h - 1 - m)
      errors.push(`${d.file}: part "${r.name}" touches its box edge (clipped?) bbox ${b.minX},${b.minY}–${b.maxX},${b.maxY}`);
  }
  let stray = 0;
  for (let i = 0; i < img.w * img.h; i++) if (!covered[i] && isOpaque(img, i * 4)) stray++;
  if (stray > 200) errors.push(`${d.file}: ${stray} painted pixels outside the part boxes`);
}

function checkFaces(d: Deliverable, img: Img) {
  const heights: number[] = [];
  for (let i = 0; i < FACE_GRID.cols * FACE_GRID.rows; i++) {
    const x = (i % FACE_GRID.cols) * FACE_GRID.cellW;
    const y = Math.floor(i / FACE_GRID.cols) * FACE_GRID.cellH;
    const b = bbox(img, x, y, FACE_GRID.cellW, FACE_GRID.cellH);
    if (!b) {
      errors.push(`${d.file}: face cell ${i + 1} is empty`);
      continue;
    }
    if (b.minX <= x + 2 || b.maxX >= x + FACE_GRID.cellW - 3 || b.minY <= y + 2 || b.maxY >= y + FACE_GRID.cellH - 3) errors.push(`${d.file}: face cell ${i + 1} touches the cell edge`);
    heights.push(b.maxY - b.minY);
  }
  if (heights.length > 1) {
    const avg = heights.reduce((a, b) => a + b, 0) / heights.length;
    heights.forEach((h, i) => Math.abs(h - avg) / avg > 0.12 && warnings.push(`${d.file}: face ${i + 1} height differs ${Math.round(((h - avg) / avg) * 100)} % from the average`));
  }
}

function validate(d: Deliverable, path: string) {
  const before = errors.length;
  validateInner(d, path);
  if (errors.length === before) ok.push(`${d.file}: ${d.width}×${d.height} ✓`);
}

function validateInner(d: Deliverable, path: string) {
  let png: PNG;
  try {
    png = PNG.sync.read(readFileSync(path));
  } catch (e) {
    errors.push(`${d.file}: not a readable PNG (${(e as Error).message})`);
    return;
  }
  if (png.width !== d.width || png.height !== d.height) {
    errors.push(`${d.file}: size ${png.width}×${png.height}, expected ${d.width}×${d.height}`);
    return;
  }
  const corner = (x: number, y: number) => png.data.subarray((y * png.width + x) * 4, (y * png.width + x) * 4 + 4);
  const corners = [corner(0, 0), corner(png.width - 1, 0), corner(0, png.height - 1), corner(png.width - 1, png.height - 1)];
  const alphaCorners = corners.every((c) => c[3] <= 8);
  const keyedCorners = corners.every((c) => Math.abs(c[0] - key[0]) < 24 && Math.abs(c[1] - key[1]) < 24 && Math.abs(c[2] - key[2]) < 24);
  if (d.transparent && !alphaCorners && !keyedCorners) errors.push(`${d.file}: background must be transparent (or flat ${CHROMA_KEY})`);
  if (!d.transparent && corners.some((c) => c[3] < 250)) errors.push(`${d.file}: must be opaque`);
  const img: Img = { w: png.width, h: png.height, data: png.data, keyed: !alphaCorners && keyedCorners };
  if (d.kind === 'body_parts' && Array.isArray(d.layout)) checkRects(d, img, d.layout);
  if (d.kind === 'faces') checkFaces(d, img);
  if (d.kind === 'scene_front') {
    const b = bbox(img, Math.round(img.w * 0.3), Math.round(img.h * 0.3), Math.round(img.w * 0.4), Math.round(img.h * 0.55));
    if (b && b.n > img.w * img.h * 0.01) warnings.push(`${d.file}: foreground paints into the character zone (${b.n} px)`);
  }
  if (img.keyed) warnings.push(`${d.file}: uses the ${CHROMA_KEY} key instead of alpha (will be keyed out on import)`);
}

// S05 scenes/items + all 30 characters; only S05 files are required with --strict.
const S05 = new Set(s05Deliverables().map((d) => d.file));
// Every file of the unified package (39 characters + 4 variants, all scenes, items, Grimoire UI) is known.
const D = [...new Map([...s05Deliverables(), ...allCharacterDeliverables(), ...packageEntries()].map((d) => [join(d.dir, d.file), d])).values()];
for (const d of D) {
  if(selected && !selected.includes(d.subject)) continue;
  const path = join(d.dir, d.file);
  if (!existsSync(path)) {
    if (selected || S05.has(d.file)) ((selected || d.shipped) && strict ? errors : warnings).push(`missing: ${path}`);
    continue;
  }
  validate(d, path);
}
// Unknown files in art-source
const known = new Set(D.map((d) => join(d.dir, d.file)));
const walk = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)])) : []);
for (const f of walk('art-source').filter(f=>!selected || selected.some(id=>f.startsWith(join('art-source','characters',id)+'/')))) if (f.endsWith('.png') && !known.has(f)) errors.push(`unknown file (check name/folder): ${f}`);

console.log(ok.join('\n') || 'no deliveries yet');
if (warnings.length) console.log('\nWARNINGS\n  ' + warnings.join('\n  '));
if (errors.length) console.log('\nERRORS\n  ' + errors.join('\n  '));
console.log(`\n${ok.length}/${D.length} files delivered and valid (S05 slice: ${S05.size}), ${errors.length} errors, ${warnings.length} warnings`);
if (errors.length) process.exitCode = 1;
