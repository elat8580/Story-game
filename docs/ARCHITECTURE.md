# Architecture

## Stack
React 18 + TypeScript + Vite, Zustand (state), SVG (rendering), Pointer Events (input), IndexedDB (saves),
vite-plugin-pwa / Workbox (offline). Capacitor is planned for the store builds (phase 10); nothing in the code depends on the browser except `ui/`, `audio/` and `persistence/`.

**Why SVG and not PixiJS.** Panels are small, static-ish illustrations with per-element CSS animation,
accessibility labels and crisp scaling on any DPI. React+SVG covers that with zero extra runtime (the whole app is about 84 kB gzipped).
The renderer is isolated in `src/ui/art/*`. If later phases need particle-heavy effects (Devil Mode), a PixiJS
layer can be added behind the same components without touching the engine.

## Layers (strictly separated)

| # | Layer | Location | Knows about |
|---|-------|----------|-------------|
| 1 | World state (data model) | `engine/types.ts`, `engine/world.ts` | nothing |
| 2 | Interaction rules | `engine/rules.ts`, `engine/context.ts` | 1 |
| 3 | Story evaluation (simulation) | `engine/simulate.ts` | 1, 2 |
| 4 | Win conditions (declarative DSL) | `engine/conditions.ts` | 1 |
| — | Hints, validator | `engine/hints.ts`, `engine/validator.ts` | 1–4 |
| 5 | Visual rendering | `ui/**` | everything, read-only |
| 6 | Animation & sound | `ui/styles.css`, `audio/sfx.ts` | nothing in the engine |

The engine is pure TypeScript: no DOM, no randomness, no clock. `simulate(level, board, db)` is a pure function,
and the whole story is recomputed from panel 1 on every edit. Removing or reordering a panel therefore always re-evaluates
everything after it (about 0.1 ms per board, so this is cheap even on low-end phones).

## Content is data
- `data/characters.ts`: 30 characters: traits, social rank, love style, motivation, portrait spec.
- `data/world.ts`: scenes (each references a rule handler by key + tags) and items.
- `data/levels/*.ts`: levels. A level is: cast, scenes, items, panel count, slots per panel, optional initial
  relationships, a **win condition**, ≥2 reference solutions and counterexamples.
- `i18n/locales/{en,cs}.json`: every user-facing string. Components never contain literal UI text (enforced by a test).

Adding a level = adding a data object. Adding a new *kind* of place/object = adding one handler to `SCENE_RULES`/`ITEM_RULES`.

## Win-condition DSL
Conditions combine states, relations and events, never panel order:
`all / any / not / exists{vars}`, `romance`, `friends`, `loves`, `emotion`, `alive`, `flag`, `initialRel`,
`event` (pattern with actor/target/data, optional `inLastPanel`), `before` (event ordering), `promise`.
`exists` binds variables over the cast, so *any* pair of characters satisfying the goal wins.
Each clause can carry a `hint` key; tier-2 hints explain the first failing clause for the closest binding.

## Quality gates
`engine/validator.ts` (run in `tests/levels.test.ts`) rejects a level if: ids are unknown, a scene/item has no handler,
the panel count is outside the chapter range, locale keys are missing, any reference solution fails, any counterexample wins,
the empty board wins, `parPanels` does not match, or a brute-force search finds a 1-panel solution when par > 1.

## Persistence
`persistence/db.ts` is a tiny IndexedDB key-value wrapper (in-memory fallback). It stores one versioned save file:
progress, seals, drafts (your board is restored when you reopen a level), settings and discovered characters/scenes.
