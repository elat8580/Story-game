/** Story-driven places: the story decides where a panel happens; same rules in engine, preview and solver. */
import { describe, expect, it } from 'vitest';
import { DB } from '../src/data/world';
import { LEVELS } from '../src/data/levels';
import { WOLF_MAP } from '../src/data/locations';
import { GRIMOIRE_BY_ID, WOLF_CYCLE, WOLF_I } from '../src/data/grimoire/wolf';
import { simulate } from '../src/engine/simulate';
import { positionOf, resolveRoute } from '../src/engine/fate/routes';
import { resolveTale } from '../src/game/grimoire/resolve';
import type { Board, LevelDef, Panel } from '../src/engine/types';

const P = (scene: string, ...slots: string[]): Panel => ({ scene, slots });
const at = (sim: ReturnType<typeof simulate>, id: string, l: LevelDef) => positionOf(sim.final, l.map!, id);
const has = (sim: ReturnType<typeof simulate>, type: string, actor?: string) => sim.final.events.some((e) => e.type === type && (!actor || e.actor === actor));

/** Little Red in the deep woods with a Wolf she knows swallowed Grandmother: she runs. Where to depends on the way. */
const flight = (knowsTheWay: boolean): LevelDef => ({
  ...WOLF_I,
  id: 'TEST_FLIGHT',
  map: { ...WOLF_MAP, positions: { redhood: 'deep_woods', wolf: 'deep_woods', hunter: 'forest_edge' } },
  initial: {
    notes: { tales: ['wolf'] },
    flags: knowsTheWay ? [{ who: 'redhood', flag: 'knows_way' }] : [],
    events: [{ type: 'slew', actor: 'hunter', target: 'fenrir', knownBy: [] }],
    relations: [{ a: 'redhood', b: 'wolf', aff: -4, trust: -4 }],
  },
});

describe('the same action leads to different places', () => {
  it('fleeing without knowing the way ends deeper in the woods; knowing it, in the cottage', () => {
    const story: Board = [P('deep_woods', 'redhood', 'wolf')];
    const knows = simulate(flight(true), story, DB);
    const lost = simulate(flight(false), story, DB);
    expect(has(knows, 'fled', 'redhood') && has(lost, 'fled', 'redhood')).toBe(true);
    expect(at(knows, 'redhood', flight(true))).toBe('cottage');
    expect(at(lost, 'redhood', flight(false))).toBe('thicket');
  });

  it('…and the next identical card then plays in different places with different consequences', () => {
    const story: Board = [P('deep_woods', 'redhood', 'wolf'), P('cottage', 'redhood')];
    const knows = simulate(flight(true), story, DB);
    const lost = simulate(flight(false), story, DB);
    expect(knows.locations?.[1]).toBe('cottage');
    expect(has(knows, 'visited_grandma', 'redhood')).toBe(true);
    expect(lost.locations?.[1]).toBe('thicket');
    expect(has(lost, 'still_lost', 'redhood')).toBe(true);
    expect(has(lost, 'visited_grandma')).toBe(false);
  });

  it('in Tale I the Wolf cannot find the cottage until Little Red has told him the way', () => {
    const early = simulate(WOLF_I, [P('cottage', 'wolf')], DB);
    expect(early.locations?.[0]).toBe('thicket');
    expect(has(early, 'went_astray', 'wolf')).toBe(true);
    const later = simulate(WOLF_I, [P('forest_edge', 'redhood'), P('deep_woods', 'redhood', 'wolf'), P('cottage', 'wolf')], DB);
    expect(later.locations).toEqual(['forest_edge', 'deep_woods', 'cottage']);
    expect(has(later, 'devoured_grandma', 'wolf')).toBe(true);
  });

  it('one panel is one step: from the village Little Red first reaches the forest edge', () => {
    const sim = simulate(WOLF_I, [P('cottage', 'redhood')], DB);
    expect(sim.locations?.[0]).toBe('forest_edge');
    expect(has(sim, 'visited_grandma')).toBe(false);
  });

  it('only those who are there (or travel with the leader) are in the panel', () => {
    const sim = simulate(WOLF_I, [P('deep_woods', 'redhood', 'wolf')], DB);
    expect(sim.locations?.[0]).toBe('forest_edge');
    expect(has(sim, 'too_far', 'wolf')).toBe(true);
    expect(has(sim, 'asked_the_way')).toBe(false);
  });

  it('places change what can happen, not only the picture: the same meeting in two places', () => {
    const base = { ...WOLF_I, id: 'TEST_PLACE', map: { ...WOLF_MAP, positions: { redhood: 'deep_woods', wolf: 'deep_woods' } } };
    const woods = simulate(base, [P('deep_woods', 'redhood', 'wolf')], DB);
    expect(has(woods, 'asked_the_way')).toBe(true);
    const edge = { ...base, map: { ...WOLF_MAP, positions: { redhood: 'forest_edge', wolf: 'forest_edge' } } };
    const safe = simulate(edge, [P('forest_edge', 'redhood', 'wolf')], DB);
    expect(safe.locations?.[0]).toBe('forest_edge');
    expect(has(safe, 'asked_the_way')).toBe(false);
    // Lost in the thicket (nobody to lead them out), the same pair: the Wolf swallows her.
    const thicket = { ...base, scenes: [...base.scenes, 'thicket'], map: { ...WOLF_MAP, positions: { redhood: 'thicket', wolf: 'thicket' } } };
    const dark = simulate(thicket, [P('thicket', 'redhood', 'wolf')], DB);
    expect(dark.locations?.[0]).toBe('thicket');
    expect(has(dark, 'devoured', 'wolf')).toBe(true);
  });

  it('the resolver is pure: it does not touch the world', () => {
    const w = simulate(WOLF_I, [], DB).final;
    const before = JSON.stringify(w);
    resolveRoute(WOLF_MAP, w, 'cottage', ['redhood'], DB);
    expect(JSON.stringify(w)).toBe(before);
  });
});

