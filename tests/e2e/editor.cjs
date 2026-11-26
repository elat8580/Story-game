// Browser test for phase 3 visuals + phase 4 editor. Needs `vite preview` on :4173.
const { chromium, devices } = require('playwright');
const SP = process.argv[2] || 'e2e-shots';
require('fs').mkdirSync(SP + '/shots', { recursive: true });
const URL = (process.env.URL || 'http://localhost:4173/') + '?dev';
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ ...devices['Pixel 7'], locale: 'en-US' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(URL);
  // Art sheet
  await page.getByRole('button', { name: 'Art sheet' }).click();
  await page.waitForSelector('.art-table');
  console.log('art sheet portraits:', await page.locator('.art-table svg.portrait').count());
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${SP}/shots/p3-artsheet.png` });
  await page.getByRole('button', { name: 'Back' }).click();
  // Editor
  await page.getByRole('button', { name: 'Level editor' }).click();
  await page.getByRole('button', { name: 'New level' }).click();
  const chip = (n) => page.locator('.ed-card').nth(4).locator('.chip', { hasText: n }).first();
  await chip('Royal Ball').click();
  await page.locator('.ed-board [data-drop-panel="0"]').click();
  await chip('Adrian').click();
  await page.locator('.ed-board [data-drop-panel="0"]').click();
  await chip('Rose').click();
  await page.locator('.ed-board [data-drop-panel="0"]').click();
  console.log('bench state:', await page.locator('.ed-card').nth(4).locator('.goal-state').innerText());
  await page.getByRole('button', { name: 'Save as solution' }).click();
  await page.locator('.ed-field', { hasText: 'Hint 1' }).locator('input').fill('Romance needs a romantic place.');
  await page.locator('.ed-field', { hasText: 'Hint 2' }).locator('input').fill('Both must fall in love.');
  await page.getByRole('button', { name: 'Validate' }).click();
  console.log('validation:', (await page.locator('.ed-issues').innerText()).replace(/\n/g, ' | '));
  await page.locator('.ed-card').nth(4).screenshot({ path: `${SP}/shots/p4-editor-bench.png` });
  await page.getByRole('button', { name: 'Play-test' }).click();
  await page.waitForSelector('.game');
  console.log('play-test title:', await page.locator('.title-cartouche h2').innerText());
  await page.getByRole('button', { name: 'Back' }).click();
  console.log('back lands in editor:', await page.locator('.editor').count() === 1);
  // reload → custom level persisted
  await page.reload();
  await page.getByRole('button', { name: 'Level editor' }).click();
  console.log('persisted custom levels:', await page.locator('.ed-list').first().locator('li').count());
  console.log(errors.length ? 'errors: ' + JSON.stringify(errors) : 'errors: none');
  process.exitCode = errors.length ? 1 : 0;
  await browser.close();
})();
