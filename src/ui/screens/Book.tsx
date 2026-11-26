import { LEVELS } from '../../data/levels';
import { useApp } from '../../store/appStore';
import { Icon } from '../components/Icon';
import { Frame, Seal } from '../components/Ornament';
import { useT } from '../hooks/useT';
import { play } from '../../audio/sfx';

export function Book() {
  const t = useT();
  const go = useApp((s) => s.go);
  const save = useApp((s) => s.save);
  const isUnlocked = useApp((s) => s.isUnlocked);
  const chapters = [...new Set(LEVELS.filter((l) => l.mode === 'story').map((l) => l.chapter))];
  return (
    <div className="screen book">
      <header className="screen-head">
        <button className="icon-btn" onClick={() => go({ name: 'menu' })} aria-label={t('common.back')}>
          <Icon name="back" />
        </button>
        <h2>{t('book.title')}</h2>
      </header>
      {chapters.map((ch) => (
        <Frame key={ch} className="chapter-page">
          <div className="chapter-head">
            <span className="chapter-num">{t('book.chapter', { n: ch })}</span>
            <h3>{t(`chapter.${ch}.title`)}</h3>
            <p>{t(`chapter.${ch}.desc`)}</p>
          </div>
          <ol className="level-list">
            {LEVELS.filter((l) => l.chapter === ch && l.mode === 'story').map((l) => {
              const p = save.levels[l.id];
              const unlocked = isUnlocked(l.id);
              return (
                <li key={l.id}>
                  <button
                    className={`level-card ${p?.completed ? 'done' : ''}`}
                    disabled={!unlocked}
                    onClick={() => {
                      play('page');
                      go({ name: 'game', levelId: l.id });
                    }}
                  >
                    <span className="level-index">{l.index}</span>
                    <span className="level-info">
                      <strong>{t(`level.${l.id}.title`)}</strong>
                      <small>{unlocked ? t(`level.${l.id}.goal`) : t('common.locked')}</small>
                      <span className="level-meta">
                        {t('level.panels', { n: l.panels })} ·{' '}
                        <span className="diff" aria-label={`${t('level.difficulty')} ${l.difficulty}/5`}>
                          {Array.from({ length: 5 }, (_, i) => (
                            <i key={i} className={i < l.difficulty ? 'on' : ''} />
                          ))}
                        </span>
                      </span>
                    </span>
                    <span className="level-seals">
                      {unlocked ? (
                        <>
                          <Seal on={!!p?.seals.written} label={t('complete.seal.written')} />
                          <Seal on={!!p?.seals.unaided} label={t('complete.seal.unaided')} />
                          <Seal on={!!p?.seals.economy} label={t('complete.seal.economy', { n: l.parPanels })} />
                        </>
                      ) : (
                        <Icon name="lock" />
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </Frame>
      ))}
    </div>
  );
}
