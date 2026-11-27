# Story engine rules (v0.2)

## Character state
alive/ghost · emotion (neutral, joy, sadness, love, hatred, fear, jealousy, surprise, guilt, regret, anger) ·
flags (e.g. `lonely`) · per-person relation `{aff −5..5, trust −5..5, jeal 0..5, love}` · known facts (event ids) ·
family · social role · motivation · magic effects · curses · real/shown identity · history · timeline · met.
World: romance bonds (together/engaged/married/broken), friendships, promises, event log.
(Effects, curses, identity, timeline and family are modelled in the state now; the rules that use them come in chapters 3–9.)

## Panel pipeline
1. **Arrival**: unmet pairs meet (`met`, used for "first sight").
2. **Scene handler**
3. **Item handlers** (slot order)
4. **Reaction cascade** until stable: promise violations, then each character reacts to facts they *newly learned*.
5. **Friendships**: both aff ≥ 2 and trust ≥ 1 → friends; a friend's aff < 0 → friendship ends.

Every event is witnessed by everyone present; witnesses learn the fact. Absent characters do **not** know.
That is why the same betrayal changes behaviour only for those who saw it or heard it later.

## Love
`canFallFor(a,b)`: not already in love with b, aff > −2, and by love style: *instant* always · *slow* trust ≥ 2 ·
*status* b's rank ≥ noble · *never* no. **One heart at a time:** a character who already has a partner *or already loves someone*
does not fall for anyone else — unless *ambitious* and the newcomer outranks the current partner/beloved.
Pairs are evaluated in slot order, so with an instant heart, whoever stands next to them first is noticed first.
Falling: love = true, aff +3, emotion love. Mutual love is **declared** in romantic scenes (or anywhere with a letter/bouquet);
a *shy* character needs a confession scene (Balcony) or a token, otherwise `too_shy`. One-sided declarations get `rejected`.
A new couple breaks any existing relationship (`left_for_another`).

## Scenes
| Scene | Rule |
|---|---|
| Garden | pairs with aff ≥ 0: +1 aff/+1 trust, then love + declarations |
| Ball | love + declarations |
| Balcony | declarations only (shy allowed); love is not *born* here |
| Village | +1 trust between non-enemies; kind characters give +1 aff |
| Tavern | enemies (aff ≤ −2) brawl −1; aff ≥ 0 pairs toast +2 aff/+1 trust; then gossip: everyone learns all notable facts anyone present knows |
| Forest | cowards flee and abandon everyone (−2/−2); first brave character rescues each non-brave stayer (saved +5/+4, hero +3/+2); no brave → all afraid |
| Bridge | pairs who care (couple, friends, or aff ≥ 2 both) vow to stand by each other (2 promises) |
| Engagement / Ring | couple "together" → engaged if partner loves and aff ≥ 3, else refused |
| Wedding | engaged couple marries unless a present lover of one of them who is jealous (trait or jeal ≥ 2) objects |
| Quarrel | −2 aff/−1 trust; couple splits if someone's aff ≤ 0 |
| Reconciliation | grievance (an aff < 0): deceitful/manipulative bystander sabotages; else a kind mediator or both aff ≥ −1 → +3/+3; else fails |
| Breakup | couples split |

## Reactions
- Promise from X to Y is broken when X `abandoned` Y, `left_for_another` Y, or initiates an unjustified `broke_up` with Y.
- Y learning `promise_broken`: −3 aff/−3 trust, anger, and breaks up (justified, so it does not break Y's own promise).
- Learning you were left: −2/−3, jealousy if still in love. Seeing your beloved become a couple/engaged/married: jealousy (trait) or heartache, rival −2 aff.


## Rule modules (phase 5)
Rules live in `src/engine/rules/`, one module per theme, composed in `rules/index.ts`.
Each module may add scene handlers, item handlers, `beforeScene` / `afterScene` / `afterReactions` hooks,
reactions (to learned facts) and promise violations. Pipeline per panel:
arrival → beforeScene → scene → items → afterScene → reactions → friendships → reactions → afterReactions → reactions.

| Module | Chapter | Highlights |
|---|---|---|
| `romance` | 1–2 | love styles, one heart at a time, shyness, bitterness, rejection frees a heart, reunions, town news (marketplace) vs private meetings, jealousy → rage, disapproving parents (defy / obey), too late |
| `royal` | 3 | ruler + crown/jewel objects, court charm & whispers, night theft (needs trust, foiled by loyal/honest or forewarned guards), tavern wagers, persuasion, coronation rightful vs usurper, abdication to a married heir, overthrow with an ally |
| `secrets` | 4 | private scenes make events secret, sealed letters carry knowledge across panels, lies (believability, only believers pass them on, rulers jail the innocent, spirals, a whole kingdom deceived), masks & the wise, honest witnesses / friends reveal secret crimes in public, library |
| `magic` | 5 | curses by nature (beast / sleep / stone heart), misfires, sleepers sit out, true love's kiss vs potion love, mirror (hidden loves, secrets, reflection), laboratory, forgiveness circle |
| `death` | 6 | Grim (doom, the lost), ghosts with unfinished business, haunting, goodbyes, peace & ascension, funerals (and mistaken ones), the gate of the beyond (courage or grace), angels averting fate, empty throne |
| `monsters` | 7 | fear at first sight, dragon cave (maps, waking, taming, courage for love), vampires & daylight, monsters revealed as good |
| `crime` | 8 | crime scene clues, detective (right or wrong culprit), court (bribes, testimony, conviction without evidence), prison, innocents freed |
| `time` | 9 | rewinding the story (memories survive, Chronos forbids, Echo guides), erased timelines never trigger reactions, forewarned prevention, déjà vu, other realities, crossroads |
| `devil` | 10, Devil Mode | pacts with fine print (clause per wish: holy ground, secret, no mercy, no love, no mirror) and their breach; outwitting (wise reader / judge, soulless signer, Narrator rewrite, repentance before an angel); the devil's gift (wish + stone heart; a masked devil fools the kind); Lilith turns love/friendship ↔ hatred where feelings are shown; Hall of Illusions (visions of absent partners, face swaps for the desperate, usurper flag); Lucifer spills secrets at ceremonies/public/royal scenes; holy water; infernal curses resist kiss/remedy/ritual and yield to a blessing; a demon can love only the holy or someone who resisted him → powerless → hell freezes, regret frees the souls he loves |

`engine/motivation.ts` decides deterministically whether a character got what they originally wanted.


## Board-level rules (Achievement Mode)

`LevelDef.constraints` are checked on top of the win condition (`conditions.ts › constraintHolds`):
`maxCast`, `minCast`, `uniqueScenes`, `allPanels`, `forbidEvents` (with its own explanation key), `firstScene`,
`lastScene`, `maxItems`, `soloPanels`, `everyCharacterOnce`. A broken rule is highlighted live and reported by the
tier-2 hint. New conditions: `every`, `countWhere`, `rel`, `same`, `roleChanged`, `contract`, `swapped`; event
patterns gained `between` and `count.distinct` (`actor` / `target` / `type`).

## Secrets

`src/game/eggs.ts` runs 24 pure detectors over the finished simulation. They never change the story or the
win/loss result (tested), they only record a discovery, show its own animated banner and unlock a Chronicle page.
