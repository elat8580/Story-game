# Twisted Tales: Rewrite Destiny

An original logic-story game. You assemble a story from comic panels (scene + characters + objects).
A **deterministic story engine** simulates what the characters feel, know and do. Any story that
logically meets the goal counts as a win, not only one fixed sequence of panels.

**Current state: Phases 1–4 done** (engine, 5-level prototype, graphics & animation system, internal level editor). See [docs/STATUS.md](docs/STATUS.md).

```bash
npm install
npm run dev        # play at http://localhost:5173  (add ?dev for inspector, level editor, art sheet)
npm test           # 75 unit/integration tests incl. the level validator
npm run validate   # validator only
npm run build && npx vite preview --port 4173 & npm run e2e   # browser smoke test (Playwright)
```

Docs:
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): layers, data model, extension points
- [docs/ENGINE_RULES.md](docs/ENGINE_RULES.md): exact simulation rules
- [docs/STATUS.md](docs/STATUS.md): phase audit and what is not built yet
