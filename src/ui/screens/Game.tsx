import { useEffect, useMemo, useState } from 'react';
import { DB } from '../../data/world';
import { LEVELS_BY_ID } from '../../data/levels';
import { isWin } from '../../engine/conditions';
import { getHint, type Hint } from '../../engine/hints';
import { simulate } from '../../engine/simulate';
import { play } from '../../audio/sfx';
import { useApp } from '../../store/appStore';
import { useGame } from '../../store/gameStore';
import { visibleEvents } from '../../story/narrate';
import { PanelView } from '../components/PanelView';
import { Palette } from '../components/Palette';
import { HintDialog } from '../components/HintDialog';
import { Inspector } from '../components/Inspector';
import { DragGhost } from '../components/DragGhost';
import { useDragSource, useDragStore, type DragPayload } from '../hooks/useDrag';
import { useName, useT } from '../hooks/useT';
import { Icon } from '../components/Icon';

const DEV = typeof location !== 'undefined' && new URLSearchParams(location.search).has('dev');

export function Game({ levelId }: { levelId: string }) {
  const t = useT();
  const name = useName();
  const level = LEVELS_BY_ID[levelId];
  const go = useApp((s) => s.go);
  const saveDraft = useApp((s) => s.saveDraft);
  const markSeen = useApp((s) => s.markSeen);
  const finishLevel = useApp((s) => s.finishLevel);
  const g = useGame();
  const over = useDragStore((s) => s.over);
  const dragging = useDragStore((s) => s.payload);
  const [hint, setHint] = useState<Hint | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [inspect, setInspect] = useState(false);

  // Load the level (restoring the saved draft).
  useEffect(() => {
    if (g.levelId !== levelId) g.load(levelId, useApp.getState().save.levels[levelId]?.draft);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelId]);

  const board = g.levelId === levelId ? g.board : [];
  const sim = useMemo(() => simulate(level, board, DB), [level, board]);
  const won = useMemo(() => isWin({ sim, level }), [sim, level]);

  // Persist the draft and discovery whenever the board changes.
  useEffect(() => {
    if (g.levelId !== levelId) return;
    saveDraft(levelId, board);
    const chars = new Set<string>();
    const scenes = new Set<string>();
    for (const p of board) {
      if (p.scene) scenes.add(p.scene);
      for (const s of p.slots) if (s && DB.characters[s]) chars.add(s);
    }
    markSeen({ characters: [...chars], scenes: [...scenes] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board]);

  useEffect(() => {
    if (won) play('success');
  }, [won]);

  useEffect(() => {
    if (!toast) return;
    const h = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(h);
  }, [toast]);

  const placeInto = (panel: number, id: string) => {
    if (DB.scenes[id]) {
      g.placeScene(panel, id);
      play('place');
      return;
    }
    const status = g.placePiece(panel, id);
    if (status === 'ok') play('place');
    else {
      play('deny');
      if (status === 'full') setToast(t('game.panel_full'));
    }
  };

  // Drop handler for the shared drag system.
  useEffect(() => {
    useDragStore.setState({
      onDrop: (p: DragPayload, panel: number | null) => {
        if (p.kind === 'panel') {
          if (panel !== null && p.from !== undefined) {
            g.swapPanels(p.from, panel);
            play('page');
          }
          return;
        }
        if (p.kind === 'piece' && p.from !== undefined) {
          if (panel === null) {
            g.removePiece(p.from, p.id);
            play('remove');
          } else if (panel !== p.from) {
            const s = g.movePiece(p.from, panel, p.id);
            play(s === 'ok' ? 'place' : 'deny');
            if (s === 'full') setToast(t('game.panel_full'));
          }
          return;
        }
        if (panel !== null) placeInto(panel, p.id);
      },
    });
    return () => useDragStore.setState({ onDrop: null });
  });

  // Keyboard shortcuts: Ctrl+Z / Ctrl+Y.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        g.undo();
      } else if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) {
        e.preventDefault();
        g.redo();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [g]);

  if (!level || g.levelId !== levelId) return null;

  const onTapPanel = (i: number) => {
    if (g.selected) placeInto(i, g.selected);
  };
  const onTapPiece = (i: number, id: string) => {
    if (g.selected && g.selected !== id) {
      placeInto(i, g.selected);
      return;
    }
    g.removePiece(i, id);
    play('remove');
  };

  const askHint = () => {
    const tier = g.nextHint();
    setHint(getHint(level, board, tier, DB));
    play('hint');
  };

  const finish = () => {
    finishLevel(levelId, board, g.hintsUsed);
    play('page');
    go({ name: 'playback', levelId });
  };

  const skippedOf = (i: number) => sim.skipped.find((s) => s.panel === i)?.reason;

  return (
    <div className="screen game">
      <header className="game-top">
        <button className="icon-btn" onClick={() => go({ name: 'book' })} aria-label={t('common.back')}>
          <Icon name="back" />
        </button>
        <div className="goal">
          <h2>{t(`level.${level.id}.title`)}</h2>
          <p>
            <strong>{t('game.goal')}:</strong> {t(`level.${level.id}.goal`)}
          </p>
        </div>
        <div className={`goal-state ${won ? 'met' : ''}`} aria-live="polite">
          {won ? t('game.goal_met') : t('game.goal_not_met')}
        </div>
      </header>

      <main className={`board panels-${level.panels} ${dragging ? 'is-dragging' : ''}`}>
        {board.map((p, i) => (
          <div className="panel-wrap" key={i}>
            <PanelHandle index={i} />
            <PanelView
              index={i}
              panel={p}
              state={sim.snapshots[i] ?? null}
              events={visibleEvents(sim.panelEvents[i] ?? [])}
              skipped={skippedOf(i)}
              over={over === i}
              interactive
              onTapPanel={onTapPanel}
              onTapPiece={onTapPiece}
            />
          </div>
        ))}
      </main>

      <div className="toolbar">
        <button className="tool" onClick={g.undo} disabled={!g.past.length}>
          <Icon name="undo" />
          <span>{t('game.undo')}</span>
        </button>
        <button className="tool" onClick={g.redo} disabled={!g.future.length}>
          <Icon name="redo" />
          <span>{t('game.redo')}</span>
        </button>
        <button className="tool" onClick={() => { g.reset(); play('page'); }} disabled={board.every((p) => !p.scene && !p.slots.length)}>
          <Icon name="reset" />
          <span>{t('game.reset')}</span>
        </button>
        <button className="tool" onClick={askHint} disabled={won}>
          <Icon name="hint" />
          <span>{t('game.hint')}</span>
        </button>
        {DEV && (
          <button className="tool" onClick={() => setInspect((v) => !v)}>
            <Icon name="eye" />
            <span>{t('game.inspector')}</span>
          </button>
        )}
        {won && (
          <button className="finish-btn" onClick={finish}>
            {t('game.finish')}
          </button>
        )}
      </div>

      <p className="selection-line" aria-live="polite">
        {toast ?? (g.selected ? t('game.selected', { name: name(g.selected) }) : t('a11y.drag_hint'))}
      </p>

      <Palette level={level} selected={g.selected} onSelect={g.select} />

      {hint && <HintDialog hint={hint} tier={g.hintTier || 1} onClose={() => setHint(null)} onMore={g.hintTier < 3 ? askHint : undefined} />}
      {inspect && <Inspector sim={sim} level={level} onClose={() => setInspect(false)} />}
      <DragGhost />
    </div>
  );
}

function PanelHandle({ index }: { index: number }) {
  const drag = useDragSource({ kind: 'panel', id: `panel-${index}`, from: index }, () => undefined);
  return (
    <div className="panel-handle" {...drag} aria-hidden>
      <Icon name="grip" />
    </div>
  );
}
