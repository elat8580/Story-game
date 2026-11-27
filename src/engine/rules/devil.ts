/**
 * Chapter 10 and Devil Mode: pacts, fine print, temptation, emotional
 * manipulation, illusions, stolen identities, infernal curses — and the ways
 * mortals (and love) can outwit the devil.
 *
 * Who is who:
 *  - a *devil* is a manipulative demon (Lucifer): offers pacts, shows visions, spills secrets;
 *  - a *temptress* is a deceitful demon (Lilith): turns hearts inside out and steals faces;
 *  - a demon who loves someone loses their power (see `powerless`).
 */
import type { PanelContext } from '../context';
import type { Contract, ContractClause } from '../types';
import { addUnique, pairKey } from '../world';
import { belovedOf, breakUp, isCouple, type RuleModule } from './core';
import { infernalCurse, lay, lift } from './magic';

const DESPERATE = ['sadness', 'regret', 'jealousy', 'anger', 'fear', 'guilt'];
/** Where Lilith can work: places where people show what they feel. */
const HEARTS_ON_DISPLAY = ['romantic', 'social', 'ceremony', 'conflict', 'gossip', 'public', 'peace'];
const isDemon = (ctx: PanelContext, x: string) => ctx.db.characters[x].species === 'demon';
const isDevil = (ctx: PanelContext, x: string) => isDemon(ctx, x) && ctx.has(x, 'manipulative');
const isTemptress = (ctx: PanelContext, x: string) => isDemon(ctx, x) && ctx.has(x, 'deceitful');
/** Mortal souls the infernal powers can touch (not demons, angels, Death, Time, the Narrator; the wise see through it). */
const touchable = (ctx: PanelContext, x: string) => !ctx.has(x, 'immortal') && !ctx.has(x, 'holy') && !ctx.has(x, 'meta') && !isDemon(ctx, x);
const soulless = (ctx: PanelContext, x: string) => ctx.has(x, 'undead') || ctx.world.chars[x].ghost;

/** A demon who loves someone has lost their power. */
export const powerless = (ctx: PanelContext, d: string) =>
  ctx.world.chars[d].flags.includes('powerless') || Object.values(ctx.world.chars[d].rel).some((r) => r.love);

const empowered = (ctx: PanelContext, d: string) => !powerless(ctx, d) && !ctx.awake().some((x) => ctx.has(x, 'holy'));
const resisted = (ctx: PanelContext, demon: string, who: string) => addUnique((ctx.world.notes[`resisted:${demon}`] ??= []), who);
const removeFlag = (ctx: PanelContext, x: string, flag: string) => {
  const f = ctx.world.chars[x].flags;
  const i = f.indexOf(flag);
  if (i >= 0) f.splice(i, 1);
};

/** What a wish is about; the fine print follows from it. */
const CLAUSE: Record<string, ContractClause> = {
  revive: 'holy_ground',
  love: 'secret',
  power: 'no_mercy',
  revenge: 'no_mercy',
  riches: 'no_love',
  comfort: 'no_mirror',
};

