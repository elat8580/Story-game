import { useEffect, useMemo, useRef, useState } from 'react';
import { DB } from '../../data/world';
import { GRIMOIRE_BY_ID, PROLOGUE, WOLF_CYCLE } from '../../data/grimoire/wolf';
import { reachedEnding } from '../../engine/fate/endings';
import { simulate } from '../../engine/simulate';
import type { Board, EndingDef, LevelDef } from '../../engine/types';
import { resolveTale } from '../../game/grimoire/resolve';
import { activeBranch, defaultGrimoire } from '../../game/grimoire/state';
import { recordPlaytest, type PlaytestEvent } from '../../game/playtest';
import { play } from '../../audio/sfx';
import { useApp } from '../../store/appStore';
import { useGame } from '../../store/gameStore';
import { visibleEvents } from '../../story/narrate';
import { PanelView } from '../components/PanelView';
import { Palette } from '../components/Palette';
import { DragGhost } from '../components/DragGhost';
import { Icon } from '../components/Icon';
import { useDragStore, type DragPayload } from '../hooks/useDrag';
import { useFitGrid } from '../hooks/useFitGrid';
import { useName, useT } from '../hooks/useT';
import { FateTray } from '../grimoire/FateTray';
import { MindsPage } from '../grimoire/MindsPage';
import '../grimoire/grimoire.css';

/** One contextual tip per tale, the first time it is opened. */
const TIPS: Record<string, string> = { G00: 'grimoire.tip.G00', G01: 'grimoire.tip.G01', G02: 'grimoire.tip.G02', G03: 'grimoire.tip.G03' };

const countCards = (b: Board) => ({
  whisper: b.reduce((n, p) => n + p.slots.filter((x) => x?.startsWith('whisper:')).length, 0),
  rumour: b.reduce((n, p) => n + p.slots.filter((x) => x?.startsWith('rumour:')).length, 0),
  dream: b.filter((p) => p.dream).length,
});

/** The tale as it plays on the active branch of fate (after the Echo of the previous canon). */
export function useTaleLevel(taleId: string): LevelDef {
  const grimoire = useApp((s) => s.save.grimoire) ?? defaultGrimoire();
  return useMemo(() => {
    if (taleId === PROLOGUE.id) return PROLOGUE;
    return resolveTale(taleId, WOLF_CYCLE, activeBranch(grimoire), GRIMOIRE_BY_ID, DB);
  }, [taleId, grimoire]);
}

