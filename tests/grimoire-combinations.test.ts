/**
 * Combinations of Echoes, Whispers, Rumours and Dreams on the Wolf cycle, built only from
 * existing rules (claims of GRIMOIRE_CAMPAIGN_DESIGN.md, section 2).
 */
import { describe, expect, it } from 'vitest';
import { GRIMOIRE_BY_ID, WOLF_CYCLE, WOLF_I } from '../src/data/grimoire/wolf';
import { DB } from '../src/data/world';
import { gradeOf } from '../src/engine/fate/minds';
import { simulate } from '../src/engine/simulate';
import type { Board, Panel } from '../src/engine/types';
import { resolveTale } from '../src/game/grimoire/resolve';

const P = (scene: string, ...slots: string[]): Panel => ({ scene, slots });
const at = (canon: [string, string, Board][]) => (tale: string) =>
  resolveTale(tale, WOLF_CYCLE, { canon: Object.fromEntries(canon.map(([t, ending, board]) => [t, { ending, board }])) }, GRIMOIRE_BY_ID, DB);
const GUEST: [string, string, Board] = ['G01', 'guest', WOLF_I.endingSolutions!.guest[0]];

describe('combinations of the Grimoire mechanics (existing rules only)', () => {
  it('a secret travels between tales: only Little Red and the Wolf remember the shared bread', () => {
    const lvl = at([GUEST])('G02');
    const init = simulate(lvl, [], DB).initial;
    const bread = init.events.find((e) => e.type === 'shared_bread')!;
    expect(bread.data?.secret).toBe(true);
    expect(['redhood', 'wolf'].every((c) => init.chars[c].knows.includes(bread.id))).toBe(true);
    expect(['rose', 'oliver', 'hunter'].some((c) => init.chars[c].knows.includes(bread.id))).toBe(false);
    // Tavern gossip never spreads a secret; only a Whisper with the right voice does.
    const gossip = simulate(lvl, [P('tavern', 'redhood', 'rose', 'oliver')], DB);
    expect(gossip.final.chars.oliver.knows).not.toContain(bread.id);
  });

  it('the same Whisper means different things to different people (mother: fear, neighbour: hatred)', () => {
    const lvl = at([GUEST])('G02');
    const sim = simulate(lvl, [P('village', 'redhood', 'rose', 'oliver', 'whisper:shared_bread:wolf:redhood')], DB);
    expect(sim.final.chars.rose.emotion).toBe('fear');
    expect(sim.final.chars.oliver.rel.redhood.aff).toBeLessThanOrEqual(-3);
    expect(sim.final.chars.rose.rel.redhood.aff).toBeGreaterThan(0);
  });

  it('a false memory: a rumour dreamt leaves hatred without belief (the library has nothing to expose)', () => {
    const lvl = at([GUEST, ['G02', 'forgiveness', [P('tavern', 'rose', 'redhood', 'oliver')]]])('G03');
    // Rose walks to the Hunter's lodge; there, in a dream, she tells him the rumour.
    const sim = simulate(lvl, [{ ...P('forest_edge', 'rose', 'hunter', 'rumour:devoured:fenrir:'), dream: true }], DB);
    expect(sim.final.chars.hunter.rel.fenrir.aff).toBeLessThanOrEqual(-3);
    expect(sim.final.chars.hunter.flags.some((f) => f.startsWith('believes:'))).toBe(false);
    expect(sim.final.events.some((e) => e.type === 'lie')).toBe(false);
  });

  it('truth versus belief: the village believes the rumour, the witness knows otherwise', () => {
    const lvl = at([GUEST])('G02');
    const sim = simulate(lvl, [P('tavern', 'oliver', 'rose', 'hunter', 'rumour:devoured:wolf:')], DB);
    const lie = sim.final.events.find((e) => e.type === 'lie')!;
    expect(gradeOf(sim.final, 'rose', lie)).toBe('believed_lie');
    expect(sim.final.chars.redhood.flags).not.toContain(`believes:${lie.id}`);
  });

  it('a dream shapes the next panel: a nightmare of killing stays the hand', () => {
    const lvl = at([GUEST, ['G02', 'forgiveness', [P('tavern', 'rose', 'redhood', 'oliver')]]])('G03');
    // The Hunter tracks Fenrir to his den, dreams the hunt, and then meets him for real.
    const sim = simulate(lvl, [P('wolf_den', 'hunter'), { ...P('wolf_den', 'hunter', 'fenrir'), dream: true }, P('wolf_den', 'hunter', 'fenrir')], DB);
    expect(sim.final.events.some((e) => e.type === 'spared' && e.actor === 'hunter')).toBe(true);
    expect(sim.final.chars.fenrir.alive).toBe(true);
  });

  it('a solution that exists only in one branch: a Hunter turned beast is redeemed at the table', () => {
    // The Hunter comes to the village, believes the rumour at the tavern, and kills the Wolf when it comes out of the woods.
    const beastRoad: [string, string, Board] = ['G02', 'witch_hunt', [P('village', 'hunter'), P('tavern', 'oliver', 'rose', 'hunter', 'rumour:devoured:wolf:'), P('village', 'wolf'), P('village', 'wolf'), P('village', 'hunter', 'wolf', 'rose')]];
    const HUNGRY: [string, string, Board] = ['G01', 'hungry_wolf', WOLF_I.endingSolutions!.hungry_wolf[0]];
    const g2 = simulate(at([HUNGRY])('G02'), beastRoad[2], DB);
    const hunterIsBeast = g2.final.chars.hunter.flags.includes('monster');
    expect(hunterIsBeast).toBe(true);
    const lvl = at([HUNGRY, beastRoad])('G03');
    const init = simulate(lvl, [], DB).initial;
    expect(init.chars.hunter.flags.includes('monster')).toBe(hunterIsBeast);
    if (hunterIsBeast) {
      // Rose and the Hunter walk to Grandmother's (he knows the way), where she takes him in.
      const sim = simulate(lvl, [P('cottage', 'rose', 'hunter'), P('cottage', 'rose', 'hunter'), P('cottage', 'rose', 'hunter')], DB);
      expect(sim.final.chars.hunter.flags).not.toContain('monster');
      expect(sim.final.chars.hunter.flags).toContain('peaceful');
    }
  });
});

