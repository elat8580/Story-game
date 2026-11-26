import { isWin, walkCondition } from './conditions';
import { SCENE_RULES, ITEM_RULES } from './rules/index';
import { simulate } from './simulate';
import type { Board, ContentDB, LevelDef } from './types';

export interface ValidationIssue {
  level: string;
  severity: 'error' | 'warning';
  message: string;
}

export interface ValidatorOptions {
  /** Locale dictionaries that must contain every level key. */
  locales?: Record<string, Record<string, string>>;
  panelRange?: Record<number, [number, number]>;
  /** Brute-force check that no 1-panel solution exists when parPanels > 1. */
  checkPar?: boolean;
}

function boardIssues(level: LevelDef, board: Board, label: string, db: ContentDB): string[] {
  const out: string[] = [];
  if (board.length > level.panels) out.push(`${label}: uses ${board.length} panels, level has ${level.panels}`);
  board.forEach((p, i) => {
    if (p.scene && !level.scenes.includes(p.scene)) out.push(`${label}: panel ${i + 1} scene "${p.scene}" not available`);
    const filled = p.slots.filter(Boolean);
    if (filled.length > level.slotsPerPanel) out.push(`${label}: panel ${i + 1} has ${filled.length} slots`);
    for (const s of filled) {
      if (!level.cast.includes(s!) && !level.items.includes(s!)) out.push(`${label}: panel ${i + 1} uses unavailable "${s}"`);
      if (!db.characters[s!] && !db.items[s!]) out.push(`${label}: unknown id "${s}"`);
    }
  });
  return out;
}

const filledPanels = (b: Board) => b.filter((p) => p.scene && p.slots.some(Boolean)).length;

/** Every single-panel board for a level (scene × ordered selection of ≤ slots). */
export function* singlePanelBoards(level: LevelDef): Generator<Board> {
  const pool = [...level.cast, ...level.items];
  const pick = function* (n: number, prefix: string[]): Generator<string[]> {
    if (prefix.length > 0) yield prefix;
    if (prefix.length === n) return;
    for (const id of pool) if (!prefix.includes(id)) yield* pick(n, [...prefix, id]);
  };
  for (const scene of level.scenes) for (const slots of pick(level.slotsPerPanel, [])) yield [{ scene, slots }];
}

