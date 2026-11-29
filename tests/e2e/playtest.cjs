/**
 * Playtest build on a phone (Pixel 7 emulation, touch) and a desktop: the playtest link
 * (?playtest) opens the Grimoire with a consent question, the Prologue is played by tapping,
 * the Page of Minds opens as a drawer, the main menu has the new structure, and the
 * feedback form exports an anonymous JSON file.
 */
const { chromium, devices } = require('playwright');
const en = require('../../src/i18n/locales/en.json');
const SP = process.argv[2] || 'e2e-shots';
require('fs').mkdirSync(SP + '/shots', { recursive: true });
const BASE = process.env.URL || 'http://localhost:4173/';
let failed = false;
const check = (label, ok) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`); if (!ok) failed = true; };

(async () => {
  const browser = await chromium.launch();
  for (const [label, opts] of [['phone', { ...devices['Pixel 7'], locale: 'en-US' }], ['desktop', { viewport: { width: 1280, height: 800 }, locale: 'en-US' }]]) {
    const ctx = await browser.newContext({ ...opts, acceptDownloads: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    for (let i = 0; i < 30; i++) { try { await page.goto(BASE + '?playtest'); break; } catch { await new Promise((r) => setTimeout(r, 300)); } }
    await page.waitForSelector('.playtest-consent');
    check(`${label}: playtest link asks for consent`, true);
    await page.getByRole('button', { name: en['feedback.consent_yes'] }).click();
    check(`${label}: playtest link opens the Grimoire`, await page.locator('.grimoire-hub').isVisible());
    await page.getByRole('button', { name: en['grimoire.intro.go'] }).click();
    await page.locator('.tale-card', { hasText: en['level.G00.title'] }).click();
    await page.waitForSelector('.tale-screen');
    if (await page.locator('.tale-tip').isVisible()) await page.locator('.tale-tip button').click();
    const tapOrClick = (loc) => (label === 'phone' ? loc.tap() : loc.click());
    await page.getByRole('tab', { name: 'Scenes' }).click();
    await tapOrClick(page.locator('.palette .card', { hasText: en['scene.cottage.name'] }).first());
    await tapOrClick(page.locator('[data-drop-panel="0"]'));
    await page.getByRole('tab', { name: 'Characters' }).click();
    await tapOrClick(page.locator('.palette .card', { hasText: en['char.redhood.name'] }).first());
    await tapOrClick(page.locator('[data-drop-panel="0"]'));
    check(`${label}: tapping writes the Prologue to an ending`, (await page.locator('.selection-line').innerText()).includes(en['level.G00.ending.visit']));
    const vw = page.viewportSize().width;
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    check(`${label}: no horizontal overflow at ${vw}px`, !overflow);
    if (label === 'phone') {
      check('phone: Page of Minds is a drawer (closed)', !(await page.locator('.minds-page').isVisible()));
      await page.locator('.minds-btn').tap();
      check('phone: drawer opens', await page.locator('.minds-page').isVisible());
      await page.screenshot({ path: `${SP}/shots/p-phone-minds.png` });
      await page.locator('.minds-btn').tap();
      const small = await page.evaluate(() => [...document.querySelectorAll('.tale-screen button')].filter((b) => b.offsetParent && (b.getBoundingClientRect().width < 40 || b.getBoundingClientRect().height < 40)).map((b) => b.className));
      check(`phone: touch targets ≥ 40 px (${small.join(',') || 'all'})`, small.length === 0);
    } else check('desktop: Page of Minds beside the board', await page.locator('.minds-page').isVisible());
    await page.locator('.finish-btn').click();
    await page.getByRole('button', { name: en['grimoire.seal_confirm'] }).click();
    await page.getByRole('button', { name: en['grimoire.back_to_book'] }).click();
    // Main menu structure
    await page.goto(BASE);
    await page.waitForSelector('.title');
    const menu = await page.locator('.menu').innerText();
    for (const k of ['grimoire.title', 'classic.title', 'mode.sandbox', 'menu.chronicle', 'menu.settings']) check(`${label}: menu has "${en[k]}"`, menu.includes(en[k]));
    check(`${label}: Continue leads to the next tale`, (await page.locator('.continue-btn').innerText()).includes(en['level.G01.title']));
    // Feedback form and export
    await page.getByRole('button', { name: en['menu.chronicle'] }).click();
    await page.getByRole('button', { name: en['feedback.title'] }).click();
    await page.locator('.fb-q').nth(0).getByRole('button', { name: '4' }).click();
    await page.locator('.fb-q').nth(3).getByRole('button', { name: 'yes' }).click();
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: en['feedback.export'] }).click()]);
    const data = JSON.parse(require('fs').readFileSync(await dl.path(), 'utf8'));
    check(`${label}: feedback export has answers, campaign summary and statistics`, data.answers.fun === 4 && data.answers.continueIntent === 'yes' && data.grimoire.endingsSealed.G00[0] === 'visit' && !!data.statistics?.levels?.G00);
    await page.screenshot({ path: `${SP}/shots/p-${label}-feedback.png`, fullPage: true });
    check(`${label}: no errors`, errors.length === 0);
    if (errors.length) console.log(errors);
    await ctx.close();
  }
  await browser.close();
  process.exitCode = failed ? 1 : 0;
})();
