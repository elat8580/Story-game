/**
 * Twisted Tales — core data model.
 *
 * Everything in this file is plain, serialisable data. The engine never
 * touches the DOM, audio or randomness, so the same board always produces
 * the same story (see docs/ARCHITECTURE.md, "Determinism").
 */

// ---------------------------------------------------------------------------
// Static content definitions (authored data)
// ---------------------------------------------------------------------------

export type Emotion =
  | 'neutral'
  | 'joy'
  | 'sadness'
  | 'love'
  | 'hatred'
  | 'fear'
  | 'jealousy'
  | 'surprise'
  | 'guilt'
  | 'regret'
  | 'anger';

export type Trait =
  | 'romantic'
  | 'shy'
  | 'independent'
  | 'ambitious'
  | 'proud'
  | 'kind'
  | 'manipulative'
  | 'naive'
  | 'brave'
  | 'loyal'
  | 'cowardly'
  | 'greedy'
  | 'jealous'
  | 'wise'
  | 'curious'
  | 'deceitful'
  | 'honest'
  | 'vengeful'
  | 'charming'
  | 'magical'
  | 'immortal'
  | 'undead'
  | 'beastly'
  | 'holy'
  | 'lonely'
  | 'clumsy'
  | 'meta';

/**
 * How a character falls in love.
 * - instant: can fall in love on first meeting in a romantic setting.
 * - slow: needs trust >= 2 towards the other person first.
 * - status: only falls for someone of noble rank or higher.
 * - never: does not fall in love (without supernatural help).
 */
export type LoveStyle = 'instant' | 'slow' | 'status' | 'never';

export type SocialRole =
  | 'peasant'
  | 'commoner'
  | 'servant'
  | 'knight'
  | 'noble'
  | 'royal'
  | 'monarch'
  | 'official'
  | 'outcast'
  | 'creature'
  | 'cosmic';

export type Species =
  | 'human'
  | 'ghost'
  | 'vampire'
  | 'werewolf'
  | 'dragon'
  | 'demon'
  | 'angel'
  | 'death'
  | 'beast'
  | 'timekeeper'
  | 'meta';

export type Headwear =
  | 'none'
  | 'crown'
  | 'tiara'
  | 'helmet'
  | 'hood'
  | 'witchhat'
  | 'horns'
  | 'halo'
  | 'tophat'
  | 'cap'
  | 'flower'
  | 'deerstalker'
  | 'wig';

export type HairStyle = 'short' | 'long' | 'bun' | 'wild' | 'bald' | 'braid' | 'slick' | 'curly';
export type Outfit = 'tunic' | 'gown' | 'armor' | 'robe' | 'coat' | 'cloak' | 'dress' | 'suit' | 'rags';
export type Accessory =
  | 'none'
  | 'monocle'
  | 'cape'
  | 'sword'
  | 'staff'
  | 'scythe'
  | 'wings'
  | 'tail'
  | 'book'
  | 'glasses'
  | 'pipe'
  | 'hourglass'
  | 'quill'
  | 'gavel'
  | 'tray'
  | 'fangs';

/** Parameters for the procedural vector portrait renderer. */
export interface PortraitSpec {
  skin: string;
  hair: { style: HairStyle; color: string };
  outfit: { style: Outfit; color: string; accent: string };
  headwear: Headwear;
  accessory: Accessory;
  /** Silhouette width/height multipliers make characters recognisable at a glance. */
  build: 'slim' | 'regular' | 'broad' | 'small' | 'tall';
  /** Optional non-human head shape. */
  head?: 'human' | 'skull' | 'wolf' | 'dragon' | 'beast' | 'mask';
  eyes?: string;
  translucent?: boolean;
}

export interface CharacterDef {
  id: string;
  traits: Trait[];
  role: SocialRole;
  species: Species;
  loveStyle: LoveStyle;
  /** Default motivation key (localised under motive.<key>). */
  motivation: string;
  /** Office that gives special powers in justice scenes. */
  office?: 'judge' | 'detective';
  portrait: PortraitSpec;
}

