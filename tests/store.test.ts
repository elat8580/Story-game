import { beforeEach, describe, expect, it } from 'vitest';
import { useGame } from '../src/store/gameStore';
import { addPiece, movePiece, swapPanels, emptyBoard, fitBoard } from '../src/store/boardOps';

describe('board operations', () => {
  it('respects slot limits and duplicates', () => {
    let b = emptyBoard(2);
    b = addPiece(b, 0, 'a', 2).board;
    expect(addPiece(b, 0, 'a', 2).status).toBe('duplicate');
    b = addPiece(b, 0, 'b', 2).board;
    expect(addPiece(b, 0, 'c', 2).status).toBe('full');
    expect(movePiece(b, 0, 1, 'a', 2).board[1].slots).toEqual(['a']);
    expect(swapPanels(b, 0, 1)[1].slots).toEqual(['a', 'b']);
    expect(fitBoard(b, 3)).toHaveLength(3);
  });
});

describe('game store: undo / redo / reset', () => {
  beforeEach(() => useGame.getState().load('S01'));
  it('undo and redo walk the history', () => {
    const g = useGame.getState;
    g().placeScene(0, 'ball');
    g().placePiece(0, 'adrian');
    g().placePiece(0, 'rose');
    expect(g().board[0].slots).toEqual(['adrian', 'rose']);
    g().undo();
    expect(g().board[0].slots).toEqual(['adrian']);
    g().undo();
    g().undo();
    expect(g().board[0].scene).toBeNull();
    g().redo();
    expect(g().board[0].scene).toBe('ball');
    g().placePiece(1, 'eleanor'); // new edit clears the redo stack
    expect(g().future).toHaveLength(0);
  });
  it('no-op edits do not pollute history; reset is undoable', () => {
    const g = useGame.getState;
    g().placeScene(0, 'ball');
    g().placeScene(0, 'ball');
    expect(g().past).toHaveLength(1);
    g().reset();
    expect(g().board.every((p) => !p.scene)).toBe(true);
    g().undo();
    expect(g().board[0].scene).toBe('ball');
  });
  it('hint tiers escalate to 3 and count usage', () => {
    const g = useGame.getState;
    expect([g().nextHint(), g().nextHint(), g().nextHint(), g().nextHint()]).toEqual([1, 2, 3, 3]);
    expect(g().hintsUsed).toBe(4);
  });
});
