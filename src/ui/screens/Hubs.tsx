import '../grimoire/grimoire.css';
/** Classic Tales (the 130 original levels: Story, Devil, Achievement) and the Chronicle (characters, scenes, rewards, stats). */
import { ACHIEVEMENT_LEVELS, DEVIL_LEVELS, LEVELS, STORY_LEVELS } from '../../data/levels';
import type { LevelMode } from '../../engine/types';
import { achievementUnlockChapter, completedCount, continueLevel, DEVIL_UNLOCK_CHAPTER, modeUnlocked } from '../../game/progression';
import { play } from '../../audio/sfx';
import { useApp } from '../../store/appStore';
import { Icon } from '../components/Icon';
import { useT } from '../hooks/useT';

function Head({ title }: { title: string }) {
  const t = useT();
  const go = useApp((s) => s.go);
  return (
    <header className="screen-head">
      <button className="icon-btn" onClick={() => go({ name: 'menu' })} aria-label={t('common.back')}>
        <Icon name="back" />
      </button>
      <h2>{title}</h2>
    </header>
  );
}

export function Classic() {
  const t = useT();
  const go = useApp((s) => s.go);
  const save = useApp((s) => s.save);
  const done = completedCount(save);
  const next = continueLevel(save);
  const nav = (s: Parameters<typeof go>[0]) => () => {
    play('page');
    go(s);
  };
  const modes: { mode: LevelMode; levels: number; lockKey: string }[] = [
    { mode: 'story', levels: STORY_LEVELS.length, lockKey: '' },
    { mode: 'devil', levels: DEVIL_LEVELS.length, lockKey: t('menu.unlock_after', { n: DEVIL_UNLOCK_CHAPTER }) },
    { mode: 'achievement', levels: ACHIEVEMENT_LEVELS.length, lockKey: t('menu.unlock_after', { n: achievementUnlockChapter(1) }) },
  ];
  return (
    <div className="screen hub classic-hub">
      <Head title={t('classic.title')} />
      <p className="book-subtitle">{t('classic.subtitle')}</p>
      {next && (
        <button className="btn big continue-btn" onClick={nav({ name: 'game', levelId: next.id })}>
          <Icon name="play" /> {t(done === 0 ? 'menu.begin' : 'menu.continue', { title: t(`level.${next.id}.title`) })}
        </button>
      )}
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
      </nav>
      <div className="progress-bar" aria-label={t('menu.progress', { done, total: LEVELS.length })}>
        <div className="progress-fill" style={{ width: `${(done / LEVELS.length) * 100}%` }} />
        <span>{t('menu.progress', { done, total: LEVELS.length })}</span>
      </div>
    </div>
  );
}

export function Chronicle() {
  const t = useT();
  const go = useApp((s) => s.go);
  const items: { to: Parameters<typeof go>[0]; icon: Parameters<typeof Icon>[0]['name']; label: string }[] = [
    { to: { name: 'characters' }, icon: 'people', label: t('menu.characters') },
    { to: { name: 'scenes' }, icon: 'map', label: t('menu.scenes') },
    { to: { name: 'collection' }, icon: 'gem', label: t('menu.collection') },
    { to: { name: 'achievements' }, icon: 'trophy', label: t('menu.achievements') },
    { to: { name: 'stats' }, icon: 'chart', label: t('menu.stats') },
    { to: { name: 'feedback' }, icon: 'quill', label: t('feedback.title') },
  ];
  return (
    <div className="screen hub chronicle-hub">
      <Head title={t('menu.chronicle')} />
      <p className="book-subtitle">{t('chronicle.subtitle')}</p>
      <nav className="chronicle-grid">
        {items.map((x) => (
          <button key={x.label} className="btn secondary chronicle-item" onClick={() => { play('page'); go(x.to); }}>
            <Icon name={x.icon} /> {x.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