/** What the soul wants most, granted by infernal means. Returns the wish and who it is about. */
export function grantWish(ctx: PanelContext, devil: string, x: string): { wish: string; who?: string } | null {
  const w = ctx.world;
  const c = w.chars[x];
  // 1. A dead beloved returns.
  const dead = Object.keys(c.rel).find((y) => c.rel[y].love && w.chars[y] && !w.chars[y].alive);
  if (dead) {
    w.chars[dead].alive = true;
    w.chars[dead].ghost = false;
    removeFlag(ctx, dead, 'damned');
    delete w.notes[`business:${dead}`];
    ctx.emit('returned_from_beyond', dead, { target: x, other: devil, witnesses: ctx.witnessesFor(dead, x) });
    return { wish: 'revive', who: dead };
  }
  // 2. Unrequited love is returned — by infernal means.
  const beloved = belovedOf(ctx, x);
  if (beloved && !w.chars[beloved].rel[x]?.love && w.chars[beloved].alive) {
    ctx.rel(beloved, x).love = true;
    ctx.adjust(beloved, x, { aff: 3 });
    addUnique((w.notes[`potion:${beloved}`] ??= []), x);
    ctx.emit('fell_in_love', beloved, { target: x, data: { enchanted: true, firstSight: false }, witnesses: ctx.witnessesFor(beloved, x) });
    return { wish: 'love', who: beloved };
  }
  // 3. Power.
  if (ctx.has(x, 'ambitious') && w.ruler !== x) {
    const old = w.ruler;
    if (old) w.chars[old].role = 'royal';
    w.ruler = x;
    w.objects.crown = x;
    c.role = 'monarch';
    addUnique(c.flags, 'usurper');
    ctx.emit('crowned', x, { data: { rightful: false }, ...(old && { other: old }) });
    return { wish: 'power', ...(old && { who: old }) };
  }
  // 4. Riches.
  if (ctx.has(x, 'greedy')) {
    const obj = Object.keys(w.objects).find((o) => w.objects[o] !== x) ?? 'gold';
    const from = w.objects[obj] ?? undefined;
    w.objects[obj] = x;
    ctx.emit('riches_granted', x, { data: { object: obj, ...(from && { crime: true }) }, ...(from && { target: from }) });
    if (from && ['crown', 'jewel'].includes(obj)) ctx.emit(`${obj}_missing`, from, { witnesses: [from], data: { secret: false, object: obj } });
    return { wish: 'riches', ...(from && { who: from }) };
  }
  // 5. Revenge.
  if (ctx.has(x, 'vengeful')) {
    const foe = Object.keys(c.rel)
      .filter((y) => w.chars[y]?.alive && touchable(ctx, y))
      .sort((a, b) => c.rel[a].aff - c.rel[b].aff)[0];
    if (foe && c.rel[foe].aff <= -2) {
      lay(ctx, devil, foe, foe, { infernal: true });
      return { wish: 'revenge', who: foe };
    }
  }
  // 6. Comfort for the lonely — a happiness that is not real.
  if (c.flags.includes('lonely') || c.emotion === 'sadness') {
    addUnique(c.flags, 'false_happiness');
    ctx.feel(x, 'joy');
    ctx.emit('false_happiness', x, { target: devil });
    return { wish: 'comfort' };
  }
  return null;
}

function sign(ctx: PanelContext, devil: string, x: string) {
  const c = ctx.world.chars[x];
  const granted = grantWish(ctx, devil, x);
  if (!granted) {
    ctx.emit('no_deal', devil, { target: x });
    return;
  }
  const { wish, who } = granted;
  const base = { id: `${ctx.panel}:${x}`, signer: x, devil, wish, ...(who && { beneficiary: who }), panel: ctx.panel };
  // Outwitting the devil at the signing table.
  if (soulless(ctx, x)) {
    const ev = ctx.emit('devil_outwitted', x, { target: devil, data: { wish, how: 'no_soul' } });
    ctx.world.contracts.push({ ...base, clause: null, fact: ev.id, status: 'outwitted' });
    resisted(ctx, devil, x);
    ctx.feel(devil, 'anger');
    ctx.feel(x, 'joy');
    return;
  }
  const lawyer = ctx.awake().find((y) => y !== x && y !== devil && !isDemon(ctx, y) && (ctx.has(y, 'wise') || ctx.def(y).office === 'judge'));
  if (lawyer) {
    const ev = ctx.emit('devil_outwitted', lawyer, { target: devil, other: x, data: { wish, how: 'fine_print' } });
    ctx.world.contracts.push({ ...base, clause: null, fact: ev.id, status: 'outwitted' });
    resisted(ctx, devil, lawyer);
    ctx.feel(devil, 'anger');
    ctx.feel(x, 'joy');
    return;
  }
  addUnique(c.flags, 'soul_sold');
  ctx.feel(x, 'joy');
  const ev = ctx.emit('deal_struck', x, { target: devil, data: { wish, clause: CLAUSE[wish] } });
  ctx.world.contracts.push({ ...base, clause: CLAUSE[wish], fact: ev.id, status: 'active' });
}

