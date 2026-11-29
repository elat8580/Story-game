# Twisted Tales — Art Bible (v1)

## Pillars
1. **A storybook that comes alive** — every panel is a page illustration, framed in gilt, lit like a stage.
2. **Readable at thumbnail size** — silhouette first, then colour, then detail.
3. **Acting, not standing** — characters face each other, lean, kneel, turn away; the story engine drives the staging.
4. **Warm craft** — painterly textures, soft light, never flat fills, never clip-art.

## Palettes
| Mode | Core colours |
|---|---|
| Story | ivory `#F4EAD5`, parchment `#E9D8B4`, warm gold `#C9A227`/`#E8C860`, wine `#7A1F2B`, emerald `#1F6B4F`, royal blue `#2B4C8C`, ink `#2B1A10` |
| Devil | black `#0D0709`, deep red `#5A0F14`, obsidian `#1C1A22`, copper `#B0643A`, old gold `#A8842F`, ember `#FF6A2A` |
| Achievement | deep violet `#2A1B4A`, sapphire `#1F3F8A`, gold `#E0BE55`, silver `#C8CED8` |
Rule: each scene has one dominant temperature (warm/cool) and one accent; characters carry the saturated colours.

## Light
- Key light top-left (≈ 10 o'clock), warm in Story mode; rim light from the scene's accent colour.
- Every character: base fill → core shadow (multiply, 18–25 %) → rim highlight (screen, 30 %) → contact shadow.
- Moods shift light, not just overlays: *celebration* = golden key + petals; *ruined* = cool desaturated key;
  *curse* = green/violet under-light + particles; *betrayal* = hard side light, deep shadows.

## Characters
- Proportions: 5.2–6 heads tall (stylised, slightly large head), hands ~0.8 head, feet small, necks visible.
- Silhouette is unique per character (height, mass, headwear, cape/skirt shape, props) — see design sheet table below.
- Faces: almond eyes with iris, pupil, two highlights, upper lid line + lashes; brows carry 60 % of the emotion;
  nose and lips drawn, not dots; cheek light/blush.
- Hands: four fingers + thumb readable at panel size; gesture poses (point, clasp, heart, open palms, fist).
- Cloth: two tones + embroidery/trim; folds follow the pose.
- Emotions change eyes, brows, mouth, head tilt/turn, gaze, shoulders, posture and arms (11 states, see EMOTIONS).

### Emotion acting sheet
| Emotion | Eyes / brows | Mouth | Head | Body / hands |
|---|---|---|---|---|
| calm | open, relaxed brows | soft neutral | level | upright, hands low |
| joy | smiling lids | open smile | tilt up | chest open, arms out/up |
| love | soft lids, gaze at partner | gentle smile | tilt towards partner | lean in, hand on heart |
| sadness | lids lowered, inner brows up | down-turned | dropped | shoulders slump, arms limp |
| anger | narrowed, brows down-in | tight/teeth | forward | fists, chest forward |
| fear | wide, brows up | small open | pulled back | shoulders up, hands raised |
| jealousy | side-glance at rival | pressed lips | turned away, eyes on rival | arms crossed |
| surprise | very wide, brows high | round open | back | hands near face |
| guilt | look down/away | small frown | down, away | hands clasped low |
| regret | closed or down, brows up | trembling frown | down | hand to chest, slump |
| hatred | narrow, deep brow furrow | sneer | lowered, glare | rigid, fist |

### Contextual poses (driven by events, `story/poses.ts`)
embrace · kiss · propose (kneel + ring) · receive proposal (hands to mouth) · wed (hands joined) · dance · argue (point) ·
cry · laugh · flee · surprised · reject (turn away, palm out) · reconcile (handshake) · give item · cast spell ·
crowned · enthroned · ghost encounter · sign contract · celebrate.

## Scenes
Five planes: **sky/back** → **architecture/far** → **mid set** (where characters stand) → **foreground framing**
(curtain, foliage, pillar) → **light & particles**. One-point perspective with the vanishing point slightly above
panel centre; floor lines converge; characters stand on the mid plane at 60–70 % of panel height.

## Typography
Display: high-contrast serif (system fallback: Palatino/Book Antiqua/Georgia; bundled webfont planned for
release: an OFL-licensed display serif such as *Cormorant Garamond*). Small caps for labels; italic for narration.

## UI
Gilded frames with corner ornaments, parchment panels, wax-seal progress, medallion buttons; no default form
controls; selection = lift + gold glow + light rim.

## Design sheets (all 30)
| Character | Silhouette key | Palette | Signature details |
|---|---|---|---|
| Adrian | slim, tall, wavy hair | royal blue, gold | blue tailcoat with gold embroidery, cravat |
| Eleanor | upright, tall bun | emerald, ivory | emerald gown, spectacles chain, book |
| Victor | tall, narrow, sharp | wine, black, gold | high collar, monocle, slicked hair, cane |
| Rose | small, soft curves | rose, cream, copper | copper waves, flower circlet, floral hem |
| King Aldric | broad, massive | crimson, gold, ermine | full beard, heavy crown, ermine cape |
| Queen Isadora | tall, rigid | violet, gold | high lace collar, tiara, piercing eyes |
| Prince Lucian | slim, youthful | ivory, sky blue | golden curls, circlet, open smile |
| Princess Aurora | athletic, long hair | green, gold | travelling gown, sword at hip |
| Sir Roland | broad, armoured | steel, navy | full plate, tabard, helmet under arm |
| Cedric | thin, hunched | tarnished steel, olive | oversized armour, nervous hands |
| Morgana | tall, angular, hat | deep green, black | pointed hat, staff, green aura |
| Elara | small, wild hair | blue-violet, gold | star-dusted robe, spellbook |
| Grim | very tall, hooded | black, bone, ice blue | skull face, scythe, flowing cloak |
| Lucifer | tall, horned | black, crimson, gold | tailored suit, horns, tail, smile |
| Lilith | slim, winged | dark violet, rose | bat wings, glowing eyes |
| Dracula | tall, caped | black, blood red | high collar cape, pale skin |
| Fenrir | huge, hunched | grey-brown fur | wolf head, fur texture, torn cloth |
| Ember | winged dragon | red, gold | scales, horns, expressive eyes |
| Inspector Blake | coat, hat | tan, brown | deerstalker, pipe, magnifier |
| Sebastian | slim, upright | black, white | butler coat, tray |
| Felix | wiry, cap | rust, green | patched coat, grin |
| Judge Arthur | broad, wigged | black, red | judge's wig, gavel |
| Oliver | average, cap | olive, tan | farmer's tunic, kind eyes |
| Alice | small, energetic | sky blue, white | apron dress, ribbon |
| Chronos | tall, robed | midnight blue, gold | astrolabe ornaments, hourglass |
| Echo | slim, short hair | indigo, teal glow | shimmer coat, glowing eyes |
| Phantom | translucent | pale blue | mask, trailing light |
| Gabriel | tall, wings | white, gold | feathered wings, halo |
| The Beast | massive | navy, gold, fur | horns, cape, gentle eyes |
| The Narrator | medium, book | brown, gold | quill, open book, spectacles |

## Production rules for raster assets (v2, approved technical direction)
- **Modular characters:** each character = model sheet (reference) + body parts sheet + faces sheet (+ back hair for long hair).
  Poses are rig data; never paint a character in a specific story pose.
- **View angle:** three-quarter view facing RIGHT for every part and face; the engine mirrors for left. No asymmetric text/insignia.
- **Scale:** an assembled adult ≈ 1400 px tall on the parts sheet; head ≈ 1/5.5 of the height; all sheets of one character at the same scale.
- **Parts:** painted straight down, rounded joint caps, fully inside their box, no cast shadow on the background, no outlines of
  neighbouring parts. Far-side limbs reuse the same images (darkened in code).
- **Faces:** full heads with front hair and a short neck stub as the lowest point; same angle, size and light in all 12 cells.
- **Environments:** background (opaque, no characters, no foreground frame) + foreground frame (transparent, edges only).
  Mood lighting, colour grading and particles are code — never paint mood variants.
- **Light:** warm key light from the upper left on characters; scene light follows the scene but must not contradict it strongly
  (the rig adds a soft rim light in code).
- **Transparency:** real alpha; fallback flat #FF00FF only when the tool cannot export alpha.
- **Formats:** deliver PNG at the exact size (1024×1024, 1024×1536 or 1536×1024); the importer produces trimmed WebP.

## Grimoire of Fate — campaign direction (approved 2026-11-28)
The approved premium painted semi-realistic style stays; the Grimoire adds a **gothic illuminated puppet-theatre**
frame: every panel is a stage on the page of an old book, lit by one candle.

- **Light:** one warm key light from the upper left (≈2700 K), cool violet shadows (never pure black).
- **Characters:** 3/4 view to the right, eyes at 38 % of figure height, feet on the existing pivots, same rig and
  12-cell face sheet as every other character (`src/art/production.ts`). Max. two saturated colours per character.
- **Palette accents:** parchment `#E9DCC0`, ink `#1E1A2B`, blood crimson `#8E1F2C`, tarnished gold `#B48A3C`, moss `#3F5240`.
- **Motif:** the golden thread of fate (threads of cause, Whispers, Echoes) is the only element allowed to glow.
- **Mechanic VFX:** Whisper = smoky ink curling to an ear · Dream = blue desaturation with blurred, vignetted edges ·
  Echo = a thin golden scar on a character carried over from an earlier ending.

### New characters (Wolf cycle)
| Id | Name | Body sheet | Back hair | Design brief |
|---|---|---|---|---|
| `redhood` | Little Red / Karkulka | gowned | yes (braid) | trusting peasant girl, crimson hooded cape, chestnut braid, basket |
| `wolf` | The Wolf / Vlk | trousered | no | upright lean grey wolf, amber eyes, tattered charcoal traveller's coat, tail |
| `hunter` | The Hunter / Lovec | trousered | no | weathered bearded woodsman, olive cap with feather, waxed coat, rifle on the shoulder |

Full prompts, palettes, silhouettes and acting notes: `GRIMOIRE_CHARACTER_SPECS` in `src/art/production.ts`;
deliverables (model sheet, body parts, 12 faces, back hair) are generated by `allCharacterDeliverables()` exactly
as for the other 30 characters. New scenes: `deep_woods`, `cottage` (`GRIMOIRE_SCENE_SPECS`). Until delivered,
the game shows the vector fallback portraits and reuses the forest / witch's hut backdrops — no new vector art.

### Consistency checklist (before accepting any asset)
- [ ] Light and shadow follow the rules above
- [ ] Stands next to Rose (reference puppet) with matching scale and line weight
- [ ] Imports through `scripts/import-art.ts` without manual pivot fixes
- [ ] Silhouette reads at 64 px (phone)
- [ ] All 12 face cells read clearly
