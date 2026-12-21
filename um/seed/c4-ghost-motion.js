(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.UM_C4_GHOST = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var SG = { n: 5, min: 0, max: 10, step: 0.045, len: 0.225, tau: 0, orgPad: 0.02 };
  function dist(a, b) {
    var dx = a[0] - b[0], dy = a[1] - b[1], dz = a[2] - b[2];
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }
  function copy(p) { return [p[0], p[1], p[2]]; }
  function clamp01(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function clampCount(n) {
    var v = n == null ? SG.n : Math.round(+n);
    if (!Number.isFinite(v)) v = SG.n;
    return v < SG.min ? SG.min : v > SG.max ? SG.max : v;
  }
  function samplePath(path, u) {
    if (!path || !path.length) return [0, 0, 0];
    if (path.length === 1) return copy(path[0]);
    var t = clamp01(u) * (path.length - 1);
    var i = Math.min(path.length - 2, Math.floor(t));
    var f = t - i;
    var a = path[i], b = path[i + 1];
    return [
      a[0] + (b[0] - a[0]) * f,
      a[1] + (b[1] - a[1]) * f,
      a[2] + (b[2] - a[2]) * f
    ];
  }
  /* Bounded trailing copies along the cycloidal F-curve behind current progress play (0..1). */
  function shortCopies(path, play, count) {
    var n = clampCount(count);
    var cur = clamp01(play == null ? 1 : +play);
    if (n <= 0 || cur <= 1e-4) return [];
    var span = Math.min(cur, n * SG.step);
    var out = [], k, tk;
    for (k = 1; k <= n; k++) {
      tk = Math.max(0, cur - span * (k / n));
      out.push({
        k: k,
        f: cur - tk,
        u: tk,
        day: tk,
        pos: samplePath(path, tk)
      });
    }
    return out;
  }
  /* Smooth head-to-tail fade across the active bounded span behind playhead cur. */
  function shade(day, cur, span) {
    var w = span != null && span > 0 ? span : SG.n * SG.step;
    var org, s, t;
    if (cur - day < -0.0001 || day < -0.0001) return 0;
    org = Math.max(0, cur - w) - SG.orgPad;
    s = Math.max(0.001, cur - org);
    t = clamp01((day - org) / s);
    return 0.1 * (1 - t) + 1.0 * t;
  }
  function c4GhostStep(prev, sample) {
    var path = sample.path;
    var obj = sample.obj;
    var play = clamp01(sample.play == null ? 1 : +sample.play);
    var n = clampCount(sample.n);
    var span = Math.min(play, n * SG.step);
    var t0 = path[0], t1 = path[path.length - 1];
    var markers = [copy(t0), copy(t1)];
    var eps = sample.eps == null ? 1e-4 : sample.eps;
    var moved = !prev || !prev.obj || dist(prev.obj, obj) > eps || prev.n !== n || Math.abs((prev.play || 0) - play) > 1e-4;
    var copies = shortCopies(path, play, n);
    return {
      obj: copy(obj),
      play: play,
      copies: copies,
      markers: markers,
      sideLine: false,
      tau: SG.tau,
      n: n,
      len: span,
      span: span,
      moved: moved
    };
  }
  return {
    SG: SG,
    shortCopies: shortCopies,
    shade: shade,
    c4GhostStep: c4GhostStep,
    clampCount: clampCount
  };
});
