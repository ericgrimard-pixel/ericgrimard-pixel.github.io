/* um/engine/hub-v2212-hier.js — Hub v22.12 — YB1, 27 déc. 2026.
   Éric, voix, 27 déc. 2026, ~0 h 51 – 1 h 36 : la hiérarchie de gouvernance du panneau de droite est LUE dans la feuille de données de chaque univers,
   rien n'est inventé. Modèle maître Hockey : Ligue -> Conférences (conf) -> Divisions (div) -> Clubs (club) -> Positions (pos) -> Joueurs.
   Autres sports : la même chaîne naturelle avec les types réellement présents (lg, team, unit, role, pg…).
   Finance : Continents -> Pays (cty) -> Parquets -> Marchés -> Secteurs (sec) -> Industries (ind) -> Entreprises, niveaux présents seulement.
   Autres univers : les types Classe 2 réels dans l'ordre de leur feuille (fentes de Contexte), sinon du plus petit nombre de conteneurs au plus grand.
   Sous Diagnostic · Fiche (#um-diag-dock), dans #um-right-body : #um-hier montre d'abord seulement la plus grande classe de conteneurs ;
   un clic sur un conteneur développe seulement ses enfants réels au niveau suivant (intersection exacte des Classe 1) et le sélectionne
   (intersection multi-axes avec les Classe 2 déjà retenues, ex. Main = Droitier) ; chaque niveau développé a son × ; « × Tout » replie tout ;
   le survol allume les membres exacts à 100 % et baisse le reste à 5 % ; le double-clic remonte aussi les pas de la hiérarchie.
   v22.20 (Claude, 30 déc. 2026) — Éric, voix, 30 déc. 2026, ~0 h 48 : « all the other sports are not linked, and the museums have been completely
   unlinked … all the other fields have to be plugged in a completely coherent manner according to the new template. » Gabarit hockey branché sur
   tous les sports : (1) un étage est un sport quand il descend de l'univers Sports (UM_FLOOR_BY) ou quand son terrain est un terrain de sport, pas
   seulement quand il porte club / team / pos ; le football (FIFA) et ses 23 étages fb-* tombaient dans l'ordre générique, où les tranches dérivées
   (classement, bilan buts, mouvement, niveau) devenaient des niveaux de gouvernance ; (2) la chaîne lit la confédération avant l'association et la
   ligue (FIFA : Confédération → Association → Ligue → Clubs) ; hockey, NFL, MLB, NBA, rugby et cricket inchangés ; (3) un étage de sport sans
   niveau de gouvernance (une seule ligue, ex. Premier League) montre directement sa Classe 1, comme le bas de la chaîne hockey, au lieu d'un
   panneau vide. Musées, musique, Santé, Voyage : l'ordre de leur feuille (fentes de Contexte), inchangé. */
