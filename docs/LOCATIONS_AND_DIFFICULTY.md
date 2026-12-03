# Story-driven places and cause-and-effect difficulty (2026-12-03)

## Places are decided by the story — `src/engine/fate/routes.ts`
A tale with a `map` (`LevelDef.map`, Wolf cycle: `WOLF_MAP` in `src/data/locations.ts`) treats the scene card as the place
the characters **try to reach**. The engine decides where the panel happens:

- every character has a position (`notes at:<id>`; tale start: `map.positions`, otherwise carried over from the previous
  tale by the Echo, otherwise `map.start`);
- **one panel = one step** along the shortest path, led by the first character placed;
- a path may need someone in the group who **knows the way** (flag or any believed fact about the cottage), a **guide**
  (a hunter, or someone who knows the way and is not lost) or a **tracker** (a hunter). Nobody → the group goes where
  the path leads astray (`otherwise`: deep woods → thicket) or stays (thicket without a guide);
- others are in the panel only if they are already there or travel with the leader (event `too_far` otherwise);
- fleeing moves a character by `map.flee` (from the woods: to the cottage if they know the way, else into the thicket);
- the place changes the rules: `forest_edge` (safe; travellers grow closer), `deep_woods` (charm, flight), `thicket`
  (the lost are found by beasts), `cottage`, `wolf_den` (beasts at home swallow intruders), `village`/`tavern` (social).

Engine, preview (Tale/Game screens) and solvers all call the same `simulate` — there is no second implementation.
Levels without a map (all 130 Classic Tales) behave exactly as before; saved boards are unchanged (the place is derived).

**Incremental re-simulation.** `simulate(level, board, db, { incremental: true })` reuses the simulated panels before the
first changed panel (cache by board prefix, per level object); editing, removing or moving an earlier panel re-runs only what
follows. Tested to be byte-identical to a full simulation (`tests/locations.test.ts`).

**Scene art** loads on demand: `src/assets/art/scenes/<id>/back|front.webp` is bundled to `assets/scenes/`, excluded from the
service-worker precache and cached at runtime when a panel first shows the place (`tests/e2e/locations.cjs` checks that the
main menu fetches no place art). Missing art → the vector backdrop of a related place (`src/ui/art/SceneArt.tsx`).
Brief and manifest for the art team: `docs/graphics/scenes/SCENE_ART_BRIEF.md`, `scene-art-manifest.json`.

## Difficulty — true minimum, before → after
*Exhaustive* = every story up to that length was simulated (all scenes × all ordered piece choices) and none wins.

| Level | Before (min) | After | What the solver proved | Why it is harder (story logic) |
|---|---|---|---|---|
| G00 Prologue | 1 / 2 / 1 | unchanged | exact | tutorial |
| G01 · The Wolf Leaves Hungry | 2 | **4** | exact (no ≤ 3, found 4) | Red must walk to the woods; the Wolf must learn the way; the Hunter must reach him |
| G01 · Stones in the Belly | 3 | **5** | exact (no ≤ 4, found 5) | the Wolf cannot find the cottage before Red tells him; the Hunter has to follow |
| G01 · A Guest at Grandmother's | 2 | **3** | exact (no ≤ 2, found 3) | Red leads the Wolf she trusts along the path |
| G02 (5 canon states) | 1 / 1 / 1 | forgiveness 1–5, banishment 2–4, witch hunt 4–5 | shortest found by audit search (not exhaustive) | the Hunter and the Wolf must first come to the village; a teller must be trusted |
| G03 (20 canon states) | 2 / 2 / 2 | laid down 3, hollow victory 5, the beast 5 (1 if the Hunter already became the beast in Tale II) | shortest found by audit search | Fenrir's den needs a tracker; the lost end in the thicket |
| S09 Second Chances | 2 | **3** | no ≤ 2 (exhaustive), 3 found | the break-up was bitter: trust must be rebuilt (danger together) before love can speak |
| S32 Beauty and the Beast | 2 | **3** | no ≤ 2 (exhaustive), 3 found | the Beast trusts nobody: rescue → trust → love |
| S34 The Vampire's Heart | 2 | **3** | no ≤ 2 (exhaustive), 3 found | Dracula distrusts the living: company first, then the manor |
| S35 The Real Monster | 2 | **3** | no ≤ 2 (exhaustive), 3 found | Fenrir resents the villagers: one rescue is not yet friendship |

Kept as two-panel puzzles on purpose: tutorials and first levels of a chapter that introduce a mechanic (e.g. S11, S21,
S31), and Tale II branches where the Whisper is being taught.

Tried and rejected (not committed): S17 (the only 3-panel story repeats one panel — filler), D26 and A24 (no ≤ 2, but no
longer solution found — solvability not proven), S14 (search exceeded the memory limit), S20 (no solution found, solvability not proven), S19/S22/S23/S25/S29/S36 variants
(still 2 panels).

Tools: `scripts/min-solve.ts` (proof up to depth 2, distinct-state search beyond), `scripts/grimoire-audit.ts` (every canon).
