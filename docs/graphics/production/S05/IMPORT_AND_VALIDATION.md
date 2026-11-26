# Import & validation

## Where to put delivered files
Raw deliveries go to the repository folder `art-source/` exactly as listed in MANIFEST_S05.json:
- `art-source/characters/adrian/adrian_model_sheet.png` — 1536×1024, opaque (reference only)
- `art-source/characters/adrian/adrian_body_parts.png` — 1024×1536, transparent
- `art-source/characters/adrian/adrian_faces.png` — 1536×1024, transparent
- `art-source/characters/rose/rose_model_sheet.png` — 1536×1024, opaque (reference only)
- `art-source/characters/rose/rose_body_parts.png` — 1024×1536, transparent
- `art-source/characters/rose/rose_faces.png` — 1536×1024, transparent
- `art-source/characters/rose/rose_hair_back.png` — 1024×1024, transparent
- `art-source/characters/victor/victor_model_sheet.png` — 1536×1024, opaque (reference only)
- `art-source/characters/victor/victor_body_parts.png` — 1024×1536, transparent
- `art-source/characters/victor/victor_faces.png` — 1536×1024, transparent
- `art-source/characters/eleanor/eleanor_model_sheet.png` — 1536×1024, opaque (reference only)
- `art-source/characters/eleanor/eleanor_body_parts.png` — 1024×1536, transparent
- `art-source/characters/eleanor/eleanor_faces.png` — 1536×1024, transparent
- `art-source/scenes/ball/ball_back.png` — 1024×1536, opaque
- `art-source/scenes/ball/ball_front.png` — 1024×1536, transparent
- `art-source/scenes/garden/garden_back.png` — 1024×1536, opaque
- `art-source/scenes/garden/garden_front.png` — 1024×1536, transparent
- `art-source/scenes/wedding/wedding_back.png` — 1024×1536, opaque
- `art-source/scenes/wedding/wedding_front.png` — 1024×1536, transparent
- `art-source/scenes/village/village_back.png` — 1024×1536, opaque
- `art-source/scenes/village/village_front.png` — 1024×1536, transparent
- `art-source/items/ring.png` — 1024×1024, transparent
- `art-source/items/bouquet.png` — 1024×1024, transparent

## Validation (automatic)
`npx vite-node scripts/validate-delivery.ts` checks every delivered file:
1. file name and folder match the manifest (unknown files are reported);
2. PNG format, exact pixel size;
3. transparent files really have alpha (or a flat #FF00FF key, which the importer removes);
4. opaque files have no transparency;
5. parts sheets: every required box contains a part, the part does not touch the box edge (≥ 4 px margin), nothing is painted between boxes;
6. faces sheet: all 12 cells filled, heads of similar size (± 12 %), the neck is the lowest point of each head;
7. reports missing required deliverables.

## Import (runs after validation)
1. Key out #FF00FF if used; premultiply edges to avoid fringes.
2. Slice sheets into parts/faces, trim to the opaque box, compute pivots → `src/assets/art/characters/<id>/rig.json`.
3. Export trimmed WebP (q≈88) to `src/assets/art/...`; scenes are resized to 1024×1536 WebP; items to 512×512.
4. The game picks up the files automatically (`src/art/registry.ts`); characters switch from the interim vector rig to the raster rig
   with the same poses and staging; nothing in the story engine changes.
5. Performance budget (S05): ≤ 6 MB total WebP; characters render as transformed <img> layers (GPU-composited); target 60 fps (measured).

## Acceptance checklist per character
- [ ] silhouette and costume match the model sheet in every part
- [ ] parts line up at the joints in stand, kneel_propose, embrace and dance (checked in the dev art sheet)
- [ ] all 12 faces read correctly at panel size (≈ 60 px head height)
- [ ] colours consistent between body and faces
