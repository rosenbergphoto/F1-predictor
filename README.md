# F1 Predictor

Prototyp webové aplikace pro tipování pódia Grand Prix. Studentský projekt do předmětu Internetové technologie – client side (ETE32E) na ČZU PEF.

Web: https://rosenbergphoto.github.io/F1-predictor/

Uživatel si vybere závod, tipne první tři jezdce a tip uloží. U vyhodnocených závodů dostane body: 3 za jezdce na přesném místě, 1 za jezdce, který skončil v TOP 3 na jiném místě, a 0 za jezdce mimo TOP 3. Za jeden závod jde získat nejvýš 9 bodů.

## Spuštění

Web běží na adrese uvedené výše. Lokálně stačí otevřít `index.html` v prohlížeči. Nic se neinstaluje a web nepoužívá žádné knihovny, jen písma z Google Fonts.

## Struktura

| Soubor | Obsah |
| --- | --- |
| `index.html` | Kostra stránky (`header`, `nav`, `main`, `footer`) a meta značky pro vyhledávače a sdílení |
| `css/style.css` | Vzhled, světlý a tmavý režim, zobrazení na mobilu (do 720 px) |
| `js/data.js` | Ukázková data: jezdci, 24 závodů, výsledky a zadání úkolu pro A/B test |
| `js/app.js` | Přepínání stránek přes `#hash`, vykreslení obsahu, kontrola formuláře, bodování, ukládání do `localStorage` a A/B test |
| `favicon.svg` | Ikona webu |
| `sitemap.xml`, `robots.txt` | Mapa webu a pokyny pro vyhledávače |

## Stránky

| Adresa | Obsah |
| --- | --- |
| `#zavody` | Přehled 24 závodů jako karty (varianta A) nebo seznam (varianta B) |
| `#tip-<id>` | Formulář tipu, např. `#tip-italie` |
| `#moje-tipy` | Uložené tipy, body a součet |
| `#pravidla` | Bodování a ukládání dat |
| `#ab-test` | Přepnutí varianty a úkol s měřením času |

## Data

Datový model odpovídá kapitole 6 studie.

| Entita | Položky | Kde je uložená |
| --- | --- | --- |
| Závod | `id`, `name`, `round`, `status` (`pripraveno` / `vyhodnoceno`) | `js/data.js` |
| Jezdec | `id`, `name` | `js/data.js` |
| Výsledek | `raceId`, `p1`, `p2`, `p3` | `js/data.js` |
| Tip | `raceId`, `p1`, `p2`, `p3`, `updatedAt` | `localStorage` (`f1p.tips`) |

Jezdci odpovídají startovnímu poli sezóny 2026 (22 jezdců). Výsledky a kalendář jsou ukázkové, ne oficiální. V `localStorage` je kromě tipů uložená i přidělená varianta (`f1p.variant`) a výsledky A/B testu (`f1p.abRuns`). Všechno zůstává jen v prohlížeči uživatele.

## A/B test

Test porovnává dvě podoby výběru závodu: variantu A (mřížka karet) a variantu B (řádkový seznam). Formulář, data i texty jsou v obou stejné.

Varianta se přidělí náhodně při první návštěvě a uloží se do prohlížeče. Konkrétní variantu otevře odkaz s `#varianta-a` nebo `#varianta-b` na konci adresy, přepnout ji jde i na stránce `#ab-test`.

Úkol pro účastníka zní: „Najdi GP Itálie, vyber tři určené jezdce a ulož tip.“ Spouští se na stránce `#ab-test` a aplikace při něm zaznamená:

- čas od zobrazení stránky Závody do úspěšného uložení tipu,
- jestli účastník vybral správné jezdce,
- počet pokusů o odeslání formuláře,
- kolikrát vybral jiný závod než GP Itálie.

Po dokončení účastník ohodnotí jednoduchost na stupnici 1–5 a může připsat poznámku. Výsledek si zkopíruje do sdíleného formuláře. Stránka `#ab-test` ukazuje souhrn obou variant (medián času, úspěšnost a průměrné hodnocení) a výsledky umí zkopírovat jako tabulku.

## Standardy a přístupnost

HTML je validní HTML5. Ověřeno nástrojem Nu HTML Checker, který používá i validator.w3.org. Zápis je zároveň správně strukturované XML: prázdné elementy jsou uzavřené, atributy mají hodnoty v uvozovkách a dokument má `xmlns` a `xml:lang`. Validátor kvůli tomu vypisuje informativní poznámku o lomítku u prázdných elementů, chybu ani varování nehlásí.

CSS i `favicon.svg` jsou validní. Vzhled je celý v `css/style.css`, v HTML nejsou žádné vložené styly. Soubory `sitemap.xml` a `favicon.svg` projdou kontrolou `xmllint`.

Web nemá obsahové obrázky, takže nepotřebuje alternativní texty. Ikony jsou jen ozdobné a mají `aria-hidden`. Tlačítka, která obsahují jen ikonu, mají název v `aria-label`. Stav závodu i body jsou vždy napsané textem, ne jen odlišené barvou.

Automatická kontrola nástrojem axe-core podle WCAG 2.2 AA nenašla žádnou chybu ve světlém ani tmavém režimu, na počítači ani na mobilu. Zkontrolováno bylo i toto:

- kontrast textu je aspoň 4,5 : 1,
- všechno jde ovládat klávesnicí a zaměřený prvek je vidět,
- chyby ve formuláři jsou napsané textem,
- tabulky mají popisek a záhlaví, nadpisy jdou po úrovních,
- stránka se nerozpadne při šířce 320 px ani při zvětšení na 200 %.
