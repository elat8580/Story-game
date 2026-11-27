# Platform readiness and packaging architecture

One code base: the game is a static web app (`dist/`). Every platform wraps that build; game logic, levels and
saves code never fork. Monetisation and paid services are **not** activated (see `docs/MONETIZATION.md`).

```
src/ ──vite build──► dist/ ─┬─► Web / PWA (Vercel)                    ready
                            ├─► Capacitor iOS  (WKWebView)            config prepared, not built
                            ├─► Capacitor Android (WebView, AAB)      config prepared, not built
                            └─► Electron (Steam, Win/macOS/Linux)     skeleton prepared, not built
Saves: StorageAdapter (src/persistence/db.ts) — IndexedDB on the web, file storage in native shells
```

## Web (PWA) — ready for a public beta
- Vercel config, caching rules, security headers: `vercel.json`, `docs/DEPLOY.md`. Verified: `npm ci && npm run build`.
- Offline after first visit (service worker precaches code, locales, future WebP art and music). Installable (manifest).
- Tested browsers: Chromium (desktop + Pixel 7 emulation, touch). **Not yet tested on real Safari/iOS and Firefox** — required before beta.
- Saves: checksummed IndexedDB record + backup copy, `navigator.storage.persist()` requested, manual export/import file.
  Risk: Safari may evict site data after 7 days of no use for non-installed sites → the Settings backup and the
  installed PWA mitigate it; communicate this in the beta notes.
- Missing for public launch: favicon/PNG icon set (only `icon.svg`), social preview image, privacy page (simple: no data collected).

## iOS App Store — architecture ready, not built
Requirements and status:
| Requirement | Status |
|---|---|
| Wrapper: Capacitor 6 (`capacitor.config.json` present, `webDir: dist`) | prepared; `npm i @capacitor/core @capacitor/ios && npx cap add ios` not run (needs a Mac + Xcode) |
| Native-feeling: no rubber-band scroll, safe areas (`env(safe-area-inset-*)` already used), status bar | CSS ready; status-bar plugin to add |
| Storage that iOS does not purge: file/Preferences storage via `setStorageAdapter` | adapter hook ready; Capacitor bridge (≈20 lines) to write |
| Audio: starts only after first tap, pauses in background | done (`src/audio/bus.ts`, `music.ts`) |
| Privacy manifest (`PrivacyInfo.xcprivacy`), no tracking, no data collected | template in `packaging/ios/` |
| App icons 1024 + all sizes, launch screen | **missing (needs final art)** |
| Screenshots 6.7", 6.5", 5.5", iPad 12.9" | **missing (needs final art)** |
| Age rating questionnaire (stylised death, devil theme, no gore) | to fill in; expected 9+ / 12+ |
| Guideline 4.2 (minimum functionality): full offline game, not a web clip | satisfied |

## Google Play — architecture ready, not built
| Requirement | Status |
|---|---|
| Capacitor Android, Android App Bundle (AAB), target API level per current Play policy (35+) | prepared; `npx cap add android` not run |
| Data safety form: no data collected or shared (playtest stats stay on device, opt-in, export by the user) | content ready |
| Adaptive icon, feature graphic 1024×500, phone/tablet screenshots | **missing (needs final art)** |
| Back button: maps to the in-game "back" | to wire in the Capacitor shell |
| 64-bit, no ads SDK, no billing library | satisfied (nothing added) |

## Steam — architecture ready, not built
| Requirement | Status |
|---|---|
| Desktop shell: Electron (`packaging/electron/main.cjs`, `preload.cjs`) loading `dist/`, atomic file saves in the user-data folder | skeleton, not installed/verified |
| Steam Cloud: sync the save file in the user-data folder (Auto-Cloud configuration) | to configure in Steamworks |
| Steam achievements: 24 definitions generated from the game's own achievements (`packaging/steam/achievements.json`) | definitions ready; steamworks.js bridge + 48 icons missing |
| Resolutions 1280×720 … 4K, windowed/fullscreen, 16:10, ultrawide | layouts verified 320×568 … 2560×1440 (`tests/e2e/resolutions.cjs`); ultrawide not tested |
| Mouse + keyboard (drag & drop, tap-to-place, Enter, Ctrl+Z/Y) | done; gamepad/Steam Deck controls **not implemented** |
| Steam Deck (1280×800, touch) | layout should work (touch + 1280 wide), **not tested** |
| Store page: capsule images, trailer, screenshots | **missing** |

## Resolutions and devices (verified)
`tests/e2e/resolutions.cjs`: 320×568, 360×640, 390×844, 768×1024, 1024×768, 1280×720, 1920×1080, 2560×1440, 844×390
landscape — no horizontal overflow, board ≥ 120 px tall, palette fully on screen, touch targets ≥ 44 px.
Short landscape screens move the palette beside the board; large monitors scale the interface.
