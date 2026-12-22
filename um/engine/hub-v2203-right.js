/* um/engine/hub-v2203-right.js — Hub v22.03 — YB1, 21 déc. 2026.
   Éric, voix, 21 déc. 2026, ~19 h 39 : « The right window is still messy often. The status window does not appear automatically on top, and there are
   useless others there. So make sure you have that cleanup. Not only there, but I mean, that's the mainframe everywhere. » Puis ~19 h 40 :
   « Right under the status field — where you have all your classes, the name, everything... the interactive window that tells you everything about
   what's hovered. » L'œuvre d'un étage de musée va juste sous cette fenêtre (Diagnostic · Fiche, #um-diag-dock).
   Éric, voix, 21 déc. 2026, ~19 h 46 : survol bidirectionnel — survoler un bouton / une puce / une ligne de classe dans le panneau de droite allume
   l'objet correspondant dans la 3D ; survoler le bouton Cardinaux allume tous les cardinaux ; tout revient à la sortie du survol.
   (1) Ordre du panneau de droite, tous les univers : Diagnostic · Fiche en premier (la bande « Empilés » passe dessous), l'œuvre juste sous Diagnostic.
   (2) Le panneau de droite revient en haut quand un étage s'ouvre ou qu'une sélection change (hub-nav v21.48 le faisait défiler vers la Classe 2 sur World).
   (3) Survol panneau de droite → 3D par le chemin de surbrillance du moteur (__umSetHL), état précédent remis à la sortie (__umHLState/__umHLRestore).
   Les coquilles vides « Plus de texte · » sont retirées à la source (more-text.js, v22.03). */
