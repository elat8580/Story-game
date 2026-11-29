/**
 * Echoes (Grimoire of Fate): the canon ending of one tale becomes the beginning of
 * the next. The final world of the previous tale is folded into the next tale's
 * InitialSetup, so every existing rule reads it like any other starting state:
 * life and death, ghosts, curses, flags, emotions, feelings, romances, friendships,
 * pacts, held objects — and memories: every memorable fact becomes a pre-story event
 * known by exactly the characters who knew it (lies stay believed by their believers).
 *
 * Pure and deterministic: the same canon always produces the same next tale.
 */
import type { InitialSetup, LevelDef, WorldState } from '../types';
import { isMemorable } from './tokens';

/** Dreamt deeds worth remembering in a later tale (not bookkeeping). */
const DREAM_WORTHY = (type: string) => !['met', 'chatted', 'danger', 'whisper_told', 'whisper_lost', 'whisper_unheard', 'whisper_doubted', 'rumour_unheard', 'lie_doubted'].includes(type);

/** Flags that only make sense inside one story and never echo. */
const TRANSIENT_FLAGS = new Set(['asleep', 'remembers', 'dreamt', 'disguised']);

export interface EchoOptions {
  /** Characters whose state carries over (default: all shared by both casts). */
  chars?: string[];
  /** Canon so far, e.g. ['wolf1:bright']; stored in notes `canon`. */
  canon?: string[];
  /** World notes to carry over verbatim. */
  notes?: string[];
}

/** Turn the final world of one tale into the starting setup of the next. */
export function worldToInitial(world: WorldState, nextCast: string[], opts: EchoOptions = {}): InitialSetup {
  const keep = (opts.chars ?? Object.keys(world.chars)).filter((c) => nextCast.includes(c) && world.chars[c]);
  const has = (x?: string) => !x || keep.includes(x) || !world.chars[x];
  const init: InitialSetup = {
    ruler: world.ruler && keep.includes(world.ruler) ? world.ruler : null,
    objects: Object.fromEntries(Object.entries(world.objects).map(([o, h]) => [o, h && keep.includes(h) ? h : null])),
    dead: [],
    ghosts: [],
    curses: [],
    flags: [],
    emotions: [],
    relations: [],
    roles: [],
    events: [],
    romances: [],
    friendships: [],
    contracts: [],
    notes: {},
  };
  // Memories: memorable facts about the kept cast, known by whoever of them knew them.
  const idMap: Record<string, string> = {};
  for (const e of world.events) {
    if (!isMemorable(e) || !has(e.actor) || !has(e.target)) continue;
    const knownBy = keep.filter((c) => world.chars[c].knows.includes(e.id));
    if (!knownBy.length) continue;
    idMap[e.id] = `-1.${init.events!.length}`;
    init.events!.push({
      type: e.type,
      actor: e.actor,
      ...(e.target && { target: e.target }),
      ...(e.other && has(e.other) && { other: e.other }),
      data: { ...(e.data ?? {}), echo: true },
      knownBy,
    });
  }
  // Lies are not memorable facts, but believed lies keep their hold.
  for (const e of world.events) {
    if (e.type !== 'lie' || !has(e.actor) || !has(e.target)) continue;
    const believers = keep.filter((c) => world.chars[c].flags.includes(`believes:${e.id}`));
    if (!believers.length) continue;
    idMap[e.id] = `-1.${init.events!.length}`;
    init.events!.push({ type: 'lie', actor: e.actor, ...(e.target && { target: e.target }), data: { ...(e.data ?? {}), echo: true }, knownBy: keep.filter((c) => world.chars[c].knows.includes(e.id)) });
  }
  // Dreams: what a dreamer remembers of a dream they were part of travels with them (still only a dream).
  init.dreams = [];
  for (const e of world.dreams ?? []) {
    if (e.quiet || !DREAM_WORTHY(e.type) || !has(e.actor) || !has(e.target)) continue;
    const rememberedBy = keep.filter((c) => world.notes[`dreams:${c}`]?.includes(e.id));
    if (!rememberedBy.length) continue;
    const { dream: _d, echo: _e, ...data } = e.data ?? {};
    init.dreams.push({ type: e.type, actor: e.actor, ...(e.target && { target: e.target }), ...(e.other && has(e.other) && { other: e.other }), data, rememberedBy });
  }
  init.motivations = keep.map((id) => ({ who: id, motivation: world.chars[id].motivation }));
  for (const id of keep) {
    const c = world.chars[id];
    if (!c.alive && c.ghost) init.ghosts!.push(id);
    else if (!c.alive) init.dead!.push(id);
    for (const curse of c.curses) init.curses!.push({ who: id, curse });
    for (const f of c.flags) {
      if (TRANSIENT_FLAGS.has(f)) continue;
      const m = /^believes:(.+)$/.exec(f);
      if (m) {
        if (idMap[m[1]]) init.flags!.push({ who: id, flag: `believes:${idMap[m[1]]}` });
        continue;
      }
      init.flags!.push({ who: id, flag: f });
    }
    if (c.emotion !== 'neutral') init.emotions!.push({ who: id, emotion: c.emotion });
    init.roles!.push({ who: id, role: c.role });
    for (const [other, r] of Object.entries(c.rel)) {
      if (!keep.includes(other)) continue;
      init.relations!.push({ a: id, b: other, aff: r.aff, trust: r.trust, jeal: r.jeal, love: r.love });
    }
  }
  for (const r of Object.values(world.romances)) if (keep.includes(r.a) && keep.includes(r.b)) init.romances!.push({ ...r });
  for (const f of Object.values(world.friendships)) if (keep.includes(f.a) && keep.includes(f.b)) init.friendships!.push({ ...f });
  for (const k of world.contracts)
    if (keep.includes(k.signer) && (k.status === 'active' || k.status === 'broken'))
      init.contracts!.push({ signer: k.signer, devil: k.devil, wish: k.wish, ...(k.beneficiary && { beneficiary: k.beneficiary }), clause: k.clause });
  for (const [k, v] of Object.entries(world.notes)) if (k.startsWith('business:') && keep.includes(k.slice(9))) init.notes![k] = [...v];
  for (const k of opts.notes ?? []) if (world.notes[k]) init.notes![k] = [...world.notes[k]];
  init.notes!.canon = [...(opts.canon ?? [])];
  return init;
}

