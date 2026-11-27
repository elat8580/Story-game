# Raw art deliveries (S05)

Put the delivered PNG files here with the exact names from
`docs/graphics/production/S05/MANIFEST_S05.json`, e.g.

    art-source/characters/adrian/adrian_model_sheet.png   (reference only)
    art-source/characters/adrian/adrian_body_parts.png
    art-source/characters/adrian/adrian_faces.png
    art-source/characters/rose/rose_hair_back.png
    art-source/scenes/ball/ball_back.png
    art-source/scenes/ball/ball_front.png
    art-source/items/ring.png

Then run `npx vite-node scripts/validate-delivery.ts`.

## Import (Phase 6)

After validation, `npm run art:import` (or `npm run art:import adrian`) turns the deliveries into game layers in
`src/assets/art/` (see `docs/graphics/RASTER_PIPELINE.md`). All 30 characters are supported; the file names follow
the same pattern as the S05 slice (`<id>_body_parts.png`, `<id>_faces.png`, optional `<id>_hair_back.png`).
Fine-tune pivots on the dev screen (`?dev` → Pivots).
