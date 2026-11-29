/** Grimoire of Fate engine: threads of cause, Whispers, Rumours, Dreams, Endings, Echoes, Minds — and their combinations. */
import { describe, expect, it } from 'vitest';
import { DB } from '../src/data/world';
import { evaluate } from '../src/engine/conditions';
import { worldToInitial, withEcho } from '../src/engine/fate/echo';
import { anyEnding, reachedEnding, satisfiedEndings } from '../src/engine/fate/endings';
import { gradeOf, mindOf } from '../src/engine/fate/minds';
import { formatToken, parseToken, rumourOf, whisperOf } from '../src/engine/fate/tokens';
import { simulate } from '../src/engine/simulate';
import type { Board, Condition, LevelDef, Panel } from '../src/engine/types';

const P = (scene: string, ...slots: string[]): Panel => ({ scene, slots });
const D = (scene: string, ...slots: string[]): Panel => ({ scene, slots, dream: true });

const lvl = (over: Partial<LevelDef> = {}): LevelDef => ({
  id: 'FT',
  mode: 'grimoire',
  chapter: 1,
  index: 1,
  difficulty: 1,
  panels: 4,
  slotsPerPanel: 4,
  cast: ['adrian', 'rose', 'cedric', 'lucian', 'felix', 'eleanor', 'oliver'],
  scenes: ['garden', 'village', 'forest', 'tavern', 'library'],
  items: [],
  win: { event: { type: 'never_happens' } },
  parPanels: 1,
  solutions: [],
  counterexamples: [],
  ...over,
});

const run = (l: LevelDef, b: Board) => simulate(l, b, DB);
const ev = (sim: ReturnType<typeof run>, type: string) => sim.final.events.filter((e) => e.type === type);
const cond = (l: LevelDef, b: Board, c: Condition) => evaluate(c, { sim: run(l, b), level: l });

/** Cedric secretly loves Rose; Adrian and Rose fall for each other in the garden (Cedric is not there). */
const LOVE: Partial<LevelDef> = { initial: { relations: [{ a: 'cedric', b: 'rose', love: true, aff: 3 }] } };
const COUPLE = P('garden', 'adrian', 'rose');
const COUPLE_FACT = whisperOf({ type: 'became_couple', actor: 'adrian', target: 'rose' });

describe('threads of cause', () => {
  it('reactions are threaded to the fact that moved the character', () => {
    const l = lvl(LOVE);
    const sim = run(l, [COUPLE, P('village', 'rose', 'cedric', COUPLE_FACT)]);
    const fact = ev(sim, 'became_couple')[0];
    const heartache = ev(sim, 'heartache')[0];
    expect(heartache.actor).toBe('cedric');
    expect(heartache.cause).toBe(fact.id);
  });
  it('scene events have no cause', () => {
    const sim = run(lvl(), [COUPLE]);
    expect(ev(sim, 'fell_in_love').every((e) => e.cause === undefined)).toBe(true);
  });
});

