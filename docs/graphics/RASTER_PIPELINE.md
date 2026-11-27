# Raster pipeline (Phase 6)

From a ChatGPT delivery to a posed, animated character in the game — without touching the story engine.

```
art-source/characters/<id>/<id>_body_parts.png  ┐
art-source/characters/<id>/<id>_faces.png       ├─ npm run art:validate   (sizes, alpha/#FF00FF, part boxes, faces grid, names)
art-source/characters/<id>/<id>_hair_back.png   ┘
                     │
                     ▼  npm run art:import [id…]
src/assets/art/characters/<id>/parts/*.webp     trimmed layers (chroma key removed, soft edge + despill)
src/assets/art/characters/<id>/faces/*.webp     11 emotions + blink, neck pivot = lowest opaque point
src/assets/art/characters/<id>/rig.json         pivots per layer + calibration (kept on re-import)
src/assets/art/scenes/<id>/back|front.webp      environment layers
src/assets/art/items/<id>.webp                  objects
                     │
                     ▼  automatic (import.meta.glob at build time)
CharacterArt facade:  raster rig  →  vector puppet  →  legacy portrait   (first one available wins)
```

* **All 30 characters are prepared**: `bodyOf()` / `layoutOf()` / `ALL_CHARACTER_SPECS` in `src/art/production.ts`
  assign each one the trousered or gowned sheet (robes and cloaks use the gowned sheet: the skirt part is the hem),
  `allCharacterDeliverables()` lists their files and prompts, and the delivery validator knows every file name.
* **Renderer** `src/art/raster/RasterPuppet.tsx` assembles the layers in the production rig space (1024 × 1536)
  using the *same* `POSES` table as the vector puppet: lean, head tilt, shoulder/elbow angles, hand shape,
  thigh/knee angles, kneel drop; gowned characters switch between `skirt_stand / skirt_kneel / skirt_flare`.
  Far limbs are darkened, the blink layer animates (disabled for reduced motion / battery saver),
  held objects attach to the hand's grip pivot, facing left mirrors the whole figure.
* **Pivot calibration** (`?dev` → Pivots): imported rig next to the vector reference, pose and emotion pickers,
  pivot markers, overall scale, head scale/offset and per-part offset/scale/rotation. Edits preview live
  in the whole game; *Copy / Download rig.json* saves them (re-import keeps the calibration block).
* **Testing without art**: `npm run art:fake <id> <dir>` writes a synthetic valid delivery;
  `tests/raster.test.tsx` imports it and renders every pose. Synthetic files are never shipped.
* **Fallback**: characters without an imported rig keep the vector puppet; nothing in the engine, staging
  or UI needs to change when real assets arrive.
