/* um/engine/hub-v2129.js — Hub v21.29 — Claude, 2 Dec 2026. Loaded right after hub-nav.js.
   Éric, voice, 1 Dec 2026 23 h 54: « When we click on a button, we don't have a direct reaction in the environment. If we
   click again on it, it should unlock it. If we click once on various elements in the list, they should be put in evidence
   for the next animation. It should go both ways: if we click on something in the environment, it should light up in the
   board. »
   What this file does, and only this, with the engine's own selection set (S.pickSet through __umPicked / __umTogglePick):
   1. One click on an object's name in the right panel (Class 2 row, its Class 1 members) puts it in evidence in the scene;
      a second click on the same name releases it. Several names clicked = several objects kept in evidence together, for the
      next animation. Everything the name button already did (open / close, observe, double-click to dive) is untouched.
   2. Every change of the selection set — from the panel, from the round ○/● button, or from a click in the scene — lights
      the matching names in the panel at once (data-picked), and turns them off when released.
   3. A Class 1 picked in the scene whose Class 2 is closed in the list: its Class 2 name lights (half) so the board shows
      where it is.
   Nothing is removed. No engine file is changed. */
(function(){
  'use strict';
  const right=()=>document.getElementById('right');
  const refOf=b=>b.dataset.c2!=null&&b.dataset.c2!==''?{kind:2,idx:+b.dataset.c2}:(b.dataset.c1!=null&&b.dataset.c1!==''?{kind:1,idx:+b.dataset.c1}:null);
  const picked=r=>!!(r&&typeof window.__umPicked==='function'&&window.__umPicked(r));

  /* 2 + 3. Light the board from the engine's set. */
  function members(){ try{ const a=window.__umAggregates?window.__umAggregates():null; return a&&a.c2?a.c2:[]; }catch(e){ return []; } }
  function paint(){
    const R=right(); if(!R) return;
    const btns=R.querySelectorAll('button[data-c1],button[data-c2]'); if(!btns.length) return;
    let c2m=null;
    btns.forEach(b=>{
      const r=refOf(b); if(!r) return;
      let on=picked(r), half=false;
      if(!on&&r.kind===2&&b.getAttribute('aria-expanded')!=='true'){
        if(!c2m) c2m=members();
        const c=c2m.find(x=>x.idx===r.idx);
        half=!!(c&&(c.members||[]).some(i=>picked({kind:1,idx:i})));
      }
      if(on) b.setAttribute('data-picked','1'); else if(half) b.setAttribute('data-picked','half'); else b.removeAttribute('data-picked');
    });
  }
  const prev=window.__umPickSync;
  window.__umPickSync=function(){ if(typeof prev==='function'){ try{ prev(); }catch(e){} } paint(); };
  window.__umBoardPaint=paint;

  /* 1. Click on a name: in evidence, click again: released. Runs after the button's own handler. */
  document.addEventListener('click',function(e){
    const b=e.target&&e.target.closest?e.target.closest('#right button[data-c1],#right button[data-c2]'):null;
    if(!b||e.detail>=2) return;               /* the double-click keeps diving, untouched */
    const r=refOf(b); if(!r) return;
    const was=picked(r);
    setTimeout(function(){
      const now=picked(r);
      if(was&&now&&typeof window.__umTogglePick==='function') window.__umTogglePick(r);        /* second click: release */
      else if(!was&&!now&&typeof window.__umTogglePick==='function') window.__umTogglePick(r); /* first click: in evidence */
      paint();
    },0);
  },true);

  /* The list is redrawn by hub-nav.js (every 1.2 s and on system change): repaint after each redraw. */
  let mo=null;
  (function boot(n){
    const R=right(); if(!R){ if(n<80) setTimeout(()=>boot(n+1),250); return; }
    mo=new MutationObserver(function(){ paint(); }); mo.observe(R,{childList:true,subtree:true});
    paint();
  })(0);

  const css=document.createElement('style'); css.id='um-v2129-board';
  css.textContent='#right button[data-c1][data-picked="1"],#right button[data-c2][data-picked="1"]{border-color:#e8c872!important;color:#ffe9a8!important;background:rgba(232,200,114,.16)!important;box-shadow:0 0 0 1px #e8c872 inset,0 0 8px rgba(232,200,114,.45)!important}'
    +'#right button[data-c2][data-picked="half"]{border-color:#8a7440!important;color:#e8c872!important;box-shadow:0 0 0 1px rgba(232,200,114,.35) inset!important}';
  document.head.appendChild(css);
})();
