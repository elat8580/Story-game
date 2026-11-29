# Grimoár osudu — návrh kompletní hlavní kampaně

*Twisted Tales: Rewrite Destiny* · hlavní kampaň **Grimoár osudu / Grimoire of Fate** · stav 2026-11-29

Hratelný je **cyklus 1 (Vlk)** s prologem: vertical slice je technicky schválený, hratelnost se ještě ověří lidským
playtestem. Cykly 2–10 jsou **pouze navržené**. Před vyhodnocením playtestu se neimplementují.

Dokument staví jen na mechanikách, které už existují (Ozvěny, Šepoty, Pomluvy, Sny, tři konce, větve osudu
a všechna pravidla klasického enginu). Kde návrh potřebuje nové *pravidlo* (ne novou mechaniku), je to výslovně uvedeno.

---

## 1. Identita kampaně: Brk vypravěče

**Premisa.** Hráč je Brk, kterým se píše prokletá kniha pohádek. Kdysi ji psal Vypravěč. Ten zmizel a kniha
se píše dál sama — Brkem. Postavy v ní jsou zamčené: každé převyprávění je znovu prožijí a každý zpečetěný konec si nesou dál.

**Oblouk uvědomění.** Postavy postupně zjišťují, že jejich osudy někdo ovládá. Na kampaň se to promítá ve třech vrstvách:

