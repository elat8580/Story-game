# Kontrola kvality — stabilizace Grimoáru osudu (2026-11-29)

Měřeno na produkčním buildu (`npm run build` + `vite preview`) skriptem `tests/e2e/qa.cjs` a dalšími e2e sadami.
Telefon = emulace Pixel 7 (dotyk), zpomalené připojení 1,6 Mb/s a 150 ms. Desktop = 1366×860.

## Výsledky
| Oblast | Výsledek | Stav |
|---|---|---|
| Rychlost načítání | 265 kB přenosu; telefon: první obsah za 0,64 s, menu za 1,7 s · desktop: menu za 0,16 s | ✓ |
| Velikost kódu | hlavní JS 515 kB (128 kB gzip), lokalizace 243 kB, React 142 kB; editor a vývojové nástroje jsou zvlášť | ✓ |
| Paměť (JS heap) | menu 4,9 MB · pohádka III se 4 panely 20–22 MB | ✓ |
| Odezva úpravy (CPU zpomalené 4×) | desktop: medián 157 ms, p95 193 ms · telefon: medián 196 ms, p95 266 ms (nová simulace celého příběhu po každé úpravě) | ✓ |
| Ukládání a obnovení | rozepsaná pohádka po reloadu stejná; větve a kánon přežijí reload; staré savy bez nových polí fungují (unit testy) | ✓ |
| PWA / offline | service worker převezme stránku; pohádka se otevře offline i s uloženým rozepsaným příběhem; manifest standalone | ✓ |
| Mobilní ovládání | celý prolog dotykem; dotykové cíle ≥ 40 px (záložky palety zvětšeny na 44 px); Stránka myslí jako zásuvka; bez vodorovného přetečení 320–2560 px | ✓ (opraveno) |
| Desktop | myš i klávesnice (Ctrl+Z/Y), drag & drop, tap-to-place; celý cyklus včetně větví (`grimoire.cjs`) | ✓ |
| Přístupnost (axe-core 4.10) | 0 závažných a kritických nálezů na 7 hlavních obrazovkách | ✓ (opraveno) |
| Čitelnost UI | dosažený konec se na telefonu zobrazí celý; snový přepínač méně zakrývá ilustraci | ✓ (opraveno) |
| Lokalizace CZ/EN | stejné klíče, žádné prázdné texty, stejné zástupné symboly (nový test); zbytek angličtiny v češtině: jen název hry | ✓ |
| Neřešitelné stavy | audit: všechny 3 konce dosažitelné ve všech 30 stavech kánonu (105 přehrávaných cest); žádný konec nevede do neřešitelné pohádky; reset tabule je vždy k dispozici | ✓ |
| Regrese 130 původních levelů | validátor (včetně hrubé kontroly par), všechna referenční řešení a protipříklady, e2e klasických režimů | ✓ |

## Opravené nedostatky
1. **Přístupnost:** portréty uvnitř tlačítek neměly textovou alternativu (teď `aria-hidden`, název nese tlačítko);
   panel byl „tlačítko“ obsahující další tlačítka (teď `group`); chyběl popisek textového pole ve formuláři;
   nízký kontrast textu ukazatele postupu a voleb ve formuláři zpětné vazby.
2. **Telefon:** záložky palety měly 36 px (teď 44 px); text dosaženého konce se ořezával; snový přepínač zakrýval obraz.
3. **Build na Vercelu:** ID buildu se bere z `VERCEL_GIT_COMMIT_SHA` (na Vercelu není garantovaný `git`); čistý build
   přesně toho, co Vercel nahraje (bez `tests/`, `art-source/`, produkčního balíku), prochází.
4. **Produkční balík:** validátor dodávek nově zná všechny soubory jednotného balíku (nové postavy, varianty, UI), takže
   je neodmítne jako „neznámé“. Dokumenty uváděly chybný formát scén; opraveno na schválený 1024×1536 ve 2 vrstvách.

## Známé zbývající body (ne chyby, k rozhodnutí)
- axe hlásí jen **střední** strukturální nálezy: chybí orientační oblast `main` a `h1` na některých obrazovkách.
  Úprava zasahuje do rozvržení všech obrazovek, proto je odložená.
- Manifest PWA má jedinou ikonu (SVG). Pro obchody s aplikacemi chybí PNG sada; čeká na finální grafiku.
- Skutečný Safari/iOS a Firefox nejsou v této sadě testované (jen Chromium). Doporučeno ověřit při playtestu.
- Hratelnost a obtížnost pro lidské hráče: technicky ověřeno, lidsky čeká na playtest (viz `GRIMOIRE_CAMPAIGN_DESIGN.md` §3).