/**
 * Merge an authored base setup with an Echo. The base describes what is fixed for the
 * tale (family ties, objects, the season); the Echo overrides the living state.
 */
export function mergeInitial(base: InitialSetup | undefined, echo: InitialSetup): InitialSetup {
  const b = base ?? {};
  const cat = <T,>(x?: T[], y?: T[]) => [...(x ?? []), ...(y ?? [])];
  return {
    ...b,
    ...echo,
    objects: { ...(b.objects ?? {}), ...(echo.objects ?? {}) },
    ruler: echo.ruler ?? b.ruler,
    dead: [...new Set(cat(b.dead, echo.dead))],
    ghosts: [...new Set(cat(b.ghosts, echo.ghosts))],
    curses: cat(b.curses, echo.curses),
    flags: cat(b.flags, echo.flags),
    emotions: cat(b.emotions, echo.emotions),
    roles: cat(b.roles, echo.roles),
    // Echo events come first so that echoed `believes:-1.i` flags keep pointing at them.
    events: cat(echo.events, b.events),
    relations: cat(b.relations, echo.relations),
    romances: cat(b.romances, echo.romances),
    friendships: cat(b.friendships, echo.friendships),
    contracts: cat(b.contracts, echo.contracts),
    family: cat(b.family, echo.family),
    knows: cat(b.knows, echo.knows),
    dreams: cat(b.dreams, echo.dreams),
    motivations: cat(b.motivations, echo.motivations),
    identities: cat(b.identities, echo.identities),
    notes: { ...(b.notes ?? {}), ...(echo.notes ?? {}) },
  };
}

/** The tale as it is played after the given Echo. */
export function withEcho(level: LevelDef, echo: InitialSetup): LevelDef {
  return { ...level, initial: mergeInitial(level.initial, echo) };
}
