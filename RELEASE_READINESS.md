# Release readiness — honest assessment

Date of audit: 2026-11-27 · Branch `claude/twisted-tales-game-dev-7s227c`

**Verdict: the game is feature-complete and stable enough for a closed playtest and, after the conditions in
§8 are met, a public web beta. It is NOT ready for a commercial release**: final art and music are missing,
no native build exists yet, nothing has been tested on real iOS/Safari or Android hardware, and no human
playtest data exists.

## 1. Actual state

| Area | State | Evidence |
|---|---|---|
| Content | 130 levels (50 Story, 30 Devil, 50 Achievement) + Sandbox, 30 characters, 41 scenes, 9 items | `src/data/levels/*` |
| Level correctness | every level: ≥ 2 verified solutions, ≥ 3 counterexamples, validator incl. 1-panel par check; 2-panel shortcuts checked exhaustively for par ≥ 3, 3-panel shortcuts probed (60 000 samples) for par ≥ 4 | `npm test`, `docs/DIFFICULTY_AUDIT.md` |
| Engine | deterministic, full re-simulation per edit, ≤ 1.4 ms per edit on desktop for the heaviest level; no art/UI/audio dependency (tested) | `tests/asset-integration.test.tsx` |
| Tests | 885 unit/integration tests; 4 browser suites (mobile touch, editor, desktop modes, 9 screen sizes) | `npm test`, `npm run e2e` |
| Progression & meta | unlocking, seals, 24 achievements, 24 secrets, rewards, statistics, Continue button, tutorial, mode introductions | §2 |
| Saves | IndexedDB, checksummed main record + backup copy, serialised writes, persistent-storage request, manual file backup, native storage adapter hook | `tests/persistence.test.ts` |
| Audio | music manager complete (crossfade, separate volumes, background pause, loop, offline, iOS unlock) — **no music files yet**; effects are original synthesised sounds | `docs/audio/MUSIC_MANIFEST.md` |
| Graphics | interim vector art everywhere; raster import → rig → render pipeline complete and tested for all 30 characters — **no final art delivered yet** | `docs/graphics/RASTER_PIPELINE.md` |
| Playtesting | opt-in local statistics with JSON export (no network) | `src/game/playtest.ts` |
| Localisation | EN + CS complete (key parity tested); Czech uses gender-neutral wording, not proof-read by a native editor | `tests/i18n.test.ts` |
| Web deploy | Vercel config verified with `npm ci && npm run build`; PWA offline | `docs/DEPLOY.md` |

## 2. What this audit changed
- **Difficulty**: S20, S28, S48, S49 redesigned around their story (accidental-solve rate 8.3 → 0.4 %, 4.6 → 0.1 %,
  0.9 → 0 %, 2.0 → 0.5 %); S24, S30, S32, S34, S35 deepened; D30 no longer collapses to a 2-panel trick;
  pars corrected where the engine found shorter legitimate stories (A15, A16, A18, A21, A32, A35, A42, S46);
  every displayed difficulty rating now comes from measurement (quintiles inside each mode).
- **Engine fix**: "the devil is powerless" now needs a desperate soul at the table (D28 was solvable without one).
- **UX**: contextual tutorial on level 1 + hint tip on level 2; Devil/Achievement introductions; Continue button
  (one tap from launch into the next level); landscape phone layout (board was 34 px tall); large-monitor scaling;
  unreachable start of long card rows fixed earlier; first menu paint ≈ 0.3 s.
- **Robustness**: important progress written immediately (a quick close could lose the last change), checksums,
  backup copy, file backup.
- **New systems**: music manager + manifest, local playtest statistics, platform packaging skeletons.

## 3. Critical bugs
**None known open.** Critical bugs found and fixed in this audit: possible loss of the last progress change on a
quick close; game unusable in phone landscape; wrong Economy-seal par on 9 levels; D28 logic flaw; D30 shortcut.

## 4. Remaining shortcomings (known, not fixed)
1. **Difficulty curve is not yet smooth** (displayed rating averages): Story chapters 1–10 =
   2.4 · 3.2 · 3.2 · 2.4 · 2.2 · 3.0 · 2.0 · 3.0 · 4.4 · 4.2 — chapters 4, 5 and 7 dip. Devil acts 3.0 · 2.7 · 3.5 · 2.8 · 3.0;
   Achievement categories 3.3 · 2.8 · 2.0 · 3.0 · 3.9 (Supernatural is the easiest). S03 (chapter 1) measures as one of
   the hardest Story levels.
