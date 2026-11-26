/**
 * Shared building blocks used by every rule module.
 * Rule modules (romance, royal, secrets, magic, death, monsters, crime, time, devil)
 * only *compose* these helpers; bookkeeping lives in PanelContext.
 */
import type { PanelContext } from '../context';
import type { StoryEvent } from '../types';
import { addUnique, effectiveRole, NOBLE_RANK, pairKey, roleRank } from '../world';

export type SceneHandler = (ctx: PanelContext) => void;
export type ItemHandler = (ctx: PanelContext) => void;
/** Reaction of a character to a fact they have just learned (possibly while elsewhere). */
export type Reaction = (ctx: PanelContext, who: string, fact: StoryEvent) => void;
/** Does event `e` break the promise from→to? */
export type Violation = (e: StoryEvent, from: string, to: string) => boolean;

export interface RuleModule {
  scenes?: Record<string, SceneHandler>;
  items?: Record<string, ItemHandler>;
  reactions?: Reaction[];
  violations?: Violation[];
  /** Runs after arrival, before the scene handler (e.g. the wise unmasking strangers). */
  beforeScene?: SceneHandler[];
  /** Runs after scene + items, before the reaction cascade (e.g. curses ticking). */
  afterScene?: SceneHandler[];
  /** Runs once the reaction cascade has settled (e.g. freeing the innocent after an arrest). */
  afterReactions?: SceneHandler[];
}

export const ACTIVE = ['together', 'engaged', 'married'];

export function factOrder(id: string) {
  const [p, s] = id.split('.').map(Number);
  return p * 1000 + s;
}

/** First meetings — needed for "love at first sight". */
export function arrival(ctx: PanelContext) {
  for (const [a, b] of ctx.pairs()) {
    const ca = ctx.world.chars[a];
    if (!ca.met.includes(b)) {
      addUnique(ca.met, b);
      addUnique(ctx.world.chars[b].met, a);
      ctx.firstMeet.add(pairKey(a, b));
      ctx.emit('met', a, { target: b, quiet: true });
    }
  }
}

export function isCouple(ctx: PanelContext, a: string, b: string) {
  const s = ctx.world.romances[pairKey(a, b)]?.status;
  return !!s && ACTIVE.includes(s);
}

/** Whom does `a` currently love (other than `except`)? */
export function belovedOf(ctx: PanelContext, a: string, except?: string): string | null {
  const rels = ctx.world.chars[a].rel;
  return Object.keys(rels).find((x) => x !== except && rels[x].love) ?? null;
}

/** Can `a` fall in love with `b` right now? Depends on traits, rank, curses and history. */
export function canFallFor(ctx: PanelContext, a: string, b: string): boolean {
  if (a === b) return false;
  const ca = ctx.world.chars[a];
  const cb = ctx.world.chars[b];
  if (!ca.alive && !ca.ghost) return false;
  const r = ctx.rel(a, b);
  if (r.love) return false;
  const def = ctx.def(a);
  const enchanted = ca.effects.includes('love_potion');
  // A demon's cold heart can only be moved by the holy, or by a soul that resisted them.
  const smitten = def.species === 'demon' && (ctx.has(b, 'holy') || (ctx.world.notes[`resisted:${a}`] ?? []).includes(b));
  if (def.loveStyle === 'never' && !enchanted && !smitten) return false;
  if (ca.curses.includes('stone_heart')) return false;
  if (r.aff <= -2 && !enchanted) return false; // you do not fall for someone you resent
  // A heart that is already taken — by a partner or by an existing love — does not
  // wander. Only ambition makes it stray, and only towards higher rank.
  const taken = ctx.partner(a) ?? belovedOf(ctx, a, b);
  if (taken && taken !== b && !enchanted) {
    const ambitious = ctx.has(a, 'ambitious');
    const higher = roleRank(effectiveRole(ctx.world, b)) > roleRank(effectiveRole(ctx.world, taken));
    if (!(ambitious && higher)) return false;
  }
  if (enchanted || smitten) return true;
  // Mortals do not fall for Death itself.
  if (ctx.db.characters[b].species === 'death' && ca.alive && !ctx.has(a, 'immortal') && !ctx.has(a, 'undead')) return false;
  // Monstrous looks scare off first-sight love; kindness looks deeper.
  const monstrous = cb.curses.includes('beast_form') || cb.flags.includes('monster');
  const unafraid = ctx.has(a, 'kind') || ctx.has(a, 'wise') || ctx.has(a, 'undead') || ca.flags.includes('monster');
  if (monstrous && !unafraid) return r.trust >= 3;
  switch (def.loveStyle) {
    case 'instant':
      return true;
    case 'slow':
      return r.trust >= 2;
    case 'status':
      return roleRank(effectiveRole(ctx.world, b)) >= NOBLE_RANK;
    default:
      return false;
  }
}

