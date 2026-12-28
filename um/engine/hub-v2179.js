/* Hub v21.79 (file hub-v2179.js) — Éric, voice, 15 Dec 2026 (~5:06 PM, spec locked; asked again ~6:30 PM):
   « a top-bar button collapses the whole top bar; the right window keeps its own size but extends into the freed space, with no resize;
     one click anywhere in the freed background space restores the top bar and the right window shrinks back; every window is shown or hidden independently. »
   Cause of the old failure (read at v21.78): no header-only collapse existed. The only clearing control, ⛶ Vue pleine (hub-v2144 / hub-v2145), hides the side
   panels too and keeps three controls of the header; its unlayered !important rules also lose to the layered !important rules of the design (@layer hubdesign).
   Here: ONE button (#um-bar-x, in the top bar) toggles body.um-bar-off; the CSS (index.html, @layer hubdesign) hides the header entirely.
   ONE single click on the empty background (the galaxy where no object is, the page behind) brings the bar back. While the bar is collapsed only.
   That click is swallowed (the engine never sees it): no selection, no unpin, no history step. A double-click in empty space then keeps its meaning (undo one state):
   the second click of a quick pair is swallowed for 450 ms after the restore, so a pair restores the bar and does nothing else.
   Nothing is removed.
   v22.15 (Éric, chat, 28 Dec 2026): « one single click brings back the top bar, so I cannot navigate … the law of the double click to disengage ».
   This replaces the « one click » of 15 Dec. While the bar is hidden, every single click goes to the engine, untouched: navigation works as with the bar shown.
   Only a DOUBLE click on the empty background brings the bar back; that second click does nothing else (no step back at the same time).
   A double click on an object keeps its meaning (one step back) and the bar stays hidden.
   v22.15b (28 Dec 2026, Grok's report on sp500): close to an object (Focus), the click zones of its neighbours, drawn at 5 %, cover nearly the whole
   scene, so there was no empty background left to double-click and the bar could not come back (moma 0 % and nhl 0 % empty, sp500 about 4 %).
   When less than a tenth of the scene is empty, a double click anywhere in the scene brings the bar back. Single clicks do not change. */
(function () {
  'use strict';
  var KEEP = { signal: new AbortController().signal };   /* lives across systems (see hub-v2144.js) */
  var OFF = 'um-bar-off', quiet = 0, down = null, before = null, now = null;
  function btn() { return document.getElementById('um-bar-x'); }
  function paint() { var b = btn(); if (b) b.setAttribute('aria-pressed', document.body.classList.contains(OFF) ? 'true' : 'false'); }
  function settle() { dispatchEvent(new Event('resize')); setTimeout(function () { dispatchEvent(new Event('resize')); }, 120); }
  function collapse() { if (document.body.classList.contains(OFF)) return; document.body.classList.add(OFF); paint(); settle(); }
  function restore() { if (!document.body.classList.contains(OFF)) return; document.body.classList.remove(OFF); quiet = performance.now() + 900; paint(); settle(); }
  window.__umBar = { off: function () { return document.body.classList.contains(OFF); }, collapse: collapse, restore: restore };

  /* the empty background: the galaxy canvas where no object lies, the stage, the frame, the page. Never a window, a panel, a button, a card. */
  function background(e) {
    var t = e.target; if (!t || !t.tagName) return false;
    if (t.tagName === 'CANVAS') return typeof window.__umBgAt === 'function' ? !!window.__umBgAt(e) : true;
    return t === document.body || t === document.documentElement || t.id === 'stage' || (t.classList && t.classList.contains('app'));
  }
  /* v22.15b: true when less than a tenth of the reachable scene is empty background (96 points read on the canvas; what a panel covers does not count) */
  function crowded(e) {
    var c = e.target; if (!c || c.tagName !== 'CANVAS' || typeof window.__umBgAt !== 'function') return false;
    var q = c.getBoundingClientRect(), n = 0, free = 0;
    for (var i = 0; i < 12; i++) for (var j = 0; j < 8; j++) {
      var p = { clientX: q.left + q.width * (i + .5) / 12, clientY: q.top + q.height * (j + .5) / 8 };
      if (document.elementFromPoint(p.clientX, p.clientY) !== c) continue;
      n++; if (window.__umBgAt(p) && ++free >= 10) return false;   /* 10 of 96 is already a tenth */
    }
    return n > 0 && free < n / 10;
  }
  window.__umBar.crowded = function () { var c = document.querySelector('#stage canvas'); return !!c && crowded({ target: c }); };   /* read only, for the test */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#um-bar-x');
    if (b) { if (document.body.classList.contains(OFF)) restore(); else collapse(); }
  }, KEEP);
  /* window, capture phase: runs before the engine's own pointerup on the canvas */
  addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, t: e.target }; }, { capture: true, signal: KEEP.signal });
  addEventListener('pointerup', function (e) {
    var d = down; down = null;
    if (e.button > 0) return;
    if (!document.body.classList.contains(OFF)) { before = now = null; return; }
    if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > (e.pointerType === 'touch' ? 14 : 5)) { before = now = null; return; } /* a drag (orbit) is not a click */
    before = now; now = { on: e.target, x: e.clientX, y: e.clientY, t: e.timeStamp, empty: background(e) || crowded(e) };
    /* same pair as the engine (520 ms, 28 px), read like the engine where the FIRST click landed: the camera may have moved since */
    if (!before || !before.empty || before.on !== now.on || now.t - before.t > 520 || Math.hypot(now.x - before.x, now.y - before.y) > 28) return; /* one click: the engine's, never the bar's */
    e.stopImmediatePropagation(); e.preventDefault();
    before = now = null; restore();
  }, { capture: true, signal: KEEP.signal });
  /* the browser's own dblclick. After the pair above: swallowed, so it does not also step back (hub-v2211.js). If the page was too slow for the
     520 ms, it brings the bar back itself. */
  addEventListener('dblclick', function (e) {
    if (quiet && performance.now() < quiet) { quiet = 0; e.stopImmediatePropagation(); e.preventDefault(); return; }
    if (!document.body.classList.contains(OFF) || !before || !before.empty || before.on !== e.target) return;
    e.stopImmediatePropagation(); e.preventDefault(); before = now = null; restore(); quiet = 0;
  }, { capture: true, signal: KEEP.signal });
  paint();
})();
