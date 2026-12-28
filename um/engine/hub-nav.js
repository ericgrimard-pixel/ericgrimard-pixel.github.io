/* Hub navigation sits on the chamber. One click on ↑ goes to the parent.
   The address remembers each step, so the browser Back button returns. */
(function(){
  const css=document.createElement('style');
  css.textContent='#hub-nav{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:6px;align-items:center;max-height:28vh;overflow:auto;padding-top:2px}'
    +'#hub-nav button{font:500 12px/1.3 system-ui,sans-serif}'
    +'#hub-center{background:#1a160b;border-color:#4a3f22;color:#e8c872}'
    +'#hub-nav .hub-c2{background:#101826}'
    +'#hub-gap{flex:1 1 100%;color:#e8c872;font:600 12px/1.35 system-ui,sans-serif}'
    +'#hub-nav .hint{flex:1 1 100%;margin:2px 0 0;font:500 13px/1.4 system-ui,sans-serif;color:#c5d4e4}';
    /* v21.80: the stage window #hub-up (↑ parent + click help) is gone: its button duplicated #hub-center (same handler); its help text now lives in the right window, under the navigation (#hub-hint). */
  document.head.appendChild(css);
  const selCss=document.createElement('style'); selCss.id='um-sel-css';
  selCss.textContent='#right .um-sel,#um-u-c2 .um-sel,#um-u-mine .um-sel,#hub-nav .um-sel{flex:0 0 auto;min-width:36px;min-height:36px;padding:4px 8px;font:700 18px/1 system-ui,sans-serif;border-radius:8px;border:2px solid #8b98ad;background:transparent;color:#dbe3ee;cursor:pointer}'
    +'#right .um-sel[aria-pressed=true],#um-u-c2 .um-sel[aria-pressed=true],#um-u-mine .um-sel[aria-pressed=true],#hub-nav .um-sel[aria-pressed=true]{background:#e8c872;color:#05080d;border-color:#fff}'
    +'#um-u-c2 .um-pick,#um-u-mine .um-pick,#hub-nav .um-pick{display:inline-flex;align-items:center;gap:4px}'
    +'#um-agg .um-sel{margin-left:4px}'
    +'.um-gh{flex:0 0 auto;min-width:28px;min-height:28px;padding:2px 6px;font:700 15px/1 system-ui,sans-serif;border:1px solid #b388ff;border-radius:6px;background:#17112a;color:#e4d6ff;cursor:pointer}'
    +'.um-gh[aria-pressed=true]{background:#b388ff;color:#0a0615}'
    +'.um-pick:has(>.um-gh[aria-pressed=true])>[data-c2],.um-pick:has(>.um-gh[aria-pressed=true])>[data-c1]{opacity:.62;font-style:italic}';
  document.head.appendChild(selCss);
  function groupRefs(key){
    let data=null; try{ data=window.__umAggregates?__umAggregates():null; }catch(e){ data=null; }
    if(!data) return [];
    if(key==='1') return (data.c1Items||[]).map(function(t){ return {kind:1,idx:t.idx}; });
    if(key==='2') return (data.c2||[]).map(function(c){ return {kind:2,idx:c.idx}; });
    if(key.indexOf('2ty:')===0){ const ty=key.slice(4); return (data.c2||[]).filter(function(c){ return c.ty===ty; }).map(function(c){ return {kind:2,idx:c.idx}; }); }
    return [];
  }
  function paintSel(){
    document.querySelectorAll('.um-sel').forEach(function(b){
      let on=false, mixed=false;
      if(b.dataset.mode==='one' && window.__umPicked) on=!!__umPicked({kind:+b.dataset.k, idx:+b.dataset.i});
      else if(b.dataset.mode==='many' && window.__umPicked){
        const refs=groupRefs(b.dataset.grp);
        const n=refs.filter(function(r){ return __umPicked(r); }).length;
        on=refs.length>0&&n===refs.length; mixed=n>0&&!on;
      }
      b.setAttribute('aria-pressed', on?'true':'false');
      b.textContent=mixed?'◐':on?'●':'○';
    });
  }
  window.__umPickSync=paintSel;
  window.__umDecorateLayers=function(){
    const box=document.getElementById('layers'); if(!box||!window.__umSelBtn) return;
    box.querySelectorAll('label').forEach(function(lab){
      if(lab.nextElementSibling&&lab.nextElementSibling.classList&&lab.nextElementSibling.classList.contains('um-sel')) return;
      const input=lab.querySelector('input'); if(!input) return;
      const id=(input.id||'').replace(/^ly-/,'');
      let btn=null;
      if(id==='c1') btn=__umSelGroup('1','Classe 1');
      else if(id==='c4') btn=__umSelBtn({kind:4,idx:0},'Classe 4');
      else if(id==='sec'||id==='cty'||id==='ind') btn=__umSelGroup('2ty:'+id, lab.textContent.trim());
      if(btn) lab.insertAdjacentElement('afterend', btn);
    });
  };
  window.__umSelBtn=function(ref, label){
    const b=document.createElement('button'); b.type='button'; b.className='um-sel'; b.dataset.mode='one';
    b.dataset.k=String(ref.kind); b.dataset.i=String(ref.idx==null?0:ref.idx);
    b.textContent='○'; b.setAttribute('aria-pressed','false');
    b.setAttribute('aria-label','Sélectionner '+(label||''));
    b.addEventListener('click', function(e){
      e.preventDefault(); e.stopPropagation();
      const on=b.getAttribute('aria-pressed')!=='true';
      const addr={kind:ref.kind, idx:ref.idx==null?0:ref.idx};
      if(window.__umSetPick) __umSetPick(addr, on);
    });
    return b;
  };
  window.__umSelGroup=function(key, label){
    const b=document.createElement('button'); b.type='button'; b.className='um-sel'; b.dataset.mode='many'; b.dataset.grp=key;
    b.textContent='○'; b.setAttribute('aria-pressed','false');
    b.setAttribute('aria-label','Sélectionner '+(label||''));
    b.addEventListener('click', function(e){
      e.preventDefault(); e.stopPropagation();
      const refs=groupRefs(key);
      const on=b.getAttribute('aria-pressed')!=='true';
      if(window.__umSetMany) __umSetMany(refs, on);
    });
    return b;
  };
  const nav=document.createElement('nav');
  nav.id='hub-nav';
  nav.setAttribute('aria-label','Navigation du Hub');
  const header=document.querySelector('header');
  if(header) header.appendChild(nav);
  const stage=document.getElementById('stage');
  function floor(id){ return (window.UM_FLOOR_BY&&UM_FLOOR_BY[id])||null; }
  function rawHash(){ return (location.hash||'').replace(/^#/,'').replace(/^\//,''); }
  function resolve(raw){
    if(window.UM_RESOLVE) return UM_RESOLVE(raw)||'';
    if(!raw||raw==='world') return 'world';
    return (typeof LIB!=='undefined'&&LIB.some(x=>x.id===raw&&x.data))?raw:'';
  }
  function bloomNow(){ return (window.UM_BLOOM|0); }
  function bloomMax(){ return window.UM_BLOOM_MAX||0; }
  function layerName(depth){
    const names=window.UM_BLOOM_LAYER||[];
    return names[depth]||('couche '+depth);
  }
  function applyWorldBloom(b){
    /* Past the floor layers the Class 1 titles join World once, and World
       is rebuilt by the real engine with them (no substitute renderer). */
    const fm=window.UM_BLOOM_FLOORMAX;
    if(fm&&b>fm&&typeof CURSYS==='string'&&CURSYS==='world'&&window.UM_BLOOM_ATTACH&&UM_BLOOM_ATTACH()) orig('world');
    window.UM_BLOOM=b;
    window.UM_BLOOM_HOLD=b;
    if(window.__umSetBloom) window.__umSetBloom(b);
  }
  function collapseBloom(){
    if(typeof CURSYS==='string'&&CURSYS==='world'&&bloomNow()>0){ history.back(); return true; }
    return false;
  }
  window.UM_BLOOM=0;
  /* v20.81: the HUB home is Finance as it opens (bloom 0, home view), reached by two clicks on the central object. */
  window.UM_HUB_HOME=function(){
    window.UM_BLOOM_HOLD=0;
    try{ history.pushState({bloom:0},'',location.pathname+location.search+'#/finance'); }catch(e){}
    switchSys('world');
  };
  window.UM_BLOOM_STEP=function(){
    if(typeof CURSYS!=='string'||CURSYS!=='world') return;
    const cur=bloomNow();
    const max=bloomMax();
    if(!max||cur>=max){ window.UM_HUB_HOME(); return; } /* v20.81: Finance complete, two more clicks go home */
    const next=cur+1;
    window.UM_BLOOM=next;
    window.UM_BLOOM_HOLD=next;
    try{ history.pushState({bloom:next},'',location.pathname+location.search+'#/finance'); }catch(e){}
    applyWorldBloom(next);
    render('world');
  };
  function render(id){
    const f=floor(id);
    const name=f?f.name:(id==='world'?'Finance':id);
    const parent=f&&f.parent;
    let kids=(f&&f.children)||[];
    if(id==='world'){
      const special=['art','sports','health','travel-us'];
      const head=special.filter(k=>kids.includes(k));
      const rest=kids.filter(k=>!special.includes(k));
      kids=head.concat(rest);
      /* v21.74 (Éric, voix, 14 déc. 2026, 21 h 35 – 21 h 51) : la fenêtre de droite. L'entrée LNH existante de la navigation
         des Couches (la même que sur l'étage Sports, même bouton data-down, même switchSys) est listée aussi sur Finance,
         juste après Sports : un clic ouvre l'étage hockey. Un seul élément, un seul chemin (la barre n'a plus de bouton Hockey). */
      if(floor('nhl')&&!kids.includes('nhl')){ const at=kids.indexOf('sports'); kids.splice(at<0?kids.length:at+1,0,'nhl'); }
    }
    const blooming=id==='world'&&bloomNow()>0;
    const bits=['<button type="button" id="hub-center" data-up="'+(parent||'')+'">'+esc(shown(id,name))+'</button>'];
    function shown(cid, name){
      const card=window.UM_CARDINAL&&UM_CARDINAL[cid];
      return name; /* v20.72: no cardinal letters (Éric, 16 Nov 2026) */
    }
    kids.forEach(cid=>{
      const c=floor(cid); if(!c) return;
      /* v21.82 (Éric, voix, 15 déc. 2026, 20 h 05 – 20 h 14) : on plonge dans l'objet lui-même (deux clics) ; un étage enfant qui est déjà une
         Classe 2 du système courant (même référence, même indice que la liste de Classe 2) n'est pas répété dans Couches. Hors Finance (world),
         où les entrées d'univers et LNH restent (v21.74, v21.76). */
      if(id!=='world'){ let rf=null; try{ rf=window.__umRefForSys?__umRefForSys(cid):null; }catch(e){ rf=null; } if(rf&&rf.kind===2) return; }
      bits.push('<button type="button" class="hub-c2" data-down="'+esc(cid)+'">'+esc(shown(cid,c.name))+'</button>');
    });
    if(nav){
      nav.innerHTML=bits.join('');
      const center=document.getElementById('hub-center');
      /* v22.15 (Éric, chat, 28 déc. 2026) : un seul clic ne fait jamais sortir d'un environnement. Le nom de l'environnement, en tête de la liste,
         remonte à DEUX clics (avant : un seul). Au clavier (Entrée, detail 0), le geste est voulu : il remonte comme avant. */
      const up=()=>{ if(!collapseBloom()&&parent) switchSys(parent); };
      if(center&&(parent||blooming)){ center.addEventListener('click',e=>{ if(e.detail===0) up(); }); center.__umUp=up; }
      nav.querySelectorAll('[data-down]').forEach(btn=>{
        btn.addEventListener('click',()=>switchSys(btn.getAttribute('data-down')));
      });
      nav.querySelectorAll('button').forEach(function(btn){
        if(btn.nextElementSibling&&btn.nextElementSibling.classList&&btn.nextElementSibling.classList.contains('um-sel')) return;
        const id=btn.getAttribute('data-down')||'';
        const ref=window.__umRefForSys?__umRefForSys(btn.id==='hub-center'?'':id):null;
        if(!ref) return;
        btn.insertAdjacentElement('afterend', window.__umSelBtn(ref, btn.textContent.trim()));
      });
      paintSel();
    }
    const parentName=parent?(floor(parent)?floor(parent).name:parent):'';
    const upLabel=blooming?(bloomNow()<=1?'↑ Finance':'↑ '+layerName(bloomNow()-1)):(parent?('↑ '+shown(parent,parentName)):name);
    const max=bloomMax();
    const hint=id==='world'
      ? (max&&bloomNow()>=max
        ? 'Vision complète. Un clic = focus. Deux clics sur une Classe 2 plongent. Deux clics sur la Classe 4 : accueil du HUB. ↑ ou Retour replie une couche.'
        : 'Un clic = focus. Deux clics sur la Classe 4 : couche suivante ('+bloomNow()+'/'+max+'). Deux clics sur une Classe 2 plongent. ↑ ou Retour replie.')
      : 'Un clic = focus. Deux clics sur une Classe 2 plongent. Deux clics sur la Classe 4 remontent avec les cousins, jusqu\'à l\'accueil du HUB. ↑ aussi.';
    /* v21.80: the click help (and the name of the parent floor) of the former stage window #hub-up, in the right window, under the navigation */
    if(nav){ const p=document.createElement('p'); p.className='hint'; p.id='hub-hint';
      p.textContent=((parent||blooming)?upLabel+' : deux clics sur « '+shown(id,name)+' », en tête de la liste. ':'')+hint; nav.appendChild(p); }
  }
  function esc(s){ return String(s).replace(/[&<>"']/g,c=>({'&':'&','<':'<','>':'>','"':'"',"'":'&#39;'}[c])); }
  function mark(raw){
    const why=(window.UM_WHY&&UM_WHY[String(raw).replace(/\/(year|t0t1)$/,'')])||'Pas de série réelle pour cet étage.';
    let el=document.getElementById('hub-gap');
    if(!el){ if(!nav) return; el=document.createElement('p'); el.id='hub-gap'; nav.appendChild(el); }
    el.textContent='[INCOMPLET] '+raw+' — '+why;
  }
  /* window, capture phase, posé avant hub-v2211.js : cette paire remonte au parent et ne défait pas en plus un pas de l'historique */
  addEventListener('dblclick',e=>{ const c=e.target&&e.target.closest&&e.target.closest('#hub-center'); if(!c||!c.__umUp) return;
    e.preventDefault(); e.stopImmediatePropagation(); c.__umUp(); },{capture:true,signal:new AbortController().signal});
  window.UM_RENDER_NAV=render;
  window.UM_MARK_INCOMPLET=mark;
  const orig=switchSys;
  let navigating=false;
  switchSys=function(id,keep){
    if(navigating) return;
    navigating=true;
    try{
      if(typeof CURSYS==='string'&&CURSYS==='world'&&id!=='world') window.UM_BLOOM_HOLD=bloomNow();
      orig(id,keep);
      if(id==='world'){
        const stated=history.state&&typeof history.state.bloom==='number';
        const b=stated?history.state.bloom:(window.UM_BLOOM_HOLD||0);
        applyWorldBloom(b);
        if(!stated){ try{ history.replaceState({bloom:b},'',location.pathname+location.search+'#/finance'); }catch(e){} }
      }else window.UM_BLOOM=0;
      render(id);
    }
    finally{ navigating=false; }
  };
  function onRoute(){
    if(navigating) return;
    const raw=rawHash();
    if(!raw||raw==='menu'||raw==='accueil'){ document.body.classList.add('um-menu'); return; }
    const id=resolve(raw);
    if(!id) return;
    document.body.classList.remove('um-menu');
    if(id!==CURSYS){ switchSys(id); return; }
    if(id==='world'){
      const b=(history.state&&typeof history.state.bloom==='number')?history.state.bloom:(window.UM_BLOOM_HOLD||0);
      applyWorldBloom(b);
    }
    render(id);
  }
  /* These listeners must outlive a floor change. Listeners added while a
     system is running are aborted with that system, so this one carries
     its own signal and is never tied to a floor. */
  const keep=new AbortController();
  addEventListener('hashchange', onRoute, {signal:keep.signal});
  addEventListener('popstate', onRoute, {signal:keep.signal});
  /* v21.09 — do not force #/world. The blank menu stays until a universe is chosen. */
  /* v20.60 — Éric, 14 nov 2026 13h55 (Toronto): PRIORITÉ ABSOLUE.
     Le HUB s'ouvre sur la couche 0 (HUB minimal, visible, prêt à éclore).
     Trois objets Classe 4 nets : Finance au centre, Art et Sports de part et d'autre.
     L'ouverture sur la vision complète est annulée. */
  // Previous full-vision opener removed.
  render(typeof CURSYS==='string'&&CURSYS?CURSYS:'world');
  const raw=rawHash();
  if(raw && !resolve(raw)) mark(raw);
})();

/* v20.86 — Éric, 22 nov 2026 00:27–00:28 (Toronto): entrée SANTÉ / Health vers le treillis,
   et règle des champs clairsemés (LACUNE / GAP). Ajout seulement : aucun calcul du moteur,
   aucune zone du protocole, ni Q1–Q5, ni anneau chronométrique, ni pièges λ, ni anneau Amérique ne sont touchés.
   Les comptes viennent uniquement de UM_FLOORS (données du Hub) et de gaps_v1.4.json (treillis). */
(function(){
  const LAT='/plumb-dump-data/lattice/';
  const MIN_KIDS=3, MIN_N=5, TH=25;
  const css=document.createElement('style');
  css.textContent='#um-gaps{flex:1 1 100%;order:-1;background:#2a0f0d;border:2px solid #e0533f;border-radius:6px;padding:4px 8px;margin:2px 0;color:#ffd9d2;font:12px/1.35 system-ui,sans-serif;max-height:24vh;overflow:auto}'
    +'#um-gaps summary{cursor:pointer;font-weight:700;color:#ffb4a6}'
    +'#um-gaps ul{margin:4px 0 2px 16px;padding:0}#um-gaps li{margin:1px 0}'
    +'#um-gaps button,#um-gaps a{font:600 12px system-ui,sans-serif;color:#ffe9a8;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline}'
    +'.um-gap-badge{display:inline-block;background:#e0533f;color:#fff;font:700 10px/1.2 system-ui,sans-serif;padding:1px 5px;border-radius:3px;margin-right:4px;white-space:nowrap}'
    +'.um-gap-tag{color:#e8c872;font:600 10px ui-monospace,monospace}'
    +'#hub-nav .um-thin{outline:2px dashed #e0533f;outline-offset:1px}'
    +'#hub-health-link{font:600 12px/1.3 system-ui,sans-serif;background:#0f2216;color:#9ff0bd;border:2px dashed #e0533f;border-radius:4px;padding:3px 8px;text-decoration:none}';
  document.head.appendChild(css);
  function by(id){ return (window.UM_FLOOR_BY&&UM_FLOOR_BY[id])||null; }
  function thin(f){
    if(!f||f.level==='world') return null;
    const kids=(f.children||[]).filter(by).length;
    if(f.level==='silo'||f.level==='zone'){
      if(kids<MIN_KIDS) return kids+' étage'+(kids>1?'s':'')+' enfant'+(kids>1?'s':'');
      return null;
    }
    if((f.n|0)===0) return '0 objet';
    if((f.n|0)<MIN_N) return (f.n|0)+' objets';
    return null;
  }
  const flagged=(window.UM_FLOORS||[]).map(f=>({f:f,why:thin(f)})).filter(x=>x.why);
  const FL={}; flagged.forEach(x=>{FL[x.f.id]=x.why;});
  function esc(s){ return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function parentName(f){ const p=by(f.parent); return p?p.name:''; }
  const box=document.createElement('details');
  box.id='um-gaps'; box.open=true;
  let li=['<li><span class="um-gap-badge">LACUNE / GAP</span><b>SANTÉ / Health</b> : deux coupes Classe 2 sont branchées (villes du monde, provinces du Canada). Leurs lacunes sont sur le système. Le treillis santé reste publié : <a id="um-gaps-health" href="'+LAT+'">SANTÉ / Health lattice ↗</a> <span class="um-gap-tag">[À CONFIRMER]</span><ul id="um-gaps-lat"><li>Chargement des lacunes du treillis…</li></ul></li>'];
  flagged.forEach(x=>{
    if(x.f.id==='health') return;
    li.push('<li><span class="um-gap-badge">LACUNE / GAP</span><button type="button" data-gap="'+esc(x.f.id)+'">'+esc(x.f.name)+'</button>'
      +(x.f.parent?' <span style="opacity:.75">('+esc(parentName(x.f))+')</span>':'')+' : '+esc(x.why)+' <span class="um-gap-tag">[À CONFIRMER]</span></li>');
  });
  Object.keys(window.UM_WHY||{}).forEach(k=>{
    li.push('<li><span class="um-gap-badge">LACUNE / GAP</span>'+esc(k)+' : 0 série. '+esc(UM_WHY[k])+' <span class="um-gap-tag">[INCOMPLET]</span></li>');
  });
  box.innerHTML='<summary>Gaps / LACUNES : index ('+li.length+')</summary>'
    +'<div>Seuil : moins de '+TH+' % de couverture, ou moins de '+MIN_KIDS+' étages enfants (silo ou zone), ou moins de '+MIN_N+' objets (étage). Comptes réels du Hub, rien d’inventé.</div><ul>'+li.join('')+'</ul>';
  const header=document.querySelector('header');
  const navEl=document.getElementById('hub-nav');
  if(header){ if(navEl&&navEl.parentNode===header) header.insertBefore(box,navEl); else header.appendChild(box); }
  box.querySelectorAll('[data-gap]').forEach(b=>b.addEventListener('click',()=>{ try{ switchSys(b.getAttribute('data-gap')); }catch(e){} }));
  fetch(LAT+'v1.4/gaps_v1.4.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{
    const ul=document.getElementById('um-gaps-lat'); if(!ul) return;
    if(!j||!j.gaps){ ul.innerHTML='<li>gaps_v1.4.json indisponible <span class="um-gap-tag">[INCOMPLET]</span></li>'; return; }
    ul.innerHTML=j.gaps.map(g=>'<li><span class="um-gap-badge">LACUNE / GAP</span><a href="'+LAT+'#'+(g.id.indexOf('gap-subnat')===0?'subnat':'field-'+g.id.slice(4))+'">'+esc(g.section)+'</a> : '+Number(g.coverage_pct_all).toFixed(1)+' % <span class="um-gap-tag">'+esc(g.tag||'[À CONFIRMER]')+'</span></li>').join('');
  }).catch(()=>{});
  function decorate(){
    const nav=document.getElementById('hub-nav'); if(!nav) return;
    nav.querySelectorAll('[data-down]').forEach(b=>{
      const id=b.getAttribute('data-down');
      if(FL[id]&&!b.classList.contains('um-thin')){ b.classList.add('um-thin'); b.title='LACUNE / GAP : '+FL[id]+' [À CONFIRMER]'; }
    });
    const c=document.getElementById('hub-center');
    const showHealth=nav.querySelector('[data-down="health"]')||(c&&c.textContent.trim()==='Santé');
    if(false&&showHealth&&!document.getElementById('hub-health-link')){ /* v20.86: le lien Santé vit maintenant dans le menu de droite (groupe Santé · lacunes) */
      const a=document.createElement('a');
      a.id='hub-health-link'; a.href=LAT;
      a.innerHTML='SANTÉ / Health lattice ↗ <span class="um-gap-badge">LACUNE / GAP</span>';
      nav.appendChild(a);
    }
  }
  const nav=document.getElementById('hub-nav');
  if(nav){ new MutationObserver(()=>decorate()).observe(nav,{childList:true}); }
  decorate();
})();

/* v20.86 — Éric, 22 nov 2026 01:04–01:05 (Toronto) : menu de droite réordonné.
   v20.87 — 01:11–01:14 : More et ses boutons forment un pied collant, toujours visible ; ligne Guest réservée aux administrateurs, tout en haut.
   Ses cases (Couches) en haut, puis l'utile (Santé · lacunes, Fiche), et le reste replié dans « ▸ Autres / More ».
   Sous More : un bouton par sous-groupe utile. Rien n'est supprimé : les sections sont déplacées telles quelles
   (le moteur les remplit par id), et le déplacement est réappliqué si le menu est redessiné. */
(function(){
  const R=document.getElementById('right'); if(!R) return;
  const css=document.createElement('style');
  css.textContent='.um-rg{border:1px solid var(--line,#2a3340);border-radius:5px;background:var(--panel,#0d1218);min-width:0}'
    +'.um-rg>summary{cursor:pointer;list-style:none;font:600 11px/1.3 var(--f-mono,ui-monospace,monospace);letter-spacing:.06em;text-transform:uppercase;color:#e8c872;padding:6px 9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    +'.um-rg>summary::-webkit-details-marker{display:none}'
    +'.um-rg>summary::before{content:"▸ ";color:#8b98ad}.um-rg[open]>summary::before{content:"▾ "}'
    +'.um-rg>section.panel{border:0;border-top:1px solid var(--line,#2a3340);border-radius:0 0 5px 5px}'
    +'#um-rg-couches{border-color:#e8c872}#um-rg-couches>summary{color:#ffe9a8;font-size:12px}'
    +'#um-rg-fiche>section.panel{max-height:none;overflow:visible}'
    +'#um-rg-more>summary{color:#8b98ad}#um-rg-more .um-rg{margin:6px}'
    +'.um-rg-body{padding:6px 9px;display:flex;flex-direction:column;gap:6px}'
    +'#um-rg-sante #um-gaps{max-height:none;margin:0}#um-gaps:not([open]){overflow:hidden}'
    +'#um-gaps>summary{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    +'#um-rg-sante #hub-health-link{align-self:flex-start}'
    +'#um-rg-btns{display:flex;flex-wrap:wrap;gap:5px}'
    +'#um-rg-btns button{font:600 11px/1.3 system-ui,sans-serif;padding:4px 8px}'
    +'#um-rg-btns button.um-first{border-color:#e8c872;color:#ffe9a8}'
    +'#um-rg-foot{position:static;bottom:auto;z-index:auto;margin-top:8px;display:flex;flex-direction:column;gap:6px;padding:6px 0 2px;background:transparent;box-shadow:none}'
    +'#um-rg-more[open]{max-height:none;overflow:visible}'
    +'#um-rg-guest{border-color:#7fd1ff}#um-rg-guest>summary{color:#bfe8ff}'
    +'#um-guest-form{display:flex;flex-direction:column;gap:6px;font:12px/1.4 system-ui,sans-serif;color:#d9e2ec}'
    +'#um-guest-form input,#um-guest-form select{font:12px system-ui,sans-serif;padding:3px 5px}'
    +'#um-guest-draft{white-space:pre-wrap;font:11px/1.45 ui-monospace,monospace;background:#0b1118;border:1px solid #2a3340;padding:6px;margin:0}'
    +'.um-guest-blocked{background:#3a0e0b;border:2px solid #e0533f;color:#ffd9d2;font:700 12px/1.35 system-ui,sans-serif;padding:5px 7px;border-radius:4px}';
  document.head.appendChild(css);
  const LAT='/plumb-dump-data/lattice/';
  function sec(id){ const e=document.getElementById(id); return e?e.closest('section'):null; }
  function wrap(id,title,open,parent){
    let d=document.getElementById(id);
    if(!d){ d=document.createElement('details'); d.id=id; d.className='um-rg'; if(open) d.open=true;
      const s=document.createElement('summary'); s.textContent=title; d.appendChild(s); }
    if(d.parentNode!==parent) parent.appendChild(d);
    return d;
  }
  function couchesTitle(){
    const all=document.querySelectorAll('#layers input[type=checkbox]');
    const on=[...all].filter(i=>i.checked).length;
    return '☑ Couches · '+on+'/'+all.length+' cochées';
  }
  let busy=false;
  function apply(){
    if(busy) return; busy=true;
    try{
      const rclose=R.querySelector('.rclose');
      /* v21.30: what is not a pick-and-choose control for deeper levels lives in the tools drawer (top bar « Outils »), not in the panel. */
      const PL=document.getElementById('um-pane-lecture')||R, PP=document.getElementById('um-pane-portes')||R;
      const sCou=sec('layers'), sFiche=document.getElementById('fiche'), sLeg=sec('legend'), sSrc=sec('srcText');
      /* 1. ses cases */
      const rb0=document.getElementById('um-right-body'), homeC=(rb0&&rb0.parentNode===R)?rb0:R; /* v22.09 : Couches vit dans le corps défilant, sinon wrap la ramène dans #right et boucle avec l'ordre final */
      const dC=wrap('um-rg-couches',couchesTitle(),true,homeC);
      if(sCou&&sCou.parentNode!==dC) dC.appendChild(sCou);
      dC.firstChild.textContent=couchesTitle();
      /* 2. Santé · lacunes : lien du treillis + index des lacunes (replié sur une ligne) */
      const dS=wrap('um-rg-sante','Santé · lacunes',false,PL);
      let body=dS.querySelector('.um-rg-body');
      if(!body){ body=document.createElement('div'); body.className='um-rg-body'; dS.appendChild(body); }
      let a=document.getElementById('hub-health-link');
      if(!a){ a=document.createElement('a'); a.id='hub-health-link'; a.href=LAT; a.innerHTML='SANTÉ / Health lattice ↗ <span class="um-gap-badge">LACUNE / GAP</span>'; }
      if(a.parentNode!==body) body.insertBefore(a,body.firstChild);
      const g=document.getElementById('um-gaps');
      if(g&&g.parentNode!==body){ g.open=false; body.appendChild(g);
        const sm=g.querySelector('summary');
        if(sm&&!sm.querySelector('.um-gap-badge')) sm.insertAdjacentHTML('afterbegin','<span class="um-gap-badge">LACUNE / GAP</span>'); }
      /* 3. Fiche (lecture vivante) */
      /* v21.41: one unified fiche, in its own window (hub-v2141.js); « Fiche · lecture » is no longer a second home for it */
      const dF=window.__umFicheWin?null:wrap('um-rg-fiche','Fiche · lecture',false,PL);
      if(dF&&sFiche&&sFiche.parentNode!==dF) dF.appendChild(sFiche);
      /* 4. pied collant : ▸ Autres / More (replié), puis les boutons des sous-groupes, toujours visibles */
      let foot=document.getElementById('um-rg-foot');
      if(!foot){ foot=document.createElement('div'); foot.id='um-rg-foot'; }
      const dM=wrap('um-rg-more','Autres / More',false,foot);
      const dL=wrap('um-rg-legende','Légende',false,dM);
      if(sLeg&&sLeg.parentNode!==dL) dL.appendChild(sLeg);
      const dX=wrap('um-rg-source','Source · bornes',false,dM);
      if(sSrc&&sSrc.parentNode!==dX) dX.appendChild(sSrc);
      /* 5. boutons des sous-groupes, sous More */
      let bt=document.getElementById('um-rg-btns');
      if(!bt){ bt=document.createElement('div'); bt.id='um-rg-btns';
        const B=[['um-rg-couches','☑ Couches','um-first']].concat(document.getElementById('um-rg-guest')?[['um-rg-guest','Guest','']]:[]).concat([['um-rg-sante','Santé · lacunes',''],['um-gaps','Lacunes · index',''],['um-rg-fiche','Fiche · lecture','']]);
        bt.innerHTML=B.map(b=>'<button type="button" class="'+b[2]+'" data-open="'+b[0]+'">'+b[1]+'</button>').join('');
        bt.addEventListener('click',e=>{
          const b=e.target.closest('[data-open]'); if(!b) return;
          const t=document.getElementById(b.getAttribute('data-open')); if(!t) return;
          for(let p=t;p&&p!==R;p=p.parentElement) if(p.tagName==='DETAILS') p.open=true;
          t.scrollIntoView({block:'nearest'});
        });
      }
      if(bt.parentNode!==foot||bt.previousElementSibling!==dM) foot.appendChild(bt);
      /* ordre final : Guest (administrateurs seulement) tout en haut, puis l'ordre v20.86 */
      const want=[rclose,dC].filter(Boolean);
      const rb=document.getElementById('um-right-body'), host=(rb&&rb.parentNode===R)?rb:R; /* v22.09 : rclose et Couches restent au bas du corps défilant */
      const have=[...host.children].filter(n=>want.indexOf(n)>=0);
      if(want.some((n,k)=>have[k]!==n)) want.forEach(n=>host.appendChild(n)); /* ne réordonne que si l'ordre a changé (pas de boucle) */
      const wantL=[dS,dF].filter(Boolean), haveL=[...PL.children].filter(n=>wantL.indexOf(n)>=0);
      if(wantL.length!==haveL.length||wantL.some((n,k)=>haveL[k]!==n)) wantL.forEach(n=>PL.appendChild(n));
      const wantP=[document.getElementById('um-invite-first'),document.getElementById('um-rg-guest'),foot].filter(Boolean), haveP=[...PP.children].filter(n=>wantP.indexOf(n)>=0);
      if(wantP.length!==haveP.length||wantP.some((n,k)=>haveP[k]!==n)) wantP.forEach(n=>PP.appendChild(n));
    } finally { busy=false; }
  }
  apply();
  window.UM_RIGHT_APPLY=apply;
  new MutationObserver(()=>{ if(!busy) apply(); }).observe(R,{childList:true});
  const lay=document.getElementById('layers');
  const upd=()=>{ const d=document.getElementById('um-rg-couches'); if(d&&d.firstChild) d.firstChild.textContent=couchesTitle(); };
  if(lay){ lay.addEventListener('change',upd); new MutationObserver(upd).observe(lay,{childList:true}); }
})();

/* v20.87 — Éric, 22 nov 2026 01:14 (Toronto) : ligne « Guest » tout en haut du menu de droite, administrateurs seulement
   (Éric, Gary, Samuel). La clé est déposée dans ce navigateur par le lien /um/door/#k=… (v20.88) ; ici on ne garde que
   les empreintes SHA-256, jamais une clé. Sans clé valide, la ligne n'existe pas. Sur un site statique, cela cache la ligne
   mais ne la protège pas vraiment. ENVOI BLOQUÉ : rien n'est envoyé d'ici, aucun courriel, aucune API. */
(function(){
  /* v20.88 : empreintes partagées dans /um/door/admin/fingerprints.js (une seule source ; rotation = remplacer une empreinte).
     Déverrouillage en un clic par /um/door/#k=<clé> ; la même clé déverrouille ici. ?guest=1 ouvre la ligne Guest. */
  /* Point d'entrée des invitations (Cloudflare Worker, um/door/tools/invite-worker/). Vide tant qu'il n'est pas déployé. */
  const UM_INVITE_ENDPOINT='';
  const R=document.getElementById('right'); if(!R) return;
  let tok=null; try{ tok=localStorage.getItem('um.hubGuestKey'); }catch(e){}
  if(!tok||!window.crypto||!crypto.subtle) return;
  const fpReady=window.UM_ADMIN?Promise.resolve():new Promise((res,rej)=>{ const s=document.createElement('script'); s.src='/um/door/admin/fingerprints.js?v=21.07'; s.onload=res; s.onerror=rej; document.head.appendChild(s); });
  fpReady.then(()=>UM_ADMIN.check(tok)).then(who=>{
    if(!who) return;
    const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const d=document.createElement('details'); d.id='um-rg-guest'; d.className='um-rg';
    d.innerHTML='<summary>Guest · inviter · '+esc(who.name)+'</summary>'
      +'<div class="um-rg-body"><form id="um-guest-form" autocomplete="off">'
      +'<div>Émetteur : <b>'+esc(who.name)+'</b> · expéditeur visible : <b>data@universalmetaphor.ca</b> · réponses : vers '+esc(who.name)+'.</div>'
      +'<label>Qui inviter (nom et courriel)<br><input id="um-guest-who" type="text" placeholder="Prénom Nom <courriel>" style="width:100%"></label>'
      +'<label>Langue <select id="um-guest-lang"><option>Français puis anglais</option><option>English then French</option></select></label>'
      +'<details><summary>Réunion (facultatif) : liens fournis par vous</summary>'
      +'<label>Zoom <input id="um-g-zoom" type="url" placeholder="https://…zoom.us/…" style="width:100%"></label>'
      +'<label>Google Meet <input id="um-g-meet" type="url" placeholder="https://meet.google.com/…" style="width:100%"></label>'
      +'<label>Teams <input id="um-g-teams" type="url" placeholder="https://teams.microsoft.com/…" style="width:100%"></label>'
      +'<label>Lien direct <input id="um-g-link" type="url" placeholder="https://…" style="width:100%"></label>'
      +'<label>Date et heure <input id="um-g-when" type="datetime-local"></label></details>'
      +'<button type="submit">Préparer l\'invitation</button>'
      +'<div class="um-guest-blocked" role="status">Envoi bloqué — en attente du feu vert d\'Éric sur les modèles</div>'
      +'<div id="um-guest-ep" class="um-gap-tag">'+(UM_INVITE_ENDPOINT?'Contrôle serveur : point d\'entrée configuré':'Contrôle serveur : endpoint non déployé [INCOMPLET]')+'</div>'
      +'<pre id="um-guest-draft" hidden></pre>'
      +'<div style="display:flex;gap:10px;flex-wrap:wrap"><a id="um-guest-card" href="/um/door/card/" target="_blank" rel="noopener">Aperçu de la carte d\'invitation ↗</a>'
      +'<a href="/um/door/admin/invites/" target="_blank" rel="noopener">Mes invités ↗</a>'
      +'<a href="/um/door/15c/" target="_blank" rel="noopener">Maquette 15c ↗</a></div>'
      +'</form></div>';
    const mt=()=>{ const o={}; ['zoom','meet','teams','link'].forEach(k=>{ const v=(d.querySelector('#um-g-'+k).value||'').trim(); if(v) o[k]=v; }); return o; };
    const cardHref=()=>{ const w=d.querySelector('#um-g-when').value; const p={issuer:who.name,meetings:mt(),when:w?new Date(w).toISOString():null,lang:/^English/.test(d.querySelector('#um-guest-lang').value)?'en':'fr'};
      return '/um/door/card/#preview='+btoa(unescape(encodeURIComponent(JSON.stringify(p)))); };
    d.addEventListener('input',()=>{ d.querySelector('#um-guest-card').href=cardHref(); });
    d.querySelector('#um-guest-card').addEventListener('click',()=>{ d.querySelector('#um-guest-card').href=cardHref(); });
    d.querySelector('form').addEventListener('submit',e=>{
      e.preventDefault();
      const to=d.querySelector('#um-guest-who').value.trim();
      const pre=d.querySelector('#um-guest-draft');
      pre.hidden=false;
      pre.textContent=to?('INVITATION PRÉPARÉE — NON ENVOYÉE\n'
        +'De (visible) : Universal Metaphor <data@universalmetaphor.ca>\n'
        +'Émetteur : '+who.name+'\n'
        +'Répondre à : '+who.name+' (adresse de l\'émetteur, ajoutée à l\'envoi)\n'
        +'À : '+to+'\n'
        +'Objet : Invitation — votre environnement privé Universal Metaphor\n'
        +'Langue : '+d.querySelector('#um-guest-lang').value+'\n'
        +'Corps : gabarit rév. 2 (version courte + lien vers le texte complet)\n\n'
        +'Envoi bloqué — en attente du feu vert d\'Éric sur les modèles.'):'Indiquez qui inviter.';
      const ep=d.querySelector('#um-guest-ep');
      if(!to) return;
      if(!UM_INVITE_ENDPOINT){ ep.textContent='Contrôle serveur : endpoint non déployé [INCOMPLET] — invitation préparée dans la page seulement, rien n\'est transmis.'; return; }
      ep.textContent='Contrôle serveur : vérification…';
      fetch(UM_INVITE_ENDPOINT,{method:'POST',mode:'cors',credentials:'omit',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tok},body:JSON.stringify({to:to,lang:/^English/.test(d.querySelector('#um-guest-lang').value)?'en':'fr',meetings:mt(),when:(d.querySelector('#um-g-when').value?new Date(d.querySelector('#um-g-when').value).toISOString():null)})})
        .then(r=>r.json().then(j=>({r:r,j:j})))
        .then(x=>{ ep.textContent=x.r.status===202?('Contrôle serveur : '+x.j.status+' · émetteur '+x.j.issuer+' · réf. '+x.j.id+(x.j.card_token?' · carte : /um/door/card/#t='+x.j.card_token:'')):('Contrôle serveur : refusé ('+x.r.status+' · '+(x.j.error||'')+')'); })
        .catch(()=>{ ep.textContent='Contrôle serveur : injoignable [INCOMPLET]'; });
    });
    { const PPg=document.getElementById('um-pane-portes')||R; PPg.insertBefore(d,PPg.firstChild); }
    if(window.UM_RIGHT_APPLY){ const b=document.getElementById('um-rg-btns'); if(b) b.remove(); UM_RIGHT_APPLY(); }
    if(/[?&]guest=1\b/.test(location.search)){ d.open=true; try{ d.scrollIntoView({block:'start'}); }catch(e){} }
  }).catch(()=>{});
})();

/* v20.89 — 22 nov 2026 (Toronto) : liens du Hub vers les livrables Claude servis (demande de Claude, passages 35–36 ;
   étape 3 de 1H3YsIEc… ; PUSH ORDER v2, point 2 « From a HUB link to the demo layer »). Un seul groupe replié, en tête du
   pied collant du menu de droite (toujours visible) : la porte, le parcours de l'invité v2, la maquette 15c, et le moteur
   Manifestation par sa copie gelée (bac DÉMO Finance a912f92cb325, jamais un lien claude.ai). Liens seulement : rien n'est
   envoyé, aucune API, um/index.html ne change que par sa version. Inséré dans #um-rg-foot (pas un enfant direct de #right),
   donc l'ordre de v20.86–v20.88 et son observateur ne bougent pas. */
(function(){
  const L=[['/um/door/','La porte / The door'],
           ['/um/door/um-invite-demo-v2.html','Parcours de l\u2019invité v2 / Invitee journey (démo lundi)'],
           ['/um/door/15c/','Maquette 15c'],
           ['/um/door/systems/a912f92cb325-finance-synthetique/','Moteur Manifestation \u2014 copie gelée (DÉMO Finance)']];
  let tries=0;
  function put(){
    const foot=document.getElementById('um-rg-foot');
    if(!foot){ if(++tries<40) setTimeout(put,250); return; }
    if(document.getElementById('um-rg-door')) return;
    const css=document.createElement('style');
    css.textContent='#um-rg-door{border-color:#e8c872}#um-rg-door>summary{color:#ffe9a8}'
      +'#um-rg-door .um-rg-body{display:flex;flex-direction:column;gap:4px;font:12px/1.4 system-ui,sans-serif}';
    document.head.appendChild(css);
    const d=document.createElement('details'); d.id='um-rg-door'; d.className='um-rg';
    d.innerHTML='<summary>Porte · démo / Door · demo \u2197</summary><div class="um-rg-body">'
      +L.map(x=>'<a href="'+x[0]+'" target="_blank" rel="noopener">'+x[1]+' \u2197</a>').join('')+'</div>';
    foot.insertBefore(d,foot.firstChild);
  }
  put();
})();

/* v20.90 — Éric, 22 nov 2026 10:57 (Toronto, voix) : les boutons d'objets Classe 2 (nav#hub-nav, autrefois dans la barre du haut)
   passent dans le menu de droite, juste sous les cases « ☑ Couches · N/20 cochées », pour dégager la barre du haut au profit du
   champ de visualisation. Déplacement seulement : le même élément nav#hub-nav est déplacé (render() continue d'y écrire, mêmes
   gestionnaires de clic, rien n'est réimplémenté ni supprimé). Inséré à l'intérieur du groupe Couches (pas comme enfant direct
   de #right) pour ne pas déclencher le réordonnancement v20.86–v20.88. */
(function(){
  let tries=0;
  function move(){
    const nav=document.getElementById('hub-nav');
    const dC=document.getElementById('um-rg-couches');
    if(!nav||!dC){ if(++tries<40) setTimeout(move,250); return; }
    if(!document.getElementById('um-c2-css')){
      const css=document.createElement('style'); css.id='um-c2-css';
      css.textContent='#um-rg-couches #hub-nav{flex:none;max-height:none;overflow:visible;margin-top:8px;padding-top:6px;border-top:1px solid rgba(200,205,212,.18)}'
        +'#um-rg-couches #hub-nav::before{content:"Classe 2 · objets";flex:1 1 100%;font:600 10px/1.2 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#8b98ad}';
      document.head.appendChild(css);
    }
    if(nav.parentNode!==dC||nav!==dC.lastElementChild) dC.appendChild(nav);
  }
  move();
  /* si un ancien script remet la nav dans l'en-tête, on la ramène sous les cases */
  const hd=document.querySelector('header');
  if(hd) new MutationObserver(()=>{ const n=document.getElementById('hub-nav'); if(n&&n.parentNode===hd) move(); }).observe(hd,{childList:true});
})();

/* v20.91 — Éric, 22 nov 2026 12:45–12:49 (Toronto, voix) : panneau de droite UNIFIÉ.
   1. En haut : toutes les cases (Couches + Kobayashi Maru, déplacée de la barre du haut).
   2. Juste dessous : « Classe 2 · objets » — un bouton par objet de Classe 2 visible dans le moteur ; un clic = sélection
      (crochet public __umSelect du moteur), deux clics = plonger (switchSys(class2Floor), comme le moteur). Rien de réimplémenté.
   3. « Pôles · zones · systèmes » : le sélecteur Classe 4 (#sys), le bouton HUB et la nav des étages (#hub-nav), déplacés
      de la barre du haut (mêmes nœuds DOM, mêmes gestionnaires), précédés du lien d'invitation.
   Le pied collant devient compact et ne recouvre plus la rangée Classe 2. Santé · lacunes est replié sur une ligne.
   Squelettes non fonctionnels : Santé (en attente de loader-v2, Claude) et Football (EN CONSTRUCTION).
   Rien n'est supprimé : déplacements, replis, masquage d'un titre en double. Aucune requête réseau ajoutée sauf la
   lecture des fichiers publics du treillis pour le squelette Santé. */
(function(){
  const $=id=>document.getElementById(id);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const INVITE='/um/door/um-invite-demo-v2.html', CARD='/um/door/card/', FORM='/um/door/form-draft/';
  const css=document.createElement('style'); css.id='um-v2091-css';
  css.textContent=''
    /* bloc des cases, compact */
    +'#um-rg-couches>section.panel{padding:6px 8px}'
    +'#um-rg-couches>section.panel>h2{display:none}' /* titre « Couches » en double avec le résumé */
    /* v21.30: one column, left-locked, labels wrap instead of being cut; a selection button stays beside its label */
    +'#um-rg-couches .layers{display:flex;flex-wrap:wrap;justify-content:flex-start;align-items:center;gap:2px 8px;font-size:11px;line-height:1.25}'
    +'#um-rg-couches .layers label{flex:1 1 100%;min-width:0;white-space:normal}'
    +'#um-rg-couches .layers label:has(+.um-sel){flex:0 1 auto}'
    +'#um-rg-couches .layers .um-sel{flex:0 0 auto;width:auto;min-width:28px;min-height:24px;padding:1px 6px}'
    +'#um-rg-couches .layers input{margin:1px 4px 1px 0;vertical-align:-2px}'
    +'.um-u-row{padding:5px 8px 6px;border-top:1px solid rgba(200,205,212,.18);display:flex;flex-wrap:wrap;gap:4px;align-items:center}'
    +'.um-u-row>.um-u-h{flex:1 1 100%;font:600 10px/1.2 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#8b98ad}'
    +'.um-u-row button,.um-u-row a.um-u-a{font:500 11px/1.25 system-ui,sans-serif;padding:3px 7px}'
    +'#um-u-chk label{font-size:11px}'
    +'#um-u-c2 .um-u-empty{font:11px/1.35 system-ui,sans-serif;color:#9aa3ad}'
    +'#um-u-c2 button[aria-pressed=true]{border-color:#5fd690;color:#c9f5da}'
    +'#um-u-c2 .um-u-nest{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:4px;margin:0 0 4px 14px;padding-left:8px;border-left:2px solid #e8c872}'
    /* v21.48: the population of a control object (Class 3), same buttons as a Class 2's members */
    +'#um-u-c2 .um-c3pop{margin:0 0 6px 0;border-left-color:#a6dcff}'
    +'#um-u-c2 .um-fold{flex:1 1 100%;text-align:left;font-size:13px;margin:0 0 4px 14px;max-width:calc(100% - 14px)}#um-u-c2 .um-c3pop>.um-fold{margin-left:0;max-width:100%}' /* v21.89 */
    +'#um-u-c2 .um-c3pop .um-in{border-color:#7cf0b0!important}#um-u-c2 .um-c3pop .um-out{border-color:#ff6b6b!important;opacity:.85}#um-u-c2 .um-c3pop .um-move,#um-u-c2 .um-c3pop .um-trap{flex:1 1 100%}' /* v21.50 */
    +'#um-u-c2 .um-c3h{flex:1 1 100%;display:flex;align-items:center;gap:6px;font:600 11px/1.3 system-ui,sans-serif;color:#cfe3f5}'
    +'#um-u-c2 .um-c3h b{font-weight:700;color:#a6dcff}#um-u-c2 .um-c3h span{color:#9aa3ad;font-weight:500}'
    +'#um-u-c2 .um-c3h button{margin-left:auto;min-width:24px;padding:1px 6px}'
    +'#um-u-sys .take{font-size:11px}#um-u-sys select{max-width:170px;font-size:11px}'
    +'#um-u-sys #hub-nav{flex:1 1 100%;margin:2px 0 0;padding:0;border:0;gap:4px}'
    +'#um-u-sys #hub-nav::before{content:none!important}'
    +'#um-u-sys #hub-nav button,#um-u-sys #hub-nav a{font:500 11px/1.25 system-ui,sans-serif;padding:3px 7px}'
    +'a.um-u-a{display:inline-block;border:1px solid #7fd1ff;border-radius:4px;color:#bfe8ff;text-decoration:none;background:#0d1a26}'
    +'#um-invite-first{border-color:#e8c872;color:#ffe9a8;background:#1a160b;font-weight:700!important}'
    /* pied compact : une ligne de groupes repliés + une ligne de boutons */
    +'#um-rg-foot{flex-direction:row!important;flex-wrap:wrap;gap:4px!important;padding:4px 0 2px!important}'
    +'#um-rg-foot>details{flex:1 1 45%;min-width:0}'
    +'#um-rg-foot>details>summary{padding:4px 7px!important;font-size:10px!important}'
    +'#um-rg-foot>details[open]{flex-basis:100%}'
    +'#um-rg-btns{flex:1 1 100%;gap:3px!important}#um-rg-btns button{font-size:10px!important;padding:2px 6px!important}'
    /* lien d'invitation en tête de la colonne de gauche */
    +'#um-universes #um-invite-left{margin-left:auto;margin-right:0;flex:0 0 auto;display:inline-flex;align-items:center;padding:8px 14px;border:1px solid #e8c872;border-radius:8px;background:#1a160b;color:#ffe9a8;text-decoration:none;font:700 16px/1.2 system-ui,sans-serif;text-align:center;white-space:nowrap}'
    /* squelettes */
    +'.um-skel{position:absolute;left:10px;top:10px;z-index:7;width:min(600px,calc(100% - 20px));max-height:calc(100% - 130px);overflow:auto;background:rgba(9,13,18,.96);border:2px dashed #e8c872;border-radius:8px;color:#e6e9ee;font:12px/1.45 system-ui,sans-serif;padding:10px 12px;box-shadow:0 12px 40px rgba(0,0,0,.6)}'
    +'.um-skel h3{margin:0 0 4px;font:600 14px/1.3 system-ui,sans-serif;color:#ffe9a8}'
    +'.um-skel .sub{color:#9aa3ad;font-size:11px;margin-bottom:6px}'
    +'.um-skel table{border-collapse:collapse;width:100%;margin:4px 0 8px}.um-skel td,.um-skel th{border-bottom:1px solid #26303b;padding:3px 4px;text-align:left;vertical-align:top;font-size:11px}'
    +'.um-skel th{color:#8b98ad;font-weight:600}'
    +'.um-skel .lvl{font:600 11px ui-monospace,monospace;color:#bfe8ff;margin-top:8px}'
    +'.um-skel .x{position:sticky;top:0;float:right;font:700 13px system-ui;padding:0 7px}'
    +'.um-skel .inc{font:600 10px ui-monospace,monospace;color:#e8c872}'
    +'.um-skel .ex{display:inline-block;background:#33405a;color:#dbe6ff;font:700 9px/1.2 system-ui;padding:1px 4px;border-radius:3px}'
    +'.um-ribbon{position:sticky;top:-10px;margin:-10px -12px 8px;background:repeating-linear-gradient(45deg,#e8c872 0 14px,#1a160b 14px 28px);color:#000;font:800 12px/1 system-ui,sans-serif;letter-spacing:.2em;text-align:center;padding:6px}'
    +'.um-ribbon span{background:#e8c872;padding:2px 10px}'
    +'@media (max-width:700px){#um-rg-foot{position:static!important}.um-skel{max-height:none}}'
    +'.um-skel-chip{position:absolute;left:10px;top:10px;z-index:7;font:600 11px system-ui;padding:4px 9px;border:1px dashed #e8c872;background:#1a160b;color:#ffe9a8;border-radius:5px;cursor:pointer}';
  document.head.appendChild(css);

  /* ---------- 1–3 : panneau unifié ---------- */
  function row(id,title,parent,after){
    let r=$(id);
    if(!r){ r=document.createElement('div'); r.id=id; r.className='um-u-row'; r.innerHTML='<span class="um-u-h">'+esc(title)+'</span>'; }
    if(after){ if(after.nextSibling!==r) after.parentNode.insertBefore(r,after.nextSibling); }
    else if(r.parentNode!==parent) parent.appendChild(r);
    return r;
  }
  let tries=0;
  function unify(){
    const dC=$('um-rg-couches'), nav=$('hub-nav'), lay=$('layers');
    if(!dC||!nav||!lay){ if(++tries<60) setTimeout(unify,250); return; }
    const rC2=row('um-u-c2','Classe 2 · objets — un clic : tout sélectionner · ▸ : dérouler · deux clics : plonger',dC);
    const rSys=row('um-u-sys','Pôles · zones · systèmes',dC,rC2);
    if(!$('um-invite-first')){
      const a=document.createElement('a'); a.id='um-invite-first'; a.className='um-u-a';
      a.href='/um/door/invite-email-v2/'; a.target='_blank'; a.rel='noopener';
      a.textContent='✉ Invitation';
      a.title='Aperçu du courriel d\u2019invitation. Rien n\u2019est envoyé.';
      (document.getElementById('um-pane-portes')||rSys).appendChild(a); /* v21.30: not a pick-and-choose control: it leaves the panel (Outils · Portes) */
    }
    if(!$('um-invite-left')){
      /* v21.41 correction (Éric, voice, 5 Dec 2026, 0 h 07 and 0 h 08): ✉ Invitation sits
         on the right side of the top bar, right-aligned, not above the icons column.
         The copy in Outils · Portes (#um-invite-first) stays. Moved, not removed. */
      const bar=$('um-universes');
      if(bar){
        const a=document.createElement('a'); a.id='um-invite-left';
        a.href='/um/door/invite-email-v2/'; a.target='_blank'; a.rel='noopener';
        a.textContent='✉ Invitation';
        a.title='Aperçu du courriel d\u2019invitation. Rien n\u2019est envoyé.';
        bar.appendChild(a);
      }
    }
    if(nav.parentNode!==rSys) rSys.appendChild(nav);
    const dS=$('um-rg-sante'); if(dS&&!dS.dataset.u91){ dS.open=false; dS.dataset.u91='1'; }
    c2();
  }
  /* Classe 2 : boutons depuis les objets visibles du moteur */
  let sig='';
  function ensureAct(r){
    if(!r) return;
    let b=document.getElementById('um-act-c2');
    if(!b){
      b=document.createElement('button'); b.type='button'; b.id='um-act-c2'; b.textContent='Activer toute la Classe 2';
      b.addEventListener('click',function(e){ e.stopPropagation(); if(window.__umActivateAllC2) window.__umActivateAllC2(); });
    }
    const h=r.querySelector('.um-u-h');
    if(b.parentNode!==r||b.previousSibling!==h) r.insertBefore(b, h?h.nextSibling:r.firstChild);
  }
  function mineHere(sys){
    let a=[]; try{ a=JSON.parse(localStorage.getItem('um.myClass2.v1')||'[]'); }catch(e){ a=[]; }
    if(!Array.isArray(a)) return [];
    return a.filter(function(c){ return c&&c.id&&c.name&&window.__umMineHome&&__umMineHome(c)===sys; });
  }
  function addMines(r,sys){
    const seenMine={};
    mineHere(sys).forEach(function(c){
      if(seenMine[c.id]) return; seenMine[c.id]=1;
      if(window.__umMineCard&&__umMineCard(c.id)) return; /* v21.56: manifested — it is already in the list as a Class 2 */
      const b=document.createElement('button'); b.type='button'; b.dataset.mine=c.id; b.textContent='✦ '+c.name;
      b.title='✦ '+c.name;
      b.addEventListener('click',function(){
        const part=(c.parts||[]).filter(function(p){ return p.sys===sys; })[0]||(c.parts||[])[0];
        if(part&&window.__umSelect) window.__umSelect({kind:part.kind,idx:part.idx});
      });
      const wrap=document.createElement('span'); wrap.className='um-pick'; wrap.appendChild(b);
      const part0=(c.parts||[]).filter(function(p){ return p.sys===sys; })[0]||(c.parts||[])[0];
      if(part0&&window.__umSelBtn) wrap.appendChild(__umSelBtn({kind:part0.kind,idx:part0.idx}, c.name));
      wrap.appendChild(ghBtn('mine:'+c.id,c.name));
      r.appendChild(wrap);
    });
  }
  /* v21.27 — the v20.91 row, plus only Éric's rule of 29 Nov 2026 (23 h 30 and 23 h 40, voice): the row holds exactly the
     Class 2 objects the scene shows, in the engine's order; a click in the list selects the object and opens / closes it; open,
     its Class 1 members that the scene shows sit right under it, indented, in the engine's order; a double-click dives.
     Opening observes the object (v21.22: its volume is drawn); closing stops that observation. A Class 2 observed from the
     scene opens here too. Changing system closes everything. The selection button (v21.17) stays on every line. */
  const open=new Set(); let openSys=''; let fromList=null; let c3Open=false, c3Was=null; /* v21.89 : la population d'un objet de contrôle, repliée par défaut */ /* v21.53: the Class 2 being selected by its big name button */
  function dragRef(b,ref,label){
    b.draggable=true;
    b.addEventListener('dragstart',function(e){ e.dataTransfer.setData('text/plain',JSON.stringify({kind:ref.kind,idx:ref.idx,name:label})); e.dataTransfer.effectAllowed='copy'; });
  }
  /* v21.31: ghost toggle beside the selection button of every pickable item (Class 2, Class 1 member, my creation). Same
     visible / ghost states as Agrégats (window.__umAggState); a second click brings the object back. */
  function ghState(key){ try{ return window.__umAggState?__umAggState.get(key):'on'; }catch(e){ return 'on'; } }
  function ghBtn(key,label){
    const b=document.createElement('button'); b.type='button'; b.className='um-gh'; b.dataset.gh=key; b.textContent='◌';
    b.title='Fantôme : '+label+' (un clic : en fantôme · un autre clic : visible)';
    b.setAttribute('aria-label','Fantôme, '+label);
    b.setAttribute('aria-pressed',ghState(key)==='ghost'?'true':'false');
    b.addEventListener('click',function(e){ e.stopPropagation(); if(window.__umAggState) __umAggState.toggleGhost(key); });
    return b;
  }
  window.__umGhostBtn=ghBtn;
  window.__umGhostSync=function(){
    document.querySelectorAll('.um-gh[data-gh]').forEach(function(b){ b.setAttribute('aria-pressed',ghState(b.dataset.gh)==='ghost'?'true':'false'); });
  };
  const c2seen=new Map(), c1seen=new Map();
  function c2(){
    const r=$('um-u-c2'); if(!r||typeof window.__umProbe!=='function') return;
    let p; try{ p=__umProbe(); }catch(e){ return; }
    if(p.sys!==openSys){ openSys=p.sys; open.clear(); c2seen.clear(); c1seen.clear(); }
    const vis=p.visible||[];
    const list=vis.filter(v=>v.kind===2);
    /* v21.31: an object put in ghost leaves the "visible" list of the scene; keep it here (marked ghost) so the same button brings it back. */
    const inList=new Set(list.map(v=>v.idx));
    list.forEach(v=>c2seen.set(v.idx,{name:v.name,floor:v.floor||''}));
    [...c2seen.keys()].forEach(i=>{ if(inList.has(i)) return; if(ghState('2:'+i)==='ghost'){ const m=c2seen.get(i); list.push({kind:2,idx:i,name:m.name,floor:m.floor,ghostOnly:true}); } else c2seen.delete(i); });
    /* v21.89 (Éric, voix, 17 déc. 2026, 22 h 19) : « that has to be well hierarchized … the sequence is very important » — Finance : pays → secteur →
       industrie (→ titres) ; hockey : association → division → club → poste → main (→ joueurs), puis origine et cohortes ; ailleurs, l'ordre des
       colonnes du jeu de données ; les cardinaux appelés et mes créations en dernier. Seules les colonnes présentes comptent (rien d'inventé). */
    const ORD=['league','lg','conf','assoc','div','club','team','pos','pg','hand','bats','throws','region','zone','cty','state','sub','sec','ind','genre','gen','nat','dyr','drnd','age','size','airline','key','mode','cardw','mine'];
    let tyOf={}; try{ (window.__umC2All?__umC2All():[]).forEach(function(c){ tyOf[c.idx]=c.ty; }); }catch(e){ tyOf={}; }
    const rk=i=>{ const k=ORD.indexOf(tyOf[i]); return k<0?ORD.length-2:k; };
    list.sort((a,b)=>rk(a.idx)-rk(b.idx)||a.idx-b.idx);
    /* v21.48 (Éric, voice, 7 Dec 2026, 20 h 41, « foundational to our system », every universe): what was just clicked is on top,
       so nobody scrolls to find it: the observed Class 2, with its constituents right under it, comes first in the list. */
    let obs2=null; try{ obs2=window.__umObservedC2?__umObservedC2():null; }catch(e){ obs2=null; }
    if(obs2!=null){ const k=list.findIndex(v=>v.idx===obs2); if(k>0) list.unshift(list.splice(k,1)[0]); }
    const shown1=new Map(vis.filter(v=>v.kind===1).map(v=>[v.idx,v]));
    shown1.forEach((v,i)=>c1seen.set(i,v));
    c1seen.forEach((v,i)=>{ if(!shown1.has(i)){ if(ghState('1:'+i)==='ghost') shown1.set(i,v); else c1seen.delete(i); } });
    let agg=null; if(open.size){ try{ agg=window.__umAggregates?__umAggregates():null; }catch(e){ agg=null; } }
    const memOf=idx=>{ const c=agg&&(agg.c2||[]).find(x=>x.idx===idx); return c?(c.members||[]).filter(i=>shown1.has(i)):[]; };
    const mines=mineHere(p.sys);
    /* v21.48 (YB1 for Éric, 7 Dec 2026, 17 h 20): a clicked control object (α, λ⁻, Σ, λ⁺, Ω) lists its population here */
    let c3=null; try{ const z=window.__umObservedC3?__umObservedC3():null; if(z!=null&&window.__umC3Pop) c3=__umC3Pop(z); }catch(e){ c3=null; }
    const s=p.sys+'|o'+obs2+'|'+list.map(v=>v.idx).join(',')+'|'+[...open].map(i=>i+':'+memOf(i).join('.')).join(',')+'|pk'+(window.__umPickList?__umPickList().filter(o=>o.kind===2).map(o=>o.idx).join('.'):'')+'|'+mines.map(function(c){ return c.id+':'+c.name; }).join(',')
      +'|f'+c3Open+'|c3:'+(c3?c3.z+':'+c3.date+':'+c3.members.map(function(m){ return m.idx; }).join('.')+':'+(c3.exited||[]).map(function(m){ return m.idx; }).join('.')+':'+JSON.stringify(c3.trap||0):'');
    const fi=p.sel&&p.sel.kind===2?p.sel.idx:(p.focus&&p.focus.kind===2?p.focus.idx:-1);
    const f1=p.sel&&p.sel.kind===1?p.sel.idx:-1;
    if(s===sig){ if(window.__umGhostSync) window.__umGhostSync(); r.querySelectorAll('[data-c2]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c2===fi?'true':'false')); r.querySelectorAll('[data-c1]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c1===f1?'true':'false')); return; } sig=s;
    const h=r.firstChild; r.innerHTML=''; r.appendChild(h);
    if(c3){
      const box=document.createElement('div'); box.className='um-u-nest um-c3pop'; box.id='um-c3pop'; box.dataset.c3=String(c3.z);
      const hd=document.createElement('div'); hd.className='um-c3h';
      const nm=String(c3.name).indexOf(c3.sym)===0?c3.name:c3.sym+' · '+c3.name, dt=String(c3.date||'');
      hd.innerHTML='<b>Classe 3 · '+esc(nm)+'</b><span>population '+(dt.indexOf('T')===0?esc(dt):'à '+esc(c3.take)+' · '+esc(dt))+' : '+c3.members.length+'</span>';
      const x=document.createElement('button'); x.type='button'; x.textContent='×'; x.title='Fermer la population de cet objet de contrôle'; x.setAttribute('aria-label','Fermer la population');
      x.addEventListener('click',function(){ if(window.__umObserveC3) __umObserveC3(null); sig=''; c2(); });
      hd.appendChild(x); box.appendChild(hd);
      if(c3Was!==c3.z){ c3Was=c3.z; c3Open=false; }
      const fl=document.createElement('button'); fl.type='button'; fl.className='um-fold'; fl.dataset.fold='c3'; fl.setAttribute('aria-expanded',String(c3Open));
      fl.textContent=(c3Open?'▾ ':'▸ ')+c3.members.length+' membres'+((c3.exited||[]).length?' · '+c3.exited.length+' sortis':'');
      fl.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); c3Open=!c3Open; sig=''; c2(); });
      box.appendChild(fl);
      if(!c3Open){ r.appendChild(box); } else {
      /* v21.50 (Éric, 7 Dec 2026, 20 h 42 – 20 h 47): a λ is a trap set by B on X, Y, Z (placeholder until then); during a review the
         objects that enter (↘) or exit (↗) the control between T₀ and T₁ are shown. */
      if(c3.trap) box.insertAdjacentHTML('beforeend','<span class="um-u-empty um-trap">'+(c3.trap.on?'Piège réglé par B : '+c3.trap.axes.map(function(a,k){ return ['X','Y','Z'][k]+' '+esc(a.txt); }).join(' · ')+' — contenus absents du système, population renormalisée.':'Placeholder <span class="inc">[INCOMPLET]</span> : réglez le piège avec B sur X, Y, Z ('+c3.trap.axes.map(function(a,k){ return ['X','Y','Z'][k]+(a?' ✓':' —'); }).join(' ')+').')+'</span>');
      const ent=new Set((c3.entered||[]).map(function(m){ return m.idx; }));
      if(c3.entered||c3.exited) box.insertAdjacentHTML('beforeend','<span class="um-u-empty um-move">'+esc(c3.dates?c3.dates[0]:'T₀')+' → '+esc(c3.dates?c3.dates[1]:'T₁')+' : ↘ '+(c3.entered||[]).length+' entrés · ↗ '+(c3.exited||[]).length+' sortis</span>');
      if(!c3.members.length) box.insertAdjacentHTML('beforeend','<span class="um-u-empty">Aucun objet de Classe 1 dans ce conteneur à '+esc(c3.take)+'.</span>');
      c3.members.forEach(function(m){ const i=m.idx;
        const mb=document.createElement('button'); mb.type='button'; mb.dataset.c1=i; mb.textContent=m.name; mb.title='Un clic : sélection';
        mb.setAttribute('aria-pressed',i===f1?'true':'false');
        if(ent.has(i)){ mb.textContent='↘ '+m.name; mb.classList.add('um-in'); mb.title='Entré entre T₀ et T₁ · un clic : sélection'; }
        mb.addEventListener('click',function(){ if(typeof window.__umSelect==='function') window.__umSelect({kind:1,idx:i}); setTimeout(c2,300); });
        dragRef(mb,{kind:1,idx:i},m.name);
        const w=document.createElement('span'); w.className='um-pick'; w.appendChild(mb); box.appendChild(w); }); /* v21.82 : pas de boutons latéraux */
      if((c3.exited||[]).length){
        box.insertAdjacentHTML('beforeend','<span class="um-u-empty um-move">↗ Sortis entre '+esc(c3.dates?c3.dates[0]:'T₀')+' et '+esc(c3.dates?c3.dates[1]:'T₁')+' :</span>');
        c3.exited.forEach(function(m){ const i=m.idx;
          const mb=document.createElement('button'); mb.type='button'; mb.dataset.c1=i; mb.dataset.out='1'; mb.className='um-out'; mb.textContent='↗ '+m.name; mb.title='Sorti entre T₀ et T₁ · un clic : sélection';
          mb.addEventListener('click',function(){ if(typeof window.__umSelect==='function') window.__umSelect({kind:1,idx:i}); setTimeout(c2,300); });
          const w=document.createElement('span'); w.className='um-pick'; w.appendChild(mb); box.appendChild(w); }); }
      r.appendChild(box); }
    }
    if(!list.length) r.insertAdjacentHTML('beforeend','<span class="um-u-empty">Aucun objet de Classe 2 visible à ce niveau ('+list.length+') — les pôles et les zones sont juste dessous. <span class="inc">[INCOMPLET]</span></span>');
    const seenC2={};
    list.forEach(v=>{ if(seenC2[v.idx]) return; seenC2[v.idx]=1; const isOpen=open.has(v.idx);
      /* v21.53 (Éric, voice, 8 Dec 2026, 22 h 08, every subgroup of every kind, all universes): the big name button selects
         everything the group contains and does NOT unroll it (another click releases it; two clicks still dive). The first round
         button beside it unrolls / rolls up the list, where a multiple sub-selection is made. The ▸ / ▾ moved from the name to it. */
      const b=document.createElement('button'); b.type='button'; b.dataset.c2=v.idx; b.dataset.floor=v.floor||''; b.textContent=v.name+(v.floor?' ↧':'');
      b.setAttribute('aria-expanded',isOpen?'true':'false');
      b.setAttribute('aria-pressed',v.idx===fi?'true':'false'); b.title='Un clic : allumer dans l’univers · sélection multiple (intersection) · deux clics : plonger'+(v.floor?' (étage '+v.floor+')':' (pas d\u2019étage en dessous)'); b.addEventListener('click',act); b.addEventListener('dblclick',act);
      dragRef(b,{kind:2,idx:v.idx},v.name);
      const u=document.createElement('button'); u.type='button'; u.className='um-unroll'; u.dataset.unroll=String(v.idx); u.textContent=isOpen?'▾':'▸';
      u.setAttribute('aria-expanded',isOpen?'true':'false'); u.setAttribute('aria-label',(isOpen?'Enrouler ':'Dérouler ')+v.name);
      u.title=(isOpen?'Enrouler la liste de ':'Dérouler la liste de ')+v.name+' (sous-sélection multiple)';
      u.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); if(open.has(v.idx)) open.delete(v.idx); else open.add(v.idx); sig=''; c2(); });
      /* v21.82 (Éric, voix, 15 déc. 2026, 20 h 12) : « one click and two clicks, so we don't need all those side buttons » : le nom seul (▸, ○, ◌ retirés) */
      const wrap=document.createElement('span'); wrap.className='um-pick'; wrap.appendChild(b); r.appendChild(wrap);
      /* v21.89 (Éric, voix, 17 déc. 2026, 22 h 16 – 22 h 17) : « we don't need lists there … only responsivity for what is dealt with … if we want a
         list, we go and we expand manually that list and we can retract that list » — rien ne s'ouvre seul ; sous la Classe 2 qu'on traite
         (sélectionnée, observée, ou déjà ouverte), une seule ligne « ▸ n membres » ouvre et referme ses constituants à la main. */
      const dealt=isOpen||v.idx===fi||v.idx===obs2||!!(window.__umPicked&&__umPicked({kind:2,idx:v.idx}));
      if(dealt){ let n=0; try{ const cc=(window.__umC2All?__umC2All():[])[v.idx]; n=cc?cc.n:0; }catch(e){ n=0; }
        const fl=document.createElement('button'); fl.type='button'; fl.className='um-fold'; fl.dataset.fold=String(v.idx); fl.setAttribute('aria-expanded',String(isOpen));
        fl.textContent=(isOpen?'▾ ':'▸ ')+n+' membres'; fl.title=(isOpen?'Replier':'Déplier')+' les membres de '+v.name;
        fl.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); if(open.has(v.idx)) open.delete(v.idx); else open.add(v.idx); sig=''; c2(); });
        r.appendChild(fl); }
      if(!isOpen) return;
      const nest=document.createElement('div'); nest.className='um-u-nest'; nest.dataset.c2=String(v.idx);
      memOf(v.idx).forEach(function(i){ const m=shown1.get(i);
        const mb=document.createElement('button'); mb.type='button'; mb.dataset.c1=i; mb.textContent=m.name; mb.title='Un clic : sélection';
        mb.setAttribute('aria-pressed',i===f1?'true':'false');
        mb.addEventListener('click',function(){ if(typeof window.__umSelect==='function') window.__umSelect({kind:1,idx:i}); setTimeout(c2,300); });
        dragRef(mb,{kind:1,idx:i},m.name);
        const w=document.createElement('span'); w.className='um-pick'; w.appendChild(mb); nest.appendChild(w); }); /* v21.82 : pas de boutons latéraux */
      r.appendChild(nest); });
    if(window.__umPickSync) __umPickSync();
    addMines(r,p.sys);
  }
  /* The observed Class 2 (scene click, Bridget, arrival) opens in the row. */
  window.__umC2RowSync=function(){
    const id=window.__umObservedC2?__umObservedC2():null;
    /* v21.53: a Class 2 observed from the scene still opens here; one selected with its big name button does not unroll. */
    /* v21.89 : plus d'ouverture automatique (Éric, 22 h 17) : la Classe 2 observée vient en tête avec sa ligne « ▸ n membres », repliée */
    /* v21.48 (Éric, voice, 7 Dec 2026, 17 h 22): the constituents of the clicked Class 2, or the population of the clicked control
       object, are brought into view in the right panel (desktop; on a phone the panel is below the scene and the page does not jump). */
    sig=''; c2();
    /* v21.48 (Éric, 20 h 41): it is on top of the list, and the right panel is scrolled to that top (its own column only, the
       page does not jump; on a phone the panel is below the scene and nothing moves). */
    if(innerWidth>980){ const r=$('um-u-c2'); const t=r&&(r.querySelector('#um-c3pop')||(id!=null?r.querySelector('[data-c2="'+id+'"]'):null));
      if(t){ let sc=r.parentElement; while(sc&&sc!==document.body){ const o=getComputedStyle(sc).overflowY; if((o==='auto'||o==='scroll')&&sc.scrollHeight>sc.clientHeight) break; sc=sc.parentElement; }
        if(sc&&sc!==document.body){ const top=r.getBoundingClientRect().top-sc.getBoundingClientRect().top+sc.scrollTop; sc.scrollTop=Math.max(0,top-4); }
        else if(t.scrollIntoView) try{ t.scrollIntoView({block:'nearest'}); }catch(e){} } }
  };
  /* Un clic : le même aiguilleur que la scène (window.__umAct, clicks 1 : sélection, carte, fiche, observation), sans la vue
     pleine, et ouvrir / fermer dans la liste (v21.27 ; Éric, 29 nov 23 h 40 : la vue pleine reste au clic dans la scène).
     Deux clics : plonger, même appel que le moteur pour une Classe 2 (ascendOrEnter → switchSys(class2Floor(idx))). */
  let lastDive=0, closeT=0;
  function act(e){
    const b=e.currentTarget; const idx=+b.dataset.c2;
    const clicks=(e.type==='dblclick'||e.detail>=2)?2:1;
    if(clicks===2){ clearTimeout(closeT);
      const now=performance.now(); if(now-lastDive<600) return; lastDive=now; /* click(detail 2) and dblclick: one dive */
      if(window.__umAct) window.__umAct({clicks:2,kind:2,idx:idx});
      else { const floor=b.dataset.floor; if(floor) switchSys(floor); }
      return;
    }
    /* v21.82 (Éric, voix, 15 déc. 2026, 20 h 12 ; remplace la règle du 8 déc. 22 h 08) : « two clicks, it's a dive down, and one click is
       an opening » : un clic ouvre (ou referme) sur place ses constituants, sans boutons latéraux. */
    /* v21.84 RÈGLE ARCHIPOTENTE (Éric, voix, 16 déc. 2026, 1 h 23 ; remplace « un clic est une ouverture » du 15 déc.) : un clic sur un objet de
       Classe 2, dans la fenêtre comme dans l'univers, donne le même résultat : il l'allume dans l'univers et entre en sélection multiple
       (même appel que le clic dans la scène). Plusieurs critères se combinent par intersection (moteur, v21.70). */
    if(clicks===1){ clearTimeout(closeT); if(window.__umAct) window.__umAct({clicks:1,kind:2,idx:idx,toggle:true}); sig=''; c2(); return; }
    const obsNow=!!(window.__umObservedC2&&__umObservedC2()===idx);
    const pickedNow=!!(window.__umPicked&&__umPicked({kind:2,idx:idx}));
    if(obsNow||pickedNow){
      if(obsNow&&window.__umObserveC2) __umObserveC2(null);
    }else{
      fromList=idx;
      try{
        if(window.__umAct) window.__umAct({clicks:1,kind:2,idx:idx,list:true});
        else if(typeof window.__umSelect==='function'){ window.__umSelect({kind:2,idx:idx}); if(window.__umObserveC2) __umObserveC2(idx); }
      }finally{ fromList=null; }
    }
    sig=''; c2();
  }
  unify();
  setInterval(()=>{ c2(); skel(); },1200);
  const hn=$('hub-nav'); if(hn) new MutationObserver(()=>{ setTimeout(()=>{ sig=''; c2(); skel(); },700); }).observe(hn,{childList:true});

  /* ---------- 4 : squelette Santé (remplaçable par loader-v2 de Claude) ---------- */
  const SMETA={"v1g": {"format": "sante-pack-index/1g", "source_file": "u5mr.csv", "rows": 67210, "shards": 269, "header": ["REF_AREA", "INDICATOR", "SEX", "WEALTH_QUINTILE", "DATA_SOURCE", "COUNTRY_NOTES", "UNIT_MEASURE", "TIME_PERIOD", "OBS_VALUE", "REF_PERIOD", "LOWER_BOUND", "UPPER_BOUND", "OBS_STATUS"], "dict_columns": {"INDICATOR": 1, "SEX": 3, "WEALTH_QUINTILE": 6, "DATA_SOURCE": 1, "COUNTRY_NOTES": 9, "UNIT_MEASURE": 1, "TIME_PERIOD": 94, "REF_PERIOD": 1, "OBS_STATUS": 2}, "indicator": ["CME_MRY0T4"], "unit": ["D_PER_1000_B"], "sex": ["_T", "F", "M"], "quintile": ["Q1", "Q2", "Q3", "Q4", "Q5", "_T"], "time": ["1931", "2024"], "data_source": ["UN_IGME"], "zones": {"America": 37, "Middle East": 20, "East": 29, "South Pacific": 14, "Africa": 48, "_NON_RATTACHE": 73, "Europe": 48}, "pack_file": "sante-paquets-v1g_u5mr.zip (ÉCHANGE 1gUthN6-…)"}, "v13": {"levels": ["world", "zone", "country", "region (NUTS2 / US state / CA province / AU SA4 & state / NZ regional council / BR UF / JP prefecture / ZA province / DHS survey region / OPHI region)", "district / municipality / county (IN district – NITI; MX municipio – INEGI code; US county – FIPS)", "city (US Census place – PLACES; AU LGA 2021; GB local authority; Urban Audit city; US MSA; CA CMA)", "ward (GB electoral ward – ONS code) — NEW v1.3, sub-city"], "cell_key": "INDICATOR|SEX|AGE|QUINTILE", "value_record": ["value", "unit", "year", "flag", "source", "table", "url"], "gap": {"status": "OPEN", "tag": "[INCOMPLET]"}}};
  const LAT='/plumb-dump-data/lattice/';
  let santeEl=null, santeClosed=false, fbEl=null, fbClosed=false;
  function badge(p){ return p<25?'<span class="um-gap-badge">LACUNE / GAP</span>':''; }
  function santeHTML(cov,gaps){
    const byF={}; (cov||[]).forEach(r=>{ (byF[r.field]=byF[r.field]||{label:r.label,z:{}}).z[r.zone]=r.pct; });
    const zones=['Africa','America','East','Europe','Middle East','South Pacific'];
    const ftab=Object.keys(byF).map(f=>'<tr><td>'+esc(byF[f].label)+'</td>'+zones.map(z=>{ const p=byF[f].z[z]; return '<td>'+(p==null?'<span class="inc">[INCOMPLET]</span>':p.toFixed(1)+' %'+badge(p))+'</td>'; }).join('')+'</tr>').join('');
    const g=(gaps||[]).map(x=>'<li><span class="um-gap-badge">LACUNE / GAP</span>'+esc(x.section)+' : '+Number(x.coverage_pct_all).toFixed(1)+' % <span class="inc">'+esc(x.tag||'')+'</span></li>').join('');
    const v=SMETA.v1g, t=SMETA.v13;
    return '<button type="button" class="x" data-x="sante" title="Replier">×</button>'
      +'<div class="um-ribbon"><span>SQUELETTE, EN ATTENTE DE LOADER-V2 (CLAUDE)</span></div>'
      +'<h3>Santé · squelette de ce qui est représentable</h3>'
      +'<div class="sub">Structure et forme des données seulement, tirées des sources déjà en main : treillis v1.4 (<a href="'+LAT+'" target="_blank" rel="noopener">'+LAT+'</a>, gaps_v1.4.json, coverage_by_field_v1.4.csv) et schémas des paquets de Claude (values_v1.3 = v1 ; '+esc(v.pack_file)+' = v1g ; chargeur v2). Aucune valeur affichée : les cases vides sont <span class="inc">[INCOMPLET]</span>. Non fonctionnel.</div>'
      +'<div class="lvl">ÉTAGES (cell-schema v1.3)</div><ol>'+t.levels.map(l=>'<li>'+esc(l)+' <span class="inc">[INCOMPLET]</span></li>').join('')+'</ol>'
      +'<div class="lvl">CELLULE · clé '+esc(t.cell_key)+' · enregistrement : '+t.value_record.map(esc).join(', ')+' · lacune : '+esc(t.gap.status)+' '+esc(t.gap.tag)+'</div>'
      +'<div class="lvl">CHAMPS × ZONES · couverture (seuil 25 %)</div><table><tr><th>Champ</th>'+zones.map(z=>'<th>'+esc(z)+'</th>').join('')+'</tr>'+(ftab||'<tr><td colspan="7"><span class="inc">coverage_by_field_v1.4.csv non lu [INCOMPLET]</span></td></tr>')+'</table>'
      +'<div class="lvl">LACUNES (gaps_v1.4.json)</div><ul>'+(g||'<li><span class="inc">[INCOMPLET]</span></li>')+'</ul>'
      +'<div class="lvl">PAQUET v1g · '+esc(v.format)+' · source '+esc(v.source_file)+' · '+v.rows.toLocaleString('fr-CA')+' lignes · '+v.shards+' paquets</div>'
      +'<table><tr><th>Colonne</th><th>Forme</th><th>Valeur</th></tr>'+v.header.map(c=>'<tr><td>'+esc(c)+'</td><td>'+(v.dict_columns[c]!=null?'dictionnaire · '+v.dict_columns[c]+' modalité(s)':'valeur brute')+'</td><td><span class="inc">[INCOMPLET]</span></td></tr>').join('')+'</table>'
      +'<div class="sub">Indicateur '+esc(v.indicator.join(', '))+' · unité '+esc(v.unit.join(', '))+' · sexe '+esc(v.sex.join(' / '))+' · quintiles '+esc(v.quintile.join(' / '))+' · période '+esc(v.time[0])+'–'+esc(v.time[1])+' · source '+esc(v.data_source.join(', '))+' · paquets par zone : '+Object.keys(v.zones).map(z=>esc(z)+' '+v.zones[z]).join(', ')+'.</div>'
      +'<div class="sub">Remplaçable : window.UM_SANTE_SKELETON.hide() ; ne s\u2019affiche pas si window.UM_SANTE_LOADER existe.</div>';
  }
  let santeData=null;
  function loadSante(){
    if(santeData) return Promise.resolve(santeData);
    return Promise.all([fetch(LAT+'v1.4/coverage_by_field_v1.4.csv').then(r=>r.ok?r.text():'').catch(()=>''), fetch(LAT+'v1.4/gaps_v1.4.json').then(r=>r.ok?r.json():null).catch(()=>null)])
      .then(([csv,gj])=>{ const rows=[]; csv.split('\n').slice(1).forEach(l=>{ const m=l.match(/^([^,]+),"([^"]*)",([^,]+),\d+,\d+,([\d.]+),/); if(m) rows.push({field:m[1],label:m[2],zone:m[3],pct:+m[4]}); });
        santeData={cov:rows,gaps:gj&&gj.gaps}; return santeData; });
  }
  function centerName(){ const c=$('hub-center'); return c?c.textContent.trim():''; }
  function chip(id,label,onclick){ let c=$(id); const st=$('stage'); if(!st) return null; if(!c){ c=document.createElement('button'); c.type='button'; c.id=id; c.className='um-skel-chip'; c.textContent=label; c.onclick=onclick; st.appendChild(c); } return c; }
  window.UM_SANTE_SKELETON={show:()=>{santeClosed=false;skel();},hide:()=>{santeClosed=true;skel();},get el(){return santeEl;}};
  window.UM_FOOTBALL_SKELETON={show:()=>{fbClosed=false;skel();},hide:()=>{fbClosed=true;skel();},get el(){return fbEl;}};
  function skel(){
    const st=$('stage'); if(!st) return;
    const onSante=centerName()==='Santé'&&!window.UM_SANTE_LOADER;
    if(onSante&&!santeClosed){
      if(!santeEl){ santeEl=document.createElement('div'); santeEl.id='um-sante-skel'; santeEl.className='um-skel'; santeEl.innerHTML=santeHTML([],[]); st.appendChild(santeEl);
        loadSante().then(d=>{ if(santeEl){ santeEl.innerHTML=santeHTML(d.cov,d.gaps); wireX(santeEl); } }); }
      wireX(santeEl); santeEl.hidden=false;
    } else if(santeEl) santeEl.hidden=true;
    const sc=onSante&&santeClosed?chip('um-sante-chip','Santé · squelette ▸',()=>{santeClosed=false;skel();}):$('um-sante-chip'); if(sc) sc.hidden=!(onSante&&santeClosed);
    const onFb=typeof CURSYS==='string'&&/^(football|fb-)/.test(CURSYS)&&centerName()!=='Santé';
    if(onFb&&!fbClosed){ if(!fbEl){ fbEl=document.createElement('div'); fbEl.id='um-football-skel'; fbEl.className='um-skel'; fbEl.innerHTML=fbHTML(); st.appendChild(fbEl); } wireX(fbEl); fbEl.hidden=false; }
    else if(fbEl) fbEl.hidden=true;
    const fc=onFb&&fbClosed?chip('um-football-chip','Football · squelette ▸',()=>{fbClosed=false;skel();}):$('um-football-chip'); if(fc) fc.hidden=!(onFb&&fbClosed);
  }
  function wireX(el){ const x=el.querySelector('[data-x]'); if(x&&!x.dataset.w){ x.dataset.w='1'; x.addEventListener('click',()=>{ if(x.dataset.x==='sante') santeClosed=true; else fbClosed=true; skel(); },{signal:new AbortController().signal}); } } /* v20.91.1 : signal propre, survit à switchSys */

  /* ---------- 5 : squelette Football (EN CONSTRUCTION) ---------- */
  function fbHTML(){
    const fb=(typeof LIB!=='undefined')&&LIB.find(x=>x.id==='football'); const d=fb&&fb.data;
    const n=d&&d.t?d.t.length:0, cols=d&&d.cols||[];
    const confs={}, leagues={}; (d&&d.t||[]).forEach(t=>{ if(t.g&&t.g[1]) confs[t.g[1]]=1; if(t.a) leagues[String(t.a).split(' → ')[0]]=1; });
    const has=k=>cols.indexOf(k)>=0;
    const L=[
      ['Confédération','nom, sigle',Object.keys(confs).length?100:0,Object.keys(confs).length+' dans les données du Hub'],
      ['Ligue / compétition','nom, pays, niveau, saison',Object.keys(leagues).length?100:0,Object.keys(leagues).length+' ligues (saison T₀) dans les données du Hub'],
      ['Club / sélection','nom, sigle, pays, confédération',n?100:0,n+' clubs (données du Hub)'],
      ['Sélection nationale','nom, confédération, classement',0,''],
      ['Effectif / joueurs','nom, poste, numéro, nationalité, âge',0,''],
      ['Matchs / calendrier','date, domicile, extérieur, stade, compétition',0,''],
      ['Résultats','score, buteurs, cartons',0,''],
      ['Classements','rang, points, joués, G/N/P, buts pour/contre',['pos','pts','pld','wp','dp','lp','gfm','gam'].filter(has).length/8*100,'colonnes présentes : '+['pos','pts','pld','wp','dp','lp','gfm','gam'].filter(has).join(', ')],
      ['Stats équipe','points par match, différence de buts',['ppg','gdm'].filter(has).length/2*100,'colonnes présentes : '+['ppg','gdm'].filter(has).join(', ')],
      ['Stats joueur','buts, passes, minutes, cartons',0,''],
      ['Transferts','joueur, de, vers, date, montant',0,''],
      ['Stades','nom, ville, capacité',0,'']];
    const rows=L.map(x=>'<tr><td>'+esc(x[0])+'</td><td>'+esc(x[1])+'</td><td>'+Math.round(x[2])+' %'+badge(x[2])+'</td><td>'+(x[2]>0?esc(x[3]):'<span class="ex">EXEMPLE</span> <span class="inc">[INCOMPLET]</span>')+'</td></tr>').join('');
    const ex='<table><tr><th>Joueur</th><th>Poste</th><th>N°</th><th>Nationalité</th><th>Âge</th></tr>'+[1,2,3].map(i=>'<tr><td><span class="ex">EXEMPLE</span> Joueur '+i+'</td><td><span class="inc">[INCOMPLET]</span></td><td><span class="inc">[INCOMPLET]</span></td><td><span class="inc">[INCOMPLET]</span></td><td><span class="inc">[INCOMPLET]</span></td></tr>').join('')+'</table>';
    return '<button type="button" class="x" data-x="fb" title="Replier">×</button>'
      +'<div class="um-ribbon"><span>EN CONSTRUCTION</span></div>'
      +'<h3>Football · squelette de tout ce que le système contiendra</h3>'
      +'<div class="sub">Confédération → ligue / compétition → club / sélection → effectif / joueurs, puis matchs, résultats, classements, statistiques, transferts, stades. Non fonctionnel, à raffiner. Couverture calculée sur les données du Hub déjà servies (classements finaux, '+n+' clubs, colonnes : '+esc(cols.join(', '))+'). Aucun nom ni chiffre inventé : tout exemple est marqué <span class="ex">EXEMPLE</span>, tout manque <span class="inc">[INCOMPLET]</span>.</div>'
      +'<table><tr><th>Étage / bloc</th><th>Champs</th><th>Couverture</th><th>État</th></tr>'+rows+'</table>'
      +'<div class="lvl">EFFECTIF · forme d\u2019une ligne</div>'+ex
      +'<div class="lvl">MATCH · forme d\u2019une ligne</div><table><tr><th>Date</th><th>Domicile</th><th>Score</th><th>Extérieur</th><th>Stade</th></tr><tr><td><span class="ex">EXEMPLE</span></td><td>Club A</td><td><span class="inc">[INCOMPLET]</span></td><td>Club B</td><td><span class="inc">[INCOMPLET]</span></td></tr></table>';
  }
})();

