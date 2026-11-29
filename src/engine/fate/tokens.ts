/**
 * Grimoire of Fate — Whisper and Rumour cards.
 *
 * A card sits in a panel slot like an item. It is a plain string so boards stay
 * serialisable and deterministic:
 *   whisper:<type>:<actor>:<target>   — a real fact of this story (or an Echo) retold
 *   rumour:<type>:<actor>:<target>    — an invented accusation (costs one drop of ink)
 */
import type { RumourDef, StoryEvent } from '../types';

export type FateToken = { kind: 'whisper' | 'rumour'; type: string; actor: string; target?: string };

export const isFateToken = (s: string | null | undefined): s is string => !!s && (s.startsWith('whisper:') || s.startsWith('rumour:'));

export function parseToken(s: string): FateToken | null {
  const [kind, type, actor, target] = s.split(':');
  if ((kind !== 'whisper' && kind !== 'rumour') || !type || !actor) return null;
  return { kind, type, actor, ...(target ? { target } : {}) };
}

export function formatToken(t: FateToken): string {
  return `${t.kind}:${t.type}:${t.actor}:${t.target ?? ''}`;
}

export const whisperOf = (e: Pick<StoryEvent, 'type' | 'actor' | 'target'>) => formatToken({ kind: 'whisper', type: e.type, actor: e.actor, target: e.target });
export const rumourOf = (r: RumourDef) => formatToken({ kind: 'rumour', type: r.type, actor: r.actor, target: r.target });

/** Event types that are bookkeeping, not memories worth whispering. */
const NOT_MEMORABLE = new Set(['met', 'whisper_told', 'whispered', 'whisper_lost', 'whisper_unheard', 'whisper_doubted', 'rumour_unheard', 'gossip_spread', 'news_spread', 'lie', 'lie_doubted', 'woke_from_dream', 'danger']);

/** Can this event become a Whisper card? */
export const isMemorable = (e: StoryEvent) => !e.quiet && !e.data?.erased && !e.data?.dream && !NOT_MEMORABLE.has(e.type);

/** Does the token refer to this fact? */
export const tokenMatches = (t: FateToken, e: StoryEvent) => e.type === t.type && e.actor === t.actor && (e.target ?? undefined) === (t.target ?? undefined);