/** Has `x` ever rejected or left `y`? (needed for "too late") */
export function hasSpurned(ctx: PanelContext, x: string, y: string) {
  return ctx.world.events.some((e) => e.actor === x && e.target === y && (e.type === 'rejected' || (e.type === 'broke_up' && !e.data?.justified)));
}

/** Falling in love (romantic scenes). */
export function fallingInLove(ctx: PanelContext) {
  for (const [a, b] of ctx.pairs()) {
    for (const [x, y] of [
      [a, b],
      [b, a],
    ] as const) {
      if (!canFallFor(ctx, x, y)) continue;
      const r = ctx.rel(x, y);
      r.love = true;
      ctx.adjust(x, y, { aff: 3 });
      ctx.feel(x, 'love');
      const disguised = ctx.world.chars[y].flags.includes('disguised');
      ctx.emit('fell_in_love', x, { target: y, data: { firstSight: ctx.firstMeet.has(pairKey(x, y)), ...(disguised && { disguised }) } });
      if (disguised && ctx.def(x).loveStyle === 'status' && roleRank(ctx.world.chars[y].role) < NOBLE_RANK)
        ctx.emit('fooled_by_disguise', x, { target: y });
      const p = ctx.partner(y);
      if (p && p !== x && hasSpurned(ctx, x, y)) {
        ctx.feel(x, 'regret');
        ctx.emit('too_late', x, { target: y, other: p });
      }
    }
  }
}

/** A proud parent disapproves of a partner below noble rank. */
export function disapprovingParent(ctx: PanelContext, child: string, partner: string): string | null {
  const fam = ctx.world.chars[child].family;
  for (const [p, relation] of Object.entries(fam)) {
    if (relation !== 'parent' || !ctx.world.chars[p]) continue;
    if (!ctx.has(p, 'proud')) continue;
    if (roleRank(effectiveRole(ctx.world, partner)) < NOBLE_RANK && roleRank(ctx.world.chars[child].role) >= NOBLE_RANK) return p;
  }
  return null;
}

export function formCouple(ctx: PanelContext, a: string, b: string) {
  for (const [x, y] of [
    [a, b],
    [b, a],
  ] as const) {
    const old = ctx.partner(x);
    if (old && old !== y) {
      ctx.world.romances[pairKey(x, old)].status = 'broken';
      ctx.emit('left_for_another', x, { target: old, other: y });
    }
  }
  const reunited = ctx.world.romances[pairKey(a, b)]?.status === 'broken';
  ctx.world.romances[pairKey(a, b)] = { a, b, status: 'together' };
  ctx.adjust(a, b, { trust: 1 });
  ctx.adjust(b, a, { trust: 1 });
  ctx.feel(a, 'joy');
  ctx.feel(b, 'joy');
  for (const x of [a, b]) {
    const f = ctx.world.chars[x].flags;
    const i = f.indexOf('lonely');
    if (i >= 0) f.splice(i, 1);
  }
  const secret = ctx.hasTag('private');
  ctx.emit('became_couple', a, { target: b, data: { reunited, ...(secret && { secret: true }) } });
  for (const [c, partner] of [
    [a, b],
    [b, a],
  ] as const) {
    const parent = disapprovingParent(ctx, c, partner);
    if (parent) ctx.emit('forbidden_romance', c, { target: partner, other: parent, data: secret ? { secret: true } : undefined });
  }
}

/** Tokens that let a shy heart speak. */
export function hasConfessionToken(ctx: PanelContext) {
  return ctx.hasItem('love_letter') || ctx.hasItem('bouquet');
}

/**
 * Mutual love becomes a couple when spoken aloud. Shy hearts need a
 * confession setting or a token (letter, bouquet). Bitterness (affection < 1)
 * keeps lips sealed. A disapproving parent in the room silences the child.
 * One-sided declarations are rejected — and rejection frees the lover's heart.
 */
