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
      '#officesMerge .om-found{margin-top:10px;border:1px solid rgba(217,180,104,.55);border-radius:12px;padding:14px 18px;background:radial-gradient(ellipse at 20% 0%,rgba(217,180,104,.08),rgba(10,9,8,.96));font-family:"Cormorant Garamond","Noto Serif Display",Georgia,serif;color:#f3ead6}' +
      '#officesMerge .om-found[hidden]{display:none}' +
      '#officesMerge .om-found .om-fk{font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:#cbb98a}' +
      '#officesMerge .om-found h4{margin:2px 0 2px;font-weight:500;font-size:22px;letter-spacing:.02em}' +
      '#officesMerge .om-found .om-fd{font-size:12px;font-variant:small-caps;letter-spacing:.14em;color:#d9b468;margin-bottom:8px}' +
      '#officesMerge .om-found .om-fl{font-size:20px;line-height:1.45;font-style:italic}' +
      '#officesMerge .om-found .om-fplay{margin-top:8px;font:inherit;font-size:13px;letter-spacing:.08em;cursor:pointer;background:transparent;color:#f0d394;border:1px solid rgba(217,180,104,.55);border-radius:999px;padding:2px 12px}' +
      '#officesMerge .om-found .om-fitem+.om-fitem{margin-top:12px;padding-top:10px;border-top:1px solid rgba(217,180,104,.2)}' +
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
    css.textContent += '#officesMerge .om-3d canvas{height:680px}' +
      '#officesMerge .om-dials{position:absolute;left:10px;bottom:10px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:5px 7px;border:1px solid rgba(217,180,104,.45);border-radius:999px;background:rgba(10,9,8,.72);backdrop-filter:blur(6px)}' +
      '#officesMerge .om-dial{display:inline-flex;align-items:center;gap:4px;font-size:11px;color:var(--gold-bright,#f0d394);letter-spacing:.08em}' +
      '#officesMerge .om-dial span{font-weight:700;text-shadow:0 0 6px rgba(240,211,148,.7)}' +
      '#officesMerge .om-dial select{font:inherit;font-size:11px;background:#0e0d0c;color:var(--parchment,#efe5d1);border:1px solid rgba(217,180,104,.55);border-radius:999px;padding:2px 8px;box-shadow:0 0 6px rgba(217,180,104,.18)}' +
      '#officesMerge .om-home{border-radius:999px;font-size:11px;padding:2px 8px}' +
      '#officesMerge .om-3d-title{position:absolute;left:20px;top:12px;pointer-events:none;font-family:"Cormorant Garamond","Noto Serif Display",Georgia,serif;color:#f3ead6;text-shadow:0 0 18px rgba(217,180,104,.25)}' +
      '#officesMerge .om-3d-title span{display:block;font-size:11px;letter-spacing:.32em;text-transform:uppercase;color:#cbb98a}' +
      '#officesMerge .om-3d-title strong{display:block;font-weight:500;font-size:38px;line-height:1.02;letter-spacing:.01em}' +
      '#officesMerge .om-3d-title em{display:block;font-style:italic;font-size:13px;color:#a69984;margin-top:2px}' +
      '#officesMerge .om-3d-note{top:84px;bottom:auto;left:20px;right:auto;max-width:250px;font-size:10.5px;opacity:.62;text-align:left}' +
      '#officesMerge .om-aspects{position:absolute;right:10px;bottom:52px;display:flex;gap:5px;align-items:center;flex-wrap:wrap;padding:5px 7px;border:1px solid rgba(217,180,104,.45);border-radius:999px;background:rgba(10,9,8,.72)}' +
      '#officesMerge .om-aspect-k{font-family:\"Cormorant Garamond\",Georgia,serif;font-variant:small-caps;letter-spacing:.18em;font-size:12px;color:#cbb98a;margin-right:2px}' +
      '#officesMerge .om-aspect{font:inherit;font-size:11px;background:#0e0d0c;color:#efe5d1;border:1px solid rgba(217,180,104,.45);border-radius:999px;padding:2px 9px;cursor:pointer}' +
      '#officesMerge .om-aspect-on{color:#fff3cf;border-color:#f0d394;box-shadow:0 0 8px rgba(240,211,148,.55)}' +
      '#officesMerge .om-3d-tip{font-family:"Cormorant Garamond",Georgia,serif;font-size:17px;letter-spacing:.04em;top:auto;bottom:52px;right:14px}';
  css.textContent +=
    /* YB-228 (Éric, voix, 2 janv. 2027 1 h 54) : the office sheets move from below the 3D environment into the right window beside it */
    '#officesMerge .om-stage{display:flex;gap:10px;align-items:stretch}' +
    '#officesMerge .om-stage>.om-3d{flex:1 1 auto;min-width:0;margin:0}' +
    '#officesMerge .om-right{flex:0 0 380px;width:380px;display:flex;flex-direction:column;height:680px;border:1px solid var(--border-gold,#8c6f3e);border-radius:10px;background:#0c0b0a;overflow:hidden}' +
    '#officesMerge .om-ctx{flex:0 0 auto;position:sticky;top:0;z-index:2;padding:8px 10px 6px;border-bottom:1px solid rgba(217,180,104,.35);background:#0c0b0a}' +
    '#officesMerge .om-ctx-head{display:flex;justify-content:space-between;align-items:center;gap:6px}' +
    '#officesMerge .om-ctx-k{font-size:10.5px;letter-spacing:.22em;text-transform:uppercase;color:#cbb98a}' +
    '#officesMerge .om-ctx-btns{display:flex;gap:4px}' +
    '#officesMerge .om-btn.om-neon{font-size:11px;padding:1px 7px;border-radius:999px;background:transparent;border:1px solid rgba(217,180,104,.55);color:#f0d394;box-shadow:0 0 6px rgba(217,180,104,.18)}' +
    '#officesMerge .om-btn.om-neon:hover{border-color:#f0d394;box-shadow:0 0 9px rgba(240,211,148,.5)}' +
    '#officesMerge .om-ctx-title{font-family:"Cormorant Garamond",Georgia,serif;font-size:19px;color:#f3ead6;margin-top:3px}' +
    '#officesMerge .om-ctx .om-path{margin:2px 0 0;font-size:11px}' +
    '#officesMerge .om-right-body{flex:1 1 auto;overflow-y:auto;overflow-x:hidden;padding:8px}' +
    '#officesMerge .om-right .om-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}' +
    '#officesMerge .om-right .om-cell{min-height:84px;border-radius:6px;padding:5px 7px}' +
    '#officesMerge .om-right .om-panel,#officesMerge .om-right .om-found{margin:8px 8px 0;flex:0 0 auto;max-height:260px;overflow-y:auto}' +
    '#officesMerge .om-right.om-folded{flex-basis:auto;width:auto}' +
    '#officesMerge .om-right.om-folded .om-right-body,.om-right.om-folded .om-panel,.om-right.om-folded .om-found,#officesMerge .om-right.om-folded .om-ctx-title,#officesMerge .om-right.om-folded .om-ctx .om-path,#officesMerge .om-right.om-folded .om-ctx-k,#officesMerge .om-right.om-folded #omRightClear{display:none}' +
    '#officesMerge .om-right.om-folded .om-ctx{border-bottom:0}' +
    '@media (max-width:900px){#officesMerge .om-stage{flex-direction:column}#officesMerge .om-right{flex-basis:auto;width:auto;height:520px}}' +
    /* YB-228 nomenclature (Éric, voix, 2 janv. 2027 2 h 19) : hierarchy of bench/offices-organization.json, Court right-panel label grammar */
    '#officesMerge .om-hlist{display:flex;flex-direction:column;gap:4px}' +
    '#officesMerge .om-hrow{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;text-align:left;font:inherit;font-size:12.5px;cursor:pointer;background:rgba(20,18,15,.9);color:var(--parchment,#efe5d1);border:1px solid var(--border,#332c23);border-left:3px solid var(--c,#d9b468);border-radius:6px;padding:5px 9px}' +
    '#officesMerge .om-hrow:hover,#officesMerge .om-hrow:focus-visible{border-color:var(--gold-bright,#f0d394);outline:none}' +
    '#officesMerge .om-hn{font-variant-numeric:tabular-nums;opacity:.75;font-size:11.5px}' +
    '#officesMerge .om-hseal{width:26px;height:26px;object-fit:contain;flex:0 0 auto;filter:brightness(1.6)}' +
    '#officesMerge .om-hpath{display:flex;flex-wrap:wrap;gap:4px;margin:0 0 6px}' +
    '#officesMerge .om-hcrumb{font-size:11px;padding:1px 7px;border-radius:999px}' +
    '#officesMerge .om-hsub{font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;color:#cbb98a;margin:8px 0 4px}' +
    '#officesMerge .om-hlay{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-top:6px}' +
    /* hover preview of the founding haiku never catches the pointer; pinned (clicked) it stays clickable */
    '#officesMerge .om-found.om-found-hover{pointer-events:none}' +
    '#officesMerge .om-right #omGrid{display:block}' +
    '#officesMerge .om-hpath{display:flex}' +
    '#officesMerge .om-hlay{grid-template-columns:minmax(0,1fr)}';
  document.head.appendChild(css);

  var offices = [], agents = {}, byAgent = {}, catalog = null, bazaar = [], opmGov = null;
  var ORG = null;
  var PROP = null, LICCLASS = {}; // bench/offices-candidates-proposal.json (proposed candidates per office) // bench/offices-organization.json : element -> cohort | legion -> line -> choir | ranks -> office -> agent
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
    document.getElementById('omGrid').innerHTML = ORG ? hierHtml() : offices.map(cellHtml).join('') + looseHtml();
    document.getElementById('omCount').textContent =
      offices.length + ' offices · ' + catalog.agents.length + ' agents · ' + mapped + ' mapped to an office · ' + un.length + ' unassigned' +
      ' · Bazaar: ' + (bazaar.length ? bazaar.length + ' environment' + (bazaar.length > 1 ? 's' : '') : 'none saved');
    renderPanel();
    applyLight();
  }


  // ---------- right window hierarchy (YB-228, Éric 2 h 19) : read from bench/offices-organization.json, labels as the Court right panel ----------
  var ELEM_CSS_H = { Fire: '#c88463', Earth: '#6cb8a6', Air: '#d9b468', Water: '#9b88c9' };
  function hSame(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function elOfH(name) { for (var i = 0; i < ORG.elements.length; i++) if (ORG.elements[i].element === name) return ORG.elements[i]; return null; }
  function groupOfH(n) { return elOfH(n.element)[n.kind].lines.filter(function (l) { return l.line === n.line; })[0].groups[n.gi]; }
  function hLabel(n) {
    if (n.t === 'root') return 'The Court · 4 elements';
    if (n.t === 'element') { var e = elOfH(n.element); return n.element + ' · ' + e.information_domain + ' · ' + e.quarter; }
    if (n.t === 'side') { var g = elOfH(n.element)[n.kind]; return (n.kind === 'cohort' ? 'Cohort (angels)' : 'Legion (demons)') + ' · ' + n.element + ' · head ' + g.head; }
    if (n.t === 'line') return n.line;
    if (n.t === 'group') { var gr = groupOfH(n); return n.kind === 'cohort' ? 'Choir · ' + (gr.choir || '') : 'Rank · ' + (gr.ranks || []).join(' / '); }
    if (n.t === 'office') { var o = officeByKey(n.id); return (o ? o.name : n.id) + ' · ' + n.id; }
    if (n.t === 'agent') { var a = agents[n.tool]; return a ? a.name : n.tool; }
    if (n.t === 'centre') return 'Centre · ' + ORG.centre.names + ' · ' + ORG.centre.id;
    if (n.t === 'seat') { var so = officeByKey(n.id); return n.domain + ' seat · ' + (so ? so.name : n.id) + ' · proposed'; }
    return '';
  }
  function hChildren(n) {
    if (n.t === 'root') return ORG.elements.map(function (e) { return { t: 'element', element: e.element }; }).concat([{ t: 'centre' }]);
    if (n.t === 'element') return [{ t: 'side', element: n.element, kind: 'cohort' }, { t: 'side', element: n.element, kind: 'legion' }];
    if (n.t === 'side') return elOfH(n.element)[n.kind].lines.map(function (ln) { return { t: 'line', element: n.element, kind: n.kind, line: ln.line }; });
    if (n.t === 'line') return elOfH(n.element)[n.kind].lines.filter(function (l) { return l.line === n.line; })[0].groups.map(function (gr, i) { return { t: 'group', element: n.element, kind: n.kind, line: n.line, gi: i }; });
    if (n.t === 'group') return groupOfH(n).offices.map(function (r) { return { t: 'office', id: r.id }; });
    if (n.t === 'office') { var o = officeByKey(n.id); var t = o && o.assigned_tool && o.assigned_tool.tool_id; return t ? [{ t: 'agent', id: n.id, tool: t }] : []; }
    if (n.t === 'centre') return (ORG.first_circuit_seats || []).map(function (s) { return { t: 'seat', id: s.office, domain: s.domain }; });
    return [];
  }
  function hOffices(n) {
    if (!n) return [];
    if (n.t === 'office' || n.t === 'seat' || n.t === 'agent') { var oo = officeByKey(n.id); return oo ? [key(oo)] : [n.id]; }
    if (n.t === 'centre') return [];
    if (n.t === 'root') { var all = []; offices.forEach(function (o) { all.push(key(o)); }); return all; }
    var out = [];
    hChildren(n).forEach(function (c) { hOffices(c).forEach(function (id) { if (out.indexOf(id) < 0) out.push(id); }); });
    return out;
  }
  // current level = last hierarchy step, office or agent on the stack
  function hCurrent() {
    for (var i = stack.length - 1; i >= 0; i--) {
      var s = stack[i];
      if (s.kind === 'h') return s.node;
      if (s.kind === 'office') return { t: 'office', id: s.key };
      if (s.kind === 'agent' && s.office) return { t: 'agent', id: s.office, tool: s.agent };
    }
    return { t: 'root' };
  }
  function hRow(n) {
    var ids = hOffices(n);
    var el = n.element || (n.id && (function () { var pl = hPlace(n.id); return pl ? pl.element : null; })());
    var col = ELEM_CSS_H[el] || '#d9b468';
    var attrs, txt = hLabel(n), count = '';
    if (n.t === 'office' || n.t === 'seat') {
      var o = officeByKey(n.id), a = o && agentOf(o);
      attrs = ' data-kind="office" data-key="' + esc(n.id) + '"' + (a ? ' data-agent="' + esc(a.id) + '"' : '');
      if (n.t === 'office') txt = (o ? o.name : n.id) + ' · ' + (a ? a.name : (o && o.assigned_tool ? o.assigned_tool.tool_name : ''));
      var seal = o && o.polarity === 'infernal' ? '<img class="om-hseal" alt="" src="' + esc((BASE || '') + 'park/seals/goetia/' + String(o.number).padStart(2, '0') + '.webp') + '">' : '';
      return '<button type="button" class="om-cell om-hrow ' + (o && o.polarity === 'celestial' ? 'om-cel' : 'om-inf') + '" style="--c:' + col + '"' + attrs + ' aria-label="' + esc(txt) + '"><span class="om-row-t">' + esc(txt) + '</span>' + seal + '</button>';
    }
    if (n.t === 'agent') {
      attrs = ' data-kind="agent" data-agent="' + esc(n.tool) + '" data-office="' + esc(n.id) + '"';
    } else {
      attrs = ' data-kind="h" data-node="' + esc(JSON.stringify(n)) + '"';
      count = '<span class="om-hn">' + ids.length + '</span>';
      if (n.t === 'centre') count = '';
    }
    return '<button type="button" class="om-cell om-hrow" style="--c:' + col + '"' + attrs + '><span class="om-row-t">' + esc(txt) + '</span>' + count + '</button>';
  }
  var HPLACE = null;
  function hPlace(id) {
    if (!HPLACE) {
      HPLACE = {};
      ORG.elements.forEach(function (e) {
        ['cohort', 'legion'].forEach(function (k) {
          (e[k].lines || []).forEach(function (ln) { (ln.groups || []).forEach(function (gr) { (gr.offices || []).forEach(function (r) { HPLACE[r.id] = { element: e.element, kind: k }; }); }); });
        });
      });
    }
    return HPLACE[id] || null;
  }
  function hierHtml() {
    var cur = hCurrent();
    var h = '';
    if (stack.length) {
      h += '<div class="om-hpath">' + stack.map(function (s, i) {
        return '<button type="button" class="om-btn om-neon om-hcrumb" data-hnav="' + i + '" title="Retract to this level">' + esc(s.label) + ' <span aria-hidden="true">×</span></button>';
      }).join('') + '</div>';
    }
    var kids = hChildren(cur);
    if (cur.t === 'office' || cur.t === 'seat') {
      var o = officeByKey(cur.id);
      h += '<div class="om-hlay">' + (o ? cellHtml(o) : '') + '</div>';
      if (kids.length) h += '<div class="om-hsub">Agent</div><div class="om-hlist">' + kids.map(hRow).join('') + '</div>';
      h += candHtml(cur.id);
    } else if (cur.t === 'agent') {
      h += '';
    } else {
      h += '<div class="om-hlist">' + kids.map(hRow).join('') + '</div>';
    }
    if (cur.t === 'root') {
      var loose = looseHtml();
      if (loose) h += '<div class="om-hsub">Unassigned · Bazaar</div><div class="om-hlay">' + loose + '</div>';
    }
    return h;
  }

  // candidate adepts (YB-228, Éric 2 h 22): documented_agents_for_crossing of the proposal, in data order, after the current agent.
  // Free marker only when the proposal states license_class "free"; no paid marker exists in the data.
  function candHtml(id) {
    var o = officeByKey(id);
    var p = PROP && o ? (PROP[o.id] || null) : null;
    if (!p) return '';
    var cur = o && o.assigned_tool ? o.assigned_tool.tool_id : null;
    var list = (p.documented_agents_for_crossing || []).filter(function (t) { return t !== cur; });
    if (!list.length) return '';
    var rows = list.map(function (t) {
      var a = agents[t];
      var tags = [];
      if (p.primary && p.primary.tool_id === t) tags.push('proposed primary');
      if (p.backup && p.backup.tool_id === t) tags.push('proposed backup');
      if (LICCLASS[t] === 'free') tags.push('free');
      var txt = (a ? a.name : t) + (tags.length ? ' · ' + tags.join(' · ') : '');
      return '<button type="button" class="om-cell om-hrow om-hcand" data-kind="agent" data-agent="' + esc(t) + '" data-office="' + esc(id) + '"><span class="om-row-t">' + esc(txt) + '</span></button>';
    });
    return '<div class="om-hsub">Candidates · proposed · ' + list.length + '</div><div class="om-hlist">' + rows.join('') + '</div>';
  }
  window.UM_OFFICES_H_IDS = function (n) { return ORG ? hOffices(n) : []; };
  function officeByKey(k) { for (var i = 0; i < offices.length; i++) if (key(offices[i]) === k) return offices[i]; for (var j = 0; j < offices.length; j++) if (offices[j].id === k) return offices[j]; return null; } // id = data-sheet id (celestial-01), key = polarity-number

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


  /* ===================== Founding haiku (office-haiku.json, local, unchanged) ===================== */
  var FOUND = null, foundState = 'loading';
  fetch(BASE + 'office-haiku.json').then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (d) {
    FOUND = {};
    (d.offices || []).forEach(function (e) { FOUND[e.polarity + '-' + e.number] = e; });
    foundState = 'ready'; updateFound();
  }).catch(function () { FOUND = null; foundState = 'missing'; updateFound(); });
  var foundSpeaking = null;
  function foundEntry(o) { return FOUND ? FOUND[key(o)] || null : null; }
  function foundItem(o) {
    var e = foundEntry(o);
    var head = '<div class="om-fk">Founding haiku · ' + esc(polLabel(o)) + ' #' + esc(o.number) + '</div><h4>' + esc(o.name) + '</h4>';
    if (!e) return '<div class="om-fitem">' + head + '<div class="om-fl">[INCOMPLET]</div></div>';
    var snd = (e.domains && e.domains.sounds) || {};
    var tts = snd.tts_text || (e.name + '. ' + (e.haiku || []).join(' '));
    return '<div class="om-fitem">' + head +
      '<div class="om-fd">' + esc(e.element || '[INCOMPLET]') + ' · ' + esc(e.primary_domain || '[INCOMPLET]') + (e.cross_modal_bridge ? ' · ' + esc(e.cross_modal_bridge) : '') + '</div>' +
      '<div class="om-fl">' + (e.haiku || []).map(function (l) { return '<div>' + esc(l) + '</div>'; }).join('') + '</div>' +
      '<button type="button" class="om-fplay" data-tts="' + esc(tts) + '">▶ Play</button></div>';
  }
  function foundFor(sel) {
    if (!sel) return '';
    if (sel.kind === 'office') { var o = officeByKey(sel.key); return o ? foundItem(o) : ''; }
    if (sel.kind === 'agent') {
      var list = byAgent[sel.agent] || [];
      if (!list.length) return '';
      return list.map(foundItem).join('');
    }
    return '';
  }
  function currentFoundSel() {
    if (hoverKey && (hoverKey.kind === 'office' || hoverKey.kind === 'agent')) return hoverKey;
    for (var i = stack.length - 1; i >= 0; i--) if (stack[i].kind === 'office' || stack[i].kind === 'agent') return stack[i];
    return null;
  }
  var foundSig = '';
  function updateFound() {
    var box = document.getElementById('omFound'); if (!box) return;
    var sel = currentFoundSel();
    var sig = foundState + '|' + (sel ? sel.kind + ':' + (sel.key || sel.agent) : '');
    if (sig === foundSig) return;
    foundSig = sig;
    var pinned = !(hoverKey && (hoverKey.kind === 'office' || hoverKey.kind === 'agent'));
    box.classList.toggle('om-found-hover', !pinned);
    if (!sel) { box.hidden = true; box.innerHTML = ''; stopFound(); return; }
    if (foundState === 'missing') { box.innerHTML = '<div class="om-fk">Founding haiku</div><div class="om-fl">Founding haiku unavailable (office-haiku.json not loaded).</div>'; box.hidden = false; return; }
    if (foundState !== 'ready') return;
    var h = foundFor(sel);
    stopFound();
    box.innerHTML = h; box.hidden = !h;
  }
  function stopFound() {
    if (foundSpeaking) { try { window.speechSynthesis.cancel(); } catch (e) {} foundSpeaking = null; }
    document.querySelectorAll('#omFound .om-fplay').forEach(function (b) { b.textContent = '▶ Play'; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#omFound .om-fplay'); if (!b) return;
    e.stopPropagation();
    if (foundSpeaking === b) { stopFound(); return; }
    stopFound();
    if (!window.speechSynthesis) { b.textContent = 'speechSynthesis unavailable'; return; }
    try { window.speechSynthesis.cancel(); } catch (x) {}
    var u = new SpeechSynthesisUtterance(b.dataset.tts);
    u.lang = 'en-US';
    var vs = window.speechSynthesis.getVoices() || [];
    var v = vs.find(function (x) { return (x.lang || '').toLowerCase().indexOf('en') === 0; });
    if (v) u.voice = v;
    u.rate = 0.85;
    u.onend = u.onerror = function () { if (foundSpeaking === b) { foundSpeaking = null; b.textContent = '▶ Play'; } };
    foundSpeaking = b; b.textContent = '❚❚ Pause';
    window.speechSynthesis.speak(u);
  }, true);

  function renderPanel() {
    var panel = document.getElementById('omPanel'), path = document.getElementById('omPath');
    path.textContent = stack.length ? 'Selection: ' + stack.map(function (s) { return s.label; }).join(' › ') + ' · double-click: one step back' : '';
    var ct = document.getElementById('omCtxTitle');
    if (ct) ct.textContent = stack.length ? stack[stack.length - 1].label : 'The Court · 4 elements';
    if (!stack.length) { panel.hidden = true; panel.innerHTML = ''; lastSel = null; if (ORG) document.getElementById('omGrid').innerHTML = hierHtml(); updateFound(); return; }
    var top = stack[stack.length - 1];
    if (top.kind === 'aspect') {
      var prev = null; for (var si = stack.length - 2; si >= 0; si--) if (stack[si].kind !== 'aspect') { prev = stack[si]; break; }
      panel.innerHTML = '<div class="om-ph"><h3>' + esc(top.label) + '</h3><button type="button" class="om-btn" data-close>×</button></div>' +
        (prev ? (prev.kind === 'office' ? officePanel(officeByKey(prev.key)) : prev.kind === 'agent' ? agentPanel(prev.agent) : bazaarPanel(prev.bz)) : '<div class="om-st">Double-click: one step back.</div>');
      panel.hidden = false;
      if (ORG) document.getElementById('omGrid').innerHTML = hierHtml();
      updateFound();
      return;
    }
    panel.innerHTML = top.kind === 'office' ? officePanel(officeByKey(top.key)) : top.kind === 'agent' ? agentPanel(top.agent) : bazaarPanel(top.bz);
    panel.hidden = false;
    updateFound();
    if (ORG) document.getElementById('omGrid').innerHTML = hierHtml();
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
  function relatedH(c, sel) {
    if (!ORG) return related(c, sel);
    var ids = null;
    if (sel.kind === 'h') ids = hOffices(sel.node);
    else if (sel.kind === 'office') ids = [sel.key];
    else if (sel.kind === 'agent') { ids = (byAgent[sel.agent] || []).map(key); }
    if (!ids) return related(c, sel);
    if (c.dataset.kind === 'h') { var n = JSON.parse(c.dataset.node); if (sel.kind === 'h' && hSame(n, sel.node)) return true; return hOffices(n).some(function (id) { return ids.indexOf(id) >= 0; }); }
    if (c.dataset.kind === 'office') { var co = officeByKey(c.dataset.key); return (co && ids.indexOf(key(co)) >= 0) || related(c, sel); }
    if (c.dataset.kind === 'agent') return related(c, sel) || (c.dataset.office && officeByKey(c.dataset.office) && ids.indexOf(key(officeByKey(c.dataset.office))) >= 0);
    return related(c, sel);
  }

  function applyLight() {
    var sel = hoverKey || null;
    if (!sel) for (var sj = stack.length - 1; sj >= 0; sj--) if (stack[sj].kind !== 'aspect') { sel = stack[sj]; break; }
    var q = (document.getElementById('omSearch').value || '').trim().toLowerCase();
    var cells = mount.querySelectorAll('.om-cell');
    var lit = !!sel || !!q;
    mount.classList.toggle('om-lit', lit);
    cells.forEach(function (c) {
      var on = false;
      if (sel) on = relatedH(c, sel);
      if (q && c.textContent.toLowerCase().indexOf(q) >= 0) on = true;
      if (q && sel) on = relatedH(c, sel) && c.textContent.toLowerCase().indexOf(q) >= 0;
      c.classList.toggle('om-on', on);
    });
    if (window.UM_OFFICES_3D_LIGHT) window.UM_OFFICES_3D_LIGHT(lit, sel, q);
    updateFound();
  }
  var lastSel = null;

  function descOf(el) {
    var k = el.dataset.kind;
    if (k === 'office') { var o = officeByKey(el.dataset.key); return { kind: 'office', key: key(o), label: polLabel(o) + ' #' + o.number + ' ' + o.name }; }
    if (k === 'agent') { var a = agents[el.dataset.agent]; var d = { kind: 'agent', agent: el.dataset.agent, label: a ? a.name : el.dataset.agent }; if (el.dataset.office) d.office = el.dataset.office; return d; }
    if (k === 'h') { var hn = JSON.parse(el.dataset.node); return { kind: 'h', node: hn, label: hLabel(hn) }; }
    if (k === 'bazaar') { var r = bazaar[+el.dataset.bz]; return { kind: 'bazaar', bz: +el.dataset.bz, label: 'Bazaar · ' + (r ? (r.name || r.id) : '') }; }
    return null;
  }
  function selOfCell(c) {
    if (c.dataset.kind === 'office') { var so = officeByKey(c.dataset.key); return { kind: 'office', key: so ? key(so) : c.dataset.key }; }
    if (c.dataset.kind === 'agent') { var d = { kind: 'agent', agent: c.dataset.agent }; if (c.dataset.office) d.office = c.dataset.office; return d; }
    if (c.dataset.kind === 'h') { var hn = JSON.parse(c.dataset.node); return { kind: 'h', node: hn, label: hLabel(hn) }; }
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
    if (window.UM_OFFICES_3D_SYNC) window.UM_OFFICES_3D_SYNC();
  }

  function bind() {
    mount.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) { unwind(); return; }
      var hb = e.target.closest('[data-hnav]');
      if (hb) { if (clickTimer) { clearTimeout(clickTimer); clickTimer = null; } stack = stack.slice(0, +hb.getAttribute('data-hnav') + 1); renderPanel(); applyLight(); if (window.UM_OFFICES_3D_SYNC) window.UM_OFFICES_3D_SYNC(); return; }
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
    mount.addEventListener('mouseleave', function () { hoverKey = null; applyLight(); updateFound(); });
    document.getElementById('omSearch').addEventListener('input', applyLight);
    document.getElementById('omClear').addEventListener('click', function () {
      stack = []; hoverKey = null;
      if (window.UM_OFFICES_3D_RESET) window.UM_OFFICES_3D_RESET();
      document.getElementById('omSearch').value = '';
      renderPanel(); applyLight();
    });
    // right window (YB-228): × Tout does what the existing × Tout does; ▸ retracts / opens the window
    var rc = document.getElementById('omRightClear');
    if (rc) rc.addEventListener('click', function () { document.getElementById('omClear').click(); });
    var rf = document.getElementById('omRightFold');
    if (rf) rf.addEventListener('click', function () {
      var w = document.getElementById('omRight'), folded = w.classList.toggle('om-folded');
      rf.textContent = folded ? '◂' : '▸';
      rf.setAttribute('aria-expanded', folded ? 'false' : 'true');
      window.dispatchEvent(new Event('resize'));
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
    '<div class="om-stage" id="omStage">' +
    '<div class="om-3d" id="om3d"><div class="om-3d-title"><span>Ministry of Agents</span><strong>The Offices</strong><em>Cyclic wheels · one consideration aspect in focus</em></div><div class="om-3d-note" id="om3dNote">3D · one block, stacked layers seen through: office template (celestial stratum, infernal stratum, faded) · reserved middle stratum (I Ching · Tree of Life · matrix, empty) · active agents (bright). Counterpart links run between the template strata. Hover lights the full column. Drag to orbit, wheel to zoom.</div><div class="om-3d-tip" id="om3dTip"></div></div>' +
    '<aside class="om-right" id="omRight" aria-label="Right window · the office sheets">' +
    '<div class="om-ctx" id="omCtx"><div class="om-ctx-head"><span class="om-ctx-k">Contexte · Survol / Carte épinglée</span><span class="om-ctx-btns"><button type="button" class="om-btn om-neon" id="omRightClear" title="Clear and retract everything">× Tout</button><button type="button" class="om-btn om-neon" id="omRightFold" aria-expanded="true" title="Retract or open the right window">▸</button></span></div><div class="om-ctx-title" id="omCtxTitle">The Offices · 144 office sheets</div><div class="om-path" id="omPath"></div></div>' +
    '<div class="om-right-body" id="omRightBody">' +
    '<div class="om-grid" id="omGrid"></div>' +
    '<div class="om-panel" id="omPanel" hidden></div><div class="om-found" id="omFound" hidden></div>' +
    '</div></aside></div>' +
    '<div class="om-legend">Presence (existing status only): Kept Winner = brightest, larger, glow · Starter Quartet or Testing = soft glow · Candidate = softer · no status = neutral [INCOMPLET]. ' +
    'Each demon carries its own Goetia seal (the Park seals, park/seals/goetia); the angels keep their Hebrew letters.</div>';

  Promise.all([
    fetch(BASE + 'catalog.json').then(function (r) { return r.json(); }),
    fetch(BASE + 'bench/operational_model_v1.json').then(function (r) { return r.json(); }),
    fetch(BASE + 'bench/offices-organization.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }),
    fetch(BASE + 'bench/offices-candidates-proposal.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
  ]).then(function (res) {
    PROP = res[3] && res[3].offices ? res[3].offices : null;
    if (PROP) { Object.keys(PROP).forEach(function (id) { var p = PROP[id]; [p.primary, p.backup].forEach(function (x) { if (x && x.tool_id && x.license_class && !LICCLASS[x.tool_id]) LICCLASS[x.tool_id] = x.license_class; }); }); }
    catalog = res[0];
    ORG = res[2] && res[2].elements ? res[2] : null;
    catalog.agents.forEach(function (a) { agents[a.id] = a; });
    offices = res[1].offices.slice();
    opmGov = res[1].governance || null;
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
      stack: function () { return stack.slice(); },
      dbg: function () { return window.__omdbg ? window.__omdbg() : null; }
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
    var W = box.clientWidth || 1100, H = 680;
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true }); }
    catch (e) { document.getElementById('om3dNote').textContent = '3D unavailable: WebGL could not start'; mount.setAttribute('data-3d', 'no-webgl'); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    renderer.setClearColor(0x0a0807, 1);
    if (THREE.ACESFilmicToneMapping) { renderer.toneMapping = THREE.LinearToneMapping; renderer.toneMappingExposure = 1.45; }
    box.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0807, 0.009);
    var camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 600);
    var HOME = { pos: new THREE.Vector3(27, 18, 45), tgt: new THREE.Vector3(0, 1.5, 0) };
    camera.position.copy(HOME.pos);
    var controls = THREE.OrbitControls ? new THREE.OrbitControls(camera, renderer.domElement) : null;
    if (controls) { controls.enableDamping = true; controls.dampingFactor = 0.08; controls.minDistance = 6; controls.maxDistance = 120; controls.target.copy(HOME.tgt); controls.autoRotate = false; }
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    var keyLight = new THREE.PointLight(0xf0d394, 0.9, 80); keyLight.position.set(0, 16, 0); scene.add(keyLight);
    var fill = new THREE.PointLight(0x9b88c9, 0.35, 80); fill.position.set(-14, 3, 10); scene.add(fill);

    // ---------- helpers ----------
    function textSprite(text, color, px, opacity, weight, caps) {
      caps = true;
      var c = document.createElement('canvas'), g = c.getContext('2d'), g0 = g;
      var font = (weight || 500) + ' ' + px + 'px "Cormorant Garamond", "Noto Serif Display", Georgia, "Times New Roman", serif';
      g.font = font;
      if (caps) { try { g.fontVariantCaps = 'small-caps'; } catch (e) {} }
      var track = caps ? px * 0.14 : 0;
      function drawTracked(gg, str, x, y) { if (!track) { if (gg.strokeStyle && gg.lineWidth > 1 && gg !== g0) gg.strokeText(str, x, y); gg.fillText(str, x, y); return; } for (var ci = 0; ci < str.length; ci++) { if (gg !== g0) gg.strokeText(str[ci], x, y); gg.fillText(str[ci], x, y); x += gg.measureText(str[ci]).width + track; } }
      function widthTracked(gg, str) { return gg.measureText(str).width + (track ? track * Math.max(0, str.length - 1) : 0); }
      var w = Math.ceil(widthTracked(g, text)) + 16;
      c.width = Math.max(2, w); c.height = px + 14;
      g = c.getContext('2d'); g.font = font; g.textBaseline = 'middle';
      g.shadowColor = 'rgba(0,0,0,0.85)'; g.shadowBlur = 6;
      g.fillStyle = color; g.fillText('', 0, 0);
      g.lineWidth = Math.max(2, px / 9); g.strokeStyle = 'rgba(6,5,4,0.9)';
      if (caps) { try { g.fontVariantCaps = 'small-caps'; } catch (e) {} }
      drawTracked(g, text, 8, c.height / 2);
      var tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter;
      var m = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: opacity, depthWrite: false, fog: false });
      var sp = new THREE.Sprite(m);
      var hgt = 0.98 * (px / 30);
      sp.scale.set(hgt * c.width / c.height, hgt, 1);
      sp.userData.aspect = c.width / c.height;
      return sp;
    }
    var glowTex = (function () {
      var c = document.createElement('canvas'); c.width = c.height = 128;
      var g = c.getContext('2d'); var r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)'); r.addColorStop(0.6, 'rgba(255,255,255,.12)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = r; g.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    function glowSprite(color, size, opacity) {
      var m = new THREE.SpriteMaterial({ map: glowTex, color: color, transparent: true, opacity: opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      var s = new THREE.Sprite(m); s.scale.set(size, size, 1); return s;
    }

    // starfield (background)
    (function () {
      var n = 700, pos = new Float32Array(n * 3);
      for (var i = 0; i < n; i++) { var r = 60 + Math.random() * 120, t = Math.random() * Math.PI * 2, p = Math.acos(2 * Math.random() - 1); pos[i * 3] = r * Math.sin(p) * Math.cos(t); pos[i * 3 + 1] = r * Math.cos(p); pos[i * 3 + 2] = r * Math.sin(p) * Math.sin(t); }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xd9c9a8, size: 0.35, transparent: true, opacity: 0.45, depthWrite: false, fog: false })));
    })();

    // ---------- data structures ----------
    var CEL = offices.filter(function (o) { return o.polarity === 'celestial'; }).sort(function (a, b) { return a.number - b.number; });
    var INF = offices.filter(function (o) { return o.polarity === 'infernal'; }).sort(function (a, b) { return a.number - b.number; });
    var choirs = [];
    CEL.forEach(function (o) { if (choirs.indexOf(o.choir) < 0) choirs.push(o.choir); });
    var choirInfo = {};
    ((opmGov && opmGov.angelic_choirs) || []).forEach(function (c) { choirInfo[c.choir] = c; });
    var lines = (opmGov && opmGov.structural_lines) || [];
    var elemGov = {};
    ((opmGov && opmGov.elemental_governors) || []).forEach(function (g) { elemGov[g.element] = g; });
    var ELEM_COLOR = { Fire: 0xc88463, Earth: 0x6cb8a6, Air: 0xd9b468, Water: 0x9b88c9 };
    var GOLD = 0xd9b468, VIOLET = 0x9b88c9;

    var Y_CEL = 0, Y_INF = 2.6, Y_MID = 5.4, Y_AG = 8.2;
    var DX = 2.5, DZ = 2.3;
    function colOf(n) { return Math.floor((n - 1) / 8); }
    function rowOf(n) { return (n - 1) % 8; }
    function gx(n) { return (colOf(n) - 4) * DX; }
    function gz(n) { return (rowOf(n) - 3.5) * DZ; }

    // counterpart links from the counterpart field, resolved by mutual reference; name-only matches = one-to-many
    var byName = {};
    offices.forEach(function (o) { (byName[o.polarity + '|' + o.name] = byName[o.polarity + '|' + o.name] || []).push(o); });
    var links = [], extraLinks = [], oneToMany = {};
    offices.forEach(function (o) {
      if (o.polarity !== 'celestial') return;
      var op = 'infernal';
      (byName[op + '|' + o.counterpart] || []).forEach(function (c) {
        if (c.counterpart === o.name) links.push([o, c]);
      });
    });
    offices.forEach(function (o) {
      var op = o.polarity === 'celestial' ? 'infernal' : 'celestial';
      var named = byName[op + '|' + o.counterpart] || [];
      named.forEach(function (c) {
        if (c.counterpart !== o.name) {
          var k = [o.id, c.id].sort().join('|');
          if (!extraLinks.some(function (e) { return e.k === k; })) extraLinks.push({ k: k, a: o, b: c });
        }
      });
      var refs = offices.filter(function (x) { return x.polarity === o.polarity && x.counterpart === o.counterpart; });
      // count from the other side: offices naming this office's name
    });
    offices.forEach(function (o) {
      var op = o.polarity === 'celestial' ? 'infernal' : 'celestial';
      var naming = offices.filter(function (x) { return x.polarity === op && x.counterpart === o.name; });
      if (naming.length > 1) oneToMany[o.polarity + '|' + o.name] = naming.map(function (x) { return x.name; });
    });

    var items = [];      // office records
    var pickables = [];
    var fades = [];      // {m, base, hi, rec, layer}
    var plateGeo = new THREE.DodecahedronGeometry(0.8, 0); // invisible pick body (celestial)
    var pickInfGeo = new THREE.OctahedronGeometry(0.82, 0);   // invisible pick body (infernal)
    var dodecaEdges = new THREE.EdgesGeometry(new THREE.DodecahedronGeometry(0.8, 0));
    var merkabaEdges = (function () {
      var t1 = new THREE.TetrahedronGeometry(0.84, 0), t2 = new THREE.TetrahedronGeometry(0.84, 0);
      t2.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.PI));
      return mergeStatic([new THREE.EdgesGeometry(t1), new THREE.EdgesGeometry(t2)]);
    })();
    function mergeStatic(geos) {
      var arr = [];
      geos.forEach(function (g) { var a = g.attributes.position.array; for (var i = 0; i < a.length; i++) arr.push(a[i]); });
      var out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); return out;
    }
    var nodeGeo = new THREE.IcosahedronGeometry(0.13, 2);
    var pickHaloGeo = new THREE.SphereGeometry(0.42, 8, 6);
    var haloGeo = new THREE.TorusGeometry(0.24, 0.006, 6, 40);

    function presenceLevel(a, o) {
      var p = presence(a, o).cls;
      if (p === 'om-p-winner') return { size: 1.45, glow: 0.95, opacity: 1, key: 'winner' };
      if (p === 'om-p-quartet') return { size: 1.15, glow: 0.55, opacity: 1, key: 'quartet' };
      if (p === 'om-p-candidate') return { size: 0.9, glow: 0.18, opacity: 0.78, key: 'candidate' };
      return { size: 1.0, glow: 0.05, opacity: 0.6, key: 'neutral' };
    }
    function addFade(m, base, hi, rec, layer) { fades.push({ m: m, base: base, hi: hi, rec: rec, layer: layer }); }

    var layerGroups = { template: new THREE.Group(), celestial: new THREE.Group(), infernal: new THREE.Group(), middle: new THREE.Group(), agents: new THREE.Group(), relations: new THREE.Group(), axes: new THREE.Group() };
    layerGroups.template.add(layerGroups.celestial, layerGroups.infernal);
    Object.keys(layerGroups).forEach(function (k) { scene.add(layerGroups[k]); });

    function slab(y, color, opacity, w, d) {
      var g = new THREE.PlaneGeometry(w, d);
      var m = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: opacity, side: THREE.DoubleSide, depthWrite: false });
      var p = new THREE.Mesh(g, m); p.rotation.x = -Math.PI / 2; p.position.y = y;
      var e = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: Math.min(1, opacity * 4) }));
      p.add(e);
      return p;
    }
    var SW = 9 * DX + 1.6, SD = 8 * DZ + 1.6;
    layerGroups.celestial.add(slab(Y_CEL - 0.08, GOLD, 0.018, SW, SD));
    layerGroups.infernal.add(slab(Y_INF - 0.08, VIOLET, 0.018, SW, SD));

    // ---------- line work (own code): thin glowing lines, concentric rings, nested Platonic solids, flower of the Sephiroth ----------
    function glowLine(points, color, opacity, group, closed) {
      var geo = new THREE.BufferGeometry().setFromPoints(points);
      var m = new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: opacity, blending: THREE.AdditiveBlending, depthWrite: false });
      var l = closed ? new THREE.LineLoop(geo, m) : new THREE.Line(geo, m);
      (group || layerGroups.template).add(l);
      // cheap bloom: a chain of soft additive sprites along the line
      var bg = group || layerGroups.template;
      var per = 0; for (var pj = 1; pj < points.length; pj++) per += points[pj].distanceTo(points[pj - 1]);
      var step = Math.max(1, Math.ceil(points.length / Math.max(6, Math.min(48, per / 1.6))));
      for (var bi = 0; bi < points.length; bi += step) { var bs = glowSprite(color, 0.62, Math.min(0.2, opacity * 0.26)); bs.position.copy(points[bi]); bs.userData.bloom = true; bg.add(bs); }
      return l;
    }
    function circlePts(r, y, seg, cx, cz) { var pts = []; for (var i = 0; i < (seg || 128); i++) { var t = i / (seg || 128) * Math.PI * 2; pts.push(new THREE.Vector3((cx || 0) + Math.cos(t) * r, y, (cz || 0) + Math.sin(t) * r)); } return pts; }
    function edgesOf(geo, scale, pos, rot) {
      var e = new THREE.EdgesGeometry(geo);
      var m = new THREE.Matrix4();
      var q = new THREE.Quaternion().setFromEuler(rot || new THREE.Euler());
      m.compose(pos || new THREE.Vector3(), q, new THREE.Vector3(scale, scale, scale));
      e.applyMatrix4(m);
      return e;
    }
    function mergeLines(geos) {
      var arr = [];
      geos.forEach(function (g) { var a = g.attributes.position.array; for (var i = 0; i < a.length; i++) arr.push(a[i]); });
      var out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); return out;
    }
    function addMerged(geos, color, opacity, group) {
      var m = new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: opacity, blending: THREE.AdditiveBlending, depthWrite: false });
      var l = new THREE.LineSegments(mergeLines(geos), m); (group || layerGroups.template).add(l); return l;
    }
    // nested Platonic solids at the centre: their circumradii set the ring radii
    var SOLIDS = [
      { name: 'tetrahedron', geo: new THREE.TetrahedronGeometry(1, 0) },
      { name: 'cube', geo: new THREE.BoxGeometry(1.1547, 1.1547, 1.1547) },
      { name: 'octahedron', geo: new THREE.OctahedronGeometry(1, 0) },
      { name: 'dodecahedron', geo: new THREE.DodecahedronGeometry(1, 0) },
      { name: 'icosahedron', geo: new THREE.IcosahedronGeometry(1, 0) }
    ];
    var BASE_R = 1.05;
    function centreFigure(y, color, accent, grp) {
      var geos = [];
      SOLIDS.forEach(function (S, i) {
        var r = BASE_R * (1 + i * 0.42);
        geos.push(edgesOf(S.geo, r, new THREE.Vector3(0, y + 0.02, 0), new THREE.Euler(0.0, i * 0.35, 0)));
      });
      addMerged(geos, accent, 0.2, grp);
      // rings: each solid gives its circle; farther rings "after the manner of Prague" out to the block edge
      var radii = [];
      SOLIDS.forEach(function (S, i) { radii.push(BASE_R * (1 + i * 0.42)); });
      var outer = Math.min(SW, SD) / 2 + 0.6;
      for (var k = 1; k <= 4; k++) radii.push(radii[radii.length - 1] + (outer - radii[4]) * k / 4);
      radii.forEach(function (r, i) { glowLine(circlePts(r, y - 0.04, 160), color, i < 5 ? 0.26 : 0.14, grp, true); });
      // fine radial spokes
      var spokes = [];
      for (var j = 0; j < 36; j++) { var t = j / 36 * Math.PI * 2; spokes.push(new THREE.Vector3(Math.cos(t) * radii[4], y - 0.04, Math.sin(t) * radii[4]), new THREE.Vector3(Math.cos(t) * outer, y - 0.04, Math.sin(t) * outer)); }
      var sg = new THREE.BufferGeometry().setFromPoints(spokes);
      grp.add(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false })));
    }
    centreFigure(Y_CEL, GOLD, 0x8fd6e0, layerGroups.celestial);
    centreFigure(Y_INF, VIOLET, 0xc9bdf0, layerGroups.infernal);

    // flower / Tree of Life: Sephiroth named ONLY from the offices' Sephirah field (9 names in the data; the tenth is not stored -> [INCOMPLET])
    (function () {
      var names = [];
      CEL.forEach(function (o) { if (o.sephirah && names.indexOf(o.sephirah) < 0) names.push(o.sephirah); });
      // traditional order follows the choir order already in the sheet (Seraphim..Angels)
      var order = [];
      choirs.forEach(function (ch) { var ci = choirInfo[ch]; if (ci && ci.sephirah && order.indexOf(ci.sephirah) < 0) order.push(ci.sephirah); });
      names.forEach(function (n) { if (order.indexOf(n) < 0) order.push(n); });
      var y = Y_CEL + 0.02;
      var u = 0.62;
      // positions in tree order: 1 top centre; 2 right, 3 left; 4 right, 5 left; 6 centre; 7 right, 8 left; 9 centre; 10 bottom centre
      var P = [[0, 4], [1, 3], [-1, 3], [1, 1.6], [-1, 1.6], [0, 0.6], [1, -0.8], [-1, -0.8], [0, -1.8], [0, -3.2]];
      var paths = [[0,1],[0,2],[0,5],[1,2],[1,3],[1,5],[2,4],[2,5],[3,4],[3,5],[3,6],[4,5],[4,7],[5,6],[5,7],[5,8],[6,7],[6,8],[7,8],[6,9],[7,9],[8,9]];
      var segs = [];
      paths.forEach(function (pr) { segs.push(new THREE.Vector3(P[pr[0]][0] * u, y, -P[pr[0]][1] * u), new THREE.Vector3(P[pr[1]][0] * u, y, -P[pr[1]][1] * u)); });
      layerGroups.celestial.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(segs), new THREE.LineBasicMaterial({ color: 0xf3ead6, transparent: true, opacity: 0.36, blending: THREE.AdditiveBlending, depthWrite: false })));
      // three lines closing into a flower: vesica circles around the centre
      [0, 1, 2].forEach(function (k) { var a = k / 3 * Math.PI * 2; glowLine(circlePts(1.25, y, 96, Math.cos(a) * 0.62, Math.sin(a) * 0.62), 0x8fd6e0, 0.28, layerGroups.celestial, true); });
      P.forEach(function (pp, i) {
        var known = i < order.length;
        var col = known ? 0xf3ead6 : 0xa69984;
        var sph = new THREE.Mesh(new THREE.SphereGeometry(known ? 0.11 : 0.08, 14, 10), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: known ? 0.9 : 0.5 }));
        sph.position.set(pp[0] * u, y + 0.05, -pp[1] * u); layerGroups.celestial.add(sph);
        var halo = glowSprite(known ? 0xf0d394 : 0xa69984, 0.7, known ? 0.55 : 0.25); halo.position.copy(sph.position); layerGroups.celestial.add(halo);
        var lab = textSprite(known ? order[i].replace(/\s*\(.*\)/, '') : '[INCOMPLET]', known ? '#f3ead6' : '#a69984', 20, known ? 0.85 : 0.7, 500, true);
        lab.position.set(pp[0] * u + (pp[0] > 0 ? 0.55 : pp[0] < 0 ? -0.55 : 0.5), y + 0.25, -pp[1] * u); layerGroups.celestial.add(lab);
      });
    })();

    layerGroups.middle.add(slab(Y_MID, 0x8fb8c9, 0.035, SW, SD));
    layerGroups.agents.add(slab(Y_AG - 0.1, 0xf0d394, 0.03, SW, SD));

    // layer titles at the left edge
    function layerTitle(text, y, color, op, cel) { var s = textSprite(text, color, 34, op, 600, true); s.center.set(0, 0.5); s.position.set(-SW / 2 - 7.2, y + 0.3, SD / 2 - 0.5); s.userData.layerTitle = true; layerGroups.template.add(s); if (cel === true) layerGroups.celestial.add(s); if (cel === false) layerGroups.infernal.add(s); return s; }
    layerTitle('OFFICE TEMPLATE · CELESTIAL', Y_CEL, '#d9b468', 0.7, true);
    layerTitle('OFFICE TEMPLATE · INFERNAL', Y_INF, '#b3a4dc', 0.7, false);
    var midTitle = textSprite('RESERVED · I CHING · TREE OF LIFE · MATRIX', '#8fb8c9', 34, 0.55, 600);
    midTitle.userData.layerTitle = true; midTitle.center.set(0, 0.5); midTitle.position.set(-SW / 2 - 7.2, Y_MID + 0.3, SD / 2 - 0.5); layerGroups.middle.add(midTitle);
    (function(){ var t = layerTitle('ACTIVE AGENTS', Y_AG, '#fff3cf', 0.9); layerGroups.template.remove(t); layerGroups.agents.add(t); })(); 

    // hierarchy: structural lines above choirs (celestial) — labels along the back edge
    lines.forEach(function (L) {
      var cols = (L.celestial_choirs || []).map(function (c) { return choirs.indexOf(c); }).filter(function (i) { return i >= 0; });
      if (!cols.length) return;
      var x0 = (Math.min.apply(null, cols) - 4) * DX - DX / 2, x1 = (Math.max.apply(null, cols) - 4) * DX + DX / 2;
      var zb = -SD / 2 + 0.2;
      var pts = [new THREE.Vector3(x0, Y_CEL + 0.02, zb), new THREE.Vector3(x0, Y_CEL + 0.35, zb), new THREE.Vector3(x1, Y_CEL + 0.35, zb), new THREE.Vector3(x1, Y_CEL + 0.02, zb)];
      layerGroups.celestial.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.55 })));
      var lab = textSprite(L.line.toUpperCase(), '#f0d394', 28, 0.8, 600);
      lab.position.set((x0 + x1) / 2, Y_CEL + 0.85, zb - 0.4); layerGroups.celestial.add(lab);
      var lab2 = textSprite(L.line.toUpperCase(), '#c9bdf0', 28, 0.75, 600);
      lab2.position.set((x0 + x1) / 2, Y_INF + 0.85, zb - 0.4); layerGroups.infernal.add(lab2);
    });
    // choir labels (celestial) and column guides
    choirs.forEach(function (ch, i) {
      var ci = choirInfo[ch] || {};
      var x = (i - 4) * DX;
      var lab = textSprite(ch, '#fff1cf', 32, 1, 600);
      lab.position.set(x, Y_CEL + 0.2, SD / 2 + 0.6 + (i % 3) * 0.75); layerGroups.celestial.add(lab);
      if (ci.sephirah || ci.planet) {
        var sub = textSprite((ci.sephirah ? ci.sephirah.replace(/\s*\(.*\)/, '') : '') + (ci.planet ? ' · ' + ci.planet : ''), '#f6e6bf', 25, 1);
        sub.position.set(x, Y_CEL - 0.25, SD / 2 + 0.6 + (i % 3) * 0.75); layerGroups.celestial.add(sub);
      }
      var pts = [new THREE.Vector3(x - DX / 2, Y_CEL - 0.05, -SD / 2), new THREE.Vector3(x - DX / 2, Y_CEL - 0.05, SD / 2)];
      layerGroups.celestial.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.12 })));
    });
    // infernal planet labels along front edge, grouped by planet where columns allow: show rank legend instead
    (function () {
      var ranks = (opmGov && opmGov.goetic_ranks) || [];
      if (!ranks.length) return;
      ranks.forEach(function (rk, j) {
        var lab = textSprite(rk.rank + ' · ' + rk.planet, '#efe9ff', 28, 1);
        lab.center.set(0, 0.5);
        lab.position.set(SW / 2 + 0.5, Y_INF + 0.25, -SD / 2 + 1.2 + j * (SD - 2.4) / Math.max(1, ranks.length - 1)); layerGroups.infernal.add(lab);
      });
    })();

    // ---------- office plates + agents ----------
    // Goetia seals: park/seals/goetia/NN.webp (NN = infernal office number). The outer ring is removed exactly as the Park does.
    var sealTex = {};
    function demonSeal(n) {
      if (sealTex[n]) return sealTex[n];
      var c = document.createElement('canvas'); c.width = 256; c.height = 256;
      var tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter;
      sealTex[n] = tex;
      var img = new Image();
      img.onload = function () {
        var a = c.getContext('2d', { willReadFrequently: true });
        a.clearRect(0, 0, 256, 256); a.drawImage(img, 0, 0, 256, 256);
        var o = a.getImageData(0, 0, 256, 256), d = o.data, R = 128, hist = new Uint16Array(256), i, rr;
        for (i = 0; i < 65536; i++) { if (d[i * 4 + 3] < 128) continue; rr = Math.hypot(i % 256 - R, Math.floor(i / 256) - R) | 0; if (rr < 256) hist[rr] += 1; }
        var ring = new Uint8Array(256);
        for (rr = 10; rr < 128; rr++) if (hist[rr] > Math.PI * 2 * rr * 0.62) for (var k = rr - 2; k <= rr + 2; k++) if (k >= 0 && k < 256) ring[k] = 1;
        for (i = 0; i < 65536; i++) {
          rr = Math.hypot(i % 256 - R, Math.floor(i / 256) - R) | 0;
          if (d[i * 4 + 3] < 128 || ring[rr]) d[i * 4 + 3] = 0; else { d[i * 4] = 255; d[i * 4 + 1] = 255; d[i * 4 + 2] = 255; }
        }
        a.putImageData(o, 0, 0);
        tex.needsUpdate = true;
        if (typeof renderSoon === 'function') renderSoon();
      };
      img.src = (BASE || '') + 'park/seals/goetia/' + String(n).padStart(2, '0') + '.webp';
      return tex;
    }
    function addOffice(o) {
      var a = agentOf(o);
      var cel = o.polarity === 'celestial';
      var x = gx(o.number), z = gz(o.number), y = cel ? Y_CEL : Y_INF;
      var plateMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
      var plate = new THREE.Mesh(cel ? plateGeo : pickInfGeo, plateMat);
      plate.position.set(x, y + 0.45, z);
      (cel ? layerGroups.celestial : layerGroups.infernal).add(plate);
      var edge = new THREE.LineSegments(cel ? dodecaEdges : merkabaEdges, new THREE.LineBasicMaterial({ color: cel ? 0xf0d394 : 0xc9bdf0, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
      edge.position.y = -0.05;
      if (cel) edge.rotation.y = ((o.number * 7) % 12) / 12 * Math.PI; else edge.rotation.y = ((o.number * 5) % 8) / 8 * Math.PI;
      plate.add(edge);
      // faint inner body so the wireframe reads as a volume
      var inner = new THREE.LineSegments(cel ? dodecaEdges : merkabaEdges, new THREE.LineBasicMaterial({ color: cel ? GOLD : VIOLET, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }));
      inner.scale.setScalar(0.55); inner.rotation.copy(edge.rotation); inner.position.y = -0.05; plate.add(inner);
      // the office's mark inside the body: its stored name + Hebrew letters (no drawn sigils in the Hub roster)
      var mark = textSprite(o.name, cel ? '#f3ead6' : '#e2daf8', 22, 0.0, 500);
      mark.scale.multiplyScalar(0.62); mark.position.set(0, -0.02, 0); plate.add(mark);
      var markFade = mark;
      var rec = { key: key(o), agent: a ? a.id : null, office: o, x: x, z: z, fades: [], text: (polLabel(o) + ' ' + o.number + ' ' + o.name + ' ' + (o.hebrew || '') + ' ' + (a ? a.name + ' ' + a.office_role : '')).toLowerCase() };
      addFade(edge.material, 0.95, 1, rec, 'template');
      addFade(inner.material, 0.16, 0.6, rec, 'template');
      addFade(mark.material, 0.0, 1, rec, 'template');
      // YB-228 (Éric, voix, 2 janv. 2027 1 h 54) : each demon carries its own Goetia seal, so the demons no longer look alike.
      // Same seal files and same ring-removal as the Park (park/assets/routes). Angels keep their Hebrew-letter marks unchanged.
      if (!cel) {
        var sig = new THREE.Sprite(new THREE.SpriteMaterial({ map: demonSeal(o.number), color: 0xe2daf8, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
        sig.scale.set(1.0, 1.0, 1); sig.position.set(0, -0.05, 0.02);
        sig.userData.demonSigil = o.number;
        plate.add(sig);
        addFade(sig.material, 0.85, 1, rec, 'template');
      }

      // agent node
      var lv = presenceLevel(a, o);
      var ecol = ELEM_COLOR[o.element] || 0xd9b468;
      var ax = x + (cel ? -0.5 : 0.5);
      var nodeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(ecol).lerp(new THREE.Color(0xfffbef), 0.7), transparent: true, opacity: Math.max(lv.opacity, 0.85) });
      var node = new THREE.Mesh(nodeGeo, nodeMat);
      node.scale.setScalar(lv.size);
      node.position.set(ax, Y_AG, z);
      layerGroups.agents.add(node);
      var haloMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(ecol).lerp(new THREE.Color(0xfff8ea), 0.35), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
      var halo = new THREE.Mesh(haloGeo, haloMat); halo.rotation.x = Math.PI / 2; halo.position.copy(node.position); halo.scale.setScalar(lv.size);
      layerGroups.agents.add(halo);
      var gl = glowSprite(lv.key === 'winner' ? 0xfff3cf : ecol, 1.9 * lv.size + lv.glow * 1.4, 1.0);
      gl.position.copy(node.position); layerGroups.agents.add(gl);
      addFade(nodeMat, lv.opacity, 1, rec, 'agents');
      addFade(haloMat, 0.9, 1, rec, 'agents');
      addFade(gl.material, 0.25 + lv.glow * 0.6, Math.min(1, 0.5 + lv.glow * 0.5), rec, 'agents');

      // vertical relation: office -> its agent (through the reserved stratum)
      var lp = [new THREE.Vector3(x, y + 0.05, z), new THREE.Vector3(ax, Y_AG - 0.3, z)];
      var lm = new THREE.LineBasicMaterial({ color: cel ? GOLD : VIOLET, transparent: true, opacity: 0.035 });
      var vline = new THREE.Line(new THREE.BufferGeometry().setFromPoints(lp), lm);
      layerGroups.relations.add(vline);
      addFade(lm, 0.035, 0.9, rec, 'relations');

      rec.node = node; rec.plate = plate; rec.ax = ax; rec.lv = lv; rec.ecol = ecol;
      rec.defaultPos = new THREE.Vector3(ax, Y_AG, z);
      rec.halo = halo; rec.glow = gl; rec.vline = vline; rec.vy = y;
      rec.plateDefault = plate.position.clone(); rec.cel = cel;
      items.push(rec);
      plate.userData.rec = rec; node.userData.rec = rec; node.userData.isAgent = true;
      var pickHalo = new THREE.Mesh(pickHaloGeo, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
      node.add(pickHalo); pickHalo.userData.rec = rec; pickHalo.userData.isAgent = true;
      plate.children.forEach(function (c) { c.raycast = function () {}; });
      pickables.push(plate, node);
    }
    CEL.forEach(addOffice); INF.forEach(addOffice);
    var recByKey = {}; items.forEach(function (r) { recByKey[r.key] = r; });

    // counterpart arcs between the two template strata
    var linkLines = [];
    function arc(a, b, color, opacity, dashed) {
      var ra = recByKey[key(a)], rb = recByKey[key(b)];
      var p0 = new THREE.Vector3(ra.x, a.polarity === 'celestial' ? Y_CEL : Y_INF, ra.z);
      var p1 = new THREE.Vector3(rb.x, b.polarity === 'celestial' ? Y_CEL : Y_INF, rb.z);
      var mid = p0.clone().add(p1).multiplyScalar(0.5); mid.y = (Y_CEL + Y_INF) / 2 + (p0.distanceTo(p1) > 0.1 ? 0.6 : 0);
      var curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
      var geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(18));
      var mat = dashed ? new THREE.LineDashedMaterial({ color: color, transparent: true, opacity: opacity, dashSize: 0.25, gapSize: 0.18 }) : new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: opacity });
      var ln = new THREE.Line(geo, mat); if (dashed) ln.computeLineDistances();
      layerGroups.relations.add(ln);
      return { ln: ln, mat: mat, base: opacity, a: ra, b: rb };
    }
    links.forEach(function (p) { linkLines.push(arc(p[0], p[1], 0xf0d394, 0.09, false)); });
    extraLinks.forEach(function (e) { linkLines.push(arc(e.a, e.b, 0xc9bdf0, 0.14, true)); });


    // ---------- cyclic wheels: angled strata around offset centres, each turned 90° and phase-shifted from the previous ----------
    // Cycle order starts with the angels: celestial spiral (v22.18 motif, 9 choir rings × 8, twist i·0.2) → infernal → agents (raised) → reserved middle.
    var ASPECTS = [
      { id: 'celestial', label: 'Office template · celestial', group: layerGroups.celestial, y0: Y_CEL, color: '#d9b468' },
      { id: 'infernal', label: 'Office template · infernal', group: layerGroups.infernal, y0: Y_INF, color: '#b3a4dc' },
      { id: 'agents', label: 'Active agents', group: layerGroups.agents, y0: Y_AG, color: '#fff3cf' },
      { id: 'middle', label: 'Reserved · I Ching · Tree of Life · matrix', group: layerGroups.middle, y0: Y_MID, color: '#8fb8c9' }
    ];
    var prism = new THREE.Group(); scene.add(prism);
    var PHASE = 3.2, LIFT = { celestial: 0, infernal: 0, agents: 6.2, middle: 2.8 };
    // rectangular slabs and frames belong to the old grid; wheels get circular rims instead
    [layerGroups.celestial, layerGroups.infernal, layerGroups.middle, layerGroups.agents].forEach(function (g) { g.children.forEach(function (c) { if (c.isMesh && c.geometry && c.geometry.type === 'PlaneGeometry') c.visible = false; }); });
    ASPECTS.forEach(function (A, i) {
      var pivot = new THREE.Group();
      var face = new THREE.Group();
      face.rotation.x = -Math.PI / 2; // the stratum stands at its angle, as a face of the cycle
      A.group.position.y = -A.y0;
      face.add(A.group);
      var spin = new THREE.Group(); // slow rotation of the wheel in its own plane
      A.group.add(spin);
      pivot.add(face);
      pivot.rotation.y = i * Math.PI / 2;
      var ph = i * Math.PI / 2 + Math.PI / 4;
      pivot.position.set(Math.cos(ph) * PHASE, LIFT[A.id], Math.sin(ph) * PHASE);
      prism.add(pivot);
      A.pivot = pivot; A.base = i * Math.PI / 2; A.face = face; A.spin = spin; A.ci = i;
    });
    layerGroups.template.visible = false;
    scene.traverse(function (o) { if (o.isSprite && o.material && o.material.map && o.material.map.image && o.userData.layerTitle) o.visible = false; });
    // fine axis of the cycle
    glowLine([new THREE.Vector3(0, -8, 0), new THREE.Vector3(0, 16, 0)], 0xf3ead6, 0.22, prism, false);

    // --- place the offices on the v22.18 ring spiral ---
    function ringPlace(list, keyFn, order, y, step, twist) {
      var out = {};
      order.forEach(function (k, i) {
        var grp = list.filter(function (o) { return keyFn(o) === k; });
        var R = 3.4 + i * step;
        grp.forEach(function (o, j) {
          var t = (j / grp.length) * Math.PI * 2 + i * twist;
          out[key(o)] = { x: Math.cos(t) * R, z: Math.sin(t) * R, R: R, i: i, t: t };
        });
      });
      return out;
    }
    var planetsInf = [];
    INF.forEach(function (o) { if (planetsInf.indexOf(o.planet) < 0) planetsInf.push(o.planet); });
    var celPos = ringPlace(CEL, function (o) { return o.choir; }, choirs, Y_CEL, 1.75, 0.2);
    var infPos = ringPlace(INF, function (o) { return o.planet; }, planetsInf, Y_INF, 2.1, 0.2);
    var wheelArms = { celestial: [], infernal: [], agents: [] };
    function armLine(color, op) { return new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); }
    items.forEach(function (r) {
      var P = r.cel ? celPos[r.key] : infPos[r.key];
      var y = r.cel ? Y_CEL : Y_INF;
      r.x = P.x; r.z = P.z;
      r.plate.position.set(P.x, y + 0.45, P.z);
      r.plateDefault = r.plate.position.clone();
      var ax = P.x, az = P.z;
      r.ax = ax;
      r.node.position.set(ax, Y_AG, az); r.halo.position.copy(r.node.position); r.glow.position.copy(r.node.position);
      r.defaultPos = r.node.position.clone();
      r.wheel = P;
    });
    // choir labels follow their ring on the angel spiral; old grid guides and structural brackets are hidden (they belonged to the grid)
    (function () {
      var DXv = DX, SDv = SD;
      layerGroups.celestial.traverse(function (o) {
        if (o.isLine && !o.isLineSegments && o.geometry && o.geometry.attributes.position && o.geometry.attributes.position.count === 2) {
          var pp = o.geometry.attributes.position;
          if (Math.abs(pp.getZ(0) + SDv / 2) < 0.01 && Math.abs(pp.getZ(1) - SDv / 2) < 0.01) o.visible = false;
        }
        if (o.isLine && !o.isLineSegments && o.geometry && o.geometry.attributes.position && o.geometry.attributes.position.count === 4) o.visible = false;
        if (!o.isSprite) return;
        for (var i = 0; i < choirs.length; i++) {
          var x = (i - 4) * DXv;
          if (Math.abs(o.position.x - x) < 0.01 && o.position.z > SDv / 2 + 0.5 && o.position.z < SDv / 2 + 2.3) {
            var R = 3.4 + i * 1.75, ang = Math.PI / 2 - i * (Math.PI * 2 / 9) + 0.2;
            var sub = o.position.y < Y_CEL;
            var RL = 17.9 + (i % 2) * 1.2;
            if (Math.sin(ang) < -0.55) RL = 14.6; // bottom labels stay above the Aspect bar // top label stays inside the frame
            o.position.set(Math.cos(ang) * RL, Y_CEL, Math.sin(ang) * RL + (sub ? -1.15 : 1.15));
            o.scale.multiplyScalar(1.25);
          }
        }
        // structural line labels sat above the back edge
        if (Math.abs(o.position.z - (-SDv / 2 + 0.2 - 0.4)) < 0.01) o.visible = false;
      });
      layerGroups.infernal.traverse(function (o) {
        if (o.isLine && !o.isLineSegments && o.geometry && o.geometry.attributes.position && o.geometry.attributes.position.count === 4) o.visible = false;
        if (o.isSprite && Math.abs(o.position.z - (-SDv / 2 + 0.2 - 0.4)) < 0.01) o.visible = false;
      });
    })();

    // move wheel contents into the spin groups (positions are local to the layer group, unchanged)
    function adopt(layer, obj) { layer.spin.attach ? layer.spin.attach(obj) : layer.spin.add(obj); }
    ASPECTS.forEach(function (A) {
      var kids = A.group.children.slice();
      kids.forEach(function (c) { if (c !== A.spin && c !== layerGroups.axes) A.spin.add(c); });
    });
    // choir rings + arms of the angel spiral; planet rings + arms of the infernal wheel; agent lanes
    function rim(R, y, color, op, spin) { var pts = circlePts(R, y, 160); glowLine(pts, color, op, spin, true); if (op >= 0.6) { var geo2 = new THREE.BufferGeometry().setFromPoints(pts); spin.add(new THREE.LineLoop(geo2, new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: Math.min(1, op * 0.8), blending: THREE.AdditiveBlending, depthWrite: false }))); } }
    choirs.forEach(function (ch, i) { rim(3.4 + i * 1.75, Y_CEL + 0.01, 0xf6cf7e, 0.95, ASPECTS[0].spin); rim(3.4 + i * 1.75 + 0.22, Y_CEL + 0.01, GOLD, 0.32, ASPECTS[0].spin); });
    planetsInf.forEach(function (pl, i) { rim(3.4 + i * 2.1, Y_INF + 0.01, 0xe0d8fa, 0.88, ASPECTS[1].spin); rim(3.4 + i * 2.1 + 0.22, Y_INF + 0.01, VIOLET, 0.32, ASPECTS[1].spin); });
    var agentSpin = ASPECTS[2].spin;
    choirs.forEach(function (ch, i) { rim(3.4 + i * 1.75, Y_AG - 0.05, 0xf2cf86, 0.62, agentSpin); });
    // reserved middle: one elegant empty ring with its label
    (function () {
      var M = ASPECTS[3];
      M.spin.children.forEach(function (c) { c.visible = false; });
      M.group.children.forEach(function (c) { if (c !== M.spin) c.visible = false; });
      var R = 11.5;
      [[R, 0xeaf8fb, 1.0], [R + 0.35, 0x9fe0ea, 0.7], [R - 0.35, 0xf8f0dc, 0.6]].forEach(function (q) {
        var t = new THREE.Mesh(new THREE.TorusGeometry(q[0], q[0] === R ? 0.026 : 0.014, 6, 220), new THREE.MeshBasicMaterial({ color: q[1], transparent: true, opacity: q[2], blending: THREE.AdditiveBlending, depthWrite: false }));
        t.rotation.x = Math.PI / 2; t.position.y = Y_MID; M.spin.add(t);
      });
      var lab = textSprite('I Ching · Tree of Life · matrix — réservé', '#d6ecf2', 40, 0.95, 500, true);
      lab.position.set(0, Y_MID + 0.2, 0); M.spin.add(lab);
    })();
    items.forEach(function (r) {
      var y = r.cel ? Y_CEL : Y_INF;
      var a = armLine(r.cel ? 0xf0d394 : 0xc9bdf0, 0.13);
      (r.cel ? ASPECTS[0] : ASPECTS[1]).spin.add(a);
      wheelArms[r.cel ? 'celestial' : 'infernal'].push({ ln: a, rec: r, kind: 'plate', y: y + 0.05 });
      var b = armLine(0xfff3cf, 0.07);
      agentSpin.add(b);
      wheelArms.agents.push({ ln: b, rec: r, kind: 'node', y: Y_AG });
    });
    function refreshArms() {
      ['celestial', 'infernal', 'agents'].forEach(function (k) {
        wheelArms[k].forEach(function (m) {
          var o = m.kind === 'plate' ? m.rec.plate : m.rec.node;
          var at = m.ln.geometry.attributes.position;
          at.setXYZ(0, 0, m.y, 0); at.setXYZ(1, o.position.x, m.y, o.position.z); at.needsUpdate = true;
          m.ln.geometry.computeBoundingSphere();
          m.a = new THREE.Vector3(0, m.y, 0); m.b = new THREE.Vector3(o.position.x, m.y, o.position.z);
        });
      });
    }

    window.__omdbg = function () {
      scene.updateMatrixWorld(true);
      var out = { cel: [], inf: [] };
      items.forEach(function (r) { var w = wp(r.plate); (r.cel ? out.cel : out.inf).push([+w.x.toFixed(1), +w.y.toFixed(1), +w.z.toFixed(1), +Math.hypot(r.plate.position.x, r.plate.position.z).toFixed(1)]); });
      out.spr = [];
      [layerGroups.celestial, layerGroups.infernal].forEach(function (g) { g.traverse(function (o) { if (o.isSprite && !o.material.blending || o.isSprite && o.material.blending !== THREE.AdditiveBlending) out.spr.push([o.scale.toArray().map(function (v) { return +v.toFixed(2); }), o.position.toArray().map(function (v) { return +v.toFixed(2); }), o.visible, o.parent === ASPECTS[0].spin || o.parent === ASPECTS[1].spin]); }); });
      return out;
    };
    var aspect = 'agents';
    var cycleAngle = 0, cycleAnim = null;
    function aspectIndex0(id) { for (var i = 0; i < ASPECTS.length; i++) if (ASPECTS[i].id === id) return i; return 0; }
    cycleAngle = -aspectIndex0('agents') * Math.PI / 2;
    function aspectIndex(id) { for (var i = 0; i < ASPECTS.length; i++) if (ASPECTS[i].id === id) return i; return 0; }
    function applyCycle() {
      ASPECTS.forEach(function (A) { A.pivot.rotation.y = A.base + cycleAngle; });
      // bring the focused wheel's own (offset) centre toward the middle of the view
      var F = ASPECTS[aspectIndex(aspect)];
      if (F) prism.position.lerp(new THREE.Vector3(-F.pivot.position.x * 0.6, -F.pivot.position.y * 0.5, -F.pivot.position.z * 0.6), 1);
      updateRelations(); if (typeof updateCrossings === 'function') updateCrossings();
    }
    function setAspect(id, animate) {
      aspect = id;
      var target = -aspectIndex(id) * Math.PI / 2;
      var d = target - cycleAngle; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
      if (!animate) { cycleAngle = target; cycleAnim = null; applyCycle(); }
      else { cycleAnim = { from: cycleAngle, d: d, t0: performance.now(), dur: 1200 }; loop(); }
      aspectBox.querySelectorAll('button').forEach(function (b) { b.classList.toggle('om-aspect-on', b.dataset.aspect === id); });
      applyDials(animate);
      applyLight();
    }
    var aspectBox = document.createElement('div');
    aspectBox.className = 'om-aspects';
    aspectBox.innerHTML = '<span class="om-aspect-k">Aspect</span>' + ASPECTS.map(function (A) { return '<button type="button" class="om-aspect' + (A.id === 'agents' ? ' om-aspect-on' : '') + '" data-aspect="' + A.id + '">' + A.label + '</button>'; }).join('');
    box.appendChild(aspectBox);
    aspectBox.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    aspectBox.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-aspect]'); if (!b) return;
      e.stopPropagation();
      if (b.dataset.aspect === aspect) return;
      stack.push({ kind: 'aspect', aspect: b.dataset.aspect, label: 'Aspect · ' + ASPECTS[aspectIndex(b.dataset.aspect)].label });
      setAspect(b.dataset.aspect, true);
      renderPanel();
    });
    function aspectFromStack() {
      for (var i = stack.length - 1; i >= 0; i--) if (stack[i].kind === 'aspect') return stack[i].aspect;
      return 'agents';
    }
    window.UM_OFFICES_3D_SYNC = function () {
      var want = aspectFromStack();
      if (want !== aspect) setAspect(want, true);
    };
    window.UM_OFFICES_3D_RESET = function () { if (aspect !== 'agents') setAspect('agents', true); };

    function wp(obj) { return obj.getWorldPosition(new THREE.Vector3()); }
    function updateRelations() {
      scene.updateMatrixWorld(true);
      items.forEach(function (r) {
        if (!r.vline) return;
        var a = wp(r.plate), b = wp(r.node);
        var at = r.vline.geometry.attributes.position;
        at.setXYZ(0, a.x, a.y, a.z); at.setXYZ(1, b.x, b.y, b.z); at.needsUpdate = true;
        r.vline.geometry.computeBoundingSphere();
      });
      linkLines.forEach(function (L) {
        var p0 = wp(L.a.plate), p1 = wp(L.b.plate);
        var mid = p0.clone().add(p1).multiplyScalar(0.5);
        mid.lerp(new THREE.Vector3(0, mid.y, 0), 0.45);
        var pts = new THREE.QuadraticBezierCurve3(p0, mid, p1).getPoints(18);
        var at = L.ln.geometry.attributes.position;
        if (at.count !== pts.length) { L.ln.geometry.setFromPoints(pts); }
        else { pts.forEach(function (q, i) { at.setXYZ(i, q.x, q.y, q.z); }); at.needsUpdate = true; }
        if (L.ln.material.isLineDashedMaterial) L.ln.computeLineDistances();
        L.ln.geometry.computeBoundingSphere();
      });
    }

    // ---------- axis dials ----------
    var AXES = {
      layout: { label: 'Default layout' },
      primary_branch: { label: 'Primary branch', get: function (r) { var a = r.agent && agents[r.agent]; return a ? a.primary_branch : null; } },
      input_branches: { label: 'Input branches', get: function (r) { var a = r.agent && agents[r.agent]; return a && a.input_branches ? a.input_branches.join(' + ') : null; } },
      output_branches: { label: 'Output branches', get: function (r) { var a = r.agent && agents[r.agent]; return a && a.output_branches ? a.output_branches.join(' + ') : null; } },
      bench_status: { label: 'Bench status', get: function (r) { var a = r.agent && agents[r.agent]; return a ? a.bench_status : null; } },
      starter_quartet: { label: 'Starter Quartet', get: function (r) { var a = r.agent && agents[r.agent]; return a ? (a.starter_quartet ? 'Starter Quartet' : 'Not starter') : null; } },
      platform: { label: 'Platform', get: function (r) { var a = r.agent && agents[r.agent]; return a ? a.platform : null; } },
      license: { label: 'License', get: function (r) { var a = r.agent && agents[r.agent]; return a ? a.license : null; } },
      popularity: { label: 'Popularity', numeric: true, get: function (r) { var a = r.agent && agents[r.agent]; if (!a || !a.popularity) return null; var m = String(a.popularity).match(/([\d.]+)\s*(k?)/i); if (!m) return null; var v = parseFloat(m[1]) * (m[2] ? 1000 : 1); return { v: v, t: a.popularity }; } },
      choir_rank: { label: 'Choir / rank', get: function (r) { var o = r.office; return o.polarity === 'celestial' ? o.choir : (o.ranks || []).join(' / ') || null; } },
      planet: { label: 'Planet', get: function (r) { return r.office.planet || null; } },
      line: { label: 'Line', get: function (r) { return r.office.line || null; } },
      element: { label: 'Element', get: function (r) { return r.office.element || null; } },
      domain: { label: 'Domain', get: function (r) { return r.office.information_domain || null; } },
      polarity: { label: 'Celestial / Infernal', get: function (r) { return polLabel(r.office); } },
      operations: { label: 'Operations', get: function (r) { var a = r.agent && agents[r.agent]; return a && a.operations && a.operations.length ? a.operations.join(' + ') : null; } },
      layer_level: { label: 'Layer level · alchemical order', get: function (r) { var o = r.office; return o.alchemical_operation_order != null ? o.alchemical_operation_order + ' · ' + (o.alchemical_operation || '') : null; }, order: function (c) { return parseFloat(c); } },
      sephirah: { label: 'Sephirah', get: function (r) { return r.office.sephirah || null; } },
      metal: { label: 'Metal', get: function (r) { return r.office.metal || null; } },
      zodiac: { label: 'Zodiac sign', get: function (r) { return r.office.zodiac_sign || null; } },
      role_type: { label: 'Messenger / Executor', get: function (r) { return r.office.role_type || null; } },
      bridge: { label: 'Cross-modal bridge', get: function (r) { return r.office.cross_modal_bridge || null; } },
      legions: { label: 'Legions', numeric: true, get: function (r) { var v = r.office.legions; return v == null ? null : { v: v, t: String(v) }; }, linear: true }
    };
    var dial = { x: 'layout', y: 'layout', z: 'layout' };
    var dialBox = document.createElement('div');
    dialBox.className = 'om-dials';
    dialBox.innerHTML = ['x', 'y', 'z'].map(function (ax) {
      return '<label class="om-dial"><span>' + ax.toUpperCase() + '</span><select data-axis="' + ax + '" aria-label="Axis ' + ax.toUpperCase() + '">' +
        Object.keys(AXES).map(function (k) { return '<option value="' + k + '">' + AXES[k].label + '</option>'; }).join('') + '</select></label>';
    }).join('') + '<button type="button" class="om-btn om-home" id="omHome" title="Default layout and camera">⟲ Default</button>';
    box.appendChild(dialBox);

    var axisLabels = [];
    function clearAxisLabels() { axisLabels.forEach(function (s) { layerGroups.axes.remove(s); }); axisLabels = []; layerGroups.axes.children.slice().forEach(function (c) { if (c.isLine) layerGroups.axes.remove(c); }); }
    function axisPoint(ax, v) {
      var y0 = focusY0();
      if (ax === 'x') return new THREE.Vector3(v, y0 - 0.12, 19.2);
      if (ax === 'z') return new THREE.Vector3(19.6, y0 + v, 19.6);
      return new THREE.Vector3(-19.6, y0 - 0.12, -v);
    }
    function focusY0() { var A = ASPECTS[aspectIndex(aspect)]; return A ? A.y0 : Y_AG; }
    function axisLine(pts, op) { var l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xf0d394, transparent: true, opacity: op })); layerGroups.axes.add(l); }
    function drawAxis(ax, ticks, title) {
      var lo = ticks[0].v, hi = ticks[ticks.length - 1].v;
      axisLine([axisPoint(ax, lo), axisPoint(ax, hi)], 0.7);
      ticks.forEach(function (t, i) {
        var p = axisPoint(ax, t.v), q = p.clone();
        if (ax === 'y') q.x += 0.35; else if (ax === 'x') q.z += 0.35; else q.x += 0.35;
        axisLine([p, q], 0.7);
        var s = textSprite(String(t.t), t.inc ? '#a69984' : '#f0d394', ticks.length > 10 ? 30 : 36, 0.9); s.scale.multiplyScalar(1.7);
        var lp = q.clone();
        var lane = ticks.length > 6 ? i % 2 : 0;
        if (ax === 'x') { lp.z += 0.45 + (i % 3) * 0.62; lane = 0; }
        if (ax === 'z') { s.center.set(0, 0.5); lp.x += 0.45 + lane * 1.7; }
        if (ax === 'y') { s.center.set(0, 0.5); lp.x += 0.2; lp.z -= lane * 2.2; }
        if (lane) axisLine([q, lp.clone()], 0.25);
        s.position.copy(lp); layerGroups.axes.add(s); axisLabels.push(s);
      });
      var tp = axisPoint(ax, lo), ts = textSprite(title, '#fff3cf', 44, 0.98, 700); ts.scale.multiplyScalar(1.7);
      if (ax === 'x') { tp = axisPoint(ax, hi); tp.x += 1.0; tp.z += 2.4; ts.center.set(0, 0.5); }
      if (ax === 'z') { tp = axisPoint(ax, lo); ts.center.set(0, 0.5); tp.x += 1.6; tp.z -= 1.4; }
      if (ax === 'y') { tp = axisPoint(ax, hi); tp.y += 0.8; }
      ts.position.copy(tp); layerGroups.axes.add(ts); axisLabels.push(ts);
    }
    function targets() {
      clearAxisLabels();
      var pos = items.map(function (r) { return dialDefault(r); });
      var y0 = focusY0();
      var span = { x: [-11, 11], y: [-8.5, 8.5], z: [y0 + 0.6, y0 + 5.2] };
      var AXL = { x: 'x', y: 'z', z: 'y' }; // dial axis -> local coordinate on the standing face
      var set = {};
      ['x', 'y', 'z'].forEach(function (ax) {
        var k = dial[ax]; if (k === 'layout') return;
        set[ax] = true;
        var A = AXES[k], S0 = span[ax][0], S1 = span[ax][1], ticks = [];
        if (A.numeric) {
          var vals = items.map(function (r) { return A.get(r); });
          var f = A.linear ? function (v) { return v; } : function (v) { return Math.log10(Math.max(1, v)); };
          var nums = vals.filter(Boolean).map(function (v) { return f(v.v); });
          var mn = Math.min.apply(null, nums), mx = Math.max.apply(null, nums);
          var inc = vals.some(function (v) { return !v; });
          var lo = inc ? S0 + 0.14 * (S1 - S0) : S0;
          items.forEach(function (r, i) {
            var v = vals[i];
            if (!v) { pos[i][AXL[ax]] = S0; return; }
            var t = mx > mn ? (f(v.v) - mn) / (mx - mn) : 0.5;
            pos[i][AXL[ax]] = lo + t * (S1 - lo);
          });
          if (inc) ticks.push({ v: S0, t: '[INCOMPLET]', inc: true });
          [0, 0.5, 1].forEach(function (t) {
            var lv = mn + t * (mx - mn); if (!A.linear) lv = Math.pow(10, lv);
            ticks.push({ v: lo + t * (S1 - lo), t: A.linear ? String(Math.round(lv * 10) / 10) : (lv >= 1000 ? (lv / 1000).toFixed(1) + 'k' : lv.toFixed(lv < 10 ? 1 : 0)) });
          });
        } else {
          var cats = [];
          var vals2 = items.map(function (r) { return A.get(r); });
          vals2.forEach(function (v) { if (v != null && v !== '' && cats.indexOf(v) < 0) cats.push(v); });
          if (A.order) cats.sort(function (a, b) { return A.order(a) - A.order(b); });
          var inc2 = vals2.some(function (v) { return v == null || v === ''; });
          var all = cats.concat(inc2 ? ['[INCOMPLET]'] : []);
          var step = (S1 - S0) / Math.max(1, all.length - 1);
          items.forEach(function (r, i) {
            var v = vals2[i]; var idx = (v == null || v === '') ? all.length - 1 : cats.indexOf(v);
            pos[i][AXL[ax]] = all.length === 1 ? (S0 + S1) / 2 : S0 + idx * step;
          });
          all.forEach(function (c, i) { ticks.push({ v: all.length === 1 ? (S0 + S1) / 2 : S0 + i * step, t: c, inc: c === '[INCOMPLET]' }); });
        }
        drawAxis(ax, ticks, ax.toUpperCase() + ' · ' + A.label);
      });
      // keep the celestial/infernal offset when only one horizontal axis is dialed; spread agents that land on the same point
      items.forEach(function (r, i) {
        var off = r.defaultPos.x - r.x;
        if (set.x && !set.z) { pos[i].x += off; pos[i].z = r.defaultPos.z; }
        if (set.z && !set.x) { pos[i].x = r.defaultPos.x; pos[i].z += off; }
      });
      if (set.x && set.z) {
        var groups = {};
        items.forEach(function (r, i) { var gk = pos[i].x.toFixed(2) + '|' + pos[i].z.toFixed(2) + '|' + (set.y ? pos[i].y.toFixed(2) : '*'); (groups[gk] = groups[gk] || []).push(i); });
        Object.keys(groups).forEach(function (gk) {
          var g = groups[gk]; if (g.length < 2) return;
          var side = Math.ceil(Math.sqrt(g.length)), gap = Math.min(0.5, 1.9 / side);
          g.forEach(function (i, j) {
            pos[i].x += ((j % side) - (side - 1) / 2) * gap;
            pos[i].z += (Math.floor(j / side) - (side - 1) / 2) * gap;
          });
        });
      }
      return pos;
    }
    var anim = null;
    function dialDefault(r) {
      if (aspect === 'celestial' || aspect === 'infernal') return r.plateDefault.clone();
      return r.defaultPos.clone();
    }
    function inFocus(r) {
      if (aspect === 'agents') return true;
      if (aspect === 'celestial') return r.cel;
      if (aspect === 'infernal') return !r.cel;
      return false;
    }
    function dialObj(r) { return (aspect === 'celestial' || aspect === 'infernal') ? r.plate : r.node; }
    function applyDials(animate) {
      // axes follow the focused face
      var A = ASPECTS[aspectIndex(aspect)];
      if (layerGroups.axes.parent !== A.group) A.group.add(layerGroups.axes);
      var t = targets();
      items.forEach(function (r, i) {
        var o = dialObj(r);
        r.dobj = o;
        r.from = o.position.clone();
        r.to = inFocus(r) ? t[i] : dialDefault(r);
        if (aspect !== 'agents' && !inFocus(r)) r.to = r.node.position.clone(), r.keepNode = true; else r.keepNode = false;
      });
      // non-focused layers return to their default layout
      items.forEach(function (r) {
        if (aspect !== 'agents') { r.nodeFrom = r.node.position.clone(); r.nodeTo = r.defaultPos.clone(); }
        if (aspect !== 'celestial' && r.cel) { r.plateFrom = r.plate.position.clone(); r.plateTo = r.plateDefault.clone(); }
        if (aspect !== 'infernal' && !r.cel) { r.plateFrom = r.plate.position.clone(); r.plateTo = r.plateDefault.clone(); }
        if (aspect === 'middle') { r.plateFrom = r.plate.position.clone(); r.plateTo = r.plateDefault.clone(); }
      });
      if (!animate) { items.forEach(function (r) { setDialPos(r, r.to); settleOthers(r, 1); }); updateRelations(); renderSoon(); return; }
      anim = { t0: performance.now(), d: 1100 };
      loop();
    }
    function setDialPos(r, p) {
      if (r.dobj === r.plate) r.plate.position.copy(p); else setAgentPos(r, p);
    }
    function settleOthers(r, e) {
      if (r.nodeFrom && r.dobj !== r.node) r.node.position.lerpVectors(r.nodeFrom, r.nodeTo, e), r.halo.position.copy(r.node.position), r.glow.position.copy(r.node.position);
      if (r.plateFrom && r.dobj !== r.plate) r.plate.position.lerpVectors(r.plateFrom, r.plateTo, e);
    }
    function setAgentPos(r, p) {
      r.node.position.copy(p); r.halo.position.copy(p); r.glow.position.copy(p);
      updateRelations();
    }
    dialBox.addEventListener('change', function (e) {
      var s = e.target.closest('select'); if (!s) return;
      dial[s.dataset.axis] = s.value; applyDials(true);
    });
    dialBox.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    document.getElementById('omHome').addEventListener('click', function () {
      dial = { x: 'layout', y: 'layout', z: 'layout' };
      dialBox.querySelectorAll('select').forEach(function (s) { s.value = 'layout'; });
      applyDials(true);
      camera.position.copy(HOME.pos); if (controls) { controls.target.copy(HOME.tgt); controls.autoRotate = true; }
      renderSoon();
    });

    // ---------- hover label (level of detail: names only for the lit column) ----------
    var hoverLabels = [];
    function clearHoverLabels() { hoverLabels.forEach(function (s) { scene.remove(s); }); hoverLabels = []; }
    function showHoverLabels(recs) {
      clearHoverLabels();
      recs.forEach(function (r) {
        var o = r.office, a = r.agent && agents[r.agent];
        var s = textSprite(o.name + (o.hebrew ? ' ' + o.hebrew : ''), o.polarity === 'celestial' ? '#f0d394' : '#d8cdf5', 34, 0.95, 600);
        s.position.copy(wp(r.plate)).add(new THREE.Vector3(0, 0.55, 0)); scene.add(s); hoverLabels.push(s);
        if (a) { var s2 = textSprite(a.name, '#fff8e6', 36, 1, 700); s2.position.copy(wp(r.node)).add(new THREE.Vector3(0, 0.75, 0)); scene.add(s2); hoverLabels.push(s2); s2.userData.follow = r; }
      });
    }

    // ---------- interaction ----------
    var ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
    var tip = document.getElementById('om3dTip');
    function hit(ev) {
      var r = renderer.domElement.getBoundingClientRect();
      mouse.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
      mouse.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(mouse, camera);
      var hs = ray.intersectObjects(pickables, true); // children: invisible pick halo keeps small agents easy to hit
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
    function columnOf(sel) {
      // records whose vertical column is lit
      var out = [];
      if (!sel) return out;
      if (sel.kind === 'office') {
        var o = officeByKey(sel.key), a = o && agentOf(o);
        items.forEach(function (r) { if (r.key === sel.key || (a && r.agent === a.id)) out.push(r); });
        // counterpart column(s)
        var base = out.slice();
        base.forEach(function (r) {
          linkLines.forEach(function (L) { if (L.a === r && out.indexOf(L.b) < 0) out.push(L.b); if (L.b === r && out.indexOf(L.a) < 0) out.push(L.a); });
        });
      } else if (sel.kind === 'h' && window.UM_OFFICES_H_IDS) {
        var hid = window.UM_OFFICES_H_IDS(sel.node);
        items.forEach(function (r) { if (hid.indexOf(r.key) >= 0) out.push(r); });
      } else if (sel.kind === 'agent') {
        items.forEach(function (r) { if (r.agent === sel.agent) out.push(r); });
        var b2 = out.slice();
        b2.forEach(function (r) { linkLines.forEach(function (L) { if (L.a === r && out.indexOf(L.b) < 0) out.push(L.b); if (L.b === r && out.indexOf(L.a) < 0) out.push(L.a); }); });
      }
      return out;
    }
    var allies = [];
    function alliesOf(sel) {
      // shared superior: same choir (celestial) / same rank (infernal), same line, same element (elemental governor)
      var res = { choir: [], line: [], element: [] };
      if (!sel || sel.kind !== 'office') return res;
      var o = officeByKey(sel.key); if (!o) return res;
      items.forEach(function (r) {
        var x = r.office; if (x === o) return;
        if (x.polarity === o.polarity) {
          if (o.polarity === 'celestial' && x.choir === o.choir) res.choir.push(r);
          if (o.polarity === 'infernal' && (x.ranks || []).some(function (k) { return (o.ranks || []).indexOf(k) >= 0; })) res.choir.push(r);
        }
      });
      return res;
    }
    var allyLines = [];
    function clearAllies() { allyLines.forEach(function (l) { scene.remove(l); }); allyLines = []; }

    var lastLitSig = '';
    // aspect fade: the focused face is fully lit, the other faces stay visible, faded
    var aspectMats = [];
    ASPECTS.forEach(function (A) { A.group.traverse(function (o) { if (o.material && o !== layerGroups.axes && !axisLabels.includes(o)) { if (!o.material.userData) o.material.userData = {}; if (o.material.userData.aspectBase == null) o.material.userData.aspectBase = o.material.opacity; aspectMats.push({ m: o.material, a: A.id }); } }); });
    var fadeByMat = {}; fades.forEach(function (f) { fadeByMat[f.m.uuid] = true; });
    function aspectFactor(id) { if (id === aspect) return 1; if (aspect === 'agents') return id === 'middle' ? 0.3 : 0.42; if (aspect === 'middle') return 0.045; return 0.2; }
    function applyAspectFade() {
      aspectMats.forEach(function (x) { if (!fadeByMat[x.m.uuid]) x.m.opacity = x.m.userData.aspectBase * aspectFactor(x.a); });
    }
    function recAspect(r, layer) {
      if (layer === 'agents') return 'agents';
      if (layer === 'relations') return null;
      return r.cel ? 'celestial' : 'infernal';
    }
    window.UM_OFFICES_3D_LIGHT = function (lit, sel, q) {
      applyAspectFade();
      var col = columnOf(sel);
      var ally = alliesOf(sel);
      fades.forEach(function (f) {
        var on = col.indexOf(f.rec) >= 0;
        var al = !on && ally.choir.indexOf(f.rec) >= 0;
        if (q) { var m = f.rec.text.indexOf(q) >= 0; on = sel ? (on && m) : m; }
        f.m.opacity = !lit ? f.base : (on ? Math.max(f.base, f.hi) : (al ? Math.max(f.base, 0.55) : f.base * 0.05));
        var fa = recAspect(f.rec, f.layer); if (fa) f.m.opacity *= aspectFactor(fa);
        if (f.layer === 'relations' && (aspect === 'middle' || aspect === 'agents')) f.m.opacity *= aspect === 'middle' ? 0.15 : 0.5;
      });
      linkLines.forEach(function (L) {
        var on = col.indexOf(L.a) >= 0 && col.indexOf(L.b) >= 0;
        L.mat.opacity = !lit ? L.base : (on ? 0.95 : L.base * 0.05);
        if (!lit && (aspect === 'middle' || aspect === 'agents')) L.mat.opacity *= aspect === 'middle' ? 0.15 : 0.5;
      });
      clearAllies();
      if (sel && sel.kind === 'office' && ally.choir.length) {
        var src = recByKey[sel.key];
        ally.choir.forEach(function (r) {
          var m = new THREE.LineBasicMaterial({ color: 0x8fd6b0, transparent: true, opacity: 0.45 });
          var l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([wp(src.plate), wp(r.plate)]), m);
          scene.add(l); allyLines.push(l);
        });
      }
      var sig = lit ? JSON.stringify(sel) + '|' + q : '';
      if (sig !== lastLitSig) {
        lastLitSig = sig;
        if (sel && col.length) showHoverLabels(col); else clearHoverLabels();
      }
      hoverLabels.forEach(function (s) { if (s.userData.follow) s.position.copy(wp(s.userData.follow.node)).add(new THREE.Vector3(0, 0.75, 0)); });
      renderSoon();
    };

    var down = null, clickT = null, moved = false;
    var hoverHit = null; // last hover raycast result, reused by the click so the click target is exactly the hovered node
    renderer.domElement.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, obj: hoverHit }; if (controls) controls.autoRotate = false; });
    renderer.domElement.addEventListener('pointermove', function (e) {
      var obj = hit(e);
      hoverHit = obj;
      hoverKey = obj ? selFor(obj) : null;
      if (obj) { var rec = obj.userData.rec, a = rec.agent && agents[rec.agent]; tip.textContent = polLabel(rec.office) + ' #' + rec.office.number + ' · ' + rec.office.name + (a ? ' — ' + a.name : ''); renderer.domElement.style.cursor = 'pointer'; }
      else { tip.textContent = ''; renderer.domElement.style.cursor = ''; }
      applyLight();
    });
    renderer.domElement.addEventListener('pointerleave', function () { hoverKey = null; tip.textContent = ''; applyLight(); });
    renderer.domElement.addEventListener('click', function (e) {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
      var obj = (down && down.obj && Math.hypot(e.clientX - down.x, e.clientY - down.y) <= 5) ? down.obj : hit(e); if (!obj) return;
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
      e.stopPropagation(); // the mount also unwinds on dblclick; one double-click = one step
      if (clickT) { clearTimeout(clickT); clickT = null; }
      unwind();
    });

    // ---------- render loop ----------
    var queued = false, running = false;
    function renderSoon() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; renderer.render(scene, camera); }); }

    // ---------- slow wheel rotation, arm crossings, nerve-point zone ----------
    var wheelAngle = 0, wheelPaused = false, wheelHover = false, wheelLast = performance.now();
    // Wheel rate hook. Unit: turns per minute. Default is a slow constant, NOT a measured delivery pace.
    // Later, the agents' actual delivery pace can drive it: set window.__umOfficesRate to a number (all wheels)
    // or to { celestial: n, infernal: n, agents: n, middle: n }. Nothing is invented: with no value, the default stays.
    var DEFAULT_RATE = 0.4; // turns per minute = one turn in 150 s
    if (typeof window.__umOfficesRate === 'undefined') window.__umOfficesRate = null;
    var wheelSpinAngle = { celestial: 0, infernal: 0, agents: 0, middle: 0 };
    function wheelRate(id) {
      var h = window.__umOfficesRate, v = null;
      if (typeof h === 'number') v = h; else if (h && typeof h === 'object' && typeof h[id] === 'number') v = h[id];
      if (v == null || !isFinite(v) || v < 0) return { v: DEFAULT_RATE, src: 'default' };
      return { v: v, src: 'hook' };
    }
    var rateReadout = document.createElement('span');
    rateReadout.className = 'om-rate';
    aspectBox.appendChild(rateReadout);
    var rateSig = '';
    function refreshRateReadout() {
      var parts = ASPECTS.map(function (A) { var r = wheelRate(A.id); return { id: A.id, v: r.v, src: r.src }; });
      var sig = JSON.stringify(parts); if (sig === rateSig) return; rateSig = sig;
      var allDefault = parts.every(function (x) { return x.src === 'default'; });
      var same = parts.every(function (x) { return x.v === parts[0].v; });
      var txt = same ? (parts[0].v + ' turn/min') : parts.map(function (x) { return x.id + ' ' + x.v; }).join(' · ') + ' turn/min';
      rateReadout.textContent = 'Rate · ' + txt + (allDefault ? ' · slow default · delivery pace [INCOMPLET]' : ' · from hook');
      rateReadout.title = 'Wheel rotation rate (turns per minute). Hook: window.__umOfficesRate';
    }
    refreshRateReadout();
    var crossGroup = new THREE.Group(); scene.add(crossGroup);
    var crossPool = [];
    function crossNode(i) {
      if (crossPool[i]) return crossPool[i];
      var m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: 0xf3ead6, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      var gl = glowSprite(0xf3ead6, 1.2, 0);
      m.add(gl); m.userData.glow = gl;
      crossGroup.add(m); crossPool[i] = m; return m;
    }
    // counterpart pairs from the data
    var cpSet = {};
    linkLines.forEach(function (L) { cpSet[L.a.key + '|' + L.b.key] = true; cpSet[L.b.key + '|' + L.a.key] = true; });
    function relatedPair(ra, rb) {
      if (ra === rb) return 'same agent';
      if (cpSet[ra.key + '|' + rb.key]) return 'counterpart';
      var a = ra.office, b = rb.office;
      if (a.polarity === 'celestial' && b.polarity === 'celestial' && a.choir && a.choir === b.choir) return 'same choir';
      if (a.polarity === 'infernal' && b.polarity === 'infernal' && (a.ranks || []).some(function (k) { return (b.ranks || []).indexOf(k) >= 0; })) return 'same rank';
      return null;
    }
    function segDist(p1, q1, p2, q2) {
      // closest points of two segments
      var d1 = q1.clone().sub(p1), d2 = q2.clone().sub(p2), r = p1.clone().sub(p2);
      var a = d1.dot(d1), e = d2.dot(d2), f = d2.dot(r), b = d1.dot(d2), c = d1.dot(r);
      var den = a * e - b * b, sN, tN;
      sN = den > 1e-9 ? Math.max(0, Math.min(1, (b * f - c * e) / den)) : 0;
      tN = (b * sN + f) / (e || 1);
      if (tN < 0) { tN = 0; sN = Math.max(0, Math.min(1, -c / (a || 1))); } else if (tN > 1) { tN = 1; sN = Math.max(0, Math.min(1, (b - c) / (a || 1))); }
      var c1 = p1.clone().add(d1.multiplyScalar(sN)), c2 = p2.clone().add(d2.multiplyScalar(tN));
      return { d: c1.distanceTo(c2), p: c1.add(c2).multiplyScalar(0.5), s: sN, t: tN };
    }
    var wv = new THREE.Vector3();
    function armWorld(m) {
      m.ln.updateWorldMatrix(true, false);
      return [m.a.clone().applyMatrix4(m.ln.matrixWorld), m.b.clone().applyMatrix4(m.ln.matrixWorld)];
    }
    var CROSS_EPS = 0.22;
    var nerve = new THREE.Group(); prism.add(nerve);
    (function () {
      var ring = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.022, 6, 128), new THREE.MeshBasicMaterial({ color: 0xf3ead6, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }));
      nerve.add(ring); nerve.userData.ring = ring;
      var ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.75, 0.008, 6, 96), new THREE.MeshBasicMaterial({ color: 0x8fd6e0, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }));
      nerve.add(ring2); nerve.userData.ring2 = ring2;
      var core = glowSprite(0xfff3cf, 3.6, 0.3); nerve.add(core); nerve.userData.core = core;
      var lab = textSprite('Nerve point', '#f3ead6', 26, 0.8, 500, true); lab.position.set(0, -3.3, 0); nerve.add(lab);
      // centre of the zone: midpoint of the three wheel centres (celestial, infernal, raised agents), in prism space
      var c = new THREE.Vector3();
      ASPECTS.slice(0, 3).forEach(function (A) { c.add(A.pivot.position); });
      c.multiplyScalar(1 / 3);
      nerve.position.copy(c);
    })();
    var crossInfo = { total: 0, related: 0 };
    function updateCrossings() {
      if (!wheelArms.celestial.length) return;
      refreshArms();
      scene.updateMatrixWorld(true);
      var pairs = [['celestial', 'infernal'], ['celestial', 'agents'], ['infernal', 'agents']];
      var n = 0, rel = 0;
      pairs.forEach(function (pr) {
        var A = wheelArms[pr[0]].map(armWorld), B = wheelArms[pr[1]].map(armWorld);
        for (var i = 0; i < A.length; i++) for (var j = 0; j < B.length; j++) {
          var h = segDist(A[i][0], A[i][1], B[j][0], B[j][1]);
          if (h.d > CROSS_EPS || h.s < 0.2 || h.t < 0.2) continue;
          var fade = 1 - h.d / CROSS_EPS;
          var ra = wheelArms[pr[0]][i].rec, rb = wheelArms[pr[1]][j].rec;
          var why = relatedPair(ra, rb);
          var m = crossNode(n++);
          m.visible = true; m.position.copy(h.p);
          var k = why ? 1 : 0.28;
          m.material.opacity = fade * (why ? 0.95 : 0.32);
          m.scale.setScalar(why ? 1.2 : 0.55);
          m.userData.glow.material.opacity = fade * (why ? 0.55 : 0.06);
          m.userData.glow.scale.setScalar(why ? 2.2 : 0.9);
          if (why) rel++;
          m.userData.why = why;
        }
      });
      for (var q = n; q < crossPool.length; q++) crossPool[q].visible = false;
      crossInfo.total = n; crossInfo.related = rel;
      var cf = aspect === 'middle' ? 0.12 : (aspect === 'agents' ? 0.7 : 1);
      crossPool.forEach(function (m) { m.material.opacity *= cf; m.userData.glow.material.opacity *= cf; });
    }
    window.UM_OFFICES_WHEELS = function () { return { rates: ASPECTS.map(function (A) { var r = wheelRate(A.id); return { id: A.id, turnsPerMin: r.v, src: r.src }; }), angle: wheelAngle, paused: wheelPaused || wheelHover, crossings: crossInfo.total, related: crossInfo.related, centres: ASPECTS.map(function (A) { return A.pivot.position.toArray(); }) }; };
    var pauseBtn = document.createElement('button');
    pauseBtn.type = 'button'; pauseBtn.className = 'om-pause'; pauseBtn.textContent = '⏸'; pauseBtn.title = 'Pause / resume the wheel rotation'; pauseBtn.setAttribute('aria-label', 'Pause wheel rotation');
    aspectBox.appendChild(pauseBtn);
    pauseBtn.addEventListener('click', function (e) { e.stopPropagation(); wheelPaused = !wheelPaused; pauseBtn.textContent = wheelPaused ? '▶' : '⏸'; pauseBtn.classList.toggle('om-pause-on', wheelPaused); wheelLast = performance.now(); loop(); });
    renderer.domElement.addEventListener('pointerenter', function () { wheelHover = true; });
    renderer.domElement.addEventListener('pointerleave', function () { wheelHover = false; wheelLast = performance.now(); loop(); });
    var wheelStyle = document.createElement('style');
    wheelStyle.textContent = '#officesMerge .om-rate{font-size:10.5px;letter-spacing:.04em;color:#cbb98a;padding:0 4px;white-space:nowrap}' + '#officesMerge .om-pause{font:inherit;font-size:12px;cursor:pointer;background:transparent;color:#f0d394;border:1px solid rgba(217,180,104,.5);border-radius:999px;width:24px;height:24px;line-height:1;padding:0}#officesMerge .om-pause-on{background:rgba(217,180,104,.22)}';
    document.head.appendChild(wheelStyle);
    // parallax: the far rings drift slightly against the camera, the near ones with it
    var parallaxRings = [];
    scene.traverse(function (o) { if ((o.isLine || o.isLineLoop) && o.geometry && o.geometry.attributes.position && o.geometry.attributes.position.count > 100) parallaxRings.push(o); });
    function applyParallax() {
      var dx = camera.position.x - HOME.tgt.x, dy = camera.position.y - HOME.tgt.y;
      parallaxRings.forEach(function (o) {
        var d = camera.position.distanceTo(o.getWorldPosition(new THREE.Vector3()));
        var k = Math.max(-1, Math.min(1, (d - 55) / 30)) * 0.012;
        o.position.x = -dx * k; o.position.y = -dy * k;
      });
    }
    function pulseNerve(now) {
      var k = 0.5 + 0.5 * Math.sin(now / 1400);
      var u = nerve.userData;
      if (u.ring) { u.ring.material.opacity = 0.45 + 0.4 * k; u.ring2.material.opacity = 0.18 + 0.3 * k; u.core.material.opacity = 0.16 + 0.22 * k; var sc = 1 + 0.05 * k; u.ring.scale.setScalar(sc); }
    }
    function stepWheels(now) {
      var dt = Math.min(0.1, (now - wheelLast) / 1000); wheelLast = now;
      if (wheelPaused || wheelHover) return false;
      refreshRateReadout();
      var dir = { celestial: 1, infernal: -1, agents: 1, middle: -1 };
      ASPECTS.forEach(function (A) {
        var w = wheelRate(A.id).v * 2 * Math.PI / 60; // turns/min -> rad/s
        wheelSpinAngle[A.id] += dt * w * dir[A.id];
        A.spin.rotation.y = wheelSpinAngle[A.id];
      });
      wheelAngle = wheelSpinAngle.celestial;
      updateRelations(); updateCrossings();
      return true;
    }
    function loop() {
      if (running) return; running = true;
      (function frame() {
        var active = false;
        if (anim) {
          var t = Math.min(1, (performance.now() - anim.t0) / anim.d); var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          items.forEach(function (r) { setDialPos(r, r.from.clone().lerp(r.to, e)); settleOthers(r, e); });
          updateRelations();
          hoverLabels.forEach(function (s) { if (s.userData.follow) s.position.copy(wp(s.userData.follow.node)).add(new THREE.Vector3(0, 0.75, 0)); });
          if (t >= 1) anim = null; else active = true;
        }
        if (cycleAnim) {
          var tc = Math.min(1, (performance.now() - cycleAnim.t0) / cycleAnim.dur); var ec = tc < 0.5 ? 2 * tc * tc : 1 - Math.pow(-2 * tc + 2, 2) / 2;
          cycleAngle = cycleAnim.from + cycleAnim.d * ec;
          applyCycle();
          if (tc >= 1) cycleAnim = null; else active = true;
        }
        if (controls) { var ch = controls.update(); if (ch || controls.autoRotate) active = true; }
        pulseNerve(performance.now());
        applyParallax();
        if (stepWheels(performance.now())) active = true; else active = true; // nerve ring keeps its slow pulse
        renderer.render(scene, camera);
        if (active) requestAnimationFrame(frame); else running = false;
      })();
    }
    if (controls) controls.addEventListener('change', renderSoon);
    function resize() { var w = box.clientWidth || W; camera.aspect = w / H; camera.updateProjectionMatrix(); renderer.setSize(w, H, false); renderSoon(); }
    window.addEventListener('resize', resize);
    loop();
    var gl = renderer.getContext();
    var dbg = gl.getExtension('WEBGL_debug_renderer_info');
    mount.setAttribute('data-3d', 'ready');
    mount.setAttribute('data-3d-renderer', dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : 'unknown');
    window.UM_OFFICES_3D = {
      items: function () { return items.length; },
      relations: function () { return { counterpart_pairs: links.length, name_only_extra_links: extraLinks.length, one_to_many: oneToMany, choirs: choirs.length, lines: lines.length, elemental_governors: Object.keys(elemGov).length }; },
      dial: function () { return { x: dial.x, y: dial.y, z: dial.z }; },
      positions: function () { return items.map(function (r) { return [r.key, +r.node.position.x.toFixed(2), +r.node.position.y.toFixed(2), +r.node.position.z.toFixed(2)]; }); },
      project: function (k, agentNode) {
        var rec = recByKey[k]; if (!rec) return null;
        var obj = agentNode ? rec.node : rec.plate;
        var v = obj.getWorldPosition(new THREE.Vector3()).project(camera), r = renderer.domElement.getBoundingClientRect();
        return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
      },
      opacity: function (k) { var rec = recByKey[k]; if (!rec) return null; var f = fades.filter(function (x) { return x.rec === rec && x.layer === 'agents'; })[0]; return f ? f.m.opacity : null; },
      pixels: function () { renderer.render(scene, camera); var gl2 = renderer.getContext(); var px = new Uint8Array(4 * gl2.drawingBufferWidth * gl2.drawingBufferHeight); gl2.readPixels(0, 0, gl2.drawingBufferWidth, gl2.drawingBufferHeight, gl2.RGBA, gl2.UNSIGNED_BYTE, px); var lit = 0; for (var i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 90) lit++; return { lit: lit, total: px.length / 4 }; }
    };
    applyCycle();
    applyLight();
  }

})();
