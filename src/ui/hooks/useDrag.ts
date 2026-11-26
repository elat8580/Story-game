import { useRef } from 'react';
import { create } from 'zustand';

/**
 * Unified drag & drop on Pointer Events (mouse, touch and pen share one path).
 * A press without movement is a tap; moving past a threshold starts a drag.
 * Drop targets are found with elementFromPoint + [data-drop-panel].
 */
export type DragPayload = { kind: 'scene' | 'piece' | 'panel'; id: string; from?: number };

interface DragState {
  payload: DragPayload | null;
  x: number;
  y: number;
  over: number | null;
  onDrop: ((p: DragPayload, panel: number | null) => void) | null;
}

export const useDragStore = create<DragState>(() => ({ payload: null, x: 0, y: 0, over: null, onDrop: null }));

const THRESHOLD = 8;

function panelAt(x: number, y: number): number | null {
  const el = document.elementFromPoint(x, y)?.closest('[data-drop-panel]');
  if (!el) return null;
  const n = Number(el.getAttribute('data-drop-panel'));
  return Number.isFinite(n) ? n : null;
}

export function useDragSource(payload: DragPayload, onTap: () => void) {
  const start = useRef<{ x: number; y: number; id: number; dragging: boolean } | null>(null);

  return {
    onPointerDown(e: React.PointerEvent) {
      if (e.button !== 0) return;
      start.current = { x: e.clientX, y: e.clientY, id: e.pointerId, dragging: false };
      try {
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
      } catch {
        /* jsdom / unsupported */
      }
    },
    onPointerMove(e: React.PointerEvent) {
      const s = start.current;
      if (!s || s.id !== e.pointerId) return;
      if (!s.dragging && Math.hypot(e.clientX - s.x, e.clientY - s.y) > THRESHOLD) {
        s.dragging = true;
        useDragStore.setState({ payload });
      }
      if (s.dragging) useDragStore.setState({ x: e.clientX, y: e.clientY, over: panelAt(e.clientX, e.clientY) });
    },
    onPointerUp(e: React.PointerEvent) {
      const s = start.current;
      start.current = null;
      if (!s || s.id !== e.pointerId) return;
      if (s.dragging) {
        const { onDrop } = useDragStore.getState();
        useDragStore.setState({ payload: null, over: null });
        onDrop?.(payload, panelAt(e.clientX, e.clientY));
      } else {
        onTap();
      }
    },
    onPointerCancel() {
      start.current = null;
      useDragStore.setState({ payload: null, over: null });
    },
    onKeyDown(e: React.KeyboardEvent) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onTap();
      }
    },
  };
}
