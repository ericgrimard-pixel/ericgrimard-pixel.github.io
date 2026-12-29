/* YB-208 (28 Dec 2026) : Offices — one selection list.
   Synthesis of the agent proposition (menu/catalog.json), the Bazaar (um/engine/bazaar-build.js,
   environments saved under localStorage "um.bazaar.envs.v1") and the 144-office framework
   (menu/bench/operational_model_v1.json), which stays as the faded template behind.
   Self-contained: reads only the Hub copy. No request to sail-breeze-plaza-civic.grok.me.
   Mapping agent -> office: only operational_model_v1.json offices[].assigned_tool.tool_id. Nothing invented.
   Presence: only existing status fields (bench_status, starter_quartet, assigned_tool.status). */
(function () {
  var mount = document.getElementById('officesMerge');
  if (!mount) return;
  var BASE = mount.getAttribute('data-base') || '';
  var BAZAAR_KEY = 'um.bazaar.envs.v1';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var css = document.createElement('style');
  css.textContent =
    '#officesMerge{--om-dim:.05;margin:0 0 22px;background:var(--bg-elev,#151311);border:1px solid var(--border-gold,#8c6f3e);border-radius:14px;padding:16px 18px;color:var(--parchment,#efe5d1);font-family:inherit}' +
    '#officesMerge .om-head{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;justify-content:space-between}' +
    '#officesMerge h2{margin:0;font-size:18px;color:var(--gold-bright,#f0d394)}' +
    '#officesMerge .om-sub{font-size:12px;color:var(--muted,#a69984);margin:6px 0 10px;line-height:1.5}' +
    '#officesMerge .om-btn{font:inherit;font-size:12px;cursor:pointer;background:var(--bg,#0e0d0c);color:var(--parchment,#efe5d1);border:1px solid var(--border,#332c23);border-radius:6px;padding:3px 9px}' +
    '#officesMerge .om-btn:hover,#officesMerge .om-btn:focus-visible{border-color:var(--border-gold,#8c6f3e);outline:none}' +
    '#officesMerge .om-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}' +
    '#officesMerge .om-tools input{background:#110f0d;color:var(--parchment,#efe5d1);border:1px solid var(--border,#332c23);border-radius:6px;padding:4px 8px;font:inherit;font-size:12px;flex:1 1 200px}' +
    '#officesMerge .om-count{font-size:12px;color:var(--gold,#d9b468)}' +
    '#officesMerge .om-path{font-size:12px;color:var(--muted,#a69984);margin:0 0 8px}' +
    '#officesMerge .om-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px}' +
    '#officesMerge .om-cell{position:relative;display:block;width:100%;text-align:left;font:inherit;cursor:pointer;min-height:92px;overflow:hidden;background:var(--bg-card,#1b1815);color:inherit;border:1px solid var(--border,#332c23);border-radius:8px;padding:6px 8px;transition:opacity .12s,border-color .12s}' +
    '#officesMerge .om-cell:focus-visible{outline:1px solid var(--gold-bright,#f0d394)}' +
    '#officesMerge .om-back{position:absolute;inset:0;padding:6px 8px;opacity:.22;pointer-events:none;font-family:Georgia,"Times New Roman",serif;line-height:1.2}' +
    '#officesMerge .om-back .om-glyph{position:absolute;right:6px;bottom:2px;font-size:30px;letter-spacing:.08em;color:var(--gold,#d9b468)}' +
    '#officesMerge .om-back .om-bn{font-size:11px}#officesMerge .om-back .om-bs{display:block;font-size:10px}' +
    '#officesMerge .om-front{position:relative;z-index:1;display:block;margin-top:26px}' +
    '#officesMerge .om-ag{display:block;font-weight:700;font-size:13px;line-height:1.25;color:var(--gold-bright,#f0d394)}' +
    '#officesMerge .om-role{display:block;font-size:10.5px;line-height:1.3;color:var(--parchment,#efe5d1)}' +
    '#officesMerge .om-st{display:block;font-size:10px;color:var(--muted,#a69984);margin-top:2px}' +
    /* presence from existing status fields only */
    '#officesMerge .om-p-winner .om-ag{font-size:14.5px;color:#fff3cf;text-shadow:0 0 8px rgba(240,211,148,.85)}' +
    '#officesMerge .om-p-quartet .om-ag{text-shadow:0 0 5px rgba(217,180,104,.55)}' +
    '#officesMerge .om-p-quartet{border-color:rgba(217,180,104,.45)}' +
    '#officesMerge .om-p-candidate .om-front{opacity:.72}' +
    '#officesMerge .om-p-neutral .om-front{opacity:.6}' +
    '#officesMerge .om-cel{border-left:3px solid rgba(217,180,104,.6)}#officesMerge .om-inf{border-left:3px solid rgba(155,136,201,.6)}' +
    /* hover / selection: related 100%, the rest ~5%, nothing hidden */
    '#officesMerge.om-lit .om-cell{opacity:var(--om-dim)}' +
    '#officesMerge.om-lit .om-cell.om-on{opacity:1;border-color:var(--gold-bright,#f0d394)}' +
    '#officesMerge .om-cell.om-sel{border-color:var(--gold-bright,#f0d394);box-shadow:0 0 0 1px var(--gold-bright,#f0d394) inset}' +
    '#officesMerge .om-panel{margin-top:10px;border:1px solid var(--border-gold,#8c6f3e);border-radius:8px;padding:10px 12px;background:#110f0d;font-size:12.5px;line-height:1.5}' +
    '#officesMerge .om-panel[hidden]{display:none}' +
    '#officesMerge .om-panel h3{margin:0;font-size:14px;color:var(--gold-bright,#f0d394)}' +
    '#officesMerge .om-panel .om-ph{display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:6px}' +
    '#officesMerge .om-kv{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:2px 14px}' +
    '#officesMerge .om-kv span b{color:var(--gold,#d9b468);font-weight:600}' +
    '#officesMerge .om-list{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}' +
    '#officesMerge .om-chip{font:inherit;font-size:11.5px;cursor:pointer;background:var(--bg-card,#1b1815);color:var(--parchment,#efe5d1);border:1px solid var(--border,#332c23);border-radius:999px;padding:2px 9px}' +
    '#officesMerge .om-chip:hover{border-color:var(--gold-bright,#f0d394)}' +
    '#officesMerge .om-legend{font-size:11px;color:var(--muted,#a69984);margin-top:8px;line-height:1.5}' +
    '#officesMerge a{color:var(--gold,#d9b468)}' +
    '#officesMerge .om-3d{position:relative;margin:0 0 10px;border:1px solid var(--border,#332c23);border-radius:10px;background:#0a0908;overflow:hidden}' +
    '#officesMerge .om-3d canvas{display:block;width:100%;height:520px;touch-action:none}' +
    '#officesMerge .om-3d-note{position:absolute;left:10px;top:8px;font-size:11px;color:var(--muted,#a69984);pointer-events:none;max-width:70%;line-height:1.4}' +
    '#officesMerge .om-3d-tip{position:absolute;right:10px;top:8px;font-size:11.5px;color:var(--gold-bright,#f0d394);pointer-events:none;text-align:right;max-width:40%}';
  document.head.appendChild(css);

  var offices = [], agents = {}, byAgent = {}, catalog = null, bazaar = [];
  var stack = []; // navigation steps; single click pushes, double click pops one
  var hoverKey = null, clickTimer = null;

  function key(o) { return o.polarity + '-' + o.number; }
  function polLabel(o) { return o.polarity === 'celestial' ? 'Celestial' : 'Infernal'; }

  function agentOf(o) {
    var t = o.assigned_tool;
    return t && t.tool_id && agents[t.tool_id] ? agents[t.tool_id] : null;
  }

  // Presence: existing status fields only. Kept Winner > Starter Quartet > Candidate. Missing -> neutral [INCOMPLET].
  function presence(a, o) {
    if (!a || !a.bench_status) return { cls: 'om-p-neutral', label: '[INCOMPLET]' };
    if (a.bench_status === 'Kept Winner') return { cls: 'om-p-winner', label: 'Kept Winner' };
    if (a.starter_quartet === true || (o && o.assigned_tool && o.assigned_tool.status === 'Starter Quartet')) return { cls: 'om-p-quartet', label: a.bench_status + ' · Starter Quartet' };
    if (a.bench_status === 'Testing') return { cls: 'om-p-quartet', label: 'Testing' };
    return { cls: 'om-p-candidate', label: a.bench_status };
  }

  function backHtml(o) {
    var order = o.polarity === 'celestial'
      ? [o.choir, o.sephirah].filter(Boolean).join(' · ')
      : [(o.ranks || []).join(' / '), o.planet, o.legions ? o.legions + ' legions' : ''].filter(Boolean).join(' · ');
    var glyph = o.hebrew ? o.hebrew : (o.legions ? String(o.legions) : '');
    return '<span class="om-back" aria-hidden="true"><span class="om-bn">' + esc(polLabel(o)) + ' #' + esc(o.number) + ' · ' + esc(o.name) + '</span>' +
      '<span class="om-bs">' + esc(order) + '</span>' +
      (o.counterpart ? '<span class="om-bs">↔ ' + esc(o.counterpart) + '</span>' : '') +
      (glyph ? '<span class="om-glyph">' + esc(glyph) + '</span>' : '') + '</span>';
  }

  function cellHtml(o) {
    var a = agentOf(o), p = presence(a, o);
    var front = a
      ? '<span class="om-ag">' + esc(a.name) + '</span><span class="om-role">' + esc(a.office_role) + '</span><span class="om-st">' + esc(p.label) + (o.assigned_tool.status ? ' · ' + esc(o.assigned_tool.status) : '') + '</span>'
      : '<span class="om-ag">' + esc(o.assigned_tool && o.assigned_tool.tool_name || '—') + '</span><span class="om-st">[INCOMPLET]</span>';
    return '<button type="button" class="om-cell ' + (o.polarity === 'celestial' ? 'om-cel ' : 'om-inf ') + p.cls + '" data-kind="office" data-key="' + esc(key(o)) + '"' +
      (a ? ' data-agent="' + esc(a.id) + '"' : '') +
      ' aria-label="' + esc(polLabel(o) + ' office ' + o.number + ' ' + o.name + (a ? ' — ' + a.name : '')) + '">' +
      backHtml(o) + '<span class="om-front">' + front + '</span></button>';
  }

  function unassignedAgents() {
    return catalog.agents.filter(function (a) { return !(byAgent[a.id] && byAgent[a.id].length); });
  }

  function looseHtml() {
    var un = unassignedAgents();
    var html = '';
    un.forEach(function (a) {
      var p = presence(a, null);
      html += '<button type="button" class="om-cell ' + p.cls + '" data-kind="agent" data-agent="' + esc(a.id) + '">' +
        '<span class="om-back" aria-hidden="true"><span class="om-bn">Unassigned · proposed</span></span>' +
        '<span class="om-front"><span class="om-ag">' + esc(a.name) + '</span><span class="om-role">' + esc(a.office_role) + '</span><span class="om-st">' + esc(p.label) + ' · office [INCOMPLET]</span></span></button>';
    });
    bazaar.forEach(function (r, i) {
      html += '<button type="button" class="om-cell om-p-neutral" data-kind="bazaar" data-bz="' + i + '">' +
        '<span class="om-back" aria-hidden="true"><span class="om-bn">Bazaar</span></span>' +
        '<span class="om-front"><span class="om-ag">' + esc(r.name || r.id) + '</span><span class="om-role">' + esc(r.source || '') + '</span><span class="om-st">Bazaar environment · office [INCOMPLET]</span></span></button>';
    });
    return html;
  }

  function render() {
    var un = unassignedAgents();
    var mapped = catalog.agents.length - un.length;
    document.getElementById('omGrid').innerHTML = offices.map(cellHtml).join('') + looseHtml();
    document.getElementById('omCount').textContent =
      offices.length + ' offices · ' + catalog.agents.length + ' agents · ' + mapped + ' mapped to an office · ' + un.length + ' unassigned' +
      ' · Bazaar: ' + (bazaar.length ? bazaar.length + ' environment' + (bazaar.length > 1 ? 's' : '') : 'none saved');
    renderPanel();
    applyLight();
  }

  function officeByKey(k) { for (var i = 0; i < offices.length; i++) if (key(offices[i]) === k) return offices[i]; return null; }

  function kv(label, v) { return v == null || v === '' ? '' : '<span><b>' + esc(label) + '</b> ' + esc(Array.isArray(v) ? v.join(' / ') : v) + '</span>'; }

  function officePanel(o) {
    var a = agentOf(o), p = presence(a, o);
    var h = '<div class="om-ph"><h3>' + esc(polLabel(o)) + ' #' + esc(o.number) + ' · ' + esc(o.name) + (o.aka ? ' (' + esc(o.aka) + ')' : '') + '</h3><button type="button" class="om-btn" data-close>×</button></div>';
    h += '<div class="om-kv">' + kv('Counterpart', o.counterpart) + kv('Hebrew', o.hebrew) + kv('Choir', o.choir) + kv('Ranks', o.ranks) +
      kv('Sephirah', o.sephirah) + kv('Planet', o.planet) + kv('Legions', o.legions) + kv('Line', o.line) + kv('Principle', o.principle) +
      kv('Zodiac', o.zodiac_sign) + kv('Element', o.element) + kv('Domain', o.information_domain) + kv('Bridge', o.cross_modal_bridge) +
      kv('Operation', o.alchemical_operation) + '</div>';
    h += '<div style="margin-top:6px">' + esc(o.archetypal_role) + '</div>';
    if (a) {
      h += '<div style="margin-top:8px"><b>Active role:</b> <button type="button" class="om-chip" data-kind="agent" data-agent="' + esc(a.id) + '">' + esc(a.name) + '</button> — ' + esc(a.office_role) +
        '<br><span class="om-st">' + esc(p.label) + ' · ' + esc(a.platform) + ' · ' + esc(a.license) + ' · placement: ' + esc(o.assigned_tool.status) + '</span></div>';
    } else {
      h += '<div style="margin-top:8px">Active role: [INCOMPLET]</div>';
    }
    return h;
  }

  function agentPanel(id) {
    var a = agents[id]; if (!a) return '';
    var p = presence(a, null), list = byAgent[id] || [];
    var h = '<div class="om-ph"><h3>' + esc(a.name) + '</h3><button type="button" class="om-btn" data-close>×</button></div>';
    h += '<div>' + esc(a.office_role) + '</div><div class="om-st">' + esc(p.label) + ' · ' + esc(a.primary_branch) + ' · ' + esc(a.platform) + ' · ' + esc(a.license) +
      (a.starter_quartet ? ' · Starter Quartet' : '') + '</div><div style="margin-top:4px">' + esc(a.summary) + '</div>';
    h += '<div style="margin-top:6px"><b>Offices (assigned_tool):</b> ' + (list.length ? '' : 'none · [INCOMPLET]') + '</div><div class="om-list">' +
      list.map(function (o) { return '<button type="button" class="om-chip" data-kind="office" data-key="' + esc(key(o)) + '">' + esc(polLabel(o)) + ' #' + esc(o.number) + ' · ' + esc(o.name) + '</button>'; }).join('') + '</div>';
    return h;
  }

  function bazaarPanel(i) {
    var r = bazaar[i]; if (!r) return '';
    var d = r.data || {};
    return '<div class="om-ph"><h3>Bazaar · ' + esc(r.name || r.id) + '</h3><button type="button" class="om-btn" data-close>×</button></div>' +
      '<div class="om-kv">' + kv('Source', r.source) + kv('Kind', r.kind) + kv('Class 1 rows', Array.isArray(d.t) ? d.t.length : '') + kv('Class 2 cards', Array.isArray(d.c2) ? d.c2.length : '') + '</div>' +
      '<div class="om-st">Office: [INCOMPLET] — no field links a Bazaar environment to an office.</div>';
  }

  function renderPanel() {
    var panel = document.getElementById('omPanel'), path = document.getElementById('omPath');
    path.textContent = stack.length ? 'Selection: ' + stack.map(function (s) { return s.label; }).join(' › ') + ' · double-click: one step back' : '';
    if (!stack.length) { panel.hidden = true; panel.innerHTML = ''; lastSel = null; return; }
    var top = stack[stack.length - 1];
    panel.innerHTML = top.kind === 'office' ? officePanel(officeByKey(top.key)) : top.kind === 'agent' ? agentPanel(top.agent) : bazaarPanel(top.bz);
    panel.hidden = false;
    mount.querySelectorAll('.om-cell').forEach(function (c) {
      c.classList.toggle('om-sel', (top.kind === 'office' && c.dataset.key === top.key) || (top.kind === 'agent' && c.dataset.kind !== 'office' && c.dataset.agent === top.agent));
    });
    var sig = top.kind + ':' + (top.key || top.agent || top.bz);
    if (sig !== lastSel && (top.kind === 'office' || top.kind === 'agent')) { lastSel = sig; handToHaiku(top); }
  }

  function related(c, sel) {
    if (!sel) return false;
    if (sel.kind === 'office') {
      var o = officeByKey(sel.key), a = o && agentOf(o);
      return c.dataset.key === sel.key || (a && c.dataset.agent === a.id);
    }
    if (sel.kind === 'agent') return c.dataset.agent === sel.agent;
    if (sel.kind === 'bazaar') return c.dataset.kind === 'bazaar' && +c.dataset.bz === sel.bz;
    return false;
  }

  function applyLight() {
    var sel = hoverKey || (stack.length ? stack[stack.length - 1] : null);
    var q = (document.getElementById('omSearch').value || '').trim().toLowerCase();
    var cells = mount.querySelectorAll('.om-cell');
    var lit = !!sel || !!q;
    mount.classList.toggle('om-lit', lit);
    cells.forEach(function (c) {
      var on = false;
      if (sel) on = related(c, sel);
      if (q && c.textContent.toLowerCase().indexOf(q) >= 0) on = true;
      if (q && sel) on = related(c, sel) && c.textContent.toLowerCase().indexOf(q) >= 0;
      c.classList.toggle('om-on', on);
    });
    if (window.UM_OFFICES_3D_LIGHT) window.UM_OFFICES_3D_LIGHT(lit, sel, q);
  }
  var lastSel = null;

  function descOf(el) {
    var k = el.dataset.kind;
    if (k === 'office') { var o = officeByKey(el.dataset.key); return { kind: 'office', key: el.dataset.key, label: polLabel(o) + ' #' + o.number + ' ' + o.name }; }
    if (k === 'agent') { var a = agents[el.dataset.agent]; return { kind: 'agent', agent: el.dataset.agent, label: a ? a.name : el.dataset.agent }; }
    if (k === 'bazaar') { var r = bazaar[+el.dataset.bz]; return { kind: 'bazaar', bz: +el.dataset.bz, label: 'Bazaar · ' + (r ? (r.name || r.id) : '') }; }
    return null;
  }
  function selOfCell(c) {
    if (c.dataset.kind === 'office') return { kind: 'office', key: c.dataset.key };
    if (c.dataset.kind === 'agent') return { kind: 'agent', agent: c.dataset.agent };
    if (c.dataset.kind === 'bazaar') return { kind: 'bazaar', bz: +c.dataset.bz };
    return null;
  }

  function dive(el) {
    var d = descOf(el); if (!d) return;
    var top = stack[stack.length - 1];
    if (top && top.kind === d.kind && top.label === d.label) return; // a single click never exits
    stack.push(d);
    renderPanel(); applyLight();
  }
  function unwind() {
    if (clickTimer) { clearTimeout(clickTimer); clickTimer = null; }
    if (window.UM_OFFICES_3D_CANCEL) window.UM_OFFICES_3D_CANCEL();
    if (stack.length) stack.pop();
    renderPanel(); applyLight();
  }

  function bind() {
    mount.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) { unwind(); return; }
      var el = e.target.closest('[data-kind]');
      if (!el || !mount.contains(el)) return;
      if (e.detail > 1) return;
      if (clickTimer) clearTimeout(clickTimer);
      clickTimer = setTimeout(function () { clickTimer = null; dive(el); }, 230);
    });
    mount.addEventListener('dblclick', function (e) {
      if (e.target.closest('input')) return;
      e.preventDefault();
      unwind();
    });
    mount.addEventListener('mouseover', function (e) {
      var c = e.target.closest('.om-cell');
      hoverKey = c ? selOfCell(c) : null;
      applyLight();
    });
    mount.addEventListener('mouseleave', function () { hoverKey = null; applyLight(); });
    document.getElementById('omSearch').addEventListener('input', applyLight);
    document.getElementById('omClear').addEventListener('click', function () {
      stack = []; hoverKey = null;
      document.getElementById('omSearch').value = '';
      renderPanel(); applyLight();
    });
  }

  function readBazaar() {
    try {
      var all = JSON.parse(localStorage.getItem(BAZAAR_KEY) || '[]');
      return Array.isArray(all) ? all.filter(function (r) { return r && r.id; }) : [];
    } catch (e) { return []; }
  }

  mount.innerHTML =
    '<div class="om-head"><h2>The Offices · One Selection List</h2><button type="button" class="om-btn" id="omClear" title="Clear and retract everything">× Tout</button></div>' +
    '<div class="om-sub">The 144 offices (72 celestial · 72 infernal) stay behind as the faded template: names, Hebrew letters, choir or rank, Sephirah, planet, legions, counterpart. ' +
    'In front, the active roles: the agents of the free-agent menu placed by the operational model (assigned_tool), plus the Bazaar. Hover highlights, a single click dives, a double-click goes one step back.</div>' +
    '<div class="om-tools"><input type="search" id="omSearch" placeholder="Highlight an office, agent, role…" aria-label="Highlight in the selection list"><span class="om-count" id="omCount">Loading…</span></div>' +
    '<div class="om-path" id="omPath"></div>' +
    '<div class="om-3d" id="om3d"><div class="om-3d-note" id="om3dNote">3D · left half: 72 celestial offices, one ring per choir / Sephirah / planet (9 rings × 8) · right half: 72 infernal offices, one ring per planet (7 rings) · faded plates and labels = office template · bright nodes = agents · drag to orbit, wheel to zoom</div><div class="om-3d-tip" id="om3dTip"></div></div>' +
    '<div class="om-grid" id="omGrid"></div>' +
    '<div class="om-panel" id="omPanel" hidden></div>' +
    '<div class="om-legend">Presence (existing status only): Kept Winner = brightest, larger, glow · Starter Quartet or Testing = soft glow · Candidate = softer · no status = neutral [INCOMPLET]. ' +
    'Sigil drawings are not in the Hub copy of the roster; the template shows the stored names, Hebrew letters and placements [INCOMPLET for drawn sigils].</div>';

  Promise.all([
    fetch(BASE + 'catalog.json').then(function (r) { return r.json(); }),
    fetch(BASE + 'bench/operational_model_v1.json').then(function (r) { return r.json(); })
  ]).then(function (res) {
    catalog = res[0];
    catalog.agents.forEach(function (a) { agents[a.id] = a; });
    offices = res[1].offices.slice();
    offices.forEach(function (o) {
      var t = o.assigned_tool;
      if (t && t.tool_id && agents[t.tool_id]) (byAgent[t.tool_id] = byAgent[t.tool_id] || []).push(o);
    });
    bazaar = readBazaar();
    bind();
    render();
    loadFeeds();
    loadThree();
    mount.setAttribute('data-ready', '1');
    window.UM_OFFICES_MERGE = {
      counts: function () { return { offices: offices.length, agents: catalog.agents.length, mapped: catalog.agents.length - unassignedAgents().length, unassigned: unassignedAgents().length, bazaar: bazaar.length }; },
      stack: function () { return stack.slice(); }
    };
  }).catch(function (err) {
    console.error('Offices selection list load failed:', err);
    document.getElementById('omCount').textContent = 'Error loading the Hub Offices data: ' + String(err);
  });

  /* ===================== Haiku handoff (existing path) =====================
     Same publication as um/engine/hub-result-link.js: localStorage um_last_result + BroadcastChannel('um-result').
     On /um/offices/menu/ the existing generator is called through window.UM_DYN_DOSSIER.generate (dynamic-dossier.js).
     universe 'custom' => customHaiku uses only the provided title and notes. */
  var FEED = mount.getAttribute('data-feed') || '';
  var feeds = { court: [], reports: [] };
  var quartetNote = {};
  function loadFeeds() {
    (catalog.starter_quartet || []).forEach(function (s) { if (s.bench_note) quartetNote[s.agent_id] = s.bench_note; });
    fetch(FEED + 'court-feed.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (d && Array.isArray(d.items)) feeds.court = d.items; }).catch(function () {});
    fetch(FEED + 'annual-reports.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !d.companies) return;
      feeds.reports = Array.isArray(d.companies) ? d.companies : Object.keys(d.companies).map(function (k) { return d.companies[k]; });
    }).catch(function () {});
  }
  function mentions(text, name) {
    if (!text || !name || String(name).length < 3) return false;
    var t = ' ' + String(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ';
    var n = String(name).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    return !!n && t.indexOf(' ' + n + ' ') >= 0;
  }
  function feedLines(names) {
    var out = [];
    feeds.court.forEach(function (it) {
      if (names.some(function (n) { return mentions(it.subject, n) || mentions(it.text, n); })) {
        out.push(String(it.subject || '') + (it.text ? '. ' + it.text : '') + (it.source && it.source.name ? ' (' + it.source.name + ')' : ''));
      }
    });
    feeds.reports.forEach(function (c) {
      if (names.some(function (n) { return mentions(c.name, n) || mentions(c.ticker, n); })) {
        var seg = (c.segments || []).map(function (x) { return x.name; }).filter(Boolean).join(', ');
        out.push(String(c.name || c.ticker) + (c.filing && c.filing.form ? ' ' + c.filing.form : '') + (c.filing && c.filing.period_end ? ' ' + c.filing.period_end : '') + (seg ? '. ' + seg : '') + (c.source && c.source.name ? ' (' + c.source.name + ')' : ''));
      }
    });
    return out;
  }
  function officeFacts(o) {
    var rank = o.polarity === 'celestial' ? o.choir : (o.ranks || []).join(' / ');
    return [polLabel(o) + ' office ' + o.number, rank, o.sephirah, o.planet, o.legions ? o.legions + ' legions' : ''].filter(Boolean).join(' · ');
  }
  function agentFacts(a) {
    return [a.office_role, a.bench_status, quartetNote[a.id] || ''].filter(Boolean).join('. ');
  }
  function handToHaiku(top) {
    var title = '', notes = [], names = [];
    if (top.kind === 'office') {
      var o = officeByKey(top.key); if (!o) return;
      var a = agentOf(o);
      title = o.name;
      notes.push(officeFacts(o));
      if (a) { notes.push(a.name + '. ' + agentFacts(a)); names.push(a.name); }
      names.push(o.name);
    } else {
      var ag = agents[top.agent]; if (!ag) return;
      title = ag.name;
      notes.push(agentFacts(ag));
      (byAgent[ag.id] || []).forEach(function (o2) { notes.push(o2.name + ' · ' + officeFacts(o2)); });
      names.push(ag.name);
    }
    notes = notes.concat(feedLines(names));
    var payload = { subject: title, title: title, summary: notes.join('\n'), universe: 'custom', custom: true, source: 'offices', at: new Date().toISOString() };
    try { localStorage.setItem('um_last_result', JSON.stringify(payload)); } catch (e) {}
    try { var bc = new BroadcastChannel('um-result'); bc.postMessage(payload); setTimeout(function () { bc.close(); }, 500); } catch (e) {}
    if (window.UM_DYN_DOSSIER && typeof UM_DYN_DOSSIER.generate === 'function') {
      try { UM_DYN_DOSSIER.generate(payload, 'Offices · selection'); } catch (e) {}
    }
    mount.setAttribute('data-haiku-subject', title);
  }

  /* ===================== 3D view (local three.js + OrbitControls, same copies as um/index.html) ===================== */
  var VENDOR = mount.getAttribute('data-vendor') || '';
  function loadScript(src) {
    return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('load failed ' + src)); }; document.head.appendChild(s); });
  }
  function loadThree() {
    var p = window.THREE ? Promise.resolve() : loadScript(VENDOR + 'three.min.js?v=21.07');
    p.then(function () { return window.THREE && THREE.OrbitControls ? null : loadScript(VENDOR + 'OrbitControls.js?v=21.07'); })
      .then(init3d)
      .catch(function (err) { var n = document.getElementById('om3dNote'); if (n) n.textContent = '3D unavailable: ' + String(err.message || err); mount.setAttribute('data-3d', 'unavailable'); });
  }

  function init3d() {
    var box = document.getElementById('om3d');
    if (!window.THREE || !box) return;
    var W = box.clientWidth || 900, H = 520;
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true }); }
    catch (e) { document.getElementById('om3dNote').textContent = '3D unavailable: WebGL could not start'; mount.setAttribute('data-3d', 'no-webgl'); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    renderer.setClearColor(0x0a0908, 1);
    box.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 500);
    camera.position.set(0, 40, 34);
    var controls = THREE.OrbitControls ? new THREE.OrbitControls(camera, renderer.domElement) : null;
    if (controls) { controls.enableDamping = false; controls.minDistance = 8; controls.maxDistance = 120; }
    scene.add(new THREE.AmbientLight(0xffffff, 0.85));

    function textSprite(text, color, px, opacity) {
      var c = document.createElement('canvas'), g = c.getContext('2d');
      var font = '600 ' + px + 'px Georgia, serif';
      g.font = font;
      var w = Math.ceil(g.measureText(text).width) + 12;
      c.width = w; c.height = px + 12;
      g = c.getContext('2d'); g.font = font; g.fillStyle = color; g.textBaseline = 'middle';
      g.fillText(text, 6, c.height / 2);
      var tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter;
      var m = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: opacity, depthWrite: false });
      var sp = new THREE.Sprite(m);
      var hgt = 0.42 * (px / 28);
      sp.scale.set(hgt * c.width / c.height, hgt, 1);
      return sp;
    }

    var items = [];
    var pickables = [];
    var plateGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.06, 20);
    var nodeGeo = new THREE.SphereGeometry(0.34, 18, 14);

    function presenceLevel(a, o) {
      var p = presence(a, o).cls;
      if (p === 'om-p-winner') return { size: 1.35, color: 0xfff3cf, emissive: 0.95, opacity: 1 };
      if (p === 'om-p-quartet') return { size: 1.1, color: 0xf0d394, emissive: 0.5, opacity: 1 };
      if (p === 'om-p-candidate') return { size: 0.9, color: 0xd9b468, emissive: 0.12, opacity: 0.72 };
      return { size: 1.0, color: 0xa69984, emissive: 0.0, opacity: 0.6 };
    }

    function addOffice(o, x, y, z) {
      var a = agentOf(o);
      var plateMat = new THREE.MeshBasicMaterial({ color: o.polarity === 'celestial' ? 0xd9b468 : 0x9b88c9, transparent: true, opacity: 0.22, depthWrite: false });
      var plate = new THREE.Mesh(plateGeo, plateMat);
      plate.position.set(x, y, z);
      scene.add(plate);
      var lab = textSprite(o.name + (o.hebrew ? ' ' + o.hebrew : ''), '#d9c9a8', 26, 0.38);
      lab.position.set(x, y - 0.55, z);
      scene.add(lab);
      var lv = presenceLevel(a, o);
      var nodeMat = new THREE.MeshPhongMaterial({ color: lv.color, emissive: lv.color, emissiveIntensity: lv.emissive, transparent: true, opacity: lv.opacity, shininess: 40 });
      var node = new THREE.Mesh(nodeGeo, nodeMat);
      node.scale.setScalar(lv.size);
      var ny = y + (o.polarity === 'celestial' ? 0.75 : -0.75);
      node.position.set(x, ny, z);
      scene.add(node);
      if (a) {
        var al = textSprite(a.name, lv.emissive >= 0.5 ? '#fff3cf' : '#e8dcc0', 24, Math.min(1, lv.opacity + 0.1));
        al.position.set(x, ny + (o.polarity === 'celestial' ? 0.7 : -0.7), z);
        scene.add(al);
      }
      var rec = { key: key(o), agent: a ? a.id : null, office: o, mats: [{ m: plateMat, base: 0.22, hi: 0.6 }, { m: lab.material, base: 0.38, hi: 1 }, { m: nodeMat, base: lv.opacity, hi: 1 }], text: (o.name + ' ' + (a ? a.name + ' ' + a.office_role : '')).toLowerCase() };
      if (a) rec.mats.push({ m: al.material, base: Math.min(1, lv.opacity + 0.1) });
      items.push(rec);
      plate.userData.rec = rec; node.userData.rec = rec;
      pickables.push(plate, node);
      node.userData.isAgent = true;
    }

    // Upper half: celestial — one ring per choir (each choir = one Sephirah and one planet), 8 offices per ring, in sheet order.
    var choirs = [];
    offices.filter(function (o) { return o.polarity === 'celestial'; }).forEach(function (o) { if (choirs.indexOf(o.choir) < 0) choirs.push(o.choir); });
    choirs.forEach(function (ch, i) {
      var group = offices.filter(function (o) { return o.polarity === 'celestial' && o.choir === ch; });
      var R = 3.4 + i * 1.75, y = 1.6;
      group.forEach(function (o, j) {
        var t = (j / group.length) * Math.PI * 2 + i * 0.2;
        addOffice(o, Math.cos(t) * R - 16.5, y, Math.sin(t) * R);
      });
      var g0 = group[0];
      var rl = textSprite(ch + ' · ' + (g0.sephirah || '') + ' · ' + (g0.planet || ''), '#d9b468', 26, 0.45);
      rl.position.set(-16.5, y, -(R + 1.1));
      scene.add(rl);
    });
    // Lower half: infernal — one ring per planet, offices of that planet on it, in sheet order.
    var planets = [];
    offices.filter(function (o) { return o.polarity === 'infernal'; }).forEach(function (o) { if (planets.indexOf(o.planet) < 0) planets.push(o.planet); });
    planets.forEach(function (pl, i) {
      var group = offices.filter(function (o) { return o.polarity === 'infernal' && o.planet === pl; });
      var R = 3.4 + i * 2.1, y = -1.6;
      group.forEach(function (o, j) {
        var t = (j / group.length) * Math.PI * 2 + i * 0.2;
        addOffice(o, Math.cos(t) * R + 16.5, y, Math.sin(t) * R);
      });
      var ranks = [];
      group.forEach(function (o) { var r = (o.ranks || []).join(' / '); if (r && ranks.indexOf(r) < 0) ranks.push(r); });
      var rl = textSprite(pl + ' · ' + ranks.join(', ') + ' · ' + group.length, '#9b88c9', 26, 0.45);
      rl.position.set(16.5, y, -(R + 1.1));
      scene.add(rl);
    });

    var ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
    var tip = document.getElementById('om3dTip');
    function hit(ev) {
      var r = renderer.domElement.getBoundingClientRect();
      mouse.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
      mouse.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(mouse, camera);
      var hs = ray.intersectObjects(pickables, false);
      return hs.length ? hs[0].object : null;
    }
    function selFor(obj) {
      var rec = obj.userData.rec;
      if (obj.userData.isAgent && rec.agent) return { kind: 'agent', agent: rec.agent };
      return { kind: 'office', key: rec.key };
    }
    function descFor(obj) {
      var s = selFor(obj);
      if (s.kind === 'agent') { var a = agents[s.agent]; return { kind: 'agent', agent: s.agent, label: a ? a.name : s.agent }; }
      var o = officeByKey(s.key); return { kind: 'office', key: s.key, label: polLabel(o) + ' #' + o.number + ' ' + o.name };
    }

    window.UM_OFFICES_3D_LIGHT = function (lit, sel, q) {
      items.forEach(function (rec) {
        var on = false;
        if (sel) {
          if (sel.kind === 'office') {
            var o = officeByKey(sel.key), a = o && agentOf(o);
            on = rec.key === sel.key || (!!a && rec.agent === a.id);
          } else if (sel.kind === 'agent') on = rec.agent === sel.agent;
        }
        if (q) { var m = rec.text.indexOf(q) >= 0; on = sel ? (on && m) : m; }
        rec.mats.forEach(function (x) { x.m.opacity = !lit ? x.base : (on ? Math.max(x.base, x.hi == null ? 1 : x.hi) : x.base * 0.05); });
      });
      renderSoon();
    };

    var down = null, clickT = null;
    renderer.domElement.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; });
    renderer.domElement.addEventListener('pointermove', function (e) {
      var obj = hit(e);
      hoverKey = obj ? selFor(obj) : null;
      if (obj) { var rec = obj.userData.rec, a = rec.agent && agents[rec.agent]; tip.textContent = polLabel(rec.office) + ' #' + rec.office.number + ' · ' + rec.office.name + (a ? ' — ' + a.name : ''); }
      else tip.textContent = '';
      applyLight();
    });
    renderer.domElement.addEventListener('pointerleave', function () { hoverKey = null; tip.textContent = ''; applyLight(); });
    renderer.domElement.addEventListener('click', function (e) {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
      var obj = hit(e); if (!obj) return;
      if (e.detail > 1) return;
      var d = descFor(obj);
      if (clickT) clearTimeout(clickT);
      clickT = setTimeout(function () {
        clickT = null;
        var top = stack[stack.length - 1];
        if (top && top.kind === d.kind && top.label === d.label) return;
        stack.push(d);
        renderPanel(); applyLight();
      }, 230);
    });
    window.UM_OFFICES_3D_CANCEL = function () { if (clickT) { clearTimeout(clickT); clickT = null; } };
    renderer.domElement.addEventListener('dblclick', function (e) {
      e.preventDefault();
      if (clickT) { clearTimeout(clickT); clickT = null; }
      unwind();
    });

    var queued = false;
    function renderSoon() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; renderer.render(scene, camera); }); }
    if (controls) controls.addEventListener('change', renderSoon);
    function resize() { var w = box.clientWidth || W; camera.aspect = w / H; camera.updateProjectionMatrix(); renderer.setSize(w, H, false); renderSoon(); }
    window.addEventListener('resize', resize);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    var gl = renderer.getContext();
    var dbg = gl.getExtension('WEBGL_debug_renderer_info');
    mount.setAttribute('data-3d', 'ready');
    mount.setAttribute('data-3d-renderer', dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : 'unknown');
    window.UM_OFFICES_3D = {
      items: function () { return items.length; },
      project: function (k, agentNode) {
        var rec = items.filter(function (x) { return x.key === k; })[0]; if (!rec) return null;
        var obj = pickables.filter(function (p) { return p.userData.rec === rec && !!p.userData.isAgent === !!agentNode; })[0];
        var v = obj.position.clone().project(camera), r = renderer.domElement.getBoundingClientRect();
        return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
      },
      opacity: function (k) { var rec = items.filter(function (x) { return x.key === k; })[0]; return rec ? rec.mats[2].m.opacity : null; },
      pixels: function () { renderer.render(scene, camera); var gl2 = renderer.getContext(); var px = new Uint8Array(4 * gl2.drawingBufferWidth * gl2.drawingBufferHeight); gl2.readPixels(0, 0, gl2.drawingBufferWidth, gl2.drawingBufferHeight, gl2.RGBA, gl2.UNSIGNED_BYTE, px); var lit = 0; for (var i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 90) lit++; return { lit: lit, total: px.length / 4 }; }
    };
    applyLight();
  }

})();
