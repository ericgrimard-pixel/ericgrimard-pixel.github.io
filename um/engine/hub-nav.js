[... earlier output omitted: 660 lines, 47273 characters dropped from the start ...]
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
    if(right.firstChild!==host) right.insertBefore(host, right.firstChild);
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