| Vrstva | Kde | Jak se projeví v pravidlech (bez nové mechaniky) |
|---|---|---|
| Tušení | cykly 1–3 | Postavy s pamětí přes víc pohádek (Ozvěny), s vzpomínkou na sen (`dreamt`) nebo na vymazaný čas (`remembers`) mají v textu nejasná tušení („Tohle už se jednou stalo…"). Spouští se z existujících příznaků. |
| Vědomí | cykly 4–8 | Postava, která si pamatuje **dvě různé větve** téhož příběhu, je *vědomá*. Technicky je to podmínka nad kánonem a Ozvěnami: konec pohádky v jedné větvi se do další pohádky přenáší jako vzpomínka. Vědomé postavy reagují na Šepoty jinak: o pravdě ze „špatné" větve pochybují. |
| Postoj k Brku | cykly 6–10 | Důvěra vůči postavě **Vypravěče** (existující postava `narrator`, vztah `trust`) je důvěra k Brku. Roste, když Brk postavě dopřeje Světlý konec. Klesá po Zkrouceném konci, po pomluvě, kterou postava vynesla, a po snu, který ji poranil. Kdo Brku věří, nechá se vést. Kdo mu nevěří, Šepoty od něj ignoruje (pravidlo pochybnosti už existuje: důvěra ≤ −2). |

**Proč to funguje jako hra:** hráčovy dřívější volby (které konce, kolik pomluv, koho nechal trpět) se v cyklech
7–10 projeví jako **důvěra nebo vzdor** konkrétních postav. Pozdní hádanky jsou tak řešitelné jen s postavami,
které Brkovi věří, nebo naopak jen se vzpurnými, protože ty nejsou svázané „pravidly knihy".

**Odhalení (cyklus 10).** Vypravěč knihu nenapsal, aby postavy uvěznil. Napsal ji, aby **zapomněl** na vlastní
příběh (cyklus 9). Brk je Vypravěčova vyrvaná paměť. Kniha se dá zavřít jen tak, že Brk dopíše i Vypravěčův příběh,
a to několika zásadně odlišnými způsoby (kap. 5).

---

## 2. Kombinace mechanik (prověření potenciálu)

Hlavní princip pozdějších hádanek: **jedna mechanika připraví stav, jiná ho využije**. Všechny kombinace níže stojí
na existujících pravidlech. Ty, které jsou už teď ověřené v testech (`tests/fate.test.ts`, `tests/grimoire-combinations.test.ts`, přímo na cyklu Vlk), jsou označené ✓.

| Kombinace | Jak vznikne z existujících pravidel | Typ hádanky, který umožní |
|---|---|---|
| **Falešná vzpomínka** | Pomluva **uvnitř Snu** ✓: po probuzení víra zmizí (svět se vrátí), ale nenávist zůstane. Postava nenávidí, aniž ví proč. | Potřebuješ, aby lovec nenáviděl, ale *nevěřil* lži (knihovna by ji odhalila). Jen sen + pomluva. |
| **Rozpor mezi skutečností a přesvědčením** | Uvěřená lež se přenáší Ozvěnou ✓ a pravdu lze pošeptat. Kdo lháři věří víc než vypravěči pravdy, pochybuje ✓. | Pravdu musí říct ten správný hlas. Nejdřív sniž důvěru v lháře (knihovna, odhalená lež), pak pošeptej. |
| **Tajemství přenášená mezi pohádkami** | Události v soukromé scéně jsou tajné, neroznesou je drby ✓ a přenesou se Ozvěnou jen do hlav těch, kdo je znali ✓. Lze je převyprávět jako Šepot ✓. | Tajné přátelství Karkulky s Vlkem (Vlk I → II): jediný hlas, který ho může vyzradit, je Karkulka nebo Vlk. |
| **Dlouhodobé důsledky snů** | Sen mění city a emoce ✓, ty se Ozvěnou přenášejí do další pohádky ✓. Vzpomínka na sen v rámci pohádky platí ✓. **Nové pravidlo (návrh):** přenášet do další pohádky i `dreams:*`, aby se sen dal „připomenout" Šepotem. | Sen v pohádce 2 nachystá strach, který v pohádce 4 zastaví ruku. Hráč za něj zaplatil inkoustem o dvě pohádky dřív. |
| **Odlišná interpretace téže události** | Reakce se řídí vztahem a povahou ✓: z „Vlk jedl u babičky chléb" má matka strach, sousedé nenávist a ten, kdo má Vlka rád, nic. Laskaví truchlí nad nevinným zabitým ✓. | Stejný Šepot ve dvou scénách s různým publikem vede k opačným výsledkům. Řeší se volbou posluchačů, ne karty. |
| **Změna motivace podle dřívějšího příběhu** | Pole `motivation` už existuje (Stránka myslí ho ukazuje). **Nové pravidlo:** echo pravidla mění motivaci podle kánonu (lovec, který se stal šelmou → *vykoupení*; Karkulka, která prozradila cestu → *odčinění*). Mechanika `satisfied` (motivace naplněna) už existuje. | Konce pozdějších cyklů podmíněné naplněním *změněné* motivace postavy z cyklu 1. |
| **Řešení jen v určité větvi** | Podmínka `echo` ✓ a stav přenesený Ozvěnou ✓. Lovec proměněný v šelmu se dá vykoupit jen u stolu (Vlk III, větev „Hon na nevinné") ✓. | Každý pozdní cyklus má aspoň jedno řešení, které existuje **jen** v některých větvích. Mapa kánonů ukazuje, že jinde vede cesta jinudy. |

**Pravidlo pro návrh pozdějších pohádek (od cyklu 3):** každý konec musí v nejkratším řešení vyžadovat aspoň
**dvě** z mechanik Ozvěna / Šepot / Pomluva / Sen. Audit (`scripts/grimoire-audit.ts`) to bude u nových cyklů
kontrolovat automaticky jako metriku „podíl referenčních cest, které mechaniku používají". U cyklu Vlk ji už vypisuje.

---

## 3. Obtížnost cyklu Vlk: ověřená řešitelnost vs. odhad pro člověka

*Technicky ověřeno* znamená: audit našel řešení ve **všech 30** stavech kánonu a testy přehrávají 105 referenčních
cest. *Náhodné %* je podíl náhodných příběhů, které konec trefí, tedy riziko vyřešení náhodou. *Odhad pro člověka*
je expertní odhad, který musí potvrdit playtest (metriky čas do konce, nápovědy, odchody jsou v exportu statistik).

| Pohádka · konec | Nejkratší | Náhodné % | Nutné mechaniky | Odhad pro člověka | Poznámka |
|---|---|---|---|---|---|
| Prolog · Tichá návštěva | 1 panel | 57 | — | velmi lehké | záměrně (první výhra do 90 s) |
| Prolog · Vyříznutá | 2 | 1,4 | — | lehké | učí řetěz příčin |
| Prolog · Došla | 1 | 18 | — | lehké | záměrně (temný konec hned v prologu) |
| I · Vlk odejde hladový | 2–3 | 2,4 | — | střední | Vlk musí znát cestu a být zahnán. Pořadí scén rozhoduje (zpřísněno). |
| I · Kameny v břiše | 3 | 0,0 | — | středně těžké | jediná cesta: cesta → babička → lovec |
| I · Host u babičky | 2 | 0,7 | — | střední | důvěra místo strachu |
| II · Vesnice odpustí | 1 | 4–6 | (Šepot nebo drby) | střední | Vesnice musí znát pravdu o Vlkovi, ne jen o návštěvě (zpřísněno). Drby v hospodě jsou přirozená alternativa k Šepotu. |
| II · Vyhnanec | 1 | 0–20 | Šepot (3/5 větví) | lehké až těžké podle větve | 20 % jen ve větvi „hladový Vlk": vyděšená vesnice ho s lovcem vyžene. Je to přirozený důsledek, ponecháno. |
| II · Hon na nevinné | 1–2 | 0–1,5 | Pomluva (+ Šepot) | těžké | vyžaduje správné, nic netušící ústa |
| III · Lovec složí zbraň | 2 | 1–3 | **Sen** (28/28) | těžké | ve snu každý lov končí krví, sen o zabíjení zastaví ruku |
| III · Prázdné vítězství | 2 | 1–4 | — | střední | Fenrir musí nejdřív někoho spolknout |
| III · Stane se vlkem | 2 | 0–0,5 | **Pomluva** (28/28) | těžké | nenávist bez viny |

**Doporučení pro playtest:** sledovat II (jednopanelová řešení) a I · Host. Pokud bude medián nápověd na pohádku
menší než 0,5 a čas do konce kratší než 2 minuty, zpřísnit II tak, aby odpuštění vyžadovalo Šepot konkrétní pravdy
(přes `belief … is: ['told']` a vyloučení drbů).

---

## 4. Deset cyklů

Každý cyklus má 3–5 pohádek. Každá pohádka má tři konce: Světlý, Hořký a Zkroucený. **Mezicyklové Ozvěny**
přenášejí vybrané stavy z jednoho cyklu do dalších (sloupec „Nese dál"). Postavy jsou primárně z existujících 33
(30 klasických + Karkulka, Vlk, Lovec). Nové jsou uvedené tučně.

### Cyklus 1 · Vlk — strach, vina a odpuštění *(implementováno)*
Pohádky: Prolog · I Pozvání · II Nedůvěra · III Lovec. Obsazení: Karkulka, Vlk, Lovec, Rose, Oliver, Fenrir.
Mechaniky: základy, důvěra, Šepot (II), Pomluva (II), Sen (III).
**Nese dál:** Karkulčino tajemství (přátelství s Vlkem / vina za prozrazenou cestu) · Lovcova podstata
(smířený / šelma / vítěz) · Vlk (mrtvý, zkrocený, vyhnanec) · pověst vesnice. Lovec se v cyklu 2 stane královským
lovčím. Šelma u dvora vyvolá jiný příběh než smířený lovec.

### Cyklus 2 · Koruna — moc, ambice a zrada
Pohádky (4): **Dědic** · **Šepot u dvora** · **Uchvatitel** · **Korunovace**.
Obsazení: Aldric, Isadora, Lucian, Aurora, Victor, Roland, Sebastian, Lovec, **Šašek** (první postava, která o Brku
mluví nahlas, ale nikdo jí nevěří).
Mechaniky: Pomluvy u dvora (vládce, který lži uvěří, vězní), Šepoty o nástupnictví, Sen o králově smrti
(`dreamt_death` → strach → abdikace). Kombinace: **falešná vzpomínka** (pomluva ve snu) obrátí krále proti dědici,
aniž by lež šlo odhalit.
Konce cyklu: spravedlivý vládce / prázdný trůn / uchvatitel. **Nese dál:** kdo vládne (cykly 3, 7, 10), dlužník
koruny, Šaškovo tušení.

### Cyklus 3 · Zrcadlo — identita, iluze a pravda
Pohádky (4): **Dvojník** · **Maškaráda** · **Síň iluzí** · **Střep**.
Obsazení: Eleanor, Morgana, Lilith, Felix, Isadora, Echo, Šašek.
Mechaniky: masky a odhalení (existují), záměna identity v Síni iluzí (existuje), Šepoty o tom, *kdo je kdo*.
Kombinace: **rozdílná interpretace** — stejný Šepot vypráví o „králi", ale posluchači si pod ním představí různé
postavy, protože identita je zaměněná (existující `identity.shown`).
**Nese dál:** jedna identita může zůstat zaměněná do konce kampaně. Zrcadlový střep (předmět) umožní v cyklu 9
vidět vlastní zapomenutou tvář.

### Cyklus 4 · Růže — láska, oběť a žárlivost
Pohádky (4): **Trn** · **Lektvar** · **Zahrada, která pamatuje** · **Oběť**.
Obsazení: Rose, Adrian, Victor, Cedric, Beast, Elara, Karkulka (dospělá; její vztah k Vlkovi z cyklu 1 určuje,
komu dokáže věřit).
Mechaniky: láska, žárlivost, lektvar ve snu (láska se po probuzení nepřenáší, city ano). Kombinace: **dlouhodobé
důsledky snů** — náklonnost ze snu nasbíraná o dvě pohádky dřív umožní pozdější vyznání.
**Nese dál:** páry a zlomená srdce. Žárlivec z cyklu 4 je ideální oběť Ďáblovy smlouvy v cyklu 7.

### Cyklus 5 · Prokletí — magie, cena přání a vykoupení
Pohádky (5): **Kmotřička** · **Vřeteno** · **Stovka let** · **Kletba pro dva** · **Vykoupení**.
Obsazení: Morgana, Elara, Aurora, Beast, **Kmotra** (dává přání a vždy si vezme cenu), Lucian.
Mechaniky: kletby (existují), spánek, přání a cena. Kombinace: **změna motivace** — prokletý změní motivaci
na *vykoupení*. Konce závisí na tom, zda je naplněna.
**Nese dál:** kletby trvají (Ozvěna je přenáší). Kdo byl prokletý v cyklu 5, má v cyklu 6 blíž k smrti.

### Cyklus 6 · Smrt — ztráta, vzpomínky a návrat
Pohádky (4): **Pohřeb** · **Převozník** · **Duchové kampaně** · **Návrat**.
Obsazení: Grim, Phantom, Gabriel, **Převozník**, a hlavně **mrtví z dřívějších cyklů**: Vlk (je-li mrtvý z cyklu 1),
zabitý dědic z cyklu 2, oběť z cyklu 4. Přicházejí jako duchové s nevyřízenou věcí (pravidlo existuje).
Mechaniky: Ozvěny jako vzpomínky mrtvých, Šepoty mezi živými a mrtvými. Kombinace: **tajemství přenášená mezi
pohádkami** — jen duch zná pravdu o své smrti a jen Šepot ji donese živým.
**Nese dál:** kdo se vrátil, kdo odešel navždy. Postavy, které viděly víc smrtí, začínají být vědomé (vrstva 2).

### Cyklus 7 · Ďábel — pokušení, smlouvy a svobodná vůle
Pohádky (4): **Nabídka** · **Drobné písmo** · **Peklo zamrzá** · **Svobodná vůle**.
Obsazení: Lucifer, Lilith, Gabriel, a **dlužníci z dřívějších cyklů** (uchvatitel z cyklu 2, žárlivec z cyklu 4,
prokletý z cyklu 5).
Mechaniky: smlouvy a klauzule (existují). Nové je téma: Lucifer nabízí *Brkovi* smlouvu — dopiš kteroukoli
pohádku znovu bez větvení, za cenu duše postavy. Kombinace: **řešení jen v určité větvi** — přelstít ďábla lze jen
s postavou, která ve své větvi nikdy nevynesla pomluvu.
**Nese dál:** prodané duše do cyklu 10. Postoj postav k Brku (vrstva 3) se tu poprvé projeví na pravidlech.

### Cyklus 8 · Čas — minulost, budoucnost a paradox
Pohádky (4): **Hodinář** · **Den, který se opakuje** · **Paradox** · **Křižovatka**.
Obsazení: Chronos, Echo, Narrator (poprvé jako postava na scéně, mlčenlivá), Karkulka nebo Lovec podle cyklu 1.
Mechaniky: přetočení času (existuje) proti větvím osudu. Rozdíl: v čase postava *uvnitř* příběhu vymaže dění,
ale zapamatuje si ho (`remembers`). Větev mění kánon, ale postavy si pamatují obojí. Kombinace: Sen + přetočení
+ Šepot vzpomínky z vymazané časové linie. To je nejsložitější kombinovaná hádanka kampaně.
**Nese dál:** vědomé postavy (pamatují si dvě linie). Chronos ví, kdo je Brk.

### Cyklus 9 · Zapomenutí — ztráta vzpomínek a vlastní identity
Pohádky (3): **Prázdná stránka** · **Archiv** · **Bezejmenná**.
Obsazení: **Zapomenutá** (postava bez tváře), **Archivářka**, Echo, Eleanor, vědomé postavy z cyklu 8.
Mechaniky: **nové pravidlo** „vymazání" (kletba, která maže vybrané vzpomínky; spadá pod kletby, ne nová
mechanika). Hádanky se řeší **obráceně**: hráč nesmí postavám dovolit zapomenout. Šepoty a Ozvěny tu fungují jako
kotvy paměti. Kombinace: zrcadlový střep z cyklu 3 + Šepot vlastní vzpomínky Zapomenuté.
**Nese dál:** pravdu o Vypravěči (Zapomenutá je jeho minulé já). Rozhoduje, kdo ji zná při vstupu do cyklu 10.

### Cyklus 10 · Vypravěč — odhalení podstaty grimoáru
Pohádky (4): **Okraj stránky** · **Skriptorium** · **Soud postav** · **Poslední stránka**.
Obsazení: Narrator, všechny vědomé postavy, **Autor** (Vypravěč, jak ho vidí ostatní), postavy podle kánonu.
Mechaniky: všechny. V **Soudu postav** rozhodují postavy z celé kampaně podle důvěry k Brku (vrstva 3):
spojenci, vzbouřenci a lhostejní. Poslední stránka se skládá jen z postav, které hráč do konce kampaně „donesl".

---

## 5. Zakončení celé kampaně

Konec kampaně určuje kombinace tří veličin, které hráč po celou dobu nevědomky utváří:
**důvěra postav k Brku** (vrstva 3), **počet vědomých postav** (vrstva 2) a **kánon klíčových rozhodnutí**
(Karkulka v cyklu 1, vládce v cyklu 2, prodané duše v cyklu 7, Zapomenutá v cyklu 9).

| Konec | Podmínka (zjednodušeně) | Smysl |
|---|---|---|
| **Otevřená kniha** (Světlý) | Většina vědomých postav Brku věří a Zapomenutá zná svůj příběh. | Vypravěč si vzpomene. Kniha se otevře a postavy si dál píšou samy. Brk se stává jednou z nich. |
| **Spálený grimoár** (Hořký) | Vědomé postavy Brku nevěří (příliš Zkroucených konců a pomluv). | Postavy se vzbouří a knihu spálí. Jsou svobodné, ale Brk a s ním všechny vzpomínky zmizí. |
| **Nový vypravěč** (Zkroucený) | Brk přijal Luciferovu smlouvu (cyklus 7) nebo nechal Zapomenutou zapomenout. | Brk dopíše poslední stránku sám a stane se novým Vypravěčem. Prokletí se opakuje s novou knihou. |
| **Věčná pohádka** (Zkroucený) | Všechny cykly skončily Světle, ale žádná postava není vědomá. | Šťastné konce navždy. Postavy nevědí, že jsou zamčené. Krásné a strašné zároveň. |
| **Karkulčina stránka** (skrytý) | Karkulka je vědomá, věří Brku a její tajemství z cyklu 1 přežilo celou kampaň. | Poslední stránku napíše postava z první pohádky. Brk ji poprvé jen čte. |

Žádný konec není označen za správný. Mapa kánonů ukazuje, kterými rozhodnutími se k jakému konci dojde, a to
až po jeho dosažení, aby se kampaň nehrála podle návodu.

---

## 6. Návaznosti mezi cykly (souhrn)

```
Vlk ──Lovec (šelma/smířený)──► Koruna ──vládce──► Zrcadlo ──zaměněná identita──► … ► Vypravěč
 │                                │                                                    ▲
 ├─Karkulčino tajemství ──────────┼──────────────► Růže ───────────────────────────────┤
 ├─mrtvý Vlk ──────────────────────────────────────────────► Smrt (duch) ───────────────┤
 └─pověst vesnice                 └─dlužník koruny ─────────► Ďábel ── prodané duše ────┤
                         Čas ── vědomé postavy ──► Zapomenutí ── pravda o Vypravěči ───┘
```

Technicky jde o **mezicyklové Ozvěny**: `EchoSpec` se rozšíří o zdroj z libovolné dřívější pohádky (nejen z
předchozí) a o výběr postav a poznámek. Jde o rozšíření existujícího mechanismu, ne o novou mechaniku. Audit musí
pro každý cyklus ověřit všechny relevantní kombinace kanonických vstupů. Počet stavů roste, proto se z dřívějších
cyklů přenáší jen vybrané minimum (2–4 klíčové stavy na cyklus).

---

## 7. Odhad potřebných assetů (celá kampaň)

Formát se nemění (viz `docs/graphics/RASTER_PIPELINE.md`): postava = model sheet + body parts (rig 1024×1536)
+ obličejový list 4×3 (12 emocí) + případně zadní vlasy; scéna = 1024×1536 na výšku ve 2 vrstvách (pozadí + popředí), import do WebP; chroma #FF00FF. Jednotný produkční balík: `docs/graphics/production/TwistedTales_Grimoire_ArtProductionPackage.zip`.
Podrobný seznam je v `docs/graphics/PRODUCTION_MANIFEST.md`.

| Kategorie | Počet | Poznámka |
|---|---|---|
| Existující postavy použitelné v kampani | 33 | 30 klasických + Karkulka, Vlk, Lovec. Rastr chybí u všech kromě referenčních S05. |
| Nové postavy | 6 | Šašek, Kmotra, Převozník, Zapomenutá, Archivářka, Autor |
| Varianty postav (stav z kánonu) | 4 | Lovec-šelma, Karkulka dospělá, Vlk-duch, Zapomenutá s tváří |
| Nová prostředí | 9 (+2 hotové specifikace) | trnové bludiště, věž s vřetenem, řeka zapomnění, archiv, prázdná stránka, okraj stránky, skriptorium, korunní krypta, soudní síň postav (+ hluboký les, chaloupka) |
| Karty Šepotů a Pomluv | 2 rámy + 6 ikon typů | jednotný rám a ikona typu události, text je dynamický |
| Snové efekty | 4 | přechod do snu, snová vinětace, probuzení, noční můra |
| Vizuál větví a Ozvěn | 5 | zlatá nit, jizva ozvěny, rozdvojení větve, mapa kánonů (pozadí + uzly) |
| Animace grimoáru | 8 | otevření, listování, pečeť konce ×3, prasknutí pečeti (nová větev), kapka inkoustu, zavření knihy |
| Hudba | 10 + 3 | téma pro každý cyklus + titul, mapa kánonů, finále |
| Ikony konců kampaně | 5 | pro Kroniku |

---

## 8. Plán po playtestu (bez závazku)
1. Vyhodnotit playtest cyklu Vlk (kritéria z návrhu: FTUE, první konec do 90 s, samovolné použití Šepotu a Snu
   ≥ 60 %, jiný než první konec ≥ 40 %, srozumitelnost ≥ 75 %).
2. Podle výsledků upravit obtížnost tří nejslabších konců a znění tutoriálu.
3. Teprve potom implementovat mezicyklové Ozvěny a cyklus 2 (Koruna), s auditem pravidla „každý konec ≥ 2 mechaniky".
