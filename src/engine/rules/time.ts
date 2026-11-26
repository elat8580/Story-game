/** Chapter 9: rewinding time, memories of erased timelines, other realities, the crossroads of fate. */
import type { PanelContext } from '../context';
import { addUnique } from '../world';
import type { RuleModule } from './core';

const isChronos = (ctx: PanelContext, x: string) => ctx.db.characters[x].species === 'timekeeper';
const isEcho = (_ctx: PanelContext, x: string) => x === 'echo';
const WISHING = ['regret', 'guilt', 'sadness', 'fear'];

/** Rewind the whole world to the start of the story; travellers keep their memories. */
function rewind(ctx: PanelContext, travellers: string[]) {
  const origin = ctx.origin;
  if (!origin) return;
  const w = ctx.world;
  const memories = Object.fromEntries(travellers.map((t) => [t, [...w.chars[t].knows]]));
  const loops = [...(w.notes.loops ?? []), travellers[0]];
  for (const e of w.events) e.data = { ...(e.data ?? {}), erased: true };
  const fresh = structuredClone(origin);
  w.chars = fresh.chars;
  w.contracts = fresh.contracts;
  w.romances = fresh.romances;
  w.friendships = fresh.friendships;
  w.promises = fresh.promises;
  w.ruler = fresh.ruler;
  w.objects = fresh.objects;
  w.notes = { ...fresh.notes, loops };
  for (const t of travellers) {
    for (const f of memories[t]) addUnique(w.chars[t].knows, f);
    addUnique(w.chars[t].flags, 'remembers');
  }
}

export const time: RuleModule = {
  scenes: {
    /**
     * The time portal: whoever wishes to undo something (regret, guilt, sadness
     * or fear) — or anyone Echo guides — returns to the beginning of the story,
     * remembering everything. Chronos forbids it.
     */
    time_portal(ctx) {
      const guard = ctx.awake().find((x) => isChronos(ctx, x));
      if (guard) {
        ctx.emit('time_guarded', guard);
        return;
      }
      const guide = ctx.awake().find((x) => isEcho(ctx, x));
      const travellers = ctx.awake().filter((x) => (guide && x !== guide) || WISHING.includes(ctx.world.chars[x].emotion));
      if (!travellers.length) {
        ctx.emit('portal_closed', ctx.actors[0]);
        return;
      }
      if (guide && !travellers.includes(guide)) travellers.push(guide);
      rewind(ctx, travellers);
      const n = ctx.world.notes.loops.length;
      for (const t of travellers) ctx.emit('time_rewound', t, { data: { loop: n } });
      if (n >= 2) ctx.emit('time_loop', travellers[0], { data: { loop: n } });
    },

    /**
     * Another reality: Echo guides those she trusts (or the curious) to meet
     * their other selves — and they come back changed.
     */
    alt_reality(ctx) {
      const echo = ctx.awake().find((x) => isEcho(ctx, x));
      if (!echo) {
        ctx.emit('reality_closed', ctx.actors[0]);
        return;
      }
      for (const x of ctx.awake()) {
        if (x === echo) continue;
        if (ctx.rel(echo, x).trust < 1 && !ctx.has(x, 'curious')) {
          ctx.emit('stayed_behind', x, { target: echo });
          continue;
        }
        const c = ctx.world.chars[x];
        let change = 'insight';
        if (ctx.has(x, 'cowardly')) {
          addUnique(c.flags, 'courageous');
          change = 'courage';
        } else if (ctx.has(x, 'proud')) {
          addUnique(c.flags, 'humbled');
          change = 'humility';
        } else if (c.flags.includes('lonely')) {
          c.flags.splice(c.flags.indexOf('lonely'), 1);
          change = 'self_love';
        } else if (ctx.has(x, 'jealous')) {
          for (const r of Object.values(c.rel)) r.jeal = 0;
          change = 'calm';
        }
        ctx.feel(x, change === 'insight' ? 'surprise' : 'joy');
        ctx.emit('met_other_self', echo, { target: x, data: { change } });
      }
    },

    /** The crossroads of fate: with a wise guide, the doomed may choose another road. */
    crossroads(ctx) {
      const narrator = ctx.awake().find((x) => ctx.has(x, 'meta'));
      if (narrator) {
        for (const x of ctx.everyone()) {
          const f = ctx.world.chars[x].flags;
          if (!f.includes('doomed') || !ctx.world.chars[x].alive) continue;
          f.splice(f.indexOf('doomed'), 1);
          ctx.emit('destiny_rewritten', narrator, { target: x, witnesses: ctx.witnessesFor(narrator, x) });
        }
        // The Narrator can also rewrite the fine print: pacts of those present are torn out of the book.
        for (const k of ctx.world.contracts) {
          if ((k.status !== 'active' && k.status !== 'broken') || !ctx.present(k.signer)) continue;
          k.status = 'void';
          const f = ctx.world.chars[k.signer].flags;
          if (f.includes('soul_sold')) f.splice(f.indexOf('soul_sold'), 1);
          ctx.emit('contract_rewritten', narrator, { target: k.signer });
        }
      }
      const guide = ctx.awake().find((x) => ctx.has(x, 'wise'));
      for (const x of ctx.awake()) {
        const f = ctx.world.chars[x].flags;
        if (!f.includes('doomed')) continue;
        if (!guide || guide === x) {
          ctx.emit('road_unclear', x);
          continue;
        }
        f.splice(f.indexOf('doomed'), 1);
        ctx.feel(x, 'joy');
        ctx.emit('destiny_changed', guide, { target: x });
      }
    },
  },

  afterScene: [
    // Déjà vu: someone who remembers an erased timeline recognises an event repeating itself.
    (ctx) => {
      if (!ctx.world.notes.loops) return;
      for (const e of [...ctx.events]) {
        if (e.data?.erased || e.quiet) continue;
        const seer = ctx.awake().find(
          (x) =>
            ctx.world.chars[x].flags.includes('remembers') &&
            ctx.world.chars[x].knows.some((f) => {
              const o = ctx.fact(f);
              return !!o?.data?.erased && o.type === e.type && o.actor === e.actor && o.target === e.target;
            }),
        );
        if (seer && !ctx.once.has('deja_vu')) {
          ctx.once.add('deja_vu');
          ctx.emit('recognized_loop', seer, { target: e.actor });
        }
      }
    },
  ],
};
