# Environments (S05)

## Layering
| layer | file | size | background | content |
|---|---|---|---|---|
| background | `<scene>_back.png` | 1024×1536 | opaque | sky, far scenery, architecture, floor — everything behind the characters |
| characters | (rig) | — | — | placed by the story engine on the stage, feet at 88–95 % of the height |
| foreground | `<scene>_front.png` | 1024×1536 | transparent | framing elements at the edges only (curtains, foliage, garlands); centre 60 % empty |
| lighting | (code) | — | — | mood light & colour grading: celebration (gold), romance (rose), ruined (cool, desaturated), storm, danger, peace |
| particles | (code) | — | — | petals, confetti, dust motes, rain, embers |

A separate **middle layer is not needed** in S05: characters never stand behind set pieces, and panels do not scroll (no parallax).
It can be added later per scene (`<scene>_mid.png`, transparent) if a scene needs occlusion.

## Composition rules (see templates/scene_composition_guide.png)
- One-point perspective, vanishing point at ≈ (50 %, 40 %).
- Floor / ground fills the lower ≈ 40 %.
- Character zone: feet 88–95 %, heads 30–40 % of the height — keep it uncluttered.
- Panels crop the painting to between 4:5 and 3:5 — keep important content inside the central 4:5 safe area (1024×1280).

## Scenes
### Royal Ball (`ball`)
- background: grand royal ballroom: high vaulted ceiling with gilded ribs, two crystal chandeliers with lit candles, three tall stained-glass windows (blue, violet, amber) in the back wall, cream marble columns with gold capitals receding in perspective, polished marble floor with soft reflections of the windows and candles
- foreground: heavy deep-red velvet curtains with gold tassels framing the left and right edges and a valance across the top
- light: warm golden candlelight from above, coloured light spilling from the windows onto the floor

### Castle Garden (`garden`)
- background: romantic castle garden in late-afternoon sun: a stone path leading to a fountain, a rose-covered arch over the path, clipped hedges, flower beds, tall trees and a distant castle silhouette on a hill, butterflies
- foreground: blooming rose bushes in the bottom-left and bottom-right corners and leafy branches hanging into the top corners
- light: warm sunlight from the upper right, long soft shadows, golden haze

### Wedding Cathedral (`wedding`)
- background: monumental fairytale cathedral nave: a large rose window above the altar, tall stained-glass windows, stone pillars receding, wooden pews with flower bouquets, a red carpet aisle leading to an altar with white candles and flowers, light shafts falling through the windows
- foreground: a floral garland of white and pink roses swagging across the top edge and two tall golden candle stands at the left and right edges
- light: soft heavenly light from the rose window, warm candle glow at the altar

### Village (`village`)
- background: cosy medieval village square in daylight: half-timbered houses with steep red-brown roofs on both sides, a dirt path leading into the distance, a small tree, flower boxes, rolling green hills and a far church spire, fluffy clouds
- foreground: a wooden fence post in the bottom-left corner and an overhanging leafy branch in the top-right corner
- light: fresh midday light, gentle shadows
