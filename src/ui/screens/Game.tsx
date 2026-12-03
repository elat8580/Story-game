import { useEffect, useMemo, useRef, useState } from 'react';
import { useFitGrid } from '../hooks/useFitGrid';
import { DB } from '../../data/world';
import { LEVELS_BY_ID } from '../../data/levels';
import { brokenConstraints, isWin } from '../../engine/conditions';
import { detectEggs } from '../../game/eggs';
import { recordPlaytest, type PlaytestEvent } from '../../game/playtest';
import { getHint, type Hint } from '../../engine/hints';
import { simulate } from '../../engine/simulate';
import { play } from '../../audio/sfx';
import { useApp } from '../../store/appStore';
import { useGame } from '../../store/gameStore';
import { visibleEvents } from '../../story/narrate';
import { PanelView } from '../components/PanelView';
import { Palette } from '../components/Palette';
import { HintDialog } from '../components/HintDialog';
import { Coach } from '../components/Coach';
import { Inspector } from '../components/Inspector';
import { DragGhost } from '../components/DragGhost';
import { useDragSource, useDragStore, type DragPayload } from '../hooks/useDrag';
import { useName, useT } from '../hooks/useT';
import { Icon } from '../components/Icon';

import { DEV } from '../dev';

export function Game({ levelId }: { levelId: string }) {
  const t = useT();
  const name = useName();
  const level = LEVELS_BY_ID[levelId];
  const go = useApp((s) => s.go);
  const saveDraft = useApp((s) => s.saveDraft);
  const markSeen = useApp((s) => s.markSeen);
  const finishLevel = useApp((s) => s.finishLevel);
  const recordEggs = useApp((s) => s.recordEggs);
  const recordPlacement = useApp((s) => s.recordPlacement);
  const recordHint = useApp((s) => s.recordHint);
  const recordPlayback = useApp((s) => s.recordPlayback);
  const recordSandbox = useApp((s) => s.recordSandbox);
  const frame = useApp((s) => s.save.cosmetics.frame);
  const [showRules, setShowRules] = useState(true);
  const playtest = useApp((s) => s.save.settings.playtest);
  const g = useGame();
  const over = useDragStore((s) => s.over);
  const dragging = useDragStore((s) => s.payload);
  const [hint, setHint] = useState<Hint | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [inspect, setInspect] = useState(false);
  const [boardRef, grid] = useFitGrid(level?.panels ?? 1);

  // Load the level (restoring the saved draft).
  useEffect(() => {
    if (level && !level.sandbox && !level.custom) useApp.getState().setLast({ kind: 'level', id: levelId });
    if (g.levelId !== levelId) g.load(levelId, useApp.getState().save.levels[levelId]?.draft);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelId]);

  const board = g.levelId === levelId ? g.board : [];
  const sim = useMemo(() => simulate(level, board, DB, { incremental: true }), [level, board]);
  const won = useMemo(() => !level?.sandbox && isWin({ sim, level }), [sim, level]);
  const broken = useMemo(() => (level?.constraints?.length && sim.lastPanel >= 0 ? brokenConstraints({ sim, level }) : []), [sim, level]);

  // ---- optional local playtest statistics (opt-in, never leaves the device) ----
  const pt = useRef({ start: 0, active: 0, won: false, first: true });
  const rec = (e: PlaytestEvent) => {
    if (playtest && level && !level.sandbox) recordPlaytest(e);
  };
  const activeMs = () => pt.current.active + (pt.current.start ? performance.now() - pt.current.start : 0);
  useEffect(() => {
    pt.current = { start: performance.now(), active: 0, won: false, first: true };
    rec({ type: 'open', level: levelId });
    const onVis = () => {
      if (document.visibilityState === 'hidden') {
        pt.current.active = activeMs();
        pt.current.start = 0;
      } else pt.current.start = performance.now();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      rec({ type: 'leave', level: levelId, activeMs: activeMs(), won: pt.current.won });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelId]);
  useEffect(() => {
    if (g.levelId !== levelId) return;
    if (pt.current.first) {
      pt.current.first = false;
      return;
    }
    rec({ type: 'edit', level: levelId });
    // A complete story that misses the goal counts as an attempt once the player pauses on it.
    const used = board.filter((p) => p.scene && p.slots.some(Boolean)).length;
    if (won || used < (level?.parPanels ?? 1)) return;
    const h = setTimeout(() => rec({ type: 'attempt', level: levelId, board }), 2000);
    return () => clearTimeout(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board]);
  useEffect(() => {
    if (won && !pt.current.won) {
      pt.current.won = true;
      rec({ type: 'win', level: levelId, activeMs: activeMs() });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won]);

  // Secrets are recognised after the story is simulated; they never change it.
  useEffect(() => {
    if (g.levelId !== levelId || sim.lastPanel < 0) return;
    const found = detectEggs(sim, level);
    if (found.length) recordEggs(found);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sim]);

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
      recordPlacement();
      return;
    }
    const status = g.placePiece(panel, id);
    if (status === 'ok') {
      play('place');
      recordPlacement();
    }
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
    recordHint(tier);
    rec({ type: 'hint', level: levelId, tier });
    setHint(getHint(level, board, tier, DB));
    play('hint');
  };

  const finish = () => {
    if (levelId === 'S01') useApp.getState().markShown('tutorial_s01');
    if (levelId === 'S02') useApp.getState().markShown('tutorial_hint');
    finishLevel(levelId, board, g.hintsUsed);
    play('page');
    recordPlayback(board, levelId);
  };

  const readSandbox = () => {
    recordSandbox(sim.panelEvents.reduce((n, evs) => n + visibleEvents(evs).length, 0));
    play('page');
    recordPlayback(board, levelId);
  };
  const backTo = level.sandbox ? { name: 'menu' as const } : level.custom ? { name: 'editor' as const } : { name: 'book' as const, mode: level.mode };
  const tag = level.sandbox
    ? t('mode.sandbox')
    : level.mode === 'devil'
      ? `${t('devil.act', { n: level.chapter })} · ${level.index}`
      : level.mode === 'achievement'
        ? `${t('ach.category', { n: level.chapter })} · ${level.index}`
        : `${t('book.chapter', { n: level.chapter })} · ${level.index}`;

  const skippedOf = (i: number) => sim.skipped.find((s) => s.panel === i)?.reason;

  return (
    <div className={`screen game premium frame-${frame}`}>
      <header className="game-top">
        <button className="medallion back" onClick={() => go(backTo)} aria-label={t('common.back')}>
          <Icon name="back" />
        </button>
        <div className="title-cartouche">
          <span className="chapter-tag">{tag}</span>
          <h2>{t(`level.${level.id}.title`)}</h2>
          <p className="goal-ribbon">{t(`level.${level.id}.goal`)}</p>
          {!!level.constraints?.length && (
            <div className={`rules-ribbon ${showRules ? 'open' : ''}`}>
              <button className="rules-toggle" onClick={() => setShowRules((v) => !v)} aria-expanded={showRules}>
                {t('ach.rules')} ({level.constraints.length})
              </button>
              {showRules && (
                <ul>
                  {level.constraints.map((k, i) => (
                    <li key={i} className={broken.includes(i) ? 'broken' : ''}>
                      {k.kind === 'forbidEvents'
                        ? t(k.key)
                        : t(`constraint.${k.kind}`, {
                            n: 'n' in k ? k.n : 0,
                            scenes: 'scenes' in k ? k.scenes.map((x) => t(`scene.${x}.name`)).join(' / ') : '',
                          })}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
        {!level.sandbox && <div className={`story-seal ${won ? 'met' : ''}`} aria-live="polite" title={won ? t('game.goal_met') : t('game.goal_not_met')}>
          <svg viewBox="0 0 60 60" aria-hidden>
            <path d="M30 3 l6 6 8 -2 3 8 8 3 -2 8 6 6 -6 6 2 8 -8 3 -3 8 -8 -2 -6 6 -6 -6 -8 2 -3 -8 -8 -3 2 -8 -6 -6 6 -6 -2 -8 8 -3 3 -8 8 2 Z" />
            <path d="M20 31 l7 7 13 -15" className="seal-check" />
          </svg>
          <span>{won ? t('game.goal_met') : t('game.goal_not_met')}</span>
        </div>}
      </header>

      <main ref={boardRef} className={`board ${dragging ? 'is-dragging' : ''}`}>
        <div className="board-grid" style={{ gridTemplateColumns: `repeat(${grid.cols}, ${grid.width}px)` }}>
          {board.map((p, i) => (
            <div className="panel-wrap" key={i} style={{ width: grid.width, height: grid.height }}>
              <PanelHandle index={i} />
              <PanelView
                index={i}
                panel={p}
                state={sim.snapshots[i] ?? null}
                events={visibleEvents(sim.panelEvents[i] ?? [])}
                allEvents={sim.panelEvents[i] ?? []}
                skipped={skippedOf(i)}
                location={sim.locations?.[i]}
                over={over === i}
                interactive
                onTapPanel={onTapPanel}
                onTapPiece={onTapPiece}
              />
            </div>
          ))}
        </div>
      </main>

      <div className="toolbar">
        <button className="medallion" onClick={g.undo} disabled={!g.past.length} aria-label={t('game.undo')} title={t('game.undo')}>
          <Icon name="undo" />
        </button>
        <button className="medallion" onClick={g.redo} disabled={!g.future.length} aria-label={t('game.redo')} title={t('game.redo')}>
          <Icon name="redo" />
        </button>
        <button className="medallion" onClick={() => { g.reset(); play('page'); rec({ type: 'reset', level: levelId }); }} disabled={board.every((p) => !p.scene && !p.slots.length)} aria-label={t('game.reset')} title={t('game.reset')}>
          <Icon name="reset" />
        </button>
        {!level.sandbox && (
          <button className="medallion hint" onClick={askHint} disabled={won} aria-label={t('game.hint')} title={t('game.hint')}>
            <Icon name="hint" />
          </button>
        )}
        {DEV && (
          <button className="medallion dev" onClick={() => setInspect((v) => !v)} aria-label={t('game.inspector')} title={t('game.inspector')}>
            <Icon name="eye" />
          </button>
        )}
        <p className="selection-line" aria-live="polite">
          {toast ?? (g.selected ? t('game.selected', { name: name(g.selected) }) : t('a11y.drag_hint'))}
        </p>
        {won && (
          <button className="finish-btn" onClick={finish}>
            {t('game.finish')}
          </button>
        )}
        {level.sandbox && sim.lastPanel >= 0 && (
          <button className="finish-btn" onClick={readSandbox}>
            {t('sandbox.read')}
          </button>
        )}
      </div>

      <Coach levelId={levelId} board={board} won={won} />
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
