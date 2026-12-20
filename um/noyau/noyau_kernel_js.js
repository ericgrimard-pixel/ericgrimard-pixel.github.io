//======================================================================
// Universal Metaphor — Noyau (Kernel) JS Mirror
// File: /workspace/noyau-kernel/web/noyau_kernel_js.js
// Exact IEEE 754 double parity (< 1e-12) with fortran/noyau_core.f90
// Works in browser (window.NoyauJS) and Node.js (module.exports).
//======================================================================
(function (root) {
  "use strict";

  const PI = 3.14159265358979323846;
  const PHI = 1.61803398874989484820;
  const ZCUTS = [
    -0.8416212335729143,
    -0.2533471031357997,
     0.2533471031357997,
     0.8416212335729143,
  ];

  function cArch(t) {
    return (PI * t - Math.sin(PI * t)) / PI;
  }

  function dArch(t) {
    return 1.0 - cArch(1.0 - t);
  }

  function sFull(t) {
    return t - Math.sin(2.0 * PI * t) / (2.0 * PI);
  }

  function fcurveEval(x0, x1, t, family) {
    const delta = x1 - x0;
    if (Math.abs(delta) <= 1e-300) return x0;
    if (family === 0) {
      const u = delta > 0 ? (1.0 - (1.0 - t) * (1.0 - t)) : (t * t);
      return x0 + delta * u;
    }
    if (family === 1) {
      const u = delta > 0 ? dArch(t) : cArch(t);
      return x0 + delta * u;
    }
    if (family === 2) {
      return x0 + delta * cArch(t);
    }
    if (family === 3) {
      return x0 + delta * sFull(t);
    }
    return x0 + delta * t;
  }

  function mirrorCheck(x0, x1, family, nSteps) {
    let spatialErr = 0.0;
    let mirrorTimeErr = 0.0;
    let d4FoldErr = 0.0;
    const delta = Math.abs(x1 - x0);
    if (delta <= 1e-15) {
      return { spatialErr, mirrorTimeErr, d4FoldErr };
    }
    const ns = Math.max(nSteps | 0, 1);
    const mid = 0.5 * (x0 + x1);
    const folds = [1.0 / Math.sqrt(2.0), 1.0 / Math.sqrt(3.0), 1.0 / PHI];

    for (let k = 0; k <= ns; k++) {
      const t = k / ns;
      const ft = fcurveEval(x0, x1, t, family);
      const fmt = fcurveEval(-x0, -x1, t, family);
      const fmtRev = fcurveEval(-x0, -x1, 1.0 - t, family);

      const eSp = Math.abs((-ft) - fmt) / delta;
      if (eSp > spatialErr) spatialErr = eSp;

      const eMt = Math.abs((fmtRev + mid) - (ft - mid)) / delta;
      if (eMt > mirrorTimeErr) mirrorTimeErr = eMt;

      for (let j = 0; j < 3; j++) {
        const a = folds[j];
        const fa = fcurveEval(a * x0, a * x1, t, family);
        const eD4 = Math.abs(fa - a * ft) / (a * delta);
        if (eD4 > d4FoldErr) d4FoldErr = eD4;
      }
    }
    return { spatialErr, mirrorTimeErr, d4FoldErr };
  }

  function gaussian5Zone(val, mean, sd) {
    if (sd <= 1e-15) return 3;
    const z = (val - mean) / sd;
    let zone = 1;
    for (let k = 0; k < 4; k++) {
      if (z >= ZCUTS[k]) zone = k + 2;
    }
    return zone;
  }

  function fourierK1Slope(y) {
    const m = y.length;
    if (m <= 1) return 0.0;
    let acc = 0.0;
    const denom = m - 1;
    for (let j = 0; j < m; j++) {
      acc += y[j] * Math.cos(PI * j / denom);
    }
    return -2.0 * acc / m;
  }

  function hypercube24(branches24, nLen) {
    const eps = 1e-9;
    const faceScores = [0, 0, 0];
    const shortSlopes = [0, 0, 0];
    if (nLen < 4) {
      return { faceScores, longSlope: 0, shortSlopes, confirmed: false, faceZones: [3, 3, 3] };
    }
    const globalS = new Array(nLen);
    for (let i = 0; i < nLen; i++) {
      let s = 0;
      for (let b = 0; b < 24; b++) s += branches24[b * nLen + i];
      globalS[i] = s / 24.0;
    }
    const longSlope = fourierK1Slope(globalS);

    const startIdx = Math.floor(nLen / 2);
    let agreeCnt = 0;
    const faceZones = [3, 3, 3];

    for (let f = 0; f < 3; f++) {
      const faceS = new Array(nLen);
      let sum = 0;
      for (let i = 0; i < nLen; i++) {
        let s = 0;
        for (let a = 0; a < 8; a++) s += branches24[(f * 8 + a) * nLen + i];
        faceS[i] = s / 8.0;
        sum += faceS[i];
      }
      const mu = sum / nLen;
      let v2 = 0;
      for (let i = 0; i < nLen; i++) {
        const d = faceS[i] - mu;
        v2 += d * d;
      }
      const sd = Math.sqrt(v2 / Math.max(nLen - 1, 1));
      faceScores[f] = sd > 1e-12 ? (faceS[nLen - 1] - mu) / sd : 0.0;
      faceZones[f] = gaussian5Zone(faceScores[f], 0.0, 1.0);

      shortSlopes[f] = fourierK1Slope(faceS.slice(startIdx));
      if (Math.abs(longSlope) > eps && Math.abs(shortSlopes[f]) > eps) {
        if (longSlope * shortSlopes[f] > 0.0) agreeCnt++;
      }
    }
    const meanShort = (shortSlopes[0] + shortSlopes[1] + shortSlopes[2]) / 3.0;
    const confirmed = (Math.abs(longSlope) > eps && agreeCnt >= 2 && (longSlope * meanShort > 0.0));
    return { faceScores, faceZones, longSlope, shortSlopes, confirmed };
  }

  function cardinalSplit(weights) {
    const n = weights.length;
    if (n <= 0) return { splitIdx: 0, leftPct: 0, rightPct: 0, cutterCoord: 0 };
    let total = 0;
    for (let i = 0; i < n; i++) total += Math.abs(weights[i]);
    if (total <= 1e-15) {
      const idx = Math.max(1, Math.floor(n / 2));
      return { splitIdx: idx, leftPct: 50, rightPct: 50, cutterCoord: idx / n };
    }
    const half = 0.5 * total;
    let cum = 0;
    let bestDiff = 1e300;
    let bestK = 1;
    let bestCum = Math.abs(weights[0]);
    for (let i = 0; i < Math.max(n - 1, 1); i++) {
      cum += Math.abs(weights[i]);
      const diff = Math.abs(cum - half);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestK = i + 1;
        bestCum = cum;
      }
    }
    const leftPct = 100.0 * (bestCum / total);
    return {
      splitIdx: bestK,
      leftPct,
      rightPct: 100.0 - leftPct,
      cutterCoord: bestK / n,
    };
  }

  function bbbShadowPass(signal, nShadows, nGens, seed) {
    const n = signal.length;
    if (n < 6) return { meanMinusSd: 0, consensusHits: 0, score: 0 };
    const ns = Math.max(nShadows | 0, 4);
    const ng = Math.max(nGens | 0, 1);
    const half = Math.floor(n / 2);
    const nPres = n - half;

    let sumPast = 0, loPast = Infinity, hiPast = -Infinity;
    for (let i = 0; i < half; i++) {
      const v = signal[i];
      sumPast += v;
      if (v < loPast) loPast = v;
      if (v > hiPast) hiPast = v;
    }
    const muPast = sumPast / half;
    let vPast = 0;
    for (let i = 0; i < half; i++) {
      const d = signal[i] - muPast;
      vPast += d * d;
    }
    let sdPast = Math.sqrt(vPast / Math.max(half - 1, 1));
    if (sdPast < 1e-12) sdPast = 1e-12;

    let sumPres = 0;
    for (let i = half; i < n; i++) sumPres += signal[i];
    const muPres = sumPres / nPres;
    const driftZ = Math.abs(muPres - muPast) / sdPast;

    const MOD_M = 2147483647;
    const MULT_A = 48271;
    let hits = 0;
    let passSum = 0;

    for (let p = 1; p <= 5; p++) {
      let rng = ((Math.abs(seed) + p * 104729) % 2147483646) + 1;
      const shScores = new Array(ns);
      let sm = 0;
      for (let s = 0; s < ns; s++) {
        const stepDir = (s % 4 < 3) ? 1.0 : -1.0;
        let pos = muPast;
        let errAcc = 0.0;
        for (let g = 0; g < ng; g++) {
          rng = (rng * MULT_A) % MOD_M;
          if (rng <= 0) rng = 1;
          const u = rng / MOD_M;
          const target = signal[half + (g % nPres)];
          const nudge = stepDir * (0.05 + 0.15 * u) * (target - pos);
          pos += nudge;
          if (pos < loPast) pos = loPast;
          if (pos > hiPast) pos = hiPast;
          errAcc += Math.abs(target - pos) / sdPast;
        }
        shScores[s] = -(errAcc / ng);
        sm += shScores[s];
      }
      sm /= ns;
      let sv = 0;
      for (let s = 0; s < ns; s++) {
        const d = shScores[s] - sm;
        sv += d * d;
      }
      const ssd = Math.sqrt(sv / Math.max(ns - 1, 1));
      const mmsd = sm - ssd;
      passSum += mmsd;
      if (mmsd < -2.0) hits++;
    }
    const meanMinusSd = passSum / 5.0;
    return {
      meanMinusSd,
      consensusHits: hits,
      score: meanMinusSd - 0.15 * driftZ,
    };
  }


  // ------------------------------------------------------------------
  // Fixed Class 3 frame, phi fields, lambda placement, renormalization
  // Rule: LOCKED (Eric, voice, 20 Dec 2026 1:29 AM). Arithmetic: SPEC.
  // attrs / refAttrs: row-major [member][attr]; rawCoords: row-major [i][3]
  // ------------------------------------------------------------------
  function class3Frame() {
    return [[1.0, 1.0, 1.0], [0.0, 0.0, 0.0], [-1.0, -1.0, -1.0]];
  }

  function phiSignOf(c) {
    const p = (c[0] + c[1] + c[2]) / 3.0;
    if (p > 1e-15) return 1;
    if (p < -1e-15) return -1;
    return 0;
  }

  function renormalizeEntity(attrs, refAttrs, nMembers, nRef, nAttrs, entityClass) {
    const coord = [0, 0, 0];
    if (nMembers <= 0 || nRef <= 0 || nAttrs <= 0) return { coord, phi: 0, normWeight: 0 };
    if (entityClass === -2147483647) return { coord, phi: 0, normWeight: 0 };
    const acc = [0, 0, 0];
    const cnt = [0, 0, 0];
    let sq = 0;
    for (let j = 0; j < nAttrs; j++) {
      let muM = 0;
      for (let i = 0; i < nMembers; i++) muM += attrs[i * nAttrs + j];
      muM = muM / nMembers;
      let muR = 0;
      for (let i = 0; i < nRef; i++) muR += refAttrs[i * nAttrs + j];
      muR = muR / nRef;
      let sd = 0;
      for (let i = 0; i < nRef; i++) {
        const d = refAttrs[i * nAttrs + j] - muR;
        sd += d * d;
      }
      sd = Math.sqrt(sd / nRef);
      const z = sd > 1e-15 ? muM / sd : 0.0;
      const ax = (j % 3);
      acc[ax] += z;
      cnt[ax] += 1;
      sq += z * z;
    }
    for (let ax = 0; ax < 3; ax++) {
      if (cnt[ax] > 0) coord[ax] = Math.tanh(acc[ax] / cnt[ax]);
    }
    const rms = Math.sqrt(sq / nAttrs);
    return { coord, phi: phiSignOf(coord), normWeight: rms / (1.0 + rms) };
  }

  function placeLambdas(rawCoords, nLambda) {
    const before = class3Frame().flat();
    const placed = [];
    const field = [];
    for (let i = 0; i < nLambda; i++) {
      const p = [Math.tanh(rawCoords[3 * i]), Math.tanh(rawCoords[3 * i + 1]), Math.tanh(rawCoords[3 * i + 2])];
      placed.push(p);
      field.push(phiSignOf(p));
    }
    const after = class3Frame().flat();
    let disp = 0;
    for (let k = 0; k < 9; k++) disp = Math.max(disp, Math.abs(after[k] - before[k]));
    return { placed, field, c3Disp: disp };
  }

  const api = {
    PI,
    PHI,
    ZCUTS,
    fcurveEval,
    mirrorCheck,
    gaussian5Zone,
    hypercube24,
    cardinalSplit,
    bbbShadowPass,
    class3Frame,
    phiSignOf,
    renormalizeEntity,
    placeLambdas,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.NoyauJS = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
