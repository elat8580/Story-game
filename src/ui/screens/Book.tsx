import type { LevelDef, LevelMode } from '../../engine/types';
import { achievementUnlockChapter, categoryUnlocked, MODE_LEVELS, modeUnlocked } from '../../game/progression';
import { useApp } from '../../store/appStore';
import { Icon } from '../components/Icon';
import { ModeIntro } from '../components/Coach';
import { Frame, Seal } from '../components/Ornament';
import { useT } from '../hooks/useT';
import { play } from '../../audio/sfx';

/** The book of levels for one mode: Story chapters, Devil acts or Achievement categories. */
export function Book({ mode = 'story' }: { mode?: LevelMode }) {
  const t = useT();
  const go = useApp((s) => s.go);
  const save = useApp((s) => s.save);
  const isUnlocked = useApp((s) => s.isUnlocked);
  const levels = MODE_LEVELS[mode];
  const groups = [...new Set(levels.map((l) => l.chapter))];
  const head = (ch: number) =>
    mode === 'story'
      ? { tag: t('book.chapter', { n: ch }), title: t(`chapter.${ch}.title`), desc: t(`chapter.${ch}.desc`) }
      : mode === 'devil'
        ? { tag: t('devil.act', { n: ch }), title: t(`devil.act.${ch}.title`), desc: t(`devil.act.${ch}.desc`) }
        : { tag: t('ach.category', { n: ch }), title: t(`ach.cat.${ch}.title`), desc: t(`ach.cat.${ch}.desc`) };
  if (!modeUnlocked(save, mode))
    return (
      <div className="screen book">
        <header className="screen-head">
          <button className="icon-btn" onClick={() => go({ name: 'classic' })} aria-label={t('common.back')}>
            <Icon name="back" />
          </button>
          <h2>{t(`book.title.${mode}`)}</h2>
        </header>
        <p className="book-subtitle">{t('common.locked')}</p>
      </div>
    );
  return (
    <div className={`screen book book-${mode} cover-${save.cosmetics.cover}`}>
      <header className="screen-head">
        <button className="icon-btn" onClick={() => go({ name: 'classic' })} aria-label={t('common.back')}>
          <Icon name="back" />
        </button>
        <h2>{t(`book.title.${mode}`)}</h2>
      </header>
      {(mode === 'devil' || mode === 'achievement') && <ModeIntro mode={mode} />}
      {mode !== 'story' && <p className="book-subtitle">{t(mode === 'devil' ? 'devil.subtitle' : 'ach.subtitle')}</p>}
      {groups.map((ch) => {
        const h = head(ch);
        const locked = mode === 'achievement' && !categoryUnlocked(save, ch);
        return (
          <Frame key={ch} className={`chapter-page ${locked ? 'locked' : ''}`}>
            <div className="chapter-head">
              <span className="chapter-num">{h.tag}</span>
              <h3>{h.title}</h3>
              <p>{locked ? t('book.category_locked', { n: achievementUnlockChapter(ch) }) : h.desc}</p>
            </div>
            <ol className="level-list">
              {levels.filter((l) => l.chapter === ch).map((l) => (
                <LevelCard key={l.id} level={l} unlocked={isUnlocked(l.id)} progress={save.levels[l.id]} />
              ))}
            </ol>
          </Frame>
        );
      })}
    </div>
  );
}

function LevelCard({ level: l, unlocked, progress: p }: { level: LevelDef; unlocked: boolean; progress?: { completed: boolean; seals: { written: boolean; unaided: boolean; economy: boolean } } }) {
  const t = useT();
  const go = useApp((s) => s.go);
  return (
    <li>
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
            {t('level.panels', { n: l.panels })}
            {l.constraints?.length ? ` · ${t('level.rules', { n: l.constraints.length })}` : ''} ·{' '}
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
}
