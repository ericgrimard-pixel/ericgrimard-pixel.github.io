/* um/engine/noosphere-subjects.js — Hub v22.22 r2 — Claude, 31 Dec 2026.
   Éric, voice, 31 Dec 2026, 17 h 06 – 17 h 07: the analysis menu of Noosphere opens on the billboard, the most talked-about subject;
   ten world subjects to pick from; « you can choose whatever subject you want, or ... provide a subject you want investigated ».
   The ten subjects are the first ten analyses of the noosphere system (lib-noosphere.js, ranked by the counts). This file only adds,
   under the analysis list and on the Noosphere floor alone, the place to type one's own subject. A typed subject is not served live:
   the Hub is a static page and GDELT is counted outside it, so the box says so and keeps the subject in this browser (localStorage
   um.noo.ask) for the next count. Nothing is faked: no value is drawn for a typed subject. */
(function () {
  var ID = 'um-noo-ask';
  function onNoo() { var s = document.getElementById('sys'); return !!(s && s.value === 'noosphere'); }
  function build() {
    var asel = document.getElementById('asel'); if (!asel) return null;
    var host = asel.closest('label') || asel.parentNode;
    var el = document.getElementById(ID);
    if (!el) {
      el = document.createElement('label'); el.id = ID; el.className = 'asel';
      el.title = 'Votre sujet : pas encore servi en direct ; il faut un nouveau comptage GDELT. Gardé dans ce navigateur pour le prochain comptage.';
      var sp = document.createElement('span'); sp.textContent = 'Votre sujet';
      var inp = document.createElement('input'); inp.type = 'text'; inp.id = ID + '-in'; inp.maxLength = 80;
      inp.placeholder = 'pas encore en direct · prochain comptage';
      inp.setAttribute('aria-label', 'Votre sujet à examiner (pas encore servi en direct ; il faut un nouveau comptage)');
      inp.style.cssText = 'flex:1;min-width:0;background:transparent;border:1px solid var(--line,#2a3446);border-radius:6px;color:inherit;font:inherit;padding:2px 6px;text-transform:none';
      try { inp.value = localStorage.getItem('um.noo.ask') || ''; } catch (e) {}
      inp.addEventListener('change', function () { try { localStorage.setItem('um.noo.ask', inp.value.trim()); } catch (e) {} });
      el.appendChild(sp); el.appendChild(inp);
      host.parentNode.insertBefore(el, host.nextSibling);
    }
    return el;
  }
  function paint() { var el = build(); if (el) el.hidden = !onNoo(); }
  window.__umNooAsk = { paint: paint, value: function () { var i = document.getElementById(ID + '-in'); return i ? i.value : ''; } };
  addEventListener('hashchange', function () { setTimeout(paint, 60); });
  document.addEventListener('change', function (e) { if (e.target && e.target.id === 'sys') setTimeout(paint, 60); });
  setInterval(paint, 1500); /* switchSys can be called without a change event (universe bar, double-click) */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
})();
