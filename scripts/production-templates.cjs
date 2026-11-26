// Renders layout templates for the art team from MANIFEST_S05.json. Usage: node scripts/production-templates.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = 'docs/graphics/production/S05';
const m = JSON.parse(fs.readFileSync(`${OUT}/MANIFEST_S05.json`, 'utf8'));
fs.mkdirSync(`${OUT}/templates`, { recursive: true });

const checker = (w, h) => `<defs><pattern id="ck" width="32" height="32" patternUnits="userSpaceOnUse"><rect width="32" height="32" fill="#f4f4f4"/><rect width="16" height="16" fill="#e2e2e2"/><rect x="16" y="16" width="16" height="16" fill="#e2e2e2"/></pattern></defs><rect width="${w}" height="${h}" fill="url(#ck)"/>`;
const label = (x, y, t, size = 18, anchor = 'start', fill = '#7a1f2b') => `<text x="${x}" y="${y}" font-family="Georgia" font-size="${size}" fill="${fill}" text-anchor="${anchor}">${t}</text>`;

// Rough guide shapes so the artist sees orientation (never meant to be traced).
const ghost = {
  torso: (r) => `<path d="M${r.x + r.w * 0.5} ${r.y + 30} q-30 0 -36 30 l-110 40 q-20 160 30 300 q-10 120 0 ${r.h - 460} h232 q10 ${-(r.h - 460) + 20} 0 ${-(r.h - 460)} q50 -140 30 -300 l-110 -40 q-6 -30 -36 -30 Z" />`,
  upper_arm: (r) => `<rect x="${r.x + r.w / 2 - 34}" y="${r.y + 20}" width="68" height="${r.h - 40}" rx="34"/>`,
  forearm: (r) => `<rect x="${r.x + r.w / 2 - 28}" y="${r.y + 20}" width="56" height="${r.h - 40}" rx="28"/>`,
  thigh: (r) => `<rect x="${r.x + r.w / 2 - 40}" y="${r.y + 20}" width="80" height="${r.h - 40}" rx="38"/>`,
  shin: (r) => `<path d="M${r.x + r.w / 2 - 30} ${r.y + 20} h60 v${r.h - 110} l60 30 v40 h-120 Z" />`,
  hand: (r) => `<ellipse cx="${r.x + r.w / 2}" cy="${r.y + r.h * 0.5}" rx="40" ry="${r.h * 0.32}"/>`,
  skirt: (r) => `<path d="M${r.x + r.w / 2 - 70} ${r.y + 24} L${r.x + 30} ${r.y + r.h - 30} Q${r.x + r.w / 2} ${r.y + r.h} ${r.x + r.w - 30} ${r.y + r.h - 30} L${r.x + r.w / 2 + 70} ${r.y + 24} Z"/>`,
  other: (r) => `<circle cx="${r.x + r.w / 2}" cy="${r.y + r.h / 2}" r="${Math.min(r.w, r.h) / 4}"/>`,
};
const ghostFor = (r) => (r.name === 'torso' ? ghost.torso : r.name.startsWith('hand') ? ghost.hand : r.name.startsWith('skirt') ? ghost.skirt : ghost[r.name] || ghost.other)(r);

function bodyTemplate(kind) {
  const rects = m.bodyLayouts[kind];
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1536" viewBox="0 0 1024 1536">${checker(1024, 1536)}`;
  for (const r of rects) {
    s += `<rect x="${r.x + 2}" y="${r.y + 2}" width="${r.w - 4}" height="${r.h - 4}" fill="none" stroke="#2b4c8c" stroke-width="3" stroke-dasharray="12 8"/>`;
    s += `<rect x="${r.x + 10}" y="${r.y + 10}" width="${r.w - 20}" height="${r.h - 20}" fill="none" stroke="#c9a227" stroke-width="1.5"/>`;
    s += `<g fill="#2b4c8c" opacity="0.12">${ghostFor(r)}</g>`;
    s += label(r.x + 14, r.y + 30, r.name + (r.optional ? ' (optional)' : ''), 20);
    s += label(r.x + 14, r.y + 52, `${r.w}×${r.h} · bone ${r.bone}`, 13, 'start', '#555');
    for (const [k, [fx, fy]] of Object.entries(r.pivots)) {
      const px = r.x + 20 + fx * (r.w - 40), py = r.y + 20 + fy * (r.h - 40);
      s += `<circle cx="${px}" cy="${py}" r="7" fill="#d8465e" stroke="#fff" stroke-width="2"/>` + label(px + 10, py + 5, k, 12, 'start', '#d8465e');
    }
  }
  s += label(512, 1528, `${kind.toUpperCase()} BODY PARTS — transparent background · 3/4 view facing RIGHT · keep each part inside its box (≥ 4 px margin) · red dots = pivots`, 14, 'middle', '#2b1a10');
  return s + '</svg>';
}

