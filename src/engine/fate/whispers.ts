/**
 * Whispers and Rumours (Grimoire of Fate).
 *
 * Knowledge has three grades, kept apart on purpose:
 *  - witnessed: the character saw it (they are a witness of the event);
 *  - told:      somebody told them and they believe it (notes `told:<who>`);
 *  - doubted:   somebody told them, but they distrust the teller (notes `doubts:<who>`) —
 *               they know the words, yet do not react to them.
 * Lies (and Rumours, which are lies the Quill invents) are believed or not by the
 * existing rules of the secrets module (flags `believes:<fact>`).
 *
 * A Whisper needs a voice: someone present who knows the fact. The Quill makes them
 * speak; everyone else present hears it. Whom you bring together decides who learns what.
 */
import type { PanelContext } from '../context';
import type { RuleModule } from '../rules/core';
import { addUnique } from '../world';
import { isMemorable, parseToken, tokenMatches } from './tokens';

const DISTRUST = -2;

const knowsFact = (ctx: PanelContext, who: string, fid: string) => ctx.world.chars[who].knows.includes(fid) && !ctx.world.notes[`doubts:${who}`]?.includes(fid);

function whisper(ctx: PanelContext, token: string) {
  const t = parseToken(token)!;
  const fact = [...ctx.world.events].reverse().find((e) => e.panel < ctx.panel && isMemorable(e) && tokenMatches(t, e));
  const anyone = ctx.actors[0];
  if (!fact) {
    ctx.emit('whisper_lost', anyone, { data: { about: t.type } });
    return;
  }
  const teller = ctx.awake().find((x) => knowsFact(ctx, x, fact.id));
  if (!teller) {
    ctx.emit('whisper_unheard', anyone, { other: fact.actor, data: { about: fact.type } });
    return;
  }
  const prev = ctx.cause;
  ctx.cause = fact.id;
  ctx.emit('whisper_told', teller, { target: fact.actor, ...(fact.target && { other: fact.target }), data: { about: fact.type, fact: fact.id } });
  for (const listener of ctx.awake()) {
    if (listener === teller || ctx.world.chars[listener].knows.includes(fact.id)) continue;
    if (ctx.rel(listener, teller).trust <= DISTRUST) {
      addUnique((ctx.world.notes[`doubts:${listener}`] ??= []), fact.id);
      ctx.learn(listener, fact.id);
      ctx.emit('whisper_doubted', listener, { target: teller, data: { about: fact.type } });
    } else {
      addUnique((ctx.world.notes[`told:${listener}`] ??= []), fact.id);
      ctx.learn(listener, fact.id);
    }
  }
  ctx.cause = prev;
}

function rumour(ctx: PanelContext, token: string) {
  const t = parseToken(token)!;
  const teller = ctx.awake().find((x) => x !== t.actor && !ctx.has(x, 'wise'));
  if (!teller || !ctx.world.chars[t.actor]) {
    ctx.emit('rumour_unheard', ctx.actors[0], { data: { claim: t.type } });
    return;
  }
  // A rumour is a lie the Quill puts in an unwitting mouth: the existing lie rules decide who believes it.
  ctx.emit('lie', teller, { target: t.actor, ...(t.target && { other: t.target }), data: { lie: true, rumour: true, claim: t.type } });
}

export const whispers: RuleModule = {
  beforeScene: [
    (ctx) => {
      for (const token of ctx.whispers) (token.startsWith('whisper:') ? whisper : rumour)(ctx, token);
    },
  ],
};
