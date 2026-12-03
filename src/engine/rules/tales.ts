/**
 * Grimoire of Fate — the Wolf cycle: the deep woods, Grandmother's cottage, being
 * swallowed and cut free, sparing and slaying, and a village that banishes whom it hates.
 *
 * Grandmother lives off-stage in the cottage (notes `grandma`: safe | devoured | freed).
 * A beast's belly is notes `belly:<beast>` (character ids, or `grandma`).
 */
import type { PanelContext } from '../context';
import type { StoryEvent } from '../types';
import { addUnique } from '../world';
import type { Reaction, RuleModule } from './core';

/** Tale rules that touch shared scenes (village, tavern…) only run in Grimoire tales (notes `tales`), never in Classic levels. */
const inTale = (ctx: PanelContext) => !!ctx.world.notes.tales;
const flags = (ctx: PanelContext, x: string) => ctx.world.chars[x].flags;
const hasFlag = (ctx: PanelContext, x: string, f: string) => ctx.world.chars[x]?.flags.includes(f) ?? false;
const dropFlag = (ctx: PanelContext, x: string, f: string) => {
  const fl = flags(ctx, x);
  const i = fl.indexOf(f);
  if (i >= 0) fl.splice(i, 1);
};

/** A beast of the tales: wild, alive, not tamed. */
const isPredator = (ctx: PanelContext, x: string) => ctx.has(x, 'beastly') && ctx.world.chars[x].alive && !hasFlag(ctx, x, 'tamed');
/** Someone who stands up to beasts: brave, human-hearted. */
const isHunter = (ctx: PanelContext, x: string) => ctx.has(x, 'brave') && !ctx.has(x, 'beastly') && !hasFlag(ctx, x, 'monster');
const belly = (ctx: PanelContext, beast: string) => (ctx.world.notes[`belly:${beast}`] ??= []);

/** Has this beast really devoured anyone (in this tale or an earlier one)? */
const DEVOURING = ['devoured', 'devoured_grandma'];
const guilty = (ctx: PanelContext, beast: string) => ctx.world.events.some((e) => DEVOURING.includes(e.type) && e.actor === beast && !e.data?.erased);

/** Does `who` hold the beast for a devourer (knows it, believes it, or believes a rumour of it)? */
function thinksDevourer(ctx: PanelContext, who: string, beast: string) {
  const c = ctx.world.chars[who];
  const doubts = ctx.world.notes[`doubts:${who}`] ?? [];
  return ctx.world.events.some(
    (e) =>
      e.actor === beast &&
      ((DEVOURING.includes(e.type) && c.knows.includes(e.id) && !doubts.includes(e.id)) ||
        (e.type === 'lie' && e.data?.claim === 'devoured' && c.flags.includes(`believes:${e.id}`))),
  );
}

/** Did the hunter dream that he killed? Such a dream stays his hand. */
const dreamtOfKilling = (ctx: PanelContext, hunter: string) => {
  const mem = ctx.world.notes[`dreams:${hunter}`] ?? [];
  return (ctx.world.dreams ?? []).some((e) => e.type === 'slew' && e.actor === hunter && mem.includes(e.id));
};

function cutFree(ctx: PanelContext, hunter: string, beast: string): string[] {
  const freed = [...belly(ctx, beast)];
  ctx.world.notes[`belly:${beast}`] = [];
  for (const v of freed) {
    if (v === 'grandma') {
      ctx.world.notes.grandma = ['freed'];
      ctx.emit('freed_grandma', hunter, { target: beast });
      continue;
    }
    dropFlag(ctx, v, 'swallowed');
    ctx.adjust(v, hunter, { aff: 3, trust: 3 });
    ctx.feel(v, 'joy');
    ctx.emit('cut_free', hunter, { target: v, other: beast, witnesses: ctx.witnessesFor(hunter, v) });
  }
  return freed.filter((v) => v !== 'grandma');
}

function slay(ctx: PanelContext, hunter: string, beast: string, freed: string[]) {
  const innocent = !guilty(ctx, beast);
  ctx.world.chars[beast].alive = false;
  ctx.feel(hunter, 'joy');
  ctx.emit('slew', hunter, { target: beast, data: { innocent }, witnesses: ctx.witnessesFor(hunter, beast, ...freed) });
  // Killing a creature that never harmed anyone, out of hatred, makes the hunter what he hunts.
  if (innocent && ctx.has(hunter, 'vengeful')) {
    addUnique(flags(ctx, hunter), 'monster');
    ctx.feel(hunter, 'hatred');
    ctx.emit('became_the_beast', hunter, { target: beast, witnesses: ctx.witnessesFor(hunter, ...freed) });
  }
}

