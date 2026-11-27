import { useEffect, useMemo, useState } from 'react';
import { LEVELS_BY_ID } from '../../data/levels';
import { DB } from '../../data/world';
import { simulate } from '../../engine/simulate';
import { useApp } from '../../store/appStore';
import { visibleEvents } from '../../story/narrate';
import { PanelView } from '../components/PanelView';
import { useT } from '../hooks/useT';
import { EVENT_SFX, play } from '../../audio/sfx';

/** Plays the finished story as an animated comic, panel by panel. */
export function Playback({ levelId }: { levelId: string }) {
  const t = useT();
  const go = useApp((s) => s.go);
  const board = useApp((s) => s.finishedBoard);
  const reduced = useApp((s) => s.save.settings.reducedMotion);
  const level = LEVELS_BY_ID[levelId];
  const sim = useMemo(() => simulate(level, board ?? [], DB), [level, board]);
  const used = useMemo(() => (board ?? []).map((p, i) => ({ p, i })).filter(({ i }) => !sim.skipped.some((s) => s.panel === i)), [board, sim]);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (step >= used.length) {
      go(level.sandbox ? { name: 'game', levelId } : { name: 'complete', levelId });
      return;
    }
    play('page');
    // One sound per caption, timed with the caption reveal animation.
    const evs = visibleEvents(sim.panelEvents[used[step].i]).slice(0, 6);
    const timers = evs.map((e, k) => setTimeout(() => play(EVENT_SFX[e.type] ?? 'event'), 350 + k * 600));
    const h = setTimeout(() => setStep((s) => s + 1), Math.max(reduced ? 2600 : 3200, 900 + evs.length * 600));
    return () => {
      clearTimeout(h);
      timers.forEach(clearTimeout);
    };
  }, [step, used, sim, go, levelId, reduced, level]);

  if (!board) return null;
  const cur = used[Math.min(step, used.length - 1)];
  if (!cur) return null;
  const events = visibleEvents(sim.panelEvents[cur.i]);
  return (
    <div className="screen playback" onClick={() => setStep((s) => s + 1)}>
      <h2 className="playback-title">{t(`level.${levelId}.title`)}</h2>
      <div className="playback-stage" key={step}>
        <PanelView index={cur.i} panel={cur.p} state={sim.snapshots[cur.i]} events={events} maxCaptions={6} />
        {events.length === 0 && <p className="caption">{t('playback.nothing')}</p>}
      </div>
      <div className="playback-dots">
        {used.map((_, i) => (
          <span key={i} className={i <= step ? 'on' : ''} />
        ))}
      </div>
      <button className="btn secondary skip" onClick={(e) => { e.stopPropagation(); go(level.sandbox ? { name: 'game', levelId } : { name: 'complete', levelId }); }}>
        {t('playback.skip')}
      </button>
    </div>
  );
}
