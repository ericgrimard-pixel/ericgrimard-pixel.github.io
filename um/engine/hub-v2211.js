/* um/engine/hub-v2211.js — Hub v22.11 — YB1, 27 déc. 2026.
   Éric, voix, 27 déc. 2026, ~0 h 44 – 0 h 51 :
   (1) La fenêtre de contexte (Diagnostic · Fiche, #um-diag-dock) est le hub d'entrée tout en haut du panneau de droite : premier enfant DOM de #right,
       rien au-dessus, jamais. Tout autre enfant direct de #right (bande « Empilés », œuvre, tiroir…) vit sous elle, dans #um-right-body.
       Les insertions dynamiques dans #right (prepend, insertBefore, after, before, append…) ne peuvent jamais la placer sous un autre élément.
   (2) « × Tout » sur la fenêtre de contexte : rétracte tout ce qui est développé dessous (fentes de Contexte ouvertes, sélections empilées,
       Classe 2 / Classe 3 observées, focus, développements fermés par leur ×) en un clic. Chaque fente ouverte reçoit son × pour se rétracter.
   (4) Double-clic partout (scène 3D comprise) : remonte d'un pas dans l'historique de navigation ; double-clics successifs = pas à pas jusqu'au départ.
       Un seul clic ne désengage jamais (moteur, v22.11). */
