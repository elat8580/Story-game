import { useCallback, useLayoutEffect, useState } from 'react';

/**
 * Picks the column count that makes `n` panels (aspect w/h) as large as possible
 * inside the container, so panels — not empty space — dominate the screen.
 * Below `minWidth` the grid scrolls instead of shrinking further.
 */
export function bestGrid(n: number, W: number, H: number, aspect = 0.8, gap = 10, minWidth = 128) {
  let best = { cols: 1, width: 0 };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const w = Math.min((W - gap * (cols - 1)) / cols, ((H - gap * (rows - 1)) / rows) * aspect);
    if (w > best.width) best = { cols, width: w };
  }
  if (best.width < minWidth) {
    const cols = Math.max(1, Math.floor((W + gap) / (minWidth + gap)));
    best = { cols, width: Math.min(minWidth * 1.4, (W - gap * (cols - 1)) / cols) };
    return { cols: best.cols, width: Math.floor(best.width), height: Math.floor(best.width / aspect) };
  }
  // Panels may grow taller (down to aspect 0.6) to use the remaining height.
  const rows = Math.ceil(n / best.cols);
  const height = Math.max(best.width / aspect, Math.min(best.width / 0.6, (H - gap * (rows - 1)) / rows));
  return { cols: best.cols, width: Math.floor(best.width), height: Math.floor(height) };
}

/** Returns [callbackRef, grid]; the callback ref re-measures whenever the board element mounts. */
export function useFitGrid(n: number, aspect = 0.8, gap = 10) {
  const [grid, setGrid] = useState({ cols: Math.min(n, 2), width: 160, height: 200 });
  const [el, setEl] = useState<HTMLElement | null>(null);
  const ref = useCallback((node: HTMLElement | null) => setEl(node), []);
  useLayoutEffect(() => {
    if (!el) return;
    const measure = () => setGrid(bestGrid(n, el.clientWidth, el.clientHeight, aspect, gap));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [el, n, aspect, gap]);
  return [ref, grid] as const;
}
