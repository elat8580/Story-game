import type { StoryEvent } from '../engine/types';

/** Map a simulated event to a caption key + params (presentation layer only). */
export function captionOf(e: StoryEvent): { key: string; ids: Record<string, string> } {
  let key = `event.${e.type}`;
  if (e.type === 'fell_in_love' && e.data?.firstSight) key = 'event.fell_in_love_first';
  if (e.type === 'reconciled' && e.other) key = 'event.reconciled_mediated';
  if (e.type === 'crowned' && e.data?.rightful === false) key = 'event.crowned_false';
  if (e.type === 'accused' && e.data?.truthful) key = 'event.accused_truthful';
  if (e.type === 'cursed' && e.data?.mistaken) key = 'event.cursed_mistaken';
  if (e.type === 'named_culprit' && e.data?.truthful === false) key = 'event.named_culprit_false';
  if (e.type === 'deal_struck' && e.data?.wish) key = `event.deal_struck_${e.data.wish}`;
  if (e.type === 'met_other_self' && e.data?.change && e.data.change !== 'insight') key = `event.met_other_self_${e.data.change}`;
  if (e.type === 'curse_broken' && e.data?.how) key = `event.curse_broken_${e.data.how}`;
  if (e.type === 'fell_in_love' && e.data?.illusion) key = 'event.fell_in_love_illusion';
  if (e.type === 'devil_outwitted' && e.data?.how) key = `event.devil_outwitted_${e.data.how}`;
  if (e.type === 'contract_broken' && e.data?.clause) key = `event.contract_broken_${e.data.clause}`;
  if (e.type === 'heart_inverted' && e.data?.to) key = `event.heart_inverted_${e.data.to}`;
  const ids: Record<string, string> = { a: e.actor };
  if (e.target) ids.b = e.target;
  if (e.other) ids.c = e.other;
  return { key, ids };
}

/** Event types that are simulated but never captioned. */
export const QUIET_EVENTS = ['met', 'strolled', 'chatted', 'admired_view', 'embraced', 'too_bitter', 'empty_court', 'whispers', 'married_into_royalty', 'lie_doubted', 'studied_together', 'brewed', 'kissed', 'visited_graves', 'blessed_water', 'nobody_wished'];

export const visibleEvents = (evs: StoryEvent[]) => evs.filter((e) => !e.quiet);
