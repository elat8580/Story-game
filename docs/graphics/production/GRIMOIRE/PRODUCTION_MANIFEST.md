# Production manifest — Twisted Tales: Rewrite Destiny (game structure 2026-11-29)

Structure: **Grimoire of Fate** (main campaign, 10 cycles — cycle 1 *Wolf* playable, 2–10 designed in
`GRIMOIRE_CAMPAIGN_DESIGN.md`) · **Classic Tales** (the 130 original levels) · Sandbox · Chronicle.
Art is produced in parallel (ChatGPT Work). **The approved technical format does not change**:

| Asset type | Format (unchanged) | Spec in code |
|---|---|---|
| Character | model sheet (reference) + body-parts sheet (rig space 1024×1536, layout `BODY_TROUSERED` / `BODY_GOWNED`) + face sheet 4×3 cells 384×341 (11 emotions + blink) + back hair if long | `src/art/production.ts` (`ALL_CHARACTER_SPECS`, `allCharacterDeliverables()`) |
| Scene | `<id>_back.png` + `<id>_front.png`, 1024×1536 portrait (two layers), chroma `#FF00FF` for cut-outs, imported to WebP | `SceneSpec`, `scripts/import-art.ts` |
| Item | single object, transparent, 3/4 view | `S05_ITEMS` |
| UI / VFX (new) | transparent PNG → WebP; sprite strips of square frames, power-of-two size, frame count in file name | this document |

Style: approved premium painted semi-realism + the Grimoire direction in `ART_BIBLE.md` (one warm key light from the
upper left, violet shadows, the golden thread as the only glowing element). Priority: **P0** = needed for the playtest
build of cycle 1 · **P1** = cycles 2–4 · **P2** = cycles 5–10.

## 1. Existing characters usable in the campaign (33)
Specs are complete for all; raster delivery is pending for all (the game shows vector fallbacks meanwhile).

| Id | Name | Cycles |
|---|---|---|
| `adrian` | Adrian | 4 |
| `eleanor` | Eleanor | 3,9 |
| `victor` | Victor | 2,4 |
| `rose` | Rose | 1,4 |
| `aldric` | King Aldric | 2 |
| `isadora` | Queen Isadora | 2,3 |
| `lucian` | Prince Lucian | 2,5 |
| `aurora` | Princess Aurora | 2,5 |
| `roland` | Sir Roland | 2 |
| `cedric` | Cedric | 4 |
| `morgana` | Morgana | 3,5 |
| `elara` | Elara | 4,5 |
| `grim` | Grim | 6 |
| `lucifer` | Lucifer | 7 |
| `lilith` | Lilith | 3,7 |
| `dracula` | Dracula | 6 (host) |
| `fenrir` | Fenrir | 1 |
| `ember` | Ember | 5 (treasure of the wish) |
| `blake` | Inspector Blake | 3 (who is who) |
| `sebastian` | Sebastian | 2 |
| `felix` | Felix | 3 |
| `arthur` | Judge Arthur | 2 (court), 10 (trial) |
| `oliver` | Oliver | 1 |
| `alice` | Alice | 8 |
| `chronos` | Chronos | 8 |
| `echo` | Echo | 3,8,9 |
| `phantom` | Phantom | 6 |
| `gabriel` | Gabriel | 6,7 |
| `beast` | The Beast | 4,5 |
| `narrator` | The Narrator | 8,10 |
| `redhood` | Little Red | 1,4,8,10 |
| `wolf` | The Wolf | 1,6 (ghost) |
| `hunter` | The Hunter | 1,2,8 |

P0 for the playtest: `redhood`, `wolf`, `hunter`, `rose`, `oliver`, `fenrir`.

## 2. New characters (6) and state variants (4)
Body sheet and back hair follow the same rules as the 30 (`bodyOf`, `hasBackHair`).

