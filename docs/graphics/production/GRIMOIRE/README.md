# Twisted Tales: Rewrite Destiny — unified art production package (v3)

Covers the whole game: **Grimoire of Fate** (main campaign, 10 cycles; cycle 1 *Wolf* is playable) and **Classic Tales**.

**The technical format is unchanged** (S05 / v2): already delivered assets stay valid — do not redo them.
- Character: `<id>_model_sheet.png` (1536×1024, reference), `<id>_body_parts.png` (1024×1536, transparent, layout
  `templates/<trousered|gowned>_body_template.png`), `<id>_faces.png` (1536×1024, 4×3 cells of 384×341, 11 emotions + blink,
  `templates/faces_template.png`), `<id>_hair_back.png` (1024×1024) for long hair.
- Scene: `<id>_back.png` and `<id>_front.png`, 1024×1536 portrait (`templates/scene_composition_guide.png`).
- Item: `<id>.png` 1024×1024 transparent. UI / effects: transparent PNG, animation strips are one row of equal frames.
- Transparency or a perfectly flat chroma key `#FF00FF`. Files go to the `dir` given for each entry (`art-source/...`),
  then `npx vite-node scripts/validate-delivery.ts` and `npm run art:import`.

## Priorities
| Priority | Files | Meaning |
|---|---|---|
| **P0** | 62 | needed to finish the Wolf cycle and run the playtest |
| **P1** | 202 | needed for the 10-cycle main campaign |
| **P2** | 27 | supplementary art and visual improvements |

Characters: 43 (39 planned characters + 4 canon variants). Already delivered (keep): adrian, eleanor, rose, victor.
P0 characters: redhood, wolf, hunter, rose, oliver, fenrir, hunter_beast. P0 scenes: deep_woods, cottage, village, tavern, forest_edge, thicket, wolf_den.

## Contents
- `P0/ASSET_PROMPTS.md`, `P1/ASSET_PROMPTS.md`, `P2/ASSET_PROMPTS.md` — one ready-to-use prompt per file
- `MANIFEST.json` — every file with size, folder, priority, status · `CHECKLIST.csv` — the same as a spreadsheet
- `templates/` — body, face and scene layout templates and the rig skeleton (unchanged from S05)
- `ART_BIBLE.md`, `RIG_SPEC.md` — style and rig rules (the Grimoire section of the art bible is new)
- `PRODUCTION_MANIFEST.md` — the overview by category, `GRIMOIRE_CAMPAIGN_DESIGN.md` — where every asset is used