export type SceneTag =
  | 'romantic'
  | 'confession'
  | 'social'
  | 'gossip'
  | 'danger'
  | 'promise'
  | 'ceremony'
  | 'conflict'
  | 'peace'
  | 'proposal'
  | 'separation'
  | 'calm'
  | 'private'
  | 'public'
  | 'royal'
  | 'magic'
  | 'death'
  | 'holy'
  | 'monster'
  | 'justice'
  | 'time'
  | 'infernal'
  | 'day';

export interface SceneDef {
  id: string;
  /** Key of the rule handler in engine/rules.ts — scenes are data, rules are code. */
  rule: string;
  tags: SceneTag[];
  /** Visual palette for the backdrop renderer. */
  palette: { sky: string; ground: string; accent: string };
}

export interface ItemDef {
  id: string;
  /** Key of the item handler in engine/rules.ts. */
  rule: string;
}

// ---------------------------------------------------------------------------
// Board (player input)
// ---------------------------------------------------------------------------

export interface Panel {
  scene: string | null;
  /** Characters and items placed into the panel, in slot order. Grimoire tokens: `whisper:…`, `rumour:…`. */
  slots: (string | null)[];
  /** Grimoire of Fate: the panel is a Dream (costs one drop of ink). The world wakes unchanged; dreamers remember. */
  dream?: boolean;
}

export type Board = Panel[];

// ---------------------------------------------------------------------------
// World state (simulation output)
// ---------------------------------------------------------------------------

export interface Relation {
  /** -5 (hatred) .. 5 (adoration) */
  aff: number;
  /** -5 .. 5 */
  trust: number;
  /** 0 .. 5 */
  jeal: number;
  /** One-sided romantic feeling. */
  love: boolean;
}

export type FamilyRelation = 'parent' | 'child' | 'sibling' | 'spouse' | 'cousin';

export interface CharState {
  id: string;
  alive: boolean;
  ghost: boolean;
  emotion: Emotion;
  flags: string[];
  rel: Record<string, Relation>;
  /** Fact ids (event ids) this character knows about. */
  knows: string[];
  family: Record<string, FamilyRelation>;
  role: SocialRole;
  motivation: string;
  effects: string[];
  curses: string[];
  identity: { real: string; shown: string };
  /** Event ids this character took part in. */
  history: string[];
  timeline: string;
  /** Characters already met. */
  met: string[];
}

export type RomanceStatus = 'together' | 'engaged' | 'married' | 'broken';
export type FriendshipStatus = 'friends' | 'broken';

export interface RomanceBond {
  a: string;
  b: string;
  status: RomanceStatus;
}

export interface FriendBond {
  a: string;
  b: string;
  status: FriendshipStatus;
}

export interface Promise {
  id: string;
  from: string;
  to: string;
  kind: 'stand_by';
  broken: boolean;
  panel: number;
}

export interface StoryEvent {
  /** `${panel}.${seq}` — stable, deterministic. */
  id: string;
  type: string;
  panel: number;
  actor: string;
  target?: string;
  /** Third party involved (rescuer, rival, mediator …). */
  other?: string;
  data?: Record<string, string | number | boolean>;
  witnesses: string[];
  /** Hidden events are simulated but not shown as captions. */
  quiet?: boolean;
  /** Id of the fact that caused this event (the thread of fate), when known. */
  cause?: string;
}

/**
 * A pact with a demon. The wish is granted at once; the clause ("fine print")
 * must be kept forever — breaking it revokes the wish, and the soul stays forfeit.
 */
export type ContractClause = 'holy_ground' | 'secret' | 'no_mercy' | 'no_love' | 'no_mirror';
export type ContractStatus = 'active' | 'broken' | 'void' | 'outwitted' | 'collected';

