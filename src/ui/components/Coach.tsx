/**
 * In-context tutorial: a small callout above the palette that reacts to what the
 * player has actually built (no modal, no forced clicks). Shown on the first
 * level and once for hints on the second; dismissible at any time.
 */
import type { Board } from '../../engine/types';
import { useApp } from '../../store/appStore';
import { Icon } from './Icon';
import { useT } from '../hooks/useT';

export function Coach({ levelId, board, won }: { levelId: string; board: Board; won: boolean }) {
  const t = useT();
  const seen = useApp((s) => s.save.seen);
  const markShown = useApp((s) => s.markShown);
  const key = levelId === 'S01' ? 'tutorial_s01' : levelId === 'S02' ? 'tutorial_hint' : null;
  if (!key || seen.includes(key)) return null;
  let step: string;
  if (key === 'tutorial_hint') step = 'coach.hint';
  else {
    const scene = board.some((p) => p.scene);
    const people = Math.max(0, ...board.map((p) => p.slots.filter(Boolean).length));
    step = won ? 'coach.won' : !scene ? 'coach.scene' : people < 2 ? 'coach.characters' : 'coach.try';
  }
  return (
    <div className="coach" role="status" aria-live="polite">
      <span className="coach-icon" aria-hidden>
        <Icon name={step === 'coach.won' ? 'star' : 'hint'} size={20} />
      </span>
      <p>{t(step)}</p>
      <button className="coach-close" onClick={() => markShown(key)} aria-label={t('coach.dismiss')}>
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}

/** First visit of Devil or Achievement Mode: what is new there. */
export function ModeIntro({ mode }: { mode: 'devil' | 'achievement' }) {
  const t = useT();
  const seen = useApp((s) => s.save.seen.includes(`intro_${mode}`));
  const markShown = useApp((s) => s.markShown);
  if (seen) return null;
  return (
    <div className="modal-backdrop">
      <div className={`modal mode-intro intro-${mode}`} role="dialog" aria-modal="true" aria-labelledby="intro-title">
        <h3 id="intro-title">{t(`intro.${mode}.title`)}</h3>
        <ul>
          {[1, 2, 3, 4].map((i) => (
            <li key={i}>{t(`intro.${mode}.${i}`)}</li>
          ))}
        </ul>
        <button className="btn" onClick={() => markShown(`intro_${mode}`)} autoFocus>
          {t('intro.start')}
        </button>
      </div>
    </div>
  );
}
