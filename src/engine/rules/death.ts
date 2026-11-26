/**
 * Chapter 6: death and destiny. Violence is never shown — Grim simply "takes"
 * a character. The dead may linger as restless ghosts until their unfinished
 * business is resolved.
 */
import type { PanelContext } from '../context';
import { addUnique } from '../world';
import type { Reaction, RuleModule } from './core';
import { infernalCurse, lift } from './magic';

const GRIM = (ctx: PanelContext) => ctx.awake().find((x) => ctx.world.chars[x].alive && ctx.db.characters[x].species === 'death');
const business = (ctx: PanelContext, x: string) => (ctx.world.notes[`business:${x}`] ??= []);
const restless = (ctx: PanelContext, x: string) => ctx.world.chars[x].ghost && business(ctx, x).length > 0;
const protectedNow = (ctx: PanelContext, x: string) => ctx.once.has(`protected:${x}`);

/** True love towards someone (no potion). */
const loves = (ctx: PanelContext, a: string, b: string) => !!ctx.world.chars[a].rel[b]?.love && !(ctx.world.notes[`potion:${a}`] ?? []).includes(b);

export function die(ctx: PanelContext, x: string, by: string) {
  const c = ctx.world.chars[x];
  if (!c.alive || ctx.has(x, 'immortal')) return;
  c.alive = false;
  c.emotion = 'neutral';
  // Unfinished business keeps a soul in this world.
  const todo = business(ctx, x);
  for (const [y, r] of Object.entries(c.rel)) if (r.love && ctx.world.chars[y]?.alive) addUnique(todo, `love:${y}`);
  for (const e of ctx.world.events) {
    if (e.target === x && ['abandoned', 'promise_broken', 'betrayed', 'stole_crown'].includes(e.type)) addUnique(todo, `wronged:${e.actor}`);
  }
  if (c.flags.includes('lonely')) addUnique(todo, 'lonely');
  c.ghost = todo.length > 0;
  ctx.emit('taken_by_death', by, { target: x, data: { ghost: c.ghost } });
  for (const [obj, holder] of Object.entries(ctx.world.objects)) if (holder === x) ctx.world.objects[obj] = null;
  if (ctx.world.ruler === x) {
    ctx.world.ruler = null;
    ctx.emit('throne_empty', x);
  }
  if (c.ghost) ctx.emit('became_ghost', x, { data: { business: todo.join(',') } });
  // Loved ones who are present share a last moment.
  const beloved = ctx.actors.find((y) => y !== x && ctx.world.chars[y].alive && (loves(ctx, x, y) || loves(ctx, y, x)));
  if (beloved) {
    ctx.feel(beloved, 'sadness');
    ctx.emit('final_goodbye', x, { target: beloved });
    resolve(ctx, x, `love:${beloved}`);
  }
}

function resolve(ctx: PanelContext, ghost: string, item: string) {
  const todo = business(ctx, ghost);
  const i = todo.indexOf(item);
  if (i < 0) return;
  todo.splice(i, 1);
  if (todo.length === 0 && ctx.world.chars[ghost].ghost) {
    addUnique(ctx.world.chars[ghost].flags, 'at_peace');
    ctx.feel(ghost, 'joy');
    ctx.emit('found_peace', ghost);
  }
}

/** Restless ghosts meet the living they are bound to. */
function ghostEncounters(ctx: PanelContext, haunt: boolean) {
  for (const g of ctx.actors) {
    if (!restless(ctx, g)) continue;
    for (const y of ctx.actors) {
      if (y === g || !ctx.world.chars[y].alive) continue;
      const todo = [...business(ctx, g)];
      if (todo.includes(`love:${y}`)) {
        ctx.feel(y, 'sadness');
        ctx.emit('final_goodbye', g, { target: y });
        resolve(ctx, g, `love:${y}`);
      } else if (todo.includes(`wronged:${y}`)) {
        if (haunt) {
          ctx.feel(y, 'fear');
          ctx.emit('haunted', g, { target: y });
        }
        if (!ctx.has(y, 'proud')) {
          ctx.feel(y, 'guilt');
          ctx.emit('apologized', y, { target: g });
          resolve(ctx, g, `wronged:${y}`);
        }
      } else if (todo.includes('lonely') && ctx.has(y, 'kind')) {
        ctx.emit('befriended_ghost', y, { target: g });
        resolve(ctx, g, 'lonely');
      } else if (haunt) {
        ctx.feel(y, 'fear');
        ctx.emit('haunted', g, { target: y });
      }
    }
  }
}

function mourn(ctx: PanelContext, dead: string) {
  for (const y of ctx.awake()) {
    if (y === dead || !ctx.world.chars[y].alive) continue;
    addUnique(ctx.world.chars[y].flags, `mourning:${dead}`);
    ctx.feel(y, 'sadness');
  }
}

export const deathReactions: Reaction[] = [];

