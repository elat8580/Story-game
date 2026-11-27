import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { defaultSave, loadSave, writeSave } from '../src/persistence/progress';
import { flushSave, useApp } from '../src/store/appStore';

describe('IndexedDB persistence', () => {
  it('round-trips the save file', async () => {
    const s = defaultSave('cs');
    s.levels.S01 = { completed: true, seals: { written: true, unaided: true, economy: false }, hintsUsed: 0, bestPanels: 2 };
    await writeSave(s);
    const back = await loadSave('en');
    expect(back.levels.S01.completed).toBe(true);
    expect(back.settings.lang).toBe('cs');
  });
  it('finishing a level awards seals, unlocks the next, and persists', async () => {
    const app = useApp.getState;
    app().resetProgress();
    expect(app().isUnlocked('S02')).toBe(false);
    const seals = app().finishLevel('S01', [{ scene: 'ball', slots: ['adrian', 'rose'] }, { scene: null, slots: [] }, { scene: null, slots: [] }], 0);
    expect(seals).toEqual({ written: true, unaided: true, economy: true });
    expect(app().isUnlocked('S02')).toBe(true);
    flushSave();
    await new Promise((r) => setTimeout(r, 20));
    expect((await loadSave('en')).levels.S01.completed).toBe(true);
  });
  it('switching language is stored', async () => {
    useApp.getState().setSetting('lang', 'cs');
    flushSave();
    await new Promise((r) => setTimeout(r, 20));
    expect((await loadSave('en')).settings.lang).toBe('cs');
    expect(useApp.getState().t('menu.play')).toBe('Příběhový režim');
  });
  it('secrets, stats, achievements and cosmetics persist; bursts of edits coalesce into one write', async () => {
    const app = useApp.getState;
    app().recordEggs(['hell_frozen']);
    for (let i = 0; i < 5; i++) app().recordPlacement();
    app().setCosmetic('frame', 'gilded');
    flushSave();
    await new Promise((r) => setTimeout(r, 20));
    const back = await loadSave('en');
    expect(back.eggs).toContain('hell_frozen');
    expect(back.stats.panelsPlaced).toBe(5);
    expect(back.achievements).toContain('first_story');
    expect(back.cosmetics.frame).toBe('gilded');
    expect(app().notices.some((n) => n.kind === 'egg' && n.id === 'hell_frozen')).toBe(true);
  });
});

import { BACKUP_KEY, exportSaveFile, importSaveFile, SAVE_KEY } from '../src/persistence/progress';
import { kvGet, kvSet } from '../src/persistence/db';
describe('safe saves', () => {
  it('a corrupted save falls back to the previous good copy', async () => {
    const a = defaultSave('en');
    a.eggs = ['first'];
    await writeSave(a);
    const b = { ...a, eggs: ['first', 'second'] };
    await writeSave(b);
    expect((await loadSave('en')).eggs).toEqual(['first', 'second']);
    const rec = (await kvGet<{ json: string; sum: string }>(SAVE_KEY))!;
    await kvSet(SAVE_KEY, { ...rec, json: rec.json.slice(0, 40) }); // truncated write
    expect((await loadSave('en')).eggs).toEqual(['first']);
    expect(await kvGet(BACKUP_KEY)).toBeTruthy();
  });
  it('legacy saves (before checksums) still load', async () => {
    const legacy = { ...defaultSave('en'), eggs: ['old'] };
    await kvSet(SAVE_KEY, legacy);
    expect((await loadSave('en')).eggs).toEqual(['old']);
  });
  it('a backup file round-trips and a tampered one is rejected', () => {
    const s = { ...defaultSave('cs'), eggs: ['x'] };
    const f = exportSaveFile(s);
    expect(importSaveFile(f, 'cs')?.eggs).toEqual(['x']);
    expect(importSaveFile(f.replace('\\"x\\"', '\\"y\\"'), 'cs')).toBeNull();
    expect(f).toContain('\\"x\\"');
    expect(importSaveFile('nonsense', 'cs')).toBeNull();
  });
});
