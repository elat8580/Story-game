/** Chapter 10: deals with the devil and the price of a soul. */
import type { PanelContext } from '../context';
import { addUnique } from '../world';
import { belovedOf, type RuleModule } from './core';
import { lay } from './magic';

const DESPERATE = ['sadness', 'regret', 'jealousy', 'anger', 'fear', 'guilt'];
const isDevil = (ctx: PanelContext, x: string) => ctx.db.characters[x].species === 'demon' && ctx.has(x, 'manipulative');

/** What Lucifer offers depends on what the soul wants most. */
function grantWish(ctx: PanelContext, devil: string, x: string): string | null {
  const w = ctx.world;
  const c = w.chars[x];
  // 1. A dead beloved returns.
  const dead = Object.keys(c.rel).find((y) => c.rel[y].love && w.chars[y] && !w.chars[y].alive);
  if (dead) {
    w.chars[dead].alive = true;
    w.chars[dead].ghost = false;
    delete w.notes[`business:${dead}`];
    ctx.emit('returned_from_beyond', dead, { target: x, other: devil, witnesses: ctx.witnessesFor(dead, x) });
    return 'revive';
  }
  // 2. Unrequited love is returned — by infernal means.
  const beloved = belovedOf(ctx, x);
  if (beloved && !w.chars[beloved].rel[x]?.love) {
    ctx.rel(beloved, x).love = true;
    ctx.adjust(beloved, x, { aff: 3 });
    addUnique((w.notes[`potion:${beloved}`] ??= []), x);
    ctx.emit('fell_in_love', beloved, { target: x, data: { enchanted: true, firstSight: false }, witnesses: ctx.witnessesFor(beloved, x) });
    return 'love';
  }
  // 3. Power.
  if (ctx.has(x, 'ambitious') && w.ruler && w.ruler !== x) {
    const old = w.ruler;
    w.chars[old].role = 'royal';
    w.ruler = x;
    w.objects.crown = x;
    c.role = 'monarch';
    addUnique(c.flags, 'usurper');
    ctx.emit('crowned', x, { data: { rightful: false }, other: old });
    return 'power';
  }
  // 4. Riches.
  if (ctx.has(x, 'greedy')) {
    const obj = Object.keys(w.objects).find((o) => w.objects[o] !== x);
    if (obj) {
      w.objects[obj] = x;
      return 'riches';
    }
  }
  // 5. Revenge.
  if (ctx.has(x, 'vengeful')) {
    const foe = Object.keys(c.rel).filter((y) => w.chars[y]?.alive).sort((a, b) => c.rel[a].aff - c.rel[b].aff)[0];
    if (foe && c.rel[foe].aff <= -2) {
      lay(ctx, devil, foe, foe, { infernal: true });
      return 'revenge';
    }
  }
  // 6. Comfort for the lonely — a happiness that is not real.
  if (c.flags.includes('lonely') || c.emotion === 'sadness') {
    addUnique(c.flags, 'false_happiness');
    return 'comfort';
  }
  return null;
}

export const devil: RuleModule = {
  scenes: {
    /**
     * The devil's contract: Lucifer offers the desperate exactly what they want,
     * for their soul. An angel in the room helps them resist.
     */
    devil_contract(ctx) {
      const lucifer = ctx.awake().find((x) => isDevil(ctx, x));
      if (!lucifer) {
        ctx.emit('empty_contract', ctx.actors[0]);
        return;
      }
      const angel = ctx.awake().find((x) => ctx.has(x, 'holy'));
      for (const x of ctx.awake()) {
        if (x === lucifer || x === angel || ctx.has(x, 'immortal')) continue;
        const c = ctx.world.chars[x];
        if (c.flags.includes('soul_sold')) continue;
        if (!DESPERATE.includes(c.emotion)) {
          ctx.emit('not_tempted', x, { target: lucifer });
          continue;
        }
        if (angel) {
          ctx.emit('temptation_resisted', x, { target: lucifer, other: angel });
          continue;
        }
        const wish = grantWish(ctx, lucifer, x);
        if (!wish) {
          ctx.emit('no_deal', lucifer, { target: x });
          continue;
        }
        addUnique(c.flags, 'soul_sold');
        ctx.feel(x, 'joy');
        ctx.emit('deal_struck', x, { target: lucifer, data: { wish } });
      }
    },

    /** Hell: sold souls are claimed — unless a brave true love comes for them. */
    hell(ctx) {
      const lucifer = ctx.awake().find((x) => isDevil(ctx, x));
      for (const x of ctx.actors) {
        const c = ctx.world.chars[x];
        if (!c.flags.includes('soul_sold')) continue;
        const rescuer = ctx.awake().find((y) => y !== x && ctx.world.chars[y].alive && ctx.rel(y, x).love && ctx.has(y, 'brave'));
        if (rescuer) {
          c.flags.splice(c.flags.indexOf('soul_sold'), 1);
          ctx.feel(x, 'joy');
          ctx.emit('soul_rescued', rescuer, { target: x, ...(lucifer && { other: lucifer }) });
          continue;
        }
        if (!lucifer) continue;
        c.alive = false;
        addUnique(c.flags, 'damned');
        ctx.emit('soul_claimed', lucifer, { target: x });
      }
    },
  },
};
