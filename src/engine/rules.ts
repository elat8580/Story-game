/**
 * Interaction rules. Scenes and items reference a handler by key, so new
 * levels are pure data; a new *kind* of place or object adds one handler here.
 *
 * Rule order inside a panel (see docs/ENGINE_RULES.md):
 *   1. arrival (first meetings)
 *   2. scene handler
 *   3. item handlers (in slot order)
 *   4. reaction cascade (promises, knowledge, jealousy) until stable
 *   5. friendship bookkeeping
 */
import type { PanelContext } from './context';
import type { StoryEvent } from './types';
import { addUnique, NOBLE_RANK, pairKey, roleRank } from './world';

export type Handler = (ctx: PanelContext) => void;

// ---------------------------------------------------------------------------
// Shared building blocks
// ---------------------------------------------------------------------------

/** First meetings — needed for "love at first sight". */
function arrival(ctx: PanelContext, firstMeet: Set<string>) {
  for (const [a, b] of ctx.pairs()) {
    const ca = ctx.world.chars[a];
    if (!ca.met.includes(b)) {
      addUnique(ca.met, b);
      addUnique(ctx.world.chars[b].met, a);
      firstMeet.add(pairKey(a, b));
      ctx.emit('met', a, { target: b, quiet: true });
    }
  }
}

/** Can `a` fall in love with `b` right now? Depends on traits, rank and history. */
export function canFallFor(ctx: PanelContext, a: string, b: string): boolean {
  if (a === b) return false;
  const r = ctx.rel(a, b);
  if (r.love) return false;
  const def = ctx.def(a);
  if (def.loveStyle === 'never') return false;
  if (r.aff <= -2) return false; // you do not fall for someone you resent
  // A heart that is already taken — by a partner or by an existing love — does not
  // wander. Only ambition makes it stray, and only towards higher rank.
  const taken = ctx.partner(a) ?? Object.keys(ctx.world.chars[a].rel).find((x) => x !== b && ctx.world.chars[a].rel[x].love) ?? null;
  if (taken && taken !== b) {
    const ambitious = ctx.has(a, 'ambitious');
    const higher = roleRank(ctx.world.chars[b].role) > roleRank(ctx.world.chars[taken].role);
    if (!(ambitious && higher)) return false;
  }
  switch (def.loveStyle) {
    case 'instant':
      return true;
    case 'slow':
      return r.trust >= 2;
    case 'status':
      return roleRank(ctx.world.chars[b].role) >= NOBLE_RANK;
  }
}

const ACTIVE = ['together', 'engaged', 'married'];

function isCouple(ctx: PanelContext, a: string, b: string) {
  const s = ctx.world.romances[pairKey(a, b)]?.status;
  return !!s && ACTIVE.includes(s);
}

/** Tokens that let a shy heart speak. */
function hasConfessionToken(ctx: PanelContext) {
  return ctx.hasItem('love_letter') || ctx.hasItem('bouquet');
}

/** Falling in love (romantic scenes only). */
function fallingInLove(ctx: PanelContext, firstMeet: Set<string>) {
  for (const [a, b] of ctx.pairs()) {
    for (const [x, y] of [
      [a, b],
      [b, a],
    ] as const) {
      if (canFallFor(ctx, x, y)) {
        const r = ctx.rel(x, y);
        r.love = true;
        ctx.adjust(x, y, { aff: 3 });
        ctx.feel(x, 'love');
        ctx.emit('fell_in_love', x, { target: y, data: { firstSight: firstMeet.has(pairKey(x, y)) } });
      }
    }
  }
}

function formCouple(ctx: PanelContext, a: string, b: string) {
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
  ctx.emit('became_couple', a, { target: b });
}

/**
 * Mutual love becomes a couple when spoken aloud. Shy hearts need a
 * confession setting or a token (letter, bouquet). One-sided declarations
 * are rejected.
 */
