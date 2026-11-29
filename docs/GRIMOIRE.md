# Grimoire of Fate — main campaign of *Twisted Tales: Rewrite Destiny*

Approved product evolution (proposal doc, 2026-11-28). The 130 existing levels stay untouched; they move to the
"Classic Tales" mode only after the new campaign is finished and tested. This file documents the new systems.

## Engine (phase 1) — `src/engine/fate/`
All new mechanics are a separate module; the existing engine only gained additive hooks.

| Piece | File | What it does |
|---|---|---|
| Threads of cause | `context.ts`, `rules/reactions.ts` | Every event emitted while a character reacts to a fact carries `cause = <fact id>` (also promise breaches). The UI draws these as golden threads. |
| Whispers | `fate/whispers.ts`, `fate/tokens.ts` | Card `whisper:<type>:<actor>:<target>` in a panel slot. The newest real, memorable fact matching it (this story or an Echo) is retold by a present character who knows it; everyone else present hears it. |
| Knowledge grades | `fate/minds.ts` (`gradeOf`) | *witnessed* (saw it) · *told* (heard and believes, notes `told:<id>`) · *doubted* (heard from someone they distrust, trust ≤ −2: notes `doubts:<id>`, no reaction) · *believed lie* (flag `believes:<fact>`) · *echo* (memory from an earlier tale). |
| Rumours | `fate/whispers.ts` | Card `rumour:<type>:<actor>:<target>`, only those offered by the tale (`LevelDef.rumours`), 1 ink each. The Quill puts an invented accusation into an unwitting, non-wise mouth; the existing lie rules decide who believes it, and the library still exposes it. |
| Dreams | `fate/dreams.ts`, `simulate.ts` | `Panel.dream = true`, 1 ink. Simulated with normal rules, then the world wakes unchanged. Dreamers keep emotion, affection/trust/jealousy (never love), the memory (`world.dreams`, notes `dreams:<id>`) and flag `dreamt` (+ `dreamt_death` and fear for whoever died). Dreamt events are not in `world.events`: win conditions, gossip, Whispers and Echoes cannot see them. |
| Ink | `simulate.ts` | `LevelDef.ink` drops; paid in board order (dream first, then rumours). Unpaid cards are listed in `SimulationResult.ink.unpaid` and have no effect; an unpaid dream panel is lived for real. |
| Endings | `fate/endings.ts` | `LevelDef.endings` (Bright / Bitter / Twisted), `win = anyEnding(endings)`. `reachedEnding()` returns the one reached. Endings of a tale must exclude each other (tested). |
| Echoes | `fate/echo.ts` | `worldToInitial(final, nextCast, {canon})` folds the final world into an `InitialSetup`: life, ghosts, curses, flags (not transient ones), emotions, feelings, romances, friendships, pacts, objects, memorable facts (known by exactly who knew them), believed lies (believers keep believing). `notes.canon` lists the canon so far for the `echo` condition. |
| New conditions | `conditions.ts` | `echo {tale, ending[]}` · `belief {who, event, is[]}` · `dreamt {who, event}` |

## Story state (phase 1) — `src/game/grimoire/`
- `state.ts`: `GrimoireState` (schema `v: 1`) stored in `SaveData.grimoire` (optional — older saves load unchanged).
  Branches of fate: each branch is a canon `{tale → {ending, board}}`. Re-telling a tale that is already canon on
  the branch **forks a new branch** that keeps the earlier tales; the original branch is never modified.
  `migrateGrimoire` accepts anything and repairs damaged data without throwing.
- `resolve.ts`: `resolveTale(tale, cycle, branch)` plays the tale after the Echo of the previous canon (memoised).
  A stored board that no longer reaches its ending (content changed) falls back to the tale's reference story.

## Tests
`tests/fate.test.ts` (mechanics and their combinations: whisper of a dream, rumour inside a dream, whispered Echo,
echoed lie, undo/redo/reload determinism) and `tests/grimoire-state.test.ts` (branches, migration, Echo resolution).
