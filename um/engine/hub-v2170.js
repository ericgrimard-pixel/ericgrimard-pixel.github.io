/* hub-v2170.js — la fenêtre de droite en fentes fixes (Éric, voix, 13 déc. 2026, 18 h 45 – 18 h 49). YB1. Couche extérieure, sur v21.69.
   (5) Planches contractées : au survol d'un objet, seuls ses sous-groupes liés s'allument, par leur nom seulement (équipe, division, poste…).
   (6) Rangée de référence Classe 2 : toutes les Classe 2 de l'étage alignées sous l'alignement, en une rangée ; celles que le survol ou le clic
       allume s'allument ici aussi, en même temps.
   (7, 8) Zéro bruit : des fentes fixes, toujours là, au même endroit, vides mais nommées (Équipe, Division / ligue, Poste, Origine, Cohorte,
       Main, Classe 2, Analyse) ; le survol ou la carte épinglée les remplit avec exactement ce que l'allumage active (même règle que hlNow :
       une Classe 1 → chaque Classe 2 qui la tient ; une Classe 2 → elle-même ; épinglée : l'allumage du moteur, __umHL) ; relâchée, elles se vident.
       Aucune liste ouverte : la liste « Classe 2 · objets », les agrégats et les couches se replient (rien n'est retiré : un clic les rouvre).
   MIROIR : rien n'est calculé ici ; tout vient des crochets publics du moteur (__umRelC2, __umC2All, __umHL, __umCardPin, __umHoverSync).
   PURETÉ : la fente, la puce de la rangée et l'objet de la galaxie sont la même Classe 2 (même indice). */
