/*
 * F1 Predictor – ukázková data (zdroj: lokální JavaScript, viz studie kap. 6).
 *
 * Entity podle studie:
 *   Závod     { id, name, round, status }
 *   Jezdec    { id, name }
 *   Výsledek  { raceId, p1, p2, p3 }
 *   Tip       { raceId, p1, p2, p3, updatedAt } – ukládá se do localStorage (js/app.js)
 *
 * Data jsou demonstrační: jezdci jsou smyšlení, kalendář není oficiální.
 */
'use strict';

const F1_DATA = (() => {
  const drivers = [
    { id: 'bre', name: 'Lukas Brenner' },
    { id: 'alv', name: 'Mateo Álvarez' },
    { id: 'mor', name: 'Elio Moretti' },
    { id: 'har', name: 'Owen Hartley' },
    { id: 'lin', name: 'Jonas Lindqvist' },
    { id: 'cos', name: 'Rafael Costa' },
    { id: 'mar', name: 'Théo Marchand' },
    { id: 'doh', name: 'Liam Doherty' },
    { id: 'ara', name: 'Kenji Arai' },
    { id: 'whi', name: 'Noah Whitfield' },
    { id: 'kov', name: 'Adam Kovář' },
    { id: 'bau', name: 'Felix Bauer' },
    { id: 'nav', name: 'Diego Navarro' },
    { id: 'vis', name: 'Sander Visser' },
    { id: 'rei', name: 'Callum Reid' },
    { id: 'saa', name: 'Mikael Saari' },
    { id: 'hay', name: 'Yuto Hayashi' },
    { id: 'iba', name: 'Nicolás Ibarra' },
    { id: 'wro', name: 'Tomasz Wrona' },
    { id: 'lau', name: 'Henri Laurent' }
  ];

  /* Kompletní ukázková sezóna (24 GP) – stejné pořadí pro obě varianty A/B testu */
  const races = [
    { id: 'bahrajn', name: 'GP Bahrajnu', round: 1, status: 'vyhodnoceno' },
    { id: 'saudska-arabie', name: 'GP Saúdské Arábie', round: 2, status: 'vyhodnoceno' },
    { id: 'australie', name: 'GP Austrálie', round: 3, status: 'vyhodnoceno' },
    { id: 'japonsko', name: 'GP Japonska', round: 4, status: 'vyhodnoceno' },
    { id: 'cina', name: 'GP Číny', round: 5, status: 'vyhodnoceno' },
    { id: 'miami', name: 'GP Miami', round: 6, status: 'vyhodnoceno' },
    { id: 'emilia-romagna', name: 'GP Emilia-Romagna', round: 7, status: 'vyhodnoceno' },
    { id: 'monako', name: 'GP Monaka', round: 8, status: 'vyhodnoceno' },
    { id: 'kanada', name: 'GP Kanady', round: 9, status: 'vyhodnoceno' },
    { id: 'spanelsko', name: 'GP Španělska', round: 10, status: 'vyhodnoceno' },
    { id: 'rakousko', name: 'GP Rakouska', round: 11, status: 'pripraveno' },
    { id: 'britanie', name: 'GP Británie', round: 12, status: 'pripraveno' },
    { id: 'madarsko', name: 'GP Maďarska', round: 13, status: 'pripraveno' },
    { id: 'belgie', name: 'GP Belgie', round: 14, status: 'pripraveno' },
    { id: 'nizozemsko', name: 'GP Nizozemska', round: 15, status: 'pripraveno' },
    { id: 'italie', name: 'GP Itálie', round: 16, status: 'pripraveno' },
    { id: 'azerbajdzan', name: 'GP Ázerbájdžánu', round: 17, status: 'pripraveno' },
    { id: 'singapur', name: 'GP Singapuru', round: 18, status: 'pripraveno' },
    { id: 'usa', name: 'GP USA', round: 19, status: 'pripraveno' },
    { id: 'mexiko', name: 'GP Mexika', round: 20, status: 'pripraveno' },
    { id: 'sao-paulo', name: 'GP São Paula', round: 21, status: 'pripraveno' },
    { id: 'las-vegas', name: 'GP Las Vegas', round: 22, status: 'pripraveno' },
    { id: 'katar', name: 'GP Kataru', round: 23, status: 'pripraveno' },
    { id: 'abu-zabi', name: 'GP Abú Zabí', round: 24, status: 'pripraveno' }
  ];

  /* Výsledky (TOP 3) – jen u závodů se stavem „vyhodnoceno“ */
  const results = [
    { raceId: 'bahrajn', p1: 'bre', p2: 'mor', p3: 'lin' },
    { raceId: 'saudska-arabie', p1: 'mor', p2: 'bre', p3: 'har' },
    { raceId: 'australie', p1: 'lin', p2: 'whi', p3: 'bre' },
    { raceId: 'japonsko', p1: 'ara', p2: 'bre', p3: 'mor' },
    { raceId: 'cina', p1: 'bre', p2: 'cos', p3: 'alv' },
    { raceId: 'miami', p1: 'har', p2: 'mor', p3: 'lin' },
    { raceId: 'emilia-romagna', p1: 'mor', p2: 'har', p3: 'bre' },
    { raceId: 'monako', p1: 'lin', p2: 'bre', p3: 'kov' },
    { raceId: 'kanada', p1: 'bre', p2: 'lin', p3: 'mar' },
    { raceId: 'spanelsko', p1: 'alv', p2: 'bre', p3: 'mor' }
  ];

  /* Ukázkové tipy pro prázdný stav „Moje tipy“ (načtou se jen na vyžádání) */
  const demoTips = [
    { raceId: 'japonsko', p1: 'ara', p2: 'bre', p3: 'mor' },
    { raceId: 'monako', p1: 'bre', p2: 'lin', p3: 'kov' },
    { raceId: 'kanada', p1: 'bre', p2: 'har', p3: 'lin' },
    { raceId: 'rakousko', p1: 'bre', p2: 'lin', p3: 'alv' },
    { raceId: 'italie', p1: 'mor', p2: 'bre', p3: 'har' }
  ];

  /* A/B test (studie kap. 12): „Najdi GP Itálie, vyber tři určené jezdce a ulož tip.“ */
  const abTask = { raceId: 'italie', picks: ['mor', 'lin', 'ara'] };

  return Object.freeze({ drivers, races, results, demoTips, abTask });
})();
