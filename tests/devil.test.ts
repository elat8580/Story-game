import { describe, expect, it } from 'vitest';
import { DB } from '../src/data/world';
import { P } from '../src/data/levels/chapter1';
import { brokenConstraints, evaluate, isWin } from '../src/engine/conditions';
import { simulate } from '../src/engine/simulate';
import type { Board, LevelDef } from '../src/engine/types';

/** A sandbox level with everyone and everything, so each mechanic can be probed in isolation. */
const base = (over: Partial<LevelDef> = {}): LevelDef => ({
  id: 'T', mode: 'devil', chapter: 1, index: 1, difficulty: 1, panels: 10, slotsPerPanel: 4,
  cast: Object.keys(DB.characters),
  scenes: Object.keys(DB.scenes),
  items: Object.keys(DB.items),
  win: { event: { type: 'never' } },
  parPanels: 1, solutions: [], counterexamples: [],
  ...over,
});
const run = (b: Board, over: Partial<LevelDef> = {}) => simulate(base(over), b, DB);
const types = (b: Board, over: Partial<LevelDef> = {}) => run(b, over).final.events.map((e) => e.type);

describe('pacts and their fine print', () => {
  it('a desperate soul signs; the wish and the clause depend on what they want', () => {
    const s = run([P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer')]);
    expect(s.final.contracts).toHaveLength(1);
    expect(s.final.contracts[0]).toMatchObject({ signer: 'oliver', wish: 'comfort', clause: 'no_mirror', status: 'active' });
    expect(s.final.chars.oliver.flags).toContain('soul_sold');
  });
  it('content souls are not tempted, and an angel helps the desperate resist', () => {
    expect(types([P('devil_contract', 'oliver', 'lucifer')])).toContain('not_tempted');
    const s = run([P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer', 'gabriel')]);
    expect(s.final.contracts).toHaveLength(0);
    expect(s.final.notes['resisted:lucifer']).toContain('oliver');
  });
  it('a wise companion reads the fine print; the undead have no soul to give', () => {
    const wise = run([P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer', 'eleanor')]);
    expect(wise.final.contracts[0].status).toBe('outwitted');
    expect(wise.final.chars.oliver.flags).not.toContain('soul_sold');
    const undead = run([P('argument', 'dracula', 'rose'), P('devil_contract', 'dracula', 'lucifer')]);
    expect(undead.final.events.find((e) => e.type === 'devil_outwitted')?.data?.how).toBe('no_soul');
  });
  it('holy ground breaks a resurrection pact and the dead are taken back', () => {
    const init = { dead: ['rose'], relations: [{ a: 'adrian', b: 'rose', aff: 3, love: true }] };
    const b = [P('funeral', 'adrian', 'rose'), P('devil_contract', 'adrian', 'lucifer')];
    expect(run(b, { initial: init }).final.chars.rose.alive).toBe(true);
    const s = run([...b, P('church', 'adrian')], { initial: init });
    expect(s.final.contracts[0].status).toBe('broken');
    expect(s.final.chars.rose.alive).toBe(false);
    expect(s.final.chars.adrian.flags).toContain('soul_sold');
  });
  it('a love pact breaks the moment the beloved learns of it', () => {
    const init = { relations: [{ a: 'oliver', b: 'rose', aff: 2, love: true }] };
    const b = [P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer'), P('balcony', 'oliver', 'rose')];
    expect(run(b, { initial: init }).final.romances['oliver|rose']?.status).toBe('together');
    const s = run([...b, P('magic_mirror', 'oliver', 'rose')], { initial: init });
    expect(s.final.contracts[0].status).toBe('broken');
    expect(s.final.romances['oliver|rose'].status).toBe('broken');
  });
  it('riches forbid love; power and revenge forbid mercy', () => {
    const greedy = run([P('argument', 'felix', 'roland'), P('devil_contract', 'felix', 'lucifer'), P('ball', 'felix', 'rose')], { initial: { objects: { jewel: 'aldric' } } });
    expect(greedy.final.objects.jewel).toBeNull();
    const power = run([P('argument', 'victor', 'isadora'), P('devil_contract', 'victor', 'lucifer'), P('tavern', 'victor', 'sebastian')], { initial: { ruler: 'aldric', objects: { crown: 'aldric' } } });
    expect(power.final.ruler).toBeNull();
  });
  it('the Narrator rewrites a pact; repentance before an angel annuls it', () => {
    const k = { contracts: [{ signer: 'rose', devil: 'lucifer', wish: 'comfort', clause: 'no_mirror' as const }] };
    expect(run([P('crossroads', 'narrator', 'rose')], { initial: k }).final.chars.rose.flags).not.toContain('soul_sold');
    const guilt = run([P('church', 'rose', 'gabriel')], { initial: { ...k, emotions: [{ who: 'rose', emotion: 'guilt' }] } });
    expect(guilt.final.contracts[0].status).toBe('void');
  });
});

describe('temptation, manipulation and illusions', () => {
  it("the devil's gift: the kind refuse, the first willing soul gets a wish and a heart of stone", () => {
    const s = run([P('village', 'rose', 'felix', 'devils_gift')], { initial: { objects: { jewel: 'aldric' } } });
    expect(s.final.events.map((e) => e.type)).toEqual(expect.arrayContaining(['refused_gift', 'opened_gift', 'heart_turned_to_stone']));
    expect(s.final.chars.felix.curses).toContain('stone_heart');
    expect(s.final.chars.rose.curses).toHaveLength(0);
  });
  it('a masked devil fools even the kind (but never the wise)', () => {
    const s = run([P('ball', 'lucifer', 'mask'), P('village', 'lucifer', 'rose', 'devils_gift')]);
    expect(s.final.events.some((e) => e.type === 'opened_gift' && e.actor === 'rose')).toBe(true);
    const w = run([P('ball', 'lucifer', 'mask'), P('village', 'lucifer', 'eleanor', 'devils_gift')]);
    expect(w.final.events.some((e) => e.type === 'opened_gift')).toBe(false);
  });
  it("Lilith turns love into hatred (breaking promises) and hatred into enchanted love; the wise and holy ground resist", () => {
    const init = { romances: [{ a: 'adrian', b: 'rose', status: 'together' as const }], relations: [{ a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true, mutual: true }] };
    const s = run([P('bridge', 'adrian', 'rose'), P('village', 'adrian', 'rose', 'lilith')], { initial: init });
    expect(s.final.chars.adrian.rel.rose.aff).toBeLessThanOrEqual(-2);
    expect(s.final.promises.some((p) => p.broken)).toBe(true);
    const holy = run([P('church', 'adrian', 'rose', 'lilith')], { initial: init });
    expect(holy.final.chars.adrian.rel.rose.love).toBe(true);
    const hate = run([P('tavern', 'rose', 'felix', 'lilith')], { initial: { relations: [{ a: 'rose', b: 'felix', aff: -3 }] } });
    expect(hate.final.chars.rose.rel.felix.love).toBe(true);
    const wise = run([P('village', 'eleanor', 'felix', 'lilith')], { initial: { relations: [{ a: 'eleanor', b: 'felix', aff: -3 }] } });
    expect(wise.final.chars.eleanor.rel.felix.love).toBe(false);
  });
  it('a vision splits a couple; the mirror dispels it', () => {
    const init = { romances: [{ a: 'adrian', b: 'rose', status: 'together' as const }], relations: [{ a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true, mutual: true }] };
    const s = run([P('hall_of_illusions', 'lucifer', 'adrian')], { initial: init });
    expect(s.final.romances['adrian|rose'].status).toBe('broken');
    expect(s.final.chars.rose.rel.lucifer?.love ?? false).toBe(false); // it never really happened
    const d = run([P('hall_of_illusions', 'lucifer', 'adrian'), P('magic_mirror', 'adrian')], { initial: init });
    expect(d.final.events.some((e) => e.type === 'illusion_dispelled')).toBe(true);
  });
  it('Lilith swaps the faces of a desperate soul and the next mortal; the wise restore them', () => {
    const init = { ruler: 'aldric', objects: { crown: 'aldric' } };
    const s = run([P('argument', 'aldric', 'rose'), P('hall_of_illusions', 'lilith', 'aldric', 'oliver')], { initial: init });
    expect(s.final.ruler).toBe('oliver');
    expect(s.final.chars.oliver.role).toBe('monarch');
    expect(s.final.chars.oliver.flags).toContain('swapped');
    const back = run([P('argument', 'aldric', 'rose'), P('hall_of_illusions', 'lilith', 'aldric', 'oliver'), P('library', 'oliver', 'eleanor')], { initial: init });
    expect(back.final.ruler).toBe('aldric');
    expect(back.final.chars.oliver.flags).not.toContain('swapped');
    expect(types([P('hall_of_illusions', 'lilith', 'aldric', 'oliver')], { initial: init })).not.toContain('identity_swapped');
  });
  it('in public the devil spills secrets; holy water keeps demons out', () => {
    const init = { romances: [{ a: 'victor', b: 'eleanor', status: 'engaged' as const }], relations: [{ a: 'victor', b: 'eleanor', aff: 3, trust: 2, love: true, mutual: true }] };
    const s = run([P('bedroom', 'victor', 'aurora'), P('wedding', 'victor', 'eleanor', 'lucifer')], { initial: init });
    expect(s.final.romances['eleanor|victor'].status).toBe('broken');
    expect(types([P('devil_contract', 'lucifer', 'oliver', 'holy_water')])).toContain('repelled');
  });
});

describe('damnation and the devil\'s defeat', () => {
  it('infernal curses resist a kiss but yield to a blessing', () => {
    const init = { relations: [{ a: 'morgana', b: 'lucian', aff: -3 }, { a: 'aurora', b: 'lucian', aff: 3, trust: 2, love: true, mutual: true }] };
    const b = [P('argument', 'morgana', 'lucian'), P('devil_contract', 'morgana', 'lucifer'), P('garden', 'aurora', 'lucian')];
    const s = run(b, { initial: init });
    expect(s.final.chars.lucian.curses.length).toBe(1);
    expect(s.final.events.some((e) => e.type === 'kiss_failed')).toBe(true);
    expect(run([...b, P('church', 'lucian', 'gabriel')], { initial: init }).final.chars.lucian.curses).toHaveLength(0);
  });
  it('a demon can love only the holy or someone who resisted; in love he loses his power and hell freezes', () => {
    expect(run([P('garden', 'lucifer', 'rose')]).final.chars.lucifer.rel.rose?.love ?? false).toBe(false);
    const s = run([P('village', 'rose', 'devils_gift'), P('garden', 'lucifer', 'rose')]);
    expect(s.final.chars.lucifer.rel.rose.love).toBe(true);
    expect(s.final.chars.lucifer.flags).toContain('powerless');
    const init = { dead: ['felix'], flags: [{ who: 'felix', flag: 'damned' }] };
    const h = run([P('village', 'rose', 'devils_gift'), P('garden', 'lucifer', 'rose'), P('hell', 'lucifer')], { initial: init });
    expect(h.final.chars.felix.alive).toBe(true);
    expect(types([P('village', 'rose', 'devils_gift'), P('garden', 'lucifer', 'rose'), P('village', 'oliver'), P('devil_contract', 'lucifer', 'oliver')])).toContain('devil_powerless');
    expect(types([P('village', 'rose', 'devils_gift'), P('garden', 'lucifer', 'rose'), P('devil_contract', 'lucifer', 'oliver')])).not.toContain('devil_powerless');
  });
  it('the devil regrets a pact with someone he loves', () => {
    const s = run(
      [P('village', 'rose', 'devils_gift'), P('argument', 'rose', 'victor'), P('devil_contract', 'rose', 'lucifer'), P('garden', 'lucifer', 'rose')],
      { initial: { relations: [{ a: 'rose', b: 'oliver', aff: 2, love: true }] } },
    );
    expect(s.final.events.some((e) => e.type === 'devil_regret')).toBe(true);
    expect(s.final.chars.rose.flags).not.toContain('soul_sold');
  });
  it('immortals are immune to love potions', () => {
    expect(types([P('cemetery', 'lucifer', 'rose', 'love_potion')])).toContain('potion_no_effect');
  });
});

describe('challenge rules (constraints) and new conditions', () => {
  const lvl = base({
    win: { event: { type: 'fell_in_love' } },
    constraints: [{ kind: 'maxCast', n: 2 }, { kind: 'uniqueScenes' }, { kind: 'forbidEvents', types: ['became_couple'], key: 'x' }],
  });
  it('a story that wins the goal still loses if it breaks a rule', () => {
    const ok = simulate(lvl, [P('garden', 'adrian', 'eleanor')], DB);
    expect(isWin({ sim: ok, level: lvl })).toBe(true);
    const tooMany = simulate(lvl, [P('ball', 'adrian', 'rose', 'oliver')], DB);
    expect(brokenConstraints({ sim: tooMany, level: lvl })).toContain(0);
    const repeated = simulate(lvl, [P('village', 'adrian', 'eleanor'), P('village', 'adrian', 'eleanor')], DB);
    expect(brokenConstraints({ sim: repeated, level: lvl })).toContain(1);
    const forbidden = simulate(lvl, [P('ball', 'adrian', 'rose')], DB);
    expect(brokenConstraints({ sim: forbidden, level: lvl })).toEqual([2]);
    expect(isWin({ sim: forbidden, level: lvl })).toBe(false);
  });
  it('every / countWhere / rel / same / roleChanged evaluate deterministically', () => {
    const l = base({ cast: ['adrian', 'rose', 'oliver'] });
    const sim = simulate(l, [P('ball', 'adrian', 'rose', 'oliver')], DB);
    const env = { sim, level: l };
    expect(evaluate({ countWhere: { vars: ['x'], where: { emotion: { who: '$x', is: ['love', 'joy'] } }, min: 2 } }, env)).toBe(true);
    expect(evaluate({ every: { vars: ['x'], of: ['adrian', 'rose'], where: { rel: { a: '$x', b: 'oliver', maxAff: 0 } } } }, env)).toBe(true);
    expect(evaluate({ same: { a: 'adrian', b: 'adrian' } }, env)).toBe(true);
    expect(evaluate({ roleChanged: { who: 'adrian', is: false } }, env)).toBe(true);
  });
});
