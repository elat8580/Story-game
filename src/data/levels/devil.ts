import type { Condition, LevelDef } from '../../engine/types';
import { P } from './chapter1';

/**
 * Devil Mode — 30 levels in five acts. Unlocked after Story chapter 5.
 *
 * New mechanics (engine/rules/devil.ts): pacts with fine print and their
 * breach, outwitting the devil (wise readers, soulless signers), the devil's
 * gift (temptation + stone heart), Lilith turning hearts inside out, visions
 * in the Hall of Illusions, stolen identities, infernal curses that only a
 * blessing lifts, Lucifer spilling secrets in public, holy water, and the
 * devil's own downfall (love → powerless → hell freezes → regret).
 */
const D = (l: Omit<LevelDef, 'mode'>): LevelDef => ({ mode: 'devil', ...l });
const ACTIVE = ['together', 'engaged', 'married'] as const;
const couple = (a: string, b: string, hint?: string): Condition => ({ romance: { a, b, status: [...ACTIVE] }, ...(hint && { hint }) });
const hates = (a: string, b: string): Condition => ({ rel: { a, b, maxAff: -2 } });

export const DEVIL_LEVELS: LevelDef[] = [
  // ───────────────────────── Act I · Temptation ─────────────────────────
  D({
    id: 'D01', chapter: 1, index: 1, difficulty: 2, panels: 5, slotsPerPanel: 3,
    cast: ['oliver', 'rose', 'adrian', 'lucifer', 'gabriel', 'eleanor'],
    scenes: ['village', 'ball', 'balcony', 'devil_contract', 'garden', 'magic_mirror', 'argument'],
    items: [],
    initial: { relations: [{ a: 'oliver', b: 'rose', aff: 2, love: true }] },
    win: {
      all: [
        { contract: { signer: 'oliver', wish: ['love'], status: ['active'] }, hint: 'hint.d.pact_for_love' },
        couple('oliver', 'rose', 'hint.d.pact_then_confess'),
      ],
    },
    parPanels: 3,
    solutions: [
      [P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer'), P('balcony', 'oliver', 'rose')],
      [P('ball', 'adrian', 'rose', 'oliver'), P('devil_contract', 'lucifer', 'oliver'), P('balcony', 'rose', 'oliver')],
      [P('argument', 'oliver', 'eleanor'), P('devil_contract', 'oliver', 'lucifer'), P('balcony', 'oliver', 'rose')],
    ],
    counterexamples: [
      [P('devil_contract', 'oliver', 'lucifer'), P('balcony', 'oliver', 'rose')],
      [P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer', 'gabriel'), P('balcony', 'oliver', 'rose')],
      [P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer'), P('balcony', 'oliver', 'rose'), P('magic_mirror', 'oliver', 'rose')],
      [P('village', 'oliver'), P('devil_contract', 'oliver', 'lucifer', 'eleanor'), P('balcony', 'oliver', 'rose')],
      [P('balcony', 'oliver', 'rose'), P('devil_contract', 'oliver', 'lucifer'), P('balcony', 'oliver', 'rose')],
    ],
  }),
  D({
    id: 'D02', chapter: 1, index: 2, difficulty: 2, panels: 5, slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'lucifer', 'gabriel', 'grim', 'cedric'],
    scenes: ['village', 'funeral', 'cemetery', 'devil_contract', 'church', 'afterlife_gate', 'wedding'],
    items: [],
    initial: {
      dead: ['rose'],
      romances: [{ a: 'adrian', b: 'rose', status: 'engaged' }],
      relations: [{ a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true, mutual: true }],
    },
    win: {
      all: [
        { contract: { signer: 'adrian', wish: ['revive'] }, hint: 'hint.d.buy_back' },
        { event: { type: 'taken_back', target: 'rose' }, hint: 'hint.d.fine_print_holy' },
      ],
    },
    parPanels: 3,
    solutions: [
      [P('funeral', 'adrian', 'rose'), P('devil_contract', 'adrian', 'lucifer'), P('church', 'adrian')],
      [P('cemetery', 'rose', 'adrian'), P('devil_contract', 'lucifer', 'adrian'), P('church', 'adrian', 'gabriel')],
      [P('funeral', 'rose', 'adrian', 'cedric'), P('devil_contract', 'adrian', 'lucifer'), P('church', 'adrian', 'rose')],
    ],
    counterexamples: [
      [P('devil_contract', 'adrian', 'lucifer'), P('church', 'adrian')],
      [P('funeral', 'adrian', 'rose'), P('devil_contract', 'adrian', 'lucifer', 'gabriel'), P('church', 'adrian')],
      [P('funeral', 'adrian', 'rose'), P('afterlife_gate', 'adrian', 'rose'), P('church', 'adrian')],
      [P('funeral', 'adrian', 'rose'), P('devil_contract', 'adrian', 'lucifer'), P('wedding', 'adrian', 'rose')],
    ],
  }),
  D({
    id: 'D03', chapter: 1, index: 3, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['felix', 'aurora', 'rose', 'lucifer', 'roland', 'eleanor'],
    scenes: ['argument', 'devil_contract', 'ball', 'garden', 'throne_room', 'village', 'tavern'],
    items: [],
    initial: {
      ruler: 'felix',
      roles: [{ who: 'felix', role: 'monarch' }],
      flags: [{ who: 'felix', flag: 'usurper' }],
      objects: { crown: 'felix', jewel: 'aurora' },
      relations: [{ a: 'roland', b: 'aurora', aff: 2, trust: 2 }],
    },
    win: {
      all: [
        { contract: { signer: 'felix', wish: ['riches'], status: ['broken'] }, hint: 'hint.d.greedy_pact' },
        { not: { holds: { who: 'felix', object: 'crown' } } },
      ],
    },
    parPanels: 3,
    solutions: [
      [P('argument', 'felix', 'roland'), P('devil_contract', 'felix', 'lucifer'), P('ball', 'felix', 'rose')],
      [P('argument', 'felix', 'aurora'), P('devil_contract', 'lucifer', 'felix'), P('ball', 'rose', 'felix')],
      [P('argument', 'eleanor', 'felix'), P('devil_contract', 'felix', 'lucifer'), P('garden', 'rose', 'felix')],
    ],
    counterexamples: [
      [P('ball', 'felix', 'rose'), P('argument', 'felix', 'roland'), P('devil_contract', 'felix', 'lucifer')],
      [P('argument', 'felix', 'roland'), P('devil_contract', 'felix', 'lucifer', 'eleanor'), P('ball', 'felix', 'rose')],
      [P('argument', 'felix', 'roland'), P('devil_contract', 'felix', 'lucifer'), P('throne_room', 'felix', 'aurora', 'roland')],
    ],
  }),
  D({
    id: 'D04', chapter: 1, index: 4, difficulty: 4, panels: 7, slotsPerPanel: 3,
    cast: ['beast', 'eleanor', 'lucifer', 'gabriel', 'rose', 'oliver'],
    scenes: ['village', 'argument', 'devil_contract', 'magic_mirror', 'garden', 'ball', 'church'],
    items: [],
    win: {
      all: [
        { contract: { signer: 'beast', wish: ['comfort'], status: ['broken'] }, hint: 'hint.d.false_happiness' },
        { exists: { vars: ['y'], where: couple('beast', '$y') }, hint: 'hint.d.real_love_after' },
      ],
    },
    parPanels: 5,
    solutions: [
      [P('village', 'beast'), P('devil_contract', 'beast', 'lucifer'), P('magic_mirror', 'beast'), P('village', 'beast', 'eleanor'), P('garden', 'beast', 'eleanor')],
      [P('argument', 'beast', 'oliver'), P('devil_contract', 'lucifer', 'beast'), P('magic_mirror', 'beast', 'eleanor'), P('garden', 'beast', 'eleanor'), P('garden', 'eleanor', 'beast')],
      [P('village', 'beast'), P('devil_contract', 'beast', 'lucifer'), P('village', 'beast', 'eleanor'), P('magic_mirror', 'beast', 'eleanor'), P('garden', 'beast', 'eleanor')],
    ],
    counterexamples: [
      [P('village', 'beast'), P('devil_contract', 'beast', 'lucifer', 'eleanor'), P('magic_mirror', 'beast'), P('village', 'beast', 'eleanor'), P('garden', 'beast', 'eleanor')],
      [P('village', 'beast'), P('devil_contract', 'beast', 'lucifer'), P('village', 'beast', 'eleanor'), P('garden', 'beast', 'eleanor')],
      [P('magic_mirror', 'beast'), P('village', 'beast'), P('devil_contract', 'beast', 'lucifer'), P('village', 'beast', 'eleanor'), P('garden', 'beast', 'eleanor')],
    ],
  }),
  D({
    id: 'D05', chapter: 1, index: 5, difficulty: 2, panels: 4, slotsPerPanel: 2,
    cast: ['lucian', 'aurora', 'rose', 'felix', 'lucifer', 'eleanor'],
    scenes: ['ball', 'garden', 'village', 'balcony', 'library'],
    items: ['devils_gift'],
    win: {
      all: [
        { loves: { a: 'aurora', b: 'lucian' }, hint: 'hint.d.gift_love' },
        { cursed: { who: 'lucian', curse: 'stone_heart', is: true }, hint: 'hint.d.gift_opener' },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('ball', 'lucian', 'aurora'), P('village', 'lucian', 'devils_gift')],
      [P('garden', 'aurora', 'lucian'), P('library', 'lucian', 'devils_gift')],
      [P('ball', 'lucian', 'aurora'), P('village', 'rose', 'devils_gift'), P('garden', 'lucian', 'devils_gift')],
    ],
    counterexamples: [
      [P('village', 'lucian', 'devils_gift')],
      [P('ball', 'lucian', 'aurora'), P('village', 'felix', 'devils_gift')],
      [P('village', 'lucian', 'devils_gift'), P('ball', 'lucian', 'aurora')],
      [P('ball', 'lucian', 'aurora'), P('village', 'rose', 'devils_gift')],
    ],
  }),
  D({
    id: 'D06', chapter: 1, index: 6, difficulty: 2, panels: 4, slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'lilith', 'gabriel', 'victor'],
    scenes: ['bridge', 'village', 'ball', 'church', 'garden'],
    items: [],
    initial: {
      romances: [{ a: 'adrian', b: 'rose', status: 'together' }],
      relations: [{ a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true, mutual: true }],
    },
    win: {
      all: [
        { promise: { broken: true }, hint: 'hint.d.oath_first' },
        { event: { type: 'heart_inverted' }, hint: 'hint.d.lilith_twists' },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('bridge', 'adrian', 'rose'), P('village', 'adrian', 'rose', 'lilith')],
      [P('bridge', 'rose', 'adrian'), P('garden', 'lilith', 'rose', 'adrian')],
      [P('bridge', 'adrian', 'rose', 'victor'), P('ball', 'adrian', 'lilith', 'rose')],
    ],
    counterexamples: [
      [P('village', 'adrian', 'rose', 'lilith')],
      [P('bridge', 'adrian', 'rose'), P('village', 'adrian', 'rose', 'gabriel')],
      [P('bridge', 'adrian', 'rose', 'lilith')],
    ],
  }),

  // ───────────────────────── Act II · Chaos ─────────────────────────
  D({
    id: 'D07', chapter: 2, index: 1, difficulty: 3, panels: 6, slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'victor', 'oliver', 'lilith'],
    scenes: ['argument', 'ball', 'village', 'tavern', 'reconciliation'],
    items: [],
    initial: {
      romances: [{ a: 'adrian', b: 'rose', status: 'together' }],
      friendships: [{ a: 'victor', b: 'oliver', status: 'friends' }],
      relations: [
        { a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true, mutual: true },
        { a: 'victor', b: 'oliver', aff: 3, trust: 2, mutual: true },
      ],
    },
    win: {
      every: {
        vars: ['x'],
        of: ['adrian', 'rose', 'victor', 'oliver'],
        where: { every: { vars: ['y'], of: ['adrian', 'rose', 'victor', 'oliver'], where: { any: [{ same: { a: '$x', b: '$y' } }, hates('$x', '$y')] } } },
      },
      hint: 'hint.d.everyone_hates',
    },
    parPanels: 4,
    solutions: [
      [P('village', 'adrian', 'rose', 'lilith'), P('village', 'victor', 'oliver', 'lilith'), P('argument', 'adrian', 'victor', 'oliver'), P('argument', 'rose', 'victor', 'oliver')],
      [P('ball', 'adrian', 'rose', 'lilith'), P('tavern', 'victor', 'oliver', 'lilith'), P('argument', 'adrian', 'victor', 'oliver'), P('argument', 'rose', 'victor', 'oliver')],
      [P('village', 'adrian', 'rose', 'lilith'), P('argument', 'victor', 'oliver', 'adrian'), P('argument', 'victor', 'oliver', 'rose'), P('argument', 'victor', 'oliver', 'adrian')],
    ],
    counterexamples: [
      [P('argument', 'adrian', 'victor', 'oliver'), P('argument', 'rose', 'victor', 'oliver')],
      [P('argument', 'adrian', 'victor', 'oliver'), P('argument', 'rose', 'victor', 'oliver'), P('ball', 'adrian', 'rose', 'lilith'), P('tavern', 'victor', 'oliver', 'lilith')],
      [P('village', 'adrian', 'rose', 'lilith'), P('village', 'victor', 'oliver', 'lilith'), P('argument', 'adrian', 'victor', 'oliver'), P('reconciliation', 'adrian', 'rose')],
    ],
  }),
  D({
    id: 'D08', chapter: 2, index: 2, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['victor', 'eleanor', 'aurora', 'lucifer', 'gabriel', 'adrian'],
    scenes: ['bedroom', 'wedding', 'garden', 'ball', 'village', 'magic_mirror'],
    items: [],
    initial: {
      romances: [{ a: 'victor', b: 'eleanor', status: 'engaged' }],
      relations: [{ a: 'victor', b: 'eleanor', aff: 3, trust: 2, love: true, mutual: true }],
    },
    win: {
      all: [
        { event: { type: 'secrets_spilled' }, hint: 'hint.d.devil_at_wedding' },
        { romance: { a: 'victor', b: 'eleanor', status: ['broken'] }, hint: 'hint.d.secret_affair' },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('bedroom', 'victor', 'aurora'), P('wedding', 'victor', 'eleanor', 'lucifer')],
      [P('bedroom', 'aurora', 'victor'), P('wedding', 'lucifer', 'eleanor', 'victor')],
      [P('village', 'adrian', 'aurora'), P('bedroom', 'victor', 'aurora', 'adrian'), P('wedding', 'eleanor', 'victor', 'lucifer')],
    ],
    counterexamples: [
      [P('wedding', 'victor', 'eleanor', 'lucifer')],
      [P('bedroom', 'victor', 'aurora'), P('wedding', 'victor', 'eleanor', 'gabriel')],
      [P('ball', 'victor', 'aurora'), P('wedding', 'victor', 'eleanor', 'lucifer')],
      [P('bedroom', 'victor', 'aurora'), P('magic_mirror', 'victor', 'eleanor')],
    ],
  }),
  D({
    id: 'D09', chapter: 2, index: 3, difficulty: 3, panels: 6, slotsPerPanel: 3,
    cast: ['aldric', 'victor', 'lucifer', 'isadora', 'sebastian', 'gabriel'],
    scenes: ['argument', 'devil_contract', 'reconciliation', 'throne_room', 'village', 'tavern', 'church'],
    items: [],
    initial: { ruler: 'aldric', objects: { crown: 'aldric' } },
    win: { all: [{ ruler: { is: null }, hint: 'hint.d.no_king' }, { holds: { who: null, object: 'crown' }, hint: 'hint.d.no_crown' }] },
    parPanels: 3,
    solutions: [
      [P('argument', 'victor', 'sebastian'), P('devil_contract', 'victor', 'lucifer'), P('reconciliation', 'victor', 'sebastian', 'gabriel')],
      [P('argument', 'victor', 'isadora'), P('devil_contract', 'lucifer', 'victor'), P('tavern', 'victor', 'sebastian')],
      [P('argument', 'isadora', 'victor'), P('devil_contract', 'victor', 'lucifer'), P('reconciliation', 'isadora', 'victor', 'gabriel')],
    ],
    counterexamples: [
      [P('devil_contract', 'victor', 'lucifer'), P('reconciliation', 'victor', 'sebastian', 'gabriel')],
      [P('argument', 'victor', 'sebastian'), P('devil_contract', 'victor', 'lucifer', 'gabriel'), P('tavern', 'victor', 'sebastian')],
      [P('argument', 'victor', 'sebastian'), P('devil_contract', 'victor', 'lucifer'), P('reconciliation', 'victor', 'sebastian')],
    ],
  }),
  D({
    id: 'D10', chapter: 2, index: 4, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['oliver', 'aldric', 'lilith', 'gabriel', 'rose', 'eleanor'],
    scenes: ['argument', 'hall_of_illusions', 'village', 'royal_hall', 'library'],
    items: [],
    initial: { ruler: 'aldric', objects: { crown: 'aldric' } },
    win: {
      all: [
        { ruler: { is: 'oliver' }, hint: 'hint.d.unwanted_crown' },
        { emotion: { who: 'oliver', is: ['fear', 'sadness'] }, hint: 'hint.d.who_wished' },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('argument', 'aldric', 'rose'), P('hall_of_illusions', 'lilith', 'aldric', 'oliver')],
      [P('argument', 'eleanor', 'aldric'), P('hall_of_illusions', 'aldric', 'oliver', 'lilith')],
      [P('argument', 'aldric', 'oliver'), P('village', 'oliver', 'rose'), P('hall_of_illusions', 'lilith', 'aldric', 'oliver')],
    ],
    counterexamples: [
      [P('hall_of_illusions', 'lilith', 'aldric', 'oliver')],
      [P('village', 'oliver'), P('hall_of_illusions', 'lilith', 'oliver', 'aldric')],
      [P('argument', 'aldric', 'rose'), P('hall_of_illusions', 'lilith', 'aldric', 'oliver'), P('library', 'oliver', 'eleanor')],
    ],
  }),
  D({
    id: 'D11', chapter: 2, index: 5, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['oliver', 'felix', 'rose', 'aldric', 'roland', 'lilith'],
    scenes: ['village', 'hall_of_illusions', 'tavern', 'argument', 'library'],
    items: [],
    initial: {
      relations: [
        { a: 'rose', b: 'felix', aff: -3, trust: -2 },
        { a: 'aldric', b: 'felix', aff: -3, trust: -3 },
        { a: 'roland', b: 'felix', aff: -3, trust: -3 },
        { a: 'rose', b: 'oliver', aff: 2, trust: 1 },
        { a: 'aldric', b: 'oliver', aff: 1 },
        { a: 'roland', b: 'oliver', aff: 1 },
      ],
    },
    win: { every: { vars: ['z'], of: ['rose', 'aldric', 'roland'], where: hates('$z', 'oliver') }, hint: 'hint.d.kind_villain' },
    parPanels: 2,
    solutions: [
      [P('village', 'oliver'), P('hall_of_illusions', 'lilith', 'oliver', 'felix')],
      [P('argument', 'felix', 'roland'), P('hall_of_illusions', 'felix', 'oliver', 'lilith')],
      [P('argument', 'oliver', 'rose'), P('hall_of_illusions', 'oliver', 'felix', 'lilith')],
    ],
    counterexamples: [
      [P('hall_of_illusions', 'lilith', 'oliver', 'felix')],
      [P('argument', 'felix', 'oliver'), P('hall_of_illusions', 'lilith', 'roland', 'felix')],
      [P('argument', 'oliver', 'rose'), P('argument', 'oliver', 'aldric')],
    ],
  }),
  D({
    id: 'D12', chapter: 2, index: 6, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['adrian', 'rose', 'lucifer', 'victor', 'eleanor', 'gabriel'],
    scenes: ['hall_of_illusions', 'magic_mirror', 'garden', 'village', 'argument', 'balcony'],
    items: [],
    initial: {
      romances: [{ a: 'adrian', b: 'rose', status: 'together' }],
      relations: [{ a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true, mutual: true }],
    },
    win: {
      all: [
        { event: { type: 'broke_up' }, hint: 'hint.d.vision_split' },
        { event: { type: 'illusion_dispelled', actor: 'adrian' }, hint: 'hint.d.mirror_truth' },
        couple('adrian', 'rose', 'hint.d.back_together'),
      ],
    },
    parPanels: 3,
    solutions: [
      [P('hall_of_illusions', 'lucifer', 'adrian'), P('magic_mirror', 'adrian'), P('garden', 'adrian', 'rose')],
      [P('hall_of_illusions', 'adrian', 'victor', 'lucifer'), P('magic_mirror', 'adrian', 'eleanor'), P('balcony', 'rose', 'adrian')],
      [P('hall_of_illusions', 'lucifer', 'adrian', 'eleanor'), P('village', 'adrian', 'victor'), P('magic_mirror', 'adrian'), P('garden', 'rose', 'adrian')],
    ],
    counterexamples: [
      [P('hall_of_illusions', 'lucifer', 'adrian'), P('garden', 'adrian', 'rose')],
      [P('hall_of_illusions', 'lucifer', 'adrian', 'gabriel'), P('magic_mirror', 'adrian'), P('garden', 'adrian', 'rose')],
      [P('magic_mirror', 'adrian'), P('hall_of_illusions', 'lucifer', 'adrian'), P('garden', 'adrian', 'rose')],
      [P('argument', 'adrian', 'rose'), P('argument', 'adrian', 'rose'), P('magic_mirror', 'adrian'), P('garden', 'adrian', 'rose')],
    ],
  }),

  // ───────────────────────── Act III · Manipulation ─────────────────────────
  D({
    id: 'D13', chapter: 3, index: 1, difficulty: 3, panels: 6, slotsPerPanel: 3,
    cast: ['felix', 'rose', 'oliver', 'roland', 'eleanor', 'lilith', 'gabriel'],
    scenes: ['marketplace', 'tavern', 'village', 'church', 'library'],
    items: [],
    initial: {
      relations: [
        { a: 'rose', b: 'felix', aff: -3, trust: -2 },
        { a: 'oliver', b: 'felix', aff: -2, trust: -2 },
        { a: 'roland', b: 'felix', aff: -3, trust: -3 },
        { a: 'eleanor', b: 'felix', aff: -2, trust: -2 },
      ],
    },
    win: { countWhere: { vars: ['x'], of: ['rose', 'oliver', 'roland', 'eleanor'], where: { loves: { a: '$x', b: 'felix' } }, min: 3 }, hint: 'hint.d.prophet_followers' },
    parPanels: 3,
    solutions: [
      [P('marketplace', 'felix', 'rose', 'lilith'), P('marketplace', 'felix', 'oliver', 'lilith'), P('tavern', 'felix', 'roland', 'lilith')],
      [P('village', 'lilith', 'felix', 'roland'), P('tavern', 'rose', 'lilith', 'felix'), P('village', 'oliver', 'felix', 'lilith')],
      [P('tavern', 'felix', 'rose', 'lilith'), P('library', 'eleanor', 'felix'), P('tavern', 'felix', 'roland', 'lilith'), P('marketplace', 'lilith', 'oliver', 'felix')],
    ],
    counterexamples: [
      [P('marketplace', 'felix', 'rose', 'lilith'), P('marketplace', 'felix', 'eleanor', 'lilith'), P('tavern', 'felix', 'roland', 'lilith')],
      [P('marketplace', 'felix', 'rose', 'lilith'), P('church', 'felix', 'oliver', 'lilith'), P('tavern', 'felix', 'roland', 'lilith')],
      [P('marketplace', 'felix', 'rose', 'lilith'), P('marketplace', 'felix', 'oliver', 'lilith'), P('marketplace', 'felix', 'roland', 'gabriel')],
    ],
  }),
  D({
    id: 'D14', chapter: 3, index: 2, difficulty: 3, panels: 6, slotsPerPanel: 3,
    cast: ['roland', 'cedric', 'lilith', 'gabriel', 'rose', 'aurora'],
    scenes: ['bridge', 'village', 'forest', 'tavern', 'church', 'garden'],
    items: [],
    initial: {
      friendships: [{ a: 'roland', b: 'cedric', status: 'friends' }],
      relations: [{ a: 'roland', b: 'cedric', aff: 3, trust: 2, mutual: true }],
    },
    win: {
      all: [
        { promise: { from: 'cedric', to: 'roland', broken: true }, hint: 'hint.d.sworn_then_left' },
        { ...hates('cedric', 'roland'), hint: 'hint.d.friendship_poisoned' },
      ],
    },
    parPanels: 3,
    solutions: [
      [P('bridge', 'roland', 'cedric'), P('village', 'roland', 'cedric', 'lilith'), P('forest', 'cedric', 'roland')],
      [P('bridge', 'cedric', 'roland'), P('tavern', 'lilith', 'roland', 'cedric'), P('forest', 'roland', 'cedric', 'rose')],
      [P('bridge', 'roland', 'cedric', 'aurora'), P('garden', 'lilith', 'cedric', 'roland'), P('forest', 'roland', 'cedric', 'aurora')],
      [P('bridge', 'roland', 'cedric'), P('village', 'roland', 'cedric', 'lilith'), P('forest', 'cedric', 'roland', 'gabriel')],
    ],
    counterexamples: [
      [P('bridge', 'roland', 'cedric'), P('forest', 'cedric', 'roland')],
      [P('village', 'roland', 'cedric', 'lilith'), P('forest', 'cedric', 'roland')],
      [P('bridge', 'roland', 'cedric'), P('forest', 'cedric', 'roland'), P('tavern', 'roland', 'cedric')],
      [P('bridge', 'roland', 'cedric'), P('church', 'roland', 'cedric', 'lilith'), P('forest', 'cedric', 'roland')],
    ],
  }),
  D({
    id: 'D15', chapter: 3, index: 3, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['felix', 'aldric', 'isadora', 'lilith', 'roland', 'eleanor'],
    scenes: ['argument', 'hall_of_illusions', 'throne_room', 'royal_hall', 'library', 'village'],
    items: [],
    initial: {
      ruler: 'aldric',
      objects: { crown: 'aldric' },
      romances: [{ a: 'aldric', b: 'isadora', status: 'married' }],
      relations: [
        { a: 'roland', b: 'aldric', aff: 3, trust: 3 },
        { a: 'roland', b: 'felix', aff: -2, trust: -2 },
      ],
    },
    win: {
      all: [
        { ruler: { is: 'felix' }, hint: 'hint.d.steal_face' },
        { flag: { who: 'aldric', flag: 'imprisoned' }, hint: 'hint.d.real_king_jailed' },
      ],
    },
    parPanels: 3,
    solutions: [
      [P('argument', 'felix', 'isadora'), P('hall_of_illusions', 'lilith', 'felix', 'aldric'), P('throne_room', 'felix', 'aldric')],
      [P('argument', 'aldric', 'isadora'), P('hall_of_illusions', 'aldric', 'felix', 'lilith'), P('throne_room', 'aldric', 'felix', 'roland')],
      [P('argument', 'felix', 'roland'), P('hall_of_illusions', 'felix', 'aldric', 'lilith'), P('throne_room', 'felix', 'aldric', 'isadora')],
    ],
    counterexamples: [
      [P('argument', 'felix', 'isadora'), P('hall_of_illusions', 'lilith', 'felix', 'aldric')],
      [P('argument', 'felix', 'isadora'), P('hall_of_illusions', 'lilith', 'felix', 'aldric'), P('throne_room', 'felix', 'aldric', 'eleanor')],
      [P('argument', 'felix', 'isadora'), P('throne_room', 'felix', 'aldric')],
    ],
  }),
  D({
    id: 'D16', chapter: 3, index: 4, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['lucifer', 'rose', 'adrian', 'eleanor', 'gabriel', 'oliver'],
    scenes: ['ball', 'village', 'garden', 'library', 'marketplace'],
    items: ['mask', 'devils_gift'],
    initial: { relations: [{ a: 'rose', b: 'adrian', aff: 2, love: true }] },
    win: {
      all: [
        { event: { type: 'opened_gift', actor: 'rose' }, hint: 'hint.d.kind_accepts' },
        { loves: { a: 'adrian', b: 'rose' }, hint: 'hint.d.gift_love' },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('ball', 'lucifer', 'mask'), P('village', 'lucifer', 'rose', 'devils_gift')],
      [P('garden', 'lucifer', 'mask', 'oliver'), P('marketplace', 'rose', 'lucifer', 'devils_gift')],
      [P('village', 'lucifer', 'mask'), P('ball', 'lucifer', 'rose', 'devils_gift')],
    ],
    counterexamples: [
      [P('village', 'lucifer', 'rose', 'devils_gift')],
      [P('ball', 'lucifer', 'mask'), P('village', 'lucifer', 'rose', 'eleanor'), P('village', 'rose', 'lucifer', 'devils_gift')],
      [P('ball', 'rose', 'mask'), P('village', 'lucifer', 'rose', 'devils_gift')],
    ],
  }),
  D({
    id: 'D17', chapter: 3, index: 5, difficulty: 5, panels: 9, slotsPerPanel: 3,
    cast: ['lucian', 'aldric', 'rose', 'lucifer', 'isadora', 'sebastian', 'adrian'],
    scenes: ['ball', 'engagement', 'wedding', 'throne_room', 'devil_contract', 'argument', 'secret_chamber', 'castle'],
    items: [],
    initial: {
      ruler: 'aldric',
      objects: { crown: 'aldric' },
      family: [{ a: 'lucian', b: 'aldric', rel: 'parent' }],
      relations: [{ a: 'aldric', b: 'lucian', aff: 3, trust: 3 }],
    },
    win: {
      all: [
        { ruler: { is: 'lucian' }, hint: 'hint.d.prince_crowned' },
        { flag: { who: 'lucian', flag: 'soul_sold' }, hint: 'hint.d.puppet_soul' },
      ],
    },
    parPanels: 6,
    solutions: [
      [P('ball', 'lucian', 'sebastian'), P('argument', 'lucian', 'isadora'), P('devil_contract', 'lucian', 'lucifer'), P('secret_chamber', 'isadora', 'lucian'), P('castle', 'aldric', 'lucian'), P('throne_room', 'lucian')],
      [P('ball', 'lucian', 'rose'), P('engagement', 'lucian', 'rose'), P('wedding', 'lucian', 'rose'), P('throne_room', 'aldric', 'lucian'), P('argument', 'lucian', 'rose'), P('argument', 'rose', 'lucian'), P('devil_contract', 'lucian', 'lucifer')],
      [P('ball', 'sebastian', 'lucian'), P('secret_chamber', 'lucian', 'isadora'), P('argument', 'isadora', 'lucian'), P('devil_contract', 'lucifer', 'lucian'), P('castle', 'lucian', 'aldric'), P('throne_room', 'lucian', 'isadora')],
    ],
    counterexamples: [
      [P('ball', 'lucian', 'rose'), P('engagement', 'lucian', 'rose'), P('wedding', 'lucian', 'rose'), P('throne_room', 'aldric', 'lucian')],
      [P('argument', 'lucian', 'isadora'), P('devil_contract', 'lucian', 'lucifer'), P('secret_chamber', 'isadora', 'lucian'), P('castle', 'aldric', 'lucian'), P('throne_room', 'lucian')],
      [P('ball', 'lucian', 'sebastian'), P('argument', 'lucian', 'isadora'), P('devil_contract', 'lucian', 'lucifer'), P('secret_chamber', 'isadora', 'lucian'), P('castle', 'aldric', 'lucian', 'sebastian'), P('throne_room', 'lucian')],
    ],
  }),
  D({
    id: 'D18', chapter: 3, index: 6, difficulty: 4, panels: 7, slotsPerPanel: 3,
    cast: ['felix', 'aldric', 'rose', 'lucifer', 'blake', 'arthur', 'roland'],
    scenes: ['argument', 'devil_contract', 'detective_office', 'court', 'crime_scene', 'village'],
    items: [],
    initial: { objects: { jewel: 'aldric' } },
    win: {
      exists: {
        vars: ['x'],
        where: {
          all: [
            { event: { type: 'wrongly_convicted', target: '$x' }, hint: 'hint.d.innocent_convicted' },
            { contract: { signer: 'felix', wish: ['riches'] }, hint: 'hint.d.devil_theft' },
          ],
        },
      },
      hint: 'hint.d.devil_theft',
    },
    parPanels: 4,
    solutions: [
      [P('argument', 'felix', 'roland'), P('devil_contract', 'felix', 'lucifer'), P('detective_office', 'blake', 'aldric', 'rose'), P('court', 'arthur', 'rose')],
      [P('argument', 'felix', 'rose'), P('devil_contract', 'lucifer', 'felix'), P('detective_office', 'aldric', 'blake', 'roland'), P('court', 'roland', 'arthur')],
      [P('argument', 'felix', 'roland'), P('devil_contract', 'felix', 'lucifer'), P('detective_office', 'blake', 'aldric', 'rose'), P('court', 'rose', 'aldric', 'arthur')],
    ],
    counterexamples: [
      [P('argument', 'felix', 'roland'), P('devil_contract', 'felix', 'lucifer', 'blake'), P('detective_office', 'blake', 'aldric', 'rose'), P('court', 'arthur', 'rose')],
      [P('argument', 'felix', 'roland'), P('devil_contract', 'felix', 'lucifer'), P('detective_office', 'blake', 'rose'), P('court', 'arthur', 'rose')],
      [P('argument', 'felix', 'roland'), P('devil_contract', 'felix', 'lucifer'), P('detective_office', 'blake', 'aldric', 'felix'), P('court', 'arthur', 'felix')],
    ],
  }),

  // ───────────────────────── Act IV · Damnation ─────────────────────────
  D({
    id: 'D19', chapter: 4, index: 1, difficulty: 4, panels: 7, slotsPerPanel: 3,
    cast: ['morgana', 'lucian', 'aurora', 'lucifer', 'gabriel', 'elara'],
    scenes: ['argument', 'devil_contract', 'garden', 'church', 'laboratory', 'magic_circle', 'ball'],
    items: [],
    initial: {
      relations: [
        { a: 'morgana', b: 'lucian', aff: -3, trust: -2 },
        { a: 'aurora', b: 'lucian', aff: 3, trust: 2, love: true, mutual: true },
      ],
    },
    win: {
      all: [
        { event: { type: 'kiss_failed', actor: 'lucian' }, hint: 'hint.d.infernal_curse' },
        { event: { type: 'curse_broken', target: 'lucian', data: { how: 'blessing' } }, hint: 'hint.d.only_blessing' },
      ],
    },
    parPanels: 4,
    solutions: [
      [P('argument', 'morgana', 'lucian'), P('devil_contract', 'morgana', 'lucifer'), P('garden', 'aurora', 'lucian'), P('church', 'lucian', 'gabriel')],
      [P('argument', 'morgana', 'aurora'), P('devil_contract', 'lucifer', 'morgana'), P('ball', 'lucian', 'aurora'), P('church', 'gabriel', 'lucian', 'aurora')],
      [P('argument', 'elara', 'morgana'), P('devil_contract', 'morgana', 'lucifer'), P('laboratory', 'elara', 'lucian'), P('garden', 'lucian', 'aurora'), P('church', 'lucian', 'gabriel')],
    ],
    counterexamples: [
      [P('argument', 'morgana', 'lucian'), P('devil_contract', 'morgana', 'lucifer'), P('garden', 'aurora', 'lucian'), P('laboratory', 'lucian', 'elara')],
      [P('argument', 'morgana', 'lucian'), P('devil_contract', 'morgana', 'lucifer'), P('church', 'lucian', 'gabriel')],
      [P('argument', 'morgana', 'lucian'), P('devil_contract', 'morgana', 'lucifer'), P('garden', 'aurora', 'lucian'), P('magic_circle', 'lucian', 'lucifer')],
    ],
  }),
  D({
    id: 'D20', chapter: 4, index: 2, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['aldric', 'isadora', 'lucifer', 'roland', 'lucian', 'gabriel'],
    scenes: ['funeral', 'argument', 'devil_contract', 'hell', 'throne_room', 'church'],
    items: [],
    initial: {
      ruler: 'aldric',
      objects: { crown: 'aldric' },
      dead: ['isadora'],
      relations: [{ a: 'aldric', b: 'isadora', aff: 3, trust: 2, love: true }],
    },
    win: {
      all: [
        { event: { type: 'soul_claimed', target: 'aldric' }, hint: 'hint.d.king_damned' },
        { ruler: { is: null }, hint: 'hint.d.empty_throne' },
      ],
    },
    parPanels: 3,
    solutions: [
      [P('funeral', 'aldric', 'isadora'), P('devil_contract', 'aldric', 'lucifer'), P('hell', 'aldric', 'lucifer')],
      [P('argument', 'aldric', 'roland'), P('devil_contract', 'lucifer', 'aldric'), P('hell', 'lucifer', 'aldric', 'isadora')],
      [P('funeral', 'isadora', 'aldric', 'lucian'), P('devil_contract', 'aldric', 'lucifer'), P('hell', 'aldric', 'lucifer', 'roland')],
    ],
    counterexamples: [
      [P('funeral', 'aldric', 'isadora'), P('devil_contract', 'aldric', 'lucifer', 'gabriel'), P('hell', 'aldric', 'lucifer')],
      [P('funeral', 'aldric', 'isadora'), P('devil_contract', 'aldric', 'lucifer'), P('hell', 'aldric')],
      [P('funeral', 'aldric', 'isadora'), P('devil_contract', 'aldric', 'lucifer'), P('throne_room', 'lucian', 'roland')],
    ],
  }),
  D({
    id: 'D21', chapter: 4, index: 3, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['rose', 'adrian', 'lucifer', 'gabriel', 'cedric', 'grim'],
    scenes: ['cemetery', 'hell', 'ball', 'garden', 'afterlife_gate', 'funeral'],
    items: ['love_potion'],
    initial: {
      dead: ['rose'],
      flags: [{ who: 'rose', flag: 'damned' }],
      contracts: [{ signer: 'rose', devil: 'lucifer', wish: 'comfort', clause: 'no_mirror' }],
    },
    win: {
      all: [
        { alive: { who: 'rose', is: true }, hint: 'hint.d.forgotten_free' },
        { not: { flag: { who: 'rose', flag: 'damned' } } },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('cemetery', 'adrian', 'rose', 'love_potion'), P('hell', 'adrian', 'rose')],
      [P('ball', 'lucifer', 'gabriel'), P('hell', 'lucifer', 'rose')],
      [P('funeral', 'adrian', 'rose', 'love_potion'), P('hell', 'rose', 'adrian')],
    ],
    counterexamples: [
      [P('hell', 'adrian', 'rose')],
      [P('cemetery', 'adrian', 'rose', 'love_potion'), P('afterlife_gate', 'adrian', 'rose')],
      [P('ball', 'lucifer', 'cedric'), P('hell', 'lucifer', 'rose')],
      [P('funeral', 'cedric', 'rose', 'love_potion'), P('hell', 'rose', 'cedric')],
      [P('cemetery', 'lucifer', 'rose', 'love_potion'), P('hell', 'lucifer', 'rose')],
    ],
  }),
  D({
    id: 'D22', chapter: 4, index: 4, difficulty: 3, panels: 5, slotsPerPanel: 3,
    cast: ['victor', 'eleanor', 'lucifer', 'rose', 'isadora', 'gabriel'],
    scenes: ['reconciliation', 'balcony', 'garden', 'throne_room', 'argument', 'village'],
    items: [],
    initial: {
      ruler: 'victor',
      objects: { crown: 'victor' },
      roles: [{ who: 'victor', role: 'monarch' }],
      contracts: [{ signer: 'victor', devil: 'lucifer', wish: 'power', clause: 'no_mercy' }],
      relations: [{ a: 'victor', b: 'eleanor', aff: -2, trust: -1, love: true, mutual: true }],
    },
    win: {
      all: [
        couple('victor', 'eleanor', 'hint.d.choose_love'),
        { not: { ruler: { is: 'victor' } }, hint: 'hint.d.price_of_mercy' },
      ],
    },
    parPanels: 2,
    solutions: [
      [P('reconciliation', 'victor', 'eleanor', 'rose'), P('balcony', 'victor', 'eleanor')],
      [P('reconciliation', 'eleanor', 'victor', 'gabriel'), P('garden', 'eleanor', 'victor')],
      [P('village', 'rose', 'victor'), P('reconciliation', 'victor', 'eleanor', 'rose'), P('garden', 'victor', 'eleanor', 'rose')],
    ],
    counterexamples: [
      [P('balcony', 'victor', 'eleanor')],
      [P('reconciliation', 'victor', 'eleanor', 'isadora'), P('balcony', 'victor', 'eleanor')],
      [P('reconciliation', 'victor', 'eleanor'), P('balcony', 'victor', 'eleanor')],
    ],
  }),
  D({
    id: 'D23', chapter: 4, index: 5, difficulty: 5, panels: 8, slotsPerPanel: 3,
    cast: ['rose', 'aldric', 'phantom', 'adrian', 'aurora', 'oliver', 'lucifer'],
    scenes: ['cemetery', 'heaven', 'hell', 'abandoned_house', 'funeral', 'afterlife_gate'],
    items: [],
    initial: {
      dead: ['rose'],
      ghosts: ['aldric', 'phantom'],
      flags: [{ who: 'rose', flag: 'damned' }],
      contracts: [{ signer: 'rose', devil: 'lucifer', wish: 'comfort', clause: 'no_mirror' }],
      notes: { 'business:aldric': ['love:aurora'], 'business:phantom': ['lonely'] },
      relations: [
        { a: 'adrian', b: 'rose', aff: 3, trust: 2, love: true },
        { a: 'aldric', b: 'aurora', aff: 3, love: true },
      ],
    },
    win: {
      every: {
        vars: ['x'],
        of: ['rose', 'aldric', 'phantom'],
        where: { any: [{ alive: { who: '$x', is: true } }, { flag: { who: '$x', flag: 'ascended' } }] },
      },
      hint: 'hint.d.no_soul_in_between',
    },
    parPanels: 4,
    solutions: [
      [P('cemetery', 'aldric', 'aurora'), P('cemetery', 'phantom', 'oliver'), P('heaven', 'aldric', 'phantom'), P('hell', 'adrian', 'rose')],
      [P('hell', 'rose', 'adrian', 'lucifer'), P('abandoned_house', 'phantom', 'oliver'), P('funeral', 'aldric', 'aurora', 'adrian'), P('heaven', 'phantom', 'aldric')],
      [P('cemetery', 'aldric', 'aurora', 'oliver'), P('hell', 'adrian', 'rose'), P('cemetery', 'oliver', 'phantom', 'rose'), P('heaven', 'aldric', 'phantom', 'rose')],
    ],
    counterexamples: [
      [P('cemetery', 'aldric', 'aurora'), P('cemetery', 'phantom', 'oliver'), P('heaven', 'aldric', 'phantom')],
      [P('cemetery', 'aldric', 'aurora'), P('cemetery', 'phantom', 'oliver'), P('heaven', 'aldric', 'phantom', 'rose'), P('afterlife_gate', 'adrian', 'rose')],
      [P('heaven', 'aldric', 'phantom'), P('hell', 'adrian', 'rose'), P('cemetery', 'aldric', 'aurora'), P('cemetery', 'phantom', 'oliver')],
    ],
  }),
  D({
    id: 'D24', chapter: 4, index: 6, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['lucifer', 'blake', 'arthur', 'aldric', 'felix', 'roland', 'rose'],
    scenes: ['detective_office', 'court', 'crime_scene', 'prison', 'tavern', 'royal_hall'],
    items: [],
    initial: {
      objects: { jewel: 'felix' },
      events: [
        { type: 'stole_jewel', actor: 'felix', target: 'aldric', data: { crime: true, secret: true, object: 'jewel' }, knownBy: ['felix'] },
        { type: 'jewel_missing', actor: 'aldric', data: { secret: false, object: 'jewel' }, knownBy: ['aldric'] },
      ],
      relations: [{ a: 'blake', b: 'lucifer', trust: -3 }],
    },
    win: { flag: { who: 'lucifer', flag: 'imprisoned' }, hint: 'hint.d.devil_behind_bars' },
    parPanels: 2,
    solutions: [
      [P('detective_office', 'blake', 'aldric', 'lucifer'), P('court', 'arthur', 'lucifer')],
      [P('detective_office', 'lucifer', 'aldric', 'blake'), P('court', 'lucifer', 'aldric', 'arthur')],
      [P('detective_office', 'aldric', 'blake', 'lucifer'), P('court', 'roland', 'arthur', 'lucifer')],
    ],
    counterexamples: [
      [P('detective_office', 'blake', 'lucifer'), P('court', 'arthur', 'lucifer')],
      [P('detective_office', 'blake', 'aldric', 'felix'), P('court', 'arthur', 'felix')],
      [P('court', 'arthur', 'lucifer')],
    ],
  }),

  // ───────────────────────── Act V · The Devil's Defeat ─────────────────────────
  D({
    id: 'D25', chapter: 5, index: 1, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['rose', 'lucifer', 'adrian', 'gabriel', 'eleanor', 'victor'],
    scenes: ['ball', 'argument', 'devil_contract', 'garden', 'village', 'church'],
    items: [],
    win: {
      all: [
        { contract: { signer: 'rose', wish: ['love'] }, hint: 'hint.d.wish_for_devil' },
        { flag: { who: 'lucifer', flag: 'powerless' }, hint: 'hint.d.backfire' },
      ],
    },
    parPanels: 3,
    solutions: [
      [P('ball', 'rose', 'lucifer'), P('argument', 'rose', 'victor'), P('devil_contract', 'rose', 'lucifer')],
      [P('garden', 'lucifer', 'rose'), P('argument', 'victor', 'rose'), P('devil_contract', 'lucifer', 'rose')],
      [P('ball', 'rose', 'lucifer', 'victor'), P('argument', 'rose', 'adrian'), P('devil_contract', 'rose', 'lucifer')],
    ],
    counterexamples: [
      [P('argument', 'rose', 'victor'), P('devil_contract', 'rose', 'lucifer')],
      [P('ball', 'rose', 'lucifer'), P('argument', 'rose', 'victor'), P('devil_contract', 'rose', 'lucifer', 'gabriel')],
      [P('ball', 'rose', 'adrian'), P('argument', 'rose', 'victor'), P('devil_contract', 'rose', 'lucifer')],
    ],
  }),
  D({
    id: 'D26', chapter: 5, index: 2, difficulty: 3, panels: 6, slotsPerPanel: 3,
    cast: ['lucifer', 'rose', 'eleanor', 'oliver', 'victor', 'gabriel'],
    scenes: ['village', 'garden', 'ball', 'devil_contract', 'argument', 'balcony'],
    items: ['devils_gift'],
    win: {
      exists: {
        vars: ['x'],
        where: { all: [{ not: { same: { a: '$x', b: 'gabriel' } } }, couple('lucifer', '$x', 'hint.d.devil_romance')] },
      },
      hint: 'hint.d.who_resists',
    },
    parPanels: 2,
    solutions: [
      [P('village', 'rose', 'devils_gift'), P('garden', 'lucifer', 'rose')],
      [P('argument', 'rose', 'victor'), P('devil_contract', 'rose', 'lucifer', 'gabriel'), P('ball', 'rose', 'lucifer')],
      [P('argument', 'oliver', 'victor'), P('devil_contract', 'oliver', 'lucifer', 'eleanor'), P('garden', 'eleanor', 'lucifer'), P('garden', 'lucifer', 'eleanor')],
    ],
    counterexamples: [
      [P('garden', 'lucifer', 'rose')],
      [P('village', 'victor', 'devils_gift'), P('garden', 'lucifer', 'victor')],
      [P('ball', 'lucifer', 'gabriel'), P('ball', 'lucifer', 'gabriel')],
    ],
  }),
  D({
    id: 'D27', chapter: 5, index: 3, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['dracula', 'oliver', 'eleanor', 'lucifer', 'gabriel', 'rose'],
    scenes: ['argument', 'devil_contract', 'village', 'vampire_manor', 'tavern'],
    items: [],
    win: { count: { event: { type: 'devil_outwitted' }, min: 2 }, hint: 'hint.d.trick_twice' },
    parPanels: 3,
    solutions: [
      [P('argument', 'oliver', 'dracula'), P('devil_contract', 'lucifer', 'dracula'), P('devil_contract', 'lucifer', 'oliver', 'eleanor')],
      [P('argument', 'dracula', 'rose'), P('argument', 'oliver', 'rose'), P('devil_contract', 'dracula', 'lucifer', 'eleanor'), P('devil_contract', 'eleanor', 'oliver', 'lucifer')],
      [P('argument', 'oliver', 'eleanor'), P('devil_contract', 'eleanor', 'lucifer', 'oliver'), P('argument', 'dracula', 'rose'), P('devil_contract', 'dracula', 'lucifer')],
    ],
    counterexamples: [
      [P('argument', 'oliver', 'dracula'), P('devil_contract', 'lucifer', 'oliver', 'dracula')],
      [P('argument', 'oliver', 'dracula'), P('devil_contract', 'lucifer', 'dracula', 'gabriel'), P('devil_contract', 'lucifer', 'oliver', 'eleanor')],
      [P('argument', 'oliver', 'eleanor'), P('devil_contract', 'eleanor', 'lucifer', 'oliver'), P('devil_contract', 'eleanor', 'lucifer', 'oliver')],
    ],
  }),
  D({
    id: 'D28', chapter: 5, index: 4, difficulty: 4, panels: 6, slotsPerPanel: 3,
    cast: ['lucifer', 'rose', 'oliver', 'felix', 'eleanor', 'adrian'],
    scenes: ['village', 'garden', 'ball', 'devil_contract', 'argument', 'tavern'],
    items: ['devils_gift'],
    win: { event: { type: 'devil_powerless' }, hint: 'hint.d.no_more_pacts' },
    parPanels: 3,
    solutions: [
      [P('village', 'rose', 'devils_gift'), P('garden', 'lucifer', 'rose'), P('argument', 'oliver', 'felix'), P('devil_contract', 'oliver', 'lucifer')],
      [P('argument', 'felix', 'adrian'), P('devil_contract', 'lucifer', 'felix', 'eleanor'), P('ball', 'eleanor', 'lucifer'), P('ball', 'lucifer', 'eleanor'), P('argument', 'adrian', 'felix'), P('devil_contract', 'adrian', 'lucifer')],
      [P('argument', 'oliver', 'felix'), P('tavern', 'eleanor', 'devils_gift'), P('garden', 'lucifer', 'eleanor'), P('garden', 'eleanor', 'lucifer'), P('devil_contract', 'lucifer', 'oliver')],
      [P('garden', 'lucifer', 'felix', 'devils_gift'), P('argument', 'oliver', 'rose'), P('devil_contract', 'lucifer', 'oliver')],
    ],
    counterexamples: [
      [P('village', 'rose', 'devils_gift'), P('garden', 'lucifer', 'rose'), P('devil_contract', 'oliver', 'lucifer')],
      [P('argument', 'oliver', 'felix'), P('devil_contract', 'oliver', 'lucifer')],
      [P('garden', 'lucifer', 'rose'), P('argument', 'oliver', 'felix'), P('devil_contract', 'oliver', 'lucifer')],
      [P('garden', 'lucifer', 'rose'), P('village', 'rose', 'devils_gift'), P('devil_contract', 'oliver', 'lucifer')],
    ],
  }),
  D({
    id: 'D29', chapter: 5, index: 5, difficulty: 5, panels: 7, slotsPerPanel: 3,
    cast: ['lucifer', 'lilith', 'rose', 'felix', 'eleanor', 'oliver', 'adrian'],
    scenes: ['village', 'garden', 'ball', 'hell', 'devil_contract', 'marketplace'],
    items: ['devils_gift'],
    initial: {
      dead: ['felix', 'adrian'],
      flags: [{ who: 'felix', flag: 'damned' }, { who: 'adrian', flag: 'damned' }],
      contracts: [
        { signer: 'felix', devil: 'lucifer', wish: 'riches', clause: 'no_love' },
        { signer: 'adrian', devil: 'lucifer', wish: 'revive', clause: 'holy_ground' },
      ],
    },
    win: {
      all: [
        { event: { type: 'hell_froze' }, hint: 'hint.d.freeze_hell' },
        { alive: { who: 'felix', is: true } },
        { alive: { who: 'adrian', is: true }, hint: 'hint.d.damned_walk_free' },
      ],
    },
    parPanels: 3,
    solutions: [
      [P('village', 'rose', 'devils_gift'), P('garden', 'lucifer', 'rose'), P('hell', 'lucifer')],
      [P('marketplace', 'eleanor', 'devils_gift'), P('ball', 'eleanor', 'lucifer'), P('ball', 'lucifer', 'eleanor'), P('hell', 'lucifer', 'adrian', 'felix')],
      [P('village', 'oliver', 'devils_gift'), P('garden', 'oliver', 'lucifer'), P('hell', 'felix', 'lucifer', 'adrian')],
    ],
    counterexamples: [
      [P('garden', 'lucifer', 'rose'), P('hell', 'lucifer')],
      [P('village', 'rose', 'devils_gift'), P('village', 'lucifer', 'rose'), P('hell', 'lucifer')],
      [P('village', 'rose', 'devils_gift'), P('hell', 'lucifer'), P('garden', 'lucifer', 'rose')],
    ],
  }),
  D({
    id: 'D30', chapter: 5, index: 6, difficulty: 5, panels: 10, slotsPerPanel: 3,
    cast: ['lucifer', 'rose', 'oliver', 'victor', 'eleanor', 'aldric', 'grim'],
    scenes: ['village', 'garden', 'ball', 'devil_contract', 'argument', 'hell', 'funeral'],
    items: [],
    initial: {
      ruler: 'aldric',
      flags: [{ who: 'aldric', flag: 'doomed' }],
      objects: { crown: 'aldric' },
      contracts: [
        { signer: 'victor', devil: 'lucifer', wish: 'power', clause: 'no_mercy' },
        { signer: 'oliver', devil: 'lucifer', wish: 'comfort', clause: 'no_mirror' },
      ],
      relations: [{ a: 'rose', b: 'oliver', aff: 2, love: true }],
    },
    win: {
      all: [
        { event: { type: 'devil_regret' }, hint: 'hint.d.devil_regrets' },
        { every: { vars: ['x'], of: ['rose', 'oliver', 'victor', 'aldric'], where: { not: { flag: { who: '$x', flag: 'soul_sold' } } } }, hint: 'hint.d.all_souls_free' },
        { flag: { who: 'lucifer', flag: 'powerless' } },
      ],
    },
    parPanels: 5,
    solutions: [
      [P('village', 'aldric', 'grim'), P('funeral', 'eleanor', 'rose', 'aldric'), P('devil_contract', 'rose', 'eleanor', 'lucifer'), P('garden', 'lucifer', 'eleanor'), P('hell', 'lucifer')],
      [P('village', 'grim', 'aldric'), P('funeral', 'aldric', 'eleanor', 'rose'), P('devil_contract', 'eleanor', 'rose', 'lucifer'), P('ball', 'eleanor', 'lucifer'), P('hell', 'lucifer', 'victor', 'oliver')],
      [P('argument', 'rose', 'victor'), P('devil_contract', 'rose', 'eleanor', 'lucifer'), P('village', 'aldric', 'grim'), P('funeral', 'eleanor', 'aldric'), P('devil_contract', 'eleanor', 'lucifer'), P('garden', 'eleanor', 'lucifer'), P('hell', 'lucifer')],
    ],
    counterexamples: [
      [P('village', 'aldric', 'grim'), P('funeral', 'eleanor', 'rose', 'aldric'), P('devil_contract', 'rose', 'eleanor', 'lucifer'), P('garden', 'lucifer', 'eleanor')],
      [P('village', 'aldric', 'grim'), P('funeral', 'eleanor', 'aldric'), P('devil_contract', 'eleanor', 'lucifer'), P('garden', 'lucifer', 'eleanor'), P('hell', 'lucifer')],
      [P('village', 'aldric', 'grim'), P('funeral', 'eleanor', 'rose', 'aldric'), P('devil_contract', 'rose', 'eleanor', 'lucifer'), P('garden', 'lucifer', 'rose'), P('hell', 'lucifer')],
    ],
  }),
];
