import { describe, expect, it } from 'vitest';
import { DB } from '../src/data/world';
import { LEVELS, PANEL_RANGE } from '../src/data/levels';
import { isWin } from '../src/engine/conditions';
import { simulate } from '../src/engine/simulate';
import { validateAll } from '../src/engine/validator';
import { LOCALES } from '../src/i18n';

/** The level validator: no level counts as done unless this passes. */
describe('level validator', () => {
  it('reports no errors for any level (incl. brute-force par check)', () => {
    const issues = validateAll(LEVELS, DB, { locales: LOCALES, panelRange: PANEL_RANGE, checkPar: true });
    const errors = issues.filter((i) => i.severity === 'error');
    expect(errors, JSON.stringify(errors, null, 2)).toEqual([]);
  });

  it('detects broken levels', () => {
    const bad = { ...LEVELS[0], id: 'BAD', cast: [...LEVELS[0].cast, 'nobody'] };
    expect(validateAll([bad], DB).some((i) => i.message.includes('unknown character'))).toBe(true);
    const unsolvable = { ...LEVELS[0], id: 'BAD2', solutions: [[{ scene: 'village', slots: ['adrian', 'rose'] }]] };
    expect(validateAll([unsolvable], DB).some((i) => i.message.includes('does not win'))).toBe(true);
    const missingScene = { ...LEVELS[0], id: 'BAD3', scenes: ['volcano'] };
    expect(validateAll([missingScene], DB).some((i) => i.message.includes('unknown scene'))).toBe(true);
  });
});

describe.each(LEVELS.map((l) => [l.id, l] as const))('level %s', (_id, level) => {
  it('every reference solution wins (each is a distinct story)', () => {
    for (const s of level.solutions) expect(isWin({ sim: simulate(level, s, DB), level })).toBe(true);
    expect(level.solutions.length).toBeGreaterThanOrEqual(2);
  });
  it('every counterexample fails', () => {
    for (const s of level.counterexamples) expect(isWin({ sim: simulate(level, s, DB), level })).toBe(false);
  });
  it('the empty board fails', () => {
    expect(isWin({ sim: simulate(level, [], DB), level })).toBe(false);
  });
  it('removing any single panel of the first solution re-evaluates (and the par solution needs all its panels)', () => {
    const sol = level.solutions.reduce((a, b) => (b.length < a.length ? b : a));
    for (let i = 0; i < sol.length; i++) {
      const cut = sol.filter((_, j) => j !== i);
      expect(isWin({ sim: simulate(level, cut, DB), level })).toBe(false);
    }
  });
  it('removing a protagonist from the whole story, or the final scene, breaks every solution', () => {
    for (const sol of level.solutions) {
      const noScene = sol.map((p, i) => (i === sol.length - 1 ? { ...p, scene: null } : p));
      expect(isWin({ sim: simulate(level, noScene, DB), level })).toBe(false);
      const last = sol[sol.length - 1].slots.filter((s) => s && level.cast.includes(s));
      for (const who of last.slice(0, 2)) {
        const without = sol.map((p) => ({ ...p, slots: p.slots.filter((s) => s !== who) }));
        expect(isWin({ sim: simulate(level, without, DB), level }), `${level.id} without ${who}`).toBe(false);
      }
    }
  });
});