describe('editing an earlier panel recomputes only what follows', () => {
  const story: Board = [P('forest_edge', 'redhood'), P('deep_woods', 'redhood', 'wolf'), P('deep_woods', 'hunter', 'wolf'), P('cottage', 'redhood'), P('cottage', 'wolf')];
  const full = (b: Board) => JSON.stringify(simulate(WOLF_I, b, DB));
  const inc = (b: Board) => simulate(WOLF_I, b, DB, { incremental: true });
  const same = (b: Board) => {
    const r = inc(b);
    const { recomputedFrom: _r, ...rest } = r;
    return JSON.stringify(rest) === full(b);
  };

  it('incremental and full simulation are identical, and unchanged prefixes are reused', () => {
    expect(same(story)).toBe(true);
    expect(inc(story).recomputedFrom).toBe(story.length);
    const edited = story.map((p, i) => (i === 2 ? P('deep_woods', 'wolf', 'hunter') : p));
    const r = inc(edited);
    expect(r.recomputedFrom).toBe(2);
    expect(same(edited)).toBe(true);
  });
  it('removing and moving panels give the same story as a fresh simulation', () => {
    const removed = story.filter((_, i) => i !== 1);
    // Everything before the first changed panel is reused (an identical prefix seen before may be reused too).
    expect(inc(removed).recomputedFrom).toBeGreaterThanOrEqual(1);
    expect(same(removed)).toBe(true);
    const moved = [story[0], story[2], story[1], story[3], story[4]];
    expect(inc(moved).recomputedFrom).toBeGreaterThanOrEqual(1);
    expect(same(moved)).toBe(true);
  });
  it('a saved and reloaded board tells the same story in the same places', () => {
    const reloaded = JSON.parse(JSON.stringify(story)) as Board;
    expect(full(reloaded)).toBe(full(story));
    expect(simulate(WOLF_I, reloaded, DB).locations).toEqual(simulate(WOLF_I, story, DB).locations);
  });
});

describe('places carry over between tales; old levels are untouched', () => {
  it('Tale II starts where Tale I left the Wolf (tamed at the cottage)', () => {
    const lvl = resolveTale('G02', WOLF_CYCLE, { canon: { G01: { ending: 'guest', board: WOLF_I.endingSolutions!.guest[0] } } }, GRIMOIRE_BY_ID, DB);
    const init = simulate(lvl, [], DB).initial;
    expect(positionOf(init, lvl.map!, 'wolf')).toBe('cottage');
    expect(positionOf(init, lvl.map!, 'redhood')).toBe('village');
  });
  it('classic levels have no map: the scene card is the place, as before', () => {
    for (const l of LEVELS) {
      expect(l.map).toBeUndefined();
      if (l.solutions[0]) expect(simulate(l, l.solutions[0], DB).locations).toBeUndefined();
    }
  });
});

describe('the two roads after meeting the Wolf, in normal play (no test-only level)', () => {
  const road: Board = [P('forest_edge', 'redhood'), P('deep_woods', 'redhood', 'wolf'), P('cottage', 'redhood')];
  it('A — Tale I: Little Red knows the way: the cottage card ends at Grandmother\'s (cottage / visited_grandma)', () => {
    const sim = simulate(WOLF_I, road, DB);
    expect(sim.locations).toEqual(['forest_edge', 'deep_woods', 'cottage']);
    expect(sim.panelEvents[1].some((e) => e.type === 'asked_the_way')).toBe(true);
    expect(sim.panelEvents[2].some((e) => e.type === 'visited_grandma' && e.actor === 'redhood')).toBe(true);
  });
  it('B — Tale II after "The Wolf Leaves Hungry": Rose does not know the way: she flees and the same card ends in the thicket (thicket / still_lost)', () => {
    const lvl = resolveTale('G02', WOLF_CYCLE, { canon: { G01: { ending: 'hungry_wolf', board: WOLF_I.endingSolutions!.hungry_wolf[0] } } }, GRIMOIRE_BY_ID, DB);
    const sim = simulate(lvl, [P('forest_edge', 'rose'), P('deep_woods', 'rose', 'wolf'), P('cottage', 'rose')], DB);
    expect(sim.locations).toEqual(['forest_edge', 'deep_woods', 'thicket']);
    expect(sim.panelEvents[1].some((e) => e.type === 'fled' && e.actor === 'rose')).toBe(true);
    expect(sim.panelEvents[2].some((e) => e.type === 'still_lost' && e.actor === 'rose')).toBe(true);
  });
  it('Little Red herself cannot take road B in normal play: she knows the way at the start of every Wolf tale', () => {
    for (const t of WOLF_CYCLE.tales) expect(simulate(GRIMOIRE_BY_ID[t], [], DB).initial.chars.redhood.flags).toContain('knows_way');
  });
});
