/** Chapter 8: investigation, accusation, trials, bribes and prisons. */
import type { PanelContext } from '../context';
import type { StoryEvent } from '../types';
import type { RuleModule } from './core';

const office = (ctx: PanelContext, x: string) => ctx.db.characters[x].office;
const crimes = (ctx: PanelContext) => ctx.world.events.filter((e) => e.data?.crime === true && e.type !== 'betrayed');
const MISSING = ['crown_missing', 'jewel_missing'];

/** Does `who` know that crime `c` happened (saw it, or heard the victim's report)? */
function knowsOf(ctx: PanelContext, who: string, c: StoryEvent) {
  const k = ctx.world.chars[who].knows;
  if (k.includes(c.id)) return true;
  return ctx.world.events.some((e) => MISSING.includes(e.type) && e.actor === c.target && k.includes(e.id));
}

/** Does `who` know who committed crime `c`? */
function knowsCulprit(ctx: PanelContext, who: string, c: StoryEvent) {
  const k = ctx.world.chars[who].knows;
  if (k.includes(c.id)) return true;
  return ctx.world.events.some((e) => e.type === 'clue_found' && e.data?.crime === c.id && k.includes(e.id));
}

function setFlag(ctx: PanelContext, x: string, flag: string, on: boolean) {
  const f = ctx.world.chars[x].flags;
  const i = f.indexOf(flag);
  if (on && i < 0) f.push(flag);
  if (!on && i >= 0) f.splice(i, 1);
}

function convict(ctx: PanelContext, judge: string, d: string, crime: StoryEvent) {
  const guilty = crime.actor === d;
  setFlag(ctx, d, 'accused', false);
  setFlag(ctx, d, 'imprisoned', true);
  ctx.world.notes[`accusedOf:${d}`] = [crime.id];
  ctx.feel(d, guilty ? 'guilt' : 'fear');
  ctx.emit(guilty ? 'convicted' : 'wrongly_convicted', judge, { target: d, data: { truthful: guilty, crime: crime.id } });
}

