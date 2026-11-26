/** Chapter 7: dragons, vampires, werewolves and beasts — and the heroes who face them. */
import type { PanelContext } from '../context';
import { addUnique } from '../world';
import { romanceStep, type RuleModule } from './core';

const isMonster = (ctx: PanelContext, x: string) => ctx.world.chars[x].flags.includes('monster') || ctx.world.chars[x].curses.includes('beast_form');
const species = (ctx: PanelContext, x: string) => ctx.db.characters[x].species;

/** Knowing the way to the dragon's cave: from a map found in the library (or rumours of it). */
const knowsWay = (ctx: PanelContext, x: string) =>
  ctx.world.chars[x].flags.includes('knows_cave') || ctx.world.chars[x].knows.some((f) => ctx.fact(f)?.type === 'found_map');

function removeFlag(ctx: PanelContext, x: string, flag: string) {
  const f = ctx.world.chars[x].flags;
  const i = f.indexOf(flag);
  if (i >= 0) f.splice(i, 1);
}

export const monsters: RuleModule = {
  beforeScene: [
    // Vampires shun daylight.
    (ctx) => {
      if (!ctx.hasTag('day' as never)) return;
      for (let i = ctx.actors.length - 1; i >= 0; i--) {
        const v = ctx.actors[i];
        if (species(ctx, v) !== 'vampire') continue;
        ctx.actors.splice(i, 1);
        ctx.emit('hid_from_sun', v, { witnesses: [v] });
      }
    },
    // First sight of a monster frightens anyone who is not brave, wise or monstrous themselves.
    (ctx) => {
      for (const m of ctx.actors) {
        if (!isMonster(ctx, m)) continue;
        for (const y of ctx.awake()) {
          if (y === m || isMonster(ctx, y) || ['brave', 'wise', 'undead', 'magical', 'immortal'].some((t) => ctx.has(y, t as never))) continue;
          const key = `frightened:${y}>${m}`;
          if (ctx.world.notes[key]) continue;
          ctx.world.notes[key] = [String(ctx.panel)];
          ctx.adjust(y, m, { aff: -2, trust: -1 });
          ctx.feel(y, 'fear');
          ctx.emit('frightened', y, { target: m });
        }
      }
    },
  ],

  scenes: {
    /**
     * The dragon's cave — only reachable for those who know the way.
     * A sleeping dragon wakes for the greedy or the bold. An awake dragon is
     * driven off by a hero (or tamed if a kind soul is with them); a coward
     * whose beloved is in danger, with no other hero, finds courage.
     */
    dragon_cave(ctx) {
      const dragon = ctx.actors.find((x) => species(ctx, x) === 'dragon');
      const explorers = ctx.actors.filter((x) => x !== dragon && knowsWay(ctx, x));
      for (const x of ctx.actors) if (x !== dragon && !explorers.includes(x)) ctx.emit('lost_the_way', x);
      if (!dragon || !explorers.length) return;
      const d = ctx.world.chars[dragon];
      if (d.flags.includes('asleep')) {
        const waker = explorers.find((x) => ctx.has(x, 'greedy')) ?? explorers.find((x) => ctx.has(x, 'brave'));
        if (!waker) {
          ctx.emit('tiptoed', explorers[0], { target: dragon });
          return;
        }
        if (ctx.has(waker, 'greedy')) ctx.emit('took_treasure', waker, { target: dragon });
        removeFlag(ctx, dragon, 'asleep');
        ctx.feel(dragon, 'anger');
        ctx.emit('dragon_woke', dragon, { target: waker });
      }
      // A dragon covets crowns.
      for (const object of ['crown', 'jewel']) {
        const holder = ctx.world.objects[object];
        if (holder && explorers.includes(holder)) {
          ctx.world.objects[object] = dragon;
          ctx.emit(`dragon_took_${object}`, dragon, { target: holder });
        }
      }
      if (!ctx.has(explorers[0], 'brave') && !explorers.some((x) => ctx.has(x, 'brave'))) {
        const coward = explorers.find((c) => ctx.has(c, 'cowardly') && explorers.some((y) => y !== c && ctx.rel(c, y).love));
        if (coward) {
          addUnique(ctx.world.chars[coward].flags, 'courageous');
          ctx.emit('found_courage', coward);
        }
      }
      const heroes = explorers.filter((x) => ctx.has(x, 'brave'));
      if (!heroes.length) {
        for (const x of explorers) {
          ctx.feel(x, 'fear');
          ctx.emit('fled_dragon', x, { target: dragon });
        }
        return;
      }
      const kind = explorers.find((x) => ctx.has(x, 'kind'));
      if (kind) {
        ctx.adjust(dragon, kind, { aff: 3, trust: 3 });
        ctx.adjust(kind, dragon, { aff: 3, trust: 2 });
        ctx.feel(dragon, 'joy');
        ctx.emit('dragon_tamed', kind, { target: dragon, other: heroes[0] });
      } else {
        ctx.feel(dragon, 'fear');
        ctx.emit('dragon_driven_off', heroes[0], { target: dragon });
      }
      for (const h of heroes) {
        ctx.feel(h, 'joy');
        for (const y of explorers) if (y !== h) ctx.adjust(y, h, { aff: 2, trust: 2 });
      }
    },

    /**
     * A vampire's manor at night: guests who are not afraid of the host grow
     * closer to him; romance may follow. The frightened flee.
     */
    vampire_manor(ctx) {
      const host = ctx.actors.find((x) => species(ctx, x) === 'vampire');
      if (host) {
        for (const g of ctx.awake()) {
          if (g === host) continue;
          if (ctx.rel(g, host).aff <= -2) {
            ctx.emit('fled_manor', g, { target: host });
            continue;
          }
          ctx.adjust(g, host, { trust: 1, aff: 1 });
          ctx.adjust(host, g, { trust: 1, aff: 1 });
          ctx.emit('hospitality', host, { target: g });
        }
      }
      romanceStep(ctx);
    },
  },

  afterScene: [
    // Scholars in the library find the old map to the dragon's cave (if there is a dragon in this story).
    (ctx) => {
      if (ctx.scene.rule !== 'library' || !ctx.everyone().some((x) => species(ctx, x) === 'dragon')) return;
      for (const s of ctx.awake()) {
        if ((ctx.has(s, 'wise') || ctx.has(s, 'curious')) && !knowsWay(ctx, s)) {
          ctx.emit('found_map', s);
          break;
        }
      }
    },
    // A feared figure who saves someone is seen for who they really are.
    (ctx) => {
      for (const e of ctx.events) {
        if (e.type !== 'rescued' || !e.target) continue;
        const before = ctx.startRel[e.target]?.[e.actor]?.aff ?? 0;
        if (before > -2) continue;
        ctx.adjust(e.target, e.actor, { aff: 2, trust: 2 });
        ctx.emit('revealed_good', e.actor, { target: e.target });
      }
    },
  ],
};
