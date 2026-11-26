# ASSET_PROMPTS — S05 "Happily Ever After" (generated from src/art/production.ts)

Total generations: **23** (19 shipped + 4 reference model sheets).
Generate in this order: **model sheets → body parts → faces → hair → items → backgrounds → foregrounds.**
Always attach the listed reference images (model sheet, layout template) to keep the character consistent.

## Global style block (prepended to every prompt)
> Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

## Rules for every image
- Exact canvas size as listed (ChatGPT sizes: 1024×1024, 1024×1536, 1536×1024).
- Transparent PNG where marked; if the tool cannot produce transparency, use a perfectly flat **#FF00FF** background (no gradient, no shadow on it).
- Characters: **three-quarter view facing RIGHT** — always.
- No text, labels, numbers, frames, signatures or watermarks inside the image.
- Keep the same character proportions across all sheets (compare with the model sheet).


---

## adrian_model_sheet.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/characters/adrian/adrian_model_sheet.png` | 1536×1024 | opaque | reference only |

Attach: —

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

CHARACTER MODEL SHEET (turnaround) on a plain light parchment background: the same character shown full-body four times side by side, same scale, feet on one baseline: front view, three-quarter view facing RIGHT, side profile facing RIGHT, back view. Neutral standing pose, arms slightly away from the body, calm expression.
Character: Adrian — young romantic nobleman (early twenties), slim and tall, soft jaw, warm blue eyes, wavy chestnut-brown hair falling over the forehead, royal-blue tailcoat with intricate gold embroidery along the front edges and cuffs, cream waistcoat with gold buttons, white silk cravat, cream breeches, dark brown riding boots with a gold rim.
Palette: royal blue #2F5AA6, gold #E2B64E, cream #F3EAD8, chestnut #6B4126. Silhouette key: slim, tall, wavy hair volume, coat tails behind. Personality (show in posture): open, warm, impulsive, romantic; gestures are open and generous.
```

---

## adrian_body_parts.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/characters/adrian/adrian_body_parts.png` | 1024×1536 | transparent (fallback #FF00FF) | yes |

Attach: `adrian_model_sheet.png`, `templates/trousered_body_template.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

CUT-OUT ANIMATION PARTS SHEET for a 2D game rig, TRANSPARENT background (if transparency is impossible use a perfectly flat #FF00FF background).
Use the attached model sheet "adrian_model_sheet.png" as the exact character reference (same face, hair, costume, colours). Character: Adrian — young romantic nobleman (early twenties), slim and tall, soft jaw, warm blue eyes, wavy chestnut-brown hair falling over the forehead, royal-blue tailcoat with intricate gold embroidery along the front edges and cuffs, cream waistcoat with gold buttons, white silk cravat, cream breeches, dark brown riding boots with a gold rim. Palette: royal blue #2F5AA6, gold #E2B64E, cream #F3EAD8, chestnut #6B4126.
Three-quarter view facing RIGHT, the same scale for every part (a full assembled character would be about 1400 px tall). Every part is a separate, cleanly cut piece with soft painted edges, NO outlines of other parts, NO shadows cast on the background, nothing touching the edge of its box.
Place each part inside its box exactly as shown on the attached layout template "trousered_body_template.png":
- torso (box x0 y0 512×768): Neck stub at the very top, shoulders, coat/waistcoat down to the hips INCLUDING coat tails. NO arms, NO head, NO legs. Sleeve openings hidden by the shoulder seam.
- upper_arm (box x512 y0 256×384): Upper arm in sleeve, hanging straight DOWN, shoulder end rounded at the top, elbow at the bottom.
- forearm (box x768 y0 256×384): Forearm in sleeve straight DOWN, rounded elbow cap at the top, cuff at the bottom, NO hand.
- thigh (box x512 y384 256×384): Upper leg in trousers straight DOWN, rounded hip cap at the top, knee at the bottom.
- shin (box x768 y384 256×384): Lower leg straight DOWN with the boot; the toe points to the RIGHT.
- hand_open (box x0 y768 256×256): Relaxed open hand, fingers pointing DOWN, back of the hand to the viewer, thumb on the right.
- hand_fist (box x256 y768 256×256): Closed fist, wrist at the top.
- hand_point (box x512 y768 256×256): Pointing hand, index finger extended DOWN.
- hand_hold (box x768 y768 256×256): Hand gently curled as if holding a small object (ring / bouquet stem), empty grip.
- accessory (box x0 y1024 512×512): Signature accessory as a separate piece (e.g. Victor’s gold monocle on a chain). Leave empty if none.
- cape_back (box x512 y1024 512×512): Cape / cloak hanging BEHIND the body (drawn behind everything). Leave empty if none.
Joint ends (shoulder, elbow, hip, knee) are rounded caps so that rotated pieces overlap seamlessly.
```

---

## adrian_faces.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/characters/adrian/adrian_faces.png` | 1536×1024 | transparent (fallback #FF00FF) | yes |

Attach: `adrian_model_sheet.png`, `templates/faces_template.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

FACIAL EXPRESSION SHEET, TRANSPARENT background (fallback: flat #FF00FF).
Use the attached model sheet "adrian_model_sheet.png" as the exact character reference (same face, hair, costume, colours). Character: Adrian — young romantic nobleman (early twenties), slim and tall, soft jaw, warm blue eyes, wavy chestnut-brown hair falling over the forehead, royal-blue tailcoat with intricate gold embroidery along the front edges and cuffs, cream waistcoat with gold buttons, white silk cravat, cream breeches, dark brown riding boots with a gold rim. Palette: royal blue #2F5AA6, gold #E2B64E, cream #F3EAD8, chestnut #6B4126.
Twelve heads of the SAME character in a 4×3 grid (cells 384×341 px, see "faces_template.png"), every head the same size, the same three-quarter angle facing RIGHT, the same lighting and the same hairstyle, each centred in its cell with the short neck stub at the bottom centre as the lowest point. Head + hair + ears + short neck only (no shoulders, no collar). 
Row 1: calm: relaxed brows, open eyes looking to the right, soft closed mouth | joy: eyes smiling into crescents, brows lifted, open happy smile showing upper teeth, cheeks raised and flushed, head slightly tilted up | love: soft half-lidded eyes looking to the right, gentle closed smile, rosy cheeks, head tilted slightly forward | sadness: inner brows raised, eyes lowered and glistening with a tear, corners of the mouth down, head lowered
Row 2: anger: brows pulled down and together, narrowed eyes, clenched teeth visible, flared nostrils, chin forward | fear: eyes wide with small pupils, brows raised high, mouth open in a gasp, head pulled back | jealousy: eyes sliding sideways to the right in a suspicious glare, one brow lowered, lips pressed tight | surprise: very wide eyes, brows arched high, round open mouth
Row 3: guilt: eyes looking down and away to the left, brows tilted up in the middle, small uneasy frown, slight blush | regret: eyes nearly closed, inner brows up, trembling down-turned mouth, a tear on the cheek | hatred: deep furrowed brows, narrow eyes staring right, upper lip raised in a sneer | calm face exactly like "neutral" but with the eyes CLOSED (for blinking)
The emotions must read clearly through the eyes, brows, mouth and head angle.
```

---

## rose_model_sheet.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/characters/rose/rose_model_sheet.png` | 1536×1024 | opaque | reference only |

Attach: —

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

CHARACTER MODEL SHEET (turnaround) on a plain light parchment background: the same character shown full-body four times side by side, same scale, feet on one baseline: front view, three-quarter view facing RIGHT, side profile facing RIGHT, back view. Neutral standing pose, arms slightly away from the body, calm expression.
Character: Rose — kind romantic young village woman (about twenty), petite with soft round features, green eyes, freckles, long wavy copper hair with a circlet of small pink and white flowers, rose-pink gown with a sweetheart neckline, short puff sleeves, cream floral embroidery along the hem.
Palette: rose pink #E07A92, cream #FFF1E6, copper #C0602A, leaf green #5F9E5A. Silhouette key: small, soft curves, long copper hair mass, bell skirt. Personality (show in posture): gentle, honest, joyful; gestures are soft and close to the body.
```

---

## rose_body_parts.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/characters/rose/rose_body_parts.png` | 1024×1536 | transparent (fallback #FF00FF) | yes |

Attach: `rose_model_sheet.png`, `templates/gowned_body_template.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

CUT-OUT ANIMATION PARTS SHEET for a 2D game rig, TRANSPARENT background (if transparency is impossible use a perfectly flat #FF00FF background).
Use the attached model sheet "rose_model_sheet.png" as the exact character reference (same face, hair, costume, colours). Character: Rose — kind romantic young village woman (about twenty), petite with soft round features, green eyes, freckles, long wavy copper hair with a circlet of small pink and white flowers, rose-pink gown with a sweetheart neckline, short puff sleeves, cream floral embroidery along the hem. Palette: rose pink #E07A92, cream #FFF1E6, copper #C0602A, leaf green #5F9E5A.
Three-quarter view facing RIGHT, the same scale for every part (a full assembled character would be about 1400 px tall). Every part is a separate, cleanly cut piece with soft painted edges, NO outlines of other parts, NO shadows cast on the background, nothing touching the edge of its box.
Place each part inside its box exactly as shown on the attached layout template "gowned_body_template.png":
- torso (box x0 y0 512×512): Neck stub, neckline, bodice down to the WAIST. NO arms, NO head, NO skirt.
- upper_arm (box x0 y512 256×256): Upper arm hanging straight DOWN with the sleeve (puff or long sleeve).
- forearm (box x256 y512 256×256): Forearm straight DOWN (bare skin or sleeve + cuff), NO hand.
- skirt_stand (box x512 y0 512×768): Full skirt from the waist (top) to the floor (bottom), standing still, shoe tips just visible.
- skirt_kneel (box x0 y768 512×384): Skirt pooled on the floor for a KNEELING pose, waist at the top centre.
- skirt_flare (box x512 y768 512×768): Skirt swirling to the RIGHT (dancing / running), waist at the top centre.
- hand_open (box x0 y1152 256×192): Relaxed open hand, fingers DOWN.
- hand_fist (box x256 y1152 256×192): Closed hand / soft fist, wrist at the top.
- hand_point (box x0 y1344 256×192): Pointing hand, index finger DOWN.
- hand_hold (box x256 y1344 256×192): Hand curled as if holding a bouquet stem, empty grip.
Joint ends (shoulder, elbow, hip, knee) are rounded caps so that rotated pieces overlap seamlessly.
```

---

## rose_faces.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/characters/rose/rose_faces.png` | 1536×1024 | transparent (fallback #FF00FF) | yes |

Attach: `rose_model_sheet.png`, `templates/faces_template.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

FACIAL EXPRESSION SHEET, TRANSPARENT background (fallback: flat #FF00FF).
Use the attached model sheet "rose_model_sheet.png" as the exact character reference (same face, hair, costume, colours). Character: Rose — kind romantic young village woman (about twenty), petite with soft round features, green eyes, freckles, long wavy copper hair with a circlet of small pink and white flowers, rose-pink gown with a sweetheart neckline, short puff sleeves, cream floral embroidery along the hem. Palette: rose pink #E07A92, cream #FFF1E6, copper #C0602A, leaf green #5F9E5A.
Twelve heads of the SAME character in a 4×3 grid (cells 384×341 px, see "faces_template.png"), every head the same size, the same three-quarter angle facing RIGHT, the same lighting and the same hairstyle, each centred in its cell with the short neck stub at the bottom centre as the lowest point. Head + hair + ears + short neck only (no shoulders, no collar). Only the front locks of hair; the long hair behind the shoulders is a separate layer.
Row 1: calm: relaxed brows, open eyes looking to the right, soft closed mouth | joy: eyes smiling into crescents, brows lifted, open happy smile showing upper teeth, cheeks raised and flushed, head slightly tilted up | love: soft half-lidded eyes looking to the right, gentle closed smile, rosy cheeks, head tilted slightly forward | sadness: inner brows raised, eyes lowered and glistening with a tear, corners of the mouth down, head lowered
Row 2: anger: brows pulled down and together, narrowed eyes, clenched teeth visible, flared nostrils, chin forward | fear: eyes wide with small pupils, brows raised high, mouth open in a gasp, head pulled back | jealousy: eyes sliding sideways to the right in a suspicious glare, one brow lowered, lips pressed tight | surprise: very wide eyes, brows arched high, round open mouth
Row 3: guilt: eyes looking down and away to the left, brows tilted up in the middle, small uneasy frown, slight blush | regret: eyes nearly closed, inner brows up, trembling down-turned mouth, a tear on the cheek | hatred: deep furrowed brows, narrow eyes staring right, upper lip raised in a sneer | calm face exactly like "neutral" but with the eyes CLOSED (for blinking)
The emotions must read clearly through the eyes, brows, mouth and head angle.
```

---

## rose_hair_back.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/characters/rose/rose_hair_back.png` | 1024×1024 | transparent (fallback #FF00FF) | yes |

Attach: `rose_model_sheet.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

SINGLE CUT-OUT LAYER, TRANSPARENT background (fallback: flat #FF00FF).
Use the attached model sheet "rose_model_sheet.png" as the exact character reference (same face, hair, costume, colours). Character: Rose — kind romantic young village woman (about twenty), petite with soft round features, green eyes, freckles, long wavy copper hair with a circlet of small pink and white flowers, rose-pink gown with a sweetheart neckline, short puff sleeves, cream floral embroidery along the hem. Palette: rose pink #E07A92, cream #FFF1E6, copper #C0602A, leaf green #5F9E5A.
Only the back mass of the long hair as it falls BEHIND the head and shoulders down to the waist, seen from the three-quarter view facing RIGHT; the top of the layer is the crown of the head (top centre), no face, no body. Centred, nothing touching the edges.
```

---

## victor_model_sheet.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/characters/victor/victor_model_sheet.png` | 1536×1024 | opaque | reference only |

Attach: —

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

CHARACTER MODEL SHEET (turnaround) on a plain light parchment background: the same character shown full-body four times side by side, same scale, feet on one baseline: front view, three-quarter view facing RIGHT, side profile facing RIGHT, back view. Neutral standing pose, arms slightly away from the body, calm expression.
Character: Victor — ambitious aristocrat (about thirty), tall and narrow, sharp features, aquiline nose, high cheekbones, dark brown eyes, slicked-back black hair with a widow’s peak, wine-red knee-length frock coat with a high standing collar, double row of gold buttons, black cravat with a ruby pin, black trousers, polished black boots, gold monocle on a chain.
Palette: wine #6A1A2C, black #1D1715, gold #C9A227, ivory #EFE6DA. Silhouette key: tallest, narrow, stiff upright posture, long coat skirt. Personality (show in posture): haughty, jealous, controlled; chin up, arms close, sharp gestures.
```

---

## victor_body_parts.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/characters/victor/victor_body_parts.png` | 1024×1536 | transparent (fallback #FF00FF) | yes |

Attach: `victor_model_sheet.png`, `templates/trousered_body_template.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

CUT-OUT ANIMATION PARTS SHEET for a 2D game rig, TRANSPARENT background (if transparency is impossible use a perfectly flat #FF00FF background).
Use the attached model sheet "victor_model_sheet.png" as the exact character reference (same face, hair, costume, colours). Character: Victor — ambitious aristocrat (about thirty), tall and narrow, sharp features, aquiline nose, high cheekbones, dark brown eyes, slicked-back black hair with a widow’s peak, wine-red knee-length frock coat with a high standing collar, double row of gold buttons, black cravat with a ruby pin, black trousers, polished black boots, gold monocle on a chain. Palette: wine #6A1A2C, black #1D1715, gold #C9A227, ivory #EFE6DA.
Three-quarter view facing RIGHT, the same scale for every part (a full assembled character would be about 1400 px tall). Every part is a separate, cleanly cut piece with soft painted edges, NO outlines of other parts, NO shadows cast on the background, nothing touching the edge of its box.
Place each part inside its box exactly as shown on the attached layout template "trousered_body_template.png":
- torso (box x0 y0 512×768): Neck stub at the very top, shoulders, coat/waistcoat down to the hips INCLUDING coat tails. NO arms, NO head, NO legs. Sleeve openings hidden by the shoulder seam.
- upper_arm (box x512 y0 256×384): Upper arm in sleeve, hanging straight DOWN, shoulder end rounded at the top, elbow at the bottom.
- forearm (box x768 y0 256×384): Forearm in sleeve straight DOWN, rounded elbow cap at the top, cuff at the bottom, NO hand.
- thigh (box x512 y384 256×384): Upper leg in trousers straight DOWN, rounded hip cap at the top, knee at the bottom.
- shin (box x768 y384 256×384): Lower leg straight DOWN with the boot; the toe points to the RIGHT.
- hand_open (box x0 y768 256×256): Relaxed open hand, fingers pointing DOWN, back of the hand to the viewer, thumb on the right.
- hand_fist (box x256 y768 256×256): Closed fist, wrist at the top.
- hand_point (box x512 y768 256×256): Pointing hand, index finger extended DOWN.
- hand_hold (box x768 y768 256×256): Hand gently curled as if holding a small object (ring / bouquet stem), empty grip.
- accessory (box x0 y1024 512×512): Signature accessory as a separate piece (e.g. Victor’s gold monocle on a chain). Leave empty if none.
- cape_back (box x512 y1024 512×512): Cape / cloak hanging BEHIND the body (drawn behind everything). Leave empty if none.
Joint ends (shoulder, elbow, hip, knee) are rounded caps so that rotated pieces overlap seamlessly.
```

---

## victor_faces.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/characters/victor/victor_faces.png` | 1536×1024 | transparent (fallback #FF00FF) | yes |

Attach: `victor_model_sheet.png`, `templates/faces_template.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

FACIAL EXPRESSION SHEET, TRANSPARENT background (fallback: flat #FF00FF).
Use the attached model sheet "victor_model_sheet.png" as the exact character reference (same face, hair, costume, colours). Character: Victor — ambitious aristocrat (about thirty), tall and narrow, sharp features, aquiline nose, high cheekbones, dark brown eyes, slicked-back black hair with a widow’s peak, wine-red knee-length frock coat with a high standing collar, double row of gold buttons, black cravat with a ruby pin, black trousers, polished black boots, gold monocle on a chain. Palette: wine #6A1A2C, black #1D1715, gold #C9A227, ivory #EFE6DA.
Twelve heads of the SAME character in a 4×3 grid (cells 384×341 px, see "faces_template.png"), every head the same size, the same three-quarter angle facing RIGHT, the same lighting and the same hairstyle, each centred in its cell with the short neck stub at the bottom centre as the lowest point. Head + hair + ears + short neck only (no shoulders, no collar). 
Row 1: calm: relaxed brows, open eyes looking to the right, soft closed mouth | joy: eyes smiling into crescents, brows lifted, open happy smile showing upper teeth, cheeks raised and flushed, head slightly tilted up | love: soft half-lidded eyes looking to the right, gentle closed smile, rosy cheeks, head tilted slightly forward | sadness: inner brows raised, eyes lowered and glistening with a tear, corners of the mouth down, head lowered
Row 2: anger: brows pulled down and together, narrowed eyes, clenched teeth visible, flared nostrils, chin forward | fear: eyes wide with small pupils, brows raised high, mouth open in a gasp, head pulled back | jealousy: eyes sliding sideways to the right in a suspicious glare, one brow lowered, lips pressed tight | surprise: very wide eyes, brows arched high, round open mouth
Row 3: guilt: eyes looking down and away to the left, brows tilted up in the middle, small uneasy frown, slight blush | regret: eyes nearly closed, inner brows up, trembling down-turned mouth, a tear on the cheek | hatred: deep furrowed brows, narrow eyes staring right, upper lip raised in a sneer | calm face exactly like "neutral" but with the eyes CLOSED (for blinking)
The emotions must read clearly through the eyes, brows, mouth and head angle.
```

---

## eleanor_model_sheet.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/characters/eleanor/eleanor_model_sheet.png` | 1536×1024 | opaque | reference only |

Attach: —

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

CHARACTER MODEL SHEET (turnaround) on a plain light parchment background: the same character shown full-body four times side by side, same scale, feet on one baseline: front view, three-quarter view facing RIGHT, side profile facing RIGHT, back view. Neutral standing pose, arms slightly away from the body, calm expression.
Character: Eleanor — confident intelligent woman (mid twenties), upright posture, square jaw, fine nose, dark brown eyes, dark hair in an elegant high bun with two loose strands, emerald high-necked gown with an ivory lace collar, long fitted sleeves with ivory cuffs, small gold buttons down the bodice, gold belt with a little red book hanging from a chain.
Palette: emerald #1E6B52, ivory #EFE3C8, gold #C9A227, dark brown #2A1C16. Silhouette key: upright, tall bun, A-line skirt. Personality (show in posture): independent, wise, reserved; precise, economical gestures.
```

---

## eleanor_body_parts.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/characters/eleanor/eleanor_body_parts.png` | 1024×1536 | transparent (fallback #FF00FF) | yes |

Attach: `eleanor_model_sheet.png`, `templates/gowned_body_template.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

CUT-OUT ANIMATION PARTS SHEET for a 2D game rig, TRANSPARENT background (if transparency is impossible use a perfectly flat #FF00FF background).
Use the attached model sheet "eleanor_model_sheet.png" as the exact character reference (same face, hair, costume, colours). Character: Eleanor — confident intelligent woman (mid twenties), upright posture, square jaw, fine nose, dark brown eyes, dark hair in an elegant high bun with two loose strands, emerald high-necked gown with an ivory lace collar, long fitted sleeves with ivory cuffs, small gold buttons down the bodice, gold belt with a little red book hanging from a chain. Palette: emerald #1E6B52, ivory #EFE3C8, gold #C9A227, dark brown #2A1C16.
Three-quarter view facing RIGHT, the same scale for every part (a full assembled character would be about 1400 px tall). Every part is a separate, cleanly cut piece with soft painted edges, NO outlines of other parts, NO shadows cast on the background, nothing touching the edge of its box.
Place each part inside its box exactly as shown on the attached layout template "gowned_body_template.png":
- torso (box x0 y0 512×512): Neck stub, neckline, bodice down to the WAIST. NO arms, NO head, NO skirt.
- upper_arm (box x0 y512 256×256): Upper arm hanging straight DOWN with the sleeve (puff or long sleeve).
- forearm (box x256 y512 256×256): Forearm straight DOWN (bare skin or sleeve + cuff), NO hand.
- skirt_stand (box x512 y0 512×768): Full skirt from the waist (top) to the floor (bottom), standing still, shoe tips just visible.
- skirt_kneel (box x0 y768 512×384): Skirt pooled on the floor for a KNEELING pose, waist at the top centre.
- skirt_flare (box x512 y768 512×768): Skirt swirling to the RIGHT (dancing / running), waist at the top centre.
- hand_open (box x0 y1152 256×192): Relaxed open hand, fingers DOWN.
- hand_fist (box x256 y1152 256×192): Closed hand / soft fist, wrist at the top.
- hand_point (box x0 y1344 256×192): Pointing hand, index finger DOWN.
- hand_hold (box x256 y1344 256×192): Hand curled as if holding a bouquet stem, empty grip.
Joint ends (shoulder, elbow, hip, knee) are rounded caps so that rotated pieces overlap seamlessly.
```

---

## eleanor_faces.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/characters/eleanor/eleanor_faces.png` | 1536×1024 | transparent (fallback #FF00FF) | yes |

Attach: `eleanor_model_sheet.png`, `templates/faces_template.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

FACIAL EXPRESSION SHEET, TRANSPARENT background (fallback: flat #FF00FF).
Use the attached model sheet "eleanor_model_sheet.png" as the exact character reference (same face, hair, costume, colours). Character: Eleanor — confident intelligent woman (mid twenties), upright posture, square jaw, fine nose, dark brown eyes, dark hair in an elegant high bun with two loose strands, emerald high-necked gown with an ivory lace collar, long fitted sleeves with ivory cuffs, small gold buttons down the bodice, gold belt with a little red book hanging from a chain. Palette: emerald #1E6B52, ivory #EFE3C8, gold #C9A227, dark brown #2A1C16.
Twelve heads of the SAME character in a 4×3 grid (cells 384×341 px, see "faces_template.png"), every head the same size, the same three-quarter angle facing RIGHT, the same lighting and the same hairstyle, each centred in its cell with the short neck stub at the bottom centre as the lowest point. Head + hair + ears + short neck only (no shoulders, no collar). 
Row 1: calm: relaxed brows, open eyes looking to the right, soft closed mouth | joy: eyes smiling into crescents, brows lifted, open happy smile showing upper teeth, cheeks raised and flushed, head slightly tilted up | love: soft half-lidded eyes looking to the right, gentle closed smile, rosy cheeks, head tilted slightly forward | sadness: inner brows raised, eyes lowered and glistening with a tear, corners of the mouth down, head lowered
Row 2: anger: brows pulled down and together, narrowed eyes, clenched teeth visible, flared nostrils, chin forward | fear: eyes wide with small pupils, brows raised high, mouth open in a gasp, head pulled back | jealousy: eyes sliding sideways to the right in a suspicious glare, one brow lowered, lips pressed tight | surprise: very wide eyes, brows arched high, round open mouth
Row 3: guilt: eyes looking down and away to the left, brows tilted up in the middle, small uneasy frown, slight blush | regret: eyes nearly closed, inner brows up, trembling down-turned mouth, a tear on the cheek | hatred: deep furrowed brows, narrow eyes staring right, upper lip raised in a sneer | calm face exactly like "neutral" but with the eyes CLOSED (for blinking)
The emotions must read clearly through the eyes, brows, mouth and head angle.
```

---

## ball_back.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/scenes/ball/ball_back.png` | 1024×1536 | opaque | yes |

Attach: `templates/scene_composition_guide.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

GAME ENVIRONMENT BACKGROUND, portrait, NO characters, NO people.
Royal Ball: grand royal ballroom: high vaulted ceiling with gilded ribs, two crystal chandeliers with lit candles, three tall stained-glass windows (blue, violet, amber) in the back wall, cream marble columns with gold capitals receding in perspective, polished marble floor with soft reflections of the windows and candles.
Lighting: warm golden candlelight from above, coloured light spilling from the windows onto the floor.
Composition (see "scene_composition_guide.png"): one-point perspective with the vanishing point slightly above the centre; the floor/ground occupies the lower 40 %; characters will be added later standing with their feet between 88 % and 95 % of the height and their heads around 30–40 % — keep that central zone readable and uncluttered (no objects in front of where characters stand). Important content inside the central 4:5 safe area; edges may be cropped. Do NOT paint the foreground framing elements (heavy deep-red velvet curtains with gold tassels framing the left and right edges and a valance across the top) — they are a separate layer.
```

---

## ball_front.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/scenes/ball/ball_front.png` | 1024×1536 | transparent (fallback #FF00FF) | yes |

Attach: `ball_back.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

FOREGROUND FRAMING LAYER, TRANSPARENT background (fallback: flat #FF00FF). Same scene, palette and lighting as "ball_back.png" (attached).
Only: heavy deep-red velvet curtains with gold tassels framing the left and right edges and a valance across the top. Everything else fully transparent; the centre 60 % of the width must stay EMPTY so characters remain visible. Slightly darker and more saturated than the background (it is closer to the viewer).
```

---

## garden_back.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/scenes/garden/garden_back.png` | 1024×1536 | opaque | yes |

Attach: `templates/scene_composition_guide.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

GAME ENVIRONMENT BACKGROUND, portrait, NO characters, NO people.
Castle Garden: romantic castle garden in late-afternoon sun: a stone path leading to a fountain, a rose-covered arch over the path, clipped hedges, flower beds, tall trees and a distant castle silhouette on a hill, butterflies.
Lighting: warm sunlight from the upper right, long soft shadows, golden haze.
Composition (see "scene_composition_guide.png"): one-point perspective with the vanishing point slightly above the centre; the floor/ground occupies the lower 40 %; characters will be added later standing with their feet between 88 % and 95 % of the height and their heads around 30–40 % — keep that central zone readable and uncluttered (no objects in front of where characters stand). Important content inside the central 4:5 safe area; edges may be cropped. Do NOT paint the foreground framing elements (blooming rose bushes in the bottom-left and bottom-right corners and leafy branches hanging into the top corners) — they are a separate layer.
```

---

## garden_front.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/scenes/garden/garden_front.png` | 1024×1536 | transparent (fallback #FF00FF) | yes |

Attach: `garden_back.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

FOREGROUND FRAMING LAYER, TRANSPARENT background (fallback: flat #FF00FF). Same scene, palette and lighting as "garden_back.png" (attached).
Only: blooming rose bushes in the bottom-left and bottom-right corners and leafy branches hanging into the top corners. Everything else fully transparent; the centre 60 % of the width must stay EMPTY so characters remain visible. Slightly darker and more saturated than the background (it is closer to the viewer).
```

---

## wedding_back.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/scenes/wedding/wedding_back.png` | 1024×1536 | opaque | yes |

Attach: `templates/scene_composition_guide.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

GAME ENVIRONMENT BACKGROUND, portrait, NO characters, NO people.
Wedding Cathedral: monumental fairytale cathedral nave: a large rose window above the altar, tall stained-glass windows, stone pillars receding, wooden pews with flower bouquets, a red carpet aisle leading to an altar with white candles and flowers, light shafts falling through the windows.
Lighting: soft heavenly light from the rose window, warm candle glow at the altar.
Composition (see "scene_composition_guide.png"): one-point perspective with the vanishing point slightly above the centre; the floor/ground occupies the lower 40 %; characters will be added later standing with their feet between 88 % and 95 % of the height and their heads around 30–40 % — keep that central zone readable and uncluttered (no objects in front of where characters stand). Important content inside the central 4:5 safe area; edges may be cropped. Do NOT paint the foreground framing elements (a floral garland of white and pink roses swagging across the top edge and two tall golden candle stands at the left and right edges) — they are a separate layer.
```

---

## wedding_front.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/scenes/wedding/wedding_front.png` | 1024×1536 | transparent (fallback #FF00FF) | yes |

Attach: `wedding_back.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

FOREGROUND FRAMING LAYER, TRANSPARENT background (fallback: flat #FF00FF). Same scene, palette and lighting as "wedding_back.png" (attached).
Only: a floral garland of white and pink roses swagging across the top edge and two tall golden candle stands at the left and right edges. Everything else fully transparent; the centre 60 % of the width must stay EMPTY so characters remain visible. Slightly darker and more saturated than the background (it is closer to the viewer).
```

---

## village_back.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/scenes/village/village_back.png` | 1024×1536 | opaque | yes |

Attach: `templates/scene_composition_guide.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

GAME ENVIRONMENT BACKGROUND, portrait, NO characters, NO people.
Village: cosy medieval village square in daylight: half-timbered houses with steep red-brown roofs on both sides, a dirt path leading into the distance, a small tree, flower boxes, rolling green hills and a far church spire, fluffy clouds.
Lighting: fresh midday light, gentle shadows.
Composition (see "scene_composition_guide.png"): one-point perspective with the vanishing point slightly above the centre; the floor/ground occupies the lower 40 %; characters will be added later standing with their feet between 88 % and 95 % of the height and their heads around 30–40 % — keep that central zone readable and uncluttered (no objects in front of where characters stand). Important content inside the central 4:5 safe area; edges may be cropped. Do NOT paint the foreground framing elements (a wooden fence post in the bottom-left corner and an overhanging leafy branch in the top-right corner) — they are a separate layer.
```

---

## village_front.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/scenes/village/village_front.png` | 1024×1536 | transparent (fallback #FF00FF) | yes |

Attach: `village_back.png`

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

FOREGROUND FRAMING LAYER, TRANSPARENT background (fallback: flat #FF00FF). Same scene, palette and lighting as "village_back.png" (attached).
Only: a wooden fence post in the bottom-left corner and an overhanging leafy branch in the top-right corner. Everything else fully transparent; the centre 60 % of the width must stay EMPTY so characters remain visible. Slightly darker and more saturated than the background (it is closer to the viewer).
```

---

## ring.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/items/ring.png` | 1024×1024 | transparent (fallback #FF00FF) | yes |

Attach: —

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

SINGLE GAME OBJECT, TRANSPARENT background (fallback: flat #FF00FF). Engagement Ring: a real gold engagement ring with a brilliant-cut diamond held by four prongs, polished gold with warm reflections, three-quarter view. Centred, filling about 70 % of the canvas, consistent upper-left key light, rich material detail, no cast shadow on the background. It must stay readable when shown as small as 24 px.
```

---

## bouquet.png
| target | size | background | shipped |
|---|---|---|---|
| `art-source/items/bouquet.png` | 1024×1024 | transparent (fallback #FF00FF) | yes |

Attach: —

```text
Premium hand-painted storybook fantasy illustration for a commercial video game. Painterly brushwork with visible soft strokes and subtle paper grain, rich warm colour, warm key light from the upper left and a soft rim light, gentle ambient occlusion, clean readable silhouette, stylised but anatomically sound proportions (about 5.5 heads tall, slightly large head, expressive eyes), elegant medieval-fairytale costume detail, inspired by illuminated manuscripts and theatrical stage design. No text, no letters, no watermark, no frame, no UI.

SINGLE GAME OBJECT, TRANSPARENT background (fallback: flat #FF00FF). Bridal Bouquet: a bridal bouquet of red, pink and ivory roses with green leaves and baby’s breath, wrapped in cream paper with a red satin ribbon, stems at the bottom. Centred, filling about 70 % of the canvas, consistent upper-left key light, rich material detail, no cast shadow on the background. It must stay readable when shown as small as 24 px.
```
