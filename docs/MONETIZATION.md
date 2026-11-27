# Monetisation policy (architecture only — nothing implemented)

* All 130 levels, both languages, Sandbox, rewards, achievements and secrets are earned by playing. Progression
  (`src/game/progression.ts`) has no payment checks and must never get one.
* Planned, optional and not implemented: one-time full-game unlock for store builds, premium expansion chapters
  (they are just more `LevelDef` data registered like the campaign), cosmetic packs (new frames / covers / looks use
  the existing `REWARDS` model with a different `req`), voluntary rewarded ads for an extra hint.
* Never: energy, timers, pay-to-win, paid hints as the only way forward, ads interrupting play.