/* 28 nov 9:19 — agrégats au-dessus des couches déjà là. Classe 3 exclue de cette liste (bornes). Trois états : visible, fantôme, masqué. */
(function(){
  const st=new Map();
  const vol=new Map();
  const tyByIdx=new Map();
  const TYN={sec:'secteurs',cty:'pays',ind:'industries',genre:'genres',key:'tonalités',mode:'modes',conf:'conférences',div:'divisions',club:'clubs',nat:'nationalités',pos:'positions',assoc:'associations',league:'ligues'};
  const NEXT={on:'ghost',ghost:'off',off:'on'};
  const WORD={on:'visible',ghost:'fantôme',off:'masqué'};
  let mines=[];
  function loadMines(){ try{ const a=JSON.parse(localStorage.getItem('um.myClass2.v1')||'[]'); mines=Array.isArray(a)?a:[]; }catch(e){ mines=[]; } return mines; }
  function sys(){ try{ return window.__umAggSys?window.__umAggSys():''; }catch(e){ return ''; } }
  function keyOf(key){ return key.indexOf('mine:')===0?key:sys()+'|'+key; }
  /* v21.40 (Éric, chat, 4 Dec 2026, 22 h 06: « erase all doublons in panels »). Classe 1, each Classe 2 type and Classe 4 had
     two switches: the row here (Variations / Agrégats: visible · fantôme · masqué) and the engine layer of « Couches ». Both
     had to be on to draw, and they could disagree (a type checked here, unchecked there, drawn nowhere). One switch is kept,
     the row here; it now drives the layer too (masqué = layer off, visible or fantôme = layer on) and shows the true state.
     The « Couches » copy of that switch is hidden (code kept, id kept, class um-dup); every other layer stays in « Couches ». */
  function layerOf(key){ return key==='1'?'c1':key==='4'?'c4':key.indexOf('2ty:')===0?key.slice(4):null; }
  function layerEl(key){ const k=layerOf(key); return k?document.getElementById('ly-'+k):null; }
  function setLayer(key,on){
    const el=layerEl(key); if(!el||el.checked===on) return;
    el.checked=on; el.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function effState(key){ const el=layerEl(key); return el&&!el.checked?'off':stateOf(key); }
  function hideDupLayers(){
    const lay=document.getElementById('layers'); if(!lay) return;
    const have={}; document.querySelectorAll('input[data-agg]').forEach(function(i){ const k=layerOf(i.dataset.agg); if(k) have[k]=1; });
    lay.querySelectorAll('label').forEach(function(lab){
      const input=lab.querySelector('input'); if(!input) return;
      const dup=!!have[(input.id||'').replace(/^ly-/,'')];
      lab.classList.toggle('um-dup',dup);
      const nx=lab.nextElementSibling; if(nx&&nx.classList&&nx.classList.contains('um-sel')) nx.classList.toggle('um-dup',dup);
    });
  }
  window.__umHideDupLayers=hideDupLayers;
  function of(kind,idx){
    const s=sys();
    if((kind===1||kind===2)&&st.has(s+'|'+kind+':'+idx)) return st.get(s+'|'+kind+':'+idx);
    if(kind===2){ const ty=tyByIdx.get(s+'|'+idx); if(ty&&st.has(s+'|2ty:'+ty)) return st.get(s+'|2ty:'+ty); }
    if(kind===1||kind===2){
      for(let i=0;i<mines.length;i++){
        const m=mines[i], v=st.get('mine:'+m.id);
        if(!v||!m.parts) continue;
        if(m.parts.some(p=>p.kind===kind&&p.idx===idx&&(!p.sys||p.sys===s))) return v;
      }
    }
    if(st.has(s+'|'+kind)) return st.get(s+'|'+kind);
    return 'on';
  }
  function volKey(key,which){ return (key.indexOf('mine:')===0?key:keyOf(key))+'|'+which; }
  function volOwn(key,which){ const v=vol.get(volKey(key,which)); return v==null?1:v; }
  function volSet(key,which,v){
    const k=volKey(key,which);
    if(Math.abs(v-1)<0.02) vol.delete(k); else vol.set(k,v);
  }
  function volOf(kind,idx,which){
    loadMines();
    const s=sys();
    let v=vol.get(s+'|'+kind+':'+idx+'|'+which);
    if(v==null) v=1;
    for(let i=0;i<mines.length;i++){
      const m=mines[i], mv=vol.get('mine:'+m.id+'|'+which);
      if(mv==null||!m.parts) continue;
      if(m.parts.some(function(p){ return p.kind===kind&&p.idx===idx&&(!p.sys||p.sys===s); })) v*=mv;
    }
    return v;
  }
  window.__umAgg={
    of:of,
    vol:volOf,
    any:function(s){
      const pre=sys()+'|';
      for(const [k,v] of st){ if(v===s&&(k.indexOf('mine:')===0||k.indexOf(pre)===0)) return true; }
      return false;
    }
  };
  /* v21.31 (Éric, voice, 2 Dec 2026 01:01): the ghost state reaches every place where a ghost can exist: an API on the same
     visible / ghost / masqué states, used by the Class 2 and Class 1 lists, the creations and the selection strip. */
  window.__umAggState={
    get:function(key){ return stateOf(key); },
    set:function(key,state){
      const k=keyOf(key);
      if(state==='on') st.delete(k); else st.set(k,state);
      loadMines();
      if(window.__umAggRefresh) window.__umAggRefresh();
      render();
      if(window.__umGhostSync) window.__umGhostSync();
    },
    toggleGhost:function(key){ window.__umAggState.set(key, stateOf(key)==='ghost'?'on':'ghost'); }
  };
  function activateAllC2(){
    const s=sys();
    for(const k of [...st.keys()]){
      if(k===s+'|2'||k.indexOf(s+'|2:')===0||k.indexOf(s+'|2ty:')===0||k.indexOf('mine:')===0) st.delete(k);
    }
    loadMines();
    if(window.__umActivateC2) window.__umActivateC2();
    if(window.__umAggRefresh) window.__umAggRefresh();
    render();
  }
  window.__umActivateAllC2=activateAllC2;
  const css=document.createElement('style'); css.id='um-agg-css';
    css.textContent='#right{overflow:auto}'
    +'#um-c2-pin{position:static;flex:0 0 auto;display:flex;flex-direction:column;height:auto;min-height:0;max-height:none;overflow:visible;border:1px solid #e8c872;border-radius:8px;background:#0a1019}'
    /* v21.29: right column locked left, Class 2 first, Agrégats compact (collapsed, one click opens) */
    +'#um-c2-pin>#um-u-c2{border-top:0;border-bottom:1px solid #2a3340;padding:6px 9px;justify-content:flex-start;align-content:flex-start}'
    +'#um-c2-pin .um-u-row,#um-agg,#um-agg .um-row,#um-agg .um-gset .um-grow,#hub-nav{justify-content:flex-start;text-align:left}'
    +'#um-agg .um-agg-tg{flex:1 1 100%;display:block;width:100%;margin:0;padding:2px 0;text-align:left;background:transparent;border:0;border-radius:0;cursor:pointer;font:700 11px/1.3 system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#e8c872}'
    +'#um-agg.um-agg-closed{padding:4px 9px;border-bottom:0}'
    +'#um-agg.um-agg-empty{display:none}'
    +'#um-agg.um-agg-closed>:not(.um-agg-tg){display:none!important}'
    +'#um-agg{display:flex;flex-wrap:wrap;gap:4px 8px;padding:6px 9px;overflow:visible;flex:0 0 auto;min-height:0;max-height:none;border-bottom:1px solid #2a3340}'
    +'#um-c2-pin #um-u-mine{flex:0 0 auto;background:#0a1019}'
    +'#um-act-c2b,#um-ghost-c2,#um-hide-c2{flex:0 0 auto;font:700 12px/1.25 system-ui,sans-serif;color:#05080d;background:#e8c872;border:2px solid #fff;border-radius:6px;padding:6px 8px;cursor:pointer}'
    +'#um-agg .um-u-h{flex:1 1 100%;font:700 11px/1.3 system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#e8c872}'
    +'#um-agg label{font:600 12px/1.3 system-ui,sans-serif}'
    +'#um-agg .um-gset{flex:1 1 100%;display:flex;flex-direction:column;gap:4px;padding:4px 0 2px;border-bottom:1px solid #334}'
    +'#um-agg .um-gset .um-grow{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center}'
    +'#um-agg input:indeterminate{accent-color:#b388ff}'
    +'#um-agg .um-row{flex:1 1 100%;display:flex;align-items:center;gap:4px;min-width:0}'
    +'#um-agg .um-row>.chk{flex:0 1 auto;min-width:0}'
    +'#um-agg .um-c1head{position:static;background:transparent}'
    +'#um-agg .um-c2-exp{flex:1 1 auto;min-width:0;text-align:left;font:700 13px/1.25 system-ui,sans-serif;color:#dbe3ee;background:transparent;border:1px solid #334;border-radius:6px;padding:4px 8px;cursor:pointer}'
    +'#um-agg .um-nest{flex:1 1 100%;display:flex;flex-direction:column;gap:4px;margin:0 0 6px 14px;padding-left:8px;border-left:2px solid #e8c872}'
    +'#um-agg .um-loose{flex:1 1 100%}'
    +'#layers .um-dup{display:none!important}' /* v21.40: the Couches copy of a switch kept on Variations / Agrégats */
    +'@media (max-width:980px){#um-c2-pin{position:static;left:auto;right:auto;bottom:auto;width:auto;height:auto;max-height:none;box-shadow:none}#bridget-panel{position:static;left:auto;right:auto;width:auto;max-height:none;z-index:auto}}';
  document.head.appendChild(css);
  function paint(input,state,label){
    input.indeterminate=state==='ghost';
    input.checked=state!=='off';
    input.setAttribute('aria-checked',state==='ghost'?'mixed':state==='on'?'true':'false');
    input.setAttribute('aria-label',label+', '+WORD[state]);
  }
  function stateOf(key){
    const k=keyOf(key);
    if(st.has(k)) return st.get(k);
    if(key.indexOf('2:')===0){
      const ty=tyByIdx.get(sys()+'|'+key.slice(2));
      if(ty&&st.has(sys()+'|2ty:'+ty)) return st.get(sys()+'|2ty:'+ty);
      if(st.has(sys()+'|2')) return st.get(sys()+'|2');
    }
    if(key.indexOf('2ty:')===0 && st.has(sys()+'|2')) return st.get(sys()+'|2');
    if(key.indexOf('mine:')===0 && st.has(sys()+'|2')) return st.get(sys()+'|2');
    if(key.indexOf('1:')===0 && st.has(sys()+'|1')) return st.get(sys()+'|1');
    return 'on';
  }
  function cycle(key){
    const k=keyOf(key);
    const n=NEXT[stateOf(key)];
    if(n==='on') st.delete(k); else st.set(k,n);
    loadMines();
    if(window.__umAggRefresh) window.__umAggRefresh();
    const gv=document.getElementById('gvBox');
    if(gv&&window.__umAgg.any('ghost')) gv.hidden=false;
    render();
  }
  let openedFor='';
  function observedC2(){ return window.__umObservedC2?__umObservedC2():null; }
  /* v21.72 (Éric, voix, 14 déc. 2026 : un seul volume) : volControls (curseurs .um-v par objet, jamais appelés depuis v21.30) retiré ; le volume unique est celui de l'en-tête (#volSel, #vol). */
  function row(parent,key,label,withVol){
    const hold=withVol?document.createElement('div'):null;
    if(hold){ hold.className='um-row'; if(key==='1') hold.classList.add('um-c1head'); parent.appendChild(hold); }
    const lab=document.createElement('label'); lab.className='chk';
    const input=document.createElement('input'); input.type='checkbox'; input.dataset.agg=key;
    paint(input,effState(key),label);
    input.addEventListener('click',function(e){
      e.preventDefault();
      if(key==='2'&&window.__umSetClass2){ window.__umSetClass2(NEXT[stateOf('2')]); return; } /* v21.41: the whole Classe 2, sub-states cleared */
      if(!layerOf(key)){ cycle(key); return; }
      /* v21.40: one switch — a masked layer comes back visible; otherwise the usual cycle, then the layer follows */
      const el=layerEl(key);
      if(el&&!el.checked){ st.delete(keyOf(key)); setLayer(key,true); if(window.__umAggRefresh) window.__umAggRefresh(); render(); return; }
      cycle(key); setLayer(key,stateOf(key)!=='off');
    });
    lab.appendChild(input);
    lab.appendChild(document.createTextNode(' '+label));
    const item=key.indexOf('2:')===0||key.indexOf('1:')===0;
    if(item||key==='1'||key==='4'){
      lab.draggable=true;
      lab.addEventListener('dragstart',function(e){
        const kind=key.indexOf('1')===0?1:key==='4'?4:2;
        const idx=item?+key.slice(2):0;
        e.dataTransfer.setData('text/plain',JSON.stringify({kind:kind,idx:idx,name:label}));
        e.dataTransfer.effectAllowed='copy';
      });
    }
    (hold||parent).appendChild(lab);
    const one=key==='4'?{kind:4,idx:0}:key.indexOf('1:')===0?{kind:1,idx:+key.slice(2)}:key.indexOf('2:')===0?{kind:2,idx:+key.slice(2)}:null;
    let mineRef=null;
    if(key.indexOf('mine:')===0){
      const id=key.slice(5), m=mines.find(function(x){ return x.id===id; });
      const p=m&&m.parts&&m.parts[0];
      if(p) mineRef={kind:p.kind, idx:p.idx};
    }
    const sel=one||mineRef?window.__umSelBtn(one||mineRef, label):(key==='1'||key==='2'||key.indexOf('2ty:')===0)?window.__umSelGroup(key, label):null;
    if(sel) (hold||parent).appendChild(sel);
    /* v21.30 (Éric, voice, 2 Dec 2026 01:01): the per-row volumes (ov / gv ranges) are gone; one volume and its selector sit on the top bar. */
  }
  let sig='';
  let aggOpen=true; /* v21.30: Agrégats now holds only multi-choice lists (types, creations); open, one click closes it */
  function pinHost(){
    const right=document.getElementById('right');
    if(!right) return null;
    let host=document.getElementById('um-c2-pin');
    if(!host){ host=document.createElement('div'); host.id='um-c2-pin'; }
    const body=document.getElementById('um-right-body'); /* v22.09 : le corps défilant sous Diagnostic · Fiche */
    if(body&&body.parentNode===right){ if(host.parentNode!==body) body.insertBefore(host, body.firstChild); }
    else if(right.firstChild!==host) right.insertBefore(host, right.firstChild);
    /* v21.29 (Éric, voice, 30 Nov 2026: the primary Class 2 entry first, at the top of the column): « Classe 2 · objets »
       (#um-u-c2, v20.91 row) sits first in the pinned column, before Agrégats. Same element, same handlers; only its place moves. */
    const c2r=document.getElementById('um-u-c2');
    if(c2r&&host.firstChild!==c2r) host.insertBefore(c2r, host.firstChild);
    return host;
  }
  function render(){
    const host=pinHost();
    if(!host||typeof window.__umAggregates!=='function') return;
    let data; try{ data=__umAggregates(); }catch(e){ return; }
    let bar=document.getElementById('um-varbar'); if(!bar) bar=null;
    let box=document.getElementById('um-agg');
    if(!box){ box=document.createElement('div'); box.id='um-agg'; box.setAttribute('aria-label','Agrégats, trois états : visible, fantôme, masqué'); }
    if(box.parentNode!==host) host.insertBefore(box, host.firstChild);
    box.textContent=''; if(bar) bar.textContent='';
    const B=bar||box; /* v21.30: Classe 1 / 2 / 4, « toute la Classe 2 » and the ghost toggles live on the top bar */
    /* v21.29: Agrégats, compact. Collapsed by default under « Classe 2 · objets »; one click on this line opens everything it held
       (volumes des fantômes, Classe 1, Classe 2, boutons toute la Classe 2, types, créations, Classe 4). Nothing removed. */
    box.classList.toggle('um-agg-closed',!aggOpen);
    const h=document.createElement('button'); h.type='button'; h.className='um-u-h um-agg-tg'; h.id='um-agg-tg';
    h.setAttribute('aria-expanded',aggOpen?'true':'false'); h.setAttribute('aria-controls','um-agg');
    h.textContent=(aggOpen?'▾ ':'▸ ')+'Agrégats · visible / fantôme / masqué';
    h.title='Un clic : ouvrir / fermer les agrégats';
    h.addEventListener('click',function(){
      aggOpen=!aggOpen;
      box.classList.toggle('um-agg-closed',!aggOpen);
      h.setAttribute('aria-expanded',aggOpen?'true':'false');
      h.textContent=(aggOpen?'▾ ':'▸ ')+'Agrégats · visible / fantôme / masqué';
    });
    box.appendChild(h);
    /* v21.30: the per-class ghost volumes (« Volume des fantômes ») are gone — one volume, one selector (top bar). The ghost
       on / off of Classes 1, 2 and 4 stays: three toggles on the variation bar. */
    const gc=window.__umGhostClass?__umGhostClass.get():{on:{1:true,2:true,4:true}};
    const gset=document.createElement('span'); gset.className='um-gset'; gset.setAttribute('aria-label','Fantôme par classe');
    [1,2,4].forEach(function(k){
      const lab=document.createElement('label'); lab.className='chk';
      const input=document.createElement('input'); input.type='checkbox'; input.id='um-g'+k; input.checked=gc.on[k]!==false;
      input.setAttribute('aria-label','Fantôme Classe '+k);
      input.addEventListener('change',function(){ if(window.__umGhostClass) __umGhostClass.setOn(k,input.checked); });
      /* v21.51 (Éric, chat, 7 Dec 2026, 23 h 45: « Fusionne les commandes en double du bandeau »): the word « Fantôme » was
         written three times in a row (« Fantôme Classe 1 », « Fantôme Classe 2 », « Fantôme Classe 4 »). One caption « Fantôme · Classe »,
         then the three switches « 1 · 2 · 4 ». Same inputs (#um-g1, #um-g2, #um-g4), same names for screen readers. */
      lab.title='Fantôme Classe '+k;
      lab.appendChild(input); lab.appendChild(document.createTextNode(' '+k));
      gset.appendChild(lab);
    });
    { const cap=document.createElement('b'); cap.className='um-gcap'; cap.textContent='Fantôme · Classe'; gset.insertBefore(cap, gset.firstChild); }
    const t0=performance.now();
    const probe=window.__umProbe?__umProbe():null;
    if(probe&&openedFor!==probe.sys){
      openedFor=probe.sys;
      const view=probe.sel&&probe.sel.kind===2?probe.sel.idx:(probe.focus&&probe.focus.kind===2?probe.focus.idx:-1);
      if(view>=0&&window.__umObserveC2) __umObserveC2(view);
    }
    if(bar){ const vh=document.createElement('span'); vh.className='um-u-h'; vh.textContent='Variations'; bar.appendChild(vh); }
    row(B,'1','Classe 1',true);
    row(B,'2','Classe 2');
    const act=document.createElement('button'); act.type='button'; act.id='um-act-c2b'; act.textContent='Activer toute la Classe 2';
    act.addEventListener('click', activateAllC2);
    act.classList.add('um-vb'); B.appendChild(act);
    function setClass2(state){
      const s=sys();
      for(const k of [...st.keys()]){
        if(k===s+'|2'||k.indexOf(s+'|2:')===0||k.indexOf(s+'|2ty:')===0||k.indexOf('mine:')===0) st.delete(k);
      }
      if(state!=='on') st.set(s+'|2', state);
      loadMines();
      if(window.__umAggRefresh) window.__umAggRefresh();
      render();
    }
    const ghostAll=document.createElement('button'); ghostAll.type='button'; ghostAll.id='um-ghost-c2'; ghostAll.textContent='Fantôme toute la Classe 2';
    ghostAll.addEventListener('click', function(){ setClass2('ghost'); });
    const hideAll=document.createElement('button'); hideAll.type='button'; hideAll.id='um-hide-c2'; hideAll.textContent='Masquer toute la Classe 2';
    hideAll.addEventListener('click', function(){ setClass2('off'); });
    ghostAll.classList.add('um-vb'); hideAll.classList.add('um-vb');
    /* v21.41 (Éric, voice, 4 Dec 2026, 22 h 32: « il ne doit plus y avoir aucun doublon »): « Fantôme toute la Classe 2 » and
       « Masquer toute la Classe 2 » repeated the Classe 2 switch beside them (visible · fantôme · masqué). That switch now sets the
       whole Classe 2 the same way (sub-states cleared); the two buttons are built but no longer placed. */
    window.__umSetClass2=setClass2;
    B.appendChild(gset);
    /* v21.27 (Éric, voice, 30 Nov 2026: the right panel holds only what is useful, reactive with the scene, no endless lists).
       The per-object list of every Class 2 of the system (v21.12, nested in v21.21) and the « Sans Classe 2 » list of every
       Class 1 (v21.21) are no longer drawn here. The Class 2 objects the scene shows are in « Classe 2 · objets » (#um-u-c2),
       the v20.91 row, where a click opens a Class 2 and lists its visible members under it. Type rows and states stay. */
    const byTy={};
    const seenObj={};
    (data.c2||[]).forEach(function(c){
      if(seenObj[c.idx]) return; seenObj[c.idx]=1;
      if(c.ty) tyByIdx.set(sys()+'|'+c.idx, c.ty);
      const ty=c.ty||'';
      (byTy[ty]=byTy[ty]||[]).push(c);
    });
    Object.keys(byTy).forEach(function(ty){
      if(ty) row(box,'2ty:'+ty,'Classe 2 · '+((window.__umTypeLabel&&__umTypeLabel(ty))||TYN[ty]||ty)); /* v21.49: a floor may name its own type */
    });
    const here=sys();
    const seenMineRow={};
    loadMines().forEach(function(c){
      if(!c||!c.id||!c.name||seenMineRow[c.id]) return; seenMineRow[c.id]=1;
      if(!(window.__umMineHome&&__umMineHome(c)===here)) return; /* v21.81: a creation shows only in its home field */
      row(box,'mine:'+c.id,'✦ '+c.name,true);
    });
    row(B,'4','Classe 4 · '+(data.c4||'objet central'));
    /* v21.41: in selection mode the selection's visibility (chips, fantôme, masquer, volume, réinitialiser) sits on this bar */
    /* v21.30: the panel keeps only what is chosen among several (types, creations); empty, the block is not drawn. */
    box.classList.toggle('um-agg-empty',box.children.length<=1);
    if(window.__umPickSync) window.__umPickSync();
    hideDupLayers();
    window.__umAggRenderMs=Math.round(performance.now()-t0);
  }
  function tick(){
    if(typeof window.__umAggregates!=='function') return;
    pinHost();
    let data; try{ data=__umAggregates(); }catch(e){ return; }
    const s=sys()+'|'+(data.c1Items||[]).length+'|'+(data.c2||[]).map(function(c){ return c.idx+':'+c.name; }).join('|')+'|'+(localStorage.getItem('um.myClass2.v1')||'')
      +'|'+[...document.querySelectorAll('#layers input[id^="ly-"]')].map(function(i){ return i.checked?1:0; }).join(''); /* v21.40: a layer changed elsewhere repaints its row */
    if(s!==sig){ sig=s; render(); }
    if(window.__umDecorateLayers) window.__umDecorateLayers();
    hideDupLayers();
  }
  window.__umObsSync=function(){
    render();
    if(window.__umC2RowSync) window.__umC2RowSync(); /* v21.27: the observed Class 2 opens in « Classe 2 · objets » */
  };
  setInterval(tick,800);
  tick();
})();

/* v20.91.1 — Éric, 22 nov 2026 13:59 (Toronto, voix) : « ＋ Créer / Create » au bas de la rangée « Classe 2 · objets ».
   Le compositeur liste les objets RÉELS du moteur au niveau affiché (window.__umProbe().visible : Classe 1 et Classe 2,
   avec leur indice moteur) ; rien n'est inventé. On nomme une Classe 2 à soi, rangée dans le sous-groupe visible
   « Mes créations · Classe 2 » (badge ✦). Un clic : sélection par le crochet public du moteur (__umSelect) du premier
   composant présent au niveau affiché ; deux clics : sa fiche (composants) dans « Fiche ». Stockage : localStorage
   seulement (clé um.myClass2.v1) — aucune requête réseau, aucun serveur, aucun courriel. Seules les créations de
   l'utilisateur ont un « × » ; les objets du moteur ne sont jamais retirés. Bloc autonome : #um-u-mine, placé juste
   sous #um-u-c2 dans #um-rg-couches. loader-v2 ne doit pas l'écraser. */
(function(){
  /* 28 nov 9:19 : Éric rétablit la création d'agrégat (v20.91.1, 5b78f91). Pas de glisser-déposer dans l'historique : le compositeur coche les objets. */
  const $=id=>document.getElementById(id);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const KEY='um.myClass2.v1';
  /* engine.js (l.3–6) attache à chaque écouteur le signal d'abandon du boot en cours, coupé à chaque switchSys ;
     un signal à nous, jamais coupé, garde ces écouteurs vivants d'un niveau à l'autre. */
  const KEEP={signal:new AbortController().signal};
  if(!window.__umMineHome) window.__umMineHome=function(c){ if(!c) return ''; if(c.home) return String(c.home);
    const ss=[...new Set((c.parts||[]).map(p=>p&&p.sys).filter(Boolean))]; if(ss.length===1) return String(ss[0]);
    if(/^patat$/i.test(String(c.name||'').trim())) return 'nhl'; return ''; };
  const loadAll=()=>{ try{ const a=JSON.parse(localStorage.getItem(KEY)||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; } };
  /* v21.81 (Éric, voix, 15 déc. 2026, 20 h 02) : « Mes créations » ne montre que les composites du champ affiché (même règle que le moteur, window.__umMineHome) */
  const homeSys=()=>{ const p=probe(); return p&&p.sys?p.sys:''; };
  const load=()=>loadAll().filter(c=>c&&window.__umMineHome&&__umMineHome(c)===homeSys());
  const save=a=>{ try{ localStorage.setItem(KEY,JSON.stringify(a)); return true; }catch(e){ return false; } };
  const css=document.createElement('style'); css.id='um-v20911-css';
  css.textContent='#um-u-mine{padding-top:3px}'
    +'#um-u-mine .um-mine-item{display:inline-flex;align-items:stretch;border:1px solid #c9a7ff;border-radius:4px;background:#17112a;overflow:hidden}'
    +'#um-u-mine .um-mine-item>button{border:0;border-radius:0;background:none;color:#e4d6ff;font:500 11px/1.25 system-ui,sans-serif;padding:3px 7px}'
    +'#um-u-mine .um-mine-item>button.gh{border:0;border-left:1px solid #4a3a6e;border-radius:0;min-width:0;min-height:0;padding:3px 6px;font:700 12px/1.25 system-ui,sans-serif}'
    +'#um-u-mine .um-mine-item>button.ed{border-left:1px solid #4a3a6e;color:#e4d6ff;padding:3px 6px}'
    +'#um-u-mine .um-mine-item>button.rm{border-left:1px solid #4a3a6e;color:#ffb4a6;padding:3px 6px}'
    +'#um-u-mine .um-mine-item[aria-pressed=true]{border-color:#5fd690}'
    +'#um-mine-new{border:1px dashed #c9a7ff!important;color:#e4d6ff!important;background:#120d20!important;font-weight:700!important}'
    +'#um-mine-comp{flex:1 1 100%;border:1px solid #4a3a6e;border-radius:6px;padding:6px;background:#0e0a18;display:flex;flex-direction:column;gap:5px;font:11px/1.35 system-ui,sans-serif}'
    +'#um-mine-comp input[type=text],#um-mine-comp input[type=search]{width:100%;box-sizing:border-box;font:12px system-ui;padding:4px 6px;border-radius:4px;border:1px solid #3a4756;background:#0b1117;color:#e6e9ee}'
    +'#um-mine-list{max-height:150px;overflow:auto;border:1px solid #26303b;border-radius:4px;padding:2px 4px}'
    +'#um-mine-list label{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    +'#um-mine-list .k{font:600 9px ui-monospace,monospace;color:#8b98ad;margin-right:3px}'
    +'#um-mine-comp .inc{font:600 10px ui-monospace,monospace;color:#e8c872}'
    +'#um-mine-comp .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}'
    +'#um-mine-go:disabled{opacity:.45;cursor:not-allowed}'
    +'#um-mine-fiche{margin:6px 9px;padding:6px 8px;border:1px solid #c9a7ff;border-radius:6px;background:#120d20;color:#e4d6ff;font:12px/1.4 system-ui,sans-serif}'
    +'#um-mine-fiche h4{margin:0 0 4px;font:600 12px system-ui}#um-mine-fiche ul{margin:2px 0 2px 16px;padding:0}';
  document.head.appendChild(css);

  let sel=new Map(); /* clé kind:sys:idx → {kind,idx,name,sys} */
  let open=false, pressed=null;
  /* v21.56 (Éric, voice, 9 Dec 2026, 14 h 15 – 14 h 23): « Create » opens an EMPTY container named for the universe — your dream
     team in Sport, your portfolio in Finance (the other universes keep the generic name until Éric names them). It is filled from
     the right panel (open a Class 2 — division, club, sector… — and pick inside it) or from the scene, with the same multi-selection
     as everywhere (S.pickSet), then « Add the selection ». Saved, the creation manifests as a Class 2 of the system: the engine
     re-reads it and collapses its members like any other card (window.__umRemanifest). Nothing removed: the search list stays, folded. */
  let editId=null;
  /* v21.82 : l'univers se lit sur l'étage affiché (même remontée des parents que universe-bar.js) ; la marque aria-current de la barre
     n'est repeinte qu'au hashchange et restait celle de l'univers précédent quand la rangée « Mes créations » se redessine au changement d'étage (v21.81). */
  const uniOfSys=s=>{ const by=window.UM_FLOOR_BY; let id=s, n=0;
    while(id&&n++<24){ if(id==='world') return 'finance'; if(id==='music') return 'music'; if(id==='art') return 'art'; /* v21.88 : la musique a son propre nom de création (playlist) */ if(id==='health'||String(id).indexOf('sante')===0) return 'sante';
      if(id==='sports'||id==='nhl'||id==='football'||String(id).indexOf('fb-')===0) return 'sport'; if(id==='travel-us'||String(id).indexOf('travel')===0) return 'travel';
      const f=by&&by[id]; if(!f||!f.parent) break; id=f.parent; }
    return ''; };
  const uni=()=>{ const p=probe(); const u=p&&p.sys?uniOfSys(p.sys):''; if(u) return u; const b=document.querySelector('#um-universes [data-universe][aria-current="true"]'); return b?b.getAttribute('data-universe'):''; };
  /* v21.86 (Éric, voix, 16 déc 2026, 1 h 43 – 1 h 44 : « Create stays universal » ; « That's the lock. Gallery in art, observation. ») :
     même outil dans tous les univers, seule l'étiquette change — Art = Galerie, Santé = Observation. Voyage garde le nom générique [À TRANCHER PAR ÉRIC]. */
  /* v21.88 (Éric, voix, 16 déc 2026, ≈ 20 h 30 : « this is my lineup with the name you choose to give it … my trip … my exposition … for art,
     or my playlist for Spotify … my portfolio for finance, and on and on ») : chaque univers nomme ce qu'on y crée ; le nom propre reste celui qu'on lui donne.
     Remplace Art = Galerie (v21.86) par Exposition. */
  const KINDN={sport:['Alignement','Line-up'],finance:['Portefeuille','Portfolio'],art:['Exposition','Exhibition'],music:['Playlist','Playlist'],sante:['Observation','Observation'],travel:['Voyage','Trip']};
  const kindOf=u=>KINDN[u]||['Ma Classe 2','My Class 2'];
  const keyOfPart=o=>o.kind+':'+o.sys+':'+(o.key!=null?o.key:o.idx);
  function addPick(){
    let L=[]; try{ L=window.__umPickList?__umPickList():[]; }catch(e){ L=[]; }
    let n=0;
    L.forEach(o=>{ const xs=o.kind===2&&o.members&&o.members.length?o.members:[o]; xs.forEach(x=>{ if(x.kind===2&&!x.members) return; const k=keyOfPart(x); if(!sel.has(k)){ sel.set(k,{kind:x.kind,idx:x.idx,name:x.name,sys:x.sys,key:x.key}); n++; } }); });
    return n;
  }
  const probe=()=>{ try{ return window.__umProbe?__umProbe():null; }catch(e){ return null; } };
  const sysName=id=>{ const f=window.UM_FLOOR_BY&&UM_FLOOR_BY[id]; return f?f.name:id; };
  function compsText(c){ return (c.parts||[]).map(p=>'Classe '+p.kind+' · '+p.name+' ('+sysName(p.sys)+')').join('\n'); }

  function place(){
    const pin=document.getElementById('um-c2-pin');
    const c2=$('um-u-c2'); if(!pin&&!c2) return null;
    let r=$('um-u-mine');
    if(!r){ r=document.createElement('div'); r.id='um-u-mine'; r.className='um-u-row';
      /* délégation sur la rangée elle-même : survit aux re-rendus */
      r.addEventListener('click',e=>{
        const nb=e.target.closest('#um-mine-new'); if(nb){ open=!open; if(open){ editId=null; sel=new Map(); } render(); return; }
        const it=e.target.closest('.um-mine-item'); if(!it) return; const id=it.dataset.id;
        if(e.target.closest('.gh')){ if(window.__umAggState) __umAggState.toggleGhost('mine:'+id); return; }
        if(e.target.closest('.rm')){ const c=loadAll().find(x=>x.id===id); if(!c) return; if(!confirm('Retirer « '+c.name+' » de mes créations ? (Les objets du moteur ne sont pas touchés.)')) return; save(loadAll().filter(x=>x.id!==id)); if(pressed===id) pressed=null; const f=$('um-mine-fiche'); if(f&&f.dataset.id===id) f.remove(); render(); if(window.__umRemanifest) try{ __umRemanifest(); }catch(err){} return; }
        if(e.target.closest('.ed')){ const c=loadAll().find(x=>x.id===id); if(!c) return; editId=id; sel=new Map(); (c.parts||[]).forEach(x=>sel.set(keyOfPart(x),x)); open=true; render(); const nm=$('um-mine-name'); if(nm) nm.value=c.name; return; }
        if(e.target.closest('.nm')){ if(e.detail>=2) fiche(id); else pick(id); }
      },KEEP);
      r.addEventListener('dblclick',e=>{ const it=e.target.closest('.um-mine-item .nm'); if(it) fiche(it.parentNode.dataset.id); },KEEP);
      r.addEventListener('dragover',e=>{ e.preventDefault(); if(e.dataTransfer) e.dataTransfer.dropEffect='copy'; },KEEP);
      r.addEventListener('drop',e=>{
        e.preventDefault();
        let o; try{ o=JSON.parse(e.dataTransfer.getData('text/plain')); }catch(err){ return; }
        if(!o||o.kind==null) return;
        const p=probe(); const sys=p?p.sys:'';
        sel.set(o.kind+':'+sys+':'+o.idx,{kind:o.kind,idx:o.idx,name:o.name,sys:sys});
        open=true; render();
      },KEEP);
    }
    if(pin){ if(r.parentNode!==pin) pin.appendChild(r); }
    else if(c2.nextSibling!==r) c2.parentNode.insertBefore(r,c2.nextSibling);
    return r;
  }
  function render(){
    const r=place(); if(!r) return;
    const mine=load();
    let h='<span class="um-u-h">Mes créations · Classe 2 <span style="text-transform:none;letter-spacing:0">/ My creations ('+mine.length+')</span></span>';
    mine.forEach(c=>{ h+='<span class="um-mine-item" data-id="'+esc(c.id)+'" aria-pressed="'+(pressed===c.id?'true':'false')+'"><button type="button" class="nm" title="'+esc('✦ '+c.name+' — ma Classe 2\n'+compsText(c)+'\nUn clic : sélection · deux clics : fiche')+'">✦ '+esc(c.name)+'</button><button type="button" class="gh um-gh" data-gh="mine:'+esc(c.id)+'" aria-pressed="'+((window.__umAggState?__umAggState.get('mine:'+c.id):'on')==='ghost'?'true':'false')+'" title="Fantôme : '+esc(c.name)+' (un clic : en fantôme · un autre clic : visible)" aria-label="Fantôme, '+esc(c.name)+'">◌</button><button type="button" class="ed" title="Modifier / Edit" aria-label="Modifier '+esc(c.name)+'">✎</button><button type="button" class="rm" title="Retirer ma création / Remove my creation" aria-label="Retirer '+esc(c.name)+'">×</button></span>'; });
    const kn=kindOf(uni());
    h+='<button type="button" id="um-mine-new" aria-expanded="'+open+'">＋ Créer <span style="font-weight:400;opacity:.8">/ Create</span> · '+esc(kn[0])+'</button>';
    r.innerHTML=h;
    if(open) r.appendChild(composer());
  }
  let q='';
  function composer(){
    const p=probe(); const d=document.createElement('div'); d.id='um-mine-comp';
    let objs=p?p.visible.filter(v=>v.kind===1||v.kind===2).map(v=>({kind:v.kind,idx:v.idx,name:v.name,sys:p.sys})):null;
    if(objs&&!objs.length&&window.__umAggregates){
      try{
        const a=__umAggregates();
        const extra=[];
        (a.c1Items||[]).forEach(t=>extra.push({kind:1,idx:t.idx,name:t.name,sys:p.sys}));
        (a.c2||[]).forEach(c=>extra.push({kind:2,idx:c.idx,name:c.name,sys:p.sys}));
        if(extra.length) objs=extra;
      }catch(e){}
    }
    let list;
    if(!objs) list='<span class="inc">Liste du moteur non lisible (__umProbe absent) [INCOMPLET]</span>';
    else if(!objs.length) list='<span class="inc">Aucun objet de Classe 1 ou 2 affiché à ce niveau ('+esc(sysName(p.sys))+') — ouvrez un système ou une zone ; la sélection est gardée d\u2019un niveau à l\u2019autre. [INCOMPLET]</span>';
    else list=objs.sort((a,b)=>b.kind-a.kind||a.name.localeCompare(b.name)).map(o=>{ const k=o.kind+':'+o.sys+':'+o.idx; return '<label data-n="'+esc(o.name.toLowerCase())+'"><input type="checkbox" data-k="'+esc(k)+'"'+(sel.has(k)?' checked':'')+'><span class="k">C'+o.kind+'</span>'+esc(o.name)+'</label>'; }).join('');
    const kn=kindOf(uni()), nOld=load().filter(c=>c.kindName===kn[1]).length;
    d.innerHTML='<div><b>'+esc(kn[0])+'</b> / '+esc(kn[1])+(editId?' — modifier / edit':' — vide au départ / empty to start')+'</div>'
      +'<div style="color:#9aa3ad">Ouvrez une Classe 2 dans la liste (▸) ou cliquez dans la scène, choisissez, puis « Ajouter la sélection ». Niveau : '+esc(p?sysName(p.sys):'?')+'</div>'
      +'<div class="row"><button type="button" id="um-mine-add">＋ Ajouter la sélection <span style="font-weight:400;opacity:.8">/ Add the selection</span></button><span id="um-mine-addn" style="color:#8b98ad"></span></div>'
      +'<div id="um-mine-sel"></div>'
      +'<input type="text" id="um-mine-name" maxlength="60" placeholder="Nom / Name" value="'+esc(editId?'':kn[1]+' '+(nOld+1))+'">'
      +'<details id="um-mine-find"><summary>Chercher par nom / Find by name</summary>'
      +'<div style="color:#8b98ad">Objets réels du moteur, niveau : '+esc(p?sysName(p.sys):'?')+(objs?' ('+objs.filter(o=>o.kind===1).length+' Classe 1 · '+objs.filter(o=>o.kind===2).length+' Classe 2)':'')+'</div>'
      +'<input type="search" id="um-mine-q" placeholder="Chercher / Search…" value="'+esc(q)+'">'
      +'<div id="um-mine-list">'+list+'</div></details>'
      +'<div class="row"><button type="button" id="um-mine-go" disabled>'+(editId?'Enregistrer':'Créer')+' · '+esc(kn[0])+' <span style="font-weight:400;opacity:.8">/ '+(editId?'Save':'Create')+'</span></button><button type="button" id="um-mine-cancel">Annuler / Cancel</button></div>'
      +'<div style="color:#8b98ad">Gardé dans ce navigateur seulement (localStorage). Rien n\u2019est envoyé.</div>';
    const m=new Map(); (objs||[]).forEach(o=>m.set(o.kind+':'+o.sys+':'+o.idx,o));
    const upd=()=>{ const n=d.querySelector('#um-mine-name').value.trim(); d.querySelector('#um-mine-go').disabled=!(n&&sel.size);
      const box=d.querySelector('#um-mine-sel');
      box.innerHTML=sel.size?('<div style="color:#e4d6ff">'+sel.size+' dans '+esc(kn[0].toLowerCase())+' / in the '+esc(kn[1].toLowerCase())+'</div>'+[...sel.entries()].map(([k,o])=>'<div class="row" style="gap:4px"><button type="button" class="um-mine-out" data-k="'+esc(k)+'" title="Retirer / Remove" aria-label="Retirer '+esc(o.name)+'">×</button><span>'+esc(o.name)+' <span style="color:#8b98ad">('+esc(sysName(o.sys))+')</span></span></div>').join('')):'<span style="color:#8b98ad">Vide / empty</span>';
      box.querySelectorAll('.um-mine-out').forEach(b=>b.addEventListener('click',()=>{ sel.delete(b.dataset.k); const i=d.querySelector('#um-mine-list input[data-k="'+CSS.escape(b.dataset.k)+'"]'); if(i) i.checked=false; upd(); },KEEP)); };
    const filt=()=>{ const s=q.toLowerCase(); d.querySelectorAll('#um-mine-list label').forEach(l=>{ l.style.display=!s||l.dataset.n.indexOf(s)>=0?'':'none'; }); };
    d.querySelector('#um-mine-q').addEventListener('input',e=>{ q=e.target.value; filt(); },KEEP);
    d.querySelectorAll('#um-mine-list input').forEach(i=>i.addEventListener('change',()=>{ const o=m.get(i.dataset.k); if(i.checked) sel.set(i.dataset.k,o); else sel.delete(i.dataset.k); upd(); },KEEP));
    d.querySelector('#um-mine-name').addEventListener('input',upd,KEEP);
    d.querySelector('#um-mine-add').addEventListener('click',()=>{ const n=addPick(); const a=d.querySelector('#um-mine-addn'); if(a) a.textContent=n?('+'+n):'rien de neuf dans la sélection / nothing new selected'; upd(); },KEEP);
    d.querySelector('#um-mine-cancel').addEventListener('click',()=>{ open=false; editId=null; sel=new Map(); render(); },KEEP);
    d.querySelector('#um-mine-go').addEventListener('click',()=>{ const n=d.querySelector('#um-mine-name').value.trim(); if(!n||!sel.size) return;
      const parts=[...sel.values()].map(o=>({kind:o.kind,idx:o.idx,name:o.name,sys:o.sys,key:o.key}));
      const a=loadAll(); let c=editId?a.find(x=>x.id===editId):null;
      if(c){ c.name=n; c.parts=parts; c.changed=new Date().toISOString(); }
      else{ c={id:'mc'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:n,kindName:kn[1],universe:uni(),home:homeSys()||undefined,created:new Date().toISOString(),parts:parts}; a.push(c); } /* v21.81: home = the floor where it is created */
      save(a); pressed=c.id; sel=new Map(); q=''; open=false; editId=null; render();
      /* v21.56: the new Class 2 manifests now — the engine re-reads the creations and collapses their members */
      if(window.__umRemanifest) try{ __umRemanifest(); }catch(err){}
      setTimeout(()=>pick(c.id),400); },KEEP);
    setTimeout(()=>{ filt(); upd(); },0);
    return d;
  }
  function pick(id){
    const c=loadAll().find(x=>x.id===id); if(!c) return;
    pressed=id; const p=probe();
    const here=p?(c.parts||[]).filter(x=>x.sys===p.sys):[];
    const mc=window.__umMineCard?__umMineCard(id):null; /* v21.56: the creation is a Class 2 of this floor — select it */
    if(mc&&typeof window.__umSelect==='function') window.__umSelect({kind:2,idx:mc.idx});
    else if(here.length&&typeof window.__umSelect==='function') window.__umSelect({kind:here[0].kind,idx:here[0].idx});
    render(); fiche(id,true);
  }
  function fiche(id,quiet){
    const c=loadAll().find(x=>x.id===id); if(!c) return;
    const dF=$('um-rg-fiche'); if(!dF) return;
    if(!quiet) dF.open=true;
    let f=$('um-mine-fiche'); if(!f){ f=document.createElement('div'); f.id='um-mine-fiche'; }
    const sm=dF.querySelector('summary'); if(f.parentNode!==dF||f.previousSibling!==sm) dF.insertBefore(f,sm?sm.nextSibling:dF.firstChild);
    const p=probe();
    f.dataset.id=id;
    f.innerHTML='<h4>✦ '+esc(c.name)+' — ma Classe 2 / my Class 2</h4><div style="color:#9aa3ad">Créée le '+esc(new Date(c.created).toLocaleString('fr-CA'))+' · '+(c.parts||[]).length+' composant(s)</div><ul>'
      +(c.parts||[]).map((x,i)=>'<li>Classe '+x.kind+' · '+(p&&p.sys===x.sys?'<a href="#" data-i="'+i+'">'+esc(x.name)+'</a>':esc(x.name))+' <span style="color:#8b98ad">('+esc(sysName(x.sys))+')</span></li>').join('')+'</ul>'
      +'<div style="color:#8b98ad">Surbrillance de tous les composants à la fois : le moteur n\u2019expose qu\u2019une sélection à la fois [INCOMPLET]. Composants d\u2019un autre niveau : visibles en ouvrant ce niveau.</div>';
    f.querySelectorAll('a[data-i]').forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); const x=(c.parts||[])[+a.dataset.i];if(!x)return; if(window.__umSelect) __umSelect({kind:x.kind,idx:x.idx}); },KEEP));
    if(!quiet) f.scrollIntoView({block:'nearest'});
  }
  let t=0; (function boot(){ if($('um-u-c2')||document.getElementById('um-c2-pin')){ render(); return; } if(++t<80) setTimeout(boot,250); })();
  /* le compositeur suit le niveau affiché ; la rangée reste visible avec les cases */
  let lastSys='';
  setInterval(()=>{
    const pin=document.getElementById('um-c2-pin');
    if(pin){ if(!$('um-u-mine')||$('um-u-mine').parentNode!==pin) render(); }
    else if(!$('um-u-c2')) return;
    else if(!$('um-u-mine')||$('um-u-c2').nextSibling!==$('um-u-mine')) render();
    const p=probe(); const s=p?p.sys:''; if(s!==lastSys){ lastSys=s; const f=document.activeElement; if(!(open&&f&&f.closest&&f.closest('#um-mine-comp'))) render(); } },1000); /* v21.81: the list follows the field, so it is redrawn at every change of floor */
})();