(function(){
  var R=document.getElementById('right'); if(!R) return;
  var KEEP={capture:true,signal:new AbortController().signal}; /* hors du signal BOOT.ac du moteur : les écouteurs survivent au changement d'univers */
  var css=[
    '#right>#um-diag-dock{order:-5000!important}',
    '#right>#um-art-right{order:-4500!important}',
    '#right>#um-stack-strip{order:-4200!important;position:relative!important;top:auto!important}',
    '#right>#um-diag-dock details.um-more:not(:has(#fiche)){display:none!important}' /* coquille vide « Plus de texte · » : jamais affichée */
  ].join('\n');
  var st=document.createElement('style'); st.id='um-v2203-right-css'; st.textContent=css; (document.head||document.documentElement).appendChild(st);

  /* ---------- (2) le statut en haut : le panneau revient en haut à l'ouverture d'un étage ou au changement de sélection ---------- */
  var lastSys=null,lastPick=null,userAt=0;
  ['wheel','touchmove','pointerdown','keydown'].forEach(function(ev){ R.addEventListener(ev,function(){userAt=Date.now();},KEEP); });
  function pickSig(){ try{ return (window.__umPickList?window.__umPickList():[]).map(function(p){return p.kind+':'+p.idx;}).join('|'); }catch(e){ return ''; } }
  function sysId(){ var s=document.getElementById('sys'); return s?s.value:''; }
  function top(){
    var sys=sysId(), pk=pickSig();
    if(lastSys===null){ lastSys=sys; lastPick=pk; R.scrollTop=0; return; }
    if(sys!==lastSys || pk!==lastPick){ lastSys=sys; lastPick=pk; R.scrollTop=0;
      /* hub-nav fait défiler après son propre rendu : on revient en haut juste après, sauf si l'utilisateur fait défiler lui-même */
      [60,250,600].forEach(function(ms){ setTimeout(function(){ if(Date.now()-userAt>ms+50 && R.scrollTop) R.scrollTop=0; },ms); }); }
  }
  setInterval(top,150); top();

  /* ---------- (3) survol panneau de droite → 3D ---------- */
  var saved=null, curKey='';
  function agg(){ try{ return window.__umAggregates?window.__umAggregates():null; }catch(e){ return null; } }
  function c2ByCid(cid){ var A=agg(); if(!A) return -1; for(var i=0;i<A.c2.length;i++) if(A.c2[i].cid===cid) return i; return -1; }
  function cardinals(){ var A=agg(), out=[]; if(!A) return out; A.c2.forEach(function(c,i){ if(c.ty==='cardw') out.push(i); }); return out; }
  function withMembers(c2){ var A=agg(), c1=new Set(); if(A) c2.forEach(function(i){ var c=A.c2[i]; if(c) (c.members||[]).forEach(function(m){ c1.add(m); }); }); return {c1:[...c1],c2:c2}; }
  function num(v){ var n=+v; return v!=null && v!=='' && !isNaN(n) ? n : null; }
  function target(t){
    if(!t || !t.closest) return null;
    var card=t.closest('#um-cardinal-btn,#um-v89-cwh,#um-v89-cw>.um-v89-cwh');
    if(card){ var cc=cardinals(); return cc.length?{key:'card',spec:{c1:[],c2:cc}}:null; }
    if(!R.contains(t)) return null;
    var f=t.closest('[data-cid]');
    if(f){ var ci=c2ByCid(f.getAttribute('data-cid')); if(ci>=0) return {key:'c2:'+ci,spec:withMembers([ci])}; }
    var k=t.closest('#um-stack-strip button[data-k]');
    if(k){ var q=k.getAttribute('data-k').split(':').map(Number); return ref(q[0],q[1]); }
    var d=t.closest('[data-sel]');
    if(d){ var p=d.getAttribute('data-sel').split(':').map(Number); return ref(p[0],p[1]); }
    var c=t.closest('[data-c2]');
    if(c){ var i2=num(c.getAttribute('data-c2')); if(i2!=null) return ref(2,i2); }
    var o=t.closest('[data-c1],.um-roster-pl[data-i],.um-roster-sug[data-i],.um-pf-sug[data-i],.um-pf-pl[data-i],.um-pf-hn[data-i]');
    if(o){ var i1=num(o.getAttribute('data-c1')!=null?o.getAttribute('data-c1'):o.getAttribute('data-i')); if(i1!=null) return ref(1,i1); }
    var g=t.closest('[data-agg]');
    if(g){ var m=/^2ty:(.+)$/.exec(g.getAttribute('data-agg')||''); if(m) return group(m[1]); }
    var s=t.closest('#um-v70-ctx .um-v70-s[data-slot]');
    if(s && s.getAttribute('data-slot')!=='ana') return group(s.getAttribute('data-slot'), s);
    return null;
  }
  function ref(kind,idx){
    if(kind===1) return {key:'c1:'+idx,spec:{c1:[idx],c2:[]}};
    if(kind===2) return {key:'c2:'+idx,spec:withMembers([idx])};
    return null; /* Classe 3 / Classe 4 : pas d'objet propre dans le chemin de surbrillance */
  }
  /* un groupe de Classe 2 (créneau de Contexte, ligne d'agrégat) : les Classe 2 de ce créneau que le groupe montre, et leurs membres */
  function group(slot,box){
    var ids=[];
    if(box){ box.querySelectorAll('[data-c2]').forEach(function(e){ var i=num(e.getAttribute('data-c2')); if(i!=null) ids.push(i); }); }
    if(!ids.length){ var A=agg(); if(!A) return null;
      var sys=sysId(), fin=/^(sp500|ndx|world|spx|djia|nasdaq)/.test(sys)||slot==='c2';
      A.c2.forEach(function(c,i){ if(c.ty==='cardw') return; if(c.ty===slot || (slot==='c2' && ['sec','ind','cty'].indexOf(c.ty)<0)) ids.push(i); }); }
    if(!ids.length) return null;
    return {key:'g:'+slot+':'+ids.join(','),spec:withMembers(ids)};
  }
  function enter(tg){
    if(tg.key===curKey) return;
    if(!saved) saved=window.__umHLState?window.__umHLState():{mode:null};
    curKey=tg.key;
    if(window.__umSetHL) window.__umSetHL(tg.spec);
  }
  function leave(){
    if(!curKey && !saved) return;
    curKey='';
    if(saved){ if(window.__umHLRestore) window.__umHLRestore(saved); else if(window.__umSetHL) window.__umSetHL(saved.mode==='set'?{c1:saved.c1,c2:saved.c2}:null); }
    saved=null;
  }
  document.addEventListener('pointerover',function(e){ var tg=target(e.target); if(tg) enter(tg); else if(curKey) leave(); },KEEP);
  document.addEventListener('pointerout',function(e){ if(!e.relatedTarget && curKey) leave(); },KEEP);
  window.addEventListener('blur',function(){ if(curKey) leave(); });
  window.__umV2203={top:function(){R.scrollTop=0;}, hoverKey:function(){return curKey;}, target:target};
})();