/** The fine print was broken: the wish is revoked, the soul stays forfeit. */
function breach(ctx: PanelContext, k: Contract) {
  k.status = 'broken';
  const w = ctx.world;
  const x = k.signer;
  const b = k.beneficiary;
  const wit = ctx.witnessesFor(x, b);
  ctx.feel(x, 'regret');
  ctx.emit('contract_broken', x, { target: k.devil, data: { clause: k.clause ?? '', wish: k.wish }, witnesses: wit });
  switch (k.wish) {
    case 'revive':
      if (b && w.chars[b].alive) {
        w.chars[b].alive = false;
        w.chars[b].ghost = false;
        ctx.emit('taken_back', k.devil, { target: b, witnesses: wit });
      }
      break;
    case 'love':
      if (b) {
        const r = ctx.rel(b, x);
        r.love = false;
        r.aff = Math.min(r.aff, -3);
        const n = w.notes[`potion:${b}`];
        if (n?.includes(x)) n.splice(n.indexOf(x), 1);
        ctx.feel(b, 'anger');
        ctx.emit('love_revoked', b, { target: x, witnesses: wit });
        if (isCouple(ctx, x, b)) breakUp(ctx, b, x, true, 'deal');
      }
      break;
    case 'power':
      if (w.ruler === x) {
        w.ruler = null;
        w.objects.crown = null;
        w.chars[x].role = 'royal';
        ctx.emit('crown_vanished', x, { target: k.devil, witnesses: wit });
        ctx.emit('throne_empty', x, { witnesses: wit });
      }
      break;
    case 'riches':
      for (const [o, h] of Object.entries(w.objects)) if (h === x) w.objects[o] = null;
      ctx.emit('treasure_vanished', x, { witnesses: wit });
      break;
    case 'revenge':
      if (b) lift(ctx, b, 'rebound', k.devil);
      lay(ctx, k.devil, x, x, { infernal: true, rebound: true });
      break;
    case 'comfort':
      removeFlag(ctx, x, 'false_happiness');
      ctx.feel(x, 'sadness');
      ctx.emit('illusion_shattered', x, { witnesses: wit });
      break;
  }
}

/** Does anything in this panel break an active contract's fine print? */
function checkClauses(ctx: PanelContext) {
  for (const k of ctx.world.contracts) {
    if (k.status !== 'active' || !k.clause) continue;
    const x = k.signer;
    const here = ctx.present(x);
    const acts = (types: string[]) => ctx.events.some((e) => types.includes(e.type) && (e.actor === x || e.target === x) && !e.data?.illusion);
    let broken = false;
    switch (k.clause) {
      case 'holy_ground':
        broken = here && ctx.hasTag('holy');
        break;
      case 'secret':
        broken = !!k.beneficiary && k.beneficiary !== k.devil && ctx.world.chars[k.beneficiary].knows.includes(k.fact);
        break;
      case 'no_mercy':
        broken = acts(['reconciled', 'apologized', 'befriended_ghost', 'became_friends']);
        break;
      case 'no_love':
        broken = ctx.events.some((e) => e.type === 'fell_in_love' && e.actor === x && !e.data?.illusion) || acts(['became_couple']);
        break;
      case 'no_mirror':
        broken = here && ctx.scene.rule === 'magic_mirror';
        break;
    }
    if (broken) breach(ctx, k);
  }
}

