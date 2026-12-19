/* hub-v2191-cardinal-render.js — Hub v21.91 Cardinal Render Layer (modular, solicitation-only)
   Locked rules enforced:
   - INTERACTIVITY KILLS REDUNDANCY (14 Dec 2026): one top-line Cardinal button (#um-cardinal-btn),
     suppressing duplicate cardinal summon controls (#um-v89-cw).
   - Top-Line Placement (16 Dec 2026): identical slot in #um-universes for both top-level and
     focused Class 2 contexts.
   - Solicitation-Only (16 Dec 2026): never auto-generated on load, filter, or hover.
   - 50/50 Combined-Weight Partition (16 Dec 2026): splits by combined weight, not object count or
     geometric midpoint, along the axis maximizing subgroup discriminability (Section 8 Step 3).
   - Orphan Cuts (Section 8 Step 1) & Reverse-Math Cutter theta* (Section 8 Step 4).
   - Output Contract (Section 13.3): window.__umCardinal emits cardinal_axis, cutter_coordinate,
     orphan_cut_status {x_extreme, y_extreme, z_extreme}, and families [familyA, familyB].
   - Alien Model Chrome (18 Dec 2026): native <button> inheriting recessed/raised tactile depth.
   - ARCHIPOTENT RULE (16 Dec 2026): single click on any Class 2 highlights + enters multi-select.
   - No Puppers (deferred, out of scope).
*/
(function (root) {
  'use strict';

  /* ======================== PURE MATH CORE (browser + Node) ======================== */

  function median(arr) {
    if (!arr || !arr.length) return 0;
    var s = arr.slice().sort(function (a, b) { return a - b; });
    var m = s.length >> 1;
    return s.length & 1 ? s[m] : 0.5 * (s[m - 1] + s[m]);
  }

  function mad(arr, med) {
    if (!arr || !arr.length) return 0;
    var m = med == null ? median(arr) : med;
    var dev = new Array(arr.length);
    for (var i = 0; i < arr.length; i++) dev[i] = Math.abs(arr[i] - m);
    return median(dev);
  }

  /**
   * Step 1: Causal MAD-based orphan detection at X/Y/Z extremes.
   * Orphans remain visible & addressable (never silently deleted).
   */
  function detectOrphans(items, zThreshold) {
    var zCut = zThreshold == null ? 3.5 : zThreshold;
    var axes = ['x', 'y', 'z'];
    var status = { x_extreme: 'kept', y_extreme: 'kept', z_extreme: 'kept' };
    var orphans = { x: [], y: [], z: [] };
    var orphanSet = {};

    for (var a = 0; a < axes.length; a++) {
      var ax = axes[a];
      var vals = [];
      var refs = [];
      for (var i = 0; i < items.length; i++) {
        var v = items[i] && items[i][ax];
        if (typeof v === 'number' && Number.isFinite(v)) {
          vals.push(v);
          refs.push(items[i]);
        }
      }
      if (vals.length < 4) {
        status[ax + '_extreme'] = 'kept';
        continue;
      }
      var m = median(vals);
      var d = mad(vals, m);
      var scale = 1.4826 * d;
      if (!(scale > 1e-12)) {
        status[ax + '_extreme'] = 'kept';
        continue;
      }
      for (var j = 0; j < refs.length; j++) {
        var rz = Math.abs(vals[j] - m) / scale;
        if (rz > zCut) {
          orphans[ax].push({
            idx: refs[j].idx,
            name: refs[j].name || String(refs[j].idx),
            value: vals[j],
            robust_z: +rz.toFixed(4)
          });
          orphanSet[refs[j].idx] = true;
        }
      }
      if (orphans[ax].length > 0 && (refs.length - orphans[ax].length) >= 2) {
        status[ax + '_extreme'] = 'isolated';
      } else {
        status[ax + '_extreme'] = 'kept';
      }
    }

    return {
      orphan_cut_status: status,
      orphans: orphans,
      orphan_count: Object.keys(orphanSet).length
    };
  }

  /**
   * Step 4: Reverse-math torsion-band Kneedle theta* solver on positive magnitudes.
   * Band B = { theta : 0.05 <= r(theta) <= 0.50 }, maximizes chord distance in normalized (r~, T~).
   */
  function solveTorsionTheta(absVals) {
    var vals = [];
    for (var i = 0; i < absVals.length; i++) {
      var v = absVals[i];
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) vals.push(v);
    }
    var n = vals.length;
    if (n < 2) return null;
    var sorted = vals.slice().sort(function (a, b) { return a - b; });
    var m = median(sorted);
    var d = mad(sorted, m);
    var scale = d > 1e-12 ? d : (sorted[n - 1] - sorted[0] || 1);

    // Unique candidate thresholds inside band 0.05 <= r(theta) <= 0.50
    var cands = [];
    for (var k = 0; k < n; k++) {
      var theta = sorted[k];
      if (k > 0 && theta === sorted[k - 1]) continue;
      var countAbove = n - k;
      var r = countAbove / n;
      if (r >= 0.05 && r <= 0.50) {
        var exc = 0;
        for (var j = k; j < n; j++) {
          var diff = sorted[j] - theta;
          if (diff > 0) exc += (diff / scale) * (sorted[j] / scale);
        }
        cands.push({ theta: theta, r: r, T: exc / n });
      }
    }
    if (cands.length < 3) {
      // Fallback: 0.78 quantile (documented Section 8 Step 4 median quantile)
      var qIdx = Math.min(n - 1, Math.max(0, Math.floor(0.78 * (n - 1))));
      return +sorted[qIdx].toFixed(6);
    }

    var rMin = cands[cands.length - 1].r, rMax = cands[0].r;
    var tMin = Infinity, tMax = -Infinity;
    for (var c = 0; c < cands.length; c++) {
      if (cands[c].T < tMin) tMin = cands[c].T;
      if (cands[c].T > tMax) tMax = cands[c].T;
    }
    var rSpan = rMax - rMin || 1;
    var tSpan = tMax - tMin || 1;

    var x1 = (cands[0].r - rMin) / rSpan, y1 = (cands[0].T - tMin) / tSpan;
    var x2 = (cands[cands.length - 1].r - rMin) / rSpan, y2 = (cands[cands.length - 1].T - tMin) / tSpan;
    var dx = x2 - x1, dy = y2 - y1;
    var denom = Math.sqrt(dx * dx + dy * dy) || 1;

    var bestDist = -1;
    var bestTheta = cands[0].theta;
    for (var b = 0; b < cands.length; b++) {
      var xb = (cands[b].r - rMin) / rSpan;
      var yb = (cands[b].T - tMin) / tSpan;
      var dist = Math.abs(dy * xb - dx * yb + x2 * y1 - y2 * x1) / denom;
      if (dist > bestDist) {
        bestDist = dist;
        bestTheta = cands[b].theta;
      }
    }
    return +bestTheta.toFixed(6);
  }

  /**
   * Core 50/50 Combined-Weight Partition (16 Dec 2026, locked).
   * Sorts deterministically along polarity-oriented axis and finds exact cut minimizing |W_A - W/2|.
   */
  function partitionByWeight(rows, polarity) {
    var pol = polarity === -1 ? -1 : 1;
    var valid = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!r || typeof r.value !== 'number' || !Number.isFinite(r.value)) continue;
      var w = r.weight != null && Number.isFinite(r.weight) && r.weight >= 0
        ? r.weight
        : Math.abs(r.value);
      valid.push({
        idx: r.idx,
        name: r.name || String(r.idx),
        value: r.value,
        oriented: pol * r.value,
        weight: w,
        x: r.x,
        y: r.y,
        z: r.z
      });
    }
    var n = valid.length;
    if (n < 2) return null;

    var W = 0;
    for (var j = 0; j < n; j++) W += valid[j].weight;
    if (!(W > 0)) return null;

    // Deterministic descending sort on oriented value, tie-break by idx
    valid.sort(function (a, b) {
      if (b.oriented !== a.oriented) return b.oriented - a.oriented;
      return a.idx - b.idx;
    });

    var half = W * 0.5;
    var acc = 0;
    var bestCut = 1;
    var bestDiff = Infinity;
    for (var k = 1; k < n; k++) {
      acc += valid[k - 1].weight;
      var diff = Math.abs(acc - half);
      if (diff < bestDiff - 1e-15) {
        bestDiff = diff;
        bestCut = k;
      }
    }

    var famA = valid.slice(0, bestCut);
    var famB = valid.slice(bestCut);

    function summarize(list, side, tag, label) {
      var wSum = 0, sMean = 0;
      var vx = 0, vy = 0, vz = 0, wx = 0, wy = 0, wz = 0;
      for (var m = 0; m < list.length; m++) {
        var it = list[m];
        wSum += it.weight;
        sMean += it.weight * it.oriented;
        if (typeof it.x === 'number' && Number.isFinite(it.x)) { vx += it.weight * it.x; wx += it.weight; }
        if (typeof it.y === 'number' && Number.isFinite(it.y)) { vy += it.weight * it.y; wy += it.weight; }
        if (typeof it.z === 'number' && Number.isFinite(it.z)) { vz += it.weight * it.z; wz += it.weight; }
      }
      var mean = wSum > 0 ? sMean / wSum : 0;
      var vAcc = 0;
      for (var m2 = 0; m2 < list.length; m2++) {
        var dm = list[m2].oriented - mean;
        vAcc += list[m2].weight * dm * dm;
      }
      var std = wSum > 0 ? Math.sqrt(vAcc / wSum) : 0;
      return {
        side: side,
        tag: tag,
        name: label,
        member_count: list.length,
        member_share: +(list.length / n).toFixed(6),
        weight_sum: +wSum.toFixed(6),
        weight_share: +(wSum / W).toFixed(6),
        weighted_mean: +mean.toFixed(6),
        weighted_std: +std.toFixed(6),
        consolidated_vector: {
          x: wx > 0 ? +(vx / wx).toFixed(6) : 0,
          y: wy > 0 ? +(vy / wy).toFixed(6) : 0,
          z: wz > 0 ? +(vz / wz).toFixed(6) : 0
        },
        ids: list.map(function (it) { return it.idx; }),
        members: list.map(function (it) { return [it.idx, it.name]; })
      };
    }

    var A = summarize(famA, '+', '⚖+', 'Family A (+)');
    var B = summarize(famB, '−', '⚖−', 'Family B (−)');
    var discrim = Math.abs(A.weighted_mean - B.weighted_mean) /
      Math.sqrt(0.5 * (A.weighted_std * A.weighted_std + B.weighted_std * B.weighted_std) + 1e-12);
    var splitBoundary = 0.5 * (famA[famA.length - 1].value + famB[0].value);
    var torsionTheta = solveTorsionTheta(valid.map(function (it) { return it.weight; }));

    return {
      families: [A, B],
      cut_index: bestCut,
      total_members: n,
      total_weight: +W.toFixed(6),
      weight_balance_error: +Math.abs(A.weight_share - 0.5).toFixed(6),
      discriminability: +discrim.toFixed(6),
      split_boundary_value: +splitBoundary.toFixed(6),
      torsion_theta_star: torsionTheta,
      cutter_coordinate: +splitBoundary.toFixed(6)
    };
  }

  /**
   * Evaluate candidate analyses on a scope, selecting the discriminative axis (or composite)
   * and emitting the Section 13.3 structured output contract.
   */
  function evaluateCardinal(params) {
    var analyses = params.analyses || [];
    var memberIds = params.memberIds || [];
    var names = params.names || [];
    var mode = params.mode || 'auto'; // 'auto' | 'open' | 'single' | 'multi' | 'all'
    var openK = params.openK == null ? 0 : params.openK;
    var selectedKs = params.selectedKs || null;
    var pathPrefix = params.pathPrefix || '⚖';

    if (!analyses.length || memberIds.length < 2) return null;

    // Extract X/Y/Z coordinates (k=0,1,2) for orphan detection & consolidated vectors
    var anaByK = {};
    for (var i = 0; i < analyses.length; i++) anaByK[analyses[i].k] = analyses[i];
    var axX = anaByK[0] ? anaByK[0].v : null;
    var axY = anaByK[1] ? anaByK[1].v : null;
    var axZ = anaByK[2] ? anaByK[2].v : null;

    var coordItems = memberIds.map(function (idx) {
      return {
        idx: idx,
        name: names[idx] || String(idx),
        x: axX && axX[idx] != null ? axX[idx] : null,
        y: axY && axY[idx] != null ? axY[idx] : null,
        z: axZ && axZ[idx] != null ? axZ[idx] : null
      };
    });
    var orphanReport = detectOrphans(coordItems, 3.5);

    function rowsForAnalysis(ana) {
      var out = [];
      for (var m = 0; m < memberIds.length; m++) {
        var idx = memberIds[m];
        var v = ana.v[idx];
        if (typeof v !== 'number' || !Number.isFinite(v)) continue;
        out.push({
          idx: idx,
          name: names[idx] || String(idx),
          value: v,
          weight: Math.abs(v),
          x: axX && axX[idx] != null ? axX[idx] : null,
          y: axY && axY[idx] != null ? axY[idx] : null,
          z: axZ && axZ[idx] != null ? axZ[idx] : null
        });
      }
      return out;
    }

    function rowsForComposite(anaList) {
      // Standardize each analysis across memberIds and combine signed score + normalized weight
      var stats = anaList.map(function (ana) {
        var vals = [], absSum = 0;
        for (var m = 0; m < memberIds.length; m++) {
          var v = ana.v[memberIds[m]];
          if (typeof v === 'number' && Number.isFinite(v)) {
            vals.push(v);
            absSum += Math.abs(v);
          }
        }
        var med = median(vals);
        var sc = 1.4826 * mad(vals, med);
        if (!(sc > 1e-12)) sc = 1;
        return { ana: ana, med: med, sc: sc, absSum: absSum || 1 };
      });

      var out = [];
      for (var m = 0; m < memberIds.length; m++) {
        var idx = memberIds[m];
        var zSum = 0, wSum = 0, cnt = 0;
        for (var s = 0; s < stats.length; s++) {
          var st = stats[s];
          var v = st.ana.v[idx];
          if (typeof v !== 'number' || !Number.isFinite(v)) continue;
          var pol = st.ana.pol === -1 ? -1 : 1;
          zSum += pol * ((v - st.med) / st.sc);
          wSum += Math.abs(v) / st.absSum;
          cnt++;
        }
        if (cnt > 0 && wSum > 0) {
          out.push({
            idx: idx,
            name: names[idx] || String(idx),
            value: zSum / cnt,
            weight: wSum,
            x: axX && axX[idx] != null ? axX[idx] : null,
            y: axY && axY[idx] != null ? axY[idx] : null,
            z: axZ && axZ[idx] != null ? axZ[idx] : null
          });
        }
      }
      return out;
    }

    var chosen = null;
    var chosenMeta = null;

    if (mode === 'all' || mode === 'multi') {
      var subset = mode === 'multi' && Array.isArray(selectedKs) && selectedKs.length
        ? analyses.filter(function (a) { return selectedKs.indexOf(a.k) >= 0; })
        : analyses;
      if (!subset.length) subset = analyses;
      var compRows = rowsForComposite(subset);
      chosen = partitionByWeight(compRows, 1);
      chosenMeta = {
        cardinal_axis: subset.length === 1
          ? (subset[0].id || ('k' + subset[0].k))
          : ('composite:' + subset.map(function (a) { return a.id || ('k' + a.k); }).join('+')),
        axis_label: subset.length === 1
          ? (subset[0].label || subset[0].id)
          : ('Composite (' + subset.length + ' analyses)'),
        attr: subset.length === 1 ? (subset[0].attr || '') : 'Multi-axes',
        aid: subset.length === 1 ? subset[0].id : 'composite',
        take: subset[0].take != null ? subset[0].take : null,
        k: subset.length === 1 ? subset[0].k : -1
      };
    } else if (mode === 'open' || mode === 'single') {
      var targetK = mode === 'single' && selectedKs && selectedKs.length ? selectedKs[0] : openK;
      var ana = anaByK[targetK] || analyses[0];
      chosen = partitionByWeight(rowsForAnalysis(ana), ana.pol);
      chosenMeta = {
        cardinal_axis: ana.id || ('k' + ana.k),
        axis_label: ana.label || ana.id,
        attr: ana.attr || '',
        aid: ana.id,
        take: ana.take != null ? ana.take : null,
        k: ana.k
      };
    } else {
      // 'auto': evaluate every active analysis and select the axis maximizing subgroup discriminability
      var bestScore = -1;
      for (var c = 0; c < analyses.length; c++) {
        var candAna = analyses[c];
        var part = partitionByWeight(rowsForAnalysis(candAna), candAna.pol);
        if (!part) continue;
        // Prefer strong discriminability with balanced weight split
        var score = part.discriminability;
        if (score > bestScore + 1e-12) {
          bestScore = score;
          chosen = part;
          chosenMeta = {
            cardinal_axis: candAna.id || ('k' + candAna.k),
            axis_label: candAna.label || candAna.id,
            attr: candAna.attr || '',
            aid: candAna.id,
            take: candAna.take != null ? candAna.take : null,
            k: candAna.k
          };
        }
      }
    }

    if (!chosen || !chosenMeta) return null;

    // Apply path prefix for recutting cardinals (e.g., ⚖+ -> ⚖++ / ⚖+−)
    chosen.families[0].tag = pathPrefix + '+';
    chosen.families[1].tag = pathPrefix + '−';

    return {
      cardinal_axis: chosenMeta.cardinal_axis,
      axis_label: chosenMeta.axis_label,
      attr: chosenMeta.attr,
      aid: chosenMeta.aid,
      take: chosenMeta.take,
      k: chosenMeta.k,
      cutter_coordinate: chosen.cutter_coordinate,
      split_boundary_value: chosen.split_boundary_value,
      torsion_theta_star: chosen.torsion_theta_star,
      orphan_cut_status: orphanReport.orphan_cut_status,
      orphans: orphanReport.orphans,
      orphan_count: orphanReport.orphan_count,
      discriminability: chosen.discriminability,
      total_weight: chosen.total_weight,
      total_members: chosen.total_members,
      cut_index: chosen.cut_index,
      weight_balance_error: chosen.weight_balance_error,
      families: chosen.families
    };
  }

  var CORE = {
    median: median,
    mad: mad,
    detectOrphans: detectOrphans,
    solveTorsionTheta: solveTorsionTheta,
    partitionByWeight: partitionByWeight,
    evaluateCardinal: evaluateCardinal
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CORE;
  }
  root.__umCardinalCore = CORE;

  /* ======================== BROWSER RENDER LAYER ======================== */
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (window.__umCardinal) return;

  var $ = function (id) { return document.getElementById(id); };
  var KEEP = { signal: new AbortController().signal };
  var safe = function (fn, fb) { try { var v = fn(); return v == null ? fb : v; } catch (e) { return fb; } };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var fmtPct = function (x) { return (x * 100).toFixed(1) + '%'; };
  var fmtNum = function (x) { return typeof x === 'number' && Number.isFinite(x) ? x.toFixed(3) : '—'; };

  window.__umCardSpec = window.__umCardSpec || {};

  var STATE = {
    active: false,
    sys: '',
    context: 'top',       // 'top' | 'class2' | 'class3'
    scopeKey: 'top',
    scopeName: '',
    mode: 'auto',
    evaluation: null,
    lastSpecKey: null
  };

  function getSysId() {
    return safe(function () { return window.__umProbe().sys; }, '') ||
           safe(function () { return $('sys').value; }, '');
  }

  function getFloorLabel() {
    var sel = $('sys');
    if (sel && sel.selectedOptions && sel.selectedOptions[0]) {
      return sel.selectedOptions[0].textContent.trim();
    }
    return getSysId() || 'Univers';
  }

  function getActiveScope() {
    var agg = safe(function () { return window.__umAggregates(); }, null);
    var pk = safe(function () { return window.__umPickList(); }, []).filter(function (o) { return o.kind === 2; });
    if (pk.length && agg) {
      var C = agg.c2 || [];
      var f = safe(function () { return window.__umC2Filter(); }, null);
      var memberSet = [];
      if (Array.isArray(f) && f.length) {
        memberSet = f.slice();
      } else {
        var seen = {};
        for (var p = 0; p < pk.length; p++) {
          var c = C[pk[p].idx];
          if (c && Array.isArray(c.members)) {
            for (var m = 0; m < c.members.length; m++) {
              if (!seen[c.members[m]]) { seen[c.members[m]] = true; memberSet.push(c.members[m]); }
            }
          }
        }
      }
      var names = pk.map(function (o) { return o.name; });
      var oneCard = pk.length === 1 && C[pk[0].idx] && C[pk[0].idx].ty === 'cardw' ? pk[0].name : null;
      var pathPrefix = oneCard ? oneCard.split(' · ')[0] : '⚖';
      var label = oneCard ? oneCard.split(' · ').slice(1).join(' · ') : names.join(' ∩ ');
      return {
        context: 'class2',
        cls: 'Classe 2',
        name: label,
        pathPrefix: pathPrefix,
        key: 'c2:' + names.slice().sort().join('|'),
        memberIds: memberSet
      };
    }

    var obsC3 = safe(function () { return window.__umObservedC3(); }, null);
    if (obsC3 != null) {
      var pop = safe(function () { return window.__umC3Pop(obsC3, 1); }, null);
      if (pop && Array.isArray(pop.members) && pop.members.length >= 2) {
        return {
          context: 'class3',
          cls: 'Classe 3',
          name: pop.name || ('C3 ' + obsC3),
          pathPrefix: '⚖',
          key: 'c3:' + obsC3,
          memberIds: pop.members.map(function (m) { return m.idx; })
        };
      }
    }

    var c1Count = agg ? agg.c1 : 0;
    var allIds = [];
    for (var i = 0; i < c1Count; i++) allIds.push(i);
    return {
      context: 'top',
      cls: 'Classe 4',
      name: getFloorLabel(),
      pathPrefix: '⚖',
      key: 'top',
      memberIds: allIds
    };
  }

  function collectAnalyses() {
    var out = [];
    if (typeof window.__umAnaVals !== 'function') return out;
    for (var k = 0; k < 10; k++) {
      var a = safe(function () { return window.__umAnaVals(k); }, null);
      if (a && Array.isArray(a.v) && a.v.length) out.push(a);
    }
    return out;
  }

  function cardIdxByCid(cid) {
    var C = safe(function () { return window.__umAggregates().c2; }, []);
    for (var i = 0; i < C.length; i++) {
      if (C[i] && C[i].cid === cid) return i;
    }
    return -1;
  }

  /* ---- CSS Injection (@layer hubdesign, respects Alien Model Chrome) ---- */
  function injectStyles() {
    if ($('um-v2191-cardinal-css')) return;
    var style = document.createElement('style');
    style.id = 'um-v2191-cardinal-css';
    style.textContent = '@layer hubdesign{' +
      /* INTERACTIVITY KILLS REDUNDANCY: remove duplicate right-panel cardinal summon box from hub-v2187 */
      'html:not(#um-v91-z) body #um-v89-cw{display:none!important}' +
      /* Top-line Cardinal button: identical placement & geometry in both contexts; Alien Chrome handles recessed/raised */
      'html:not(#um-v91-z) body #um-universes #um-cardinal-btn{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}' +
      'html:not(#um-v91-z) body #um-universes #um-cardinal-btn[aria-pressed="true"]{color:#e8c872;border-color:rgba(232,200,114,.65)}' +
      /* Canvas Cardinal Overlay HUD: shown ONLY when summoned */
      '#stage{position:relative!important}#um-cardinal-hud{position:absolute!important;left:12px!important;right:12px!important;top:10px!important;bottom:auto!important;z-index:40!important;pointer-events:none;display:flex;flex-direction:column;gap:6px;max-width:760px;margin:0 auto}' +
      '#um-cardinal-hud[hidden]{display:none!important}' +
      '#um-cardinal-hud .um-c-bar{pointer-events:auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 14px;padding:7px 12px;border-radius:10px;background:rgba(10,14,22,.88);border:1px solid rgba(232,200,114,.34);backdrop-filter:blur(8px);color:#e6eef8;font:500 12px/1.3 system-ui,-apple-system,sans-serif}' +
      '#um-cardinal-hud .um-c-meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px}' +
      '#um-cardinal-hud .um-c-tag{font:700 11px/1 ui-monospace,monospace;letter-spacing:.04em;text-transform:uppercase;color:#e8c872}' +
      '#um-cardinal-hud .um-c-kv{font:500 11px/1.2 ui-monospace,monospace;color:#b8c7dc}' +
      '#um-cardinal-hud .um-c-kv b{color:#f3f7fc;font-weight:700}' +
      '#um-cardinal-hud .um-c-bars{display:flex;align-items:center;gap:10px;min-width:190px}' +
      '#um-cardinal-hud .um-c-meter{display:flex;flex-direction:column;gap:2px;flex:1}' +
      '#um-cardinal-hud .um-c-mlab{display:flex;justify-content:space-between;font:600 10px/1 ui-monospace,monospace;color:#9eb0c7}' +
      '#um-cardinal-hud .um-c-track{display:flex;height:5px;border-radius:3px;overflow:hidden;background:rgba(255,255,255,.1)}' +
      '#um-cardinal-hud .um-c-track i.a{background:#5fd690;display:block;height:100%}' +
      '#um-cardinal-hud .um-c-track i.b{background:#ff6b6b;display:block;height:100%}' +
      '#um-cardinal-hud .um-c-pair{pointer-events:auto;display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
      '#um-cardinal-hud button.um-card-obj{display:flex;flex-direction:column;align-items:stretch;gap:4px;padding:9px 12px;border-radius:10px;text-align:left;background:rgba(12,17,27,.92);border:1px solid rgba(255,255,255,.16);color:#eaf1fa;cursor:pointer;font:500 12px/1.3 system-ui,-apple-system,sans-serif}' +
      '#um-cardinal-hud button.um-card-obj[data-side="+"]{border-left:3px solid #5fd690}' +
      '#um-cardinal-hud button.um-card-obj[data-side="−"]{border-left:3px solid #ff6b6b}' +
      '#um-cardinal-hud button.um-card-obj .top{display:flex;align-items:baseline;justify-content:space-between;gap:8px}' +
      '#um-cardinal-hud button.um-card-obj .title{font:700 13px/1.2 system-ui,sans-serif}' +
      '#um-cardinal-hud button.um-card-obj[data-side="+"] .title{color:#5fd690}' +
      '#um-cardinal-hud button.um-card-obj[data-side="−"] .title{color:#ff6b6b}' +
      '#um-cardinal-hud button.um-card-obj .share{font:700 13px/1 ui-monospace,monospace;color:#f6f9fe}' +
      '#um-cardinal-hud button.um-card-obj .sub{display:flex;justify-content:space-between;gap:8px;font:500 11px/1.2 ui-monospace,monospace;color:#a9bbd1}' +
    '}';
    document.head.appendChild(style);
  }

  /* ---- Top-Line Cardinal Button (identical slot in both contexts) ---- */
  function ensureTopButton() {
    var nav = $('um-universes');
    if (!nav) return null;
    var btn = $('um-cardinal-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'um-cardinal-btn';
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('data-um-cardinal-summon', '1');
      btn.textContent = '⚖ Cardinaux';
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }, KEEP);
      var anchor = $('um-bar-x');
      if (anchor && anchor.parentNode === nav) {
        nav.insertBefore(btn, anchor);
      } else {
        nav.appendChild(btn);
      }
    }
    syncButtonState(btn);
    return btn;
  }

  function syncButtonState(btn) {
    btn = btn || $('um-cardinal-btn');
    if (!btn) return;
    var scope = getActiveScope();
    var isOn = !!STATE.active;
    btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    btn.setAttribute('data-um-context', scope.context);
    var ctxLabel = scope.context === 'class2'
      ? ('Classe 2 · ' + scope.name)
      : (scope.context === 'class3' ? ('Classe 3 · ' + scope.name) : ('Univers · ' + scope.name));
    btn.title = (isOn ? 'Relâcher les cardinaux' : 'Convoquer les cardinaux (50/50 par poids)') + ' — ' + ctxLabel;
    btn.setAttribute('aria-label', 'Cardinaux (' + ctxLabel + ')');
  }

  /* ---- Render HUD on #stage (only when summoned) ---- */
  function ensureHud() {
    var stage = $('stage');
    if (!stage) return null;
    var hud = $('um-cardinal-hud');
    if (!hud) {
      hud = document.createElement('div');
      hud.id = 'um-cardinal-hud';
      hud.setAttribute('role', 'region');
      hud.setAttribute('aria-label', 'Cardinaux convoqués');
      hud.hidden = true;
      stage.appendChild(hud);
    }
    return hud;
  }

  function renderHud() {
    var hud = ensureHud();
    if (!hud) return;
    if (!STATE.active || !STATE.evaluation) {
      hud.hidden = true;
      hud.innerHTML = '';
      return;
    }

    var ev = STATE.evaluation;
    var fA = ev.families[0];
    var fB = ev.families[1];
    var ctxBadge = STATE.context === 'class2'
      ? ('CLASS 2 · ' + STATE.scopeName)
      : (STATE.context === 'class3' ? ('CLASS 3 · ' + STATE.scopeName) : ('TOP LEVEL · ' + STATE.scopeName));
    var orph = ev.orphan_cut_status;

    hud.innerHTML =
      '<div class="um-c-bar">' +
        '<div class="um-c-meta">' +
          '<span class="um-c-tag">' + esc(ctxBadge) + '</span>' +
          '<span class="um-c-kv">Axis: <b>' + esc(ev.cardinal_axis) + '</b> (D=' + fmtNum(ev.discriminability) + ')</span>' +
          '<span class="um-c-kv">θ*: <b>' + fmtNum(ev.cutter_coordinate) + '</b></span>' +
          '<span class="um-c-kv">Orphans: <b>X:' + esc(orph.x_extreme) + ' Y:' + esc(orph.y_extreme) + ' Z:' + esc(orph.z_extreme) + '</b></span>' +
        '</div>' +
        '<div class="um-c-bars">' +
          '<div class="um-c-meter">' +
            '<div class="um-c-mlab"><span>Weight</span><span>' + fmtPct(fA.weight_share) + ' / ' + fmtPct(fB.weight_share) + '</span></div>' +
            '<div class="um-c-track"><i class="a" style="width:' + (fA.weight_share * 100).toFixed(2) + '%"></i><i class="b" style="width:' + (fB.weight_share * 100).toFixed(2) + '%"></i></div>' +
          '</div>' +
          '<div class="um-c-meter">' +
            '<div class="um-c-mlab"><span>Count</span><span>' + fA.member_count + ' / ' + fB.member_count + '</span></div>' +
            '<div class="um-c-track"><i class="a" style="width:' + (fA.member_share * 100).toFixed(2) + '%"></i><i class="b" style="width:' + (fB.member_share * 100).toFixed(2) + '%"></i></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="um-c-pair">' +
        [fA, fB].map(function (f) {
          var cid = 'cardw:' + STATE.scopeKey + ':' + f.side;
          var v = f.consolidated_vector;
          return '<button type="button" class="um-card-obj" data-side="' + esc(f.side) + '" data-cid="' + esc(cid) + '" aria-pressed="false">' +
            '<div class="top">' +
              '<span class="title">' + esc(f.tag) + ' · ' + esc(f.name) + '</span>' +
              '<span class="share">' + fmtPct(f.weight_share) + ' weight</span>' +
            '</div>' +
            '<div class="sub">' +
              '<span>' + f.member_count + ' / ' + ev.total_members + ' (' + fmtPct(f.member_share) + ')</span>' +
              '<span>vec (' + fmtNum(v.x) + ', ' + fmtNum(v.y) + ', ' + fmtNum(v.z) + ')</span>' +
            '</div>' +
          '</button>';
        }).join('') +
      '</div>';

    // Interactive click on either consolidated cardinal object -> ARCHIPOTENT Class 2 selection
    var cards = hud.querySelectorAll('button.um-card-obj');
    for (var i = 0; i < cards.length; i++) {
      cards[i].addEventListener('click', function (e) {
        e.stopPropagation();
        var cid = this.getAttribute('data-cid');
        var idx = cardIdxByCid(cid);
        if (idx >= 0 && typeof window.__umSelect === 'function') {
          window.__umSelect({ kind: 2, idx: idx });
          var pressed = this.getAttribute('aria-pressed') === 'true';
          this.setAttribute('aria-pressed', pressed ? 'false' : 'true');
        }
      }, KEEP);
    }
    hud.hidden = false;
  }

  /* ---- Summon / Dismiss / Toggle (Solicitation-Only) ---- */
  function summon(opts) {
    opts = opts || {};
    var sys = getSysId();
    var agg = safe(function () { return window.__umAggregates(); }, null);
    var analyses = collectAnalyses();
    if (!sys || !agg || !analyses.length) return null;

    var scope = getActiveScope();
    var names = (agg.c1Items || []).map(function (it) { return it.name; });
    var probe = safe(function () { return window.__umProbe(); }, null);
    var mode = opts.mode || STATE.mode || 'auto';

    var ev = evaluateCardinal({
      analyses: analyses,
      memberIds: scope.memberIds,
      names: names,
      mode: mode,
      openK: probe && probe.open != null ? probe.open : 0,
      selectedKs: opts.selectedKs || null,
      pathPrefix: scope.pathPrefix
    });
    if (!ev) return null;

    // Manifest the two consolidated cardinal objects as real 3D Class 2 objects in engine.js
    var specEntry = {
      sys: sys,
      level: scope.context === 'class2' ? 'c2' : (scope.context === 'class3' ? 'c3' : 'top'),
      cls: scope.cls,
      target: scope.name,
      key: scope.key,
      analysis: ev.axis_label,
      aid: ev.aid,
      attr: ev.attr,
      take: ev.take,
      n: scope.memberIds.length,
      nv: ev.total_members,
      total: ev.total_weight,
      families: ev.families.map(function (f) {
        return {
          side: f.side,
          tag: f.tag,
          name: f.name,
          n: f.member_count,
          share: f.weight_share,
          nshare: f.member_share,
          ids: f.ids.slice(),
          m: f.members.slice()
        };
      })
    };

    window.__umCardSpec[sys] = [specEntry];
    STATE.active = true;
    STATE.sys = sys;
    STATE.context = scope.context;
    STATE.scopeKey = scope.key;
    STATE.scopeName = scope.name;
    STATE.mode = mode;
    STATE.evaluation = ev;
    STATE.lastSpecKey = scope.key;

    if (typeof window.__umRemanifest === 'function') {
      try { window.__umRemanifest({ keep: true }); } catch (e) {}
    }

    // Highlight the two popped cardinal objects on the canvas
    var ix = ev.families.map(function (f) {
      return cardIdxByCid('cardw:' + scope.key + ':' + f.side);
    }).filter(function (i) { return i >= 0; });
    if (ix.length && typeof window.__umSetHL === 'function') {
      try { window.__umSetHL({ c1: [], c2: ix }); } catch (e) {}
    }

    syncButtonState();
    renderHud();
    return getState();
  }

  function dismiss() {
    var sys = STATE.sys || getSysId();
    if (sys && window.__umCardSpec) {
      window.__umCardSpec[sys] = [];
    }
    STATE.active = false;
    STATE.evaluation = null;
    STATE.lastSpecKey = null;

    if (typeof window.__umRemanifest === 'function') {
      try { window.__umRemanifest({ keep: true }); } catch (e) {}
    }
    syncButtonState();
    renderHud();
    return getState();
  }

  function toggle(opts) {
    if (STATE.active) return dismiss();
    return summon(opts);
  }

  function getState() {
    var ev = STATE.evaluation ? JSON.parse(JSON.stringify(STATE.evaluation)) : null;
    return Object.freeze({
      active: STATE.active,
      sys: STATE.sys || getSysId(),
      context: STATE.active ? STATE.context : getActiveScope().context,
      scope: STATE.active ? STATE.scopeName : getActiveScope().name,
      mode: STATE.mode,
      cardinal_axis: ev ? ev.cardinal_axis : null,
      cutter_coordinate: ev ? ev.cutter_coordinate : null,
      orphan_cut_status: ev ? ev.orphan_cut_status : null,
      families: ev ? ev.families : null,
      evaluation: ev
    });
  }

  /* ---- Public Read-Only API + Pure Helpers ---- */
  window.__umCardinal = Object.freeze({
    version: '21.91',
    state: getState,
    summon: summon,
    dismiss: dismiss,
    toggle: toggle,
    setMode: function (m) {
      if (['auto', 'open', 'single', 'multi', 'all'].indexOf(m) >= 0) STATE.mode = m;
      return STATE.mode;
    },
    partitionByWeight: partitionByWeight,
    detectOrphans: detectOrphans,
    solveTorsionTheta: solveTorsionTheta,
    evaluateCardinal: evaluateCardinal
  });

  /* ---- Boot (strictly passive: NEVER auto-summons) ---- */
  function tick() {
    injectStyles();
    ensureTopButton();
    var sys = getSysId();
    // If floor changed while active, cleanly reset (solicitation-only on new floor)
    if (STATE.active && sys && STATE.sys && sys !== STATE.sys) {
      STATE.active = false;
      STATE.evaluation = null;
      STATE.sys = sys;
      renderHud();
    }
    syncButtonState();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tick);
  } else {
    tick();
  }
  setInterval(tick, 500);
})(typeof window !== 'undefined' ? window : globalThis);
