# Scene art brief — Twisted Tales: Rewrite Destiny

**For Work.** Generated from `src/data/locations.ts` (the same data the engine uses). Machine version: `scene-art-manifest.json`.

## Format (unchanged, as the renderer reads it)
- Background `art-source/scenes/<id>/<id>_back.png`, **1024×1536 portrait**, opaque.
- Foreground `art-source/scenes/<id>/<id>_front.png`, 1024×1536, transparent (or flat `#FF00FF`); the centre 60 % stays empty.
- Characters stand with their feet at 88–95 % of the height, heads around 30–40 %; keep that zone readable.
- Import: `npx vite-node scripts/validate-delivery.ts`, then `npm run art:import` → `src/assets/art/scenes/<id>/back.webp`, `front.webp`.
- Missing file = the game shows its vector backdrop; nothing breaks. Scene images load only when a panel shows the place.

## Needed now — Wolf cycle (P0, 7 places)
The story, not the player, decides where a panel happens: the scene card is where the characters try to go.
One panel is one step along a path; paths can need someone who **knows the way**, a **guide** or a **tracker**.

```
tavern — village — forest edge — deep woods ──(knows the way)──► cottage
                                   │   ▲  └──(nobody knows it)──► thicket ──(guide)──► deep woods
                                   └──(tracker)──► wolves' den
```

| Id | Name CZ / EN | Cycle | Prio | How the story gets there | Files |
|---|---|---|---|---|---|
| `village` | Vesnice / Village | 1 | **P0** | Home of Little Red, Rose and Oliver; every tale of the cycle starts here. Reachable from the forest edge and the tavern. | `village_back.png` + `village_front.png` |
| `tavern` | Hospoda / Tavern | 1 | **P0** | Next to the village square. | `tavern_back.png` + `tavern_front.png` |
| `forest_edge` | Okraj lesa / Forest Edge | 1 | **P0** | The Hunter's lodge; the only way from the village into the deep woods. Anyone can come here. | `forest_edge_back.png` + `forest_edge_front.png` |
| `deep_woods` | Hluboký les / Deep Woods | 1 | **P0** | From the forest edge. The Wolf roams here. | `deep_woods_back.png` + `deep_woods_front.png` |
| `thicket` | Houština / Thicket | 1 | **P0** | Where you end up: going for the cottage without knowing the way, or fleeing in the woods without knowing it. Leaving needs a guide (the Hunter, or someone who knows the way). | `thicket_back.png` + `thicket_front.png` |
| `cottage` | Babiččina chaloupka / Grandmother's Cottage | 1 | **P0** | From the deep woods, only for someone who knows the way (Little Red does; the Wolf learns it; others learn it from what they are told). | `cottage_back.png` + `cottage_front.png` |
| `wolf_den` | Vlčí doupě / Wolves' Den | 1 | **P0** | Deep in the woods; only a tracker (the Hunter) finds it. Fenrir lives here (Tale III). | `wolf_den_back.png` + `wolf_den_front.png` |

### Per place
#### Vesnice — `village`
- **Story:** Home of Little Red, Rose and Oliver; every tale of the cycle starts here. Reachable from the forest edge and the tavern.
- **What it changes:** Neighbours build trust; a hunter faces any wild beast that comes here; whom two or more people hate is banished; a banished character cannot enter.
- **Composition:** small village square at the edge of a dark forest: half-timbered houses with steep roofs, a well, a lane leading towards a line of black firs on the horizon
- **Foreground:** a wooden fence post bottom-left, an overhanging branch top-right
- **Light:** pale overcast daylight, the forest beyond darker
- **Characters:** feet between 88 % and 95 % of the height, heads around 30–40 %; the central 60 % of the width stays readable and uncluttered
- **Status:** to do