function facesTemplate() {
  const { cols, rows, cellW, cellH } = m.faces.grid;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024" viewBox="0 0 1536 1024">${checker(1536, 1024)}`;
  m.faces.cells.forEach((e, i) => {
    const x = (i % cols) * cellW, y = Math.floor(i / cols) * cellH;
    s += `<rect x="${x + 2}" y="${y + 2}" width="${cellW - 4}" height="${cellH - 4}" fill="none" stroke="#2b4c8c" stroke-width="3" stroke-dasharray="12 8"/>`;
    s += `<g fill="#2b4c8c" opacity="0.12"><ellipse cx="${x + cellW / 2 - 6}" cy="${y + cellH * 0.45}" rx="92" ry="112"/><path d="M${x + cellW / 2 - 26} ${y + cellH * 0.74} h40 v${cellH * 0.17} h-40 Z"/></g>`;
    s += `<path d="M${x + cellW / 2 + 60} ${y + cellH * 0.45} l26 0" stroke="#2b4c8c" stroke-width="3" marker-end=""/>` + label(x + cellW / 2 + 90, y + cellH * 0.45 + 5, 'faces right →', 12, 'start', '#2b4c8c');
    s += `<circle cx="${x + cellW / 2 - 6}" cy="${y + cellH * 0.91}" r="7" fill="#d8465e" stroke="#fff" stroke-width="2"/>` + label(x + cellW / 2 + 6, y + cellH * 0.91 + 5, 'neck (lowest point)', 12, 'start', '#d8465e');
    s += label(x + 12, y + 28, `${i + 1}. ${e}`, 20);
  });
  return s + '</svg>';
}

function sceneGuide() {
  const W = 1024, H = 1536;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#f3ead8"/>`;
  s += `<rect x="0" y="${H * 0.6}" width="${W}" height="${H * 0.4}" fill="#e3d2ad"/>` + label(16, H * 0.6 + 26, 'floor / ground ≈ lower 40 %', 18);
  const vx = W / 2, vy = H * 0.4;
  for (let i = -6; i <= 6; i++) s += `<path d="M${vx} ${vy} L${vx + i * 220} ${H}" stroke="#b8a586" stroke-width="1.5"/>`;
  s += `<circle cx="${vx}" cy="${vy}" r="9" fill="#d8465e"/>` + label(vx + 14, vy - 10, 'vanishing point (50 %, 40 %)', 18, 'start', '#d8465e');
  // character zone
  s += `<rect x="${W * 0.15}" y="${H * 0.3}" width="${W * 0.7}" height="${H * 0.65}" fill="#2b4c8c" opacity="0.08" stroke="#2b4c8c" stroke-dasharray="14 10" stroke-width="3"/>`;
  s += label(W * 0.15 + 12, H * 0.3 + 28, 'CHARACTER ZONE — keep uncluttered (heads 30–40 %, feet 88–95 %)', 18, 'start', '#2b4c8c');
  for (const x of [0.36, 0.64]) {
    const cx = W * x;
    s += `<g fill="#2b4c8c" opacity="0.22"><ellipse cx="${cx}" cy="${H * 0.37}" rx="44" ry="54"/><path d="M${cx - 70} ${H * 0.42} h140 l20 ${H * 0.5} h-180 Z"/></g>`;
  }
  s += `<path d="M0 ${H * 0.92} H${W}" stroke="#d8465e" stroke-width="3" stroke-dasharray="10 8"/>` + label(16, H * 0.92 - 8, 'feet line (≈ 92 %)', 16, 'start', '#d8465e');
  // safe areas
  const safe45 = W / 0.8, top45 = (H - safe45) / 2;
  s += `<rect x="4" y="${top45}" width="${W - 8}" height="${safe45}" fill="none" stroke="#1f6b4f" stroke-width="4"/>` + label(W - 16, top45 + 26, '4:5 safe area', 18, 'end', '#1f6b4f');
  // foreground zones
  s += `<rect x="0" y="0" width="${W * 0.2}" height="${H}" fill="#7a1f2b" opacity="0.08"/><rect x="${W * 0.8}" y="0" width="${W * 0.2}" height="${H}" fill="#7a1f2b" opacity="0.08"/>`;
  s += label(W * 0.1, H * 0.2, 'FOREGROUND', 16, 'middle', '#7a1f2b') + label(W * 0.9, H * 0.2, 'FOREGROUND', 16, 'middle', '#7a1f2b');
  s += label(W / 2, H - 16, 'SCENE COMPOSITION GUIDE · 1024×1536 · background layer has NO characters and NO foreground frame', 16, 'middle', '#2b1a10');
  return s + '</svg>';
}

