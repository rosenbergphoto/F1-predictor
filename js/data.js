/*
 * F1 Predictor – ukázková data (zdroj: lokální JavaScript, viz studie kap. 6).
 *
 * Entity podle studie:
 *   Závod     { id, name, round, status }
 *   Jezdec    { id, name }
 *   Výsledek  { raceId, p1, p2, p3 }
 *   Tip       { raceId, p1, p2, p3, updatedAt } – ukládá se do localStorage (js/app.js)
 *
 * Jezdci odpovídají startovnímu poli sezóny 2026. Výsledky a kalendář jsou ukázkové.
 */
'use strict';

const F1_DATA = (() => {
  /* Startovní pole sezóny 2026: 11 týmů, 22 jezdců (v pořadí po týmech) */
  const drivers = [
    { id: 'nor', name: 'Lando Norris' },
    { id: 'pia', name: 'Oscar Piastri' },
    { id: 'lec', name: 'Charles Leclerc' },
    { id: 'ham', name: 'Lewis Hamilton' },
    { id: 'rus', name: 'George Russell' },
    { id: 'ant', name: 'Kimi Antonelli' },
    { id: 'ver', name: 'Max Verstappen' },
    { id: 'had', name: 'Isack Hadjar' },
    { id: 'law', name: 'Liam Lawson' },
    { id: 'lin', name: 'Arvid Lindblad' },
    { id: 'alo', name: 'Fernando Alonso' },
    { id: 'str', name: 'Lance Stroll' },
    { id: 'alb', name: 'Alexander Albon' },
    { id: 'sai', name: 'Carlos Sainz' },
    { id: 'gas', name: 'Pierre Gasly' },
    { id: 'col', name: 'Franco Colapinto' },
    { id: 'oco', name: 'Esteban Ocon' },
    { id: 'bea', name: 'Oliver Bearman' },
    { id: 'hul', name: 'Nico Hülkenberg' },
    { id: 'bor', name: 'Gabriel Bortoleto' },
    { id: 'per', name: 'Sergio Pérez' },
    { id: 'bot', name: 'Valtteri Bottas' }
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
    { raceId: 'bahrajn', p1: 'nor', p2: 'ver', p3: 'pia' },
    { raceId: 'saudska-arabie', p1: 'ver', p2: 'nor', p3: 'rus' },
    { raceId: 'australie', p1: 'pia', p2: 'ham', p3: 'nor' },
    { raceId: 'japonsko', p1: 'ant', p2: 'nor', p3: 'ver' },
    { raceId: 'cina', p1: 'nor', p2: 'sai', p3: 'lec' },
    { raceId: 'miami', p1: 'rus', p2: 'ver', p3: 'pia' },
    { raceId: 'emilia-romagna', p1: 'ver', p2: 'rus', p3: 'nor' },
    { raceId: 'monako', p1: 'pia', p2: 'nor', p3: 'alo' },
    { raceId: 'kanada', p1: 'nor', p2: 'pia', p3: 'had' },
    { raceId: 'spanelsko', p1: 'lec', p2: 'nor', p3: 'ver' }
  ];

  /* Ukázkové tipy pro prázdný stav „Moje tipy“ (načtou se jen na vyžádání) */
  const demoTips = [
    { raceId: 'japonsko', p1: 'ant', p2: 'nor', p3: 'ver' },
    { raceId: 'monako', p1: 'nor', p2: 'pia', p3: 'alo' },
    { raceId: 'kanada', p1: 'nor', p2: 'rus', p3: 'pia' },
    { raceId: 'rakousko', p1: 'nor', p2: 'pia', p3: 'lec' },
    { raceId: 'italie', p1: 'ver', p2: 'nor', p3: 'rus' }
  ];

  /* A/B test (studie kap. 12): „Najdi GP Itálie, vyber tři určené jezdce a ulož tip.“ */
  const abTask = { raceId: 'italie', picks: ['ver', 'pia', 'ant'] };

  return Object.freeze({ drivers, races, results, demoTips, abTask });
})();
