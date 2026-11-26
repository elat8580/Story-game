/** Chapter 3: crown, throne, succession, theft and betrayal. */
import type { PanelContext } from '../context';
import { addUnique, pairKey } from '../world';
import type { RuleModule } from './core';

/** Royal blood: born royal (recorded at the start) or a declared heir. */
export const isRightful = (ctx: PanelContext, x: string) => ctx.world.chars[x].flags.some((f) => f === 'royal_blood' || f === 'heir');

const isFamily = (ctx: PanelContext, a: string, b: string) => !!ctx.world.chars[a].family[b];

/** Thieves: greed or deceit — or someone talked into it. */
const isThief = (ctx: PanelContext, x: string) =>
  ctx.has(x, 'greedy') || ctx.has(x, 'deceitful') || ctx.world.chars[x].flags.some((f) => f.startsWith('persuaded'));

/** Guards: loyal or honest people who would stop a crime against someone else. */
const guardAgainst = (ctx: PanelContext, thief: string, victim: string) =>
  ctx.actors.find((g) => g !== thief && g !== victim && (ctx.has(g, 'loyal') || ctx.has(g, 'honest')) && !isThief(ctx, g)) ??
  ctx.actors.find((g) => g !== thief && forewarned(ctx, g, thief));

/** Remembers (from an erased timeline) this thief stealing. */
export const forewarned = (ctx: PanelContext, who: string, thief: string) =>
  ctx.world.chars[who].knows.some((f) => {
    const e = ctx.fact(f);
    return !!e?.data?.erased && e.actor === thief && e.type.startsWith('stole_');
  });

export function crown(ctx: PanelContext, to: string | null, from: string | null) {
  ctx.world.objects.crown = to;
  void from;
}

function setRuler(ctx: PanelContext, who: string, rightful: boolean) {
  const old = ctx.world.ruler;
  if (old && old !== who && ctx.world.chars[old]) ctx.world.chars[old].role = 'royal';
  ctx.world.ruler = who;
  ctx.world.objects.crown = who;
  ctx.world.chars[who].role = 'monarch';
  if (!rightful) addUnique(ctx.world.chars[who].flags, 'usurper');
  ctx.feel(who, 'joy');
  ctx.emit('crowned', who, { data: { rightful }, ...(old && old !== who ? { other: old } : {}) });
}

/** Take something from its holder; theft by family is a betrayal. */
function steal(ctx: PanelContext, thief: string, holder: string, how: 'stole_crown' | 'lost_wager', object = 'crown') {
  ctx.world.objects[object] = thief;
  ctx.feel(thief, 'joy');
  ctx.feel(holder, how === 'stole_crown' ? 'neutral' : 'anger');
  const night = how === 'stole_crown';
  const type = night ? `stole_${object}` : how;
  const unseen = night ? { witnesses: ctx.actors.filter((x) => x !== holder) } : {};
  ctx.emit(type, thief, { target: holder, data: { crime: night, object, ...(night && { secret: true }) }, ...unseen });
  if (isFamily(ctx, thief, holder)) ctx.emit('betrayed', thief, { target: holder, data: { secret: true, crime: true }, ...unseen });
  if (night) ctx.emit(`${object}_missing`, holder, { witnesses: [holder], data: { secret: false, object } });
}