/* v20.91.2 — Éric, 22 nov 2026 17:18 (Toronto, appel) : « il doit toujours y avoir quelque chose à afficher ».
   Correctif d'affichage seulement : le « × » des squelettes (Football, Santé) était recouvert par le bandeau collant
   EN CONSTRUCTION / SQUELETTE, donc impossible à cliquer ; le squelette restait sur le canevas et cachait la vue 3D
   du football (tout le canevas sur mobile). Le « × » passe au-dessus du bandeau ; la puce « … · squelette ▸ » le rouvre. */
(function(){
  const css=document.createElement('style'); css.id='um-v20912-css';
  css.textContent='.um-skel .um-ribbon{z-index:2}'
    +'.um-skel .x{position:sticky;top:0;z-index:3;margin:-4px -6px 0 6px;background:#0b0f14;color:#ffe9a8;border:1px solid #e8c872;border-radius:4px;line-height:1.3;min-width:28px;min-height:26px;cursor:pointer}';
  document.head.appendChild(css);
})();


/* v21.05 — les accès documents (PDF, livres blancs) ont quitté le HUB.
   Il reste l'entrée « Santé · paquet réel », qui ouvre le pôle Santé
   (switchSys('health')) et le panneau réel (UM_SANTE_LOADER.show).
   Écouteurs en propriété onclick, pour échapper au signal BOOT.ac du moteur. */
