/* v21.34 — Voyage: « fiche » of an airport with flight days Mon–Sun and scheduled departure times.
   Éric, chat, 3 Dec 2026, 11 h 42: « Mets les jours dans une fiche sur l'aéroport ». Push ordered by Éric, 3 Dec 2026, 10 h 27.
   Data: engine/data/travel-us-nyc-days.js (Claude, BTS via nycflights13 / nycflights23, CC0): routes from EWR, JFK and LGA, 2013 and 2023.
   - EWR, JFK, LGA: every route that leaves the airport, per year: destination, airline, days Mon–Sun (flights per day in the tooltip), departure times.
   - A destination served from NYC: the routes that arrive from EWR / JFK / LGA, and the gap flag for its own departures.
   - Every other airport: the visible gap flag [INCOMPLET : jours de vol]. Nothing is invented.
   The engine's fiche calls UM_TRAVEL_DAYS.card(iata) on the Voyage floor (engine.js, Class 1 fiche of a column system). */
(function () {
  var D = window.UM_TRAVEL_NYC_DAYS;
  var NYC = ['EWR', 'JFK', 'LGA'];
  var LET = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  var DAYN = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var AL = function (c) { return window.UM_AIRLINE_LABEL ? window.UM_AIRLINE_LABEL(c) : c; }; /* v21.37: « Name (CODE) », engine/data/travel-us-airline-names.js */
  var GAP = function (t) { return '<span class="um-gap-badge">' + esc(t) + '</span>'; };
  var C = { year: 0, origin: 1, dest: 2, in501: 3, airline: 4, sched: 5, oper: 6, mon: 7, motif: 14, days: 15, first: 16, last: 17, dep_first: 18, dep_med: 19, dep_last: 20, mi: 21 };
  function rows(pred) { return D && D.rows ? D.rows.filter(pred) : []; }
  function table(list, who) {
    /* list: rows; who = 'dest' (airport leaves, show destination) or 'origin' (airport receives, show origin) */
    var h = '<table class="um-days"><tr><th>' + (who === 'dest' ? 'Vers' : 'Depuis') + '</th><th>Cie</th>' +
      LET.map(function (l, i) { return '<th title="' + DAYN[i] + '">' + l + '</th>'; }).join('') + '<th>Départs</th></tr>';
    list.sort(function (a, b) { var ka = a[who === 'dest' ? C.dest : C.origin], kb = b[who === 'dest' ? C.dest : C.origin]; return ka < kb ? -1 : ka > kb ? 1 : a[C.airline] < b[C.airline] ? -1 : a[C.airline] > b[C.airline] ? 1 : 0; });
    list.forEach(function (r) {
      var cells = '';
      for (var i = 0; i < 7; i++) {
        var n = r[C.mon + i];
        cells += '<td class="' + (n ? 'on' : 'off') + '" title="' + DAYN[i] + ' : ' + n + ' vol' + (n > 1 ? 's' : '') + '">' + (n ? LET[i] : '·') + '</td>';
      }
      var out = who === 'dest' && !r[C.in501] ? ' <span class="um-out" title="absent des 501 aéroports">hors 501</span>' : '';
      h += '<tr data-days="' + esc(r[C.motif]) + '"><td>' + esc(r[who === 'dest' ? C.dest : C.origin]) + out + '</td><td>' + esc(AL(r[C.airline])) + '</td>' + cells +
        '<td class="dep" title="premier · médian · dernier départ programmé ; ' + r[C.sched] + ' vols programmés, ' + r[C.oper] + ' effectués, ' + r[C.days] + ' jours de service">' +
        esc(r[C.dep_first]) + ' · ' + esc(r[C.dep_med]) + ' · ' + esc(r[C.dep_last]) + '</td></tr>';
    });
    return h + '</table>';
  }
  function year(y, list, who, open) {
    return '<details class="um-days-y" data-year="' + y + '"' + (open ? ' open' : '') + '><summary>' + y + ' · ' + list.length + ' ligne' + (list.length > 1 ? 's' : '') + ' (route × compagnie)</summary>' +
      (list.length ? table(list, who) : '<p class="note">Aucun vol programmé cette année-là.</p>') + '</details>';
  }
  function card(iata) {
    iata = String(iata || '').toUpperCase();
    var src = D && D.meta ? D.meta.source : 'BTS via nycflights13 / nycflights23, CC0';
    var h = '<div class="um-days-card" data-iata="' + esc(iata) + '"><h2 style="margin-top:10px">Jours de vol · lun.–dim. <span>fiche Voyage</span></h2>';
    if (!D || !D.rows) return h + '<p class="note">' + GAP('INCOMPLET : jours de vol') + ' fichier de données absent.</p></div>';
    if (NYC.indexOf(iata) >= 0) {
      var o13 = rows(function (r) { return r[C.origin] === iata && r[C.year] === 2013; }), o23 = rows(function (r) { return r[C.origin] === iata && r[C.year] === 2023; });
      var out = {};
      o13.concat(o23).forEach(function (r) { if (!r[C.in501]) out[r[C.dest]] = 1; });
      var outl = Object.keys(out).sort();
      h += '<p class="note">Départs de ' + esc(iata) + ' : jours de la semaine où chaque route vole (lettre allumée = au moins un vol ; l’infobulle donne le nombre de vols), et premier · médian · dernier départ programmé. Deux prises : 2013 et 2023.</p>' +
        year(2013, o13, 'dest', false) + year(2023, o23, 'dest', true);
      h += '<p class="note">' + GAP('À VÉRIFIER') + ' PBI (Palm Beach) et MVY (Martha’s Vineyard) sont servis depuis New York mais absents des 501 aéroports ; ' +
        (outl.length ? 'lignes « hors 501 » ici : ' + esc(outl.join(', ')) + ' (SJU, STT, BQN, PSE sont des territoires hors États-Unis dans OurAirports : attendu).' : '') + '</p>';
    } else {
      var i13 = rows(function (r) { return r[C.dest] === iata && r[C.year] === 2013; }), i23 = rows(function (r) { return r[C.dest] === iata && r[C.year] === 2023; });
      h += '<p class="note">' + GAP('INCOMPLET : jours de vol') + ' les jours Mon–Sun et les horaires de cet aéroport au départ ne sont pas dans les données : seuls les départs de EWR, JFK et LGA le sont.</p>';
      if (i13.length || i23.length) {
        h += '<p class="note">Ce qui existe : les vols qui arrivent ici depuis New York (EWR, JFK, LGA).</p>' + year(2013, i13, 'origin', false) + year(2023, i23, 'origin', true);
      } else {
        h += '<p class="note">Aucun vol depuis New York (EWR, JFK, LGA) dans les deux prises, 2013 et 2023.</p>';
      }
    }
    h += '<p class="note src">Source : ' + esc(src) + '. Fichier de Claude (3 déc. 2026), SHA-256 ' + esc(D.meta ? D.meta.csv_sha256.slice(0, 8) + '…' + D.meta.csv_sha256.slice(-4) : '') + '.</p></div>';
    return h;
  }
  /* The fiche lives in the Outils drawer, « Lecture » (since v21.30). When an airport of the Voyage floor is selected, open that
     pane (and its « Fiche · lecture » section) once for that airport, so the card shows at once. Closing the pane stays possible; it reopens only for another airport. */
  var lastShown = '';
  function reveal() {
    var c = document.querySelector('#fiche .um-days-card');
    if (!c) { lastShown = ''; return; }
    var id = c.getAttribute('data-iata');
    if (id === lastShown) return;
    lastShown = id;
    if (typeof window.__umMoreText === 'function') { try { window.__umMoreText('um-rg-fiche'); } catch (e) {} }
    else { var b = document.querySelector('#um-tools [data-pane="lecture"]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }
    setTimeout(function () { try { c.scrollIntoView({ block: 'nearest' }); } catch (e) {} }, 50);
  }
  var prevSync = window.__umPickSync;
  window.__umPickSync = function () { if (typeof prevSync === 'function') { try { prevSync(); } catch (e) {} } reveal(); };
  window.UM_TRAVEL_DAYS = { card: card, nyc: NYC, rows: function () { return D ? D.rows : []; } };
})();