export const royal: RuleModule = {
  scenes: {
    /** Audience at court: charm wins the ruler's trust; whispers poison it. */
    royal_hall(ctx) {
      const ruler = ctx.world.ruler;
      if (!ruler || !ctx.present(ruler)) {
        ctx.emit('empty_court', ctx.actors[0], { quiet: true });
        return;
      }
      for (const x of ctx.actors) {
        if (x === ruler) continue;
        if (ctx.has(x, 'charming')) {
          ctx.adjust(ruler, x, { trust: 2, aff: 1 });
          ctx.feel(ruler, 'joy');
          ctx.emit('charmed_court', x, { target: ruler });
        }
      }
      for (const m of ctx.actors) {
        if (m === ruler || !ctx.has(m, 'manipulative') || ctx.rel(ruler, m).trust < 0) continue;
        for (const victim of ctx.actors) {
          if (victim === ruler || victim === m) continue;
          ctx.adjust(ruler, victim, { trust: -2, aff: -2 });
          ctx.emit('whispered', m, { target: ruler, other: victim });
        }
      }
    },

    /** Night at the castle: the trusted can steal — unless a guard is awake. */
    castle(ctx) {
      for (const object of ['crown', 'jewel']) {
        const holder = ctx.world.objects[object];
        if (!holder || !ctx.present(holder)) continue;
        const thief = ctx.actors.find((x) => x !== holder && isThief(ctx, x) && ctx.rel(holder, x).trust >= 1);
        if (!thief) {
          const known = ctx.actors.find((x) => x !== holder && isThief(ctx, x));
          if (known) ctx.emit('kept_distance', holder, { target: known });
          continue;
        }
        const guard = guardAgainst(ctx, thief, holder);
        if (guard) {
          ctx.adjust(holder, thief, { trust: -3, aff: -2 });
          ctx.adjust(holder, guard, { trust: 2, aff: 1 });
          ctx.feel(thief, 'fear');
          ctx.emit('theft_foiled', guard, { target: thief, other: holder });
          if (forewarned(ctx, guard, thief)) ctx.emit('prevented', guard, { target: thief, other: holder });
          continue;
        }
        steal(ctx, thief, holder, 'stole_crown', object);
        return;
      }
    },

    /** Secrets and schemes: the manipulative bend the naive; nothing said here leaks. */
    secret_chamber(ctx) {
      for (const m of ctx.actors) {
        if (!ctx.has(m, 'manipulative')) continue;
        for (const x of ctx.actors) {
          if (x === m || !(ctx.has(x, 'naive') || ctx.has(x, 'greedy'))) continue;
          addUnique(ctx.world.chars[x].flags, `persuaded:${m}`);
          ctx.adjust(x, m, { trust: 2 });
          ctx.emit('persuaded', m, { target: x, data: { secret: true } });
        }
      }
      for (const [a, b] of ctx.pairs()) ctx.emit('whispers', a, { target: b, quiet: true, data: { secret: true } });
    },

    /** The throne room decides who rules. */
    throne_room(ctx) {
      const w = ctx.world;
      const ruler = w.ruler;
      const holder = w.objects.crown ?? null;
      // 1. A rightful heir challenges a usurper — and needs someone at their side.
      if (ruler && ctx.present(ruler) && w.chars[ruler].flags.includes('usurper')) {
        const heir = ctx.actors.find((x) => x !== ruler && isRightful(ctx, x));
        if (heir) {
          const ally = ctx.actors.find((s) => s !== heir && s !== ruler && (ctx.has(s, 'loyal') || ctx.has(s, 'brave')) && ctx.rel(s, heir).aff >= 1);
          if (ally) {
            addUnique(w.chars[ruler].flags, 'imprisoned');
            w.chars[ruler].role = 'outcast';
            ctx.feel(ruler, 'fear');
            ctx.emit('usurper_overthrown', heir, { target: ruler, other: ally });
            setRuler(ctx, heir, true);
          } else {
            addUnique(w.chars[heir].flags, 'imprisoned');
            ctx.feel(heir, 'fear');
            ctx.emit('heir_imprisoned', ruler, { target: heir });
          }
          return;
        }
      }
      // 2. The ruler takes back a crown someone else is holding.
      if (ruler && ctx.present(ruler) && holder && holder !== ruler && ctx.present(holder)) {
        w.objects.crown = ruler;
        ctx.adjust(ruler, holder, { trust: -3, aff: -2 });
        ctx.emit('crown_reclaimed', ruler, { target: holder });
        return;
      }
      // 3. Coronation of whoever holds the crown, if the throne is not defended.
      if (holder && holder !== ruler && ctx.present(holder)) {
        const rightful = isRightful(ctx, holder);
        const guard = !rightful && ctx.actors.find((g) => g !== holder && (ctx.has(g, 'loyal') || ctx.has(g, 'honest')));
        if (guard) {
          ctx.feel(holder, 'fear');
          ctx.emit('coronation_refused', guard, { target: holder });
          return;
        }
        setRuler(ctx, holder, rightful);
        return;
      }
      // 4. Abdication: the ruler hands the crown to a married heir.
      if (ruler && ctx.present(ruler) && holder === ruler) {
        const heir = ctx.actors.find(
          (x) => w.chars[x].family[ruler] === 'parent' && Object.values(w.romances).some((r) => r.status === 'married' && (r.a === x || r.b === x)),
        );
        if (heir) {
          ctx.emit('abdicated', ruler, { target: heir });
          setRuler(ctx, heir, true);
          const bond = Object.values(w.romances).find((r) => r.status === 'married' && (r.a === heir || r.b === heir))!;
          const spouse = bond.a === heir ? bond.b : bond.a;
          w.chars[spouse].role = 'monarch';
          ctx.emit('became_consort', spouse, { target: heir, witnesses: ctx.witnessesFor(spouse, heir) });
        }
      }
    },
  },

  afterScene: [
    // Tavern wager: a proud crown-holder bets the crown against a greedy, trusted companion.
    (ctx) => {
      if (ctx.scene.rule !== 'tavern') return;
      const holder = ctx.world.objects.crown;
      if (!holder || !ctx.present(holder) || !ctx.has(holder, 'proud')) return;
      const gambler = ctx.actors.find((x) => x !== holder && ctx.has(x, 'greedy') && ctx.rel(holder, x).trust >= 1);
      if (gambler) steal(ctx, gambler, holder, 'lost_wager');
    },
    // Marrying into royalty raises your rank; marrying the ruler makes you consort.
    (ctx) => {
      for (const e of ctx.events) {
        if (e.type !== 'married' || !e.target) continue;
        for (const [x, y] of [
          [e.actor, e.target],
          [e.target, e.actor],
        ] as const) {
          const cy = ctx.world.chars[y];
          if (ctx.world.ruler === y && ctx.world.chars[x].role !== 'monarch') {
            ctx.world.chars[x].role = 'monarch';
            ctx.emit('became_consort', x, { target: y });
          } else if (cy.role === 'royal' && !['royal', 'monarch'].includes(ctx.world.chars[x].role)) {
            ctx.world.chars[x].role = 'royal';
            ctx.emit('married_into_royalty', x, { target: y, quiet: true });
          }
        }
      }
    },
  ],
};

export { pairKey };
