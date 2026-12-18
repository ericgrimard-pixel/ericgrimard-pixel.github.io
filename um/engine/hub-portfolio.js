/* hub-portfolio.js — Portefeuille idéal (Finance) — v21.63.3 — YB1, 11 déc 2026, sur bc9c1e6 (v21.63.2).
   Ordre d'Éric (voix, 11 déc 2026, 22 h 14) : après le sport, concentrer l'effort sur la finance — un module de portefeuille idéal avec
   sa propre structure. Ce n'est PAS un alignement : un portefeuille se définit par des pondérations (Σ = 100 %), pas par des postes.
   Structure : titres (Classe 1 de l'étage) → poches par secteur (champ sec) → portefeuille scellé en Classe 2 portant son nom.
   Repris du Hub seulement ce qui s'applique : désigner (« ＋ Ajouter des titres »), ajouter par la liste, par le symbole tapé ou par un
   clic dans la galaxie (chaîne __umPickSync, comme hub-roster.js / hub-v2129.js) ; « Accepter » par le chemin de création existant
   (#um-mine-new → #um-mine-add → #um-mine-name → #um-mine-go → um.myClass2.v1 → __umRemanifest → carte « mine »).
   Langue du Hub (audit v21.63.2) : en-tête .um-u-h et cadre de « Mes créations » ; le NOM sélectionne sans dérouler ; le bouton ROND
   (.um-unroll) déroule ; boutons ○/● (__umSelBtn) et fantôme ◌ (__umGhostBtn) du Hub sur chaque titre.
   MIROIR (où il se tient) : couche extérieure, hors du moteur. Source : le fichier de l'étage financier affiché (window.LIB[étage].data,
   même tableau t que le moteur dessine : même objet, même indice). Champs lus, tels quels : s (symbole), sec (secteur), ind (industrie),
   cty (pays), c (cours de clôture, première et dernière date de l'étage = T₀ et T₁ de dates[]), v (volume, affiché seulement).
   [INCOMPLET] : aucune pondération d'indice ni capitalisation dans les données → pondération par défaut ÉGALE (1/N), modifiable à la main.
   Les pondérations du portefeuille scellé sont gardées à côté de la création (localStorage um.portfolio.v1, clé = id de la création).
   SERPENT : galaxie → titre → portefeuille scellé → effondrement des mêmes membres, manifesté dans la même galaxie. */
