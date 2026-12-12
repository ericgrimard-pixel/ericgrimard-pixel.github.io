/* hub-roster.js — Alignement hockey (LNH) — v21.63.1 — YB1, 11 déc 2026, sur 9d6989a (v21.63).
   Ordre d'Éric (voix, 11 déc 2026) : (1) un alignement vide qui montre chaque poste à pourvoir, avec le nombre de postes ouverts
   par poste ; (2) un clic sur un poste ouvert révèle les joueurs pertinents pour ce poste, filtrables par division et par club ;
   (3) un clic sur un objet joueur, dans la galaxie ou dans la liste, l'assigne au poste désigné ; (4) l'alignement complet,
   « Accepter » le scelle : il crée l'objet de Classe 2 qui porte le nom de l'équipe, dans le système.
   Décisions d'Éric (voix, 11 déc 2026, 19 h 35) : gabarit LNH standard gardé, avec [INCOMPLET] ; filtre « pays d'origine » RETIRÉ ;
   les trois comportements gardés (poste suivant désigné, refus d'un autre poste avec message, poste rempli redésignable) ;
   AJOUTÉ : saisie directe du nom du joueur (sans accents ni casse), suggestions limitées au poste désigné, même règle de refus ;
   les boutons de poste sont dans la fenêtre de l'alignement, la liste s'ouvre sous le poste désigné ; style du Hub (variables --d-*,
   boutons de hub-v2151-design.css).

   MIROIR (où il se tient) : couche extérieure, hors du moteur. Base 9d6989a ; source lib-nhl.js (SHA-256 f3324184…2184b), prises
   T₀ = 2024-25, T₁ = 2025-26. Elle lit les joueurs dans l'objet même que le moteur dessine (window.LIB « nhl » .data.t = TK du
   moteur : même tableau, même indice) et ne sélectionne que par les crochets publics du moteur (__umSelect, __umSetMany,
   __umPickList, __umProbe, __umAggSys, chaîne __umPickSync comme hub-v2129.js et travel-days.js). Elle n'écrit rien elle-même :
   « Accepter » passe par le chemin de création existant (v20.91.1 / v21.56 : #um-mine-new → #um-mine-add → #um-mine-name →
   #um-mine-go → um.myClass2.v1 → __umRemanifest → cartes « mine » de engine.js). Aucune clé de stockage nouvelle.
   PURETÉ : le joueur de la galaxie, la ligne de la liste, la suggestion tapée et le membre de la Classe 2 sont le même objet
   (indice du moteur) ; la liste, la saisie et la galaxie passent toutes par __umSelect puis la même assignation.
   SERPENT : galaxie → poste → Classe 2 scellée → effondrement des mêmes membres, manifesté dans la même galaxie.
   Postes : la source ne porte aucun effectif par poste → gabarit LNH standard 2 G, 6 D, 4 C, 4 AG, 4 AD (20) [INCOMPLET : pas
   dans les données]. Positions : champ pos (C, L, R, D, G). Filtres : division et club = dernier club de la prise la plus récente
   (champ cl, divisions de data.clubs). Rien n'est inventé. */