/** A hunter meets a beast: free the swallowed and slay, spare (after a nightmare), slay out of hatred, or drive off. */
function confront(ctx: PanelContext, hunter: string, beast: string) {
  if (belly(ctx, beast).length) {
    const freed = cutFree(ctx, hunter, beast);
    slay(ctx, hunter, beast, freed);
    return;
  }
  // In a nightmare every hunt ends in blood.
  if (ctx.dream) {
    slay(ctx, hunter, beast, []);
    return;
  }
  if (hasFlag(ctx, hunter, 'dreamt_death') || dreamtOfKilling(ctx, hunter) || (hasFlag(ctx, hunter, 'dreamt') && ctx.world.chars[hunter].emotion === 'fear')) {
    addUnique(flags(ctx, hunter), 'peaceful');
    addUnique(flags(ctx, beast), 'wary');
    ctx.adjust(beast, hunter, { aff: 1, trust: 2 });
    ctx.feel(hunter, 'regret');
    ctx.emit('spared', hunter, { target: beast });
    return;
  }
  if (ctx.rel(hunter, beast).aff <= -3 || thinksDevourer(ctx, hunter, beast)) {
    slay(ctx, hunter, beast, []);
    return;
  }
  addUnique(flags(ctx, beast), 'wary');
  ctx.adjust(beast, hunter, { aff: -2, trust: -2 });
  ctx.feel(beast, 'fear');
  ctx.emit('drove_off', hunter, { target: beast });
}

/** Wherever a hunter and a wild beast meet, the first hunter faces every beast. Returns true if anyone was faced. */
function hunt(ctx: PanelContext): boolean {
  const hunter = ctx.awake().find((x) => isHunter(ctx, x) && !hasFlag(ctx, x, 'peaceful'));
  const beasts = ctx.awake().filter((x) => isPredator(ctx, x));
  if (!hunter || !beasts.length) return false;
  const social = ctx.hasTag('social') || ctx.hasTag('gossip') || ctx.hasTag('public');
  for (const b of beasts) {
    if (!ctx.world.chars[b].alive) continue;
    confront(ctx, hunter, b);
    // Driven off where people live — and someone there fears or hates the beast = driven out of the village.
    const demanded = ctx.awake().some((x) => x !== hunter && x !== b && !ctx.has(x, 'beastly') && ctx.rel(x, b).aff <= -2);
    if (social && demanded && ctx.world.chars[b].alive && hasFlag(ctx, b, 'wary') && !hasFlag(ctx, b, 'exiled') && ctx.events.some((e) => e.type === 'drove_off' && e.target === b)) {
      addUnique(flags(ctx, b), 'exiled');
      ctx.emit('banished', hunter, { target: b });
    }
  }
  for (const x of ctx.awake()) {
    if (x === hunter || beasts.includes(x) || !ctx.world.chars[x].alive) continue;
    ctx.adjust(x, hunter, { aff: 1, trust: 2 });
  }
  return true;
}

function devour(ctx: PanelContext, beast: string, victim: string) {
  addUnique(flags(ctx, victim), 'swallowed');
  belly(ctx, beast).push(victim);
  ctx.feel(victim, 'fear');
  ctx.emit('devoured', beast, { target: victim });
}

