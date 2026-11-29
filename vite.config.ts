/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

import { execSync } from 'node:child_process';

/** Build id shown in exported playtest feedback (git commit, or "dev"). */
const BUILD = (() => {
  if (process.env.VERCEL_GIT_COMMIT_SHA) return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return 'dev';
  }
})();

export default defineConfig({
  base: './',
  define: { 'import.meta.env.VITE_BUILD': JSON.stringify(BUILD) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg'],
      manifest: {
        name: 'Twisted Tales: Rewrite Destiny',
        short_name: 'Twisted Tales',
        description: 'Build stories panel by panel and rewrite destiny.',
        theme_color: '#2a1a12',
        background_color: '#f3e6cc',
        display: 'standalone',
        orientation: 'any',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
      // Painted raster layers (WebP) and the music are precached too, so the whole game plays offline.
      workbox: { globPatterns: ['**/*.{js,css,html,svg,json,webp,png,ogg,m4a,mp3}'], maximumFileSizeToCacheInBytes: 12 * 1024 * 1024 },
    }),
  ],
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      output: {
        manualChunks: (id) => (id.includes('node_modules/react') || id.includes('node_modules/scheduler') ? 'react' : id.includes('/src/i18n/locales/') ? 'locales' : undefined),
      },
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
  },
});
