/* YB-216 (30 Dec 2026): The Court · Offices organized into four cohorts and four legions, interactive with its panel.
   Same grammar as the Hub's Manifestation Engine: hover lights related items at 100% and dims the rest to ~5%, nothing hidden;
   single click dives and never exits; double-click unwinds one step (scene and panel). Panel on the right, context block
   "Contexte · Survol / Carte épinglée" fixed at the very top, × Tout clears all.
   Data only: bench/operational_model_v1.json, bench/offices-organization.json, catalog.json,
   bench/offices-candidates-proposal.json (copy of the proposal; everything from it is labelled "proposed").
   Nothing here wakes or runs an agent: a chosen agent is "selected", not running. */
(function () {
  'use strict';
  var mount = document.getElementById('officesCourt');
  if (!mount) return;
  var BASE = mount.getAttribute('data-base') || '';
  var KEY = 'um.offices.court.v1';
  var DOMAINS = ['Text', 'Numbers', 'Images', 'Sounds'];
  var OPS = ['gather', 'transform', 'generate'];
  var ELEM_OF_DOMAIN = { Text: 'Air', Numbers: 'Earth', Images: 'Fire', Sounds: 'Water' };
  var ELEM_CSS = { Air: '#d9b468', Earth: '#6cb8a6', Fire: '#c88463', Water: '#9b88c9' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, root) { return (root || mount).querySelector(sel); }

  var D = { model: null, org: null, catalog: null, proposal: null, byId: {}, agents: {}, cp: {}, place: {}, pairOf: {} };
  var lastSig = null;
  var lastCircuit = null;
  function paintCircuit() {
    var lit = litSet();
    mount.querySelectorAll('#ocCircuit .oc-cnode').forEach(function (g) {
      var id = g.getAttribute('data-office');
      var on = !lit || (id ? lit.indexOf(id) >= 0 : lit.length > 0);
      g.style.opacity = on ? '1' : '0.05';
    });
  }
  var ui = { stack: [], hover: null, view: 'quarters', circuit: false };
  var store = load();

  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
    s = s || {};
    s.replacements = s.replacements || {};   // office id -> { tool_id, undo: [tool_id|null...] }
    s.effort = s.effort || null;             // domain -> { gather, transform, generate } relative weights
    s.sideMarks = s.sideMarks || {};         // pair key -> 'A' | 'B'
    s.backupUse = s.backupUse || {};         // office id -> true when the user chose the backup
    s.taskWording = s.taskWording || {};     // office id -> user wording
    if (!s.effort) {
      s.effort = {};
      DOMAINS.forEach(function (d) { s.effort[d] = { gather: 1, transform: 1, generate: 1 }; });
    }
    return s;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }

  function index() {
    D.model.offices.forEach(function (o) { D.byId[o.id] = o; });
    (D.catalog.agents || []).forEach(function (a) { D.agents[a.id] = a; });
    D.org.elements.forEach(function (el) {
      ['cohort', 'legion'].forEach(function (kind) {
        var g = el[kind];
        g.lines.forEach(function (ln) {
          ln.groups.forEach(function (gr) {
            gr.offices.forEach(function (ref) {
              D.cp[ref.id] = ref.counterpart_id;
              var label = kind === 'cohort' ? (gr.choir || '') : (gr.ranks || []).join(' / ');
              D.place[ref.id] = { element: el.element, domain: el.information_domain, quarter: el.quarter, kind: kind, group: label, line: ln.line, head: g.head, ref: ref };
            });
          });
        });
      });
    });
    var pairs = D.proposal && D.proposal.pairs;
    if (pairs) Object.keys(pairs).forEach(function (k) { D.pairOf[k] = pairs[k]; });
  }
  function prop(id) { return D.proposal && D.proposal.offices ? D.proposal.offices[id] : null; }
  function pairOf(id) {
    var p = prop(id); if (!p) return null;
    var k = 'pair-' + String(p.pair).padStart(2, '0');
    return D.pairOf[k] || null;
  }
  function pairKey(id) { var p = prop(id); return p ? 'pair-' + String(p.pair).padStart(2, '0') : null; }

  // current agent of an office: user choice > backup chosen > proposed primary > model assignment
  function currentAgent(id) {
    var r = store.replacements[id];
    var p = prop(id);
    if (r && r.tool_id) return { tool_id: r.tool_id, origin: 'selected by you' };
    if (store.backupUse[id] && p && p.backup) return { tool_id: p.backup.tool_id, origin: 'backup (chosen by you)' };
    if (p && p.primary) return { tool_id: p.primary.tool_id, origin: 'proposed' };
    var o = D.byId[id];
    var t = o && o.assigned_tool ? o.assigned_tool.tool_id : null;
    return { tool_id: t, origin: 'model assignment' };
  }
  function agentInfo(toolId, officeId) {
    var a = D.agents[toolId];
    var p = officeId ? prop(officeId) : null;
    var fromProp = null;
    if (p) { if (p.primary && p.primary.tool_id === toolId) fromProp = p.primary; else if (p.backup && p.backup.tool_id === toolId) fromProp = p.backup; }
    return {
      tool_id: toolId,
      name: (a && a.name) || (fromProp && fromProp.tool_name) || toolId || '—',
      license: (a && a.license) || (fromProp && fromProp.license) || null,
      bench_status: (a && a.bench_status) || (fromProp && fromProp.bench_status) || null,
      operations: (a && a.operations) || (fromProp && fromProp.operations) || [],
      primary_branch: a ? a.primary_branch : null,
      input_branches: (a && a.input_branches) || (fromProp && fromProp.input_branches) || [],
      output_branches: (a && a.output_branches) || (fromProp && fromProp.output_branches) || [],
      summary: a ? a.summary : null,
      url: (a && a.url) || (fromProp && fromProp.url) || null,
      in_catalog: !!a
    };
  }
  function officeName(id) { var o = D.byId[id]; return o ? o.name : id; }

  // effort shares: relative weights normalized to 100% over the 12 cells
  function effortShares() {
    var tot = 0;
    DOMAINS.forEach(function (d) { OPS.forEach(function (op) { tot += Math.max(0, +store.effort[d][op] || 0); }); });
    var out = {};
    DOMAINS.forEach(function (d) { out[d] = {}; OPS.forEach(function (op) { out[d][op] = tot > 0 ? Math.max(0, +store.effort[d][op] || 0) / tot * 100 : 100 / 12; }); });
    return out;
  }
  function effortCounts() {
    var c = {};
    DOMAINS.forEach(function (d) { c[d] = { gather: 0, transform: 0, generate: 0, conserver: 0 }; });
    (D.catalog.agents || []).forEach(function (a) {
      var ops = a.operations || [];
      if (ops.indexOf('Explorer') >= 0 && c[a.primary_branch]) c[a.primary_branch].gather++;
      if ((ops.indexOf('Transformer') >= 0 || ops.indexOf('Transposer') >= 0) && c[a.primary_branch]) c[a.primary_branch].transform++;
      if (ops.indexOf('Émettre') >= 0) (a.output_branches || []).forEach(function (b) { if (c[b]) c[b].generate++; });
      if (ops.indexOf('Conserver') >= 0 && c[a.primary_branch]) c[a.primary_branch].conserver++;
    });
    return c;
  }
  window.setEffort = function (domain, operation, value) {
    domain = String(domain || ''); operation = String(operation || '').toLowerCase();
    var d = DOMAINS.filter(function (x) { return x.toLowerCase() === domain.toLowerCase(); })[0];
    if (!d && ELEM_OF_DOMAIN[domain]) d = domain;
    if (!d) { var e = Object.keys(ELEM_OF_DOMAIN).filter(function (k) { return ELEM_OF_DOMAIN[k].toLowerCase() === domain.toLowerCase(); })[0]; d = e; }
    if (!d || OPS.indexOf(operation) < 0 || !(+value >= 0)) return null;
    // value is the desired share in percent; convert to weight so the others keep their proportions
    var v = Math.min(100, +value);
    var sh = effortShares();
    var others = 100 - sh[d][operation];
    var w = {};
    DOMAINS.forEach(function (dd) { w[dd] = {}; OPS.forEach(function (op) { w[dd][op] = sh[dd][op]; }); });
    if (others > 0 && v < 100) {
      var k = (100 - v) / others;
      DOMAINS.forEach(function (dd) { OPS.forEach(function (op) { if (!(dd === d && op === operation)) w[dd][op] = w[dd][op] * k; }); });
    } else if (v >= 100) {
      DOMAINS.forEach(function (dd) { OPS.forEach(function (op) { w[dd][op] = 0; }); });
    }
    w[d][operation] = v;
    store.effort = w;
    save(); render(); applyScene();
    return effortShares();
  };
  window.markSide = function (officeOrPair, side) {
    var k = /^pair-/.test(String(officeOrPair)) ? String(officeOrPair) : pairKey(officeOrPair);
    if (!k) return null;
    if (side == null || side === '' || side === 'open') delete store.sideMarks[k];
    else {
      var s = String(side).toLowerCase();
      if (s === 'a' || s === 'angel' || s === 'cohort') store.sideMarks[k] = 'A';
      else if (s === 'b' || s === 'demon' || s === 'legion') store.sideMarks[k] = 'B';
      else return null;
    }
    save(); render(); applyScene();
    return store.sideMarks[k] || null;
  };

  // ---------- hierarchy, read from offices-organization.json only ----------
  // node = { t: 'root'|'element'|'side'|'line'|'group'|'office'|'agent'|'centre'|'seat', ... }
  function elOf(name) { return D.org.elements.filter(function (e) { return e.element === name; })[0]; }
  function children(n) {
    if (n.t === 'root') {
      var out = D.org.elements.map(function (e) { return { t: 'element', element: e.element }; });
      out.push({ t: 'centre' });
      return out;
    }
    if (n.t === 'element') {
      var e = elOf(n.element);
      return [{ t: 'side', element: n.element, kind: 'cohort' }, { t: 'side', element: n.element, kind: 'legion' }];
    }
    if (n.t === 'side') {
      var g = elOf(n.element)[n.kind];
      return g.lines.map(function (ln) { return { t: 'line', element: n.element, kind: n.kind, line: ln.line }; });
    }
    if (n.t === 'line') {
      var ln = elOf(n.element)[n.kind].lines.filter(function (l) { return l.line === n.line; })[0];
      return ln.groups.map(function (gr, i) { return { t: 'group', element: n.element, kind: n.kind, line: n.line, gi: i }; });
    }
    if (n.t === 'group') {
      var gr = elOf(n.element)[n.kind].lines.filter(function (l) { return l.line === n.line; })[0].groups[n.gi];
      return gr.offices.map(function (r) { return { t: 'office', id: r.id }; });
    }
    if (n.t === 'office') {
      var p = prop(n.id);
      var list = p ? (p.documented_agents_for_crossing || []).slice() : [];
      var cur = currentAgent(n.id).tool_id;
      if (cur && list.indexOf(cur) < 0) list.unshift(cur);
      return list.map(function (t) { return { t: 'agent', id: n.id, tool: t }; });
    }
    if (n.t === 'centre') return D.org.first_circuit_seats.map(function (s) { return { t: 'seat', id: s.office, domain: s.domain }; });
    return [];
  }
  function groupLabel(n) {
    var gr = elOf(n.element)[n.kind].lines.filter(function (l) { return l.line === n.line; })[0].groups[n.gi];
    return n.kind === 'cohort' ? (gr.choir || '') : (gr.ranks || []).join(' / ');
  }
  function label(n) {
    if (n.t === 'root') return 'The Court · 4 elements';
    if (n.t === 'element') { var e = elOf(n.element); return n.element + ' · ' + e.information_domain + ' · ' + e.quarter; }
    if (n.t === 'side') { var g = elOf(n.element)[n.kind]; return (n.kind === 'cohort' ? 'Cohort (angels)' : 'Legion (demons)') + ' · ' + n.element + ' · head ' + g.head; }
    if (n.t === 'line') return n.line;
    if (n.t === 'group') return (n.kind === 'cohort' ? 'Choir · ' : 'Rank · ') + groupLabel(n);
    if (n.t === 'office') return officeName(n.id) + ' · ' + n.id;
    if (n.t === 'agent') return agentInfo(n.tool, n.id).name;
    if (n.t === 'centre') return 'Centre · ' + D.org.centre.names + ' · ' + D.org.centre.id;
    if (n.t === 'seat') return n.domain + ' seat · ' + officeName(n.id) + ' · proposed';
    return '';
  }
  function countOf(n) {
    var ids = officesUnder(n);
    return ids ? ids.length : null;
  }
  function officesUnder(n) {
    if (n.t === 'agent' || n.t === 'office' || n.t === 'seat') return [n.id];
    if (n.t === 'root') return Object.keys(D.place);
    var out = [];
    function walk(x) { if (x.t === 'office') { out.push(x.id); return; } children(x).forEach(walk); }
    walk(n);
    return out;
  }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function pathTo(id) {
    var pl = D.place[id]; if (!pl) return null;
    var st = [{ t: 'root' }, { t: 'element', element: pl.element }, { t: 'side', element: pl.element, kind: pl.kind }];
    st.push({ t: 'line', element: pl.element, kind: pl.kind, line: pl.line });
    var ln = elOf(pl.element)[pl.kind].lines.filter(function (l) { return l.line === pl.line; })[0];
    var gi = -1;
    ln.groups.forEach(function (gr, i) { if (gr.offices.some(function (r) { return r.id === id; })) gi = i; });
    st.push({ t: 'group', element: pl.element, kind: pl.kind, line: pl.line, gi: gi });
    st.push({ t: 'office', id: id });
    return st;
  }
  function top() { return ui.stack.length ? ui.stack[ui.stack.length - 1] : { t: 'root' }; }

  // single click dives, never exits
  function dive(n) {
    if (!ui.stack.length) ui.stack = [{ t: 'root' }];
    if (n.t === 'office' || n.t === 'seat') {
      var p = pathTo(n.id);
      if (top().t === 'office' && top().id === n.id) { ui.stack = p.concat([{ t: 'agent', id: n.id, tool: currentAgent(n.id).tool_id }]); }
      else ui.stack = p;
    } else if (n.t === 'agent') {
      ui.stack = pathTo(n.id).concat([n]);
    } else {
      // ensure ancestors present
      var idx = -1;
      ui.stack.forEach(function (s, i) { if (same(s, n)) idx = i; });
      if (idx >= 0) { /* already here: stay (never exits) */ }
      else ui.stack.push(n);
    }
    ui.hover = null;
    render(); applyScene(true);
    cameraFor(n);
  }
  // double-click unwinds one step
  function cameraFor(n) {
    var w = parkWin();
    if (!w || !parkReady || ui.circuit) return;
    if (!n || n.t === 'root' || n.t === 'centre') { w.postMessage({ target: 'um-park', type: 'camera', to: 'home' }, '*'); return; }
    var el = n.element;
    if (!el && n.id) { var o = D.byId && D.byId[n.id]; el = o && o.element; }
    if (!el) return;
    w.postMessage({ target: 'um-park', type: 'camera', to: 'quarter', quarter: elOf(el).quarter }, '*');
  }
  function unwind() {
    if (ui.stack.length > 1) ui.stack.pop();
    else ui.stack = [];
    ui.hover = null;
    render(); applyScene(true);
    cameraFor(ui.stack.length ? top() : null);
  }
  function clearAll() { ui.stack = []; ui.hover = null; render(); applyScene(true); cameraFor(null); }

  function litSet() {
    var n = ui.hover || (ui.stack.length ? top() : null);
    if (!n || n.t === 'root') return null;
    var ids = officesUnder(n).slice();
    if (n.t === 'office' || n.t === 'agent' || n.t === 'seat') {
      var c = D.cp[n.id]; if (c && ids.indexOf(c) < 0) ids.push(c);
    }
    return ids;
  }

  // ---------- rendering ----------
  function shellHtml() {
    mount.innerHTML =
      '<div class="oc-wrap">' +
        '<div class="oc-stage">' +
          '<div class="oc-views">' +
            '<button type="button" class="oc-btn" data-view="quarters">Park · quarters</button>' +
            '<button type="button" class="oc-btn" data-view="original">Park · original</button>' +
            '<button type="button" class="oc-btn" data-view="wheels">Spiral &amp; wheels (v5)</button>' +
            '<button type="button" class="oc-btn" data-act="circuit">Cycle · 4 seats + centre</button>' +
          '</div>' +
          '<iframe id="ocPark" title="The Offices · Park" src="' + BASE + 'park/"></iframe>' +
          '<div id="ocWheels" hidden><p class="oc-note">Spiral &amp; wheels view: the v5 scene below, unchanged.</p></div>' +
          '<div id="ocCircuit" hidden></div>' +
        '</div>' +
        '<aside class="oc-panel" id="ocPanel" aria-label="Court panel">' +
          '<div class="oc-ctx" id="ocCtx"></div>' +
          '<div class="oc-body" id="ocBody"></div>' +
        '</aside>' +
      '</div>';
  }

  function ctxHtml() {
    var n = ui.hover || (ui.stack.length ? top() : { t: 'root' });
    var pinned = ui.stack.length ? top() : null;
    var mode = ui.hover ? 'Survol' : (pinned ? 'Carte épinglée' : 'Survol / Carte épinglée');
    var h = '<div class="oc-ctx-head"><span>Contexte · ' + esc(mode) + '</span><button type="button" class="oc-btn oc-clear" data-act="clear" title="Clear all">× Tout</button></div>';
    h += '<div class="oc-ctx-title">' + esc(label(n)) + '</div>';
    var crumbs = ui.stack.map(function (s) { return label(s); });
    h += '<div class="oc-crumbs">' + (crumbs.length ? esc(crumbs.join(' › ')) : 'Nothing pinned · hover to preview, click to dive, double-click to unwind one step') + '</div>';
    if (n.t === 'office' || n.t === 'agent' || n.t === 'seat') h += officeBrief(n.id);
    else {
      var ids = officesUnder(n) || [];
      if (n.t !== 'root') h += '<div class="oc-ctx-sub">' + ids.length + ' office' + (ids.length > 1 ? 's' : '') + ' lit in the scene</div>';
    }
    return h;
  }
  function officeBrief(id) {
    var o = D.byId[id], p = prop(id), pl = D.place[id];
    if (!o) return '';
    var cur = currentAgent(id);
    var cid = D.cp[id];
    var pq = pairOf(id);
    var seat = D.org.first_circuit_seats.filter(function (s) { return s.office === id; })[0];
    var h = '<div class="oc-ctx-sub">' + esc(pl ? (pl.element + ' · ' + pl.domain + ' · ' + (pl.kind === 'cohort' ? 'Cohort' : 'Legion') + ' · ' + pl.line + ' · ' + pl.group) : '') + '</div>';
    if (seat) h += '<div class="oc-ctx-sub oc-seat">◦ ' + esc(seat.domain) + ' seat of the first circuit · proposed, not active</div>';
    h += '<div class="oc-ctx-sub">Agent: <b>' + esc(agentInfo(cur.tool_id, id).name) + '</b> <span class="oc-tag">' + esc(cur.origin) + '</span>' + (cur.origin.indexOf('selected') === 0 ? ' <span class="oc-tag oc-warn">selected, not running</span>' : '') + '</div>';
    if (p && p.specific_task) h += '<div class="oc-ctx-sub">Task (proposed): ' + esc(store.taskWording[id] || p.specific_task) + '</div>';
    if (cid) h += '<div class="oc-ctx-sub">Facing opposite: ' + esc(officeName(cid)) + ' · ' + esc(cid) + '</div>';
    if (pq && pq.pair_question) h += '<div class="oc-ctx-sub">Pair question (proposed): ' + esc(pq.pair_question) + '</div>';
    return h;
  }

  function rowHtml(n, extra) {
    var c = n.t === 'centre' ? null : countOf(n);
    var col = n.element ? ELEM_CSS[n.element] : (n.id && D.place[n.id] ? ELEM_CSS[D.place[n.id].element] : '#cfd6d2');
    var seat = (n.t === 'office' || n.t === 'seat') && D.org.first_circuit_seats.some(function (s) { return s.office === n.id; });
    var txt = label(n);
    if (n.t === 'office') {
      var cur = currentAgent(n.id);
      txt = officeName(n.id) + ' · ' + agentInfo(cur.tool_id, n.id).name + (cur.origin.indexOf('selected') === 0 ? ' ✎' : '');
    }
    return '<button type="button" class="oc-row" style="--c:' + col + '" data-node="' + esc(JSON.stringify(n)) + '">' +
      '<span class="oc-row-t">' + esc(txt) + (seat && n.t === 'office' ? ' <span class="oc-seat">◦ seat · proposed</span>' : '') + '</span>' +
      (c != null && n.t !== 'office' && n.t !== 'seat' ? '<span class="oc-row-n">' + c + '</span>' : '') + (extra || '') + '</button>';
  }

  function bodyHtml() {
    var t = top();
    var h = '';
    // breadcrumb with retract at every level
    if (ui.stack.length) {
      h += '<div class="oc-path">' + ui.stack.map(function (s, i) {
        return '<button type="button" class="oc-btn oc-crumb" data-retract="' + i + '" title="Retract to this level">' + esc(label(s)) + ' <span aria-hidden="true">×</span></button>';
      }).join('') + '</div>';
    }
    if (ui.circuit && t.t === 'root') h += circuitListHtml();
    if (t.t === 'office') h += officeDetailHtml(t.id);
    else if (t.t === 'seat') h += officeDetailHtml(t.id);
    else if (t.t === 'agent') h += agentPanelHtml(t.id, t.tool);
    else {
      h += '<div class="oc-list">' + children(t).map(function (c) { return rowHtml(c); }).join('') + '</div>';
      if (t.t === 'root') h += effortHtml();
    }
    return h;
  }

  function render() {
    var ctx = $('#ocCtx'), body = $('#ocBody');
    if (!ctx) return;
    ctx.innerHTML = ctxHtml();
    // hover only changes lighting: keep the body DOM so rows are not detached under the pointer
    var sig = JSON.stringify([ui.stack, ui.circuit, store]);
    if (sig !== lastSig) { body.innerHTML = bodyHtml(); lastSig = sig; }
    var lit = litSet();
    mount.querySelectorAll('.oc-row').forEach(function (b) {
      var n = JSON.parse(b.getAttribute('data-node'));
      var ids = officesUnder(n) || [];
      var on = !lit || ids.some(function (i) { return lit.indexOf(i) >= 0; });
      b.classList.toggle('oc-dim', !on);
      var t = top();
      b.classList.toggle('oc-on', !!lit && on && (n.t === t.t || !!ui.hover));
    });
    mount.querySelectorAll('[data-view]').forEach(function (b) { b.classList.toggle('oc-active', !ui.circuit && b.getAttribute('data-view') === ui.view); });
    var cb = mount.querySelector('[data-act="circuit"]'); if (cb) { cb.classList.toggle('oc-active', !!ui.circuit); cb.setAttribute('aria-pressed', ui.circuit ? 'true' : 'false'); }
  }

  function qualsHtml(id) {
    var o = D.byId[id]; if (!o) return '';
    var q = [['Planet', o.planet || '[INCOMPLET]'], ['Zodiac', o.zodiac_sign], ['Principle', o.principle], ['Sephirah', o.sephirah], ['Metal', o.metal]];
    if (o.polarity === 'infernal' && o.legions != null) q.push(['Own legions (this demon\'s number, not the element legion)', o.legions]);
    if (o.polarity === 'infernal' && o.ranks) q.push(['Ranks', o.ranks.join(' / ')]);
    if (o.choir) q.push(['Choir', o.choir]);
    q.push(['Counterpart', officeName(D.cp[id]) + ' · ' + D.cp[id]]);
    return '<div class="oc-quals">' + q.filter(function (x) { return x[1] != null && x[1] !== ''; }).map(function (x) { return '<span><i>' + esc(x[0]) + '</i> ' + esc(x[1]) + '</span>'; }).join('') + '</div>';
  }

  function pairHtml(id) {
    var cid = D.cp[id]; if (!cid) return '';
    var pq = pairOf(id), k = pairKey(id);
    var mark = k ? store.sideMarks[k] : null;
    function side(x) {
      var p = prop(x), cur = currentAgent(x), pl = D.place[x];
      var s = p ? p.side : null;
      var favoured = mark && s === mark;
      return '<div class="oc-side' + (favoured ? ' oc-fav' : '') + '" data-node="' + esc(JSON.stringify({ t: 'office', id: x })) + '">' +
        '<div class="oc-side-h">' + esc(officeName(x)) + ' · ' + esc(pl ? (pl.kind === 'cohort' ? 'angel · cohort' : 'demon · legion') : '') + '</div>' +
        (p && p.side_pole ? '<div class="oc-pole">' + esc(p.side_pole) + '</div>' : '') +
        '<div class="oc-task">' + esc(p ? (store.taskWording[x] || p.specific_task || '') : '') + (p ? ' <span class="oc-tag">proposed</span>' : '') + '</div>' +
        '<div class="oc-ctx-sub">Agent: ' + esc(agentInfo(cur.tool_id, x).name) + ' <span class="oc-tag">' + esc(cur.origin) + '</span></div>' +
        (s ? '<button type="button" class="oc-btn" data-mark="' + esc(x) + '" data-side="' + (favoured ? 'open' : s) + '">' + (favoured ? 'Marked by you · unmark' : 'Mark this side') + '</button>' : '') +
        '</div>';
    }
    var a = prop(id) && prop(id).side === 'A' ? id : cid;
    var b = a === id ? cid : id;
    return '<section class="oc-sec"><h4>Two sides of one question <span class="oc-tag">proposed</span></h4>' +
      (pq && pq.pair_question ? '<p class="oc-q">' + esc(pq.pair_question) + '</p>' : '') +
      '<div class="oc-sides">' + side(a) + side(b) + '</div>' +
      '<p class="oc-note">No preference is shown by the system. Your mark: ' + (mark ? (mark === 'A' ? esc(officeName(a)) : esc(officeName(b))) : 'open') + '.</p></section>';
  }

  function officeDetailHtml(id) {
    var o = D.byId[id], p = prop(id);
    var h = '<section class="oc-sec"><h4>' + esc(officeName(id)) + ' · ' + esc(id) + '</h4>' + qualsHtml(id) + '</section>';
    h += agentPanelHtml(id, null, true);
    h += pairHtml(id);
    var ags = children({ t: 'office', id: id });
    h += '<section class="oc-sec"><h4>Agents documented for this crossing <span class="oc-tag">proposed list</span></h4><div class="oc-list">' + ags.map(function (n) { return rowHtml(n); }).join('') + '</div></section>';
    return h;
  }

  // agent panel: current · evaluate · replace · tweak
  function agentPanelHtml(id, tool, embedded) {
    var p = prop(id), o = D.byId[id];
    var cur = currentAgent(id);
    var shown = tool || cur.tool_id;
    var info = agentInfo(shown, id);
    var cid = D.cp[id];
    var pq = pairOf(id);
    var seat = D.org.first_circuit_seats.filter(function (s) { return s.office === id; })[0];
    var isCur = shown === cur.tool_id;
    var h = '<section class="oc-sec oc-agent" data-agent="' + esc(shown) + '">';
    h += '<h4>1 · Agent' + (isCur ? ' in place' : ' under review') + '</h4>';
    h += '<div class="oc-kv"><i>Agent</i><b>' + esc(info.name) + '</b> <span class="oc-muted">' + esc(shown) + '</span></div>';
    h += '<div class="oc-kv"><i>State</i>' + (isCur ? esc(cur.origin) : 'not chosen for this office') +
      (isCur && cur.origin.indexOf('selected') === 0 ? ' <span class="oc-tag oc-warn">selected, not running</span>' : ' <span class="oc-tag">not running</span>') + '</div>';
    h += '<div class="oc-kv"><i>Office</i>' + esc(officeName(id)) + ' · ' + esc(id) + (seat ? ' <span class="oc-seat">◦ ' + esc(seat.domain) + ' seat · proposed</span>' : '') + '</div>';
    if (p) {
      h += '<div class="oc-kv"><i>Task</i>' + esc(store.taskWording[id] || p.specific_task || '—') + ' <span class="oc-tag">proposed</span>' + (store.taskWording[id] ? ' <span class="oc-tag">your wording</span>' : '') + '</div>';
      h += '<div class="oc-kv"><i>Operation</i>' + esc(p.alchemical_operation || '—') + (p.cross_modal_bridge ? ' · ' + esc(p.cross_modal_bridge) : '') + '</div>';
      h += '<div class="oc-kv"><i>Side</i>' + esc(p.side_pole || '—') + '</div>';
    }
    if (cid) {
      var fc = currentAgent(cid);
      h += '<div class="oc-kv"><i>Facing opposite</i>' + esc(officeName(cid)) + ' · ' + esc(cid) + ' · ' + esc(agentInfo(fc.tool_id, cid).name) + '</div>';
    }
    if (pq && pq.pair_question) h += '<div class="oc-kv"><i>Pair question</i>' + esc(pq.pair_question) + ' <span class="oc-tag">proposed</span></div>';
    h += '</section>';

    // evaluate
    h += '<section class="oc-sec"><h4>2 · Evaluate</h4>';
    var documented = p ? (p.documented_agents_for_crossing || []).indexOf(shown) >= 0 : false;
    h += '<div class="oc-kv"><i>Documented for this crossing</i>' + (p ? (documented ? 'yes' : 'no') : 'no proposal loaded') + '</div>';
    if (p && p.primary && p.primary.tool_id === shown) h += '<div class="oc-kv"><i>Operation fit (proposed primary)</i>' + esc(p.primary_operation_fit || '—') + '</div>';
    else if (p && p.backup && p.backup.tool_id === shown) h += '<div class="oc-kv"><i>Operation fit (proposed backup)</i>' + esc(p.backup_operation_fit || '—') + '</div>';
    else h += '<div class="oc-kv"><i>Operation fit</i>not documented for this agent here</div>';
    if (p && p.primary && p.primary.tool_id === shown && p.reason) h += '<div class="oc-kv"><i>Reason (proposed)</i>' + esc(p.reason) + '</div>';
    h += '<div class="oc-kv"><i>Licence</i>' + esc(info.license || '—') + '</div>';
    if (p && p.primary && p.primary.tool_id === shown && p.licence_flag) h += '<div class="oc-kv oc-warn">⚠ Needs a licence decision: ' + esc(p.licence_flag) + '</div>';
    if (p && p.backup && p.backup.tool_id === shown && p.backup_licence_flag) h += '<div class="oc-kv oc-warn">⚠ Backup licence: ' + esc(p.backup_licence_flag) + '</div>';
    h += '<div class="oc-kv"><i>Status</i>' + esc(info.bench_status || (p && p.status) || '—') + '</div>';
    h += '<div class="oc-kv"><i>Operations</i>' + esc((info.operations || []).join(', ') || '—') + '</div>';
    h += '<div class="oc-kv"><i>Branches</i>in ' + esc((info.input_branches || []).join(', ') || '—') + ' · out ' + esc((info.output_branches || []).join(', ') || '—') + '</div>';
    if (info.summary) h += '<div class="oc-kv"><i>Catalog</i>' + esc(info.summary) + '</div>';
    h += '<div class="oc-kv"><i>Test results</i>' + esc(testResult(id, shown)) + '</div>';
    h += '</section>';

    // replace
    var rep = store.replacements[id];
    var cands = p ? (p.documented_agents_for_crossing || []) : [];
    h += '<section class="oc-sec"><h4>3 · Replace <span class="oc-tag">a choice is selected, not running</span></h4>';
    h += '<div class="oc-cands">';
    cands.forEach(function (t) {
      var ci = agentInfo(t, id);
      var tags = [];
      if (p.primary && p.primary.tool_id === t) tags.push('proposed primary');
      if (p.backup && p.backup.tool_id === t) tags.push('proposed backup');
      if (t === cur.tool_id) tags.push('current');
      var fc2 = cid ? currentAgent(cid).tool_id : null;
      h += '<div class="oc-cand' + (t === cur.tool_id ? ' oc-cur' : '') + (t === shown ? ' oc-shown' : '') + '" data-node="' + esc(JSON.stringify({ t: 'agent', id: id, tool: t })) + '">' +
        '<div><b>' + esc(ci.name) + '</b> <span class="oc-muted">' + esc(t) + '</span></div>' +
        '<div class="oc-muted">' + esc(ci.license || '') + ' · ' + esc(ci.bench_status || '') + '</div>' +
        (tags.length ? '<div class="oc-tag">' + esc(tags.join(' · ')) + '</div>' : '') +
        (fc2 && fc2 === t ? '<div class="oc-warn">⚠ same agent as the facing seat</div>' : '') +
        (t !== cur.tool_id ? '<button type="button" class="oc-btn" data-choose="' + esc(t) + '" data-office="' + esc(id) + '">Choose</button>' : '') +
        '</div>';
    });
    h += '</div>';
    if (cid && currentAgent(cid).tool_id === cur.tool_id) h += '<p class="oc-warn">⚠ The current agent is the same as the facing seat\'s agent (' + esc(officeName(cid)) + ').</p>';
    h += '<div class="oc-actions"><button type="button" class="oc-btn" data-undo="' + esc(id) + '"' + (rep && rep.undo && rep.undo.length ? '' : ' disabled') + '>Undo</button>' +
      '<button type="button" class="oc-btn" data-restore="' + esc(id) + '">Restore the proposed</button>' +
      '<button type="button" class="oc-btn" data-act="export">Export choices (JSON)</button></div>';
    h += '</section>';

    // tweak
    h += '<section class="oc-sec"><h4>4 · Tweak</h4>';
    if (p && p.backup) {
      h += '<label class="oc-kv"><input type="checkbox" data-backup="' + esc(id) + '"' + (store.backupUse[id] ? ' checked' : '') + (rep && rep.tool_id ? ' disabled' : '') + '> Use the proposed backup: ' + esc(p.backup.tool_name || p.backup.tool_id) + (rep && rep.tool_id ? ' <span class="oc-muted">(a replacement is chosen; restore or undo first)</span>' : '') + '</label>';
    }
    h += '<label class="oc-kv oc-word">Task wording <input type="text" data-wording="' + esc(id) + '" value="' + esc(store.taskWording[id] || '') + '" placeholder="' + esc(p ? p.specific_task || '' : '') + '"></label>';
    var k = pairKey(id);
    var mk = k ? store.sideMarks[k] : null;
    h += '<div class="oc-kv">Your side mark for this pair: ' + (mk ? esc(mk === 'A' ? 'angel side' : 'demon side') : 'open') +
      ' <button type="button" class="oc-btn" data-mark="' + esc(id) + '" data-side="A">Angel side</button>' +
      ' <button type="button" class="oc-btn" data-mark="' + esc(id) + '" data-side="B">Demon side</button>' +
      ' <button type="button" class="oc-btn" data-mark="' + esc(id) + '" data-side="open">Leave open</button></div>';
    var pl = D.place[id];
    if (pl) {
      var sh = effortShares();
      h += '<div class="oc-kv">Effort · ' + esc(pl.domain) + ': ' + OPS.map(function (op) {
        return op + ' <input type="range" min="0" max="100" step="1" class="oc-eff" data-domain="' + esc(pl.domain) + '" data-op="' + op + '" value="' + Math.round(sh[pl.domain][op]) + '"> ' + Math.round(sh[pl.domain][op]) + '%';
      }).join(' · ') + ' <span class="oc-muted">(shares of the 12 cells, total 100%)</span></div>';
    }
    h += '<p class="oc-note">Only settings that exist are shown. The catalog documents no tool parameters for these agents.</p>';
    h += '</section>';
    return h;
  }

  function testResult(id, tool) {
    // real results only if a bench file documents them; none is loaded here
    return 'not tested';
  }

  function effortHtml() {
    var sh = effortShares(), c = effortCounts();
    var h = '<section class="oc-sec oc-effort"><h4>Effort · choice of share, not agents at work</h4><table><tr><th></th>' + OPS.map(function (o) { return '<th>' + o + '</th>'; }).join('') + '<th>Conserver</th></tr>';
    DOMAINS.forEach(function (d) {
      h += '<tr><th style="color:' + ELEM_CSS[ELEM_OF_DOMAIN[d]] + '">' + d + '</th>' + OPS.map(function (op) {
        return '<td><input type="range" min="0" max="100" step="1" class="oc-eff" data-domain="' + d + '" data-op="' + op + '" value="' + Math.round(sh[d][op]) + '" aria-label="Effort ' + d + ' ' + op + '"><span class="oc-pct">' + Math.round(sh[d][op]) + '%</span><span class="oc-muted">' + c[d][op] + ' agents</span></td>';
      }).join('') + '<td class="oc-muted">' + c[d].conserver + ' agents</td></tr>';
    });
    var tot = 0; DOMAINS.forEach(function (d) { OPS.forEach(function (op) { tot += sh[d][op]; }); });
    h += '</table><p class="oc-note">Shares add up to ' + tot.toFixed(0) + '%. Conserver stays its own operation, outside the three. Counts are the agents that exist in the catalog. Nothing is woken.</p></section>';
    return h;
  }

  function circuitListHtml() {
    var h = '<section class="oc-sec"><h4>Cycle · first circuit <span class="oc-tag">proposed</span></h4><div class="oc-list">';
    h += '<button type="button" class="oc-row" data-node="' + esc(JSON.stringify({ t: 'centre' })) + '"><span class="oc-row-t">Centre · ' + esc(D.org.centre.names) + '</span></button>';
    D.org.first_circuit_seats.forEach(function (s) { h += rowHtml({ t: 'seat', id: s.office, domain: s.domain }); });
    h += '</div></section>';
    return h;
  }
  function circuitHtml() {
    var seats = D.org.first_circuit_seats;
    var pos = { Text: [50, 8], Numbers: [88, 50], Images: [50, 88], Sounds: [12, 50] };
    // place by quarter: Air East right, Earth North top, Fire South bottom, Water West left
    var qpos = { East: [86, 50], North: [50, 10], South: [50, 88], West: [14, 50] };
    var h = '<svg viewBox="0 0 100 100" class="oc-circuit-svg" role="img" aria-label="Cycle of four seats and the centre">';
    seats.forEach(function (s) {
      var e = D.place[s.office]; var p = qpos[e.quarter];
      h += '<line x1="50" y1="50" x2="' + p[0] + '" y2="' + p[1] + '" stroke="' + ELEM_CSS[e.element] + '" stroke-opacity="0.45" stroke-width="0.4"/>';
    });
    h += '<g class="oc-cnode" data-node="' + esc(JSON.stringify({ t: 'centre' })) + '"><circle cx="50" cy="50" r="9" fill="#0b0e0d" stroke="#e8e2cf" stroke-width="0.5"/><text x="50" y="49" text-anchor="middle" class="oc-ct">Esmeralda / ESTHER</text><text x="50" y="53" text-anchor="middle" class="oc-ct oc-muted2">E0 · centre</text></g>';
    seats.forEach(function (s) {
      var e = D.place[s.office]; var p = qpos[e.quarter];
      var cur = currentAgent(s.office);
      h += '<g class="oc-cnode" data-office="' + s.office + '" data-node="' + esc(JSON.stringify({ t: 'seat', id: s.office, domain: s.domain })) + '">' +
        '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" fill="#0b0e0d" stroke="' + ELEM_CSS[e.element] + '" stroke-width="0.6"/>' +
        '<text x="' + p[0] + '" y="' + (p[1] - 1.5) + '" text-anchor="middle" class="oc-ct" fill="' + ELEM_CSS[e.element] + '">' + esc(s.domain) + ' · ' + esc(e.element) + '</text>' +
        '<text x="' + p[0] + '" y="' + (p[1] + 1.8) + '" text-anchor="middle" class="oc-ct">' + esc(officeName(s.office)) + '</text>' +
        '<text x="' + p[0] + '" y="' + (p[1] + 4.8) + '" text-anchor="middle" class="oc-ct oc-muted2">' + esc(agentInfo(cur.tool_id, s.office).name).slice(0, 22) + (cur.origin.indexOf('selected') === 0 ? ' ✎' : '') + '</text></g>';
    });
    h += '</svg><p class="oc-note">Seats proposed, not active. Click a seat to open its office and agent; double-click unwinds one step.</p>';
    return h;
  }

  // ---------- choices ----------
  function choose(id, tool) {
    var r = store.replacements[id] || { tool_id: null, undo: [] };
    r.undo.push(r.tool_id || null);
    r.tool_id = tool;
    store.replacements[id] = r;
    delete store.backupUse[id];
    save(); render(); applyScene();
  }
  function undo(id) {
    var r = store.replacements[id];
    if (!r || !r.undo.length) return;
    r.tool_id = r.undo.pop();
    if (!r.tool_id && !r.undo.length) delete store.replacements[id];
    save(); render(); applyScene();
  }
  function restore(id) {
    var r = store.replacements[id];
    if (r) { r.undo.push(r.tool_id || null); r.tool_id = null; }
    delete store.backupUse[id];
    save(); render(); applyScene();
  }
  function exportPlan() {
    var offices = {};
    Object.keys(D.place).forEach(function (id) {
      var cur = currentAgent(id);
      var p = prop(id);
      offices[id] = {
        agent: cur.tool_id, state: cur.origin.indexOf('selected') === 0 || cur.origin.indexOf('backup') === 0 ? 'selected, not running' : cur.origin,
        proposed_primary: p && p.primary ? p.primary.tool_id : null,
        proposed_backup: p && p.backup ? p.backup.tool_id : null,
        use_backup: !!store.backupUse[id],
        task_wording: store.taskWording[id] || null
      };
    });
    var marks = {};
    Object.keys(store.sideMarks).forEach(function (k) { marks[k] = store.sideMarks[k]; });
    return {
      schema: 'um.offices.court.choices.v1',
      note: 'Choices made in the Court panel. A chosen agent is selected, not running. Nothing is activated.',
      proposal_sha256: 'c69e5981626289bf71f5aef5bd7e5a67f93955b941f9c2ae76d795013f022d97',
      effort_shares_percent: effortShares(),
      side_marks: marks,
      offices: offices
    };
  }
  window.UM_COURT_EXPORT = exportPlan;
  function download() {
    var blob = new Blob([JSON.stringify(exportPlan(), null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'offices-court-choices.json';
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- scene sync ----------
  var frame = null, parkReady = false;
  function parkWin() { try { return frame && frame.contentWindow; } catch (e) { return null; } }
  function applyScene(move) {
    var w = parkWin();
    var lit = litSet();
    if (w && parkReady) {
      w.postMessage({ target: 'um-park', type: 'light', ids: lit }, '*');
      var t = top();
      if (move && ui.stack.length && (t.t === 'office' || t.t === 'agent' || t.t === 'seat')) {
        var c = D.cp[t.id];
        w.postMessage({ target: 'um-park', type: 'links', ids: c ? [t.id, c] : [t.id] }, '*');
      } else w.postMessage({ target: 'um-park', type: 'links', ids: [] }, '*');
      var agents = {};
      Object.keys(D.place).forEach(function (id) {
        var cur = currentAgent(id);
        if (cur.origin.indexOf('selected') === 0) agents[id] = agentInfo(cur.tool_id, id).name;
      });
      w.postMessage({ target: 'um-park', type: 'chosen', agents: agents, effort: effortShares() }, '*');
    }
    var cc = $('#ocCircuit');
    if (cc && ui.circuit) {
      var cs = JSON.stringify([store, ui.stack, ui.hover]);
      if (cs !== lastCircuit) { cc.innerHTML = circuitHtml(); lastCircuit = cs; paintCircuit(); }
      else paintCircuit();
    }
  }
  window.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.source !== 'um-park') return;
    if (frame && e.source !== frame.contentWindow) return;
    if (d.type === 'ready') { parkReady = true; applyScene(); return; }
    if (d.type === 'hover') {
      ui.hover = d.id ? { t: 'office', id: d.id } : null;
      render(); applyScene();
    } else if (d.type === 'click') {
      if (d.id) dive({ t: 'office', id: d.id });
    } else if (d.type === 'dblclick') unwind();
  });

  // ---------- events ----------
  var clickTimer = null;
  function bind() {
    mount.addEventListener('pointerover', function (e) {
      var b = e.target.closest('[data-node]');
      if (!b || !mount.contains(b)) return;
      var n = JSON.parse(b.getAttribute('data-node'));
      if (n.t === 'seat') n = { t: 'office', id: n.id };
      ui.hover = n; render(); applyScene();
    });
    mount.addEventListener('pointerout', function (e) {
      var b = e.target.closest('[data-node]');
      if (!b) return;
      if (e.relatedTarget && b.contains(e.relatedTarget)) return;
      ui.hover = null; render(); applyScene();
    });
    mount.addEventListener('click', function (e) {
      var t = e.target;
      var act = t.closest('[data-act]');
      if (act) {
        var a = act.getAttribute('data-act');
        if (a === 'clear') clearAll();
        if (a === 'export') download();
        if (a === 'circuit') { ui.circuit = !ui.circuit; showView(ui.circuit ? 'circuit' : ui.view); }
        return;
      }
      var vb = t.closest('[data-view]');
      if (vb) { ui.circuit = false; showView(vb.getAttribute('data-view')); return; }
      var rt = t.closest('[data-retract]');
      if (rt) { var i = +rt.getAttribute('data-retract'); ui.stack = i === 0 ? [] : ui.stack.slice(0, i); render(); applyScene(true); return; }
      var ch = t.closest('[data-choose]');
      if (ch) { choose(ch.getAttribute('data-office'), ch.getAttribute('data-choose')); return; }
      var un = t.closest('[data-undo]');
      if (un) { undo(un.getAttribute('data-undo')); return; }
      var rs = t.closest('[data-restore]');
      if (rs) { restore(rs.getAttribute('data-restore')); return; }
      var mk = t.closest('[data-mark]');
      if (mk) { window.markSide(mk.getAttribute('data-mark'), mk.getAttribute('data-side')); return; }
      if (t.closest('input, label, select, textarea')) return;
      var b = t.closest('[data-node]');
      if (!b) return;
      if (e.detail > 1) return;
      var n = JSON.parse(b.getAttribute('data-node'));
      if (clickTimer) clearTimeout(clickTimer);
      clickTimer = setTimeout(function () { clickTimer = null; dive(n); }, 230);
    });
    mount.addEventListener('dblclick', function (e) {
      if (e.target.closest('input, textarea')) return;
      e.preventDefault();
      if (clickTimer) { clearTimeout(clickTimer); clickTimer = null; }
      unwind();
    });
    mount.addEventListener('change', function (e) {
      var t = e.target;
      if (t.classList.contains('oc-eff')) { window.setEffort(t.getAttribute('data-domain'), t.getAttribute('data-op'), t.value); return; }
      if (t.hasAttribute('data-backup')) {
        var id = t.getAttribute('data-backup');
        if (t.checked) store.backupUse[id] = true; else delete store.backupUse[id];
        save(); render(); applyScene(); return;
      }
      if (t.hasAttribute('data-wording')) {
        var wid = t.getAttribute('data-wording');
        if (t.value.trim()) store.taskWording[wid] = t.value.trim(); else delete store.taskWording[wid];
        save(); render(); applyScene();
      }
    });
  }
  function showView(v) {
    var ifr = $('#ocPark'), wh = $('#ocWheels'), cc = $('#ocCircuit'), merge = document.getElementById('officesMerge');
    if (v !== 'circuit') ui.view = v;
    var circuit = v === 'circuit';
    cc.hidden = true; // the cycle is shown inside the Park scene itself
    ifr.hidden = v === 'wheels';
    if (parkWin() && parkReady) parkWin().postMessage({ target: 'um-park', type: 'cycle', on: circuit }, '*');
    wh.hidden = v !== 'wheels';
    if (merge) merge.style.display = v === 'wheels' ? '' : 'none';
    if ((v === 'quarters' || v === 'original') && parkWin() && parkReady) parkWin().postMessage({ target: 'um-park', type: 'view', view: v }, '*');
    if (circuit) cc.innerHTML = circuitHtml();
    render();
  }

  function start() {
    Promise.all([
      fetch(BASE + 'bench/operational_model_v1.json').then(function (r) { return r.json(); }),
      fetch(BASE + 'bench/offices-organization.json').then(function (r) { return r.json(); }),
      fetch(BASE + 'catalog.json').then(function (r) { return r.json(); }),
      fetch(BASE + 'bench/offices-candidates-proposal.json').then(function (r) { return r.json(); }).catch(function () { return null; })
    ]).then(function (res) {
      D.model = res[0]; D.org = res[1]; D.catalog = res[2]; D.proposal = res[3];
      index();
      shellHtml();
      frame = $('#ocPark');
      bind();
      showView('quarters');
      window.UM_COURT = { state: function () { return { stack: ui.stack, hover: ui.hover, store: store, view: ui.view, circuit: ui.circuit }; }, dive: dive, unwind: unwind, clearAll: clearAll, choose: choose, undo: undo, restore: restore, counts: effortCounts, lit: litSet, D: D };
    }).catch(function (err) { mount.innerHTML = '<p>Court data could not be loaded: ' + esc(err && err.message) + '</p>'; });
  }
  start();
})();
