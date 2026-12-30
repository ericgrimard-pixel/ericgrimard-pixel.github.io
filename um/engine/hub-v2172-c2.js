/* v21.72 — Classe 2 en finance et en sport (Éric, voix, 14 déc. 2026, 4 h 35 – 4 h 40 ; redirection 15 h 06). Couche externe seulement :
   rien dans le moteur n'est réécrit ; la sélection passe par les crochets existants (__umSelObs, __umSetMany).
   FINANCE : la liste « Classe 2 · objets » est rangée en 4 groupes, dans cet ordre : pays, parquets, secteurs, éléments.
     Pays = cartes « cty », secteurs = cartes « sec ». Parquets et éléments : aucune donnée dans le champ → [INCOMPLET] (rien d'inventé).
     Les cartes « Industrie » (ind) ne sont dans aucun des 4 : gardées à la fin, marquées [À TRANCHER] (aucun retrait sans ordre).
     Secteurs : choix multiple ; pays (et les autres) : choix simple. Tout est sélectionné par défaut (aucune isolation).
   FINANCE ET SPORT (clics) : un clic sur un élément l'isole (ses éléments rattachés s'allument, règle du moteur) ;
     deux clics sur un élément le promeuvent (plongée existante, inchangée) ; deux clics dans le vide défont un état à la fois,
     jusqu'à la liste complète ; deux clics sur l'objet central ramènent d'un coup à la liste complète.
   SPORT : choix simple par type de Classe 2 ; simple / multiple propre à chaque sport non spécifié → [INCOMPLET].
   ART et SANTÉ : rien (parqués).
   v22.20 (Claude, 30 déc. 2026 ; Éric, voix, 30 déc. 2026, ~0 h 48 : « the museums have been completely unlinked … all the other fields have to
   be plugged in a completely coherent manner according to the new template ») : le parcage de l'Art et de la Santé est levé. Musées, musique,
   Santé et Voyage prennent les mêmes gestes que la finance et le sport : l'historique des sélections, deux clics dans le vide = un état en
   arrière, deux clics sur l'objet central = la liste complète (règle de v22.15b : seul le double-clic désengage). Les quatre groupes de la
   liste restent propres à la finance ; rien d'autre ne change. */
