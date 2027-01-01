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
  const BASE='engine/data/fin-daily/',FILES=window.UM_FIN_DAILY_FILES||{},STATE={};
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
    const D=d.data.dates;let P=0;while(P<D.length&&D[P]<y0)P++;
    const part=(lo,hi)=>{const dates=D.slice(lo,hi),t=[];
      d.data.t.forEach(x=>{const c=[],v=[];let o=-1,last=null;
        for(let g=Math.max(lo,x.o);g<hi&&g<x.o+x.c.length;g++){const k=g-x.o,cv=x.c[k],vv=x.v?x.v[k]:0;
          if(cv!=null&&Number.isFinite(+cv)&&+cv>0){if(o<0)o=g-lo;last=+cv;c.push(last);v.push(vv!=null&&Number.isFinite(+vv)?+vv:0)}
          else if(o>=0){c.push(last);v.push(0)}}
        if(o>=0&&c.length>1){const y=Object.assign({},x,{o,c,v});t.push(y)}});
      return {dates,t}};
    return {a:P<D.length?part(P,D.length):null,c:P>0?part(0,P):null};
  }
  function install(id){
    const m=FILES[id],host=LIB.find(x=>x.id===id);if(!host)return false;
    let a=take(id,host),c=take(id+'-c2025',null);const d=take(id+'-daily',null);
    if(d&&d.data&&Array.isArray(d.data.dates)){const y0=String(host.data.dates[0]).slice(0,4)+'-01-01',sp=split(d,y0);
      const tag=' (série quotidienne Yahoo, essai NC, 2 janv. 2025 → dernière séance, coupée en A et C)';
      if(!a&&sp.a&&!(m&&m.cOnly))a={id,name:d.name,source:(d.source||'')+tag,gap:d.gap||'',data:sp.a};
      if(!c&&sp.c)c={id:id+'-c2025',name:d.name,source:(d.source||'')+tag,data:sp.c}}
    if(a&&a.data&&Array.isArray(a.data.dates)&&a.data.dates.length>2&&Array.isArray(a.data.t)&&a.data.t.length){
      if(!host.twoTake)host.twoTake={data:host.data,name:host.name,source:host.source,gap:host.gap}; /* the two takes stay at hand */
      host.data=a.data;host.name=a.name||host.name;host.source=a.source||host.source;host.gap=a.gap||'';host.daily=true;host.nc=true}
    if(c&&c.data&&Array.isArray(c.data.dates))window.UM_CFRAMES[id]=c;
    STATE[id]={done:true,daily:!!host.daily,cframe:!!window.UM_CFRAMES[id],files:m};return !!host.daily;
  }
  function load(id){
    if(STATE[id]&&STATE[id].p)return STATE[id].p;
    const m=FILES[id];const v=(m&&m.v)||'22.22';
    const files=[m.a,m.c,m.d].filter(Boolean);
    const all=Promise.all(files.map(f=>script(f,v).catch(e=>e)));
    const to=new Promise(ok=>setTimeout(ok,12000,'timeout'));
    const p=Promise.race([all,to]).then(()=>install(id)).catch(()=>false);
    STATE[id]={p};return p;
  }
  const inner=switchSys;
  switchSys=function(id,keep){
    if(FILES[id]&&!(STATE[id]&&STATE[id].done)){
      document.body.classList.add('um-fin-loading');
      load(id).then(()=>{document.body.classList.remove('um-fin-loading');switchSys(id,keep)});
      return;
    }
    return inner(id,keep);
  };
  /* the floor opened by the address before this file ran */
  if(typeof CURSYS==='string'&&FILES[CURSYS]&&!(STATE[CURSYS]&&STATE[CURSYS].done)){const id=CURSYS;load(id).then(ok=>{if(ok&&CURSYS===id)inner(id,{})})}
  window.__umFinDaily=function(id){if(id)return Object.assign({listed:!!FILES[id]},STATE[id]||{},{loaded:!!(STATE[id]&&STATE[id].done)});
    return {listed:Object.keys(FILES).length,loaded:Object.keys(STATE).filter(k=>STATE[k].done&&STATE[k].daily)}};
  window.__umFinDailyLoad=load;
})();
