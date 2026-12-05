/* um/engine/travel-route.js — Hub v21.35 — Claude, 3 Dec 2026. v21.38 (4 Dec 2026): fares from travel-us-fares-routes.js (DOT Table 1a), gaps per take. v21.39 (4 Dec 2026): the fare change in % (default) or in $.
   Éric, voice, 3 Dec 2026, 20 h 06: « kind of an option where you leave and where you land, just like something like an
   option, so we can observe how the system responds to that. » And, same call: the common denominator is the fare per
   passenger and the fare per mile (« we need those two options to be observable »), T₀ = the quarter before the latest
   report, T₁ = the latest report.
   What this file does, and only this, on the Voyage floors (travel-us, and travel-us-fares when that system is loaded):
   1. A small « Départ → Arrivée » option at the bottom left of the scene (two fields with the airports of the floor).
   2. Choosing both puts the two airports in evidence in the scene with the engine's own selection set (__umSetMany), so
      the scene responds; changing the pair releases the previous pair only (other picks are kept). ✕ releases the pair.
   3. A compact route card under the option: distance; fare per passenger and fare per mile at T₀ and T₁ with the change,
      passengers per day, largest and lowest-fare carriers (window.UM_TRAVEL_FARES, DOT Consumer Airfare Report, when
      loaded); flights and days Mon–Sun where a day file has the pair (window.UM_TRAVEL_NYC_DAYS, window.UM_TRAVEL_DAYS_MORE).
      A missing source is shown as a gap badge, never filled. Without a DOT distance, the great-circle distance from the
      airports' coordinates is shown and labelled as such.
   Nothing is removed. No engine file is changed. */
