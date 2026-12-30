/* YB-216: interaction layer of the transposed Park (quarters layout).
   Picking by projection of the office bodies; hover / single click / double click reported to the Court panel
   (parent window). Lighting: related bodies at full colour, the rest dimmed to ~5%, nothing hidden. */
(function () {
  var S = null, cv = null;
  // the Court's panel is the detail: the original slide-over drawer would cover the scene after a click
  (function () { var st = document.createElement('style'); st.textContent = 'html[data-park-org="quarters"] div.fixed.inset-0.z-50{display:none!important}'; document.head.appendChild(st); })();
  var chosen = {}, effort = null, chosenBox = null;
  function posOf(id) {
    var m = null;
    S.ctx.Ap.forEach(function (x) { if (S.markers[x.key] === id) m = x; });
    return m;
  }
  function drawChosen() {
    var stage = document.querySelector('.park-stage'); if (!stage) return;
    if (!chosenBox) { chosenBox = document.createElement('div'); chosenBox.id = 'poChosen'; chosenBox.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:4;overflow:hidden'; stage.appendChild(chosenBox); }
    chosenBox.innerHTML = '';
    Object.keys(chosen).forEach(function (id) {
      var d = document.createElement('div');
      d.className = 'po-chosen'; d.setAttribute('data-office', id);
      d.style.cssText = 'position:absolute;transform:translate(-50%,-120%);font:500 9px Outfit,sans-serif;letter-spacing:.08em;color:#ffe9b0;background:rgba(7,9,8,.75);border:1px solid rgba(217,180,104,.6);border-radius:4px;padding:1px 4px;white-space:nowrap';
      d.textContent = '✎ ' + chosen[id] + ' · selected, not running';
      chosenBox.appendChild(d);
    });
  }
  function placeChosen() {
    if (!chosenBox || !cv) return;
    var V = S.ctx.three.Vector3, r = cv.getBoundingClientRect(), sr = chosenBox.parentElement.getBoundingClientRect();
    Array.prototype.forEach.call(chosenBox.children, function (d) {
      var m = posOf(d.getAttribute('data-office')); if (!m) return;
      var v = new V(m.x, m.y + 0.3, m.z).project(S.ctx.camera);
      d.style.left = (r.left - sr.left + (v.x + 1) / 2 * r.width) + 'px';
      d.style.top = (r.top - sr.top + (1 - v.y) / 2 * r.height) + 'px';
      d.style.display = v.z > 1 ? 'none' : '';
    });
    requestAnimationFrame(placeChosen);
  }
  requestAnimationFrame(function loop() { placeChosen(); });
  // effort: more share = more present (brightness up to +35%, size up to +30%); less = dimmer, never hidden (floor 55%)
  var baseScale = [];
  function applyEffort() {
    var c = S.ctx, M = c.three.Matrix4 || null;
    if (!effort) return;
  }
  var hoverId = null, down = null, clickT = null;
  var lit = { ids: null, links: [] };
  function post(msg) { try { (window.parent !== window ? window.parent : window).postMessage(Object.assign({ source: 'um-park' }, msg), '*'); } catch (e) {} }
  function idOfMarker(m) { return S.markers[m.key]; }

  function projected() {
    var c = S.ctx, V = c.three.Vector3, r = cv.getBoundingClientRect();
    c.scene.updateMatrixWorld(true);
    var out = [];
    c.Xe.forEach(function (X) {
      X.list.forEach(function (m, i) {
        var id = S.markers[m.key]; if (!id) return;
        var v = new V(m.x, m.y + 0.1, m.z).project(c.camera);
        if (v.z > 1) return;
        out.push({ id: id, x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, z: v.z });
      });
    });
    return out;
  }
  function pick(ev) {
    var best = null, bd = 16;
    projected().forEach(function (p) {
      var d = Math.hypot(p.x - ev.clientX, p.y - ev.clientY);
      if (d < bd - 0.01 || (Math.abs(d - bd) <= 0.01 && best && p.z < best.z)) { bd = d; best = p; }
    });
    return best ? best.id : null;
  }

  // base colours
  var wrapped = false;
  var baseCol = [];
  function captureBase() {
    var c = S.ctx; baseCol = [];
    c.Xe.forEach(function (X) {
      var arr = X.body.instanceColor ? X.body.instanceColor.array : null;
      baseCol.push(arr ? arr.slice(0) : null);
    });
  }

  // Dimming acts on what is rendered: the original loop rewrites every instance colour each frame,
  // so the factor is applied inside setColorAt of bodies, their edge lines and the seal/triad marks.
  var factorOf = {};   // office id -> factor
  var decor = [];      // decorative lines/meshes of the Park: {o, opacity, color}
  function fFor(id) { return (id && factorOf[id] != null) ? factorOf[id] : (litActive ? DIM : 1); }
  var litActive = false;
  var DIM = 0.05;
  function wrapMesh(mesh, idAt) {
    if (!mesh || mesh.__poWrapped) return;
    mesh.__poWrapped = true;
    var orig = mesh.setColorAt;
    var tmp = null;
    mesh.setColorAt = function (i, col) {
      var f = idAt(i);
      if (f !== 1) {
        if (!tmp) tmp = col.clone();
        tmp.copy(col); tmp.r *= f; tmp.g *= f; tmp.b *= f;
        return orig.call(this, i, tmp);
      }
      return orig.call(this, i, col);
    };
  }
  function markIds(M) {
    // map each mark instance to the nearest office/figure marker by position
    var a = M.instanceMatrix.array, ids = [];
    var all = [];
    S.ctx.Xe.forEach(function (X) { X.list.forEach(function (m) { all.push(m); }); });
    for (var i = 0; i < M.count; i++) {
      var x = a[i * 16 + 12], y = a[i * 16 + 13], z = a[i * 16 + 14], best = null, bd = 1e9;
      all.forEach(function (m) { var d = Math.hypot(m.x - x, m.y - y, m.z - z); if (d < bd) { bd = d; best = m; } });
      ids.push(best && bd < 0.6 ? (S.markers[best.key] || null) : null);
    }
    return ids;
  }
  function installWrappers() {
    var c = S.ctx;
    c.Xe.forEach(function (X) {
      var ids = X.list.map(function (m) { return S.markers[m.key] || null; });
      wrapMesh(X.body, function (i) { return fFor(ids[i]); });
      X.lines.forEach(function (L) { wrapMesh(L, function (i) { return fFor(ids[i]); }); });
    });
    c.marks.forEach(function (M) {
      var ids = markIds(M);
      M.__poIds = ids;
      wrapMesh(M, function (i) { return ids[i] ? fFor(ids[i]) : (litActive ? DIM : 1); });
    });
    // decorative line work: everything drawn as lines outside the office instances and the organization group
    var own = new Set();
    c.Xe.forEach(function (X) { own.add(X.body); X.lines.forEach(function (L) { own.add(L); }); });
    c.marks.forEach(function (M) { own.add(M); });
    c.scene.traverse(function (o) {
      if (own.has(o) || !o.material || Array.isArray(o.material)) return;
      if (o.parent && o.parent.name === 'park-organization') return;
      if (o.name === 'park-organization') return;
      var isLine = o.isLine || o.isLineSegments || o.isLineLoop || o.type === 'Line2' || o.isMesh;
      if (!isLine) return;
      if (o.isMesh && o.isInstancedMesh && o.material.opacity === 0) return;
      decor.push({ o: o, opacity: o.material.opacity, transparent: o.material.transparent });
    });
  }
  function applyDecor() {
    decor.forEach(function (d) {
      var m = d.o.material;
      if (litActive) { if (!m.transparent) { m.transparent = true; m.needsUpdate = true; } m.opacity = d.opacity * (d.o.isLine || d.o.isLineSegments ? 0.10 : 0.16); }
      else { m.opacity = d.opacity; if (m.transparent !== d.transparent) { m.transparent = d.transparent; m.needsUpdate = true; } }
    });
  }
  function paint() {
    var c = S.ctx;
    var on = lit.ids;
    c.Xe.forEach(function (X, xi) {
      if (!X.body.instanceColor) return;
      var arr = X.body.instanceColor.array;
      X.list.forEach(function (m, i) {
        var id = S.markers[m.key];
        var b = baseCol[xi];
        var f = 1;
        if (on) f = (id && on[id]) ? 1 : 0.05;
        for (var k = 0; k < 3; k++) arr[i * 3 + k] = (b ? b[i * 3 + k] : arr[i * 3 + k]) * f;
      });
      X.body.instanceColor.needsUpdate = true;
      X.lines.forEach(function (L) {
        if (!L.instanceColor) return;
        var la = L.instanceColor.array;
        X.list.forEach(function (m, i) {
          var id = S.markers[m.key];
          var b = baseCol[xi];
          var f = on ? ((id && on[id]) ? 1 : 0.05) : 1;
          for (var k = 0; k < 3; k++) la[i * 3 + k] = (b ? b[i * 3 + k] : la[i * 3 + k]) * f;
        });
        L.instanceColor.needsUpdate = true;
      });
    });
    // marks (sigils / triads) follow their office
    c.marks.forEach(function (M) {
      if (!M.instanceColor) return;
    });
    if (S.highlight) {
      var ids = on ? Object.keys(on) : [];
      S.highlight(ids);
    }
  }
  window.UM_PARK_LIGHT = function (ids) {
    if (!S) return;
    if (!ids || !ids.length) lit.ids = null;
    else { lit.ids = {}; ids.forEach(function (i) { lit.ids[i] = 1; }); }
    if (!baseCol.length) captureBase();
    litActive = !!lit.ids;
    factorOf = {};
    if (lit.ids) Object.keys(lit.ids).forEach(function (i) { factorOf[i] = 1; });
    if (window.UM_PARK_CYCLE_FACTORS) { var cf = window.UM_PARK_CYCLE_FACTORS(); if (cf) { litActive = true; factorOf = cf; } }
    if (!wrapped) { installWrappers(); wrapped = true; }
    paint();
    paintMarks();
    applyDecor();
  };

  function bind() {
    cv = S.ctx.renderer.domElement;
    cv.addEventListener('pointermove', function (e) {
      var id = pick(e);
      if (id !== hoverId) { hoverId = id; cv.style.cursor = id ? 'pointer' : ''; post({ type: 'hover', id: id }); }
    });
    cv.addEventListener('pointerleave', function () { if (hoverId) { hoverId = null; post({ type: 'hover', id: null }); } });
    cv.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; });
    cv.addEventListener('click', function (e) {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) return;
      if (e.detail > 1) return;
      var id = pick(e);
      if (clickT) clearTimeout(clickT);
      clickT = setTimeout(function () { clickT = null; if (id) post({ type: 'click', id: id }); }, 230);
    });
    // a single click can open the original seal plaque over the canvas; a double-click anywhere in the stage still unwinds
    document.addEventListener('dblclick', function (e) {
      if (e.target === cv) return;
      if (e.target.closest && e.target.closest('#poHudToggle')) return;
      e.preventDefault(); e.stopPropagation();
      if (clickT) { clearTimeout(clickT); clickT = null; }
      post({ type: 'dblclick' });
    }, true);
    cv.addEventListener('dblclick', function (e) {
      e.preventDefault(); e.stopPropagation();
      if (clickT) { clearTimeout(clickT); clickT = null; }
      post({ type: 'dblclick' });
    }, true);
    window.addEventListener('message', function (e) {
      var d = e.data || {};
      if (d.target !== 'um-park') return;
      if (d.type === 'light') window.UM_PARK_LIGHT(d.ids);
      if (d.type === 'view') setView(d.view);
      if (d.type === 'links' && S.highlight) S.highlight(d.ids || []);
      if (d.type === 'chosen') { chosen = d.agents || {}; effort = d.effort || null; drawChosen(); applyEffort(); }
    });
    post({ type: 'ready' });
  }
  function setView(v) {
    // v: 'quarters' | 'original' — reload with layout param keeps the original placement available
    var u = new URL(location.href);
    if (v === 'original') u.searchParams.set('layout', 'original'); else u.searchParams.delete('layout');
    if (u.href !== location.href) location.href = u.href;
  }
  function paintMarks() {
    var c = S.ctx;
    c.marks.forEach(function (M) {
      if (!M.__poIds) return;
      if (!M.__poBase) {
        M.__poBase = [];
        for (var i = 0; i < M.count; i++) {
          if (M.instanceColor) M.__poBase.push([M.instanceColor.array[i * 3], M.instanceColor.array[i * 3 + 1], M.instanceColor.array[i * 3 + 2]]);
          else M.__poBase.push([1, 1, 1]);
        }
      }
      var col = new c.three.Color();
      for (var j = 0; j < M.count; j++) {
        var id = M.__poIds[j];
        var f = id ? fFor(id) : (litActive ? DIM : 1);
        var b = M.__poBase[j];
        if (!M.instanceColor) { col.setRGB(1, 1, 1); M.setColorAt(j, col); }
        M.instanceColor.array[j * 3] = b[0] * f; M.instanceColor.array[j * 3 + 1] = b[1] * f; M.instanceColor.array[j * 3 + 2] = b[2] * f;
      }
      if (M.instanceColor) M.instanceColor.needsUpdate = true;
    });
  }
  function wait() {
    S = window.UM_PARK_ORG;
    if (!S || !S.ready || !S.ctx) { setTimeout(wait, 150); return; }
    if (S.layout === 'original') { /* still interactive */ }
    setTimeout(function () { captureBase(); bind(); }, 400);
  }
  wait();
})();
