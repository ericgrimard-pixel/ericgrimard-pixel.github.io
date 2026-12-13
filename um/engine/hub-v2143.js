/* Hub v21.43 — Éric, voice, 5 Dec 2026, 14 h 42 – 14 h 46 (Toronto). Four requests, one file; nothing is deleted, ids and handlers stay.
   1. EVERY PANEL CAN BE CLOSED WITH ITS OWN CLOSE CONTROL. Measured causes (headless Chromium, desktop 1440×900 / 1280×800 and phone 390×844):
      - a panel's × was under another panel (the Outils drawer, z-index 65, covered the Fiche window's × and the objects panel's ×; the
        Gaussian window covered the top bar): the panels now sit side by side, none over another's controls (section 2);
      - on a phone the header is taller than the screen, so the Outils drawer (fixed, placed under the header) opened below the screen and
        its « Fermer » could not be reached: on a phone the drawer and the Fiche are now bottom sheets inside the screen.
      Escape closes only the Gaussian window (existing behaviour); it is not extended to the other panels (not requested).
   2. THE CONTROL PANELS NO LONGER LIE OVER THE SYSTEM VIEW. The Fiche window, the Outils drawer and the Gaussian window are docked: the scene
      (#stage) is narrowed by the width they take, so the controls and the scene are visible together. A panel moved by hand stays where it was put.
      On a phone the Fiche and the drawer are bottom sheets and the page keeps room under the scene for them.
   3. « Départ » and « Arrivée » (and ⇄ / Relâcher) sit at the very top of the Fiche window, nowhere else; « Variation T₀ → T₁ » (% / $) follows
      them there. The same elements, moved. Every code in the Fiche (an airport, a route's two ends, a waypoint) points at its object in the
      scene, and the object selected in the scene lights up its entries in the Fiche.
   4. TRAJETS (Class 1 journeys), computed on selection only. A journey is a DOT market between two airports (window.UM_TRAVEL_FARES). Nothing is
      listed or drawn by default: a journey object is built only for the selection — the airport chosen (Départ, or selected in the scene), the
      markets between 2–3 selected airports, or, once Départ and Arrivée are both chosen, the stopovers (A → W → B), step by step.
      Ranking (existing fields only): from one airport, fare per mile at T₁ (fare_mile_t1) ascending; for a stopover, the sum of the two legs' fare
      per passenger at T₁ (fare_t1) ascending, detour (legs' non-stop miles ÷ direct miles) shown. Five at most. A leg without the field is not
      ranked and is counted under [INCOMPLET]. Never an invented figure. The two legs' sum is NOT a through fare. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  /* v21.44: the engine ties every listener added while a system runs to that run (engine.js, BOOT.ac) and drops it at the next
     switch of system; these buttons and handlers live across systems, so their listeners carry their own signal (they were lost
     after a change of universe: the codes that point at the scene, the docking on resize, the Trajets stopped answering). */
  var KEEP = { signal: new AbortController().signal };
  var TRAVEL = { 'travel-us': 1, 'travel-us-fares': 1, 'travel-us-fares-cities': 1 };
  var ROUTE_FLOORS = { 'travel-us': 1, 'travel-us-fares': 1 };
  var K = 5;                  /* candidates shown at most */
  var MAXSEL = 3;             /* markets between selected airports are read for at most 3 airports */
  var MINW = 340;             /* narrowest scene the docking tries to keep, px */

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function gap(t) { return '<span class="um-gap-badge">' + esc(t) + '</span>'; }
  function fmt(v, d) { return v == null || v === '' || isNaN(v) ? '—' : (+v).toLocaleString('fr-CA', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function sysId() { try { return typeof window.__umAggSys === 'function' ? window.__umAggSys() : ''; } catch (e) { return ''; } }

  /* ---------------------------------------------------------------- CSS */
  var css = document.createElement('style'); css.id = 'um-v2143-css';
  css.textContent =
    /* the route bar and the fare toggle, moved into the Fiche window */
    '#um-fiche-win #um-travel-route{position:static!important;left:auto;bottom:auto;max-width:none;width:auto;margin:0 0 6px;padding:0 0 6px;background:transparent;border:0;border-bottom:1px solid #2c3448;box-shadow:none;display:flex;flex-wrap:wrap;align-items:center;gap:4px}'
    + '#um-fiche-win #um-travel-route[hidden]{display:none!important}#um-fiche-win #um-travel-route>.um-wx{display:none!important}'
    + '#um-fiche-win #um-travel-route input{flex:1 1 5.5em;min-width:0;width:auto}'
    + '#um-fiche-win #um-fare-change{position:static!important;left:auto;bottom:auto;margin:0 0 6px;padding:0 0 6px;background:transparent;border:0;border-bottom:1px solid #2c3448;border-radius:0}'
    + '#um-fiche-win #um-fare-change[hidden]{display:none!important}#um-fiche-win #um-fare-change>.um-wx{display:none!important}'
    + 'body.um-fc-on #hub-up{left:10px!important}' /* the « ↑ Voyage » return is no longer under a bottom-left window */
    /* entries of the Fiche that point at an object of the scene */
    + '#um-fiche-win [data-ap]{cursor:pointer;text-decoration:underline dotted #9aa3b8;text-underline-offset:2px;border-radius:3px}'
    + '#um-fiche-win [data-ap]:hover,#um-fiche-win [data-ap]:focus-visible{background:#2a3247;outline:none}'
    + '#um-fiche-win [data-ap].um-on{background:#e8c872;color:#1b2131;text-decoration:none;padding:0 3px}'
    + '#um-fiche-win [data-jr]{cursor:pointer}#um-fiche-win [data-jr]:hover{background:#171e2e}#um-fiche-win [data-jr].um-on,#um-fiche-win tr.um-on{background:#2a2210}'
    /* TRAJETS */
    + '#um-jr{margin:0 0 8px;padding:0 0 6px;border-bottom:1px solid #2c3448;font:12.5px/1.35 system-ui,sans-serif}'
    + '#um-jr[hidden]{display:none!important}#um-jr .jr-h{font:700 12px system-ui,sans-serif;color:#e8c872;letter-spacing:.03em;margin:0 0 3px}'
    + '#um-jr .jr-h span{font-weight:400;color:#9aa3b8;letter-spacing:0}#um-jr .jr-seq{margin:2px 0 4px;color:#9aa3b8}'
    + '#um-jr .jr-seq b{color:#ffe9a8}#um-jr .jr-seq button{margin:0 2px;padding:0 6px;font:600 12px system-ui,sans-serif;border:1px solid #3a4560;border-radius:10px;background:#1b2131;color:#ffe9a8;cursor:pointer}'
    + '#um-jr table{border-collapse:collapse;width:100%}#um-jr th,#um-jr td{padding:2px 4px;border-bottom:1px solid #222a3b;text-align:left}#um-jr th{color:#9aa3b8;font-weight:600}'
    + '#um-jr td.n{text-align:right;font-variant-numeric:tabular-nums}#um-jr tr[data-jr],#um-jr tr[data-wp]{cursor:pointer}#um-jr tr[data-jr]:hover,#um-jr tr[data-wp]:hover{background:#171e2e}'
    + '#um-jr tr.um-on{background:#2a2210}#um-jr .jr-note{margin:3px 0 0;color:#9aa3b8;font-size:12px}'
    + '#um-jr .um-gap-badge{display:inline-block;background:#e0533f;color:#fff;font:700 11px/1.2 system-ui,sans-serif;padding:1px 5px;border-radius:4px;margin:0 4px 0 0}'
    /* the Gaussian window, docked beside the scene (desktop): under the top bar, as tall as the scene */
    + '#um-fiche-win{box-sizing:border-box}'
    + 'body.um-gd #left>.panel:last-child{top:var(--um-gt)!important;max-height:var(--um-gh)!important;width:var(--um-gw,320px)!important}'
    + '@media (min-width:981px){#um-drawer{box-sizing:border-box;width:var(--um-dw,440px)}}'
    /* narrower right column when the scene would otherwise get too narrow */
    + 'body.um-rw .app:not(.noR){grid-template-columns:auto minmax(0,1fr) 280px}body.um-rw .app.noL:not(.noR){grid-template-columns:0 minmax(0,1fr) 280px}'
    /* phone: the Fiche and the Outils drawer are bottom sheets inside the screen; the page keeps room under the scene */
    + '@media (max-width:980px){#um-fiche-win{left:8px!important;right:8px!important;width:auto!important;top:auto!important;bottom:8px!important;max-height:40vh!important}'
    + '#um-drawer{top:auto!important;bottom:8px;max-height:46vh!important;box-sizing:border-box;width:calc(100vw - 16px)!important}body{padding-bottom:var(--um-dockh,0px)}}';
  document.head.appendChild(css);

  /* ---------------------------------------------------------------- 2. docking */
  function vis(el) { if (!el || el.hidden) return false; var r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden'; }
  function gaussPanel() { var l = $('left'); return l ? l.lastElementChild : null; }
  var lastFit = { fit: true, w: 0 };
  function layout() {
    var app = document.querySelector('.app'), st = $('stage'); if (!app || !st || document.body.classList.contains('um-menu')) return;
    var body = document.body, win = $('um-fiche-win'), dr = $('um-drawer'), g = gaussPanel(), rt = $('right');
    var winOn = vis(win), drOn = !!(dr && !dr.hidden && vis(dr));
    if (innerWidth <= 980) {                                       /* phone: bottom sheets */
      st.style.marginLeft = ''; st.style.marginRight = ''; st.style.marginBottom = ''; body.classList.remove('um-rw', 'um-gd');
      var wh = winOn ? Math.round(win.getBoundingClientRect().height) + 16 : 0, dh = drOn ? Math.round(dr.getBoundingClientRect().height) + 16 : 0;
      if (drOn && winOn) dr.style.setProperty('bottom', (wh + 8) + 'px', 'important'); else if (dr) dr.style.removeProperty('bottom');
      document.documentElement.style.setProperty('--um-dockh', (wh + dh) + 'px');
      lastFit = { fit: true, w: Math.round(st.getBoundingClientRect().width) };
      return;
    }
    document.documentElement.style.setProperty('--um-dockh', '0px');
    if (dr) dr.style.removeProperty('bottom');
    st.style.marginLeft = '0px'; st.style.marginRight = '0px'; st.style.marginBottom = '0px'; body.classList.remove('um-rw');
    /* v21.68 (Éric, voix, 13 déc. 2026): the Fiche is a horizontal rink (hub-v2168.js). It no longer takes a column beside the scene:
       it lies as a band under the scene, as wide as the scene, and the scene gives up that height instead. Without hub-v2168: as before. */
    var RK = !!(window.__umRink && window.__umRink.on());
    var moved = !!(win && win.dataset.moved);
    var gMoved = !!(g && g.style.left);                              /* the engine sets left only when the person moved it */
    var gOn = !!(app.classList.contains('gOpen') && g && vis(g) && !gMoved);
    var fw = innerWidth < 1380 ? 320 : 360, gw = 320, ml = 0, mr = 0, narrow = false, dockL = 0, sr = null, rtW = rt ? rt.getBoundingClientRect().width : 0;
    var rtOn0 = rt && !app.classList.contains('noR') && rtW > 2;
    document.documentElement.style.setProperty('--um-gw', '320px');
    /* the drawer is as wide as the objects column it stands over, so it takes no scene of its own */
    if (dr) document.documentElement.style.setProperty('--um-dw', (rtOn0 ? Math.round(Math.max(280, rtW)) : 340) + 'px');
    for (var pass = 0; pass < 6; pass++) {
      document.documentElement.style.setProperty('--um-gw', gw + 'px');
      sr = st.getBoundingClientRect();
      var rtOn = rt && !app.classList.contains('noR') && rt.getBoundingClientRect().width > 2;
      var Lr = rtOn ? rt.getBoundingClientRect().left : innerWidth - 16;
      var dl = drOn ? dr.getBoundingClientRect().left : Infinity;
      dockL = Math.min(Lr, dl);
      var reserve = winOn && !moved && !RK ? fw + 8 : 0;
      mr = Math.max(0, sr.right - (dockL - 10 - reserve));
      ml = gOn ? Math.max(0, (g ? Math.round(g.getBoundingClientRect().left) : 86) + gw + 10 - sr.left) : 0; /* v21.51: the window's own left edge (the icon column is wider) */
      var w = sr.width - ml - mr;
      if (w < MINW && rtOn && !narrow) { narrow = true; body.classList.add('um-rw'); if (dr) document.documentElement.style.setProperty('--um-dw', '280px'); continue; }
      if (w < MINW && fw > 300) { fw = 300; continue; }
      if (w < MINW && gOn && gw > 280) { gw = 280; continue; }
      break;
    }
    st.style.marginLeft = ml + 'px'; st.style.marginRight = mr + 'px';
    sr = st.getBoundingClientRect();
    if (RK && winOn && !moved) {
      var vueOn = body.classList.contains('um-vue');
      var area = vueOn ? { left: 8, width: innerWidth - 16, bottom: innerHeight - 8, height: innerHeight - 16 } : { left: sr.left, width: sr.width, bottom: sr.bottom - 4, height: sr.height };
      var rkH = window.__umRink.place(win, area, vueOn);
      if (!vueOn && rkH) { st.style.marginBottom = (rkH + 8) + 'px'; sr = st.getBoundingClientRect(); }
    } else if (winOn && !moved) {
      win.style.width = fw + 'px'; win.style.left = 'auto'; win.style.right = Math.round(innerWidth - (dockL - 8)) + 'px';
      win.style.top = Math.round(sr.top) + 'px'; win.style.maxHeight = Math.max(160, Math.round(sr.height)) + 'px';
    }
    body.classList.toggle('um-gd', gOn);
    if (gOn) { document.documentElement.style.setProperty('--um-gt', Math.round(sr.top) + 'px'); document.documentElement.style.setProperty('--um-gh', Math.max(200, Math.round(sr.height)) + 'px'); }
    lastFit = { fit: Math.round(sr.width) >= Math.min(MINW, 300) || !(winOn || drOn || gOn), w: Math.round(sr.width) };
  }
  window.__umDock = { layout: layout, fit: function () { return lastFit; } };

  /* ---------------------------------------------------------------- 3. Départ / Arrivée at the top of the Fiche */
  var jrEl = null, firstOpen = {};
  function arrange() {
    var win = $('um-fiche-win'); if (!win) return;
    var body = win.querySelector('.fw-b'); if (!body) return;
    if (!jrEl) { jrEl = document.createElement('section'); jrEl.id = 'um-jr'; jrEl.hidden = true; jrEl.setAttribute('aria-label', 'Trajets de la sélection'); }
    var order = [$('um-travel-route'), $('um-fare-change'), jrEl, $('tr-card'), $('fiche')];
    var pos = 0;
    order.forEach(function (el) { if (!el) return; if (body.children[pos] !== el) body.insertBefore(el, body.children[pos] || null); pos++; });
    /* a Voyage floor opens the Fiche once, so that its first controls (Départ, Arrivée) are reachable without a search; × closes it, Fiche ▣ brings it back */
    var id = sysId();
    if (ROUTE_FLOORS[id] && !firstOpen[id] && window.__umWin && !window.__umWin.closed().some(function (k) { return k === 'um-fiche-win'; })) {
      firstOpen[id] = true; win.hidden = false; window.__umWin.open('um-fiche-win');
    }
  }

  /* ---------------------------------------------------------------- 3b. the Fiche ↔ the scene */
  function items() { try { var a = window.__umAggregates && window.__umAggregates(); return a && a.c1Items ? a.c1Items : []; } catch (e) { return []; } }
  function refOf(code) { var it = items(); for (var i = 0; i < it.length; i++) if (it[i].name === code) return { kind: 1, idx: it[i].idx }; return null; }
  function nameOf(ref) { if (!ref || ref.kind !== 1) return ''; var it = items(); for (var i = 0; i < it.length; i++) if (it[i].idx === ref.idx) return it[i].name; return ''; }
  function focusAirport(code) { var r = refOf(code); if (r && typeof window.__umSelect === 'function') { window.__umSelect(r); return true; } return false; }
  var selMemo = { t: 0, v: [] };
  function selected() {                                       /* airports selected in the scene: the focused one, and the picked ones */
    var now = Date.now(); if (now - selMemo.t < 120) return selMemo.v.slice();
    var out = [], seen = {};
    try {
      var p = window.__umProbe ? window.__umProbe() : null, s = p && (p.sel || p.focus);
      if (s && s.kind === 1) { var n = nameOf(s); if (n) { out.push(n); seen[n] = 1; } }
      if (typeof window.__umPicked === 'function') items().forEach(function (it) { if (!seen[it.name] && window.__umPicked({ kind: 1, idx: it.idx })) { out.push(it.name); seen[it.name] = 1; } });
    } catch (e) {}
    selMemo = { t: now, v: out.slice() };
    return out;
  }
  function paintOn() {
    var win = $('um-fiche-win'); if (!win) return;
    var sel = selected(), set = {}; sel.forEach(function (c) { set[c] = 1; });
    win.querySelectorAll('[data-ap]').forEach(function (e) { e.classList.toggle('um-on', !!set[e.getAttribute('data-ap')]); });
    win.querySelectorAll('tr[data-jr]').forEach(function (e) { var ps = e.getAttribute('data-jr').split('|'); e.classList.toggle('um-on', !!(set[ps[0]] && set[ps[1]])); });
  }
  function onClick(e) {
    var t = e.target; if (!t || !t.closest) return;
    var ap = t.closest('[data-ap]');
    if (ap && ap.closest('#um-fiche-win')) { e.stopPropagation(); if (!focusAirport(ap.getAttribute('data-ap'))) ap.title = 'Absent de cet étage : pas d’objet à montrer dans la scène'; paintOn(); return; }
    var wp = t.closest('tr[data-wp]');
    if (wp && wp.closest('#um-jr')) { addStep(wp.getAttribute('data-wp')); return; }
    var jr = t.closest('tr[data-jr]');
    if (jr && jr.closest('#um-fiche-win')) { var ps = jr.getAttribute('data-jr').split('|'); if (window.UM_TRAVEL_ROUTE && ps.length === 2) { window.UM_TRAVEL_ROUTE.apply(ps[0], ps[1]); } return; }
    var chip = t.closest('button[data-cut]');
    if (chip && chip.closest('#um-jr')) { cutSeq(+chip.getAttribute('data-cut')); }
  }
  document.addEventListener('click', onClick, { capture: true, signal: KEEP.signal });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return; var t = e.target;
    if (t && t.matches && t.matches('#um-fiche-win [data-ap]')) { e.preventDefault(); t.click(); }
  }, KEEP);

  /* ---------------------------------------------------------------- 4. TRAJETS, on selection only */
  var STATS = { materialized: 0, rendered: 0, scanned: 0 };
  function F() { var f = window.UM_TRAVEL_FARES; return f && f.rows && f.meta ? f : null; }
  function I() { var c = F().meta.cols, o = {}; c.forEach(function (k, i) { o[k] = i; }); return o; }
  function touching(code) {                                      /* markets with the airport at one end; no stored list, no index */
    var f = F(), ix = I(), out = [], rows = f.rows;
    for (var i = 0; i < rows.length; i++) { var r = rows[i]; if (r[ix.a1] === code || r[ix.a2] === code) out.push(r); }
    STATS.scanned += rows.length;
    return out;
  }
  function other(r, ix, code) { return r[ix.a1] === code ? r[ix.a2] : r[ix.a1]; }
  function journey(r, ix, from) {                                 /* one Class 1 journey, built only for what is shown */
    STATS.materialized++;
    return { id: from + '→' + other(r, ix, from), cls: 1, from: from, to: other(r, ix, from), miles: r[ix.miles], fare0: r[ix.fare_t0], fare1: r[ix.fare_t1],
      fmile0: r[ix.fare_mile_t0], fmile1: r[ix.fare_mile_t1], pax1: r[ix.pax_t1], pax0: r[ix.pax_t0], carrier1: r[ix.carrier_lg_t1] || r[ix.carrier_lg_t0] || null };
  }
  function pair(a, b) { var f = F(), ix = I(), rows = f.rows; for (var i = 0; i < rows.length; i++) { var r = rows[i]; if ((r[ix.a1] === a && r[ix.a2] === b) || (r[ix.a1] === b && r[ix.a2] === a)) return r; } STATS.scanned += rows.length; return null; }

  /* from one airport: fare per mile at T₁ (fare_mile_t1) ascending */
  function fromAirport(a, n) {
    var ix = I(), rows = touching(a), ranked = [], missing = 0;
    rows.forEach(function (r) { if (r[ix.fare_mile_t1] == null) missing++; else ranked.push(r); });
    ranked.sort(function (x, y) { return x[ix.fare_mile_t1] - y[ix.fare_mile_t1] || (y[ix.pax_t1] || 0) - (x[ix.pax_t1] || 0); });
    return { mode: 'from', a: a, total: rows.length, ranked: ranked.length, missing: missing, list: ranked.slice(0, n || K).map(function (r) { return journey(r, ix, a); }) };
  }
  /* between 2–3 selected airports: only their mutual markets (at most 3) */
  function between(codes) {
    var ix = I(), list = [], absent = [];
    for (var i = 0; i < codes.length; i++) for (var j = i + 1; j < codes.length; j++) { var r = pair(codes[i], codes[j]); if (r) list.push(journey(r, ix, codes[i])); else absent.push(codes[i] + '–' + codes[j]); }
    return { mode: 'between', codes: codes, list: list, absent: absent };
  }
  /* stopovers between cur and b: sum of the two legs' fare per passenger at T₁ ascending */
  function stopovers(cur, b, n) {
    var ix = I(), rc = touching(cur), rb = touching(b), mb = {}, cand = [], unpriced = 0;
    rb.forEach(function (r) { mb[other(r, ix, b)] = r; });
    rc.forEach(function (r) {
      var w = other(r, ix, cur); if (w === b || w === cur || !mb[w]) return;
      var r2 = mb[w];
      if (r[ix.fare_t1] == null || r2[ix.fare_t1] == null) { unpriced++; return; }
      cand.push({ w: w, r1: r, r2: r2, total: r[ix.fare_t1] + r2[ix.fare_t1] });
    });
    var direct = pair(cur, b);
    var dm = direct ? direct[ix.miles] : null;
    cand.forEach(function (c) { var m1 = c.r1[ix.miles], m2 = c.r2[ix.miles]; c.detour = (dm != null && m1 != null && m2 != null && dm > 0) ? (m1 + m2) / dm : null; });
    cand.sort(function (x, y) { return x.total - y.total || (x.detour == null ? 9e9 : x.detour) - (y.detour == null ? 9e9 : y.detour); });
    var top = cand.slice(0, n || K).map(function (c) { STATS.materialized += 2; return { w: c.w, leg1: { from: cur, to: c.w, miles: c.r1[ix.miles], fare1: c.r1[ix.fare_t1], fmile1: c.r1[ix.fare_mile_t1], pax1: c.r1[ix.pax_t1] },
      leg2: { from: c.w, to: b, miles: c.r2[ix.miles], fare1: c.r2[ix.fare_t1], fmile1: c.r2[ix.fare_mile_t1], pax1: c.r2[ix.pax_t1] }, total: c.total, detour: c.detour }; });
    return { mode: 'stop', cur: cur, b: b, candidates: cand.length, unpriced: unpriced, list: top, direct: direct ? { fare1: direct[ix.fare_t1], miles: dm } : null };
  }

  /* the sequence: Départ → waypoints → Arrivée; the step shown is the last point reached → Arrivée */
  var seq = [], seqRefs = [], seqKey = '';
  function endpoints() {
    var f = $('tr-from'), t = $('tr-to');
    var a = f ? (f.value || '').trim().toUpperCase().split(/\s/)[0] : '', b = t ? (t.value || '').trim().toUpperCase().split(/\s/)[0] : '';
    return { a: a, b: b };
  }
  function releaseSeq() { if (seqRefs.length && typeof window.__umSetMany === 'function') { try { window.__umSetMany(seqRefs, false); } catch (e) {} } seqRefs = []; }
  function addStep(w) {
    var e = endpoints(); if (!e.a || !e.b || seq.indexOf(w) >= 0) return;
    seq.push(w);
    var r = refOf(w); if (r && typeof window.__umSetMany === 'function') { try { window.__umSetMany([r], true); seqRefs.push(r); } catch (x) {} }
    render(true);
  }
  function cutSeq(i) { var gone = seq.splice(i); releaseSeq(); seq.forEach(function (w) { var r = refOf(w); if (r && typeof window.__umSetMany === 'function') { try { window.__umSetMany([r], true); seqRefs.push(r); } catch (x) {} } }); render(true); return gone; }
  window.UM_TRAVEL_JOURNEYS = {
    fromAirport: fromAirport, between: between, stopovers: stopovers, sequence: function () { return seq.slice(); }, addStep: addStep, cut: cutSeq,
    stats: function () { var n = F() ? F().rows.length : 0; return { source: n, materialized: STATS.materialized, rendered: STATS.rendered, scanned: STATS.scanned, shown: jrEl ? jrEl.querySelectorAll('tr[data-jr],tr[data-wp]').length : 0 }; },
    reset: function () { STATS.materialized = 0; STATS.rendered = 0; STATS.scanned = 0; }, K: K
  };

  function legCells(l) { return '<td class="n">' + fmt(l.miles, 0) + '</td><td class="n">' + (l.fare1 == null ? gap('INCOMPLET') : fmt(l.fare1, 0)) + '</td>'; }
  function apBtn(c) { return '<span data-ap="' + esc(c) + '" role="button" tabindex="0" title="Montrer cet aéroport dans la scène">' + esc(c) + '</span>'; }
  function carrier(c) { return c ? esc(window.UM_AIRLINE_LABEL ? window.UM_AIRLINE_LABEL(c) : c) : '—'; }

  var lastSig = '';
  function render(force) {
    if (!jrEl) return;
    var id = sysId();
    if (!ROUTE_FLOORS[id] || !F()) { jrEl.hidden = true; return; }
    var e = endpoints(), sel = selected();
    var routeOk = e.a && e.b && e.a !== e.b && !!refOf(e.a) && !!refOf(e.b);
    var sig = [id, e.a, e.b, seq.join('>'), sel.slice(0, MAXSEL + 1).join(',') + '#' + sel.length].join('|');
    if (!force && sig === lastSig) return;
    if (e.a + '>' + e.b !== seqKey) { seqKey = e.a + '>' + e.b; if (seq.length) { seq = []; releaseSeq(); sig = [id, e.a, e.b, '', sel.join(',')].join('|'); } }
    lastSig = sig;
    var h = '', n = F().rows.length;
    if (routeOk || (e.a && e.b && e.a !== e.b)) {
      var cur = seq.length ? seq[seq.length - 1] : e.a, res = stopovers(cur, e.b);
      h += '<div class="jr-h">Trajets · Classe 1 <span>escales possibles, étape ' + (seq.length + 1) + ' : ' + esc(cur) + ' → ' + esc(e.b) + '</span></div>';
      h += '<div class="jr-seq"><b>' + apBtn(e.a) + '</b>' + seq.map(function (w, i) { return ' → <button type="button" data-cut="' + i + '" title="Retirer cette escale et les suivantes">' + esc(w) + ' ✕</button>'; }).join('') + ' → <b>' + apBtn(e.b) + '</b></div>';
      if (!res.list.length) {
        h += '<p class="jr-note">' + gap('INCOMPLET') + ' aucune escale ' + esc(cur) + ' → ' + esc(e.b) + ' avec les deux marchés dans la table DOT' + (res.unpriced ? ' et un tarif T₁ aux deux' : '') + '.</p>';
      } else {
        h += '<table><tr><th>Escale</th><th title="milles sans escale, DOT">Milles ' + esc(cur) + '→W</th><th>$ T₁</th><th>Milles W→' + esc(e.b) + '</th><th>$ T₁</th><th title="somme des deux tarifs moyens aller simple T₁ ; pas un tarif de bout en bout">Somme T₁</th><th title="milles des deux segments ÷ milles du direct">Détour</th></tr>';
        res.list.forEach(function (c) {
          h += '<tr data-wp="' + esc(c.w) + '" title="Ajouter ' + esc(c.w) + ' comme escale"><td>' + apBtn(c.w) + (refOf(c.w) ? '' : ' ' + gap('INCOMPLET : absent de l’étage')) + '</td>' + legCells(c.leg1) + legCells(c.leg2) + '<td class="n"><b>' + fmt(c.total, 0) + ' $</b></td><td class="n">' + (c.detour == null ? '—' : '× ' + fmt(c.detour, 2)) + '</td></tr>';
          STATS.rendered++;
        });
        h += '</table>';
      }
      h += '<p class="jr-note">' + res.list.length + ' escale(s) montrée(s) sur ' + res.candidates + ' possible(s), classées par somme croissante des tarifs T₁ des deux segments (champ DOT fare_t1).'
        + (res.direct ? ' Direct ' + esc(cur) + ' → ' + esc(e.b) + ' : ' + (res.direct.fare1 == null ? gap('INCOMPLET : tarif T₁') : fmt(res.direct.fare1, 0) + ' $') + ' (' + fmt(res.direct.miles, 0) + ' milles).' : ' ' + gap('INCOMPLET : direct absent de la table'))
        + (res.unpriced ? ' ' + gap('INCOMPLET') + ' ' + res.unpriced + ' escale(s) sans tarif T₁ sur un segment : non classée(s).' : '')
        + ' La somme de deux tarifs moyens n’est pas un tarif de bout en bout. Un clic sur une ligne ajoute l’escale ; un clic sur un code la montre dans la scène.</p>';
    } else {
      var from = e.a && !!refOf(e.a) ? e.a : '';
      var codes = from ? [from] : sel;
      if (codes.length === 1) {
        var r = fromAirport(codes[0]);
        h += '<div class="jr-h">Trajets · Classe 1 <span>depuis ' + apBtn(codes[0]) + '</span></div>';
        if (!r.list.length) h += '<p class="jr-note">' + gap('INCOMPLET') + ' ' + esc(codes[0]) + ' : aucun marché avec un tarif au mille T₁ dans la table DOT.</p>';
        else {
          h += '<table><tr><th>Vers</th><th>Milles</th><th>Tarif T₁</th><th>$/mille T₁</th><th>Pass./jour T₁</th><th>Plus gros T₁</th></tr>';
          r.list.forEach(function (j) { h += '<tr data-jr="' + esc(j.from) + '|' + esc(j.to) + '" title="Ouvrir ' + esc(j.from) + ' → ' + esc(j.to) + '"><td>' + apBtn(j.to) + (refOf(j.to) ? '' : ' ' + gap('INCOMPLET : absent de l’étage')) + '</td><td class="n">' + fmt(j.miles, 0) + '</td><td class="n">' + fmt(j.fare1, 0) + ' $</td><td class="n"><b>' + fmt(j.fmile1, 3) + '</b></td><td class="n">' + fmt(j.pax1, 0) + '</td><td>' + carrier(j.carrier1) + '</td></tr>'; STATS.rendered++; });
          h += '</table>';
        }
        h += '<p class="jr-note">' + r.list.length + ' trajet(s) montré(s) sur ' + r.total + ' marché(s) de ' + esc(codes[0]) + ', classés par tarif au mille T₁ croissant (champ DOT fare_mile_t1).'
          + (r.missing ? ' ' + gap('INCOMPLET') + ' ' + r.missing + ' marché(s) sans tarif au mille T₁ : non classé(s).' : '')
          + ' Choisir aussi une Arrivée pour classer les escales. Un clic sur une ligne ouvre le trajet.</p>';
      } else if (codes.length >= 2 && codes.length <= MAXSEL) {
        var bt = between(codes);
        h += '<div class="jr-h">Trajets · Classe 1 <span>entre les ' + codes.length + ' aéroports sélectionnés</span></div>';
        if (bt.list.length) {
          h += '<table><tr><th>Trajet</th><th>Milles</th><th>Tarif T₁</th><th>$/mille T₁</th><th>Pass./jour T₁</th></tr>';
          bt.list.forEach(function (j) { h += '<tr data-jr="' + esc(j.from) + '|' + esc(j.to) + '" title="Ouvrir ' + esc(j.from) + ' → ' + esc(j.to) + '"><td>' + apBtn(j.from) + ' → ' + apBtn(j.to) + '</td><td class="n">' + fmt(j.miles, 0) + '</td><td class="n">' + (j.fare1 == null ? gap('INCOMPLET') : fmt(j.fare1, 0) + ' $') + '</td><td class="n">' + (j.fmile1 == null ? '—' : fmt(j.fmile1, 3)) + '</td><td class="n">' + fmt(j.pax1, 0) + '</td></tr>'; STATS.rendered++; });
          h += '</table>';
        }
        if (bt.absent.length) h += '<p class="jr-note">' + gap('INCOMPLET') + ' pas de marché dans la table DOT : ' + esc(bt.absent.join(', ')) + '.</p>';
      } else if (codes.length > MAXSEL) {
        h += '<div class="jr-h">Trajets · Classe 1 <span>sélection trop large</span></div><p class="jr-note">' + codes.length + ' aéroports sélectionnés : aucun trajet n’est calculé au-delà de ' + MAXSEL + '. Réduire la sélection, ou choisir un Départ.</p>';
      } else {
        h += '<div class="jr-h">Trajets · Classe 1 <span>aucun calculé</span></div><p class="jr-note">Les trajets ne sont calculés que pour la sélection : choisir un Départ, ou sélectionner un aéroport dans la scène. Source : ' + fmt(n, 0) + ' marchés DOT, aucun n’est listé ni dessiné par défaut.</p>';
      }
    }
    jrEl.innerHTML = h; jrEl.hidden = false;
    paintOn();
  }

  /* ---------------------------------------------------------------- loop */
  function tick() {
    try { arrange(); render(false); layout(); paintOn(); } catch (e) { if (window.console) console.warn('hub-v2143', e); }
  }
  window.addEventListener('resize', function () { setTimeout(layout, 0); }, KEEP);
  ['click', 'keyup'].forEach(function (t) { document.addEventListener(t, function () { setTimeout(function () { try { arrange(); layout(); } catch (e) {} }, 60); setTimeout(function () { try { render(false); layout(); paintOn(); } catch (e) {} }, 400); }, { capture: true, signal: KEEP.signal }); });
  window.addEventListener('um-fare-change', function () { setTimeout(function () { render(true); }, 50); }, KEEP);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick, KEEP); else tick();
  setInterval(tick, 600);
})();
