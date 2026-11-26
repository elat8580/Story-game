/** Chapter 5: curses, potions, the mirror, the laboratory and the magic circle. */
import type { PanelContext } from '../context';
import { addUnique } from '../world';
import { canFallFor, isCouple, type RuleModule } from './core';

export type Curse = 'beast_form' | 'eternal_sleep' | 'stone_heart';

const cursesOf = (ctx: PanelContext, x: string) => ctx.world.chars[x].curses;
const casterOf = (ctx: PanelContext, x: string) => ctx.world.notes[`curse:${x}`]?.[0] ?? null;
/** Infernal curses (laid by a demon) resist kisses, remedies, rituals and the mirror. */
export const infernalCurse = (ctx: PanelContext, x: string) => ctx.world.notes[`curse:${x}`]?.[2] === 'infernal';

/** Which curse fits the victim? Pride becomes a beast, dreamers fall asleep, everyone else turns cold. */
function curseFor(ctx: PanelContext, victim: string): Curse {
  if (ctx.has(victim, 'proud')) return 'beast_form';
  if (ctx.has(victim, 'romantic') || ctx.has(victim, 'naive')) return 'eternal_sleep';
  return 'stone_heart';
}

export function lay(ctx: PanelContext, caster: string, victim: string, intended: string, extra: Record<string, string | boolean> = {}) {
  const curse = curseFor(ctx, victim);
  addUnique(cursesOf(ctx, victim), curse);
  ctx.world.notes[`curse:${victim}`] = extra.infernal ? [caster, curse, 'infernal'] : [caster, curse];
  if (curse === 'stone_heart') for (const r of Object.values(ctx.world.chars[victim].rel)) r.love = false;
  ctx.feel(victim, 'fear');
  ctx.emit('cursed', caster, { target: victim, data: { curse, intended, ...extra }, witnesses: ctx.witnessesFor(caster, victim) });
}

export function lift(ctx: PanelContext, victim: string, how: string, by: string) {
  const cs = cursesOf(ctx, victim);
  if (!cs.length) return;
  const curse = cs[0];
  cs.splice(0, cs.length);
  delete ctx.world.notes[`curse:${victim}`];
  ctx.feel(victim, 'joy');
  ctx.emit('curse_broken', by, { target: victim, data: { how, curse } });
}

/** True love: loves them, and not because of a potion. */
const trulyLoves = (ctx: PanelContext, a: string, b: string) => ctx.rel(a, b).love && !(ctx.world.notes[`potion:${a}`] ?? []).includes(b);

