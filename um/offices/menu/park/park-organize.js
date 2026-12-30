/* YB-216 (30 Dec 2026): organize the office bodies of the transposed Park scene into four quarters.
   Reads bench/offices-organization.json (built from operational_model_v1.json) and the operational model.
   Only the 144 office bodies move; the flower, rings, hour ring, zodiac, lower rings, figures and camera stay.
   Each quarter: the cohort on one side of the quarter's axis, its legion on the other side, facing each other,
   at the same height and the same size, on the same three radial lines (Governance, Sub-governance, Labor).
   ?layout=original keeps the original placement (used for the fidelity comparison). */
(function () {
  var params = new URLSearchParams(location.search);
  var ORIGINAL = params.get('layout') === 'original';
  var BASE = '../';
  var state = { ready: false, layout: ORIGINAL ? 'original' : 'quarters', org: null, model: null, byId: {}, cp: {}, markers: {}, targets: {}, labels: [] };
  window.UM_PARK_ORG = state;

  var QUARTER_THETA = { North: 0, East: Math.PI / 2, South: Math.PI, West: -Math.PI / 2 };
  var TIER_R = { 'Governance': 11.1, 'Sub-governance': 9.75, 'Labor': 8.4 };
  var Y_SAME = 0.86;            // the original plane of the office bodies: both sides at one height
  var AXIS_GAP = 3.5 * Math.PI / 180;
  var SIDE_SPAN = 37 * Math.PI / 180;
  var COHORT_SIGN = 1;          // cohort on the clockwise side of the axis, legion on the other

  function computeTargets() {
    var T = {};
    state.org.elements.forEach(function (el) {
      var th0 = QUARTER_THETA[el.quarter];
      [['cohort', COHORT_SIGN], ['legion', -COHORT_SIGN]].forEach(function (pair) {
        var grp = el[pair[0]], sign = pair[1];
        grp.lines.forEach(function (ln) {
          var R = TIER_R[ln.line];
          var units = [];
          ln.groups.forEach(function (g, gi) {
            if (gi > 0) units.push(null);
            g.offices.forEach(function (o) { units.push({ id: o.id, group: g.choir || (g.ranks || []).join(' / ') }); });
          });
          var n = units.length;
          units.forEach(function (u, i) {
            if (!u) return;
            var f = n === 1 ? 0.5 : (i + 0.5) / n;
            var th = th0 + sign * (AXIS_GAP + f * SIDE_SPAN);
            T[u.id] = { x: R * Math.sin(th), z: -R * Math.cos(th), y: Y_SAME, theta: th, r: R, element: el.element, quarter: el.quarter, side: pair[0], line: ln.line, group: u.group };
          });
        });
      });
    });
    return T;
  }
  state.computeTargets = computeTargets;

  function apply(k) {
    var c = state.ctx;
    c.Ap.forEach(function (m) {
      var id = state.markers[m.key]; if (!id) return;
      var o = m.__orig || (m.__orig = { x: m.x, y: m.y, z: m.z, r: m.r, theta: m.theta, size: m.size });
      var t = state.targets[id]; if (!t) return;
      var tx = ORIGINAL ? o.x : t.x, ty = ORIGINAL ? o.y : t.y, tz = ORIGINAL ? o.z : t.z;
      m.x = o.x + (tx - o.x) * k; m.y = o.y + (ty - o.y) * k; m.z = o.z + (tz - o.z) * k;
      m.r = Math.hypot(m.x, m.z); m.theta = Math.atan2(m.x, -m.z);
      m.size = o.size + (0.24 - o.size) * k; // both sides the same size
    });
    c.refresh();
  }
  state.apply = apply;

  function start() {
    if (!window.UM_PARK || !window.UM_PARK.ready() || !state.model) { setTimeout(start, 120); return; }
    state.ctx = window.UM_PARK.ctx();
    state.model.offices.forEach(function (o) { state.byId[o.id] = o; });
    state.ctx.Ap.forEach(function (m) {
      var id = (m.side === 'angel' ? 'celestial-' : 'infernal-') + String(m.n).padStart(2, '0');
      state.markers[m.key] = id;
    });
    state.org.elements.forEach(function (el) {
      ['cohort', 'legion'].forEach(function (g) { el[g].lines.forEach(function (ln) { ln.groups.forEach(function (gr) { gr.offices.forEach(function (o) { state.cp[o.id] = o.counterpart_id; }); }); }); });
    });
    state.targets = computeTargets();
    apply(1);
    state.ready = true;
    document.documentElement.setAttribute('data-park-org', state.layout);
    if (!ORIGINAL && window.UM_PARK_DECORATE) { window.UM_PARK_DECORATE(state); state.overlays = window.UM_PARK_OVERLAYS; }
  }

  Promise.all([
    fetch(BASE + 'bench/offices-organization.json').then(function (r) { return r.json(); }),
    fetch(BASE + 'bench/operational_model_v1.json').then(function (r) { return r.json(); })
  ]).then(function (res) { state.org = res[0]; state.model = res[1]; start(); })
    .catch(function (e) { console.error('park organization load failed', e); });
})();
