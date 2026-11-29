/** Layout check across phone, tablet and desktop sizes: no horizontal overflow, board and palette fully usable. */
const { chromium } = require('playwright');
const URL = process.env.URL || 'http://localhost:4173/';
const SIZES = [[320, 568], [360, 640], [390, 844], [768, 1024], [1024, 768], [1280, 720], [1920, 1080], [2560, 1440], [844, 390]];
(async () => {
  const b = await chromium.launch();
  let bad = 0;
  for (const [w, h] of SIZES) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 900, locale: 'en-US' });
    const page = await ctx.newPage();
    await page.goto(URL); await page.waitForSelector('.title');
    const menuOverflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    await page.locator('.mode-classic').click(); await page.locator('.mode-story').click(); await page.locator('.level-card').first().click(); await page.waitForSelector('.panel');
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => {
      const r = (s) => document.querySelector(s)?.getBoundingClientRect();
      const board = r('.board'), pal = r('.palette'), card = r('.card'), panel = r('.panel');
      return { overflow: document.documentElement.scrollWidth > innerWidth + 1, board: board?.height ?? 0, panel: panel ? Math.round(panel.width) : 0, palIn: pal ? pal.bottom <= innerHeight + 1 : false, card: card ? Math.round(card.height) : 0 };
    });
    const ok = !menuOverflow && !m.overflow && m.board > 120 && m.palIn && m.panel >= 100 && m.card >= 44;
    if (!ok) bad++;
    console.log(`${w}x${h}: ${ok ? 'OK ' : 'BAD'} menuOverflow=${menuOverflow} gameOverflow=${m.overflow} board=${Math.round(m.board)} panelW=${m.panel} palette=${m.palIn} card=${m.card}`);
    await page.screenshot({ path: `e2e-shots/shots/res-${w}x${h}.png` });
    await ctx.close();
  }
  await b.close();
  if (bad) process.exitCode = 1;
})();