export const taleReactions: Reaction[] = [
  // Learning that a beast devoured someone: fear and hatred of the beast (a hunter: anger).
  (ctx, who, f) => {
    if (!DEVOURING.includes(f.type) || who === f.actor || who === f.target) return;
    ctx.adjust(who, f.actor, { aff: -3, trust: -2 });
    ctx.feel(who, isHunter(ctx, who) ? 'anger' : 'fear');
  },
  // Believing a rumour that a beast devoured someone hardens the heart one step further.
  (ctx, who, f) => {
    if (f.type !== 'believed_lie' || f.actor !== who) return;
    const lie = ctx.world.events.find((e) => e.type === 'lie' && e.target === f.target && who !== e.actor && hasFlag(ctx, who, `believes:${e.id}`));
    if (lie?.data?.claim === 'devoured') ctx.adjust(who, f.target!, { aff: -1 });
  },
  // Kind hearts grieve a creature slain without guilt — and turn from the slayer.
  (ctx, who, f) => {
    if (f.type !== 'slew' || !f.data?.innocent || who === f.actor || !ctx.has(who, 'kind')) return;
    ctx.adjust(who, f.actor, { aff: -2, trust: -1 });
    ctx.feel(who, 'sadness');
  },
  // Learning who told the beast the way, once Grandmother has been swallowed: blame (family never blames).
  (ctx, who, f) => {
    if (f.type !== 'asked_the_way' || !f.target || who === f.target || who === f.actor || ctx.has(who, 'beastly')) return;
    if ((ctx.world.notes.grandma ?? ['safe'])[0] === 'safe' || ctx.world.chars[who].family[f.target]) return;
    ctx.adjust(who, f.target, { aff: -5, trust: -2 });
    ctx.feel(who, 'anger');
  },
  // Learning that someone sheltered a beast at their table: neighbours turn on the host (family is afraid instead).
  (ctx, who, f) => {
    if (f.type !== 'shared_bread' || !f.target || who === f.target || who === f.actor || ctx.has(who, 'beastly')) return;
    if (ctx.world.chars[who].family[f.target] || !ctx.has(f.actor, 'beastly')) return;
    if (ctx.rel(who, f.actor).aff >= 2) return;
    ctx.adjust(who, f.target, { aff: -4, trust: -2 });
    ctx.feel(who, 'anger');
  },
  // A parent learning that their child let a wolf into the house is afraid — for the child, and of them.
  (ctx, who, f) => {
    if (f.type !== 'shared_bread' || !f.target || ctx.world.chars[who].family[f.target] !== 'parent') return;
    ctx.adjust(who, f.target, { trust: -2 });
    ctx.feel(who, 'fear');
  },
];

