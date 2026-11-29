/** Player-facing meta screens: statistics, achievements, the collection of rewards, and discovery banners. */
import { useEffect, useState } from 'react';
import { ACHIEVEMENT_LEVELS, DEVIL_LEVELS, LEVELS, STORY_LEVELS } from '../../data/levels';
import { CHARACTERS } from '../../data/characters';
import { SCENES } from '../../data/world';
import { EASTER_EGGS } from '../../game/eggs';
import { completedCount, sealCount } from '../../game/progression';
import { ACHIEVEMENTS, REWARDS, type RewardKind } from '../../game/rewards';
import { useApp } from '../../store/appStore';
import { CharacterArt } from '../../art/characters';
import { SceneStage } from '../../art/scenes/SceneStage';
import { Icon } from '../components/Icon';
import { Frame } from '../components/Ornament';
import { useT } from '../hooks/useT';
import { play } from '../../audio/sfx';

function Head({ title, extra }: { title: string; extra?: string }) {
  const t = useT();
  const go = useApp((s) => s.go);
  return (
    <header className="screen-head">
      <button className="icon-btn" onClick={() => go({ name: 'chronicle' })} aria-label={t('common.back')}>
        <Icon name="back" />
      </button>
      <h2>{title}</h2>
      {extra && <span className="count">{extra}</span>}
    </header>
  );
}

