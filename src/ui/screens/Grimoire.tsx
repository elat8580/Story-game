import { GRIMOIRE_BY_ID, GRIMOIRE_TALES, PROLOGUE, WOLF_CYCLE } from '../../data/grimoire/wolf';
import { activeBranch, defaultGrimoire, taleOpen } from '../../game/grimoire/state';
import { play } from '../../audio/sfx';
import { useApp } from '../../store/appStore';
import { Icon } from '../components/Icon';
import { useT } from '../hooks/useT';
import '../grimoire/grimoire.css';

/** The Grimoire of Fate: the Prologue, the Wolf cycle and the map of canons (branches of fate). */
export function Grimoire() {
  const t = useT();
  const go = useApp((s) => s.go);
  const seen = useApp((s) => s.save.seen);
  const grimoire = useApp((s) => s.save.grimoire) ?? defaultGrimoire();
  const switchBranch = useApp((s) => s.switchBranch);
  const markShown = useApp((s) => s.markShown);
  const branch = activeBranch(grimoire);
  const found = (tale: string, ending: string) => seen.includes(`ending:${tale}:${ending}`);
  const total = GRIMOIRE_TALES.reduce((n, l) => n + l.endings!.length, 0);
  const discovered = GRIMOIRE_TALES.reduce((n, l) => n + l.endings!.filter((e) => found(l.id, e.id)).length, 0);
  const open = (id: string) => () => {
    play('page');
    go({ name: 'tale', levelId: id });
  };
  const endingName = (tale: string, ending: string) => t(`level.${tale}.ending.${ending}`);
  const tierOf = (tale: string, ending: string) => GRIMOIRE_BY_ID[tale].endings!.find((e) => e.id === ending)?.tier ?? 'bright';

  const TaleCard = ({ id, locked }: { id: string; locked: boolean }) => {
    const l = GRIMOIRE_BY_ID[id];
    const canon = branch.canon[id];
    return (
      <button className={`tale-card ${locked ? 'locked' : ''} ${canon ? `canon tier-${tierOf(id, canon.ending)}` : ''}`} disabled={locked} onClick={open(id)}>
        <span className="tale-card-title">
          {locked && <Icon name="lock" size={16} />} {t(`level.${id}.title`)}
        </span>
        <span className="tale-card-canon">{canon ? endingName(id, canon.ending) : locked ? t('grimoire.locked') : t('grimoire.untold')}</span>
        <span className="tale-card-seals" aria-label={t('grimoire.endings_found')}>
          {l.endings!.map((e) => (
            <span key={e.id} className={`mini-seal tier-${e.tier} ${found(id, e.id) ? 'found' : ''}`} title={found(id, e.id) ? endingName(id, e.id) : t(`ending.tier.${e.tier}`)}>
              {found(id, e.id) ? '◆' : '◇'}
            </span>
          ))}
        </span>
      </button>
    );
  };

  return (
    <div className="screen grimoire-hub">
      <header className="screen-header">
        <button className="medallion back" onClick={() => go({ name: 'menu' })} aria-label={t('common.back')}>
          <Icon name="back" />
        </button>
        <h2>{t('grimoire.title')}</h2>
      </header>
      <p className="book-subtitle">{t('grimoire.subtitle')}</p>
      <p className="grimoire-progress">{t('grimoire.discovered', { n: discovered, total })}</p>
      {!seen.includes('intro_grimoire') && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={t('grimoire.intro.title')}>
          <div className="modal grimoire-intro">
            <h2>{t('grimoire.intro.title')}</h2>
            <ul>
              <li>{t('grimoire.intro.minds')}</li>
              <li>{t('grimoire.intro.endings')}</li>
              <li>{t('grimoire.intro.echoes')}</li>
              <li>{t('grimoire.intro.whispers')}</li>
              <li>{t('grimoire.intro.dreams')}</li>
            </ul>
            <button className="btn" onClick={() => markShown('intro_grimoire')}>
              {t('grimoire.intro.go')}
            </button>
          </div>
        </div>
      )}

      <section className="grimoire-section">
        <h3>{t('grimoire.prologue')}</h3>
        <TaleCard id={PROLOGUE.id} locked={false} />
      </section>

      <section className="grimoire-section">
        <h3>{t('grimoire.cycle.wolf')}</h3>
        <div className="tale-row">
          {WOLF_CYCLE.tales.map((id) => (
            <TaleCard key={id} id={id} locked={!taleOpen(grimoire, WOLF_CYCLE.tales, id)} />
          ))}
        </div>
      </section>

      <section className="grimoire-section">
        <h3>{t('grimoire.branches')}</h3>
        <p className="grimoire-note">{t('grimoire.branches_note')}</p>
        <ol className="branch-list">
          {grimoire.branches.map((b, i) => {
            const path = WOLF_CYCLE.tales.filter((x) => b.canon[x]);
            return (
              <li key={b.id} className={`branch ${b.id === grimoire.active ? 'active' : ''}`}>
                <span className="branch-name">{t('grimoire.branch', { n: i + 1 })}</span>
                {b.forkedAt && <small className="branch-fork">{t('grimoire.forked_at', { title: t(`level.${b.forkedAt}.title`) })}</small>}
                <span className="branch-path">
                  {path.length === 0 && <em>{t('grimoire.untold')}</em>}
                  {path.map((x) => (
                    <span key={x} className={`path-step tier-${tierOf(x, b.canon[x].ending)}`}>
                      {endingName(x, b.canon[x].ending)}
                    </span>
                  ))}
                </span>
                {b.id === grimoire.active ? (
                  <span className="branch-current">{t('grimoire.current')}</span>
                ) : (
                  <button className="btn secondary small" onClick={() => switchBranch(b.id)}>
                    {t('grimoire.follow')}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
