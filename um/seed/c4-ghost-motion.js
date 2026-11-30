/* Class 4 short ghost. Same recipe as the Class 1 and Class 2 copies (v21.18 / v20.83).
   Eight copies, 35 % of the straight T₀→T₁ move, behind T₁. tau 0: no exponential fade.
   The linear tail-to-head gradient is the same mix used by the copy shader.
   T₀ and T₁ markers stay. Éric, 29 Nov 2026, 20:59 Toronto:
   « On a absolument besoin du fantôme court. Aussi sur le central. » */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.UM_C4_GHOST = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var SG = { n: 8, len: 0.35, tau: 0, orgPad: 0.02 };
  function dist(a, b) {
    var dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2];
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }
  function copy(p) { return [p[0], p[1], p[2]]; }
  function clamp01(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  /* Copies sit on the straight chord, behind T₁. Copy k is at fraction len·k/n of the move. */
  function shortCopies(t0, t1) {
    var out = [], k, f, u;
    for (k = 1; k <= SG.n; k++) {
      f = SG.len * k / SG.n;
      u = 1 - f;
      out.push({
        k: k,
        f: f,
        u: u,
        day: u,
        pos: [
          t1[0] - (t1[0] - t0[0]) * f,
          t1[1] - (t1[1] - t0[1]) * f,
          t1[2] - (t1[2] - t0[2]) * f
        ]
      });
    }
    return out;
  }
  /* Copy-shader gradient: hidden until the playhead reaches the copy; then mix(0.1, 1, (day-org)/(cur-org)). */
  function shade(day, cur) {
    var org, span, t;
    if (cur - day < -0.0001 || day < -0.0001) return 0;
    org = 1 - SG.len - SG.orgPad;
    span = Math.max(0.001, cur - org);
    t = clamp01((day - org) / span);
    return 0.1 * (1 - t) + 1 * t;
  }
  function cloneCopies(list) {
    return list.map(function (c) {
      return { k: c.k, f: c.f, u: c.u, day: c.day, pos: copy(c.pos) };
    });
  }
  function c4GhostStep(prev, sample) {
    var path = sample.path;
    var obj = sample.obj;
    var t0 = path[0], t1 = path[path.length - 1];
    var markers = [copy(t0), copy(t1)];
    var eps = sample.eps == null ? 1e-4 : sample.eps;
    var moved = !prev || !prev.obj || dist(prev.obj, obj) > eps || !prev.copies;
    var copies = (!moved && prev.copies) ? cloneCopies(prev.copies) : shortCopies(t0, t1);
    return {
      obj: copy(moved ? obj : prev.obj),
      copies: copies,
      line: copies.map(function (c) { return copy(c.pos); }),
      markers: (!moved && prev.markers) ? prev.markers.map(copy) : markers,
      moved: moved,
      sideLine: false,
      tau: SG.tau,
      n: SG.n,
      len: SG.len
    };
  }
  return {
    dist: dist,
    shortCopies: shortCopies,
    shade: shade,
    c4GhostStep: c4GhostStep,
    SG: { n: SG.n, len: SG.len, tau: SG.tau, orgPad: SG.orgPad }
  };
});
