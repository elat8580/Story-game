import { memo } from 'react';
import { DB } from '../../data/world';
import type { Panel, StoryEvent, WorldState } from '../../engine/types';
import { captionOf } from '../../story/narrate';
import { Portrait } from '../art/Portrait';
import { ItemArt } from '../art/ItemArt';
import { SceneArt } from '../art/SceneArt';
import { useDragSource } from '../hooks/useDrag';
import { BondBadge, EffectLayer, MoodOverlay } from '../art/Effects';
import { bondBadge, panelVisuals, type Effect } from '../../story/visualState';
import { Fragment } from 'react';
import { useName, useT } from '../hooks/useT';

interface PieceProps {
  panel: number;
  id: string;
  state: WorldState | null;
  interactive: boolean;
  effects: Effect[];
  onTap: (panel: number, id: string) => void;
}

function PlacedPiece({ panel, id, state, interactive, effects, onTap }: PieceProps) {
  const name = useName();
  const t = useT();
  const drag = useDragSource({ kind: 'piece', id, from: panel }, () => onTap(panel, id));
  const isChar = !!DB.characters[id];
  const emotion = isChar ? state?.chars[id]?.emotion ?? 'neutral' : undefined;
  const content = (
    <>
      {isChar ? <Portrait def={DB.characters[id]} emotion={emotion} size={46} title={name(id)} /> : <ItemArt id={id} size={34} />}
      <EffectLayer effects={effects} />
    </>
  );
  const fled = effects.includes('run') ? 'fled' : '';
  if (!interactive)
    return (
      <div className={`piece ${isChar ? 'char' : 'item'} ${fled}`}>
        {content}
        <span className="piece-name">{name(id)}</span>
      </div>
    );
  return (
    <div
      className={`piece ${isChar ? 'char' : 'item'} draggable ${fled}`}
      role="button"
      tabIndex={0}
      aria-label={t('a11y.remove', { name: name(id) })}
      {...drag}
      onClick={(e) => e.stopPropagation()}
    >
      {content}
      <span className="piece-name">{name(id)}</span>
    </div>
  );
}

interface Props {
  index: number;
  panel: Panel;
  state: WorldState | null;
  events: StoryEvent[];
  skipped?: 'empty' | 'no_scene' | 'no_actors';
  over?: boolean;
  interactive?: boolean;
  onTapPanel?: (i: number) => void;
  onTapPiece?: (i: number, id: string) => void;
  maxCaptions?: number;
}

export const PanelView = memo(function PanelView({
  index,
  panel,
  state,
  events,
  skipped,
  over,
  interactive = false,
  onTapPanel,
  onTapPiece,
  maxCaptions = 3,
}: Props) {
  const t = useT();
  const name = useName();
  const scene = panel.scene ? DB.scenes[panel.scene] : null;
  const pieces = panel.slots.filter((s): s is string => !!s);
  const captions = events.slice(0, maxCaptions).map((e) => {
    const c = captionOf(e);
    const p: Record<string, string> = {};
    for (const [k, v] of Object.entries(c.ids)) p[k] = name(v);
    return { id: e.id, text: t(c.key, p) };
  });
  const more = events.length - captions.length;
  const visuals = panelVisuals(events);

  return (
    <div
      className={`panel ${over ? 'over' : ''} ${scene ? '' : 'no-scene'}`}
      data-drop-panel={index}
      role={interactive ? 'button' : undefined}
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
      <div className="panel-art">
        {scene && <SceneArt scene={scene} className="scene-svg" />}
        {scene && <MoodOverlay mood={visuals.mood} />}
      </div>
      <div className="panel-num">{index + 1}</div>
      {scene && <div className="panel-scene-name">{t(`scene.${scene.id}.name`)}</div>}
      <div className="panel-stage">
        {pieces.map((id, k) => {
          const prev = pieces[k - 1];
          const badge = prev && DB.characters[prev] && DB.characters[id] ? bondBadge(state, prev, id) : null;
          return (
            <Fragment key={id}>
              {badge && <BondBadge badge={badge} label={t(`bond.${badge}`)} />}
              <PlacedPiece
                panel={index}
                id={id}
                state={state}
                interactive={interactive}
                effects={visuals.effects[id] ?? []}
                onTap={onTapPiece ?? (() => undefined)}
              />
            </Fragment>
          );
        })}
      </div>
      {!scene && pieces.length === 0 && <div className="panel-placeholder">{t('game.panel_empty')}</div>}
      {skipped === 'no_scene' && pieces.length > 0 && <div className="panel-warning">{t('game.panel_needs_scene')}</div>}
      {skipped === 'no_actors' && scene && <div className="panel-warning">{t('game.panel_needs_actor')}</div>}
      {captions.length > 0 && (
        <div className="captions">
          {captions.map((c) => (
            <p key={c.id} className="caption">
              {c.text}
            </p>
          ))}
          {more > 0 && <p className="caption more">+{more}</p>}
        </div>
      )}
    </div>
  );
});