(function(){
  'use strict';
  const KEEP=new AbortController().signal;
  const $=id=>document.getElementById(id);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const SLOTS=[['team','Équipe'],['div','Division / ligue'],['pos','Poste'],['orig','Origine'],['coh','Cohorte'],['hand','Main'],['c2','Classe 2'],['ana','Analyse']];
  const MAP={club:'team',team:'team',conf:'div',div:'div',lg:'div',pg:'pos',pos:'pos',nat:'orig',cty:'orig',dyr:'coh',drnd:'coh',age:'coh',hand:'hand',bats:'hand',throws:'hand'};
  const slotOf=ty=>MAP[ty]||'c2';
  let hov=null, cur={key:'',src:'',ref:null,set:[]};
  /* ---------- la source : survol d'abord, sinon la carte épinglée, sinon rien ---------- */
  function source(){
    if(hov) return {src:'survol',ref:hov,set:safe(()=>window.__umRelC2(hov),[])};
    const p=safe(()=>window.__umCardPin&&window.__umCardPin(),null);
    if(p&&(p.kind===1||p.kind===2)){ const H=safe(()=>window.__umHL(),null), all=safe(()=>window.__umC2All(),[]);
      const set=H&&H.mode==='rel'?H.c2.map(i=>all[i]).filter(Boolean):safe(()=>window.__umRelC2(p),[]);
      return {src:'épinglé',ref:{kind:p.kind,idx:p.idx,name:p.name},set}; }
    return {src:'',ref:null,set:[]}; }
  function safe(f,d){ try{ const v=f(); return v==null?d:v; }catch(e){ return d; } }
  /* ---------- (7, 8) les fentes fixes ---------- */
  /* v21.72 (Éric, voix, 14 déc. 2026, ~3 h 42) : les fentes ne sont plus une boîte à part en tête de la colonne : elles fondent dans le panneau
     du dessous (#um-c2-pin), en tête. Une seule ligne (la zone unifiée) dit le nom survolé — dans la galaxie ou dans le groupe du dessous ;
     un clic sur cette ligne déroule sur place le détail (les huit fentes), un second clic l'enroule (content-visibility, pas display:none). */
  /* v21.73 (Éric, voix, 14 déc. 2026, 19 h 33 – 19 h 50): « the window where I could see all my associations … contextually adjusted … for all
     of my environments » comes back: open, at the head of the right column (its v21.71 place), and its fields follow the environment.
     Hockey / sports: the eight v21.70 fields, unchanged. Finance (the blackboard): the Class 2 families of the hovered object (sector,
     industry, country), then any other Class 2, then the analysis line. */
  let ctxOpen=true;
  const FIN_SLOTS=[['sec','Secteur'],['ind','Industrie'],['cty','Pays'],['c2','Autres Classe 2'],['ana','Analyse']];
  const FIN_MAP={sec:'sec',ind:'ind',cty:'cty'};
  function isFin(){ try{ const T=window.UM_TERRAIN,s=$('sys'); return !!(T&&s&&T.of(s.value,{kind:1})==='tableau'); }catch(e){ return false; } }
  function slots(){ return isFin()?FIN_SLOTS:SLOTS; }
  function slotFor(ty){ return isFin()?(FIN_MAP[ty]||'c2'):slotOf(ty); }
  function ctxBox(){ const right=$('right'), pin=$('um-c2-pin'); if(!right) return null;
    let b=$('um-v70-ctx'); if(!b){ b=document.createElement('div'); b.id='um-v70-ctx'; b.className='um-u-row'; b.setAttribute('aria-live','polite');
      b.innerHTML='<span class="um-u-h" id="um-v72-ctxh" role="button" tabindex="0" aria-expanded="true">Contexte · survol ou carte épinglée</span><div class="g">'+slots().map(s=>'<div class="um-v70-s" data-slot="'+s[0]+'"><span class="l">'+esc(s[1])+'</span><span class="v" data-empty="1">—</span></div>').join('')+'</div>'; }
    const sig=slots().map(x=>x[0]).join(','); if(b.dataset.sig!==sig){ const g=b.querySelector('.g'); if(g) g.innerHTML=slots().map(x=>'<div class="um-v70-s" data-slot="'+x[0]+'"><span class="l">'+esc(x[1])+'</span><span class="v" data-empty="1">—</span></div>').join(''); b.dataset.sig=sig; }
    if(b.parentNode!==right) right.insertBefore(b,right.firstChild); /* v21.73: in the right column; its place at the head is held by CSS order (no tug of war with the scripts that reorder the column) */
    b.classList.toggle('um-v72-open',ctxOpen); const h=$('um-v72-ctxh'); if(h) h.setAttribute('aria-expanded',String(ctxOpen));
    return b; }
  function paintCtx(){ const b=ctxBox(); if(!b) return;
    const by={}; cur.set.forEach(c=>{ const k=slotFor(c.ty); (by[k]=by[k]||[]).push(c); });
    slots().forEach(([k])=>{ const v=b.querySelector('.um-v70-s[data-slot="'+k+'"] .v'); if(!v) return; let h='';
      if(k==='ana'){ if(cur.ref) h='<i>'+esc(cur.ref.name||safe(()=>window.__umCard&&'',''))+'</i> · Classe '+cur.ref.kind+' · '+cur.set.length+' Classe 2 liée(s) · '+esc(cur.src); }
      else if(by[k]) h=by[k].map(c=>'<i class="um-v70-c" data-c2="'+c.idx+'" title="'+esc(c.tyl)+'">'+esc(c.name)+'</i>').join(' ');
      v.innerHTML=h||'—'; v.dataset.empty=h?'0':'1'; v.closest('.um-v70-s').classList.toggle('on',!!h); });
    const h=$('um-v72-ctxh'); if(h){ const t=cur.ref?'Contexte · '+(cur.ref.name||('Classe '+cur.ref.kind+' #'+cur.ref.idx)):'Contexte · survol ou carte épinglée'; if(h.textContent!==t) h.textContent=t; }
    b.dataset.src=cur.src; }
  /* ---------- (6) la rangée de référence Classe 2, sous l'alignement ---------- */
  let rowSig='';
  function rowBox(){ const pin=$('um-c2-pin'); if(!pin) return null;
    let r=$('um-v70-c2row'); if(!r){ r=document.createElement('div'); r.id='um-v70-c2row'; r.className='um-u-row'; }
    const ros=$('um-roster'), after=ros&&ros.parentNode===pin&&ros.style.display!=='none'?ros:$('um-u-mine');
    if(after&&after.parentNode===pin){ if(after.nextSibling!==r) pin.insertBefore(r,after.nextSibling); } else if(r.parentNode!==pin) pin.appendChild(r);
    const all=safe(()=>window.__umC2All(),[]), sig=all.map(c=>c.idx+c.name).join('|');
    if(sig!==rowSig){ rowSig=sig; const g=[]; all.forEach(c=>{ let x=g.find(y=>y.ty===c.ty); if(!x){ x={ty:c.ty,tyl:c.tyl,l:[]}; g.push(x); } x.l.push(c); });
      r.innerHTML='<span class="um-u-h">Classe 2 · rangée de référence ('+all.length+')</span><div class="rw" id="um-v70-c2rw">'+g.map(x=>'<span class="t">'+esc(x.tyl)+'</span>'+x.l.map(c=>'<i class="um-v70-c" data-c2="'+c.idx+'" data-ty="'+esc(c.ty)+'">'+esc(c.name)+'</i>').join('')).join('')+'</div>'; }
    return r; }
  function paintRow(){ const r=rowBox(); if(!r) return; const on=new Set(cur.set.map(c=>c.idx)), pk=new Set(safe(()=>window.__umPickList(),[]).filter(o=>o.kind===2).map(o=>o.idx));
    let first=null; r.querySelectorAll('.um-v70-c').forEach(e=>{ const i=+e.dataset.c2, l=on.has(i); e.classList.toggle('on',l); e.classList.toggle('pk',pk.has(i)); if(l&&!first) first=e; });
    const rw=$('um-v70-c2rw'); if(first&&rw){ const a=first.offsetLeft-rw.offsetLeft; if(a<rw.scrollLeft||a>rw.scrollLeft+rw.clientWidth-40) rw.scrollLeft=Math.max(0,a-8); } }
  /* ---------- (7) zéro bruit : les listes ouvertes se replient (une fois) ; rien n'est retiré ---------- */
  let aggDone=false, c2Open=false; const COUCH=new WeakSet();
  function quiet(){
    /* la liste « Classe 2 · objets » : repliée par défaut sous son bouton (le moteur peut la redessiner : le bouton revient à chaque tour) */
    const c2=$('um-u-c2'); if(c2){ let t=$('um-v70-c2tg');
      if(!t||t.parentNode!==c2){ t=document.createElement('button'); t.type='button'; t.id='um-v70-c2tg'; t.className='um-u-h um-v70-tg';
        c2.insertBefore(t,c2.firstChild); }
      c2.classList.toggle('um-v70-closed',!c2Open); const lab=(c2Open?'▾ ':'▸ ')+'Classe 2 · objets (liste complète)';
      if(t.textContent!==lab) t.textContent=lab; t.setAttribute('aria-expanded',String(c2Open)); }
    const tg=$('um-agg-tg'); if(tg&&!aggDone){ aggDone=true; if(tg.getAttribute('aria-expanded')==='true') tg.click(); }
    const co=$('um-rg-couches'); if(co&&!COUCH.has(co)){ COUCH.add(co); co.open=false; } } /* chaque nouvelle section Couches arrive repliée */
  function update(force){ const s=source(), key=s.src+'|'+(s.ref?s.ref.kind+':'+s.ref.idx:'')+'|'+s.set.map(c=>c.idx).join(',');
    quiet(); if(!force&&key===cur.key){ ctxBox(); rowBox(); paintRow(); return; } cur=Object.assign({key},s); paintCtx(); paintRow(); }
  /* les clics passent par le document : le Hub peut recopier la colonne (balisage sans écouteurs), le geste reste */
  window.addEventListener('click',e=>{
    if(e.target.closest&&e.target.closest('#um-v72-ctxh')){ e.preventDefault(); e.stopPropagation(); ctxOpen=!ctxOpen; ctxBox(); return; }
    if(e.target.closest&&e.target.closest('#um-v70-c2tg')){ e.preventDefault(); e.stopPropagation(); c2Open=!c2Open; quiet(); return; }
    const ch=e.target.closest&&e.target.closest('#um-v70-c2row .um-v70-c[data-c2]'); if(!ch) return; const i=+ch.dataset.c2;
    /* un clic : la Classe 2 est prise (ou relâchée) dans la sélection du moteur — les prises s'empilent par intersection (v21.70) */
    const on=safe(()=>window.__umPickList().some(o=>o.kind===2&&o.idx===i),false); if(on) window.__umSetPick({kind:2,idx:i},false); else window.__umSelect({kind:2,idx:i}); update(true); },{capture:true,signal:KEEP}); /* en capture, et hors du signal que le Hub coupe au changement d'étage (comme hub-roster.js) ; : avant tout arrêt de propagation de la colonne */
  window.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.id==='um-v72-ctxh'){ e.preventDefault(); ctxOpen=!ctxOpen; ctxBox(); } },{signal:KEEP});
  /* v21.72 : survol d'une entrée du groupe du dessous (Classe 2, alignement, rangée) → son nom seul dans la zone unifiée */
  let lhov=null;
  function listRef(t){ const R=$('right'); if(!R||!t||!t.closest||!R.contains(t)||t.closest('#um-v70-ctx')) return null;
    const c=t.closest('[data-c2]'); if(c&&c.dataset.c2!==''&&!isNaN(+c.dataset.c2)) return {kind:2,idx:+c.dataset.c2};
    const q=t.closest('.um-roster-pl[data-i],.um-roster-sug[data-i],[data-c1]'); if(q){ const i=+(q.dataset.i!=null?q.dataset.i:q.dataset.c1); if(!isNaN(i)) return {kind:1,idx:i}; }
    return null; }
  window.addEventListener('mouseover',e=>{ const r=listRef(e.target); const k=r?r.kind+':'+r.idx:''; if(k===(lhov?lhov.kind+':'+lhov.idx:'')) return;
    lhov=r?{kind:r.kind,idx:r.idx,name:nameOf(r)}:null; if(!hovG) hov=lhov; update(true); },{capture:true,signal:KEEP});
  let hovG=null;
  const prev=window.__umHoverSync;
  window.__umHoverSync=function(ref){ if(typeof prev==='function'){ try{ prev(ref); }catch(e){} } hovG=ref&&(ref.kind===1||ref.kind===2)?{kind:ref.kind,idx:ref.idx,name:nameOf(ref)}:null; hov=hovG||lhov; update(); };
  function nameOf(ref){ const a=safe(()=>window.__umC2All(),[]); if(ref.kind===2) return a[ref.idx]?a[ref.idx].name:''; const L=(window.LIB||[]).find(x=>x&&x.data&&x.id===safe(()=>window.__umAggSys(),'')); return L&&L.data.t[ref.idx]?L.data.t[ref.idx].s:''; }
  setInterval(()=>update(false),200);
  window.__umV70={ctx:()=>{ const b=$('um-v70-ctx'); if(!b) return null; const o={}; b.querySelectorAll('.um-v70-s').forEach(s=>{ o[s.dataset.slot]={label:s.querySelector('.l').textContent,empty:s.querySelector('.v').dataset.empty==='1',c2:[...s.querySelectorAll('.um-v70-c')].map(e=>+e.dataset.c2),txt:s.querySelector('.v').textContent}; }); return {src:b.dataset.src||'',slots:o}; },
    row:()=>{ const r=$('um-v70-c2row'); return r?{n:r.querySelectorAll('.um-v70-c').length,on:[...r.querySelectorAll('.um-v70-c.on')].map(e=>+e.dataset.c2)}:null; },
    cur:()=>({src:cur.src,ref:cur.ref,set:cur.set.map(c=>c.idx)}), update:()=>update(true), c2Open:v=>{ if(v!=null){ c2Open=!!v; quiet(); } return c2Open; }, ctxOpen:v=>{ if(v!=null){ ctxOpen=!!v; ctxBox(); } return ctxOpen; }};
  const css=document.createElement('style'); css.id='um-v70-css';
  css.textContent='@layer hubdesign{'
    +'#right>#um-v70-ctx{order:-1000!important}' /* v21.73.1 (Éric, 14 déc. 19 h 50): the Contexte panel stays first in the right column, whatever else reorders it */
    +'#right #um-v70-ctx{display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important;gap:4px!important;border:1px solid #e8c872!important;border-radius:8px!important;background:#0a1019!important;padding:5px 6px!important;margin:4px 0!important}'
    +'#right #um-v70-ctx>.um-u-h,#um-c2-pin #um-v70-c2row>.um-u-h{flex:0 0 auto!important}'
    +'#right #um-v70-ctx .g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:3px 6px}'
    +'#right #um-v70-ctx .um-v70-s{display:flex;flex-direction:column;min-width:0;min-height:34px;border:1px solid rgba(143,163,194,.35);border-radius:6px;padding:2px 5px}'
    +'#right #um-v70-ctx .um-v70-s.on{border-color:#e8c872;background:rgba(232,200,114,.08)}'
    +'#right #um-v70-ctx .l{font:700 11px/1.2 system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#8FA3C2}'
    +'#right #um-v70-ctx .v{font-size:13px;line-height:1.3;color:#e6edf7;overflow-wrap:anywhere;max-height:52px;overflow:auto}#um-v70-ctx .v[data-empty="1"]{color:#55627a}'
    +'#right #um-c2-pin>#um-v70-ctx{border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;margin:0 0 4px!important;padding:2px 2px 4px!important;border-bottom:1px solid rgba(143,163,194,.35)!important}' /* v21.72: merged into the panel below, no box of its own */
    +'#right #um-v70-ctx>#um-v72-ctxh{cursor:pointer;font:700 14px/1.3 system-ui,sans-serif;color:#e8c872;overflow-wrap:anywhere}#right #um-v70-ctx>#um-v72-ctxh::before{content:"▸ "}#right #um-v70-ctx.um-v72-open>#um-v72-ctxh::before{content:"▾ "}'
    +'#right #um-v70-ctx:not(.um-v72-open)>.g{content-visibility:hidden!important;contain-intrinsic-size:auto 0!important;height:0!important;overflow:hidden!important}' /* v21.72: rolled up, not display:none */
    +'.app.noR #right #um-v70-ctx{display:none!important}' /* v21.71: right window closed (noR: #right is display:contents): the context slots go with it, like every other right-column child; the layered display:flex!important above beat the unlayered noR rule and made the slots a grid row that pushed the scene down */
    +'#right #um-v70-ctx .um-v70-c,#um-v70-c2row .um-v70-c{font-style:normal}'
    +'#right #um-v70-ctx .um-v70-c:not(:last-child)::after{content:" ·";color:#8FA3C2}'
    +'#um-c2-pin #um-v70-c2row{display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important;gap:3px!important;padding:4px 6px!important}'
    +'#um-c2-pin #um-v70-c2row .rw{display:flex;flex-wrap:nowrap;gap:4px;overflow-x:auto;overflow-y:hidden;padding-bottom:4px;align-items:center;scrollbar-width:thin}'
    +'#um-c2-pin #um-v70-c2row .t{flex:0 0 auto;font:700 11px/1.2 system-ui,sans-serif;text-transform:uppercase;color:#8FA3C2;margin-left:6px}'
    +'#um-c2-pin #um-v70-c2row .um-v70-c{flex:0 0 auto;white-space:nowrap;font-size:13px;padding:2px 7px;border:1px solid rgba(143,163,194,.4);border-radius:999px;color:#c9d6e6;cursor:pointer}'
    +'#um-c2-pin #um-v70-c2row .um-v70-c.on{border-color:#e8c872;color:#0a1019;background:#e8c872}#um-v70-c2row .um-v70-c.pk{box-shadow:0 0 0 2px #ffe9a8}'
    +'#um-u-c2.um-v70-closed>:not(.um-v70-tg){display:none!important}'
    +'#um-rg-couches:not([open])>:not(summary){content-visibility:hidden!important;contain-intrinsic-size:auto 0!important;height:0!important;min-height:0!important;overflow:hidden!important;margin:0!important;padding:0!important;border-width:0!important}' /* folded, not display:none: nothing is hidden for good */ /* Couches : repliée, son titre seul ; un clic la rouvre */
    /* la sélection et son déroulé : compacts, lisibles à 150 % (texte ≥ 13 px), dans le relief du Hub */
    +'#um-roster .um-v70-gh{font:600 14px/1.3 system-ui,sans-serif!important;color:#e6edf7!important;padding:2px 6px!important;min-height:0!important}'
    +'#um-roster .um-v70-g .um-v70-g{margin-left:8px!important}'
    +'#um-roster .um-v70-pl{font-size:13px!important;padding:3px 6px!important;min-height:0!important;line-height:1.25!important;display:flex!important;flex-direction:column!important;align-items:flex-start!important}'
    +'#um-roster .um-v70-pc{font-size:13px!important}#um-roster .um-v70-f select{font-size:13px!important;min-height:30px!important;padding:2px 6px!important}'
    +'#um-u-c2 .um-v70-tg{flex:1 1 100%;display:block;width:100%;margin:0;padding:2px 0;text-align:left;background:transparent;border:0;cursor:pointer;font:700 11px/1.3 system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#e8c872}'
    +'}';
  document.head.appendChild(css);
  update(true);
})();
