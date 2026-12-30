/* YB-216: when the Park is shown inside the Court page, the left cards (Clovis, dial, axes)
   are collapsible and collapsed by default, so they never cover the scene. Standalone Park keeps them. */
(function () {
  if (window.parent === window) return;
  var st = document.createElement('style');
  st.textContent = '#poHudToggle{position:fixed;left:10px;top:10px;z-index:6;font:400 12px "Cormorant Garamond",Georgia,serif;letter-spacing:.14em;text-transform:uppercase;color:#e8dcc0;background:rgba(7,9,8,.55);border:1px solid rgba(217,180,104,.35);border-radius:4px;padding:2px 8px;cursor:pointer}' +
    'html.po-hud-collapsed .park-hud{display:none!important}' +
    'html.po-embed header, html.po-embed nav, html.po-embed .park-hud{ }' +
    'html.po-embed body > div > header{display:none!important}' +
    'html.po-embed main > section:not(:has(.park-stage)){display:none!important}';
  document.head.appendChild(st);
  // React hydration resets the <html> class attribute, so keep the embed classes in place if they are dropped
  function keep() {
    var h = document.documentElement;
    if (!h.classList.contains('po-embed')) h.classList.add('po-embed');
    if (!h.hasAttribute('data-po-opened') && !h.classList.contains('po-hud-collapsed')) h.classList.add('po-hud-collapsed');
  }
  keep();
  new MutationObserver(keep).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  function add() {
    var stage = document.querySelector('.park-stage');
    if (!stage) { setTimeout(add, 200); return; }
    if (document.getElementById('poHudToggle')) return;
    var b = document.createElement('button');
    b.id = 'poHudToggle'; b.type = 'button'; b.textContent = '▸ Cards';
    b.title = 'Show or hide the left cards';
    b.addEventListener('click', function () {
      document.documentElement.setAttribute('data-po-opened', '1'); var c = document.documentElement.classList.toggle('po-hud-collapsed'); if (c) document.documentElement.removeAttribute('data-po-opened');
      b.textContent = c ? '▸ Cards' : '◂ Cards';
    });
    document.body.appendChild(b); setInterval(function () { if (!document.getElementById('poHudToggle')) document.body.appendChild(b); }, 1000);
  }
  add();
})();
