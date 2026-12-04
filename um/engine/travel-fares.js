/* um/engine/travel-fares.js — Hub v21.38 — Claude, 4 Dec 2026.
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
  var DEC = { fare_pax: 2, fare_mile: 3, pax: 0, rev: 0, markets: 0, miles: 0, fare_low: 2, fare_cheap: 2, rich_share: 1, rich_paid: 0, d_fare_pax: 1, d_fare_mile: 1 };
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
      h += '<tr><td>' + esc(lab(F, k)) + '</td><td class="n">' + fmt(a, d) + u + '</td><td class="n">' + fmt(b, d) + u + (same ? '' : delta(a, b, d, u)) + '</td></tr>';
    });
    h += '</table>';
    var fl = t.flow || {};
    var fx = function (x) { return x ? '<td>' + esc(x.cheap) + ' · ' + fmt(x.cheap_fare, 2) + ' $</td><td>' + esc(x.rich) + ' · ' + fmt(x.rich_paid_day, 0) + ' $/jour</td>' : '<td>—</td><td>—</td>'; };
    h += '<table style="margin-top:6px"><tr><th></th><th>Flux le moins cher</th><th>Flux le plus riche</th></tr><tr><td>T₀</td>' + fx(fl.t0) + '</tr><tr><td>T₁</td>' + fx(fl.t1) + '</tr></table>';
    var R = window.UM_TRAVEL_FARES;
    if (R && R.rows) {
      var c = R.meta.cols, I = {}; c.forEach(function (k, i) { I[k] = i; });
      var px = function (r) { return r[I.pax_t1] != null ? r[I.pax_t1] : r[I.pax_t0] || 0; };
      var mk = R.rows.filter(function (r) { return r[I.a1] === iata || r[I.a2] === iata; }).sort(function (x, y) { return px(y) - px(x); });
      if (mk.length) {
        h += '<p class="note" style="margin-top:8px"><b>' + mk.length + '</b> marché(s) de l’aéroport ; les plus fréquentés :</p><table><tr><th>Vers</th><th>Milles</th><th>Pass./jour T₁</th><th>Tarif T₀ → T₁</th><th>$/mille T₀ → T₁</th><th>Plus gros T₁</th></tr>';
        mk.slice(0, 8).forEach(function (r) {
          h += '<tr><td>' + esc(r[I.a1] === iata ? r[I.a2] : r[I.a1]) + '</td><td class="n">' + fmt(r[I.miles], 0) + '</td><td class="n">' + fmt(r[I.pax_t1], 0) + '</td><td class="n">' + fmt(r[I.fare_t0], 0) + ' → ' + fmt(r[I.fare_t1], 0) + ' $</td><td class="n">' + fmt(r[I.fare_mile_t0], 3) + ' → ' + fmt(r[I.fare_mile_t1], 3) + '</td><td>' + esc(name(r[I.carrier_lg_t1] || r[I.carrier_lg_t0])) + '</td></tr>';
        });
        h += '</table><p class="note">« — » : le marché n’est dans le tableau qu’à une prise. « ✈ Départ → Arrivée » ouvre la fiche d’un trajet.</p>';
      }
    }
    return h + '<p class="note">Source : DOT Consumer Airfare Report, tableau 1a, marchés aéroport-aéroport (domaine public). Moyenne trimestrielle, tarif aller simple moyen ; pas de tarif par jour de la semaine dans la source ' + gap('INCOMPLET : jour de la semaine') + '</p></div>';
  }
  window.UM_TRAVEL_FARECARD = { card: card };
})();
