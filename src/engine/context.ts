import type { CharacterDef, ContentDB, Emotion, SceneDef, StoryEvent, Trait, WorldState } from './types';
import { addUnique, clamp, partnerOf, rel } from './world';

/**
 * Everything a rule handler may read or change while one panel is evaluated.
 * Rules only express *intent* through this API; bookkeeping (event ids,
 * witnesses, knowledge, history) is handled here so it is always consistent.
 */
export class PanelContext {
  /** Characters newly learning facts in this panel: charId -> fact ids. */
  readonly learned: Record<string, string[]> = {};
  /** Pairs meeting for the first time in this panel. */
  readonly firstMeet = new Set<string>();
  /** Scratch flags for handlers that must run at most once per panel. */
  readonly once = new Set<string>();
  /** Relations as they were when the panel began (before any rule ran). */
  readonly startRel: Record<string, Record<string, { aff: number; trust: number }>>;
  private seq = 0;
  /** The fact currently being reacted to: events emitted meanwhile are threaded to it. */
  cause?: string;
  /** Grimoire: this panel is a Dream — everything emitted is dreamt, not real. */
  dream = false;
  /** Grimoire: whisper and rumour tokens placed in this panel (already paid for). */
  whispers: string[] = [];

  constructor(
    readonly world: WorldState,
    readonly db: ContentDB,
    readonly panel: number,
    readonly scene: SceneDef,
    /** Present, living characters in slot order. */
    readonly actors: string[],
    readonly items: string[],
    /** Events emitted in this panel. */
    readonly events: StoryEvent[] = [],
    /** The world as it was before panel 1 (for time travel). */
    readonly origin?: WorldState,
  ) {
    this.startRel = Object.fromEntries(
      Object.values(world.chars).map((c) => [c.id, Object.fromEntries(Object.entries(c.rel).map(([k, r]) => [k, { aff: r.aff, trust: r.trust }]))]),
    );
  }

  def(id: string): CharacterDef {
    return this.db.characters[id];
  }

  has(id: string, t: Trait): boolean {
    if (t === 'brave' && this.world.chars[id]?.flags.includes('courageous')) return true;
    if (t === 'cowardly' && this.world.chars[id]?.flags.includes('courageous')) return false;
    return this.db.characters[id].traits.includes(t);
  }

  hasTag(tag: SceneDef['tags'][number]) {
    return this.scene.tags.includes(tag);
  }

  hasItem(item: string) {
    return this.items.includes(item);
  }

  /** Present characters who can take part (not under a sleeping or stone curse). */
  awake(): string[] {
    return this.actors.filter((a) => {
      const c = this.world.chars[a];
      return !c.curses.some((x) => x === 'eternal_sleep' || x === 'stone') && !c.flags.includes('asleep');
    });
  }

  /** All ordered pairs of distinct present, awake characters, deterministic order. */
  pairs(): [string, string][] {
    const act = this.awake();
    const out: [string, string][] = [];
    for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) out.push([act[i], act[j]]);
    return out;
  }

  rel(a: string, b: string) {
    return rel(this.world, a, b);
  }

  adjust(a: string, b: string, d: { aff?: number; trust?: number; jeal?: number }) {
    const r = rel(this.world, a, b);
    if (d.aff) r.aff = clamp(r.aff + d.aff, -5, 5);
    if (d.trust) r.trust = clamp(r.trust + d.trust, -5, 5);
    if (d.jeal) r.jeal = clamp(r.jeal + d.jeal, 0, 5);
  }

  feel(id: string, e: Emotion) {
    this.world.chars[id].emotion = e;
  }

  partner(id: string) {
    return partnerOf(this.world, id);
  }

  /** Record an event. Witnesses default to every character present. */
  emit(
    type: string,
    actor: string,
    opts: Partial<Pick<StoryEvent, 'target' | 'other' | 'data' | 'quiet' | 'witnesses'>> = {},
  ): StoryEvent {
    const ev: StoryEvent = {
      id: `${this.panel}.${this.seq++}`,
      type,
      panel: this.panel,
      actor,
      witnesses: opts.witnesses ?? [...this.actors],
      ...(opts.target !== undefined && { target: opts.target }),
      ...(opts.other !== undefined && { other: opts.other }),
      ...((opts.data !== undefined || this.scene.tags.includes('private') || this.world.notes.loops) && {
        data: {
          ...(this.scene.tags.includes('private') && { secret: true }),
          ...(this.world.notes.loops && { timeline: this.world.notes.loops.length }),
          ...(opts.data ?? {}),
        },
      }),
      ...(opts.quiet && { quiet: true }),
      ...(this.cause !== undefined && { cause: this.cause }),
    };
    if (this.dream) ev.data = { ...(ev.data ?? {}), dream: true };
    this.events.push(ev);
    this.world.events.push(ev);
    for (const p of [ev.actor, ev.target, ev.other]) {
      if (p && this.world.chars[p]) addUnique(this.world.chars[p].history, ev.id);
    }
    for (const w of ev.witnesses) this.learn(w, ev.id, 'saw');
    return ev;
  }

  /**
   * A character learns a fact (no-op if already known). Anything not seen with their own
   * eyes was told to them (gossip, letters, news, whispers): recorded in notes `told:<who>`.
   */
  learn(who: string, factId: string, how: 'saw' | 'told' = 'told') {
    const c = this.world.chars[who];
    if (!c || c.knows.includes(factId)) return;
    c.knows.push(factId);
    (this.learned[who] ??= []).push(factId);
    if (how === 'told') addUnique((this.world.notes[`told:${who}`] ??= []), factId);
  }

  present(id: string) {
    return this.actors.includes(id);
  }

  /** Witnesses for an event caused by a character who may be elsewhere (e.g. reacting to news). */
  witnessesFor(...ids: (string | undefined)[]): string[] {
    const involved = ids.filter((x): x is string => !!x && !!this.world.chars[x]);
    if (involved.every((x) => this.present(x))) return [...this.actors];
    return [...new Set([...this.actors, ...involved])];
  }

  /** All characters of the level (present or not), in cast order. */
  everyone(): string[] {
    return Object.keys(this.world.chars);
  }

  fact(id: string): StoryEvent | undefined {
    return this.world.events.find((e) => e.id === id);
  }
}
