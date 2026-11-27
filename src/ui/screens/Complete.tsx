import { LEVELS_BY_ID } from '../../data/levels';
import { nextLevel } from '../../game/progression';
import { useApp } from '../../store/appStore';
import { Frame, Seal } from '../components/Ornament';
import { useT } from '../hooks/useT';

export function Complete({ levelId }: { levelId: string }) {
  const t = useT();
  const go = useApp((s) => s.go);
  const progress = useApp((s) => s.save.levels[levelId]);
  const level = LEVELS_BY_ID[levelId];
  const isUnlocked = useApp((s) => s.isUnlocked);
  const recordPlayback = useApp((s) => s.recordPlayback);
  const board = useApp((s) => s.finishedBoard);
  const cand = nextLevel(levelId);
  const next = cand && isUnlocked(cand.id) ? cand : undefined;
  const seals = progress?.seals;
  return (
    <div className="screen complete">
      <Frame className="complete-card">
        <h2 className="the-end">{t('complete.title')}</h2>
        <p className="complete-level">{t(`level.${levelId}.title`)}</p>
        <h3>{t('complete.seals')}</h3>
        <div className="seal-row">
          <div className="seal-item" style={{ animationDelay: '0.1s' }}>
            <Seal on={!!seals?.written} label={t('complete.seal.written')} />
            <small>{t('complete.seal.written')}</small>
          </div>
          <div className="seal-item" style={{ animationDelay: '0.4s' }}>
            <Seal on={!!seals?.unaided} label={t('complete.seal.unaided')} />
            <small>{t('complete.seal.unaided')}</small>
          </div>
          <div className="seal-item" style={{ animationDelay: '0.7s' }}>
            <Seal on={!!seals?.economy} label={t('complete.seal.economy', { n: level.parPanels })} />
            <small>{t('complete.seal.economy', { n: level.parPanels })}</small>
          </div>
        </div>
        <div className="modal-actions">
          {next && (
            <button className="btn" onClick={() => go({ name: 'game', levelId: next.id })}>
              {t('complete.next')}
            </button>
          )}
          <button className="btn secondary" onClick={() => board && recordPlayback(board, levelId)}>
            {t('complete.replay')}
          </button>
          {level.custom ? (
            <button className="btn secondary" onClick={() => go({ name: 'editor' })}>
              {t('complete.to_editor')}
            </button>
          ) : (
            <button className="btn secondary" onClick={() => go({ name: 'book', mode: level.mode })}>
              {t('complete.to_book')}
            </button>
          )}
        </div>
      </Frame>
    </div>
  );
}
