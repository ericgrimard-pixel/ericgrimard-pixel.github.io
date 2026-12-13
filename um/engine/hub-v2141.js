/* Hub v21.41 — Éric, voice, 4 Dec 2026, 22 h 32 (Toronto), for the midnight push:
   « Le design ici, c'est non seulement le design, mais c'est la structure générale, parce qu'on va toujours avoir affaire à des
     environnements différents. Il devrait y avoir une seule fiche unifiée. Puis la couche de visibilité, une fois en mode sélection,
     devrait être dans la barre de variation. Sinon, dans la première barre supérieure, ce sont seulement les modifications sur le
     système avant sélection particulière. […] tout ce qui est superflu est éliminé. Il ne doit plus y avoir aucun doublon et chaque
     fenêtre qui apparaît doit être effaçable. On ne doit pas avoir de fenêtre permanente. On doit être capable de manipuler, de naviguer. »
   1. ONE FICHE. The engine fiche (#fiche) leaves the Outils · Lecture drawer for its own window, « Fiche », which also holds the trip
      card of « ✈ Départ → Arrivée ». It opens when an object is selected or a trip is chosen, closes with ×, moves by its title bar.
      The button « Fiche ▣ » (top, beside « Objets ◨ ») brings it back. Santé is a separate question: its cards are not touched.
   2. SELECTION ON THE VARIATIONS BAR. The selection strip (chips, Fantôme, Masquer, Volume of the selection, Réinitialiser) sits on
      the Variations bar (hub-nav.js). The top bar keeps only the system: « Sélection » leaves the top volume selector.
   3. EVERY WINDOW CAN BE CLOSED. Each window that appears gets one × (class um-closed hides it, whatever its own code says);
      « ↺ Fenêtres » (top, shown only when one is closed) brings them all back. Nothing is permanent.
   4. NO DOUBLE. « ✉ Invitation » stays in Outils · Portes. The other copy is not above the icons column: v21.41 correction (Éric, voice, 5 Dec 2026, 0 h 07) places it on the right of the top bar, right-aligned. The route's ✕ becomes « Relâcher »
      (it releases the trip; the window's × closes the window).
   Nothing is deleted: ids, code and handlers stay; what is hidden carries class um-closed or um-dup. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  /* v21.44: the engine ties every listener added while a system runs to that run (engine.js, BOOT.ac) and drops it at the next
     switch of system; these buttons and handlers live across systems, so their listeners carry their own signal (they were lost
     after a change of universe: Fiche ▣, ↺ Fenêtres, ×, the fiche's drag, and every document handler of this file stopped answering). */
  var KEEP = { signal: new AbortController().signal };
  var CLOSED = {};                      // id -> true while closed by the person
  /* v21.44 (Éric, voice, 5 Dec 2026, 14 h 39): a window closed by × stays closed until ↺ Fenêtres or its own button (for the visit;
     a new page opens as before, so the Fiche's first opening on a Voyage floor, v21.43, is kept). */
  function vue() { return !!(window.__umVue && window.__umVue.on()); }
  var WINS = ['seed-badge', 'um-travel-cible', 'hub-up', 'um-fiche-win']; /* v21.43: « Départ → Arrivée » and « Variation T₀ → T₁ » now live at the top of the Fiche window; the window's × closes them */
  var LABEL = { 'seed-badge': 'État de la graine', 'um-travel-cible': 'Données de ciblage', 'hub-up': 'Aide de navigation',
    'um-fare-change': 'Variation T₀ → T₁', 'um-travel-route': 'Départ → Arrivée', 'um-fiche-win': 'Fiche' };

  var css = document.createElement('style'); css.id = 'um-v2141-css';
  css.textContent = '.um-closed{display:none!important}.um-dup{display:none!important}'
    + '#volSel [data-vt="sel"]{display:none!important}' /* the selection's volume lives on the Variations bar */
    + '.um-wx{position:absolute;top:2px;right:2px;z-index:3;width:20px;height:20px;line-height:16px;padding:0;border-radius:5px;border:1px solid #3a4560;background:#1b2131;color:#e9edf5;font:700 13px system-ui,sans-serif;cursor:pointer}'
    + '.um-wx:hover{background:#e0533f;border-color:#e0533f}.um-hasx{position:relative;padding-right:26px!important}'
    + '#seed-badge.um-hasx{display:inline-block}'
    + '#um-fiche-win{position:fixed;right:360px;top:120px;width:380px;max-width:calc(100vw - 24px);max-height:70vh;z-index:45;display:flex;flex-direction:column;'
    + 'background:rgba(12,16,26,.97);border:1px solid #e8c872;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.55);color:#e9edf5}'
    + '#um-fiche-win[hidden]{display:none!important}'
    + '#um-fiche-win .fw-h{display:flex;align-items:center;gap:8px;padding:6px 30px 6px 10px;cursor:move;user-select:none;border-bottom:1px solid #2c3448;font:700 13px system-ui,sans-serif;color:#ffe9a8}'
    + '#um-fiche-win .fw-b{overflow:auto;padding:6px 10px 10px}#um-fiche-win #fiche{border:0;margin:0;padding:0;background:transparent}'
    + '#um-fiche-win #tr-card{border-top:0;margin:0 0 8px;max-height:none}'
    + '#um-reopen,#um-fiche-tg{margin-left:4px}#um-reopen[hidden]{display:none!important}'
    + '#selStrip{order:99}#selStrip .um-selv{display:inline-flex;align-items:center;gap:3px}#selStrip .um-selv b{min-width:42px;text-align:center;font:600 11px ui-monospace,monospace}'
    + '#selHideBtn{border:1px solid #f08a7a;border-radius:4px;background:transparent;color:#ffd2ca}#selHideBtn[aria-pressed="true"]{background:#f08a7a;color:#1b0b07}'
    + 'body.um-fc-on #hub-up{left:330px!important}' /* the ↑ way back up was under the Départ → Arrivée window */
    + '@media (max-width:980px){#um-fiche-win{right:8px;left:8px;width:auto;top:auto!important;bottom:96px;max-height:45vh}}';
  document.head.appendChild(css);

  /* ---------- 3. closable windows ---------- */
  function addX(el, id) {
    if (!el) return;
    if (el.tagName === 'DETAILS') { var sm = el.querySelector(':scope > summary'); if (sm) el = sm; } /* a closed <details> shows only its summary */
    if (el.querySelector(':scope > .um-wx')) return;
    var cs = getComputedStyle(el);
    if (cs.position === 'static') el.style.position = 'relative';
    el.classList.add('um-hasx');
    var b = document.createElement('button'); b.type = 'button'; b.className = 'um-wx'; b.textContent = '×';
    b.title = 'Fermer · ↺ Fenêtres la rappelle'; b.setAttribute('aria-label', 'Fermer ' + (LABEL[id] || id));
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); closeWin(id); }, KEEP);
    el.appendChild(b);
  }
  function closeWin(id) { CLOSED[id] = true; var el = $(id); if (el) el.classList.add('um-closed'); paintReopen(); }
  function openWin(id) { delete CLOSED[id]; var el = $(id); if (el) el.classList.remove('um-closed'); paintReopen(); }
  function reopenAll() { Object.keys(CLOSED).forEach(openWin); var fw = $('um-fiche-win'); if (fw) fw.hidden = false; paintReopen(); }
  /* v21.44: a window added by a later version (or found floating over the scene without a close of its own) is registered here. */
  function addWin(id, label) { if (!id || WINS.indexOf(id) >= 0) return; WINS.push(id); if (label) LABEL[id] = label; var el = $(id); if (el) addX(el, id); }
  window.__umWin = { close: closeWin, open: openWin, reopenAll: reopenAll, add: addWin, wins: function () { return WINS.slice(); }, closed: function () { return Object.keys(CLOSED); } };

  var reopen = null, ftg = null;
  function readouts() { var r = document.querySelector('header .readouts'); return r; }
  function buttons() {
    var r = readouts(); if (!r) return;
    var tgR = $('tgR');
    if (tgR && !tgR.dataset.u2141) { tgR.dataset.u2141 = '1'; tgR.textContent = 'Objets ◨'; tgR.title = 'Masquer ou afficher le panneau des objets (touche ])'; }
    if (!ftg) {
      ftg = document.createElement('button'); ftg.type = 'button'; ftg.id = 'um-fiche-tg'; ftg.textContent = 'Fiche ▣';
      ftg.title = 'La fiche unifiée : ouvrir / fermer'; ftg.setAttribute('aria-pressed', 'false');
      ftg.addEventListener('click', function () { var w = $('um-fiche-win'); if (!w) return; if (w.hidden || CLOSED['um-fiche-win']) { w.hidden = false; openWin('um-fiche-win'); } else closeWin('um-fiche-win'); syncFtg(); }, KEEP);
      (tgR && tgR.parentNode === r ? tgR : r.lastChild).insertAdjacentElement('afterend', ftg);
    }
    if (!reopen) {
      reopen = document.createElement('button'); reopen.type = 'button'; reopen.id = 'um-reopen'; reopen.hidden = true;
      reopen.addEventListener('click', reopenAll, KEEP);
      ftg.insertAdjacentElement('afterend', reopen);
    }
  }
  function syncFtg() { var w = $('um-fiche-win'); if (ftg && w) ftg.setAttribute('aria-pressed', !w.hidden && !CLOSED['um-fiche-win'] ? 'true' : 'false'); }
  function paintReopen() {
    if (!reopen) return;
    var n = Object.keys(CLOSED).length;
    reopen.hidden = n === 0; reopen.textContent = '↺ Fenêtres (' + n + ')';
    reopen.title = 'Rappeler : ' + Object.keys(CLOSED).map(function (k) { return LABEL[k] || k; }).join(', ');
    syncFtg();
  }

  /* ---------- 1. the unified fiche window ---------- */
  var win = null, body = null;
  function buildWin() {
    if (win) return;
    win = document.createElement('section'); win.id = 'um-fiche-win'; win.hidden = true; win.dataset.placed = ''; win.setAttribute('role', 'dialog'); win.setAttribute('aria-label', 'Fiche');
    win.innerHTML = '<div class="fw-h"><span>Fiche</span><span class="fw-s" id="um-fiche-what" style="font-weight:400;color:#9aa3b8"></span></div><div class="fw-b"></div>';
    body = win.querySelector('.fw-b');
    document.body.appendChild(win);
    addX(win, 'um-fiche-win');
    window.__umFicheWin = win;
    drag(win, win.querySelector('.fw-h'));
  }
  function adopt() {
    if (!win) return;
    var f = $('fiche'); if (f && f.parentNode !== body) body.appendChild(f);
    var tc = $('tr-card'); if (tc && tc.parentNode !== body) body.insertBefore(tc, body.firstChild);
    var old = $('um-rg-fiche'); if (old && !old.classList.contains('um-dup')) old.classList.add('um-dup'); /* the drawer's former home, now empty */
  }
  function drag(el, handle) {
    var sx = 0, sy = 0, ox = 0, oy = 0, on = false;
    handle.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      var r = el.getBoundingClientRect(); on = true; sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
      el.dataset.moved = '1';      el.style.right = 'auto'; el.style.bottom = 'auto'; el.style.left = ox + 'px'; el.style.top = oy + 'px';
      handle.setPointerCapture(e.pointerId);
    }, KEEP);
    handle.addEventListener('pointermove', function (e) {
      if (!on) return;
      var x = Math.max(0, Math.min(innerWidth - 60, ox + e.clientX - sx)), y = Math.max(0, Math.min(innerHeight - 30, oy + e.clientY - sy));
      el.style.left = x + 'px'; el.style.top = y + 'px';
    }, KEEP);
    handle.addEventListener('pointerup', function () { on = false; }, KEEP);
  }
  /* below the bars, left of the objects panel, never over the controls; once moved by hand it stays where it was put */
  function place() {
    if (!win || win.dataset.moved) return;
    var hd = document.querySelector('header'), top = hd ? Math.round(hd.getBoundingClientRect().bottom) + 8 : 120;
    if (innerWidth <= 980) return;
    var rp = $('right'), rr = rp && rp.offsetParent ? rp.getBoundingClientRect() : null;
    win.style.top = top + 'px'; win.style.left = 'auto'; win.style.right = (rr ? Math.round(innerWidth - rr.left + 8) : 12) + 'px';
    win.style.maxHeight = Math.max(200, innerHeight - top - 12) + 'px';
  }
  var lastSel = null, lastTrip = ''; /* null: the first reading (the system's default, the central object) opens nothing */
  function selSig() {
    var p = null; try { p = window.__umProbe ? window.__umProbe() : null; } catch (e) {}
    var s = p && (p.sel || p.focus); return s ? (s.kind + ':' + s.idx + '@' + (p.sys || '')) : '';
  }
  function autoOpen() {
    if (!win) return;
    var s = selSig(), tc = $('tr-card'), trip = tc && !tc.hidden ? tc.textContent.slice(0, 80) : '';
    if (lastSel === null || (s.split('@')[1] || '') !== (lastSel.split('@')[1] || '')) { lastSel = s; lastTrip = trip; return; } /* a new system: its default is not a choice */
    /* v21.44 (Éric, voice, 5 Dec 2026, 14 h 39): closed by × = stays closed (only Fiche ▣ or ↺ Fenêtres bring it back);
       in the Vue pleine nothing opens by itself, so the system stays visible while buttons are pushed. */
    /* v21.48 (Éric, voice, 7 Dec 2026, 17 h 22): a Class 2 (or a control object, Class 3) clicked shows its constituents in the right
       panel as buttons; the Fiche no longer opens for it, and an open Fiche steps aside (Fiche ▣ still brings it back on demand). */
    var k23 = /^[23]:/.test(s || '');
    /* v21.66 (Éric, voix, 12 déc. 2026, 18 h 41): a Class 1 click pins the hover card; the Fiche no longer opens by itself (Fiche ▣ brings it back). Voyage untouched: its floors keep their Fiche.
       v21.67 (Éric, voix, 12 déc. 2026, 21 h 07): and an open Fiche stays open at that click (v21.66 stepped it aside by mistake), so the hover card works beside it, in the Vue pleine too. */
    var k1 = /^1:/.test(s || '') && !/^travel/.test((s || '').split('@')[1] || '');
    if (s && s !== lastSel && k23 && !trip) { win.hidden = true; }
    else if (s && s !== lastSel && k1 && !trip) { /* v21.66: nothing opens, nothing closes */ }
    else if (((s && s !== lastSel) || (trip && trip !== lastTrip)) && !CLOSED['um-fiche-win'] && !vue()) { place(); win.hidden = false; }
    lastSel = s; lastTrip = trip;
    var w = $('um-fiche-what'); if (w) w.textContent = trip ? '· trajet + objet' : '';
    syncFtg();
  }

  /* ---------- 2. selection visibility on the Variations bar ---------- */
  function selIds() { var o = null; try { o = window.__umSelObs ? window.__umSelObs() : null; } catch (e) {} return o && o.c2 ? o.c2 : []; }
  function selControls() {
    var ss = $('selStrip'); if (!ss || $('selHideBtn')) return;
    var g = $('selGhostBtn'), r = $('selReset');
    var hide = document.createElement('button'); hide.type = 'button'; hide.id = 'selHideBtn'; hide.setAttribute('aria-pressed', 'false');
    hide.textContent = '✕ Masquer la sélection'; hide.title = 'Masquer les objets choisis ; un second clic les ramène';
    hide.addEventListener('click', function () {
      var A = window.__umAggState, ids = selIds(); if (!A || !ids.length) return;
      var all = ids.every(function (i) { return A.get('2:' + i) === 'off'; });
      ids.forEach(function (i) { A.set('2:' + i, all ? 'on' : 'off'); }); paintSelV();
    }, KEEP);
    /* v21.53 (Éric, voice, 8 Dec 2026, 22 h 08 – 22 h 12, everywhere): this volume no longer shrinks the selection (it erased it); it
       lowers / raises the intensity of everything that is NOT selected, × 1,25 per step. The selection keeps its size and its light. */
    var v = document.createElement('span'); v.className = 'um-selv'; v.title = 'Intensité de tout ce qui n\u2019est pas sélectionné (× 1,25 par pas) ; la sélection ne change pas';
    v.innerHTML = '<span>Hors sélection</span><button type="button" id="selVolMinus" aria-label="Baisser l\u2019intensité de ce qui n\u2019est pas sélectionné">−</button><b id="selVolNum">100 %</b><button type="button" id="selVolPlus" aria-label="Monter l\u2019intensité de ce qui n\u2019est pas sélectionné">+</button>';
    v.querySelector('#selVolMinus').addEventListener('click', function () { if (window.__umRestI) window.__umRestI(1 / 1.25); paintSelV(); }, KEEP);
    v.querySelector('#selVolPlus').addEventListener('click', function () { if (window.__umRestI) window.__umRestI(1.25); paintSelV(); }, KEEP);
    (g || r).insertAdjacentElement('afterend', hide);
    hide.insertAdjacentElement('afterend', v);
    if (r) r.addEventListener('click', function () { setTimeout(paintSelV, 0); }, KEEP);
  }
  function paintSelV() {
    var n = $('selVolNum'); if (n && window.__umRestDim) { n.textContent = Math.round(window.__umRestDim() * 100) + ' %'; } /* v21.53: the intensity of what is not selected */
    var h = $('selHideBtn'), A = window.__umAggState, ids = selIds();
    if (h && A) h.setAttribute('aria-pressed', ids.length && ids.every(function (i) { return A.get('2:' + i) === 'off'; }) ? 'true' : 'false');
  }

  /* ---------- 4. route: one close per window ---------- */
  function routeLabel() { var x = $('tr-x'); if (x && !x.dataset.u2141) { x.dataset.u2141 = '1'; x.textContent = 'Relâcher'; x.title = 'Relâcher le trajet (la fenêtre se ferme par ×)'; } }

  function tick() {
    buildWin(); buttons(); adopt(); selControls(); routeLabel();
    WINS.forEach(function (id) { var el = $(id); if (!el) return; if (id !== 'um-fiche-win') addX(el, id); if (CLOSED[id]) el.classList.add('um-closed'); });
    autoOpen(); paintSelV(); paintReopen();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick, KEEP); else tick();
  setInterval(tick, 600);
})();