export interface Contract {
  id: string;
  signer: string;
  devil: string;
  wish: string;
  /** Who the wish was about (the revived, the beloved, the cursed foe…). */
  beneficiary?: string;
  clause: ContractClause | null;
  /** Event id of the signing (knowledge of it can breach a 'secret' clause). */
  fact: string;
  panel: number;
  status: ContractStatus;
}

export interface WorldState {
  chars: Record<string, CharState>;
  /** Pacts with demons, in signing order. */
  contracts: Contract[];
  romances: Record<string, RomanceBond>;
  friendships: Record<string, FriendBond>;
  promises: Promise[];
  events: StoryEvent[];
  /** Who sits on the throne (null = empty throne). */
  ruler: string | null;
  /** Unique objects (crown, jewel, letter…) -> current holder (null = lost / nobody). */
  objects: Record<string, string | null>;
  /** Free-form engine memory (letter contents, lie believers, loop counters…). */
  notes: Record<string, string[]>;
  /** Grimoire: dreamt events — kept apart from what really happened (dreamers remember them in notes `dreams:<id>`). */
  dreams?: StoryEvent[];
}

// ---------------------------------------------------------------------------
// Levels and win conditions
// ---------------------------------------------------------------------------

/** A reference to a character: either a literal id or a `$variable`. */
export type Ref = string;

export interface EventPattern {
  type: string | string[];
  actor?: Ref;
  target?: Ref;
  other?: Ref;
  data?: Record<string, string | number | boolean>;
  /** Actor and target are these two, in either order. */
  between?: [Ref, Ref];
  /** Restrict to the last non-empty panel of the story. */
  inLastPanel?: boolean;
  /** Grimoire: only events of this tale (not Echoes or pre-story events). */
  inThisTale?: boolean;
}

interface CondBase {
  /** Localisation key of a hint shown when this clause is the first one failing. */
  hint?: string;
}

export type Condition = CondBase &
  (
    | { all: Condition[] }
    | { any: Condition[] }
    | { not: Condition }
    | { exists: { vars: string[]; where: Condition } }
    | { romance: { a: Ref; b: Ref; status: RomanceStatus[] } }
    | { friends: { a: Ref; b: Ref } }
    | { loves: { a: Ref; b: Ref } }
    | { emotion: { who: Ref; is: Emotion[] } }
    | { alive: { who: Ref; is: boolean; initial?: boolean } }
    | { flag: { who: Ref; flag: string; initial?: boolean } }
    | { initialRel: { a: Ref; b: Ref; maxAff?: number; minAff?: number } }
    | { initialRomance: { a: Ref; b: Ref; status: RomanceStatus[] } }
    | { role: { who: Ref; is: SocialRole[]; initial?: boolean } }
    | { ruler: { is: Ref | null } }
    | { holds: { who: Ref | null; object: string } }
    | { cursed: { who: Ref; curse?: string; is: boolean } }
    | { ghost: { who: Ref; is: boolean } }
    | { knows: { who: Ref; event: EventPattern } }
    | { count: { event: EventPattern; min?: number; max?: number; distinct?: 'actor' | 'target' | 'type' } }
    | { satisfied: { who: Ref; is: boolean } }
    | { event: EventPattern }
    | { before: [EventPattern, EventPattern] }
    | { promise: { from?: Ref; to?: Ref; broken: boolean } }
    /** Every listed character (default: whole cast) satisfies `where` with the variable bound. */
    | { every: { vars: [string]; of?: string[]; where: Condition } }
    /** How many characters (default: whole cast) satisfy `where`. */
    | { countWhere: { vars: [string]; of?: string[]; where: Condition; min?: number; max?: number } }
    | { roleChanged: { who: Ref; is: boolean } }
    | { contract: { signer?: Ref; devil?: Ref; wish?: string[]; status?: ContractStatus[] } }
    | { swapped: { who: Ref; is: boolean } }
    /** Current feelings of a towards b. */
    | { rel: { a: Ref; b: Ref; minAff?: number; maxAff?: number; minTrust?: number; maxTrust?: number } }
    | { same: { a: Ref; b: Ref } }
    /** Grimoire: the canon ending an earlier tale of the cycle ended with (an Echo). */
    | { echo: { tale: string; ending: string[] } }
    /** Grimoire: what a character believes about a fact (saw it, was told and believes it, doubts it, believes a lie). */
    | { belief: { who: Ref; event: EventPattern; is: ('witnessed' | 'told' | 'doubted' | 'believed_lie')[] } }
    /** Grimoire: the character remembers a dream matching the pattern. */
    | { dreamt: { who: Ref; event: EventPattern } }
  );

