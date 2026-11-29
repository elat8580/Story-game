import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { boardSignature, emptyPlaytest, exportPlaytest, reduce, type PlaytestData } from '../src/game/playtest';
import { defaultSave } from '../src/persistence/progress';

describe('local playtest statistics', () => {
  it('is off by default (opt-in)', () => expect(defaultSave('en').settings.playtest).toBe(false));
  it('records opens, edits, resets, hints, attempts, failed boards, time to win and quits', () => {
    const b1 = [{ scene: 'ball', slots: ['rose', 'adrian'] }];
    let d: PlaytestData = emptyPlaytest(new Date('2026-01-01'));
    for (const e of [
      { type: 'open', level: 'S01' },
      { type: 'edit', level: 'S01' },
      { type: 'edit', level: 'S01' },
      { type: 'attempt', level: 'S01', board: b1 },
      { type: 'attempt', level: 'S01', board: b1 },
      { type: 'reset', level: 'S01' },
      { type: 'hint', level: 'S01', tier: 2 },
      { type: 'leave', level: 'S01', activeMs: 30000, won: false },
      { type: 'open', level: 'S01' },
      { type: 'win', level: 'S01', activeMs: 10000 },
      { type: 'leave', level: 'S01', activeMs: 12000, won: true },
      { type: 'open', level: 'S02' },
      { type: 'leave', level: 'S02', activeMs: 5000, won: false },
    ] as const)
      d = reduce(d, e as never);
    const s1 = d.levels.S01;
    expect(s1).toMatchObject({ opens: 2, edits: 2, resets: 1, hints: [0, 1, 0], attempts: 2, quits: 1, activeMs: 42000, timeToWinMs: 40000, completed: true });
    expect(s1.failed[boardSignature(b1)]).toBe(2);
    const x = exportPlaytest(d);
    expect(x.anonymous).toBe(true);
    expect(x.levels.S01.failed[0]).toEqual({ board: 'ball:adrian+rose', count: 2 });
    expect(x.abandoned).toEqual([{ id: 'S02', quits: 1, activeMs: 5000 }]);
  });
  it('contains no networking code', () => {
    const src = readFileSync('src/game/playtest.ts', 'utf8');
    for (const api of ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket']) expect(src.includes(api), api).toBe(false);
  });
});

import { reduce as reduceG, emptyPlaytest as emptyG } from '../src/game/playtest';
describe('Grimoire playtest metrics (local, opt-in)', () => {
  it('counts endings, forks, Whispers, Rumours and Dreams per tale', () => {
    let d = emptyG(new Date('2026-11-29'));
    d = reduceG(d, { type: 'card', level: 'G02', kind: 'whisper' });
    d = reduceG(d, { type: 'card', level: 'G02', kind: 'rumour' });
    d = reduceG(d, { type: 'card', level: 'G03', kind: 'dream' });
    d = reduceG(d, { type: 'ending', level: 'G02', ending: 'forgiveness', fork: false });
    d = reduceG(d, { type: 'ending', level: 'G02', ending: 'witch_hunt', fork: true });
    expect(d.levels.G02).toMatchObject({ whispers: 1, rumours: 1, forks: 1, completed: true, endings: { forgiveness: 1, witch_hunt: 1 } });
    expect(d.levels.G03.dreams).toBe(1);
  });
});