(function(){
  'use strict';
  const KEEP={signal:new AbortController().signal};
  const $=id=>document.getElementById(id);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=s=>String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
  const pct=x=>(x>=0?'+':'')+(x*100).toFixed(2).replace('.',',')+' %';
  const pw=x=>x.toFixed(2).replace('.',',')+' %';
  const NSUG=8, PKEY='um.portfolio.v1';
  const ST={};
  let busy=false;
  function sysId(){ try{ return window.__umAggSys?__umAggSys():''; }catch(e){ return ''; } }
  /* étage financier : silo « Finance … », objets de Classe 1 portant des cours (c) ; l'étage monde (indices) n'est pas pris [INCOMPLET] */
  function lib(){ const s=sysId(); const L=(window.LIB||[]).find(x=>x&&x.id===s&&x.data); if(!L||s==='world'||!/^Finance/.test(L.silo||'')) return null;
    const t=L.data.t||[]; return t.length&&Array.isArray(t[0].c)?L:null; }
  function st(id){ return ST[id]||(ST[id]={H:[],mode:'equal',arming:false,q:'',F:{sec:'',cty:''},open:new Set(),msg:'',sealed:null,name:'',prev:new Set(),rolled:true}); } /* v21.89 (Éric, voix, 17 déc. 2026, 22 h 17 : « no lists there … expand manually ») : enroulé à l'ouverture */
  function picked1(){ const s=new Set(); try{ (window.__umPickList?__umPickList():[]).forEach(o=>{ if(o.kind===1) s.add(o.idx); }); }catch(e){} return s; }
  function probe(){ try{ return window.__umProbe?__umProbe():null; }catch(e){ return null; } }
  /* rendement T₀ → T₁ d'un titre : cours de clôture de la source, première et dernière valeur de c (rien d'interpolé) */
  function ret(t){ const c=t.c||[], a=c[0], b=c[c.length-1]; return (typeof a==='number'&&typeof b==='number'&&a>0)?b/a-1:null; }
  function equalize(S){ const n=S.H.length; S.H.forEach(h=>h.w=n?100/n:0); }
  function sum(S){ return S.H.reduce((a,h)=>a+(+h.w||0),0); }
  function wret(D,S){ let r=0, miss=0; S.H.forEach(h=>{ const x=ret(D.t[h.i]); if(x==null) miss++; else r+=(+h.w||0)/100*x; }); return {r,miss}; }
  function sectors(D,S){ const m=new Map(); S.H.forEach(h=>{ const k=D.t[h.i].sec||'[INCOMPLET] secteur absent'; if(!m.has(k)) m.set(k,[]); m.get(k).push(h); }); return [...m.entries()].sort((a,b)=>a[0].localeCompare(b[0])); }

  function add(i,from){
    const L=lib(); if(!L) return false; const D=L.data, S=st(L.id); if(S.sealed||!D.t[i]) return false;
    if(S.H.some(h=>h.i===i)){ S.msg=D.t[i].s+' est déjà dans le portefeuille.'; render(); return false; }
    S.H.push({i,w:0}); if(S.mode==='equal') equalize(S);
    const sec=D.t[i].sec||'[INCOMPLET] secteur absent'; S.open.add(sec); S.q='';
    S.msg=D.t[i].s+' ajouté'+(from==='scene'?' (double clic dans la galaxie)':from==='type'?' (symbole tapé)':' (liste)')+(S.mode==='manual'?' — poids 0 % : pondération manuelle, à fixer.':'.');
    render(); return true;
  }
  function choose(i,from){ busy=true; try{ if(window.__umSelect) __umSelect({kind:1,idx:i}); }catch(e){} busy=false; const L=lib(); if(L) st(L.id).prev=picked1(); return add(i,from); }
  /* clic dans la galaxie : le moteur ajoute l'objet à sa sélection et appelle __umPickSync */
  const prevSync=window.__umPickSync;
  window.__umPickSync=function(){
    if(typeof prevSync==='function'){ try{ prevSync(); }catch(e){} }
    const L=busy?null:lib(); if(!L) return; const S=st(L.id); if(!S.arming||S.sealed) return;
    const now=picked1(), fresh=[...now].filter(i=>!S.prev.has(i)); S.prev=now;
    /* v21.63.4 (Éric, voix, 12 déc 2026, 14 h 12) : un clic dans la galaxie ouvre la fiche et allume ; le double clic ajoute */
  };
  const prevPlace=window.__umPlace;
  window.__umPlace=function(i){ const L=lib(); const S=L?st(L.id):null;
    if(!L||!S||!S.arming||S.sealed) return typeof prevPlace==='function'?prevPlace(i):null; /* « ＋ Ajouter des titres » non armé : le double clic garde son sens */
    const D=L.data; if(!D.t[i]) return null; if(S.H.some(h=>h.i===i)){ S.msg=D.t[i].s+' est déjà dans le portefeuille.'; render(); return 'already'; }
    busy=true; try{ if(window.__umSelect) __umSelect({kind:1,idx:i}); }catch(e){} busy=false; S.prev=picked1();
    return add(i,'scene')?'added':'refused'; };
  function pool(D,S){ const held=new Set(S.H.map(h=>h.i)); return D.t.map((t,i)=>i).filter(i=>!held.has(i)&&(!S.F.sec||D.t[i].sec===S.F.sec)&&(!S.F.cty||D.t[i].cty===S.F.cty)); }
  function sugHtml(D,S){ const n=norm(S.q); if(!n) return ''; const m=pool(D,S).filter(i=>norm(D.t[i].s).indexOf(n)>=0).sort((a,b)=>D.t[a].s.localeCompare(D.t[b].s));
    if(!m.length) return '<span class="inc">Aucun titre « '+esc(S.q)+' » disponible sur cet étage (filtres compris).</span>';
    return m.slice(0,NSUG).map(i=>'<button type="button" class="um-pf-sug" data-i="'+i+'">'+esc(D.t[i].s)+' <span>'+esc(D.t[i].sec||'—')+' · '+esc(D.t[i].cty||'—')+'</span></button>').join('')+(m.length>NSUG?'<span class="note">+'+(m.length-NSUG)+' autres : précisez.</span>':''); }
  function typed(){ const L=lib(); if(!L) return; const D=L.data, S=st(L.id); const n=norm(S.q); if(!n) return;
    const m=pool(D,S).filter(i=>norm(D.t[i].s).indexOf(n)>=0); const ex=m.filter(i=>norm(D.t[i].s)===n);
    const i=ex.length===1?ex[0]:m.length===1?m[0]:null;
    if(i==null){ S.msg=m.length?'Plusieurs titres correspondent : précisez le symbole.':'Aucun titre « '+S.q+' » disponible.'; render(); return; }
    choose(i,'type'); }
  function opts(vals,cur,all){ return '<option value="">'+all+'</option>'+vals.map(v=>'<option value="'+esc(v)+'"'+(v===cur?' selected':'')+'>'+esc(v)+'</option>').join(''); }
  function poolHtml(D,S){
    const P=pool(D,S), uniq=k=>[...new Set(D.t.map(t=>t[k]).filter(Boolean))].sort();
    let h='<div id="um-pf-pool"><div class="h">Ajouter : clic sur un titre ici, double clic dans la galaxie, ou symbole tapé</div>'
      +'<label class="typ">Symbole <input type="search" id="um-pf-q" autocomplete="off" spellcheck="false" placeholder="Tapez un symbole" value="'+esc(S.q)+'"></label><div id="um-pf-sug">'+sugHtml(D,S)+'</div>'
      +'<div class="flt"><label>Secteur<select id="um-pf-f-sec">'+opts(uniq('sec'),S.F.sec,'Tous')+'</select></label><label>Pays<select id="um-pf-f-cty">'+opts(uniq('cty'),S.F.cty,'Tous')+'</select></label></div>'
      +'<div class="note">'+P.length+' titre(s) disponible(s) sur '+D.t.length+' (champs sec et cty de la source).</div><div class="lst">';
    P.forEach(i=>{ const t=D.t[i], r=ret(t); h+='<button type="button" class="um-pf-pl" data-i="'+i+'">'+esc(t.s)+' <span>'+esc(t.sec||'—')+' · '+esc(t.cty||'—')+' · '+(r==null?'[INCOMPLET]':pct(r))+'</span></button>'; });
    return h+'</div></div>';
  }
  function render(){
    const box=place(); if(!box) return;
    const L=lib(); box.style.display=L?'':'none'; if(!L){ box.dataset.sys=''; return; }
    const D=L.data, S=st(L.id), n=S.H.length, sm=sum(S), ok=n>0&&Math.abs(sm-100)<0.01;
    const d0=(D.dates||[])[0]||'T₀', d1=(D.dates||[])[(D.dates||[]).length-1]||'T₁';
    const hadFocus=document.activeElement&&document.activeElement.id;
    if(box.dataset.sys!==L.id) S.rolled=S.rolled||false;
    let h='<span class="um-u-h">Portefeuille idéal · '+esc(L.name)+' — '+n+' titre(s) · Σ <span id="um-pf-total">'+pw(sm)+'</span></span>'
      +'<button type="button" class="um-unroll" id="um-pf-unroll" aria-expanded="'+!S.rolled+'" aria-label="'+(S.rolled?'Dérouler':'Enrouler')+' le portefeuille" title="'+(S.rolled?'Dérouler':'Enrouler')+' le portefeuille">'+(S.rolled?'▸':'▾')+'</button>'
      +'<div class="b"'+(S.rolled?' hidden':'')+'>'
      +'<div class="note"><span class="inc">[INCOMPLET]</span> Aucune pondération d\u2019indice ni capitalisation dans les données de l\u2019étage (champs : s, sec, ind, cty, c, v). Pondération par défaut : égale (1/N), modifiable titre par titre ; le total doit faire 100 %. Rendement : cours de clôture de la source, '+esc(d0)+' → '+esc(d1)+'.</div>';
    if(!S.sealed) h+='<div class="acts"><button type="button" id="um-pf-add" aria-pressed="'+S.arming+'">＋ Ajouter des titres</button><button type="button" id="um-pf-eq"'+(n?'':' disabled')+'>Pondération égale (1/N)</button></div>';
    if(S.arming&&!S.sealed) h+=poolHtml(D,S);
    h+='<div id="um-pf-sleeves">';
    if(!n) h+='<div class="note">Portefeuille vide : « ＋ Ajouter des titres ».</div>';
    sectors(D,S).forEach(([sec,hs])=>{ const w=hs.reduce((a,x)=>a+(+x.w||0),0), op=S.open.has(sec);
      h+='<span class="um-pick um-pf-sec" data-sec="'+esc(sec)+'"><button type="button" class="um-pf-secn" data-sec="'+esc(sec)+'" title="Un clic : sélectionne les titres de cette poche, sans dérouler">'+esc(sec)+' · '+hs.length+' · <span class="um-pf-secw">'+pw(w)+'</span></button>'
        +'<button type="button" class="um-unroll um-pf-secu" data-sec="'+esc(sec)+'" aria-expanded="'+op+'" aria-label="'+(op?'Enrouler ':'Dérouler ')+esc(sec)+'">'+(op?'▾':'▸')+'</button></span>';
      if(op){ h+='<div class="um-u-nest um-pf-nest" data-sec="'+esc(sec)+'">';
        hs.forEach(x=>{ const t=D.t[x.i], r=ret(t);
          h+='<span class="um-pick um-pf-h" data-i="'+x.i+'"><button type="button" class="um-pf-hn" data-i="'+x.i+'" title="Un clic : sélection">'+esc(t.s)+'</button><span class="um-pf-slot" data-i="'+x.i+'"></span>'
            +'<input type="number" class="um-pf-w" data-i="'+x.i+'" min="0" max="100" step="0.01" value="'+(+x.w).toFixed(2)+'"'+(S.sealed?' disabled':'')+' aria-label="Poids de '+esc(t.s)+' (%)"><span class="um-pf-r">'+(r==null?'[INCOMPLET]':pct(r))+'</span>'
            +(S.sealed?'':'<button type="button" class="um-pf-x" data-i="'+x.i+'" aria-label="Retirer '+esc(t.s)+' du portefeuille">×</button>')+'</span>'; });
        h+='</div>'; } });
    h+='</div>';
    const wr=wret(D,S);
    h+='<div id="um-pf-sum">Σ poids = '+pw(sm)+(ok?'':' <span class="inc">(doit faire 100 %)</span>')+' · rendement pondéré '+esc(d0)+' → '+esc(d1)+' : <b>'+(n?pct(wr.r):'—')+'</b>'+(wr.miss?' <span class="inc">['+wr.miss+' cours absent(s) · INCOMPLET]</span>':'')+'</div>';
    if(S.msg) h+='<div id="um-pf-msg">'+esc(S.msg)+'</div>';
    if(S.sealed) h+='<div id="um-pf-sealed">Scellé : ✦ '+esc(S.sealed.name)+' — Classe 2 de '+esc(L.name)+' ('+S.sealed.n+' titres, pondérations gardées). Voir « Mes créations · Classe 2 ».</div>';
    else h+='<div class="acc"><input type="text" id="um-pf-name" maxlength="60" placeholder="Nom du portefeuille" value="'+esc(S.name)+'"><button type="button" id="um-pf-accept"'+(ok&&S.name.trim()?'':' disabled')+'>Accepter · sceller le portefeuille</button></div>';
    h+='</div>';
    box.innerHTML=h; box.dataset.sys=L.id;
    box.querySelectorAll('.um-pf-slot').forEach(sp=>{ const i=+sp.dataset.i, nm=D.t[i].s;
      if(window.__umSelBtn) sp.appendChild(__umSelBtn({kind:1,idx:i},nm)); if(window.__umGhostBtn) sp.appendChild(__umGhostBtn('1:'+i,nm)); });
    busy=true; try{ if(window.__umPickSync) __umPickSync(); }catch(e){} busy=false; /* peint les ○/● sans rien ajouter */
    if(hadFocus==='um-pf-q'){ const q=$('um-pf-q'); if(q) try{ q.focus({preventScroll:true}); q.setSelectionRange(q.value.length,q.value.length); }catch(e){} }
  }
  function liveSum(){ const L=lib(); if(!L) return; const D=L.data, S=st(L.id), sm=sum(S), ok=S.H.length>0&&Math.abs(sm-100)<0.01, wr=wret(D,S);
    const t=$('um-pf-total'); if(t) t.textContent=pw(sm);
    const d0=(D.dates||[])[0]||'T₀', d1=(D.dates||[])[(D.dates||[]).length-1]||'T₁', s=$('um-pf-sum');
    if(s) s.innerHTML='Σ poids = '+pw(sm)+(ok?'':' <span class="inc">(doit faire 100 %)</span>')+' · rendement pondéré '+esc(d0)+' → '+esc(d1)+' : <b>'+pct(wr.r)+'</b>'+(wr.miss?' <span class="inc">['+wr.miss+' cours absent(s) · INCOMPLET]</span>':'');
    document.querySelectorAll('#um-portfolio .um-pf-sec').forEach(sp=>{ const sec=sp.dataset.sec, w=S.H.filter(h=>(D.t[h.i].sec||'[INCOMPLET] secteur absent')===sec).reduce((a,h)=>a+(+h.w||0),0); const e=sp.querySelector('.um-pf-secw'); if(e) e.textContent=pw(w); });
    const a=$('um-pf-accept'); if(a) a.disabled=!(ok&&S.name.trim()); }
  /* v21.89 : « ＋ Créer » déroule le portefeuille, un 2e clic l'enroule (même bascule que Créer) */
  document.addEventListener('click',e=>{ const nb=e.target&&e.target.closest&&e.target.closest('#um-mine-new'); const L=nb?lib():null; if(L&&!busy){ st(L.id).rolled=nb.getAttribute('aria-expanded')==='true'; setTimeout(render,0); } },{capture:true,signal:KEEP.signal});
  function place(){
    const mine=$('um-u-mine'); if(!mine||!mine.parentNode) return null;
    const anchor=($('um-roster')&&$('um-roster').parentNode===mine.parentNode)?$('um-roster'):mine;
    let d=$('um-portfolio');
    if(!d){ d=document.createElement('div'); d.id='um-portfolio'; d.className='um-u-row';
      d.addEventListener('click',e=>{ const L=lib(); if(!L) return; const D=L.data, S=st(L.id), T=e.target;
        if(T.closest('#um-pf-unroll')){ e.preventDefault(); e.stopPropagation(); S.rolled=!S.rolled; render(); return; }
        const su=T.closest('.um-pf-secu'); if(su){ e.preventDefault(); e.stopPropagation(); const k=su.dataset.sec; if(S.open.has(k)) S.open.delete(k); else S.open.add(k); render(); return; }
        const sn=T.closest('.um-pf-secn'); if(sn){ const refs=S.H.filter(h=>(D.t[h.i].sec||'[INCOMPLET] secteur absent')===sn.dataset.sec).map(h=>({kind:1,idx:h.i}));
          const all=refs.length&&refs.every(r=>window.__umPicked&&__umPicked(r)); busy=true; try{ if(window.__umSetMany) __umSetMany(refs,!all); }catch(er){} busy=false; S.prev=picked1(); return; } /* sélectionne, ne déroule pas */
        const hn=T.closest('.um-pf-hn'); if(hn){ busy=true; try{ if(window.__umSelect) __umSelect({kind:1,idx:+hn.dataset.i}); }catch(er){} busy=false; S.prev=picked1(); return; }
        if(T.closest('.um-sel,.um-gh')) return; /* ○/● et fantôme : boutons du Hub, leur propre geste */
        const x=T.closest('.um-pf-x'); if(x){ const i=+x.dataset.i; S.H=S.H.filter(h=>h.i!==i); if(S.mode==='equal') equalize(S); S.msg=D.t[i].s+' retiré du portefeuille.'; render(); return; }
        if(T.closest('#um-pf-add')){ S.arming=!S.arming; S.prev=picked1(); S.msg=''; render(); return; }
        if(T.closest('#um-pf-eq')){ S.mode='equal'; equalize(S); S.msg='Pondération égale : '+(S.H.length?pw(100/S.H.length):'—')+' par titre.'; render(); return; }
        const pl=T.closest('.um-pf-pl,.um-pf-sug'); if(pl){ choose(+pl.dataset.i,pl.classList.contains('um-pf-sug')?'type':'list'); return; }
        if(T.closest('#um-pf-accept')) accept();
      },KEEP);
      d.addEventListener('input',e=>{ const L=lib(); if(!L) return; const D=L.data, S=st(L.id), T=e.target;
        if(T.classList.contains('um-pf-w')){ const h=S.H.find(x=>x.i===+T.dataset.i); if(h){ const v=parseFloat(String(T.value).replace(',','.')); h.w=isFinite(v)&&v>=0?v:0; S.mode='manual'; liveSum(); } }
        else if(T.id==='um-pf-name'){ S.name=T.value; liveSum(); }
        else if(T.id==='um-pf-q'){ S.q=T.value; const sg=$('um-pf-sug'); if(sg) sg.innerHTML=sugHtml(D,S); }
      },KEEP);
      d.addEventListener('change',e=>{ const L=lib(); if(!L) return; const S=st(L.id), T=e.target;
        if(T.id==='um-pf-f-sec'||T.id==='um-pf-f-cty'){ S.F[T.id.slice(8)]=T.value; render(); } },KEEP);
      d.addEventListener('keydown',e=>{ if(e.target.id==='um-pf-q'&&e.key==='Enter'){ e.preventDefault(); const L=lib(); if(!L) return; st(L.id).q=e.target.value; typed(); } },KEEP);
    }
    if(d.parentNode!==anchor.parentNode||anchor.nextSibling!==d) anchor.parentNode.insertBefore(d,anchor.nextSibling);
    return d;
  }
  function loadW(){ try{ return JSON.parse(localStorage.getItem(PKEY)||'{}')||{}; }catch(e){ return {}; } }
  /* Accepter : la Classe 2 naît par le chemin de création existant ; les pondérations sont gardées à côté (um.portfolio.v1) */
  function accept(){
    const L=lib(); if(!L) return; const D=L.data, S=st(L.id);
    const name=S.name.trim(); if(!name||!S.H.length||Math.abs(sum(S)-100)>=0.01||S.sealed) return;
    busy=true; S.arming=false;
    try{
      const cur=(window.__umPickList?__umPickList():[]).map(o=>({kind:o.kind,idx:o.idx}));
      if(cur.length) __umSetMany(cur,false);
      __umSetMany(S.H.map(h=>({kind:1,idx:h.i})),true);
      if($('um-mine-comp')){ const x=$('um-mine-cancel'); if(x) x.click(); }
      const nb=$('um-mine-new'); if(!nb) throw new Error('#um-mine-new absent'); nb.click();
      const ad=$('um-mine-add'); if(!ad) throw new Error('#um-mine-add absent'); ad.click();
      const nm=$('um-mine-name'); nm.value=name; nm.dispatchEvent(new Event('input',{bubbles:true}));
      const go=$('um-mine-go'); if(!go||go.disabled) throw new Error('#um-mine-go fermé');
      const before=(JSON.parse(localStorage.getItem('um.myClass2.v1')||'[]')).length;
      go.click();
      const a=JSON.parse(localStorage.getItem('um.myClass2.v1')||'[]'); const cr=a.length>before?a[a.length-1]:null;
      if(!cr) throw new Error('création non enregistrée');
      const W=loadW(), wr=wret(D,S);
      W[cr.id]={sys:L.id,scheme:S.mode==='equal'?'égale (1/N) [INCOMPLET : défaut]':'manuelle',t0:(D.dates||[])[0],t1:(D.dates||[])[(D.dates||[]).length-1],
        weights:S.H.map(h=>({idx:h.i,s:D.t[h.i].s,w:+(+h.w).toFixed(4)})),ret:wr.r,missing:wr.miss};
      localStorage.setItem(PKEY,JSON.stringify(W));
      S.sealed={id:cr.id,name:cr.name,n:cr.parts.length}; S.msg='';
    }catch(err){ S.msg='Accepter : '+(err&&err.message||err)+' [INCOMPLET]'; }
    busy=false; render();
  }
  window.__umPortfolio={sys:()=>{ const L=lib(); return L?L.id:null; },
    holdings:()=>{ const L=lib(); if(!L) return []; return st(L.id).H.map(h=>({i:h.i,w:h.w,s:L.data.t[h.i].s,sec:L.data.t[h.i].sec})); },
    arming:()=>{ const L=lib(); return !!(L&&st(L.id).arming); }, sum:()=>{ const L=lib(); return L?sum(st(L.id)):0; },
    ret:()=>{ const L=lib(); return L?wret(L.data,st(L.id)).r:null; }, mode:()=>{ const L=lib(); return L?st(L.id).mode:null; },
    sealed:()=>{ const L=lib(); return L?st(L.id).sealed:null; }, weightsOf:id=>loadW()[id]||null};
  const css=document.createElement('style'); css.id='um-portfolio-css';
  css.textContent='#um-c2-pin #um-portfolio{flex:0 0 auto;background:#0a1019;padding-top:3px;gap:8px}#um-portfolio>.um-u-h{flex:1 1 0;min-width:0}'
    +'#um-portfolio .b{flex:1 1 100%;display:flex;flex-direction:column;gap:6px}#um-portfolio .b[hidden]{display:none}'
    +'#um-portfolio .inc{font:600 12px ui-monospace,monospace;color:var(--d-g2,#E8C872)}#um-portfolio .note{color:var(--muted,#8FA3C2);font-size:13px}'
    +'#um-portfolio .acts,#um-portfolio .acc{display:flex;gap:6px;flex-wrap:wrap}#um-pf-name{flex:1 1 140px}#um-pf-accept:disabled,#um-pf-eq:disabled{opacity:.45;cursor:not-allowed}'
    +'#um-pf-pool{border:1px solid var(--d-edge,#8FA3C2);border-radius:var(--d-r,10px);padding:6px;display:flex;flex-direction:column;gap:5px}'
    +'#um-pf-pool .typ{display:flex;flex-direction:column;gap:3px;font-size:13px;color:var(--d-edge,#8FA3C2)}#um-pf-q{width:100%}'
    +'#um-pf-sug{display:flex;flex-direction:column;gap:3px}#um-pf-sug:empty{display:none}'
    +'#um-pf-pool .flt{display:flex;flex-wrap:wrap;gap:6px}#um-pf-pool .flt label{display:flex;flex-direction:column;gap:2px;font-size:13px;color:var(--d-edge,#8FA3C2)}#um-pf-pool select{max-width:220px}'
    +'#um-pf-pool .lst{max-height:260px;overflow:auto;display:flex;flex-direction:column;gap:3px}'
    +'#um-pf-pool :is(.um-pf-pl,.um-pf-sug){justify-content:flex-start!important;text-align:left}#um-pf-pool :is(.um-pf-pl,.um-pf-sug) span{color:var(--d-edge,#8FA3C2);font-weight:500}'
    +'#um-pf-sleeves{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#um-pf-sleeves .um-u-nest{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:8px}'
    +'#um-portfolio .um-pf-w{width:84px}#um-portfolio .um-pf-r{color:var(--d-edge,#8FA3C2);font:500 12px ui-monospace,monospace}'
    +'#um-pf-msg{color:var(--d-gedge,#FFE9A8)}#um-pf-sealed{color:var(--d-g1,#F6DD94);font-weight:600}#um-pf-sum{font-size:13px}';
  document.head.appendChild(css);
  let last='';
  setInterval(()=>{ const L=lib(); const d=$('um-portfolio'); const mine=$('um-u-mine');
    const k=(L?L.id:'')+'|'+sysId()+'|'+!!mine+'|'+!!d;
    if(k!==last||(mine&&!d)){ last=k; render(); } else if(d&&mine){ const a=($('um-roster')&&$('um-roster').parentNode===mine.parentNode)?$('um-roster'):mine; if(a.nextSibling!==d) render(); } },700);
})();