export const magic: RuleModule = {
  scenes: {
    /**
     * The witch's hut: a vengeful sorcerer curses the one present they hate most
     * (affection ≤ −2). A clumsy helper in the room makes the curse misfire onto
     * the next person. A grudge born of a believed lie makes the curse a mistake.
     */
    witch_hut(ctx) {
      for (const caster of ctx.awake()) {
        if (!ctx.has(caster, 'magical') || !ctx.has(caster, 'vengeful')) continue;
        const others = ctx.awake().filter((x) => x !== caster);
        if (!others.length) continue;
        const target = others.reduce((best, x) => (ctx.rel(caster, x).aff < ctx.rel(caster, best).aff ? x : best));
        if (ctx.rel(caster, target).aff > -2) continue;
        const clumsy = ctx.actors.find((x) => x !== caster && ctx.has(x, 'clumsy'));
        let victim = target;
        if (clumsy) {
          const order = ctx.actors.filter((x) => x !== caster);
          victim = order[(order.indexOf(target) + 1) % order.length];
        }
        const fromLie = ctx.world.chars[caster].flags.some((f) => {
          if (!f.startsWith('believes:')) return false;
          return ctx.fact(f.slice(9))?.target === target;
        });
        const mistaken = victim !== target || fromLie;
        if (clumsy && victim !== target) ctx.emit('spell_misfired', clumsy, { target: victim, other: target });
        lay(ctx, caster, victim, target, { mistaken, ...(fromLie && { fromLie: true }) });
      }
    },

    /** The mirror never lies: hidden loves, secrets and masks are revealed; a knowing, honest asker turns a curse back on its caster. */
    magic_mirror(ctx) {
      const asker = ctx.awake().find((x) => ctx.has(x, 'honest') || ctx.has(x, 'wise'));
      // 1. Reflection
      if (asker) {
        for (const victim of ctx.everyone()) {
          const caster = casterOf(ctx, victim);
          if (!caster || !ctx.present(caster) || caster === asker || infernalCurse(ctx, victim)) continue;
          const known = ctx.world.events.some((e) => e.type === 'cursed' && e.target === victim && ctx.world.chars[asker].knows.includes(e.id));
          if (!known) continue;
          const curse = cursesOf(ctx, victim)[0];
          lift(ctx, victim, 'reflected', asker);
          addUnique(cursesOf(ctx, caster), curse);
          ctx.world.notes[`curse:${caster}`] = [caster, curse];
          ctx.feel(caster, 'fear');
          ctx.emit('curse_reflected', asker, { target: caster, other: victim });
        }
      }
      // 2. Hidden loves for anyone present
      for (const x of ctx.awake()) {
        for (const y of ctx.everyone()) {
          if (y === x || !ctx.world.chars[y].rel[x]?.love) continue;
          const key = `revealed:${y}>${x}`;
          if (ctx.world.notes[key]) continue;
          ctx.world.notes[key] = [x];
          ctx.adjust(x, y, { aff: 2, trust: 2 });
          ctx.feel(x, 'surprise');
          ctx.emit('mirror_revealed', x, { target: y, data: { love: true } });
        }
      }
      // 3. Secrets involving those present, and masks
      for (const e of [...ctx.world.events]) {
        if (!e.data?.secret || ![e.actor, e.target, e.other].some((p) => p && ctx.present(p))) continue;
        for (const x of ctx.awake()) ctx.learn(x, e.id);
      }
      for (const x of ctx.actors) {
        if (!ctx.world.chars[x].flags.includes('disguised')) continue;
        const f = ctx.world.chars[x].flags;
        f.splice(f.indexOf('disguised'), 1);
        ctx.emit('identity_revealed', x, { target: x });
      }
    },

    /** Alchemy: the wise or magical brew a remedy that wakes enchanted sleepers. */
    laboratory(ctx) {
      const alchemist = ctx.awake().find((x) => ctx.has(x, 'wise') || ctx.has(x, 'magical'));
      if (!alchemist) return;
      for (const x of ctx.actors) if (cursesOf(ctx, x).includes('eternal_sleep') && !infernalCurse(ctx, x)) lift(ctx, x, 'potion', alchemist);
      ctx.emit('brewed', alchemist, { quiet: true });
    },

    /** The circle: a caster who no longer hates their victim may release them. */
    magic_circle(ctx) {
      for (const victim of ctx.everyone()) {
        const caster = casterOf(ctx, victim);
        if (!caster || !ctx.present(caster) || caster === victim) continue;
        if (infernalCurse(ctx, victim) && ctx.db.characters[caster].species === 'demon') {
          ctx.emit('ritual_failed', caster, { target: victim });
          continue;
        }
        if (ctx.rel(caster, victim).aff >= 0) lift(ctx, victim, 'forgiveness', caster);
        else ctx.emit('ritual_failed', caster, { target: victim });
      }
    },
  },

  items: {
    /** A love potion: the first person drinks and falls for the next one present — enchanted, not truly. */
    love_potion(ctx) {
      const [x, y] = ctx.awake();
      if (!x || !y) return;
      // Immortal hearts (demons, angels, Death, Time) are beyond the reach of potions.
      if (ctx.has(x, 'immortal')) {
        ctx.emit('potion_no_effect', x);
        return;
      }
      ctx.emit('drank_potion', x, { target: y });
      const c = ctx.world.chars[x];
      addUnique(c.effects, 'love_potion');
      if (canFallFor(ctx, x, y)) {
        ctx.rel(x, y).love = true;
        ctx.adjust(x, y, { aff: 3 });
        ctx.feel(x, 'love');
        addUnique((ctx.world.notes[`potion:${x}`] ??= []), y);
        ctx.emit('fell_in_love', x, { target: y, data: { enchanted: true, firstSight: false } });
      }
      c.effects.splice(c.effects.indexOf('love_potion'), 1);
    },
  },

  afterScene: [
    // True love's kiss in a romantic place breaks sleep and beast curses.
    (ctx) => {
      if (!ctx.hasTag('romantic')) return;
      for (const cursed of ctx.actors) {
        const cs = cursesOf(ctx, cursed);
        if (!cs.includes('eternal_sleep') && !cs.includes('beast_form')) continue;
        if (infernalCurse(ctx, cursed)) {
          if (!ctx.once.has(`kiss_failed:${cursed}`) && ctx.awake().some((x) => x !== cursed && trulyLoves(ctx, x, cursed))) {
            ctx.once.add(`kiss_failed:${cursed}`);
            ctx.emit('kiss_failed', cursed);
          }
          continue;
        }
        const lover = ctx.awake().find(
          (x) => x !== cursed && trulyLoves(ctx, x, cursed) && (cs.includes('eternal_sleep') || trulyLoves(ctx, cursed, x)),
        );
        if (!lover) continue;
        lift(ctx, cursed, 'kiss', lover);
        if (!isCouple(ctx, lover, cursed) && trulyLoves(ctx, cursed, lover)) ctx.emit('kissed', lover, { target: cursed, quiet: true });
      }
    },
  ],
};