/** Swap two people's identities: everyone else now treats each as the other. */
export function swapIdentity(ctx: PanelContext, x: string, y: string) {
  const w = ctx.world;
  const cx = w.chars[x];
  const cy = w.chars[y];
  [cx.role, cy.role] = [cy.role, cx.role];
  if (w.ruler === x) w.ruler = y;
  else if (w.ruler === y) w.ruler = x;
  for (const o of Object.keys(w.objects)) {
    if (w.objects[o] === x) w.objects[o] = y;
    else if (w.objects[o] === y) w.objects[o] = x;
  }
  for (const z of Object.keys(w.chars)) {
    if (z === x || z === y) continue;
    const rz = w.chars[z].rel;
    [rz[x], rz[y]] = [rz[y], rz[x]];
    if (!rz[x]) delete rz[x];
    if (!rz[y]) delete rz[y];
    const fz = w.chars[z].family;
    [fz[x], fz[y]] = [fz[y], fz[x]];
    if (!fz[x]) delete fz[x];
    if (!fz[y]) delete fz[y];
  }
  [cx.family, cy.family] = [cy.family, cx.family];
  for (const store of [w.romances, w.friendships] as Record<string, { a: string; b: string }>[]) {
    for (const key of Object.keys(store)) {
      const bond = store[key];
      if (pairKey(bond.a, bond.b) === pairKey(x, y)) continue;
      const map = (p: string) => (p === x ? y : p === y ? x : p);
      const na = map(bond.a);
      const nb = map(bond.b);
      if (na === bond.a && nb === bond.b) continue;
      delete store[key];
      store[pairKey(na, nb)] = { ...bond, a: na, b: nb };
    }
  }
  // Whoever now sits on the throne without royal blood is a usurper.
  for (const p of [x, y]) {
    const f = w.chars[p].flags;
    if (w.ruler === p && !f.includes('royal_blood') && !f.includes('heir')) addUnique(f, 'usurper');
    else if (w.ruler !== p && f.includes('usurper') && w.notes[`usurpedBySwap:${p}`]) removeFlag(ctx, p, 'usurper');
    if (w.ruler === p && f.includes('usurper')) w.notes[`usurpedBySwap:${p}`] = ['1'];
  }
  const shown = cx.identity.shown;
  cx.identity.shown = cy.identity.shown;
  cy.identity.shown = shown;
  const was = cx.flags.includes('swapped');
  for (const p of [x, y]) {
    if (was) removeFlag(ctx, p, 'swapped');
    else addUnique(w.chars[p].flags, 'swapped');
  }
  if (was) {
    delete w.notes[`swap:${x}`];
    delete w.notes[`swap:${y}`];
  } else {
    w.notes[`swap:${x}`] = [y];
    w.notes[`swap:${y}`] = [x];
  }
}

/** The wise (or the mirror) see who is really who. */
export function restoreIdentity(ctx: PanelContext, x: string, by: string) {
  const other = ctx.world.notes[`swap:${x}`]?.[0];
  if (!other) return;
  swapIdentity(ctx, x, other);
  ctx.emit('identity_restored', by, { target: x, other, witnesses: ctx.witnessesFor(by, x, other) });
}