2. **Accidental-solve risk ≥ 2 %**: S01 (intended tutorial), S04 (chapter 1), S32, S35, A40.
3. **Similar pairs**: S32 ↔ S34 (monster/vampire romance, 80 % structural similarity), S02 ↔ S32/S09, A42 ↔ S23.
4. Final art (all characters, scenes, items, UI/store art) and music not delivered.
5. No real-device testing (iOS Safari, Android Chrome, Firefox, desktop Safari, Steam Deck).
6. No gamepad support (Steam Deck/controller).
7. Czech texts not proof-read by a native editor; gendered verb forms avoided rather than solved.
8. No crash/error reporting (deliberately: no network); only the opt-in local playtest export.
9. Accessibility not formally audited (keyboard, reduced motion and touch-target sizes are in place; contrast and screen-reader pass pending).

## 5. Recommended changes (priority order)
1. Run a human playtest (≥ 10 players, opt-in export) through chapters 1–4; tune with the exported attempts / quits data.
2. Smooth the curve: move S03's difficulty earlier (e.g. swap its role with an easier chapter-1 story), deepen
   chapter 4/5/7 two-panel levels (S16, S17, S19, S21, S23, S25, S31, S36, S40) and Achievement category 3 the same way
   S24/S30 were deepened — from their own story, not with arbitrary limits.