export function validateLevel(level: LevelDef, db: ContentDB, opts: ValidatorOptions = {}): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const err = (message: string) => issues.push({ level: level.id, severity: 'error', message });
  const warn = (message: string) => issues.push({ level: level.id, severity: 'warning', message });

  for (const c of level.cast) if (!db.characters[c]) err(`unknown character "${c}"`);
  for (const s of level.scenes) {
    if (!db.scenes[s]) err(`unknown scene "${s}"`);
    else if (!SCENE_RULES[db.scenes[s].rule]) err(`scene "${s}" has no rule handler`);
  }
  for (const it of level.items) {
    if (!db.items[it]) err(`unknown item "${it}"`);
    else if (!ITEM_RULES[db.items[it].rule]) err(`item "${it}" has no rule handler`);
  }
  if (new Set(level.cast).size !== level.cast.length) err('duplicate cast entry');
  if (level.panels < 1 || level.slotsPerPanel < 1) err('panels and slotsPerPanel must be ≥ 1');
  const range = opts.panelRange?.[level.chapter];
  if (level.mode === 'story' && range && (level.panels < range[0] || level.panels > range[1]))
    err(`panel count ${level.panels} outside chapter range ${range[0]}–${range[1]}`);
  if (level.mode === 'devil' && (level.panels < 4 || level.panels > 10)) err(`Devil Mode levels have 4–10 panels (has ${level.panels})`);
  for (const k of level.constraints ?? []) {
    if (opts.locales) for (const [lang, dict] of Object.entries(opts.locales)) if (!dict[`constraint.${k.kind}`] || !dict[`constraint.${k.kind}.broken`]) err(`missing ${lang} text for constraint ${k.kind}`);
    if (k.kind === 'forbidEvents' && opts.locales) for (const [lang, dict] of Object.entries(opts.locales)) if (!dict[k.key]) err(`missing ${lang} key ${k.key}`);
  }
  if (issues.some((i) => i.severity === 'error')) return issues;

  // Condition references
  walkCondition(level.win, (c) => {
    const refs: string[] = [];
    if ('romance' in c) refs.push(c.romance.a, c.romance.b);
    if ('friends' in c) refs.push(c.friends.a, c.friends.b);
    if ('loves' in c) refs.push(c.loves.a, c.loves.b);
    if ('emotion' in c) refs.push(c.emotion.who);
    if ('alive' in c) refs.push(c.alive.who);
    if ('flag' in c) refs.push(c.flag.who);
    if ('initialRomance' in c) refs.push(c.initialRomance.a, c.initialRomance.b);
    if ('role' in c) refs.push(c.role.who);
    if ('cursed' in c) refs.push(c.cursed.who);
    if ('ghost' in c) refs.push(c.ghost.who);
    if ('knows' in c) refs.push(c.knows.who);
    if ('satisfied' in c) refs.push(c.satisfied.who);
    if ('rel' in c) refs.push(c.rel.a, c.rel.b);
    if ('roleChanged' in c) refs.push(c.roleChanged.who);
    if ('swapped' in c) refs.push(c.swapped.who);
    if ('contract' in c) refs.push(...[c.contract.signer, c.contract.devil].filter((x): x is string => !!x));
    if ('every' in c || 'countWhere' in c) refs.push(...(('every' in c ? c.every.of : c.countWhere.of) ?? []));
    for (const r of refs) if (!r.startsWith('$') && !level.cast.includes(r)) err(`condition references "${r}" not in cast`);
    if (c.hint && opts.locales) for (const [lang, dict] of Object.entries(opts.locales)) if (!dict[c.hint]) err(`missing ${lang} hint "${c.hint}"`);
  });

  if (opts.locales) {
    for (const [lang, dict] of Object.entries(opts.locales)) {
      for (const k of ['title', 'goal', 'hint1', 'hint2']) if (!dict[`level.${level.id}.${k}`]) err(`missing ${lang} key level.${level.id}.${k}`);
    }
  }

  if (level.solutions.length === 0) err('no reference solution');
  let minPanels = Infinity;
  level.solutions.forEach((s, i) => {
    for (const m of boardIssues(level, s, `solution ${i + 1}`, db)) err(m);
    let ok = false;
    try {
      ok = isWin({ sim: simulate(level, s, db), level });
    } catch (e) {
      err(`solution ${i + 1} crashed: ${(e as Error).message}`);
    }
    if (!ok) err(`reference solution ${i + 1} does not win`);
    minPanels = Math.min(minPanels, filledPanels(s));
  });
  level.counterexamples.forEach((s, i) => {
    for (const m of boardIssues(level, s, `counterexample ${i + 1}`, db)) err(m);
    if (isWin({ sim: simulate(level, s, db), level })) err(`counterexample ${i + 1} unexpectedly wins`);
  });
  if (isWin({ sim: simulate(level, [], db), level })) err('empty board wins');
  if (minPanels !== level.parPanels) err(`parPanels ${level.parPanels} but shortest reference solution uses ${minPanels}`);
  if (level.solutions.length < 2) warn('only one reference solution — consider documenting an alternative');

  if (opts.checkPar && level.parPanels > 1) {
    for (const b of singlePanelBoards(level)) {
      if (isWin({ sim: simulate(level, b, db), level })) {
        err(`a 1-panel solution exists (${JSON.stringify(b[0])}) but parPanels is ${level.parPanels}`);
        break;
      }
    }
  }
  return issues;
}

export function validateAll(levels: LevelDef[], db: ContentDB, opts: ValidatorOptions = {}): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const ids = new Set<string>();
  for (const l of levels) {
    if (ids.has(l.id)) issues.push({ level: l.id, severity: 'error', message: 'duplicate level id' });
    ids.add(l.id);
    issues.push(...validateLevel(l, db, opts));
  }
  return issues;
}
