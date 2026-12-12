/* hub-roster.js — Équipe de rêve multi-sport (Dream Team) — v21.63.2 — YB1, 11 déc 2026, sur 043fafe (v21.63.1).
   Un seul cœur d'alignement + une petite configuration par sport (étage, champ de position et codes, gabarit, filtres).
   Ordre d'Éric (voix, 11 déc 2026) : (1) un alignement vide qui montre chaque poste à pourvoir, avec le nombre de postes ouverts
   par poste ; (2) un clic sur un poste ouvert révèle les joueurs pertinents pour ce poste, filtrables ; (3) un clic sur un objet joueur,
   dans la galaxie ou dans la liste, ou son nom tapé, l'assigne au poste désigné ; (4) l'alignement complet, « Accepter » le scelle :
   il crée l'objet de Classe 2 qui porte le nom de l'équipe, dans le système. Décisions de 19 h 35 (v21.63.1) : gabarit standard gardé avec
   [INCOMPLET], pas de filtre pays d'origine, poste suivant désigné, refus d'un autre poste avec message, poste rempli redésignable, nom
   tapé sans accents ni casse avec suggestions du seul poste désigné, boutons de poste et liste dans la fenêtre, style du Hub.
   Ordre de 20 h 48 (v21.63.2) : la même structure pour le football américain (NFL), le baseball (MLB) et le football (étages FIFA).

   MIROIR (où il se tient) : couche extérieure, hors du moteur. Base 043fafe. Par sport, la source est le fichier de l'étage
   (lib-nhl.js ; lib-nfl.js ; lib-mlb.js ; silos.js pour le football), aux prises T₀ / T₁ de ses données. La couche lit les objets
   dans le tableau même que le moteur dessine (window.LIB[étage].data.t = TK du moteur : même tableau, même indice) et ne sélectionne
   que par les crochets publics du moteur (__umSelect, __umSetMany, __umPickList, __umProbe, __umAggSys, chaîne __umPickSync comme
   hub-v2129.js et travel-days.js). Elle n'écrit rien elle-même : « Accepter » passe par le chemin de création existant (v20.91.1 /
   v21.56 : #um-mine-new → #um-mine-add → #um-mine-name → #um-mine-go → um.myClass2.v1 → __umRemanifest → cartes « mine »).
   PURETÉ : l'objet de la galaxie, la ligne de la liste, la suggestion tapée et le membre de la Classe 2 sont le même objet (indice).
   SERPENT : galaxie → poste → Classe 2 scellée → effondrement des mêmes membres, manifesté dans la même galaxie.
   Gabarits : aucune source ne porte d'effectif par poste → gabarits standard, tous marqués [INCOMPLET]. Rien n'est inventé. */
