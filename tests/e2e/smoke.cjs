const { chromium, devices } = require('playwright');
const SP = process.argv[2] || 'e2e-shots'; require('fs').mkdirSync(SP + '/shots', { recursive: true }); const URL = process.env.URL || 'http://localhost:4173/';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], locale: 'en-US' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  for (let i = 0; i < 30; i++) { try { await page.goto(URL); break; } catch { await new Promise(r => setTimeout(r, 300)); } }
  await page.waitForSelector('.title');
  await page.screenshot({ path: `${SP}/shots/1-menu.png` });
  await page.locator('.mode-classic').click(); await page.getByRole('button', { name: 'Story Mode' }).click();
  await page.waitForSelector('.level-card');
  await page.screenshot({ path: `${SP}/shots/2-book.png` });
  await page.locator('.level-card').first().click();
  await page.waitForSelector('.panel');
  console.log('tutorial:', (await page.locator('.coach p').innerText()).slice(0, 40));
  // drag helper using real pointer moves
  async function drag(src, dst) {
    const a = await src.boundingBox(); const b = await dst.boundingBox();
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    for (let i = 1; i <= 8; i++) await page.mouse.move(a.x + a.width/2 + (b.x + b.width/2 - a.x - a.width/2) * i / 8, a.y + a.height/2 + (b.y + b.height/2 - a.y - a.height/2) * i / 8);
    await page.mouse.up();
  }
  const panel0 = page.locator('[data-drop-panel="0"]');
  await drag(page.locator('.card', { hasText: 'Royal Ball' }), panel0);
  await page.getByRole('tab', { name: 'Characters' }).click();
  await drag(page.locator('.card', { hasText: 'Adrian' }), panel0);
  // tap-to-place for Rose
  await page.locator('.card', { hasText: 'Rose' }).click();
  await panel0.click({ position: { x: 20, y: 40 } });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${SP}/shots/3-game-won.png` });
  const goal = await page.locator('.story-seal span').innerText();
  console.log('goal state:', goal);
  // undo / redo
  await page.getByRole('button', { name: 'Undo' }).click();
  console.log('after undo:', await page.locator('.story-seal span').innerText());
  await page.getByRole('button', { name: 'Redo' }).click();
  console.log('after redo:', await page.locator('.story-seal span').innerText());
  await page.getByRole('button', { name: 'Read the story' }).click();
  await page.waitForSelector('.playback-stage');
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${SP}/shots/4-playback.png` });
  await page.locator('.playback').click();
  await page.waitForSelector('.the-end');
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${SP}/shots/5-complete.png` });
  // reload: progress persisted in IndexedDB?
  await page.reload();
  await page.locator('.mode-classic').click(); await page.getByRole('button', { name: 'Story Mode' }).click();
  console.log('level 2 enabled after reload:', await page.locator('.level-card').nth(1).isEnabled());
  console.log('seals on:', await page.locator('.level-card').first().locator('.seal.on').count());
  // Level 2 in Czech
  await page.locator('.level-card').nth(1).click();
  await page.waitForSelector('.panel');
  await page.screenshot({ path: `${SP}/shots/6-level2.png` });
  await page.getByRole('button', { name: 'Hint' }).click();
  console.log('hint1:', await page.locator('.hint-text').innerText());
  await page.getByRole('button', { name: 'Stronger hint' }).click();
  await page.getByRole('button', { name: 'Stronger hint' }).click();
  console.log('hint3:', await page.locator('.hint-text').innerText());
  await page.screenshot({ path: `${SP}/shots/7-hint.png` });
  // Touch: tap-to-place with a real touch tap
  await page.locator('.modal-backdrop').click({ position: { x: 5, y: 5 } });
  await page.locator('.card', { hasText: 'Royal Ball' }).tap();
  await page.locator('[data-drop-panel="0"]').tap();
  console.log('touch placed scene:', await page.locator('[data-drop-panel="0"] .panel-scene-name').innerText());
  // Czech
  await page.goto(URL);
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Čeština' }).click();
  await page.getByRole('button', { name: 'Zpět' }).click();
  console.log('czech menu:', await page.locator('.mode-classic strong').innerText());
  await page.screenshot({ path: `${SP}/shots/8-menu-cs.png` });
  // Offline: service worker serves the app shell
  await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 10000 }).catch(() => {});
  await ctx.setOffline(true);
  await page.reload();
  await page.waitForSelector('.title', { timeout: 5000 });
  console.log('offline reload OK, progress kept:', await page.locator('.progress-bar span').innerText());
  // Performance on a throttled CPU: time to re-simulate on each edit
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await page.locator('.mode-classic').click();
  await page.locator('.mode-story').click();
  await page.locator('.level-card').nth(1).click();
  const t0 = Date.now();
  await page.locator('.card').first().click();
  for (let i = 0; i < 10; i++) { await page.locator('[data-drop-panel="2"]').click(); await page.locator('.toolbar .medallion').first().click(); }
  console.log('20 edits at 6x CPU throttle (ms):', Date.now() - t0);
  if (errors.length) { console.log('errors:', JSON.stringify(errors)); process.exitCode = 1; } else console.log('errors: none');
  await browser.close();
})();
