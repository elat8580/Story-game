/**
 * Grimoire of Fate in a real browser: the Prologue, the whole Wolf cycle told along one
 * branch (Whispers, Rumours and a Dream placed with tap-to-place), the Page of Minds,
 * then re-telling Tale I to fork a new branch, switching back, and a reload.
 * Boards come from the audited reference roads (src/data/grimoire/roads.json).
 */
const { chromium } = require('playwright');
const roads = require('../../src/data/grimoire/roads.json');
const en = require('../../src/i18n/locales/en.json');
const SP = process.argv[2] || 'e2e-shots';
require('fs').mkdirSync(SP + '/shots', { recursive: true });
const URL = (process.env.URL || 'http://localhost:4173/') + '?dev';
let failed = false;
const check = (label, ok) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
  if (!ok) failed = true;
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const road = (tale, canon, ending) => roads.find((r) => r.tale === tale && r.ending === ending && same(r.canon.map((c) => [c.ending, c.board]), canon.map((c) => [c.ending, c.board])));

(async () => {
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1366, height: 860 }, locale: 'en-US' })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  for (let i = 0; i < 30; i++) { try { await page.goto(URL); break; } catch { await new Promise((r) => setTimeout(r, 300)); } }
  await page.waitForSelector('.grimoire-entry');

  const placeBoard = async (board) => {
    if (await page.locator('.tale-tip').isVisible()) await page.locator('.tale-tip button').click();
    await page.locator('.toolbar .medallion').nth(2).click(); // reset
    for (const [i, p] of board.entries()) {
      const panel = page.locator(`[data-drop-panel="${i}"]`);
      await page.getByRole('tab', { name: 'Scenes' }).click();
      await page.locator('.palette .card', { hasText: en[`scene.${p.scene}.name`] }).first().click();
      await panel.click({ position: { x: 60, y: 120 } });
      for (const s of p.slots) {
        if (s.startsWith('whisper:') || s.startsWith('rumour:')) await page.locator(`.fate-card[data-token="${s}"]`).click();
        else {
          await page.getByRole('tab', { name: 'Characters' }).click();
          await page.locator('.palette .card', { hasText: en[`char.${s}.name`] }).first().click();
        }
        await panel.click({ position: { x: 60, y: 120 } });
      }
      if (p.dream) await panel.locator('.dream-toggle').click();
    }
  };
  const tell = async (tale, board, ending, title) => {
    await page.locator('.tale-card', { hasText: title }).click();
    await page.waitForSelector('.tale-screen');
    await placeBoard(board);
    const line = await page.locator('.selection-line').innerText();
    const expected = en[`level.${tale}.ending.${ending}`];
    check(`${tale} reaches "${expected}"`, line.includes(expected));
    await page.screenshot({ path: `${SP}/shots/g-${tale}-${ending}.png` });
    await page.locator('.finish-btn').click();
    await page.getByRole('button', { name: en['grimoire.seal_confirm'] }).click();
    await page.getByRole('button', { name: en['grimoire.back_to_book'] }).click();
    await page.waitForSelector('.grimoire-hub');
  };

  await page.locator('.grimoire-entry').click();
  await page.waitForSelector('.grimoire-hub');
  check('the Grimoire introduces its mechanics once', await page.locator('.grimoire-intro').isVisible());
  await page.getByRole('button', { name: en['grimoire.intro.go'] }).click();
  check('only the first tale is open', await page.locator('.tale-card.locked').count() === 2);

  const pro = road('G00', [], 'visit');
  await tell('G00', pro.board, 'visit', en['level.G00.title']);
  const c1 = road('G01', [], 'guest');
  await tell('G01', c1.board, 'guest', en['level.G01.title']);
  const canon1 = [{ tale: 'G01', ending: 'guest', board: c1.board }];
  const c2 = road('G02', canon1, 'witch_hunt') ?? road('G02', canon1, 'banishment');
  check('tale II road uses a Whisper or Rumour card', c2.board.some((p) => p.slots.some((s) => s.includes(':'))));
  // The Page of Minds remembers tale I: Little Red knows she shared bread with the Wolf (an Echo).
  await page.locator('.tale-card', { hasText: en['level.G02.title'] }).click();
  await page.waitForSelector('.minds-page');
  check('tale II explains Whispers on first visit', (await page.locator('.tale-tip').innerText()).includes('Whisper'));
  check('Page of Minds shows an Echo memory', (await page.locator('.minds-page .fact.grade-echo').count()) > 0);
  await page.getByRole('button', { name: 'Back' }).first().click();
  await page.waitForSelector('.grimoire-hub');
  await tell('G02', c2.board, c2.ending, en['level.G02.title']);
  const canon2 = [...canon1, { tale: 'G02', ending: c2.ending, board: c2.board }];
  const c3 = road('G03', canon2, 'laid_down');
  check('tale III bright road needs a Dream', c3.board.some((p) => p.dream));
  await page.locator('.tale-card', { hasText: en['level.G03.title'] }).click();
  await page.waitForSelector('.tale-screen');
  await placeBoard(c3.board);
  check('a dream panel is shown as a dream', (await page.locator('.panel.is-dream').count()) === 1);
  await page.screenshot({ path: `${SP}/shots/g-G03-dream.png` });
  await page.getByRole('button', { name: 'Back' }).first().click();
  await page.waitForSelector('.grimoire-hub');
  await tell('G03', c3.board, 'laid_down', en['level.G03.title']);
  check('one branch with the whole cycle', (await page.locator('.branch').count()) === 1 && (await page.locator('.branch .path-step').count()) === 3);

  // Re-tell Tale I differently: a new branch; the original is kept.
  const alt = road('G01', [], 'hungry_wolf');
  await page.locator('.tale-card', { hasText: en['level.G01.title'] }).click();
  await page.waitForSelector('.tale-screen');
  await placeBoard(alt.board);
  await page.locator('.finish-btn').click();
  check('fork warning shown', await page.locator('.ending-fork').isVisible());
  await page.getByRole('button', { name: en['grimoire.seal_confirm'] }).click();
  await page.getByRole('button', { name: en['grimoire.back_to_book'] }).click();
  await page.waitForSelector('.grimoire-hub');
  check('two branches after re-telling', (await page.locator('.branch').count()) === 2);
  check('the new branch is active and diverged at Tale I', (await page.locator('.branch.active .path-step').count()) === 1);
  check('tale III is locked again on the new branch', await page.locator('.tale-card', { hasText: en['level.G03.title'] }).isDisabled());
  await page.screenshot({ path: `${SP}/shots/g-branches.png`, fullPage: true });
  await page.getByRole('button', { name: en['grimoire.follow'] }).click();
  check('switching back restores the original road', (await page.locator('.branch.active .path-step').count()) === 3);

  await page.reload();
  await page.locator('.grimoire-entry').click();
  await page.waitForSelector('.grimoire-hub');
  check('the introduction is not shown again', !(await page.locator('.grimoire-intro').isVisible()));
  check('branches survive a reload', (await page.locator('.branch').count()) === 2);
  check('discovered endings counted', (await page.locator('.grimoire-progress').innerText()).includes('5 / 12'));

  if (errors.length) { console.log('errors:', JSON.stringify(errors)); failed = true; } else console.log('errors: none');
  await browser.close();
  process.exitCode = failed ? 1 : 0;
})();
