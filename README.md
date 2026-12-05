# F1 Predictor

Statický prototyp tipovací aplikace na pódium Grand Prix (ETE32E – Internetové technologie, client side, ČZU PEF).

Uživatel vybere závod, tipne první tři jezdce a tip uloží. U vyhodnocených závodů se tip oboduje: 3 body za přesné místo, 1 bod za jezdce v TOP 3 na jiném místě, 0 bodů mimo TOP 3 (max. 9 bodů za závod).

## Spuštění

Stačí otevřít `index.html` v prohlížeči. Nic se neinstaluje a nepoužívají se žádné knihovny.

## Struktura

| Soubor | Obsah |
| --- | --- |
| `index.html` | Sémantická kostra stránky (`header`, `nav`, `main`, `footer`), SEO a Open Graph meta |
| `css/style.css` | Vzhled, světlý a tmavý režim, responzivita (mobil do 720 px) |
| `js/data.js` | Ukázková data: týmy, jezdci, 24 závodů, výsledky, úkol A/B testu |
| `js/app.js` | Logika: směrování přes `#hash`, vykreslení stránek, validace, bodování, localStorage, A/B test |
| `favicon.svg` | Ikona webu (SVG, tedy XML dokument) |
| `sitemap.xml`, `robots.txt` | Mapa webu podle sitemaps.org a pokyny pro vyhledávače; adresa počítá s GitHub Pages |

## Stránky

| Adresa | Obsah |
| --- | --- |
| `#zavody` | Přehled 24 GP, varianta A (karty) nebo B (seznam) |
| `#tip-<id>` | Formulář tipu, např. `#tip-italie` |
| `#moje-tipy` | Uložené tipy, body a součet |
| `#pravidla` | Bodování a ukládání dat |
| `#ab-test` | Přepnutí varianty a měřený úkol pro A/B test |

## Data (studie kap. 6)

| Entita | Položky | Zdroj |
| --- | --- | --- |
| Závod | `id`, `name`, `round`, `status` (`pripraveno` / `vyhodnoceno`) | `js/data.js` |
| Jezdec | `id`, `name` (+ `code`, `no`, `team` pro zobrazení) | `js/data.js` |
| Výsledek | `raceId`, `p1`, `p2`, `p3` | `js/data.js` |
| Tip | `raceId`, `p1`, `p2`, `p3`, `updatedAt` | `localStorage` (`f1p.tips`) |

Jezdci a týmy jsou smyšlení a kalendář není oficiální. V `localStorage` se dále ukládá přidělená varianta (`f1p.variant`) a výsledky A/B testu (`f1p.abRuns`), vše jen v daném prohlížeči.

## A/B test

Varianta A zobrazuje závody jako mřížku karet, varianta B jako řádkový seznam. Přidělí se náhodně při první návštěvě a uloží se. Konkrétní verzi vynutí odkaz s `#varianta-a` nebo `#varianta-b` na konci adresy, tým ji může přepnout i na stránce `#ab-test`. Na stránce `#ab-test` spustí účastník úkol „Najdi GP Itálie, vyber tři určené jezdce a ulož tip“. Aplikace změří čas od zobrazení stránky Závody do úspěšného uložení (`Date.now()`), úspěšnost (správní jezdci), počet pokusů o odeslání a chybnou volbu GP. Účastník pak ohodnotí jednoduchost 1–5 a může připsat poznámku. Výsledek jde zkopírovat do sdíleného formuláře; stránka `#ab-test` ukazuje souhrn obou variant (medián času, úspěšnost, průměrné hodnocení) a umí všechny výsledky zkopírovat jako tabulku.

## Standardy a přístupnost

- **HTML:** validní HTML5 (Nu HTML Checker, stejný jako validator.w3.org: 0 chyb, 0 varování) ve zdroji i ve vykreslených stránkách. Zápis je zároveň správně strukturované (well-formed) XML: uzavřené prázdné elementy, hodnoty atributů v uvozovkách, žádné zkrácené atributy, `&amp;` v adresách, `xmlns` a `xml:lang`. Validátor k uzavřeným prázdným elementům vypíše jen informativní poznámku.
- **CSS a SVG:** validní; vzhled je celý v `css/style.css`, v HTML zůstává jen barva týmu jako CSS proměnná.
- **XML:** `sitemap.xml` a `favicon.svg` projdou kontrolou `xmllint`.
- **Textové alternativy:** web nemá obsahové obrázky. Ikony jsou dekorativní (`aria-hidden`), tlačítka jen s ikonou mají textový název (`aria-label`) a stav závodu ani body nejsou sděleny jen barvou.
- **WCAG 2.2 AA:** automatická kontrola axe-core bez nálezů ve všech stavech (světlý i tmavý režim, desktop i mobil). Kontrast textu je nejméně 4,5 : 1, vše jde ovládat klávesnicí s viditelným zaměřením, chyby formuláře jsou sdělené textem, tabulky mají popisek a záhlaví, nadpisy jdou po úrovních a obsah se nerozpadá při šířce 320 px ani při 200% zvětšení.
