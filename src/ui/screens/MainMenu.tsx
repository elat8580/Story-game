import { LEVELS } from '../../data/levels';
import { DB } from '../../data/world';
import { useApp } from '../../store/appStore';
import { Portrait } from '../art/Portrait';
import { Icon } from '../components/Icon';
import { Frame } from '../components/Ornament';
import { useT } from '../hooks/useT';
import { play } from '../../audio/sfx';
import { DEV } from '../dev';

const PARADE = ['adrian', 'rose', 'victor', 'eleanor', 'cedric', 'roland', 'oliver', 'felix'];

export function MainMenu() {
  const t = useT();
  const go = useApp((s) => s.go);
  const save = useApp((s) => s.save);
  const done = LEVELS.filter((l) => save.levels[l.id]?.completed).length;
  const nav = (s: Parameters<typeof go>[0]) => () => {
    play('page');
    go(s);
  };
  return (
    <div className="screen menu">
      <div className="curtain left" aria-hidden />
      <div className="curtain right" aria-hidden />
      <Frame className="title-frame">
        <h1 className="title">
          <span className="title-main">{t('app.title')}</span>
          <span className="title-sub">{t('app.subtitle')}</span>
        </h1>
      </Frame>
      <div className="parade" aria-hidden>
        {PARADE.map((id, i) => (
          <div key={id} className="parade-actor" style={{ animationDelay: `${i * 0.35}s` }}>
            <Portrait def={DB.characters[id]} emotion={i % 3 === 0 ? 'joy' : i % 3 === 1 ? 'love' : 'neutral'} size={44} />
          </div>
        ))}
      </div>
      <nav className="menu-buttons">
        <button className="btn big" onClick={nav({ name: 'book' })}>
          <Icon name="book" /> {t('menu.play')}
        </button>
        <div className="menu-row">
          <button className="btn secondary" onClick={nav({ name: 'characters' })}>
            <Icon name="people" /> {t('menu.characters')}
          </button>
          <button className="btn secondary" onClick={nav({ name: 'scenes' })}>
            <Icon name="map" /> {t('menu.scenes')}
          </button>
          <button className="btn secondary" onClick={nav({ name: 'settings' })}>
            <Icon name="gear" /> {t('menu.settings')}
          </button>
        </div>
      </nav>
      <div className="progress-bar" aria-label={t('menu.progress', { done, total: LEVELS.length })}>
        <div className="progress-fill" style={{ width: `${(done / LEVELS.length) * 100}%` }} />
        <span>{t('menu.progress', { done, total: LEVELS.length })}</span>
      </div>
      <p className="proto-note">{t('menu.prototype_note')}</p>
      {DEV && (
        <div className="menu-row dev-tools" aria-label={t('dev.menu')}>
          <button className="btn secondary" onClick={nav({ name: 'editor' })}>
            {t('dev.editor')}
          </button>
          <button className="btn secondary" onClick={nav({ name: 'artsheet' })}>
            {t('dev.artsheet')}
          </button>
        </div>
      )}
    </div>
  );
}
