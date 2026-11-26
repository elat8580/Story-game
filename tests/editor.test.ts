import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { DB } from '../src/data/world';
import { LEVELS, LEVELS_BY_ID, registerCustomLevel } from '../src/data/levels';
import { exportLevel, parseLevel } from '../src/engine/levelSchema';
import { validateLevel } from '../src/engine/validator';
import { isWin } from '../src/engine/conditions';
import { simulate } from '../src/engine/simulate';
import { duplicateLevel, newLevel, nextId, TEMPLATES, toggle } from '../src/editor/editorOps';
import { loadEditorLevels, saveEditorLevels } from '../src/editor/storage';
import { effectiveLocales, translate } from '../src/i18n';

describe('level schema (import / export)', () => {
  it('every campaign level round-trips through export → import unchanged', () => {
    for (const l of LEVELS) {
      const r = parseLevel(exportLevel(l));
      expect(r.errors).toEqual([]);
      expect(r.level).toEqual(l);
    }
  });
  it('rejects malformed input with precise messages', () => {
    expect(parseLevel('{not json').errors[0]).toMatch(/^JSON/);
    const base = JSON.parse(exportLevel(LEVELS[0]));
    expect(parseLevel({ ...base, id: 'bad id!' }).errors.join()).toMatch(/id/);
    expect(parseLevel({ ...base, win: { romance: { a: '$z', b: '$y', status: ['together'] } } }).errors.join()).toMatch(/not bound/);
    expect(parseLevel({ ...base, win: { banana: 1 } }).errors.join()).toMatch(/exactly one/);
    expect(parseLevel({ ...base, solutions: [[{ slots: 3 }]] }).errors.join()).toMatch(/solutions\[0\]/);
    expect(parseLevel({ ...base, difficulty: 9 }).errors.join()).toMatch(/difficulty/);
  });
  it('all editor templates are well-formed conditions', () => {
    for (const [k, t] of Object.entries(TEMPLATES)) {
      const r = parseLevel({ ...JSON.parse(exportLevel(LEVELS[0])), win: t.cond });
      expect(r.errors, k).toEqual([]);
    }
  });
});

describe('editor workflow', () => {
  it('a new level becomes valid once solutions/counterexamples are recorded from the bench', () => {
    const l = newLevel('CUSTOM-T1');
    registerCustomLevel(l);
    let issues = validateLevel(l, DB, { locales: effectiveLocales() });
    expect(issues.some((i) => i.message.includes('no reference solution'))).toBe(true);
    const sol = [{ scene: 'ball', slots: ['adrian', 'rose'] }];
    const sol2 = [{ scene: 'garden', slots: ['rose', 'adrian'] }];
    const counter = [{ scene: 'garden', slots: ['adrian'] }];
    expect(isWin({ sim: simulate(l, sol, DB), level: l })).toBe(true);
    expect(issues.some((i) => i.message.includes('hint1'))).toBe(true); // hints are mandatory
    const texts = {
      en: { ...l.texts!.en, hint1: 'Romance needs a romantic place.', hint2: 'Both must fall in love.' },
      cs: { ...l.texts!.cs, hint1: 'Romantika potřebuje romantické místo.', hint2: 'Oba se musí zamilovat.' },
    };
    const done = { ...l, texts, solutions: [sol, sol2], counterexamples: [counter] };
    registerCustomLevel(done);
    issues = validateLevel(done, DB, { locales: effectiveLocales(), checkPar: true });
    expect(issues.filter((i) => i.severity === 'error')).toEqual([]);
  });
  it('custom texts are registered for both languages and the level is playable by id', () => {
    const l = newLevel('CUSTOM-T2');
    registerCustomLevel(l);
    expect(translate('cs', 'level.CUSTOM-T2.title')).toBe('Nový příběh');
    expect(translate('en', 'level.CUSTOM-T2.goal')).toBe('Two characters become a couple.');
    expect(LEVELS_BY_ID['CUSTOM-T2'].custom).toBe(true);
    expect(() => registerCustomLevel({ ...l, id: 'S01' })).toThrow();
  });
  it('duplicating a campaign level keeps its logic and copies its texts', () => {
    const copy = duplicateLevel(LEVELS_BY_ID.S03, 'S03-COPY-1', (lang, k) => translate(lang as 'en' | 'cs', k));
    expect(copy.texts!.cs.title).toBe('Porušený slib');
    registerCustomLevel(copy);
    const errs = validateLevel(copy, DB, { locales: effectiveLocales() }).filter((i) => i.severity === 'error');
    expect(errs).toEqual([]);
  });
  it('helpers', () => {
    expect(toggle(['a'], 'a')).toEqual([]);
    expect(toggle(['a'], 'b')).toEqual(['a', 'b']);
    expect(nextId(['CUSTOM-1', 'CUSTOM-2'])).toBe('CUSTOM-3');
  });
  it('editor levels persist in IndexedDB', async () => {
    await saveEditorLevels([newLevel('CUSTOM-9')]);
    expect((await loadEditorLevels()).map((l) => l.id)).toEqual(['CUSTOM-9']);
  });
});
