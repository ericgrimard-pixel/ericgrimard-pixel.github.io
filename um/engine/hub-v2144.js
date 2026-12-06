/* Hub v21.44 (file hub-v2144.js) — Éric, voice, 5 Dec 2026, 14 h 39 (Toronto):
   « Some panels refuse to go away when we want to clear to have a view of the system. […] It's very important to be able
     to see the system when we are pushing buttons to see what is the reactivity. So the framework has to be very much
     thought in that way. Try to make sure that we can remove all panels that appear wherever, but they cannot stay in the view. »
   Precedents kept: « either side can be cleared for a full view of the metaphor and brought back » (Éric, 9 Nov 2026);
   « la vue pleine déjà définie par .noL et .noR » (28 Nov 2026); « chaque fenêtre qui apparaît doit pouvoir s'effacer,
   aucune fenêtre permanente » (4 Dec 2026, 22 h 32).
   1. VUE PLEINE ⛶ (button beside Fiche ▣; key \): one press clears the view of every panel and window — icons column,
      objects panel, Fiche, Départ → Arrivée, Variation T₀ → T₁, Données de ciblage, aide ↑, état de la graine, Santé cards,
      focus banner, tooltip, Outils drawer, Créer — and of any window a later version adds (the rule is generic: whatever
      floats over or beside the scene). The command bars stay, so buttons can be pushed and the system's reaction watched.
      While it is on, nothing comes back by itself: selection, focus, dive, play, volume, change of universe bring no panel
      back. A panel's own button (Attributs, Objets ◨, Fiche ▣, Outils, Créer) still brings that one panel back.
      A second press (or \) gives back exactly what was there before. ↺ Fenêtres also leaves the Vue pleine.
   2. CLOSED STAYS CLOSED (hub-v2141.js): the fiche no longer reopens at the next selection once closed by ×; only Fiche ▣ or
      ↺ Fenêtres bring it back. (The Fiche's first opening on a Voyage floor, v21.43, already respects a closed Fiche.)
   3. EVERY WINDOW HAS ITS ×: a floating window over the scene that has no close of its own receives one (and ↺ Fenêtres).
   Nothing is deleted: no id, no handler, no text is removed. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  /* v21.43: the engine ties every listener added while a system runs to that run (engine.js, BOOT.ac) and drops it at the next
     switch of system; these buttons live across systems, so their listeners carry their own signal (they were lost after a change
     of universe: Fiche ▣, ↺ Fenêtres, × and the fiche's drag stopped answering). */
  var KEEP = { signal: new AbortController().signal };
  var ON = false, before = null, btn = null;
  var KNOWN = ['seed-badge', 'um-fiche-win', 'um-drawer', 'um-creer', 'banner', 'tip']; /* v21.43 (YB1): Départ → Arrivée and Variation live inside the Fiche */
  var NEVER = { left: 1, right: 1, stage: 1, 'um-vue': 1 };              /* the side panels follow .noL / .noR, so their own buttons still work */
  var SELF_CLOSING = { banner: 1, tip: 1, 'um-sante-real-chip': 1, 'um-universe-gap': 1 }; /* transient: they leave by themselves */
  var ASK = [['#um-fiche-tg', 'um-fiche-win'], ['#um-tools button', 'um-drawer'], ['#um-menu-back', 'um-creer']];

  var css = document.createElement('style'); css.id = 'um-v2144-css';
  css.textContent = 'body.um-vue [data-um-float]:not([data-um-asked]){display:none!important}'
    + '#um-vue{margin-left:4px}#um-vue[aria-pressed="true"]{background:#14273a;color:#e8c872;border-color:#e8c872}';
  document.head.appendChild(css);

  /* would this panel be on screen without the Vue pleine? (read synchronously, nothing is painted in between) */
  function shownWithout(w) {
    if (w.hidden || w.classList.contains('um-closed')) return false;
    document.body.classList.remove('um-vue');
    var on = w.getClientRects().length > 0 && getComputedStyle(w).display !== 'none';
    document.body.classList.add('um-vue');
    return on;
  }
  function floats(el) { var p = getComputedStyle(el).position; return p === 'fixed' || p === 'absolute'; }
  function skip(el) { return !el || !el.tagName || /^(SCRIPT|STYLE|LINK|CANVAS|TEMPLATE)$/.test(el.tagName) || NEVER[el.id] || el.classList.contains('um-wx') || el.tagName === 'HEADER'; }
  var n = 0;
  /* whatever floats over or beside the scene: every child of the scene but the 3D canvas, and every fixed / absolute child of
     the page, the frame, the header and the objects panel; plus the windows already known by name */
  function mark() {
    var list = [];
    var st = $('stage'); if (st) [].forEach.call(st.children, function (c) { if (!skip(c) && !c.querySelector('canvas')) list.push(c); });
    [document.body, document.querySelector('.app'), document.querySelector('header'), $('right')].forEach(function (host) {
      if (host) [].forEach.call(host.children, function (c) { if (!skip(c) && floats(c)) list.push(c); });
    });
    KNOWN.forEach(function (id) { var e = $(id); if (e && list.indexOf(e) < 0) list.push(e); });
    list.forEach(function (e) {
      if (!e.id) e.id = 'um-float-' + (++n);
      if (!e.hasAttribute('data-um-float')) e.setAttribute('data-um-float', '');
      closeable(e);
    });
    return list;
  }
  /* 3. a window without any close of its own gets the same × as the others (registered with ↺ Fenêtres) */
  function hasClose(e) {
    if (e.querySelector('.um-wx')) return true;
    return [].some.call(e.querySelectorAll('button'), function (b) {
      var t = (b.textContent || '').trim(), a = (b.title || '') + ' ' + (b.getAttribute('aria-label') || '');
      return /^[×✕✖]$/.test(t) || /^(fermer|close)\b/i.test(t) || /fermer|close|replier/i.test(a);
    });
  }
  function closeable(e) {
    if (SELF_CLOSING[e.id] || !window.__umWin || !window.__umWin.add) return;
    if (window.__umWin.wins().indexOf(e.id) >= 0) return;
    if (!e.getClientRects().length) return;                       /* judged once it is on screen */
    var r = e.getBoundingClientRect(); if (r.width < 120 || r.height < 28) return;
    if (!hasClose(e)) window.__umWin.add(e.id, (e.getAttribute('aria-label') || (e.textContent || '').trim().slice(0, 32) || e.id));
  }

  var app = function () { return document.querySelector('.app'); };
  function sideBtns() {
    var a = app(); if (!a) return;
    var l = $('tgL'), r = $('tgR');
    if (l) l.setAttribute('aria-pressed', a.classList.contains('noL') ? 'false' : 'true');
    if (r) r.setAttribute('aria-pressed', a.classList.contains('noR') ? 'false' : 'true');
  }
  function enter() {
    var a = app(); if (!a || ON) return;
    var fw = $('um-fiche-win');
    before = { noL: a.classList.contains('noL'), noR: a.classList.contains('noR'), fiche: !!(fw && !fw.hidden) };
    ON = true; mark();
    a.classList.add('noL'); a.classList.add('noR');                /* no localStorage: the Vue pleine is a moment, not a setting */
    document.body.classList.add('um-vue'); sideBtns(); paint();
    dispatchEvent(new Event('resize'));
  }
  function leave() {
    var a = app(); if (!a || !ON) return;
    ON = false;
    document.body.classList.remove('um-vue');
    [].forEach.call(document.querySelectorAll('[data-um-asked]'), function (e) { e.removeAttribute('data-um-asked'); });
    if (before) { a.classList.toggle('noL', before.noL); a.classList.toggle('noR', before.noR); }
    before = null; sideBtns(); paint();
    dispatchEvent(new Event('resize'));
  }
  function toggle() { if (ON) leave(); else enter(); }
  function paint() {
    if (!btn) return;
    btn.setAttribute('aria-pressed', ON ? 'true' : 'false');
    btn.textContent = ON ? '⛶ Vue pleine · ramener' : '⛶ Vue pleine';
    btn.title = ON ? 'Ramener les panneaux et fenêtres tels qu\'ils étaient (touche \\)'
      : 'Effacer tous les panneaux et fenêtres pour voir le système ; les barres de commande restent (touche \\)';
  }
  window.__umVue = { on: function () { return ON; }, enter: enter, leave: leave, toggle: toggle, floats: function () { return mark().map(function (e) { return e.id; }); } };

  function button() {
    if (btn && btn.isConnected) return;
    var after = $('um-reopen') || $('um-fiche-tg') || $('tgR'); if (!after) return;
    btn = document.createElement('button'); btn.type = 'button'; btn.id = 'um-vue'; btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', toggle, KEEP);
    after.insertAdjacentElement('afterend', btn); paint();
  }
  /* a panel's own button, pressed in the Vue pleine, brings back that one panel; ↺ Fenêtres leaves the Vue pleine */
  document.addEventListener('click', function (e) {
    if (!ON || !e.target || !e.target.closest) return;
    if (e.target.closest('#um-reopen')) { leave(); return; }
    ASK.forEach(function (p) {
      if (!e.target.closest(p[0])) return;
      var w = $(p[1]); if (!w) return;
      var open = !w.hasAttribute('data-um-asked') && shownWithout(w);
      w.setAttribute('data-um-asked', '');
      /* the panel was open, only hidden by the Vue pleine: its button shows it, it does not close it */
      if (open) { e.preventDefault(); e.stopImmediatePropagation(); dispatchEvent(new Event('resize')); }
    });
  }, { capture: true, signal: KEEP.signal });
  addEventListener('keydown', function (e) {
    if (/INPUT|SELECT|TEXTAREA/.test((e.target && e.target.tagName) || '') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '\\') { e.preventDefault(); toggle(); }
  }, KEEP);

  /* a window born while the Vue pleine is on is hidden before it is painted */
  var mo = new MutationObserver(function () { if (ON) mark(); });
  function watch() {
    [document.body, $('stage'), document.querySelector('header'), $('right'), document.querySelector('.app')].forEach(function (h) {
      if (h && !h.dataset.umVueWatch) { h.dataset.umVueWatch = '1'; mo.observe(h, { childList: true }); }
    });
  }
  function tick() { button(); watch(); mark(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick, KEEP); else tick();
  setInterval(tick, 700);
})();