export const tales: RuleModule = {
  beforeScene: [
    // The swallowed are not in the story until someone cuts them free; the banished stay away from the village.
    (ctx) => {
      if (!inTale(ctx)) return;
      const social = ctx.hasTag('social') || ctx.hasTag('gossip') || ctx.hasTag('public');
      for (let i = ctx.actors.length - 1; i >= 0; i--) {
        const x = ctx.actors[i];
        if (hasFlag(ctx, x, 'swallowed') || (social && hasFlag(ctx, x, 'exiled'))) ctx.actors.splice(i, 1);
      }
    },
  ],

  scenes: {
    /**
     * The deep woods. A hunter faces the beasts. Without one, the charming beast sweet-talks
     * the naive (who tell it the way to Grandmother's), and frightens everyone else.
     * Without beasts it is a quiet walk that brings travellers closer.
     */
    deep_woods(ctx) {
      if (hunt(ctx)) return;
      const beasts = ctx.awake().filter((x) => isPredator(ctx, x));
      const people = ctx.awake().filter((x) => !beasts.includes(x));
      if (beasts.length) {
        for (const b of beasts)
          for (const x of people) {
            // The naive trust a charming beast — unless they already know (or believe) what it does.
            if (ctx.has(b, 'charming') && ctx.has(x, 'naive') && !thinksDevourer(ctx, x, b) && ctx.rel(x, b).trust > -2) {
              ctx.adjust(x, b, { aff: 2, trust: 3 });
              ctx.feel(x, 'joy');
              addUnique(flags(ctx, b), 'knows_way');
              ctx.emit('asked_the_way', b, { target: x });
            } else {
              ctx.feel(x, 'fear');
              ctx.emit('fled', x);
            }
          }
        return;
      }
      for (const [a, b] of ctx.pairs()) {
        ctx.adjust(a, b, { aff: 1, trust: 1 });
        ctx.adjust(b, a, { aff: 1, trust: 1 });
        ctx.emit('walked_together', a, { target: b });
      }
    },

    /** The forest edge: safe ground by the Hunter's lodge. A hunter faces any beast; otherwise travellers grow closer. */
    forest_edge(ctx) {
      if (hunt(ctx)) return;
      for (const [a, b] of ctx.pairs()) {
        if (ctx.has(a, 'beastly') || ctx.has(b, 'beastly')) continue;
        ctx.adjust(a, b, { aff: 1, trust: 1 });
        ctx.adjust(b, a, { aff: 1, trust: 1 });
        ctx.emit('walked_together', a, { target: b });
      }
    },

    /** The thicket: the lost are afraid, and a beast finds them — unless a hunter is there. */
    thicket(ctx) {
      if (hunt(ctx)) return;
      const people = ctx.awake().filter((x) => !ctx.has(x, 'beastly'));
      for (const x of people) {
        ctx.feel(x, 'fear');
        ctx.emit('lost_in_thicket', x);
      }
      for (const beast of ctx.awake().filter((x) => isPredator(ctx, x))) {
        const prey = people.find((x) => !hasFlag(ctx, x, 'swallowed'));
        if (prey) devour(ctx, beast, prey);
      }
    },

    /** The wolves' den: beasts at home do not run — they swallow whoever comes without a hunter. */
    wolf_den(ctx) {
      if (hunt(ctx)) return;
      for (const beast of ctx.awake().filter((x) => isPredator(ctx, x))) {
        const prey = ctx.awake().find((x) => x !== beast && !ctx.has(x, 'beastly') && !hasFlag(ctx, x, 'swallowed'));
        if (prey) devour(ctx, beast, prey);
      }
    },

    /**
     * Grandmother's cottage. A beast invited in by someone who trusts it shares the bread
     * and is tamed. A beast faced by a hunter is faced here too. Otherwise it devours a
     * visitor — or, alone and knowing the way, Grandmother herself. Visitors see Grandmother
     * (or find her gone).
     */
    cottage(ctx) {
      // A human turned beast, invited in by someone who still trusts them, becomes human again.
      for (const lost of ctx.awake().filter((x) => !ctx.has(x, 'beastly') && hasFlag(ctx, x, 'monster'))) {
        const host = ctx.awake().find((x) => x !== lost && ctx.rel(x, lost).trust >= 2);
        if (!host) continue;
        dropFlag(ctx, lost, 'monster');
        addUnique(flags(ctx, lost), 'peaceful');
        ctx.feel(lost, 'regret');
        ctx.emit('shared_bread', lost, { target: host });
      }
      for (const beast of ctx.awake().filter((x) => isPredator(ctx, x))) {
        const host = ctx.awake().find((x) => x !== beast && !ctx.has(x, 'beastly') && ctx.rel(x, beast).trust >= 2);
        if (host && !hasFlag(ctx, beast, 'wary')) {
          addUnique(flags(ctx, beast), 'tamed');
          ctx.adjust(beast, host, { aff: 3, trust: 3 });
          ctx.adjust(host, beast, { aff: 2 });
          ctx.feel(beast, 'joy');
          ctx.emit('shared_bread', beast, { target: host });
        }
      }
      if (!hunt(ctx)) {
        for (const beast of ctx.awake().filter((x) => isPredator(ctx, x))) {
          const prey = ctx.awake().find((x) => x !== beast && !ctx.has(x, 'beastly'));
          if (prey) devour(ctx, beast, prey);
          else if (hasFlag(ctx, beast, 'knows_way') && (ctx.world.notes.grandma ?? ['safe'])[0] === 'safe') {
            ctx.world.notes.grandma = ['devoured'];
            belly(ctx, beast).push('grandma');
            ctx.emit('devoured_grandma', beast);
          }
        }
      }
      for (const x of ctx.awake()) {
        if (ctx.has(x, 'beastly') || hasFlag(ctx, x, 'swallowed')) continue;
        if ((ctx.world.notes.grandma ?? ['safe'])[0] === 'devoured') {
          ctx.feel(x, 'fear');
          ctx.emit('found_grandma_gone', x);
        } else ctx.emit('visited_grandma', x);
      }
    },
  },

  afterScene: [
    // Wherever people gather, a hunter faces the beasts.
    (ctx) => {
      const social = ctx.hasTag('social') || ctx.hasTag('gossip') || ctx.hasTag('public');
      if (!social || !inTale(ctx)) return;
      hunt(ctx);
    },
  ],

  afterReactions: [
    // Once everyone has reacted to what they learned: whom two or more people here hate, the village banishes.
    (ctx) => {
      const social = ctx.hasTag('social') || ctx.hasTag('gossip') || ctx.hasTag('public');
      if (!social || !inTale(ctx)) return;
      for (const t of ctx.awake()) {
        if (!ctx.world.chars[t].alive || hasFlag(ctx, t, 'exiled')) continue;
        const haters = ctx.awake().filter((x) => x !== t && ctx.world.chars[x].alive && ctx.rel(x, t).aff <= -3);
        if (haters.length < 2) continue;
        addUnique(flags(ctx, t), 'exiled');
        ctx.feel(t, 'sadness');
        ctx.emit('banished', haters[0], { target: t, other: haters[1] });
      }
    },
  ],

  reactions: taleReactions,
};

export type { StoryEvent };
