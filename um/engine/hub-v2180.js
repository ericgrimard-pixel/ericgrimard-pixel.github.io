/* Hub v21.80 (file hub-v2180.js) — Éric, voice, 15 Dec 2026, ~6:47 PM (draft, not pushed):
   « the right window, the attributes panel and the top window stay expandable, reducible and hideable ».
   Right window: a thin handle on its left edge (#um-rsz) widens or narrows it (280 – 720 px); a double-click gives back the original width (340 px, as it was).
   The attributes panel (#left) already expands (Fenêtre gaussienne, gOpen) and hides (#tgL); the top bar hides (v21.79). Nothing is removed. */
(function () {
  'use strict';
  var KEEP = { signal: new AbortController().signal };
  var KEY = 'um.rw', MIN = 280, MAX = 720;
  var app = function () { return document.querySelector('.app'); };
  function wide() { return window.innerWidth > 980; }
  function set(px) {
    var a = app(); if (!a) return;
    if (px == null) { a.style.removeProperty('--um-rw'); try { localStorage.removeItem(KEY); } catch (e) {} }
    else { px = Math.max(MIN, Math.min(MAX, Math.round(px), Math.floor(window.innerWidth * 0.6))); a.style.setProperty('--um-rw', px + 'px'); try { localStorage.setItem(KEY, String(px)); } catch (e) {} }
    dispatchEvent(new Event('resize'));
  }
  var h = document.createElement('div'); h.id = 'um-rsz'; h.setAttribute('role', 'separator'); h.setAttribute('aria-orientation', 'vertical');
  h.title = 'Agrandir ou réduire la fenêtre de droite · double-clic : largeur d’origine'; h.hidden = true; document.body.appendChild(h);
  function place() {
    var a = app(), r = document.getElementById('right');
    var ok = a && r && wide() && !a.classList.contains('noR') && !document.body.classList.contains('um-menu') && r.getClientRects().length;
    h.hidden = !ok; if (!ok) return;
    var b = r.getBoundingClientRect(); h.style.left = (b.left - 8) + 'px'; h.style.top = b.top + 'px'; h.style.height = b.height + 'px';
  }
  var drag = false;
  h.addEventListener('pointerdown', function (e) { drag = true; h.classList.add('on'); h.setPointerCapture(e.pointerId); e.preventDefault(); }, KEEP);
  h.addEventListener('pointermove', function (e) { if (!drag) return; set(window.innerWidth - e.clientX - 16); place(); }, KEEP);
  function end() { drag = false; h.classList.remove('on'); }
  h.addEventListener('pointerup', end, KEEP); h.addEventListener('pointercancel', end, KEEP);
  h.addEventListener('dblclick', function () { set(null); setTimeout(place, 50); }, KEEP);
  try { var saved = +localStorage.getItem(KEY); if (saved >= MIN) set(saved); } catch (e) {}
  addEventListener('resize', place, KEEP);
  setInterval(place, 400);
  window.__umRsz = { set: set, place: place };
})();
