/* um/engine/hub-bbb-risk-field.js — Black Box Buster · Observateur de champ de risque (Risk-Field Observer)
   Éric Grimard, voix, 2 janv. 2027, 2 h 37 – 2 h 38 (Toronto) :
   « We stop at one moment in time during the flow... we take a class two object and we push it somewhere else.
   Completely artificially, but because of our lines of tension, we can observe what that absolutely improbable event
   would affect. How would it affect the system? »

   Mathématiques existantes du moteur uniquement (aucune physique inventée) :
   - cardinals()   : poids w_i = wOf(j), poids cardinal W_c = CW[q], effondrement pondéré CV[c] = Σ(w_i·V[i]) / W_c
   - thrDelta()    : couplage Classe 2 → Classe 1, Δ_i = (Σ_{c∈C2(i)} w_c·Δ_c) / (Σ_{c∈C2(i)} w_c) ; ici c* seul déplacé ⇒ α_i = w_{c*} / Σ_{c∈C2(i)} w_c
   - thrEnd()      : borne normalisée clamp1(p_i + Δ_i) sur [-1, 1]³
   - z0Compute()   : dérive du centre Z0 = moyenne(C1 + C2 [si z0c2] + C3 [si z0c3])
   - c4live()      : tension centre-extérieur d_k = ‖p_k − Z0‖, delta Δτ_k = ‖p_k' − Z0'‖ − ‖p_k − Z0‖
   - containXYZ()  : confinement strict dans les bornes X/Y/Z (azimut [AZ(-1), AZ(+1)], rayon [1, 3], hauteur [-YST, +YST])
*/
(function(){
  'use strict';

  var RF = null;
  var ST = {
    open: false,
    frozen: false,
    placeMode: false,
    cIdx: -1,
    snap: null,
    originNorm: null,
    targetNorm: null,
    lastResult: null,
    group: null,
    panel: null,
    styleAdded: false,
    pointerBound: false
  };

  function clamp(v, lo, hi){ return v < lo ? lo : (v > hi ? hi : v); }
  function f3(v){ return Number.isFinite(v) ? (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(3) : '—'; }
  function f2(v){ return Number.isFinite(v) ? v.toFixed(2) : '—'; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  function worldToNorm(rf, x, y, z){
    var r = Math.hypot(x, z);
    var Z = rf.clamp1(2 - r);
    var a = Math.atan2(x, -z);
    if(a < 0) a += 2 * Math.PI;
    var X = rf.clamp1((a - Math.PI) / (Math.PI - rf.DMIN));
    var Y = rf.clamp1(y / (rf.YST || 1));
    return [X, Y, Z];
  }

  function normToWorld(rf, X, Y, Z){
    var cX = rf.clamp1(X), cY = rf.clamp1(Y), cZ = rf.clamp1(Z);
    var a = rf.AZ(cX), r = 2 - cZ;
    var p = [r * Math.sin(a), cY * (rf.YST || 1), -r * Math.cos(a)];
    rf.containXYZ(p);
    return p;
  }

  function currentSessionIdx(rf){
    var d = rf.S.ghost ? Math.round(rf.gCur()) : (rf.S.prog < 0.5 ? rf.S.T0 : rf.S.T1);
    return Math.max(0, Math.min(rf.F - 1, d | 0));
  }

  function objName(rf, kind, idx){
    if(kind === 2){
      var c = rf.CARDS[idx];
      return c ? (c.name || c.short || ('C2 #' + idx)) : ('C2 #' + idx);
    }
    var t = rf.TK[idx];
    return t ? (t.n || t.name || t.s || ('C1 #' + idx)) : ('C1 #' + idx);
  }

  function objShort(rf, kind, idx){
    if(kind === 2){
      var c = rf.CARDS[idx];
      return c ? (c.short || c.name || ('C2 #' + idx)) : ('C2 #' + idx);
    }
    var t = rf.TK[idx];
    return t ? (t.s || t.n || ('C1 #' + idx)) : ('C1 #' + idx);
  }

  function takeSnapshot(rf){
    var n1 = rf.O1.length, n2 = rf.O2.length;
    var o1Pos = new Float64Array(n1 * 3);
    var o1Face = new Float64Array(n1 * 4);
    var o1Edge = new Float64Array(n1 * 4);
    for(var i = 0; i < n1; i++){
      var o = rf.O1[i], p = o.root.position;
      o1Pos[i*3] = p.x; o1Pos[i*3+1] = p.y; o1Pos[i*3+2] = p.z;
      if(o.faceMat){ o1Face[i*4] = o.faceMat.color.r; o1Face[i*4+1] = o.faceMat.color.g; o1Face[i*4+2] = o.faceMat.color.b; o1Face[i*4+3] = o.faceMat.opacity; }
      if(o.edgeMat){ o1Edge[i*4] = o.edgeMat.color.r; o1Edge[i*4+1] = o.edgeMat.color.g; o1Edge[i*4+2] = o.edgeMat.color.b; o1Edge[i*4+3] = o.edgeMat.opacity; }
    }
    var o2Pos = new Float64Array(n2 * 3);
    var o2Face = new Float64Array(n2 * 4);
    var o2Edge = new Float64Array(n2 * 4);
    for(var c = 0; c < n2; c++){
      var oc = rf.O2[c], pc = oc.root.position;
      o2Pos[c*3] = pc.x; o2Pos[c*3+1] = pc.y; o2Pos[c*3+2] = pc.z;
      if(oc.faceMat){ o2Face[c*4] = oc.faceMat.color.r; o2Face[c*4+1] = oc.faceMat.color.g; o2Face[c*4+2] = oc.faceMat.color.b; o2Face[c*4+3] = oc.faceMat.opacity; }
      if(oc.edgeMat){ o2Edge[c*4] = oc.edgeMat.color.r; o2Edge[c*4+1] = oc.edgeMat.color.g; o2Edge[c*4+2] = oc.edgeMat.color.b; o2Edge[c*4+3] = oc.edgeMat.opacity; }
    }
    return {
      prog: rf.S.prog,
      playing: !!rf.S.playing,
      d: currentSessionIdx(rf),
      o1Pos: o1Pos, o1Face: o1Face, o1Edge: o1Edge,
      o2Pos: o2Pos, o2Face: o2Face, o2Edge: o2Edge,
      corePos: rf.core ? [rf.core.position.x, rf.core.position.y, rf.core.position.z] : null,
      z0Pos: rf.z0Mark ? [rf.z0Mark.position.x, rf.z0Mark.position.y, rf.z0Mark.position.z] : null
    };
  }

  function restoreSnapshot(rf, snap){
    if(!rf || !snap) return;
    for(var i = 0; i < rf.O1.length; i++){
      var o = rf.O1[i];
      o.root.position.set(snap.o1Pos[i*3], snap.o1Pos[i*3+1], snap.o1Pos[i*3+2]);
      if(o.faceMat){ o.faceMat.color.setRGB(snap.o1Face[i*4], snap.o1Face[i*4+1], snap.o1Face[i*4+2]); o.faceMat.opacity = snap.o1Face[i*4+3]; }
      if(o.edgeMat){ o.edgeMat.color.setRGB(snap.o1Edge[i*4], snap.o1Edge[i*4+1], snap.o1Edge[i*4+2]); o.edgeMat.opacity = snap.o1Edge[i*4+3]; }
    }
    for(var c = 0; c < rf.O2.length; c++){
      var oc = rf.O2[c];
      oc.root.position.set(snap.o2Pos[c*3], snap.o2Pos[c*3+1], snap.o2Pos[c*3+2]);
      if(oc.faceMat){ oc.faceMat.color.setRGB(snap.o2Face[c*4], snap.o2Face[c*4+1], snap.o2Face[c*4+2]); oc.faceMat.opacity = snap.o2Face[c*4+3]; }
      if(oc.edgeMat){ oc.edgeMat.color.setRGB(snap.o2Edge[c*4], snap.o2Edge[c*4+1], snap.o2Edge[c*4+2]); oc.edgeMat.opacity = snap.o2Edge[c*4+3]; }
    }
    if(rf.core && snap.corePos) rf.core.position.set(snap.corePos[0], snap.corePos[1], snap.corePos[2]);
    if(rf.z0Mark && snap.z0Pos) rf.z0Mark.position.set(snap.z0Pos[0], snap.z0Pos[1], snap.z0Pos[2]);
    rf.setProg(snap.prog);
    rf.S.playing = false;
    rf.updPlay();
  }

  function clearOverlay(){
    if(ST.group && RF && RF.WORLD){
      ST.group.traverse(function(obj){
        if(obj.geometry) try{ obj.geometry.dispose(); }catch(e){}
        if(obj.material){
          if(obj.material.map) try{ obj.material.map.dispose(); }catch(e){}
          try{ obj.material.dispose(); }catch(e){}
        }
      });
      RF.WORLD.remove(ST.group);
    }
    ST.group = null;
  }

  function makeBadgeSprite(THREE, text, subtext){
    var cv = document.createElement('canvas');
    cv.width = 512; cv.height = 112;
    var g = cv.getContext('2d');
    g.fillStyle = 'rgba(10, 16, 25, 0.90)';
    g.strokeStyle = '#e8c872';
    g.lineWidth = 4;
    if(g.roundRect){ g.beginPath(); g.roundRect(6, 6, 500, 100, 16); g.fill(); g.stroke(); }
    else { g.fillRect(6, 6, 500, 100); g.strokeRect(6, 6, 500, 100); }
    g.fillStyle = '#e8c872';
    g.font = '700 26px system-ui, sans-serif';
    g.textAlign = 'center';
    g.fillText(text, 256, 46);
    if(subtext){
      g.fillStyle = '#d9f1ff';
      g.font = '500 22px system-ui, sans-serif';
      g.fillText(subtext.slice(0, 34), 256, 82);
    }
    var tex = new THREE.CanvasTexture(cv);
    var mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    var sp = new THREE.Sprite(mat);
    sp.scale.set(0.95, 0.21, 1);
    sp.renderOrder = 12;
    return sp;
  }

  function heatColor(t){
    /* t in [0, 1]: cyan #7fd1ff -> gold #e8c872 -> coral #ff5d73 */
    t = clamp(t, 0, 1);
    if(t < 0.5){
      var u = t * 2;
      return [
        0.498 + (0.910 - 0.498) * u,
        0.820 + (0.784 - 0.820) * u,
        1.000 + (0.447 - 1.000) * u
      ];
    }
    var v = (t - 0.5) * 2;
    return [
      0.910 + (1.000 - 0.910) * v,
      0.784 + (0.365 - 0.784) * v,
      0.447 + (0.451 - 0.447) * v
    ];
  }

  function getClass2List(){
    if(!RF) return [];
    var out = [];
    for(var c = 0; c < RF.NC; c++){
      var card = RF.CARDS[c], oc = RF.O2[c];
      if(!card || !oc || !oc.root || !oc.root.visible) continue;
      var p = ST.snap ? [ST.snap.o2Pos[c*3], ST.snap.o2Pos[c*3+1], ST.snap.o2Pos[c*3+2]] : [oc.root.position.x, oc.root.position.y, oc.root.position.z];
      out.push({
        idx: c,
        name: objName(RF, 2, c),
        short: objShort(RF, 2, c),
        ty: card.ty,
        memberCount: card.members ? card.members.length : 0,
        pos: p,
        norm: worldToNorm(RF, p[0], p[1], p[2])
      });
    }
    out.sort(function(a, b){ return b.memberCount - a.memberCount || a.name.localeCompare(b.name); });
    return out;
  }

  function computeAndRender(targetNorm){
    if(!RF || !ST.frozen || !ST.snap || ST.cIdx < 0 || ST.cIdx >= RF.NC) return null;
    var rf = RF, snap = ST.snap, cStar = ST.cIdx, cardStar = rf.CARDS[cStar], d = snap.d;
    if(!cardStar) return null;

    /* Reset to exact frozen baseline first before applying the new counterfactual */
    restoreSnapshot(rf, snap);
    clearOverlay();

    var origW = [snap.o2Pos[cStar*3], snap.o2Pos[cStar*3+1], snap.o2Pos[cStar*3+2]];
    var origN = worldToNorm(rf, origW[0], origW[1], origW[2]);
    var targN = [rf.clamp1(targetNorm[0]), rf.clamp1(targetNorm[1]), rf.clamp1(targetNorm[2])];
    var targW = normToWorld(rf, targN[0], targN[1], targN[2]);
    /* Re-read exact contained normalized coords */
    targN = worldToNorm(rf, targW[0], targW[1], targW[2]);
    var deltaN = [targN[0] - origN[0], targN[1] - origN[1], targN[2] - origN[2]];
    var deltaWStar = Math.hypot(targW[0] - origW[0], targW[1] - origW[1], targW[2] - origW[2]);

    ST.originNorm = origN;
    ST.targetNorm = targN;

    /* Cardinal weight w_c from cardinals() / CW[q], matching thrDelta() */
    function cardWeight(ci){
      if(rf.S.thrW === 'eq') return 1;
      var q = ci * rf.F + d;
      if(rf.CW && rf.CW[q] > 0) return rf.CW[q];
      if(rf.CN && rf.CN[q] > 0) return rf.CN[q];
      return Math.max(1, (rf.CARDS[ci] && rf.CARDS[ci].members) ? rf.CARDS[ci].members.length : 1);
    }

    var wStar = cardWeight(cStar);

    /* Active Class 2 list for coupling */
    var activeC2 = [];
    for(var ci = 0; ci < rf.NC; ci++){
      var oc = rf.O2[ci];
      if(oc && oc.root && oc.root.visible) activeC2.push(ci);
    }

    /* Step 1: Class 2 -> Class 1 propagation via thrDelta() weighted cardinal coupling */
    var c1OrigN = new Array(rf.N1);
    var c1CfN = new Array(rf.N1);
    var c1OrigW = new Array(rf.N1);
    var c1CfW = new Array(rf.N1);
    var c1Alpha = new Float64Array(rf.N1);
    var c1DeltaN = new Array(rf.N1);
    var c1DispW = new Float64Array(rf.N1);

    for(var i = 0; i < rf.N1; i++){
      var o1 = rf.O1[i];
      if(!o1 || !o1.root || !o1.root.visible) continue;
      var pw = [snap.o1Pos[i*3], snap.o1Pos[i*3+1], snap.o1Pos[i*3+2]];
      var pn = worldToNorm(rf, pw[0], pw[1], pw[2]);
      c1OrigW[i] = pw;
      c1OrigN[i] = pn;
      if(cardStar.mset && cardStar.mset.has(i)){
        var Wtot = 0;
        for(var k = 0; k < activeC2.length; k++){
          var cc = activeC2[k];
          if(rf.CARDS[cc].mset && rf.CARDS[cc].mset.has(i)) Wtot += cardWeight(cc);
        }
        var alpha = Wtot > 0 ? (wStar / Wtot) : 1;
        c1Alpha[i] = alpha;
        var dn = [alpha * deltaN[0], alpha * deltaN[1], alpha * deltaN[2]];
        var ncf = [rf.clamp1(pn[0] + dn[0]), rf.clamp1(pn[1] + dn[1]), rf.clamp1(pn[2] + dn[2])];
        var wcf = normToWorld(rf, ncf[0], ncf[1], ncf[2]);
        ncf = worldToNorm(rf, wcf[0], wcf[1], wcf[2]);
        c1DeltaN[i] = [ncf[0] - pn[0], ncf[1] - pn[1], ncf[2] - pn[2]];
        c1CfN[i] = ncf;
        c1CfW[i] = wcf;
        c1DispW[i] = Math.hypot(wcf[0] - pw[0], wcf[1] - pw[1], wcf[2] - pw[2]);
      } else {
        c1DeltaN[i] = [0, 0, 0];
        c1CfN[i] = pn;
        c1CfW[i] = pw;
        c1DispW[i] = 0;
      }
    }

    /* Step 2: Class 1 -> Co-Member Class 2 secondary propagation via cardinals() weighted collapse */
    var c2OrigN = new Array(rf.NC);
    var c2CfN = new Array(rf.NC);
    var c2OrigW = new Array(rf.NC);
    var c2CfW = new Array(rf.NC);
    var c2DispW = new Float64Array(rf.NC);
    var c2Share = new Float64Array(rf.NC);

    for(var c = 0; c < rf.NC; c++){
      var o2 = rf.O2[c];
      if(!o2 || !o2.root || !o2.root.visible) continue;
      var cw0 = [snap.o2Pos[c*3], snap.o2Pos[c*3+1], snap.o2Pos[c*3+2]];
      var cn0 = worldToNorm(rf, cw0[0], cw0[1], cw0[2]);
      c2OrigW[c] = cw0;
      c2OrigN[c] = cn0;
      if(c === cStar){
        c2CfN[c] = targN;
        c2CfW[c] = targW;
        c2DispW[c] = deltaWStar;
        c2Share[c] = 1;
        continue;
      }
      var card = rf.CARDS[c];
      var acc = [0, 0, 0], Wc = 0, Wshared = 0;
      for(var mi = 0; mi < card.members.length; mi++){
        var idx = card.members[mi];
        if(!c1OrigN[idx]) continue;
        var j = idx * rf.F + d;
        var wi = rf.wOf ? rf.wOf(j) : 1;
        if(!(wi > 0) || !Number.isFinite(wi)) wi = 1;
        Wc += wi;
        if(c1Alpha[idx] > 0){
          Wshared += wi;
          acc[0] += wi * c1DeltaN[idx][0];
          acc[1] += wi * c1DeltaN[idx][1];
          acc[2] += wi * c1DeltaN[idx][2];
        }
      }
      if(Wc > 0 && Wshared > 0){
        c2Share[c] = Wshared / Wc;
        var n2 = [rf.clamp1(cn0[0] + acc[0]/Wc), rf.clamp1(cn0[1] + acc[1]/Wc), rf.clamp1(cn0[2] + acc[2]/Wc)];
        var w2 = normToWorld(rf, n2[0], n2[1], n2[2]);
        c2CfN[c] = worldToNorm(rf, w2[0], w2[1], w2[2]);
        c2CfW[c] = w2;
        c2DispW[c] = Math.hypot(w2[0] - cw0[0], w2[1] - cw0[1], w2[2] - cw0[2]);
      } else {
        c2CfN[c] = cn0;
        c2CfW[c] = cw0;
        c2DispW[c] = 0;
        c2Share[c] = 0;
      }
    }

    /* Step 3: System center of mass Z0 & centre-extérieur tension (z0Compute + c4live) */
    var z0Before = [0, 0, 0], z0After = [0, 0, 0], z0Count = 0;
    for(var i = 0; i < rf.N1; i++){
      if(!c1OrigN[i]) continue;
      for(var a = 0; a < 3; a++){ z0Before[a] += c1OrigN[i][a]; z0After[a] += c1CfN[i][a]; }
      z0Count++;
    }
    if(rf.S.layers.z0c2){
      for(var c = 0; c < rf.NC; c++){
        if(!c2OrigN[c]) continue;
        for(var a = 0; a < 3; a++){ z0Before[a] += c2OrigN[c][a]; z0After[a] += c2CfN[c][a]; }
        z0Count++;
      }
    }
    if(rf.S.layers.z0c3 && rf.C3ON && rf.C3T){
      for(var z = 0; z < 5; z++){
        if(rf.C3ON[z]){
          var t3 = rf.C3T[z];
          for(var a = 0; a < 3; a++){ z0Before[a] += t3; z0After[a] += t3; }
          z0Count++;
        }
      }
    }
    if(z0Count > 0){
      for(var a = 0; a < 3; a++){ z0Before[a] /= z0Count; z0After[a] /= z0Count; }
    }
    var deltaZ0 = [z0After[0] - z0Before[0], z0After[1] - z0Before[1], z0After[2] - z0Before[2]];
    var deltaZ0Mag = Math.hypot(deltaZ0[0], deltaZ0[1], deltaZ0[2]);
    var z0BeforeW = normToWorld(rf, z0Before[0], z0Before[1], z0Before[2]);
    var z0AfterW = normToWorld(rf, z0After[0], z0After[1], z0After[2]);

    /* Compute per-object tension delta Δτ = ‖p' − Z0'‖ − ‖p − Z0‖ and collect affected items */
    var affected = [];
    var maxDisp = 1e-9;

    for(var i = 0; i < rf.N1; i++){
      if(!c1OrigN[i]) continue;
      var dBefore = Math.hypot(c1OrigN[i][0] - z0Before[0], c1OrigN[i][1] - z0Before[1], c1OrigN[i][2] - z0Before[2]);
      var dAfter = Math.hypot(c1CfN[i][0] - z0After[0], c1CfN[i][1] - z0After[1], c1CfN[i][2] - z0After[2]);
      var dTau = dAfter - dBefore;
      if(c1DispW[i] > 1e-6){
        if(c1DispW[i] > maxDisp) maxDisp = c1DispW[i];
        affected.push({
          kind: 1, idx: i, name: objName(rf, 1, i), short: objShort(rf, 1, i),
          alpha: c1Alpha[i], dispW: c1DispW[i],
          dispN: Math.hypot(c1DeltaN[i][0], c1DeltaN[i][1], c1DeltaN[i][2]),
          dTau: dTau, origW: c1OrigW[i], cfW: c1CfW[i]
        });
      }
    }
    for(var c = 0; c < rf.NC; c++){
      if(!c2OrigN[c] || c === cStar) continue;
      var dBefore2 = Math.hypot(c2OrigN[c][0] - z0Before[0], c2OrigN[c][1] - z0Before[1], c2OrigN[c][2] - z0Before[2]);
      var dAfter2 = Math.hypot(c2CfN[c][0] - z0After[0], c2CfN[c][1] - z0After[1], c2CfN[c][2] - z0After[2]);
      var dTau2 = dAfter2 - dBefore2;
      if(c2DispW[c] > 1e-6){
        if(c2DispW[c] > maxDisp) maxDisp = c2DispW[c];
        affected.push({
          kind: 2, idx: c, name: objName(rf, 2, c), short: objShort(rf, 2, c),
          alpha: c2Share[c], dispW: c2DispW[c],
          dispN: Math.hypot(c2CfN[c][0] - c2OrigN[c][0], c2CfN[c][1] - c2OrigN[c][1], c2CfN[c][2] - c2OrigN[c][2]),
          dTau: dTau2, origW: c2OrigW[c], cfW: c2CfW[c]
        });
      }
    }

    affected.sort(function(a, b){ return b.dispW - a.dispW || Math.abs(b.dTau) - Math.abs(a.dTau); });

    /* Step 4: Apply counterfactual positions & tension-field color/intensity to 3D scene */
    rf.O2[cStar].root.position.set(targW[0], targW[1], targW[2]);
    if(rf.O2[cStar].edgeMat){ rf.O2[cStar].edgeMat.color.setHex(0xe8c872); rf.O2[cStar].edgeMat.opacity = 1; }
    if(rf.O2[cStar].faceMat){ rf.O2[cStar].faceMat.color.setHex(0xe8c872); rf.O2[cStar].faceMat.opacity = 0.72; }

    var affectedSet1 = new Set(), affectedSet2 = new Set();
    for(var ai = 0; ai < affected.length; ai++){
      var item = affected[ai];
      var intensity = clamp(item.dispW / maxDisp, 0.15, 1);
      var col = heatColor(intensity);
      if(item.kind === 1){
        affectedSet1.add(item.idx);
        var o1 = rf.O1[item.idx];
        o1.root.position.set(item.cfW[0], item.cfW[1], item.cfW[2]);
        if(o1.edgeMat){ o1.edgeMat.color.setRGB(col[0], col[1], col[2]); o1.edgeMat.opacity = 1; }
        if(o1.faceMat){ o1.faceMat.color.setRGB(col[0], col[1], col[2]); o1.faceMat.opacity = 0.65 + 0.35 * intensity; }
      } else {
        affectedSet2.add(item.idx);
        var o2 = rf.O2[item.idx];
        o2.root.position.set(item.cfW[0], item.cfW[1], item.cfW[2]);
        if(o2.edgeMat){ o2.edgeMat.color.setRGB(col[0], col[1], col[2]); o2.edgeMat.opacity = 1; }
        if(o2.faceMat){ o2.faceMat.color.setRGB(col[0], col[1], col[2]); o2.faceMat.opacity = 0.55 + 0.35 * intensity; }
      }
    }

    /* Dim unaffected objects slightly so the tension field stands out clearly without hiding anything */
    if(deltaWStar > 1e-5){
      for(var i = 0; i < rf.N1; i++){
        if(!c1OrigN[i] || affectedSet1.has(i)) continue;
        var u1 = rf.O1[i];
        if(u1.faceMat) u1.faceMat.opacity = Math.min(u1.faceMat.opacity, 0.18);
        if(u1.edgeMat) u1.edgeMat.opacity = Math.min(u1.edgeMat.opacity, 0.22);
      }
      for(var c = 0; c < rf.NC; c++){
        if(!c2OrigN[c] || c === cStar || affectedSet2.has(c)) continue;
        var u2 = rf.O2[c];
        if(u2.faceMat) u2.faceMat.opacity = Math.min(u2.faceMat.opacity, 0.14);
        if(u2.edgeMat) u2.edgeMat.opacity = Math.min(u2.edgeMat.opacity, 0.22);
      }
    }

    /* Step 5: Build 3D counterfactual overlay (ghost outline at origin, transplant arc, tension vectors, Z0 shift) */
    var THREE = rf.THREE;
    var grp = new THREE.Group();
    grp.name = 'bbb-risk-field-overlay';

    /* 5a. Distinct ghost outline at original Class 2 spot */
    var ghostRadius = Math.max(0.14, (rf.O2[cStar].R || 0.2) * 1.15);
    var ghostGeo = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(ghostRadius));
    var ghostMat = new THREE.LineDashedMaterial({ color: 0x7fd1ff, dashSize: 0.04, gapSize: 0.03, transparent: true, opacity: 0.95 });
    var ghostMesh = new THREE.LineSegments(ghostGeo, ghostMat);
    ghostMesh.computeLineDistances();
    ghostMesh.position.set(origW[0], origW[1], origW[2]);
    grp.add(ghostMesh);

    var ringGeo = new THREE.RingGeometry(ghostRadius * 1.15, ghostRadius * 1.28, 32);
    var ringMat = new THREE.MeshBasicMaterial({ color: 0x7fd1ff, side: THREE.DoubleSide, transparent: true, opacity: 0.65 });
    var ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.set(origW[0], origW[1], origW[2]);
    grp.add(ringMesh);

    var origBadge = makeBadgeSprite(THREE, 'ORIGINE (T figé)', objShort(rf, 2, cStar));
    origBadge.position.set(origW[0], origW[1] + ghostRadius + 0.18, origW[2]);
    grp.add(origBadge);

    /* 5b. Transplant arc from origin to counterfactual position + badge */
    if(deltaWStar > 1e-4){
      var mid = [
        (origW[0] + targW[0]) * 0.5,
        Math.max(origW[1], targW[1]) + Math.min(0.45, deltaWStar * 0.25),
        (origW[2] + targW[2]) * 0.5
      ];
      var curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(origW[0], origW[1], origW[2]),
        new THREE.Vector3(mid[0], mid[1], mid[2]),
        new THREE.Vector3(targW[0], targW[1], targW[2])
      );
      var arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(32));
      var arcMat = new THREE.LineDashedMaterial({ color: 0xe8c872, dashSize: 0.06, gapSize: 0.035, transparent: true, opacity: 0.98 });
      var arcLine = new THREE.Line(arcGeo, arcMat);
      arcLine.computeLineDistances();
      grp.add(arcLine);

      var cfBadge = makeBadgeSprite(THREE, 'CONTREFACTUEL · ARTIFICIEL', objShort(rf, 2, cStar) + ' (Δ=' + f2(deltaWStar) + ')');
      cfBadge.position.set(targW[0], targW[1] + ghostRadius + 0.24, targW[2]);
      grp.add(cfBadge);
    }

    /* 5c. Per-object displacement vectors (tension field lines) */
    if(affected.length > 0){
      var vPos = new Float32Array(affected.length * 6);
      var vCol = new Float32Array(affected.length * 6);
      for(var vi = 0; vi < affected.length; vi++){
        var it = affected[vi];
        var t = clamp(it.dispW / maxDisp, 0.15, 1);
        var hc = heatColor(t);
        vPos[vi*6] = it.origW[0]; vPos[vi*6+1] = it.origW[1]; vPos[vi*6+2] = it.origW[2];
        vPos[vi*6+3] = it.cfW[0];   vPos[vi*6+4] = it.cfW[1];   vPos[vi*6+5] = it.cfW[2];
        vCol[vi*6] = 0.498; vCol[vi*6+1] = 0.820; vCol[vi*6+2] = 1.0;
        vCol[vi*6+3] = hc[0]; vCol[vi*6+4] = hc[1]; vCol[vi*6+5] = hc[2];
      }
      var vecGeo = new THREE.BufferGeometry();
      vecGeo.setAttribute('position', new THREE.BufferAttribute(vPos, 3));
      vecGeo.setAttribute('color', new THREE.BufferAttribute(vCol, 3));
      var vecMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85 });
      grp.add(new THREE.LineSegments(vecGeo, vecMat));
    }

    /* 5d. Z0 center-of-mass shift vector */
    if(deltaZ0Mag > 1e-6){
      var zGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(z0BeforeW[0], z0BeforeW[1], z0BeforeW[2]),
        new THREE.Vector3(z0AfterW[0], z0AfterW[1], z0AfterW[2])
      ]);
      var zMat = new THREE.LineBasicMaterial({ color: 0x5fd690, transparent: true, opacity: 0.95 });
      grp.add(new THREE.Line(zGeo, zMat));
    }

    rf.WORLD.add(grp);
    ST.group = grp;

    var result = {
      sysId: rf.sysId,
      prog: snap.prog,
      sessionIdx: d,
      cardinal: { idx: cStar, name: objName(rf, 2, cStar), ty: cardStar.ty, members: cardStar.members.length },
      originNorm: origN,
      targetNorm: targN,
      originWorld: origW,
      targetWorld: targW,
      deltaNorm: deltaN,
      deltaWorld: deltaWStar,
      z0Before: z0Before,
      z0After: z0After,
      deltaZ0: deltaZ0,
      deltaZ0Mag: deltaZ0Mag,
      affectedCount: affected.length,
      c1Affected: affected.filter(function(x){ return x.kind === 1; }).length,
      c2Affected: affected.filter(function(x){ return x.kind === 2; }).length,
      topAffected: affected.slice(0, 25),
      math: ['cardinals()', 'thrDelta()', 'thrEnd()', 'z0Compute()', 'c4live()', 'containXYZ()']
    };
    ST.lastResult = result;
    renderPanelUI();
    return result;
  }

  function freeze(prog){
    if(!RF) return null;
    if(ST.frozen) unfreeze();
    if(typeof prog === 'number' && Number.isFinite(prog)){
      RF.setProg(prog);
    }
    RF.S.playing = false;
    RF.updPlay();
    ST.snap = takeSnapshot(RF);
    ST.frozen = true;
    window.__umRFFrozen = true;

    var list = getClass2List();
    if(ST.cIdx < 0 || !list.some(function(x){ return x.idx === ST.cIdx; })){
      ST.cIdx = list.length ? list[0].idx : -1;
    }
    if(ST.cIdx >= 0){
      var picked = list.find(function(x){ return x.idx === ST.cIdx; });
      ST.originNorm = picked ? picked.norm.slice() : [0, 0, 0];
      ST.targetNorm = ST.originNorm.slice();
    }
    renderPanelUI();
    return { frozen: true, prog: ST.snap.prog, cIdx: ST.cIdx, class2Count: list.length };
  }

  function unfreeze(){
    if(!RF) return { frozen: false };
    clearOverlay();
    if(ST.snap){
      restoreSnapshot(RF, ST.snap);
    }
    ST.frozen = false;
    ST.placeMode = false;
    ST.snap = null;
    ST.originNorm = null;
    ST.targetNorm = null;
    ST.lastResult = null;
    window.__umRFFrozen = false;
    RF.setDirty(true);
    renderPanelUI();
    return { frozen: false };
  }

  function ensureStyles(){
    if(ST.styleAdded) return;
    ST.styleAdded = true;
    var css = document.createElement('style');
    css.id = 'um-rf-style';
    css.textContent = [
      '#um-rf-dock{position:absolute;left:10px;bottom:10px;z-index:28;width:336px;max-width:calc(100% - 20px);max-height:calc(100% - 76px);display:flex;flex-direction:column;background:var(--um-panel,#0a1019);color:var(--um-text,#d9f1ff);border:1px solid var(--um-line-2,#2b3c55);border-radius:var(--um-rp,10px);box-shadow:var(--um-frame-sh,inset 0 1px 0 rgba(191,232,255,.08),0 0 0 1px rgba(5,8,13,.9),0 4px 10px rgba(0,0,0,.35));font:12px/1.35 var(--um-sans,system-ui,"Segoe UI",sans-serif);overflow:hidden}',
      '#um-rf-dock[hidden]{display:none!important}',
      '.um-rf-hd{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:7px 9px;background:var(--um-raise,#101826);border-bottom:1px solid var(--um-line,#1a2636)}',
      '.um-rf-hd b{font-size:12px;color:var(--um-neon,#7fd1ff);letter-spacing:.02em}',
      '.um-rf-tag{font-size:10px;padding:1px 6px;border-radius:4px;border:1px solid var(--um-gold,#e8c872);color:var(--um-gold,#e8c872);background:rgba(232,200,114,.10);font-weight:600;letter-spacing:.03em}',
      '.um-rf-body{padding:8px 9px;overflow:auto;display:flex;flex-direction:column;gap:7px}',
      '.um-rf-row{display:flex;gap:5px;align-items:center;flex-wrap:wrap}',
      '.um-rf-btn{padding:4px 8px;border-radius:var(--um-r,5px);border:1px solid var(--um-neon,#7fd1ff);background:var(--um-btn-bg,linear-gradient(180deg,rgba(30,58,84,.92) 0%,rgba(13,26,38,.94) 55%,rgba(6,12,20,.96) 100%));color:var(--um-text,#d9f1ff);box-shadow:var(--um-btn-sh,0 0 5px rgba(127,209,255,.18));cursor:pointer;font:500 11px/1.2 var(--um-sans,system-ui,sans-serif)}',
      '.um-rf-btn:hover{box-shadow:var(--um-btn-hov,0 0 8px rgba(127,209,255,.65))}',
      '.um-rf-btn.on{border-color:var(--um-on,#5fd690);background:var(--um-on-bg,linear-gradient(180deg,rgba(46,120,84,.95) 0%,rgba(20,64,44,.96) 55%,rgba(8,30,20,.98) 100%));color:var(--um-on-text,#e3fbee);box-shadow:var(--um-on-sh,0 0 8px rgba(95,214,144,.55))}',
      '.um-rf-btn.warn{border-color:var(--um-gold,#e8c872);color:var(--um-gold,#e8c872)}',
      '.um-rf-sel{width:100%;padding:4px 6px;border-radius:var(--um-r,5px);border:1px solid var(--um-line-2,#2b3c55);background:var(--um-bg,#05080d);color:var(--um-text,#d9f1ff);font:11.5px var(--um-sans,system-ui,sans-serif)}',
      '.um-rf-xyz{display:grid;grid-template-columns:16px 1fr 48px;gap:4px 6px;align-items:center}',
      '.um-rf-xyz label{color:var(--um-neon,#7fd1ff);font-weight:600;font-size:11px}',
      '.um-rf-xyz input[type=range]{width:100%;accent-color:var(--um-neon,#7fd1ff)}',
      '.um-rf-xyz input[type=number]{width:48px;padding:2px 3px;border-radius:4px;border:1px solid var(--um-line-2,#2b3c55);background:var(--um-bg,#05080d);color:var(--um-text,#d9f1ff);font:11px ui-monospace,monospace}',
      '.um-rf-banner{padding:5px 7px;border-radius:5px;border:1px solid rgba(232,200,114,.55);background:rgba(232,200,114,.09);color:var(--um-gold,#e8c872);font-size:11px}',
      '.um-rf-kpi{display:grid;grid-template-columns:1fr 1fr;gap:4px 8px;padding:5px 7px;border-radius:5px;background:var(--um-bg,#05080d);border:1px solid var(--um-line,#1a2636);font-size:11px}',
      '.um-rf-kpi span{color:var(--um-muted,#8fa3c2)} .um-rf-kpi b{color:var(--um-text,#d9f1ff);font-weight:600}',
      '.um-rf-list{max-height:170px;overflow:auto;border:1px solid var(--um-line,#1a2636);border-radius:5px;background:var(--um-bg,#05080d)}',
      '.um-rf-item{display:grid;grid-template-columns:22px 1fr auto auto;gap:5px;align-items:center;padding:4px 6px;border-bottom:1px solid rgba(26,38,54,.65);cursor:pointer;font-size:11px}',
      '.um-rf-item:last-child{border-bottom:0}',
      '.um-rf-item:hover{background:rgba(127,209,255,.12)}',
      '.um-rf-cbadge{font-size:9.5px;padding:1px 3px;border-radius:3px;text-align:center;border:1px solid var(--um-line-2,#2b3c55);color:var(--um-neon,#7fd1ff)}',
      '.um-rf-cbadge.c2{border-color:var(--um-gold,#e8c872);color:var(--um-gold,#e8c872)}',
      '.um-rf-num{font:10.5px ui-monospace,monospace;color:var(--um-muted,#8fa3c2);white-space:nowrap}'
    ].join('\n');
    document.head.appendChild(css);
  }

  function ensurePanel(){
    ensureStyles();
    if(ST.panel && document.body.contains(ST.panel)) return ST.panel;
    var stage = document.getElementById('stage') || document.body;
    var dock = document.createElement('section');
    dock.id = 'um-rf-dock';
    dock.setAttribute('aria-label', 'Black Box Buster — Observateur de champ de risque');
    dock.hidden = !ST.open;
    stage.appendChild(dock);
    ST.panel = dock;
    return dock;
  }

  function renderPanelUI(){
    var dock = ensurePanel();
    dock.hidden = !ST.open;
    if(!ST.open) return;

    var list = getClass2List();
    var res = ST.lastResult;
    var tn = ST.targetNorm || [0, 0, 0];
    var isCf = !!(res && res.deltaWorld > 1e-4);

    var html = [];
    html.push('<div class="um-rf-hd">');
    html.push('  <div style="display:flex;align-items:center;gap:6px"><b>⚡ Champ de risque · BBB</b>' + (isCf ? '<span class="um-rf-tag">CONTREFACTUEL</span>' : '') + '</div>');
    html.push('  <button class="um-rf-btn" id="um-rf-close" title="Fermer et restaurer">×</button>');
    html.push('</div>');
    html.push('<div class="um-rf-body">');

    html.push('  <div class="um-rf-row">');
    if(!ST.frozen){
      html.push('    <button class="um-rf-btn on" id="um-rf-freeze">❄ Figer le flux (Fourier)</button>');
      html.push('    <span style="color:var(--um-muted,#8fa3c2);font-size:11px">Fige l\'instant présent pour tester un choc Classe 2.</span>');
    } else {
      html.push('    <button class="um-rf-btn warn" id="um-rf-unfreeze">↺ Dégeler &amp; restaurer</button>');
      html.push('    <button class="um-rf-btn' + (ST.placeMode ? ' on' : '') + '" id="um-rf-place" title="Cliquer dans la scène 3D pour déplacer l\'objet Classe 2">⊕ Placer 3D</button>');
      html.push('    <span style="color:var(--um-muted,#8fa3c2);font-size:10.5px">τ=' + f2(ST.snap ? ST.snap.prog : 0) + '</span>');
    }
    html.push('  </div>');

    if(ST.frozen){
      if(isCf){
        html.push('  <div class="um-rf-banner"><strong>DÉPLACEMENT ARTIFICIEL (CONTREFACTUEL)</strong> — Le fantôme cyan marque la position réelle d\'origine. Dégeler restaure l\'état exact au bit près.</div>');
      }
      html.push('  <div>');
      html.push('    <div style="font-size:10.5px;color:var(--um-muted,#8fa3c2);margin-bottom:3px">Objet Classe 2 (super-instanciateur) · ' + list.length + ' actifs</div>');
      html.push('    <select class="um-rf-sel" id="um-rf-c2">');
      for(var i = 0; i < list.length; i++){
        var it = list[i];
        html.push('      <option value="' + it.idx + '"' + (it.idx === ST.cIdx ? ' selected' : '') + '>' + esc(it.name) + ' (' + it.ty + ' · ' + it.memberCount + ')</option>');
      }
      html.push('    </select>');
      html.push('  </div>');

      html.push('  <div class="um-rf-xyz">');
      var axes = [['X', 0], ['Y', 1], ['Z', 2]];
      for(var ai = 0; ai < 3; ai++){
        var ax = axes[ai][0], idx = axes[ai][1], val = Number(tn[idx] || 0).toFixed(2);
        html.push('    <label for="um-rf-r' + ax + '">' + ax + '</label>');
        html.push('    <input id="um-rf-r' + ax + '" data-ax="' + idx + '" type="range" min="-1" max="1" step="0.02" value="' + val + '">');
        html.push('    <input id="um-rf-n' + ax + '" data-ax="' + idx + '" type="number" min="-1" max="1" step="0.05" value="' + val + '">');
      }
      html.push('  </div>');

      html.push('  <div class="um-rf-row">');
      html.push('    <button class="um-rf-btn" data-preset="alpha">→ α (+0,95)</button>');
      html.push('    <button class="um-rf-btn" data-preset="omega">→ Ω (−0,95)</button>');
      html.push('    <button class="um-rf-btn" data-preset="opp">Opposé (−p)</button>');
      html.push('    <button class="um-rf-btn" data-preset="orig">Origine</button>');
      html.push('  </div>');

      if(res){
        html.push('  <div class="um-rf-kpi">');
        html.push('    <div><span>Choc ‖Δc*‖</span><br><b>' + f2(res.deltaWorld) + '</b></div>');
        html.push('    <div><span>Dérive ‖ΔZ0‖</span><br><b>' + res.deltaZ0Mag.toFixed(4) + '</b></div>');
        html.push('    <div><span>Affectés</span><br><b>' + res.affectedCount + '</b> (' + res.c1Affected + ' C1 · ' + res.c2Affected + ' C2)</div>');
        html.push('    <div><span>Moteur</span><br><b>thrDelta · cardinals · Z0</b></div>');
        html.push('  </div>');

        html.push('  <div>');
        html.push('    <div style="font-size:10.5px;color:var(--um-muted,#8fa3c2);margin-bottom:3px">Objets les plus affectés (survol 100 %/5 %, clic = plonger, double-clic = remonter)</div>');
        html.push('    <div class="um-rf-list" id="um-rf-list">');
        if(res.topAffected.length === 0){
          html.push('      <div style="padding:7px;color:var(--um-muted,#8fa3c2);font-size:11px">Déplacez l\'objet Classe 2 (curseurs, préréglages ou ⊕ Placer 3D) pour observer le champ de risque.</div>');
        } else {
          for(var ri = 0; ri < res.topAffected.length; ri++){
            var a = res.topAffected[ri];
            html.push('      <div class="um-rf-item" data-kind="' + a.kind + '" data-idx="' + a.idx + '">');
            html.push('        <span class="um-rf-cbadge' + (a.kind === 2 ? ' c2' : '') + '">C' + a.kind + '</span>');
            html.push('        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="' + esc(a.name) + '">' + esc(a.name) + '</span>');
            html.push('        <span class="um-rf-num" title="Déplacement monde ‖Δp‖">Δ' + f2(a.dispW) + '</span>');
            html.push('        <span class="um-rf-num" title="Delta tension centre-extérieur Δτ">τ' + f3(a.dTau) + '</span>');
            html.push('      </div>');
          }
        }
        html.push('    </div>');
        html.push('  </div>');
      }
    }

    html.push('</div>');
    dock.innerHTML = html.join('\n');

    /* Wire UI events */
    var closeBtn = dock.querySelector('#um-rf-close');
    if(closeBtn) closeBtn.addEventListener('click', close);

    var frBtn = dock.querySelector('#um-rf-freeze');
    if(frBtn) frBtn.addEventListener('click', function(){ freeze(); });

    var ufBtn = dock.querySelector('#um-rf-unfreeze');
    if(ufBtn) ufBtn.addEventListener('click', function(){ unfreeze(); });

    var plBtn = dock.querySelector('#um-rf-place');
    if(plBtn) plBtn.addEventListener('click', function(){ ST.placeMode = !ST.placeMode; renderPanelUI(); });

    var c2Sel = dock.querySelector('#um-rf-c2');
    if(c2Sel) c2Sel.addEventListener('change', function(){
      ST.cIdx = parseInt(c2Sel.value, 10);
      var l = getClass2List().find(function(x){ return x.idx === ST.cIdx; });
      if(l){ ST.originNorm = l.norm.slice(); ST.targetNorm = l.norm.slice(); computeAndRender(ST.targetNorm); }
    });

    dock.querySelectorAll('input[data-ax]').forEach(function(inp){
      inp.addEventListener('input', function(){
        var ax = parseInt(inp.getAttribute('data-ax'), 10);
        var val = parseFloat(inp.value);
        if(!Number.isFinite(val)) return;
        var next = (ST.targetNorm || [0, 0, 0]).slice();
        next[ax] = clamp(val, -1, 1);
        computeAndRender(next);
      });
    });

    dock.querySelectorAll('button[data-preset]').forEach(function(b){
      b.addEventListener('click', function(){
        var p = b.getAttribute('data-preset'), o = ST.originNorm || [0, 0, 0];
        if(p === 'alpha') computeAndRender([0.95, 0.95, 0.95]);
        else if(p === 'omega') computeAndRender([-0.95, -0.95, -0.95]);
        else if(p === 'opp') computeAndRender([-o[0], -o[1], -o[2]]);
        else if(p === 'orig') computeAndRender(o.slice());
      });
    });

    dock.querySelectorAll('.um-rf-item').forEach(function(row){
      var kind = parseInt(row.getAttribute('data-kind'), 10);
      var idx = parseInt(row.getAttribute('data-idx'), 10);
      row.addEventListener('mouseenter', function(){
        if(window.__umHoverRef) window.__umHoverRef({ kind: kind, idx: idx });
      });
      row.addEventListener('mouseleave', function(){
        if(window.__umHoverRef) window.__umHoverRef(null);
      });
      row.addEventListener('click', function(){
        if(window.__umSelect) window.__umSelect({ kind: kind, idx: idx });
      });
    });
  }

  function bindScenePlacement(rf){
    if(!rf || !rf.renderer || !rf.renderer.domElement) return;
    var dom = rf.renderer.domElement;
    if(dom.__umRFBound) return;
    dom.__umRFBound = true;
    dom.addEventListener('pointerdown', function(ev){
      if(!ST.open || !ST.frozen || !ST.placeMode || ev.button !== 0) return;
      var rect = dom.getBoundingClientRect();
      var ndc = new rf.THREE.Vector2(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1
      );
      var ray = new rf.THREE.Raycaster();
      ray.setFromCamera(ndc, rf.camera);
      var yPlane = ST.originNorm ? ST.originNorm[1] * (rf.YST || 1) : 0;
      var plane = new rf.THREE.Plane(new rf.THREE.Vector3(0, 1, 0), -yPlane);
      var hit = new rf.THREE.Vector3();
      if(ray.ray.intersectPlane(plane, hit)){
        var exp = (rf.S && rf.S.exp) ? rf.S.exp : 1;
        var p = [hit.x / exp, hit.y / exp, hit.z / exp];
        rf.containXYZ(p);
        var norm = worldToNorm(rf, p[0], p[1], p[2]);
        ST.placeMode = false;
        computeAndRender(norm);
      }
    });
  }

  function injectDrawerButton(){
    if(document.getElementById('um-rf-open-btn')) return;
    var pane = document.getElementById('um-pane-portes') || document.getElementById('um-pane-lecture');
    if(!pane) return;
    var btn = document.createElement('button');
    btn.id = 'um-rf-open-btn';
    btn.type = 'button';
    btn.className = 'um-rf-btn';
    btn.style.margin = '4px 0';
    btn.textContent = '⚡ Champ de risque (BBB)';
    btn.title = 'Black Box Buster · Observateur de champ de risque';
    btn.addEventListener('click', function(){ ST.open ? close() : open(); });
    pane.appendChild(btn);
  }

  function open(){
    ST.open = true;
    renderPanelUI();
    return { open: true };
  }

  function close(){
    if(ST.frozen) unfreeze();
    ST.open = false;
    renderPanelUI();
    return { open: false };
  }

  function wantsAutoOpen(){
    try{
      var q = new URLSearchParams(location.search);
      if(q.get('tool') === 'risk-field' || q.get('bbb') === 'risk-field') return true;
      if(/tool=risk-field/.test(location.hash || '')) return true;
    }catch(e){}
    return false;
  }

  function initForEngine(rf){
    if(ST.frozen) unfreeze();
    clearOverlay();
    RF = rf;
    ST.cIdx = -1;
    bindScenePlacement(rf);
    injectDrawerButton();
    if(wantsAutoOpen()){
      ST.open = true;
    }
    if(ST.open) renderPanelUI();
  }

  window.__umRFInit = initForEngine;
  window.__umRFDestroy = function(){
    if(ST.frozen) unfreeze();
    clearOverlay();
    RF = null;
  };

  window.__umRiskField = {
    open: open,
    close: close,
    freeze: freeze,
    unfreeze: unfreeze,
    getClass2List: getClass2List,
    selectClass2: function(cIdx){
      ST.cIdx = cIdx | 0;
      if(ST.frozen){
        var l = getClass2List().find(function(x){ return x.idx === ST.cIdx; });
        if(l){ ST.originNorm = l.norm.slice(); ST.targetNorm = l.norm.slice(); return computeAndRender(ST.targetNorm); }
      }
      renderPanelUI();
      return { cIdx: ST.cIdx };
    },
    relocate: function(targetNorm){
      if(!ST.frozen) freeze();
      return computeAndRender(targetNorm);
    },
    relocateWorld: function(x, y, z){
      if(!RF) return null;
      if(!ST.frozen) freeze();
      var p = [x, y, z];
      RF.containXYZ(p);
      return computeAndRender(worldToNorm(RF, p[0], p[1], p[2]));
    },
    snapshot: function(){
      if(!RF) return null;
      var s = takeSnapshot(RF);
      return {
        prog: s.prog,
        o1: Array.from(s.o1Pos),
        o2: Array.from(s.o2Pos),
        core: s.corePos,
        z0: s.z0Pos
      };
    },
    state: function(){
      return {
        open: ST.open,
        frozen: ST.frozen,
        placeMode: ST.placeMode,
        cIdx: ST.cIdx,
        sysId: RF ? RF.sysId : null,
        lastResult: ST.lastResult
      };
    }
  };

  if(window.__umRF) initForEngine(window.__umRF);
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(injectDrawerButton, 400); });
})();
