/* YB-216: quarter labels, governors at the head, centre (E0), proposed seats and counterpart links
   inside the transposed Park scene. Adds objects; the original geometry, materials and labels are kept.
   Only active in the quarters layout. */
(function () {
  var ELEM_CSS = { Air: '#d9b468', Earth: '#6cb8a6', Fire: '#c88463', Water: '#9b88c9' };
  var style = document.createElement('style');
  style.textContent =
    '.po-quarter,.po-centre,.po-seat,.po-side{width:max-content}' +
    '.po-quarter{font-family:var(--font-display,"Cormorant Garamond",Georgia,serif);text-align:center;pointer-events:none;white-space:nowrap;text-shadow:0 1px 3px #000,0 0 10px #000;line-height:1.15}' +
    '.po-quarter b{display:block;font-weight:600;font-size:1.15rem;letter-spacing:.18em;text-transform:uppercase}' +
    '.po-quarter span{display:block;font-size:.66rem;letter-spacing:.14em;text-transform:uppercase;color:#efe6d4}' +
    '.po-quarter i{display:block;font-style:normal;font-size:.6rem;letter-spacing:.1em;color:#cfc4ae}' +
    '.po-centre{font-family:var(--font-display,"Cormorant Garamond",Georgia,serif);text-align:center;pointer-events:none;white-space:nowrap;text-shadow:0 1px 3px #000,0 0 8px #000;color:#f3ecdf;line-height:1.2}' +
    '.po-centre b{display:block;font-weight:600;font-size:.8rem;letter-spacing:.08em}' +
    '.po-centre span{display:block;font-size:.58rem;letter-spacing:.12em;text-transform:uppercase;color:#d9cdb6}' +
    '.po-seat{font-family:var(--font-sans,Outfit,sans-serif);font-size:.56rem;letter-spacing:.12em;text-transform:uppercase;color:#f6efdc;pointer-events:none;white-space:nowrap;opacity:.8;text-shadow:0 1px 2px #000}' +
    '.po-side{font-family:var(--font-sans,Outfit,sans-serif);font-size:.58rem;letter-spacing:.14em;text-transform:uppercase;pointer-events:none;white-space:nowrap;text-shadow:0 1px 2px #000;color:#e9e0cf}';
  document.head.appendChild(style);

  function labelObj(proto, cls, html, pos) {
    var el = document.createElement('div');
    el.className = cls; el.innerHTML = html;
    var o = proto.clone(); o.element = el; o.position.set(pos[0], pos[1], pos[2]); o.visible = true;
    return o;
  }

  window.UM_PARK_DECORATE = function (S) {
    var c = S.ctx, V = c.three.Vector3;
    var proto = null, lineProto = null;
    c.scene.traverse(function (o) {
      if (!proto && o.isCSS2DObject && o.element.classList.contains('park-field-label')) proto = o;
      if (!lineProto && o.type === 'Line' && o.geometry && o.geometry.attributes.position && o.geometry.attributes.position.count === 2) lineProto = o;
    });
    if (!proto) return;
    var overlays = [];
    var group = new c.three.Group(); group.name = 'park-organization'; c.scene.add(group);
    S.decor = group; window.UM_PARK_OVERLAYS = overlays;

    // move the four original domain labels onto the quarter of their element (organized layout only)
    var DOM_ELEM = { Letters: 'Air', Numbers: 'Earth', Images: 'Fire', Sounds: 'Water' };
    var QTH = { North: 0, East: Math.PI / 2, South: Math.PI, West: -Math.PI / 2 };
    var quarterOf = {}; S.org.elements.forEach(function (e) { quarterOf[e.element] = e.quarter; });
    c.scene.traverse(function (o) {
      if (o.isCSS2DObject && o.element.classList.contains('park-field-label')) {
        var nm = (o.element.querySelector('span') || {}).textContent;
        var el = DOM_ELEM[(nm || '').trim()]; if (!el) return;
        var th = QTH[quarterOf[el]], R = 12.15;
        o.userData.poOrig = o.position.clone();
        o.visible = false; // its quarter label below carries element, domain, direction and governors
      }
    });

    // quarter labels: element, domain, direction, governors at the head
    S.org.elements.forEach(function (e) {
      var gi = e.governor_ref.index, g = S.model.governance.elemental_governors[gi];
      var th = QTH[e.quarter], R = 14.6;
      var html = '<b style="color:' + ELEM_CSS[e.element] + ';font-weight:400">' + e.element + ' · ' + e.information_domain + '</b>';
        '<span>' + e.quarter + '</span>' +
        '<i>Head · ' + g.archangel + ' · ' + g.goetic_king + '</i>' +
        '<i>Cohort · angels ' + e.cohort.lines.map(function (l) { return l.groups.reduce(function (a, x) { return a + x.offices.length; }, 0); }).join(' / ') + '</i>' +
        '<i>Legion · demons ' + e.legion.lines.map(function (l) { return l.groups.reduce(function (a, x) { return a + x.offices.length; }, 0); }).join(' / ') + '</i>';
      var qo = labelObj(proto, 'po-quarter', html, [R * Math.sin(th), 1.2, -R * Math.cos(th)]); qo.visible = false; group.add(qo); overlays.push({ el: null, anchor: [R * Math.sin(th), 1.2, -R * Math.cos(th)], html: html, cls: 'po-quarter', quarter: e.quarter });
    });
    // centre: E0 from the older sheet
    var ce = S.org.centre || {};
    var co = labelObj(proto, 'po-centre', '<b>Esther-Esmeralda</b>', [0, 6.2, 0]); co.visible = false; group.add(co); overlays.push({ anchor: [0, 1.3, 0], html: co.element.innerHTML, cls: 'po-centre', quarter: 'centre' });

    // proposed seats of the first circuit: shown only in the cycle view of the Court panel, not in the scene

    // counterpart links, quiet; brighten on hover/selection
    S.links = [];
    if (lineProto) {
      var done = {};
      Object.keys(S.cp).forEach(function (id) {
        var cid = S.cp[id]; if (!cid) return;
        var k = [id, cid].sort().join('|'); if (done[k]) return; done[k] = 1;
        var a = S.targets[id], b = S.targets[cid]; if (!a || !b) return;
        var ln = lineProto.clone();
        var geo = lineProto.geometry.clone();
        var mid = new V((a.x + b.x) / 2, a.y + 0.35, (a.z + b.z) / 2);
        var pts = [];
        for (var i = 0; i <= 16; i++) {
          var t = i / 16, u = 1 - t;
          pts.push(u * u * a.x + 2 * u * t * mid.x + t * t * b.x, u * u * a.y + 2 * u * t * mid.y + t * t * b.y, u * u * a.z + 2 * u * t * mid.z + t * t * b.z);
        }
        geo.setAttribute('position', new lineProto.geometry.attributes.position.constructor(new Float32Array(pts), 3));
        ln.geometry = geo;
        ln.material = lineProto.material.clone();
        ln.material.transparent = true; ln.material.opacity = 0.10; ln.material.depthTest = false;
        ln.material.color.set('#e8dcc0');
        ln.renderOrder = 11; ln.frustumCulled = false; ln.visible = true;
        ln.position.set(0, 0, 0); ln.rotation.set(0, 0, 0); ln.scale.set(1, 1, 1);
        group.add(ln);
        S.links.push({ ln: ln, a: id, b: cid, ea: a.element, eb: b.element });
      });
    }
    S.highlight = function (ids) {
      var set = {}; (ids || []).forEach(function (i) { set[i] = 1; });
      (S.links || []).forEach(function (L) { L.ln.material.opacity = (set[L.a] || set[L.b]) ? 0.95 : ((ids && ids.length) ? 0.03 : 0.10); });
    };

    // opening view for the quarters: high enough to read all four quarters
    var cam = c.camera, ctl = c.controls;
    S.homeQuarters = { pos: [-3.6, 17, 26], tgt: [0, 0.6, -1.5] };
    cam.position.set(-3.6, 17, 26); ctl.target.set(0, 0.6, -1.5); ctl.update();
  };
})();

