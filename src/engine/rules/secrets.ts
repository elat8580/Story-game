/** Chapter 4: letters, lies, disguises, witnesses and the library. */
import type { PanelContext } from '../context';
import type { StoryEvent } from '../types';
import { addUnique } from '../world';
import { breakUp, isCouple, type Reaction, type RuleModule } from './core';

const isLiar = (ctx: PanelContext, x: string) => ctx.has(x, 'deceitful') || ctx.has(x, 'manipulative');
const disguised = (ctx: PanelContext, x: string) => ctx.world.chars[x].flags.includes('disguised');

function removeFlag(ctx: PanelContext, x: string, flag: string) {
  const f = ctx.world.chars[x].flags;
  const i = f.indexOf(flag);
  if (i >= 0) f.splice(i, 1);
}

/** Reveal a disguised character to everyone present. */
function unmask(ctx: PanelContext, who: string, by: string) {
  removeFlag(ctx, who, 'disguised');
  ctx.world.chars[who].identity.shown = who;
  ctx.feel(who, 'surprise');
  ctx.emit('identity_revealed', by, { target: who });
}

/** The person a liar slanders: the one they like least among those not here to defend themselves. */
function lieVictim(ctx: PanelContext, liar: string): string | null {
  const candidates = ctx.everyone().filter((x) => x !== liar && !ctx.present(x) && ctx.world.chars[x].alive);
  if (!candidates.length) return null;
  return candidates.reduce((best, x) => (ctx.rel(liar, x).aff < ctx.rel(liar, best).aff ? x : best));
}

/** Who believes a lie? Never the wise or the victim; friends and partners of the victim need strong trust in the liar. */
function believes(ctx: PanelContext, who: string, lie: StoryEvent): boolean {
  const liar = lie.actor;
  const victim = lie.target!;
  if (who === liar || who === victim || ctx.has(who, 'wise')) return false;
  if (!ctx.world.chars[who].alive) return false;
  const close = isCouple(ctx, who, victim) || ctx.world.chars[who].family[victim] || ctx.rel(who, victim).aff >= 3;
  const trust = ctx.rel(who, liar).trust;
  if (close) return trust >= 2;
  return ctx.has(who, 'naive') || trust >= 1;
}

export const secretReactions: Reaction[] = [
  // Believing (or not) a lie — and acting on it.
  (ctx, who, f) => {
    if (f.type !== 'lie' || !f.target) return;
    if (!believes(ctx, who, f)) {
      if (who !== f.actor && who !== f.target) ctx.emit('lie_doubted', who, { target: f.actor, quiet: true, witnesses: [who] });
      return;
    }
    const victim = f.target;
    const w = ctx.witnessesFor(who, victim);
    ctx.adjust(who, victim, { aff: -2, trust: -3 });
    ctx.feel(who, 'anger');
    addUnique(ctx.world.chars[who].flags, `believes:${f.id}`);
    ctx.emit('believed_lie', who, { target: victim, other: f.actor, witnesses: w });
    if (ctx.world.ruler === who && !ctx.world.chars[victim].flags.includes('imprisoned')) {
      addUnique(ctx.world.chars[victim].flags, 'imprisoned');
      ctx.feel(victim, 'fear');
      ctx.emit('accused', who, { target: victim, data: { truthful: false }, witnesses: w });
    }
    if (isCouple(ctx, who, victim)) breakUp(ctx, who, victim, true, 'lie');
    const key = `believers:${f.id}`;
    const list = (ctx.world.notes[key] ??= []);
    addUnique(list, who);
    if (list.length === 3) ctx.emit('lie_spiraled', f.actor, { target: victim, witnesses: ctx.witnessesFor(f.actor, victim) });
    const everyone = ctx.everyone().filter((x) => x !== f.actor && x !== victim && ctx.world.chars[x].alive && !ctx.db.characters[x].traits.includes('immortal'));
    if (!ctx.world.notes[`deceived:${f.id}`] && everyone.every((x) => list.includes(x))) {
      ctx.world.notes[`deceived:${f.id}`] = ['1'];
      ctx.emit('kingdom_deceived', f.actor, { target: victim, witnesses: ctx.witnessesFor(f.actor, victim) });
    }
  },
  // A lie exposed: believers make amends, the liar is disgraced, the ruler frees the innocent.
  (ctx, who, f) => {
    if (f.type !== 'lie_exposed' || !f.other) return;
    const liar = f.target!;
    const victim = f.other;
    if (who === liar) {
      ctx.feel(who, 'guilt');
      return;
    }
    ctx.adjust(who, liar, { aff: -3, trust: -4 });
    if (ctx.world.chars[who].flags.some((x) => x.startsWith('believes:'))) ctx.adjust(who, victim, { aff: 2, trust: 3 });
    if (ctx.world.ruler === who && ctx.world.chars[victim].flags.includes('imprisoned')) {
      removeFlag(ctx, victim, 'imprisoned');
      ctx.emit('released', who, { target: victim, witnesses: ctx.witnessesFor(who, victim) });
    }
  },
  // Learning that your partner fell for someone else.
  (ctx, who, f) => {
    if (f.type !== 'fell_in_love' || !f.target || f.actor === who || f.target === who) return;
    if (!isCouple(ctx, who, f.actor)) return;
    ctx.adjust(who, f.actor, { aff: -3, trust: -3 });
    ctx.feel(who, ctx.has(who, 'jealous') ? 'jealousy' : 'sadness');
    const w = ctx.witnessesFor(who, f.actor);
    ctx.emit('discovered_unfaithful', who, { target: f.actor, other: f.target, witnesses: w });
    if (ctx.rel(who, f.actor).aff <= 0) breakUp(ctx, who, f.actor, true, 'unfaithful');
  },
  // A crime made public: the victim turns on the culprit, the ruler arrests them.
  (ctx, who, f) => {
    if (f.type !== 'truth_revealed' || !f.target) return;
    const culprit = f.target;
    if (who === culprit) {
      ctx.feel(who, 'fear');
      return;
    }
    if (f.other === who) {
      ctx.adjust(who, culprit, { aff: -3, trust: -4 });
      ctx.feel(who, 'anger');
    }
    if (ctx.world.ruler === who && !ctx.world.chars[culprit].flags.includes('imprisoned')) {
      addUnique(ctx.world.chars[culprit].flags, 'imprisoned');
      ctx.emit('accused', who, { target: culprit, data: { truthful: true }, witnesses: ctx.witnessesFor(who, culprit) });
    }
  },
];

