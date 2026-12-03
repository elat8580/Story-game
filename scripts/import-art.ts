import { extensionLayoutOf } from '../src/art/specialRigs';
/**
 * Raster asset importer: turns validated deliveries in art-source/ into
 * game-ready, trimmed WebP layers plus a rig description.
 *
 *   characters/<id>/<id>_body_parts.png → assets/art/characters/<id>/parts/<part>.webp
 *   characters/<id>/<id>_faces.png      → assets/art/characters/<id>/faces/<emotion>.webp
 *   characters/<id>/<id>_hair_back.png  → assets/art/characters/<id>/parts/hair_back.webp
 *   scenes/<id>/<id>_back|front.png     → assets/art/scenes/<id>/back|front.webp
 *   items/<id>.png                      → assets/art/items/<id>.webp
 *   + assets/art/characters/<id>/rig.json (pivots in each layer's own pixels; calibration preserved)
 *
 * Steps per layer: key out the #FF00FF fallback background, crop the part's box,
 * trim to the opaque bounding box (+ padding), compute pivots from the layout's
 * fractions (faces: the lowest opaque point = neck), encode WebP.
 *
 * Usage: npx vite-node scripts/import-art.ts [--src=art-source] [--out=src/assets/art] [id …]
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import sharp from 'sharp';
import { CHROMA_KEY, FACE_CELLS, FACE_GRID, hasBackHair, layoutOf, bodyOf, type Rect } from '../src/art/production';
import type { RasterRig } from '../src/art/raster/rig';

const arg = (k: string, d: string) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3) ?? d;
const SRC = arg('src', 'art-source');
const OUT = arg('out', 'src/assets/art');
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const PAD = 4;
const KEY = [1, 3, 5].map((i) => parseInt(CHROMA_KEY.slice(i, i + 2), 16));

interface Img { w: number; h: number; data: Buffer }

function load(path: string): Img {
  const png = PNG.sync.read(readFileSync(path));
  const img = { w: png.width, h: png.height, data: png.data };
  const c = (x: number, y: number) => img.data.subarray((y * img.w + x) * 4, (y * img.w + x) * 4 + 4);
  const keyed = [c(0, 0), c(img.w - 1, 0), c(0, img.h - 1), c(img.w - 1, img.h - 1)].every((p) => p[3] > 200 && KEY.every((k, i) => Math.abs(p[i] - k) < 40));
  if (keyed) {
    for (let i = 0; i < img.data.length; i += 4) {
      const d = Math.max(...KEY.map((k, j) => Math.abs(img.data[i + j] - k)));
      if (d < 40) img.data[i + 3] = 0;
      else if (d < 90) {
        // soft edge + despill: fade alpha, pull magenta out of the fringe
        img.data[i + 3] = Math.round((img.data[i + 3] * (d - 40)) / 50);
        const g = img.data[i + 1];
        img.data[i] = Math.min(img.data[i], g + 40);
        img.data[i + 2] = Math.min(img.data[i + 2], g + 40);
      }
    }
  }
  return img;
}

/** Opaque bounding box inside a region (alpha > 8). */
function bbox(img: Img, x0: number, y0: number, w: number, h: number) {
  let minX = Infinity, minY = Infinity, maxX = -1, maxY = -1;
  for (let y = y0; y < y0 + h; y++)
    for (let x = x0; x < x0 + w; x++)
      if (img.data[(y * img.w + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
  return maxX < 0 ? null : { minX, minY, maxX, maxY };
}

/** Crop a padded region into a new RGBA buffer. */
function crop(img: Img, x0: number, y0: number, w: number, h: number): Img {
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const sx = x0 + x;
      const sy = y0 + y;
      if (sx < 0 || sy < 0 || sx >= img.w || sy >= img.h) continue;
      img.data.copy(out, (y * w + x) * 4, (sy * img.w + sx) * 4, (sy * img.w + sx) * 4 + 4);
    }
  return { w, h, data: out };
}

async function writeWebp(img: Img, path: string) {
  mkdirSync(join(path, '..'), { recursive: true });
  await sharp(img.data, { raw: { width: img.w, height: img.h, channels: 4 } }).webp({ quality: 88, alphaQuality: 95, effort: 5 }).toFile(path);
}

/** Trim a region and return the trimmed layer and its origin. */
function trimmed(img: Img, x0: number, y0: number, w: number, h: number) {
  const b = bbox(img, x0, y0, w, h);
  if (!b) return null;
  const ox = Math.max(x0, b.minX - PAD);
  const oy = Math.max(y0, b.minY - PAD);
  const cw = Math.min(x0 + w, b.maxX + PAD + 1) - ox;
  const ch = Math.min(y0 + h, b.maxY + PAD + 1) - oy;
  return { layer: crop(img, ox, oy, cw, ch), b: { ...b, ox, oy } };
}

const log: string[] = [];

async function importCharacter(id: string) {
  const dir = join(SRC, 'characters', id);
  const partsPath = join(dir, `${id}_body_parts.png`);
  const facesPath = join(dir, `${id}_faces.png`);
  if (!existsSync(partsPath) || !existsSync(facesPath)) return;
  const out = join(OUT, 'characters', id);
  const prevPath = join(out, 'rig.json');
  const prev: RasterRig | null = existsSync(prevPath) ? JSON.parse(readFileSync(prevPath, 'utf8')) : null;
  const rig: RasterRig = { id, body: bodyOf(id), parts: {}, faces: {}, calibration: prev?.calibration ?? { scale: 1, head: { scale: 1, dx: 0, dy: 0 }, parts: {} } };

  const extension = extensionLayoutOf(id);
  const extensionPath = join(dir, `${id}_extensions.png`);
  if(extension.length && !existsSync(extensionPath)) {log.push(`✗ ${id}: required extensions sheet missing`);return;}
  const sheets = [{path:partsPath,layout:layoutOf(id)}, ...(extension.length ? [{path:extensionPath,layout:extension}] : [])];
  for(const entry of sheets) {
  const sheet = load(entry.path);
  if(sheet.w!==1024 || sheet.h!==1536) {log.push(`✗ ${id}: invalid sheet size ${entry.path}`);return;}
  for (const r of entry.layout as Rect[]) {
    const t = trimmed(sheet, r.x, r.y, r.w, r.h);
    if (!t) {
      if (!r.optional) log.push(`✗ ${id}: part ${r.name} is empty`);
      continue;
    }
    const { b, layer } = t;
    const bw = b.maxX - b.minX + 1;
    const bh = b.maxY - b.minY + 1;
    const pivots: Record<string, [number, number]> = {};
    for (const [k, [fx, fy]] of Object.entries(r.pivots)) pivots[k] = [Math.round(b.minX - b.ox + fx * bw), Math.round(b.minY - b.oy + fy * bh)];
    await writeWebp(layer, join(out, 'parts', `${r.name}.webp`));
    rig.parts[r.name] = { file: `parts/${r.name}.webp`, w: layer.w, h: layer.h, pivots, z: r.z };
  }

  }
  const faces = load(facesPath);
  if(faces.w!==1536 || faces.h!==1024) {log.push(`✗ ${id}: invalid faces size`);return;}
  for (let i = 0; i < FACE_CELLS.length; i++) {
    const x0 = (i % FACE_GRID.cols) * FACE_GRID.cellW;
    const y0 = Math.floor(i / FACE_GRID.cols) * FACE_GRID.cellH;
    const t = trimmed(faces, x0, y0, FACE_GRID.cellW, FACE_GRID.cellH);
    if (!t) {
      log.push(`✗ ${id}: face ${FACE_CELLS[i]} is empty`);
      continue;
    }
    // Neck = centre of the lowest opaque row (the neck stub).
    let sx = 0, n = 0;
    for (let x = t.b.minX; x <= t.b.maxX; x++)
      if (faces.data[(t.b.maxY * faces.w + x) * 4 + 3] > 8) {
        sx += x;
        n++;
      }
    const neck: [number, number] = [Math.round(sx / Math.max(n, 1) - t.b.ox), t.b.maxY - t.b.oy];
    await writeWebp(t.layer, join(out, 'faces', `${FACE_CELLS[i]}.webp`));
    rig.faces[FACE_CELLS[i]] = { file: `faces/${FACE_CELLS[i]}.webp`, w: t.layer.w, h: t.layer.h, neck };
  }

  const hairPath = join(dir, `${id}_hair_back.png`);
  if (hasBackHair(id) && existsSync(hairPath)) {
    const hair = load(hairPath);
    const t = trimmed(hair, 0, 0, hair.w, hair.h);
    if (t) {
      const crown: [number, number] = [Math.round((t.b.minX + t.b.maxX) / 2 - t.b.ox), t.b.minY - t.b.oy];
      await writeWebp(t.layer, join(out, 'parts', 'hair_back.webp'));
      rig.parts.hair_back = { file: 'parts/hair_back.webp', w: t.layer.w, h: t.layer.h, pivots: { crown }, z: 5 };
    }
  }
  if(log.some(l=>l.startsWith(`✗ ${id}:`))) return;
  writeFileSync(prevPath, JSON.stringify(rig, null, 2) + '\n');
  log.push(`✓ ${id}: ${Object.keys(rig.parts).length} parts, ${Object.keys(rig.faces).length} faces`);
}

async function importFlat(src: string, dst: string, opaque: boolean) {
  if (!existsSync(src)) return;
  const img = load(src);
  if (opaque) for (let i = 3; i < img.data.length; i += 4) img.data[i] = 255;
  await writeWebp(img, dst);
  log.push(`✓ ${dst}`);
}

const list = (d: string) => (existsSync(d) ? readdirSync(d) : []);
for (const id of list(join(SRC, 'characters'))) if (!only.length || only.includes(id)) await importCharacter(id);
for (const id of list(join(SRC, 'scenes'))) {
  if (only.length && !only.includes(id)) continue;
  await importFlat(join(SRC, 'scenes', id, `${id}_back.png`), join(OUT, 'scenes', id, 'back.webp'), true);
  await importFlat(join(SRC, 'scenes', id, `${id}_front.png`), join(OUT, 'scenes', id, 'front.webp'), false);
}
for (const f of list(join(SRC, 'items'))) {
  const id = f.replace(/\.png$/, '');
  if (!f.endsWith('.png') || (only.length && !only.includes(id))) continue;
  await importFlat(join(SRC, 'items', f), join(OUT, 'items', `${id}.webp`), false);
}
console.log(log.join('\n') || 'nothing to import yet (no deliveries in ' + SRC + ')');
if (log.some((l) => l.startsWith('✗'))) process.exitCode = 1;
