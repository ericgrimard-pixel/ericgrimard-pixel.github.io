/* hub-v2168.js — the Fiche as a horizontal ice rink (Éric, voix, 13 déc. 2026).
   « The panel becomes the entire ice rink, placed horizontally. Left side of the rink: personal information. Right side: icons before
   the blue line, and just after the blue line, the name of the analysis and the results, just before the goal line. All information
   sits inside the ice rink. Goal: easier space management in horizontal presentation. »
   Re-layout only (outer layer): nothing added to the Fiche's data, nothing removed, no new control. The engine still writes #fiche
   (renderFiche, unchanged); this file only sorts what it wrote into the two halves of the rink, moving the nodes themselves (their
   handlers stay attached), and draws the rink under them. The Fiche window (#um-fiche-win, hub-v2141) keeps its header, its ×, its drag,
   Fiche ▣, ↺ Fenêtres and the Vue pleine rules; hub-v2143's docking places it as a band under the scene (see layout there).
   Geometry, from the left board, in fractions of the rink's length (NHL, 200 ft): goal lines 0.055 and 0.945, blue lines 0.375 and
   0.625, centre red line 0.5. Left half (left goal line → centre line): personal information. Centre line → right blue line: the
   icons. Right blue line → right goal line: analysis name(s) and results. A zone too full scrolls inside itself. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var KEEP = { signal: new AbortController().signal };   /* lives across systems (see hub-v2141, v21.44) */
  var G = { goal: 0.055, blue: 0.375, centre: 0.5 };       /* fractions of the length, left side; the right side mirrors */
  var NS = 'http://www.w3.org/2000/svg';

  var css = document.createElement('style'); css.id = 'um-v2168-css';
  css.textContent = ''
    /* the window is the rink: rounded boards, ice, nothing outside */
    + 'html body #um-fiche-win.um-rink{display:block;padding:0!important;overflow:hidden!important;border-radius:var(--rk-r,80px)!important;border:3px solid #c9d6e6!important;'
    + 'background:radial-gradient(ellipse at 50% 50%,#13263a 0%,#0d1a2a 60%,#0a1420 100%)!important;max-height:none!important;box-sizing:border-box!important}'
    + '#um-fiche-win.um-rink>.um-rk-art{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:0}'
    /* header (title + drag) on the ice, at the top of the neutral zone; the × beside it */
    + '#um-fiche-win.um-rink>.fw-h{position:absolute;z-index:3;top:0;left:37.5%;right:37.5%;height:var(--rk-top,30px);box-sizing:border-box;padding:0 28px 0 8px;justify-content:center;border:0!important;background:transparent}'
    + 'html body #um-fiche-win.um-rink>.um-wx{top:max(2px,calc((var(--rk-top,48px) - 44px) / 2))!important;right:calc(37.5% + 4px)!important;left:auto!important;z-index:4}'
    /* the ice surface: a grid whose columns are the rink lines */
    + '#um-fiche-win.um-rink>.fw-b{position:absolute;z-index:1;left:0;top:0;width:100%;height:100%;box-sizing:border-box;padding:0!important;overflow:hidden!important;display:grid;'
    + 'grid-template-columns:var(--rk-gx,5.5%) minmax(0,1fr) minmax(0,1fr) var(--rk-gx,5.5%);'
    + 'grid-template-rows:var(--rk-top,30px) auto auto auto auto minmax(0,1fr) var(--rk-bot,12px)}'
    /* Voyage: Départ → Arrivée, Variation, Trajets and the trip card stay at the top of the left half (they were at the top of the Fiche) */
    + '#um-fiche-win.um-rink>.fw-b>#um-travel-route{grid-column:2;grid-row:2}#um-fiche-win.um-rink>.fw-b>#um-fare-change{grid-column:2;grid-row:3}'
    + '#um-fiche-win.um-rink>.fw-b>#um-jr{grid-column:2;grid-row:4}#um-fiche-win.um-rink>.fw-b>#tr-card{grid-column:2;grid-row:5}'
    + '#um-fiche-win.um-rink>.fw-b>:not(#fiche){min-width:0;min-height:0;max-height:calc(var(--rk-h,300px) * .22);overflow:auto;box-sizing:border-box;margin-right:10px!important}'
    /* #fiche itself takes no box: its two halves are the grid items, so the Voyage controls above stay clickable and first in the window */
    + '#um-fiche-win.um-rink>.fw-b>#fiche{display:contents}'
    + '#fiche>.um-rk-L{grid-column:2;grid-row:6;min-width:0;min-height:0;overflow:auto;box-sizing:border-box;padding:2px 12px 4px 4px}'
    + '#fiche>.um-rk-R{grid-column:3;grid-row:2 / 7;position:relative;min-width:0;min-height:0;overflow:auto;box-sizing:border-box;padding:2px 6px 4px var(--rk-nz,12.5%)}'
    /* the icons stand in the neutral zone (centre line → blue line), each on the line of its analysis */
    + '#fiche>.um-rk-R img.ico{position:absolute!important;left:calc(var(--rk-nz,80px) / 2 - 11px)!important;width:22px!important;height:22px!important;margin:0!important;vertical-align:baseline!important}'
    + '#fiche>.um-rk-R .row{min-height:24px}'
    + '#fiche>.um-rk-L,#fiche>.um-rk-R{overflow-wrap:anywhere}#fiche>.um-rk-L table,#fiche>.um-rk-R table{overflow-wrap:normal}'
    + '#fiche>.um-rk-L>:first-child,#fiche>.um-rk-R>:first-child{margin-top:0}'
    + '#fiche>.um-rk-L table,#fiche>.um-rk-R table{max-width:100%}'
    + '#fiche>.um-rk-R .kv,#fiche>.um-rk-L .kv{grid-template-columns:minmax(5em,45%) minmax(0,1fr)}'
    + '#fiche>.um-rk-L .chain{display:flex;flex-direction:row;flex-wrap:wrap}#fiche>.um-rk-L .chain>.chip{width:auto;flex:1 1 14em;min-width:0}'
    + '@media (max-width:980px){html body #um-fiche-win.um-rink{height:min(40vh,calc((100vw - 16px) / 2.35))!important;max-height:none!important}}'
    + 'html body #um-fiche-win.um-rink>.fw-b>#fiche.panel{box-shadow:none!important;border:0!important;background:transparent!important;padding:0!important;margin:0!important}';
  /* the design layer (hub-v2151 / hub-v2153, @layer hubdesign) sets !important frames and sizes; a layered !important beats an unlayered one,
     so the same rules are written once more inside that layer, after it */
  css.textContent += '@layer hubdesign{' + css.textContent + '}';
  document.head.appendChild(css);

  /* ---------- the halves ---------- */
  /* left = the person (identity, links, the person's own table); right = from the first analysis block on */
  var ANALYSIS = 'dl.kv,.rows,details.flines,canvas.vbars,h2,table.mig,.vbars';
  function isAnalysis(n) { return n.nodeType === 1 && !n.classList.contains('um-rk-L') && !n.classList.contains('um-rk-R') && n.matches(ANALYSIS); }
  var mo = null, busy = false;
  function split() {
    var f = $('fiche'); if (!f || busy) return;
    var win = $('um-fiche-win'); if (!win || !win.classList.contains('um-rink')) return;
    var L = null, R = null, stray = [];
    [].slice.call(f.childNodes).forEach(function (n) {
      if (n.nodeType === 1 && n.classList.contains('um-rk-L')) L = n;
      else if (n.nodeType === 1 && n.classList.contains('um-rk-R')) R = n;
      else stray.push(n);
    });
    if (L && R && !stray.length) return;
    busy = true;
    try {
      if (!L) { L = document.createElement('div'); L.className = 'um-rk-L'; L.setAttribute('role', 'group'); L.setAttribute('aria-label', 'Fiche · personne'); }
      if (!R) { R = document.createElement('div'); R.className = 'um-rk-R'; R.setAttribute('role', 'group'); R.setAttribute('aria-label', 'Fiche · analyses et résultats'); }
      var inR = R.childNodes.length > 0;               /* something added after a render goes on with the analyses */
      stray.forEach(function (n) { if (!inR && isAnalysis(n)) inR = true; (inR ? R : L).appendChild(n); });
      if (L.parentNode !== f || f.firstChild !== L) f.insertBefore(L, f.firstChild);
      if (R.parentNode !== f || L.nextSibling !== R) f.insertBefore(R, L.nextSibling);
    } finally { if (mo) mo.takeRecords(); busy = false; }
  }
  function watch() {
    var f = $('fiche'); if (!f || f.dataset.u2168) return;
    f.dataset.u2168 = '1';
    mo = new MutationObserver(split); mo.observe(f, { childList: true });
    split();
  }

  /* ---------- the rink: size, lines, insets ---------- */
  function geom(W, H) {
    var r = Math.max(24, Math.min(H * 28 / 85, W * 28 / 200, H / 2 - 4));
    var gx = W * G.goal, nz = W * (G.blue - G.centre < 0 ? G.centre - G.blue : G.blue - G.centre);
    var ins = gx < r ? r - Math.sqrt(r * r - (r - gx) * (r - gx)) : 0;   /* where the corner curve meets the goal line */
    return { W: W, H: H, r: r, gx: gx, nz: nz, top: Math.max(48, Math.ceil(ins) + 8), bot: Math.max(12, Math.ceil(ins) + 6) };  /* 48: the header and its × (44 px, design) */
  }
  function art(win, g) {
    var s = win.querySelector(':scope>.um-rk-art');
    if (!s) { s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'um-rk-art'); s.setAttribute('aria-hidden', 'true'); win.insertBefore(s, win.firstChild); }
    var W = g.W, H = g.H, x = function (f) { return (W * f).toFixed(1); }, cy = H / 2, fr = Math.min(H * 15 / 85, W * 15 / 200);
    var crease = Math.min(H * 6 / 85, W * 6 / 200);
    var h = '';
    h += '<line x1="' + x(G.centre) + '" y1="0" x2="' + x(G.centre) + '" y2="' + H + '" stroke="#d3333f" stroke-width="5" stroke-opacity=".75" data-rk="centre"/>';
    [G.blue, 1 - G.blue].forEach(function (f, i) { h += '<line x1="' + x(f) + '" y1="0" x2="' + x(f) + '" y2="' + H + '" stroke="#2f6fd6" stroke-width="6" stroke-opacity=".8" data-rk="blue' + (i ? 'R' : 'L') + '"/>'; });
    [G.goal, 1 - G.goal].forEach(function (f, i) {
      h += '<line x1="' + x(f) + '" y1="0" x2="' + x(f) + '" y2="' + H + '" stroke="#d3333f" stroke-width="2" stroke-opacity=".7" data-rk="goal' + (i ? 'R' : 'L') + '"/>';
      var X = W * f, d = i ? -1 : 1;
      h += '<path d="M' + X.toFixed(1) + ' ' + (cy - crease).toFixed(1) + ' A' + crease.toFixed(1) + ' ' + crease.toFixed(1) + ' 0 0 ' + (i ? 0 : 1) + ' ' + X.toFixed(1) + ' ' + (cy + crease).toFixed(1) + ' Z" fill="#2f6fd6" fill-opacity=".22" stroke="#d3333f" stroke-opacity=".6" stroke-width="1.5" data-rk="crease' + (i ? 'R' : 'L') + '"/>';
      h += '<rect x="' + (i ? X : X - 7).toFixed(1) + '" y="' + (cy - 6).toFixed(1) + '" width="7" height="12" fill="none" stroke="#d3333f" stroke-opacity=".6" stroke-width="1.5"/>';
      void d;
    });
    h += '<circle cx="' + x(.5) + '" cy="' + cy.toFixed(1) + '" r="' + fr.toFixed(1) + '" fill="none" stroke="#2f6fd6" stroke-opacity=".45" stroke-width="2"/>';
    h += '<circle cx="' + x(.5) + '" cy="' + cy.toFixed(1) + '" r="3" fill="#2f6fd6" fill-opacity=".7"/>';
    [0.155, 0.845].forEach(function (f) { [0.29, 0.71].forEach(function (v) {
      h += '<circle cx="' + x(f) + '" cy="' + (H * v).toFixed(1) + '" r="' + fr.toFixed(1) + '" fill="none" stroke="#d3333f" stroke-opacity=".28" stroke-width="1.5"/>'; }); });
    s.setAttribute('viewBox', '0 0 ' + W + ' ' + H); s.setAttribute('width', W); s.setAttribute('height', H);
    s.innerHTML = h;
  }
  var lastWH = '';
  function paint() {
    var win = $('um-fiche-win'); if (!win) return;
    if (!win.classList.contains('um-rink')) win.classList.add('um-rink');
    watch(); split();
    var W = win.clientWidth, H = win.clientHeight; if (W < 20 || H < 20) return;
    var key = W + 'x' + H; if (key === lastWH && win.querySelector(':scope>.um-rk-art')) return; lastWH = key;
    var g = geom(W, H), st = win.style;
    st.setProperty('--rk-w', W + 'px'); st.setProperty('--rk-h', H + 'px'); st.setProperty('--rk-r', Math.round(g.r) + 'px');
    st.setProperty('--rk-gx', Math.round(g.gx) + 'px'); st.setProperty('--rk-nz', Math.round(g.nz) + 'px');
    st.setProperty('--rk-top', g.top + 'px'); st.setProperty('--rk-bot', g.bot + 'px');
    art(win, g);
  }

  /* ---------- placement, called by hub-v2143's docking ---------- */
  /* normal view: a band under the scene, as wide as the scene; the scene gives up the band's height (it gave up width before).
     Vue pleine: a band at the bottom of the screen, over the scene (the Fiche already floated over it there). */
  function size(availW, availH, vue) {
    var W = Math.max(320, Math.round(availW));
    var H = Math.round(W / 2.35);
    H = Math.min(H, Math.round(availH * (vue ? 0.42 : 0.46)));
    H = Math.max(H, Math.round(Math.min(170, availH * 0.5)));   /* never thinner than 170 px, never more than half the scene */
    return { W: W, H: H };
  }
  function place(win, area, vue) {
    if (!win || win.dataset.moved) return 0;
    var s = size(area.width, area.height, vue);
    win.style.left = Math.round(area.left) + 'px'; win.style.right = 'auto';
    win.style.width = s.W + 'px'; win.style.height = s.H + 'px'; win.style.maxHeight = 'none';
    win.style.top = Math.round(area.bottom - s.H) + 'px'; win.style.bottom = 'auto';
    paint();
    return s.H;
  }
  window.__umRink = {
    on: function () { return true; }, place: place, size: size, paint: paint, split: split,
    lines: function () {                       /* the rink's lines, in screen px (for tests and for the card placement) */
      var win = $('um-fiche-win'); if (!win || win.hidden) return null; var r = win.getBoundingClientRect(), W = r.width;
      return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, goalL: r.left + W * G.goal, blueL: r.left + W * G.blue, centre: r.left + W * G.centre,
        blueR: r.left + W * (1 - G.blue), goalR: r.left + W * (1 - G.goal) };
    }
  };

  function tick() { try { paint(); } catch (e) { if (window.console) console.warn('hub-v2168', e); } }
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { lastWH = ''; tick(); }), bound = null;
    setInterval(function () { var w = $('um-fiche-win'); if (w && w !== bound) { bound = w; ro.observe(w); } tick(); }, 400);
  } else setInterval(tick, 400);
  window.addEventListener('resize', function () { lastWH = ''; setTimeout(tick, 0); }, KEEP);
  tick();
})();