const declared = new WeakSet<PanelContext>();

function declarations(ctx: PanelContext) {
  if (declared.has(ctx)) return;
  declared.add(ctx);
  const canSpeakFreely = ctx.hasTag('romantic') || hasConfessionToken(ctx);
  if (!canSpeakFreely) return;
  const assisted = ctx.hasTag('confession') || hasConfessionToken(ctx);
  for (const [a, b] of ctx.pairs()) {
    if (isCouple(ctx, a, b)) continue;
    const ab = ctx.rel(a, b).love;
    const ba = ctx.rel(b, a).love;
    if (ab && ba) {
      const shy = [a, b].find((x) => ctx.has(x, 'shy'));
      if (shy && !assisted) {
        ctx.feel(shy, 'sadness');
        ctx.emit('too_shy', shy, { target: shy === a ? b : a });
      } else {
        formCouple(ctx, a, b);
      }
    } else if ((ab || ba) && assisted) {
      const [lover, beloved] = ab ? [a, b] : [b, a];
      if (ctx.has(lover, 'shy') && !hasConfessionToken(ctx) && !ctx.hasTag('confession')) continue;
      ctx.feel(lover, 'sadness');
      ctx.adjust(lover, beloved, { trust: -1 });
      ctx.emit('rejected', beloved, { target: lover });
    }
  }
}

function romanceStep(ctx: PanelContext, firstMeet: Set<string>) {
  fallingInLove(ctx, firstMeet);
  declarations(ctx);
}

