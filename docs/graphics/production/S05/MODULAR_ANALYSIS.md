# Analýza: je nutných 160 / 1 487 samostatných obrázků?

**Ne.** Původní manifest počítal s jedním malovaným obrázkem pro každou pózu (24) a každou emoci (11) každé postavy a se třemi
vrstvami + sedmi světelnými variantami každé scény. Schválený technický směr (rig, režie, oddělení grafiky od enginu) umožňuje
generovat **díly, ne výsledné kombinace**.

## Doporučený systém
| oblast | rozhodnutí | důvod |
|---|---|---|
| Samostatné části těla | **ANO** — 1 list dílů na postavu (trup, paže, předloktí, 4 ruce, stehno, holeň / 3 sukně) | pózy vznikají rotací dílů v kódu → 24 póz = 0 obrázků |
| Sdílený animační rig | **ANO** — jedna kostra (`RIG_BONES`) a jedna knihovna póz pro všechny humanoidy | nové postavy nepotřebují nové animace |
| Skeletální animace | **ANO, jako cut-out (2D kosti + rotace dílů)**; mesh deformace (Spine) zatím ne | stačí pro naše pózy; mesh by vyžadoval ruční rigging v nástroji a licenci |
| Vyměnitelné výrazy obličeje | **ANO** — celá hlava na emoci (12 buněk v 1 listu) | generátor maluje celé obličeje konzistentněji než samostatné oči/ústa |
| Vyměnitelné oči a ústa zvlášť | **NE (zatím)** | u generovaných obrázků hrozí nesoulad stylu a posunutí; hra nemá mluvený dialog (lip-sync); mrkání řeší buňka `blink` |
| Sprite atlasy | **ANO** — dodávky jsou listy (atlasy); importér je rozřeže, ořízne a uloží jako WebP | 1 generace = 10–12 použitelných dílů |
| Opakovaně použitelné kontextové pózy | **ANO** — 24 póz je data, sdílená všemi postavami | žádné obrázky na pózu |
| Vrstvená prostředí | **ANO, 2 vrstvy** (pozadí + popředí); střední vrstva jen tam, kde je potřeba zákryt | postavy nestojí za kulisami, panely nescrollují |
| Dynamické osvětlení | **ANO** — nálady (svatba, zmar, kletba…) řeší kód, ne obrázky | 7 nálad × 40 scén = 0 obrázků |

## Počty
| | původní plán | modulární systém |
|---|---|---|
| S05 vertical slice | 160 souborů | **19 použitých souborů + 4 referenční model sheety = 23 generací** |
| celá hra (30 postav, 40 scén, 7 předmětů) | 1487 souborů | **≈ 165 souborů (≈ 195 generací vč. model sheetů)** |

Úspora ≈ 87 % generací při zachování všech 24 póz × 11 emocí (= 264 kombinací na postavu, 7 920 pro celou hru).

## Rizika a jak je řešíme
- **Konzistence postavy mezi listy** → vždy přikládat model sheet; validátor porovnává velikosti hlav; akceptační kontrola v dev přehledu póz.
- **Spoje kloubů** → kulaté „čepičky“ na koncích dílů, překryv dílů, rukávy přes lokty; kalibrace pivotů v `rig.json`.
- **Průhlednost** → když nástroj nevytvoří alfa kanál, plochá barva #FF00FF a odklíčování v importéru.
- **Nehumanoidní postavy** (drak Ember, vlkodlak Fenrir, Netvor, okřídlení) → vlastní listy dílů (křídla, ocas, hlava zvířete); v odhadu je rezerva pro 4 takové postavy.
- **Kvalita v malém** → obličeje se kontrolují při výšce hlavy ≈ 60 px (velikost v panelu na telefonu).

## Doporučený postup
1. Model sheet jedné postavy (Adrian) → schválení vzhledu.
2. Jeho list dílů + list obličejů → import, kontrola spojů a emocí ve hře.
3. Teprve potom ostatní tři postavy, scény a předměty S05.
