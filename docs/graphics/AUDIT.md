# Graphics audit (Premium Graphics Overhaul — phase 1)

## What exists today
| Area | Implementation | Size | Verdict against the premium brief |
|---|---|---|---|
| Characters | `ui/art/Portrait.tsx` — one procedural SVG figure, parameterised (build, hair, outfit, headwear, accessory) | ~500 lines | **Fails**: trapezoid bodies, round heads, dot eyes, same skeleton for all 30. Emotions change brows/mouth/arms + a symbol. |
| Scenes | `ui/art/SceneArt.tsx` + `SceneArtMore.tsx` — 40 flat SVG backdrops in a 160×100 box | ~880 lines | **Fails**: one flat layer, no depth, no lighting, simple shapes. |
| Items | `ui/art/ItemArt.tsx` — 7 small SVG icons | 80 lines | **Fails**: icon-level detail (the ring is a stroked ellipse). |
| Reactions/moods | `story/visualState.ts` (pure, tested) + `ui/art/Effects.tsx` | ~400 lines | Good architecture, simple art. Keep the model, upgrade the drawing. |
| Panel / game UI | `components/PanelView.tsx`, `screens/Game.tsx`, `styles.css` | ~800 lines | Works (drag/drop, tap, undo…) but: big empty area below panels, captions crowd the art, web-like buttons. |
| Assets on disk | none (no PNG/WebP), no manifest, no loader | — | No production pipeline. |

Rendering is React + inline SVG. There is no Canvas/WebGL. Logic and rendering are already separated:
the engine produces `WorldState` + events; `story/visualState.ts` maps them to effects/moods/badges.
What is **missing** is a layer between engine and art that decides *how bodies act* (poses, facing, staging).

## Technology decision
Keep React + SVG/DOM for the UI and panel composition; add an **asset layer** that can render either
raster art (layered transparent WebP from the art team / an image model) or interim vector art.
- PixiJS is *not* introduced now: panels are small, mostly static compositions with a few particles; the DOM/SVG
  stack already holds 60 fps (measured, see VERTICAL_SLICE.md). PixiJS becomes worthwhile only if raster skeletal
  animation (Spine/DragonBones-style meshes) or hundreds of particles per panel are required — the renderer
  boundary (`art/` facades) is designed so a Pixi panel renderer can be swapped in without touching the engine.
- Raster characters will be **layered parts** (body, head, eyes, brows, mouth, arms, hair) so 30 × 11 emotions ×
  20 poses do not require 6 600 full paintings.

## Honest limitation
This environment has **no image-generation tool**. I cannot produce hand-painted raster illustrations here.
I will not present procedural SVG as painted art. Therefore:
1. Build the complete production pipeline (manifest, filenames, sizes, prompts, loader, validator) so painted assets
   can be dropped in and are picked up automatically with zero code changes.
2. Raise the interim vector art as far as vector art honestly goes (anatomical rig, faces with irises/lids/lashes,
   hands with fingers, shading gradients, layered scenes with lighting), clearly labelled *interim*.

## Migration plan
1. Audit (this file) → 2. Art bible (`ART_BIBLE.md`) → 3. Vertical slice S05 *Happily Ever After*:
   pose/staging system, new character rig (Adrian, Rose, Victor, Eleanor), layered Ball/Garden/Wedding with mood
   variants, Ring/Bouquet, redesigned game screen, asset pipeline → **stop for approval** →
4. character system for all 30 → 5. all 40 scenes → 6. objects → 7. global UI (menu, book, modes, victory) →
8. polish → 9. QA of all levels.
