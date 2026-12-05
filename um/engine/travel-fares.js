/* um/engine/travel-fares.js — Hub v21.38 — Claude, 4 Dec 2026. v21.39 (Éric, voice, 4 Dec 2026, 14 h 35): the T₀ → T₁ fare change, in % (default) or in $ — window.UM_FARE_CHANGE and the toggle on the Voyage floors.
   Éric, voice, 4 Dec 2026, 12 h 16 and 12 h 18: « the common denominator … the only value we can observe on all of the airports,
   the transporters and the flights themselves »; « make sure the next push makes all of those common denominators available.
   There were more than one. » The four (read by YB1, 4 Dec, 12 h 22): fare per passenger, fare per mile, the weighted ratio of
   the Class 2, the cheapest flow against the richest flow per airport; all at T₀ and T₁.
   Source: the airports fares floor (lib-travel-us-fares.js, DOT Table 1a, Grok's filtered file 5d8d6d90…3130) and its markets
   (travel-us-fares-routes.js, window.UM_TRAVEL_FARES, also read by the route card).
   What this file does, and only this: card(iata) — the airport fiche on the Voyage floors opens on « Dénominateurs communs »
   (every denominator T₀ → T₁, the cheapest and the richest flow, the busiest markets). The Class 2 weighted ratio is drawn by
   the engine (aggBlock). A missing value is a gap badge, never filled. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function gap(t) { return '<span class="um-gap-badge">' + esc(t) + '</span>'; }
  function fmt(v, d) { return v == null || isNaN(v) ? '—' : (+v).toLocaleString('fr-CA', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function delta(a, b, d, u) {
    if (a == null || b == null) return '';
    var x = b - a, p = a ? 100 * x / a : null;
    return '<span class="uf-d ' + (x > 0 ? 'up' : x < 0 ? 'dn' : '') + '">' + (x > 0 ? '+' : '') + fmt(x, d) + (u || '') + (p == null ? '' : ' (' + (x > 0 ? '+' : '') + fmt(p, 1) + ' %)') + '</span>';
  }
  function floor() { var L = window.LIB || []; for (var i = 0; i < L.length; i++) if (L[i] && L[i].id === 'travel-us-fares') return L[i]; return null; }
  function apt(F, s) { var t = F.data.t; for (var i = 0; i < t.length; i++) if (t[i].s === s) return t[i]; return null; }
  function lab(F, k) { var L = F.data.lines; for (var i = 0; i < L.length; i++) if (L[i].id === k) return L[i].label.split(' (')[0]; return k; }
  function name(c) { return c ? (window.UM_AIRLINE_LABEL ? window.UM_AIRLINE_LABEL(c) : c) : ''; }
  var DEC = { fare_pax: 2, fare_mile: 3, pax: 0, rev: 0, markets: 0, miles: 0, fare_low: 2, fare_cheap: 2, rich_share: 1, rich_paid: 0, d_fare_pax: 1, d_fare_mile: 1, pmiles: 0 };
  var UNIT = { fare_pax: ' $', fare_mile: ' $', rev: ' $', fare_low: ' $', fare_cheap: ' $', rich_share: ' %', rich_paid: ' $', d_fare_pax: ' %', d_fare_mile: ' %' };
  var SKIP = { lat: 1, lon: 1 };
  var CSS = false;
  function css() {
    if (CSS || !document.head) return; CSS = true;
    var s = document.createElement('style'); s.id = 'um-travel-fares-css';
    s.textContent = '.uf{margin-top:8px}.uf table{border-collapse:collapse;width:100%;font-size:12.5px}.uf th,.uf td{padding:2px 4px;border-bottom:1px solid #222a3b;text-align:left}'
      + '.uf th{color:#9aa3b8;font-weight:600}.uf td.n{text-align:right;font-variant-numeric:tabular-nums}.uf .uf-d{display:block;font-size:11px}.uf .uf-d.up{color:#f08a7a}.uf .uf-d.dn{color:#7fd19a}'
      + '.uf .um-gap-badge{display:inline-block;background:#e0533f;color:#fff;font:700 11px/1.2 system-ui,sans-serif;padding:1px 5px;border-radius:4px;margin:0 4px 0 0}';
    document.head.appendChild(s);
  }
  /* v21.39 — the fare change T₀ → T₁ in % (default) or in $ (Éric, voice, 4 Dec 2026, 14 h 35). Same data, two readings. */
  var MODE = 'pct', KEEP = {};
  var FLOORS = ['travel-us', 'travel-us-fares', 'travel-us-fares-cities'];
  var DLAB = {
    d_fare_pax: { pct: 'Change of fare per passenger T₀ → T₁ (%, same value at both takes)', usd: 'Change of fare per passenger T₀ → T₁ (USD, same value at both takes)' },
    d_fare_mile: { pct: 'Change of fare per mile T₀ → T₁ (%, same value at both takes)', usd: 'Change of fare per mile T₀ → T₁ (USD per mile, same value at both takes)' }
  };
  function fareDelta(a, b, d) {
    if (a == null || b == null || isNaN(a) || isNaN(b)) return '';
    var x = b - a, p = a ? 100 * x / a : null, cls = x > 0 ? 'up' : x < 0 ? 'dn' : '';
    if (MODE === 'usd') return '<span class="uf-d ' + cls + '">' + (x > 0 ? '+' : '') + fmt(x, d) + ' $</span>';
    return p == null ? '' : '<span class="uf-d ' + cls + '">' + (x > 0 ? '+' : '') + fmt(p, 1) + ' %</span>';
  }
  function libOf(id) { var L = window.LIB || []; for (var i = 0; i < L.length; i++) if (L[i] && L[i].id === id && L[i].data) return L[i]; return null; }
  function setLabels() {
    FLOORS.forEach(function (id) {
      var L = libOf(id); if (!L) return;
      L.data.lines.forEach(function (l) { if (DLAB[l.id]) l.label = DLAB[l.id][MODE]; });
    });
  }
  function recompute() {
    var ids = [];
    FLOORS.forEach(function (id) {
      var L = libOf(id); if (!L) return;
      var D = L.data, c = D.cols, I = { dp: c.indexOf('d_fare_pax'), dm: c.indexOf('d_fare_mile'), fp: c.indexOf('fare_pax'), fm: c.indexOf('fare_mile') };
      if (I.dp < 0 || I.dm < 0) return;
      if (!KEEP[id]) KEEP[id] = D.t.map(function (t) { return t.st.map(function (s) { return s ? [s[I.dp], s[I.dm]] : null; }); }); /* the % values as delivered */
      D.t.forEach(function (t, i) {
        var a = t.st[0], b = t.st[1];
        t.st.forEach(function (s, d) {
          if (!s) return;
          var o = KEEP[id][i][d], vp = o[0], vm = o[1];
          if (MODE === 'usd' && a && b) {
            if (a[I.fp] != null && b[I.fp] != null) vp = Math.round(100 * (b[I.fp] - a[I.fp])) / 100;
            if (a[I.fm] != null && b[I.fm] != null) vm = Math.round(10000 * (b[I.fm] - a[I.fm])) / 10000;
          }
          s[I.dp] = vp; s[I.dm] = vm;
        });
      });
    });
    ['d_fare_pax', 'd_fare_mile'].forEach(function (k) { ids.push(k); });
    return ids;
  }
  function setMode(m, silent) {
    m = m === 'usd' ? 'usd' : 'pct';
    var changed = m !== MODE; MODE = m;
    setLabels();
    if (changed) { var ids = recompute(); if (typeof window.__umRefreshColumns === 'function') { try { window.__umRefreshColumns(ids); } catch (e) {} } }
    syncUi();
    if (changed && !silent && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') window.dispatchEvent(new CustomEvent('um-fare-change', { detail: { mode: MODE } }));
    return MODE;
  }
  window.UM_FARE_CHANGE = { mode: function () { return MODE; }, set: setMode, floors: FLOORS };
  setLabels();

  /* the toggle (Voyage floors only) */
  var tg = null;
  function syncUi() { if (!tg) return; ['pct', 'usd'].forEach(function (m) { var b = tg.querySelector('[data-m="' + m + '"]'); b.setAttribute('aria-pressed', m === MODE ? 'true' : 'false'); }); }
  function buildToggle() {
    tg = document.createElement('div'); tg.id = 'um-fare-change'; tg.hidden = true; tg.setAttribute('role', 'group'); tg.setAttribute('aria-label', 'Variation du tarif T₀ → T₁');
    tg.innerHTML = '<span class="fc-l">Variation T₀ → T₁</span><button type="button" data-m="pct" title="Variation en pourcentage (par défaut)">%</button><button type="button" data-m="usd" title="Variation en dollars">$</button>';
    document.body.appendChild(tg);
    tg.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button[data-m]') : null; if (b) setMode(b.getAttribute('data-m')); });
    var st = document.createElement('style'); st.id = 'um-fare-change-css';
    st.textContent = '#um-fare-change{position:fixed;left:10px;bottom:10px;z-index:41;display:flex;align-items:center;gap:4px;font:13px/1.2 system-ui,sans-serif;color:#e9edf5;background:rgba(14,18,28,.9);border:1px solid #2c3448;border-radius:8px;padding:4px 6px}'
      + '#um-fare-change[hidden]{display:none}#um-fare-change .fc-l{color:#9aa3b8;margin-right:2px}'
      + '#um-fare-change button{min-width:2.4em;background:linear-gradient(#2a3247,#1b2131);color:#e9edf5;border:1px solid #3a4560;border-radius:5px;padding:3px 8px;font:700 13px system-ui,sans-serif;box-shadow:0 2px 0 #0a0d14;cursor:pointer}'
      + '#um-fare-change button[aria-pressed="true"]{background:#e8c872;color:#1b2131;border-color:#e8c872}'
      + 'body.um-fc-on #um-travel-route{bottom:50px}@media (max-width:600px){#um-fare-change{left:6px;bottom:6px}body.um-fc-on #um-travel-route{bottom:46px}}';
    document.head.appendChild(st);
    syncUi();
  }
  function tickUi() {
    var id = ''; try { id = typeof window.__umAggSys === 'function' ? window.__umAggSys() : ''; } catch (e) {}
    var on = FLOORS.indexOf(id) >= 0;
    if (!tg) { if (!document.body) return; buildToggle(); }
    tg.hidden = !on; document.body.classList.toggle('um-fc-on', on);
  }
  if (typeof setInterval === 'function' && document && typeof document.addEventListener === 'function') {
    setInterval(tickUi, 700);
    if (document.readyState !== 'loading') tickUi(); else document.addEventListener('DOMContentLoaded', tickUi);
  }

  function card(iata) {
    css();
    var F = floor(), h = '<div class="uf"><h2>Dénominateurs communs <span>tarif par passager · tarif au mille · flux</span></h2>';
    var t = F ? apt(F, iata) : null;
    if (!t) return h + '<p class="note">' + gap('INCOMPLET : tarif') + esc(iata) + ' n’a aucun marché dans le tableau 1a DOT (marchés d’au moins 10 passagers par jour) aux deux prises : pas de tarif dans la source. Il n’est pas placé tant qu’un tarif est sur un axe.</p></div>';
    var D = F.data, t0 = D.dates[0], t1 = D.dates[1];
    h += (!t.st[0] ? '<p class="note">' + gap('INCOMPLET : T₀') + 'aucun marché à ' + esc(t0) + '.</p>' : '') + (!t.st[1] ? '<p class="note">' + gap('INCOMPLET : T₁') + 'aucun marché à ' + esc(t1) + '.</p>' : '');
    h += '<table><tr><th></th><th>' + esc(t0) + '</th><th>' + esc(t1) + '</th></tr>';
    D.cols.forEach(function (k, j) {
      if (SKIP[k]) return;
      var a = t.st[0] ? t.st[0][j] : null, b = t.st[1] ? t.st[1][j] : null, d = DEC[k] == null ? 2 : DEC[k], u = UNIT[k] || '';
      var same = k.indexOf('d_') === 0;
      if (k === 'd_fare_pax' || k === 'd_fare_mile') { u = MODE === 'usd' ? ' $' : ' %'; d = MODE === 'usd' ? (k === 'd_fare_pax' ? 2 : 3) : 1; }
      var dd = (k === 'fare_pax' || k === 'fare_mile') ? fareDelta(a, b, d) : delta(a, b, d, u);
      h += '<tr><td>' + esc(lab(F, k)) + '</td><td class="n">' + fmt(a, d) + u + '</td><td class="n">' + fmt(b, d) + u + (same ? '' : dd) + '</td></tr>';
    });
    h += '</table>';
    var fl = t.flow || {};
    var ap = function (c) { return '<span data-ap="' + esc(c) + '" role="button" tabindex="0" title="Montrer cet aéroport dans la scène">' + esc(c) + '</span>'; }; /* v21.43: the codes point at their objects in the scene */
    var fx = function (x) { return x ? '<td>' + ap(x.cheap) + ' · ' + fmt(x.cheap_fare, 2) + ' $</td><td>' + ap(x.rich) + ' · ' + fmt(x.rich_paid_day, 0) + ' $/jour</td>' : '<td>—</td><td>—</td>'; };
    h += '<table style="margin-top:6px"><tr><th></th><th>Flux le moins cher</th><th>Flux le plus riche</th></tr><tr><td>T₀</td>' + fx(fl.t0) + '</tr><tr><td>T₁</td>' + fx(fl.t1) + '</tr></table>';
    var R = window.UM_TRAVEL_FARES;
    if (R && R.rows) {
      var c = R.meta.cols, I = {}; c.forEach(function (k, i) { I[k] = i; });
      var px = function (r) { return r[I.pax_t1] != null ? r[I.pax_t1] : r[I.pax_t0] || 0; };
      var mk = R.rows.filter(function (r) { return r[I.a1] === iata || r[I.a2] === iata; }).sort(function (x, y) { return px(y) - px(x); });
      if (mk.length) {
        h += '<p class="note" style="margin-top:8px"><b>' + mk.length + '</b> marché(s) de l’aéroport ; les plus fréquentés :</p><table><tr><th>Vers</th><th>Milles</th><th>Pass./jour T₁</th><th>Tarif T₀ → T₁</th><th>$/mille T₀ → T₁</th><th>Plus gros T₁</th></tr>';
        mk.slice(0, 8).forEach(function (r) {
          h += '<tr data-jr="' + esc(iata) + '|' + esc(r[I.a1] === iata ? r[I.a2] : r[I.a1]) + '" title="Ouvrir ce trajet : ' + esc(iata) + ' → ' + esc(r[I.a1] === iata ? r[I.a2] : r[I.a1]) + '"><td>' + ap(r[I.a1] === iata ? r[I.a2] : r[I.a1]) + '</td><td class="n">' + fmt(r[I.miles], 0) + '</td><td class="n">' + fmt(r[I.pax_t1], 0) + '</td><td class="n">' + fmt(r[I.fare_t0], 0) + ' → ' + fmt(r[I.fare_t1], 0) + ' $</td><td class="n">' + fmt(r[I.fare_mile_t0], 3) + ' → ' + fmt(r[I.fare_mile_t1], 3) + '</td><td>' + esc(name(r[I.carrier_lg_t1] || r[I.carrier_lg_t0])) + '</td></tr>';
        });
        h += '</table><p class="note">« — » : le marché n’est dans le tableau qu’à une prise. « ✈ Départ → Arrivée » ouvre la fiche d’un trajet.</p>';
      }
    }
    return h + '<p class="note">Source : DOT Consumer Airfare Report, tableau 1a, marchés aéroport-aéroport (domaine public). Moyenne trimestrielle, tarif aller simple moyen ; pas de tarif par jour de la semaine dans la source ' + gap('INCOMPLET : jour de la semaine') + '</p></div>';
  }
  window.UM_TRAVEL_FARECARD = { card: card };
})();