function rigSkeleton() {
  const W = 1024, H = 1536;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fbf4e2"/>`;
  const abs = {};
  for (const b of m.bones) if (['root', 'hip', 'torso', 'neck', 'shoulder.near', 'shoulder.far', 'hip.near', 'hip.far'].includes(b.bone)) abs[b.bone] = b.at;
  const line = (a, b, c = '#2b4c8c') => `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`;
  const head = [512, 520 - 135];
  s += `<ellipse cx="${head[0]}" cy="${head[1]}" rx="105" ry="135" fill="none" stroke="#c9a227" stroke-width="3"/>`;
  s += line(abs.neck, abs.hip);
  for (const side of ['near', 'far']) {
    const sh = abs[`shoulder.${side}`], el = [sh[0], sh[1] + 210], wr = [sh[0], sh[1] + 400];
    s += line(abs.neck, sh) + line(sh, el, side === 'far' ? '#8ea8d8' : '#2b4c8c') + line(el, wr, side === 'far' ? '#8ea8d8' : '#2b4c8c');
    const hp = abs[`hip.${side}`], kn = [hp[0], hp[1] + 280], he = [hp[0], hp[1] + 550];
    s += line(hp, kn, side === 'far' ? '#8ea8d8' : '#2b4c8c') + line(kn, he, side === 'far' ? '#8ea8d8' : '#2b4c8c');
    for (const [p, n] of [[sh, `shoulder.${side}`], [el, 'elbow'], [wr, 'wrist'], [hp, `hip.${side}`], [kn, 'knee'], [he, 'heel']])
      s += `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="#d8465e"/>` + label(p[0] + (side === 'near' ? 14 : -14), p[1] + 5, `${n} (${p[0]}, ${p[1]})`, 14, side === 'near' ? 'start' : 'end', '#2b1a10');
  }
  for (const n of ['root', 'hip', 'neck']) s += `<circle cx="${abs[n][0]}" cy="${abs[n][1]}" r="11" fill="#7a1f2b"/>` + label(abs[n][0] + 16, abs[n][1] - 10, `${n} (${abs[n]})`, 16);
  s += `<path d="M0 ${m.rigSpace.ground[1]} H${W}" stroke="#555" stroke-dasharray="8 6"/>`;
  s += label(W / 2, 40, 'SHARED RIG — assembled character space 1024×1536 (3/4 view facing right) · far side = light blue', 18, 'middle', '#2b1a10');
  return s + '</svg>';
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const jobs = [
    ['trousered_body_template.png', bodyTemplate('trousered'), 1024, 1536],
    ['gowned_body_template.png', bodyTemplate('gowned'), 1024, 1536],
    ['faces_template.png', facesTemplate(), 1536, 1024],
    ['scene_composition_guide.png', sceneGuide(), 1024, 1536],
    ['rig_skeleton.png', rigSkeleton(), 1024, 1536],
  ];
  for (const [name, svg, w, h] of jobs) {
    await p.setViewportSize({ width: w, height: h });
    await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
    await p.screenshot({ path: `${OUT}/templates/${name}`, clip: { x: 0, y: 0, width: w, height: h }, omitBackground: false });
  }
  await b.close();
  console.log('templates:', jobs.map((j) => j[0]).join(', '));
})();
