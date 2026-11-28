# F1 Predictor

Statický prototyp tipovací aplikace na pódium Grand Prix (ETE32E – Internetové technologie, client side, ČZU PEF).

Uživatel vybere závod, tipne první tři jezdce a tip uloží. U vyhodnocených závodů se tip obodují: 3 body za přesné místo, 1 bod za jezdce v TOP 3 na jiném místě, 0 bodů mimo TOP 3 (max. 9 bodů za závod).

## Spuštění

Stačí otevřít `index.html` v prohlížeči. Nic se neinstaluje, celá aplikace je jeden soubor (HTML, CSS a JavaScript bez knihoven).

## Stránky

| Adresa | Obsah |
| --- | --- |
| `#zavody` | Přehled 24 GP, varianta A (karty) nebo B (seznam) |
| `#tip-<id>` | Formulář tipu, např. `#tip-italie` |
| `#moje-tipy` | Uložené tipy, body a součet |
| `#pravidla` | Bodování a ukládání dat |
| `#ab-test` | Přepnutí varianty a měřený úkol pro A/B test |

## Data

- Závody, jezdci, týmy a výsledky jsou ukázková data na začátku skriptu (`TEAMS`, `DRIVERS`, `RACES`, `RESULTS`). Jezdci a týmy jsou smyšlení.
- Tipy, přidělená A/B varianta a výsledky testu se ukládají do `localStorage` (klíče `f1p.*`), tedy jen v daném prohlížeči.

## A/B test

Varianta se přidělí náhodně při první návštěvě a uloží se. Na stránce `#ab-test` spustí účastník úkol „Najdi GP Itálie, vyber tři určené jezdce a ulož tip“. Aplikace změří čas od zobrazení stránky Závody do úspěšného uložení (`Date.now()`), počet pokusů o odeslání a chybnou volbu GP. Výsledek jde zkopírovat do sdíleného formuláře.