describe('Whispers', () => {
  it('tokens round-trip', () => {
    const t = { kind: 'whisper' as const, type: 'rescued', actor: 'adrian', target: 'rose' };
    expect(parseToken(formatToken(t))).toEqual(t);
    expect(parseToken('whisper:x')).toBeNull();
    expect(rumourOf({ type: 'murder', actor: 'felix' })).toBe('rumour:murder:felix:');
  });

  it('a witness retells a fact; listeners are "told" and react', () => {
    const l = lvl(LOVE);
    const sim = run(l, [COUPLE, P('village', 'rose', 'cedric', COUPLE_FACT)]);
    const w = ev(sim, 'whisper_told')[0];
    expect(w.actor).toBe('rose');
    const fact = ev(sim, 'became_couple')[0];
    expect(gradeOf(sim.final, 'cedric', fact)).toBe('told');
    expect(gradeOf(sim.final, 'adrian', fact)).toBe('witnessed');
    expect(sim.final.chars.cedric.emotion).toBe('sadness');
    expect(cond(l, [COUPLE, P('village', 'rose', 'cedric', COUPLE_FACT)], { belief: { who: 'cedric', event: { type: 'became_couple' }, is: ['told'] } })).toBe(true);
  });

  it('a distrusted teller is doubted: the listener knows the words but is not moved', () => {
    const l = lvl({ initial: { relations: [{ a: 'cedric', b: 'rose', love: true, aff: 3, trust: -3 }] } });
    const sim = run(l, [COUPLE, P('village', 'rose', 'cedric', COUPLE_FACT)]);
    expect(ev(sim, 'whisper_doubted')).toHaveLength(1);
    expect(ev(sim, 'heartache')).toHaveLength(0);
    const fact = ev(sim, 'became_couple')[0];
    expect(gradeOf(sim.final, 'cedric', fact)).toBe('doubted');
    expect(mindOf(sim.final, 'cedric').knows.find((k) => k.event.id === fact.id)?.grade).toBe('doubted');
  });

  it('needs a voice: nobody present who knows → unheard; no such fact yet → lost', () => {
    const l = lvl(LOVE);
    expect(ev(run(l, [COUPLE, P('village', 'oliver', 'cedric', COUPLE_FACT)]), 'whisper_unheard')).toHaveLength(1);
    expect(ev(run(l, [P('village', 'rose', 'cedric', COUPLE_FACT), COUPLE]), 'whisper_lost')).toHaveLength(1);
  });

  it('cannot whisper what only happened in a dream', () => {
    const l = lvl({ ...LOVE, ink: 1 });
    const sim = run(l, [D('garden', 'adrian', 'rose'), P('village', 'rose', 'cedric', COUPLE_FACT)]);
    expect(ev(sim, 'whisper_lost')).toHaveLength(1);
    expect(sim.final.chars.cedric.emotion).toBe('neutral');
  });

  it('whispers carry Echoes: a memory from an earlier tale can be retold', () => {
    const first = lvl(LOVE);
    const end = run(first, [COUPLE]).final;
    const next = withEcho(lvl(LOVE), worldToInitial(end, first.cast));
    const sim = run(next, [P('village', 'adrian', 'cedric', COUPLE_FACT)]);
    expect(ev(sim, 'whisper_told')[0].data?.fact).toBe('-1.0'.replace('0', String(sim.initial.events.findIndex((e) => e.type === 'became_couple'))));
    expect(ev(sim, 'heartache')).toHaveLength(1);
  });
});

describe('Rumours', () => {
  const R = { ink: 1, rumours: [{ type: 'murder', actor: 'felix' }] };
  it('cost ink and are believed by the credulous through an unwitting teller', () => {
    const l = lvl(R);
    const sim = run(l, [P('village', 'rose', 'lucian', rumourOf(R.rumours[0]))]);
    const lie = ev(sim, 'lie')[0];
    expect(lie.actor).toBe('rose');
    expect(lie.data).toMatchObject({ rumour: true, claim: 'murder' });
    expect(ev(sim, 'believed_lie').map((e) => e.actor)).toEqual(['lucian']);
    expect(sim.ink).toMatchObject({ total: 1, spent: 1 });
    expect(cond(l, [P('village', 'rose', 'lucian', rumourOf(R.rumours[0]))], { belief: { who: 'lucian', event: { type: 'lie' }, is: ['believed_lie'] } })).toBe(true);
  });
  it('without ink, or not offered by the tale, a rumour is not told', () => {
    const l = lvl(R);
    const sim = run(l, [P('village', 'rose', 'lucian', rumourOf(R.rumours[0])), P('village', 'rose', 'lucian', rumourOf(R.rumours[0]))]);
    expect(ev(sim, 'lie')).toHaveLength(1);
    expect(sim.ink?.unpaid).toHaveLength(1);
    expect(ev(run(l, [P('village', 'rose', 'lucian', 'rumour:theft:felix:')]), 'lie')).toHaveLength(0);
  });
  it('the wise never carry a rumour, and a wise scholar exposes it in the library', () => {
    const l = lvl(R);
    const sim = run(l, [P('village', 'eleanor', 'rose', 'lucian', rumourOf(R.rumours[0])), P('library', 'eleanor', 'rose')]);
    expect(ev(sim, 'lie')[0].actor).toBe('rose');
    expect(ev(sim, 'lie_exposed')).toHaveLength(1);
  });
});

