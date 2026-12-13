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

  /* ---------- v21.66 : un seul curseur de volume (Éric, voix, 12 déc. 2026, 18 h 37 – 18 h 41) ----------
     Les deux curseurs « Dans la sélection » / « Hors de la sélection » (tête de la fiche) et le curseur « Volume du fantôme » de
     chaque titre sont remplacés, sur ordre d'Éric, par UN curseur en tête de la colonne droite, au-dessus de la liste des Classe 2.
     Il règle ce qui est actif : objet épinglé (Classe 1) → le fantôme de ce titre (S.gvolI) ; sinon, s'il y a une sélection et que
     l'objet survolé en dernier en fait partie → le volume dans la sélection ; sinon → le volume hors sélection. Un mot à côté dit
     toujours ce qu'il règle. Mêmes fonctions et mêmes valeurs gardées (__umHLVol, um.hlvol ; S.gvolI), même retour aux défauts. */
  const pc=x=>Math.round(x*100);
  function hl(){ try{ return window.__umHL?__umHL():null; }catch(e){ return null; } }
  function vol(v){ try{ return window.__umHLVol?__umHLVol(v):null; }catch(e){ return null; } }
  let lastHov=null; /* the last object hovered in the galaxy: moving to the slider does not change what it adjusts */
  const prevHover2=window.__umHoverSync;
  window.__umHoverSync=function(ref){ if(typeof prevHover2==='function'){ try{ prevHover2(ref); }catch(e){} } if(ref&&(ref.kind===1||ref.kind===2)) lastHov={kind:ref.kind,idx:ref.idx}; };
  function target(){
    let pin=null; try{ pin=window.__umCardPin?__umCardPin():null; }catch(e){}
    if(pin&&pin.kind===1&&window.__umGvolI){ const g=__umGvolI(pin.idx); if(g) return {t:'g',idx:pin.idx,name:g.name,v:g.v}; }
    const h=hl(), on=!!(h&&h.mode), r=pin||lastHov;
    if(on&&r&&((r.kind===1&&h.c1.indexOf(r.idx)>=0)||(r.kind===2&&h.c2.indexOf(r.idx)>=0))) return {t:'in'};
    return {t:'out'};
  }
  const gfmt=x=>'×'+(x>=10?x.toFixed(0):x.toFixed(2)).replace('.',',').replace(/,?0+$/,'');
  let cur=null, drag=false;
  function paint(force){
    const box=$('um-ix-vol'); if(!box) return;
    if(!force&&(drag||box.contains(document.activeElement)&&document.activeElement.id==='um-ix-v')) return;
    const T=target(), inp=$('um-ix-v'), lab=$('um-ix-vlab'), num=$('um-ix-vnum'); if(!inp) return;
    const v=vol(null)||{in:1,out:.06,defIn:1,defOut:.06,custom:false};
    let min,max,val,txt,shown;
    if(T.t==='g'){ min=-200; max=200; val=Math.round(Math.log2(T.v)*100); txt='Volume : fantôme de '+T.name; shown=gfmt(T.v); }
    else if(T.t==='in'){ min=2; max=100; val=pc(v.in); txt='Volume : sélection'; shown=pc(v.in)+' %'; }
    else { min=0; max=100; val=pc(v.out); txt='Volume : hors sélection'; shown=pc(v.out)+' %'; }
    inp.min=String(min); inp.max=String(max); inp.value=String(val); lab.textContent=txt; num.textContent=shown; inp.setAttribute('aria-label',txt);
    box.dataset.target=T.t; cur=T;
    const rb=$('um-ix-vreset'); if(rb) rb.textContent='↺ Défauts (100 % · '+pc(v.defOut)+' %)';
    const rs=$('um-ix-vreset'); if(rs) rs.title='Défauts : dans la sélection 100 % (solide), hors de la sélection '+pc(v.defOut)+' % (minimum)';
  }
  function build(){
    const box=document.createElement('div'); box.id='um-ix-vol'; box.className='um-u-row';
    box.innerHTML='<label class="um-ixv"><span id="um-ix-vlab">Volume : hors sélection</span><input type="range" id="um-ix-v" min="0" max="100" step="1" value="6" aria-label="Volume : hors sélection"><b id="um-ix-vnum">6 %</b></label>'
      +'<button type="button" id="um-ix-vreset">↺ Défauts</button>';
    box.addEventListener('pointerdown',e=>{ if(e.target.id==='um-ix-v') drag=true; });
    addEventListener('pointerup',()=>{ drag=false; });
    box.addEventListener('input',e=>{ const t=e.target; if(t.id!=='um-ix-v'||!cur) return; const x=+t.value;
      if(cur.t==='g'){ const g=window.__umGvolI&&__umGvolI(cur.idx,Math.pow(2,x/100)); if(g){ cur.v=g.v; $('um-ix-vnum').textContent=gfmt(g.v); } }
      else if(cur.t==='in'){ const v=vol({in:x/100}); if(v) $('um-ix-vnum').textContent=pc(v.in)+' %'; }
      else { const v=vol({out:x/100}); if(v) $('um-ix-vnum').textContent=pc(v.out)+' %'; } });
    box.addEventListener('click',e=>{ if(e.target.closest('#um-ix-vreset')){ vol('reset'); paint(true); } });
    return box;
  }
  function ensure(){
    const R=$('right'); if(!R) return;
    let box=$('um-ix-vol');
    if(!box) box=build();
    /* placed right after « Classe 2 · objets » in the DOM and shown above it by CSS order: hub-nav keeps that list first in the
       column (pinHost); moving it would blur a name being typed in the roster */
    if(box.parentNode!==R){ const pin=$('um-c2-pin'); R.insertBefore(box,pin&&pin.parentNode===R?pin.nextSibling:R.firstChild); }
    box.hidden=false; paint(false);
  }
  window.__umIxVolPaint=function(){ ensure(); paint(true); const b=$('um-ix-vol'); return b?{target:b.dataset.target,label:$('um-ix-vlab').textContent,value:+$('um-ix-v').value,min:+$('um-ix-v').min,max:+$('um-ix-v').max}:null; };
  /* v21.66 : la colonne droite repliée garde tout ; une fine poignée au bord droit la rouvre (même bouton que Fiche ◨ et ]) */
  function tab(){
    let t=$('um-r-tab'); const app=document.querySelector('.app'); if(!app) return;
    if(!t){ t=document.createElement('button'); t.type='button'; t.id='um-r-tab'; t.textContent='◂'; t.title='Rouvrir la liste (colonne droite) · touche ]'; t.setAttribute('aria-label','Rouvrir la liste de la colonne droite'); ['width','min-width','max-width'].forEach(k=>t.style.setProperty(k,'18px','important')); t.style.setProperty('padding','0','important');
      t.addEventListener('click',()=>{ const b=$('tgR'); if(b&&app.classList.contains('noR')) b.click(); else app.classList.remove('noR'); setTimeout(tab,0); });
      document.body.appendChild(t); }
    t.hidden=!app.classList.contains('noR');
  }
  setInterval(()=>{ ensure(); tab(); },300);
  const css=document.createElement('style'); css.id='um-ix-css';
  css.textContent='.um-hov{outline:2px solid #e8c872!important;outline-offset:1px;box-shadow:0 0 0 3px rgba(232,200,114,.35),0 0 12px rgba(232,200,114,.55)!important}'
    +'#right>#um-ix-vol{order:-1}#um-ix-vol{flex:0 0 auto;display:flex;flex-direction:column;gap:6px;margin:0;padding:8px 10px;border:1px solid #e8c872;border-radius:10px;background:#0a1019}#um-ix-vol[hidden]{display:none}'
    +'#um-ix-vol .um-ixv{display:grid;grid-template-columns:1fr 64px;grid-template-areas:"l n" "r r";align-items:center;gap:4px 8px;font:600 15px/1.3 system-ui,"Segoe UI",sans-serif;color:#dbe3ee}'
    +'#um-ix-vol .um-ixv>span{grid-area:l}#um-ix-vol .um-ixv>b{grid-area:n}#um-ix-vol .um-ixv>input{grid-area:r}'
    +'#um-ix-vol input[type=range]{width:100%;min-height:26px}#um-ix-vol b{font:600 15px ui-monospace,monospace;text-align:right;color:#ffe9a8}'
    +'#um-ix-vreset{align-self:flex-start;font:600 14px/1.3 system-ui,sans-serif;padding:4px 10px}'
    +'#um-r-tab{position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:40;box-sizing:border-box;width:18px!important;min-width:0!important;height:120px;padding:0!important;border:1px solid #e8c872;border-right:0;border-radius:8px 0 0 8px;background:#0a1019;color:#e8c872;font:700 16px/1 system-ui,sans-serif;cursor:pointer;opacity:.85}'
    +'#um-r-tab:hover,#um-r-tab:focus-visible{opacity:1;background:#1b2131}#um-r-tab[hidden]{display:none}';
  document.head.appendChild(css);
})();
