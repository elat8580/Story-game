import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { defaultSave, loadSave, writeSave } from '../src/persistence/progress';
import { useApp } from '../src/store/appStore';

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
    await new Promise((r) => setTimeout(r, 20));
    expect((await loadSave('en')).levels.S01.completed).toBe(true);
  });
  it('switching language is stored', async () => {
    useApp.getState().setSetting('lang', 'cs');
    await new Promise((r) => setTimeout(r, 20));
    expect((await loadSave('en')).settings.lang).toBe('cs');
    expect(useApp.getState().t('menu.play')).toBe('Příběhový režim');
  });
});
