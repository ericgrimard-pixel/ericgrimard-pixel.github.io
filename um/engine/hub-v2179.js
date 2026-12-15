/* Hub v21.79 (file hub-v2179.js) — Éric, voice, 15 Dec 2026 (~5:06 PM, spec locked; asked again ~6:30 PM):
   « a top-bar button collapses the whole top bar; the right window keeps its own size but extends into the freed space, with no resize;
     one click anywhere in the freed background space restores the top bar and the right window shrinks back; every window is shown or hidden independently. »
   Cause of the old failure (read at v21.78): no header-only collapse existed. The only clearing control, ⛶ Vue pleine (hub-v2144 / hub-v2145), hides the side
   panels too and keeps three controls of the header; its unlayered !important rules also lose to the layered !important rules of the design (@layer hubdesign).
   Here: ONE button (#um-bar-x, in the top bar) toggles body.um-bar-off; the CSS (index.html, @layer hubdesign) hides the header entirely.
   ONE single click on the empty background (the galaxy where no object is, the page behind) brings the bar back. While the bar is collapsed only.
   That click is swallowed (the engine never sees it): no selection, no unpin, no history step. A double-click in empty space then keeps its meaning (undo one state):
   the second click of a quick pair is swallowed for 450 ms after the restore, so a pair restores the bar and does nothing else.
   Nothing is removed. */
(function () {
  'use strict';
  var KEEP = { signal: new AbortController().signal };   /* lives across systems (see hub-v2144.js) */
  var OFF = 'um-bar-off', quiet = 0, down = null;
  function btn() { return document.getElementById('um-bar-x'); }
  function paint() { var b = btn(); if (b) b.setAttribute('aria-pressed', document.body.classList.contains(OFF) ? 'true' : 'false'); }
  function settle() { dispatchEvent(new Event('resize')); setTimeout(function () { dispatchEvent(new Event('resize')); }, 120); }
  function collapse() { if (document.body.classList.contains(OFF)) return; document.body.classList.add(OFF); paint(); settle(); }
  function restore() { if (!document.body.classList.contains(OFF)) return; document.body.classList.remove(OFF); quiet = performance.now() + 450; paint(); settle(); }
  window.__umBar = { off: function () { return document.body.classList.contains(OFF); }, collapse: collapse, restore: restore };

  /* the empty background: the galaxy canvas where no object lies, the stage, the frame, the page. Never a window, a panel, a button, a card. */
  function background(e) {
    var t = e.target; if (!t || !t.tagName) return false;
    if (t.tagName === 'CANVAS') return typeof window.__umBgAt === 'function' ? !!window.__umBgAt(e) : true;
    return t === document.body || t === document.documentElement || t.id === 'stage' || (t.classList && t.classList.contains('app'));
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#um-bar-x');
    if (b) { if (document.body.classList.contains(OFF)) restore(); else collapse(); }
  }, KEEP);
  /* window, capture phase: runs before the engine's own pointerup on the canvas */
  addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, t: e.target }; }, { capture: true, signal: KEEP.signal });
  addEventListener('pointerup', function (e) {
    var d = down; down = null;
    var off = document.body.classList.contains(OFF);
    if (!off && !(quiet && performance.now() < quiet)) return;
    if (e.button > 0) return;
    if (!background(e)) return;
    if (!off) { e.stopImmediatePropagation(); return; }                       /* second click of a quick pair: swallowed */
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > (e.pointerType === 'touch' ? 14 : 5)) return; /* a drag (orbit) is not a click */
    e.stopImmediatePropagation(); e.preventDefault();
    restore();
  }, { capture: true, signal: KEEP.signal });
  paint();
})();
