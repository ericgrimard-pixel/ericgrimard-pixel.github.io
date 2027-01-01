/* v22.22 — Finance : la série quotidienne de chaque étage, chargée quand on y entre (Éric, voix, 31 déc. 2026, 15 h 08 : « go as far as
   we can with the integration of what's on Yahoo Finance »). Claude écrit le code ; Grok relit et pousse.
   - engine/data/fin-daily/manifest.js (écrit par to_hub.py) liste, par étage, le fichier A (lib-<étage>-year.js : 2 janv. 2026 →
     dernière séance, même id que l'étage d'aujourd'hui) et le fichier C (lib-<étage>-c2025.js : 2025, id <étage>-c2025).
   - À l'entrée d'un étage listé, les deux fichiers sont chargés une fois ; le fichier A prend la place des deux séances DANS le même
     objet de LIB (mêmes silo, zone, devise, parents ; seules data, name, source et gap changent), puis l'étage s'ouvre. Avec la série
     quotidienne, le moteur calcule les dix analyses (AVAIL) sans autre changement : les dix icônes s'allument.
   - Le fichier C n'entre pas dans les menus : il va dans window.UM_CFRAMES[étage], lu par la colonne C (fenêtre de temps).
   - Rien n'est inventé : un étage absent du manifeste, ou dont le fichier ne charge pas (délai 12 s), garde ses deux séances.
   Les fichiers se posent soit dans window.UM_FIN_DAILY (to_hub.py actuel), soit dans window.LIB (ancien to_hub.py) : les deux sont lus.
   Le manifeste accepte aussi d : un fichier combiné 2025 → dernière séance (livraison 1 de Grok), coupé ici en A et C ; cOnly : l'étage a
   déjà sa série de l'année (sp500y, VN30, LQ45) et ne prend que l'année précédente, pour C. */
