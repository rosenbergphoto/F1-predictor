(() => {
  'use strict';

  /* ---------- Data (js/data.js) ---------- */
  const TEAMS = F1_DATA.teams;
  const DRIVERS = F1_DATA.drivers;
  const RACES = F1_DATA.races;
  const DEMO_TIPS = F1_DATA.demoTips;
  const TASK = F1_DATA.abTask;
  /* raceId -> [p1, p2, p3] */
  const RESULTS = Object.fromEntries(F1_DATA.results.map(r => [r.raceId, [r.p1, r.p2, r.p3]]));

  const D = Object.fromEntries(DRIVERS.map(d => [d.id, d]));
  const R = Object.fromEntries(RACES.map(r => [r.id, r]));
  const DRIVERS_SORTED = DRIVERS.slice().sort((a, b) => surname(a).localeCompare(surname(b), 'cs'));
  function surname(d) { return d.name.split(' ').slice(-1)[0]; }

  /* ---------- Úložiště (localStorage s pojistkou) ---------- */
  const mem = {};
  const store = {
    get(k, fb) {
      try { const v = localStorage.getItem(k); if (v != null) return JSON.parse(v); } catch (e) { /* blokované úložiště */ }
      return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : fb;
    },
    set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* jen v paměti */ } },
    del(k) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) { /* nic */ } }
  };
  const K = { tips: 'f1p.tips', variant: 'f1p.variant', test: 'f1p.abTest', runs: 'f1p.abRuns' };

  let tips = store.get(K.tips, {});
  if (!tips || typeof tips !== 'object') tips = {};
  let variant = store.get(K.variant, null);
  if (variant !== 'A' && variant !== 'B') { variant = Math.random() < 0.5 ? 'A' : 'B'; store.set(K.variant, variant); }
  let test = store.get(K.test, null);
  let runs = store.get(K.runs, []);
  if (!Array.isArray(runs)) runs = [];

  const saveTips = () => store.set(K.tips, tips);
  const saveTest = () => (test ? store.set(K.test, test) : store.del(K.test));

  /* ---------- Pomocné funkce ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bodu = n => (n === 1 ? 'bod' : n >= 2 && n <= 4 ? 'body' : 'bodů');
  const pts = n => `${n} ${bodu(n)}`;
  const fmt1 = n => n.toLocaleString('cs-CZ', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const pad2 = n => String(n).padStart(2, '0');
  const isDone = r => r.status === 'vyhodnoceno' && Boolean(RESULTS[r.id]);
  const nextRace = () => RACES.find(r => !isDone(r));
  const fmtDate = iso => {
    const d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };
  const median = arr => {
    if (!arr.length) return null;
    const a = arr.slice().sort((x, y) => x - y), m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
  };

  function score(tip, raceId) {
    const race = R[raceId];
    if (!tip || !race || !isDone(race)) return null;
    const res = RESULTS[raceId];
    const per = [tip.p1, tip.p2, tip.p3].map((d, i) => (d === res[i] ? 3 : res.includes(d) ? 1 : 0));
    return { per, total: per.reduce((a, b) => a + b, 0) };
  }

  const ICON = {
    check: '<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    clock: '<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 4.5V8l2.4 1.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    back: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    lock: '<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
  };

  const statusPill = r => isDone(r)
    ? `<span class="pill pill-done">${ICON.check}Vyhodnoceno</span>`
    : `<span class="pill pill-ready">${ICON.clock}Připraveno</span>`;

  function tipPill(r) {
    const t = tips[r.id];
    if (!t) return '';
    const s = score(t, r.id);
    return s ? `<span class="pill pill-pts">${pts(s.total)}</span>` : '<span class="pill pill-tip">Tip uložen</span>';
  }

  function action(r) {
    const t = tips[r.id];
    if (!t) return { label: 'Vybrat závod', short: 'Vybrat', cls: 'btn-outline' };
    if (isDone(r)) return { label: 'Zobrazit body', short: 'Zobrazit', cls: 'btn-outline' };
    return { label: 'Upravit tip', short: 'Upravit', cls: 'btn-dark' };
  }

  const codes = t => [t.p1, t.p2, t.p3].map(id => (D[id] ? D[id].code : '—')).join(' · ');

  function drv(id, p) {
    const d = D[id];
    if (!d) return '<span class="muted">—</span>';
    const badge = p == null ? '' : ` <span class="pts pts-${p}" aria-hidden="true">${p ? '+' + p : '0'}</span><span class="sr-only">(${pts(p)})</span>`;
    return `<span class="drv" style="--team:${TEAMS[d.team].color}"><span class="drv-code">${d.code}</span><span class="drv-name">${esc(d.name)}</span>${badge}</span>`;
  }

  function chip(id) {
    const d = D[id];
    if (!d) return '<div class="chip empty"><span class="chip-bar"></span><span class="chip-code">???</span><span class="chip-name">Vyber jezdce</span><span class="chip-team">&nbsp;</span></div>';
    const t = TEAMS[d.team];
    return `<div class="chip" style="--team:${t.color}"><span class="chip-bar"></span><span class="chip-code">${d.code}</span><span class="chip-name">${esc(d.name)}</span><span class="chip-team">#${d.no} · ${esc(t.name)}</span></div>`;
  }

  function podium(ids) {
    const order = [2, 1, 3];
    return `<div class="podium">${order.map(pos => `<div class="step step-${pos}">${chip(ids[pos - 1])}<div class="block" aria-hidden="true">${pos}</div></div>`).join('')}</div>`;
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    $('#toast-text').textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3600);
  }

  /* ---------- Pohledy ---------- */
  function viewRaces() {
    const nx = nextRace();
    const doneCount = RACES.filter(isDone).length;
    const nxAct = nx ? action(nx) : null;
    const season = RACES.map(r => `<span class="${isDone(r) ? 'done' : r === nx ? 'next' : ''}"></span>`).join('');

    const list = variant === 'A' ? `
      <ul class="race-grid" aria-label="Seznam závodů">
        ${RACES.map(r => {
          const a = action(r), t = tips[r.id];
          return `<li class="race-card${t ? ' has-tip' : ''}">
            <div class="rc-top">
              <div class="rc-round"><span class="eyebrow">Kolo</span><b>${pad2(r.round)}</b></div>
              <span class="rc-cc" aria-hidden="true">${r.cc}</span>
            </div>
            <h3 class="rc-name">${esc(r.name)}</h3>
            <p class="rc-place">${esc(r.place)}</p>
            <div class="pills">${statusPill(r)}${tipPill(r)}</div>
            ${t ? `<p class="rc-tip">Tvůj tip: <b>${codes(t)}</b></p>` : '<span class="rc-spacer"></span>'}
            <a class="btn ${a.cls} btn-block" href="#tip-${r.id}">${a.label}<span class="sr-only">: ${esc(r.name)}</span></a>
          </li>`;
        }).join('')}
      </ul>` : `
      <div class="table-wrap">
        <table class="race-table">
          <caption class="sr-only">Seznam závodů</caption>
          <thead><tr><th scope="col" class="c-round">Kolo</th><th scope="col">Závod</th><th scope="col" class="c-status">Stav</th><th scope="col" class="c-tip">Tvůj tip</th><th scope="col" class="c-act">Výběr</th></tr></thead>
          <tbody>
            ${RACES.map(r => {
              const a = action(r), t = tips[r.id];
              return `<tr class="${t ? 'has-tip' : ''}">
                <td class="c-round">${pad2(r.round)}</td>
                <td><span class="r-name">${esc(r.name)}</span><span class="r-sub">${esc(r.place)}</span><span class="r-sub-sm">Kolo ${pad2(r.round)} · ${isDone(r) ? 'vyhodnoceno' : 'připraveno'}${t ? ' · tip uložen' : ''}</span></td>
                <td class="c-status">${statusPill(r)}</td>
                <td class="c-tip">${t ? `<span class="r-tip">${codes(t)}</span>` : '<span class="muted">—</span>'}</td>
                <td class="c-act"><a class="link-act" href="#tip-${r.id}">${a.short}<span class="sr-only">: ${esc(r.name)}</span></a></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;

    return `<div class="view">
      <section class="hero">
        <div class="hero-copy">
          <h1 tabindex="-1"><span class="h1-kicker">F1 Predictor – tipování závodů Formule 1</span>Tipni si pódium příští Grand Prix.</h1>
          <p class="lead">Vyber závod, zvol první tři jezdce a zjisti, kolik bodů získáš.</p>
        </div>
        <div class="hero-side">
          ${nx ? `<a class="next-race" href="#tip-${nx.id}">
            <span class="eyebrow">Příští závod · kolo ${pad2(nx.round)}</span>
            <strong>${esc(nx.name)}</strong>
            <span class="muted small">${esc(nx.place)}${tips[nx.id] ? ' · tip uložen' : ''}</span>
            <span class="btn btn-primary">${tips[nx.id] ? 'Upravit tip' : 'Tipnout pódium'}</span>
          </a>` : ''}
          <div class="season">
            <div class="season-bar" role="img" aria-label="Vyhodnoceno ${doneCount} z ${RACES.length} závodů">${season}</div>
            <div class="season-meta"><span>Ukázková sezóna</span><span>${doneCount} z ${RACES.length} závodů vyhodnoceno</span></div>
          </div>
        </div>
      </section>
      <section aria-labelledby="pick-h">
        <div class="section-head">
          <div class="section-title"><h2 id="pick-h">Vyber závod</h2><p class="muted">Kdo vyhraje Grand Prix a kdo dojede na pódiu? Vyber Velkou cenu a tipni si.</p></div>
          <p class="muted small">${RACES.length} Grand Prix · ukázková data, ne oficiální kalendář</p>
        </div>
        ${list}
      </section></div>`;
  }

  function viewTip(id) {
    const r = R[id];
    const t = tips[id];
    const done = isDone(r);
    const head = `
      <nav class="crumbs" aria-label="Drobečková navigace"><a href="#zavody">${ICON.back}Všechny závody</a></nav>
      <header class="tip-head">
        <p class="eyebrow">Kolo ${pad2(r.round)} · ${esc(r.place)} · ${r.cc}</p>
        <h1 tabindex="-1">Tvůj tip – ${esc(r.name)}</h1>
        <div class="pills">${statusPill(r)}${tipPill(r)}</div>
        ${t && fmtDate(t.updatedAt) ? `<p class="muted small">Naposledy uloženo ${fmtDate(t.updatedAt)}</p>` : ''}
      </header>`;

    if (done && t) {
      const s = score(t, id);
      const res = RESULTS[id];
      const rows = [0, 1, 2].map(i => {
        const pick = [t.p1, t.p2, t.p3][i];
        const why = s.per[i] === 3 ? 'přesné místo' : s.per[i] === 1 ? 'v TOP 3, jiné místo' : 'mimo TOP 3';
        return `<tr><td><span class="pos-badge pos-${i + 1}">${i + 1}</span></td><td>${drv(pick)}</td><td>${drv(res[i])}</td><td><span class="pts pts-${s.per[i]}">${s.per[i] ? '+' + s.per[i] : '0'}</span> <span class="sr-only">${why}</span></td></tr>`;
      }).join('');
      return `<div class="view">${head}
        <div class="tip-grid">
          <section class="panel" aria-labelledby="eval-h">
            <h2 id="eval-h">Vyhodnocení</h2>
            <div class="score-wrap">
              <table class="score-table">
                <thead><tr><th scope="col">Místo</th><th scope="col">Tvůj tip</th><th scope="col">Výsledek</th><th scope="col">Body</th></tr></thead>
                <tbody>${rows}</tbody>
                <tfoot><tr><td colspan="3"><b>Celkem za závod</b></td><td><b>${pts(s.total)}</b></td></tr></tfoot>
              </table>
            </div>
            <p class="muted small" style="margin-top:.9rem">${ICON.lock} Závod je vyhodnocený, tip už nejde změnit.</p>
            <div class="form-actions" style="margin-top:1.1rem">
              <a class="btn btn-dark" href="#moje-tipy">Zobrazit moje tipy</a>
              <a class="btn btn-outline" href="#zavody">Vybrat další závod</a>
            </div>
          </section>
          <aside class="panel podium-panel" aria-label="Výsledné pódium">
            <p class="eyebrow">Výsledné pódium (ukázka)</p>
            ${podium(res)}
          </aside>
        </div></div>`;
    }

    const vals = t ? [t.p1, t.p2, t.p3] : ['', '', ''];
    const opts = sel => `<option value="">Vyber jezdce</option>` + DRIVERS_SORTED.map(d =>
      `<option value="${d.id}"${d.id === sel ? ' selected' : ''}>${esc(d.name)} · #${d.no} · ${esc(TEAMS[d.team].name)}</option>`).join('');

    return `<div class="view">${head}
      <div class="tip-grid">
        <form class="panel tip-form" id="tip-form" novalidate aria-labelledby="form-h">
          <h2 id="form-h" class="sr-only">Formulář tipu</h2>
          <p class="form-hint">Každého jezdce vyber právě jednou. Pole s <span class="req" aria-hidden="true">*</span><span class="sr-only">hvězdičkou</span> jsou povinná.</p>
          ${done ? `<p class="demo-note"><span><b>Ukázkový závod s výsledky.</b> Tip se po uložení hned vyhodnotí a pak už nejde změnit.</span></p>` : ''}
          <div class="error-summary" id="form-error" role="alert" hidden></div>
          ${[1, 2, 3].map(i => `
            <div class="field">
              <label for="p${i}"><span class="pos-badge pos-${i}" aria-hidden="true">${i}</span>${i}. místo <span class="req" aria-hidden="true">*</span></label>
              <div class="select-wrap"><select id="p${i}" name="p${i}" required aria-required="true" aria-describedby="p${i}-err">${opts(vals[i - 1])}</select></div>
              <p class="field-error" id="p${i}-err" hidden></p>
            </div>`).join('')}
          <div class="form-actions">
            <button class="btn btn-primary" type="submit">${t ? 'Uložit změny' : 'Uložit tip'}</button>
            <a class="btn btn-text" href="#zavody">Zrušit</a>
          </div>
          <p class="form-note">Tip je uložený jen v tomto prohlížeči.</p>
        </form>
        <aside class="panel podium-panel" aria-label="Náhled pódia">
          <p class="eyebrow">Náhled tvého pódia</p>
          <div id="podium">${podium(vals)}</div>
          <div class="scoring-mini" aria-label="Bodování">
            <div><b>3</b><span>přesné místo</span></div>
            <div><b>1</b><span>v TOP 3, jiné místo</span></div>
            <div><b>0</b><span>mimo TOP 3</span></div>
          </div>
        </aside>
      </div></div>`;
  }

  function viewMyTips() {
    const list = Object.values(tips).filter(t => R[t.raceId]).sort((a, b) => R[b.raceId].round - R[a.raceId].round);
    const head = `<header class="page-head"><h1 tabindex="-1">Moje tipy</h1><p class="lead">Uložené tipy a body za vyhodnocené závody.</p></header>`;

    if (!list.length) {
      return `<div class="view">${head}
        <div class="empty-state">
          <span class="empty-flag" aria-hidden="true"></span>
          <p class="big">Zatím nemáš žádný tip. Vyber závod a začni.</p>
          <a class="btn btn-primary" href="#zavody">Vybrat závod</a>
          <button type="button" class="btn btn-text" data-act="demo">Načíst ukázkové tipy</button>
        </div></div>`;
    }

    const evald = list.filter(t => RESULTS[t.raceId]);
    const total = evald.reduce((s, t) => s + score(t, t.raceId).total, 0);
    const avg = evald.length ? fmt1(total / evald.length) : '–';
    const ptsCell = t => {
      const s = score(t, t.raceId);
      return s ? `<span class="t-pts">${pts(s.total)}</span>` : '<span class="t-pending">čeká na výsledky</span>';
    };
    const actCell = t => (RESULTS[t.raceId]
      ? `<a class="btn btn-outline btn-sm" href="#tip-${t.raceId}">Zobrazit body<span class="sr-only">: ${esc(R[t.raceId].name)}</span></a>`
      : `<a class="btn btn-dark btn-sm" href="#tip-${t.raceId}">Upravit tip<span class="sr-only">: ${esc(R[t.raceId].name)}</span></a>`);

    const rows = list.map(t => {
      const r = R[t.raceId], s = score(t, t.raceId);
      const p = s ? s.per : [null, null, null];
      return `<tr class="${flashId === t.raceId ? 'flash' : ''}">
        <td class="t-race">${esc(r.name)}</td><td>${pad2(r.round)}</td>
        <td>${drv(t.p1, p[0])}</td><td>${drv(t.p2, p[1])}</td><td>${drv(t.p3, p[2])}</td>
        <td>${ptsCell(t)}</td><td class="c-act">${actCell(t)}</td></tr>`;
    }).join('');

    const cards = list.map(t => {
      const r = R[t.raceId], s = score(t, t.raceId);
      const p = s ? s.per : [null, null, null];
      return `<li class="tip-card${flashId === t.raceId ? ' flash' : ''}">
        <div class="tip-card-head"><div><h3>${esc(r.name)}</h3><p class="muted small">Kolo ${pad2(r.round)}</p></div>${statusPill(r)}</div>
        <dl>
          <dt>1. místo</dt><dd>${drv(t.p1, p[0])}</dd>
          <dt>2. místo</dt><dd>${drv(t.p2, p[1])}</dd>
          <dt>3. místo</dt><dd>${drv(t.p3, p[2])}</dd>
          <dt>Body</dt><dd>${s ? `<b>${pts(s.total)}</b>` : '<span class="muted">čeká na výsledky</span>'}</dd>
        </dl>
        ${RESULTS[t.raceId]
          ? `<a class="btn btn-outline btn-block" href="#tip-${t.raceId}">Zobrazit vyhodnocení</a>`
          : `<a class="btn btn-dark btn-block" href="#tip-${t.raceId}">Upravit tip</a>`}
      </li>`;
    }).join('');

    return `<div class="view">${head}
      <section class="stats" aria-label="Souhrn">
        <div class="stat total"><span class="eyebrow">Celkem</span><strong>${total}<span class="unit">${bodu(total)}</span></strong></div>
        <div class="stat"><span class="eyebrow">Vyhodnocené tipy</span><strong>${evald.length}<span class="unit">z ${list.length}</span></strong></div>
        <div class="stat"><span class="eyebrow">Průměr za závod</span><strong>${avg}<span class="unit">z 9</span></strong></div>
      </section>
      <section aria-label="Seznam tipů">
        <div class="table-wrap tips-table-wrap">
          <table class="tips-table">
            <caption class="sr-only">Uložené tipy</caption>
            <thead><tr><th scope="col">Závod</th><th scope="col">Kolo</th><th scope="col">1. místo</th><th scope="col">2. místo</th><th scope="col">3. místo</th><th scope="col">Body</th><th scope="col" class="c-act">Akce</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        <ul class="tip-cards">${cards}</ul>
        <div class="list-foot"><span>Body se počítají jen u vyhodnocených závodů.</span><a href="#zavody" class="link-act">Tipnout další závod</a></div>
      </section></div>`;
  }

  function viewRules() {
    const ex = { tip: ['bre', 'lin', 'kov'], res: RESULTS.monako };
    const exS = score({ p1: ex.tip[0], p2: ex.tip[1], p3: ex.tip[2] }, 'monako');
    const whys = exS.per.map((p, i) => {
      const d = D[ex.tip[i]];
      const real = ex.res.indexOf(ex.tip[i]) + 1;
      return p === 3 ? `${d.code} dojel přesně na ${i + 1}. místě` : p === 1 ? `${d.code} dojel v TOP 3, ale na ${real}. místě` : `${d.code} nebyl v TOP 3`;
    });
    const count = Object.keys(tips).length;
    return `<div class="view">
      <header class="page-head"><h1 tabindex="-1">Pravidla</h1><p class="lead">F1 Predictor je tipovací hra Formule 1. Tipneš pódium Grand Prix, tedy první tři jezdce, a za každého dostaneš body podle toho, kde skutečně dojel.</p></header>
      <div class="rules-grid">
        <section class="panel" aria-labelledby="score-h">
          <h2 id="score-h">Bodování</h2>
          <div class="score-wrap">
            <table class="score-table">
              <thead><tr><th scope="col">Situace</th><th scope="col">Body</th></tr></thead>
              <tbody>
                <tr><td>Jezdec je na přesně tipovaném místě</td><td><b>3 body</b></td></tr>
                <tr><td>Jezdec je v TOP 3, ale na jiném místě</td><td><b>1 bod</b></td></tr>
                <tr><td>Jezdec není v TOP 3</td><td><b>0 bodů</b></td></tr>
              </tbody>
            </table>
          </div>
          <p class="max-line"><span>Každý tipovaný jezdec se hodnotí právě jednou. Maximum za závod:</span><b>9 bodů</b></p>
          <div class="example">
            <p class="eyebrow">Příklad · GP Monaka (ukázka)</p>
            <div class="example-rows">
              ${exS.per.map((p, i) => `<div class="example-row"><span class="pos">${i + 1}. místo</span>${drv(ex.tip[i])}<span class="pts pts-${p}">${p ? '+' + p : '0'}</span><span class="why">${whys[i]}</span></div>`).join('')}
            </div>
            <p>Dva jezdci v TOP 3 na jiném místě a jeden přesně trefený dávají <b>${pts(exS.total)}</b>.</p>
          </div>
        </section>
        <div class="rules-side">
          <section class="panel" aria-labelledby="how-h">
            <h2 id="how-h">Jak aplikace funguje</h2>
            <ol class="steps">
              <li><span class="n" aria-hidden="true">1</span>Vyber závod</li>
              <li><span class="n" aria-hidden="true">2</span>Zvol tři různé jezdce</li>
              <li><span class="n" aria-hidden="true">3</span>Ulož tip a sleduj body</li>
            </ol>
          </section>
          <section class="panel" aria-labelledby="data-h">
            <h2 id="data-h">Ukládání dat</h2>
            <p>Tipy se ukládají jen v tomto prohlížeči. Po vymazání dat prohlížeče zmizí.</p>
            <p class="muted small" style="margin-top:.6rem">Závody, jezdci i výsledky jsou ukázková data prototypu. Nejde o oficiální kalendář, veřejný žebříček ani soutěž.</p>
            <p class="muted small" style="margin-top:.6rem">Přihlášení, společný žebříček pro tipování s kamarády a automatické vyhodnocení plánujeme ve verzi se serverem.</p>
            ${count ? `<div id="del-area"><div class="confirm-row"><button type="button" class="btn btn-danger btn-sm" data-act="ask-del">Smazat moje tipy (${count})</button></div></div>` : ''}
          </section>
        </div>
      </div>
      <div><a class="btn btn-dark" href="#zavody">Vybrat závod</a></div>
    </div>`;
  }

  function viewAB() {
    const tp = TASK.picks;
    const runRows = runs.slice().reverse().map(x => `<tr><td>${esc(new Date(x.at).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }))}</td><td>${x.variant}</td><td>${fmt1(x.seconds)} s</td><td>${x.correct ? 'ano' : 'ne'}</td><td>${x.attempts}</td><td>${x.wrongRace}</td><td>${x.rating ? x.rating + '/5' : '–'}</td></tr>`).join('');
    const sum = ['A', 'B'].map(v => {
      const rs = runs.filter(x => x.variant === v);
      const rated = rs.filter(x => x.rating);
      return {
        v, n: rs.length, med: median(rs.map(x => x.seconds)),
        ok: rs.length ? Math.round(rs.filter(x => x.correct).length / rs.length * 100) : null,
        rating: rated.length ? rated.reduce((a, x) => a + x.rating, 0) / rated.length : null
      };
    });
    const sumCards = sum.map(x => `<div class="stat ab-stat">
        <span class="eyebrow">Varianta ${x.v} · ${x.v === 'A' ? 'karty' : 'seznam'}</span>
        <strong>${x.med == null ? '–' : fmt1(x.med)}<span class="unit">s medián</span></strong>
        <dl class="kv small"><dt>Účastníci</dt><dd>${x.n}</dd><dt>Úspěšnost</dt><dd>${x.ok == null ? '–' : x.ok + ' %'}</dd><dt>Jednoduchost</dt><dd>${x.rating == null ? '–' : fmt1(x.rating) + ' / 5'}</dd></dl>
      </div>`).join('');
    return `<div class="view">
      <header class="page-head"><p class="eyebrow">Pro tým a účastníky testu</p><h1 tabindex="-1">A/B test výběru závodu</h1>
        <p class="lead">Varianta A ukazuje závody jako karty, varianta B jako seznam. Formulář, data a texty jsou v obou stejné.</p></header>
      <div class="ab-grid">
        <section class="panel" aria-labelledby="var-h">
          <h2 id="var-h">Varianta v tomto prohlížeči</h2>
          <p class="muted small" style="margin-bottom:1rem">Aplikace ji přidělila náhodně při první návštěvě a drží ji i po obnovení stránky. Přepnutí slouží týmu k náhledu.</p>
          <div class="seg" role="group" aria-label="Varianta výběru závodu">
            <button type="button" data-variant="A" aria-pressed="${variant === 'A'}"><b>A · karty</b><span>Karty s názvem GP</span></button>
            <button type="button" data-variant="B" aria-pressed="${variant === 'B'}"><b>B · seznam</b><span>Řádkový seznam GP</span></button>
          </div>
          <div class="form-actions" style="margin-top:1rem"><a class="btn btn-outline" href="#zavody">Zobrazit závody</a></div>
        </section>
        <section class="panel task-card" aria-labelledby="task-h">
          <h2 id="task-h">Úkol pro účastníka</h2>
          <p>Najdi <b>GP Itálie</b>, vyber tyto tři jezdce a ulož tip:</p>
          <ol class="task-picks">${tp.map((id, i) => `<li><span class="pos-badge pos-${i + 1}" aria-hidden="true">${i + 1}</span><span class="sr-only">${i + 1}. místo:</span>${drv(id)}</li>`).join('')}</ol>
          <p class="muted small">Čas běží od zobrazení stránky Závody do úspěšného uložení tipu. Případný dřívější tip na GP Itálie se smaže.</p>
          <div class="form-actions">${test
            ? '<button type="button" class="btn btn-primary" data-act="resume">Pokračovat v úkolu</button><button type="button" class="btn btn-text" data-act="cancel-test">Zrušit test</button>'
            : `<button type="button" class="btn btn-primary" data-act="start">Začít úkol (varianta ${variant})</button>`}</div>
        </section>
      </div>
      <section aria-labelledby="runs-h">
        <div class="section-head"><h2 id="runs-h">Výsledky z tohoto zařízení</h2>
          ${runs.length ? '<div class="form-actions"><button type="button" class="btn btn-outline btn-sm" data-act="copy-runs">Zkopírovat jako tabulku</button><button type="button" class="btn btn-text btn-sm" data-act="clear-runs">Smazat výsledky</button></div>' : ''}</div>
        ${runs.length ? `<div class="ab-sum">${sumCards}</div>
          <p class="muted small ab-note">Pilotní výsledky z tohoto zařízení, ne statisticky průkazné. Vzorek podle studie: 6–8 lidí na variantu.</p>
          <div class="table-wrap"><table><thead><tr><th scope="col">Kdy</th><th scope="col">Varianta</th><th scope="col">Čas</th><th scope="col">Správní jezdci</th><th scope="col">Pokusy o odeslání</th><th scope="col">Chybná volba GP</th><th scope="col">Jednoduchost</th></tr></thead><tbody>${runRows}</tbody></table></div>
          <textarea class="sr-only" id="runs-src" readonly tabindex="-1" aria-hidden="true"></textarea>`
          : '<p class="muted">Zatím tu nejsou žádné výsledky. Po dokončení úkolu se tu objeví čas a varianta.</p>'}
      </section>
    </div>`;
  }

  /* ---------- Router ---------- */
  let flashId = null;
  let firstRender = true;
  let current = null;

  function parse() {
    let h = '';
    try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) { h = ''; }
    if (h.startsWith('tip-') && R[h.slice(4)]) return { name: 'tip', id: h.slice(4) };
    if (['moje-tipy', 'pravidla', 'ab-test'].includes(h)) return { name: h };
    return { name: 'zavody' };
  }

  const TITLES = {
    zavody: 'F1 Predictor – tipování závodů Formule 1',
    'moje-tipy': 'Moje tipy · F1 Predictor',
    pravidla: 'Pravidla tipování · F1 Predictor',
    'ab-test': 'A/B test · F1 Predictor'
  };

  function render() {
    const route = parse();
    current = route;
    const view = $('#view');
    if (route.name === 'tip') {
      if (test && route.id !== TASK.raceId) { test.wrongRace += 1; saveTest(); }
      view.innerHTML = viewTip(route.id);
      document.title = `Tipování ${R[route.id].name} · F1 Predictor`;
      bindTipForm(route.id);
    } else {
      view.innerHTML = route.name === 'moje-tipy' ? viewMyTips()
        : route.name === 'pravidla' ? viewRules()
        : route.name === 'ab-test' ? viewAB()
        : viewRaces();
      document.title = TITLES[route.name];
    }
    const navKey = route.name === 'tip' ? 'zavody' : route.name;
    $$('[data-nav]').forEach(a => {
      if (a.dataset.nav === navKey) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    updateCounts();
    renderTestBar();
    setMenu(false);
    flashId = null;
    if (!firstRender) {
      window.scrollTo(0, 0);
      const h1 = $('h1', view);
      if (h1) h1.focus({ preventScroll: true });
    }
    firstRender = false;
  }

  function go(name) {
    if (location.hash.slice(1) === name) render();
    else location.hash = name;
  }

  function updateCounts() {
    const n = Object.keys(tips).length;
    $$('[data-count]').forEach(el => { el.textContent = n; el.hidden = n === 0; });
    const ab = $('#ab-link');
    ab.textContent = `A/B test · varianta ${variant}`;
  }

  /* ---------- Formulář tipu ---------- */
  function bindTipForm(raceId) {
    const form = $('#tip-form');
    if (!form) return;
    const sels = [1, 2, 3].map(i => $('#p' + i, form));
    const summary = $('#form-error', form);
    let submitted = false;

    const setErr = (i, msg) => {
      const s = sels[i], p = $('#p' + (i + 1) + '-err', form);
      if (msg) { s.setAttribute('aria-invalid', 'true'); p.innerHTML = `<span class="err-icon" aria-hidden="true">!</span><span>${msg}</span>`; p.hidden = false; }
      else { s.removeAttribute('aria-invalid'); p.hidden = true; p.textContent = ''; }
    };

    function check() {
      const v = sels.map(s => s.value);
      const errs = [null, null, null];
      let summaryMsg = null;
      const empty = v.map((x, i) => (x ? -1 : i)).filter(i => i >= 0);
      if (empty.length) {
        summaryMsg = 'Vyber jezdce pro všechna tři místa.';
        empty.forEach(i => { errs[i] = 'Vyber jezdce pro toto místo.'; });
      }
      const dupIdx = v.map((x, i) => (x && v.indexOf(x) !== v.lastIndexOf(x) ? i : -1)).filter(i => i >= 0);
      if (dupIdx.length) {
        summaryMsg = summaryMsg && empty.length ? summaryMsg + ' Každého jezdce můžeš vybrat jen jednou.' : 'Každého jezdce můžeš vybrat jen jednou.';
        dupIdx.forEach(i => { errs[i] = 'Tento jezdec je už vybraný na jiném místě.'; });
      }
      return { v, errs, summaryMsg };
    }

    function show(res) {
      res.errs.forEach((m, i) => setErr(i, m));
      if (res.summaryMsg) {
        summary.innerHTML = `<span class="err-icon" aria-hidden="true">!</span><span>${res.summaryMsg}</span>`;
        summary.hidden = false;
      } else { summary.hidden = true; summary.textContent = ''; }
    }

    form.addEventListener('change', e => {
      const res = check();
      $('#podium').innerHTML = podium(res.v);
      if (submitted) { show(res); return; }
      const i = sels.indexOf(e.target);
      if (i >= 0) setErr(i, res.v[i] && res.errs[i] ? res.errs[i] : null);
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      submitted = true;
      if (test) { test.attempts += 1; saveTest(); }
      const res = check();
      show(res);
      if (res.summaryMsg) {
        const first = res.errs.findIndex(Boolean);
        if (first >= 0) sels[first].focus();
        return;
      }
      tips[raceId] = { raceId, p1: res.v[0], p2: res.v[1], p3: res.v[2], updatedAt: new Date().toISOString() };
      saveTips();
      flashId = raceId;
      const finishing = test && raceId === TASK.raceId;
      go('moje-tipy');
      toast('Tip je uložený v tomto prohlížeči.');
      if (finishing) finishTest(res.v);
    });
  }

  /* ---------- A/B test ---------- */
  function renderTestBar() {
    const bar = $('#test-bar');
    if (!test) { bar.hidden = true; bar.innerHTML = ''; return; }
    const names = TASK.picks.map((id, i) => `${i + 1}. ${esc(D[id].name)}`).join(', ');
    bar.innerHTML = `<div class="wrap"><p><strong>Úkol</strong>Najdi GP Itálie a tipni ${names}.</p><button type="button" data-act="cancel-test">Ukončit test</button></div>`;
    bar.hidden = false;
  }

  function startTest() {
    if (tips[TASK.raceId]) { delete tips[TASK.raceId]; saveTips(); }
    test = { variant, start: Date.now(), attempts: 0, wrongRace: 0 };
    saveTest();
    go('zavody');
  }

  function finishTest(vals) {
    const end = Date.now();
    const run = {
      at: end, variant: test.variant, seconds: Math.max(0, (end - test.start) / 1000),
      correct: vals.every((v, i) => v === TASK.picks[i]), attempts: test.attempts, wrongRace: test.wrongRace
    };
    runs.push(run);
    store.set(K.runs, runs);
    test = null;
    saveTest();
    renderTestBar();
    showResultDialog(run);
  }

  const runLine = x => `Varianta ${x.variant}; čas ${fmt1(x.seconds)} s; správní jezdci: ${x.correct ? 'ano' : 'ne'}; pokusy o odeslání: ${x.attempts}; chybná volba GP: ${x.wrongRace}; jednoduchost: ${x.rating ? x.rating + '/5' : '–'}${x.note ? '; poznámka: ' + x.note : ''}`;

  function showResultDialog(run) {
    const dlg = $('#ab-dialog');
    $('#ab-dlg-body').innerHTML = `
      <p class="eyebrow">Úkol dokončen · varianta ${run.variant} (${run.variant === 'A' ? 'karty' : 'seznam'})</p>
      <h2 id="ab-dlg-title">Tvůj čas</h2>
      <p class="dlg-time">${fmt1(run.seconds)}<span>s</span></p>
      <dl class="kv">
        <dt>Správní jezdci</dt><dd>${run.correct ? 'ano' : 'ne'}</dd>
        <dt>Pokusy o odeslání</dt><dd>${run.attempts}</dd>
        <dt>Chybná volba GP</dt><dd>${run.wrongRace}</dd>
      </dl>
      <fieldset class="rating">
        <legend>Jak jednoduché to bylo? <span class="muted">1 = obtížné, 5 = velmi snadné</span></legend>
        <div class="rating-opts">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="run-rating" value="${n}"${run.rating === n ? ' checked' : ''}><span>${n}</span></label>`).join('')}</div>
      </fieldset>
      <div class="field">
        <label for="run-note">Co bylo srozumitelné a co překáželo? <span class="muted">(nepovinné)</span></label>
        <textarea class="note" id="run-note" rows="2">${esc(run.note || '')}</textarea>
      </div>
      <p class="muted small">Zapiš výsledek do sdíleného formuláře. Tlačítko ho zkopíruje do schránky.</p>
      <textarea class="copy-src" id="run-src" rows="3" readonly aria-label="Výsledek ke zkopírování">${esc(runLine(run))}</textarea>
      <div class="dlg-actions">
        <button type="button" class="btn btn-primary" data-act="copy-run">Zkopírovat výsledek</button>
        <button type="button" class="btn btn-outline" data-act="close-dlg">Zavřít</button>
      </div>`;
    const body = $('#ab-dlg-body');
    const sync = () => {
      const checked = $('input[name="run-rating"]:checked', body);
      run.rating = checked ? Number(checked.value) : null;
      run.note = $('#run-note', body).value.trim();
      store.set(K.runs, runs);
      $('#run-src', body).value = runLine(run);
    };
    body.onchange = sync;
    body.oninput = sync;
    try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); }
  }

  function copyText(text, srcEl) {
    const fallback = () => {
      if (srcEl) { srcEl.classList.remove('sr-only'); srcEl.removeAttribute('aria-hidden'); srcEl.value = text; srcEl.focus(); srcEl.select(); }
      toast('Text je označený. Zkopíruj ho klávesami Ctrl+C.');
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => toast('Zkopírováno do schránky.'), fallback);
      } else fallback();
    } catch (e) { fallback(); }
  }

  /* ---------- Menu ---------- */
  function setMenu(open) {
    const btn = $('#menu-btn');
    $('#mobile-menu').hidden = !open;
    $('#menu-backdrop').hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Zavřít menu' : 'Otevřít menu');
    $('[data-icon="open"]', btn).hidden = open;
    $('[data-icon="close"]', btn).hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  }

  /* ---------- Události ---------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act],[data-variant]');
    if (!el) return;
    if (el.dataset.variant) {
      variant = el.dataset.variant;
      store.set(K.variant, variant);
      render();
      toast(`Varianta ${variant}: ${variant === 'A' ? 'karty' : 'seznam'}`);
      return;
    }
    const act = el.dataset.act;
    if (act === 'demo') {
      const now = Date.now();
      DEMO_TIPS.forEach((t, i) => { tips[t.raceId] = Object.assign({}, t, { updatedAt: new Date(now - (i + 1) * 864e5).toISOString() }); });
      saveTips();
      render();
      toast('Ukázkové tipy jsou načtené.');
    } else if (act === 'ask-del') {
      $('#del-area').innerHTML = `<div class="confirm-box" role="group" aria-label="Potvrzení smazání">
        <p><b>Opravdu smazat všechny tipy?</b> Tuto akci nejde vrátit.</p>
        <div class="confirm-row" style="margin-top:0"><button type="button" class="btn btn-primary btn-sm" data-act="do-del">Smazat tipy</button><button type="button" class="btn btn-outline btn-sm" data-act="no-del">Ponechat</button></div></div>`;
      $('[data-act="no-del"]').focus();
    } else if (act === 'do-del') {
      tips = {}; saveTips(); render(); toast('Tipy jsou smazané.');
    } else if (act === 'no-del') {
      render();
    } else if (act === 'start') {
      startTest();
    } else if (act === 'resume') {
      go('zavody');
    } else if (act === 'cancel-test') {
      test = null; saveTest(); renderTestBar();
      if (current && current.name === 'ab-test') render();
      toast('Test je ukončený.');
    } else if (act === 'copy-run') {
      const src = $('#run-src');
      copyText(src.value, src);
    } else if (act === 'close-dlg') {
      const dlg = $('#ab-dialog');
      try { dlg.close(); } catch (err) { dlg.removeAttribute('open'); }
    } else if (act === 'copy-runs') {
      const head = 'Kdy\tVarianta\tČas (s)\tSprávní jezdci\tPokusy o odeslání\tChybná volba GP\tJednoduchost (1–5)\tPoznámka';
      const lines = runs.map(x => [new Date(x.at).toLocaleString('cs-CZ'), x.variant, fmt1(x.seconds), x.correct ? 'ano' : 'ne', x.attempts, x.wrongRace, x.rating || '', (x.note || '').replace(/\s+/g, ' ')].join('\t'));
      copyText([head].concat(lines).join('\n'), $('#runs-src'));
    } else if (act === 'clear-runs') {
      runs = []; store.set(K.runs, runs); render(); toast('Výsledky testu jsou smazané.');
    }
  });

  $('#menu-btn').addEventListener('click', () => setMenu($('#menu-btn').getAttribute('aria-expanded') !== 'true'));
  $('#menu-backdrop').addEventListener('click', () => setMenu(false));
  $('#mobile-menu').addEventListener('click', e => {
    const a = e.target.closest('a');
    if (a && a.getAttribute('href') === location.hash) setMenu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && $('#menu-btn').getAttribute('aria-expanded') === 'true') { setMenu(false); $('#menu-btn').focus(); }
  });
  $('#skip').addEventListener('click', () => { const h1 = $('#view h1'); (h1 || $('#main')).focus(); });
  $('#to-top').addEventListener('click', () => {
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
  });
  window.addEventListener('hashchange', render);

  render();
})();