(function(){
  'use strict';
  var R=document.getElementById('right'); if(!R) return;
  var KEEP={capture:true,signal:new AbortController().signal};

  var css=[
    '#um-hier{order:-1100!important;display:flex;flex-direction:column;gap:3px;border:1px solid rgba(127,209,255,.35);border-radius:8px;background:#0a1019;padding:4px 5px;margin:0}',
    '#um-hier[hidden]{display:none!important}',
    '#um-hier .um-h-lvl{display:flex;flex-direction:column;gap:2px}',
    '#um-hier .um-h-lh{display:flex;align-items:center;gap:6px;font:600 10.5px/1.3 system-ui,sans-serif;color:#8fb8d6;letter-spacing:.03em;text-transform:uppercase;padding:1px 2px}',
    '#um-hier .um-h-lh .um-h-cnt{color:#5f87a6;font-weight:500;text-transform:none;letter-spacing:0}',
    '#um-hier .um-h-x{margin-left:auto;font:700 11px/1 system-ui,sans-serif;height:18px;min-height:0;padding:0 5px;border:1px solid #7fd1ff;border-radius:5px;background:#0a1019;color:#bfe8ff;cursor:pointer;box-shadow:none}',
    '#um-hier .um-h-x:hover{color:#fff;background:rgba(127,209,255,.18)}',
    '#um-hier .um-h-items{display:flex;flex-wrap:wrap;gap:3px}',
    '#um-hier .um-h-b{display:inline-flex;align-items:center;gap:4px;height:22px;min-height:0;max-width:100%;padding:2px 7px;font:500 12px/1.2 system-ui,sans-serif;border:1px solid #7fd1ff;border-radius:6px;background:rgba(13,26,38,.85);color:#d9f1ff;cursor:pointer;box-shadow:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#um-hier .um-h-b:hover{border-color:#bfe8ff;color:#fff;background:rgba(127,209,255,.14)}',
    '#um-hier .um-h-b.um-h-open,#um-hier .um-h-b.um-h-sel{border-color:#5fd690;color:#d8ffe8;background:rgba(95,214,144,.14)}',
    '#um-hier .um-h-b .um-h-n{color:#7fd1ff;font-size:10.5px}',
    '#um-hier .um-h-b.um-h-open .um-h-n,#um-hier .um-h-b.um-h-sel .um-h-n{color:#5fd690}',
    '#um-hier .um-h-kids{margin:2px 0 2px 8px;padding-left:6px;border-left:1px solid rgba(127,209,255,.35);display:flex;flex-direction:column;gap:2px}',
    '#um-hier .um-h-flt{font:500 10.5px/1.3 system-ui,sans-serif;color:#5fd690;padding:0 2px}'
  ].join('\n');
  var st=document.createElement('style'); st.id='um-v2212-css'; st.textContent=css; (document.head||document.documentElement).appendChild(st);

  /* ---------- lecture de la feuille de données ---------- */
  var SPORT_CHAIN=['conf','conference','lg','assoc','league','div','division','club','team','unit','role','pg','pos','position']; /* v22.20 : conf avant assoc et ligue (FIFA : confédération → association → ligue) ; était lg, league, assoc, conf */
  var SPORT_SECONDARY={hand:1,nat:1,dyr:1,drnd:1,age:1,bats:1,throws:1,tier:1,coh:1,orig:1};
  var FIN_CHAIN=['continent','cont','cty','country','floor','parquet','market','mkt','exchange','sec','sector','ind','industry'];
  var SLOT_TY={team:['club','team'],orig:['nat','cty','orig'],coh:['dyr','drnd','age','coh'],conf:['conf','lg','assoc','league'],pos:['pg','pos'],hand:['hand','bats','throws'],div:['div']};
  function agg(){ try{ return window.__umAggregates?window.__umAggregates():null; }catch(e){ return null; } }
  /* v22.20 : un étage descend-il de l'univers Sports ? (même remontée des parents que universe-bar.js ; le terrain du survol en secours) */
  function sportFloor(id){
    var by=window.UM_FLOOR_BY||{}, x=id, n=0;
    while(x && n++<40){ if(x==='sports') return x!==id; var f=by[x]; if(!f||!f.parent) break; x=f.parent; }
    try{ var T=window.UM_TERRAIN; if(T&&T.isSport&&T.of) return !!T.isSport(T.of(id,{kind:1})); }catch(e){}
    return false;
  }
  function sysId(){ try{ return window.__umAggSys?window.__umAggSys():''; }catch(e){ return ''; } }
  var model=null, modelKey='';
  function build(){
    var A=agg(); if(!A||!A.c2) return null;
    var sys=sysId();
    var key=sys+'|'+A.c2.length+'|'+A.c1;
    /* env-plug 30 déc. 2026 : l'ordre d'une feuille (musique, Voyage…) suit les fentes de Contexte ; si le modèle est construit
       avant que les fentes du nouvel étage soient écrites, il gardait l'ordre par nombre de conteneurs (routes : transporteur avant aéroport).
       La signature des fentes entre dans la clé : le modèle est refait quand les fentes de l'étage arrivent. */
    try{ key+='|'+[].slice.call(document.querySelectorAll('#um-v70-ctx .um-v70-s[data-slot]')).map(function(e){ return e.getAttribute('data-slot'); }).join(','); }catch(e){}
    if(model && modelKey===key) return model;
    var types={}, order=[];
    A.c2.forEach(function(c){
      if(c.mine || c.ty==='mine' || c.ty==='cardw') return;
      if(!types[c.ty]){ types[c.ty]={ty:c.ty,cards:[]}; order.push(c.ty); }
      types[c.ty].cards.push(c);
    });
    var label={}; try{ (window.__umC2All?window.__umC2All():[]).forEach(function(c){ if(!label[c.ty]) label[c.ty]=c.tyl; }); }catch(e){}
    var present=order.filter(function(t){ return types[t].cards.length>=1; });
    var sportish=(sportFloor(sys) && !types.sec && !types.ind) || (present.some(function(t){ return ['conf','lg','club','team','div','pos'].indexOf(t)>=0; }) && present.some(function(t){ return ['club','team','pos','lg'].indexOf(t)>=0; }) && !types.sec && !types.ind); /* v22.20 : l'univers Sports d'abord */
    var finance=!!(types.sec||types.ind) && !sportish;
    var chain=[], kind;
    if(sportish){
      kind='sport';
      SPORT_CHAIN.forEach(function(t){ if(types[t] && present.indexOf(t)>=0) chain.push(t); });
    } else if(finance){
      kind='finance';
      FIN_CHAIN.forEach(function(t){ if(types[t] && types[t].cards.length>=2) chain.push(t); });
    } else {
      kind='sheet';
      var slots=[]; try{ slots=[].slice.call(document.querySelectorAll('#um-v70-ctx .um-v70-s[data-slot]')).map(function(e){ return e.getAttribute('data-slot'); }); }catch(e){}
      slots.forEach(function(s){
        var cand=(SLOT_TY[s]||[s]).concat([s]);
        cand.forEach(function(t){ if(types[t] && chain.indexOf(t)<0 && s!=='c2' && s!=='ana') chain.push(t); });
      });
      var rest=present.filter(function(t){ return chain.indexOf(t)<0; }).sort(function(a,b){ return types[a].cards.length-types[b].cards.length; });
      chain=chain.concat(rest);
    }
    /* niveaux à un seul conteneur réel : pas de choix, on ne les montre pas s'il existe un niveau plus riche */
    if(chain.length>1){ var rich=chain.filter(function(t){ return types[t].cards.length>=2; }); if(rich.length) chain=rich; }
    var byIdx={}; A.c2.forEach(function(c){ byIdx[c.idx]=c; });
    model={sys:sys,kind:kind,chain:chain,types:types,label:label,A:A,byIdx:byIdx,c1:A.c1Items||[]};
    modelKey=key;
    return model;
  }
  function membersOf(m,idx){ var c=m.byIdx[idx]; return c?(c.members||[]):[]; }
  /* Un niveau enfant est « emboîté » quand chaque conteneur enfant appartient presque entièrement à UN parent et que les enfants
     se répartissent entre plusieurs parents (Divisions dans Conférences, Clubs dans Divisions, Industries dans Secteurs, États dans Régions).
     Sinon les niveaux se croisent (Secteurs dans Pays, Positions dans Clubs, Tonalités dans Genres) : tout enfant ayant une intersection réelle apparaît. */
  function nestedLevel(m,depth){
    if(depth<=0) return false;
    if(m.nestedCache==null) m.nestedCache={};
    if(m.nestedCache[depth]!=null) return m.nestedCache[depth];
    var P=m.types[m.chain[depth-1]].cards, C=m.types[m.chain[depth]].cards;
    var PS=P.map(function(p){ var s={}; (p.members||[]).forEach(function(i){ s[i]=1; }); return s; });
    var fr=[], best={};
    C.forEach(function(c){
      var mem=c.members||[]; if(!mem.length) return;
      var bi=-1, bn=0;
      PS.forEach(function(s,pi){ var n=0; mem.forEach(function(i){ if(s[i]) n++; }); if(n>bn){ bn=n; bi=pi; } });
      fr.push(bn/mem.length); if(bi>=0) best[bi]=(best[bi]||0)+1;
    });
    fr.sort(function(a,b){ return a-b; });
    var med=fr.length?fr[Math.floor(fr.length/2)]:0;
    var mx=0, tot=0; Object.keys(best).forEach(function(k){ tot+=best[k]; if(best[k]>mx) mx=best[k]; });
    var res=med>=0.6 && tot>0 && (mx/tot)<=0.75;
    m.nestedCache[depth]=res; return res;
  }
  function belongs(c, scope, nested){
    var mem=c.members||[]; if(!mem.length) return false;
    var n=0; mem.forEach(function(i){ if(scope[i]) n++; });
    return nested ? (n/mem.length)>=0.5 : n>0;
  }

  /* ---------- état de la hiérarchie : chemin développé + nœud retenu ---------- */
  var path=[];      /* [{ty, idx}] conteneurs développés, du haut vers le bas */
  var selLeaf=null; /* idx Classe 1 retenu dans la hiérarchie */
  var hierPicks=[]; /* Classe 2 posées par la hiérarchie (pour les remplacer proprement) */
  function stateSig(){ return path.map(function(p){ return p.ty+':'+p.idx; }).join('>')+(selLeaf!=null?'#'+selLeaf:''); }
  window.__umHierState=stateSig;
  window.__umHierRestore=function(sig){
    sig=sig||''; var leaf=null; var h=sig.indexOf('#');
    if(h>=0){ leaf=+sig.slice(h+1); sig=sig.slice(0,h); }
    path=sig?sig.split('>').map(function(s){ var q=s.split(':'); return {ty:q[0],idx:+q[1]}; }):[];
    selLeaf=leaf;
    render(true);
  };
  window.__umHierModel=function(){ var m=build(); return m?{sys:m.sys,kind:m.kind,chain:m.chain.slice(),state:stateSig()}:null; };

  /* filtre multi-axes : Classe 2 retenues hors du chemin de la hiérarchie (ex. Main = Droitier) */
  function axisFilter(m){
    var picks=[]; try{ picks=window.__umPickList?window.__umPickList():[]; }catch(e){}
    var inPath={}; path.forEach(function(p){ inPath[p.idx]=1; });
    var byTy={};
    picks.forEach(function(p){
      if(p.kind!==2) return;
      var c=m.byIdx[p.idx]; if(!c||c.mine||inPath[p.idx]||hierPicks.indexOf(p.idx)>=0) return;
      (byTy[c.ty]=byTy[c.ty]||[]).push(c);
    });
    var set=null, names=[];
    Object.keys(byTy).forEach(function(t){
      var u={}; byTy[t].forEach(function(c){ (c.members||[]).forEach(function(i){ u[i]=1; }); names.push(c.name); });
      if(set==null) set=u; else { var n={}; Object.keys(set).forEach(function(i){ if(u[i]) n[i]=1; }); set=n; }
    });
    return {set:set,names:names};
  }
  function scopeSet(m,depth){ /* intersection des membres du chemin jusqu'à depth (exclu) */
    var s=null;
    for(var d=0; d<depth; d++){
      var mem=membersOf(m,path[d].idx), u={}; mem.forEach(function(i){ u[i]=1; });
      if(s==null) s=u; else { var n={}; Object.keys(s).forEach(function(i){ if(u[i]) n[i]=1; }); s=n; }
    }
    return s;
  }
  function inter(mem, scope, flt){
    return mem.filter(function(i){ return (scope==null||scope[i]) && (flt==null||flt[i]); });
  }
  function parentSet(m,depth){ var u={}; membersOf(m,path[depth-1].idx).forEach(function(i){ u[i]=1; }); return u; }
  function allC1(m){ var a=[]; for(var i=0;i<m.c1.length;i++) a.push(m.c1[i].idx); return a; }

  /* ---------- rendu ---------- */
  function host(){
    var B=document.getElementById('um-right-body'); if(!B) return null;
    var H=document.getElementById('um-hier');
    if(!H){ H=document.createElement('section'); H.id='um-hier'; H.setAttribute('aria-label','Hiérarchie de gouvernance'); }
    if(H.parentNode!==B) B.insertBefore(H,B.firstChild);
    return H;
  }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function lvlLabel(m,ty){ return m.label[ty]||ty; }
  var lastHTML='';
  function render(force){
    var H=host(); if(!H) return;
    var m=build();
    if(m && !m.chain.length && (m.kind==='sport' || m.kind==='finance') && m.c1.length){ /* v22.20 : étage de sport sans niveau de gouvernance : sa Classe 1, directement */
      /* env-plug 30 déc. 2026 : même règle pour un étage Finance sans niveau de conteneur réel (une industrie, ou secteur/industrie [INCOMPLET]) : ses entreprises, Classe 1, directement. Aucun niveau n'est inventé. */
      H.hidden=false; path=[];
      var flt0=axisFilter(m), h0='';
      if(flt0.names.length) h0+='<div class="um-h-flt">∩ '+esc(flt0.names.join(' ∩ '))+'</div>';
      h0+=playersHTML(m,0,flt0.set);
      if(force || h0!==lastHTML){ H.innerHTML=h0; lastHTML=h0; }
      return;
    }
    if(!m || !m.chain.length){ if(H.innerHTML) H.innerHTML=''; H.hidden=true; lastHTML=''; return; }
    H.hidden=false;
    /* chemin valide pour ce système */
    path=path.filter(function(p,d){ return m.chain[d]===p.ty && m.byIdx[p.idx]; });
    var flt=axisFilter(m);
    var html='';
    if(flt.names.length) html+='<div class="um-h-flt">∩ '+esc(flt.names.join(' ∩ '))+'</div>';
    html+=levelHTML(m,0,flt.set);
    if(force || html!==lastHTML){ H.innerHTML=html; lastHTML=html; }
  }
  function levelHTML(m,depth,flt){
    var ty=m.chain[depth];
    var scope=scopeSet(m,depth);
    var cards=m.types[ty].cards;
    var items=[];
    cards.forEach(function(c){
      var mem=inter(c.members||[],scope,flt);
      if(depth>0 && !mem.length) return;
      /* appartenance jugée par rapport au parent immédiat (pas à toute la portée), pour garder p. ex. les groupes de postes sous Défense d'un club */
      if(depth>0 && !belongs(c,parentSet(m,depth),nestedLevel(m,depth))) return;
      items.push({c:c,n:mem.length});
    });
    var opened=path[depth];
    var h='<div class="um-h-lvl" data-depth="'+depth+'" data-ty="'+esc(ty)+'">';
    h+='<div class="um-h-lh"><span>'+esc(lvlLabel(m,ty))+'</span><span class="um-h-cnt">'+items.length+'</span>';
    if(opened) h+='<button type="button" class="um-h-x" data-collapse="'+depth+'" title="Rétracter ce niveau" aria-label="Rétracter ce niveau">×</button>';
    h+='</div><div class="um-h-items">';
    items.forEach(function(it){
      var on=opened && opened.idx===it.c.idx;
      h+='<button type="button" class="um-h-b'+(on?' um-h-open':'')+'" data-h2="'+it.c.idx+'" data-depth="'+depth+'" title="'+esc(it.c.name)+'">'+esc(it.c.name)+' <span class="um-h-n">'+it.n+'</span></button>';
    });
    h+='</div>';
    if(opened){
      h+='<div class="um-h-kids">';
      if(depth+1<m.chain.length) h+=levelHTML(m,depth+1,flt);
      else h+=playersHTML(m,depth+1,flt);
      h+='</div>';
    }
    h+='</div>';
    return h;
  }
  function playersHTML(m,depth,flt){
    var scope=scopeSet(m,depth);
    var ids=inter(allC1(m),scope,flt);
    var names={}; m.c1.forEach(function(x){ names[x.idx]=x.name; });
    var h='<div class="um-h-lvl um-h-players" data-depth="'+depth+'" data-ty="c1">';
    h+='<div class="um-h-lh"><span>Classe 1</span><span class="um-h-cnt">'+ids.length+'</span>'+(depth>0?'<button type="button" class="um-h-x" data-collapse="'+(depth-1)+'" title="Rétracter ce niveau" aria-label="Rétracter ce niveau">×</button>':'')+'</div>'; /* v22.20 : au niveau 0 (sport sans gouvernance), rien à rétracter */
    h+='<div class="um-h-items">';
    ids.sort(function(a,b){ return String(names[a]).localeCompare(String(names[b])); }).forEach(function(i){
      h+='<button type="button" class="um-h-b um-h-p'+(selLeaf===i?' um-h-sel':'')+'" data-h1="'+i+'" title="'+esc(names[i])+'">'+esc(names[i])+'</button>';
    });
    h+='</div></div>';
    return h;
  }

  /* ---------- sélection ---------- */
  function picked(kind,idx){ try{ return !!(window.__umPicked && window.__umPicked({kind:kind,idx:idx})); }catch(e){ return false; } }
  function selectNode(m,depth,idx){
    /* retire les Classe 2 posées par la hiérarchie qui ne sont pas des ancêtres, pose celle-ci ; garde les autres axes */
    var keep={}; for(var d=0; d<depth; d++) keep[path[d].idx]=1; keep[idx]=1;
    var off=hierPicks.filter(function(i){ return !keep[i] && picked(2,i); }).map(function(i){ return {kind:2,idx:i}; });
    if(selLeaf!=null && picked(1,selLeaf)) off.push({kind:1,idx:selLeaf});
    try{ if(off.length && window.__umSetMany) window.__umSetMany(off,false); }catch(e){}
    hierPicks=hierPicks.filter(function(i){ return keep[i]; });
    try{ if(window.__umSetPick) window.__umSetPick({kind:2,idx:idx},true); }catch(e){}
    if(hierPicks.indexOf(idx)<0) hierPicks.push(idx);
    selLeaf=null;
  }
  function deselectFrom(m,depth){
    var keep={}; for(var d=0; d<depth; d++) keep[path[d].idx]=1;
    var off=hierPicks.filter(function(i){ return !keep[i] && picked(2,i); }).map(function(i){ return {kind:2,idx:i}; });
    if(selLeaf!=null && picked(1,selLeaf)) off.push({kind:1,idx:selLeaf});
    try{ if(off.length && window.__umSetMany) window.__umSetMany(off,false); }catch(e){}
    hierPicks=hierPicks.filter(function(i){ return keep[i]; });
    selLeaf=null;
  }

  document.addEventListener('click', function(e){
    var t=e.target; if(!t || !t.closest) return;
    var H=t.closest('#um-hier'); if(!H) return;
    var m=build(); if(!m) return;
    var x=t.closest('.um-h-x');
    if(x){
      e.preventDefault(); e.stopPropagation();
      var d=+x.getAttribute('data-collapse');
      path=path.slice(0,d);
      deselectFrom(m,d);
      render(true);
      try{ if(window.__umCtxFocus) window.__umCtxFocus(); }catch(err){} /* v22.14 : la fenêtre de contexte montre ce qui reste ouvert */
      return;
    }
    var b2=t.closest('[data-h2]');
    if(b2){
      e.preventDefault(); e.stopPropagation();
      var idx=+b2.getAttribute('data-h2'), depth=+b2.getAttribute('data-depth');
      if(path[depth] && path[depth].idx===idx){
        /* déjà développé : un seul clic ne désengage jamais ; on s'assure seulement qu'il reste retenu */
        try{ if(window.__umSetPick) window.__umSetPick({kind:2,idx:idx},true); }catch(err){}
        return;
      }
      path=path.slice(0,depth); path.push({ty:m.chain[depth],idx:idx});
      selectNode(m,depth,idx);
      render(true);
      try{ if(window.__umCtxFocus) window.__umCtxFocus(); }catch(err){} /* v22.14 : la fenêtre de contexte montre le conteneur ouvert */
      return;
    }
    var b1=t.closest('[data-h1]');
    if(b1){
      e.preventDefault(); e.stopPropagation();
      var i=+b1.getAttribute('data-h1');
      var wasSel=(selLeaf===i) && picked(1,i); /* env-plug 30 déc. 2026 : déjà retenu */
      try{ if(window.__umSetPick) window.__umSetPick({kind:1,idx:i},true); }catch(err){}
      selLeaf=i;
      /* env-plug 30 déc. 2026 (Éric : double-clic = remonter d'un pas, partout) : un objet de Classe 1 déjà retenu n'est pas
         redessiné ; le redessin remplaçait le bouton entre les deux clics du double-clic, qui n'était alors jamais émis, et un
         double-clic sur un club (étage d'une seule ligue) ou un joueur retenu ne remontait pas. Même règle que le conteneur déjà développé. */
      if(!wasSel) render(true);
      try{ if(window.__umCtxFocus) window.__umCtxFocus(); }catch(err){} /* v22.14 : la fenêtre de contexte montre l'objet retenu */
    }
  }, KEEP);

  /* ---------- survol : membres exacts à 100 %, le reste à 5 % ---------- */
  var saved=null, curKey='';
  function relC2(m,ids){
    var s={}; ids.forEach(function(i){ s[i]=1; });
    var out=[]; m.A.c2.forEach(function(c){ if(c.mine) return; var mm=c.members||[]; for(var k=0;k<mm.length;k++){ if(s[mm[k]]){ out.push(c.idx); break; } } });
    return out;
  }
  function hoverIn(b){
    var m=build(); if(!m) return;
    var flt=axisFilter(m).set, ids, c2=[];
    if(b.hasAttribute('data-h2')){
      var idx=+b.getAttribute('data-h2'), depth=+b.getAttribute('data-depth');
      var scope=scopeSet(m,depth);
      /* si le nœud est dans le chemin, sa portée inclut ses ancêtres */
      ids=inter(membersOf(m,idx),scope,flt);
      c2=[idx].concat(path.slice(0,depth).map(function(p){ return p.idx; }));
    } else {
      var i=+b.getAttribute('data-h1'); ids=[i];
    }
    var key=b.hasAttribute('data-h2')?'2:'+b.getAttribute('data-h2'):'1:'+b.getAttribute('data-h1');
    if(key===curKey) return;
    if(!saved) saved=window.__umHLState?window.__umHLState():{mode:null};
    curKey=key;
    var c2all=c2.concat(relC2(m,ids).filter(function(x){ return c2.indexOf(x)<0; }));
    try{ if(window.__umSetHL) window.__umSetHL({c1:ids,c2:c2all}); }catch(e){}
  }
  function hoverOut(){
    if(!curKey && !saved) return;
    curKey='';
    try{ if(saved){ if(window.__umHLRestore) window.__umHLRestore(saved); else if(window.__umSetHL) window.__umSetHL(saved.mode==='set'?{c1:saved.c1,c2:saved.c2}:null); } }catch(e){}
    saved=null;
  }
  document.addEventListener('pointerover', function(e){
    var t=e.target; var b=t && t.closest && t.closest('#um-hier [data-h2],#um-hier [data-h1]');
    if(b) hoverIn(b); else if(curKey) hoverOut();
  }, KEEP); /* env-plug 30 déc. 2026 : signal propre, sinon engine.js retire l’écouteur au premier changement d’univers */
  document.addEventListener('pointerout', function(e){ if(!e.relatedTarget && curKey) hoverOut(); }, KEEP);

  /* ---------- « × Tout » replie toute la hiérarchie ---------- */
  function reset(){ path=[]; selLeaf=null; hierPicks=[]; hoverOut(); render(true); }
  window.__umHierReset=reset;
  window.addEventListener('click', function(e){
    var b=e.target && e.target.closest && e.target.closest('#um-diag-clear'); if(!b) return;
    setTimeout(reset,0);
  }, KEEP); /* capture sur window : passe avant « × Tout » (v22.11) qui arrête la propagation immédiate */

  /* ---------- suivi : système, sélections d'autres axes, reconstruction du corps ---------- */
  var lastSys='', lastPicks='', lastKey='';
  setInterval(function(){
    var s=sysId();
    if(s!==lastSys){ lastSys=s; model=null; path=[]; selLeaf=null; hierPicks=[]; lastHTML=''; }
    var pk=''; try{ pk=(window.__umPickList?window.__umPickList():[]).map(function(p){ return p.kind+':'+p.idx; }).sort().join(','); }catch(e){}
    var H=document.getElementById('um-hier'), B=document.getElementById('um-right-body');
    build(); var kchg=(modelKey!==lastKey); lastKey=modelKey; /* v22.20b : un nouvel étage (ou ses données arrivées) redessine la hiérarchie ; sinon un étage d'une seule ligue gardait celle de l'étage d'avant */
    if(kchg || pk!==lastPicks || !H || (B && H.parentNode!==B) || (H && !H.innerHTML && !H.hidden)){ lastPicks=pk; render(false); }
    else host();
  }, 300);
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', function(){ render(true); }); else render(true);
})();