export function Stats() {
  const t = useT();
  const save = useApp((s) => s.save);
  const rows: [string, string | number][] = [
    ['stats.stories', `${completedCount(save, STORY_LEVELS)} / ${STORY_LEVELS.length}`],
    ['stats.devil', `${completedCount(save, DEVIL_LEVELS)} / ${DEVIL_LEVELS.length}`],
    ['stats.challenges', `${completedCount(save, ACHIEVEMENT_LEVELS)} / ${ACHIEVEMENT_LEVELS.length}`],
    ['stats.seals', `${sealCount(save)} / ${LEVELS.length * 3}`],
    ['stats.achievements', `${save.achievements.length} / ${ACHIEVEMENTS.length}`],
    ['stats.secrets', `${save.eggs.length} / ${EASTER_EGGS.length}`],
    ['stats.characters', `${save.seenCharacters.length} / ${CHARACTERS.length}`],
    ['stats.scenes', `${save.seenScenes.length} / ${SCENES.length}`],
    ['stats.finished', save.stats.storiesFinished],
    ['stats.hints', save.stats.hintsUsed],
    ['stats.placed', save.stats.panelsPlaced],
    ['stats.playbacks', save.stats.playbacks],
    ['stats.sandbox', save.stats.sandboxStories],
  ];
  return (
    <div className="screen meta stats">
      <Head title={t('stats.title')} />
      <Frame className="stats-card">
        <dl>
          {rows.map(([k, v]) => (
            <div key={k} className="stat-row">
              <dt>{t(k)}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </Frame>
    </div>
  );
}

export function Achievements() {
  const t = useT();
  const save = useApp((s) => s.save);
  return (
    <div className="screen meta achievements">
      <Head title={t('achievements.title')} extra={`${save.achievements.length}/${ACHIEVEMENTS.length}`} />
      <ul className="ach-list">
        {ACHIEVEMENTS.map((a) => {
          const got = save.achievements.includes(a.id);
          const pr = a.progress?.(save);
          return (
            <li key={a.id} className={`ach-item ${got ? 'got' : ''}`}>
              <span className="ach-emblem" aria-hidden>
                <Icon name={got ? 'trophy' : 'lock'} size={26} />
              </span>
              <span className="ach-text">
                <strong>{t(`achievement.${a.id}.title`)}</strong>
                <small>{t(`achievement.${a.id}.desc`)}</small>
                {pr && !got && (
                  <span className="ach-bar" aria-label={`${pr[0]}/${pr[1]}`}>
                    <i style={{ width: `${(pr[0] / pr[1]) * 100}%` }} />
                    <em>
                      {pr[0]}/{pr[1]}
                    </em>
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const TABS: RewardKind[] = ['frame', 'cover', 'title', 'skin', 'illustration', 'note'];

export function Collection() {
  const t = useT();
  const save = useApp((s) => s.save);
  const setCosmetic = useApp((s) => s.setCosmetic);
  const setSkin = useApp((s) => s.setSkin);
  const [tab, setTab] = useState<RewardKind>('frame');
  const items = REWARDS.filter((r) => r.kind === tab);
  const got = (id: string) => !!REWARDS.find((r) => r.id === id)?.req(save);
  const total = REWARDS.filter((r) => r.req(save)).length;
  return (
    <div className="screen meta collection">
      <Head title={t('collection.title')} extra={`${total}/${REWARDS.length}`} />
      <div className="seg tabs" role="tablist">
        {TABS.map((k) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {t(`collection.tab.${k}`)}
          </button>
        ))}
      </div>
      <div className="reward-grid">
        {items.map((r) => {
          const open = got(r.id);
          const selected =
            (r.kind === 'frame' && save.cosmetics.frame === r.id) ||
            (r.kind === 'cover' && save.cosmetics.cover === r.id) ||
            (r.kind === 'title' && save.cosmetics.title === r.id) ||
            (r.kind === 'skin' && save.cosmetics.skins[r.character!] === r.id);
          const choose = () => {
            if (!open) return;
            play('place');
            if (r.kind === 'frame') setCosmetic('frame', r.id);
            if (r.kind === 'cover') setCosmetic('cover', r.id);
            if (r.kind === 'title') setCosmetic('title', r.id);
            if (r.kind === 'skin') setSkin(r.character!, selected ? null : r.id);
          };
          const selectable = ['frame', 'cover', 'title', 'skin'].includes(r.kind);
          return (
            <article key={r.id} className={`reward-card kind-${r.kind} ${open ? '' : 'locked'} ${selected ? 'selected' : ''}`}>
              <div className="reward-art">
                {r.kind === 'frame' && <div className={`frame-sample frame-${r.id}`} />}
                {r.kind === 'cover' && <div className={`cover-sample cover-${r.id}`} />}
                {r.kind === 'title' && <Icon name="quill" size={34} />}
                {r.kind === 'skin' && (
                  <div className="skin-sample" style={{ filter: open ? r.filter : 'grayscale(1) brightness(0.4)' }}>
                    <CharacterArt id={r.character!} crop="bust" paint={false} />
                  </div>
                )}
                {r.kind === 'illustration' && (open ? <SceneStage sceneId={r.scene!} thumb /> : <Icon name="lock" size={34} />)}
                {r.kind === 'note' && <Icon name={open ? 'book' : 'lock'} size={34} />}
              </div>
              <div className="reward-text">
                <strong>{open || r.kind !== 'note' ? t(`reward.${r.kind}.${r.id}`) : '? ? ?'}</strong>
                {r.kind === 'note' && open && <p className="chronicle">{t(`reward.note_text.${r.id}`)}</p>}
                {r.kind === 'skin' && <small>{t(`char.${r.character}.name`)}</small>}
                <small>{open ? (r.kind === 'illustration' ? t(`scene.${r.scene}.name`) : '') : t(r.how)}</small>
                {selectable && open && (
                  <button className={`btn small ${selected ? '' : 'secondary'}`} onClick={choose} aria-pressed={selected}>
                    {selected ? t('collection.in_use') : t('collection.use')}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

/** Banner for newly earned achievements, rewards and discovered secrets (each secret has its own animation). */
export function NoticeBanner() {
  const t = useT();
  const notice = useApp((s) => s.notices[0]);
  const dismiss = useApp((s) => s.dismissNotice);
  useEffect(() => {
    if (!notice) return;
    play(notice.kind === 'egg' ? 'success' : 'hint');
    const h = setTimeout(dismiss, 3400);
    return () => clearTimeout(h);
  }, [notice, dismiss]);
  if (!notice) return null;
  const egg = notice.kind === 'egg' ? EASTER_EGGS.find((e) => e.id === notice.id) : undefined;
  const reward = notice.kind === 'reward' ? REWARDS.find((r) => r.id === notice.id) : undefined;
  const title =
    notice.kind === 'egg' ? t(`egg.${notice.id}`) : notice.kind === 'achievement' ? t(`achievement.${notice.id}.title`) : t(`reward.${reward!.kind}.${notice.id}`);
  return (
    <div className={`notice notice-${notice.kind} ${egg ? `egg-${egg.anim}` : ''}`} role="status" onClick={dismiss}>
      <div className="notice-fx" aria-hidden>
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} style={{ ['--i' as string]: i }} />
        ))}
      </div>
      <span className="notice-kind">{t(`notice.${notice.kind}`)}</span>
      <strong>{title}</strong>
      {egg && <small>{t('notice.egg_hint')}</small>}
    </div>
  );
}
