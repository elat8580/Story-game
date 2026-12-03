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

## Echo rules added in the stabilisation phase
- **Dream memories travel with the dreamer.** `worldToInitial` carries every remembered dream of the kept cast
  (`InitialSetup.dreams`): it lands in `world.dreams` of the next tale (ids `-1.d<n>`, notes `dreams:<id>`), never in
  `world.events` — still only a dream. Example (tested): a nightmare of killing dreamt in Tale II stays the Hunter's hand in
  Tale III without spending new ink.
- **The canon changes motivations.** Motivations always echo; `EchoSpec.motivations` adds rules evaluated on the end
  of the previous tale (`{ who, motivation, when }`). Wolf cycle: Little Red → *to make amends* when she told the Wolf
  the way and Grandmother was swallowed; the Wolf → *companionship* after sharing the bread; the Hunter → *redemption*
  after becoming the beast. `motivationMet` knows the new motives; the Page of Minds shows the change ("once: …").
- Both are optional fields; tales without them behave exactly as before. The rule "every ending needs ≥ 2 mechanics" is a
  design recommendation for advanced puzzles, not a hard constraint.

## Story state (phase 1) — `src/game/grimoire/`
- `state.ts`: `GrimoireState` (schema `v: 1`) stored in `SaveData.grimoire` (optional — older saves load unchanged).
  Branches of fate: each branch is a canon `{tale → {ending, board}}`. Re-telling a tale that is already canon on
  the branch **forks a new branch** that keeps the earlier tales; the original branch is never modified.
  `migrateGrimoire` accepts anything and repairs damaged data without throwing.
- `resolve.ts`: `resolveTale(tale, cycle, branch)` plays the tale after the Echo of the previous canon (memoised).
  A stored board that no longer reaches its ending (content changed) falls back to the tale's reference story.

## Tale rules (Wolf cycle) — `src/engine/rules/tales.ts`
Only active in Grimoire tales (`notes.tales`); Classic levels never run them in shared scenes.
- **Deep woods** (new scene): a hunter (brave, not beastly) faces every wild beast. Without one, the charming Wolf
  sweet-talks the naive (trust +3, learns the way); everyone else flees. Without beasts: a walk that builds trust.
- **Grandmother's cottage** (new scene): a beast invited in by someone who trusts it (≥ 2) shares the bread and is
  tamed; a human turned beast, invited in, becomes human again. A hunter faces beasts here too. Otherwise the beast
  swallows a visitor — or, alone and knowing the way, Grandmother (notes `grandma`).
- **Facing a beast:** cut free whoever is in its belly and slay it · in a Dream every hunt ends in blood · after
  dreaming of killing (or of dying) the hunter spares it (`spared`, flag `peaceful`) · hatred (≤ −3) or the belief it
  devoured someone (fact or believed Rumour) → slay · otherwise drive it off (`wary`). Slaying a guiltless beast makes a
  vengeful hunter `became_the_beast`. Driven off in the village = banished.
- **Village:** after everyone has reacted, whom two or more people present hate (≤ −4 after neighbourliness) is banished.
- **Reactions:** devouring → hatred and fear of the beast · telling the beast the way (once Grandmother was swallowed)
  → blame · sheltering a beast at your table → neighbours turn on the host, a parent is afraid · kind hearts grieve
  a guiltless beast slain.

## Content (phases 6–7) — `src/data/grimoire/wolf.ts`
| Tale | Mechanics | Bright | Bitter | Twisted |
|---|---|---|---|---|
| G00 Prologue: The Quill Awakens | placing, endings | A Quiet Visit | Cut Free | She Arrived (in the Wolf) |
| G01 I. The Invitation | woods, trust, invitation | The Wolf Leaves Hungry (alive, hates the Hunter) | Stones in the Belly (Wolf dead, Grandmother freed) | A Guest at Grandmother's (Wolf tamed, secret friendship) |
| G02 II. Distrust | Echoes + Whispers + Rumours (1 ink) | The Village Forgives | The Outcast (banished by the truth) | The Hunt for the Innocent (a believed Rumour strikes) |
| G03 III. The Hunter | Echoes + Dreams (2 ink) + Rumours | He Lays Down the Rifle | A Hollow Victory | He Becomes the Wolf |