/**
 * Board-level rules of a challenge (Achievement Mode). They are checked in
 * addition to the win condition and shown to the player as explicit rules.
 */
export type Constraint =
  | { kind: 'maxCast'; n: number }
  | { kind: 'minCast'; n: number }
  | { kind: 'uniqueScenes' }
  | { kind: 'allPanels' }
  | { kind: 'forbidEvents'; types: string[]; key: string }
  | { kind: 'firstScene'; scenes: string[] }
  | { kind: 'lastScene'; scenes: string[] }
  | { kind: 'maxItems'; n: number }
  | { kind: 'soloPanels' }
  | { kind: 'everyCharacterOnce' };

export interface InitialSetup {
  ruler?: string | null;
  objects?: Record<string, string | null>;
  roles?: { who: string; role: SocialRole }[];
  dead?: string[];
  /** Dead characters who linger as ghosts (their unfinished business goes in notes `business:<id>`). */
  ghosts?: string[];
  curses?: { who: string; curse: string }[];
  identities?: { who: string; shown: string }[];
  knows?: { who: string; fact: string }[];
  /** Pre-story events (panel -1), known by the listed characters. */
  events?: { type: string; actor: string; target?: string; other?: string; data?: Record<string, string | number | boolean>; knownBy: string[] }[];
  notes?: Record<string, string[]>;
  relations?: { a: string; b: string; aff?: number; trust?: number; jeal?: number; love?: boolean; mutual?: boolean }[];
  flags?: { who: string; flag: string }[];
  emotions?: { who: string; emotion: Emotion }[];
  romances?: RomanceBond[];
  friendships?: FriendBond[];
  family?: { a: string; b: string; rel: FamilyRelation }[];
  /** Grimoire: dreams remembered from an earlier tale (kept apart from real events, like any dream). */
  dreams?: { type: string; actor: string; target?: string; other?: string; data?: Record<string, string | number | boolean>; rememberedBy: string[] }[];
  /** Grimoire: motivations that changed in an earlier tale. */
  motivations?: { who: string; motivation: string }[];
  /** Pacts signed before the story begins (the soul is already sold). */
  contracts?: { signer: string; devil: string; wish: string; beneficiary?: string; clause: ContractClause | null }[];
}

/** What it takes to use a path (checked against the characters present in the panel). */
export type RouteNeed = { kind: 'knowsWay' } | { kind: 'guide' } | { kind: 'tracker' };

/** Directed path (a → b); add the reverse explicitly if it is different. */
export interface MapEdge {
  a: string;
  b: string;
  needs?: RouteNeed;
  /** Where the group ends up instead when nobody meets the need (e.g. lost in the thicket). */
  otherwise?: string;
}

/** Grimoire: places and paths of a tale. Present = the scene card is a destination, not the place. */
export interface StoryMap {
  /** Where characters without a known position are. */
  start: string;
  nodes: string[];
  /** Edges are directed; `{a,b}` without a different `{b,a}` entry is used both ways. */
  edges: MapEdge[];
  flee?: { from: string[]; to: string; needs?: RouteNeed; otherwise?: string }[];
  /** Starting positions that override the start and carried positions. */
  positions?: Record<string, string>;
}

export type LevelMode = 'story' | 'devil' | 'achievement' | 'grimoire';