#### Hospoda — `tavern`
- **Story:** Next to the village square.
- **What it changes:** Ale loosens tongues: enemies brawl, friends toast, and at closing time every notable fact present spreads as gossip (never a secret).
- **Composition:** low-beamed village tavern at night: long wooden tables, barrels, a big fireplace, tankards, hanging lanterns
- **Foreground:** a barrel bottom-right and a hanging lantern top-left
- **Light:** warm firelight from the left
- **Characters:** feet between 88 % and 95 % of the height, heads around 30–40 %; the central 60 % of the width stays readable and uncluttered
- **Status:** to do

#### Okraj lesa — `forest_edge`
- **Story:** The Hunter's lodge; the only way from the village into the deep woods. Anyone can come here.
- **What it changes:** Safe ground: beasts do not hunt here, travellers walking together grow closer; a hunter here faces any beast that comes out of the woods.
- **Composition:** the last meadow before the forest: the Hunter's small log lodge with antlers over the door, a woodpile, a path disappearing between the first huge trees
- **Foreground:** tall grass and a split-rail fence bottom-left, the first fir branches top-right
- **Light:** late afternoon, warm on the meadow, cold blue in the trees
- **Characters:** feet between 88 % and 95 % of the height, heads around 30–40 %; the central 60 % of the width stays readable and uncluttered
- **Status:** to do (new place — the vector fallback reuses a related backdrop until delivered)

#### Hluboký les — `deep_woods`
- **Story:** From the forest edge. The Wolf roams here.
- **What it changes:** A hunter faces every beast; without one the Wolf sweet-talks the naive (and learns the way), everyone else flees — to the cottage if they know the way, otherwise deeper into the thicket.
- **Composition:** ancient dark forest at dusk: huge moss-covered oaks and black firs, a narrow path of fallen leaves winding into fog
- **Foreground:** black fir branches into the top corners, a gnarled root with ferns bottom-left
- **Light:** cold blue-green dusk with one warm golden shaft from the upper left
- **Characters:** feet between 88 % and 95 % of the height, heads around 30–40 %; the central 60 % of the width stays readable and uncluttered
- **Status:** to do

#### Houština — `thicket`
- **Story:** Where you end up: going for the cottage without knowing the way, or fleeing in the woods without knowing it. Leaving needs a guide (the Hunter, or someone who knows the way).
- **What it changes:** The lost are afraid; a beast finds them and swallows one unless a hunter is there; a hunter or someone who knows the way leads them out.
- **Composition:** claustrophobic thicket deep in the forest: brambles, fallen trunks, roots, no path, almost no sky, faint eyes glinting in the dark
- **Foreground:** thorny brambles closing in from both bottom corners and branches from the top
- **Light:** almost dark, one thin moonbeam from the upper left
- **Characters:** feet between 88 % and 95 % of the height, heads around 30–40 %; the central 60 % of the width stays readable and uncluttered
- **Status:** to do (new place — the vector fallback reuses a related backdrop until delivered)

#### Babiččina chaloupka — `cottage`
- **Story:** From the deep woods, only for someone who knows the way (Little Red does; the Wolf learns it; others learn it from what they are told).
- **What it changes:** A beast invited in by someone who trusts it is tamed; a hunter faces beasts; otherwise the beast swallows a visitor — or Grandmother.
- **Composition:** interior of a small timber cottage at night: a curtained box bed with a patchwork quilt, a stone hearth, a table with bread
- **Foreground:** dried herbs top-left, a chair back bottom-right
- **Light:** amber firelight from the left, moonlight from a window on the right
- **Characters:** feet between 88 % and 95 % of the height, heads around 30–40 %; the central 60 % of the width stays readable and uncluttered
- **Status:** to do

#### Vlčí doupě — `wolf_den`
- **Story:** Deep in the woods; only a tracker (the Hunter) finds it. Fenrir lives here (Tale III).
- **What it changes:** Beasts at home do not run: they swallow anyone who comes without a hunter; a hunter faces them here; a tamed beast welcomes guests.
- **Composition:** a rocky den under the roots of a fallen giant tree: bones, a bed of leaves, a cave mouth, wolf tracks in the mud
- **Foreground:** a gnarled root arch across the top and a rock bottom-right
- **Light:** dim green light from above, a cold glow from the cave
- **Characters:** feet between 88 % and 95 % of the height, heads around 30–40 %; the central 60 % of the width stays readable and uncluttered
- **Status:** to do (new place — the vector fallback reuses a related backdrop until delivered)

