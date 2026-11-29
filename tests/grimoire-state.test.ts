/** Grimoire of Fate: versioned story state, branches of fate, resolving Echoes across a cycle. */
import { describe, expect, it } from 'vitest';
import { DB } from '../src/data/world';
import { anyEnding, reachedEnding } from '../src/engine/fate/endings';
import { simulate } from '../src/engine/simulate';
import type { EndingDef, LevelDef, Panel } from '../src/engine/types';
import { canonBoard, resolveTale, type CycleDef } from '../src/game/grimoire/resolve';
import { activeBranch, canonPath, completeTale, defaultGrimoire, migrateGrimoire, saveTaleDraft, switchBranch, taleOpen } from '../src/game/grimoire/state';
import { defaultSave } from '../src/persistence/progress';

const P = (scene: string, ...slots: string[]): Panel => ({ scene, slots });
const TALES = ['t1', 't2', 't3'];

describe('branches of fate', () => {
  it('a new grimoire has one empty road; only the first tale is open', () => {
    const g = defaultGrimoire();
    expect(g.branches).toHaveLength(1);
    expect(taleOpen(g, TALES, 't1')).toBe(true);
    expect(taleOpen(g, TALES, 't2')).toBe(false);
  });

  it('telling tales in order extends the same branch', () => {
    let g = completeTale(defaultGrimoire(), TALES, 't1', 'bright', [P('garden', 'adrian')]);
    g = completeTale(g, TALES, 't2', 'twisted', [P('village', 'rose')]);
    expect(g.branches).toHaveLength(1);
    expect(canonPath(activeBranch(g), TALES)).toEqual(['t1:bright', 't2:twisted']);
    expect(taleOpen(g, TALES, 't3')).toBe(true);
  });

  it('re-telling an earlier tale forks a new branch and never loses the original road', () => {
    let g = completeTale(defaultGrimoire(), TALES, 't1', 'bright', [P('garden', 'adrian')]);
    g = completeTale(g, TALES, 't2', 'twisted', [P('village', 'rose')]);
    const original = structuredClone(activeBranch(g));
    g = completeTale(g, TALES, 't1', 'bitter', [P('forest', 'rose')]);
    expect(g.branches).toHaveLength(2);
    expect(g.branches.find((b) => b.id === original.id)).toEqual(original);
    const fork = activeBranch(g);
    expect(fork.parent).toBe(original.id);
    expect(fork.forkedAt).toBe('t1');
    expect(canonPath(fork, TALES)).toEqual(['t1:bitter']);
    expect(taleOpen(g, TALES, 't3')).toBe(false);
    g = switchBranch(g, original.id);
    expect(canonPath(activeBranch(g), TALES)).toEqual(['t1:bright', 't2:twisted']);
  });

  it('re-telling the last tale the same way changes nothing; a different ending forks', () => {
    const b = [P('garden', 'adrian')];
    const g1 = completeTale(defaultGrimoire(), TALES, 't1', 'bright', b);
    expect(completeTale(g1, TALES, 't1', 'bright', b)).toBe(g1);
    const g2 = completeTale(g1, TALES, 't1', 'twisted', b);
    expect(g2.branches).toHaveLength(2);
    expect(g2.branches[0].canon.t1.ending).toBe('bright');
  });

  it('drafts are per branch', () => {
    const g = saveTaleDraft(defaultGrimoire(), 't1', [P('garden', 'adrian')]);
    expect(activeBranch(g).drafts.t1).toEqual([P('garden', 'adrian')]);
  });

  it('migration never throws and repairs damaged state', () => {
    expect(migrateGrimoire(undefined)).toEqual(defaultGrimoire());
    expect(migrateGrimoire({ v: 99 })).toEqual(defaultGrimoire());
    expect(migrateGrimoire({ v: 1, branches: [] })).toEqual(defaultGrimoire());
    const repaired = migrateGrimoire({ v: 1, active: 'zz', seq: 0, branches: [{ id: 'b3', canon: { t1: { ending: 'x', board: 'oops' }, t2: { ending: 'y', board: [] } } }] });
    expect(repaired.active).toBe('b3');
    expect(Object.keys(repaired.branches[0].canon)).toEqual(['t2']);
    expect(repaired.seq).toBeGreaterThanOrEqual(4);
    const roundTrip = completeTale(defaultGrimoire(), TALES, 't1', 'bright', [P('garden', 'adrian')]);
    expect(migrateGrimoire(JSON.parse(JSON.stringify(roundTrip)))).toEqual(roundTrip);
  });

  it('saves from before the Grimoire stay valid (no grimoire field)', () => {
    const old = defaultSave('en');
    expect(old.grimoire).toBeUndefined();
  });
});