3. Differentiate S34 from S32 (e.g. the vampire's love tested by daylight / sacrifice instead of a plain romance).
4. Real-device test matrix; fix whatever Safari/iOS surfaces (audio unlock, storage eviction, safe areas).
5. Deliver S05 art first (validate → import → calibrate pivots), re-measure performance with raster layers.
6. Native shells (Capacitor, Electron) built and smoke-tested; then store assets.

## 6. Platform readiness
| Platform | Ready for | Blocking items |
|---|---|---|
| Web (PWA, Vercel) | closed playtest now; public beta after §8 | real-browser tests, favicon/PNG icons, privacy page |
| iOS App Store | — | Capacitor build (Mac/Xcode), native storage bridge, icons, screenshots, age rating, real-device test |
| Google Play | — | Capacitor build, AAB signing, data-safety form, adaptive icon, store graphics, device test |
| Steam | — | Electron build + steamworks.js, Steam Cloud, achievement icons, capsules/trailer, gamepad, Deck test |
Details: `docs/release/PLATFORMS.md`.

## 7. Missing assets
**Graphics** (spec and prompts: `docs/graphics/production/`, `src/art/production.ts`)
- Characters: 30 model sheets (reference only), 30 body-parts sheets, 30 face sheets (11 emotions + blink), 8 back-hair layers.
- Scenes: 41 backgrounds + 41 foreground layers (82 files).
- Items: 9 objects.
- UI/brand: PWA icons (192, 512, maskable), favicon set, iOS icon set + launch screen, Android adaptive icon,
  social preview, store screenshots (iOS/Android/Steam), Steam capsules (header, small, main, hero, library, logo),
  48 Steam achievement icons (24 × locked/unlocked), trailer.
**Audio** (spec: `docs/audio/MUSIC_MANIFEST.md`)
- Music: 5 tracks (menu, story, devil, achievement, sandbox) × 2 formats (Ogg Opus + AAC .m4a).
- Optional: recorded SFX to replace the synthesised set; victory / secret stingers.

## 8. Conditions for the first public beta (web)
- [x] All 130 levels validated automatically, no par discrepancies, no known critical bug.
- [x] Progress saved safely (checksum, backup, file export) and offline play.
- [x] Tutorial and Continue flow; hints verified to lead to a win on every level.
- [ ] Real-device pass on iOS Safari, Android Chrome, desktop Safari and Firefox with zero blocking issues.
- [ ] Closed playtest with ≥ 10 external players; median time and quit points for chapters 1–3 reviewed.
- [ ] Difficulty dips of §4.1 resolved or consciously accepted after playtest data.
- [ ] Czech proof-read by a native editor.
- [ ] Privacy statement (no data collected) and credits page.
- [ ] At least the S05 vertical slice in final art (optional for a beta, required for marketing material).

**Commercial release** additionally requires: final art and music for all content, native builds passing store
review checklists, accessibility pass, and platform-specific QA (§6).

## 9. Status of all 130 levels
"OK" = validated, solutions and counterexamples verified, par correct. Notes come from `docs/DIFFICULTY_AUDIT.md`.

| Level | Title | Rating | Par | Random win % | Status |
|---|---|---|---|---|---|
| S01 | Love at First Sight | 1 | 1 | 11.43 | OK |
| S02 | The Lonely Heart | 1 | 1 | 1.83 | OK · structurally close to S32 (62 %) |
| S03 | Broken Promise | 5 | 3 | 0.03 | OK · measured 4 vs. expected 1 for its position |
| S04 | Unexpected Friendship | 2 | 2 | 2.1 | OK |
| S05 | Happily Ever After | 3 | 2 | 0 | OK · measured 3 vs. expected 1 for its position |
| S06 | The Love Triangle | 3 | 3 | 0.2 | OK · measured 3 vs. expected 1 for its position |
| S07 | Forbidden Love | 4 | 3 | 0 | OK · measured 3 vs. expected 1 for its position |
| S08 | The Jealous Lover | 3 | 2 | 0.43 | OK |
| S09 | Second Chances | 2 | 2 | 0.57 | OK |
| S10 | Too Late | 4 | 3 | 0 | OK · measured 3 vs. expected 1 for its position |
| S11 | The Lost Crown | 3 | 2 | 0.5 | OK |
| S12 | The Unexpected Queen | 5 | 3 | 0 | OK · measured 4 vs. expected 2 for its position |
| S13 | Royal Betrayal | 2 | 2 | 0.2 | OK |
| S14 | The False King | 3 | 2 | 0.4 | OK |
| S15 | The Rightful Heir | 3 | 2 | 0.13 | OK · structurally close to A16 (80 %) |
| S16 | The Hidden Letter | 2 | 2 | 0.33 | OK |
| S17 | The Wrong Suspect | 2 | 2 | 0.37 | OK |
| S18 | The Witness | 5 | 3 | 0 | OK · measured 4 vs. expected 2 for its position |
| S19 | Double Identity | 1 | 2 | 0.9 | OK |
| S20 | The Perfect Lie | 2 | 2 | 0.43 | OK |
| S21 | The Cursed Prince | 1 | 2 | 0.97 | OK · measured 1 vs. expected 3 for its position |
| S22 | A Witch's Mistake | 2 | 2 | 0.8 | OK |
| S23 | True Love's Kiss | 1 | 2 | 0.47 | OK · structurally close to A42 (65 %); measured 1 vs. expected 3 for its position |
| S24 | The Magic Mirror | 5 | 3 | 0 | OK |
| S25 | The Broken Spell | 2 | 2 | 1.77 | OK · measured 1 vs. expected 3 for its position |
| S26 | The Restless Ghost | 3 | 2 | 0.27 | OK |
| S27 | A Final Goodbye | 4 | 3 | 0 | OK |
| S28 | The Wrong Funeral | 3 | 3 | 0.1 | OK |
| S29 | Back from Beyond | 1 | 2 | 1 | OK · measured 1 vs. expected 3 for its position |
| S30 | Fate Cannot Be Changed | 4 | 3 | 0.13 | OK |
| S31 | The Sleeping Dragon | 1 | 2 | 1.13 | OK · measured 1 vs. expected 4 for its position |
| S32 | Beauty and the Beast | 1 | 2 | 3.03 | OK · random boards win 3.03 % of the time; structurally close to S34 (80 %); measured 1 vs. expected 4 for its position |
| S33 | The Cowardly Hero | 5 | 3 | 0 | OK |
| S34 | The Vampire's Heart | 2 | 2 | 0.37 | OK · structurally close to S32 (80 %); measured 1 vs. expected 4 for its position |
| S35 | The Real Monster | 1 | 2 | 3.4 | OK · random boards win 3.4 % of the time; measured 1 vs. expected 4 for its position |
| S36 | The Missing Jewel | 2 | 2 | 0.77 | OK · measured 1 vs. expected 4 for its position |
| S37 | The Innocent Prisoner | 4 | 3 | 0 | OK |
| S38 | The Corrupt Judge | 5 | 5 | 0 | OK |
| S39 | The Detective's Mistake | 3 | 2 | 0.07 | OK · measured 2 vs. expected 4 for its position |
| S40 | Justice Prevails | 1 | 2 | 1.3 | OK · measured 1 vs. expected 4 for its position |
| S41 | Yesterday's Tomorrow | 4 | 3 | 0 | OK · measured 3 vs. expected 5 for its position |
| S42 | The Forgotten Timeline | 4 | 3 | 0.03 | OK · measured 3 vs. expected 5 for its position |
| S43 | Two Versions of Me | 4 | 3 | 0 | OK · measured 3 vs. expected 5 for its position |
| S44 | The Endless Loop | 5 | 4 | 0 | OK |
| S45 | A Different Destiny | 5 | 4 | 0 | OK |
| S46 | The Kingdom of Lies | 4 | 3 | 0.13 | OK · measured 3 vs. expected 5 for its position |
| S47 | Love Beyond Death | 4 | 2 | 0 | OK · measured 3 vs. expected 5 for its position |
| S48 | The Devil's Bargain | 5 | 4 | 0 | OK · structurally close to D25 (63 %) |
| S49 | Everyone Loses | 3 | 3 | 0.53 | OK · measured 2 vs. expected 5 for its position |
| S50 | Rewrite Destiny | 5 | 5 | 0 | OK |
| D01 | The Forbidden Deal | 3 | 3 | 0 | OK · structurally close to D04 (74 %); measured 3 vs. expected 1 for its position |
| D02 | A Price for Love | 3 | 3 | 0 | OK · measured 3 vs. expected 1 for its position |
| D03 | The Greedy King | 4 | 3 | 0 | OK · measured 4 vs. expected 1 for its position |
| D04 | False Happiness | 5 | 5 | 0 | OK · structurally close to D01 (74 %); measured 5 vs. expected 1 for its position |
| D05 | The Devil's Gift | 1 | 2 | 0.03 | OK |
| D06 | The Broken Oath | 2 | 2 | 0.03 | OK |
| D07 | Everyone Hates Everyone | 5 | 4 | 0 | OK · measured 5 vs. expected 2 for its position |
| D08 | The Wedding Disaster | 2 | 2 | 0.03 | OK |
| D09 | A Kingdom Without a King | 4 | 3 | 0 | OK · measured 4 vs. expected 2 for its position |
| D10 | The Unwanted Crown | 1 | 2 | 0.1 | OK |
| D11 | The Accidental Villain | 1 | 2 | 0.3 | OK · measured 1 vs. expected 3 for its position |
| D12 | The Perfect Misunderstanding | 3 | 3 | 0.03 | OK |
| D13 | The False Prophet | 3 | 3 | 0 | OK |
| D14 | A Friend's Betrayal | 4 | 3 | 0 | OK |
| D15 | The Stolen Identity | 3 | 3 | 0 | OK · structurally close to D17 (71 %) |
| D16 | The Devil in Disguise | 1 | 2 | 0.2 | OK |
| D17 | The Puppet King | 5 | 6 | 0 | OK · structurally close to D15 (71 %) |
| D18 | The Innocent Villain | 5 | 4 | 0 | OK |
| D19 | The Eternal Curse | 5 | 4 | 0 | OK |
| D20 | The Empty Throne | 3 | 3 | 0 | OK |
| D21 | The Forgotten Soul | 1 | 2 | 0.83 | OK · measured 1 vs. expected 4 for its position |
| D22 | The Impossible Choice | 2 | 2 | 0.03 | OK · measured 2 vs. expected 4 for its position |
| D23 | The Broken Afterlife | 4 | 4 | 0 | OK |
| D24 | The Devil's Prisoner | 2 | 2 | 0 | OK · measured 2 vs. expected 5 for its position |
| D25 | A Deal Gone Wrong | 2 | 3 | 0.07 | OK · structurally close to S48 (63 %); measured 3 vs. expected 5 for its position |
| D26 | The Devil Falls in Love | 1 | 2 | 0.43 | OK · structurally close to A08 (81 %); measured 1 vs. expected 5 for its position |
| D27 | The Devil Gets Tricked | 4 | 3 | 0 | OK |
| D28 | The Devil Loses His Power | 4 | 3 | 0.03 | OK |
| D29 | Hell Freezes Over | 2 | 3 | 0.17 | OK · measured 3 vs. expected 5 for its position |
| D30 | The Devil's Final Regret | 5 | 5 | 0 | OK |
| A01 | Three Weddings | 5 | 6 | 0 | OK · structurally close to A44 (88 %); measured 5 vs. expected 1 for its position |
| A02 | Love Without Words | 3 | 3 | 0 | OK · measured 4 vs. expected 1 for its position |
| A03 | The Unlikely Couple | 3 | 3 | 0 | OK · structurally close to A09 (70 %); measured 3 vs. expected 1 for its position |
| A04 | Everyone Finds Love | 5 | 6 | 0 | OK · measured 5 vs. expected 1 for its position |
| A05 | Nobody Finds Love | 3 | 4 | 0.03 | OK · measured 4 vs. expected 1 for its position |
| A06 | Love at the Wrong Time | 2 | 3 | 0.23 | OK |
| A07 | The Endless Romance | 5 | 5 | 0 | OK · measured 5 vs. expected 1 for its position |
| A08 | A Wedding Without a Groom | 4 | 3 | 0 | OK · structurally close to D26 (81 %); measured 4 vs. expected 2 for its position |
| A09 | Enemies to Lovers | 1 | 2 | 0.27 | OK · structurally close to A03 (70 %) |
| A10 | The Perfect Couple | 2 | 2 | 0.07 | OK |
| A11 | Three Kings | 4 | 4 | 0 | OK · measured 5 vs. expected 1 for its position |
| A12 | Everyone Wants the Crown | 4 | 4 | 0 | OK · measured 5 vs. expected 1 for its position |
| A13 | The Queen Rules Alone | 1 | 2 | 0.03 | OK |
| A14 | The Peasant King | 4 | 4 | 0 | OK · measured 5 vs. expected 1 for its position |
| A15 | The Empty Kingdom | 2 | 2 | 0.13 | OK |
| A16 | The Royal Impostor | 2 | 2 | 0 | OK · structurally close to S15 (80 %); measured 3 vs. expected 1 for its position |
| A17 | The Crown Changes Hands | 4 | 4 | 0.03 | OK · measured 4 vs. expected 1 for its position |
| A18 | The Loyal Servant | 2 | 2 | 0.03 | OK |
| A19 | The Unexpected Heir | 3 | 3 | 0 | OK · measured 4 vs. expected 2 for its position |
| A20 | The Perfect Kingdom | 2 | 2 | 0 | OK |
| A21 | Everyone Becomes a Ghost | 3 | 3 | 0.27 | OK · measured 4 vs. expected 2 for its position |
| A22 | The Friendly Vampire | 1 | 2 | 0.1 | OK |
| A23 | The Human Monster | 1 | 2 | 0.07 | OK |
| A24 | The Immortal Couple | 1 | 2 | 0.33 | OK |
| A25 | The Witch Gets Cursed | 2 | 2 | 0 | OK |
| A26 | A Dragon's Wedding | 4 | 4 | 0 | OK · measured 5 vs. expected 2 for its position |
| A27 | The Ghost King | 1 | 2 | 0.1 | OK |
| A28 | The Magical Accident | 1 | 2 | 0.07 | OK |
| A29 | The Mirror's Secret | 2 | 2 | 0 | OK |
| A30 | Everyone Gets a Second Chance | 4 | 4 | 0 | OK · measured 5 vs. expected 3 for its position |
| A31 | Nobody Tells the Truth | 1 | 2 | 1.2 | OK · measured 1 vs. expected 3 for its position |
| A32 | Everyone Is Innocent | 3 | 3 | 0 | OK |
| A33 | The Endless Argument | 5 | 6 | 0 | OK · measured 5 vs. expected 3 for its position |
| A34 | Three Broken Promises | 4 | 3 | 0 | OK |
| A35 | The Worst Wedding Ever | 3 | 2 | 0.03 | OK |
| A36 | The Wrong Hero | 1 | 2 | 0.13 | OK |
| A37 | The Impossible Friendship | 2 | 2 | 0.17 | OK |
| A38 | The Biggest Misunderstanding | 5 | 5 | 0 | OK |
| A39 | The Devil Helps Everyone | 5 | 4 | 0 | OK |
| A40 | Chaos Without a Villain | 1 | 2 | 2 | OK · random boards win 2 % of the time; few meaningful decisions; measured 1 vs. expected 4 for its position |
| A41 | Only Three Panels | 3 | 3 | 0 | OK |
| A42 | No Dialogue | 2 | 3 | 0.07 | OK · structurally close to S23 (65 %) |
| A43 | The Reverse Story | 3 | 3 | 0.03 | OK |
| A44 | Two Stories, One Ending | 4 | 3 | 0 | OK · structurally close to A01 (88 %) |
| A45 | Everyone Changes Roles | 5 | 5 | 0 | OK |
| A46 | The Butterfly Effect | 3 | 3 | 0 | OK |
| A47 | The Impossible Ending | 5 | 6 | 0 | OK |
| A48 | The Perfect Time Loop | 5 | 4 | 0 | OK |
| A49 | Rewrite Everything | 4 | 4 | 0 | OK |
| A50 | The Ultimate Storyteller | 5 | 7 | 0 | OK |

