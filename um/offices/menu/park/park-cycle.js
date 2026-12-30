/* YB-216 cycle view inside the Park: the four proposed seats of the first circuit raised and lit
   in their own quarters, light threads flowing to Esther-Esmeralda at the centre, the rest dimmed.
   Motion only illustrates: the circuit is proposed, not running. Also: opening ease and quarter zoom. */
(function () {
  var S = null, c = null, T = null;
  var SEATS = [];
  var cycle = false, raise = 0, threads = null, pulses = [], seatLabels = null, caption = null;
  var tween = null, opened = false, lastIds = null;

  function boot() {
    S = window.UM_PARK_ORG;
    if (!S || !S.ready || !S.ctx || !S.org || !S.homeQuarters) { setTimeout(boot, 150); return; }
    c = S.ctx; T = c.three;
    SEATS = (S.org.first_circuit_seats || []).map(function (s) { return s.office; });
    window.UM_PARK_CYCLE = { set: setCycle, on: function () { return cycle; }, seats: SEATS, fly: fly, home: goHome, quarter: zoomQuarter };
    if (S.layout === 'quarters') opening();
    requestAnimationFrame(tick);
  }

  // ---------- camera ----------
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function fly(pos, tgt, ms) {
    var cam = c.camera, ctl = c.controls;
    tween = { t0: performance.now(), ms: ms || 1600, p0: cam.position.clone(), g0: ctl.target.clone(),
      p1: new T.Vector3(pos[0], pos[1], pos[2]), g1: new T.Vector3(tgt[0], tgt[1], tgt[2]) };
  }
  function goHome(ms) { var h = S.homeQuarters; fly(h.pos, h.tgt, ms || 1400); }
  function opening() {
    if (opened) return; opened = true;
    var cam = c.camera, ctl = c.controls, h = S.homeQuarters;
    // close immersive view like the original Park, then ease out to the four quarters
    cam.position.set(-1.43, 7.1, 10.62); ctl.target.set(0, 3.4, 0); ctl.update();
    setTimeout(function () { fly(h.pos, h.tgt, 3200); }, 900);
  }
  function zoomQuarter(q) {
    var th = { North: 0, East: Math.PI / 2, South: Math.PI, West: -Math.PI / 2 }[q];
    if (th === undefined) return;
    var R = 9.6, cx = R * Math.sin(th), cz = -R * Math.cos(th);
    var ux = Math.sin(th), uz = -Math.cos(th);
    // camera outside the quarter, looking inward, close enough for bodies as large as in the original
    fly([cx + ux * 7.2, 5.6, cz + uz * 7.2], [cx * 0.92, 1.0, cz * 0.92], 1600);
  }
  function zoomCycle() {
    // frame all four raised seats, their labels and Esther-Esmeralda together
    var h = S.homeQuarters;
    var dir = [h.pos[0] - h.tgt[0], h.pos[1] - h.tgt[1], h.pos[2] - h.tgt[2]];
    var tgt = [h.tgt[0], h.tgt[1] + 1.0, h.tgt[2]];
    var k = 1.12;
    fly([tgt[0] + dir[0] * k, tgt[1] + dir[1] * k, tgt[2] + dir[2] * k], tgt, 1800);
  }

  // ---------- cycle ----------
  function setCycle(on) {
    cycle = !!on;
    if (cycle) {
      buildThreads();
      showSeatLabels(true);
      zoomCycle();
    } else {
      showSeatLabels(false);
      if (S.layout === 'quarters') goHome(1500);
    }
    if (window.UM_PARK_LIGHT) window.UM_PARK_LIGHT(lastIds);
  }
  window.UM_PARK_CYCLE_FACTORS = function () {
    if (!cycle) return null;
    var f = {};
    SEATS.forEach(function (id) { f[id] = 1.9; });
    return f;
  };
  // non-seat offices in cycle: dimmer than hover dim
  var origFactorHook = null;

  function buildThreads() {
    if (threads) return;
    threads = new T.Group(); threads.name = 'park-cycle-threads';
    var protoLine = null, protoSphere = null;
    c.scene.traverse(function (o) { if (!protoLine && o.isLine && o.geometry && o.geometry.type === 'BufferGeometry') protoLine = o; if (!protoSphere && o.isMesh && !o.isInstancedMesh && o.geometry && o.geometry.type === 'CircleGeometry') protoSphere = o; });
    if (!protoLine || !protoSphere) return;
    var centre = new T.Vector3(0, 1.6, 0);
    SEATS.forEach(function (id) {
      var t = S.targets[id]; if (!t) return;
      var a = new T.Vector3(t.x, t.y + 1.9, t.z);
      var mid = a.clone().lerp(centre, 0.5); mid.y += 2.2;
      var curve = { getPoint: function (u, out) { var v = 1 - u; out = out || new T.Vector3();
          return out.set(v * v * a.x + 2 * v * u * mid.x + u * u * centre.x, v * v * a.y + 2 * v * u * mid.y + u * u * centre.y, v * v * a.z + 2 * v * u * mid.z + u * u * centre.z); },
          getPoints: function (n) { var o = []; for (var i = 0; i <= n; i++) o.push(this.getPoint(i / n)); return o; } };
      var pts = curve.getPoints(64);
      var geo = protoLine.geometry.clone().setFromPoints(pts);
      var col = new T.Color(0xf1d79a);
      var mat = protoLine.material.clone(); mat.color = col; mat.transparent = true; mat.opacity = 0.55; mat.depthWrite = false; mat.vertexColors = false;
      var line = protoLine.clone(false); line.geometry = geo; line.material = mat; line.visible = true;
      threads.add(line);
      for (var k = 0; k < 3; k++) {
        var bead = protoSphere.clone(false); bead.geometry = protoSphere.geometry; bead.material = protoSphere.material.clone(); bead.material.color = new T.Color(0xfff1c8); bead.material.transparent = true; bead.material.opacity = 0.7; bead.material.map = null; bead.scale.setScalar(0.075 / ((protoSphere.geometry.parameters && protoSphere.geometry.parameters.radius) || 1)); bead.userData.poBead = true; bead.visible = true;
        threads.add(bead);
        pulses.push({ bead: bead, curve: curve, off: k / 3 });
      }
    });
    threads.visible = false;
    c.scene.add(threads);
  }

  function seatMarker(id) {
    var found = null;
    c.Ap.forEach(function (m) { if (S.markers[m.key] === id) found = m; });
    return found;
  }

  function showSeatLabels(on) {
    if (!seatLabels) {
      seatLabels = document.createElement('div');
      seatLabels.id = 'poCycleLabels';
      seatLabels.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:4;overflow:hidden';
      var st = document.createElement('style');
      st.textContent = '#poCycleLabels .po-cl{position:absolute;transform:translate(-50%,-100%);white-space:nowrap;font-family:var(--font-display,"Cormorant Garamond",Georgia,serif);font-size:.82rem;letter-spacing:.14em;text-transform:uppercase;color:#fff4dc;text-shadow:0 0 3px #000,0 0 8px #000,0 0 14px #000}' +
        '#poCycleLabels .po-cl small{display:block;text-align:center;font-size:.58rem;letter-spacing:.18em;color:#e8d3a4}' +
        '#poCycleLabels .po-cap{position:absolute;left:50%;top:52px;transform:translateX(-50%);white-space:nowrap;font-family:var(--font-display,"Cormorant Garamond",Georgia,serif);font-size:.8rem;letter-spacing:.16em;text-transform:uppercase;color:#f3e6c8;text-shadow:0 0 4px #000,0 0 10px #000}';
      document.head.appendChild(st);
      SEATS.forEach(function (id) {
        var s = S.org.first_circuit_seats.filter(function (x) { return x.office === id; })[0];
        var o = S.byId[id] || {};
        var d = document.createElement('div');
        d.className = 'po-cl'; d.setAttribute('data-seat', id);
        d.innerHTML = (o.name || id) + '<small>' + (s ? s.domain : '') + ' seat · proposed</small>';
        seatLabels.appendChild(d);
      });
      caption = document.createElement('div');
      caption.className = 'po-cap';
      caption.textContent = 'First circuit · 4 seats + Esther-Esmeralda · proposed, not running';
      seatLabels.appendChild(caption);
      var host = document.querySelector('canvas') && document.querySelector('canvas').parentElement;
      (host || document.body).appendChild(seatLabels);
      if (host && getComputedStyle(host).position === 'static') host.style.position = 'relative';
    }
    seatLabels.style.display = on ? '' : 'none';
    // the solids' names (Seed, Vesica, ...) sit where the seat labels are: hide them while the cycle shows
    var SOLID = /^(vesica|seed|metatron|tetrahedron|octahedron|icosahedron|dodecahedron)$/i;
    document.querySelectorAll('.park-axis-label').forEach(function (l) {
      if (SOLID.test((l.textContent || '').trim())) l.style.visibility = on ? 'hidden' : '';
    });
    var ov = document.getElementById('poOverlay');
    if (ov) ov.querySelectorAll('.po-quarter').forEach(function (q) { q.style.visibility = on ? 'hidden' : ''; });
  }

  function placeSeatLabels() {
    if (!cycle || !seatLabels) return;
    var cv = c.renderer.domElement, r = cv.getBoundingClientRect(), hr = seatLabels.getBoundingClientRect();
    SEATS.forEach(function (id) {
      var m = seatMarker(id); var el = seatLabels.querySelector('[data-seat="' + id + '"]');
      if (!m || !el) return;
      var v = new T.Vector3(m.x, m.y + 0.9, m.z).project(c.camera);
      el.style.left = (r.left - hr.left + (v.x + 1) / 2 * r.width) + 'px';
      el.style.top = (r.top - hr.top + (1 - v.y) / 2 * r.height) + 'px';
    });
  }

  var prev = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    var dt = Math.min(0.1, (now - prev) / 1000); prev = now;
    if (tween) {
      var k = Math.min(1, (now - tween.t0) / tween.ms), e = ease(k);
      c.camera.position.lerpVectors(tween.p0, tween.p1, e);
      c.controls.target.lerpVectors(tween.g0, tween.g1, e);
      c.controls.update();
      if (k >= 1) tween = null;
    }
    var goal = cycle ? 1 : 0;
    if (raise !== goal) {
      raise += (goal - raise) * Math.min(1, dt * 2.2);
      if (Math.abs(goal - raise) < 0.005) raise = goal;
      var moved = false;
      SEATS.forEach(function (id) {
        var m = seatMarker(id), t = S.targets[id];
        if (m && t) { m.y = t.y + 1.9 * ease(raise); m.size = 0.24 * (1 + 1.0 * ease(raise)); moved = true; }
      });
      if (moved) c.refresh();
    }
    if (threads) {
      threads.visible = cycle && raise > 0.05;
      if (threads.visible) {
        var tt = now / 1000;
        pulses.forEach(function (p) {
          var u = (tt * 0.22 + p.off) % 1;
          p.curve.getPoint(u, p.bead.position); p.bead.quaternion.copy(c.camera.quaternion);
          p.bead.material.opacity = 0.35 + 0.65 * Math.sin(u * Math.PI);
        });
        threads.children.forEach(function (ch) { if (ch.isLine) ch.material.opacity = 0.45 * raise; });
      }
    }
    placeSeatLabels();
  }

  // remember last light ids so leaving cycle restores the current highlight
  window.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.target !== 'um-park') return;
    if (d.type === 'light') lastIds = d.ids;
    if (d.type === 'cycle') setCycle(d.on);
    if (d.type === 'camera') {
      if (d.to === 'home') goHome();
      else if (d.to === 'quarter') zoomQuarter(d.quarter);
      else if (d.to === 'cycle') zoomCycle();
    }
  });
  // user takes the camera: stop the tween
  function userGrab() { tween = null; }
  window.addEventListener('pointerdown', userGrab, true);
  window.addEventListener('wheel', userGrab, { passive: true, capture: true });

  boot();
})();
