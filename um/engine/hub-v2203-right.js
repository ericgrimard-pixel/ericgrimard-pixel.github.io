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
    '#right>#um-diag-dock details.um-more:not(:has(#fiche)){display:none!important}', /* coquille vide « Plus de texte · » : jamais affichée */
    /* v22.09 (Éric, voix, 26 déc. 2026, 14 h 49 et 15 h 13) : Diagnostic · Fiche reste en haut de #right, immobile ; tout ce qui est dessous vit dans
       #um-right-body, seul élément qui défile. Les règles « #right > … » des autres versions sont reprises ici pour les enfants du corps. */
    '#right:not(.um-cardinal-dock){overflow:hidden!important}',
    '#right>#um-diag-dock{flex:0 0 auto!important;position:relative!important;top:auto!important}',
    '#right>#um-rg-couches{order:99!important}','#right>.rclose{order:98!important}',
    '#right>#um-right-body{order:0;flex:1 1 auto;min-height:0;overflow-x:hidden;overflow-y:auto;display:flex;flex-direction:column;gap:8px;position:relative}',
    '#right>#um-right-body[hidden]{display:none!important}',
    '#right>#um-right-body>*{flex-shrink:0}',
    '#right.um-cardinal-dock>#um-right-body{display:none!important}',
    '#right>#um-right-body>#um-v70-ctx{order:-1000!important}',
    'html:not(#um-v87-z) body #right>#um-right-body>#um-rg-couches{position:static!important;order:99!important}',
    'html:not(#um-v87-z) body #right>#um-right-body>#um-v89-cw{order:-999!important;display:flex;flex-direction:column;gap:6px;border:1px solid #e8c872;border-radius:8px;background:#0a1019;padding:5px 6px;margin:4px 0}',
    'html:not(#um-v87-z) body #right>#um-right-body>section.panel:has(#legend),html:not(#um-v87-z) body #right>#um-right-body>section.panel.src{display:none!important}',
    'body:not(.um-menu) #right>#um-right-body>#um-rg-couches:not([open]){position:sticky!important;bottom:0;z-index:5;background:#0a1019}',
    'html body :is(#right>#um-right-body>section,#right>#um-right-body>details,#right>#um-right-body>div:not(#um-drawer)){border-radius:var(--d-pr)!important}',
    'html body :is(#right>#um-right-body>section,#right>#um-right-body>details,#right>#um-right-body>div:not(#um-drawer)){box-shadow:0 0 0 1px rgba(5,8,13,.9),inset 0 1px 0 rgba(255,255,255,.28),inset 0 -6px 10px rgba(0,0,0,.28),0 4px 10px rgba(0,0,0,.35)!important}',
    'html body :is(#right>#um-right-body>section,#right>#um-right-body>details,#right>#um-right-body>div:not(#um-drawer)){border-top-color:var(--d-edge)!important;border-left-color:var(--d-edge)!important;border-right-color:var(--d-edge)!important;border-bottom-color:var(--d-bg)!important}',
    '@media (min-width:981px){html body #right>#um-right-body>.rclose{top:0!important;bottom:0!important;height:var(--d-ic)!important;margin-bottom:calc(-1 * var(--d-ic))!important;pointer-events:none}html body #right>#um-right-body>.rclose>*{pointer-events:auto}}',
    /* × de fermeture d'un développement de Classe 2 resté affiché sous Diagnostic · Fiche */
    '#um-u-c2 .um-pick>.um-dev-x{flex:0 0 auto;min-width:28px;min-height:28px;padding:0 6px;margin-left:2px;border:1px solid rgba(232,200,114,.6);border-radius:6px;background:transparent;color:#e8c872;font:700 15px/1 system-ui,sans-serif;cursor:pointer}',
    '#um-u-c2 .um-pick>.um-dev-x:hover{background:rgba(232,200,114,.18)}',
    /* v22.10 : le × de la population Classe 3 est à gauche de son en-tête, hors du bouton Bridget (bas droit) */
    '#um-c3pop .um-c3h > button{order:-1;margin-right:6px}'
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
      /* v22.11 : une fente de Contexte (Équipe, Origine, Cohorte…) allume les Classe 2 de son type réel (club, nat, dyr…) */
      var SLOTTY={team:['club','team'],orig:['nat','cty','orig'],coh:['dyr','drnd','age','coh'],conf:['conf','lg','assoc','league'],pos:['pg','pos'],hand:['hand','bats','throws'],div:['div']};
      var tys=SLOTTY[slot]||[slot];
      /* v22.20 (Éric, voix, 30 déc. 2026, ~0 h 48 : tous les champs branchés de façon cohérente) : hors finance, la fente « Classe 2 » allume
         seulement les types qui n'ont pas leur propre fente (unité, tranche, bilan…), comme hub-v2170 les y range ; elle allumait tous les types */
      var own=[]; Object.keys(SLOTTY).forEach(function(k){ own=own.concat(SLOTTY[k]); });
      var finU=false; try{ finU=!!(window.UM_TERRAIN&&UM_TERRAIN.of(sys,{kind:1})==='tableau'); }catch(e){}
      var c2out=finU?['sec','ind','cty']:own;
      A.c2.forEach(function(c,i){ if(c.ty==='cardw') return; if(tys.indexOf(c.ty)>=0 || (slot==='c2' && c2out.indexOf(c.ty)<0)) ids.push(i); }); }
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

  /* ---------- v22.09 (Éric, voix, 26 déc. 2026, 14 h 49 / 15 h 13) : Diagnostic · Fiche immobile en haut ; le dessous défile dans #um-right-body ---------- */
  var PINNED={ 'um-v70-ctx':1, 'um-art-right':1, /* v22.13 : Contexte épinglé en haut ; Diagnostic · Fiche descend dans le corps */ 'um-stack-strip':1, 'um-cardinal-rolling':1, 'um-drawer':1, 'um-right-body':1, 'um-rsz':1 };
  var BODY=null, moving=false;
  function ensureBody(){
    if(!BODY){ BODY=document.getElementById('um-right-body');
      if(!BODY){ BODY=document.createElement('div'); BODY.id='um-right-body'; BODY.setAttribute('aria-label','Développements sous Diagnostic · Fiche'); } }
    if(BODY.parentNode!==R) R.appendChild(BODY);
    moving=true;
    try{
      Array.prototype.slice.call(R.children).forEach(function(c){
        if(c===BODY || PINNED[c.id]) return;
        if(c.tagName==='SCRIPT'||c.tagName==='STYLE') return;
        BODY.appendChild(c);
      });
      var rc=BODY.querySelector(':scope > .rclose'), dc=document.getElementById('um-rg-couches');
      if(dc && dc.parentNode===BODY && rc && rc.parentNode===BODY){
        var kids=Array.prototype.slice.call(BODY.children), ir=kids.indexOf(rc), idc=kids.indexOf(dc);
        if(!(ir<idc && idc===kids.length-1)){ BODY.appendChild(rc); BODY.appendChild(dc); }
      }
      if(R.scrollTop){ var t=R.scrollTop; R.scrollTop=0; if(!BODY.scrollTop) BODY.scrollTop=t; }
    } finally { moving=false; }
    devCloseButtons();
  }
  var moBody=new MutationObserver(function(){ if(!moving) ensureBody(); });
  moBody.observe(R,{childList:true});

  /* ---------- v22.09 : chaque développement de Classe 2 affiché sous Diagnostic · Fiche a son × et disparaît complètement ---------- */
  var closedDev={}; /* idx -> true : fermé par son × ; rouvert par une nouvelle sélection / observation de cette Classe 2 */
  function picked2(i){ try{ return !!(window.__umPicked && window.__umPicked({kind:2,idx:i})); }catch(e){ return false; } }
  function devCloseButtons(){
    var c2=document.getElementById('um-u-c2'); if(!c2) return;
    var obs=null; try{ obs=window.__umObservedC2?window.__umObservedC2():null; }catch(e){ obs=null; }
    /* rouvert quand cette Classe 2 est de nouveau sélectionnée ou observée (scène, panneau ou Bridget) */
    Object.keys(closedDev).forEach(function(k){ var i=+k, c=closedDev[k];
      if(c==='armed'){ if(picked2(i) || obs===i) reopenDev(i); }
      else if(!picked2(i) && obs!==i){ closedDev[k]='armed'; }
    });
    Array.prototype.slice.call(c2.children).forEach(function(p){
      if(!p.classList || !p.classList.contains('um-pick')) return;
      var b=p.querySelector(':scope > button[data-c2]'); if(!b) return;
      var i=+b.getAttribute('data-c2');
      var x=p.querySelector(':scope > .um-dev-x');
      var visible=p.getBoundingClientRect().height>0 && !p.classList.contains('um-ctx-hide');
      if(closedDev[i] && visible){
        /* fermé : la ligne et son dépli « membres » restent masqués tant que cette Classe 2 n'est pas reprise */
        p.classList.add('um-dev-closed'); p.style.setProperty('display','none','important');
        var n=p.nextElementSibling;
        while(n && !(n.classList.contains('um-pick'))){ if(n.classList.contains('um-fold')||n.classList.contains('um-u-nest')){ n.classList.add('um-dev-closed'); n.style.setProperty('display','none','important'); } n=n.nextElementSibling; }
        return;
      }
      if(visible && !x){
        x=document.createElement('button'); x.type='button'; x.className='um-dev-x'; x.textContent='×';
        x.title='Fermer ce développement'; x.setAttribute('aria-label','Fermer ce développement');
        x.setAttribute('data-c2-close', String(i));
        p.appendChild(x);
      } else if(!visible && x){ x.remove(); }
    });
    /* lignes masquées par leur × : garder masqué même si le rendu les réaffiche */
    c2.querySelectorAll('.um-dev-closed').forEach(function(e){
      var b=e.classList.contains('um-pick')?e.querySelector(':scope > button[data-c2]'):null;
      var i=b?+b.getAttribute('data-c2'):null;
      if(i!=null && !closedDev[i]){ e.classList.remove('um-dev-closed'); e.style.removeProperty('display'); }
      else if(i==null){ /* dépli : suit la ligne précédente */ }
    });
  }
  function reopenDev(i){ if(closedDev[i]){ delete closedDev[i]; var c2=document.getElementById('um-u-c2'); if(c2) c2.querySelectorAll('.um-dev-closed').forEach(function(e){ e.classList.remove('um-dev-closed'); e.style.removeProperty('display'); }); } }
  document.addEventListener('click', function(e){
    var x=e.target && e.target.closest && e.target.closest('.um-dev-x');
    if(x){
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      var i=+x.getAttribute('data-c2-close');
      closedDev[i]=true;
      try{ if(picked2(i) && window.__umSetPick) window.__umSetPick({kind:2,idx:i}, false); }catch(err){}
      try{ if(window.__umObservedC2 && window.__umObservedC2()===i && window.__umObserveC2) window.__umObserveC2(null); }catch(err){}
      try{ var pr=window.__umProbe?window.__umProbe():null; if(pr && pr.focus && pr.focus.kind===2 && pr.focus.idx===i){ var bx=document.getElementById('bannerExit'); if(bx) bx.click(); } }catch(err){}
      setTimeout(ensureBody,0); setTimeout(ensureBody,300);
      return;
    }
    /* une nouvelle sélection de cette Classe 2 (scène ou panneau) la rouvre */
    var b=e.target && e.target.closest && e.target.closest('[data-c2]');
    if(b && !b.classList.contains('um-dev-x')){ var j=+b.getAttribute('data-c2'); setTimeout(function(){ if(picked2(j) || (window.__umObservedC2 && window.__umObservedC2()===j)) reopenDev(j); ensureBody(); },350); }
  }, KEEP);
setInterval(ensureBody, 400);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', ensureBody); else ensureBody();
})();
