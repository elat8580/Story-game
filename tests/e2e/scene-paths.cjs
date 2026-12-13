/**
 * The two roads after Little Red meets the Wolf, played in the production build on a phone and a desktop:
 *  A — Tale I: Little Red knows the way → the cottage card ends at Grandmother's (cottage, visited_grandma);
 *  B — Tale II after "The Wolf Leaves Hungry": Rose, who does not know the way, flees → the same card ends in
 *      the thicket (thicket, still_lost). (Little Red herself always knows the way in the Wolf cycle.)
 * For the panel where the story ends it checks that the place is painted from the delivered raster back.webp
 * (SHA-256 of the loaded image = the bundled source) and not the vector fallback.
 */
const { chromium, devices } = require('playwright');
const crypto = require('crypto');
const fs = require('fs');
const en = require('../../src/i18n/locales/en.json');
const SP = process.argv[2] || 'e2e-shots';
fs.mkdirSync(SP + '/shots', { recursive: true });
const BASE = process.env.URL || 'http://localhost:4173/';
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
let failed = false;
const check = (label, ok, extra = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${extra ? ' — ' + extra : ''}`); if (!ok) failed = true; };

async function placeBoard(page, tap, board) {
  for (const [i, [scene, ...who]] of board.entries()) {
    const panel = page.locator(`[data-drop-panel="${i}"]`);
    await page.getByRole('tab', { name: 'Scenes' }).click();
    await tap(page.locator('.palette .card', { hasText: en[`scene.${scene}.name`] }).first());
    await tap(panel);
    await page.getByRole('tab', { name: 'Characters' }).click();
    for (const c of who) {
      await tap(page.locator('.palette .card', { hasText: en[`char.${c}.name`] }).first());
      await tap(panel);
    }
  }
}

async function inspect(page, panelIndex, place, label, shot) {
  const panel = page.locator(`[data-drop-panel="${panelIndex}"]`);
  await panel.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const info = await panel.evaluate((el) => {
    const stage = el.querySelector('.stage');
    const back = stage?.querySelector('.stage-scenery img.layer');
    return { tier: [...(stage?.classList ?? [])].find((c) => c.startsWith('tier-')), src: back?.getAttribute('src') ?? null, natural: back ? [back.naturalWidth, back.naturalHeight] : null, name: el.querySelector('.panel-scene-name')?.innerText, captions: el.querySelector('.captions')?.innerText ?? '' };
  });
  check(`${label}: the story ends in "${en[`scene.${place}.name`]}"`, (info.name ?? '').includes(en[`scene.${place}.name`]), (info.name ?? '').replace(/\n/g, ' / '));
  const src = `src/assets/art/scenes/${place}/back.webp`;
  if (!fs.existsSync(src)) check(`${label}: raster back.webp for "${place}"`, false, `not in this build (${src} missing) — panel shows ${info.tier} vector fallback`);
  else {
    const buf = await (await page.request.get(new URL(info.src, BASE).href)).body();
    check(`${label}: panel paints the delivered back.webp, not the fallback`, info.tier === 'tier-raster' && !!info.src && info.src.includes('/assets/scenes/') && info.natural?.[0] > 0 && sha(buf) === sha(fs.readFileSync(src)), `${info.tier} ${info.src} ${info.natural?.join('×')} sha=${sha(buf).slice(0, 12)}`);
  }
  await panel.screenshot({ path: `${SP}/shots/${shot}.png` });
  return info;
}

(async () => {
  const browser = await chromium.launch();
  for (const [label, opts] of [['phone', { ...devices['Pixel 7'], locale: 'en-US' }], ['desktop', { viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2, locale: 'en-US' }]]) {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const tap = (l) => (label === 'phone' ? l.tap() : l.click());
    const dismissTip = async () => { if (await page.locator('.tale-tip').isVisible()) await page.locator('.tale-tip button').click(); };

    // Road A — Tale I, normal play.
    for (let i = 0; i < 30; i++) { try { await page.goto(BASE + '?tale=G01'); break; } catch { await new Promise((r) => setTimeout(r, 300)); } }
    await page.waitForSelector('.tale-screen');
    await dismissTip();
    await placeBoard(page, tap, [['forest_edge', 'redhood'], ['deep_woods', 'redhood', 'wolf'], ['cottage', 'redhood']]);
    const a = await inspect(page, 2, 'cottage', `${label} A`, `road-A-${label}`);
    check(`${label} A: Little Red visits Grandmother`, a.captions.includes(en['event.visited_grandma'].replace('{a}', en['char.redhood.name'])));

    // Close Tale I with "The Wolf Leaves Hungry" (normal play), then Road B in Tale II.
    await page.locator('.toolbar .medallion').nth(2).click();
    await placeBoard(page, tap, [['forest_edge', 'redhood'], ['deep_woods', 'redhood', 'wolf'], ['deep_woods', 'hunter', 'wolf'], ['cottage', 'redhood']]);
    await page.locator('.finish-btn').click();
    await page.getByRole('button', { name: en['grimoire.seal_confirm'] }).click();
    await page.getByRole('button', { name: en['grimoire.next_tale'].replace('{title}', en['level.G02.title']) }).click();
    await page.waitForSelector('.tale-screen');
    await dismissTip();
    await placeBoard(page, tap, [['forest_edge', 'rose'], ['deep_woods', 'rose', 'wolf'], ['cottage', 'rose']]);
    const b = await inspect(page, 2, 'thicket', `${label} B`, `road-B-${label}`);
    check(`${label} B: Rose cannot find the way out`, b.captions.includes(en['event.still_lost'].replace('{a}', en['char.rose.name'])));
    check(`${label}: no errors`, errors.length === 0, errors.join(' | '));
    await ctx.close();
  }
  await browser.close();
  process.exitCode = failed ? 1 : 0;
})();
