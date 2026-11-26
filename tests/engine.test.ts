import { describe, expect, it } from 'vitest';
import { DB } from '../src/data/world';
import { LEVELS_BY_ID } from '../src/data/levels';
import { P } from '../src/data/levels/chapter1';
import { simulate } from '../src/engine/simulate';
import { isWin } from '../src/engine/conditions';
import type { LevelDef } from '../src/engine/types';

const base = (over: Partial<LevelDef>): LevelDef => ({
  id: 'T', mode: 'story', chapter: 1, index: 1, difficulty: 1, panels: 6, slotsPerPanel: 3,
  cast: [], scenes: ['garden', 'ball', 'balcony', 'village', 'tavern', 'forest', 'bridge', 'wedding', 'argument', 'reconciliation', 'breakup', 'engagement'],
  items: ['ring', 'love_letter', 'bouquet'], win: { all: [] }, parPanels: 1, solutions: [], counterexamples: [], ...over,
});

describe('determinism', () => {
  it('same board → identical simulation', () => {
    const l = LEVELS_BY_ID.S05;
    const b = l.solutions[0];
    expect(JSON.stringify(simulate(l, b, DB))).toBe(JSON.stringify(simulate(l, b, DB)));
  });
  it('panel order matters: meeting first ruins love at first sight', () => {
    const l = LEVELS_BY_ID.S01;
    const ok = [P('ball', 'adrian', 'rose'), P('village', 'adrian', 'rose')];
    const swapped = [ok[1], ok[0]];
    expect(isWin({ sim: simulate(l, ok, DB), level: l })).toBe(true);
    expect(isWin({ sim: simulate(l, swapped, DB), level: l })).toBe(false);
  });
  it('empty panels in between are skipped without affecting the story', () => {
    const l = LEVELS_BY_ID.S03;
    const b = [P('ball', 'cedric', 'rose'), { scene: null, slots: [] }, P('bridge', 'cedric', 'rose'), P('forest', 'cedric', 'rose')];
    const sim = simulate(l, b, DB);
    expect(sim.skipped).toEqual([{ panel: 1, reason: 'empty' }]);
    expect(isWin({ sim, level: l })).toBe(true);
  });
});

describe('traits drive behaviour', () => {
  const l = base({ cast: ['adrian', 'eleanor', 'victor', 'rose', 'aurora', 'oliver'] });
  it('instant vs slow vs status love styles', () => {
    const s = simulate(l, [P('ball', 'adrian', 'eleanor', 'victor')], DB).final;
    expect(s.chars.adrian.rel.eleanor.love).toBe(true); // romantic, instant
    expect(s.chars.eleanor.rel.adrian?.love ?? false).toBe(false); // needs trust
    expect(s.chars.victor.rel.eleanor?.love ?? false).toBe(false); // commoner, below his rank
    const s2 = simulate(l, [P('ball', 'victor', 'aurora')], DB).final;
    expect(s2.chars.victor.rel.aurora.love).toBe(true); // royal
  });
  it('slow lovers fall after trust is built', () => {
    const s = simulate(l, [P('garden', 'adrian', 'eleanor'), P('garden', 'adrian', 'eleanor')], DB).final;
    expect(s.chars.eleanor.rel.adrian.love).toBe(true);
    expect(s.romances['adrian|eleanor'].status).toBe('together');
  });
  it('shy characters need a confession setting or token', () => {
    const shy = simulate(l, [P('ball', 'oliver', 'rose')], DB);
    expect(shy.final.romances['oliver|rose']).toBeUndefined();
    expect(shy.final.events.some((e) => e.type === 'too_shy' && e.actor === 'oliver')).toBe(true);
    const letter = simulate(l, [P('ball', 'oliver', 'rose', 'love_letter')], DB);
    expect(letter.final.romances['oliver|rose'].status).toBe('together');
  });
  it('cowards flee, the brave rescue', () => {
    const lv = base({ cast: ['cedric', 'roland', 'rose'] });
    const s = simulate(lv, [P('forest', 'cedric', 'roland', 'rose')], DB).final;
    expect(s.events.some((e) => e.type === 'fled' && e.actor === 'cedric')).toBe(true);
    expect(s.events.some((e) => e.type === 'rescued' && e.actor === 'roland' && e.target === 'rose')).toBe(true);
    expect(s.chars.rose.rel.cedric.aff).toBeLessThan(0);
  });
});