export function Tale({ levelId }: { levelId: string }) {
  const t = useT();
  const name = useName();
  const level = useTaleLevel(levelId);
  const go = useApp((s) => s.go);
  const sealTale = useApp((s) => s.sealTale);
  const saveTaleDraft = useApp((s) => s.saveTaleDraft);
  const grimoire = useApp((s) => s.save.grimoire) ?? defaultGrimoire();
  const playtest = useApp((s) => s.save.settings.playtest);
  const seenKeys = useApp((s) => s.save.seen);
  const markShown = useApp((s) => s.markShown);
  const tip = TIPS[levelId] && !seenKeys.includes(`tip:${levelId}`) ? TIPS[levelId] : null;
  const g = useGame();
  const over = useDragStore((s) => s.over);
  const dragging = useDragStore((s) => s.payload);
  const [boardRef, grid] = useFitGrid(level.panels);
  const [ending, setEnding] = useState<EndingDef | null>(null);
  const [sealed, setSealed] = useState(false);
  const [minds, setMinds] = useState(false);
  const rec = (e: PlaytestEvent) => {
    if (playtest) recordPlaytest(e);
  };
  const session = useRef({ start: 0, won: false, cards: { whisper: 0, rumour: 0, dream: 0 } });

  useEffect(() => {
    if (g.levelId !== levelId) g.load(levelId, activeBranch(grimoire).drafts[levelId] ?? activeBranch(grimoire).canon[levelId]?.board);
    useApp.getState().setLast({ kind: 'tale', id: levelId });
    session.current = { start: performance.now(), won: false, cards: countCards(useGame.getState().board) };
    rec({ type: 'open', level: levelId });
    return () => rec({ type: 'leave', level: levelId, activeMs: performance.now() - session.current.start, won: session.current.won });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelId]);

  const board = g.levelId === levelId ? g.board : [];
  // Incremental: an edit re-simulates only the panels after the first changed one.
  const sim = useMemo(() => simulate(level, board, DB, { incremental: true }), [level, board]);
  const reached = useMemo(() => reachedEnding({ sim, level }), [sim, level]);

  useEffect(() => {
    if (g.levelId !== levelId) return;
    saveTaleDraft(levelId, board);
    // Opt-in playtest: how often players reach for Whispers, Rumours and Dreams on their own.
    const now = countCards(board);
    for (const k of ['whisper', 'rumour', 'dream'] as const) if (now[k] > session.current.cards[k]) rec({ type: 'card', level: levelId, kind: k });
    session.current.cards = now;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board]);
  useEffect(() => {
    if (reached) play('success');
  }, [reached?.id]);

  // Shared drag system: drop pieces, scenes and cards into panels.
  useEffect(() => {
    useDragStore.setState({
      onDrop: (p: DragPayload, panel: number | null) => {
        if (p.kind === 'panel') {
          if (panel !== null && p.from !== undefined) g.swapPanels(p.from, panel);
          return;
        }
        if (p.kind === 'piece' && p.from !== undefined) {
          if (panel === null) g.removePiece(p.from, p.id);
          else if (panel !== p.from) g.movePiece(p.from, panel, p.id);
          return;
        }
        if (panel !== null) place(panel, p.id);
      },
    });
    return () => useDragStore.setState({ onDrop: null });
  });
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

  /** Panels whose facts caused something in panel i (threads of fate). */
  const threads = useMemo(() => {
    const panelOf: Record<string, number> = {};
    sim.panelEvents.forEach((evs, i) => evs.forEach((e) => (panelOf[e.id] = i)));
    return sim.panelEvents.map((evs, i) => [...new Set(evs.flatMap((e) => (e.cause && panelOf[e.cause] !== undefined && panelOf[e.cause] < i ? [panelOf[e.cause]] : [])))]);
  }, [sim]);

  if (g.levelId !== levelId) return null;

  function place(panel: number, id: string) {
    if (DB.scenes[id]) g.placeScene(panel, id);
    else if (g.placePiece(panel, id) !== 'ok') {
      play('deny');
      return;
    }
    play('place');
  }

  const branch = activeBranch(grimoire);
  const prior = branch.canon[levelId];
  const tales = levelId === PROLOGUE.id ? [PROLOGUE.id] : WOLF_CYCLE.tales;
  const nextTale = tales[tales.indexOf(levelId) + 1];
  const forks = !!prior || tales.slice(tales.indexOf(levelId) + 1).some((x) => branch.canon[x]);
  const position = levelId === PROLOGUE.id ? t('grimoire.prologue') : `${t('grimoire.cycle.wolf')} · ${WOLF_CYCLE.tales.indexOf(levelId) + 1} / ${WOLF_CYCLE.tales.length}`;
  const allEvents = [...sim.final.events, ...(sim.final.dreams ?? [])];

  const seal = () => {
    if (!reached) return;
    sealTale(levelId, reached.id, board);
    rec({ type: 'win', level: levelId, activeMs: performance.now() - session.current.start });
    rec({ type: 'ending', level: levelId, ending: reached.id, fork: forks });
    session.current.won = true;
    setSealed(true);
    play('page');
  };

  return (
    <div className="screen game premium tale-screen">
      <header className="game-top tale-bar">
        <button className="medallion back" onClick={() => go({ name: 'grimoire' })} aria-label={t('common.back')}>
          <Icon name="back" />
        </button>
        <div className="title-cartouche">
          <span className="chapter-tag">{position}</span>
          <h2>{t(`level.${level.id}.title`)}</h2>
          <p className="goal-ribbon">{t(`level.${level.id}.goal`)}</p>
        </div>
        <div className="ending-seals" aria-live="polite">
          {level.endings!.map((e) => (
            <span key={e.id} className={`ending-seal tier-${e.tier} ${reached?.id === e.id ? 'reached' : ''} ${prior?.ending === e.id ? 'canon' : ''}`} title={`${t(`ending.tier.${e.tier}`)}: ${t(`level.${level.id}.ending.${e.id}`)}`}>
              {reached?.id === e.id ? '◆' : '◇'}
              <small>{t(`ending.tier.${e.tier}`)}</small>
            </span>
          ))}
        </div>
      </header>

      <div className="tale-layout">
        <main ref={boardRef} className={`board ${dragging ? 'is-dragging' : ''}`}>
          <div className="board-grid" style={{ gridTemplateColumns: `repeat(${grid.cols}, ${grid.width}px)` }}>
            {board.map((p, i) => (
              <div className="panel-wrap" key={i} style={{ width: grid.width, height: grid.height }}>
                <PanelView
                  index={i}
                  panel={p}
                  state={sim.snapshots[i] ?? null}
                  events={visibleEvents(sim.panelEvents[i] ?? [])}
                  allEvents={sim.panelEvents[i] ?? []}
                  skipped={sim.skipped.find((s) => s.panel === i)?.reason}
                  over={over === i}
                  interactive
                  onTapPanel={(x) => g.selected && place(x, g.selected)}
                  onTapPiece={(x, id) => (g.selected && g.selected !== id ? place(x, g.selected) : g.removePiece(x, id))}
                  dream={!!sim.ink?.dreams.includes(i)}
                  onToggleDream={(level.ink ?? 0) > 0 ? g.toggleDream : undefined}
                  threads={threads[i]}
                  unpaid={sim.ink?.unpaid.filter((u) => u.panel === i).map((u) => u.token)}
                  location={sim.locations?.[i]}
                />
              </div>
            ))}
          </div>
        </main>
        <div className={`minds-drawer ${minds ? 'open' : ''}`}>
          <MindsPage world={sim.final} cast={level.cast} all={allEvents} map={level.map} />
        </div>
      </div>

      <div className="toolbar">
        <button className="medallion" onClick={g.undo} disabled={!g.past.length} aria-label={t('game.undo')} title={t('game.undo')}>
          <Icon name="undo" />
        </button>
        <button className="medallion" onClick={g.redo} disabled={!g.future.length} aria-label={t('game.redo')} title={t('game.redo')}>
          <Icon name="redo" />
        </button>
        <button className="medallion" onClick={() => g.reset()} aria-label={t('game.reset')} title={t('game.reset')}>
          <Icon name="reset" />
        </button>
        <button className="medallion minds-btn" onClick={() => setMinds((v) => !v)} aria-pressed={minds} aria-label={t('grimoire.minds')} title={t('grimoire.minds')}>
          <Icon name="eye" />
        </button>
        <p className="selection-line" aria-live="polite">
          {reached ? t('grimoire.ending_reached', { tier: t(`ending.tier.${reached.tier}`), name: t(`level.${level.id}.ending.${reached.id}`) }) : g.selected ? t('game.selected', { name: name(g.selected) }) : t('grimoire.write_hint')}
        </p>
        {reached && (
          <button className="finish-btn" onClick={() => setEnding(reached)}>
            {t('grimoire.seal')}
          </button>
        )}
      </div>

      {tip && (
        <div className="tale-tip" role="status">
          <p>{t(tip)}</p>
          <button className="btn secondary small" onClick={() => markShown(`tip:${levelId}`)}>
            {t('grimoire.tip_ok')}
          </button>
        </div>
      )}
      <FateTray level={level} sim={sim} selected={g.selected} onSelect={g.select} />
      <Palette level={level} selected={g.selected} onSelect={g.select} />

      {ending && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={t(`level.${level.id}.ending.${ending.id}`)}>
          <div className={`modal ending-card tier-${ending.tier}`}>
            <p className="ending-tier">{t(`ending.tier.${ending.tier}`)}</p>
            <h2>{t(`level.${level.id}.ending.${ending.id}`)}</h2>
            <p>{t(`level.${level.id}.ending.${ending.id}.desc`)}</p>
            {!sealed && forks && <p className="ending-fork">{t('grimoire.fork_note')}</p>}
            {!sealed ? (
              <div className="modal-actions">
                <button className="btn" onClick={seal}>
                  {t('grimoire.seal_confirm')}
                </button>
                <button className="btn secondary" onClick={() => setEnding(null)}>
                  {t('grimoire.keep_writing')}
                </button>
              </div>
            ) : (
              <div className="modal-actions">
                {nextTale && (
                  <button className="btn" onClick={() => go({ name: 'tale', levelId: nextTale })}>
                    {t('grimoire.next_tale', { title: t(`level.${nextTale}.title`) })}
                  </button>
                )}
                <button className="btn secondary" onClick={() => go({ name: 'grimoire' })}>
                  {t('grimoire.back_to_book')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      <DragGhost />
    </div>
  );
}