(function(){
  return; /* 27 nov 22:37 : liens superflus. Guest et liens rapides restent comme sur main. */
  function openSanteReel(e){
    if(e) e.preventDefault();
    try{ if(typeof switchSys==='function') switchSys('health'); }catch(err){}
    try{ if(window.UM_SANTE_LOADER&&typeof window.UM_SANTE_LOADER.show==='function') window.UM_SANTE_LOADER.show(); }catch(err){}
  }
  let tries=0;
  function put(){
    const foot=document.getElementById('um-rg-foot');
    const door=document.getElementById('um-rg-door');
    const body=door&&door.querySelector('.um-rg-body');
    if(!foot||!body){ if(++tries<80) setTimeout(put,250); return; }
    if(!document.getElementById('um-door-sante-real')){
      body.insertAdjacentHTML('beforeend','<a id="um-door-sante-real" href="#sante-paquet-reel">Sant\u00e9 \u00b7 paquet r\u00e9el</a>');
      document.getElementById('um-door-sante-real').onclick=openSanteReel;
    }
    if(!document.getElementById('um-rg-docs-quick')){
      if(!document.getElementById('um-v2093-docs-css')){
        const css=document.createElement('style'); css.id='um-v2093-docs-css';
        css.textContent='#um-rg-docs-quick{display:flex;flex-wrap:wrap;gap:4px;flex:1 1 100%;align-items:center}'
          +'#um-rg-docs-quick a{font:500 11px/1.25 system-ui,sans-serif;padding:3px 7px;border:1px solid #7fd1ff;border-radius:4px;color:#bfe8ff;background:#0d1a26;text-decoration:none}'
          +'#um-sante-paquet-reel,#um-door-sante-real{border-color:#5fd690;color:#c9f5da}';
        document.head.appendChild(css);
      }
      const q=document.createElement('div'); q.id='um-rg-docs-quick';
      q.innerHTML='<a id="um-sante-paquet-reel" href="#sante-paquet-reel">Sant\u00e9 \u00b7 paquet r\u00e9el</a>';
      if(door.nextSibling) foot.insertBefore(q, door.nextSibling); else foot.appendChild(q);
      document.getElementById('um-sante-paquet-reel').onclick=openSanteReel;
    }
  }
  put();
})();