export function declarations(ctx: PanelContext) {
  if (ctx.once.has('declarations')) return;
  ctx.once.add('declarations');
  const canSpeakFreely = ctx.hasTag('romantic') || hasConfessionToken(ctx);
  if (!canSpeakFreely) return;
  const assisted = ctx.hasTag('confession') || hasConfessionToken(ctx);
  for (const [a, b] of ctx.pairs()) {
    if (isCouple(ctx, a, b)) continue;
    const ab = ctx.rel(a, b).love;
    const ba = ctx.rel(b, a).love;
    if (ab && ba) {
      if (ctx.rel(a, b).aff < 1 || ctx.rel(b, a).aff < 1) {
        ctx.emit('too_bitter', a, { target: b, quiet: true });
        continue;
      }
      const watcher = [a, b].map((c) => disapprovingParent(ctx, c, c === a ? b : a)).find((p) => p && ctx.present(p));
      if (watcher) {
        ctx.feel(a, 'fear');
        ctx.feel(b, 'fear');
        ctx.emit('held_back', a, { target: b, other: watcher });
        continue;
      }
      // A shy heart whose love was already revealed (e.g. by the mirror) no longer needs courage.
      const shy = [a, b].find((x) => ctx.has(x, 'shy') && !ctx.world.notes[`revealed:${x}>${x === a ? b : a}`]);
      if (shy && !assisted) {
        ctx.feel(shy, 'sadness');
        ctx.emit('too_shy', shy, { target: shy === a ? b : a });
      } else {
        formCouple(ctx, a, b);
      }
    } else if ((ab || ba) && assisted) {
      const [lover, beloved] = ab ? [a, b] : [b, a];
      ctx.feel(lover, 'sadness');
      ctx.adjust(lover, beloved, { trust: -1 });
      ctx.rel(lover, beloved).love = false; // heartbroken, but free to love again
      ctx.emit('rejected', beloved, { target: lover });
    }
  }
}

export function romanceStep(ctx: PanelContext) {
  fallingInLove(ctx);
  declarations(ctx);
}

/** Couples present with status "together" become engaged. */
export function proposals(ctx: PanelContext, reason: 'ring' | 'ceremony') {
  for (const [a, b] of ctx.pairs()) {
    const bond = ctx.world.romances[pairKey(a, b)];
    if (!bond || bond.status !== 'together') continue;
    const accepts = ctx.rel(b, a).aff >= 3 && ctx.rel(b, a).love;
    if (accepts) {
      bond.status = 'engaged';
      ctx.feel(a, 'joy');
      ctx.feel(b, 'joy');
      ctx.emit('engaged', a, { target: b, data: { reason } });
    } else {
      ctx.feel(a, 'sadness');
      ctx.emit('proposal_refused', b, { target: a });
    }
  }
}

export function breakUp(ctx: PanelContext, initiator: string, other: string, justified: boolean, reason?: string) {
  const bond = ctx.world.romances[pairKey(initiator, other)];
  if (!bond || !ACTIVE.includes(bond.status)) return;
  bond.status = 'broken';
  ctx.feel(other, 'sadness');
  ctx.feel(initiator, justified ? 'anger' : 'sadness');
  ctx.emit('broke_up', initiator, {
    target: other,
    data: { justified, ...(reason && { reason }) },
    witnesses: ctx.witnessesFor(initiator, other),
  });
}

/** Lower combined affection+trust towards the partner = the one who leaves. */
export function breakupInitiator(ctx: PanelContext, a: string, b: string) {
  const sa = ctx.rel(a, b).aff + ctx.rel(a, b).trust;
  const sb = ctx.rel(b, a).aff + ctx.rel(b, a).trust;
  return sb < sa ? b : a;
}

/** Facts worth retelling (gossip, town news, letters). Secrets and trivia are not. */
export function isNotable(e: StoryEvent | undefined) {
  return !!e && !e.quiet && !e.data?.secret && !e.data?.erased && e.type !== 'gossip_spread' && e.type !== 'news_spread';
}

/** Share every notable fact known by `sources` with `listeners`. Returns the first teller, if any. */
export function shareKnowledge(ctx: PanelContext, sources: string[], listeners: string[]): string | null {
  // Lies are only passed on by the liar and by those who believe them.
  const passesOn = (who: string, f: string) => {
    const e = ctx.fact(f);
    if (e?.type !== 'lie') return true;
    return e.actor === who || ctx.world.chars[who].flags.includes(`believes:${f}`);
  };
  const pool: string[] = [];
  for (const id of sources) for (const f of ctx.world.chars[id].knows) if (!pool.includes(f) && passesOn(id, f)) pool.push(f);
  const notable = pool.filter((f) => isNotable(ctx.fact(f))).sort((x, y) => factOrder(x) - factOrder(y));
  let teller: string | null = null;
  for (const id of listeners) {
    for (const f of notable) {
      if (!ctx.world.chars[id].knows.includes(f)) {
        teller ??= sources.find((o) => ctx.world.chars[o].knows.includes(f) && passesOn(o, f)) ?? null;
        ctx.learn(id, f);
      }
    }
  }
  return teller;
}

/** Can `who` act at all (alive or a ghost, not imprisoned elsewhere, not turned to stone)? */
export function canAct(ctx: PanelContext, who: string) {
  const c = ctx.world.chars[who];
  return (c.alive || c.ghost) && !c.curses.includes('stone');
}
