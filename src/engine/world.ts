import type {
  CharState,
  ContentDB,
  Emotion,
  LevelDef,
  Relation,
  SocialRole,
  WorldState,
} from './types';

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Order-independent key for a pair of characters. */
export const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

const ROLE_RANK: Record<SocialRole, number> = {
  outcast: 0,
  peasant: 1,
  servant: 1,
  commoner: 2,
  creature: 2,
  official: 3,
  knight: 3,
  noble: 4,
  royal: 5,
  monarch: 6,
  cosmic: 6,
};

export const roleRank = (r: SocialRole) => ROLE_RANK[r];
export const NOBLE_RANK = ROLE_RANK.noble;

export function emptyRelation(): Relation {
  return { aff: 0, trust: 0, jeal: 0, love: false };
}

/** Get (creating lazily) a's relation towards b. */
export function rel(world: WorldState, a: string, b: string): Relation {
  const c = world.chars[a];
  if (!c.rel[b]) c.rel[b] = emptyRelation();
  return c.rel[b];
}

/** Read-only relation lookup that never mutates the world. */
export function peekRel(world: WorldState, a: string, b: string): Relation {
  return world.chars[a]?.rel[b] ?? emptyRelation();
}

export function createInitialWorld(level: LevelDef, db: ContentDB): WorldState {
  const chars: Record<string, CharState> = {};
  for (const id of level.cast) {
    const def = db.characters[id];
    if (!def) throw new Error(`Unknown character "${id}" in level ${level.id}`);
    chars[id] = {
      id,
      alive: true,
      ghost: def.species === 'ghost',
      emotion: 'neutral',
      flags: [
        ...(def.traits.includes('lonely') ? ['lonely'] : []),
        ...(['royal', 'monarch'].includes(def.role) ? ['royal_blood'] : []),
        ...(['beast', 'werewolf', 'dragon', 'vampire'].includes(def.species) ? ['monster'] : []),
      ],
      rel: {},
      knows: [],
      family: {},
      role: def.role,
      motivation: def.motivation,
      effects: [],
      curses: [],
      identity: { real: id, shown: id },
      history: [],
      timeline: 'present',
      met: [],
    };
  }
  const world: WorldState = { chars, contracts: [], romances: {}, friendships: {}, promises: [], events: [], ruler: null, objects: {}, notes: {} };
  const init = level.initial;
  const place = () => {
    for (const [id, at] of Object.entries(level.map?.positions ?? {})) if (world.chars[id]) world.notes[`at:${id}`] = [at];
  };
  if (!init) {
    place();
    return world;
  }
  if (init.ruler !== undefined) world.ruler = init.ruler;
  if (init.objects) world.objects = { ...init.objects };
  for (const r of init.roles ?? []) world.chars[r.who].role = r.role;
  for (const d of init.dead ?? []) {
    world.chars[d].alive = false;
  }
  for (const g of init.ghosts ?? []) {
    world.chars[g].alive = false;
    world.chars[g].ghost = true;
  }
  for (const c of init.curses ?? []) addUnique(world.chars[c.who].curses, c.curse);
  for (const i of init.identities ?? []) world.chars[i.who].identity.shown = i.shown;
  for (const k of init.knows ?? []) addUnique(world.chars[k.who].knows, k.fact);
  (init.events ?? []).forEach((e, i) => {
    const id = `-1.${i}`;
    world.events.push({ id, type: e.type, panel: -1, actor: e.actor, witnesses: e.knownBy, ...(e.target && { target: e.target }), ...(e.other && { other: e.other }), ...(e.data && { data: e.data }) });
    for (const w of e.knownBy) addUnique(world.chars[w].knows, id);
  });
  if (init.notes) world.notes = structuredClone(init.notes);
  (init.dreams ?? []).forEach((d, i) => {
    const id = `-1.d${i}`;
    (world.dreams ??= []).push({ id, type: d.type, panel: -1, actor: d.actor, witnesses: d.rememberedBy, ...(d.target && { target: d.target }), ...(d.other && { other: d.other }), data: { ...(d.data ?? {}), dream: true, echo: true } });
    for (const w of d.rememberedBy) if (world.chars[w]) addUnique((world.notes[`dreams:${w}`] ??= []), id);
  });
  for (const m of init.motivations ?? []) if (world.chars[m.who]) world.chars[m.who].motivation = m.motivation;
  // Grimoire: where the tale puts characters at its start (overrides positions carried by an Echo).
  place();

  for (const r of init.relations ?? []) {
    const pairs: [string, string][] = r.mutual ? [[r.a, r.b], [r.b, r.a]] : [[r.a, r.b]];
    for (const [x, y] of pairs) {
      const rr = rel(world, x, y);
      if (r.aff !== undefined) rr.aff = r.aff;
      if (r.trust !== undefined) rr.trust = r.trust;
      if (r.jeal !== undefined) rr.jeal = r.jeal;
      if (r.love !== undefined) rr.love = r.love;
      // Anyone with a pre-existing relation has met.
      addUnique(world.chars[x].met, y);
      addUnique(world.chars[y].met, x);
    }
  }
  for (const f of init.flags ?? []) addUnique(world.chars[f.who].flags, f.flag);
  for (const e of init.emotions ?? []) world.chars[e.who].emotion = e.emotion as Emotion;
  for (const r of init.romances ?? []) world.romances[pairKey(r.a, r.b)] = { ...r };
  for (const f of init.friendships ?? []) world.friendships[pairKey(f.a, f.b)] = { ...f };
  (init.contracts ?? []).forEach((k, i) => {
    world.contracts.push({ id: `pre${i}`, ...k, fact: `pre${i}`, panel: -1, status: 'active' });
    addUnique(world.chars[k.signer].flags, 'soul_sold');
  });
  for (const f of init.family ?? []) {
    world.chars[f.a].family[f.b] = f.rel;
    const inverse = f.rel === 'parent' ? 'child' : f.rel === 'child' ? 'parent' : f.rel;
    world.chars[f.b].family[f.a] = inverse;
  }
  return world;
}

export function addUnique<T>(arr: T[], v: T) {
  if (!arr.includes(v)) arr.push(v);
}

export function cloneWorld(w: WorldState): WorldState {
  return structuredClone(w);
}

/** Current active romance partner (together / engaged / married), if any. */
export function partnerOf(world: WorldState, id: string): string | null {
  for (const b of Object.values(world.romances)) {
    if (b.status === 'broken') continue;
    if (b.a === id) return b.b;
    if (b.b === id) return b.a;
  }
  return null;
}

/** The rank others perceive (a mask makes anyone look like a noble stranger). */
export function effectiveRole(world: WorldState, id: string): SocialRole {
  const c = world.chars[id];
  return c.flags.includes('disguised') ? 'noble' : c.role;
}

export function romanceStatus(world: WorldState, a: string, b: string) {
  return world.romances[pairKey(a, b)]?.status ?? null;
}

export function areFriends(world: WorldState, a: string, b: string) {
  return world.friendships[pairKey(a, b)]?.status === 'friends';
}
