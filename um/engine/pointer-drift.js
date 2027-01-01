/* Éric, voix, 1er janv. 2027, 17 h 19 : quand la souris sort de l'écran, l'environnement se déplace très doucement.
   Reprise du Parc de la Cour des Offices (um/offices/menu/park/) : départ après 900 ms d'inactivité.
   Éric, voix, 1er janv. 2027, 17 h 35 : une ellipse tourne autour d'une autre ellipse, comme un écran de veille apaisant. */
(function () {
  'use strict';
  function createPointerDrift(o) {
    const camera = o.camera, controls = o.controls, el = o.element;
    const doc = el.ownerDocument, win = doc.defaultView;
    const speed = -(Math.PI * 2 / 60), delay = o.delay == null ? 900 : o.delay;
    // Le Parc s'arrête immédiatement ; le retour ralentit ici en douceur pendant 200 ms.
    const stopMs = 200, blendMs = 1000;
    const golden = (1 + Math.sqrt(5)) / 2;
    const outerPeriod = 60, innerPeriod = 60 / golden;
    const abort = new AbortController(), pressed = new Set();
    let inside = false, idleSince = 0, lastFrame = performance.now(), velocity = 0, brake = null;
    let disposed = false, wasBlocked = false, moved = false;
    let pathTime = 0, blendAge = 0, blendFrom = 0, weight = 0;
    let reference = null, lastOffset = null;

    const on = (t, type, fn, capture = false) =>
      t.addEventListener(type, fn, {capture, passive:true, signal:abort.signal});
    const rest = () => { idleSince = performance.now(); };
    function hardStop() {
      velocity = 0; brake = null; weight = 0; blendAge = 0; blendFrom = 0;
    }
    const smooth = u => u * u * (3 - 2 * u);
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

    // Petite ellipse parcourue par la caméra ; son centre suit une ellipse plus grande et plus lente.
    function pathAt(time) {
      const u = -2 * Math.PI * time / outerPeriod;
      const v = -2 * Math.PI * time / innerPeriod + .8;
      const cx = .94 * Math.cos(u), cz = .92 * Math.sin(u);
      const x = cx + .045 * Math.cos(v), z = cz + .035 * Math.sin(v);
      const height = .022 * Math.sin(u + .4) + .028 * Math.sin(v);
      return {x, z, cx, cz, height, radius:Math.hypot(x, z), angle:Math.atan2(z, x)};
    }
    function offset() {
      const t = controls.target, p = camera.position;
      return {x:p.x - t.x, y:p.y - t.y, z:p.z - t.z};
    }
    // Approche les limites des contrôles sans arrêt brusque.
    function soften(base, wanted, lower, upper) {
      const delta = wanted - base;
      if (!delta) return base;
      const limit = delta > 0 ? upper : lower;
      if (!Number.isFinite(limit)) return wanted;
      const room = delta > 0 ? limit - base : base - limit;
      if (room <= 0) return base;
      const q = Math.abs(delta) / room;
      const f = q <= .7 ? q : .7 + .3 * Math.tanh((q - .7) / .3);
      return base + Math.sign(delta) * room * f;
    }
    function advance(seconds) {
      if (!(seconds > 0)) return false;
      const cur = offset();
      const distance = Math.hypot(cur.x, cur.y, cur.z);
      const before = pathAt(pathTime);
      if (!(distance > 1e-8)) { pathTime += seconds; return false; }
      const changed = !lastOffset ||
        Math.hypot(cur.x - lastOffset.x, cur.y - lastOffset.y, cur.z - lastOffset.z) >
        Math.max(1e-6, distance * 1e-5);
      if (!reference || changed) {
        reference = {distance, polar:Math.acos(Math.max(-1, Math.min(1, cur.y / distance))), path:before};
      }
      pathTime += seconds;
      const after = pathAt(pathTime);
      const da = wrap(after.angle - before.angle);

      const wantedDistance = reference.distance * after.radius / reference.path.radius;
      const nextDistance = soften(reference.distance, wantedDistance,
        controls.minDistance == null ? 0 : controls.minDistance,
        controls.maxDistance == null ? Infinity : controls.maxDistance);
      const wantedHeight = reference.distance * Math.cos(reference.polar) +
        reference.distance * (after.height - reference.path.height);
      const wantedPolar = Math.acos(Math.max(-1, Math.min(1, wantedHeight / nextDistance)));
      const minPolar = Math.max(.001, controls.minPolarAngle || 0);
      const maxPolar = Math.min(Math.PI - .001, controls.maxPolarAngle == null ? Math.PI : controls.maxPolarAngle);
      const nextPolar = soften(reference.polar, wantedPolar, minPolar, maxPolar);

      const horizontal = Math.hypot(cur.x, cur.z);
      const azimuth = horizontal > 1e-8 ? Math.atan2(cur.z, cur.x) : before.angle;
      const angle = azimuth + da, c = Math.cos(angle), sn = Math.sin(angle);
      const nextHorizontal = nextDistance * Math.sin(nextPolar);
      const t = controls.target;
      camera.position.set(t.x + nextHorizontal * c, t.y + nextDistance * Math.cos(nextPolar), t.z + nextHorizontal * sn);
      lastOffset = offset();
      return true;
    }
    function startBrake(now) {
      if (velocity && !brake) brake = {start:now, from:weight, elapsed:0};
    }

    // Integrated linear deceleration, independent of frame spacing.
    function brakeAmount(now) {
      if (!brake) return 0;
      const prev = brake.elapsed || 0;
      const next = Math.min(stopMs, Math.max(prev, now - brake.start));
      const integral = ms => (ms - ms * ms / (2 * stopMs)) / 1000;
      const amount = brake.from * (integral(next) - integral(prev));
      brake.elapsed = next;
      if (next >= stopMs) hardStop();
      else {
        weight = brake.from * (1 - next / stopMs);
        velocity = speed * weight;
      }
      return amount;
    }

    on(el, 'pointermove', e => {
      if (e.buttons) pressed.add(e.pointerId);
      inside = true; rest(); startBrake(performance.now());
    });
    on(el, 'pointerenter', () => {
      inside = true; rest(); startBrake(performance.now());
    });
    on(el, 'pointerleave', () => {
      inside = false; rest(); hardStop();
    });
    on(doc, 'pointerout', e => {
      if (!e.relatedTarget && inside) { inside = false; rest(); hardStop(); }
    });
    on(win, 'pointerdown', e => {
      pressed.add(e.pointerId); rest(); hardStop();
    }, true);
    function release(e) {
      if (!pressed.has(e.pointerId)) return;
      pressed.delete(e.pointerId); rest(); hardStop();
    }
    on(win, 'pointerup', release, true);
    on(win, 'pointercancel', release, true);
    on(win, 'pointermove', e => {
      if (!e.buttons && pressed.size && e.pointerType !== 'touch') {
        pressed.clear(); rest(); hardStop();
      }
    }, true);
    on(win, 'dragstart', () => { pressed.add('drag'); rest(); hardStop(); }, true);
    function endDrag() {
      if (pressed.delete('drag')) { rest(); hardStop(); }
    }
    on(win, 'dragend', endDrag, true);
    on(win, 'drop', endDrag, true);
    on(win, 'blur', e => {
      if (e.target === win && pressed.size) { pressed.clear(); rest(); hardStop(); }
    });
    on(doc, 'visibilitychange', () => {
      if (doc.hidden) { pressed.clear(); rest(); hardStop(); }
    });

    function update() {
      if (disposed) return false;
      const now = performance.now();
      const elapsed = Math.max(0, (now - lastFrame) / 1000);
      const dt = Math.min(.1, elapsed);
      lastFrame = now;
      moved = false;
      // A drag that ends while the button is still held must remain blocked.
      const blocked = pressed.size > 0 || doc.hidden || !el.isConnected ||
        controls.enabled === false || controls.enableRotate === false || (o.paused && o.paused());
      if (blocked) {
        hardStop(); wasBlocked = true; idleSince = now;
        return false;
      }
      if (wasBlocked) { wasBlocked = false; idleSince = now; }
      const hovered = inside && !!(o.hover && o.hover());
      if (hovered) startBrake(now);
      if (!hovered && now - idleSince > delay) {
        if (brake) {
          brake = null;
          blendFrom = weight;
          blendAge = 0;
        } else if (!velocity) {
          blendFrom = 0;
          blendAge = 0;
        }
        const previousWeight = weight;
        blendAge = Math.min(blendMs, blendAge + elapsed * 1000);
        weight = blendFrom + (1 - blendFrom) * smooth(blendAge / blendMs);
        velocity = speed * weight;
        moved = advance(dt * (previousWeight + weight) / 2);
      } else if (brake) {
        moved = advance(brakeAmount(now));
      } else {
        velocity = 0; weight = 0;
      }
      return moved;
    }
    function destroy() {
      disposed = true; hardStop(); abort.abort();
      if (win.__umPointerDrift === api) delete win.__umPointerDrift;
    }
    const api = {
      update, destroy,
      state: () => ({
        inside, velocity, braking:!!brake, pressed:pressed.size,
        idleMs:performance.now() - idleSince, delay, speed,
        hovered:inside && !!(o.hover && o.hover()), moved,
        blend:weight, pathTime, outerPeriod, innerPeriod, path:pathAt(pathTime)
      })
    };
    return api;
  }
  window.UM_CREATE_POINTER_DRIFT = createPointerDrift;
})();