/* v20.94 — 23 nov 2026 (Toronto) : courriel d'invitation v2, fenêtre de rédaction prête à
   envoyer (/um/door/invite-email-v2/, aperçu inerte : aucun lien, envoi ni requête branché).
   Le clic « ✉ Invitation » (rangée Pôles et tête de la colonne de gauche) ouvre désormais ce
   modèle directement. L'ancien parcours (/um/door/um-invite-demo-v2.html) et le brouillon
   (/um/door/form-draft/) restent intacts et accessibles dans Porte · démo. Ajout d'une entrée
   « ✉ Modèle courriel · aperçu » en tête de Porte · démo et au pied, à côté de TURN IT ON et
   Santé · paquet réel. Rien n'est retiré. */
(function(){
  return; /* 27 nov 22:37 : « les invitations » retirées de l'écran. */
  const MAIL='/um/door/invite-email-v2/';
  const TIP='Courriel d\u2019invitation v2 \u2014 fen\u00eatre pr\u00eate \u00e0 envoyer (aper\u00e7u inerte). Ancien parcours : Porte \u00b7 d\u00e9mo';
  let tries=0;
  function put(){
    const first=document.getElementById('um-invite-first');
    const left=document.getElementById('um-invite-left');
    const door=document.getElementById('um-rg-door');
    const body=door&&door.querySelector('.um-rg-body');
    const quick=document.getElementById('um-rg-docs-quick');
    [first,left].forEach(a=>{ if(a&&a.getAttribute('href')!==MAIL){ a.href=MAIL; a.target='_blank'; a.rel='noopener'; a.title=TIP; } });
    if(body&&!document.getElementById('um-door-mail')){
      body.insertAdjacentHTML('afterbegin','<a id="um-door-mail" href="'+MAIL+'" target="_blank" rel="noopener">\u2709 Mod\u00e8le courriel \u00b7 aper\u00e7u / Invite email \u00b7 preview \u2197</a>');
    }
    if(quick&&!document.getElementById('um-invite-mail')){
      quick.insertAdjacentHTML('afterbegin','<a id="um-invite-mail" href="'+MAIL+'" target="_blank" rel="noopener">\u2709 Invite email \u00b7 preview \u2197</a>');
      if(!document.getElementById('um-v2094-css')){
        const css=document.createElement('style'); css.id='um-v2094-css';
        css.textContent='#um-invite-mail,#um-door-mail{border-color:#e8c872!important;color:#ffe9a8!important}';
        document.head.appendChild(css);
      }
    }
    const done=first&&left&&first.getAttribute('href')===MAIL&&left.getAttribute('href')===MAIL&&document.getElementById('um-door-mail')&&document.getElementById('um-invite-mail');
    if(!done&&++tries<120) setTimeout(put,250);
  }
  put();
})();


