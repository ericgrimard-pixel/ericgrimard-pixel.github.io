/* v21.33 — the five universes are a bar. The blank menu shows only that bar. Travel added. */
(function () {
  var ORDER = [
    { key: 'finance', sys: 'world' },
    { key: 'art', sys: 'art' },
    { key: 'sante', sys: 'health' },
    { key: 'sport', sys: 'sports' },
    { key: 'travel', sys: 'travel-us' },
    { key: 'noosphere', sys: 'noosphere' } /* v22.22 (Éric, voix, 31 déc. 2026, 15 h 23) : la Noosphère a sa scène 3D dans le moteur */
  ];
  function raw() {
    return (location.hash || '').replace(/^#/, '').replace(/^\//, '').split('?')[0].toLowerCase();
  }
  function isMenu(h) {
    return !h || h === 'menu' || h === 'accueil';
  }
  function universeKey(sysId) {
    var by = window.UM_FLOOR_BY;
    var id = sysId;
    var n = 0;
    while (id && n++ < 24) {
      if (id === 'world') return 'finance';
      if (id === 'art' || id === 'music') return 'art';
      if (id === 'health' || String(id).indexOf('sante') === 0) return 'sante';
      if (id === 'sports' || id === 'nhl' || id === 'football' || String(id).indexOf('fb-') === 0) return 'sport';
      if (id === 'travel-us' || String(id).indexOf('travel') === 0) return 'travel';
      if (id === 'noosphere' || String(id).indexOf('noosphere') === 0) return 'noosphere';
      var f = by && by[id];
      if (!f || !f.parent) break;
      id = f.parent;
    }
    return '';
  }
  function currentSys() {
    var sel = document.getElementById('sys');
    return sel && sel.value ? sel.value : '';
  }
  function showGap(on) {
    var el = document.getElementById('um-universe-gap');
    if (!el) return;
    el.hidden = !on;
  }
  function emptySys(id) {
    var lib = (typeof LIB !== 'undefined' && LIB) || [];
    var s = null;
    for (var i = 0; i < lib.length; i++) if (lib[i] && lib[i].id === id) { s = lib[i]; break; }
    if (!s || !s.data || !s.data.t || !s.data.t.length || s.empty) return true;
    return false;
  }
  function paint() {
    var h = raw();
    var menu = isMenu(h);
    document.body.classList.toggle('um-menu', menu);
    var key = menu ? '' : universeKey(currentSys());
    document.querySelectorAll('#um-universes [data-universe]').forEach(function (b) {
      if (key && b.getAttribute('data-universe') === key) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    showGap(!menu && emptySys(currentSys()));
  }
  function openKey(key) {
    /* v22.21 (Éric, voix, 30 déc. 2026) : Noosphère est une porte ; elle ouvre sa page, en construction.
       v22.22 (Éric, voix, 31 déc. 2026, 15 h 23 : « not just a stupid placeholder, but like the beginning of something ») : la porte
       ouvre la scène 3D de la Noosphère dans le moteur (1 234 points, comptes GDELT T₀/T₁) ; la page du cadre reste, liée depuis la source.
       Si le système n'est pas chargé, la porte ouvre la page comme avant. */
    if (key === 'noosphere' && !((typeof LIB !== 'undefined' && LIB) || []).some(function (x) { return x && x.id === 'noosphere' && x.data; })) { location.href = 'noosphere/'; return; }
    var spec = ORDER.filter(function (x) { return x.key === key; })[0];
    if (!spec) {
      if (typeof switchSys === 'function') {
        document.body.classList.remove('um-menu');
        switchSys(key);
        paint();
      }
      return;
    }
    if (typeof switchSys !== 'function') return;
    document.body.classList.remove('um-menu');
    switchSys(spec.sys);
    paint();
  }
  window.UM_UNIVERSE_ADD = function (rec) {
    if (!bar || !rec || !rec.id) return;
    var id = 'um-uni-' + rec.id;
    if (document.getElementById(id)) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = id;
    b.setAttribute('data-universe', rec.id);
    b.textContent = rec.short || rec.name || rec.id;
    bar.appendChild(b);
  };
  var bar = document.getElementById('um-universes');
  var keep = { signal: new AbortController().signal };
  if (bar) bar.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-universe]');
    if (b) { openKey(b.getAttribute('data-universe')); return; }
    if (ev.target.closest('#um-menu-back')) {
      var panel = document.getElementById('um-creer');
      if (panel) panel.hidden = false;
    }
  }, keep);
  var closeCreer = document.getElementById('um-creer-x');
  if (closeCreer) closeCreer.addEventListener('click', function () {
    var panel = document.getElementById('um-creer');
    if (panel) panel.hidden = true;
  }, keep);
  addEventListener('hashchange', function () { setTimeout(paint, 0); }, keep);
  // Ensure Travel button is present
  if (bar && !document.querySelector('#um-universes [data-universe="travel"]')) {
    UM_UNIVERSE_ADD({id: 'travel', short: 'Voyage', name: 'Travel'});
  }
  paint();
})();
