/* hub-v2191-cardinal-render.js — Hub v21.91+ Cardinal Render Layer + Rolling Analysis Selector
   Locked rules enforced:
   - INTERACTIVITY KILLS REDUNDANCY (14 Dec 2026) & FOUNDATIONAL UI RULE (20 Dec 2026 1:47 AM):
     NO new top-bar button invented. Activates & enhances ONLY the existing #um-cardinal-btn,
     suppressing duplicate cardinal summon controls (#um-v89-cw).
   - CARDINAL BUTTON ROLLING WINDOW UX (20 Dec 2026 1:50 AM, locked):
     Whenever cardinals are available (>= 2 entities in active window), #um-cardinal-btn is
     highlighted; clicking it opens a rolling (scrollable) window directly underneath it where
     the user selects which analysis (or mix of analyses) is cardinalized.
   - FIXED CLASS 3 FRAME & FULL RENORMALIZATION (20 Dec 2026 1:29 AM, locked):
     Class 3 frame permanently anchored at (1,1,1), (0,0,0), (-1,-1,-1) (displacement = 0.0).
     Every Cardinal / Class 2 entity is fully renormalized as one single entity considering all
     selected collapsed attributes before placement (no superposition shortcut; arithmetic: SPEC).
   - Top-Line Placement (16 Dec 2026): identical slot in #um-universes for both top-level and
     focused Class 2 contexts.
   - Solicitation-Only (16 Dec 2026): never auto-generated on load, filter, or hover.
   - 50/50 Combined-Weight Partition (16 Dec 2026): splits by combined weight, not object count.
   - Orphan Cuts (Section 8 Step 1), Reverse-Math Cutter theta* (Section 8 Step 4),
     Output Contract (Section 13.3), Alien Model Chrome (18 Dec 2026), ARCHIPOTENT RULE (16 Dec 2026).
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
   * Fixed Class 3 frame (LOCKED: 20 Dec 2026 1:29 AM). Never moves.
   */
  function class3Frame() {
    return [[1.0, 1.0, 1.0], [0.0, 0.0, 0.0], [-1.0, -1.0, -1.0]];
  }

  function phiSignOf(c) {
    var p = (c[0] + c[1] + c[2]) / 3.0;
    if (p > 1e-15) return 1;
    if (p < -1e-15) return -1;
    return 0;
  }

  /**
   * Full renormalization of a Cardinal / Class 2 entity as ONE single entity considering all
   * selected collapsed attributes against the active scope reference set (LOCKED rule, SPEC arithmetic).
   * Handles missing (null/NaN) attributes cleanly without ever fabricating values.
   */
  function renormalizeEntityFromAnalyses(entityIds, refIds, selectedAnalyses) {
    var before = class3Frame();
    var nAttrs = selectedAnalyses.length;
    var coord = [0, 0, 0];
    if (!entityIds.length || !refIds.length || !nAttrs) {
      return { coord: coord, phi: 0, phi_label: 'φ0', norm_weight: 0, n_attrs: 0, c3_max_disp: 0, status: 'SPEC' };
    }

    var acc = [0, 0, 0];
    var cnt = [0, 0, 0];
    var sq = 0;
    var usedAttrs = 0;

    for (var j = 0; j < nAttrs; j++) {
      var ana = selectedAnalyses[j];
      var arr = ana && ana.v ? ana.v : [];
      var pol = ana && ana.pol === -1 ? -1 : 1;

      var mSum = 0, mCnt = 0;
      for (var i = 0; i < entityIds.length; i++) {
        var v = arr[entityIds[i]];
        if (typeof v === 'number' && Number.isFinite(v)) {
          mSum += pol * v;
          mCnt++;
        }
      }
      if (!mCnt) continue;
      var muM = mSum / mCnt;

      var rSum = 0, rCnt = 0;
      for (var r = 0; r < refIds.length; r++) {
        var rv = arr[refIds[r]];
        if (typeof rv === 'number' && Number.isFinite(rv)) {
          rSum += pol * rv;
          rCnt++;
        }
      }
      if (!rCnt) continue;
      var muR = rSum / rCnt;

      var varAcc = 0;
      for (var r2 = 0; r2 < refIds.length; r2++) {
        var rv2 = arr[refIds[r2]];
        if (typeof rv2 === 'number' && Number.isFinite(rv2)) {
          var d = pol * rv2 - muR;
          varAcc += d * d;
        }
      }
      var sd = Math.sqrt(varAcc / rCnt);
      var z = sd > 1e-15 ? (muM - muR) / sd : 0.0;
      var ax = j % 3;
      acc[ax] += z;
      cnt[ax] += 1;
      sq += z * z;
      usedAttrs++;
    }

    for (var ax2 = 0; ax2 < 3; ax2++) {
      if (cnt[ax2] > 0) coord[ax2] = +Math.tanh(acc[ax2] / cnt[ax2]).toFixed(6);
    }
    var rms = usedAttrs > 0 ? Math.sqrt(sq / usedAttrs) : 0;
    var phi = phiSignOf(coord);
    var after = class3Frame();
    var disp = 0;
    for (var f = 0; f < 3; f++) {
      for (var c = 0; c < 3; c++) {
        disp = Math.max(disp, Math.abs(after[f][c] - before[f][c]));
      }
    }

    return {
      coord: coord,
      phi: phi,
      phi_label: phi > 0 ? 'φ⁺' : (phi < 0 ? 'φ⁻' : 'φ0'),
      norm_weight: +(rms / (1.0 + rms)).toFixed(6),
      n_attrs: usedAttrs,
      c3_max_disp: disp,
      status: 'SPEC'
    };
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
   * Evaluate candidate analyses on a scope, selecting single, multi-select composite, all, or auto.
   * Always renormalizes Cardinal A & B as single entities into the fixed Class 3 frame.
   */
  function evaluateCardinal(params) {
    var analyses = params.analyses || [];
    var memberIds = params.memberIds || [];
    var names = params.names || [];
    var mode = params.mode || 'auto'; // 'auto' | 'open' | 'single' | 'multi' | 'all'
    var openK = params.openK == null ? 0 : params.openK;
    var selectedKs = params.selectedKs || null;
    var selectedIds = params.selectedIds || null;
    var pathPrefix = params.pathPrefix || '⚖';
    var xyzAnalyses = params.xyzAnalyses || analyses;

    if (!analyses.length || memberIds.length < 2) return null;

    var anaByK = {};
    var anaById = {};
    for (var i = 0; i < analyses.length; i++) {
      if (analyses[i].k != null) anaByK[analyses[i].k] = analyses[i];
      if (analyses[i].id) anaById[analyses[i].id] = analyses[i];
    }

    var xyzByK = {};
    for (var xi = 0; xi < xyzAnalyses.length; xi++) {
      if (xyzAnalyses[xi].k != null) xyzByK[xyzAnalyses[xi].k] = xyzAnalyses[xi];
    }
    var axX = xyzByK[0] ? xyzByK[0].v : (analyses[0] ? analyses[0].v : null);
    var axY = xyzByK[1] ? xyzByK[1].v : (analyses[1] ? analyses[1].v : null);
    var axZ = xyzByK[2] ? xyzByK[2].v : (analyses[2] ? analyses[2].v : null);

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
    var usedAnalyses = [];

    if (Array.isArray(selectedIds) && selectedIds.length) {
      var byIds = selectedIds.map(function (id) { return anaById[id]; }).filter(Boolean);
      if (byIds.length === 1) {
        var one = byIds[0];
        chosen = partitionByWeight(rowsForAnalysis(one), one.pol);
        usedAnalyses = [one];
        chosenMeta = {
          cardinal_axis: one.id || ('k' + one.k),
          axis_label: one.label || one.id,
          attr: one.attr || '',
          aid: one.id,
          take: one.take != null ? one.take : null,
          k: one.k != null ? one.k : -1
        };
      } else if (byIds.length > 1) {
        chosen = partitionByWeight(rowsForComposite(byIds), 1);
        usedAnalyses = byIds;
        chosenMeta = {
          cardinal_axis: 'mix:' + byIds.map(function (a) { return a.id; }).join('+'),
          axis_label: byIds.length <= 3
            ? byIds.map(function (a) { return a.short || a.id; }).join(' + ')
            : ('Mix (' + byIds.length + ' analyses)'),
          attr: 'Multi-analyses (' + byIds.length + ')',
          aid: 'mix',
          take: null,
          k: -1
        };
      }
    } else if (mode === 'all' || mode === 'multi') {
      var subset = mode === 'multi' && Array.isArray(selectedKs) && selectedKs.length
        ? analyses.filter(function (a) { return selectedKs.indexOf(a.k) >= 0; })
        : analyses;
      if (!subset.length) subset = analyses;
      var compRows = rowsForComposite(subset);
      chosen = partitionByWeight(compRows, 1);
      usedAnalyses = subset;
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
      usedAnalyses = [ana];
      chosenMeta = {
        cardinal_axis: ana.id || ('k' + ana.k),
        axis_label: ana.label || ana.id,
        attr: ana.attr || '',
        aid: ana.id,
        take: ana.take != null ? ana.take : null,
        k: ana.k
      };
    } else {
      var bestScore = -1;
      for (var c = 0; c < analyses.length; c++) {
        var candAna = analyses[c];
        var part = partitionByWeight(rowsForAnalysis(candAna), candAna.pol);
        if (!part) continue;
        var score = part.discriminability;
        if (score > bestScore + 1e-12) {
          bestScore = score;
          chosen = part;
          usedAnalyses = [candAna];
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

    chosen.families[0].tag = pathPrefix + '+';
    chosen.families[1].tag = pathPrefix + '−';

    // Full renormalization of both Cardinals into the fixed Class 3 frame (no superposition)
    var renormA = renormalizeEntityFromAnalyses(chosen.families[0].ids, memberIds, usedAnalyses);
    var renormB = renormalizeEntityFromAnalyses(chosen.families[1].ids, memberIds, usedAnalyses);
    chosen.families[0].renormalized = renormA;
    chosen.families[1].renormalized = renormB;

    return {
      cardinal_axis: chosenMeta.cardinal_axis,
      axis_label: chosenMeta.axis_label,
      attr: chosenMeta.attr,
      aid: chosenMeta.aid,
      take: chosenMeta.take,
      k: chosenMeta.k,
      selected_ids: usedAnalyses.map(function (a) { return a.id; }),
      cutter_coordinate: chosen.cutter_coordinate,
      split_boundary_value: chosen.split_boundary_value,
      torsion_theta_star: chosen.torsion_theta_star,
      orphan_cut_status: orphanReport.orphan_cut_status,
      orphans: orphanReport.orphans,
      orphan_count: orphanReport.orphan_count,
      discriminability: chosen.discriminability,
      total_weight: chosen.total_weight,
      total_members: chosen.total_members,
      scope_members: memberIds.length,
      cut_index: chosen.cut_index,
      weight_balance_error: chosen.weight_balance_error,
      class3_frame: class3Frame(),
      class3_max_disp: Math.max(renormA.c3_max_disp, renormB.c3_max_disp),
      families: chosen.families
    };
  }

  var CORE = {
    median: median,
    mad: mad,
    class3Frame: class3Frame,
    phiSignOf: phiSignOf,
    renormalizeEntityFromAnalyses: renormalizeEntityFromAnalyses,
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

  /* ---- 18 Deep Analyses Catalog (9 Market + 9 Real SEC EDGAR Fundamentals) ---- */
  var MARKET_SPECS = [
    { id: 'X_RET',     short: 'X · Rendement',      label: 'X · Rendement',      group: 'market', pol: 1 },
    { id: 'Y_VOL',     short: 'Y · Volatilité',     label: 'Y · Volatilité',     group: 'market', pol: 1 },
    { id: 'Z_DRIFT',   short: 'Z · Dérive',         label: 'Z · Dérive',         group: 'market', pol: 1 },
    { id: 'V_VOL',     short: 'V · Volume',         label: 'V · Volume',         group: 'market', pol: 1 },
    { id: 'DV_LIQ',    short: 'DV · Vol. dollars',  label: 'DV · Vol. dollars',  group: 'market', pol: 1 },
    { id: 'DD_MAX',    short: 'DD · Drawdown max',  label: 'DD · Drawdown max',  group: 'market', pol: -1 },
    { id: 'MOM_20',    short: 'MOM · Momentum 20j', label: 'MOM · Momentum 20j', group: 'market', pol: 1 },
    { id: 'SHP_RISK',  short: 'SHP · Rend./Risque', label: 'SHP · Rend./Risque', group: 'market', pol: 1 },
    { id: 'TAIL_SKEW', short: 'TAIL · Asymétrie',   label: 'TAIL · Asymétrie',   group: 'market', pol: 1 }
  ];

  var SEC_SPECS = [
    { id: 'REV',    short: 'REV · Revenus',         label: 'REV · Revenus',         group: 'sec', pol: 1 },
    { id: 'REV_G',  short: 'REV_G · Croissance',    label: 'REV_G · Croissance rev.', group: 'sec', pol: 1 },
    { id: 'NET',    short: 'NET · Bénéfice net',    label: 'NET · Bénéfice net',    group: 'sec', pol: 1 },
    { id: 'OPM',    short: 'OPM · Marge op.',       label: 'OPM · Marge op.',       group: 'sec', pol: 1 },
    { id: 'ASSETS', short: 'ASSETS · Actifs',       label: 'ASSETS · Actifs',       group: 'sec', pol: 1 },
    { id: 'EQ',     short: 'EQ · Capitaux propres', label: 'EQ · Capitaux propres', group: 'sec', pol: 1 },
    { id: 'CASH',   short: 'CASH · Trésorerie',     label: 'CASH · Trésorerie',     group: 'sec', pol: 1 },
    { id: 'DEBT',   short: 'DEBT · Dette LT',       label: 'DEBT · Dette LT',       group: 'sec', pol: -1 },
    { id: 'EPS',    short: 'EPS · BPA dilué',       label: 'EPS · BPA dilué',       group: 'sec', pol: 1 }
  ];

  var SEC_DATA = null;
  var SEC_LOADING = false;
  var SEC_FAILED = false;

  function loadSecData() {
    if (SEC_DATA || SEC_LOADING || SEC_FAILED || typeof fetch !== 'function') return;
    SEC_LOADING = true;
    fetch('./noyau/sec_fundamentals.json', { cache: 'default' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        SEC_DATA = data;
        SEC_LOADING = false;
        if (STATE.menuOpen) renderRollingWindow();
      })
      .catch(function () {
        SEC_FAILED = true;
        SEC_LOADING = false;
        if (STATE.menuOpen) renderRollingWindow();
      });
  }

  var DOCK = { prevNoR: null };
  var STATE = {
    active: false,
    menuOpen: false,
    sys: '',
    context: 'top',
    scopeKey: 'top',
    scopeName: '',
    mode: 'auto',
    selectedIds: [],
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
    var pk = safe(function () { return window.__umPickedC2(); }, []) || [];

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

  function collectNativeAnalyses() {
    var out = [];
    if (typeof window.__umAnaVals !== 'function') return out;
    for (var k = 0; k < 10; k++) {
      var a = safe(function () { return window.__umAnaVals(k); }, null);
      if (a && Array.isArray(a.v) && a.v.length) out.push(a);
    }
    return out;
  }

  /**
   * Build the available analyses catalog for the active scope.
   * On finance universes matching tickers in SEC_DATA (ndx100, sp500y, etc.), exposes the full
   * 18 real analyses (9 Market + 9 SEC EDGAR Fundamentals). On non-finance universes (Art, Sport,
   * Santé, Voyage, etc.), gracefully exposes all active Hub native analyses.
   */
  function buildScopeCatalog(scope) {
    var agg = safe(function () { return window.__umAggregates(); }, null);
    var nativeAnas = collectNativeAnalyses();
    var c1Items = (agg && agg.c1Items) ? agg.c1Items : [];
    var nTotal = c1Items.length;
    var memberIds = scope ? scope.memberIds : [];

    function countValid(vals) {
      var c = 0;
      for (var i = 0; i < memberIds.length; i++) {
        var v = vals[memberIds[i]];
        if (typeof v === 'number' && Number.isFinite(v)) c++;
      }
      return c;
    }

    // Check ticker overlap with SEC_DATA
    var matchedTickers = 0;
    var tickersMap = SEC_DATA && SEC_DATA.tickers ? SEC_DATA.tickers : null;
    if (tickersMap && nTotal > 0) {
      for (var t = 0; t < memberIds.length; t++) {
        var item = c1Items[memberIds[t]];
        var sym = item && item.name ? String(item.name).trim().toUpperCase() : '';
        if (sym && tickersMap[sym]) matchedTickers++;
      }
    }

    var hasDeepFinance = matchedTickers >= 2;
    var analyses = [];

    if (hasDeepFinance) {
      // 9 Market analyses
      for (var mi = 0; mi < MARKET_SPECS.length; mi++) {
        var ms = MARKET_SPECS[mi];
        var mv = new Array(nTotal);
        for (var i1 = 0; i1 < nTotal; i1++) {
          var sym1 = c1Items[i1] && c1Items[i1].name ? String(c1Items[i1].name).trim().toUpperCase() : '';
          var rec1 = sym1 ? tickersMap[sym1] : null;
          var val1 = rec1 && rec1.mkt && typeof rec1.mkt[ms.id] === 'number' ? rec1.mkt[ms.id] : null;
          mv[i1] = val1;
        }
        analyses.push({
          k: 100 + mi,
          id: ms.id,
          short: ms.short,
          label: ms.label,
          attr: 'Marché',
          group: 'market',
          pol: ms.pol,
          v: mv,
          coverage: countValid(mv)
        });
      }

      // 9 Real SEC EDGAR Fundamentals
      for (var si = 0; si < SEC_SPECS.length; si++) {
        var ss = SEC_SPECS[si];
        var sv = new Array(nTotal);
        for (var i2 = 0; i2 < nTotal; i2++) {
          var sym2 = c1Items[i2] && c1Items[i2].name ? String(c1Items[i2].name).trim().toUpperCase() : '';
          var rec2 = sym2 ? tickersMap[sym2] : null;
          var val2 = rec2 && rec2.sec && typeof rec2.sec[ss.id] === 'number' ? rec2.sec[ss.id] : null;
          sv[i2] = val2;
        }
        analyses.push({
          k: 200 + si,
          id: ss.id,
          short: ss.short,
          label: ss.label,
          attr: 'SEC EDGAR',
          group: 'sec',
          pol: ss.pol,
          v: sv,
          coverage: countValid(sv)
        });
      }
    } else {
      for (var ni = 0; ni < nativeAnas.length; ni++) {
        var na = nativeAnas[ni];
        analyses.push({
          k: na.k,
          id: na.id || ('k' + na.k),
          short: na.label || na.id || ('k' + na.k),
          label: na.label || na.id || ('k' + na.k),
          attr: na.attr || '',
          group: 'native',
          pol: na.pol === -1 ? -1 : 1,
          take: na.take,
          v: na.v,
          coverage: countValid(na.v)
        });
      }
    }

    return {
      hasDeepFinance: hasDeepFinance,
      matchedTickers: matchedTickers,
      analyses: analyses,
      nativeAnalyses: nativeAnas
    };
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
      /* INTERACTIVITY KILLS REDUNDANCY: suppress duplicate right-panel cardinal summon box */
      'html:not(#um-v91-z) body #um-v89-cw{display:none!important}' +
      /* Top-line Cardinal button: identical slot & geometry; highlighted whenever cardinals are available */
      'html:not(#um-v91-z) body #um-universes #um-cardinal-btn{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}' +
      'html:not(#um-v91-z) body #um-universes #um-cardinal-btn[data-um-available="1"]{color:#f0d482!important;border-color:rgba(232,200,114,.68)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.48),inset 0 -2px 0 rgba(0,0,0,.28),0 2px 0 rgba(5,8,13,.95),0 0 12px rgba(232,200,114,.28)!important;transform:translateY(-1.5px)!important}' +
      'html:not(#um-v91-z) body #um-universes #um-cardinal-btn[data-um-available="1"]:hover{border-color:rgba(244,218,136,.92)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.65),inset 0 -2px 0 rgba(0,0,0,.28),0 3px 0 rgba(5,8,13,.95),0 0 16px rgba(232,200,114,.42)!important;transform:translateY(-2px)!important}' +
      'html:not(#um-v91-z) body #um-universes #um-cardinal-btn[aria-pressed="true"],html:not(#um-v91-z) body #um-universes #um-cardinal-btn[aria-expanded="true"]{color:#ffe394!important;border-color:rgba(255,222,125,.92)!important;background:rgba(232,200,114,.16)!important}' +
      'html:not(#um-v91-z) body #um-universes #um-cardinal-btn[data-um-available="0"]{opacity:.48;cursor:not-allowed}' +

      /* Rolling (scrollable) window directly underneath #um-cardinal-btn */
      '#um-cardinal-rolling{position:relative!important;z-index:6!important;flex:1 1 auto;width:100%;box-sizing:border-box;max-height:none;min-height:0;overflow-y:auto;overscroll-behavior:contain;border-radius:11px;background:rgba(10,14,22,.96);border:1px solid rgba(232,200,114,.48);box-shadow:0 14px 36px rgba(0,0,0,.68),0 0 0 1px rgba(0,0,0,.85);backdrop-filter:blur(12px);color:#e6eef8;font:500 12px/1.35 system-ui,-apple-system,sans-serif;scrollbar-width:thin;scrollbar-color:rgba(232,200,114,.45) rgba(255,255,255,.04)}' +
      '#um-cardinal-rolling[hidden]{display:none!important}' +

      'html body #right.um-cardinal-dock>#um-cardinal-rolling{display:block!important}' +
      'html body #right.um-cardinal-dock>#um-cardinal-rolling{flex:1 1 auto!important;height:auto!important;max-height:none!important;min-height:240px}' +
      'html body #right.um-cardinal-dock>#um-cardinal-rolling[hidden]{display:none!important}' +
      'html body #right.um-cardinal-dock>:not(#um-cardinal-rolling):not(.um-cr-keep):not(#um-diag-dock):not(#um-stack-strip){display:none!important}' +
      'html body .app.noR #right.um-cardinal-dock{display:flex!important}' +
      'html body #right #um-cardinal-rolling .um-cr-back{padding:6px 11px;border-radius:7px;border:1px solid rgba(245,216,130,.85);background:rgba(232,200,114,.20);color:#fff0bf;font:700 12px/1.2 system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
      'html body #right #um-cardinal-rolling .um-cr-back:hover{background:rgba(232,200,114,.36)}' +
      '#um-cardinal-rolling .um-cr-res{margin:6px 8px 8px;padding:8px;border-radius:9px;border:1px solid rgba(232,200,114,.32);background:rgba(232,200,114,.05);display:flex;flex-direction:column;gap:7px}' +
      '#um-cardinal-rolling .um-cr-res-h{font:700 10.5px/1.2 ui-monospace,monospace;letter-spacing:.05em;text-transform:uppercase;color:#e8c872}' +
      '#um-cardinal-rolling .um-cr-kvs{display:flex;flex-wrap:wrap;gap:3px 10px;font:500 11px/1.25 ui-monospace,monospace;color:#b8c7dc}' +
      '#um-cardinal-rolling .um-cr-kvs b{color:#f3f7fc}' +
      '#um-cardinal-rolling .um-cr-mlab{display:flex;justify-content:space-between;font:600 10.5px/1.2 ui-monospace,monospace;color:#9eb0c7;margin-bottom:2px}' +
      '#um-cardinal-rolling .um-cr-track{display:flex;height:6px;border-radius:3px;overflow:hidden;background:rgba(255,255,255,.1)}' +
      '#um-cardinal-rolling .um-cr-track i.a{background:#5fd690;display:block}' +
      '#um-cardinal-rolling .um-cr-track i.b{background:#ff6b6b;display:block}' +
      '#um-cardinal-rolling .um-cr-pair{display:grid;grid-template-columns:1fr;gap:6px}' +
      '#um-cardinal-rolling button.um-card-obj{display:flex;flex-direction:column;gap:3px;padding:8px 10px;border-radius:9px;text-align:left;background:rgba(12,17,27,.93);border:1px solid rgba(255,255,255,.16);color:#eaf1fa;cursor:pointer;font:500 12px/1.3 system-ui,sans-serif}' +
      '#um-cardinal-rolling button.um-card-obj[data-side="+"]{border-left:3px solid #5fd690}' +
      '#um-cardinal-rolling button.um-card-obj[data-side="−"]{border-left:3px solid #ff6b6b}' +
      '#um-cardinal-rolling button.um-card-obj .top{display:flex;justify-content:space-between;gap:8px}' +
      '#um-cardinal-rolling button.um-card-obj .title{font:700 12.5px/1.2 system-ui,sans-serif}' +
      '#um-cardinal-rolling button.um-card-obj[data-side="+"] .title{color:#5fd690}' +
      '#um-cardinal-rolling button.um-card-obj[data-side="−"] .title{color:#ff6b6b}' +
      '#um-cardinal-rolling button.um-card-obj .share{font:700 12px/1 ui-monospace,monospace;color:#f6f9fe}' +
      '#um-cardinal-rolling button.um-card-obj .sub{display:flex;flex-wrap:wrap;justify-content:space-between;gap:3px 8px;font:500 10.5px/1.25 ui-monospace,monospace;color:#a9bbd1}' +
      '#um-cardinal-rolling .um-cr-apply{padding:6px 11px;border-radius:7px;border:1px solid rgba(245,216,130,.85);background:rgba(232,200,114,.20);color:#fff0bf;font:700 11.5px/1.2 system-ui,sans-serif;cursor:pointer;white-space:nowrap}' +
      '#um-cardinal-rolling .um-cr-foot-r{display:flex;align-items:center;gap:8px}' +
      '#um-cardinal-rolling .um-cr-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 11px;background:rgba(11,16,26,.98);border-bottom:1px solid rgba(255,255,255,.10)}' +
      '#um-cardinal-rolling .um-cr-title{display:flex;flex-direction:column;gap:2px;min-width:0}' +
      '#um-cardinal-rolling .um-cr-title b{font:700 11px/1.15 ui-monospace,monospace;letter-spacing:.04em;text-transform:uppercase;color:#f0d482;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#um-cardinal-rolling .um-cr-title span{font:500 11px/1.2 system-ui,sans-serif;color:#9eb0c7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#um-cardinal-rolling .um-cr-hact{display:flex;align-items:center;gap:5px;flex-shrink:0}' +
      '#um-cardinal-rolling .um-cr-hbtn{padding:3px 7px;border-radius:6px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#dce6f4;font:600 10.5px/1.2 system-ui,sans-serif;cursor:pointer}' +
      '#um-cardinal-rolling .um-cr-hbtn.danger{border-color:rgba(255,107,107,.45);color:#ff9e9e}' +
      '#um-cardinal-rolling .um-cr-presets{display:flex;flex-wrap:wrap;gap:5px;padding:8px 10px 6px;border-bottom:1px solid rgba(255,255,255,.08)}' +
      '#um-cardinal-rolling .um-cr-pre{padding:4px 8px;border-radius:6px;border:1px solid rgba(232,200,114,.32);background:rgba(232,200,114,.08);color:#ebd28b;font:600 11px/1.15 system-ui,sans-serif;cursor:pointer}' +
      '#um-cardinal-rolling .um-cr-pre[aria-pressed="true"]{background:rgba(232,200,114,.24);border-color:rgba(245,216,130,.85);color:#fff0bf}' +
      '#um-cardinal-rolling .um-cr-grp{padding:6px 10px 3px;font:700 10px/1.2 ui-monospace,monospace;letter-spacing:.05em;text-transform:uppercase;color:#8ea3be;display:flex;justify-content:space-between;align-items:center}' +
      '#um-cardinal-rolling .um-cr-list{display:flex;flex-direction:column;gap:3px;padding:2px 8px 6px}' +
      '#um-cardinal-rolling .um-cr-row{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:6px 8px;border-radius:7px;border:1px solid rgba(255,255,255,.09);background:rgba(255,255,255,.03);color:#e4edf8;text-align:left;cursor:pointer;font:500 12px/1.25 system-ui,sans-serif}' +
      '#um-cardinal-rolling .um-cr-row[aria-checked="true"]{background:rgba(95,214,144,.14);border-color:rgba(95,214,144,.55);color:#f4fff8}' +
      '#um-cardinal-rolling .um-cr-row-l{display:flex;align-items:center;gap:7px;min-width:0}' +
      '#um-cardinal-rolling .um-cr-box{display:inline-flex;align-items:center;justify-content:center;width:14px;height:14px;border-radius:4px;border:1px solid rgba(255,255,255,.32);font:700 10px/1 ui-monospace,monospace;color:#5fd690;flex-shrink:0}' +
      '#um-cardinal-rolling .um-cr-row[aria-checked="true"] .um-cr-box{border-color:#5fd690;background:rgba(95,214,144,.22)}' +
      '#um-cardinal-rolling .um-cr-lbl{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '#um-cardinal-rolling .um-cr-row-r{display:flex;align-items:center;gap:6px;flex-shrink:0}' +
      '#um-cardinal-rolling .um-cr-cov{font:600 10.5px/1 ui-monospace,monospace;color:#93a8c3}' +
      '#um-cardinal-rolling .um-cr-foot{position:sticky;bottom:0;z-index:2;padding:8px 10px;background:rgba(11,16,26,.98);border-top:1px solid rgba(255,255,255,.10);display:flex;align-items:center;justify-content:space-between;gap:8px}' +
      '#um-cardinal-rolling .um-cr-link{display:inline-flex;align-items:center;gap:5px;color:#f0d482;text-decoration:none;font:600 11.5px/1.2 system-ui,sans-serif}' +
      '#um-cardinal-rolling .um-cr-link:hover{text-decoration:underline;color:#ffe69b}' +
      '#um-cardinal-rolling .um-cr-stat{font:600 10px/1 ui-monospace,monospace;color:#7f95b2}' +

      /* Canvas Cardinal Overlay HUD: shown ONLY when summoned */
      '#stage{position:relative!important}#um-cardinal-hud{position:absolute!important;left:12px!important;right:12px!important;top:10px!important;bottom:auto!important;z-index:40!important;pointer-events:none;display:flex;flex-direction:column;gap:6px;max-width:780px;margin:0 auto}' +
      '#um-cardinal-hud[hidden]{display:none!important}' +
      '#um-cardinal-hud .um-c-bar{pointer-events:auto;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 14px;padding:7px 12px;border-radius:10px;background:rgba(10,14,22,.90);border:1px solid rgba(232,200,114,.38);backdrop-filter:blur(8px);color:#e6eef8;font:500 12px/1.3 system-ui,-apple-system,sans-serif}' +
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
      '#um-cardinal-hud button.um-card-obj{display:flex;flex-direction:column;align-items:stretch;gap:4px;padding:9px 12px;border-radius:10px;text-align:left;background:rgba(12,17,27,.93);border:1px solid rgba(255,255,255,.16);color:#eaf1fa;cursor:pointer;font:500 12px/1.3 system-ui,-apple-system,sans-serif}' +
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

  /* ---- Top-Line Cardinal Button (existing slot, NEVER invents a new button) ---- */
  function ensureTopButton() {
    var nav = $('um-universes');
    if (!nav) return null;
    var btn = $('um-cardinal-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'um-cardinal-btn';
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.setAttribute('data-um-cardinal-summon', '1');
      btn.textContent = '⚖ Cardinaux';
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        var scope = getActiveScope();
        if (!scope || scope.memberIds.length < 2) return;
        toggleMenu();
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
    var available = !!(scope && scope.memberIds && scope.memberIds.length >= 2);
    var isOn = !!STATE.active;
    btn.setAttribute('data-um-available', available ? '1' : '0');
    btn.setAttribute('aria-disabled', available ? 'false' : 'true');
    btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
    btn.setAttribute('aria-expanded', STATE.menuOpen ? 'true' : 'false');
    btn.setAttribute('data-um-context', scope.context);
    if (available) btn.classList.add('um-card-avail');
    else btn.classList.remove('um-card-avail');

    var ctxLabel = scope.context === 'class2'
      ? ('Classe 2 · ' + scope.name)
      : (scope.context === 'class3' ? ('Classe 3 · ' + scope.name) : ('Univers · ' + scope.name));
    btn.title = available
      ? ('Choisir l’analyse à cardinaliser (50/50 par poids) — ' + ctxLabel)
      : ('Cardinaux indisponibles (< 2 entités) — ' + ctxLabel);
    btn.setAttribute('aria-label', 'Cardinaux (' + ctxLabel + ')');
  }

  /* ---- Rolling Window Directly Underneath #um-cardinal-btn ---- */
  function ensureRollingWindow() {
    var win = $('um-cardinal-rolling');
    if (!win) {
      win = document.createElement('div');
      win.id = 'um-cardinal-rolling';
      win.setAttribute('role', 'dialog');
      win.setAttribute('aria-label', 'Sélection des analyses à cardinaliser');
      win.hidden = true;
      dockRollingWindow(win);

      /* v21.92 (Éric, 20 déc. 2026, 16 h 14) : la fenêtre Cardinaux est ancrée dans le panneau de droite ;
         la scène 3D reste libre — un clic sur la scène ne ferme PAS la fenêtre. Fermeture : #um-cardinal-btn, ← Retour, Échap. */

      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && STATE.menuOpen) closeMenu();
      }, KEEP);

      window.addEventListener('resize', positionRollingWindow, KEEP);
      window.addEventListener('scroll', positionRollingWindow, true);
    }
    return win;
  }

  /* ---- Dock into the Hub right panel (#right), never floating over #stage ---- */
  function dockRollingWindow(win) {
    win = win || $('um-cardinal-rolling');
    var right = $('right');
    if (!win) return right;
    var host = right || document.body;
    if (win.parentNode !== host) host.appendChild(win);
    return right;
  }

  function setDocked(on) {
    var right = dockRollingWindow();
    if (!right) return;
    if (on) {
      right.classList.add('um-cardinal-dock');
      if (DOCK.prevNoR === null) {
        var app = right.closest ? right.closest('.app') : null;
        DOCK.prevNoR = !!(app && app.classList.contains('noR'));
        if (DOCK.prevNoR) app.classList.remove('noR');
      }
      right.scrollTop = 0;
    } else {
      right.classList.remove('um-cardinal-dock');
      if (DOCK.prevNoR) {
        var app2 = right.closest ? right.closest('.app') : null;
        if (app2) app2.classList.add('noR');
      }
      DOCK.prevNoR = null;
    }
  }

  function positionRollingWindow() {
    var win = $('um-cardinal-rolling');
    if (!win) return;
    dockRollingWindow(win);
    win.style.left = '';
    win.style.top = '';
    win.style.maxHeight = '';
  }

  function positionRollingWindowLegacy() {
    var win = $('um-cardinal-rolling');
    var btn = $('um-cardinal-btn');
    if (!win || !btn || win.hidden) return;
    var r = btn.getBoundingClientRect();
    var w = Math.min(336, window.innerWidth - 16);
    var left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    var top = Math.round(r.bottom + 6);
    var maxH = Math.max(180, Math.min(360, window.innerHeight - top - 12));
    win.style.left = left + 'px';
    win.style.top = top + 'px';
    win.style.maxHeight = maxH + 'px';
  }

  function openMenu() {
    loadSecData();
    STATE.menuOpen = true;
    setDocked(true);
    renderRollingWindow();
    var win = ensureRollingWindow();
    win.hidden = false;
    positionRollingWindow();
    syncButtonState();
    return true;
  }

  function closeMenu() {
    STATE.menuOpen = false;
    var win = $('um-cardinal-rolling');
    if (win) win.hidden = true;
    setDocked(false);
    syncButtonState();
    return false;
  }

  function toggleMenu() {
    return STATE.menuOpen ? closeMenu() : openMenu();
  }

  function sameSet(a, b) {
    if (a.length !== b.length) return false;
    var s = {};
    for (var i = 0; i < a.length; i++) s[a[i]] = true;
    for (var j = 0; j < b.length; j++) if (!s[b[j]]) return false;
    return true;
  }

  function applySelection(ids) {
    STATE.selectedIds = ids.slice();
    if (!STATE.selectedIds.length) {
      dismiss();
    } else {
      summon({ selectedIds: STATE.selectedIds });
    }
    if (STATE.menuOpen) renderRollingWindow();
  }

  function renderRollingWindow() {
    var win = ensureRollingWindow();
    var scope = getActiveScope();
    var cat = buildScopeCatalog(scope);
    var allIds = cat.analyses.map(function (a) { return a.id; });
    var mktIds = cat.analyses.filter(function (a) { return a.group === 'market'; }).map(function (a) { return a.id; });
    var secIds = cat.analyses.filter(function (a) { return a.group === 'sec'; }).map(function (a) { return a.id; });
    var xyzIds = ['X_RET', 'Y_VOL', 'Z_DRIFT'].filter(function (id) { return allIds.indexOf(id) >= 0; });

    var activeSet = {};
    for (var s = 0; s < STATE.selectedIds.length; s++) activeSet[STATE.selectedIds[s]] = true;

    var presetsHtml = '';
    if (cat.hasDeepFinance) {
      var presets = [
        { key: 'all',  label: 'Tout (18)',           ids: allIds },
        { key: 'mkt',  label: 'Marché (9)',          ids: mktIds },
        { key: 'sec',  label: 'Fondamentaux SEC (9)', ids: secIds },
        { key: 'xyz',  label: 'Noyau X·Y·Z',         ids: xyzIds },
        { key: 'rev',  label: 'Revenus (REV)',       ids: ['REV'] }
      ];
      presetsHtml = presets.map(function (p) {
        var on = sameSet(STATE.selectedIds, p.ids);
        return '<button type="button" class="um-cr-pre" data-preset="' + esc(p.key) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + esc(p.label) + '</button>';
      }).join('');
    } else {
      var onAll = sameSet(STATE.selectedIds, allIds);
      presetsHtml =
        '<button type="button" class="um-cr-pre" data-preset="all" aria-pressed="' + (onAll ? 'true' : 'false') + '">Toutes (' + allIds.length + ')</button>' +
        '<button type="button" class="um-cr-pre" data-preset="auto" aria-pressed="' + (STATE.active && !STATE.selectedIds.length ? 'true' : 'false') + '">Auto (discriminance)</button>';
    }

    function renderGroup(title, meta, items) {
      if (!items.length) return '';
      return '<div class="um-cr-grp"><span>' + esc(title) + '</span><span>' + esc(meta) + '</span></div>' +
        '<div class="um-cr-list">' +
        items.map(function (a) {
          var checked = !!activeSet[a.id];
          var disabled = a.coverage < 2;
          return '<button type="button" class="um-cr-row" role="menuitemcheckbox" data-aid="' + esc(a.id) + '" aria-checked="' + (checked ? 'true' : 'false') + '"' + (disabled ? ' disabled' : '') + '>' +
            '<span class="um-cr-row-l">' +
              '<span class="um-cr-box">' + (checked ? '✓' : '') + '</span>' +
              '<span class="um-cr-lbl">' + esc(a.label) + '</span>' +
            '</span>' +
            '<span class="um-cr-row-r">' +
              '<span class="um-cr-cov">' + a.coverage + '/' + scope.memberIds.length + '</span>' +
            '</span>' +
          '</button>';
        }).join('') +
        '</div>';
    }

    var bodyHtml = '';
    if (cat.hasDeepFinance) {
      bodyHtml += renderGroup('Marché (9)', 'Prix & volume', cat.analyses.filter(function (a) { return a.group === 'market'; }));
      bodyHtml += renderGroup('Fondamentaux SEC EDGAR (9)', 'Réel · null jamais inventé', cat.analyses.filter(function (a) { return a.group === 'sec'; }));
    } else {
      bodyHtml += renderGroup('Analyses actives du Hub', scope.memberIds.length + ' entités', cat.analyses);
    }

    var mixSummary = STATE.selectedIds.length
      ? (STATE.selectedIds.length + ' analyse' + (STATE.selectedIds.length > 1 ? 's' : '') + ' sélectionnée' + (STATE.selectedIds.length > 1 ? 's' : ''))
      : 'Cliquer une ou plusieurs analyses';

    win.innerHTML =
      '<div class="um-cr-head">' +
        '<div class="um-cr-title">' +
          '<b>⚖ Cardinaliser · ' + esc(scope.cls) + ' · ' + esc(scope.name) + '</b>' +
          '<span>' + esc(mixSummary) + ' · C3 fixe (1,1,1)/(0,0,0)/(-1,-1,-1)</span>' +
        '</div>' +
        '<div class="um-cr-hact">' +
          (STATE.active ? '<button type="button" class="um-cr-hbtn danger" data-act="dismiss" title="Relâcher les Cardinaux">Relâcher</button>' : '') +
          '<button type="button" class="um-cr-back" data-act="close" aria-label="Retour au panneau de droite" title="Fermer · retour au panneau de droite">← Retour</button>' +
        '</div>' +
      '</div>' +
      '<div class="um-cr-presets">' + presetsHtml + '</div>' +
      renderDockResults() +
      bodyHtml +
      '<div class="um-cr-foot">' +
        '<a class="um-cr-link" href="./noyau/" target="_blank" rel="noopener">Ouvrir le noyau complet →</a>' +
        '<span class="um-cr-foot-r">' +
          '<span class="um-cr-stat">50/50 poids · C3 Δ=0</span>' +
          '<button type="button" class="um-cr-apply" data-act="close">Appliquer &amp; retour</button>' +
        '</span>' +
      '</div>';

    // Wire header actions
    var hBtns = win.querySelectorAll('.um-cr-hbtn, .um-cr-back');
    for (var hb = 0; hb < hBtns.length; hb++) {
      hBtns[hb].addEventListener('click', function (e) {
        e.stopPropagation();
        var act = this.getAttribute('data-act');
        if (act === 'dismiss') {
          STATE.selectedIds = [];
          dismiss();
          renderRollingWindow();
        } else if (act === 'close') {
          closeMenu();
        }
      }, KEEP);
    }

    // Wire presets
    var pBtns = win.querySelectorAll('.um-cr-pre');
    for (var pb = 0; pb < pBtns.length; pb++) {
      pBtns[pb].addEventListener('click', function (e) {
        e.stopPropagation();
        var key = this.getAttribute('data-preset');
        if (key === 'all') applySelection(allIds);
        else if (key === 'mkt') applySelection(mktIds);
        else if (key === 'sec') applySelection(secIds);
        else if (key === 'xyz') applySelection(xyzIds);
        else if (key === 'rev') applySelection(['REV']);
        else if (key === 'auto') {
          STATE.selectedIds = [];
          summon({ mode: 'auto' });
          renderRollingWindow();
        }
      }, KEEP);
    }

    // Wire individual analysis rows (single or multi-select)
    var rows = win.querySelectorAll('.um-cr-row');
    for (var ri = 0; ri < rows.length; ri++) {
      rows[ri].addEventListener('click', function (e) {
        e.stopPropagation();
        var aid = this.getAttribute('data-aid');
        if (!aid) return;
        var next = STATE.selectedIds.slice();
        var idx = next.indexOf(aid);
        if (idx >= 0) next.splice(idx, 1);
        else next.push(aid);
        applySelection(next);
      }, KEEP);
    }

    var closeBtns = win.querySelectorAll('.um-cr-apply');
    for (var cb = 0; cb < closeBtns.length; cb++) {
      closeBtns[cb].addEventListener('click', function (e) {
        e.stopPropagation();
        closeMenu();
      }, KEEP);
    }
    var rcards = win.querySelectorAll('.um-cr-res button.um-card-obj');
    for (var rc = 0; rc < rcards.length; rc++) {
      rcards[rc].addEventListener('click', function (e) {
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

    positionRollingWindow();
  }

  /* ---- Cardinal results (50/50 weight split + ⚖+/⚖− cards), shown INSIDE the docked right-panel window ---- */
  function renderDockResults() {
    if (!STATE.active || !STATE.evaluation) {
      return '<div class="um-cr-res" data-empty="1"><div class="um-cr-res-h">Résultats cardinaux</div>' +
        '<div class="um-cr-kvs"><span>Choisir une ou plusieurs analyses pour convoquer ⚖+ / ⚖−.</span></div></div>';
    }
    var ev = STATE.evaluation;
    var fA = ev.families[0];
    var fB = ev.families[1];
    var orph = ev.orphan_cut_status || {};
    return '<div class="um-cr-res">' +
      '<div class="um-cr-res-h">Résultats cardinaux · ' + esc(STATE.scopeName || '') + '</div>' +
      '<div class="um-cr-kvs">' +
        '<span>Analyse: <b>' + esc(ev.axis_label || ev.cardinal_axis) + '</b> (D=' + fmtNum(ev.discriminability) + ')</span>' +
        '<span>θ*: <b>' + fmtNum(ev.cutter_coordinate) + '</b></span>' +
        '<span>C3 Δ: <b>' + Number(ev.class3_max_disp || 0).toFixed(1) + '</b></span>' +
        '<span>Orphelins: <b>X:' + esc(orph.x_extreme) + ' Y:' + esc(orph.y_extreme) + ' Z:' + esc(orph.z_extreme) + '</b></span>' +
      '</div>' +
      '<div><div class="um-cr-mlab"><span>Poids 50/50</span><span>' + fmtPct(fA.weight_share) + ' / ' + fmtPct(fB.weight_share) + '</span></div>' +
        '<div class="um-cr-track"><i class="a" style="width:' + (fA.weight_share * 100).toFixed(2) + '%"></i><i class="b" style="width:' + (fB.weight_share * 100).toFixed(2) + '%"></i></div></div>' +
      '<div><div class="um-cr-mlab"><span>Membres</span><span>' + fA.member_count + ' / ' + fB.member_count + '</span></div>' +
        '<div class="um-cr-track"><i class="a" style="width:' + (fA.member_share * 100).toFixed(2) + '%"></i><i class="b" style="width:' + (fB.member_share * 100).toFixed(2) + '%"></i></div></div>' +
      '<div class="um-cr-pair">' +
        [fA, fB].map(function (f) {
          var cid = 'cardw:' + STATE.scopeKey + ':' + f.side;
          var rn = f.renormalized;
          var cStr = rn
            ? (rn.phi_label + ' (' + fmtNum(rn.coord[0]) + ', ' + fmtNum(rn.coord[1]) + ', ' + fmtNum(rn.coord[2]) + ')')
            : ('vec (' + fmtNum(f.consolidated_vector.x) + ', ' + fmtNum(f.consolidated_vector.y) + ', ' + fmtNum(f.consolidated_vector.z) + ')');
          return '<button type="button" class="um-card-obj" data-side="' + esc(f.side) + '" data-cid="' + esc(cid) + '" aria-pressed="false">' +
            '<div class="top"><span class="title">' + esc(f.tag) + ' · ' + esc(f.name) + '</span>' +
              '<span class="share">' + fmtPct(f.weight_share) + ' poids</span></div>' +
            '<div class="sub"><span>' + f.member_count + ' / ' + ev.total_members + ' (' + fmtPct(f.member_share) + ')</span>' +
              '<span>C3 ' + esc(cStr) + '</span></div>' +
          '</button>';
        }).join('') +
      '</div>' +
    '</div>';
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
    var hud = $('um-cardinal-hud');
    if (hud) { hud.hidden = true; hud.innerHTML = ''; }
    if (STATE.menuOpen) renderRollingWindow();
    return;
    hud = ensureHud();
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
          '<span class="um-c-kv">Analyse: <b>' + esc(ev.axis_label || ev.cardinal_axis) + '</b> (D=' + fmtNum(ev.discriminability) + ')</span>' +
          '<span class="um-c-kv">θ*: <b>' + fmtNum(ev.cutter_coordinate) + '</b></span>' +
          '<span class="um-c-kv">C3 Δ: <b>' + ev.class3_max_disp.toFixed(1) + '</b></span>' +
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
          var rn = f.renormalized;
          var cStr = rn
            ? (rn.phi_label + ' (' + fmtNum(rn.coord[0]) + ', ' + fmtNum(rn.coord[1]) + ', ' + fmtNum(rn.coord[2]) + ')')
            : ('vec (' + fmtNum(f.consolidated_vector.x) + ', ' + fmtNum(f.consolidated_vector.y) + ', ' + fmtNum(f.consolidated_vector.z) + ')');
          return '<button type="button" class="um-card-obj" data-side="' + esc(f.side) + '" data-cid="' + esc(cid) + '" aria-pressed="false">' +
            '<div class="top">' +
              '<span class="title">' + esc(f.tag) + ' · ' + esc(f.name) + '</span>' +
              '<span class="share">' + fmtPct(f.weight_share) + ' weight</span>' +
            '</div>' +
            '<div class="sub">' +
              '<span>' + f.member_count + ' / ' + ev.total_members + ' (' + fmtPct(f.member_share) + ')</span>' +
              '<span>C3 ' + esc(cStr) + '</span>' +
            '</div>' +
          '</button>';
        }).join('') +
      '</div>';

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
    if (!sys || !agg) return null;

    var scope = getActiveScope();
    var cat = buildScopeCatalog(scope);
    var analyses = (opts.selectedIds && opts.selectedIds.length) ? cat.analyses : (cat.analyses.length ? cat.analyses : cat.nativeAnalyses);
    if (!analyses.length) return null;

    var names = (agg.c1Items || []).map(function (it) { return it.name; });
    var probe = safe(function () { return window.__umProbe(); }, null);
    var mode = opts.mode || STATE.mode || 'auto';

    var ev = evaluateCardinal({
      analyses: analyses,
      xyzAnalyses: cat.nativeAnalyses,
      memberIds: scope.memberIds,
      names: names,
      mode: mode,
      openK: probe && probe.open != null ? probe.open : 0,
      selectedKs: opts.selectedKs || null,
      selectedIds: opts.selectedIds || null,
      pathPrefix: scope.pathPrefix
    });
    if (!ev) return null;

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
      menuOpen: STATE.menuOpen,
      sys: STATE.sys || getSysId(),
      context: STATE.active ? STATE.context : getActiveScope().context,
      scope: STATE.active ? STATE.scopeName : getActiveScope().name,
      mode: STATE.mode,
      selected_ids: STATE.selectedIds.slice(),
      cardinal_axis: ev ? ev.cardinal_axis : null,
      cutter_coordinate: ev ? ev.cutter_coordinate : null,
      orphan_cut_status: ev ? ev.orphan_cut_status : null,
      class3_max_disp: ev ? ev.class3_max_disp : 0,
      families: ev ? ev.families : null,
      evaluation: ev
    });
  }

  /* ---- Public Read-Only API + Pure Helpers ---- */
  window.__umCardinal = Object.freeze({
    version: '21.91.1',
    state: getState,
    summon: summon,
    dismiss: dismiss,
    toggle: toggle,
    openMenu: openMenu,
    closeMenu: closeMenu,
    toggleMenu: toggleMenu,
    selectAnalyses: applySelection,
    setMode: function (m) {
      if (['auto', 'open', 'single', 'multi', 'all'].indexOf(m) >= 0) STATE.mode = m;
      return STATE.mode;
    },
    class3Frame: class3Frame,
    renormalizeEntityFromAnalyses: renormalizeEntityFromAnalyses,
    partitionByWeight: partitionByWeight,
    detectOrphans: detectOrphans,
    solveTorsionTheta: solveTorsionTheta,
    evaluateCardinal: evaluateCardinal
  });

  /* ---- Boot (strictly passive: NEVER auto-summons) ---- */
  function tick() {
    injectStyles();
    ensureTopButton();
    loadSecData();
    var sys = getSysId();
    if (sys && STATE.sys && sys !== STATE.sys) {
      STATE.active = false;
      STATE.evaluation = null;
      STATE.selectedIds = [];
      STATE.sys = sys;
      renderHud();
      if (STATE.menuOpen) renderRollingWindow();
    } else if (sys && !STATE.sys) {
      STATE.sys = sys;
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
