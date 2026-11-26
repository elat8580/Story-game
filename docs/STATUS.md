# Project status: honest phase audit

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
- Tests: `npm test` = 56 tests (validator, solutions/counterexamples, panel removal, character/scene removal, determinism, ordering,
  knowledge/witness behaviour, traits, hints convergence, undo/redo/reset, save/load, language switch, locale parity, no unknown UI keys).
  `npm run e2e` (Playwright, Pixel 7): mouse drag & drop, touch taps, win, undo/redo, playback, persistence across reload, hints,
  Czech, offline reload via service worker, 20 edits at 6× CPU throttle ≈ 2.2 s incl. UI round-trips, zero console errors.

## Original assets in this build
Procedural vector portraits for all 30 characters (distinct silhouettes, 11 emotion faces + comic marks, CSS emotion animations),
12 hand-authored SVG scene backdrops, 3 item illustrations, line icons, gold ornaments, seals, WebAudio-synthesised SFX, haptics.
No emoji, no third-party art or audio.

## Not built yet (later phases, not shown in the UI)
- Phase 3: final illustration pass (richer portraits/poses, per-character reactions & idle animations).
- Phase 4: internal level editor (the validator, inspector and data format it will use already exist).
- Phase 5: chapters 2–10 (45 levels) + ~28 more scenes and their rules (magic, death/ghosts, royalty, crime, time).
- Phase 6: Devil Mode mechanics (deals, illusions, motive swaps, inverted events) + 30 levels.
- Phase 7: 50 Achievement levels with per-level constraints (needs a level-rules layer: max characters, banned events, etc.).
- Phase 8: rewards (frames, covers, skins, titles, collectibles), real achievements, 20+ easter eggs.
- Phase 9: orchestral soundtrack per mode; full localisation review (Czech captions currently avoid gendered verb forms using neutral constructions; a gender field + declension tables are planned).
- Phase 10: Capacitor builds, monetisation hooks (one-time unlock, cosmetic DLC, optional rewarded hints, no energy/timers), perf pass.