/* v20.96 — entrée « Agent » à côté de ✉ Invitation, derrière l'INTERRUPTEUR UNIQUE
   /um/engine/agent-switch.js (on:false) : tant qu'il est OFF, rien n'est affiché ni lié.
   v21.05 retire les liens vers les éditions document (Board Paper, White Paper). */
(function(){
  function on(){ const S=window.UM_AGENT_SWITCH; return !!(S&&S.on===true&&typeof S.entry==='string'); }
  let tries=0;
  function put(){
    if(!on()) return;                                  /* OFF : rien n'est affiché ni lié */
    const E=window.UM_AGENT_SWITCH.entry;
    const first=document.getElementById('um-invite-first'), left=document.getElementById('um-invite-left');
    const door=document.getElementById('um-rg-door'), body=door&&door.querySelector('.um-rg-body');
    function mk(id,cls){ const a=document.createElement('a'); a.id=id; if(cls) a.className=cls; a.href=E; a.target='_blank'; a.rel='noopener'; a.textContent='Agent'; a.title='Agent'; return a; }
    if(first&&!document.getElementById('um-agent-first')) first.insertAdjacentElement('afterend',mk('um-agent-first','um-u-a'));
    if(left&&!document.getElementById('um-agent-left')) left.insertAdjacentElement('afterend',mk('um-agent-left',''));
    if(body&&!document.getElementById('um-door-agent')){ const m=document.getElementById('um-door-mail'); const a=mk('um-door-agent',''); if(m) m.insertAdjacentElement('afterend',a); else body.insertBefore(a,body.firstChild); }
    if(!(document.getElementById('um-agent-first')&&document.getElementById('um-agent-left')&&document.getElementById('um-door-agent'))&&++tries<120) setTimeout(put,250);
  }
  if(window.UM_AGENT_SWITCH){ put(); return; }
  const s=document.createElement('script'); s.src='/um/engine/agent-switch.js?v=21.07'; s.onload=put; document.head.appendChild(s);
})();


