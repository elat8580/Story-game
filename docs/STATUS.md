# Project status: honest phase audit

Current totals: `npm test` → 346 tests passing; `npm run e2e` → 2 browser scenarios, 0 console errors.

## Phase 1: Architecture & story engine ✅ done, audited
- Data model with all required character state fields (see ENGINE_RULES.md); deterministic pure simulation, full recompute per edit.
- 12 scenes with real rules, 3 items, reaction cascade (promises, knowledge, jealousy), friendships.
- Declarative win-condition DSL with variable binding (alternative stories are accepted).
- Level validator + three-tier hints that continue the player's own path.
- Audit fixes during the phase: reaction cursor was re-processing facts in the second pass (fixed); reconciliation treated
  neutral strangers as enemies (fixed); balcony let love be born *and* confessed in one panel, which trivialised level 2 (now confession-only);
  the engine found a valid Victor+Rose ending for level 5, which was promoted from "counterexample" to accepted alternative solution.

## Phase 2: Playable prototype, 5 levels ✅ done, tested
- Chapter 1 (S01–S05), each with ≥3 verified solutions and ≥4 counterexamples, passing the validator incl. brute-force par check.
- UI: animated menu, chapter book with seals and locking, game screen (drag & drop via Pointer Events, tap-to-place,
  keyboard Enter, panel reordering by drag handle, Undo/Redo/Reset/Hint, Ctrl+Z/Y), animated comic playback, completion screen with 3 seals,
  character library (30), scene library, settings (EN/CS, sound, vibration, reduced motion, erase progress), dev inspector (`?dev`).
- IndexedDB saves (progress, drafts, settings, discoveries); PWA offline.
- Tests (phase 2 snapshot): 56 tests (validator, solutions/counterexamples, panel removal, character/scene removal, determinism, ordering,
  knowledge/witness behaviour, traits, hints convergence, undo/redo/reset, save/load, language switch, locale parity, no unknown UI keys).
  `npm run e2e` (Playwright, Pixel 7): mouse drag & drop, touch taps, win, undo/redo, playback, persistence across reload, hints,
  Czech, offline reload via service worker, 20 edits at 6× CPU throttle ≈ 2.2 s incl. UI round-trips, zero console errors.

## Phase 3: Graphics system & character animation ✅ done, tested
- Emotion-specific arm poses (11) on all 30 portraits; personality idle animations derived from traits (8 styles).
- Reaction effects per event, scene mood overlays, relationship badges, fled characters run off-panel; per-event sound cues in playback.
- Dev art sheet (`?dev` → Art sheet): 30 characters × 11 emotions + all effects, moods and badges for visual QA.
- Tests: every character × emotion renders, all 30 portraits unique, all emotions distinct, every visible event has a visual,
  visual state follows the simulation (ruined wedding, celebration, engaged/married/enemy badges).
- **Audit finding fixed:** the new visuals exposed a logic flaw — an instant romantic could fall for two people in the same
  panel and swap partners mid-scene. Rule added: one heart at a time (ambition excepted). 3 regression tests; all levels re-validated.

## Phase 4: Internal level editor ✅ done, tested
- See ARCHITECTURE.md › Level editor. Tests: schema round-trip of every campaign level, precise import errors, all templates valid,
  new level → validator demands hints/solutions → becomes valid, custom texts in both languages, duplicate keeps logic,
  campaign-id protection, IndexedDB persistence. Browser test (`tests/e2e/editor.cjs`): build a solution on the bench,
  validate (correctly flags missing Czech hints), play-test in the game, return to editor, persistence across reload.

## Phase 5: All 50 Story levels ✅ done, tested
- 10 chapters × 5 levels, every level with ≥3 reference solutions and ≥3 counterexamples, all passing the validator
  (incl. brute-force 1-panel check); key levels additionally checked with the 2-panel exhaustive solver (`scripts/solve.ts`).
- 40 scenes (all with hand-drawn backdrops and their own rules), 7 items, 9 rule modules (see ENGINE_RULES.md).
- Panel counts follow the brief (ch1–2: 3–4, ch3–4: 4–6, ch5–6: 5–7, ch7–8: 6–8, ch9–10: 6–10); difficulty also
  grows through slot limits (2-slot levels), hidden prerequisites (maps, trust, mourning, memories) and multi-step chains.
- New test: every event occurring in any reference story has EN+CS captions and a visual.
- Audit findings fixed during this phase (each covered by tests): a general "courage for love" rule broke chapter 1's
  cowardice level → narrowed to the dragon; the wise were spreading lies they disbelieved → only believers pass lies on;
  morning theft reports were wrongly secret; an accused judge could judge himself; casters feared their own curse;
  mortals could fall for Death. Engine-found stories promoted to accepted solutions: Felix framing the guard before a
  theft (S11, S14), the king no longer trusting Felix after a prevented theft (S45), Death at the wedding (S47).
- Unused so far (reserved for Devil/Achievement modes): Lilith, Phantom, Heaven.

## Original assets in this build
Procedural vector portraits for all 30 characters (distinct silhouettes, 11 emotion faces + comic marks, CSS emotion animations),
12 hand-authored SVG scene backdrops, 3 item illustrations, line icons, gold ornaments, seals, WebAudio-synthesised SFX, haptics.
No emoji, no third-party art or audio.

## Not built yet (later phases, not shown in the UI)
- Phase 6: Devil Mode mechanics (deals, illusions, motive swaps, inverted events) + 30 levels.
- Phase 7: 50 Achievement levels with per-level constraints (needs a level-rules layer: max characters, banned events, etc.).
- Phase 8: rewards (frames, covers, skins, titles, collectibles), real achievements, 20+ easter eggs.
- Phase 9: orchestral soundtrack per mode; full localisation review (Czech captions currently avoid gendered verb forms using neutral constructions; a gender field + declension tables are planned).
- Phase 10: Capacitor builds, monetisation hooks (one-time unlock, cosmetic DLC, optional rewarded hints, no energy/timers), perf pass.

## Graphics overhaul — status
- **Approved:** technical direction of the S05 vertical slice (rig, engine-driven staging, game screen layout, asset pipeline, graphics/engine separation).
- **Not approved:** final art quality (interim vector art).
- **Done:** S05 art production package for external generation (ChatGPT image tool):
  `docs/graphics/production/TwistedTales_S05_ArtProductionPackage.zip` (source in `docs/graphics/production/S05/`, rebuilt by `npm run art:package`).
  Modular pipeline: 23 generations for S05 (19 shipped files + 4 reference model sheets) instead of 160; ≈ 195 instead of 1 487 for the whole game.
  Delivery validator: `npm run art:validate` (sizes, alpha / #FF00FF key, part boxes, clipping, stray paint, faces grid, naming).
- **Paused (by decision):** no further vector art; waiting for the first raster deliveries in `art-source/`.
- **Next on delivery:** importer (slice, trim, pivots → `rig.json`, WebP), raster rig renderer using the existing poses/staging,
  pivot calibration screen, re-measure performance, screenshots for art-direction review.
