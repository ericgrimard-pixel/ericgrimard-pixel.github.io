/* YB-216 bridge: exposes the transposed Park scene (original client bundle, unchanged geometry)
   to the organization layer. Reads only; the scene's own drawing is not modified here. */
(function () {
  var ctx = null;
  window.UM_PARK_HOOK = function (c) { if (!ctx) { ctx = c; window.UM_PARK = api; } };
  var api = {
    ready: function () { return !!ctx; },
    ctx: function () { return ctx; },
    markers: function () { return ctx ? ctx.Ap.map(function (m) { return { key: m.key, n: m.n, side: m.side, name: m.name, x: m.x, y: m.y, z: m.z, r: m.r, theta: m.theta, domain: m.domain, size: m.size }; }) : []; }
  };
})();