(function(){
  const $=id=>document.getElementById(id);
  const KEEP={capture:true,signal:new AbortController().signal}; /* engine.js ties every listener to the running system; this one lives across systems (as hub-v2144.js) */
  const SPORT=['rink','pitch','gridiron','diamond','court','rugby','oval'];
  const ORDER=['cty','parquets','sec','ind','elements']; /* v21.89 (Éric, voix, 17 déc. 2026, 22 h 19) : pays → parquets → secteurs → industries → éléments (titres) */
  const LABEL={cty:'Pays · un seul choix',parquets:'Parquets',sec:'Secteurs · plusieurs choix',elements:'Éléments',ind:'Industrie'};
  const MULTI={sec:true};
  function sysId(){ const s=$('sys'); return s?s.value:''; }
  function domain(){
    const T=window.UM_TERRAIN; if(!T) return '';
    const id=sysId(); let t=''; try{ t=T.of(id,{kind:1}); }catch(e){ return ''; }
    if(t==='tableau') return 'fin'; /* v21.72 (Éric, 14 déc. 17 h 11): Finance = le tableau noir */
    if(id==='sports'||SPORT.indexOf(t)>=0) return 'sport';
    return (id&&id!=='world')?'gen':''; /* v22.20 : tous les autres univers (était : '' = parqué) */
  }
  function all(){ try{ return window.__umC2All?__umC2All():[]; }catch(e){ return []; } }
  function tyOf(idx){ const c=all()[idx]; return c?c.ty:''; }
  function picks(){ try{ const o=window.__umSelObs?__umSelObs():null; return o?o.c2.slice():[]; }catch(e){ return []; } }
  function setExactly(want){
    const cur=picks(), W=new Set(want), C=new Set(cur);
    const off=cur.filter(i=>!W.has(i)).map(i=>({kind:2,idx:i})), on=want.filter(i=>!C.has(i)).map(i=>({kind:2,idx:i}));
    if(off.length&&window.__umSetMany) __umSetMany(off,false);
    if(on.length&&window.__umSetMany) __umSetMany(on,true);
    paint();
  }
  /* history of selection states, one floor at a time */
  let hist=[], histSys='';
  function sameSys(){ const s=sysId(); if(s!==histSys){ histSys=s; hist=[]; } }
  function push(state){ sameSys(); const last=hist[hist.length-1]; if(last&&last.join(',')===state.join(',')) return; hist.push(state); if(hist.length>200) hist.shift(); }
  function rule(prev,idx,dom){
    const ty=tyOf(idx), multi=true; /* v21.84 RÈGLE ARCHIPOTENTE : sélection multiple partout, comme dans la scène (était : multiple pour les secteurs seulement) */
    const same=prev.filter(i=>tyOf(i)===ty), other=prev.filter(i=>tyOf(i)!==ty);
    let T;
    if(multi) T=same.indexOf(idx)>=0?same.filter(i=>i!==idx):same.concat([idx]);
    else T=(same.length===1&&same[0]===idx)?[]:[idx];
    return other.concat(T);
  }
  /* one click on a name in the list: the existing handler runs (card, observation), then the selection is set by the rule */
  let pending=null, lastBtn=null, lastAt=0;
  function onCapture(e){
    const b=e.target&&e.target.closest&&e.target.closest('#um-u-c2 .um-pick>button[data-c2]'); if(!b) return;
    const dom=domain(); if(!dom) return;
    const again=lastBtn===b&&performance.now()-lastAt<700; lastBtn=b; lastAt=performance.now();
    if(e.detail>=2&&again){ pending=null; return; } /* two clicks on the same item: promotion (the existing dive) */
    pending={prev:picks(),idx:+b.dataset.c2,dom:dom};
    setTimeout(onBubble,0); /* after every handler of this click, even one that stops its propagation */
  }
  function onBubble(){
    if(!pending) return; const P=pending; pending=null;
    push(P.prev);
    /* v21.84 RÈGLE ARCHIPOTENTE : le clic de la fenêtre fait déjà, dans le moteur, exactement le clic de la scène (allumer + sélection
       multiple) ; la règle n'est plus réappliquée en différé (setExactly à 0 et 260 ms), qui revenait parfois après un clic suivant
       dans la scène et l'annulait. L'historique (deux clics dans le vide = un état en arrière) est gardé. */
  }
  /* v21.84 : un clic dans la scène entre dans le même historique qu'un clic dans la fenêtre (mêmes états, même retour en arrière) */
  let scenePrev=null;
  addEventListener('pointerdown',function(e){ if(e.target&&e.target.tagName==='CANVAS'&&domain()) scenePrev=picks(); },KEEP);
  addEventListener('pointerup',function(e){ if(!scenePrev||!(e.target&&e.target.tagName==='CANVAS')) return; const P=scenePrev; scenePrev=null;
    setTimeout(function(){ const now=picks(); if(now.join(',')!==P.join(',')) push(P); },0); },KEEP);
  function undo(){
    sameSys(); const dom=domain(); if(!dom) return false;
    const prev=hist.length?hist.pop():[];
    setExactly(prev); return true;
  }
  function full(){ sameSys(); hist=[]; setExactly([]); }
  /* two clicks in empty space (anywhere in the interface, and the empty galaxy); two clicks on the central object */
  const HOT='button,a,input,select,textarea,summary,label,option,[role=button],[contenteditable],#tip';
  /* window, capture phase: runs before any handler that stops the event; the galaxy's answer is read once the engine has handled it */
  addEventListener('dblclick',function(e){
    const dom=domain(); if(!dom) return;
    const t=e.target;
    if(t&&t.tagName==='CANVAS'){
      window.__umLastAct=null;
      setTimeout(function(){ const a=window.__umLastAct||{}; if(a.action==='none') undo(); else if(a.action==='layer') full(); },0);
      return;
    }
    if(t&&t.closest&&t.closest(HOT)) return;
    undo();
  },KEEP);
  /* the finance list in the four groups */
  function groups(){
    const r=$('um-u-c2'); if(!r) return;
    const dom=domain();
    r.dataset.v72Dom=dom||'';
    if(dom!=='fin'){ r.querySelectorAll('.um-v72-gh').forEach(x=>x.remove()); return; }
    const A=all();
    const items=[...r.children].filter(x=>x.classList.contains('um-pick')&&x.querySelector(':scope>button[data-c2]'));
    if(!items.length) return;
    const by={}; items.forEach(w=>{ const i=+w.querySelector(':scope>button[data-c2]').dataset.c2; const ty=(A[i]&&A[i].ty)||'?';
      (by[ty]=by[ty]||[]).push(w);
      for(let x=w.nextElementSibling;x&&((x.classList.contains('um-fold')&&x.dataset.fold===String(i))||(x.classList.contains('um-u-nest')&&x.dataset.c2===String(i)));){ const nx=x.nextElementSibling; by[ty].push(x); x=nx; } }); /* v21.89 : la ligne « ▸ n membres » suit sa Classe 2 */
    const sig=ORDER.concat(Object.keys(by).filter(k=>ORDER.indexOf(k)<0)).map(k=>k+':'+(by[k]||[]).length).join('|')+'|'+items.map(w=>w.querySelector('button').dataset.c2).join(',');
    if(r.dataset.v72Sig===sig&&r.querySelector('.um-v72-gh')) return;
    r.querySelectorAll('.um-v72-gh').forEach(x=>x.remove());
    const anchor=items[0];
    const frag=document.createDocumentFragment();
    const head=(k,txt,inc)=>{ const h=document.createElement('div'); h.className='um-v72-gh'; h.dataset.grp=k; h.textContent=txt; if(inc){ const s=document.createElement('span'); s.className='inc'; s.textContent=' '+inc; h.appendChild(s); } return h; };
    ORDER.forEach(k=>{
      if(k==='parquets'||k==='elements'){ frag.appendChild(head(k,LABEL[k],'[INCOMPLET] aucune donnée dans ce champ')); return; }
      frag.appendChild(head(k,LABEL[k]+' · '+((by[k]||[]).filter(x=>x.classList.contains('um-pick')).length),(by[k]||[]).length?'':'[INCOMPLET]'));
      (by[k]||[]).forEach(x=>frag.appendChild(x));
    });
    Object.keys(by).filter(k=>ORDER.indexOf(k)<0).forEach(k=>{ frag.appendChild(head(k,(LABEL[k]||k)+' · '+by[k].filter(x=>x.classList.contains('um-pick')).length,'[À TRANCHER] hors des 4 groupes')); by[k].forEach(x=>frag.appendChild(x)); });
    r.insertBefore(frag,anchor&&anchor.parentNode===r?anchor:null);
    r.dataset.v72Sig=sig;
  }
  function paint(){
    const r=$('um-u-c2'); if(!r) return;
    const dom=domain(); const P=picks();
    r.dataset.v72All=!P.length?'1':'0'; /* v21.84 : « tout sélectionné » marqué dans chaque univers (était : finance et sport) */
  }
  function bind(){
    const r=$('um-u-c2'); if(!r){ setTimeout(bind,300); return; }
    if(r.dataset.v72Bound) return; r.dataset.v72Bound='1';
    new MutationObserver(()=>{ groups(); paint(); }).observe(r,{childList:true});
  }
  addEventListener('click',onCapture,KEEP); /* window, capture phase (a list handler stopping the click cannot hide it) */
  bind(); setInterval(()=>{ bind(); groups(); paint(); },900);
  const css=document.createElement('style'); css.id='um-v72-c2-css';
  css.textContent='#um-u-c2 .um-v72-gh{flex:1 1 100%;margin-top:4px;font:700 12px/1.3 system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#e8c872}'
    +'#um-u-c2 .um-v72-gh .inc{font:600 11px ui-monospace,monospace;text-transform:none;letter-spacing:0;color:#e8c872;opacity:.85}'
    +'#um-u-c2[data-v72-all="1"] .um-pick>button[data-c2]{box-shadow:inset 0 0 0 1px #e8c872}';
  document.head.appendChild(css);
  window.__umV72C2={domain:domain,picks:picks,hist:()=>hist.length,undo:undo,full:full,rule:rule,
    state:()=>{ const r=$('um-u-c2'); return {dom:domain(),all:!picks().length,picks:picks(),hist:hist.length,groups:r?[...r.querySelectorAll('.um-v72-gh')].map(h=>h.dataset.grp):[]}; }};
})();