/* v21.05 — lien un-clic « Dernière version » (HUB, moteur, Santé, Brigitte, graine APK).
   Page tenue à jour : /um/derniere-version.html. Les documents n'y sont plus. */
(function(){
  return; /* 27 nov 22:37 : liens superflus. Guest et liens rapides restent comme sur main. */
  const HREF='/um/derniere-version.html';
  const LABEL='Derni\u00e8re version';
  let tries=0;
  function put(){
    const quick=document.getElementById('um-rg-docs-quick');
    const door=document.getElementById('um-rg-door');
    const body=door&&door.querySelector('.um-rg-body');
    if(body&&!document.getElementById('um-door-derniere')){
      body.insertAdjacentHTML('afterbegin','<a id="um-door-derniere" href="'+HREF+'">'+LABEL+' \u2197</a>');
    }
    if(quick&&!document.getElementById('um-derniere')){
      quick.insertAdjacentHTML('afterbegin','<a id="um-derniere" href="'+HREF+'">'+LABEL+' \u2197</a>');
    }
    if(!(document.getElementById('um-door-derniere')&&document.getElementById('um-derniere'))&&++tries<120) setTimeout(put,250);
  }
  put();
})();


/* v21.30 — tools drawer (Éric, voice, 2 Dec 2026 01:01): the right panel is only a pick-and-choose tool for deeper levels.
   Model, reading (Fiche · lecture, Santé · lacunes, Plus de texte) and doors / legend / source / invitation leave the panel:
   top bar « Outils » opens them in #um-drawer. Same elements, same ids, same scripts; nothing is removed. */
