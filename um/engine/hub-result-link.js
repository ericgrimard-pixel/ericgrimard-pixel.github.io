/* YB-195 · Hub → Office Haïku link. Read-only publisher, zero UI.
 * When the Hub's Diagnostic · Fiche (#fiche) shows a selected Classe 1 / Classe 2 result,
 * writes localStorage.um_last_result and posts it on BroadcastChannel('um-result').
 * /um/offices/menu/ reads it (« Actualiser depuis le résultat » or live follow).
 */
(function () {
  'use strict';
  if (window.__umResultLink) return;
  window.__umResultLink = true;
  var KEY = 'um_last_result';
  var last = '';
  var timer = null;
  function txt(el) { return el ? (el.textContent || '').replace(/\s+/g, ' ').trim() : ''; }
  function publish() {
    try {
      var fiche = document.getElementById('fiche');
      if (!fiche) return;
      var cls = txt(fiche.querySelector('.cls'));
      if (!/Classe\s*[12]\b|Class\s*[12]\b/i.test(cls)) return;
      var subject = txt(fiche.querySelector('h3'));
      if (!subject) return;
      var sys = document.getElementById('sys');
      var payload = {
        subject: subject,
        title: subject,
        ticker: /^[A-Z0-9.\-]{1,8}$/.test(subject) ? subject : '',
        universe: sys ? (sys.value || '') : '',
        universeLabel: sys && sys.selectedOptions && sys.selectedOptions[0] ? txt(sys.selectedOptions[0]) : '',
        cls: cls,
        summary: txt(fiche.querySelector('.meta')),
        source: 'hub',
        at: new Date().toISOString()
      };
      var k = [payload.subject, payload.universe, payload.cls, payload.summary].join('|');
      if (k === last) return;
      last = k;
      try { localStorage.setItem(KEY, JSON.stringify(payload)); } catch (e) {}
      try { var bc = new BroadcastChannel('um-result'); bc.postMessage(payload); setTimeout(function () { bc.close(); }, 500); } catch (e) {}
      try { if (window.parent && window.parent !== window) window.parent.postMessage({ type: 'um-result', payload: payload }, location.origin); } catch (e) {}
    } catch (e) { /* never disturb the Hub */ }
  }
  function start() {
    var fiche = document.getElementById('fiche');
    if (!fiche || typeof MutationObserver === 'undefined') return;
    new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(publish, 150); })
      .observe(fiche, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
