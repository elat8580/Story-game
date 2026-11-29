import { CHARACTERS } from '../../data/characters';
import { SCENES } from '../../data/world';
import { useApp } from '../../store/appStore';
import { Portrait } from '../art/Portrait';
import { SceneArt } from '../art/SceneArt';
import { Icon } from '../components/Icon';
import { useT } from '../hooks/useT';

export function Characters() {
  const t = useT();
  const go = useApp((s) => s.go);
  const seen = useApp((s) => s.save.seenCharacters);
  return (
    <div className="screen library">
      <header className="screen-head">
        <button className="icon-btn" onClick={() => go({ name: 'chronicle' })} aria-label={t('common.back')}>
          <Icon name="back" />
        </button>
        <h2>{t('characters.title')}</h2>
        <span className="count">
          {seen.length}/{CHARACTERS.length}
        </span>
      </header>
      <div className="lib-grid">
        {CHARACTERS.map((c) => {
          const known = seen.includes(c.id);
          return (
            <article key={c.id} className={`lib-card ${known ? '' : 'unknown'}`}>
              <div className="lib-art">
                <Portrait def={c} size={64} emotion={known ? 'joy' : 'neutral'} />
              </div>
              <div className="lib-text">
                <h3>{known ? t(`char.${c.id}.name`) : '? ? ?'}</h3>
                {known ? (
                  <>
                    <p>{t(`char.${c.id}.desc`)}</p>
                    <p className="lib-meta">
                      <strong>{t('characters.traits')}:</strong> {c.traits.map((x) => t(`trait.${x}`)).join(', ')}
                    </p>
                    <p className="lib-meta">
                      <strong>{t('characters.love_style')}:</strong> {t(`lovestyle.${c.loveStyle}`)}
                    </p>
                    <p className="lib-meta">
                      <strong>{t('characters.motive')}:</strong> {t(`motive.${c.motivation}`)}
                    </p>
                  </>
                ) : (
                  <p>{t('characters.locked')}</p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function Scenes() {
  const t = useT();
  const go = useApp((s) => s.go);
  const seen = useApp((s) => s.save.seenScenes);
  return (
    <div className="screen library">
      <header className="screen-head">
        <button className="icon-btn" onClick={() => go({ name: 'chronicle' })} aria-label={t('common.back')}>
          <Icon name="back" />
        </button>
        <h2>{t('scenes.title')}</h2>
        <span className="count">
          {seen.length}/{SCENES.length}
        </span>
      </header>
      <div className="lib-grid">
        {SCENES.map((s) => {
          const known = seen.includes(s.id);
          return (
            <article key={s.id} className={`lib-card scene ${known ? '' : 'unknown'}`}>
              <div className="lib-scene-art">
                <SceneArt scene={s} className="scene-svg" />
              </div>
              <div className="lib-text">
                <h3>{known ? t(`scene.${s.id}.name`) : '? ? ?'}</h3>
                <p>{known ? t(`scene.${s.id}.desc`) : t('scenes.locked')}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