describe('memory and knowledge', () => {
  // Victor (ambitious) is with Rose and promised to stand by her; then leaves her for a prince.
  const lv = base({
    cast: ['victor', 'rose', 'lucian'],
    initial: { relations: [{ a: 'victor', b: 'rose', aff: 4, trust: 2, love: true, mutual: true }], romances: [{ a: 'victor', b: 'rose', status: 'together' }] },
  });
  const betrayal = [P('bridge', 'victor', 'rose'), P('ball', 'victor', 'lucian')];

  it('a character who did not witness a betrayal does not react to it', () => {
    const s = simulate(lv, betrayal, DB).final;
    const fact = s.events.find((e) => e.type === 'promise_broken')!;
    expect(fact).toBeDefined();
    expect(s.chars.lucian.knows).toContain(fact.id);
    expect(s.chars.rose.knows).not.toContain(fact.id);
    expect(s.chars.rose.emotion).toBe('joy'); // still happy from the vow — she doesn't know
  });
  it('learning it later (tavern gossip) changes behaviour', () => {
    const s = simulate(lv, [...betrayal, P('tavern', 'rose', 'lucian')], DB).final;
    const fact = s.events.find((e) => e.type === 'promise_broken')!;
    expect(s.chars.rose.knows).toContain(fact.id);
    expect(s.chars.rose.emotion).not.toBe('joy');
    expect(s.chars.rose.rel.victor.trust).toBeLessThan(0);
  });
  it('removing a panel recomputes everything after it', () => {
    const full = simulate(lv, [...betrayal, P('tavern', 'rose', 'lucian')], DB).final;
    const cut = simulate(lv, [betrayal[0], P('tavern', 'rose', 'lucian')], DB).final;
    expect(full.romances['rose|victor'].status).toBe('broken');
    expect(cut.romances['rose|victor'].status).toBe('together');
  });
  it('jealous lovers object at weddings', () => {
    const l5 = LEVELS_BY_ID.S05;
    const s = simulate(l5, [P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose', 'victor')], DB).final;
    expect(s.events.some((e) => e.type === 'wedding_objection' && e.actor === 'victor')).toBe(true);
    expect(s.romances['adrian|rose'].status).toBe('engaged');
  });
});

describe('one heart at a time', () => {
  it('a romantic who just fell in love does not fall for a second person in the same scene', () => {
    const l = LEVELS_BY_ID.S05;
    const s = simulate(l, [P('ball', 'adrian', 'rose', 'victor')], DB).final;
    expect(s.chars.rose.rel.adrian.love).toBe(true);
    expect(s.chars.rose.rel.victor?.love ?? false).toBe(false);
    expect(s.chars.adrian.rel.victor?.love ?? false).toBe(false);
    expect(s.romances['adrian|rose'].status).toBe('together');
    expect(s.chars.victor.emotion).toBe('jealousy');
  });
  it('slot order decides whom an instant heart notices first', () => {
    const l = LEVELS_BY_ID.S05;
    const s = simulate(l, [P('ball', 'rose', 'victor', 'adrian')], DB).final;
    expect(s.romances['rose|victor']?.status).toBe('together');
  });
  it('ambition still lets a taken heart stray upwards', () => {
    const lv = { ...LEVELS_BY_ID.S01, cast: ['victor', 'rose', 'aurora'], initial: { relations: [{ a: 'victor', b: 'rose', aff: 2, love: true }] } };
    const s = simulate(lv, [P('ball', 'victor', 'aurora')], DB).final;
    expect(s.chars.victor.rel.aurora.love).toBe(true);
  });
});