export const death: RuleModule = {
  scenes: {
    /** Graves and memories: the living mourn, ghosts say goodbye or find a friend. */
    cemetery(ctx) {
      for (const d of ctx.actors) if (!ctx.world.chars[d].alive) mourn(ctx, d);
      ghostEncounters(ctx, false);
      ctx.emit('visited_graves', ctx.actors[0], { quiet: true });
    },

    /**
     * A funeral for whoever lies here looking dead. If they are only asleep,
     * it is a terrible mistake — and Grim, if present, says so.
     */
    funeral(ctx) {
      const deceased = ctx.actors.filter((x) => !ctx.world.chars[x].alive || ctx.world.chars[x].curses.includes('eternal_sleep'));
      if (!deceased.length) {
        ctx.emit('funeral_no_body', ctx.actors[0]);
        return;
      }
      // Somebody has to hold the funeral: the dead and the sleeping cannot bury themselves.
      if (!ctx.awake().some((x) => ctx.world.chars[x].alive && !deceased.includes(x))) {
        ctx.emit('funeral_no_mourners', deceased[0]);
        return;
      }
      for (const d of deceased) {
        const alive = ctx.world.chars[d].alive;
        mourn(ctx, d);
        for (const [a, b] of ctx.pairs()) {
          if (a === d || b === d) continue;
          ctx.adjust(a, b, { aff: 1 });
          ctx.adjust(b, a, { aff: 1 });
        }
        if (alive) {
          ctx.emit('funeral_mistake', ctx.awake().find((x) => x !== d) ?? d, { target: d });
          const grim = GRIM(ctx);
          if (grim) ctx.emit('not_on_my_list', grim, { target: d });
        } else {
          ctx.emit('funeral', ctx.awake().find((x) => x !== d) ?? d, { target: d });
        }
      }
      ghostEncounters(ctx, false);
    },

    /** Holy ground: an angel shields the doomed; the guilty confess. */
    church(ctx) {
      const angel = ctx.awake().find((x) => ctx.has(x, 'holy'));
      if (angel) {
        for (const x of ctx.actors) {
          if (!ctx.world.chars[x].flags.includes('doomed')) continue;
          ctx.once.add(`protected:${x}`);
          ctx.emit('fate_averted', angel, { target: x, data: { how: 'blessing' } });
        }
      }
      if (angel) {
        for (const x of ctx.actors) if (infernalCurse(ctx, x)) lift(ctx, x, 'blessing', angel);
      }
      for (const x of ctx.awake()) {
        if (ctx.world.chars[x].emotion !== 'guilt') continue;
        ctx.feel(x, 'neutral');
        ctx.emit('confessed', x);
        // Repentance before an angel annuls a pact with the devil.
        if (angel && ctx.world.chars[x].flags.includes('soul_sold')) {
          ctx.world.chars[x].flags.splice(ctx.world.chars[x].flags.indexOf('soul_sold'), 1);
          for (const k of ctx.world.contracts) if (k.signer === x && (k.status === 'active' || k.status === 'broken')) k.status = 'void';
          ctx.emit('soul_redeemed', angel, { target: x });
        }
        for (const y of ctx.awake()) if (y !== x && ctx.has(y, 'kind')) ctx.adjust(y, x, { aff: 2, trust: 1 });
      }
    },

    /**
     * The gate between worlds. A mourning true love can call the dead back —
     * Grim steps aside only for courage; an angel grants grace regardless.
     */
    afterlife_gate(ctx) {
      ghostEncounters(ctx, false);
      const grim = GRIM(ctx);
      const angel = ctx.awake().find((x) => ctx.has(x, 'holy'));
      for (const d of ctx.actors) {
        const c = ctx.world.chars[d];
        if (c.alive) continue;
        const lover = ctx.awake().find((y) => ctx.world.chars[y].alive && loves(ctx, y, d) && ctx.world.chars[y].flags.includes(`mourning:${d}`));
        if (!lover) continue;
        if (grim && !angel && !ctx.has(lover, 'brave')) {
          ctx.emit('return_denied', grim, { target: d, other: lover });
          continue;
        }
        c.alive = true;
        c.ghost = false;
        delete ctx.world.notes[`business:${d}`];
        ctx.feel(d, 'joy');
        ctx.feel(lover, 'joy');
        ctx.emit('returned_from_beyond', d, { target: lover, ...(angel ? { other: angel } : grim ? { other: grim } : {}) });
      }
    },

    /** Souls at peace ascend. */
    heaven(ctx) {
      for (const g of ctx.actors) {
        const c = ctx.world.chars[g];
        if (!c.ghost || !c.flags.includes('at_peace')) continue;
        // A soul that belongs to the devil cannot ascend.
        if (c.flags.includes('soul_sold')) {
          ctx.emit('turned_away', g);
          continue;
        }
        c.ghost = false;
        addUnique(c.flags, 'ascended');
        ctx.emit('ascended', g);
      }
      for (const g of ctx.actors) if (restless(ctx, g)) ctx.emit('turned_away', g);
    },

    /** An abandoned house: whatever happens here stays here — and ghosts haunt the living they are bound to. */
    abandoned_house(ctx) {
      ghostEncounters(ctx, true);
    },
  },

  items: {
    /** A sleeping draught: the first person falls into a deathlike sleep. */
    sleeping_draught(ctx) {
      const x = ctx.awake()[0];
      if (!x) return;
      addUnique(ctx.world.chars[x].curses, 'eternal_sleep');
      ctx.emit('drank_draught', x);
    },
  },

  afterScene: [
    // A brave rescue of the doomed defies fate — for now.
    (ctx) => {
      for (const e of ctx.events) {
        if (e.type !== 'rescued' || !e.target || !ctx.world.chars[e.target].flags.includes('doomed')) continue;
        if (ctx.once.has(`protected:${e.target}`)) continue;
        ctx.once.add(`protected:${e.target}`);
        ctx.emit('fate_averted', e.actor, { target: e.target, data: { how: 'rescue' } });
      }
    },
    // Grim keeps his appointments — and collects those lost in the forest.
    (ctx) => {
      const grim = GRIM(ctx);
      if (!grim) return;
      for (const x of ctx.actors) {
        const c = ctx.world.chars[x];
        if (!c.alive || x === grim) continue;
        if (c.flags.includes('doomed') && !protectedNow(ctx, x)) die(ctx, x, grim);
      }
      for (const e of ctx.events) if (e.type === 'lost_in_forest' && !protectedNow(ctx, e.actor)) die(ctx, e.actor, grim);
    },
  ],

  reactions: deathReactions,
};

