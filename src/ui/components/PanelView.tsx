import { memo } from 'react';
import { DB } from '../../data/world';
import type { Panel, StoryEvent, WorldState } from '../../engine/types';
import { captionOf } from '../../story/narrate';
import { stagePanel, type Staged } from '../../story/staging';
import { bondBadge, panelVisuals, type Effect } from '../../story/visualState';
import { CharacterArt } from '../../art/characters';
import { ObjectArt } from '../../art/objects';
import { SceneStage } from '../../art/scenes/SceneStage';
import { BondBadge, EffectLayer } from '../art/Effects';
import { useDragSource } from '../hooks/useDrag';
import { useName, useT } from '../hooks/useT';
import { useApp } from '../../store/appStore';
import { isFateToken, parseToken } from '../../engine/fate/tokens';
import { tokenLabel } from '../grimoire/labels';

interface ActorProps {
  panel: number;
  s: Staged;
  state: WorldState | null;
  interactive: boolean;
  effects: Effect[];
  onTap: (panel: number, id: string) => void;
  paint: boolean;
}

/** One character on the stage: positioned, posed, draggable/removable. */
function Actor({ panel, s, state, interactive, effects, onTap, paint }: ActorProps) {
  const name = useName();
  const t = useT();
  const drag = useDragSource({ kind: 'piece', id: s.id, from: panel }, () => onTap(panel, s.id));
  const emotion = state?.chars[s.id]?.emotion ?? 'neutral';
  const ghost = state?.chars[s.id] && !state.chars[s.id].alive;
  const asleep = state?.chars[s.id]?.curses.includes('eternal_sleep');
  const props = interactive
    ? { role: 'button', tabIndex: 0, 'aria-label': t('a11y.remove', { name: name(s.id) }), ...drag, onClick: (e: React.MouseEvent) => e.stopPropagation() }
    : {};
  return (
    <div className={`actor ${interactive ? 'draggable' : ''} ${ghost ? 'is-ghost' : ''} ${asleep ? 'is-asleep' : ''} ${effects.includes('run') ? 'fled' : ''}`} style={{ left: `${s.x * 100}%` }} {...props}>
      <CharacterArt id={s.id} emotion={emotion} pose={s.pose} facing={s.facing} holding={s.holding} title={name(s.id)} paint={paint} />
      <EffectLayer effects={effects.filter((e) => e !== 'run')} />
      <span className="actor-name">{name(s.id)}</span>
    </div>
  );
}

function PropToken({ panel, id, interactive, onTap }: { panel: number; id: string; interactive: boolean; onTap: (p: number, id: string) => void }) {
  const name = useName();
  const t = useT();
  const drag = useDragSource({ kind: 'piece', id, from: panel }, () => onTap(panel, id));
  return (
    <span className="prop-token" title={name(id)} {...(interactive ? { role: 'button', tabIndex: 0, 'aria-label': t('a11y.remove', { name: name(id) }), ...drag, onClick: (e: React.MouseEvent) => e.stopPropagation() } : {})}>
      <ObjectArt id={id} size={22} />
    </span>
  );
}

/** Grimoire: a Whisper or Rumour card placed in a panel. */
function FateChip({ panel, id, interactive, onTap, unpaid, events }: { panel: number; id: string; interactive: boolean; onTap: (p: number, id: string) => void; unpaid: boolean; events: StoryEvent[] }) {
  const name = useName();
  const t = useT();
  const drag = useDragSource({ kind: 'piece', id, from: panel }, () => onTap(panel, id));
  const kind = parseToken(id)?.kind ?? 'whisper';
  const label = tokenLabel(id, t, name, events);
  return (
    <span
      data-token={id}
      className={`fate-chip ${kind} ${unpaid ? 'unpaid' : ''}`}
      title={unpaid ? `${label} — ${t('grimoire.no_ink')}` : label}
      {...(interactive ? { role: 'button', tabIndex: 0, 'aria-label': t('a11y.remove', { name: label }), ...drag, onClick: (e: React.MouseEvent) => e.stopPropagation() } : {})}
    >
      <span className="fate-chip-kind">{t(`grimoire.card.${kind}`)}</span>
      <span className="fate-chip-text">{label}</span>
    </span>
  );
}

interface Props {
  index: number;
  panel: Panel;
  state: WorldState | null;
  events: StoryEvent[];
  /** All events of the panel incl. quiet ones (for staging). */
  allEvents?: StoryEvent[];
  skipped?: 'empty' | 'no_scene' | 'no_actors';
  over?: boolean;
  interactive?: boolean;
  onTapPanel?: (i: number) => void;
  onTapPiece?: (i: number, id: string) => void;
  maxCaptions?: number;
  /** Grimoire: this panel is (paid as) a Dream. */
  dream?: boolean;
  onToggleDream?: (i: number) => void;
  /** Grimoire: panels whose facts caused something here (threads of fate). */
  threads?: number[];
  /** Grimoire: cards in this panel that could not be paid for. */
  unpaid?: string[];
  /** Grimoire: where the story really took this panel (may differ from the card = the destination). */
  location?: string | null;
}