(function(){
  if(typeof switchSys!=='function'||typeof LIB==='undefined')return;
  const BASE='engine/data/fin-daily/',FILES=window.UM_FIN_DAILY_FILES||{},STATE={},ALT={},BSTATE={};
  window.UM_CFRAMES=window.UM_CFRAMES||{};
  (function(){const st=document.createElement('style');st.textContent='body.um-fin-loading,body.um-fin-loading *{cursor:progress!important}';document.head.appendChild(st)})();
  const take=(id,host)=>{for(const arr of [window.UM_FIN_DAILY,(window.LIB!==LIB)?window.LIB:null,LIB]){if(!Array.isArray(arr))continue;
    const k=arr.findIndex(x=>x&&x.id===id&&x!==host);if(k>=0)return arr.splice(k,1)[0]}return null}; /* LIB itself only where window.LIB is LIB */
  const script=(f,v)=>new Promise((ok,ko)=>{const s=document.createElement('script');s.src=BASE+f+'?v='+encodeURIComponent(v||'22.22');s.async=true;
    s.onload=ok;s.onerror=()=>ko(new Error('load '+f));document.head.appendChild(s)});
  /* Grok's combined file (lib-<étage>-daily-2025.js, id <étage>-daily, 2 janv. 2025 → dernière séance, null = séance sans donnée) :
     coupé au 1er janvier de l'année de l'étage en A (cette année) et C (l'année d'avant). Une séance null garde le cours précédent avec
     volume 0 (absence pour le moteur), comme to_hub.py ; rien d'autre n'est rempli. */
  function split(d,y0){
    let D=d.data.dates;
    /* 1er janv. 2027 : la livraison 1 a été tirée le 31 déc. 2026 à 14 h 26 (Toronto), marchés d'Amérique du Nord encore ouverts : leur
       barre du 31 déc. est partielle (volume médian à 14–31 % du volume habituel). Elle est retirée ; le 30 déc. est leur dernière séance. */
    if(/^(sp500y|sp400|sp600|djt|dju|tsx60|tsxcomp|ipc)-daily$/.test(d.id)&&D[D.length-1]==='2026-12-31')D=D.slice(0,-1);
    let P=0;while(P<D.length&&D[P]<y0)P++;
    const part=(lo,hi)=>{const dates=D.slice(lo,hi),t=[];
      d.data.t.forEach(x=>{const c=[],v=[];let o=-1,last=null;
        for(let g=Math.max(lo,x.o);g<hi&&g<x.o+x.c.length;g++){const k=g-x.o,cv=x.c[k],vv=x.v?x.v[k]:0;
          if(cv!=null&&Number.isFinite(+cv)&&+cv>0){if(o<0)o=g-lo;last=+cv;c.push(last);v.push(vv!=null&&Number.isFinite(+vv)?+vv:0)}
          else if(o>=0){c.push(last);v.push(0)}}
        if(o>=0&&c.length>1){const y=Object.assign({},x,{o,c,v});t.push(y)}});
      return {dates,t}};
    return {a:P<D.length?part(P,D.length):null,c:P>0?part(0,P):null};
  }
  /* 1er janv. 2027 : le menu des étages (#sys, construit au chargement depuis LIB) suit le nom de l'étage une fois la série quotidienne
     posée ; sinon il affichait encore « deux séances » (relevé de YB1, 1er janv. 2027, main 90b91ae). Rien d'autre ne change. */
  function relabel(id,name){try{const o=document.querySelector('#sys option[value="'+id+'"]');if(o&&name)o.textContent=String(name)}catch(e){}}
  function install(id){
    const m=FILES[id],host=LIB.find(x=>x.id===id);if(!host)return false;
    let a=take(id,host),c=take(id+'-c2025',null);const d=take(id+'-daily',null);
    if(d&&d.data&&Array.isArray(d.data.dates)){const y0=String(host.data.dates[0]).slice(0,4)+'-01-01',sp=split(d,y0);
      const tag=' (série quotidienne Yahoo, essai NC, 2 janv. 2025 → dernière séance, coupée en A et C)';
      if(sp.a)ALT[id]=sp.a; /* v22.22b: the year of a cOnly floor stays at hand for the floors that borrow its titles */
      const hl=host.data.dates[host.data.dates.length-1],al=sp.a?sp.a.dates[sp.a.dates.length-1]:''; /* 1er janv. 2027 : cOnly ne garde la série de l'étage que si elle va aussi loin (sp500y, LQ45, VN30 s'arrêtaient au 4 nov. 2026) */
      if(!a&&sp.a&&(!(m&&m.cOnly)||al>hl))a={id,name:d.name,source:(d.source||'')+tag,gap:d.gap||'',data:sp.a};
      if(!c&&sp.c)c={id:id+'-c2025',name:d.name,source:(d.source||'')+tag,data:sp.c}}
    if(a&&a.data&&Array.isArray(a.data.dates)&&a.data.dates.length>2&&Array.isArray(a.data.t)&&a.data.t.length){
      if(!host.twoTake)host.twoTake={data:host.data,name:host.name,source:host.source,gap:host.gap}; /* the two takes stay at hand */
      host.data=a.data;host.name=a.name||host.name;host.source=a.source||host.source;host.gap=a.gap||'';host.daily=true;host.nc=true;relabel(id,host.name)}
    if(c&&c.data&&Array.isArray(c.data.dates))window.UM_CFRAMES[id]=c;
    STATE[id]={done:true,daily:!!host.daily,cframe:!!window.UM_CFRAMES[id],files:m};return !!host.daily;
  }
  function load(id){
    if(STATE[id]&&STATE[id].p)return STATE[id].p;
    const m=FILES[id];const v=(m&&m.v)||'22.22';
    const files=[m.a,m.c,m.d].filter(Boolean);
    const all=Promise.all(files.map(f=>script(f,v).catch(e=>e)));
    const to=new Promise(ok=>setTimeout(ok,20000,'timeout'));
    const p=Promise.race([all,to]).then(()=>install(id)).catch(()=>false);
    STATE[id]={p};return p;
  }

  /* v22.22b (Éric, voix, 1er janv. 2027, 3 h 28 : « Yahoo Finance is not plugged … I still have the same four analysis ») — EMPRUNT PAR
     SYMBOLE. Les étages dérivés (pays, secteurs, industries de floors.js, fusions par pays) et les indices à deux séances dont les titres
     sont déjà dans un étage quotidien (S&P 500 deux séances dans sp500y, S&P 100, secteurs S&P 500, Dow Composite…) reprennent la série
     quotidienne de chacun de leurs titres dans l'étage source qui l'a (la série qui va le plus loin). Calendrier : une date est une séance
     quand au moins la moitié des titres repris y cotent (règle de to_hub.py) ; une séance manquante d'un titre garde son cours précédent
     avec volume 0 (absence pour le moteur). Un titre sans série quotidienne reste hors de l'étage, compté [INCOMPLET]. L'étage doit
     retrouver au moins la moitié de ses titres, sinon il garde ses deux séances. Le sommet Finance (Classe 4, prises T₀ / T₁) n'est pas
     touché : ses prises ne sont pas des dates. Rien n'est inventé. */
  const isFin=s=>s&&s.data&&Array.isArray(s.data.dates)&&/^Finance/.test(s.silo||'')&&s.kind!=='cols'&&s.kind!=='hockey'&&s.id!=='world';
  function srcOf(fid){ /* the daily A (and C) of a source floor, if already at hand */
    const h=LIB.find(x=>x.id===fid);
    const A=ALT[fid]||(h&&h.data&&h.data.dates.length>2&&!h.borrowed?h.data:null);
    return A?{A,C:(window.UM_CFRAMES[fid]||{}).data||null}:null;
  }
  let SYMIDX=null;
  function symIndex(){
    if(SYMIDX)return SYMIDX;SYMIDX={};
    LIB.forEach(h=>{if(!isFin(h)||/^cty-|^sec-|^ind-/.test(h.id))return;const daily=h.data.dates.length>2,listed=!!FILES[h.id];
      if(!daily&&!listed)return;(h.twoTake?h.twoTake.data.t:h.data.t).forEach(t=>{if(t&&t.s)(SYMIDX[t.s]||(SYMIDX[t.s]=[])).push(h.id)})});
    return SYMIDX;
  }
  function plan(id){
    const h=LIB.find(x=>x.id===id);if(!isFin(h)||h.daily||h.borrowed||FILES[id])return null;
    /* 1er janv. 2027 (Éric, voix, 11 h 53) : un étage dont la série de l'année est plus vieille (DJIA, pays et secteurs des États-Unis… au 4 nov. 2026)
       prend aussi la série Yahoo de ses titres, mais seulement si TOUS ses titres l'ont ; sinon il garde la sienne. */
    const old=h.data.dates.length>2;
    const I=symIndex(),need=new Set();let cov=0;
    h.data.t.forEach(t=>{const c=(I[t.s]||[]).filter(f=>f!==id);if(!c.length)return;cov++;
      const f=c.find(f=>FILES[f]&&!(STATE[f]&&STATE[f].done));if(f)need.add(f)}); /* a listed floor not loaded yet is loaded: its series goes furthest and carries 2025 */
    if(cov<2||cov*2<h.data.t.length)return null;
    if(old&&!h.data.t.every(t=>(I[t.s]||[]).some(f=>f!==id&&FILES[f])))return null;
    return {h,need:[...need].filter(f=>FILES[f])};
  }
  const SYMMAP=new WeakMap();const findSym=(P,sym)=>{let m=SYMMAP.get(P);if(!m){m=new Map();P.t.forEach(x=>m.set(x.s,x));SYMMAP.set(P,m)}return m.get(sym)};
  function weave(rows){ /* rows: [{row, src:{dates,t}}] -> {dates,t} on the shared calendar */
    const maps=rows.map(r=>{const m=new Map(),u=r.u;if(!u)return m;for(let k=0;k<u.c.length;k++){const d=r.D[u.o+k],c=u.c[k];if(d&&c!=null&&+c>0)m.set(d,[+c,u.v&&u.v[k]!=null?+u.v[k]||0:0])}return m});
    const cnt=new Map();maps.forEach(m=>m.forEach((_,d)=>cnt.set(d,(cnt.get(d)||0)+1)));const live=maps.filter(m=>m.size).length;
    const dates=[...cnt.keys()].filter(d=>cnt.get(d)*2>=Math.max(1,live)).sort();const t=[];
    rows.forEach((r,q)=>{const m=maps[q];let o=-1,last=null;const c=[],v=[];
      dates.forEach((d,k)=>{const x=m.get(d);if(x){if(o<0)o=k;last=x[0];c.push(x[0]);v.push(x[1])}else if(o>=0){c.push(last);v.push(0)}});
      if(o>=0&&c.length>1)t.push({s:r.row.s,sec:r.row.sec,ind:r.row.ind,cty:r.row.cty,o,c,v})});
    return dates.length>2&&t.length?{dates,t}:null;
  }
  function borrow(id){
    const pl=plan(id);if(!pl)return Promise.resolve(false);
    return Promise.all(pl.need.map(f=>load(f))).then(()=>{
      const h=pl.h,I=symIndex(),ra=[],rc=[];let miss=0;
      h.data.t.forEach(row=>{let best=null;(I[row.s]||[]).forEach(f=>{const S=srcOf(f);if(!S)return;const u=findSym(S.A,row.s);if(!u)return;
          const last=S.A.dates[Math.min(S.A.dates.length-1,u.o+u.c.length-1)];if(!best||last>best.last)best={S,u,last}});
        if(!best){miss++;return}
        ra.push({row,D:best.S.A.dates,u:best.u});
        const uc=best.S.C&&findSym(best.S.C,row.s);if(uc)rc.push({row,D:best.S.C.dates,u:uc})});
      if(ra.length<2||ra.length*2<h.data.t.length)return false;
      const A=weave(ra),C=rc.length>=2?weave(rc):null;if(!A)return false;
      if(h.data.dates.length>2&&(miss||A.dates[A.dates.length-1]<=h.data.dates[h.data.dates.length-1]))return false; /* never an older or a smaller series */
      if(!h.twoTake)h.twoTake={data:h.data,name:h.name,source:h.source,gap:h.gap};
      const gap=miss?'[INCOMPLET] '+miss+' titre(s) sans série quotidienne, hors de l’étage':'';
      h.data=A;h.daily=true;h.borrowed=true;h.nc=true;h.gap=[h.gap||'',gap].filter(Boolean).join(' ; ');h.name=String(h.name).replace('deux séances','année');relabel(id,h.name);
      h.source=(h.source||'')+' — v22.22b : séries quotidiennes Yahoo (essai NC) reprises titre par titre des étages quotidiens, calendrier commun (moitié des titres). '+gap;
      if(C)window.UM_CFRAMES[id]={id:id+'-c2025',name:h.name,data:C};
      return true;
    }).catch(()=>false);
  }
  const inner=switchSys;
  switchSys=function(id,keep){
    if(FILES[id]&&!(STATE[id]&&STATE[id].done)){
      document.body.classList.add('um-fin-loading');
      load(id).then(()=>{document.body.classList.remove('um-fin-loading');switchSys(id,keep)});
      return;
    }
    if(!BSTATE[id]&&plan(id)){
      BSTATE[id]=1;document.body.classList.add('um-fin-loading');
      borrow(id).then(()=>{document.body.classList.remove('um-fin-loading');switchSys(id,keep)});
      return;
    }
    return inner(id,keep);
  };
  /* the floor opened by the address before this file ran */
  if(typeof CURSYS==='string'&&FILES[CURSYS]&&!(STATE[CURSYS]&&STATE[CURSYS].done)){const id=CURSYS;load(id).then(ok=>{if(ok&&CURSYS===id)inner(id,{})})}
  window.__umFinDaily=function(id){if(id)return Object.assign({listed:!!FILES[id]},STATE[id]||{},{loaded:!!(STATE[id]&&STATE[id].done)});
    return {listed:Object.keys(FILES).length,loaded:Object.keys(STATE).filter(k=>STATE[k].done&&STATE[k].daily)}};
  window.__umFinDailyLoad=load;window.__umFinBorrow=borrow;window.__umFinPlan=function(id){const p=plan(id);return p?{need:p.need,titles:p.h.data.t.length}:null};
})();
