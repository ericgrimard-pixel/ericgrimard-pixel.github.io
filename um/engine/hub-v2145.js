/* Hub v21.45 (file hub-v2145.js) — Éric, voice, 6 Dec 2026, 16 h 39 (Toronto):
   « When we click on full view we should have the full screen with the system, and the only visible layer on top is the
     volume and the classes of objects and the variation panel. We need to minimalize when we go in full view, to only have
     access to what is directly a way to tweak the system. »
   Reading taken: in ⛶ Vue pleine (hub-v2144.js, unchanged) the scene takes the whole screen, and the only layer over it is
     1. the Volume row (Classe 1 · Classe 2 · Fantôme · Tout, − / slider / + / factor),
     2. the Variations panel (#um-varbar: classes of objects, their ○ selection, their ghosts, Classe 4),
     3. the ⛶ button itself, to come back (key \ too).
   Everything else in the header (universes, Invitation, title and system menu, T₀ / T₁ transport, Fourier · Libre · Fantôme
   row, Outils, Attributs / Objets / Fiche, readouts, selection strip, seed badge) is hidden while the Vue pleine is on and
   comes back exactly as it was at the second press. Nothing is removed: no id, no handler, no text; only CSS under body.um-vue. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var KEEP = { signal: new AbortController().signal };   /* lives across systems (see hub-v2144.js) */

  var css = document.createElement('style'); css.id = 'um-v2145-css';
  css.textContent = [
    /* the scene: the whole screen */
    'body.um-vue .app>#stage{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;margin:0!important;z-index:1;border:0!important;border-radius:0!important}',
    /* the header becomes a thin layer over the scene; only the kept controls catch the mouse */
    'body.um-vue .app>header{position:fixed!important;top:8px;left:8px;right:8px;z-index:30;display:flex!important;flex-direction:column;align-items:flex-start;gap:6px;background:none!important;border:0!important;box-shadow:none!important;padding:0!important;margin:0!important;pointer-events:none}',
    'body.um-vue .app>header>*:not([data-um-min]){display:none!important}',
    'body.um-vue .app>header>[data-um-min]{display:flex!important;flex-wrap:wrap;gap:6px;align-items:center;background:none!important;border:0!important;padding:0!important;margin:0!important;max-width:100%}',
    'body.um-vue .app>header>[data-um-min]>*:not([data-um-min]){display:none!important}',
    'body.um-vue .app>header [data-um-min]>[data-um-min]{pointer-events:auto;background:rgba(8,14,22,.72)!important;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);border-radius:6px}',
    'body.um-vue #um-varbar[data-um-min]{max-width:calc(100vw - 16px)}'
  ].join('');
  document.head.appendChild(css);

  /* tag the three kept controls and their rows (tags only; read by the CSS above while body.um-vue is on) */
  function tag() {
    var keep = [$('volSel') && $('volSel').closest('.vol'), $('um-varbar'), $('um-vue')];
    keep.forEach(function (e) {
      if (!e) return;
      e.setAttribute('data-um-min', '');
      var row = e.parentElement;
      if (row && row.parentElement && row.parentElement.tagName === 'HEADER') row.setAttribute('data-um-min', '');
    });
  }
  window.__umVueMin = { kept: function () { return [].map.call(document.querySelectorAll('header [data-um-min]'), function (e) { return e.id || e.className; }); } };

  function tick() { tag(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick, KEEP); else tick();
  setInterval(tick, 700);   /* the ⛶ button is created by hub-v2144.js after load */
})();
