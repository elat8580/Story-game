/** Labels for Whisper and Rumour cards (pure: the caller passes t and name). */
import { parseToken, tokenMatches } from '../../engine/fate/tokens';
import type { StoryEvent } from '../../engine/types';
import { captionOf } from '../../story/narrate';

type T = (key: string, params?: Record<string, string | number>) => string;

/** Label of a card; `events` (the story so far) supplies the full fact, e.g. who told a lie. */
export function tokenLabel(token: string, t: T, name: (id: string) => string, events: StoryEvent[] = []): string {
  const tk = parseToken(token);
  if (!tk) return token;
  if (tk.kind === 'rumour') {
    const key = `rumour.claim.${tk.type}`;
    const text = t(key, { a: name(tk.actor), b: tk.target ? name(tk.target) : '' });
    return text === key ? t('grimoire.rumour_generic', { a: name(tk.actor) }) : text;
  }
  const fact = [...events].reverse().find((e) => tokenMatches(tk, e));
  const c = captionOf(fact ?? { id: '', type: tk.type, panel: 0, actor: tk.actor, ...(tk.target && { target: tk.target }), witnesses: [] });
  const p: Record<string, string> = {};
  for (const [k, v] of Object.entries(c.ids)) p[k] = name(v);
  const text = t(c.key, p);
  return text === c.key ? `${name(tk.actor)} · ${tk.type}` : text;
}
