import { useState } from 'react';
import { DB } from '../../data/world';
import type { LevelDef } from '../../engine/types';
import { CharacterArt } from '../../art/characters';
import { ObjectArt } from '../../art/objects';
import { SceneStage } from '../../art/scenes/SceneStage';
import { useDragSource } from '../hooks/useDrag';
import { useName, useT } from '../hooks/useT';

type Tab = 'scenes' | 'characters' | 'items';

function Card({ id, kind, selected, onSelect }: { id: string; kind: Tab; selected: boolean; onSelect: (id: string) => void }) {
  const name = useName();
  const t = useT();
  const drag = useDragSource({ kind: kind === 'scenes' ? 'scene' : 'piece', id }, () => onSelect(id));
  const desc =
    kind === 'scenes' ? t(`scene.${id}.desc`) : kind === 'items' ? t(`item.${id}.desc`) : t(`char.${id}.desc`);
  return (
    <div
      className={`card ${kind} ${selected ? 'selected' : ''}`}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      title={desc}
      {...drag}
    >
      <div className="card-art">
        {kind === 'scenes' && <SceneStage sceneId={id} thumb particles={false} />}
        {kind === 'characters' && <CharacterArt id={id} crop="bust" paint={false} />}
        {kind === 'items' && <ObjectArt id={id} size={54} />}
      </div>
      <div className="card-name">{name(id)}</div>
    </div>
  );
}

export function Palette({ level, selected, onSelect }: { level: LevelDef; selected: string | null; onSelect: (id: string | null) => void }) {
  const t = useT();
  const [tab, setTab] = useState<Tab>('scenes');
  const tabs: Tab[] = level.items.length ? ['scenes', 'characters', 'items'] : ['scenes', 'characters'];
  const ids = tab === 'scenes' ? level.scenes : tab === 'characters' ? level.cast : level.items;
  return (
    <section className="palette">
      <div className="tabs" role="tablist">
        {tabs.map((x) => (
          <button key={x} role="tab" aria-selected={tab === x} className={`tab ${tab === x ? 'active' : ''}`} onClick={() => setTab(x)}>
            {t(`game.tab.${x}`)}
          </button>
        ))}
      </div>
      <div className="cards">
        {ids.map((id) => (
          <Card key={id} id={id} kind={tab} selected={selected === id} onSelect={(x) => onSelect(x)} />
        ))}
      </div>
      <p className="card-desc">{selected ? descOf(selected, t) : ''}</p>
    </section>
  );
}

function descOf(id: string, t: (k: string) => string) {
  if (DB.scenes[id]) return t(`scene.${id}.desc`);
  if (DB.items[id]) return t(`item.${id}.desc`);
  return t(`char.${id}.desc`);
}
