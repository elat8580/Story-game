import { LEVELS } from '../../data/levels';
import { GRIMOIRE_BY_ID } from '../../data/grimoire/wolf';
import { nextTale } from '../../game/grimoire/next';
import { activeBranch, defaultGrimoire } from '../../game/grimoire/state';
import { DB } from '../../data/world';
import { completedCount, continueLevel } from '../../game/progression';
import { useApp } from '../../store/appStore';
import { Portrait } from '../art/Portrait';
import { Icon } from '../components/Icon';
import { Frame } from '../components/Ornament';
import { useT } from '../hooks/useT';
import { play } from '../../audio/sfx';
import { DEV } from '../dev';

const PARADE = ['adrian', 'rose', 'victor', 'eleanor', 'lucifer', 'cedric', 'grim', 'felix'];

export function MainMenu() {
  const t = useT();
  const go = useApp((s) => s.go);
  const save = useApp((s) => s.save);
  const done = completedCount(save);
  const isCanon = (id: string) => !!activeBranch(save.grimoire ?? defaultGrimoire()).canon[id];
  const nav = (s: Parameters<typeof go>[0]) => () => {
    play('page');
    go(s);
  };
  const last = save.last;
  const grimoireNext = nextTale(save.grimoire);
  const classicNext = continueLevel(save);
  // Continue: what was played last; otherwise the Grimoire (main campaign).
  const cont: { screen: Parameters<typeof go>[0]; title: string } | null =
    last?.kind === 'level' && LEVELS.some((l) => l.id === last.id)
      ? { screen: { name: 'game', levelId: (classicNext ?? { id: last.id }).id }, title: t(`level.${(classicNext ?? { id: last.id }).id}.title`) }
      : grimoireNext
        ? { screen: { name: 'tale', levelId: last?.kind === 'tale' && GRIMOIRE_BY_ID[last.id] && !isCanon(last.id) ? last.id : grimoireNext }, title: t(`level.${last?.kind === 'tale' && GRIMOIRE_BY_ID[last.id] && !isCanon(last.id) ? last.id : grimoireNext}.title`) }
        : null;
  const title = save.cosmetics.title;
  return (
    <div className="screen menu">
      <div className="curtain left" aria-hidden />
      <div className="curtain right" aria-hidden />
      <Frame className="title-frame">
        <h1 className="title">
          <span className="title-main">{t('app.title')}</span>
          <span className="title-sub">{t('app.subtitle')}</span>
        </h1>
        {title !== 'none' && <p className="player-title">{t(`reward.title.${title}`)}</p>}
      </Frame>
      <div className="parade" aria-hidden>
        {PARADE.map((id, i) => (
          <div key={id} className="parade-actor" style={{ animationDelay: `${i * 0.35}s` }}>
            <Portrait def={DB.characters[id]} emotion={i % 3 === 0 ? 'joy' : i % 3 === 1 ? 'love' : 'neutral'} size={44} />
          </div>
        ))}
      </div>
      {cont && (
        <button className="btn big continue-btn" onClick={nav(cont.screen)}>
          <Icon name="play" /> {t(last || done ? 'menu.continue' : 'menu.begin', { title: cont.title })}
        </button>
      )}
      <button className="grimoire-entry" onClick={nav({ name: 'grimoire' })}>
        <span className="grimoire-entry-kicker">{t('grimoire.main_campaign')}</span>
        <strong>{t('grimoire.title')}</strong>
        <small>{t('grimoire.subtitle')}</small>
      </button>
      <nav className="mode-cards" aria-label={t('menu.modes')}>
        <button className="mode-card mode-classic" onClick={nav({ name: 'classic' })}>
          <span className="mode-emblem" aria-hidden>
            <Icon name="book" size={28} />
          </span>
          <span className="mode-text">
            <strong>{t('classic.title')}</strong>
            <small>{t('menu.progress', { done, total: LEVELS.length })}</small>
          </span>
        </button>
        <button className="mode-card mode-sandbox" onClick={nav({ name: 'game', levelId: 'SANDBOX' })}>
          <span className="mode-emblem" aria-hidden>
            <Icon name="quill" size={28} />
          </span>
          <span className="mode-text">
            <strong>{t('mode.sandbox')}</strong>
            <small>{t('menu.sandbox_desc')}</small>
          </span>
        </button>
      </nav>
      <nav className="menu-row menu-extras" aria-label={t('menu.more')}>
        <button className="btn secondary" onClick={nav({ name: 'chronicle' })}>
          <Icon name="book" /> {t('menu.chronicle')}
        </button>
        <button className="btn secondary" onClick={nav({ name: 'settings' })}>
          <Icon name="gear" /> {t('menu.settings')}
        </button>
      </nav>
      <div className="progress-bar" aria-label={t('menu.progress', { done, total: LEVELS.length })}>
        <div className="progress-fill" style={{ width: `${(done / LEVELS.length) * 100}%` }} />
        <span>{t('menu.progress', { done, total: LEVELS.length })}</span>
      </div>
      {DEV && (
        <div className="menu-row dev-tools" aria-label={t('dev.menu')}>
          <button className="btn secondary" onClick={nav({ name: 'editor' })}>
            {t('dev.editor')}
          </button>
          <button className="btn secondary" onClick={nav({ name: 'artsheet' })}>
            {t('dev.artsheet')}
          </button>
          <button className="btn secondary" onClick={nav({ name: 'pivots' })}>
            {t('dev.pivots')}
          </button>
          <button className="btn secondary" onClick={() => useApp.getState().devCompleteAll()}>
            {t('dev.complete_all')}
          </button>
        </div>
      )}
    </div>
  );
}