describe('long-term dreams and changing motivations (Echo rules)', () => {
  it('a dream travels into the next tale with the dreamer — still only a dream', () => {
    const dreamII: Board = [{ ...P('deep_woods', 'hunter', 'wolf'), dream: true }, P('village', 'wolf', 'rose', 'hunter')];
    const HUNGRY: [string, string, Board] = ['G01', 'hungry_wolf', WOLF_I.endingSolutions!.hungry_wolf[0]];
    const g2 = simulate(at([HUNGRY])('G02'), dreamII, DB);
    expect(g2.final.dreams?.some((e) => e.type === 'slew' && e.actor === 'hunter')).toBe(true);
    const lvl = at([HUNGRY, ['G02', 'banishment', dreamII]])('G03');
    const init = simulate(lvl, [], DB).initial;
    const remembered = (init.dreams ?? []).find((e) => e.type === 'slew' && e.actor === 'hunter')!;
    expect(remembered).toBeDefined();
    expect(init.notes['dreams:hunter']).toContain(remembered.id);
    expect(init.events.some((e) => e.type === 'slew' && e.data?.dream)).toBe(false);
    // Two tales later, the old nightmare still stays his hand — no new ink needed.
    const sim = simulate(lvl, [P('deep_woods', 'hunter', 'fenrir')], DB);
    expect(sim.final.events.some((e) => e.type === 'spared' && e.actor === 'hunter')).toBe(true);
  });

  it('the canon changes what characters want', () => {
    const stones = at([['G01', 'stones', WOLF_I.endingSolutions!.stones[0]]])('G02');
    expect(simulate(stones, [], DB).initial.chars.redhood.motivation).toBe('atonement');
    const guest = at([GUEST])('G02');
    expect(simulate(guest, [], DB).initial.chars.wolf.motivation).toBe('companionship');
    expect(simulate(guest, [], DB).initial.chars.redhood.motivation).toBe('family');
  });

  it('tales without these settings behave exactly as before (backward compatible)', () => {
    const base = GRIMOIRE_BY_ID.G01;
    expect(simulate(base, [], DB).initial.dreams).toBeUndefined();
    expect(simulate(base, [], DB).initial.chars.redhood.motivation).toBe('family');
  });
});