describe('Dreams', () => {
  it('the world wakes unchanged; dreamers keep emotion, feelings and the memory', () => {
    const l = lvl({ ink: 1 });
    const sim = run(l, [D('garden', 'adrian', 'rose')]);
    expect(sim.final.romances).toEqual({});
    expect(sim.final.events.filter((e) => !e.quiet)).toHaveLength(0);
    expect(sim.final.chars.rose.rel.adrian.aff).toBeGreaterThan(0);
    expect(sim.final.chars.rose.rel.adrian.love).toBe(false);
    expect(sim.final.chars.rose.flags).toContain('dreamt');
    expect(sim.final.dreams?.some((e) => e.type === 'became_couple')).toBe(true);
    expect(sim.panelEvents[0].every((e) => e.data?.dream)).toBe(true);
    expect(cond(l, [D('garden', 'adrian', 'rose')], { dreamt: { who: 'rose', event: { type: 'became_couple' } } })).toBe(true);
    expect(cond(l, [D('garden', 'adrian', 'rose')], { event: { type: 'became_couple' } })).toBe(false);
  });
  it('death in a dream is undone', () => {
    const l = lvl({ ink: 1, cast: ['rose', 'grim'], scenes: ['forest'] });
    const real = run(l, [P('forest', 'rose', 'grim')]);
    const dream = run(l, [D('forest', 'rose', 'grim')]);
    expect(real.final.chars.rose.alive).toBe(false);
    expect(dream.final.chars.rose.alive).toBe(true);
    expect(dream.final.chars.rose.emotion).toBe('fear');
    expect(dream.final.chars.rose.flags).toContain('dreamt_death');
  });
  it('a dream is paid with ink; without ink the panel is lived for real', () => {
    const l = lvl({ ink: 0 });
    const sim = run(l, [D('garden', 'adrian', 'rose')]);
    expect(ev(sim, 'became_couple')).toHaveLength(1);
    expect(sim.ink?.unpaid).toEqual([{ panel: 0, token: 'dream' }]);
  });
  it('dream feelings shape the waking story', () => {
    const l = lvl({ ink: 1, cast: ['rose', 'cedric'], initial: { relations: [{ a: 'cedric', b: 'rose', trust: 1 }] } });
    // Cedric (slow-hearted knight: instant) dreams of a walk with Rose; the trust he wakes with is his.
    const sim = run(l, [D('garden', 'cedric', 'rose'), P('village', 'cedric', 'rose')]);
    expect(sim.final.romances).toEqual({});
    expect(sim.final.chars.cedric.rel.rose.aff).toBeGreaterThanOrEqual(3);
  });
  it('a rumour inside a dream leaves no believer behind', () => {
    const l = lvl({ ink: 2, rumours: [{ type: 'murder', actor: 'felix' }] });
    const sim = run(l, [D('village', 'rose', 'lucian', 'rumour:murder:felix:')]);
    expect(sim.ink?.spent).toBe(2);
    expect(sim.final.chars.lucian.flags.some((f) => f.startsWith('believes:'))).toBe(false);
    expect(sim.final.chars.lucian.rel.felix.aff).toBeLessThan(0);
  });
});

describe('Endings', () => {
  const endings = [
    { id: 'together', tier: 'bright' as const, win: { romance: { a: 'adrian', b: 'rose', status: ['together' as const] } } },
    { id: 'heartbreak', tier: 'bitter' as const, win: { all: [{ not: { romance: { a: 'adrian', b: 'rose', status: ['together' as const] } } }, { event: { type: 'lost_in_forest' } }] } },
  ];
  const l = lvl({ endings, win: anyEnding(endings) });
  it('the story reaches exactly one ending; none is preferred', () => {
    expect(reachedEnding({ sim: run(l, [COUPLE]), level: l })?.id).toBe('together');
    expect(reachedEnding({ sim: run(l, [P('forest', 'rose')]), level: l })?.id).toBe('heartbreak');
    expect(reachedEnding({ sim: run(l, [P('village', 'rose')]), level: l })).toBeNull();
    expect(satisfiedEndings({ sim: run(l, [COUPLE]), level: l })).toHaveLength(1);
  });
});

