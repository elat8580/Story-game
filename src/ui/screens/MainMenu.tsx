import { ACHIEVEMENT_LEVELS, DEVIL_LEVELS, LEVELS, STORY_LEVELS } from '../../data/levels';
import { DB } from '../../data/world';
import type { LevelMode } from '../../engine/types';
import { achievementUnlockChapter, completedCount, continueLevel, DEVIL_UNLOCK_CHAPTER, modeUnlocked } from '../../game/progression';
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
  const nav = (s: Parameters<typeof go>[0]) => () => {
    play('page');
    go(s);
  };
  const modes: { mode: LevelMode; levels: number; lockKey: string }[] = [
    { mode: 'story', levels: STORY_LEVELS.length, lockKey: '' },
    { mode: 'devil', levels: DEVIL_LEVELS.length, lockKey: t('menu.unlock_after', { n: DEVIL_UNLOCK_CHAPTER }) },
    { mode: 'achievement', levels: ACHIEVEMENT_LEVELS.length, lockKey: t('menu.unlock_after', { n: achievementUnlockChapter(1) }) },
  ];
  const title = save.cosmetics.title;
  const next = continueLevel(save);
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
      {next && (
        <button className="btn big continue-btn" onClick={nav({ name: 'game', levelId: next.id })}>
          <Icon name="play" /> {t(done === 0 ? 'menu.begin' : 'menu.continue', { title: t(`level.${next.id}.title`) })}
        </button>
      )}
      <button className="grimoire-entry" onClick={nav({ name: 'grimoire' })}>
        <span className="grimoire-entry-kicker">{t('grimoire.main_campaign')}</span>
        <strong>{t('grimoire.title')}</strong>
        <small>{t('grimoire.subtitle')}</small>
      </button>
      <nav className="mode-cards" aria-label={t('menu.modes')}>
        {modes.map(({ mode, levels, lockKey }) => {
          const open = modeUnlocked(save, mode);
          const n = completedCount(save, mode === 'story' ? STORY_LEVELS : mode === 'devil' ? DEVIL_LEVELS : ACHIEVEMENT_LEVELS);
          return (
            <button key={mode} className={`mode-card mode-${mode}`} disabled={!open} onClick={nav({ name: 'book', mode })}>
              <span className="mode-emblem" aria-hidden>
                <Icon name={open ? (mode === 'story' ? 'book' : mode === 'devil' ? 'flame' : 'star') : 'lock'} size={28} />
              </span>
              <span className="mode-text">
                <strong>{t(`mode.${mode}`)}</strong>
                <small>{open ? t('menu.mode_progress', { done: n, total: levels }) : lockKey}</small>
              </span>
            </button>
          );
        })}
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
        <button className="btn secondary" onClick={nav({ name: 'characters' })}>
          <Icon name="people" /> {t('menu.characters')}
        </button>
        <button className="btn secondary" onClick={nav({ name: 'scenes' })}>
          <Icon name="map" /> {t('menu.scenes')}
        </button>
        <button className="btn secondary" onClick={nav({ name: 'collection' })}>
          <Icon name="gem" /> {t('menu.collection')}
        </button>
        <button className="btn secondary" onClick={nav({ name: 'achievements' })}>
          <Icon name="trophy" /> {t('menu.achievements')}
        </button>
        <button className="btn secondary" onClick={nav({ name: 'stats' })}>
          <Icon name="chart" /> {t('menu.stats')}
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
