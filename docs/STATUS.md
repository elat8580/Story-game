# Project status: honest phase audit

Current totals: `npm test` → 885 tests passing; `npm run e2e` → 4 browser suites (mobile touch, editor, desktop modes, 9 screen sizes), 0 console errors. **Release assessment: see [RELEASE_READINESS.md](../RELEASE_READINESS.md).**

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

## Phase 6 (game plan): Audit of the 50 Story levels ✅ done
- `scripts/audit.ts` (+ `docs/AUDIT_LEVELS.md`): validator, exhaustive time-boxed 2-panel search for shortcuts below par,
  duplicate-goal check, sampling of winning stories for illogical interactions. 0 problems after two fixes:
  a couple that just broke up no longer becomes "friends" in the same panel; a funeral needs a living mourner.

## Devil Mode — 30 levels ✅ done, tested
- Five acts (Temptation, Chaos, Manipulation, Damnation, The Devil's Defeat), each level with ≥2 verified solutions,
  ≥3 counterexamples, 4–10 panels, EN + CS texts. Opens after Story chapter 5.
- New mechanics (all simulated, none scripted per level): pacts with fine print and breach consequences, outwitting,
  the devil's gift, a masked devil, Lilith's heart inversion, visions and the mirror, stolen identities and usurpers,
  infernal curses vs. blessings, secrets spilled in public, holy water, the devil in love → powerless → hell freezes → regret.
  New scene *Hall of Illusions*, new items *Devil's Gift* and *Holy Water*. 19 dedicated mechanic tests.

## Achievement Mode — 50 challenges ✅ done, tested
- Five categories × 10 with their own rules (cast limits, unique scenes, all panels, forbidden events, first/last scene,
  slot/panel limits) shown live in the game; categories open after Story chapters 2, 4, 6, 8, 10.

## Complete game experience ✅ done, tested
- Menu with three modes + Sandbox, mode books, unlocking, saves (IndexedDB, coalesced writes), three-tier hints,
  rewards (frames, covers, titles, character looks, 20 illustrations, 24 Chronicle pages), 24 achievements,
  24 secrets with their own banner animations, statistics, character and scene libraries, EN + CS for everything.

## Raster pipeline ✅ done, tested (art itself pending)
- Importer, raster rig renderer and dev pivot calibration; all 30 characters prepared. See `docs/graphics/RASTER_PIPELINE.md`.

## Testing, optimisation, deployment ✅ done
- 130 levels verified automatically; desktop + mobile/touch + offline + persistence e2e; two real layout bugs fixed
  (desktop board feedback loop, unreachable start of long card rows); main bundle 811 → 439 kB; WebP precaching;
  Vercel configuration and `docs/DEPLOY.md`.

## Not built yet (honest list)
- **Painted art**: waiting for the raster deliveries; the vector art stays as the fallback (not further polished by decision).
- **Music**: the music system is implemented (per-mode tracks, crossfades, volumes, background pause, iOS unlock, offline) but the compositions are not delivered yet (`docs/audio/MUSIC_MANIFEST.md`).
- **Devil/Achievement visuals**: own colour themes and the Hall of Illusions backdrop, but no mode-specific illustrations yet.
- **Czech grammar**: captions use gender-neutral constructions; a gender field + declension tables are still planned.
- **Native builds**: Capacitor/Electron configuration and skeletons only (`docs/release/PLATFORMS.md`), no store builds; monetisation not implemented by decision.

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
