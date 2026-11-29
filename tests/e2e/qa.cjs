/**
 * Quality audit in a real browser (production build): load speed, memory, edit latency under CPU
 * throttling, save + restore, PWA offline, accessibility (axe-core) on the main screens.
 * Prints a report; exits 1 on serious/critical accessibility violations or broken save/offline.
 */
const { chromium, devices } = require('playwright');
const fs = require('fs');
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const en = require('../../src/i18n/locales/en.json');
const BASE = process.env.URL || 'http://localhost:4173/';
const OUT = process.argv[2] || 'e2e-shots';
fs.mkdirSync(OUT, { recursive: true });
let failed = false;
const report = { load: {}, memoryMB: {}, editMs: {}, a11y: {}, save: {}, pwa: {} };

async function axe(page, name) {
  await page.waitForTimeout(1500); // let entrance animations (opacity fades) finish: contrast is judged on the settled screen
  await page.addScriptTag({ content: AXE });
  const r = await page.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, sample: v.nodes[0]?.target?.join(' ') })));
  report.a11y[name] = r;
  if (r.some((v) => v.impact === 'critical' || v.impact === 'serious')) failed = true;
}
const heap = async (cdp) => {
  const m = await cdp.send('Performance.getMetrics');
  return +(m.metrics.find((x) => x.name === 'JSHeapUsedSize').value / 1048576).toFixed(1);
};

(async () => {
  const browser = await chromium.launch();
  for (const [label, opts] of [['desktop', { viewport: { width: 1366, height: 860 }, locale: 'en-US' }], ['phone', { ...devices['Pixel 7'], locale: 'en-US' }]]) {
    const ctx = await browser.newContext(opts);
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Performance.enable');
    if (label === 'phone') await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    const t0 = Date.now();
    await page.goto(BASE);
    await page.waitForSelector('.title');
    const nav = await page.evaluate(() => {
      const n = performance.getEntriesByType('navigation')[0];
      const fcp = performance.getEntriesByName('first-contentful-paint')[0];
      const bytes = performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || 0), 0) + (n.transferSize || 0);
      return { domContentLoadedMs: Math.round(n.domContentLoadedEventEnd), fcpMs: Math.round(fcp?.startTime ?? -1), transferredKB: Math.round(bytes / 1024) };
    });
    report.load[label] = { ...nav, menuVisibleMs: Date.now() - t0, network: label === 'phone' ? 'Fast 3G-like (1.6 Mb/s, 150 ms)' : 'local' };
    report.memoryMB[`${label}:menu`] = await heap(cdp);
    if (label === 'desktop') await axe(page, 'main menu');

    // Grimoire hub + Tale III (largest tale), edit latency at 4x CPU throttle
    await page.goto(BASE + '?grimoire');
    await page.waitForSelector('.grimoire-hub');
    if (label === 'desktop') await axe(page, 'grimoire hub (intro dialog)');
    await page.getByRole('button', { name: en['grimoire.intro.go'] }).click();
    if (label === 'desktop') await axe(page, 'grimoire hub');
    await page.goto(BASE + '?tale=G03');
    await page.waitForSelector('.tale-screen');
    if (await page.locator('.tale-tip').isVisible()) await page.locator('.tale-tip button').click();
    if (label === 'desktop') await axe(page, 'tale screen');
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const times = [];
    const tap = (loc) => (label === 'phone' ? loc.tap() : loc.click());
    for (const [i, scene, who] of [[0, 'deep_woods', ['hunter', 'fenrir']], [1, 'village', ['rose', 'redhood', 'hunter']], [2, 'cottage', ['fenrir', 'rose']], [3, 'deep_woods', ['hunter', 'fenrir']]]) {
      await page.getByRole('tab', { name: 'Scenes' }).click();
      await tap(page.locator('.palette .card', { hasText: en[`scene.${scene}.name`] }).first());
      await tap(page.locator(`[data-drop-panel="${i}"]`));
      await page.getByRole('tab', { name: 'Characters' }).click();
      for (const c of who) {
        await tap(page.locator('.palette .card', { hasText: en[`char.${c}.name`] }).first());
        const s = Date.now();
        await tap(page.locator(`[data-drop-panel="${i}"]`));
        await page.waitForFunction((n) => document.querySelectorAll(`[data-drop-panel="${n}"] .actor`).length > 0, i);
        times.push(Date.now() - s);
      }
    }
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    times.sort((a, b) => a - b);
    report.editMs[label] = { cpuThrottle: '4x', median: times[Math.floor(times.length / 2)], p95: times[Math.floor(times.length * 0.95)], max: times.at(-1) };
    report.memoryMB[`${label}:tale III, 4 panels`] = await heap(cdp);
    await page.screenshot({ path: `${OUT}/qa-${label}-tale.png` });

    // Save + restore: the draft and the branch survive a reload (and a cold start).
    const before = await page.locator('[data-drop-panel] .actor').count();
    await page.waitForTimeout(400);
    await page.reload();
    await page.waitForSelector('.tale-screen');
    report.save[label] = { actorsBefore: before, actorsAfterReload: await page.locator('[data-drop-panel] .actor').count() };
    if (report.save[label].actorsAfterReload !== before) failed = true;

    // PWA: service worker controls the page, the tale opens offline.
    await page.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => {});
    const controlled = await page.evaluate(() => !!navigator.serviceWorker?.controller);
    await ctx.setOffline(true);
    let offlineOk = false;
    try {
      await page.goto(BASE + '?tale=G03');
      await page.waitForSelector('.tale-screen', { timeout: 8000 });
      offlineOk = (await page.locator('[data-drop-panel] .actor').count()) === before;
    } catch { /* stays false */ }
    await ctx.setOffline(false);
    const manifest = await (await page.request.get(BASE + 'manifest.webmanifest')).json();
    report.pwa[label] = { serviceWorkerControls: controlled, offlineTaleWithSavedDraft: offlineOk, manifest: { name: manifest.name, display: manifest.display, icons: manifest.icons?.length ?? 0 } };
    if (!controlled || !offlineOk) failed = true;

    if (label === 'desktop') {
      await page.goto(BASE);
      await page.getByRole('button', { name: en['menu.chronicle'] }).click();
      await page.getByRole('button', { name: en['feedback.title'] }).click();
      await axe(page, 'feedback form');
      await page.goto(BASE);
      await page.locator('.mode-classic').click();
      await axe(page, 'classic tales');
      await page.locator('.mode-story').click();
      await page.locator('.level-card').first().click();
      await page.waitForSelector('.panel');
      await axe(page, 'classic level');
    }
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(`${OUT}/qa-report.json`, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 1));
  process.exitCode = failed ? 1 : 0;
})();
