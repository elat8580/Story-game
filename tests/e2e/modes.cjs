/**
 * Desktop browser test of the full game experience: Devil Mode level solved with
 * tap-to-place, Achievement rules shown live, Sandbox + secret discovery,
 * persistence of secrets/achievements across reload, cosmetics applied.
 */
const { chromium } = require('playwright');
const SP = process.argv[2] || 'e2e-shots'; require('fs').mkdirSync(SP + '/shots', { recursive: true });
const URL = (process.env.URL || 'http://localhost:4173/') + '?dev';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'en-US' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  for (let i = 0; i < 30; i++) { try { await page.goto(URL); break; } catch { await new Promise((r) => setTimeout(r, 300)); } }
  await page.waitForSelector('.title');
  await page.locator('.mode-classic').click();
  console.log('devil locked at start:', await page.locator('.mode-devil').isDisabled());
  await page.goto(URL); await page.waitForSelector('.title');
  await page.getByRole('button', { name: 'Complete all (dev)' }).click();
  await page.locator('.mode-classic').click();
  console.log('devil open after progress:', !(await page.locator('.mode-devil').isDisabled()));

  const place = async (panel, tab, name) => {
    await page.getByRole('tab', { name: tab }).click();
    await page.locator('.card', { hasText: name }).first().click();
    await page.locator(`[data-drop-panel="${panel}"]`).click({ position: { x: 30, y: 60 } });
  };
  // Devil Mode D06: vow on the bridge, Lilith twists hearts in the village
  await page.locator('.mode-devil').click();
  console.log('devil intro shown:', await page.locator('.mode-intro').count() === 1);
  await page.getByRole('button', { name: "Let's begin" }).click();
  await page.locator('.level-card', { hasText: 'The Broken Oath' }).click();
  await page.waitForSelector('.panel');
  await place(0, 'Scenes', 'Bridge of Vows'); await place(0, 'Characters', 'Adrian'); await place(0, 'Characters', 'Rose');
  await place(1, 'Scenes', 'Village'); await place(1, 'Characters', 'Adrian'); await place(1, 'Characters', 'Rose'); await place(1, 'Characters', 'Lilith');
  console.log('devil theme:', await page.locator('.app').getAttribute('data-mode'));
  console.log('D06 goal:', await page.locator('.story-seal span').innerText());
  await page.screenshot({ path: `${SP}/shots/m1-devil.png` });
  await page.getByRole('button', { name: 'Read the story' }).click();
  await page.getByRole('button', { name: 'Skip' }).click();
  console.log('completion:', await page.locator('.the-end').innerText());

  // Achievement A16: at most two characters — break the rule, see it flagged
  await page.goto(URL); await page.waitForSelector('.title');
  await page.goto(URL); await page.waitForSelector('.title'); await page.locator('.mode-classic').click();
  await page.locator('.mode-achievement').click();
  await page.getByRole('button', { name: "Let's begin" }).click();
  await page.locator('.level-card', { hasText: 'The Royal Impostor' }).click();
  await page.waitForSelector('.rules-ribbon');
  await place(0, 'Scenes', 'Village'); await place(0, 'Characters', 'Aldric'); await place(0, 'Characters', 'Felix'); await place(0, 'Characters', 'Rose');
  console.log('broken rules shown:', await page.locator('.rules-ribbon li.broken').count());
  await page.screenshot({ path: `${SP}/shots/m2-rules.png` });

  // Sandbox: the devil falls for the angel → a secret is discovered
  await page.goto(URL); await page.waitForSelector('.title');
  await page.locator('.mode-sandbox').click();
  await page.waitForSelector('.panel');
  await place(0, 'Scenes', 'Garden'); await place(0, 'Characters', 'Lucifer'); await place(0, 'Characters', 'Gabriel');
  await page.waitForSelector('.notice-egg', { timeout: 5000 });
  console.log('secret banner:', (await page.locator('.notice-egg strong').innerText()).trim());
  await page.screenshot({ path: `${SP}/shots/m3-secret.png` });

  // Persistence: reload, stats count the secret, the Chronicle page is readable
  await page.goto(URL); await page.waitForSelector('.title');
  await page.getByRole('button', { name: 'Chronicle' }).click();
  await page.getByRole('button', { name: 'Statistics' }).click();
  console.log('stats secrets:', await page.locator('.stat-row', { hasText: 'Secrets found' }).locator('dd').innerText());
  await page.goto(URL); await page.waitForSelector('.title');
  await page.getByRole('button', { name: 'Chronicle' }).click();
  await page.getByRole('button', { name: 'Collection' }).click();
  await page.locator('.reward-card', { hasText: 'Gilded Frame' }).getByRole('button', { name: 'Use' }).click();
  await page.locator('.reward-card', { hasText: 'Gilded Frame' }).getByText('In use').waitFor(); await page.waitForTimeout(300); // let the async save land before reloading
  await page.goto(URL); await page.waitForSelector('.title');
  await page.locator('.mode-classic').click(); await page.locator('.mode-story').click(); await page.locator('.level-card').first().click(); await page.waitForSelector('.panel');
  console.log('gilded frame applied:', await page.locator('.game.frame-gilded').count() === 1);
  if (errors.length) { console.log('errors:', JSON.stringify(errors)); process.exitCode = 1; } else console.log('errors: none');
  await browser.close();
})();