(function(){
  const dr=document.getElementById('um-drawer'), tools=document.getElementById('um-tools');
  if(!dr||!tools) return;
  const NAMES={modele:'Modèle',lecture:'Lecture · fiche · Santé · plus de texte',portes:'Portes · légende · source'};
  let cur='';
  function show(id){
    cur=id||'';
    ['modele','lecture','portes'].forEach(function(k){ const p=document.getElementById('um-pane-'+k); if(p) p.hidden=k!==cur; });
    tools.querySelectorAll('[data-pane]').forEach(function(b){ b.setAttribute('aria-pressed',b.dataset.pane===cur?'true':'false'); });
    dr.hidden=!cur;
    const t=document.getElementById('um-drawer-t'); if(t) t.textContent=cur?NAMES[cur]:'Outils';
    if(cur){ const h=document.querySelector('header'); if(h){ const tp=Math.max(8,Math.round(h.getBoundingClientRect().bottom+6)); dr.style.top=tp+'px';
      /* v21.51 (design): the drawer stops 60 px above the bottom of the screen and scrolls inside, so the objects column keeps its × free under it */
      dr.style.maxHeight=Math.max(160,innerHeight-tp-60)+'px'; } }
  }
  tools.addEventListener('click',function(e){ const b=e.target.closest('[data-pane]'); if(!b) return; show(cur===b.dataset.pane?'':b.dataset.pane); });
  const x=document.getElementById('um-drawer-x'); if(x) x.addEventListener('click',function(){ show(''); });
  window.__umDrawer={ open:show, close:function(){ show(''); }, current:function(){ return cur; },
    paneOf:function(el){ const p=el&&el.closest?el.closest('.um-pane'):null; return p?p.id.replace('um-pane-',''):''; } };
})();