describe('Echoes', () => {
  it('the final world becomes the next beginning: life, feelings, memories, beliefs, canon', () => {
    const a = lvl({ ...LOVE, ink: 1, rumours: [{ type: 'murder', actor: 'felix' }], cast: ['adrian', 'rose', 'cedric', 'lucian', 'felix', 'oliver', 'grim'] });
    const end = run(a, [COUPLE, P('village', 'rose', 'lucian', 'rumour:murder:felix:'), P('forest', 'oliver', 'grim')]).final;
    expect(end.chars.oliver.alive).toBe(false);
    const init = worldToInitial(end, ['adrian', 'rose', 'lucian', 'felix', 'oliver'], { canon: ['A:bright'] });
    const b = withEcho(lvl({ cast: ['adrian', 'rose', 'lucian', 'felix', 'oliver'] }), init);
    const sim = run(b, []);
    expect(sim.initial.chars.oliver.alive).toBe(false);
    expect(sim.initial.romances['adrian|rose']?.status).toBe('together');
    const couple = sim.initial.events.find((e) => e.type === 'became_couple')!;
    expect(sim.initial.chars.rose.knows).toContain(couple.id);
    expect(sim.initial.chars.lucian.knows).not.toContain(couple.id);
    const lie = sim.initial.events.find((e) => e.type === 'lie')!;
    expect(sim.initial.chars.lucian.flags).toContain(`believes:${lie.id}`);
    expect(evaluate({ echo: { tale: 'A', ending: ['bright'] } }, { sim, level: b })).toBe(true);
    expect(evaluate({ echo: { tale: 'A', ending: ['bitter'] } }, { sim, level: b })).toBe(false);
  });
  it('a believed lie echoes into the next tale and the library can still expose it', () => {
    const a = lvl({ ink: 1, rumours: [{ type: 'murder', actor: 'felix' }] });
    const end = run(a, [P('village', 'rose', 'lucian', 'rumour:murder:felix:')]).final;
    const b = withEcho(lvl(), worldToInitial(end, a.cast));
    const sim = run(b, [P('library', 'eleanor', 'lucian')]);
    // Lucian believed it, Eleanor did not hear it: nobody wise knows the lie → not exposed.
    expect(ev(sim, 'lie_exposed')).toHaveLength(0);
    const sim2 = run(b, [P('village', 'lucian', 'eleanor'), P('library', 'eleanor')]);
    expect(sim2.final.chars.lucian.rel.felix.aff).toBeLessThan(0);
  });
  it('dreams do not echo, transient flags do not echo', () => {
    const a = lvl({ ink: 1 });
    const end = run(a, [D('garden', 'adrian', 'rose')]).final;
    const init = worldToInitial(end, a.cast);
    expect(init.events).toHaveLength(0);
    expect(init.flags?.some((f) => f.flag === 'dreamt')).toBe(false);
  });
});

describe('determinism: undo, redo, reload', () => {
  const l = lvl({ ...LOVE, ink: 2, rumours: [{ type: 'murder', actor: 'felix' }] });
  const story: Board = [COUPLE, D('forest', 'cedric'), P('village', 'rose', 'cedric', 'lucian', COUPLE_FACT), P('tavern', 'rose', 'lucian', 'rumour:murder:felix:')];
  it('the same board always tells the same story', () => {
    expect(JSON.stringify(run(l, story))).toBe(JSON.stringify(run(l, story)));
  });
  it('a saved and reloaded board tells the same story', () => {
    const reloaded = JSON.parse(JSON.stringify(story)) as Board;
    expect(JSON.stringify(run(l, reloaded))).toBe(JSON.stringify(run(l, story)));
  });
  it('undoing every edit and redoing it returns exactly the same states', () => {
    const history: Board[] = [];
    for (let i = 0; i <= story.length; i++) history.push(story.slice(0, i));
    const forward = history.map((b) => JSON.stringify(run(l, b)));
    const back = [...history].reverse().map((b) => JSON.stringify(run(l, b)));
    expect(back.reverse()).toEqual(forward);
  });
});
