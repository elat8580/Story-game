import type { Condition, LevelDef } from '../engine/types';

/** Pure helpers behind the level editor (unit-tested). */

export function newLevel(id: string): LevelDef {
  return {
    id,
    mode: 'story',
    chapter: 1,
    index: 1,
    difficulty: 1,
    panels: 3,
    slotsPerPanel: 3,
    cast: ['adrian', 'rose'],
    scenes: ['ball', 'garden'],
    items: [],
    win: TEMPLATES.couple.cond,
    parPanels: 1,
    solutions: [],
    counterexamples: [],
    custom: true,
    texts: {
      en: { title: 'New tale', goal: 'Two characters become a couple.', hint1: '', hint2: '' },
      cs: { title: 'Nový příběh', goal: 'Dvě postavy se stanou párem.', hint1: '', hint2: '' },
    },
  };
}

/** Copy a campaign level into an editable custom level (texts resolved from the locale). */
export function duplicateLevel(l: LevelDef, newId: string, t: (lang: string, key: string) => string): LevelDef {
  const copy = structuredClone(l);
  const texts = Object.fromEntries(
    ['en', 'cs'].map((lang) => [
      lang,
      {
        title: t(lang, `level.${l.id}.title`),
        goal: t(lang, `level.${l.id}.goal`),
        hint1: t(lang, `level.${l.id}.hint1`),
        hint2: t(lang, `level.${l.id}.hint2`),
      },
    ]),
  );
  return { ...copy, id: newId, custom: true, texts };
}

export function toggle(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

/** Next free id with a prefix, e.g. CUSTOM-3. */
export function nextId(existing: string[], prefix = 'CUSTOM'): string {
  let n = 1;
  while (existing.includes(`${prefix}-${n}`)) n++;
  return `${prefix}-${n}`;
}

/** Ready-made win conditions the designer can start from. */
export const TEMPLATES: Record<string, { cond: Condition }> = {
  couple: {
    cond: { exists: { vars: ['x', 'y'], where: { romance: { a: '$x', b: '$y', status: ['together', 'engaged', 'married'] } } } },
  },
  first_sight: {
    cond: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [
            { event: { type: 'fell_in_love', actor: '$x', target: '$y', data: { firstSight: true } } },
            { event: { type: 'fell_in_love', actor: '$y', target: '$x', data: { firstSight: true } } },
          ],
        },
      },
    },
  },
  enemies_to_friends: {
    cond: { exists: { vars: ['x', 'y'], where: { all: [{ initialRel: { a: '$x', b: '$y', maxAff: -2 } }, { friends: { a: '$x', b: '$y' } }] } } },
  },
  wedding_ending: {
    cond: {
      exists: {
        vars: ['x', 'y'],
        where: {
          all: [
            { romance: { a: '$x', b: '$y', status: ['married'] } },
            { event: { type: 'married', actor: '$x', target: '$y', inLastPanel: true } },
            { emotion: { who: '$x', is: ['joy'] } },
            { emotion: { who: '$y', is: ['joy'] } },
          ],
        },
      },
    },
  },
  promise_broken: {
    cond: {
      exists: {
        vars: ['x', 'y'],
        where: { all: [{ event: { type: 'promise_broken', actor: '$x', target: '$y' } }, { romance: { a: '$x', b: '$y', status: ['broken'] } }] },
      },
    },
  },
  someone_jealous: { cond: { exists: { vars: ['x'], where: { emotion: { who: '$x', is: ['jealousy'] } } } } },
};