/** Grimoire of Fate: three kinds of ending, none of them "the right one". */
export type EndingTier = 'bright' | 'bitter' | 'twisted';

export interface EndingDef {
  /** Stable id (saved in the canon). Localised under level.<levelId>.ending.<id>. */
  id: string;
  tier: EndingTier;
  win: Condition;
}

/** A rumour the player may invent (costs ink): `actor` is accused of `type` against `target`. */
export interface RumourDef {
  type: string;
  actor: string;
  target?: string;
}

/** Which parts of the final world of the previous tale flow into this one. */
export interface EchoSpec {
  /** Tale whose canon ending feeds this one. */
  from: string;
  /** Characters whose state carries over (default: everyone in both casts). */
  chars?: string[];
  /** World notes that carry over (e.g. `grandma`). */
  notes?: string[];
  /** What the canon did to a character's heart: the motivation changes when the condition held at the end of the previous tale. */
  motivations?: { who: string; motivation: string; when: Condition }[];
}

export interface LevelDef {
  id: string;
  mode: LevelMode;
  chapter: number;
  /** 1-based position inside the chapter. */
  index: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  panels: number;
  /** Max characters + items per panel. */
  slotsPerPanel: number;
  cast: string[];
  scenes: string[];
  items: string[];
  initial?: InitialSetup;
  win: Condition;
  /** Extra board-level rules (Achievement Mode). */
  constraints?: Constraint[];
  /** Fewest panels needed — earns the "Economy" seal. */
  parPanels: number;
  /** Verified solutions (all must pass in tests and in the validator). */
  solutions: Board[];
  /** Boards that look plausible but must NOT win (guards against over-permissive rules). */
  counterexamples: Board[];
  /** Localisation keys are derived from the id: level.<id>.title / .goal / .hint1 / .hint2 */
  /** Editor-made levels carry their own texts and are not part of the campaign. */
  custom?: boolean;
  /** The free-play Sandbox: no goal, never "won", not part of any campaign. */
  sandbox?: boolean;
  texts?: Record<string, LevelTexts>;
  /** Grimoire: drops of ink for Dreams and Rumours (default 0 = none). */
  ink?: number;
  /** Grimoire: alternative endings; `win` must equal "any ending reached". */
  endings?: EndingDef[];
  /** Grimoire: reference stories per ending id, per canon path of earlier tales ("" = no earlier tale). */
  endingSolutions?: Record<string, Board[]>;
  /** Grimoire: rumours the player may invent. */
  rumours?: RumourDef[];
  /** Grimoire: memories and relations flowing in from the previous tale. */
  echo?: EchoSpec;
  /** Grimoire: places and paths — the story decides where each panel happens. */
  map?: StoryMap;
}

export interface LevelTexts {
  title: string;
  goal: string;
  hint1: string;
  hint2: string;
}

export interface ContentDB {
  characters: Record<string, CharacterDef>;
  scenes: Record<string, SceneDef>;
  items: Record<string, ItemDef>;
}

export interface SimulationResult {
  /** The board that was simulated (constraints are checked against it). */
  board: Board;
  /** Snapshot after each panel (index aligned with board; skipped panels repeat the previous state). */
  snapshots: WorldState[];
  initial: WorldState;
  final: WorldState;
  /** Events grouped by panel index. */
  panelEvents: StoryEvent[][];
  /** Index of the last panel that contributed to the story, or -1. */
  lastPanel: number;
  /** Panels that were skipped and why (e.g. no scene). */
  skipped: { panel: number; reason: 'empty' | 'no_scene' | 'no_actors' }[];
  /** Incremental simulation: index of the first panel that had to be simulated again. */
  recomputedFrom?: number;
  /** Grimoire: where each panel really happened (null = skipped), when the level has a map. */
  locations?: (string | null)[];
  /** Grimoire: ink available / spent, dreaming panels and tokens that could not be paid for. */
  ink?: { total: number; spent: number; dreams: number[]; unpaid: { panel: number; token: string }[] };
}