New characters: `redhood`, `wolf`, `hunter` (`src/data/grimoireCharacters.ts`, kept apart from the 30 classic
characters); Rose (mother), Oliver and Fenrir (the Wolf's packmate) come from the existing roster.

**Every ending has its own consequence.** Tale I decides whether the Wolf is alive and hated, dead, or a tamed friend
(with a secret Little Red keeps); Tale II whether the village knows the truth, believes a lie, and whom it drove out;
all of it is the starting state of the next tale (tested: each ending produces a different next tale).

## Audit — `scripts/grimoire-audit.ts` → `docs/GRIMOIRE_AUDIT.md`, `src/data/grimoire/roads.json`
For every tale under **every canon reachable** from the previous tale (two different boards per earlier ending, so
Echoes are checked for robustness, not just one reference story) it searches 3 000 seeded random stories plus designer
seeds. Result: **all 3 endings are reachable under every one of the 30 canon states** (4 + 1 + 6 + 19 rows), 105 reference
roads. `tests/grimoire-content.test.ts` replays every road and checks that each satisfies exactly one ending.

## User interface (phase 8) — `src/ui/screens/Grimoire.tsx`, `Tale.tsx`, `src/ui/grimoire/`
- Main menu: *Grimoire of Fate* is the first entry (main campaign). Classic modes stay unchanged until the new campaign
  is approved; then they move under "Classic Tales" (nothing is removed).
- Hub: Prologue, the Wolf cycle (locked until the previous tale is canon), discovered endings, **map of canons**
  (every branch with its path of endings, where it forked; follow any branch).
- Tale screen: tale bar with the three ending seals (the reached one lights up, the canon one is marked); board with
  Dream toggle (☾) per panel, dream panels shown desaturated and blurred, Whisper/Rumour cards in panels (unpaid ones
  struck through), golden thread marks "↶ n" for panels whose facts caused something here; **Page of Minds** (wants,
  fears, feelings, knows with grade icons 👁 ✉ ? ✗ ↺ and "because of …", hides, dreamt) — a drawer on small screens;
  tray with ink drops, Whisper cards from the player's own story (deeds first) and the tale's Rumours.
- Sealing an ending shows its consequence text; if the tale is already canon, the dialog says a new branch will open.
- Onboarding: an introduction on first entry and one contextual tip per tale (minds, whispers, dreams).
- Raster art is not yet delivered: new characters use the vector fallback portraits; new scenes reuse existing backdrops.

## Saving branches (phase 9)
`SaveData.grimoire` (schema `v: 1`), written through the existing checksummed save with backup. Drafts per branch
and tale. Tested in unit tests (fork keeps the original byte-for-byte, migration of damaged data) and in the browser
(fork, switch back, reload).

## Playtest (phase 10)
Opt-in local statistics (`src/game/playtest.ts`, unchanged privacy model) now also count per tale: endings sealed,
forks, Whispers, Rumours and Dreams placed — the inputs for the playtest criteria of the proposal (unprompted use of
Whispers/Dreams, share of non-first endings, replays for another ending, quits per tale).

## Tests
`tests/fate.test.ts` (mechanics and their combinations: whisper of a dream, rumour inside a dream, whispered Echo,
echoed lie, undo/redo/reload determinism), `tests/grimoire-state.test.ts` (branches, migration, Echo resolution),
`tests/grimoire-content.test.ts` (every road, exclusivity, no dead ends, distinct consequences) and the browser test
`tests/e2e/grimoire.cjs` (whole cycle with Whispers, Rumours and a Dream, fork, switch, reload).

## Known items for the playtest (not claims of readiness)
- Accidental-ending risk (share of random stories that reach an ending, `docs/GRIMOIRE_AUDIT.md`): the Prologue is
  meant to be easy (Bright 57 %); in Tale II, if the hungry Wolf survived Tale I, bringing him to the village with the
  Hunter and a villager banishes him at once (≈ 20 %) — a plausible consequence of that branch, to be confirmed or
  tightened after playtests. All other endings are reached by fewer than 9 % of random stories.
- Several Tale II endings need only one panel (but four well-chosen pieces, including the right card and teller).
- Raster art for Little Red, the Wolf, the Hunter, the deep woods and the cottage is specified but not delivered;
  music for the campaign reuses the story track.
- The 130 Classic levels have not yet been moved under a "Classic Tales" menu (by decision: only after the new
  campaign is approved).

See also `docs/LOCATIONS_AND_DIFFICULTY.md` (story-driven places, incremental simulation, difficulty before/after).