(function(){
  'use strict';
  const KEEP={signal:new AbortController().signal};
  const $=id=>document.getElementById(id);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=s=>String(s==null?'':s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim(); /* sans accents ni casse */
  const NSUG=8;

  /* ---------- lecture des colonnes de Classe 2 d'un objet (étages à colonnes : NFL, MLB) — les données telles quelles ---------- */
  const C2C=new WeakMap();
  function c2of(D,i){ let m=C2C.get(D); if(!m){ m=[]; C2C.set(D,m); } if(m[i]) return m[i];
    const o={}; (D.t[i].c2||[]).forEach(ci=>{ const c=D.c2[ci]; if(c) (o[c.ty]=o[c.ty]||[]).push(c.short||c.name); }); return m[i]=o; }
  const tk=(D,t)=>t.st&&t.st[1]?1:t.st&&t.st[0]?0:null; /* prise la plus récente où l'objet est présent */

  /* ---------- configurations par sport (seule partie propre à chaque sport) ---------- */
  /* slots : [code, libellé pluriel, libellé singulier, nombre, codes acceptés de la source] */
  function hkClub(t){ const d=t.cl&&t.cl[1]?1:t.cl&&t.cl[0]?0:-1; if(d<0) return {ab:null,take:null}; const c=t.cl[d]; return {ab:c[c.length-1],take:d}; } /* même règle que clubAt du moteur */
  function hkDiv(D,dv){ const c=(D.c2||[]).find(x=>x.id==='div:'+dv); return c?c.name:dv; }
  const CFG=[
    { id:'nhl', title:'LNH', floor:s=>s==='nhl',
      slots:[['G','Gardiens','gardien',2,['G']],['D','Défenseurs','défenseur',6,['D']],['C','Centres','centre',4,['C']],['L','Ailiers gauches','ailier gauche',4,['L']],['R','Ailiers droits','ailier droit',4,['R']]],
      tpl:'Effectif par poste absent des données : gabarit LNH standard (2 G, 6 D, 4 C, 4 AG, 4 AD = 20).',
      field:'champ pos', codeName:c=>({C:'centre',L:'ailier gauche',R:'ailier droit',D:'défenseur',G:'gardien'})[c]||c,
      row:(D,i)=>{ const t=D.t[i], c=hkClub(t), cc=c.ab?D.clubs[c.ab]:null; const r={i,name:t.s,codes:[t.pos],take:c.take,f:{div:cc?cc.div:null,club:c.ab}};
        r.info=t.pos+' · '+(c.ab||'—')+' · '+(cc?hkDiv(D,cc.div):'—')+' · '+(t.bc||'—')+(c.take===0?' · '+D.dates[0]+' seulement':''); r.short=t.pos+' · '+(c.ab||'—'); r.noTeam=!c.ab; return r; },
      filters:[{k:'div',label:'Division',all:'Toutes',name:(D,v)=>hkDiv(D,v)},{k:'club',label:'Club',all:'Tous',name:(D,c)=>c+' · '+(D.clubs[c]?D.clubs[c].name:''),dep:'div'}],
      fnote:'Division et club : dernier club de la prise la plus récente (champ cl).' },
    { id:'nfl', title:'NFL', floor:s=>s==='nfl',
      slots:[['QB','Quarts-arrières','quart-arrière',1,['QB']],['RB','Demis offensifs','demi offensif',1,['RB','FB']],['WR','Receveurs éloignés','receveur éloigné',3,['WR']],['TE','Ailiers rapprochés','ailier rapproché',1,['TE']],
        ['OT','Bloqueurs (OT)','bloqueur',2,['OT','OL']],['G','Gardes (G)','garde',2,['G','OL']],['C','Centres','centre',1,['C','OL']],
        ['DE','Ailiers défensifs','ailier défensif',2,['DE','DL']],['DT','Plaqueurs défensifs','plaqueur défensif',2,['DT','NT','DL']],['LB','Secondeurs','secondeur',3,['LB','ILB','MLB','OLB']],
        ['CB','Demis de coin','demi de coin',2,['CB','DB']],['S','Maraudeurs','maraudeur',2,['S','FS','SAF','DB']],['K','Botteur','botteur',1,['K']],['P','Dégageur','dégageur',1,['P']]],
      tpl:'Effectif par poste absent des données : gabarit NFL standard de partants — attaque 11 (1 QB, 1 RB {RB, FB}, 3 WR, 1 TE, 2 OT {OT, OL}, 2 G {G, OL}, 1 C {C, OL}), défense 11 en 4-3 (2 DE {DE, DL}, 2 DT {DT, NT, DL}, 3 LB {LB, ILB, MLB, OLB}, 2 CB {CB, DB}, 2 S {S, FS, SAF, DB}), 1 K, 1 P = 24. Codes : colonne position de la source (25 codes) ; LS non utilisé.',
      field:'colonne position', codeName:c=>c,
      row:(D,i)=>{ const t=D.t[i], o=c2of(D,i), r={i,name:t.s,codes:o.pos||[],take:tk(D,t),f:{club:t.sg||null}};
        r.info=(o.pos||['—']).join('/')+' · '+(t.sg||'—')+(r.take===0?' · '+D.dates[0]+' seulement':''); r.short=(o.pos||['—']).join('/')+' · '+(t.sg||'—'); r.noTeam=!t.sg; return r; },
      filters:[{k:'club',label:'Équipe',all:'Toutes',name:(D,c)=>c}],
      fnote:'Équipe : sigle de l\u2019objet (dernière équipe de la prise la plus récente, champ sg = recent_team). <span class="inc">[INCOMPLET]</span> Division et conférence : absentes des données NFL (Classe 2 : team, position group, position).' },
    { id:'mlb', title:'MLB', floor:s=>s==='mlb',
      slots:[['C','Receveurs','receveur',1,['C']],['1B','Premiers buts','premier but',1,['1B']],['2B','Deuxièmes buts','deuxième but',1,['2B']],['3B','Troisièmes buts','troisième but',1,['3B']],['SS','Arrêts-courts','arrêt-court',1,['SS']],
        ['LF','Voltigeurs de gauche','voltigeur de gauche',1,['OF']],['CF','Voltigeurs de centre','voltigeur de centre',1,['OF']],['RF','Voltigeurs de droite','voltigeur de droite',1,['OF']],['DH','Frappeurs désignés','frappeur désigné',1,['C','1B','2B','3B','SS','OF']],
        ['SP','Lanceurs partants','lanceur partant',5,['P']],['RP','Releveurs','releveur',8,['P']]],
      tpl:'Effectif par poste absent des données : gabarit MLB standard — 9 frappeurs (C, 1B, 2B, 3B, SS, LF, CF, RF, DH), 5 lanceurs partants et 8 releveurs = 22. La source (POS = position la plus jouée) ne distingue ni LF/CF/RF (seulement OF), ni le DH, ni partant/releveur (seulement P) : LF, CF et RF acceptent OF ; DH accepte tout joueur de position (pas P) ; SP et RP acceptent P.',
      field:'colonne POS', codeName:c=>c,
      row:(D,i)=>{ const t=D.t[i], o=c2of(D,i), r={i,name:t.s,codes:o.pos||[],take:tk(D,t),f:{lg:o.lg||[],club:t.sg||null}};
        r.info=(o.pos||['—']).join('/')+' · '+(t.sg||'—')+' · '+(o.lg||['—']).join('/')+(r.take===0?' · '+D.dates[0]+' seulement':''); r.short=(o.pos||['—']).join('/')+' · '+(t.sg||'—'); r.noTeam=!t.sg; return r; },
      filters:[{k:'lg',label:'Ligue',all:'Toutes',name:(D,v)=>v},{k:'club',label:'Équipe',all:'Toutes',name:(D,c)=>c,dep:'lg'}],
      fnote:'Équipe : sigle de l\u2019objet (dernière équipe, champ sg = teamID). Ligue : colonne lgID (un joueur échangé entre ligues porte les deux). <span class="inc">[INCOMPLET]</span> Division : absente des données MLB.' },
    { id:'football', title:'Football', floor:s=>s==='football'||/^fb-/.test(s||''), noPlayers:true,
      slots:[['GK','Gardiens de but','gardien de but',1,[]],['D','Défenseurs','défenseur',4,[]],['M','Milieux','milieu',4,[]],['F','Attaquants','attaquant',2,[]]],
      tpl:'Gabarit football standard (1 GK, 4 D, 4 M, 2 F = 11).',
      gap:'Aucun joueur dans les données de cet étage : la Classe 1 du football est le club (279 clubs, 13 ligues) ; les effectifs des clubs ne sont pas branchés (source silos.js). Rien ne peut être assigné sans inventer de joueurs.',
      field:'—', codeName:c=>c, row:(D,i)=>({i,name:D.t[i].s,codes:[],take:null,f:{},info:'club',short:'club'}), filters:[], fnote:'' }
  ];
  /* état propre à chaque étage (un alignement par sport) */
  const ST={};
  function st(c){ if(!ST[c.id]){ const S=[]; c.slots.forEach(p=>{ for(let k=1;k<=p[3];k++) S.push({pos:p[0],n:k,idx:null}); });
    ST[c.id]={SLOTS:S,armed:-1,sealed:null,msg:'',q:'',F:{name:''},prevPicked:new Set()}; } return ST[c.id]; }
  let busy=false, rolled=false; /* rolled : fenêtre enroulée par son bouton rond (v21.53 : le nom n'enroule ni ne déroule) */
  function sysId(){ try{ return window.__umAggSys?__umAggSys():''; }catch(e){ return ''; } }
  function cfg(){ const s=sysId(); return CFG.find(c=>c.floor(s))||null; }
  function data(){ const s=sysId(); const L=(window.LIB||[]).find(x=>x&&x.id===s&&x.data); return L?L.data:null; }
  function probe(){ try{ return window.__umProbe?__umProbe():null; }catch(e){ return null; } }
  const P=(c,code)=>c.slots.find(p=>p[0]===code);
  function assigned(S){ const s=new Set(); S.SLOTS.forEach(x=>{ if(x.idx!=null) s.add(x.idx); }); return s; }
  function openCount(S,pos){ return S.SLOTS.filter(x=>(!pos||x.pos===pos)&&x.idx==null).length; }
  function picked1(){ const s=new Set(); try{ (window.__umPickList?__umPickList():[]).forEach(o=>{ if(o.kind===1) s.add(o.idx); }); }catch(e){} return s; }
  const fits=(c,code,r)=>r.codes.some(x=>P(c,code)[4].indexOf(x)>=0);
  const nm=r=>r.name||'[sans nom · INCOMPLET]';

  function assign(i,from,k){
    const c=cfg(), D=data(); if(!c||!D) return false; const S=st(c);
    if(k==null) k=S.armed;
    if(k<0||!S.SLOTS[k]||!D.t[i]) return false;
    const prev=S.armed; S.armed=k;
    const sl=S.SLOTS[S.armed], p=P(c,sl.pos);
    if(c.noPlayers){ S.msg=(D.t[i].s||'Cet objet')+' est un club (Classe 1 de cet étage), pas un joueur : non assigné. [INCOMPLET]'; render(); return false; }
    const r=c.row(D,i);
    if(!fits(c,sl.pos,r)){ S.msg=nm(r)+' joue '+(r.codes.length?r.codes.map(x=>c.codeName(x)+' ('+x+')').join(' / '):'— (aucune position dans la source)')+' ; le poste désigné est '+p[2]+' ('+sl.pos+') : non assigné.'; render(); return false; }
    const other=S.SLOTS.findIndex((x,k)=>k!==S.armed&&x.idx===i); if(other>=0){ S.msg=nm(r)+' est déjà au poste '+S.SLOTS[other].pos+S.SLOTS[other].n+'.'; render(); return false; }
    sl.idx=i; S.q=''; S.msg=nm(r)+' → '+sl.pos+sl.n+(from==='scene'?' (double clic dans la galaxie)':from==='type'?' (nom tapé)':' (liste)');
    /* v21.63.4 (Éric, voix, 12 déc 2026, 14 h 13) — avance automatique : le poste ouvert suivant du même rôle ; le rôle complet,
       le rôle suivant encore à remplir (ordre du gabarit, en boucle), ses joueurs admissibles déjà allumés ; tout complet : l'équipe allumée. */
    /* placé ailleurs que le poste désigné (sa propre place) : le poste désigné, encore ouvert, reste désigné */
    const how=(prev>=0&&prev!==k&&S.SLOTS[prev]&&S.SLOTS[prev].idx==null)?(S.armed=prev,'kept'):advance(c,S,sl.pos);
    if(how==='next') S.msg+=' — rôle '+sl.pos+' complet : '+S.SLOTS[S.armed].pos+S.SLOTS[S.armed].n+' désigné ('+P(c,S.SLOTS[S.armed].pos)[2]+').';
    if(how==='full') S.msg+=' — alignement complet : nommez l’équipe, puis Accepter.';
    render(); if(how==='next'||how==='full') hlRole();
    if(how==='full'){ const n=$('um-roster-name'); if(n) try{ n.focus({preventScroll:true}); }catch(e){} }
    return true;
  }
  function advance(c,S,pos){
    const same=S.SLOTS.findIndex(x=>x.pos===pos&&x.idx==null); if(same>=0){ S.armed=same; return 'same'; }
    const order=c.slots.map(p=>p[0]), k0=order.indexOf(pos);
    for(let j=1;j<=order.length;j++){ const q=order[(k0+j)%order.length], f=S.SLOTS.findIndex(x=>x.pos===q&&x.idx==null); if(f>=0){ S.armed=f; return 'next'; } }
    S.armed=-1; return 'full';
  }
  /* les joueurs admissibles du rôle désigné (pas encore placés) — ceux que la liste montre et que la galaxie allume */
  function eligible(c,D,S,k){ const sl=S.SLOTS[k]; if(!sl||c.noPlayers) return []; const taken=assigned(S), out=[]; D.t.forEach((t,i)=>{ if(!taken.has(i)&&fits(c,sl.pos,c.row(D,i))) out.push(i); }); return out; }
  function hlRole(){ const c=cfg(), D=data(); if(!c||!D||typeof window.__umSetHL!=='function') return; const S=st(c); if(S.sealed) return;
    if(S.armed>=0) __umSetHL({c1:eligible(c,D,S,S.armed)}); else if(openCount(S)===0) __umSetHL({c1:[...assigned(S)]}); }
  /* sa place : le poste désigné s'il lui va, sinon le premier poste ouvert de sa position */
  function slotFor(c,D,S,i){ const r=c.row(D,i);
    if(S.armed>=0&&fits(c,S.SLOTS[S.armed].pos,r)) return S.armed; /* un poste désigné, même rempli, reprend le nouveau (v21.63.1) */
    return S.SLOTS.findIndex(x=>x.idx==null&&fits(c,x.pos,r)); }
  function placeAt(i,from){
    const c=cfg(), D=data(); if(!c||!D) return null; const S=st(c); if(S.sealed||!D.t[i]) return null;
    if(c.noPlayers){ S.msg=(D.t[i].s||'Cet objet')+' est un club (Classe 1 de cet étage), pas un joueur : non assigné. [INCOMPLET]'; render(); return 'refused'; }
    const r=c.row(D,i), other=S.SLOTS.findIndex(x=>x.idx===i);
    if(other>=0){ S.msg=nm(r)+' est déjà au poste '+S.SLOTS[other].pos+S.SLOTS[other].n+'.'; render(); return 'already'; }
    const k=slotFor(c,D,S,i);
    if(k<0){ S.msg=nm(r)+' joue '+(r.codes.length?r.codes.map(x=>c.codeName(x)+' ('+x+')').join(' / '):'— (aucune position dans la source)')+' : aucun poste ouvert pour lui, non assigné.'; render(); return 'refused'; }
    busy=true; try{ if(typeof window.__umSelect==='function') window.__umSelect({kind:1,idx:i}); }catch(er){} busy=false;
    S.prevPicked=picked1();
    const sl=S.SLOTS[k]; return assign(i,from,k)?'placed:'+sl.pos+sl.n:'refused';
  }
  /* liste et saisie : même chemin que le clic dans la galaxie — la sélection du moteur, puis l'assignation */
  function choose(i,from){ const r=placeAt(i,from); return typeof r==='string'&&r.indexOf('placed')===0; } /* liste, suggestion, nom tapé : même place */
  /* (3) un clic sur un objet dans la galaxie : le moteur l'ajoute à sa sélection (S.pickSet) et appelle __umPickSync */
  const prevSync=window.__umPickSync;
  window.__umPickSync=function(){
    if(typeof prevSync==='function'){ try{ prevSync(); }catch(e){} }
    const c=busy?null:cfg(); if(!c) return; const S=st(c);
    if(S.armed<0||S.sealed) return;
    const now=picked1(), fresh=[...now].filter(i=>!S.prevPicked.has(i)); S.prevPicked=now;
    /* v21.63.4 (Éric, voix, 12 déc 2026, 14 h 12) : un clic dans la galaxie ne place plus (il ouvre la fiche et allume) ; le double clic place */
  };
  const prevPlace=window.__umPlace;
  window.__umPlace=function(i){ const c=cfg(); if(!c||c.noPlayers||!data()||st(c).sealed) return typeof prevPlace==='function'?prevPlace(i):null; return placeAt(i,'scene'); };
  function arm(k){ const c=cfg(); if(!c) return; const S=st(c); if(S.sealed) return; S.armed=(S.armed===k)?-1:k; S.prevPicked=picked1(); S.msg=''; S.q=''; render();
    if(S.armed>=0) hlRole(); else if(window.__umSetHL) __umSetHL(null);
    const i=$('um-roster-q'); if(i&&S.armed>=0) try{ i.focus({preventScroll:true}); }catch(e){} }

  /* saisie directe : suggestions du seul poste désigné ; un nom d'un autre poste suit la même règle de refus */
  function matches(D,s){ const n=norm(s); if(!n) return []; const out=[]; D.t.forEach((t,i)=>{ if(t.s&&norm(t.s).indexOf(n)>=0) out.push(i); }); return out; }
  function sugHtml(c,D,S){
    if(!norm(S.q)) return '';
    { const sl=S.SLOTS[S.armed], taken=assigned(S), m=matches(D,S.q).filter(i=>!taken.has(i));
      const pre=sl?m.filter(i=>fits(c,sl.pos,c.row(D,i))):[], rest=m.filter(i=>pre.indexOf(i)<0), by=(a,b)=>D.t[a].s.localeCompare(D.t[b].s), L=pre.sort(by).concat(rest.sort(by));
      if(!L.length) return '<span class="inc">Aucun joueur « '+esc(S.q)+' » sur cet étage (ou déjà placé).</span>';
      return L.slice(0,NSUG).map(i=>{ const r=c.row(D,i); return '<button type="button" class="um-roster-sug" data-i="'+i+'">'+esc(r.name)+' <span>'+esc(r.short)+'</span></button>'; }).join('')+(L.length>NSUG?'<span class="note">+'+(L.length-NSUG)+' autres : précisez le nom.</span>':''); }
    const sl=S.SLOTS[S.armed]; if(!sl||!norm(S.q)) return '';
    const taken=assigned(S), m=matches(D,S.q), mine=m.filter(i=>fits(c,sl.pos,c.row(D,i))&&!taken.has(i)).sort((a,b)=>D.t[a].s.localeCompare(D.t[b].s));
    if(!mine.length){ const o=m.find(i=>!fits(c,sl.pos,c.row(D,i))); const ro=o!=null?c.row(D,o):null;
      return '<span class="inc">'+(ro?esc(ro.name)+' joue '+esc(ro.codes.map(c.codeName).join(' / ')||'—')+' ('+esc(ro.codes.join('/')||'—')+') : pas au poste '+sl.pos+'.':'Aucun '+esc(P(c,sl.pos)[2])+' de ce nom.')+'</span>'; }
    return mine.slice(0,NSUG).map(i=>{ const r=c.row(D,i); return '<button type="button" class="um-roster-sug" data-i="'+i+'">'+esc(r.name)+' <span>'+esc(r.short)+'</span></button>'; }).join('')+(mine.length>NSUG?'<span class="note">+'+(mine.length-NSUG)+' autres : précisez le nom.</span>':'');
  }
  /* v21.63.4 (Éric, voix, 12 déc 2026, 14 h 14) : le nom tapé allume l'objet (et ses Classe 2) puis le place à sa place ;
     plusieurs objets : les suggestions, rien n'est placé ; aucun : un avis, rien n'est placé. */
  function typed(auto){
    const c=cfg(), D=data(); if(!c||!D) return false; const S=st(c); if(S.sealed) return false;
    const n=norm(S.q); if(!n) return false;
    const taken=assigned(S), m=matches(D,S.q), ex=m.filter(i=>norm(D.t[i].s)===n), free=(ex.length?ex:m).filter(i=>!taken.has(i));
    let cand=free; const sl=S.SLOTS[S.armed];
    if(cand.length>1&&sl){ const f=cand.filter(i=>fits(c,sl.pos,c.row(D,i))); if(f.length===1&&ex.length) cand=f; }
    if(auto&&!(ex.length&&cand.length===1)) return false;
    if(cand.length===1){ placeAt(cand[0],'type'); return true; }
    if(!cand.length&&(ex.length||m.length)){ const j=(ex.length?ex:m)[0]; const r=c.row(D,j); const o=S.SLOTS.find(x=>x.idx===j); S.msg=nm(r)+(o?' est déjà au poste '+o.pos+o.n+'.':' : non assigné.'); render(); return false; }
    S.msg=cand.length?cand.length+' joueurs correspondent à « '+S.q+' » : choisissez une suggestion (rien n’est placé).':'Aucun joueur « '+S.q+' » sur cet étage : rien n’est placé. [INCOMPLET si le joueur manque aux données]'; render(); return false;
  }

  function pool(c,D,S){
    const sl=S.SLOTS[S.armed]; if(!sl) return '';
    const p=P(c,sl.pos);
    if(c.noPlayers) return '<div id="um-roster-pool" data-pos="'+sl.pos+'"><div class="h">Poste désigné : <b>'+sl.pos+sl.n+'</b> · '+esc(p[2])+'</div><div class="inc" id="um-roster-gap">[INCOMPLET] '+esc(c.gap)+'</div></div>';
    const taken=assigned(S);
    const all=[]; D.t.forEach((t,i)=>{ const r=c.row(D,i); if(fits(c,sl.pos,r)) all.push(r); });
    const vals=v=>Array.isArray(v)?v:v==null?[]:[v];
    const ok=(r,skip)=>c.filters.every(f=>f.k===skip||!S.F[f.k]||vals(r.f[f.k]).indexOf(S.F[f.k])>=0);
    const opts=c.filters.map(f=>{ const base=f.dep?all.filter(r=>!S.F[f.dep]||vals(r.f[f.dep]).indexOf(S.F[f.dep])>=0):all;
      const vs=[...new Set([].concat(...base.map(r=>vals(r.f[f.k]))).filter(Boolean))].sort(); if(S.F[f.k]&&vs.indexOf(S.F[f.k])<0) S.F[f.k]=''; return vs; });
    const L=all.filter(r=>!taken.has(r.i)&&ok(r)).sort((a,b)=>nm(a).localeCompare(nm(b)));
    const nNo=all.filter(r=>r.noTeam).length;
    const opt=(v,lab,cur)=>'<option value="'+esc(v)+'"'+(v===cur?' selected':'')+'>'+esc(lab)+'</option>';
    return '<div id="um-roster-pool" data-pos="'+sl.pos+'">'
      +'<div class="h">Poste désigné : <b>'+sl.pos+sl.n+'</b> · '+esc(p[2])+'</div>'
      +'<label class="typ">Nom du joueur <input type="search" id="um-roster-q" autocomplete="off" spellcheck="false" placeholder="Tapez un nom ('+esc(p[2])+')" value="'+esc(S.q)+'"></label>'
      +'<div id="um-roster-sug">'+sugHtml(c,D,S)+'</div>'
      +'<div class="flt">'+c.filters.map((f,k)=>'<label>'+esc(f.label)+' <select id="um-roster-f-'+f.k+'">'+opt('',f.all,S.F[f.k]||'')+opts[k].map(v=>opt(v,f.name(D,v),S.F[f.k]||'')).join('')+'</select></label>').join('')+'</div>'
      +'<div class="note">'+L.length+' joueur(s) disponible(s) sur '+all.length+' ('+esc(c.field)+' = '+esc(p[4].join(', '))+'). '+c.fnote+(nNo?' <span class="inc">'+nNo+' sans club [INCOMPLET]</span>':'')+' Un clic sur un joueur ici, ou un double clic sur son objet dans la galaxie, le place ; un nom tapé aussi.</div>'
      +'<div class="lst">'+(L.length?L.map(r=>'<button type="button" class="um-roster-pl" data-i="'+r.i+'"><b>'+esc(nm(r))+'</b> <span>'+esc(r.info)+'</span></button>').join(''):'<span class="inc">Aucun joueur pour ces filtres.</span>')+'</div>'
      +'</div>';
  }
  function render(){
    const box=place(); if(!box) return;
    const c=cfg(); box.style.display=c?'':'none'; if(!c){ box.dataset.sport=''; return; }
    const D=data(); if(!D){ box.innerHTML='<span class="um-u-h">Alignement · '+esc(c.title)+'</span><div class="inc">Données absentes [INCOMPLET]</div>'; return; }
    const S=st(c), tot=S.SLOTS.length, open=openCount(S), full=open===0;
    if(box.dataset.sport!==c.id) rolled=false; /* nouvel étage : la fenêtre se montre déroulée, comme avant */
    const hadFocus=document.activeElement&&document.activeElement.id==='um-roster-q';
    let h='<span class="um-u-h">Alignement · '+esc(c.title)+' — '+tot+' postes · <span id="um-roster-open">'+open+'</span> ouvert(s)</span>'
      +'<button type="button" class="um-unroll" id="um-roster-unroll" aria-expanded="'+!rolled+'" aria-label="'+(rolled?'Dérouler':'Enrouler')+' l’alignement" title="'+(rolled?'Dérouler':'Enrouler')+' l’alignement">'+(rolled?'▸':'▾')+'</button>'
      +'<div class="b"'+(rolled?' hidden':'')+'>';
    h+='<div class="note"><span class="inc">[INCOMPLET]</span> '+esc(c.tpl)+'</div>';
    if(c.noPlayers) h+='<div class="note"><span class="inc">[INCOMPLET]</span> '+esc(c.gap)+'</div>';
    c.slots.forEach(p=>{ const o=openCount(S,p[0]);
      h+='<div class="pos" data-pos="'+p[0]+'"><div class="um-roster-ph">'+esc(p[1])+' ('+p[0]+') · <b class="um-roster-n" data-pos="'+p[0]+'">'+o+'</b> ouvert(s) / '+p[3]+'</div><div class="sl">';
      S.SLOTS.forEach((x,k)=>{ if(x.pos!==p[0]) return; const r=x.idx!=null?c.row(D,x.idx):null;
        h+='<button type="button" class="um-roster-slot'+(r?' f':'')+'" data-k="'+k+'" aria-pressed="'+(k===S.armed)+'"'+(S.sealed?' disabled':'')+'>'+p[0]+x.n+' · '+(r?'✓ '+esc(nm(r)):'ouvert')+'</button>'; });
      h+='</div>';
      if(S.armed>=0&&!S.sealed&&S.SLOTS[S.armed].pos===p[0]) h+=pool(c,D,S); /* la liste s'ouvre dans la fenêtre, sous le poste désigné */
      h+='</div>'; });
    if(S.armed<0&&!S.sealed&&!full&&!c.noPlayers) h+='<div id="um-roster-typ"><label class="typ">Nom du joueur <input type="search" id="um-roster-q" autocomplete="off" spellcheck="false" placeholder="Tapez un nom : il va à sa place" value="'+esc(S.q)+'"></label><div id="um-roster-sug">'+sugHtml(c,D,S)+'</div></div>'; /* v21.63.4 : la saisie reste offerte sans poste désigné */
    if(S.msg) h+='<div id="um-roster-msg">'+esc(S.msg)+'</div>';
    if(S.sealed) h+='<div id="um-roster-sealed">Scellée : ✦ '+esc(S.sealed.name)+' — Classe 2 du système '+esc(c.title)+' ('+S.sealed.n+' membres). Voir « Mes créations · Classe 2 ».</div>';
    else h+='<div class="acc"><input type="text" id="um-roster-name" maxlength="60" placeholder="Nom de l\u2019équipe" value="'+esc(S.F.name||'')+'"><button type="button" id="um-roster-accept"'+(full&&(S.F.name||'').trim()?'':' disabled')+'>Accepter · sceller l\u2019équipe</button></div>'
      +'<div class="note">'+(full?'Alignement complet : nommez l\u2019équipe, puis Accepter.':open+' poste(s) encore ouvert(s) : Accepter attend l\u2019alignement complet.')+'</div>';
    h+='</div>';
    box.innerHTML=h; box.dataset.sport=c.id;
    if(hadFocus&&S.armed>=0){ const i=$('um-roster-q'); if(i) try{ i.focus({preventScroll:true}); }catch(e){} }
  }
  function place(){
    const mine=$('um-u-mine'); if(!mine||!mine.parentNode) return null;
    let d=$('um-roster');
    if(!d){ d=document.createElement('div'); d.id='um-roster'; d.className='um-u-row';
      d.addEventListener('click',e=>{
        if(e.target.closest('#um-roster-unroll')){ e.preventDefault(); e.stopPropagation(); rolled=!rolled; render(); return; } /* le bouton rond déroule / enroule */
        const s=e.target.closest('.um-roster-slot'); if(s){ arm(+s.dataset.k); return; }
        const pl=e.target.closest('.um-roster-pl,.um-roster-sug'); if(pl){ choose(+pl.dataset.i,pl.classList.contains('um-roster-sug')?'type':'list'); return; }
        if(e.target.closest('#um-roster-accept')) accept();
      },KEEP);
      d.addEventListener('change',e=>{ const t=e.target, c=cfg(); if(!c||!t.id||t.id.indexOf('um-roster-f-')!==0) return; st(c).F[t.id.slice(12)]=t.value; render(); },KEEP);
      d.addEventListener('input',e=>{ const c=cfg(); if(!c) return; const S=st(c);
        if(e.target.id==='um-roster-name'){ S.F.name=e.target.value; const b=$('um-roster-accept'); if(b) b.disabled=!(openCount(S)===0&&S.F.name.trim()); }
        else if(e.target.id==='um-roster-q'){ S.q=e.target.value; const D=data(), sg=$('um-roster-sug'); if(D&&sg) sg.innerHTML=sugHtml(c,D,S); if(D) typed(true); } /* v21.63.4 : nom complet et unique → placé */
      },KEEP);
      d.addEventListener('keydown',e=>{ if(e.target.id==='um-roster-q'&&e.key==='Enter'){ e.preventDefault(); const c=cfg(); if(!c) return; st(c).q=e.target.value; typed(); } },KEEP);
    }
    if(d.parentNode!==mine.parentNode||mine.nextSibling!==d) mine.parentNode.insertBefore(d,mine.nextSibling);
    return d;
  }
  /* (4) Accepter : la Classe 2 naît par le chemin de création existant, rien de parallèle */
  function accept(){
    const c=cfg(); if(!c) return; const S=st(c);
    const name=(S.F.name||'').trim(); if(openCount(S)!==0||!name||S.sealed) return;
    const ids=S.SLOTS.map(x=>x.idx);
    busy=true; S.armed=-1;
    try{
      const cur=(window.__umPickList?__umPickList():[]).map(o=>({kind:o.kind,idx:o.idx}));
      if(cur.length) __umSetMany(cur,false);
      __umSetMany(ids.map(i=>({kind:1,idx:i})),true);
      if($('um-mine-comp')){ const x=$('um-mine-cancel'); if(x) x.click(); }
      const nb=$('um-mine-new'); if(!nb) throw new Error('#um-mine-new absent');
      nb.click();
      const add=$('um-mine-add'); if(!add) throw new Error('#um-mine-add absent'); add.click();
      const n=$('um-mine-name'); n.value=name; n.dispatchEvent(new Event('input',{bubbles:true}));
      const go=$('um-mine-go'); if(!go||go.disabled) throw new Error('#um-mine-go fermé');
      const before=(JSON.parse(localStorage.getItem('um.myClass2.v1')||'[]')).length;
      go.click();
      const a=JSON.parse(localStorage.getItem('um.myClass2.v1')||'[]');
      const cr=a.length>before?a[a.length-1]:null;
      if(!cr) throw new Error('création non enregistrée');
      S.sealed={id:cr.id,name:cr.name,n:cr.parts.length}; S.msg='';
    }catch(err){ S.msg='Accepter : '+(err&&err.message||err)+' [INCOMPLET]'; }
    busy=false; render(); if(S.sealed&&window.__umSetHL) __umSetHL(null);
  }
  /* crochet de test : l'alignement de l'étage affiché */
  window.__umRoster={sport:()=>{ const c=cfg(); return c?c.id:null; },
    slots:()=>{ const c=cfg(); return c?st(c).SLOTS.map(x=>({pos:x.pos,n:x.n,idx:x.idx})):[]; },
    armed:()=>{ const c=cfg(); return c?st(c).armed:-1; }, sealed:()=>{ const c=cfg(); return c?st(c).sealed:null; },
    positions:()=>{ const c=cfg(); return c?c.slots.map(p=>({pos:p[0],need:p[3],open:openCount(st(c),p[0]),accepts:p[4].slice()})):[]; },
    accepts:(code,i)=>{ const c=cfg(), D=data(); return !!(c&&D&&D.t[i]&&fits(c,code,c.row(D,i))); },
    source:()=>{ const c=cfg(); return c?c.tpl:''; },
    place:i=>placeAt(i,'scene'), eligible:()=>{ const c=cfg(), D=data(); if(!c||!D) return []; const S=st(c); return eligible(c,D,S,S.armed); },
    type:q=>{ const c=cfg(); if(!c) return false; st(c).q=q; return typed(); }, msg:()=>{ const c=cfg(); return c?st(c).msg:''; }};
  /* style du Hub : boutons, champs et listes gardent le relief de hub-v2151-design.css ; ici, seulement la mise en page et les variables --d-* */
  const css=document.createElement('style'); css.id='um-roster-css';
  css.textContent='#um-c2-pin #um-roster{flex:0 0 auto;background:#0a1019;padding-top:3px;gap:8px}#um-roster>.um-u-h{flex:1 1 0;min-width:0}'
    +'#um-roster .b{flex:1 1 100%;display:flex;flex-direction:column;gap:6px}#um-roster .b[hidden]{display:none}'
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
    +'#um-roster-typ .typ{display:flex;flex-direction:column;gap:3px;font-size:13px;color:var(--d-edge,#8FA3C2)}#um-roster-typ{display:flex;flex-direction:column;gap:3px}'
    +'#um-roster-msg{color:var(--d-gedge,#FFE9A8)}#um-roster-sealed{color:var(--d-g1,#F6DD94);font-weight:600}';
  document.head.appendChild(css);
  /* la fenêtre suit le niveau affiché (même cadence que #um-u-mine) */
  let last='';
  setInterval(()=>{ const c=cfg(); const d=$('um-roster'); const mine=$('um-u-mine');
    const k=(c?c.id:'')+'|'+sysId()+'|'+!!mine+'|'+(d&&mine&&mine.nextSibling===d);
    if(k!==last||(c&&(!d||!mine||mine.nextSibling!==d))){ last=k; const f=document.activeElement; if(!(f&&f.closest&&f.closest('#um-roster'))) render(); } },1000);
})();
