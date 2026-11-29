/**
 * The reaction cascade: promise violations and characters reacting to facts
 * they have just learned — whether they saw it, heard it in a tavern, read
 * it in a letter or learned it from town news while elsewhere.
 */
import type { PanelContext } from '../context';
import type { StoryEvent } from '../types';
import { pairKey } from '../world';
import { breakUp, isCouple, hasSpurned, type Reaction, type Violation } from './core';

/** Promise-breaking acts (more are registered by other modules). */
export const baseViolations: Violation[] = [
  (e, from, to) => e.actor === from && e.target === to && ['abandoned', 'left_for_another'].includes(e.type),
  (e, from, to) => e.actor === from && e.target === to && e.type === 'broke_up' && !e.data?.justified,
];

export const romanceReactions: Reaction[] = [
  // Betrayal: anger, love dies, and the relationship ends.
  (ctx, who, f) => {
    if (f.type !== 'promise_broken' || f.target !== who) return;
    ctx.adjust(who, f.actor, { aff: -3, trust: -3 });
    ctx.rel(who, f.actor).love = false;
    ctx.feel(who, 'anger');
    if (isCouple(ctx, who, f.actor)) breakUp(ctx, who, f.actor, true, 'betrayal');
  },
  // Being left for someone else.
  (ctx, who, f) => {
    if (f.type !== 'left_for_another' || f.target !== who) return;
    ctx.adjust(who, f.actor, { aff: -2, trust: -3 });
    if (f.other) ctx.adjust(who, f.other, { jeal: 2, aff: -1 });
    ctx.feel(who, ctx.rel(who, f.actor).love ? 'jealousy' : 'sadness');
  },
  // Seeing the beloved with someone else: jealousy, heartache — or "too late".
  (ctx, who, f) => {
    if (!['became_couple', 'engaged', 'married'].includes(f.type) || !f.target) return;
    for (const [loved, rival] of [
      [f.actor, f.target],
      [f.target, f.actor],
    ] as const) {
      if (who === loved || who === rival) continue;
      if (!ctx.rel(who, loved).love) continue;
      ctx.adjust(who, rival, { jeal: 2, aff: -2 });
      const w = ctx.witnessesFor(who, loved, rival);
      if (hasSpurned(ctx, who, loved)) {
        ctx.feel(who, 'regret');
        ctx.emit('too_late', who, { target: loved, other: rival, witnesses: w });
      } else if (ctx.has(who, 'jealous')) {
        ctx.feel(who, 'jealousy');
        ctx.emit('jealous', who, { target: loved, other: rival, witnesses: w });
      } else {
        ctx.feel(who, 'sadness');
        ctx.emit('heartache', who, { target: loved, other: rival, witnesses: w });
      }
      return;
    }
  },
  // A jealous partner learns someone fell for their partner: suspicion grows into rage.
  (ctx, who, f) => {
    if (f.type !== 'fell_in_love' || !f.target || f.actor === who) return;
    if (!ctx.has(who, 'jealous') || !isCouple(ctx, who, f.target)) return;
    ctx.adjust(who, f.actor, { jeal: 2, aff: -1 });
    ctx.adjust(who, f.target, { trust: -1 });
    ctx.feel(who, 'jealousy');
    const w = ctx.witnessesFor(who, f.target);
    const total = Object.values(ctx.world.chars[who].rel).reduce((s, r) => s + r.jeal, 0);
    if (total >= 4) {
      ctx.emit('jealous_rage', who, { target: f.target, other: f.actor, witnesses: w });
      breakUp(ctx, who, f.target, false, 'jealousy');
    } else {
      ctx.emit('suspicious', who, { target: f.target, other: f.actor, witnesses: w });
    }
  },
  // A proud parent hears of a forbidden romance.
  (ctx, who, f) => {
    if (f.type !== 'forbidden_romance' || f.other !== who) return;
    const child = f.actor;
    const partner = f.target!;
    if (!isCouple(ctx, child, partner)) return;
    ctx.feel(who, 'anger');
    const w = ctx.witnessesFor(who, child, partner);
    ctx.emit('forbade', who, { target: child, other: partner, witnesses: w });
    if (ctx.has(child, 'brave') || ctx.has(child, 'independent')) {
      ctx.adjust(child, who, { aff: -2 });
      ctx.feel(child, 'anger');
      ctx.emit('defied', child, { target: who, other: partner, witnesses: w });
    } else {
      breakUp(ctx, child, partner, true, 'obeyed');
    }
  },
];

/** Grimoire: a fact someone was told but does not believe does not move them. */
const isDoubted = (ctx: PanelContext, who: string, fid: string) => !!ctx.world.notes[`doubts:${who}`]?.includes(fid);

export interface ReactionCursor {
  events: number;
  facts: Set<string>;
}

export function runReactions(ctx: PanelContext, cur: ReactionCursor, reactions: Reaction[], violations: Violation[]) {
  for (let guard = 0; guard < 60; guard++) {
    let progressed = false;
    while (cur.events < ctx.events.length) {
      const e = ctx.events[cur.events++];
      progressed = true;
      for (const p of ctx.world.promises) {
        if (!p.broken && violations.some((v) => v(e, p.from, p.to))) {
          p.broken = true;
          ctx.feel(p.from, 'guilt');
          const prev = ctx.cause;
          ctx.cause = e.id;
          ctx.emit('promise_broken', p.from, { target: p.to, witnesses: ctx.witnessesFor(p.from) });
          ctx.cause = prev;
        }
      }
    }
    // Characters (present or not) react to newly learned facts, in cast order.
    for (const who of ctx.everyone()) {
      for (const fid of ctx.learned[who] ?? []) {
        const key = `${who}@${fid}`;
        if (cur.facts.has(key)) continue;
        cur.facts.add(key);
        progressed = true;
        const f = ctx.fact(fid);
        if (f && !f.data?.erased && !isDoubted(ctx, who, fid)) {
          const prev = ctx.cause;
          ctx.cause = fid;
          for (const r of reactions) r(ctx, who, f);
          ctx.cause = prev;
        }
      }
    }
    if (!progressed) return;
  }
}

export function updateFriendships(ctx: PanelContext) {
  for (const [a, b] of ctx.pairs()) {
    const key = pairKey(a, b);
    const ab = ctx.rel(a, b);
    const ba = ctx.rel(b, a);
    const fb = ctx.world.friendships[key];
    // A couple that has just split up does not become "friends" in the same breath.
    const justSplit = ctx.events.some((e) => e.type === 'broke_up' && pairKey(e.actor, e.target ?? '') === key);
    const qualifies = !justSplit && ab.aff >= 2 && ba.aff >= 2 && ab.trust >= 1 && ba.trust >= 1;
    if (qualifies && fb?.status !== 'friends') {
      ctx.world.friendships[key] = { a, b, status: 'friends' };
      ctx.emit('became_friends', a, { target: b });
    } else if (fb?.status === 'friends' && (ab.aff < 0 || ba.aff < 0)) {
      fb.status = 'broken';
      ctx.emit('friendship_ended', a, { target: b });
    }
  }
}

export type { StoryEvent };