(function(){
  'use strict';
  const SYSID='nhl';
  const KEEP={signal:new AbortController().signal};
  const $=id=>document.getElementById(id);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=s=>String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim(); /* sans accents ni casse */
  /* gabarit — la source ne le porte pas : marqué [INCOMPLET] dans l'interface */
  const POS=[['G','Gardiens','gardien',2],['D','Défenseurs','défenseur',6],['C','Centres','centre',4],['L','Ailiers gauches','ailier gauche',4],['R','Ailiers droits','ailier droit',4]];
  const POSN={};POS.forEach(p=>POSN[p[0]]=p);
  const SLOTS=[];POS.forEach(p=>{for(let k=1;k<=p[3];k++)SLOTS.push({pos:p[0],n:k,idx:null})});
  const NSUG=8;
  let armed=-1, prevPicked=new Set(), busy=false, sealed=null, msg='', q='';
  const F={div:'',club:'',name:''};

  function data(){ const L=(window.LIB||[]).find(x=>x&&x.id===SYSID&&x.data); return L?L.data:null; }
  function probe(){ try{ return window.__umProbe?__umProbe():null; }catch(e){ return null; } }
  function onFloor(){ try{ return !!(window.__umAggSys&&__umAggSys()===SYSID); }catch(e){ return false; } } /* lecture légère : SYS.id du moteur */
  /* dernier club de la prise la plus récente où le joueur est inscrit (même règle que clubAt du moteur) */
  function clubOf(t){ const d=t.cl&&t.cl[1]?1:t.cl&&t.cl[0]?0:-1; if(d<0) return {ab:null,take:null}; const c=t.cl[d]; return {ab:c[c.length-1],take:d}; }
  function divName(D,dv){ const c=(D.c2||[]).find(x=>x.id==='div:'+dv); return c?c.name:dv; }
  function row(D,i){ const t=D.t[i], c=clubOf(t), cc=c.ab?D.clubs[c.ab]:null;
    return {i, name:t.s, pos:t.pos, club:c.ab, div:cc?cc.div:null, bc:t.bc||null, take:c.take}; }
  function assigned(){ const s=new Set(); SLOTS.forEach(x=>{ if(x.idx!=null) s.add(x.idx); }); return s; }
  function openCount(pos){ return SLOTS.filter(x=>(!pos||x.pos===pos)&&x.idx==null).length; }
  function picked1(){ const s=new Set(); try{ (window.__umPickList?__umPickList():[]).forEach(o=>{ if(o.kind===1) s.add(o.idx); }); }catch(e){} return s; }

  function assign(i,from){
    const D=data(); if(!D||armed<0||!D.t[i]) return false;
    const sl=SLOTS[armed], t=D.t[i];
    if(t.pos!==sl.pos){ msg=t.s+' joue '+POSN[t.pos][2]+' ('+t.pos+') ; le poste désigné est '+POSN[sl.pos][2]+' ('+sl.pos+') : non assigné.'; render(); return false; }
    const other=SLOTS.findIndex((x,k)=>k!==armed&&x.idx===i); if(other>=0){ msg=t.s+' est déjà au poste '+SLOTS[other].pos+SLOTS[other].n+'.'; render(); return false; }
    sl.idx=i; q=''; msg=t.s+' → '+sl.pos+sl.n+(from==='scene'?' (clic dans la galaxie)':from==='type'?' (nom tapé)':' (liste)');
    /* le poste ouvert suivant du même poste, s'il en reste un ; sinon plus rien n'est désigné */
    armed=SLOTS.findIndex(x=>x.pos===sl.pos&&x.idx==null);
    render(); return true;
  }
  /* liste et saisie : même chemin que le clic dans la galaxie — la sélection du moteur, puis l'assignation */
  function choose(i,from){
    busy=true; try{ if(typeof window.__umSelect==='function') window.__umSelect({kind:1,idx:i}); }catch(er){} busy=false; prevPicked=picked1();
    return assign(i,from);
  }
  /* (3) un clic sur un objet joueur dans la galaxie : le moteur l'ajoute à sa sélection (S.pickSet) et appelle __umPickSync */
  const prevSync=window.__umPickSync;
  window.__umPickSync=function(){
    if(typeof prevSync==='function'){ try{ prevSync(); }catch(e){} }
    if(busy||armed<0||sealed||!onFloor()) return;
    const now=picked1(), fresh=[...now].filter(i=>!prevPicked.has(i)); prevPicked=now;
    const p=probe(); const s=p&&p.sel;
    if(s&&s.kind===1&&fresh.indexOf(s.idx)>=0) assign(s.idx,'scene');
  };
  function arm(k){ if(sealed) return; armed=(armed===k)?-1:k; prevPicked=picked1(); msg=''; q=''; render(); const i=$('um-roster-q'); if(i&&armed>=0) try{ i.focus({preventScroll:true}); }catch(e){} }

  /* saisie directe : suggestions du seul poste désigné ; un nom d'un autre poste suit la même règle de refus */
  function matches(D,s){ const n=norm(s); if(!n) return []; const out=[]; D.t.forEach((t,i)=>{ if(norm(t.s).indexOf(n)>=0) out.push(i); }); return out; }
  function sugHtml(D){
    const sl=SLOTS[armed]; if(!sl||!norm(q)) return '';
    const taken=assigned(), m=matches(D,q), mine=m.filter(i=>D.t[i].pos===sl.pos&&!taken.has(i)).sort((a,b)=>D.t[a].s.localeCompare(D.t[b].s));
    if(!mine.length){ const o=m.find(i=>D.t[i].pos!==sl.pos); return '<span class="inc">'+(o!=null?esc(D.t[o].s)+' joue '+esc(POSN[D.t[o].pos][2])+' ('+D.t[o].pos+') : pas au poste '+sl.pos+'.':'Aucun '+esc(POSN[sl.pos][2])+' de ce nom.')+'</span>'; }
    return mine.slice(0,NSUG).map(i=>{ const r=row(D,i); return '<button type="button" class="um-roster-sug" data-i="'+i+'">'+esc(r.name)+' <span>'+r.pos+' · '+esc(r.club||'—')+'</span></button>'; }).join('')+(mine.length>NSUG?'<span class="note">+'+(mine.length-NSUG)+' autres : précisez le nom.</span>':'');
  }
  function typed(){
    const D=data(), sl=SLOTS[armed]; if(!D||!sl) return;
    const n=norm(q); if(!n) return;
    const taken=assigned(), m=matches(D,q);
    const exact=m.filter(i=>norm(D.t[i].s)===n);
    const pick=exact.find(i=>D.t[i].pos===sl.pos&&!taken.has(i));
    if(pick!=null){ choose(pick,'type'); return; }
    if(exact.length){ assign(exact[0],'type'); return; } /* autre poste ou déjà placé : même message de refus, rien n'est sélectionné */
    const mine=m.filter(i=>D.t[i].pos===sl.pos&&!taken.has(i));
    if(mine.length===1){ choose(mine[0],'type'); return; }
    if(!mine.length&&m.length){ assign(m[0],'type'); return; } /* un autre poste : refusé par la même règle */
    msg=mine.length?mine.length+' joueurs correspondent : choisissez une suggestion.':'Aucun joueur de ce nom.'; render();
  }

  function pool(D){
    const sl=SLOTS[armed]; if(!sl) return '';
    const taken=assigned();
    const all=D.t.map((t,i)=>t.pos===sl.pos?row(D,i):null).filter(Boolean);
    const divs=[...new Set(all.map(r=>r.div).filter(Boolean))].sort();
    const clubs=[...new Set(all.filter(r=>!F.div||r.div===F.div).map(r=>r.club).filter(Boolean))].sort();
    if(F.club&&clubs.indexOf(F.club)<0) F.club='';
    const L=all.filter(r=>!taken.has(r.i)&&(!F.div||r.div===F.div)&&(!F.club||r.club===F.club)).sort((a,b)=>a.name.localeCompare(b.name));
    const nNo=all.filter(r=>!r.club).length;
    const opt=(v,lab,cur)=>'<option value="'+esc(v)+'"'+(v===cur?' selected':'')+'>'+esc(lab)+'</option>';
    return '<div id="um-roster-pool" data-pos="'+sl.pos+'">'
      +'<div class="h">Poste désigné : <b>'+sl.pos+sl.n+'</b> · '+esc(POSN[sl.pos][2])+'</div>'
      +'<label class="typ">Nom du joueur <input type="search" id="um-roster-q" autocomplete="off" spellcheck="false" placeholder="Tapez un nom ('+esc(POSN[sl.pos][2])+')" value="'+esc(q)+'"></label>'
      +'<div id="um-roster-sug">'+sugHtml(D)+'</div>'
      +'<div class="flt">'
      +'<label>Division <select id="um-roster-f-div">'+opt('','Toutes',F.div)+divs.map(d=>opt(d,divName(D,d),F.div)).join('')+'</select></label>'
      +'<label>Club <select id="um-roster-f-club">'+opt('','Tous',F.club)+clubs.map(c=>opt(c,c+' · '+(D.clubs[c]?D.clubs[c].name:''),F.club)).join('')+'</select></label>'
      +'</div>'
      +'<div class="note">'+L.length+' joueur(s) disponible(s) sur '+all.length+' (champ pos = '+sl.pos+'). Division et club : dernier club de la prise la plus récente (champ cl).'+(nNo?' <span class="inc">'+nNo+' sans club [INCOMPLET]</span>':'')+' Un clic sur un joueur ici, ou sur son objet dans la galaxie, l\u2019assigne au poste désigné.</div>'
      +'<div class="lst">'+(L.length?L.map(r=>'<button type="button" class="um-roster-pl" data-i="'+r.i+'"><b>'+esc(r.name)+'</b> <span>'+r.pos+' · '+esc(r.club||'—')+' · '+esc(r.div?divName(D,r.div):'—')+' · '+esc(r.bc||'—')+(r.take===0?' · '+esc(D.dates[0])+' seulement':'')+'</span></button>').join(''):'<span class="inc">Aucun joueur pour ces filtres.</span>')+'</div>'
      +'</div>';
  }
  function render(){
    const box=place(); if(!box) return;
    const on=onFloor(); box.style.display=on?'':'none'; if(!on) return;
    const D=data(); if(!D){ box.innerHTML='<summary>Alignement · LNH</summary><div class="inc">Données LNH absentes [INCOMPLET]</div>'; return; }
    const tot=SLOTS.length, open=openCount(), full=open===0;
    const wasOpen=box.open, hadFocus=document.activeElement&&document.activeElement.id==='um-roster-q';
    let h='<summary>Alignement · LNH — '+tot+' postes · <span id="um-roster-open">'+open+'</span> ouvert(s)</summary><div class="b">';
    h+='<div class="note"><span class="inc">[INCOMPLET]</span> Effectif par poste absent des données : gabarit LNH standard (2 G, 6 D, 4 C, 4 AG, 4 AD = 20).</div>';
    POS.forEach(p=>{ const o=openCount(p[0]);
      h+='<div class="pos" data-pos="'+p[0]+'"><div class="um-roster-ph">'+esc(p[1])+' ('+p[0]+') · <b class="um-roster-n" data-pos="'+p[0]+'">'+o+'</b> ouvert(s) / '+p[3]+'</div><div class="sl">';
      SLOTS.forEach((x,k)=>{ if(x.pos!==p[0]) return; const t=x.idx!=null?D.t[x.idx]:null;
        h+='<button type="button" class="um-roster-slot'+(t?' f':'')+'" data-k="'+k+'" aria-pressed="'+(k===armed)+'"'+(sealed?' disabled':'')+'>'+p[0]+x.n+' · '+(t?'✓ '+esc(t.s):'ouvert')+'</button>'; });
      h+='</div>';
      if(armed>=0&&!sealed&&SLOTS[armed].pos===p[0]) h+=pool(D); /* la liste s'ouvre dans la fenêtre, sous le poste désigné */
      h+='</div>'; });
    if(msg) h+='<div id="um-roster-msg">'+esc(msg)+'</div>';
    if(sealed) h+='<div id="um-roster-sealed">Scellée : ✦ '+esc(sealed.name)+' — Classe 2 du système LNH ('+sealed.n+' membres). Voir « Mes créations · Classe 2 ».</div>';
    else h+='<div class="acc"><input type="text" id="um-roster-name" maxlength="60" placeholder="Nom de l\u2019équipe" value="'+esc(F.name||'')+'"><button type="button" id="um-roster-accept"'+(full&&(F.name||'').trim()?'':' disabled')+'>Accepter · sceller l\u2019équipe</button></div>'
      +'<div class="note">'+(full?'Alignement complet : nommez l\u2019équipe, puis Accepter.':open+' poste(s) encore ouvert(s) : Accepter attend l\u2019alignement complet.')+'</div>';
    h+='</div>';
    box.innerHTML=h; box.open=wasOpen||!box.dataset.init; box.dataset.init='1';
    if(hadFocus&&armed>=0){ const i=$('um-roster-q'); if(i) try{ i.focus({preventScroll:true}); }catch(e){} }
  }
  function place(){
    const mine=$('um-u-mine'); if(!mine||!mine.parentNode) return null;
    let d=$('um-roster');
    if(!d){ d=document.createElement('details'); d.id='um-roster'; d.className='um-u-row';
      d.addEventListener('click',e=>{
        const s=e.target.closest('.um-roster-slot'); if(s){ arm(+s.dataset.k); return; }
        const pl=e.target.closest('.um-roster-pl,.um-roster-sug'); if(pl){ choose(+pl.dataset.i,pl.classList.contains('um-roster-sug')?'type':'list'); return; }
        if(e.target.closest('#um-roster-accept')) accept();
      },KEEP);
      d.addEventListener('change',e=>{ const t=e.target; if(t.id==='um-roster-f-div'){ F.div=t.value; render(); } else if(t.id==='um-roster-f-club'){ F.club=t.value; render(); } },KEEP);
      d.addEventListener('input',e=>{
        if(e.target.id==='um-roster-name'){ F.name=e.target.value; const b=$('um-roster-accept'); if(b) b.disabled=!(openCount()===0&&F.name.trim()); }
        else if(e.target.id==='um-roster-q'){ q=e.target.value; const D=data(), sg=$('um-roster-sug'); if(D&&sg) sg.innerHTML=sugHtml(D); }
      },KEEP);
      d.addEventListener('keydown',e=>{ if(e.target.id==='um-roster-q'&&e.key==='Enter'){ e.preventDefault(); q=e.target.value; typed(); } },KEEP);
    }
    if(d.parentNode!==mine.parentNode||mine.nextSibling!==d) mine.parentNode.insertBefore(d,mine.nextSibling);
    return d;
  }
  /* (4) Accepter : la Classe 2 naît par le chemin de création existant, rien de parallèle */
  function accept(){
    const name=(F.name||'').trim(); if(openCount()!==0||!name||sealed) return;
    const ids=SLOTS.map(x=>x.idx);
    busy=true; armed=-1;
    try{
      const cur=(window.__umPickList?__umPickList():[]).map(o=>({kind:o.kind,idx:o.idx}));
      if(cur.length) __umSetMany(cur,false);
      __umSetMany(ids.map(i=>({kind:1,idx:i})),true);
      if($('um-mine-comp')){ const c=$('um-mine-cancel'); if(c) c.click(); }
      const nb=$('um-mine-new'); if(!nb) throw new Error('#um-mine-new absent');
      nb.click();
      const add=$('um-mine-add'); if(!add) throw new Error('#um-mine-add absent'); add.click();
      const nm=$('um-mine-name'); nm.value=name; nm.dispatchEvent(new Event('input',{bubbles:true}));
      const go=$('um-mine-go'); if(!go||go.disabled) throw new Error('#um-mine-go fermé');
      const before=(JSON.parse(localStorage.getItem('um.myClass2.v1')||'[]')).length;
      go.click();
      const a=JSON.parse(localStorage.getItem('um.myClass2.v1')||'[]');
      const c=a.length>before?a[a.length-1]:null;
      if(!c) throw new Error('création non enregistrée');
      sealed={id:c.id,name:c.name,n:c.parts.length}; msg='';
    }catch(err){ msg='Accepter : '+(err&&err.message||err)+' [INCOMPLET]'; }
    busy=false; render();
  }
  window.__umRoster={slots:()=>SLOTS.map(x=>({pos:x.pos,n:x.n,idx:x.idx})),armed:()=>armed,sealed:()=>sealed,
    positions:()=>POS.map(p=>({pos:p[0],need:p[3],open:openCount(p[0])})),source:'gabarit LNH standard (2 G, 6 D, 4 C, 4 AG, 4 AD) — absent des données'}; /* crochet de test */
  /* style du Hub : boutons, champs et listes gardent le relief de hub-v2151-design.css ; ici, seulement la mise en page et les variables --d-* */
  const css=document.createElement('style'); css.id='um-roster-css';
  css.textContent='#um-roster{flex:1 1 100%;border:1px solid var(--d-edge,#8FA3C2);border-radius:var(--d-r,10px);background:var(--d-bg,#05080D);color:var(--d-fg,#F4F8FD);margin-top:4px}'
    +'#um-roster .b{padding:4px 8px 8px;display:flex;flex-direction:column;gap:6px}'
    +'#um-roster .um-roster-ph{font:600 13px/1.3 system-ui,"Segoe UI",sans-serif;color:var(--d-edge,#8FA3C2)}'
    +'#um-roster .sl{display:flex;flex-wrap:wrap;gap:5px;margin-top:3px}'
    +'#um-roster .inc{font:600 12px ui-monospace,monospace;color:var(--d-g2,#E8C872)}#um-roster .note{color:var(--muted,#8FA3C2);font-size:13px}'
    +'#um-roster-pool{margin-top:5px;border:1px solid var(--d-edge,#8FA3C2);border-radius:var(--d-r,10px);padding:6px;display:flex;flex-direction:column;gap:5px}'
    +'#um-roster-pool .typ{display:flex;flex-direction:column;gap:3px;font-size:13px;color:var(--d-edge,#8FA3C2)}#um-roster-q{width:100%}'
    +'#um-roster-sug{display:flex;flex-direction:column;gap:3px}#um-roster-sug:empty{display:none}'
    +'#um-roster-pool .flt{display:flex;flex-wrap:wrap;gap:6px}#um-roster-pool .flt label{display:flex;flex-direction:column;gap:2px;font-size:13px;color:var(--d-edge,#8FA3C2)}#um-roster-pool select{max-width:220px}'
    +'#um-roster-pool .lst{max-height:260px;overflow:auto;display:flex;flex-direction:column;gap:3px}'
    +'#um-roster-pool :is(.um-roster-pl,.um-roster-sug){justify-content:flex-start!important;text-align:left}'
    +'#um-roster-pool :is(.um-roster-pl,.um-roster-sug) span{color:var(--d-edge,#8FA3C2);font-weight:500}'
    +'#um-roster .acc{display:flex;gap:6px;flex-wrap:wrap}#um-roster-name{flex:1 1 140px}#um-roster-accept:disabled{opacity:.45;cursor:not-allowed}'
    +'#um-roster-msg{color:var(--d-gedge,#FFE9A8)}#um-roster-sealed{color:var(--d-g1,#F6DD94);font-weight:600}';
  document.head.appendChild(css);
  /* la fenêtre suit le niveau affiché (même cadence que #um-u-mine) */
  let last='';
  setInterval(()=>{ const on=onFloor(); const d=$('um-roster'); const mine=$('um-u-mine');
    const k=on+'|'+!!mine+'|'+(d&&mine&&mine.nextSibling===d);
    if(k!==last||(on&&(!d||!mine||mine.nextSibling!==d))){ last=k; const f=document.activeElement; if(!(f&&f.closest&&f.closest('#um-roster'))) render(); } },1000);
})();
