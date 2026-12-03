/**
 * Story-driven places in the browser (phone + desktop): the scene card is a destination, the story decides the place;
 * the panel shows both; scene art is fetched only when a panel shows the place (never at the main menu).
 */
const { chromium, devices } = require('playwright');
const fs = require('fs');
const en = require('../../src/i18n/locales/en.json');
const SP = process.argv[2] || 'e2e-shots';
fs.mkdirSync(SP + '/shots', { recursive: true });
const BASE = process.env.URL || 'http://localhost:4173/';
const sceneArtBuilt = fs.existsSync('dist/assets/scenes') && fs.readdirSync('dist/assets/scenes').length > 0;
let failed = false;
const check = (label, ok) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failed = true; };

(async () => {
  const browser = await chromium.launch();
  for (const [label, opts] of [['phone', { ...devices['Pixel 7'], locale: 'en-US' }], ['desktop', { viewport: { width: 1280, height: 800 }, locale: 'en-US' }]]) {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    const scenesFetched = [];
    const errors = [];
    page.on('request', (r) => r.url().includes('/assets/scenes/') && scenesFetched.push(r.url()));
    page.on('pageerror', (e) => errors.push(e.message));
    for (let i = 0; i < 30; i++) { try { await page.goto(BASE); break; } catch { await new Promise((r) => setTimeout(r, 300)); } }
    await page.waitForSelector('.title');
    await page.waitForTimeout(800);
    check(`${label}: the main menu loads no place art`, scenesFetched.length === 0);
    await page.goto(BASE + '?tale=G01');
    await page.waitForSelector('.tale-screen');
    if (await page.locator('.tale-tip').isVisible()) await page.locator('.tale-tip button').click();
    const tap = (l) => (label === 'phone' ? l.tap() : l.click());
    const place = async (panel, scene, ...who) => {
      await page.getByRole('tab', { name: 'Scenes' }).click();
      await tap(page.locator('.palette .card', { hasText: en[`scene.${scene}.name`] }).first());
      await tap(page.locator(`[data-drop-panel="${panel}"]`));
      await page.getByRole('tab', { name: 'Characters' }).click();
      for (const c of who) {
        await tap(page.locator('.palette .card', { hasText: en[`char.${c}.name`] }).first());
        await tap(page.locator(`[data-drop-panel="${panel}"]`));
      }
    };
    // Little Red heads for Grandmother's: from the village the story first takes her to the forest edge.
    await place(0, 'cottage', 'redhood');
    const name0 = await page.locator('[data-drop-panel="0"] .panel-scene-name').innerText();
    check(`${label}: card = destination, panel shows where the story went ("${name0.replace(/\n/g, ' ')}")`, name0.includes(en['scene.forest_edge.name']) && name0.includes(en['scene.cottage.name']));
    await place(1, 'cottage', 'redhood');
    const name1 = await page.locator('[data-drop-panel="1"] .panel-scene-name').innerText();
    check(`${label}: the same card again leads one step further (${name1.replace(/\n/g, ' ')})`, name1.includes(en['scene.deep_woods.name']));
    await page.waitForTimeout(800);
    if (sceneArtBuilt) check(`${label}: the forest-edge art is fetched only now (${scenesFetched.length})`, scenesFetched.length > 0);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    check(`${label}: no horizontal overflow`, !overflow);
    await page.screenshot({ path: `${SP}/shots/loc-${label}.png` });
    check(`${label}: no errors`, errors.length === 0);
    await ctx.close();
  }
  await browser.close();
  process.exitCode = failed ? 1 : 0;
})();
