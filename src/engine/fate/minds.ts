/**
 * The Page of Minds (Grimoire of Fate): what a character knows, how they know it,
 * what they believe, doubt, fear, want, hide, dreamt and remember from earlier tales.
 * Read-only: derived from the world, never stored.
 */
import type { Emotion, StoryEvent, WorldState } from '../types';
import { isMemorable } from './tokens';

/** What happens *to* a character's heart is not a secret they keep. */
const FEELINGS = new Set(['frightened', 'fled', 'alone', 'heartache', 'jealous', 'suspicious', 'too_shy', 'found_grandma_gone', 'visited_grandma']);

export type KnowledgeGrade = 'witnessed' | 'told' | 'doubted' | 'believed_lie' | 'echo';

export interface KnownFact {
  event: StoryEvent;
  grade: KnowledgeGrade;
}

export interface Mind {
  id: string;
  alive: boolean;
  ghost: boolean;
  emotion: Emotion;
  motivation: string;
  /** Facts, newest first. */
  knows: KnownFact[];
  /** Their own deeds done in private that others do not know. */
  hides: StoryEvent[];
  dreams: StoryEvent[];
  /** Strongest feelings towards others (|affection| + |trust|), at most 4. */
  feelings: { other: string; aff: number; trust: number; love: boolean }[];
  /** Characters they fear or hate. */
  fears: string[];
  flags: string[];
}

export function gradeOf(world: WorldState, who: string, e: StoryEvent): KnowledgeGrade | null {
  const c = world.chars[who];
  if (!c) return null;
  if (e.type === 'lie') return c.flags.includes(`believes:${e.id}`) ? 'believed_lie' : null;
  if (!c.knows.includes(e.id)) return null;
  if (world.notes[`doubts:${who}`]?.includes(e.id)) return 'doubted';
  if (world.notes[`told:${who}`]?.includes(e.id)) return 'told';
  if (e.panel < 0) return 'echo';
  return 'witnessed';
}

export function mindOf(world: WorldState, who: string): Mind {
  const c = world.chars[who];
  const knows: KnownFact[] = [];
  for (const e of [...world.events].reverse()) {
    if (!isMemorable(e) && e.type !== 'lie') continue;
    const grade = gradeOf(world, who, e);
    if (grade) knows.push({ event: e, grade });
  }
  const hides = world.events.filter(
    (e) =>
      e.actor === who &&
      e.data?.secret &&
      isMemorable(e) &&
      !FEELINGS.has(e.type) &&
      Object.values(world.chars).some((o) => o.id !== who && !o.knows.includes(e.id)),
  );
  const dreamIds = new Set(world.notes[`dreams:${who}`] ?? []);
  const feelings = Object.entries(c.rel)
    .filter(([o]) => world.chars[o])
    .map(([other, r]) => ({ other, aff: r.aff, trust: r.trust, love: r.love }))
    .filter((f) => f.aff || f.trust || f.love)
    .sort((a, b) => Math.abs(b.aff) + Math.abs(b.trust) + (b.love ? 5 : 0) - (Math.abs(a.aff) + Math.abs(a.trust) + (a.love ? 5 : 0)))
    .slice(0, 4);
  const fears = Object.entries(c.rel)
    .filter(([o, r]) => world.chars[o] && (r.aff <= -2 || (c.emotion === 'fear' && r.trust < 0)))
    .map(([o]) => o);
  return {
    id: who,
    alive: c.alive,
    ghost: c.ghost,
    emotion: c.emotion,
    motivation: c.motivation,
    knows,
    hides,
    dreams: (world.dreams ?? []).filter((e) => dreamIds.has(e.id)),
    feelings,
    fears,
    flags: c.flags,
  };
}