/** Couples present with status "together" become engaged. */
function proposals(ctx: PanelContext, reason: 'ring' | 'ceremony') {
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

function breakUp(ctx: PanelContext, initiator: string, other: string, justified: boolean) {
  const bond = ctx.world.romances[pairKey(initiator, other)];
  if (!bond || !ACTIVE.includes(bond.status)) return;
  bond.status = 'broken';
  ctx.feel(other, 'sadness');
  ctx.feel(initiator, justified ? 'anger' : 'sadness');
  ctx.emit('broke_up', initiator, { target: other, data: { justified } });
}

/** Lower combined affection+trust towards the partner = the one who leaves. */
function breakupInitiator(ctx: PanelContext, a: string, b: string) {
  const sa = ctx.rel(a, b).aff + ctx.rel(a, b).trust;
  const sb = ctx.rel(b, a).aff + ctx.rel(b, a).trust;
  return sb < sa ? b : a;
}

// ---------------------------------------------------------------------------
// Scene handlers
// ---------------------------------------------------------------------------

type SceneHandler = (ctx: PanelContext, firstMeet: Set<string>) => void;

export const SCENE_RULES: Record<string, SceneHandler> = {
  /** Gentle strolls build warmth and trust, then romance may bloom. */
  garden(ctx, fm) {
    for (const [a, b] of ctx.pairs()) {
      if (ctx.rel(a, b).aff >= 0 && ctx.rel(b, a).aff >= 0) {
        ctx.adjust(a, b, { aff: 1, trust: 1 });
        ctx.adjust(b, a, { aff: 1, trust: 1 });
        ctx.emit('strolled', a, { target: b, quiet: true });
      }
    }
    romanceStep(ctx, fm);
  },

  /** Music, masks and glances: pure romance, plus rivals noticing. */
  ball(ctx, fm) {
    romanceStep(ctx, fm);
  },

  /**
   * Moonlight gives courage: feelings that already exist are spoken aloud,
   * even by shy hearts. Love is not *born* here — only declared.
   */
  balcony(ctx) {
    declarations(ctx);
  },

  /** Neighbours build trust; kind souls warm everyone up. */
  village(ctx) {
    for (const [a, b] of ctx.pairs()) {
      if (ctx.rel(a, b).aff > -2 && ctx.rel(b, a).aff > -2) {
        ctx.adjust(a, b, { trust: 1 });
        ctx.adjust(b, a, { trust: 1 });
      }
      if (ctx.has(a, 'kind')) ctx.adjust(b, a, { aff: 1 });
      if (ctx.has(b, 'kind')) ctx.adjust(a, b, { aff: 1 });
      ctx.emit('chatted', a, { target: b, quiet: true });
    }
    if (ctx.actors.length === 1) {
      const solo = ctx.actors[0];
      if (ctx.world.chars[solo].flags.includes('lonely')) {
        ctx.feel(solo, 'sadness');
        ctx.emit('alone', solo);
      }
    }
  },

  /** Ale loosens tongues: enemies brawl, others toast; at closing time rumours spread. */
  tavern(ctx) {
    for (const [a, b] of ctx.pairs()) {
      const ab = ctx.rel(a, b).aff;
      const ba = ctx.rel(b, a).aff;
      if (ab <= -2 || ba <= -2) {
        ctx.adjust(a, b, { aff: -1 });
        ctx.adjust(b, a, { aff: -1 });
        ctx.feel(a, 'anger');
        ctx.feel(b, 'anger');
        ctx.emit('brawl', a, { target: b });
      } else if (ab >= 0 && ba >= 0) {
        ctx.adjust(a, b, { aff: 2, trust: 1 });
        ctx.adjust(b, a, { aff: 2, trust: 1 });
        ctx.feel(a, 'joy');
        ctx.feel(b, 'joy');
        ctx.emit('toasted', a, { target: b });
      }
    }
    // Gossip: everyone present learns every notable fact anyone present knows.
    const pool: string[] = [];
    for (const id of ctx.actors) for (const f of ctx.world.chars[id].knows) if (!pool.includes(f)) pool.push(f);
    const notable = pool.filter((f) => {
      const e = ctx.fact(f);
      return e && !e.quiet && e.type !== 'gossip_spread';
    });
    notable.sort((x, y) => factOrder(x) - factOrder(y));
    let teller: string | null = null;
    for (const id of ctx.actors) {
      for (const f of notable) {
        if (!ctx.world.chars[id].knows.includes(f)) {
          teller ??= ctx.actors.find((o) => ctx.world.chars[o].knows.includes(f)) ?? null;
          ctx.learn(id, f);
        }
      }
    }
    if (teller) ctx.emit('gossip_spread', teller);
  },

  /** Danger: cowards flee, the brave rescue whoever stays. */
  forest(ctx) {
    if (ctx.actors.length === 0) return;
    ctx.emit('danger', ctx.actors[0], { quiet: ctx.actors.length > 1 ? false : true });
    const cowards = ctx.actors.filter((a) => ctx.has(a, 'cowardly'));
    const brave = ctx.actors.filter((a) => ctx.has(a, 'brave') && !cowards.includes(a));
    const stayers = ctx.actors.filter((a) => !cowards.includes(a));
    for (const c of cowards) {
      ctx.feel(c, 'fear');
      ctx.emit('fled', c);
      for (const y of stayers) {
        ctx.adjust(y, c, { aff: -2, trust: -2 });
        ctx.emit('abandoned', c, { target: y });
      }
    }
    if (brave.length === 0) {
      for (const y of stayers) {
        ctx.feel(y, 'fear');
        ctx.emit('lost_in_forest', y);
      }
      return;
    }
    const hero = brave[0];
    for (const y of stayers) {
      if (brave.includes(y)) continue;
      ctx.adjust(y, hero, { aff: 5, trust: 4 });
      ctx.adjust(hero, y, { aff: 3, trust: 2 });
      ctx.feel(y, 'joy');
      ctx.emit('rescued', hero, { target: y });
    }
    for (let i = 0; i < brave.length; i++)
      for (let j = i + 1; j < brave.length; j++) {
        ctx.adjust(brave[i], brave[j], { aff: 2, trust: 2 });
        ctx.adjust(brave[j], brave[i], { aff: 2, trust: 2 });
        ctx.emit('fought_together', brave[i], { target: brave[j] });
      }
    for (const b of brave) ctx.feel(b, 'joy');
    if (stayers.length === 1 && brave.length === 1) ctx.emit('faced_danger', hero);
  },

  /** Vows over running water. Only people who already care make promises. */
  bridge(ctx) {
    for (const [a, b] of ctx.pairs()) {
      const cares =
        isCouple(ctx, a, b) ||
        ctx.world.friendships[pairKey(a, b)]?.status === 'friends' ||
        (ctx.rel(a, b).aff >= 2 && ctx.rel(b, a).aff >= 2);
      if (!cares) {
        ctx.emit('admired_view', a, { target: b, quiet: true });
        continue;
      }
      const exists = ctx.world.promises.some(
        (p) => !p.broken && ((p.from === a && p.to === b) || (p.from === b && p.to === a)),
      );
      if (exists) continue;
      ctx.world.promises.push(
        { id: `${ctx.panel}:${a}>${b}`, from: a, to: b, kind: 'stand_by', broken: false, panel: ctx.panel },
        { id: `${ctx.panel}:${b}>${a}`, from: b, to: a, kind: 'stand_by', broken: false, panel: ctx.panel },
      );
      ctx.adjust(a, b, { trust: 1 });
      ctx.adjust(b, a, { trust: 1 });
      ctx.feel(a, 'joy');
      ctx.feel(b, 'joy');
      ctx.emit('promised', a, { target: b });
    }
  },

  /** Ceremony that turns couples into fiancés, ring or not. */
  engagement(ctx) {
    proposals(ctx, 'ceremony');
  },

  /** Engaged couples marry — unless a jealous lover objects. */
  wedding(ctx) {
    let anyCouple = false;
    for (const [a, b] of ctx.pairs()) {
      const bond = ctx.world.romances[pairKey(a, b)];
      if (!bond || !ACTIVE.includes(bond.status)) continue;
      anyCouple = true;
      if (bond.status === 'married') continue;
      if (bond.status === 'together') {
        ctx.emit('wedding_not_ready', a, { target: b });
        continue;
      }
      const objector = ctx.actors.find(
        (o) =>
          o !== a &&
          o !== b &&
          [a, b].some((x) => ctx.rel(o, x).love && (ctx.has(o, 'jealous') || ctx.rel(o, x).jeal >= 2)),
      );
      if (objector) {
        const loved = ctx.rel(objector, a).love ? a : b;
        ctx.feel(objector, 'jealousy');
        ctx.feel(a, 'surprise');
        ctx.feel(b, 'surprise');
        ctx.emit('wedding_objection', objector, { target: loved, other: loved === a ? b : a });
        continue;
      }
      bond.status = 'married';
      ctx.feel(a, 'joy');
      ctx.feel(b, 'joy');
      ctx.emit('married', a, { target: b });
      for (const g of ctx.actors) {
        if (g === a || g === b) continue;
        if (ctx.rel(g, a).love || ctx.rel(g, b).love) ctx.feel(g, 'sadness');
        else ctx.feel(g, 'joy');
      }
    }
    if (!anyCouple && ctx.actors.length > 0) ctx.emit('wedding_no_couple', ctx.actors[0]);
  },

  /** Harsh words. Couples whose affection collapses split up. */
  argument(ctx) {
    for (const [a, b] of ctx.pairs()) {
      ctx.adjust(a, b, { aff: -2, trust: -1 });
      ctx.adjust(b, a, { aff: -2, trust: -1 });
      ctx.feel(a, 'anger');
      ctx.feel(b, 'anger');
      ctx.emit('argued', a, { target: b });
      if (isCouple(ctx, a, b) && (ctx.rel(a, b).aff <= 0 || ctx.rel(b, a).aff <= 0)) {
        const init = breakupInitiator(ctx, a, b);
        breakUp(ctx, init, init === a ? b : a, false);
      }
    }
  },

  /**
   * Making peace. Deep grudges need a kind mediator; a deceitful bystander
   * sabotages the attempt.
   */
  reconciliation(ctx) {
    for (const [a, b] of ctx.pairs()) {
      const ab = ctx.rel(a, b);
      const ba = ctx.rel(b, a);
      // No grievance: a warm moment, nothing to mend.
      if (ab.aff >= 0 && ba.aff >= 0) {
        ctx.adjust(a, b, { trust: 1 });
        ctx.adjust(b, a, { trust: 1 });
        ctx.emit('embraced', a, { target: b, quiet: true });
        continue;
      }
      const others = ctx.actors.filter((x) => x !== a && x !== b);
      const saboteur = others.find((x) => ctx.has(x, 'deceitful') || ctx.has(x, 'manipulative'));
      const mediator = others.find((x) => ctx.has(x, 'kind'));
      if (saboteur) {
        ctx.adjust(a, b, { aff: -1 });
        ctx.adjust(b, a, { aff: -1 });
        ctx.feel(a, 'anger');
        ctx.feel(b, 'anger');
        ctx.emit('reconcile_sabotaged', saboteur, { target: a, other: b });
      } else if (mediator || (ab.aff >= -1 && ba.aff >= -1)) {
        ctx.adjust(a, b, { aff: 3, trust: 3 });
        ctx.adjust(b, a, { aff: 3, trust: 3 });
        ctx.feel(a, 'joy');
        ctx.feel(b, 'joy');
        ctx.emit('reconciled', a, { target: b, ...(mediator && { other: mediator }) });
      } else {
        ctx.feel(a, 'anger');
        ctx.feel(b, 'anger');
        ctx.emit('reconcile_failed', a, { target: b });
      }
    }
  },

  /** A deliberate parting. */
  breakup(ctx) {
    for (const [a, b] of ctx.pairs()) {
      if (!isCouple(ctx, a, b)) continue;
      const init = breakupInitiator(ctx, a, b);
      breakUp(ctx, init, init === a ? b : a, false);
    }
  },
};

/** Scenes whose handler runs the romance step (used by hints & docs). */
export const ROMANTIC_RULES = ['garden', 'ball', 'balcony'];

// ---------------------------------------------------------------------------
// Item handlers
// ---------------------------------------------------------------------------

export const ITEM_RULES: Record<string, Handler> = {
  /** A ring turns a couple into fiancés anywhere. */
  ring(ctx) {
    proposals(ctx, 'ring');
  },
  /** Confession tokens: their effect is applied inside `declarations`. */
  love_letter(ctx) {
    if (!ctx.hasTag('romantic')) declarations(ctx);
  },
  bouquet(ctx) {
    for (const [a, b] of ctx.pairs()) {
      if (ctx.rel(a, b).love) ctx.adjust(b, a, { aff: 1 });
      if (ctx.rel(b, a).love) ctx.adjust(a, b, { aff: 1 });
    }
    if (!ctx.hasTag('romantic')) declarations(ctx);
  },
};

// ---------------------------------------------------------------------------
// Reaction cascade
// ---------------------------------------------------------------------------

function factOrder(id: string) {
  const [p, s] = id.split('.').map(Number);
  return p * 1000 + s;
}

/** Does event `e` violate the promise from→to? */
function violates(e: StoryEvent, from: string, to: string) {
  if (e.actor !== from) return false;
  switch (e.type) {
    case 'abandoned':
    case 'left_for_another':
      return e.target === to;
    case 'broke_up':
      return e.target === to && !e.data?.justified;
    default:
      return false;
  }
}

/** React to a fact a character has just learned. */
function reactToFact(ctx: PanelContext, who: string, f: StoryEvent) {
  if (f.type === 'promise_broken' && f.target === who) {
    ctx.adjust(who, f.actor, { aff: -3, trust: -3 });
    ctx.feel(who, 'anger');
    if (isCouple(ctx, who, f.actor)) breakUp(ctx, who, f.actor, true);
    return;
  }
  if (f.type === 'left_for_another' && f.target === who) {
    ctx.adjust(who, f.actor, { aff: -2, trust: -3 });
    if (f.other) ctx.adjust(who, f.other, { jeal: 2, aff: -1 });
    ctx.feel(who, ctx.rel(who, f.actor).love ? 'jealousy' : 'sadness');
    return;
  }
  if (['became_couple', 'engaged', 'married'].includes(f.type) && f.target) {
    for (const [loved, rival] of [
      [f.actor, f.target],
      [f.target, f.actor],
    ] as const) {
      if (who === loved || who === rival) continue;
      if (!ctx.rel(who, loved).love) continue;
      ctx.adjust(who, rival, { jeal: 2, aff: -2 });
      if (ctx.has(who, 'jealous')) {
        ctx.feel(who, 'jealousy');
        ctx.emit('jealous', who, { target: loved, other: rival });
      } else {
        ctx.feel(who, 'sadness');
        ctx.emit('heartache', who, { target: loved, other: rival });
      }
      return;
    }
  }
}

interface ReactionCursor {
  events: number;
  facts: Set<string>;
}

function runReactions(ctx: PanelContext, cur: ReactionCursor) {
  for (let guard = 0; guard < 50; guard++) {
    let progressed = false;
    // (a) promise violations caused by new events
    while (cur.events < ctx.events.length) {
      const e = ctx.events[cur.events++];
      progressed = true;
      for (const p of ctx.world.promises) {
        if (!p.broken && violates(e, p.from, p.to)) {
          p.broken = true;
          ctx.feel(p.from, 'guilt');
          ctx.emit('promise_broken', p.from, { target: p.to });
        }
      }
    }
    // (b) characters reacting to newly learned facts
    for (const who of ctx.actors) {
      for (const fid of ctx.learned[who] ?? []) {
        const key = `${who}@${fid}`;
        if (cur.facts.has(key)) continue;
        cur.facts.add(key);
        progressed = true;
        const f = ctx.fact(fid);
        if (f) reactToFact(ctx, who, f);
      }
    }
    if (!progressed) return;
  }
}

function updateFriendships(ctx: PanelContext) {
  for (const [a, b] of ctx.pairs()) {
    const key = pairKey(a, b);
    const ab = ctx.rel(a, b);
    const ba = ctx.rel(b, a);
    const fb = ctx.world.friendships[key];
    const qualifies = ab.aff >= 2 && ba.aff >= 2 && ab.trust >= 1 && ba.trust >= 1;
    if (qualifies && fb?.status !== 'friends') {
      ctx.world.friendships[key] = { a, b, status: 'friends' };
      ctx.emit('became_friends', a, { target: b });
    } else if (fb?.status === 'friends' && (ab.aff < 0 || ba.aff < 0)) {
      fb.status = 'broken';
      ctx.emit('friendship_ended', a, { target: b });
    }
  }
}

/** Run one complete panel. Mutates ctx.world. */
export function runPanel(ctx: PanelContext) {
  const firstMeet = new Set<string>();
  arrival(ctx, firstMeet);
  const handler = SCENE_RULES[ctx.scene.rule];
  if (!handler) throw new Error(`No rule handler "${ctx.scene.rule}" for scene ${ctx.scene.id}`);
  handler(ctx, firstMeet);
  for (const item of ctx.items) {
    const def = ctx.db.items[item];
    const h = ITEM_RULES[def.rule];
    if (!h) throw new Error(`No item handler "${def.rule}"`);
    h(ctx);
  }
  const cur: ReactionCursor = { events: 0, facts: new Set() };
  runReactions(ctx, cur);
  updateFriendships(ctx);
  runReactions(ctx, cur);
}
