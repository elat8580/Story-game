import { DB } from '../../data/world';
import { Portrait } from '../art/Portrait';
import { ItemArt } from '../art/ItemArt';
import { SceneArt } from '../art/SceneArt';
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
          <SceneArt scene={DB.scenes[id]} className="scene-svg" />
        </div>
      )}
      {payload.kind === 'piece' && DB.characters[id] && <Portrait def={DB.characters[id]} size={52} />}
      {payload.kind === 'piece' && DB.items[id] && <ItemArt id={id} size={44} />}
    </div>
  );
}
