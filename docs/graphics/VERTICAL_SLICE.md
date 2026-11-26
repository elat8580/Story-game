# Vertical slice — S05 "Happily Ever After" (awaiting art-direction approval)

Screens of the running game: `screens/vs-phone.png`, `screens/vs-desktop.png`, `screens/vs-desktop-p3.png`
(proposal panel), `screens/vs-poses.png` (24 contextual poses), `screens/vs-emotions.png` (4 × 11 emotions).

## What was built
| Area | Delivered | Files |
|---|---|---|
| Staging layer (engine → acting) | Pure, tested function turning events + world state into pose, target, facing, position and held item. Proposal = kneel with the ring + partner's reaction; wedding = hands joined, bride holds the bouquet; objection = jealous lover points, couple surprised; partners stand together and face each other. | `story/staging.ts`, `tests/staging.test.ts` |
| Character rig | Jointed cut-out rig (hips, thigh/shin/foot, torso lean, shoulders, upper arm/forearm/hand with fingers, neck, head tilt/turn), 3/4 faces with irises, pupils, highlights, lids, lashes, nose, lips, ear, layered hair; 24 poses × 11 emotions; idle breathing, blinking, eye drift, hair & skirt sway; eased pose transitions with slight overshoot. Designed: **Adrian, Rose, Victor, Eleanor** (all S05 characters). | `art/puppet/*` |
| Environments | Layered paintings (back / mid / front + light + particles) for **Royal Ball, Garden, Wedding cathedral, Village**; mood-driven lighting (celebration, romance, ruined…) and particles (petals, motes, rain, embers). | `art/scenes/*` |
| Objects | Ring (gold band with depth, prongs, faceted gem, sparkles), Bouquet (layered roses, leaves, wrap, ribbon); held in the hand by the acting character. | `art/objects.tsx` |
| Game screen | Gilded title cartouche, wax-seal goal indicator, adaptive board that sizes panels to the available space, gilded panel frames, medallion controls, parchment narration ribbon, illustrated inventory with lift + gold glow selection; inspector remains dev-only. | `ui/screens/Game.tsx`, `ui/components/*`, `ui/styles.css` |
| Asset pipeline | Manifest of 1 487 raster assets (517 required) with sizes, alpha, anchors, z-order and prompts; automatic loading of any file dropped into `src/assets/art`; validator; generated work order. | `art/manifest.ts`, `art/registry.ts`, `scripts/asset-prompts.ts`, `scripts/validate-assets.ts`, `ASSET_PROMPTS.md` |
| Quality setting | High / battery saver; weak devices default to battery saver. | `persistence/progress.ts`, Settings |

## Measured performance (Playwright, Pixel 7 emulation, headless Chromium without GPU)
| Scenario | Avg fps | p95 frame |
|---|---|---|
| S05 board, high quality | **60.4** | 16.8 ms |
| S05 board, high quality, 4× CPU slowdown | 23–27 | 50–83 ms |
| S05 board, battery saver, 4× CPU slowdown | **60.0** | 16.7 ms |
First measurement was 33 fps: the painterly SVG filter re-rasterised every animated frame and a soft-light blend
overlay forced re-compositing. Fixed by moving the paper grain to one static layer and using plain alpha lighting.

## Honest assessment against the brief
- **Not yet the target painted quality.** The rig is a clear step up (anatomy, hands, faces, acting, staging), but it is
  still vector art. No image-generation tool is available in this environment, so painted raster art cannot be produced
  here. The pipeline is ready for it: drop WebP files with the manifest names into `src/assets/art/` and they replace the
  vector layers automatically (characters as pose sprite + separate face layer, scenes as back/mid/front/light layers).
- Recommended production route: an illustrator (or a licensed image model + paint-over) producing the 517 required assets
  from `ASSET_PROMPTS.md`, starting with the 4 slice characters (4 × (24 poses + 11 faces + card) = 144 files) and the 4
  slice environments (16 files). Skeletal mesh animation (Spine/DragonBones) would then be the step that justifies PixiJS.
- Other 26 characters and 36 scenes still use the earlier art (by design: no bulk redesign before approval).
- Faces are readable at panel size on phone/desktop; at thumbnail size (inventory) they are small — painted busts will fix this.
- Not covered yet: Devil Mode and Achievement Mode levels do not exist yet (planned phases), so their visual identities
  are specified in the art bible but not implemented.