export const secrets: RuleModule = {
  scenes: {
    /**
     * The library: the wise and curious see through disguises and debunk
     * lies they have heard; studious pairs grow to trust each other.
     */
    library(ctx) {
      const scholars = ctx.actors.filter((x) => ctx.has(x, 'wise') || ctx.has(x, 'curious'));
      for (const s of scholars) {
        for (const x of ctx.actors) if (x !== s && disguised(ctx, x)) unmask(ctx, x, s);
        for (const fid of [...ctx.world.chars[s].knows]) {
          const lie = ctx.fact(fid);
          if (lie?.type !== 'lie' || ctx.world.notes[`exposed:${lie.id}`]) continue;
          ctx.world.notes[`exposed:${lie.id}`] = [s];
          ctx.emit('lie_exposed', s, { target: lie.actor, other: lie.target });
        }
      }
      for (const [a, b] of ctx.pairs()) {
        if (scholars.includes(a) && scholars.includes(b)) {
          ctx.adjust(a, b, { trust: 1, aff: 1 });
          ctx.adjust(b, a, { trust: 1, aff: 1 });
          ctx.emit('studied_together', a, { target: b, quiet: true });
        }
      }
    },
  },

  items: {
    /** A letter written in one panel and read in another carries everything its author knew — secrets too. */
    letter(ctx) {
      const author = ctx.world.objects.letter;
      if (!author) {
        const writer = ctx.actors[0];
        ctx.world.objects.letter = writer;
        ctx.world.notes['letter'] = [...ctx.world.chars[writer].knows];
        ctx.emit('wrote_letter', writer);
        return;
      }
      for (const reader of ctx.actors) {
        if (reader === author) continue;
        ctx.emit('read_letter', reader, { other: author });
        for (const fid of ctx.world.notes['letter'] ?? []) ctx.learn(reader, fid);
      }
    },
    /** A mask: the first present unmasked person hides their identity (and looks like a noble stranger). */
    mask(ctx) {
      for (const x of ctx.actors) {
        if (disguised(ctx, x)) {
          unmask(ctx, x, x);
          return;
        }
        if (ctx.has(x, 'wise')) continue;
        addUnique(ctx.world.chars[x].flags, 'disguised');
        ctx.world.chars[x].identity.shown = 'stranger';
        ctx.emit('disguised', x, { data: { secret: true }, witnesses: [x] });
        return;
      }
    },
  },

  afterScene: [
    // Lies are told wherever people talk.
    (ctx) => {
      if (!['social', 'gossip', 'public'].some((t) => ctx.hasTag(t as never))) return;
      for (const liar of ctx.actors) {
        if (!isLiar(ctx, liar) || ctx.actors.length < 2) continue;
        const victim = lieVictim(ctx, liar);
        if (!victim) continue;
        ctx.emit('lie', liar, { target: victim, data: { lie: true } });
      }
    },
    // In public, honest witnesses and friends of the victim reveal secret crimes.
    (ctx) => {
      if (!ctx.hasTag('public')) return;
      for (const w of ctx.actors) {
        for (const fid of [...ctx.world.chars[w].knows]) {
          const crime = ctx.fact(fid);
          if (!crime?.data?.crime || !crime.data.secret || crime.actor === w || !crime.target) continue;
          if (ctx.world.notes[`revealed:${crime.id}`]) continue;
          const friend = ctx.world.friendships[[w, crime.target].sort().join('|')]?.status === 'friends';
          if (!ctx.has(w, 'honest') && !friend) continue;
          ctx.world.notes[`revealed:${crime.id}`] = [w];
          ctx.emit('truth_revealed', w, { target: crime.actor, other: crime.target, witnesses: ctx.everyone().filter((x) => ctx.world.chars[x].alive) });
        }
      }
    },
  ],

  /** The wise see through masks the moment they meet. */
  beforeScene: [
    (ctx) => {
      const seer = ctx.actors.find((x) => ctx.has(x, 'wise'));
      if (!seer) return;
      for (const x of ctx.actors) if (x !== seer && disguised(ctx, x)) unmask(ctx, x, seer);
    },
  ],

  reactions: secretReactions,
};
