# Emotions and contextual poses

## 11 emotions (+ blink) — one painted face each, per character
| cell | emotion | acting |
|---|---|---|
| 1 | neutral | calm: relaxed brows, open eyes looking to the right, soft closed mouth |
| 2 | joy | joy: eyes smiling into crescents, brows lifted, open happy smile showing upper teeth, cheeks raised and flushed, head slightly tilted up |
| 3 | love | love: soft half-lidded eyes looking to the right, gentle closed smile, rosy cheeks, head tilted slightly forward |
| 4 | sadness | sadness: inner brows raised, eyes lowered and glistening with a tear, corners of the mouth down, head lowered |
| 5 | anger | anger: brows pulled down and together, narrowed eyes, clenched teeth visible, flared nostrils, chin forward |
| 6 | fear | fear: eyes wide with small pupils, brows raised high, mouth open in a gasp, head pulled back |
| 7 | jealousy | jealousy: eyes sliding sideways to the right in a suspicious glare, one brow lowered, lips pressed tight |
| 8 | surprise | surprise: very wide eyes, brows arched high, round open mouth |
| 9 | guilt | guilt: eyes looking down and away to the left, brows tilted up in the middle, small uneasy frown, slight blush |
| 10 | regret | regret: eyes nearly closed, inner brows up, trembling down-turned mouth, a tear on the cheek |
| 11 | hatred | hatred: deep furrowed brows, narrow eyes staring right, upper lip raised in a sneer |
| 12 | blink | calm face exactly like "neutral" but with the eyes CLOSED (for blinking) |

The body language of an emotion (lean, shoulders, head tilt, arms) is produced by the rig — the face only carries the face.

## 24 contextual poses — rig data, no images
Poses are joint angles applied to the same parts, chosen by the story engine (`src/story/staging.ts`).
| pose | what the body does | special parts used |
|---|---|---|
| stand | standing, arms relaxed | — |
| lean_in | leans towards the beloved, hand on heart | — |
| shy | head down, hands clasped low | — |
| kneel_propose | one knee on the ground, offering the ring forward | hand_hold, skirt_kneel (gowns) |
| receive_proposal | hands raised to the mouth in delight | — |
| wed | holds the partner’s hand, other hand holds the bouquet | hand_hold |
| embrace | leans in, arms around the partner | — |
| kiss | leans close, head tilted | — |
| dance | stepping, one arm on the partner, one raised | skirt_flare (gowns) |
| argue | leans forward pointing | hand_point, hand_fist |
| glare | arms crossed, head turned to the rival | — |
| cry | slumped, hand to the face | — |
| laugh | leans back, hand on belly | — |
| celebrate | both arms up | hand_fist |
| flee | running away | hand_fist, skirt_flare (gowns) |
| cower | crouched, hands raised defensively | — |
| surprised | leans back, open hands raised | — |
| reject | turns away, palm out behind | — |
| reconcile | offers a handshake | — |
| give | offers an item forward | hand_hold |
| cast | both hands forward, magic glow (code effect) | — |
| crowned | chin up, arms open | — |
| protect | arm out shielding someone | — |
| sign | leans over writing | hand_point |

## What S05 actually needs
An exhaustive search over all 1- and 2-panel stories of S05 (23 256 boards, `scripts/s05-coverage.ts`) found:
- poses: stand, lean_in, embrace, kneel_propose, receive_proposal, wed, dance, argue, glare, cry, laugh, surprised, reject, reconcile
- emotions: neutral, joy, love, sadness, surprise, jealousy, regret
All 11 emotions are still produced (one sheet), so the characters are ready for the rest of the game.
