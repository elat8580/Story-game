# Deployment (Vercel)

The game is a static, offline-capable PWA (no backend). Vercel only has to build and serve `dist/`.

## One-time setup

1. Push the repository to GitHub (already done for this branch).
2. In Vercel: **Add New → Project → Import** the repository.
3. Vercel reads `vercel.json`; nothing needs to be typed in the UI:
   - Framework preset: **Vite**
   - Install command: `npm ci` (uses `package-lock.json`)
   - Build command: `npm run build` (`tsc -b` type check + `vite build` + service worker generation)
   - Output directory: `dist`
   - Node.js: 18.18 or newer (`engines` in `package.json`; Vercel's default 20/22 works)
4. Deploy. Every push to the production branch redeploys; other branches get preview URLs.

No environment variables, secrets or paid services are needed.

## What `vercel.json` does

| Rule | Why |
|---|---|
| `/assets/*` → `Cache-Control: immutable, 1 year` | Vite fingerprints every JS/CSS/WebP file, so they can be cached forever. |
| `/sw.js` → `no-cache` | Players must always get the newest service worker, otherwise updates would never arrive. |
| `index.html`, `registerSW.js`, `manifest.webmanifest` → `no-cache` | Entry files are revalidated on every visit. |
| SPA rewrite to `/index.html` | The game has one page; any deep link still opens it. Static files are excluded. |
| `nosniff`, referrer and permissions policy | Basic hardening; the game uses no camera, mic or location. |

`.vercelignore` keeps raw art deliveries, test fixtures and the production package out of the upload (they are not
needed to build).

## Verified locally

```bash
rm -rf node_modules dist
npm ci            # 445 packages, ~5 s
npm run build     # type check + production bundle, ~10 s
npx vite preview --port 4173 &
npm run e2e       # mobile (Pixel 7, touch), desktop, editor, offline reload — 0 console errors
```

Bundle (gzip): app ≈ 106 kB, React ≈ 45 kB, both languages ≈ 68 kB, CSS ≈ 13 kB; dev tools are separate chunks
that players never download. The service worker precaches everything (including future painted WebP layers),
so after the first visit the whole game works offline and can be installed to the home screen.

## Adding the painted art later

Import deliveries with `npm run art:import` (see `docs/graphics/RASTER_PIPELINE.md`), commit the generated
`src/assets/art/**`, push — Vercel rebuilds, and the new layers are fingerprinted, cached and precached
automatically. The engine and the levels do not change.

## Other targets

`dist/` is a plain static site with relative paths (`base: './'`), so it also runs from any static host,
a sub-folder, or inside Capacitor (`npx cap add ios|android` → `webDir: dist`).

## Playtest build (Grimoire of Fate)
- Build and deploy exactly as above (`npm ci && npm run build`, Vercel serves `dist/`). The build id (git commit) is
  embedded and written into every exported feedback file.
- Links for testers:
  - `https://<deployment>/?playtest` — opens the Grimoire directly and asks once for consent to **local** statistics.
  - `https://<deployment>/?grimoire` — opens the Grimoire directly, no question.
  - `https://<deployment>/?tale=G02` — opens one tale directly (G00 Prologue, G01–G03 Wolf cycle; later tales stay
    locked in the hub until the previous one is canon, but a direct link plays the tale on the current branch).
- Feedback: Chronicle → *Playtest feedback*. Answers and the opt-in statistics stay on the device; *Export* downloads
  `twisted-tales-feedback.json`, which the tester sends back by hand. Nothing is ever uploaded.
- Verified by `tests/e2e/playtest.cjs` on a Pixel 7 (touch) and a 1280×800 desktop.

## Nasazení krok za krokem (Vercel, pro playtest)
1. **Kód na GitHubu:** větev `claude/grimoire-of-fate` je pushnutá. Pro produkční adresu ji slouč do hlavní větve,
   nebo v Vercelu nastav jako Production Branch přímo ji.
2. **Vercel → Add New → Project → Import Git Repository** → vyber `Story-game`.
3. **Nastavení nech prázdné:** Vercel načte `vercel.json` (Vite, `npm ci`, `npm run build`, výstup `dist`).
   Root Directory = kořen repozitáře. Proměnné prostředí nejsou potřeba.
4. **Deploy.** První build trvá zhruba 1 minutu. Každý další push se nasadí automaticky; ostatní větve dostanou Preview URL.
5. **Kontrola po nasazení** (2 minuty):
   - `https://<adresa>/` — menu: Pokračovat · Grimoár osudu · Klasické pohádky · Sandbox · Kronika · Nastavení.
   - `https://<adresa>/?playtest` — otevře Grimoár a jednou se zeptá na souhlas se statistikami.
   - Rozehraj prolog, obnov stránku: rozepsaný panel zůstane.
   - Ve vývojářských nástrojích prohlížeče (Application → Service Workers) je aktivní `sw.js`; po zapnutí offline
     se hra znovu načte.
6. **Odkazy pro testery:** `?playtest` (doporučeno), `?grimoire`, `?tale=G01`. Zpětnou vazbu exportují v Kronice →
   *Zpětná vazba z playtestu* a soubor `twisted-tales-feedback.json` pošlou ručně. Nic se neodesílá automaticky.
7. **Aktualizace hry u testerů:** service worker se aktualizuje sám (`registerType: autoUpdate`). `sw.js` a
   `index.html` se nekešují, otisknuté soubory v `/assets/` ano (rok, immutable).

Místní ověření stejného buildu: `npm ci && npm run build && npx vite preview --port 4173 & npm run e2e`
(7 sad včetně `qa.cjs`: výkon, paměť, offline, ukládání, přístupnost).
