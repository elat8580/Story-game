# Twisted Tales: Rewrite Destiny — produkční balíček grafiky pro S05 „Happily Ever After"

## Pro koho
Pro generování rastrových assetů v ChatGPT (nástroj pro generování obrázků) a pro jejich následnou integraci do hry.

## Obsah
| soubor | k čemu |
|---|---|
| `MANIFEST_S05.json` | strojově čitelný manifest: všech 23 dodávek, rozměry, průhlednost, názvy, cílové složky, obdélníky dílů, pivoty, kosti rigu, emoce, pózy, scény, prompty |
| `ASSET_PROMPTS.md` | přesné prompty v pořadí generování + co k nim přiložit |
| `ART_BIBLE.md` | výtvarná pravidla celé hry (palety, světlo, proporce, typografie, design sheety 30 postav) |
| `RIG_SPEC.md` | rozdělení postav na animační vrstvy, úhel pohledu, kosti, kotevní souřadnice, pivoty, pořadí vykreslení |
| `EMOTIONS_AND_POSES.md` | 11 emocí (+ mrknutí) s popisem herectví, 24 kontextových póz, co S05 skutečně potřebuje |
| `ENVIRONMENTS.md` | rozdělení prostředí na vrstvy, kompoziční pravidla, popisy 4 scén |
| `IMPORT_AND_VALIDATION.md` | kam soubory uložit, automatická validace, import, akceptační kontrola |
| `MODULAR_ANALYSIS.md` | analýza: proč 23 generací místo 160 (a ≈ 195 místo 1487 pro celou hru) |
| `templates/` | rozvržení listů (díly těla, obličeje) a kompoziční průvodce scény — přikládat k promptům |
| `screenshots/` | aktuální S05 v běžící hře (interní vektorová grafika — **jen orientačně, ne jako styl**) |

## Jak postupovat v ChatGPT
1. Do konverzace vložte `README.md`, `ART_BIBLE.md` a `ASSET_PROMPTS.md` jako kontext.
2. Generujte po jednom souboru v pořadí z `ASSET_PROMPTS.md`; vždy přiložte uvedené reference (model sheet, šablona).
3. Stáhněte PNG v přesném rozměru, pojmenujte přesně podle manifestu.
4. Nahrajte do repozitáře do `art-source/...` (cesty v manifestu) a dejte vědět — spustím validaci, import a nasazení do hry.

## Pro ChatGPT (English)
You are producing game-ready raster assets. Follow ART_BIBLE.md for style, RIG_SPEC.md and the templates for layout,
and the prompts in ASSET_PROMPTS.md verbatim (adapt only if the tool refuses a size). Characters are always in three-quarter
view facing RIGHT. Deliver PNG at the exact size; transparent where required (fallback: flat #FF00FF). Never add text.
Start with `adrian_model_sheet.png` and wait for approval before producing the other files.
