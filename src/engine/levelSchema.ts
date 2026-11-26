import type { Board, Condition, LevelDef } from './types';

/**
 * Structural validation for levels coming from outside the codebase
 * (editor import, future DLC files). Semantic checks are done by the validator.
 */
const COND_KEYS = ['all', 'any', 'not', 'exists', 'romance', 'friends', 'loves', 'emotion', 'alive', 'flag', 'initialRel', 'event', 'before', 'promise', 'initialRomance', 'role', 'ruler', 'holds', 'cursed', 'ghost', 'knows', 'count', 'satisfied', 'every', 'countWhere', 'roleChanged', 'contract', 'swapped', 'rel', 'same'];
const CONSTRAINT_KINDS = ['maxCast', 'minCast', 'uniqueScenes', 'allPanels', 'forbidEvents', 'firstScene', 'lastScene', 'maxItems', 'soloPanels', 'everyCharacterOnce'];
const MODES = ['story', 'devil', 'achievement'];

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isStrArr = (x: unknown): x is string[] => Array.isArray(x) && x.every((s) => typeof s === 'string');

export function checkCondition(c: unknown, path: string, errors: string[], vars: string[] = []) {
  if (!isObj(c)) return errors.push(`${path}: condition must be an object`);
  const keys = Object.keys(c).filter((k) => k !== 'hint');
  if (keys.length !== 1 || !COND_KEYS.includes(keys[0])) return errors.push(`${path}: expected exactly one of ${COND_KEYS.join(', ')}`);
  if (c.hint !== undefined && typeof c.hint !== 'string') errors.push(`${path}.hint: must be a string`);
  const k = keys[0];
  const v = c[k];
  const refs: unknown[] = [];
  switch (k) {
    case 'all':
    case 'any':
      if (!Array.isArray(v)) return errors.push(`${path}.${k}: must be an array`);
      v.forEach((x, i) => checkCondition(x, `${path}.${k}[${i}]`, errors, vars));
      return;
    case 'not':
      return checkCondition(v, `${path}.not`, errors, vars);
    case 'exists':
      if (!isObj(v) || !isStrArr(v.vars) || v.vars.length === 0) return errors.push(`${path}.exists: needs { vars: string[], where }`);
      return checkCondition(v.where, `${path}.exists.where`, errors, [...vars, ...v.vars]);
    case 'romance':
      if (!isObj(v) || !isStrArr(v.status)) return errors.push(`${path}.romance: needs a, b, status[]`);
      refs.push(v.a, v.b);
      break;
    case 'friends':
    case 'loves':
      if (!isObj(v)) return errors.push(`${path}.${k}: needs a, b`);
      refs.push(v.a, v.b);
      break;
    case 'emotion':
      if (!isObj(v) || !isStrArr(v.is)) return errors.push(`${path}.emotion: needs who, is[]`);
      refs.push(v.who);
      break;
    case 'alive':
    case 'flag':
      if (!isObj(v)) return errors.push(`${path}.${k}: needs who`);
      refs.push(v.who);
      break;
    case 'initialRel':
      if (!isObj(v)) return errors.push(`${path}.initialRel: needs a, b`);
      refs.push(v.a, v.b);
      break;
    case 'event':
      if (!isObj(v) || !(typeof v.type === 'string' || isStrArr(v.type))) return errors.push(`${path}.event: needs type`);
      refs.push(...[v.actor, v.target, v.other].filter((x) => x !== undefined));
      break;
    case 'before':
      if (!Array.isArray(v) || v.length !== 2 || !v.every(isObj)) return errors.push(`${path}.before: needs [pattern, pattern]`);
      for (const p of v as Record<string, unknown>[]) refs.push(...[p.actor, p.target, p.other].filter((x) => x !== undefined));
      break;
    case 'initialRomance':
      if (!isObj(v) || !isStrArr(v.status)) return errors.push(`${path}.initialRomance: needs a, b, status[]`);
      refs.push(v.a, v.b);
      break;
    case 'role':
      if (!isObj(v) || !isStrArr(v.is)) return errors.push(`${path}.role: needs who, is[]`);
      refs.push(v.who);
      break;
    case 'ruler':
      if (!isObj(v) || !('is' in v)) return errors.push(`${path}.ruler: needs is`);
      if (v.is !== null) refs.push(v.is);
      break;
    case 'holds':
      if (!isObj(v) || typeof v.object !== 'string') return errors.push(`${path}.holds: needs who, object`);
      if (v.who !== null) refs.push(v.who);
      break;
    case 'satisfied':
    case 'cursed':
    case 'ghost':
      if (!isObj(v) || typeof v.is !== 'boolean') return errors.push(`${path}.${k}: needs who, is`);
      refs.push(v.who);
      break;
    case 'knows':
      if (!isObj(v) || !isObj(v.event)) return errors.push(`${path}.knows: needs who, event`);
      refs.push(v.who, ...[v.event.actor, v.event.target, v.event.other].filter((x) => x !== undefined));
      break;
    case 'count':
      if (!isObj(v) || !isObj(v.event)) return errors.push(`${path}.count: needs event`);
      refs.push(...[v.event.actor, v.event.target, v.event.other].filter((x) => x !== undefined));
      break;
    case 'promise':
      if (!isObj(v) || typeof v.broken !== 'boolean') return errors.push(`${path}.promise: needs broken: boolean`);
      refs.push(...[v.from, v.to].filter((x) => x !== undefined));
      break;
    case 'every':
    case 'countWhere':
      if (!isObj(v) || !isStrArr(v.vars) || v.vars.length !== 1) return errors.push(`${path}.${k}: needs { vars: [name], where }`);
      if (v.of !== undefined && !isStrArr(v.of)) errors.push(`${path}.${k}.of: array of ids`);
      return checkCondition(v.where, `${path}.${k}.where`, errors, [...vars, ...v.vars]);
    case 'roleChanged':
    case 'swapped':
      if (!isObj(v) || typeof v.is !== 'boolean') return errors.push(`${path}.${k}: needs who, is`);
      refs.push(v.who);
      break;
    case 'contract':
      if (!isObj(v)) return errors.push(`${path}.contract: object expected`);
      refs.push(...[v.signer, v.devil].filter((x) => x !== undefined));
      break;
    case 'rel':
    case 'same':
      if (!isObj(v)) return errors.push(`${path}.${k}: needs a, b`);
      refs.push(v.a, v.b);
      break;
  }
  for (const r of refs) {
    if (typeof r !== 'string') errors.push(`${path}.${k}: references must be strings`);
    else if (r.startsWith('$') && !vars.includes(r.slice(1))) errors.push(`${path}.${k}: variable ${r} is not bound by an enclosing exists`);
  }
}