(function () {
  'use strict';
  var TRAVEL = { 'travel-us': 1, 'travel-us-fares': 1 };
  var LET = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  var DAYN = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  var pair = [];           /* refs this file put in evidence */
  var bar = null, card = null, lastSys = '';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function gap(t) { return '<span class="um-gap-badge">' + esc(t) + '</span>'; }
  function sysId() { try { return typeof window.__umAggSys === 'function' ? window.__umAggSys() : ''; } catch (e) { return ''; } }
  function items() { try { var a = window.__umAggregates && window.__umAggregates(); return a && a.c1Items ? a.c1Items : []; } catch (e) { return []; } }
  function lib(id) { var L = window.LIB || []; for (var i = 0; i < L.length; i++) if (L[i] && L[i].id === id) return L[i]; return null; }
  function airport(iata) {
    var L = lib('travel-us'); if (!L || !L.data) return null;
    var t = L.data.t, cols = L.data.cols, la = cols.indexOf('lat'), lo = cols.indexOf('lon');
    for (var i = 0; i < t.length; i++) if (t[i].s === iata) return { s: t[i].s, a: t[i].a, al: t[i].al, lat: t[i].st[0][la], lon: t[i].st[0][lo] };
    return null;
  }
  function gcMiles(a, b) {
    if (!a || !b || a.lat == null || b.lat == null) return null;
    var r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r;
    var h = Math.sin(dl / 2) * Math.sin(dl / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) * Math.sin(dn / 2);
    return 3958.8 * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  function fmt(v, d) { return v == null || v === '' || isNaN(v) ? '—' : (+v).toLocaleString('fr-CA', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  /* v21.39 (Éric, voice, 4 Dec 2026, 14 h 35): the fare change T₀ → T₁ in % (default) or in $, per the toggle (window.UM_FARE_CHANGE) */
  function fareMode() { try { return window.UM_FARE_CHANGE && window.UM_FARE_CHANGE.mode() === 'usd' ? 'usd' : 'pct'; } catch (e) { return 'pct'; } }
  function fdelta(a, b, d) {
    if (a == null || b == null || isNaN(a) || isNaN(b)) return '';
    var x = b - a, p = a ? (100 * x / a) : null, cls = x > 0 ? 'up' : x < 0 ? 'dn' : '';
    if (fareMode() === 'usd') return ' <span class="tr-d ' + cls + '">' + (x > 0 ? '+' : '') + fmt(x, d) + ' $</span>';
    return p == null ? '' : ' <span class="tr-d ' + cls + '">' + (x > 0 ? '+' : '') + fmt(p, 1) + ' %</span>';
  }
  function delta(a, b, d) {
    if (a == null || b == null || isNaN(a) || isNaN(b)) return '';
    var x = b - a, p = a ? (100 * x / a) : null;
    return ' <span class="tr-d ' + (x > 0 ? 'up' : x < 0 ? 'dn' : '') + '">' + (x > 0 ? '+' : '') + fmt(x, d) + (p == null ? '' : ' (' + (x > 0 ? '+' : '') + fmt(p, 1) + ' %)') + '</span>';
  }

  /* --- sources --- */
  function fareRow(a, b) {
    var F = window.UM_TRAVEL_FARES; if (!F || !F.rows) return null;
    var c = F.meta.cols, i1 = c.indexOf('a1'), i2 = c.indexOf('a2');
    for (var i = 0; i < F.rows.length; i++) {
      var r = F.rows[i];
      if ((r[i1] === a && r[i2] === b) || (r[i1] === b && r[i2] === a)) { var o = {}; c.forEach(function (k, j) { o[k] = r[j]; }); return o; }
    }
    return null;
  }
  function dayRows(a, b) {
    var out = [];
    [window.UM_TRAVEL_NYC_DAYS, window.UM_TRAVEL_DAYS_MORE].forEach(function (D) {
      if (!D || !D.rows) return;
      D.rows.forEach(function (r) { if (r[1] === a && r[2] === b) out.push({ r: r, kind: D.meta && D.meta.dep_time_kind || 'programmé' }); });
    });
    return out;
  }

  /* --- card --- */
  function render(a, b) {
    var A = airport(a), B = airport(b);
    var h = '<div class="tr-h"><b data-ap="' + esc(a) + '" role="button" tabindex="0" title="Montrer cet aéroport dans la scène">' + esc(a) + '</b> → <b data-ap="' + esc(b) + '" role="button" tabindex="0" title="Montrer cet aéroport dans la scène">' + esc(b) + '</b>' + /* v21.43: the codes point at their objects in the scene */
      '<span class="tr-sub">' + esc(A ? A.al : '') + ' → ' + esc(B ? B.al : '') + '</span></div>';
    var F = window.UM_TRAVEL_FARES, fr = fareRow(a, b);
    var miles = fr && fr.miles != null ? fr.miles : null;
    if (miles != null) h += '<p>Distance : <b>' + fmt(miles, 0) + ' milles</b> (sans escale, DOT)</p>';
    else { var g = gcMiles(A, B); h += '<p>Distance : ' + (g == null ? '—' : '<b>' + fmt(g, 0) + ' milles</b> à vol d’oiseau (calculée des coordonnées ; pas la distance DOT)') + '</p>'; }
    if (!F) {
      h += '<p>' + gap('INCOMPLET : tarifs') + ' tarif par passager et tarif au mille : la table DOT (Consumer Airfare Report) n’est pas encore chargée.</p>';
    } else if (!fr) {
      h += '<p>' + gap('INCOMPLET : marché') + ' ce couple n’est pas dans la table DOT ' + esc(F.meta.t0) + ' / ' + esc(F.meta.t1) + ' (marchés sous le seuil de la table).</p>';
    } else {
      var nm = function (k) { if (k && window.UM_AIRLINE_LABEL && window.UM_AIRLINE_NAMES[k]) return esc(window.UM_AIRLINE_LABEL(k)); /* v21.37: « Name (CODE) » */ return k ? esc(k) + (F.meta.names && F.meta.names[k] ? ' · ' + esc(F.meta.names[k]) : '') : '—'; };
      h += '<table class="tr-t"><tr><th></th><th>T₀ · ' + esc(F.meta.t0) + '</th><th>T₁ · ' + esc(F.meta.t1) + '</th></tr>' +
        '<tr><td>Tarif par passager</td><td>' + fmt(fr.fare_t0, 2) + ' $</td><td>' + fmt(fr.fare_t1, 2) + ' $' + fdelta(fr.fare_t0, fr.fare_t1, 2) + '</td></tr>' +
        '<tr><td>Tarif au mille</td><td>' + fmt(fr.fare_mile_t0, 3) + ' $</td><td>' + fmt(fr.fare_mile_t1, 3) + ' $' + fdelta(fr.fare_mile_t0, fr.fare_mile_t1, 3) + '</td></tr>' +
        '<tr><td>Passagers par jour</td><td>' + fmt(fr.pax_t0, 0) + '</td><td>' + fmt(fr.pax_t1, 0) + delta(fr.pax_t0, fr.pax_t1, 0) + '</td></tr>' +
        '<tr><td>Plus gros transporteur</td><td>' + nm(fr.carrier_lg_t0) + '</td><td>' + nm(fr.carrier_lg_t1) + '</td></tr>' +
        '<tr><td>Tarif le plus bas</td><td>' + nm(fr.carrier_low_t0) + (fr.fare_low_t0 != null ? ' · ' + fmt(fr.fare_low_t0, 2) + ' $' : '') + '</td><td>' + nm(fr.carrier_low_t1) + (fr.fare_low_t1 != null ? ' · ' + fmt(fr.fare_low_t1, 2) + ' $' : '') + '</td></tr></table>' +
        (fr.fare_t0 == null ? '<p class="tr-note">' + gap('INCOMPLET : T₀ du marché') + ' hors des 1 000 premiers marchés de ' + esc(F.meta.t0) + '.</p>' : '') +
        (fr.fare_t1 == null ? '<p class="tr-note">' + gap('INCOMPLET : T₁ du marché') + ' hors des 1 000 premiers marchés de ' + esc(F.meta.t1) + '.</p>' : '') +
        '<p class="tr-note">Marché DOT ' + esc(fr.a1 || '') + ' ↔ ' + esc(fr.a2 || '') + ', non orienté (aller ou retour, tarif aller simple moyen). Moyenne trimestrielle : le tarif par jour de la semaine n’existe pas dans la source ' + gap('INCOMPLET : jour de la semaine') + '</p>';
    }
    var dr = dayRows(a, b);
    if (dr.length) {
      h += '<p class="tr-s">Vols ' + esc(a) + ' → ' + esc(b) + ' (jours où la route vole)</p><table class="tr-t tr-days"><tr><th>Année</th><th>Cie</th>' + LET.map(function (l, i) { return '<th title="' + DAYN[i] + '">' + l + '</th>'; }).join('') + '<th>Vols</th><th>Départs</th></tr>';
      dr.sort(function (x, y) { return x.r[0] - y.r[0] || (x.r[4] < y.r[4] ? -1 : 1); }).forEach(function (o) {
        var r = o.r, cells = '';
        for (var i = 0; i < 7; i++) cells += '<td class="' + (r[7 + i] ? 'on' : 'off') + '" title="' + DAYN[i] + ' : ' + r[7 + i] + '">' + (r[7 + i] ? LET[i] : '·') + '</td>';
        h += '<tr><td>' + esc(r[0]) + '</td><td>' + esc(window.UM_AIRLINE_LABEL ? window.UM_AIRLINE_LABEL(r[4]) : r[4]) + '</td>' + cells + '<td>' + esc(r[5]) + '</td><td title="premier · médian · dernier départ ' + esc(o.kind) + '">' + esc(r[18]) + ' · ' + esc(r[19]) + ' · ' + esc(r[20]) + (o.kind !== 'programmé' ? ' <i>(' + esc(o.kind) + ')</i>' : '') + '</td></tr>';
      });
      h += '</table>';
    } else {
      h += '<p>' + gap('INCOMPLET : jours de vol') + ' aucun fichier de jours n’a ce départ (seulement EWR, JFK, LGA' + (window.UM_TRAVEL_DAYS_MORE ? ', SEA, PDX, IAH, HOU' : '') + ').</p>';
    }
    return h;
  }

  /* --- evidence in the scene --- */
  function refOf(iata) { var it = items(); for (var i = 0; i < it.length; i++) if (it[i].name === iata) return { kind: 1, idx: it[i].idx }; return null; }
  function release() { if (pair.length && typeof window.__umSetMany === 'function') { try { window.__umSetMany(pair, false); } catch (e) {} } pair = []; if (window.__umBoardPaint) try { window.__umBoardPaint(); } catch (e) {} }
  function apply() {
    var a = (bar.querySelector('#tr-from').value || '').trim().toUpperCase().split(/\s/)[0];
    var b = (bar.querySelector('#tr-to').value || '').trim().toUpperCase().split(/\s/)[0];
    release();
    if (!a || !b) { card.hidden = true; return; }
    if (a === b) { card.innerHTML = '<p>' + gap('À VÉRIFIER') + ' départ et arrivée identiques.</p>'; card.hidden = false; return; }
    var ra = refOf(a), rb = refOf(b);
    var miss = [!ra ? a : null, !rb ? b : null].filter(Boolean);
    pair = [ra, rb].filter(Boolean);
    if (pair.length && typeof window.__umSetMany === 'function') { try { window.__umSetMany(pair, true); } catch (e) {} }
    if (typeof window.__umPickSync === 'function') try { window.__umPickSync(); } catch (e) {}
    card.innerHTML = (miss.length ? '<p>' + gap('INCOMPLET') + ' absent de cet étage : ' + esc(miss.join(', ')) + '</p>' : '') + render(a, b);
    card.hidden = false;
    window.__umTravelRoute = { from: a, to: b, refs: pair.slice() };
  }

  function options() {
    var it = items().slice().sort(function (x, y) { return x.name < y.name ? -1 : 1; });
    return it.map(function (x) { var A = airport(x.name); return '<option value="' + esc(x.name) + '">' + esc(x.name + (A ? ' · ' + A.al : '')) + '</option>'; }).join('');
  }
  function build() {
    bar = document.createElement('div'); bar.id = 'um-travel-route'; bar.hidden = true;
    bar.innerHTML = '<span class="tr-i" title="Trajet : départ → arrivée">✈</span>' +
      '<input id="tr-from" list="tr-list" placeholder="Départ" aria-label="Départ" autocomplete="off" size="9">' +
      '<span class="tr-ar">→</span><input id="tr-to" list="tr-list" placeholder="Arrivée" aria-label="Arrivée" autocomplete="off" size="9">' +
      '<button type="button" id="tr-swap" title="Inverser">⇄</button><button type="button" id="tr-x" title="Relâcher le trajet">✕</button>' +
      '<datalist id="tr-list"></datalist><div id="tr-card" hidden></div>';
    document.body.appendChild(bar);
    card = bar.querySelector('#tr-card');
    ['#tr-from', '#tr-to'].forEach(function (s) { bar.querySelector(s).addEventListener('change', apply); });
    bar.querySelector('#tr-swap').addEventListener('click', function () { var f = bar.querySelector('#tr-from'), t = bar.querySelector('#tr-to'), v = f.value; f.value = t.value; t.value = v; apply(); });
    bar.querySelector('#tr-x').addEventListener('click', function () { bar.querySelector('#tr-from').value = ''; bar.querySelector('#tr-to').value = ''; release(); card.hidden = true; window.__umTravelRoute = null; });
  }
  function tick() {
    var id = sysId(), on = !!TRAVEL[id];
    if (!bar) { if (!document.body) return; build(); }
    if (id !== lastSys) {
      lastSys = id; pair = [];
      if (on) { bar.querySelector('#tr-list').innerHTML = options(); if (bar.querySelector('#tr-from').value && bar.querySelector('#tr-to').value) apply(); }
      else { card.hidden = true; }
    }
    bar.hidden = !on;
  }
  window.addEventListener('um-fare-change', function () { if (bar && !card.hidden && window.__umTravelRoute) apply(); }); /* v21.39 */
  setInterval(tick, 700);
  if (document.readyState !== 'loading') tick(); else document.addEventListener('DOMContentLoaded', tick);
  window.UM_TRAVEL_ROUTE = { apply: function (a, b) { if (!bar) build(); bar.querySelector('#tr-from').value = a; bar.querySelector('#tr-to').value = b; apply(); return window.__umTravelRoute; }, render: render };

  var css = document.createElement('style'); css.id = 'um-travel-route-css';
  css.textContent = '#um-travel-route{position:fixed;left:10px;bottom:10px;z-index:40;max-width:min(360px,calc(100vw - 20px));font:13px/1.35 system-ui,sans-serif;color:#e9edf5;background:rgba(14,18,28,.86);border:1px solid #2c3448;border-radius:8px;padding:5px 6px;box-shadow:0 2px 0 #0a0d14,0 4px 14px rgba(0,0,0,.45)}'
    + '#um-travel-route[hidden]{display:none}#um-travel-route .tr-i{margin:0 4px 0 2px;color:#e8c872}#um-travel-route .tr-ar{margin:0 3px;color:#9aa3b8}'
    + '#um-travel-route input{width:6.5em;background:#0b0f18;color:#fff;border:1px solid #3a4560;border-radius:5px;padding:3px 5px;font:600 13px system-ui,sans-serif}'
    + '#um-travel-route button{margin-left:4px;background:linear-gradient(#2a3247,#1b2131);color:#e9edf5;border:1px solid #3a4560;border-radius:5px;padding:2px 6px;box-shadow:0 2px 0 #0a0d14;cursor:pointer}'
    + '#um-travel-route button:active{transform:translateY(1px);box-shadow:0 1px 0 #0a0d14}'
    + '#tr-card{margin-top:6px;max-height:45vh;overflow:auto;border-top:1px solid #2c3448;padding-top:5px}#tr-card p{margin:4px 0}'
    + '#tr-card .tr-h b{color:#ffe9a8;font-size:15px}#tr-card .tr-sub{display:block;color:#9aa3b8;font-size:12px}'
    + '#tr-card .tr-t{border-collapse:collapse;width:100%;font-size:12.5px}#tr-card .tr-t th,#tr-card .tr-t td{padding:2px 4px;border-bottom:1px solid #222a3b;text-align:left}'
    + '#tr-card .tr-days td.on{color:#ffe9a8;font-weight:700}#tr-card .tr-days td.off{color:#4a5368}'
    + '#tr-card .tr-d.up{color:#f08a7a}#tr-card .tr-d.dn{color:#7fd19a}#tr-card .tr-note{color:#9aa3b8;font-size:12px}#tr-card .tr-s{font-weight:700;margin-top:8px}'
    + '#tr-card .um-gap-badge{display:inline-block;background:#e0533f;color:#fff;font:700 11px/1.2 system-ui,sans-serif;padding:1px 5px;border-radius:4px;margin:0 4px 0 0}'
    + '@media (max-width:600px){#um-travel-route{left:6px;right:6px;bottom:6px;max-width:none}#tr-card{max-height:34vh}}';
  document.head.appendChild(css);
})();
