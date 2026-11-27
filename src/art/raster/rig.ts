/**
 * Raster rig data: what scripts/import-art.ts writes to
 * src/assets/art/characters/<id>/rig.json, plus runtime lookup. Pivots are in
 * each layer's own pixels; the calibration block is edited on the dev Pivot
 * screen and survives re-imports.
 */
import { create } from 'zustand';
import { rasterUrl } from '../registry';

export interface RasterPart {
  file: string;
  w: number;
  h: number;
  pivots: Record<string, [number, number]>;
  z: number;
}
export interface RasterFace {
  file: string;
  w: number;
  h: number;
  neck: [number, number];
}
export interface PartCalibration {
  dx?: number;
  dy?: number;
  scale?: number;
  rot?: number;
}
export interface RigCalibration {
  scale: number;
  head: { scale: number; dx: number; dy: number };
  parts: Record<string, PartCalibration>;
}
export interface RasterRig {
  id: string;
  body: 'trousered' | 'gowned';
  parts: Record<string, RasterPart>;
  faces: Record<string, RasterFace>;
  calibration: RigCalibration;
}

const files = import.meta.glob('../../assets/art/characters/*/rig.json', { eager: true, import: 'default' }) as Record<string, RasterRig>;
export const IMPORTED_RIGS: Record<string, RasterRig> = Object.fromEntries(Object.values(files).map((r) => [r.id, r]));

/** Calibration edits made on the dev Pivot screen (live preview before saving rig.json). */
export const useRigEdits = create<{ edits: Record<string, RigCalibration>; set(id: string, c: RigCalibration): void }>((set) => ({
  edits: {},
  set: (id, c) => set((s) => ({ edits: { ...s.edits, [id]: c } })),
}));

export const hasRasterRig = (id: string) => !!IMPORTED_RIGS[id];

/** Resolve a layer file of a rig to a bundled URL (null if missing). */
export const layerUrl = (id: string, file: string) => rasterUrl('characters', id, file.replace(/\.(webp|png)$/, ''));
