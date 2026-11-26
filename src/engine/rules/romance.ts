/** Chapters 1–2: love, friendship, promises, jealousy, public news and private meetings. */
import type { PanelContext } from '../context';
import { pairKey } from '../world';
import {
  ACTIVE,
  breakUp,
  breakupInitiator,
  declarations,
  isCouple,
  proposals,
  romanceStep,
  shareKnowledge,
  type RuleModule,
} from './core';

function stroll(ctx: PanelContext) {
  for (const [a, b] of ctx.pairs()) {
    if (ctx.rel(a, b).aff >= 0 && ctx.rel(b, a).aff >= 0) {
      ctx.adjust(a, b, { aff: 1, trust: 1 });
      ctx.adjust(b, a, { aff: 1, trust: 1 });
      ctx.emit('strolled', a, { target: b, quiet: true });
    }
  }
}

function neighbourly(ctx: PanelContext) {
  for (const [a, b] of ctx.pairs()) {
    if (ctx.rel(a, b).aff > -2 && ctx.rel(b, a).aff > -2) {
      ctx.adjust(a, b, { trust: 1 });
      ctx.adjust(b, a, { trust: 1 });
    }
    if (ctx.has(a, 'kind')) ctx.adjust(b, a, { aff: 1 });
    if (ctx.has(b, 'kind')) ctx.adjust(a, b, { aff: 1 });
    ctx.emit('chatted', a, { target: b, quiet: true });
  }
}

export const romance: RuleModule = {
  scenes: {
    /** Gentle strolls build warmth and trust, then romance may bloom. */
    garden(ctx) {
      stroll(ctx);
      romanceStep(ctx);
    },

    /** Music and glances: pure romance, plus rivals noticing. */
    ball(ctx) {
      romanceStep(ctx);
    },

    /** Moonlight gives courage: existing feelings are spoken aloud, even by shy hearts. */
    balcony(ctx) {
      declarations(ctx);
    },

    /** Private rendezvous: like a garden walk, but nothing that happens here becomes gossip. */
    bedroom(ctx) {
      stroll(ctx);
      romanceStep(ctx);
    },

    /** Neighbours build trust; kind souls warm everyone up. */
    village(ctx) {
      neighbourly(ctx);
      if (ctx.actors.length === 1) {
        const solo = ctx.actors[0];
        if (ctx.world.chars[solo].flags.includes('lonely')) {
          ctx.feel(solo, 'sadness');
          ctx.emit('alone', solo);
        }
      }
    },

    /** The town square: neighbourly, and whatever anyone here knows, the whole town soon knows. */
    marketplace(ctx) {
      neighbourly(ctx);
      const teller = shareKnowledge(ctx, ctx.actors, ctx.everyone().filter((c) => ctx.world.chars[c].alive));
      if (teller) ctx.emit('news_spread', teller);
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
      ctx.once.add('tavern_social');
    },

    /** Danger: cowards flee, the brave rescue whoever stays. */
    forest(ctx) {
      if (ctx.actors.length === 0) return;
      ctx.emit('danger', ctx.actors[0], { quiet: ctx.actors.length <= 1 });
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
        const exists = ctx.world.promises.some((p) => !p.broken && ((p.from === a && p.to === b) || (p.from === b && p.to === a)));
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
          (o) => o !== a && o !== b && [a, b].some((x) => ctx.rel(o, x).love && (ctx.has(o, 'jealous') || ctx.rel(o, x).jeal >= 2)),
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

    /** Making peace. Deep grudges need a kind mediator; a deceitful bystander sabotages it. */
    reconciliation(ctx) {
      for (const [a, b] of ctx.pairs()) {
        const ab = ctx.rel(a, b);
        const ba = ctx.rel(b, a);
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

    breakup(ctx) {
      for (const [a, b] of ctx.pairs()) {
        if (!isCouple(ctx, a, b)) continue;
        const init = breakupInitiator(ctx, a, b);
        breakUp(ctx, init, init === a ? b : a, false);
      }
    },
  },

  items: {
    /** A ring turns a couple into fiancés anywhere. */
    ring(ctx) {
      proposals(ctx, 'ring');
    },
    /** Confession tokens: their effect is applied inside `declarations`. */
    love_letter(ctx) {
      declarations(ctx);
    },
    bouquet(ctx) {
      for (const [a, b] of ctx.pairs()) {
        if (ctx.rel(a, b).love) ctx.adjust(b, a, { aff: 1 });
        if (ctx.rel(b, a).love) ctx.adjust(a, b, { aff: 1 });
      }
      declarations(ctx);
    },
  },
};

/** Tavern gossip runs after items and other modules so it can spread this panel's events. */
export function tavernGossip(ctx: PanelContext) {
  if (!ctx.once.has('tavern_social')) return;
  const teller = shareKnowledge(ctx, ctx.actors, ctx.actors);
  if (teller) ctx.emit('gossip_spread', teller);
}
