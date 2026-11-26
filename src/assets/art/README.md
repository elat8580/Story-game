# Raster art drop folder

Put final painted assets here using the exact paths from `src/art/manifest.ts`
(see `docs/graphics/ASSET_PROMPTS.md` for the full list, sizes and prompts), e.g.

    characters/adrian/pose_stand.webp
    characters/adrian/face_joy.webp
    scenes/ball/back.webp
    items/ring.webp

They are picked up automatically at build time (no code changes). Run
`npx vite-node scripts/validate-assets.ts` to check coverage and naming.