| Id (proposed) | Name CZ / EN | Cycle | Body | Back hair | Design brief | Prio |
|---|---|---|---|---|---|---|
| `jester` | Šašek / The Jester | 2–3, 10 | trousered | no | thin court jester in a faded harlequin of ink-black and tarnished gold, bells muffled with thread, a quill tucked behind the ear; eyes that look *at the reader* | P1 |
| `godmother` | Kmotra / The Godmother | 5 | gowned | yes | tall elegant fairy godmother in a moth-grey gown embroidered with contracts in silver thread, a wand that is a long sewing needle | P2 |
| `ferryman` | Převozník / The Ferryman | 6 | gowned (robe) | no | hooded boatman in wet black oilcloth, a lantern with a blue flame, coins on a string at the belt | P2 |
| `forgotten` | Zapomenutá / The Forgotten | 9 | gowned | yes | young woman whose face is an unwritten page (smooth parchment, faint pencil guidelines), gown of blank paper with torn edges | P2 |
| `archivist` | Archivářka / The Archivist | 9 | gowned | yes (bun) | stern archivist in a dark blue gown with ink-stained cuffs, many keys, magnifying spectacles | P2 |
| `author` | Autor / The Author | 10 | trousered | no | the Narrator as the others see him: gaunt, tall, coat of overlapping pages, ink dripping from the fingertips | P2 |
| `hunter_beast` (variant) | Lovec-šelma | 1→2, 8 | trousered | no | the Hunter after *He Becomes the Wolf*: same costume, wolf-like grey fur creeping up neck and hands, amber eyes | P0 (faces + head parts only) |
| `redhood_adult` (variant) | Karkulka dospělá | 4, 8, 10 | gowned | yes | Little Red ten years later; the same crimson cape, now patched; calmer, sadder | P1 |
| `wolf_ghost` (variant) | Vlk-duch | 6 | trousered | no | translucent pale-blue Wolf (uses the existing ghost treatment of Phantom) | P2 |
| `forgotten_face` (variant) | Zapomenutá s tváří | 9–10 | gowned | yes | the Forgotten with a remembered face (the Narrator's lost past self) | P2 |

## 3. New environments (11)
| Id | Name | Cycle | Brief | Front layer | Light | Prio |
|---|---|---|---|---|---|---|
| `deep_woods` | Deep Woods | 1 | in `GRIMOIRE_SCENE_SPECS` | ✓ | ✓ | **P0** |
| `cottage` | Grandmother's Cottage | 1 | in `GRIMOIRE_SCENE_SPECS` | ✓ | ✓ | **P0** |
| `royal_crypt` | Royal Crypt | 2 | vaulted crypt under the throne room, effigies of kings, crowns on stone pillows | a stone sarcophagus corner | cold torchlight | P1 |
| `thorn_maze` | Thorn Maze | 4 | hedge maze of black roses and thorns, moonlit path to a fountain | thorny branches | moonlight | P1 |
| `spindle_tower` | Spindle Tower | 5 | round tower room, a spinning wheel, dust, cobwebs, a sleeping bed | a cobwebbed beam | dusty shaft of light | P2 |
| `river_lethe` | River of Forgetting | 6 | black still river in mist, a ferry jetty, floating lanterns | reeds | blue lantern glow | P2 |
| `archive` | The Archive | 9 | endless shelves of identical bound tales, ladders, a reading desk | stacks of books | warm lamp, dark depth | P2 |
| `blank_page` | The Blank Page | 9 | a landscape drawn only in faint pencil, half erased | eraser crumbs | flat, shadowless | P2 |
| `page_margin` | The Margin | 10 | the margin of a giant open book: notes, crossed-out lines, a drop of ink as a lake | a curling page edge | candle from the upper left | P2 |
| `scriptorium` | Scriptorium | 10 | the Narrator's writing room inside the book, desk, quills, the Grimoire itself on a lectern | a candle stand | single candle | P2 |
| `trial_hall` | The Trial of Characters | 10 | a court made of book pages, characters from every cycle as a jury | a balustrade | gold from above | P2 |

Existing scenes reused by the campaign (no new art needed beyond their pending raster delivery): village, tavern,
throne_room, royal_hall, castle, secret_chamber, library, magic_mirror, hall_of_illusions, garden, ball, balcony,
witch_hut, magic_circle, cemetery, funeral, church, afterlife_gate, heaven, abandoned_house, hell, devil_contract,
time_portal, alt_reality, crossroads.

## 4. Special effects (VFX)
| File | Frames | Size | Use | Prio |
|---|---|---|---|---|
| `fx_whisper_ink_12.webp` | 12 | 256×256 | smoky ink curling from the teller to the listeners | **P0** |
| `fx_rumour_smoke_12.webp` | 12 | 256×256 | dirty red-brown smoke of a rumour | **P0** |
| `fx_doubt_8.webp` | 8 | 128×128 | a "?" dissolving above a doubting listener | **P0** |
| `fx_thread_gold.webp` | 1 (tileable) | 512×32 | golden thread of fate between panels | **P0** |
| `fx_echo_scar_8.webp` | 8 | 128×128 | thin golden scar shimmering on a character carried over from an earlier ending | **P0** |
| `fx_swallowed_10.webp` | 10 | 256×256 | shadow closing over a swallowed character | **P0** |
| `fx_cut_free_10.webp` | 10 | 256×256 | light bursting out as someone is cut free | **P0** |
| `fx_beast_turn_12.webp` | 12 | 256×256 | fur and amber eyes creeping over a human (became the beast) | **P0** |
| `fx_banished_8.webp` | 8 | 256×256 | footprints leaving, dust | P1 |

## 5. Whisper and Rumour cards
| File | Size | Notes | Prio |
|---|---|---|---|
| `card_whisper_frame.webp` | 440×176 (2×) | parchment card, gold edge, ink curl in the corner; text is rendered by the game | **P0** |
| `card_rumour_frame.webp` | 440×176 (2×) | stained card, torn corner, red wax blot | **P0** |
| `card_type_icons.webp` | 6 × 64×64 | deed, love, death, betrayal, secret, beast (type icon on the card) | **P0** |
| `ink_drop_full.webp` / `ink_drop_spent.webp` | 64×64 | ink counter | **P0** |

## 6. Dream effects
| File | Size / frames | Use | Prio |
|---|---|---|---|
| `dream_overlay.webp` | 1024×1024 (tileable edges) | blue vignette with soft blur over a dreaming panel (replaces the CSS filter) | **P0** |
| `dream_enter_12.webp` | 12 × 512×512 | ripple when a panel becomes a dream | **P0** |
| `dream_wake_12.webp` | 12 × 512×512 | the dream tearing like paper on waking | **P0** |
| `nightmare_overlay.webp` | 1024×1024 | red-violet variant for dreams of death or killing | P1 |
| `dream_badge.webp` | 96×96 | ☾ toggle icon (moon in an ink circle), on/off states | **P0** |

## 7. Alternative branches of time (map of canons)
| File | Size | Use | Prio |
|---|---|---|---|
| `canon_map_bg.webp` | 1024×1536 | the inside cover of the Grimoire with faint drawn roots/branches | **P0** |
| `branch_node_{bright,bitter,twisted}.webp` | 3 × 96×96 | ending seals as nodes (gold, iron, wine-red wax) | **P0** |
| `branch_fork.webp` | 256×128 | the point where a branch splits (a forked golden thread) | **P0** |
| `branch_locked.webp` | 96×96 | an untold tale on a branch (blank wax) | **P0** |
| `seal_crack_10.webp` | 10 × 256×256 | a seal cracking when a canon tale is re-told (a new branch opens) | P1 |

## 8. Grimoire animations
| File | Frames | Size | Use | Prio |
|---|---|---|---|---|
| `book_open_16.webp` | 16 | 1024×768 | entering the Grimoire | **P0** |
| `page_turn_12.webp` | 12 | 1024×768 | moving between tales | **P0** |
| `seal_press_{bright,bitter,twisted}_12.webp` | 3 × 12 | 384×384 | sealing an ending | **P0** |
| `quill_write_loop_16.webp` | 16 | 256×256 | the Quill writing (idle in the tale bar) | P1 |
| `ink_drop_fall_8.webp` | 8 | 128×256 | spending a drop of ink | **P0** |
| `book_close_16.webp` | 16 | 1024×768 | campaign endings (cycle 10) | P2 |

## 9. Totals
| Category | P0 (playtest of cycle 1) | P1 | P2 | Total |
|---|---|---|---|---|
| Characters (full sets) | 6 | 1 new + 1 variant + cycle-2–4 cast | rest | 33 existing + 6 new + 4 variants |
| Scenes | 2 new + village, tavern | 2 | 7 | 11 new |
| VFX | 8 | 1 | — | 9 |
| Cards & ink | 5 | — | — | 5 |
| Dream effects | 4 | 1 | — | 5 |
| Branch visuals | 6 | 1 | — | 7 |
| Grimoire animations | 6 | 1 | 1 | 8 |

> **Delivery files:** artists deliver PNG (transparent or flat `#FF00FF`) with the names from the unified package
> (`docs/graphics/production/TwistedTales_Grimoire_ArtProductionPackage.zip`, generated by `scripts/grimoire-package.ts`);
> `.webp` names above are the in-game files produced by the importer. Animation strips: one row of equal frames.
