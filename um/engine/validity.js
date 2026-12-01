/* v21.26 — one shared rule: a point is valid only with three different analyses, one per axis. */
(function (root) {
  function ids(list) {
    var out = [], i, s;
    list = list || [];
    for (i = 0; i < list.length; i++) {
      s = list[i] == null ? '' : String(list[i]).trim();
      if (s) out.push(s);
    }
    return out;
  }
  function assess(analyses) {
    var ax = {
      x: ids(analyses && analyses.x),
      y: ids(analyses && analyses.y),
      z: ids(analyses && analyses.z)
    };
    var n = (ax.x.length ? 1 : 0) + (ax.y.length ? 1 : 0) + (ax.z.length ? 1 : 0);
    var valid = false, i, j, k;
    if (ax.x.length && ax.y.length && ax.z.length) {
      for (i = 0; i < ax.x.length && !valid; i++) {
        for (j = 0; j < ax.y.length && !valid; j++) {
          for (k = 0; k < ax.z.length && !valid; k++) {
            if (ax.x[i] !== ax.y[j] && ax.y[j] !== ax.z[k] && ax.x[i] !== ax.z[k]) valid = true;
          }
        }
      }
    }
    var mark = 'X' + (ax.x.length ? '✓' : '✗') + ' Y' + (ax.y.length ? '✓' : '✗') + ' Z' + (ax.z.length ? '✓' : '✗') + ' · ' + n + '/3';
    return { valid: valid, n: n, mark: mark, analyses: ax };
  }
  function coverage(list) {
    var total = list ? list.length : 0, valid = 0, i;
    for (i = 0; i < total; i++) if (assess(list[i]).valid) valid++;
    return { total: total, valid: valid, flagged: total - valid, pct: total ? Math.round(1000 * valid / total) / 10 : 0 };
  }
  /* What each axis is, and what actually backs it. No analysis is invented. */
  function notes(sys) {
    if (sys && sys.axisDoc) return sys.axisDoc;
    var id = sys && sys.id, silo = (sys && sys.silo) || '', kind = sys && sys.kind;
    if (id === 'football' || silo.indexOf('Sports') === 0 || silo.indexOf('Football') >= 0) {
      return {
        x: { means: 'points per match', backs: 'no separate analysis. One Wikipedia reading of the final tables supplies points, rank and goal difference together.' },
        y: { means: 'normalised rank', backs: 'no separate analysis. The same Wikipedia reading.' },
        z: { means: 'goal difference per match', backs: 'no separate analysis. The same Wikipedia reading.' }
      };
    }
    if (kind === 'hockey') {
      return {
        x: { means: 'points', backs: 'no per-point analysis. The league file is one source.' },
        y: { means: 'games played', backs: 'no per-point analysis. The same league file.' },
        z: { means: 'time on ice', backs: 'no per-point analysis. The same league file.' }
      };
    }
    if (kind !== 'cols') {
      return {
        x: { means: 'closing price', backs: 'no per-point analysis. The market file is one source, not a study of X.' },
        y: { means: 'volume', backs: 'no per-point analysis. The same market source, not a study of Y.' },
        z: { means: 'traded value', backs: 'no per-point analysis. The same market source, not a study of Z.' }
      };
    }
    var assign = sys && sys.data && sys.data.assign;
    return {
      x: { means: (assign && assign[0]) || 'X', backs: 'no per-point analysis on this row.' },
      y: { means: (assign && assign[1]) || 'Y', backs: 'no per-point analysis on this row.' },
      z: { means: (assign && assign[2]) || 'Z', backs: 'no per-point analysis on this row.' }
    };
  }
  root.UMValidity = { assess: assess, coverage: coverage, notes: notes };
})(typeof window !== 'undefined' ? window : globalThis);
