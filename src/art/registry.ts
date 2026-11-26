/**
 * Raster asset registry. Every .webp/.png under src/assets/art is discovered at
 * build time; the art facades use a raster file when it exists and fall back to
 * the vector renderer otherwise. Browsers fetch images lazily (loading="lazy"),
 * and Workbox caches them for offline play.
 */
const files = import.meta.glob('../assets/art/**/*.{webp,png}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

const byPath: Record<string, string> = {};
for (const [k, url] of Object.entries(files)) byPath[k.replace('../assets/art/', '').replace(/\.(webp|png)$/, '')] = url;

export function rasterUrl(kind: 'characters' | 'scenes' | 'items', id: string, part?: string): string | null {
  const key = part ? `${kind}/${id}/${part}` : `${kind}/${id}`;
  return byPath[key] ?? null;
}

/** All raster asset keys present (for the validator). */
export const presentAssets = () => Object.keys(byPath);
