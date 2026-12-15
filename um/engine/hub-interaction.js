/* v21.63.4 — interaction sans lignes (Éric Grimard, voix, 12 déc 2026, 14 h 12 – 14 h 19, Toronto). Couche extérieure.
   (4) Survol d'un objet dans la galaxie : l'entrée correspondante de la liste s'allume (et vient à la vue), pour l'identifier
       sans fiche. Listes lues : la liste de l'alignement (rôle désigné), celle du portefeuille, et « Classe 2 · objets » du panneau droit.
   Volumes (14 h 19 : volume = présence visuelle des couches) : deux réglages indépendants dès qu'une sélection est allumée,
       DANS la sélection (défaut 100 % solide) et HORS de la sélection (défaut le minimum), en tête de la fiche (fenêtre d'information),
       en direct dans la galaxie, gardés dans localStorage um.hlvol, avec un retour aux défauts. Le moteur porte l'état (__umHLVol) ;
       ici, seulement les contrôles. Aucune donnée source touchée. */
/* v21.66 (Éric, voix, 12 déc. 2026, 18 h 37 – 18 h 41) : les volumes deviennent UN curseur en tête de la colonne droite (voir plus bas),
   et une fine poignée au bord droit rouvre la colonne repliée. */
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

  /* v21.72 (Éric, voix, 14 déc. 2026, ~3 h 30) : le curseur de volume en tête de la colonne droite (#um-ix-vol, v21.66) est retiré sur ordre ;
     le volume unique reste celui de l'en-tête (#volSel, #volMinus, #vol, #volPlus). */
  /* v21.66 : la colonne droite repliée garde tout ; une fine poignée au bord droit la rouvre (même bouton que Fiche ◨ et ]) */
  function tab(){
    let t=$('um-r-tab'); const app=document.querySelector('.app'); if(!app) return;
    if(!t){ t=document.createElement('button'); t.type='button'; t.id='um-r-tab'; t.textContent='◂'; t.title='Rouvrir la liste (colonne droite) · touche ]'; t.setAttribute('aria-label','Rouvrir la liste de la colonne droite'); ['width','min-width','max-width'].forEach(k=>t.style.setProperty(k,'18px','important')); t.style.setProperty('padding','0','important');
      t.addEventListener('click',()=>{ const b=$('tgR'); if(b&&app.classList.contains('noR')) b.click(); else app.classList.remove('noR'); setTimeout(tab,0); });
      document.body.appendChild(t); }
    t.hidden=!app.classList.contains('noR');
  }
  setInterval(()=>{ tab(); },300);
  const css=document.createElement('style'); css.id='um-ix-css';
  css.textContent='.um-hov{outline:2px solid #e8c872!important;outline-offset:1px;box-shadow:0 0 0 3px rgba(232,200,114,.35),0 0 12px rgba(232,200,114,.55)!important}'
    +'#um-r-tab{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:40;box-sizing:border-box;width:18px!important;min-width:0!important;height:120px;padding:0!important;border:1px solid #e8c872;border-right:0;border-radius:8px 0 0 8px;background:#0a1019;color:#e8c872;font:700 16px/1 system-ui,sans-serif;cursor:pointer;opacity:.85}'
    +'#um-r-tab:hover,#um-r-tab:focus-visible{opacity:1;background:#1b2131}#um-r-tab[hidden]{display:none}';
  document.head.appendChild(css);
})();
