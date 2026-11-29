# Rig specification (characters)

## View angle
Every part and every face is painted in **three-quarter view facing RIGHT**. The engine mirrors the whole character for left-facing
staging, so avoid asymmetric text or insignia. Far-side limbs reuse the same images, darkened by 15 % in code.

## Layers (back → front)
1. `cape_back` / `hair_back` (behind everything)
2. far arm (upper arm → forearm → hand), far leg (thigh → shin)
3. near leg (thigh → shin) — trousered characters
4. skirt (`skirt_stand` / `skirt_kneel` / `skirt_flare`) — gowned characters
5. torso (+ `accessory`)
6. head (face sheet cell for the current emotion; `blink` cell every 4–6 s)
7. near arm (upper arm → forearm → hand) + held item at the hand's `grip` pivot

## Assembled character space
1024×1536 px, ground contact at (512,1500), head height ≈ 270 px (≈ 5.5 heads).

| bone | parent | anchor | note |
|---|---|---|---|
| root | — | 512, 1500 | ground contact, centre between the feet |
| hip | root | 512, 930 | pelvis; kneeling lowers it by ~230 px |
| torso | hip | 512, 930 | rotates for leaning (−20°…+20°) |
| neck | torso | 512, 520 | head pivot; tilt −15°…+20° |
| shoulder.near | torso | 640, 560 | viewer-side shoulder |
| shoulder.far | torso | 400, 560 | far shoulder (drawn behind, darkened 15 %) |
| elbow | shoulder | 0, 210 | relative to the shoulder (upper arm length) |
| wrist | elbow | 0, 190 | relative to the elbow (forearm length) |
| hip.near | hip | 545, 935 | near leg |
| hip.far | hip | 480, 935 | far leg (behind, darkened) |
| knee | hip.leg | 0, 280 | thigh length |
| heel | knee | 0, 270 | shin length |

