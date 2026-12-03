import { useMemo, useState } from 'react';
import { DB } from '../../data/world';
import { mindOf, type KnowledgeGrade } from '../../engine/fate/minds';
import type { StoryEvent, StoryMap, WorldState } from '../../engine/types';
import { knowsWay, positionOf } from '../../engine/fate/routes';
import { captionOf } from '../../story/narrate';
import { Portrait } from '../art/Portrait';
import { useName, useT } from '../hooks/useT';

const GRADE_ICON: Record<KnowledgeGrade, string> = { witnessed: '👁', told: '✉', doubted: '?', believed_lie: '✗', echo: '↺' };

/**
 * The Page of Minds: what each character knows — and how (saw it, was told, doubts it,
 * believes a lie, remembers it from an earlier tale) — what they feel, fear, hide and dreamt.
 */
export function MindsPage({ world, cast, all, map }: { world: WorldState; cast: string[]; all: StoryEvent[]; map?: StoryMap }) {
  const t = useT();
  const name = useName();
  const [who, setWho] = useState(cast[0]);
  const mind = useMemo(() => mindOf(world, who), [world, who]);
  const byId = useMemo(() => Object.fromEntries(all.map((e) => [e.id, e])), [all]);
  const say = (e: StoryEvent) => {
    const c = captionOf(e);
    const p: Record<string, string> = {};
    for (const [k, v] of Object.entries(c.ids)) p[k] = name(v);
    return t(c.key, p);
  };
  const def = DB.characters[who];
  return (
    <aside className="minds-page" aria-label={t('grimoire.minds')}>
      <h3 className="minds-title">{t('grimoire.minds')}</h3>
      <div className="minds-cast" role="tablist">
        {cast.map((id) => (
          <button key={id} role="tab" aria-selected={who === id} className={`minds-face ${who === id ? 'active' : ''} ${world.chars[id]?.alive === false ? 'dead' : ''}`} onClick={() => setWho(id)} title={name(id)}>
            <Portrait def={DB.characters[id]} emotion={world.chars[id]?.emotion ?? 'neutral'} size={36} />
          </button>
        ))}
      </div>
      <div className="mind">
        <p className="mind-head">
          <strong>{name(who)}</strong> · {t(`emotion.${mind.emotion}`)}
          {!mind.alive && <span className="mind-tag"> · {t(mind.ghost ? 'grimoire.ghost' : 'grimoire.dead')}</span>}
        </p>
        {map && (
          <p className="mind-line">
            <span className="mind-label">{t('grimoire.is_at')}</span> {t(`scene.${positionOf(world, map, who)}.name`)}
            {knowsWay(world, who) && <small className="mind-changed"> · {t('grimoire.knows_way')}</small>}
          </p>
        )}
        <p className="mind-line">
          <span className="mind-label">{t('grimoire.wants')}</span> {t(`motive.${mind.motivation}`)}{mind.motivation !== def.motivation && <small className="mind-changed"> {t('grimoire.changed_motive', { was: t(`motive.${def.motivation}`) })}</small>}
        </p>
        {mind.fears.length > 0 && (
          <p className="mind-line">
            <span className="mind-label">{t('grimoire.fears')}</span> {mind.fears.map(name).join(', ')}
          </p>
        )}
        {mind.feelings.length > 0 && (
          <ul className="mind-feelings">
            {mind.feelings.map((f) => (
              <li key={f.other}>
                {f.love ? '♥ ' : ''}
                {name(f.other)}: <span className={f.aff >= 0 ? 'warm' : 'cold'}>{t('grimoire.affection', { n: f.aff })}</span>, <span className={f.trust >= 0 ? 'warm' : 'cold'}>{t('grimoire.trust', { n: f.trust })}</span>
              </li>
            ))}
          </ul>
        )}
        <h4>{t('grimoire.knows')}</h4>
        {mind.knows.length === 0 && <p className="mind-empty">{t('grimoire.knows_nothing')}</p>}
        <ul className="mind-facts">
          {mind.knows.slice(0, 8).map(({ event, grade }) => (
            <li key={event.id} className={`fact grade-${grade}`}>
              <span className="grade" title={t(`grimoire.grade.${grade}`)} aria-label={t(`grimoire.grade.${grade}`)}>
                {GRADE_ICON[grade]}
              </span>
              <span>
                {event.type === 'lie' ? t('grimoire.lie_about', { a: name(event.target ?? event.actor) }) : say(event)}
                {event.cause && byId[event.cause] && <small className="because"> ↶ {say(byId[event.cause])}</small>}
              </span>
            </li>
          ))}
        </ul>
        {mind.hides.length > 0 && (
          <>
            <h4>{t('grimoire.hides')}</h4>
            <ul className="mind-facts">
              {mind.hides.map((e) => (
                <li key={e.id} className="fact secret">{say(e)}</li>
              ))}
            </ul>
          </>
        )}
        {mind.dreams.length > 0 && (
          <>
            <h4>{t('grimoire.dreamt')}</h4>
            <ul className="mind-facts">
              {mind.dreams.filter((e) => !e.quiet).map((e) => (
                <li key={e.id} className="fact dreamt">☾ {say(e)}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </aside>
  );
}
