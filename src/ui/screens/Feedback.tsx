import '../grimoire/grimoire.css';
import { useEffect, useState } from 'react';
import { emptyFeedback, exportFeedbackFile, loadFeedback, saveFeedback, type FeedbackAnswers } from '../../game/feedback';
import { loadPlaytest } from '../../game/playtest';
import { useApp } from '../../store/appStore';
import { Icon } from '../components/Icon';
import { useT } from '../hooks/useT';

const BUILD = import.meta.env.VITE_BUILD ?? 'playtest';

/** Simple playtest questionnaire. Everything stays on this device until the player exports it. */
export function Feedback() {
  const t = useT();
  const go = useApp((s) => s.go);
  const playtest = useApp((s) => s.save.settings.playtest);
  const setSetting = useApp((s) => s.setSetting);
  const [f, setF] = useState<FeedbackAnswers>(emptyFeedback());
  const [saved, setSaved] = useState(false);
  useEffect(() => void loadFeedback().then(setF), []);
  const upd = <K extends keyof FeedbackAnswers>(k: K, v: FeedbackAnswers[K]) => {
    const next = { ...f, [k]: v };
    setF(next);
    setSaved(false);
    void saveFeedback(next).then(() => setSaved(true));
  };
  const scale = (k: 'fun' | 'clarity' | 'difficulty', label: string, low: string, high: string) => (
    <fieldset className="fb-q">
      <legend>{label}</legend>
      <div className="fb-scale">
        <small>{low}</small>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} className={`fb-opt ${f[k] === n ? 'on' : ''}`} aria-pressed={f[k] === n} onClick={() => upd(k, n)}>
            {n}
          </button>
        ))}
        <small>{high}</small>
      </div>
    </fieldset>
  );
  const choice = <K extends 'continueIntent' | 'confusing' | 'favourite' | 'device'>(k: K, label: string, options: NonNullable<FeedbackAnswers[K]>[]) => (
    <fieldset className="fb-q">
      <legend>{label}</legend>
      <div className="fb-choices">
        {options.map((o) => (
          <button key={o} className={`fb-opt ${f[k] === o ? 'on' : ''}`} aria-pressed={f[k] === o} onClick={() => upd(k, o as FeedbackAnswers[K])}>
            {t(`feedback.opt.${o}`)}
          </button>
        ))}
      </div>
    </fieldset>
  );
  const exportAll = async () => {
    const data = exportFeedbackFile(f, playtest ? await loadPlaytest() : null, useApp.getState().save.grimoire, BUILD);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = 'twisted-tales-feedback.json';
    a.click();
  };
  const mech = ['minds', 'whispers', 'rumours', 'dreams', 'echoes', 'branches', 'none'] as const;
  return (
    <div className="screen feedback">
      <header className="screen-head">
        <button className="icon-btn" onClick={() => go({ name: 'chronicle' })} aria-label={t('common.back')}>
          <Icon name="back" />
        </button>
        <h2>{t('feedback.title')}</h2>
      </header>
      <p className="setting-note">{t('feedback.privacy')}</p>
      {scale('fun', t('feedback.q.fun'), t('feedback.low.fun'), t('feedback.high.fun'))}
      {scale('clarity', t('feedback.q.clarity'), t('feedback.low.clarity'), t('feedback.high.clarity'))}
      {scale('difficulty', t('feedback.q.difficulty'), t('feedback.low.difficulty'), t('feedback.high.difficulty'))}
      {choice('continueIntent', t('feedback.q.continue'), ['yes', 'maybe', 'no'])}
      {choice('favourite', t('feedback.q.favourite'), [...mech])}
      {choice('confusing', t('feedback.q.confusing'), [...mech])}
      {choice('device', t('feedback.q.device'), ['phone', 'tablet', 'desktop'])}
      <fieldset className="fb-q">
        <legend id="fb-comment-label">{t('feedback.q.comment')}</legend>
        <textarea aria-labelledby="fb-comment-label" className="fb-comment" maxLength={2000} rows={4} value={f.comment} onChange={(e) => upd('comment', e.target.value)} />
      </fieldset>
      <label className="fb-stats">
        <input type="checkbox" checked={playtest} onChange={(e) => setSetting('playtest', e.target.checked)} /> {t('feedback.include_stats')}
      </label>
      <div className="modal-actions">
        <button className="btn" onClick={() => void exportAll()}>
          {t('feedback.export')}
        </button>
        {saved && <span className="fb-saved">{t('feedback.saved')}</span>}
      </div>
    </div>
  );
}

/** Shown once when the game is opened from a playtest link (?playtest): asks for consent to local statistics. */
export function PlaytestConsent() {
  const t = useT();
  const seen = useApp((s) => s.save.seen);
  const ready = useApp((s) => s.ready);
  const setSetting = useApp((s) => s.setSetting);
  const markShown = useApp((s) => s.markShown);
  if (!ready || typeof window === 'undefined' || !new URLSearchParams(window.location.search).has('playtest') || seen.includes('playtest_asked')) return null;
  const answer = (yes: boolean) => {
    setSetting('playtest', yes);
    markShown('playtest_asked');
  };
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={t('feedback.consent_title')}>
      <div className="modal playtest-consent">
        <h2>{t('feedback.consent_title')}</h2>
        <p>{t('feedback.consent_text')}</p>
        <div className="modal-actions">
          <button className="btn" onClick={() => answer(true)}>
            {t('feedback.consent_yes')}
          </button>
          <button className="btn secondary" onClick={() => answer(false)}>
            {t('feedback.consent_no')}
          </button>
        </div>
      </div>
    </div>
  );
}
