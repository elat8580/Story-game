import { describe, expect, it } from 'vitest';
import { DB } from '../src/data/world';
import { LEVELS, LEVELS_BY_ID } from '../src/data/levels';
import { P } from '../src/data/levels/chapter1';
import { getHint } from '../src/engine/hints';
import { isWin } from '../src/engine/conditions';
import { simulate } from '../src/engine/simulate';
import { emptyBoard } from '../src/store/boardOps';

describe('hints', () => {
  it.each(LEVELS.map((l) => [l.id]))('%s: following tier-3 reveals from scratch always reaches a win', (id) => {
    const level = LEVELS_BY_ID[id];
    let board = emptyBoard(level.panels);
    for (let step = 0; step <= level.panels; step++) {
      if (isWin({ sim: simulate(level, board, DB), level })) break;
      const h = getHint(level, board, 3, DB);
      expect(h.reveal).toBeDefined();
      board = board.map((p, i) => (i === h.reveal!.panel ? { scene: h.reveal!.scene, slots: h.reveal!.slots } : p));
    }
    expect(isWin({ sim: simulate(level, board, DB), level })).toBe(true);
  });

  it('tier 3 continues the player’s own alternative path', () => {
    const l = LEVELS_BY_ID.S04;
    const board = [P('reconciliation', 'roland', 'felix', 'rose'), { scene: null, slots: [] }, { scene: null, slots: [] }, { scene: null, slots: [] }];
    const h = getHint(l, board, 3, DB);
    expect(h.reveal).toMatchObject({ panel: 1, scene: 'tavern' });
  });

  it('tier 2 explains the first failing clause of the current story', () => {
    const l = LEVELS_BY_ID.S05;
    const h = getHint(l, [P('ball', 'adrian', 'rose', 'ring'), P('wedding', 'adrian', 'rose'), P('village', 'rose', 'eleanor')], 2, DB);
    expect(h.key).toBe('hint.wedding_must_end');
    expect(getHint(l, [P('ball', 'adrian', 'rose')], 2, DB).key).toBe('hint.need_wedding');
  });
});
