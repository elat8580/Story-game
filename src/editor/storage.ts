import type { LevelDef } from '../engine/types';
import { kvGet, kvSet } from '../persistence/db';

const KEY = 'editor-levels-v1';

export async function loadEditorLevels(): Promise<LevelDef[]> {
  return (await kvGet<LevelDef[]>(KEY)) ?? [];
}

export function saveEditorLevels(levels: LevelDef[]) {
  return kvSet(KEY, levels);
}