## Pivots — how they are found
Parts do not need pixel-perfect placement. The importer:
1. cuts every box of the sheet,
2. trims it to the opaque bounding box (alpha > 8 or non-key colour),
3. places the pivots at the listed **fractions of the trimmed box** (e.g. an upper arm's shoulder at (0.5, 0.04) = top centre),
4. writes `rig.json` with every part's pivots, size and z-order; a dev calibration screen allows nudging a pivot if a painting needs it.

Therefore: **paint limbs straight down, keep every part fully inside its box, and keep the box free of anything else.**

## Body sheet — trousered (Adrian, Victor) · 1024×1536 · transparent
| part | box (x, y, w, h) | bone | z | pivots (fractions of the trimmed part) | notes |
|---|---|---|---|---|---|
| torso | 0, 0, 512, 768 | torso | 30 | neck (0.5, 0); shoulder_near (0.8, 0.1); shoulder_far (0.24, 0.1); hip (0.5, 0.8) | Neck stub at the very top, shoulders, coat/waistcoat down to the hips INCLUDING coat tails. NO arms, NO head, NO legs. Sleeve openings hidden by the shoulder seam. |
| upper_arm | 512, 0, 256, 384 | arm.upper | 40 | shoulder (0.5, 0.04); elbow (0.5, 0.96) | Upper arm in sleeve, hanging straight DOWN, shoulder end rounded at the top, elbow at the bottom. |
| forearm | 768, 0, 256, 384 | arm.fore | 41 | elbow (0.5, 0.04); wrist (0.5, 0.96) | Forearm in sleeve straight DOWN, rounded elbow cap at the top, cuff at the bottom, NO hand. |
| thigh | 512, 384, 256, 384 | leg.thigh | 20 | hip (0.5, 0.04); knee (0.5, 0.96) | Upper leg in trousers straight DOWN, rounded hip cap at the top, knee at the bottom. |
| shin | 768, 384, 256, 384 | leg.shin | 21 | knee (0.5, 0.03); heel (0.38, 0.97) | Lower leg straight DOWN with the boot; the toe points to the RIGHT. |
| hand_open | 0, 768, 256, 256 | hand | 42 | wrist (0.5, 0.04) | Relaxed open hand, fingers pointing DOWN, back of the hand to the viewer, thumb on the right. |
| hand_fist | 256, 768, 256, 256 | hand | 42 | wrist (0.5, 0.04) | Closed fist, wrist at the top. |
| hand_point | 512, 768, 256, 256 | hand | 42 | wrist (0.5, 0.04) | Pointing hand, index finger extended DOWN. |
| hand_hold | 768, 768, 256, 256 | hand | 42 | wrist (0.5, 0.04); grip (0.5, 0.7) | Hand gently curled as if holding a small object (ring / bouquet stem), empty grip. |
| accessory *(optional)* | 0, 1024, 512, 512 | torso | 31 | anchor (0.5, 0.5) | Signature accessory as a separate piece (e.g. Victor’s gold monocle on a chain). Leave empty if none. |
| cape_back *(optional)* | 512, 1024, 512, 512 | torso | 10 | neck (0.5, 0.02) | Cape / cloak hanging BEHIND the body (drawn behind everything). Leave empty if none. |

## Body sheet — gowned (Rose, Eleanor) · 1024×1536 · transparent
| part | box (x, y, w, h) | bone | z | pivots (fractions of the trimmed part) | notes |
|---|---|---|---|---|---|
| torso | 0, 0, 512, 512 | torso | 30 | neck (0.5, 0); shoulder_near (0.8, 0.14); shoulder_far (0.22, 0.14); waist (0.5, 1) | Neck stub, neckline, bodice down to the WAIST. NO arms, NO head, NO skirt. |
| upper_arm | 0, 512, 256, 256 | arm.upper | 40 | shoulder (0.5, 0.05); elbow (0.5, 0.95) | Upper arm hanging straight DOWN with the sleeve (puff or long sleeve). |
| forearm | 256, 512, 256, 256 | arm.fore | 41 | elbow (0.5, 0.05); wrist (0.5, 0.95) | Forearm straight DOWN (bare skin or sleeve + cuff), NO hand. |
| skirt_stand | 512, 0, 512, 768 | skirt | 25 | waist (0.5, 0); hem (0.5, 1) | Full skirt from the waist (top) to the floor (bottom), standing still, shoe tips just visible. |
| skirt_kneel | 0, 768, 512, 384 | skirt | 25 | waist (0.5, 0); hem (0.5, 1) | Skirt pooled on the floor for a KNEELING pose, waist at the top centre. |
| skirt_flare | 512, 768, 512, 768 | skirt | 25 | waist (0.5, 0); hem (0.5, 1) | Skirt swirling to the RIGHT (dancing / running), waist at the top centre. |
| hand_open | 0, 1152, 256, 192 | hand | 42 | wrist (0.5, 0.05) | Relaxed open hand, fingers DOWN. |
| hand_fist | 256, 1152, 256, 192 | hand | 42 | wrist (0.5, 0.05) | Closed hand / soft fist, wrist at the top. |
| hand_point | 0, 1344, 256, 192 | hand | 42 | wrist (0.5, 0.05) | Pointing hand, index finger DOWN. |
| hand_hold | 256, 1344, 256, 192 | hand | 42 | wrist (0.5, 0.05); grip (0.5, 0.7) | Hand curled as if holding a bouquet stem, empty grip. |

## Faces sheet · 1536×1024 · transparent · grid 4×3, cells 384×341
Cell order (left→right, top→bottom): neutral, joy, love, sadness, anger, fear, jealousy, surprise, guilt, regret, hatred, blink.
Pivot: neck = bottom centre of the trimmed head (The neck stub is the LOWEST opaque point; no hair may fall below it.).

## Back hair (long hair only) · 1024×1024 · transparent
Pivot: crown = top centre of the trimmed layer; attached to the head bone, drawn behind the torso.

## Held items
Ring and bouquet are drawn at the `grip` pivot of `hand_hold`, scaled to the hand (ring ≈ 0.25 × hand height, bouquet ≈ 1.6 ×).
