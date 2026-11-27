# Twisted Tales: Rewrite Destiny

An original logic-story game. You assemble a story from comic panels (scene + characters + objects).
A **deterministic story engine** simulates what the characters feel, know and do. Any story that
logically meets the goal counts as a win, not only one fixed sequence of panels.

**Current state: the complete game is playable** — 130 levels (50 Story, 30 Devil, 50 Achievement), Sandbox,
progression, rewards, 24 achievements, 24 secrets, EN + CS, offline PWA, raster-art pipeline ready for the painted
assets, Vercel deployment. See [docs/STATUS.md](docs/STATUS.md).

```bash
npm install
npm run dev        # play at http://localhost:5173  (add ?dev for inspector, level editor, art sheet)
npm test           # 885 unit/integration tests incl. the validator for all 130 levels
npm run audit      # level audit: validator + 2-panel shortcut search + duplicate goals
npm run art:validate / art:import      # raster deliveries → game layers (docs/graphics/RASTER_PIPELINE.md)
npx vite-node scripts/solve.ts S12 2   # dev: exhaustive search for short solutions
npx vite-node scripts/trace.ts S12 0   # dev: print the story of a reference solution
npm run validate   # validator only
npm run build && npx vite preview --port 4173 & npm run e2e   # browser smoke test (Playwright)
```

Docs:
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): layers, data model, extension points
- [docs/ENGINE_RULES.md](docs/ENGINE_RULES.md): exact simulation rules
- [docs/STATUS.md](docs/STATUS.md): phase audit and what is not built yet
- [RELEASE_READINESS.md](RELEASE_READINESS.md): honest release assessment and beta conditions
- [docs/DIFFICULTY_AUDIT.md](docs/DIFFICULTY_AUDIT.md): measured difficulty of all 130 levels
- [docs/release/PLATFORMS.md](docs/release/PLATFORMS.md): Steam / App Store / Google Play / web requirements
- [docs/audio/MUSIC_MANIFEST.md](docs/audio/MUSIC_MANIFEST.md): music delivery spec
- [docs/DEPLOY.md](docs/DEPLOY.md): Vercel deployment
- [docs/AUDIT_LEVELS.md](docs/AUDIT_LEVELS.md): Story Mode audit results
- [docs/graphics/RASTER_PIPELINE.md](docs/graphics/RASTER_PIPELINE.md): painted-art import and rig
