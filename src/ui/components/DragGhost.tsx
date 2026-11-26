import { DB } from '../../data/world';
import { CharacterArt } from '../../art/characters';
import { ObjectArt } from '../../art/objects';
import { SceneStage } from '../../art/scenes/SceneStage';
import { useDragStore } from '../hooks/useDrag';
import { Icon } from './Icon';

/** The piece following the finger/cursor while dragging. */
export function DragGhost() {
  const { payload, x, y } = useDragStore();
  if (!payload) return null;
  const id = payload.id;
  return (
    <div className="drag-ghost" style={{ transform: `translate(${x}px, ${y}px)` }} aria-hidden>
      {payload.kind === 'panel' && <Icon name="grip" size={32} />}
      {payload.kind === 'scene' && DB.scenes[id] && (
        <div className="ghost-scene">
          <SceneStage sceneId={id} thumb particles={false} />
        </div>
      )}
      {payload.kind === 'piece' && DB.characters[id] && <CharacterArt id={id} height={96} paint={false} />}
      {payload.kind === 'piece' && DB.items[id] && <ObjectArt id={id} size={52} />}
    </div>
  );
}