(function(){
  'use strict';
  var R=document.getElementById('right'); if(!R) return;
  var KEEP={capture:true,signal:new AbortController().signal};
  var css=[
    /* v22.13 (Éric, voix, 27 déc. 2026, ~18 h 02) : « Contexte · survol ou carte épinglée » (#um-v70-ctx) tout en haut de #right, rien au-dessus ;
       Diagnostic · Fiche (#um-diag-dock) descend dans #um-right-body. */
    '#right:not(.um-cardinal-dock){display:flex!important;flex-direction:column!important;overflow:hidden!important}',
    'html body #right>#um-v70-ctx{order:-20000!important;flex:0 0 auto!important;position:relative!important;top:auto!important;margin-top:0!important}',
    '#right>#um-right-body{order:0!important;flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important}',
    '#right>#um-v70-ctx>#um-v72-ctxh{padding-right:64px!important;max-width:100%!important;box-sizing:border-box!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important}',
    '#right>#um-v70-ctx>.um-diag-clear{position:absolute;top:4px;right:5px;z-index:3;font:600 11px/1.2 system-ui,sans-serif;padding:1px 6px;min-height:0;border:1px solid #7fd1ff;border-radius:6px;background:#0a1019;color:#bfe8ff;cursor:pointer;box-shadow:none}',
    '#right>#um-v70-ctx>.um-diag-clear:hover{border-color:#bff0ff;color:#fff;background:rgba(127,209,255,.12)}',
    '#um-v70-ctx .um-v70-s{position:relative}',
    '#um-v70-ctx .um-v70-s>.um-slot-x{position:absolute;top:1px;right:2px;font:700 11px/1 system-ui,sans-serif;padding:0 4px;border:1px solid #7fd1ff;border-radius:5px;background:#0a1019;color:#bfe8ff;cursor:pointer;z-index:2}',
    '#um-v70-ctx .um-v70-s>.um-slot-x:hover{color:#fff;background:rgba(127,209,255,.18)}'
  ].join('\n');
  var st=document.createElement('style'); st.id='um-v2211-css'; st.textContent=css; (document.head||document.documentElement).appendChild(st);

  /* ---------- (1) v22.13 : Contexte · survol ou carte épinglée premier enfant de #right, le reste (Diagnostic · Fiche compris) dessous ---------- */
  var busy=false;
  function body(){
    var B=document.getElementById('um-right-body');
    if(!B){ B=document.createElement('div'); B.id='um-right-body'; B.setAttribute('aria-label','Développements sous Diagnostic · Fiche'); }
    if(B.parentNode!==R) R.appendChild(B);
    return B;
  }
  function pin(){
    if(busy) return; busy=true;
    try{
      var ctx=document.getElementById('um-v70-ctx'); if(!ctx) return;
      var B=body();
      if(ctx.parentNode!==R) R.insertBefore(ctx,R.firstChild);
      Array.prototype.slice.call(R.children).forEach(function(c){
        if(c===ctx||c===B||c.tagName==='SCRIPT'||c.tagName==='STYLE') return;
        B.appendChild(c);
      });
      if(R.firstElementChild!==ctx) R.insertBefore(ctx,R.firstElementChild);
      clearBtn(ctx);
    } finally { busy=false; }
  }
  new MutationObserver(function(){ pin(); }).observe(R,{childList:true,subtree:true}); /* v22.13 : voit aussi Contexte déplacé dans le corps */

  /* ---------- (2) « × Tout » ---------- */
  function clearBtn(ctx){
    var all=document.querySelectorAll('.um-diag-clear');
    var b=ctx.querySelector(':scope > .um-diag-clear');
    Array.prototype.forEach.call(all,function(o){ if(o!==b){ if(!b && o.id==='um-diag-clear'){ b=o; ctx.appendChild(o); } else o.remove(); } });
    if(b){ if(b.parentNode!==ctx) ctx.appendChild(b); return; }
    b=document.createElement('button'); b.type='button'; b.className='um-diag-clear'; b.id='um-diag-clear';
    b.textContent='× Tout'; b.title='Tout effacer : rétracter tout ce qui est développé sous la fenêtre de contexte';
    b.setAttribute('aria-label','Tout effacer sous la fenêtre de contexte');
    ctx.appendChild(b);
  }
  function clearAll(){
    try{ var L=(window.__umPickList?window.__umPickList():[]).map(function(p){return {kind:p.kind,idx:p.idx};});
      if(L.length&&window.__umSetMany) window.__umSetMany(L,false); }catch(e){}
    try{ if(window.__umObserveC2) window.__umObserveC2(null); }catch(e){}
    try{ if(window.__umObserveC3) window.__umObserveC3(null); }catch(e){}
    try{ var pr=window.__umProbe?window.__umProbe():null; if(pr&&pr.focus){ var bx=document.getElementById('bannerExit'); if(bx) bx.click(); } }catch(e){}
    try{ if(window.__umCardUnpin) window.__umCardUnpin(); }catch(e){}
    try{ if(window.__umV70&&window.__umV70.open){ window.__umV70.open().slice().forEach(function(k){ window.__umV70.open(k,false); }); } }catch(e){}
    try{ if(window.__umSetHL) window.__umSetHL(null); }catch(e){}
    var B=document.getElementById('um-right-body');
    if(B){
      B.querySelectorAll('details[open]').forEach(function(d){ if(d.id!=='um-rg-couches') d.open=false; });
      B.querySelectorAll('.um-fold[aria-expanded="true"]').forEach(function(f){ try{ f.click(); }catch(e){} });
      B.scrollTop=0;
    }
    R.scrollTop=0;
    setTimeout(pin,0); setTimeout(slotX,50);
  }
  document.addEventListener('click',function(e){
    var b=e.target&&e.target.closest&&e.target.closest('#um-diag-clear'); if(!b) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    clearAll();
  },KEEP);
  window.__umClearAll=clearAll;

  /* ---------- (2b) chaque fente de Contexte ouverte a son × ---------- */
  function slotX(){
    var ctx=document.getElementById('um-v70-ctx'); if(!ctx) return;
    ctx.querySelectorAll('.um-v70-s[data-slot]').forEach(function(s){
      var open=s.classList.contains('um-open'), x=s.querySelector(':scope > .um-slot-x');
      if(open&&!x){ x=document.createElement('button'); x.type='button'; x.className='um-slot-x'; x.textContent='×';
        x.title='Rétracter ce groupe'; x.setAttribute('aria-label','Rétracter ce groupe'); x.setAttribute('data-slot-close',s.getAttribute('data-slot')); s.appendChild(x); }
      else if(!open&&x){ x.remove(); }
    });
  }
  document.addEventListener('click',function(e){
    var x=e.target&&e.target.closest&&e.target.closest('.um-slot-x'); if(!x) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    var k=x.getAttribute('data-slot-close');
    try{ if(window.__umV70&&window.__umV70.open) window.__umV70.open(k,false); }catch(err){}
    setTimeout(slotX,0);
  },KEEP);
  setInterval(function(){ pin(); slotX(); },400);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',pin); else pin();

  /* ---------- (4) double-clic = remonter d'un pas ---------- */
  function sysId(){ var s=document.getElementById('sys'); return s?s.value:''; }
  function snap(){
    var o={sys:sysId(),hash:location.hash,picks:[],obs2:null,obs3:null,slots:[],focus:null};
    try{ o.picks=(window.__umPickList?window.__umPickList():[]).map(function(p){return p.kind+':'+p.idx;}); }catch(e){}
    try{ o.obs2=window.__umObservedC2?window.__umObservedC2():null; }catch(e){}
    try{ o.obs3=window.__umObservedC3?window.__umObservedC3():null; }catch(e){}
    try{ o.slots=window.__umV70&&window.__umV70.open?window.__umV70.open().slice().sort():[]; }catch(e){}
    try{ var pr=window.__umProbe?window.__umProbe():null; o.focus=pr&&pr.focus?pr.focus.kind+':'+pr.focus.idx:null; }catch(e){}
    try{ o.hier=window.__umHierState?window.__umHierState():''; }catch(e){ o.hier=''; } /* v22.12 : pas de la hiérarchie de gouvernance */
    o.sig=[o.sys,o.hash,o.picks.slice().sort().join(','),o.obs2,o.obs3,o.slots.join(','),o.focus,o.hier].join('|');
    return o;
  }
  var hist=[], last=null, pending=null, restoring=false;
  function sameSys(){ if(last&&last.sys!==sysId()){ hist=[]; } }
  function commit(){
    if(restoring) return;
    var now=snap();
    if(last&&last.sys!==now.sys){ hist.push(last); last=now; if(hist.length>200) hist.shift(); return; }
    if(last&&last.sig!==now.sig){ hist.push(last); if(hist.length>200) hist.shift(); }
    last=now;
  }
  setInterval(commit,150);
  function restore(st){
    restoring=true;
    try{
      if(st.sys!==sysId()){
        var sel=document.getElementById('sys');
        if(sel){ sel.value=st.sys; sel.dispatchEvent(new Event('change',{bubbles:true})); }
      }
      var apply=function(){
        try{ var cur=(window.__umPickList?window.__umPickList():[]).map(function(p){return p.kind+':'+p.idx;});
          var off=cur.filter(function(k){return st.picks.indexOf(k)<0;}).map(function(k){var q=k.split(':');return {kind:+q[0],idx:+q[1]};});
          var on=st.picks.filter(function(k){return cur.indexOf(k)<0;}).map(function(k){var q=k.split(':');return {kind:+q[0],idx:+q[1]};});
          if(off.length&&window.__umSetMany) window.__umSetMany(off,false);
          if(on.length&&window.__umSetMany) window.__umSetMany(on,true);
        }catch(e){}
        try{ if(window.__umObserveC2) window.__umObserveC2(st.obs2); }catch(e){}
        try{ if(window.__umObserveC3) window.__umObserveC3(st.obs3); }catch(e){}
        try{ if(window.__umV70&&window.__umV70.open){ var op=window.__umV70.open();
          op.forEach(function(k){ if(st.slots.indexOf(k)<0) window.__umV70.open(k,false); });
          st.slots.forEach(function(k){ if(op.indexOf(k)<0) window.__umV70.open(k,true); }); } }catch(e){}
        try{ if(!st.picks.length&&window.__umSetHL) window.__umSetHL(null); }catch(e){}
        try{ if(st.focus && st.picks.length && window.__umSelect){ var q=st.focus.split(':'); window.__umSelect({kind:+q[0],idx:+q[1]}); } }catch(e){}
        try{ if(window.__umHierRestore && st.hier!=null && window.__umHierState && window.__umHierState()!==st.hier) window.__umHierRestore(st.hier); }catch(e){} /* v22.12 */
    try{ if(!st.focus && !st.picks.length){ var bx=document.getElementById('bannerExit'); if(bx && window.__umProbe && window.__umProbe().focus) bx.click(); } }catch(e){}
      };
      if(st.sys!==sysId()) setTimeout(apply,700); else apply();
    } finally { setTimeout(function(){ restoring=false; last=snap(); }, st.sys!==sysId()?1100:250); }
  }
  /* état juste avant le premier clic de la paire : le premier clic d'un double-clic peut lui-même sélectionner ;
     remonter d'un pas = revenir à l'état qui précédait l'état d'avant la paire */
  var base=null, lastDown=-1e9;
  window.addEventListener('pointerdown',function(e){
    if(e.button!=null && e.button>0) return;
    var now=performance.now();
    if(now-lastDown>600) base=snap(); /* premier appui de la paire seulement */
    lastDown=now;
  },KEEP); /* env-plug 30 déc. 2026 : signal propre, sinon retiré au changement d’univers */
  function unwind(){
    commit();
    var B=base; base=null;
    var st=null;
    if(B){
      var idx=-1;
      for(var i=hist.length-1;i>=0;i--){ if(hist[i].sig===B.sig){ idx=i; break; } }
      if(idx>=0){ /* le premier clic de la paire a changé l'état : B est dans l'historique ; remonter avant B */
        st=idx>0?hist[idx-1]:B; hist=hist.slice(0,idx>0?idx-1:0);
      } else { /* rien n'a changé depuis B : remonter d'un état */
        if(hist.length && last && hist[hist.length-1].sig===last.sig) hist.pop();
        st=hist.length?hist.pop():null;
      }
    } else st=hist.length?hist.pop():null;
    if(!st) return false;
    restore(st);
    return true;
  }
  window.__umUnwind=unwind; window.__umNavHist=function(){ return hist.map(function(h){return h.sig;}); };
  /* avant les gestionnaires existants du double-clic (plongée, placement) : le double-clic remonte, il ne plonge plus */
  window.addEventListener('dblclick',function(e){
    var t=e.target; if(!t) return;
    if(t.closest&&t.closest('input,textarea,select,[contenteditable]')) return;
    if(t.closest&&t.closest('#bridget-panel,#bridget-demo,.bridget')) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    unwind();
  },KEEP); /* env-plug 30 déc. 2026 : signal propre, sinon le double-clic ne remonte plus après un changement d’univers */
})();