## Later chapters (P1 — designed cycles, not implemented yet)
| Id | Name CZ / EN | Cycle | Prio | Story | Files |
|---|---|---|---|---|---|
| `throne_room` | Trůnní sál / Throne Room | 2 | **P1** | Court tales of the Crown cycle. | `throne_room_back.png` + `throne_room_front.png` |
| `royal_hall` | Královská síň / Royal Hall | 2 | **P1** | Court gatherings, whispers at court. | `royal_hall_back.png` + `royal_hall_front.png` |
| `secret_chamber` | Tajná komnata / Secret Chamber | 2 | **P1** | Conspiracies of the usurper. | `secret_chamber_back.png` + `secret_chamber_front.png` |
| `royal_crypt` | Královská krypta / Royal Crypt | 2 | **P1** | The heir learns the truth about the old king. | `royal_crypt_back.png` + `royal_crypt_front.png` |
| `magic_mirror` | Kouzelné zrcadlo / Magic Mirror | 3 | **P1** | Identity and truth in the Mirror cycle. | `magic_mirror_back.png` + `magic_mirror_front.png` |
| `hall_of_illusions` | Síň iluzí / Hall of Illusions | 3 | **P1** | Identity swaps. | `hall_of_illusions_back.png` + `hall_of_illusions_front.png` |
| `thorn_maze` | Trnové bludiště / Thorn Maze | 4 | **P1** | Love and jealousy in the Rose cycle. | `thorn_maze_back.png` + `thorn_maze_front.png` |
| `garden` | Zahrada / Garden | 4 | **P1** | Courtship scenes. | `garden_back.png` + `garden_front.png` |
| `spindle_tower` | Věž s vřetenem / Spindle Tower | 5 | **P1** | The Curse cycle. | `spindle_tower_back.png` + `spindle_tower_front.png` |
| `witch_hut` | Chýše čarodějnice / Witch's Hut | 5 | **P1** | Bargains and curses. | `witch_hut_back.png` + `witch_hut_front.png` |
| `cemetery` | Hřbitov / Cemetery | 6 | **P1** | The Death cycle. | `cemetery_back.png` + `cemetery_front.png` |
| `river_lethe` | Řeka zapomnění / River of Forgetting | 6 | **P1** | The Ferryman. | `river_lethe_back.png` + `river_lethe_front.png` |
| `hell` | Peklo / Hell | 7 | **P1** | The Devil cycle. | `hell_back.png` + `hell_front.png` |
| `devil_contract` | Ďáblova smlouva / Devil's Contract | 7 | **P1** | Pacts. | `devil_contract_back.png` + `devil_contract_front.png` |
| `time_portal` | Brána času / Time Portal | 8 | **P1** | The Time cycle. | `time_portal_back.png` + `time_portal_front.png` |
| `archive` | Archiv / The Archive | 9 | **P1** | The Forgetting cycle. | `archive_back.png` + `archive_front.png` |
| `blank_page` | Prázdná stránka / The Blank Page | 9 | **P1** | Where the forgotten end up. | `blank_page_back.png` + `blank_page_front.png` |
| `page_margin` | Okraj stránky / The Margin | 10 | **P1** | The Narrator cycle. | `page_margin_back.png` + `page_margin_front.png` |
| `scriptorium` | Skriptorium / Scriptorium | 10 | **P1** | The Narrator's room inside the book. | `scriptorium_back.png` + `scriptorium_front.png` |
| `trial_hall` | Soud postav / Trial of Characters | 10 | **P1** | The final judgement. | `trial_hall_back.png` + `trial_hall_front.png` |

Prompts for every file: `scene-art-manifest.json` → `locations[].prompts`.