/* screen overlay: labels anchored to their 3D point, pushed outward and kept clear of the left HUD and the edges */
(function () {
  var st = document.createElement('style');
  st.textContent = '#poOverlay{position:absolute;inset:0;pointer-events:none;z-index:3;overflow:hidden}' +
    '#poOverlay>div{position:absolute;transform:translate(-50%,-50%);padding:0;background:none;border:0}' +
    '#poOverlay .po-quarter b{font-weight:400;font-size:1.05rem;letter-spacing:.22em}' + '#poOverlay .po-centre b{font-weight:500;font-size:1rem;letter-spacing:.12em;color:#fff6e2}' +
    '#poOverlay .po-centre{background:radial-gradient(ellipse at center,rgba(4,6,5,.92) 0%,rgba(4,6,5,.82) 45%,rgba(4,6,5,0) 75%)!important;padding:6px 18px!important}' +
    '#poOverlay .po-centre{text-shadow:0 0 3px #000,0 0 6px #000,0 0 12px #000,0 0 18px rgba(0,0,0,.95)}' +
    '#poOverlay .po-quarter{text-shadow:0 0 3px #000,0 0 8px #000,0 0 14px rgba(0,0,0,.9)}';
  document.head.appendChild(st);
  function stage() { return document.querySelector('.park-stage'); }
  var box = null;
  function ensure() { if (box) return box; var s = stage(); if (!s) return null; box = document.createElement('div'); box.id = 'poOverlay'; s.appendChild(box); return box; }
  function tick() {
    requestAnimationFrame(tick);
    var S = window.UM_PARK_ORG; if (!S || !S.ready || !S.overlays) return;
    var b = ensure(); if (!b) return;
    if (S.layout !== 'quarters') { b.style.display = 'none'; return; } b.style.display = '';
    var c = S.ctx, V = c.three.Vector3, W = b.clientWidth, H = b.clientHeight;
    var rects = [];
    var hud = document.querySelector('.park-hud'); var hr = hud ? hud.getBoundingClientRect() : null; var br = b.getBoundingClientRect();
    var hudRight = hr ? hr.right - br.left + 8 : 0; var hudBottom = hr ? hr.bottom - br.top : 0;
    var hudShown = hud && hr && hr.width > 0 && getComputedStyle(hud).visibility !== 'hidden' && getComputedStyle(hud).display !== 'none';
    var items = [];
    S.overlays.forEach(function (o) {
      var d = o.el; if (!d) { d = document.createElement('div'); d.className = o.cls; d.innerHTML = o.html; b.appendChild(d); o.el = d; }
      items.push({ o: o, d: d, w: d.offsetWidth, h: d.offsetHeight });
    });
    function proj(x, y, z) { var v = new V(x, y, z).project(c.camera); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; }
    var C = proj(0, 0.86, 0);
    // outer edge of the rings along each quarter direction, in screen space
    var edge = {};
    [['North', 0], ['East', Math.PI / 2], ['South', Math.PI], ['West', -Math.PI / 2]].forEach(function (q) {
      edge[q[0]] = proj(12.9 * Math.sin(q[1]), 0.86, -12.9 * Math.cos(q[1]));
    });
    items.forEach(function (it) {
      var q = it.o.quarter;
      if (q === 'centre') {
        var cp = proj(0, 1.3, 0);
        it.x = cp.x; it.y = cp.y - 78; // above the flower, in the open band before the north offices
        return;
      }
      var e = edge[q];
      var dx = e.x - C.x, dy = e.y - C.y, L = Math.hypot(dx, dy) || 1;
      dx /= L; dy /= L;
      // step outward by half the label's extent in that direction, plus a gap
      var ext = Math.abs(dx) * it.w / 2 + Math.abs(dy) * it.h / 2;
      it.x = e.x + dx * (ext + 14);
      it.y = e.y + dy * (ext + 14);
      if (q === 'West' && hudShown) {
        // left cards cover the west edge: label at the upper left, just right of the cards, above the rings
        it.x = hudRight + it.w / 2 + 10;
        it.y = it.h / 2 + 10;
      }
      // if the outward spot falls outside the view (east / west edges), put the label above that quarter's outer offices
      if ((q === 'East' || q === 'West') && (it.x - it.w / 2 < 4 || it.x + it.w / 2 > W - 4)) {
        var best = null;
        c.Ap.forEach(function (m) {
          var id = S.markers[m.key]; if (!id || !S.targets[id] || S.targets[id].quarter !== q) return;
          var pp = proj(m.x, m.y, m.z);
          if (!best || pp.y < best.y) best = pp;
        });
        if (best) {
          // upper corner on that side, above the quarter's back offices and outside the rings
          it.y = Math.max(it.h / 2 + 8, Math.min(best.y - it.h / 2 - 26, H * 0.12));
          it.x = q === 'East' ? W - it.w / 2 - 14 : it.w / 2 + 14;
          if (q === 'West' && document.getElementById('poHudToggle')) it.y = Math.max(it.y, 44);
        }
      }
      it.x = Math.max(it.w / 2 + 10, Math.min(W - it.w / 2 - 12, it.x));
      it.y = Math.max(it.h / 2 + 4, Math.min(H - it.h / 2 - 4, it.y));
    });
    for (var pass = 0; pass < 8; pass++) {
      for (var i = 0; i < items.length; i++) for (var j = i + 1; j < items.length; j++) {
        var A = items[i], B = items[j];
        if (Math.abs(A.x - B.x) < (A.w + B.w) / 2 + 8 && Math.abs(A.y - B.y) < (A.h + B.h) / 2 + 6) {
          var push = ((A.h + B.h) / 2 + 6 - Math.abs(A.y - B.y)) / 2 + 1;
          if (A.y <= B.y) { A.y -= push; B.y += push; } else { A.y += push; B.y -= push; }
        }
      }
    }
    // clamp vertically first: a label pushed above the top edge is drawn at the edge, and the overlap test must use where it is drawn
    items.forEach(function (it) { it.y = Math.max(it.h / 2 + 4, Math.min(H - it.h / 2 - 4, it.y)); });
    // keep the centre label clear of every quarter label (e.g. WATER · SOUNDS in a zoomed quarter)
    var cen = items.filter(function (it) { return it.o.quarter === 'centre'; })[0];
    if (cen) items.forEach(function (q) {
      if (q === cen) return;
      if (Math.abs(q.x - cen.x) < (q.w + cen.w) / 2 + 10 && Math.abs(q.y - cen.y) < (q.h + cen.h) / 2 + 8) {
        if (q.x >= cen.x) q.x = cen.x + (q.w + cen.w) / 2 + 12; else q.x = cen.x - (q.w + cen.w) / 2 - 12;
        q.x = Math.max(q.w / 2 + 10, Math.min(W - q.w / 2 - 12, q.x));
        if (Math.abs(q.x - cen.x) < (q.w + cen.w) / 2 + 10) q.y = cen.y + (q.h + cen.h) / 2 + 10;
      }
    });
    items.forEach(function (it) {
      it.d.style.left = it.x + 'px';
      it.d.style.top = Math.max(it.h / 2 + 4, Math.min(H - it.h / 2 - 4, it.y)) + 'px';
    });
  }
  requestAnimationFrame(tick);
  requestAnimationFrame(tick);
})();
