/* v21.63.4 — interaction sans lignes (Éric Grimard, voix, 12 déc 2026, 14 h 12 – 14 h 19, Toronto). Couche extérieure.
   (4) Survol d'un objet dans la galaxie : l'entrée correspondante de la liste s'allume (et vient à la vue), pour l'identifier
       sans fiche. Listes lues : la liste de l'alignement (rôle désigné), celle du portefeuille, et « Classe 2 · objets » du panneau droit.
   Volumes (14 h 19 : volume = présence visuelle des couches) : deux réglages indépendants dès qu'une sélection est allumée,
       DANS la sélection (défaut 100 % solide) et HORS de la sélection (défaut le minimum), en tête de la fiche (fenêtre d'information),
       en direct dans la galaxie, gardés dans localStorage um.hlvol, avec un retour aux défauts. Le moteur porte l'état (__umHLVol) ;
       ici, seulement les contrôles. Aucune donnée source touchée. */
(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  /* ---------- (4) survol → liste ---------- */
  let hovRef=null;
  function targets(ref){
    if(!ref) return [];
    const q=[];
    if(ref.kind===1){
      q.push('#um-roster .um-roster-pl[data-i="'+ref.idx+'"]','#um-roster .um-roster-sug[data-i="'+ref.idx+'"]',
        '#um-portfolio .um-pf-pl[data-i="'+ref.idx+'"]','#um-portfolio .um-pf-sug[data-i="'+ref.idx+'"]','#um-portfolio .um-pf-hn[data-i="'+ref.idx+'"]',
        '#um-u-c2 button[data-c1="'+ref.idx+'"]');
    } else if(ref.kind===2){
      q.push('#um-u-c2 .um-pick>button[data-c2="'+ref.idx+'"]');
    }
    const out=[]; q.forEach(s=>document.querySelectorAll(s).forEach(e=>out.push(e)));
    return out.filter(e=>e.offsetParent!==null||e.getClientRects().length);
  }
  function paintHover(){
    document.querySelectorAll('.um-hov').forEach(e=>e.classList.remove('um-hov'));
    const t=targets(hovRef); t.forEach(e=>e.classList.add('um-hov'));
    if(t[0]) try{ t[0].scrollIntoView({block:'nearest',inline:'nearest'}); }catch(e){}
    return t;
  }
  const prevHover=window.__umHoverSync;
  window.__umHoverSync=function(ref){
    if(typeof prevHover==='function'){ try{ prevHover(ref); }catch(e){} }
    hovRef=ref&&(ref.kind===1||ref.kind===2)?{kind:ref.kind,idx:ref.idx}:null; paintHover();
  };
  window.__umHov=function(){ return [...document.querySelectorAll('.um-hov')].map(e=>({id:e.id||'',cls:e.className,i:e.dataset.i||e.dataset.c1||e.dataset.c2||null,txt:(e.textContent||'').slice(0,60),inView:(()=>{const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight})()})); };

  /* ---------- volumes de la sélection ---------- */
  const pc=x=>Math.round(x*100);
  function hl(){ try{ return window.__umHL?__umHL():null; }catch(e){ return null; } }
  function vol(v){ try{ return window.__umHLVol?__umHLVol(v):null; }catch(e){ return null; } }
  function html(){
    const v=vol(null)||{in:1,out:.06,defIn:1,defOut:.06,custom:false};
    return '<div class="um-u-h">Volume de la sélection</div>'
      +'<label class="um-ixv"><span>Dans la sélection</span><input type="range" id="um-ix-vin" min="2" max="100" step="1" value="'+pc(v.in)+'" aria-label="Volume dans la sélection"><b id="um-ix-vin-v">'+pc(v.in)+' %</b></label>'
      +'<label class="um-ixv"><span>Hors de la sélection</span><input type="range" id="um-ix-vout" min="0" max="100" step="1" value="'+pc(v.out)+'" aria-label="Volume hors de la sélection"><b id="um-ix-vout-v">'+pc(v.out)+' %</b></label>'
      +'<button type="button" id="um-ix-vreset"'+(v.custom?'':' aria-pressed="false"')+' title="Défauts : dans la sélection 100 % (solide), hors de la sélection '+pc(v.defOut)+' % (minimum)">↺ Défauts (100 % · '+pc(v.defOut)+' %)</button>';
  }
  function ensure(){
    const f=$('fiche'); if(!f) return;
    const h=hl(), on=!!(h&&h.mode);
    let box=$('um-ix-vol');
    if(!on){ if(box) box.hidden=true; return; }
    if(!box||box.parentNode!==f||f.firstChild!==box){
      if(!box){ box=document.createElement('div'); box.id='um-ix-vol'; box.className='um-u-row';
        box.addEventListener('input',e=>{ const t=e.target; if(t.id==='um-ix-vin'){ const v=vol({in:+t.value/100}); $('um-ix-vin-v').textContent=pc(v.in)+' %'; }
          else if(t.id==='um-ix-vout'){ const v=vol({out:+t.value/100}); $('um-ix-vout-v').textContent=pc(v.out)+' %'; } });
        box.addEventListener('click',e=>{ if(e.target.closest('#um-ix-vreset')){ vol('reset'); box.innerHTML=html(); } });
        box.innerHTML=html(); }
      f.insertBefore(box,f.firstChild);
    }
    box.hidden=false;
    /* the existing « Hors sélection − / + » of the Variations bar moves the same OUT volume: the sliders follow it */
    if(!box.contains(document.activeElement)){ const v=vol(null); if(v){ const a=$('um-ix-vin'), b=$('um-ix-vout');
      if(a&&+a.value!==pc(v.in)){ a.value=String(pc(v.in)); $('um-ix-vin-v').textContent=pc(v.in)+' %'; }
      if(b&&+b.value!==pc(v.out)){ b.value=String(pc(v.out)); $('um-ix-vout-v').textContent=pc(v.out)+' %'; } } }
  }
  window.__umIxVolPaint=function(){ const b=$('um-ix-vol'); if(b) b.innerHTML=html(); ensure(); return !!b; };
  let mo=null;
  function watch(){ const f=$('fiche'); if(!f) return false; if(mo) mo.disconnect(); mo=new MutationObserver(()=>{ const b=$('um-ix-vol'); if(!b||f.firstChild!==b) ensure(); }); mo.observe(f,{childList:true}); return true; }
  setInterval(()=>{ ensure(); if(!mo||!document.contains($('fiche'))) watch(); },400);
  const css=document.createElement('style'); css.id='um-ix-css';
  css.textContent='.um-hov{outline:2px solid #e8c872!important;outline-offset:1px;box-shadow:0 0 0 3px rgba(232,200,114,.35),0 0 12px rgba(232,200,114,.55)!important}'
    +'#um-ix-vol{display:flex;flex-direction:column;gap:6px;margin:0 0 10px;padding:8px 10px;border:1px solid #e8c872;border-radius:10px;background:#0a1019}#um-ix-vol[hidden]{display:none}'
    +'#um-ix-vol .um-u-h{font:600 14px/1.3 system-ui,"Segoe UI",sans-serif;color:var(--d-edge,#8FA3C2)}'
    +'#um-ix-vol .um-ixv{display:grid;grid-template-columns:minmax(120px,auto) 1fr 56px;align-items:center;gap:8px;font:600 15px/1.3 system-ui,"Segoe UI",sans-serif;color:#dbe3ee}'
    +'#um-ix-vol input[type=range]{width:100%;min-height:26px}#um-ix-vol b{font:600 15px ui-monospace,monospace;text-align:right;color:#ffe9a8}'
    +'#um-ix-vreset{align-self:flex-start;font:600 14px/1.3 system-ui,sans-serif;padding:4px 10px}';
  document.head.appendChild(css);
})();