export const devil: RuleModule = {
  beforeScene: [
    // A demon who has come to love someone loses their power.
    (ctx) => {
      for (const d of ctx.everyone()) {
        if (!isDemon(ctx, d) || ctx.world.chars[d].flags.includes('powerless')) continue;
        if (powerless(ctx, d)) addUnique(ctx.world.chars[d].flags, 'powerless');
      }
    },
    // Holy water keeps demons out of the scene.
    (ctx) => {
      if (!ctx.hasItem('holy_water')) return;
      for (let i = ctx.actors.length - 1; i >= 0; i--) {
        const d = ctx.actors[i];
        if (!isDemon(ctx, d)) continue;
        ctx.actors.splice(i, 1);
        ctx.emit('repelled', d, { witnesses: [...ctx.actors, d] });
      }
    },
    // The wise see through stolen faces.
    (ctx) => {
      const seer = ctx.awake().find((x) => ctx.has(x, 'wise'));
      if (!seer) return;
      for (const x of [...ctx.actors]) if (x !== seer && ctx.world.notes[`swap:${x}`]) restoreIdentity(ctx, x, seer);
    },
  ],

  scenes: {
    /**
     * The devil's contract: Lucifer offers the desperate exactly what they want,
     * for their soul — with fine print. An angel helps them resist; a wise
     * companion reads the fine print; the soulless cannot pay at all.
     */
    devil_contract(ctx) {
      const lucifer = ctx.awake().find((x) => isDevil(ctx, x));
      if (!lucifer) {
        ctx.emit('empty_contract', ctx.actors[0]);
        return;
      }
      if (powerless(ctx, lucifer)) {
        // Only meaningful when a desperate mortal actually came for a pact.
        const supplicant = ctx.awake().find((x) => x !== lucifer && touchable(ctx, x) && DESPERATE.includes(ctx.world.chars[x].emotion) && !ctx.world.chars[x].flags.includes('soul_sold'));
        if (supplicant) ctx.emit('devil_powerless', lucifer, { target: supplicant });
        else ctx.emit('empty_contract', ctx.actors[0]);
        return;
      }
      const angel = ctx.awake().find((x) => ctx.has(x, 'holy'));
      for (const x of ctx.awake()) {
        if (x === lucifer || x === angel || !touchable(ctx, x)) continue;
        const c = ctx.world.chars[x];
        if (c.flags.includes('soul_sold')) continue;
        if (!DESPERATE.includes(c.emotion)) {
          ctx.emit('not_tempted', x, { target: lucifer });
          continue;
        }
        if (angel) {
          resisted(ctx, lucifer, x);
          ctx.emit('temptation_resisted', x, { target: lucifer, other: angel });
          continue;
        }
        sign(ctx, lucifer, x);
      }
    },

    /** Hell: sold souls are claimed — unless a brave true love comes for them, or the devil's fire has gone out. */
    hell(ctx) {
      const lucifer = ctx.awake().find((x) => isDevil(ctx, x));
      if (lucifer && powerless(ctx, lucifer)) {
        ctx.emit('hell_froze', lucifer);
        for (const x of ctx.everyone()) {
          const c = ctx.world.chars[x];
          if (c.flags.includes('damned')) {
            removeFlag(ctx, x, 'damned');
            c.alive = true;
            ctx.emit('freed_from_hell', x, { target: lucifer, witnesses: ctx.witnessesFor(x) });
          }
          if (c.flags.includes('soul_sold')) removeFlag(ctx, x, 'soul_sold');
        }
        for (const k of ctx.world.contracts) if (k.status === 'active' || k.status === 'broken') k.status = 'void';
        return;
      }
      for (const x of ctx.actors) {
        const c = ctx.world.chars[x];
        if (!c.flags.includes('soul_sold')) continue;
        if (!c.alive && !c.flags.includes('damned')) continue;
        const rescuer = ctx.awake().find((y) => y !== x && ctx.world.chars[y].alive && ctx.rel(y, x).love && ctx.has(y, 'brave'));
        if (rescuer) {
          removeFlag(ctx, x, 'soul_sold');
          if (c.flags.includes('damned')) {
            removeFlag(ctx, x, 'damned');
            c.alive = true;
          }
          for (const k of ctx.world.contracts) if (k.signer === x && k.status !== 'outwitted') k.status = 'void';
          ctx.feel(x, 'joy');
          ctx.emit('soul_rescued', rescuer, { target: x, ...(lucifer && { other: lucifer }) });
          continue;
        }
        if (!lucifer || !c.alive) continue;
        c.alive = false;
        addUnique(c.flags, 'damned');
        for (const [o, h] of Object.entries(ctx.world.objects)) if (h === x) ctx.world.objects[o] = null;
        if (ctx.world.ruler === x) {
          ctx.world.ruler = null;
          ctx.emit('throne_empty', x);
        }
        for (const k of ctx.world.contracts) if (k.signer === x && (k.status === 'active' || k.status === 'broken')) k.status = 'collected';
        ctx.emit('soul_claimed', lucifer, { target: x });
      }
    },

    /**
     * The hall of illusions. The devil shows each mortal a vision of their
     * absent partner in another's arms; the temptress swaps the faces of the
     * first two mortals she can reach. The wise are not fooled.
     */
    hall_of_illusions(ctx) {
      const demons = ctx.awake().filter((x) => isDemon(ctx, x) && empowered(ctx, x));
      if (!demons.length) {
        ctx.emit('mirrors_empty', ctx.actors[0]);
        return;
      }
      const marks = ctx.awake().filter((x) => touchable(ctx, x) && !ctx.has(x, 'wise'));
      const devilHere = demons.find((d) => isDevil(ctx, d));
      if (devilHere) {
        for (const x of marks) {
          const p = ctx.partner(x);
          if (!p || ctx.present(p)) continue;
          const rival = ctx.actors.find((y) => y !== x && y !== p && !isDemon(ctx, y)) ?? devilHere;
          ctx.world.notes[`illusion:${x}`] = [p];
          ctx.emit('vision_shown', devilHere, { target: x, other: p, witnesses: [x, devilHere] });
          ctx.emit('fell_in_love', p, { target: rival, data: { illusion: true, firstSight: false, secret: true }, witnesses: [x] });
        }
      }
      const temptress = demons.find((d) => isTemptress(ctx, d));
      if (temptress) {
        // She grants the wish to be someone else: the first desperate mortal trades lives with the next one.
        const free = marks.filter((m) => !ctx.world.chars[m].flags.includes('swapped'));
        const x = free.find((m) => DESPERATE.includes(ctx.world.chars[m].emotion));
        const y = free.find((m) => m !== x);
        if (x && y) {
          swapIdentity(ctx, x, y);
          ctx.feel(x, 'surprise');
          ctx.feel(y, 'fear');
          ctx.emit('identity_swapped', temptress, { target: x, other: y });
        } else if (free.length >= 2) {
          ctx.emit('nobody_wished', temptress, { quiet: true });
        }
      }
    },
  },

  items: {
    /**
     * The devil's gift: the first mortal who would take it gets what they want
     * most — and their heart turns to stone. The kind, the honest and the wise refuse.
     */
    devils_gift(ctx) {
      const giver = ctx.everyone().find((x) => isDevil(ctx, x)) ?? ctx.actors[0];
      // From a charming masked stranger, even the kind and the honest accept a gift. The wise never do.
      const masked = ctx.present(giver) && ctx.world.chars[giver].flags.includes('disguised');
      for (const x of ctx.awake()) {
        if (!touchable(ctx, x)) continue;
        if (ctx.has(x, 'wise') || (!masked && (ctx.has(x, 'kind') || ctx.has(x, 'honest')))) {
          if (isDemon(ctx, giver)) resisted(ctx, giver, x);
          ctx.emit('refused_gift', x);
          continue;
        }
        ctx.emit('opened_gift', x);
        if (!grantWish(ctx, giver, x)) {
          ctx.world.objects.gold = x;
          ctx.emit('riches_granted', x, { data: { object: 'gold' } });
        }
        const c = ctx.world.chars[x];
        addUnique(c.curses, 'stone_heart');
        ctx.world.notes[`curse:${x}`] = [giver, 'stone_heart', 'infernal'];
        for (const r of Object.values(c.rel)) r.love = false;
        ctx.emit('heart_turned_to_stone', x);
        const p = ctx.partner(x);
        if (p) breakUp(ctx, x, p, false, 'stone_heart');
        return;
      }
    },
    /** Holy water: repels demons (see beforeScene) and washes infernal curses from the first cursed person present. */
    holy_water(ctx) {
      const x = ctx.actors.find((a) => infernalCurse(ctx, a));
      if (x) lift(ctx, x, 'holy_water', x);
      else ctx.emit('blessed_water', ctx.actors[0], { quiet: true });
    },
  },

  afterScene: [
    // The magic mirror shows the truth: visions are dispelled and stolen faces restored.
    (ctx) => {
      if (ctx.scene.rule !== 'magic_mirror') return;
      for (const x of ctx.awake()) {
        const p = ctx.world.notes[`illusion:${x}`]?.[0];
        if (p) {
          delete ctx.world.notes[`illusion:${x}`];
          ctx.adjust(x, p, { aff: 4, trust: 3 });
          ctx.feel(x, 'surprise');
          ctx.emit('illusion_dispelled', x, { target: p, witnesses: ctx.witnessesFor(x, p) });
        }
      }
      for (const x of [...ctx.actors]) if (ctx.world.notes[`swap:${x}`]) restoreIdentity(ctx, x, x);
    },
    /**
     * Lilith turns every heart inside out: love becomes hatred, hatred becomes
     * (enchanted) love. The wise and the immortal are untouched; holy presence stops her.
     */
    (ctx) => {
      const lilith = ctx.awake().find((x) => isTemptress(ctx, x) && empowered(ctx, x));
      if (!lilith || ctx.hasTag('holy') || !HEARTS_ON_DISPLAY.some((t) => ctx.hasTag(t as never))) return;
      const changes: [string, string, 'hatred' | 'love'][] = [];
      for (const x of ctx.awake()) {
        if (!touchable(ctx, x) || ctx.has(x, 'wise')) continue;
        for (const y of ctx.actors) {
          if (y === x || y === lilith) continue;
          const r = ctx.rel(x, y);
          const friends = ctx.world.friendships[pairKey(x, y)]?.status === 'friends';
          if (r.love || friends) changes.push([x, y, 'hatred']);
          else if (r.aff <= -2) changes.push([x, y, 'love']);
        }
      }
      for (const [x, y, to] of changes) {
        const r = ctx.rel(x, y);
        if (to === 'hatred') {
          r.love = false;
          r.aff = -3;
          r.trust = Math.min(r.trust, -1);
          const n = ctx.world.notes[`potion:${x}`];
          if (n?.includes(y)) n.splice(n.indexOf(y), 1);
        } else {
          r.love = true;
          r.aff = 3;
          addUnique((ctx.world.notes[`potion:${x}`] ??= []), y);
        }
        ctx.feel(x, to);
        ctx.emit('heart_inverted', lilith, { target: x, other: y, data: { to } });
      }
      for (const [x, y, to] of changes) if (to === 'hatred' && isCouple(ctx, x, y)) breakUp(ctx, x, y, false, 'inverted');
      for (const [x, y, to] of changes) {
        const f = ctx.world.friendships[pairKey(x, y)];
        if (to === 'hatred' && f?.status === 'friends') {
          f.status = 'broken';
          ctx.emit('friendship_ended', x, { target: y });
        }
      }
    },
    /** Wherever the devil walks in public, he spills everyone's secrets. */
    (ctx) => {
      const lucifer = ctx.awake().find((x) => isDevil(ctx, x) && empowered(ctx, x));
      if (!lucifer || !['ceremony', 'public', 'royal'].some((t) => ctx.hasTag(t as never))) return;
      let spilled = false;
      for (const e of [...ctx.world.events]) {
        if (!e.data?.secret || e.data.erased || e.data.illusion || ![e.actor, e.target, e.other].some((p) => p && ctx.present(p))) continue;
        for (const x of ctx.awake()) {
          if (!ctx.world.chars[x].knows.includes(e.id)) {
            ctx.learn(x, e.id);
            spilled = true;
          }
        }
      }
      if (spilled) ctx.emit('secrets_spilled', lucifer);
    },
  ],

  afterReactions: [
    checkClauses,
    // A demon who falls in love loses their power; one who loves a sold soul regrets the pact.
    (ctx) => {
      for (const d of ctx.everyone()) {
        if (!isDemon(ctx, d)) continue;
        const c = ctx.world.chars[d];
        if (powerless(ctx, d) && !c.flags.includes('powerless')) {
          addUnique(c.flags, 'powerless');
          ctx.emit('lost_power', d, { witnesses: ctx.witnessesFor(d) });
        }
        if (!ctx.present(d)) continue;
        for (const [y, r] of Object.entries(c.rel)) {
          if (!r.love || !ctx.present(y)) continue;
          const cy = ctx.world.chars[y];
          if (!cy.flags.includes('soul_sold') && !cy.flags.includes('damned')) continue;
          removeFlag(ctx, y, 'soul_sold');
          if (cy.flags.includes('damned')) {
            removeFlag(ctx, y, 'damned');
            cy.alive = true;
          }
          for (const k of ctx.world.contracts) if (k.signer === y && k.status !== 'outwitted') k.status = 'void';
          ctx.feel(d, 'regret');
          ctx.emit('devil_regret', d, { target: y });
        }
      }
    },
  ],
};
