/* um/engine/hub-v2214-ctx.js — Hub v22.14 — Claude, 27 déc. 2026.
   Éric, chat, 27 déc. 2026, ~17 h 45 : « the most important thing is for the right panel to always display on top the context window.
   We cannot lose it. Nothing goes on top of it. Whatever is expandable expands underneath it. It is never scrolled out of the window.
   And interactivity absolutely starts with whatever open in its context window. […] it has to be operational in all universes. »
   La fenêtre de contexte est « Contexte · survol ou carte épinglée » (#um-v70-ctx), placée tout en haut de #right par v22.13
   (YB1, Éric, voix, ~18 h 02 ; Diagnostic · Fiche est dans le corps défilant). Couche de garde sur v22.13, rien de restructuré :
   (1) rien ne se dessine au-dessus d'elle (plan le plus haut du panneau) ; rien de collant ne passe devant elle ;
   (2) #right ne défile jamais : un scrollIntoView ou un scrollTop qui viserait #right est remis à 0 ; ce qui se développe défile dessous,
       dans #um-right-body ;
   (3) le panneau de droite n'est caché que par un geste voulu (« Objets ◨ », touche ], « Vue pleine », × du panneau) ; toute autre cause
       (état gardé d'une visite précédente, un module qui pose .noR à l'ouverture d'un univers) le rouvre aussitôt ;
   (4) ce qui s'ouvre dans la hiérarchie (v22.12, #um-hier) est ce que montrent la fenêtre de contexte et la fiche : même appel que la liste
       et la scène (window.__umSelect), dans le même geste (un seul pas pour le double-clic de v22.11).
   Tous les écouteurs portent leur propre signal : engine.js retire au changement d'univers tout écouteur posé sans signal. */
(function(){
  'use strict';
  var R=document.getElementById('right'); if(!R) return;
  var CTX='um-v70-ctx';
  var KEEP_SIG=new AbortController().signal;
  function on(t,ev,f,capture){ t.addEventListener(ev,f,{capture:!!capture,passive:ev==='scroll',signal:KEEP_SIG}); }
  var css=[
    'html body #right>#um-v70-ctx{z-index:2147483000!important}',
    '#right>#um-stack-strip,#right>#um-art-right,#right>#um-cardinal-rolling{position:relative!important;top:auto!important}',
    '#right{overflow-anchor:none}'
  ].join('\n');
  var st=document.createElement('style'); st.id='um-v2214-css'; st.textContent=css; (document.head||document.documentElement).appendChild(st);

  /* (1)(2) */
  function guard(){
    var c=document.getElementById(CTX);
    if(c && c.hidden) c.hidden=false;
    if(R.scrollTop) R.scrollTop=0;
    if(R.scrollLeft) R.scrollLeft=0;
  }
  on(R,'scroll', function(){ if(R.scrollTop||R.scrollLeft){ R.scrollTop=0; R.scrollLeft=0; } });
  new MutationObserver(guard).observe(R, {childList:true});
  setInterval(guard, 500);

  /* (4) */
  function hierFocus(){
    var sig=''; try{ sig=window.__umHierState?window.__umHierState():''; }catch(e){ return; }
    var leaf=null, h=sig.indexOf('#'); if(h>=0){ leaf=+sig.slice(h+1); sig=sig.slice(0,h); }
    var parts=sig?sig.split('>'):[], last=parts.length?+parts[parts.length-1].split(':')[1]:null;
    var ref=leaf!=null&&!isNaN(leaf)?{kind:1,idx:leaf}:(last!=null&&!isNaN(last)?{kind:2,idx:last}:null);
    var cur=null; try{ var pr=window.__umProbe?window.__umProbe():null; cur=pr&&(pr.focus||pr.sel)||null; }catch(e){}
    var same=(!ref&&!cur)||(ref&&cur&&ref.kind===cur.kind&&ref.idx===cur.idx);
    if(same || typeof window.__umSelect!=='function') return;
    try{ window.__umSelect(ref); }catch(e){}
  }
  window.__umCtxFocus=hierFocus; /* appelé par hub-v2212-hier.js dans le même geste que l'ouverture */
  on(window,'click', function(e){
    var t=e.target; if(t && t.closest && t.closest('#um-diag-clear')) setTimeout(hierFocus, 30); /* × Tout : après le repli (v22.11, v22.12) */
  }, true);

  /* (3) */
  var userHid=false, gestT=0, pending=false, reopening=false;
  function app(){ return document.querySelector('.app'); }
  function vueOn(){ return !!(window.__umVue && window.__umVue.on && window.__umVue.on()); }
  function afterGesture(){ pending=true; clearTimeout(gestT); gestT=setTimeout(function(){ var a=app(); userHid=!!(a && a.classList.contains('noR')); pending=false; }, 80); }
  on(window,'click', function(e){
    var t=e.target; if(t && t.closest && t.closest('#tgR,#um-vue,#tgV,#rX')) afterGesture();
  }, true);
  on(window,'keydown', function(e){ if(e.key===']'||e.key==='Escape') afterGesture(); }, true);
  function keepRight(){
    var a=app(); if(!a || reopening || pending) return;
    if(!a.classList.contains('noR')){ userHid=false; return; }
    if(userHid || vueOn()) return;
    reopening=true;
    try{
      /* directement, sans cliquer « Objets ◨ » : après un changement d'univers, son clic peut basculer deux fois */
      a.classList.remove('noR');
      var b=document.getElementById('tgR'); if(b) b.setAttribute('aria-pressed','true');
      try{ localStorage.setItem('um.noR','1'); }catch(e){}
    } finally { setTimeout(function(){ reopening=false; userHid=false; }, 120); }
  }
  function boot(){
    guard();
    var a=app(); if(a) new MutationObserver(function(){ setTimeout(keepRight, 0); }).observe(a, {attributes:true, attributeFilter:['class']});
    setTimeout(keepRight, 300); setInterval(keepRight, 700);
  }
  if(document.readyState==='loading') on(document,'DOMContentLoaded', boot); else boot();
  window.__umCtxGuard=guard;
})();