export const PanelView = memo(function PanelView({
  index,
  panel,
  state,
  events,
  allEvents,
  skipped,
  over,
  interactive = false,
  onTapPanel,
  onTapPiece,
  maxCaptions = 2,
  dream,
  onToggleDream,
  threads,
  unpaid,
  location,
}: Props) {
  const t = useT();
  const name = useName();
  const quality = useApp((s) => s.save.settings.quality ?? 'high');
  const scene = location && DB.scenes[location] ? DB.scenes[location] : panel.scene ? DB.scenes[panel.scene] : null;
  const rerouted = !!location && !!panel.scene && location !== panel.scene;
  const pieces = panel.slots.filter((s): s is string => !!s);
  const chars = pieces.filter((p) => DB.characters[p]);
  const items = pieces.filter((p) => DB.items[p]);
  const cards = pieces.filter((p) => isFateToken(p));
  const visuals = panelVisuals(events);
  const staged = stagePanel(chars, items, allEvents ?? events, state, scene?.rule ?? null);
  const captions = events.slice(0, maxCaptions).map((e) => {
    const c = captionOf(e);
    const p: Record<string, string> = {};
    for (const [k, v] of Object.entries(c.ids)) p[k] = name(v);
    return { id: e.id, text: t(c.key, p) };
  });
  const more = events.length - captions.length;
  const tap = onTapPiece ?? (() => undefined);

  const actors = staged.map((s) => (
    <Actor key={s.id} panel={index} s={s} state={state} interactive={interactive} effects={visuals.effects[s.id] ?? []} onTap={tap} paint={quality === 'high'} />
  ));
  const badges = staged
    .filter((s) => s.target && staged.findIndex((o) => o.id === s.target) > staged.indexOf(s))
    .map((s) => {
      const o = staged.find((x) => x.id === s.target)!;
      const b = bondBadge(state, s.id, o.id);
      return b ? (
        <span key={`${s.id}-${o.id}`} className="stage-badge" style={{ left: `${((s.x + o.x) / 2) * 100}%` }}>
          <BondBadge badge={b} label={t(`bond.${b}`)} />
        </span>
      ) : null;
    });

  return (
    <div
      className={`panel ${over ? 'over' : ''} ${scene ? '' : 'no-scene'} ${dream ? 'is-dream' : ''} ${panel.dream && !dream ? 'dream-unpaid' : ''}`}
      data-drop-panel={index}
      role={interactive ? 'group' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={t('a11y.panel', { n: index + 1 })}
      onClick={() => onTapPanel?.(index)}
      onKeyDown={(e) => {
        if (interactive && (e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) {
          e.preventDefault();
          onTapPanel?.(index);
        }
      }}
    >
      {scene ? (
        <SceneStage sceneId={scene.id} mood={visuals.mood} particles={quality === 'high'} crowd={staged.length >= 3}>
          {actors}
          {badges}
        </SceneStage>
      ) : (
        <div className="stage stage-empty">
          <div className="stage-actors">{actors}</div>
        </div>
      )}
      <div className="panel-frame" aria-hidden />
      <div className="panel-num">{index + 1}</div>
      {scene && (
        <div className={`panel-scene-name ${rerouted ? 'rerouted' : ''}`} title={rerouted ? t('game.location_route', { target: t(`scene.${panel.scene}.name`), place: t(`scene.${scene.id}.name`) }) : undefined}>
          {rerouted && <span className="route-target">{t(`scene.${panel.scene}.name`)} → </span>}
          {t(`scene.${scene.id}.name`)}
        </div>
      )}
      {items.length > 0 && (
        <div className="prop-tray">
          {items.map((id) => (
            <PropToken key={id} panel={index} id={id} interactive={interactive} onTap={tap} />
          ))}
        </div>
      )}
      {cards.length > 0 && (
        <div className="fate-tray-panel">
          {cards.map((id) => (
            <FateChip key={id} panel={index} id={id} interactive={interactive} onTap={tap} unpaid={!!unpaid?.includes(id)} events={state?.events ?? []} />
          ))}
        </div>
      )}
      {onToggleDream && (
        <button
          className={`dream-toggle ${panel.dream ? 'on' : ''}`}
          aria-pressed={!!panel.dream}
          title={t(panel.dream ? 'grimoire.wake' : 'grimoire.dream')}
          aria-label={t(panel.dream ? 'grimoire.wake' : 'grimoire.dream')}
          onClick={(e) => {
            e.stopPropagation();
            onToggleDream(index);
          }}
        >
          ☾
        </button>
      )}
      {dream && <div className="dream-label">{t('grimoire.dreaming')}</div>}
      {!!threads?.length && (
        <div className="thread-marks" title={t('grimoire.thread_from', { panels: threads.map((p) => p + 1).join(', ') })}>
          {threads.map((p) => (
            <span key={p} className="thread-mark">
              ↶ {p + 1}
            </span>
          ))}
        </div>
      )}
      {!scene && pieces.length === 0 && <div className="panel-placeholder">{t('game.panel_empty')}</div>}
      {skipped === 'no_scene' && pieces.length > 0 && <div className="panel-warning">{t('game.panel_needs_scene')}</div>}
      {skipped === 'no_actors' && scene && <div className="panel-warning">{t('game.panel_needs_actor')}</div>}
      {captions.length > 0 && (
        <div className="captions">
          {captions.map((c, i) => (
            <p key={c.id} className="caption">
              {i === 0 && more > 0 && <span className="caption-more">+{more}</span>}
              {c.text}
            </p>
          ))}
        </div>
      )}
    </div>
  );
});