export const crime: RuleModule = {
  scenes: {
    /** The scene of the crime: people share what they know of it; investigators find clues to the culprit. */
    crime_scene(ctx) {
      for (const c of crimes(ctx)) {
        const informed = ctx.awake().filter((x) => knowsOf(ctx, x, c));
        if (!informed.length) continue;
        for (const x of ctx.awake()) {
          for (const e of ctx.world.events) if (MISSING.includes(e.type) && e.actor === c.target && informed.some((i) => ctx.world.chars[i].knows.includes(e.id))) ctx.learn(x, e.id);
        }
        for (const inv of ctx.awake()) {
          if (office(ctx, inv) !== 'detective' && !(ctx.has(inv, 'wise') && ctx.has(inv, 'curious'))) continue;
          if (!knowsOf(ctx, inv, c) || knowsCulprit(ctx, inv, c)) continue;
          ctx.emit('clue_found', inv, { target: c.actor, data: { crime: c.id } });
        }
      }
    },

    /**
     * The detective's office: everyone present tells the detective what they know
     * (secrets too). For every crime the detective knows of, he names a culprit —
     * the right one if he knows it, otherwise the most suspicious person in the room.
     */
    detective_office(ctx) {
      const det = ctx.awake().find((x) => office(ctx, x) === 'detective');
      if (!det) return;
      for (const x of ctx.awake()) {
        if (x === det) continue;
        for (const f of ctx.world.chars[x].knows) if (ctx.fact(f)?.type !== 'lie') ctx.learn(det, f);
      }
      for (const c of crimes(ctx)) {
        if (!knowsOf(ctx, det, c) || ctx.world.notes[`named:${c.id}`]) continue;
        let suspect: string | null = null;
        let truthful = false;
        if (knowsCulprit(ctx, det, c)) {
          suspect = c.actor;
          truthful = true;
        } else {
          const pool = ctx.awake().filter((x) => x !== det && x !== c.target && !ctx.world.chars[x].flags.includes('imprisoned'));
          if (pool.length) suspect = pool.reduce((best, x) => (ctx.rel(det, x).trust < ctx.rel(det, best).trust ? x : best));
        }
        if (!suspect) continue;
        ctx.world.notes[`named:${c.id}`] = [suspect];
        ctx.world.notes[`accusedOf:${suspect}`] = [c.id];
        setFlag(ctx, suspect, 'accused', true);
        ctx.emit('named_culprit', det, { target: suspect, data: { truthful, crime: c.id }, witnesses: ctx.witnessesFor(det, suspect) });
      }
    },

    /**
     * The court: a judge (or the ruler) tries everyone present who stands accused.
     * A greedy judge takes a greedy defendant's loot as a bribe; otherwise an
     * honest witness who knows the culprit decides; without testimony, the
     * accused is convicted — guilty or not.
     */
    court(ctx) {
      const free = (x: string) => !ctx.world.chars[x].flags.includes('accused') && !ctx.world.chars[x].flags.includes('imprisoned');
      const judge =
        ctx.awake().find((x) => office(ctx, x) === 'judge' && free(x)) ??
        (ctx.world.ruler && ctx.present(ctx.world.ruler) && free(ctx.world.ruler) ? ctx.world.ruler : null);
      if (!judge) {
        ctx.emit('no_judge', ctx.actors[0]);
        return;
      }
      for (const d of [...ctx.actors]) {
        if (d === judge || !ctx.world.chars[d].flags.includes('accused')) continue;
        const crimeId: string | undefined = ctx.world.notes[`accusedOf:${d}`]?.[0];
        const c: StoryEvent | undefined = crimeId ? ctx.fact(crimeId) : undefined;
        if (!c) continue;
        const loot = Object.entries(ctx.world.objects).find(([, h]) => h === d)?.[0];
        if (ctx.has(judge, 'greedy') && (ctx.has(d, 'greedy') || ctx.has(d, 'deceitful')) && loot) {
          ctx.world.objects[loot] = judge;
          setFlag(ctx, d, 'accused', false);
          ctx.emit('bribed', judge, { target: d, data: { crime: true, secret: true, object: loot } });
          ctx.emit('acquitted', judge, { target: d });
          continue;
        }
        const witness = ctx.awake().find((w) => w !== d && ctx.has(w, 'honest') && knowsCulprit(ctx, w, c));
        if (witness) {
          ctx.emit('testified', witness, { target: c.actor, other: d });
          if (c.actor === d) convict(ctx, judge, d, c);
          else {
            setFlag(ctx, d, 'accused', false);
            ctx.emit('acquitted', judge, { target: d });
            if (ctx.present(c.actor) && c.actor !== judge) convict(ctx, judge, c.actor, c);
            else setFlag(ctx, c.actor, 'wanted', true);
          }
          continue;
        }
        convict(ctx, judge, d, c);
      }
    },

    /** The prison: visitors and prisoners talk through the bars. */
    prison(ctx) {
      const prisoners = ctx.awake().filter((x) => ctx.world.chars[x].flags.includes('imprisoned'));
      const visitors = ctx.awake().filter((x) => !prisoners.includes(x));
      for (const p of prisoners) {
        for (const v of visitors) {
          for (const f of ctx.world.chars[p].knows) ctx.learn(v, f);
          for (const f of ctx.world.chars[v].knows) ctx.learn(p, f);
          if (ctx.has(v, 'kind')) ctx.adjust(p, v, { aff: 1, trust: 1 });
          ctx.emit('prison_visit', v, { target: p });
        }
      }
    },
  },

  afterReactions: [
    // When the true culprit is jailed, those wrongly jailed for the same crime go free.
    (ctx) => {
      for (const x of ctx.everyone()) {
        const c = ctx.world.chars[x];
        if (!c.flags.includes('imprisoned')) continue;
        const crimeId = ctx.world.notes[`accusedOf:${x}`]?.[0];
        const cr = crimeId ? ctx.fact(crimeId) : undefined;
        if (!cr || cr.actor === x) continue;
        if (!ctx.world.chars[cr.actor]?.flags.includes('imprisoned')) continue;
        setFlag(ctx, x, 'imprisoned', false);
        ctx.feel(x, 'joy');
        ctx.emit('freed_innocent', x, { other: cr.actor, witnesses: ctx.witnessesFor(x) });
      }
    },
  ],
};

