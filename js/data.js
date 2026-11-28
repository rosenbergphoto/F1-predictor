/*
 * F1 Predictor – ukázková data (zdroj: lokální JavaScript, viz studie kap. 6).
 *
 * Entity podle studie:
 *   Závod     { id, name, round, status }       + place, cc (pro zobrazení)
 *   Jezdec    { id, name }                      + code, no, team (pro zobrazení)
 *   Výsledek  { raceId, p1, p2, p3 }
 *   Tip       { raceId, p1, p2, p3, updatedAt } – ukládá se do localStorage (js/app.js)
 *
 * Data jsou demonstrační: jezdci a týmy jsou smyšlení, kalendář není oficiální.
 */
'use strict';

const F1_DATA = (() => {
  const teams = {
    vek: { name: 'Vektor Racing', color: '#2456E8' },
    lup: { name: 'Scuderia Lupa', color: '#C8102E' },
    nor: { name: 'Nordlicht GP', color: '#00A19B' },
    arr: { name: 'Arrowline', color: '#F28C00' },
    hal: { name: 'Halcyon Motorsport', color: '#2E8B3E' },
    cor: { name: 'Corsa Viola', color: '#7A4DE0' },
    kit: { name: 'Kite Racing', color: '#E0457B' },
    gra: { name: 'Granite F1 Team', color: '#6B7686' },
    sol: { name: 'Solstice', color: '#E5B800' },
    atl: { name: 'Atlas Engineering', color: '#0D3B8C' }
  };

  const drivers = [
    { id: 'bre', name: 'Lukas Brenner', code: 'BRE', no: 8, team: 'vek' },
    { id: 'alv', name: 'Mateo Álvarez', code: 'ALV', no: 19, team: 'vek' },
    { id: 'mor', name: 'Elio Moretti', code: 'MOR', no: 28, team: 'lup' },
    { id: 'har', name: 'Owen Hartley', code: 'HAR', no: 36, team: 'lup' },
    { id: 'lin', name: 'Jonas Lindqvist', code: 'LIN', no: 21, team: 'nor' },
    { id: 'cos', name: 'Rafael Costa', code: 'COS', no: 15, team: 'nor' },
    { id: 'mar', name: 'Théo Marchand', code: 'MAR', no: 6, team: 'arr' },
    { id: 'doh', name: 'Liam Doherty', code: 'DOH', no: 39, team: 'arr' },
    { id: 'ara', name: 'Kenji Arai', code: 'ARA', no: 25, team: 'hal' },
    { id: 'whi', name: 'Noah Whitfield', code: 'WHI', no: 42, team: 'hal' },
    { id: 'kov', name: 'Adam Kovář', code: 'KOV', no: 17, team: 'cor' },
    { id: 'bau', name: 'Felix Bauer', code: 'BAU', no: 32, team: 'cor' },
    { id: 'nav', name: 'Diego Navarro', code: 'NAV', no: 29, team: 'kit' },
    { id: 'vis', name: 'Sander Visser', code: 'VIS', no: 46, team: 'kit' },
    { id: 'rei', name: 'Callum Reid', code: 'REI', no: 3, team: 'gra' },
    { id: 'saa', name: 'Mikael Saari', code: 'SAA', no: 58, team: 'gra' },
    { id: 'hay', name: 'Yuto Hayashi', code: 'HAY', no: 24, team: 'sol' },
    { id: 'iba', name: 'Nicolás Ibarra', code: 'IBA', no: 50, team: 'sol' },
    { id: 'wro', name: 'Tomasz Wrona', code: 'WRO', no: 13, team: 'atl' },
    { id: 'lau', name: 'Henri Laurent', code: 'LAU', no: 71, team: 'atl' }
  ];

  /* Kompletní ukázková sezóna (24 GP) – stejné pořadí pro obě varianty A/B testu */
  const races = [
    { id: 'bahrajn', name: 'GP Bahrajnu', round: 1, status: 'vyhodnoceno', place: 'Sakhir', cc: 'BHR' },
    { id: 'saudska-arabie', name: 'GP Saúdské Arábie', round: 2, status: 'vyhodnoceno', place: 'Džidda', cc: 'KSA' },
    { id: 'australie', name: 'GP Austrálie', round: 3, status: 'vyhodnoceno', place: 'Melbourne', cc: 'AUS' },
    { id: 'japonsko', name: 'GP Japonska', round: 4, status: 'vyhodnoceno', place: 'Suzuka', cc: 'JPN' },
    { id: 'cina', name: 'GP Číny', round: 5, status: 'vyhodnoceno', place: 'Šanghaj', cc: 'CHN' },
    { id: 'miami', name: 'GP Miami', round: 6, status: 'vyhodnoceno', place: 'Miami', cc: 'USA' },
    { id: 'emilia-romagna', name: 'GP Emilia-Romagna', round: 7, status: 'vyhodnoceno', place: 'Imola', cc: 'ITA' },
    { id: 'monako', name: 'GP Monaka', round: 8, status: 'vyhodnoceno', place: 'Monte Carlo', cc: 'MON' },
    { id: 'kanada', name: 'GP Kanady', round: 9, status: 'vyhodnoceno', place: 'Montréal', cc: 'CAN' },
    { id: 'spanelsko', name: 'GP Španělska', round: 10, status: 'vyhodnoceno', place: 'Barcelona', cc: 'ESP' },
    { id: 'rakousko', name: 'GP Rakouska', round: 11, status: 'pripraveno', place: 'Spielberg', cc: 'AUT' },
    { id: 'britanie', name: 'GP Británie', round: 12, status: 'pripraveno', place: 'Silverstone', cc: 'GBR' },
    { id: 'madarsko', name: 'GP Maďarska', round: 13, status: 'pripraveno', place: 'Budapešť', cc: 'HUN' },
    { id: 'belgie', name: 'GP Belgie', round: 14, status: 'pripraveno', place: 'Spa-Francorchamps', cc: 'BEL' },
    { id: 'nizozemsko', name: 'GP Nizozemska', round: 15, status: 'pripraveno', place: 'Zandvoort', cc: 'NED' },
    { id: 'italie', name: 'GP Itálie', round: 16, status: 'pripraveno', place: 'Monza', cc: 'ITA' },
    { id: 'azerbajdzan', name: 'GP Ázerbájdžánu', round: 17, status: 'pripraveno', place: 'Baku', cc: 'AZE' },
    { id: 'singapur', name: 'GP Singapuru', round: 18, status: 'pripraveno', place: 'Marina Bay', cc: 'SGP' },
    { id: 'usa', name: 'GP USA', round: 19, status: 'pripraveno', place: 'Austin', cc: 'USA' },
    { id: 'mexiko', name: 'GP Mexika', round: 20, status: 'pripraveno', place: 'Ciudad de México', cc: 'MEX' },
    { id: 'sao-paulo', name: 'GP São Paula', round: 21, status: 'pripraveno', place: 'Interlagos', cc: 'BRA' },
    { id: 'las-vegas', name: 'GP Las Vegas', round: 22, status: 'pripraveno', place: 'Las Vegas', cc: 'USA' },
    { id: 'katar', name: 'GP Kataru', round: 23, status: 'pripraveno', place: 'Lusail', cc: 'QAT' },
    { id: 'abu-zabi', name: 'GP Abú Zabí', round: 24, status: 'pripraveno', place: 'Yas Marina', cc: 'UAE' }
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

  return Object.freeze({ teams, drivers, races, results, demoTips, abTask });
})();