function checkBoard(b: unknown, path: string, errors: string[]) {
  if (!Array.isArray(b)) return errors.push(`${path}: must be an array of panels`);
  b.forEach((p, i) => {
    if (!isObj(p) || !(p.scene === null || typeof p.scene === 'string') || !Array.isArray(p.slots))
      errors.push(`${path}[${i}]: panel needs { scene, slots[] }`);
  });
}

export function parseLevel(input: unknown): { level?: LevelDef; errors: string[] } {
  const errors: string[] = [];
  const x = typeof input === 'string' ? safeJson(input, errors) : input;
  if (!isObj(x)) return { errors: errors.length ? errors : ['level must be an object'] };
  if (typeof x.id !== 'string' || !/^[A-Za-z0-9_-]{1,24}$/.test(x.id)) errors.push('id: 1–24 letters, digits, - or _');
  if (!MODES.includes(x.mode as string)) errors.push(`mode: one of ${MODES.join(', ')}`);
  for (const k of ['chapter', 'index', 'difficulty', 'panels', 'slotsPerPanel', 'parPanels'])
    if (typeof x[k] !== 'number' || !Number.isInteger(x[k])) errors.push(`${k}: integer required`);
  if (typeof x.difficulty === 'number' && (x.difficulty < 1 || x.difficulty > 5)) errors.push('difficulty: 1–5');
  for (const k of ['cast', 'scenes', 'items']) if (!isStrArr(x[k])) errors.push(`${k}: array of ids required`);
  checkCondition(x.win, 'win', errors);
  for (const k of ['solutions', 'counterexamples']) {
    if (!Array.isArray(x[k])) errors.push(`${k}: array required`);
    else (x[k] as unknown[]).forEach((b, i) => checkBoard(b, `${k}[${i}]`, errors));
  }
  if (x.initial !== undefined && !isObj(x.initial)) errors.push('initial: object expected');
  if (x.constraints !== undefined) {
    if (!Array.isArray(x.constraints)) errors.push('constraints: array expected');
    else x.constraints.forEach((c, i) => (!isObj(c) || !CONSTRAINT_KINDS.includes(c.kind as string)) && errors.push(`constraints[${i}]: kind must be one of ${CONSTRAINT_KINDS.join(', ')}`));
  }
  if (x.texts !== undefined) {
    if (!isObj(x.texts)) errors.push('texts: object expected');
    else
      for (const [lang, t] of Object.entries(x.texts))
        if (!isObj(t) || ['title', 'goal', 'hint1', 'hint2'].some((k) => typeof t[k] !== 'string')) errors.push(`texts.${lang}: needs title, goal, hint1, hint2`);
  }
  return errors.length ? { errors } : { level: x as unknown as LevelDef, errors };
}

function safeJson(s: string, errors: string[]): unknown {
  try {
    return JSON.parse(s);
  } catch (e) {
    errors.push(`JSON: ${(e as Error).message}`);
    return null;
  }
}

/** Canonical, diff-friendly export. */
export function exportLevel(l: LevelDef): string {
  const { custom: _c, ...rest } = l;
  void _c;
  return JSON.stringify(rest, null, 2);
}

export type { Board, Condition };