describe('resolving Echoes across a cycle', () => {
  const e1: EndingDef[] = [
    { id: 'love', tier: 'bright', win: { romance: { a: 'adrian', b: 'rose', status: ['together'] } } },
    { id: 'lost', tier: 'bitter', win: { event: { type: 'lost_in_forest', actor: 'rose' } } },
  ];
  const e2: EndingDef[] = [
    { id: 'wed', tier: 'bright', win: { romance: { a: 'adrian', b: 'rose', status: ['engaged'] } } },
    { id: 'alone', tier: 'bitter', win: { all: [{ echo: { tale: 't1', ending: ['lost'] } }, { emotion: { who: 'rose', is: ['fear'] } }] } },
  ];
  const base = { mode: 'grimoire' as const, chapter: 1, difficulty: 1 as const, panels: 3, slotsPerPanel: 3, cast: ['adrian', 'rose'], items: ['ring'], parPanels: 1, solutions: [], counterexamples: [] };
  const t1: LevelDef = { ...base, id: 't1', index: 1, scenes: ['garden', 'forest'], endings: e1, win: anyEnding(e1), endingSolutions: { love: [[P('garden', 'adrian', 'rose')]], lost: [[P('forest', 'rose')]] } };
  const t2: LevelDef = { ...base, id: 't2', index: 2, scenes: ['bridge', 'village'], endings: e2, win: anyEnding(e2), echo: { from: 't1' } };
  const cycle: CycleDef = { id: 'c', tales: ['t1', 't2'] };
  const tales = { t1, t2 };

  it('the next tale starts where the canon ended', () => {
    const g = completeTale(defaultGrimoire(), cycle.tales, 't1', 'love', [P('garden', 'adrian', 'rose')]);
    const lvl = resolveTale('t2', cycle, activeBranch(g), tales, DB);
    const sim = simulate(lvl, [P('village', 'adrian', 'rose', 'ring')], DB);
    expect(sim.initial.romances['adrian|rose']?.status).toBe('together');
    expect(reachedEnding({ sim, level: lvl })?.id).toBe('wed');
  });

  it('another canon makes another tale: the same board means something else', () => {
    const g = completeTale(defaultGrimoire(), cycle.tales, 't1', 'lost', [P('forest', 'rose')]);
    const lvl = resolveTale('t2', cycle, activeBranch(g), tales, DB);
    const sim = simulate(lvl, [P('village', 'adrian', 'rose', 'ring')], DB);
    expect(sim.initial.romances['adrian|rose']).toBeUndefined();
    // Not a wedding: Rose came back from the forest afraid, and that is how this story ends.
    expect(reachedEnding({ sim, level: lvl })?.id).toBe('alone');
  });

  it('a stored board that no longer tells its ending falls back to the reference story', () => {
    expect(canonBoard(t1, 'love', [P('forest', 'rose')], DB)).toEqual([P('garden', 'adrian', 'rose')]);
  });

  it('resolution is memoised and deterministic', () => {
    const g = completeTale(defaultGrimoire(), cycle.tales, 't1', 'love', [P('garden', 'adrian', 'rose')]);
    expect(resolveTale('t2', cycle, activeBranch(g), tales, DB)).toBe(resolveTale('t2', cycle, activeBranch(g), tales, DB));
  });
});
