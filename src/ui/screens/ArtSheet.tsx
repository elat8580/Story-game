import { CHARACTERS } from '../../data/characters';
import { SCENES } from '../../data/world';
import type { Emotion } from '../../engine/types';
import { useApp } from '../../store/appStore';
import { idleStyle } from '../art/Portrait';
import { CharacterArt } from '../../art/characters';
import { POSES } from '../../story/staging';
import { hasPuppet } from '../../art/puppet/styles';
import { SceneArt } from '../art/SceneArt';
import { BondBadge, EffectLayer, MoodOverlay } from '../art/Effects';
import { EVENT_VISUALS, type Badge, type Effect, type SceneMood } from '../../story/visualState';
import { Icon } from '../components/Icon';
import { useT } from '../hooks/useT';

const EMOTIONS: Emotion[] = ['neutral', 'joy', 'love', 'sadness', 'anger', 'fear', 'jealousy', 'surprise', 'guilt', 'regret', 'hatred'];
const MOODS: SceneMood[] = ['romance', 'celebration', 'ruined', 'storm', 'danger', 'gossip', 'peace'];
const BADGES: Badge[] = ['crush', 'couple', 'engaged', 'married', 'friends', 'enemies', 'broken'];

/** Developer art QA sheet (?dev): every character × every emotion, every effect, mood and badge. */
export function ArtSheet() {
  const t = useT();
  const go = useApp((s) => s.go);
  const effects = [...new Set(Object.values(EVENT_VISUALS).flatMap((r) => [r.actor, r.target, r.other]).filter(Boolean))] as Effect[];
  return (
    <div className="screen artsheet">
      <header className="screen-head">
        <button className="icon-btn" onClick={() => go({ name: 'menu' })} aria-label={t('common.back')}>
          <Icon name="back" />
        </button>
        <h2>{t('dev.artsheet')}</h2>
      </header>
      <table className="art-table">
        <thead>
          <tr>
            <th />
            {EMOTIONS.map((e) => (
              <th key={e}>{t(`emotion.${e}`)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CHARACTERS.map((c) => (
            <tr key={c.id}>
              <th>
                {t(`char.${c.id}.name`)}
                <br />
                <small>{idleStyle(c)}</small>
              </th>
              {EMOTIONS.map((e) => (
                <td key={e}>
                  <CharacterArt id={c.id} emotion={e} crop={hasPuppet(c.id) ? 'bust' : 'full'} height={hasPuppet(c.id) ? 72 : 56} paint={false} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Poses</h3>
      {CHARACTERS.filter((c) => hasPuppet(c.id)).map((c) => (
        <div key={c.id} className="art-row pose-row">
          {POSES.map((p) => (
            <figure key={p}>
              <CharacterArt id={c.id} pose={p} emotion="neutral" height={110} paint={false} holding={p === 'kneel_propose' ? 'ring' : null} />
              <figcaption>{p}</figcaption>
            </figure>
          ))}
        </div>
      ))}
      <h3>{t('dev.effects')}</h3>
      <div className="art-row">
        {effects.map((e) => (
          <figure key={e} className="art-fx">
            <CharacterArt id={CHARACTERS[0].id} height={56} paint={false} />
            <EffectLayer effects={[e]} />
            <figcaption>{e}</figcaption>
          </figure>
        ))}
      </div>
      <h3>{t('dev.moods')}</h3>
      <div className="art-row">
        {MOODS.map((m) => (
          <figure key={m} className="art-mood">
            <SceneArt scene={SCENES[0]} className="scene-svg" />
            <MoodOverlay mood={m} />
            <figcaption>{m}</figcaption>
          </figure>
        ))}
      </div>
      <div className="art-row">
        {BADGES.map((b) => (
          <figure key={b}>
            <BondBadge badge={b} label={t(`bond.${b}`)} />
            <figcaption>{t(`bond.${b}`)}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
