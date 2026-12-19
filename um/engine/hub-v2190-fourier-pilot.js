/* hub-v2190-fourier-pilot.js — pilote Fourier « 30 sous-étapes par mois » sur deux étages seulement : ndx100 et sp500y (YB1, 18 déc. 2026).
   Brouillon local, non poussé ; en attente de la revue d'Éric.
   1. Héritage par delta : les pas de séquence sont des créations légères { parentId, delta:{add,remove,weights}, seqId, stepIndex, subDate }
      rangées dans um.myClass2.v1 ; le moteur (mineCards, branche pilote) résout les chaînes de parents.
   2. Calendrier de sous-étapes : 30 pas par mois ; un jour de bourse tombe à alpha = 0 sur sa séance réelle ; un jour sans bourse est
      l'interpolation linéaire alpha ∈ (0,1) entre les deux séances réelles voisines (aucun prix inventé, DATA.dates jamais modifié).
   3. Ligne « Séquence » repliable dans Contexte (même style que Contexte : ▸/▾), ▶/⏸, ‹ ›, curseur de pas, pastilles des pas ordonnés.
   4. Images précalculées une fois par séquence et par étage ; la lecture applique l'image (prises T₀/T₁ voisines + position de lecture)
      sans jamais appeler __umRemanifest().
   Isolation : tout est gardé par PILOT_FLOORS.has(SYS.id). Chaque étage pilote a son propre état en mémoire et sa propre clé
   um.fourierPilot.v1.<étage>. Les pas de séquence restent hors de la rangée « Mes créations » (masqués par CSS, rien n'est retiré). */
(function(){
  'use strict';
  const PILOT_FLOORS=new Set(['ndx100','sp500y']);
  const KEY=f=>'um.fourierPilot.v1.'+f;
  const MINE_KEY='um.myClass2.v1';
  const STATES={}; /* un état par étage pilote, jamais partagé */
  PILOT_FLOORS.forEach(f=>{ STATES[f]={floor:f,seq:null,frames:null,cal:null,pos:0,playing:false,speed:600,open:false,raf:0,lastTick:0,buildMs:null,ticks:0,remDuringPlay:0,applied:null,seeded:false,dirty:true}; });
  const stats={remanifest:0,remanifestDuringPlay:0};
  const sys=()=>{ try{ return window.__umAggSys?String(window.__umAggSys()||''):''; }catch(e){ return ''; } };
  const isPilot=()=>PILOT_FLOORS.has(sys());
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const loadJSON=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)||'null'); return v==null?d:v; }catch(e){ return d; } };
  const saveJSON=(k,v)=>{ try{ localStorage.setItem(k,JSON.stringify(v)); return true; }catch(e){ return false; } };
  const mineAll=()=>{ const a=loadJSON(MINE_KEY,[]); return Array.isArray(a)?a:[]; };

  /* compter les remanifestations (mesure seulement ; l'appel d'origine est conservé) */
  function wrapRemanifest(){ const f=window.__umRemanifest; if(typeof f!=='function'||f.__fpWrapped) return;
    const w=function(){ stats.remanifest++; PILOT_FLOORS.forEach(fl=>{ if(STATES[fl].playing){ STATES[fl].remDuringPlay++; stats.remanifestDuringPlay++; } }); return f.apply(this,arguments); };
    w.__fpWrapped=true; window.__umRemanifest=w; }

  /* ---------- 2. calendrier des sous-étapes ---------- */
  const dayNum=s=>{ const [y,m,d]=s.split('-').map(Number); return Math.round(Date.UTC(y,m-1,d)/864e5); };
  const iso=(y,m,d)=>y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
  function calendar(dates){
    const months=[]; dates.forEach(d=>{ const m=d.slice(0,7); if(!months.includes(m)) months.push(m); });
    const idx={}; dates.forEach((d,i)=>{ idx[d]=i; });
    const first=dates[0], last=dates[dates.length-1];
    const out=[];
    months.forEach(mo=>{
      const [y,m]=mo.split('-').map(Number); const dim=new Date(Date.UTC(y,m,0)).getUTCDate();
      const inMonth=dates.filter(d=>d.slice(0,7)===mo);
      const partial=mo===dates[dates.length-1].slice(0,7)&&inMonth[inMonth.length-1]<iso(y,m,dim); /* mois écourté par la fin des données (novembre : 3 séances) */
      for(let k=1;k<=30;k++){
        const day=Math.min(dim,Math.max(1,Math.round(1+(k-1)*(dim-1)/29)));
        let label=iso(y,m,day); if(label<first) label=first; if(label>last) label=last;
        let d0=-1,d1=-1;
        if(idx[label]!=null){ d0=idx[label]; d1=Math.min(d0+1,dates.length-1); }
        else { for(let i=0;i<dates.length;i++){ if(dates[i]<label) d0=i; else { d1=i; break; } }
          if(d0<0){ d0=0; d1=Math.min(1,dates.length-1); } if(d1<0){ d1=dates.length-1; d0=Math.max(0,d1-1); } }
        const trading=idx[label]!=null;
        let alpha=0;
        if(!trading){ const a=dayNum(dates[d0]), b=dayNum(dates[d1]), x=dayNum(label); alpha=b>a?Math.max(0,Math.min(1,(x-a)/(b-a))):0; }
        out.push({k:out.length,month:mo,subStep:k,day,dateLabel:label,d0,d1,d0Date:dates[d0],d1Date:dates[d1],alpha:+alpha.toFixed(6),isTradingDay:trading,partialMonth:partial});
      }
    });
    return out;
  }

  /* ---------- 1. séquences : pas delta dans um.myClass2.v1, ordre et lecture dans la clé de l'étage ---------- */
  function floorState(floor){ const st=loadJSON(KEY(floor),null); return st&&typeof st==='object'?st:{v:1,floor,sequences:[],active:null,playhead:0,speed:600,open:false}; }
  function saveFloorState(floor,st){ st.floor=floor; saveJSON(KEY(floor),st); }
  const stepsOf=(floor,seqId)=>mineAll().filter(c=>c&&c.pilot===floor&&c.seqId===seqId&&c.home===floor).sort((a,b)=>(a.stepIndex|0)-(b.stepIndex|0));
  function agg(){ try{ return window.__umAggregates?window.__umAggregates():null; }catch(e){ return null; } }

  /* séquence de démonstration tirée des vraies données de l'étage : les deux secteurs qui pèsent le plus (capitalisation négociée
     Σ clôture × volume sur toutes les séances), puis, à chaque pas, un titre réel du secteur suivant dans l'ordre du poids. */
  function demoSpec(floor){
    const lib=(typeof LIB!=='undefined'?LIB:window.LIB)||[]; const S=lib.find(x=>x.id===floor&&x.data); if(!S) return null;
    const D=S.data, w={}; const sec={};
    D.t.forEach(t=>{ let s=0; for(let d=0;d<D.dates.length;d++){ const c=t.c&&t.c[d-(t.o||0)], v=t.v&&t.v[d-(t.o||0)]; if(Number.isFinite(c)&&Number.isFinite(v)) s+=c*v; } w[t.s]=s; sec[t.sec]=(sec[t.sec]||0)+s; });
    const secs=Object.keys(sec).sort((a,b)=>sec[b]-sec[a]||a.localeCompare(b));
    const bySec=s=>D.t.filter(t=>t.sec===s).map(t=>t.s).sort((a,b)=>w[b]-w[a]||a.localeCompare(b));
    if(secs.length<3) return null;
    const A=secs[0],B=secs[1],C=secs[2]; const bB=bySec(B), bC=bySec(C), bA=bySec(A);
    return { name:'Démo Fourier · '+S.name, base:'sec:'+A, baseName:A, sectors:[A,B,C],
      steps:[
        {add:[],remove:[],note:'secteur '+A},
        {add:bB.slice(0,3),remove:[],note:'+ 3 titres '+B},
        {add:bB.slice(3,6),remove:[],note:'+ 3 titres '+B},
        {add:bC.slice(0,4),remove:[],note:'+ 4 titres '+C},
        {add:[],remove:bA.slice(-2),note:'− 2 titres '+A},
        {add:bC.slice(4,6),remove:bB.slice(0,1),note:'+ 2 '+C+' · − 1 '+B}
      ] };
  }

  function api(floor){
    if(!PILOT_FLOORS.has(floor)) return null;
    return {
      floor, key:KEY(floor),
      list(){ const st=floorState(floor); return (st.sequences||[]).map(s=>({id:s.id,name:s.name,demo:!!s.demo,steps:stepsOf(floor,s.id).map(c=>({id:c.id,name:c.name,parentId:c.parentId,delta:c.delta,stepIndex:c.stepIndex,subDate:c.subDate}))})); },
      /* crée une séquence chaînée : racine = parentRef (Classe 2 de base ou création), puis chaque pas hérite du précédent */
      create(name,parentRef,steps){
        const all=mineAll(); const st=floorState(floor); const seqId='fp-'+floor+'-'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
        const cal=STATES[floor].cal||[]; const now=new Date().toISOString(); let prev=null;
        (steps||[]).forEach((sp,i)=>{ const id=seqId+'-s'+i; const sub=cal.length?cal[Math.min(cal.length-1,Math.round(i*(cal.length-1)/Math.max(1,steps.length-1)))].dateLabel:null;
          all.push({id,name:(name||'Séquence')+' · pas '+i,kindName:'Séquence',home:floor,pilot:floor,seqId,stepIndex:i,subDate:sub,parentId:i===0?parentRef:prev,
            delta:{add:(sp.add||[]).slice(),remove:(sp.remove||[]).slice(),weights:sp.weights||undefined},note:sp.note||'',parts:[],created:now});
          prev=id; });
        saveJSON(MINE_KEY,all);
        st.sequences=(st.sequences||[]).concat([{id:seqId,name:name||'Séquence',created:now}]); st.active=seqId; saveFloorState(floor,st);
        STATES[floor].dirty=true; return seqId;
      },
      addStep(seqId,delta,nm){
        const steps=stepsOf(floor,seqId); if(!steps.length) return null; const last=steps[steps.length-1]; const all=mineAll();
        const id=seqId+'-s'+steps.length; all.push({id,name:nm||((last.name||'').replace(/ · pas \d+$/,'')+' · pas '+steps.length),kindName:'Séquence',home:floor,pilot:floor,seqId,stepIndex:steps.length,subDate:null,parentId:last.id,
          delta:{add:((delta&&delta.add)||[]).slice(),remove:((delta&&delta.remove)||[]).slice(),weights:(delta&&delta.weights)||undefined},parts:[],created:new Date().toISOString()});
        saveJSON(MINE_KEY,all); STATES[floor].dirty=true; return id;
      },
      setOrder(seqId,order){ const st=floorState(floor); const s=(st.sequences||[]).find(x=>x.id===seqId); if(!s) return false; s.order=order.slice(); saveFloorState(floor,st); STATES[floor].dirty=true; return true; },
      remove(seqId){ const st=floorState(floor); st.sequences=(st.sequences||[]).filter(s=>s.id!==seqId); if(st.active===seqId) st.active=st.sequences.length?st.sequences[0].id:null; saveFloorState(floor,st);
        saveJSON(MINE_KEY,mineAll().filter(c=>!(c&&c.pilot===floor&&c.seqId===seqId))); STATES[floor].dirty=true; return true; },
      seedDemo(){ return seedDemo(floor,true); }
    };
  }
  function seedDemo(floor,force){
    const st=floorState(floor);
    if(!force&&((st.sequences||[]).length||st.demoDismissed)) return null;
    const spec=demoSpec(floor); if(!spec) return null;
    const a=api(floor); const id=a.create(spec.name,spec.base,spec.steps);
    const st2=floorState(floor); const s=st2.sequences.find(x=>x.id===id); if(s){ s.demo=true; s.sectors=spec.sectors; } saveFloorState(floor,st2);
    STATES[floor].seeded=true; return id;
  }

  /* ---------- 4. images précalculées ---------- */
  function buildFrames(floor){
    const P=STATES[floor]; const t0=performance.now();
    if(sys()!==floor||typeof window.__umPilotRead!=='function') return null;
    const A=agg(); if(!A) return null;
    const st=floorState(floor); const seqId=st.active; const seq=(st.sequences||[]).find(s=>s.id===seqId);
    let steps=seqId?stepsOf(floor,seqId):[];
    if(seq&&Array.isArray(seq.order)){ const by={}; steps.forEach(c=>by[c.id]=c); steps=seq.order.map(id=>by[id]).filter(Boolean).concat(steps.filter(c=>!seq.order.includes(c.id))); }
    const cardIdx=steps.map(c=>A.c2.findIndex(x=>x.cid==='mine:'+c.id));
    const R=window.__umPilotRead(cardIdx.filter(i=>i>=0)); if(!R) return null;
    if(!P.cal||P.calDates!==R.dates.join()){ P.cal=calendar(R.dates); P.calDates=R.dates.join(); }
    const byCi={}; R.cards.forEach(c=>byCi[c.ci]=c);
    const lerp=(a,b,u)=>a+(b-a)*u;
    const frames=P.cal.map(g=>{
      const n=steps.length; const x=P.cal.length>1?g.k*(n-1)/(P.cal.length-1):0; const si=Math.max(0,Math.min(n-1,Math.floor(x+1e-9))); const nx=Math.min(n-1,si+1); const su=n>1?x-si:0;
      const read=j=>{ const ci=cardIdx[j]; const c=byCi[ci]; if(!c) return null; const p0=c.per[g.d0], p1=c.per[g.d1], u=g.alpha;
        const cv=p0.cv.map((v,k)=>lerp(v,p1.cp?p1.cv[k]:v,p0.cp?u:1));
        const f=p0.f.map((v,k)=>v==null?p1.f[k]:lerp(v,p1.f[k]==null?v:p1.f[k],u));
        return {members:c.members.length,w:lerp(p0.w,p1.w,u),cv,f}; };
      const a=read(si), b=read(nx);
      const mix=(u,v)=>!a?b:!b?a:u.map((z,k)=>lerp(z,v[k],su));
      return {k:g.k,stepIdx:si,nextIdx:nx,stepU:+su.toFixed(6),card:steps[si]?steps[si].id:null,
        members:a?a.members:null, weight:a?(b?lerp(a.w,b.w,su):a.w):null,
        cv:a?mix(a.cv,b?b.cv:a.cv):null, fourier:a?mix(a.f,b?b.f:a.f):null};
    });
    P.seq={id:seqId,name:seq?seq.name:'',steps:steps.map(c=>({id:c.id,name:c.name,stepIndex:c.stepIndex,note:c.note||'',delta:c.delta,parentId:c.parentId,members:(A.c2.find(x=>x.cid==='mine:'+c.id)||{}).members||[]}))};
    P.frames=frames; P.buildMs=+(performance.now()-t0).toFixed(2); P.dirty=false; P.mode=R.mode;
    if(P.pos>=frames.length) P.pos=0;
    return frames;
  }

  /* appliquer une image à la scène : prises voisines d0/d1 et position de lecture alpha — sans remanifestation */
  function applyFrame(floor,k){
    const P=STATES[floor]; if(sys()!==floor||!P.frames||!P.cal) return null;
    const g=P.cal[k]; if(!g) return null;
    const s0=document.getElementById('selT0'), s1=document.getElementById('selT1'), sc=document.getElementById('scrub'), pl=document.getElementById('play');
    if(!s0||!s1||!sc) return null;
    let a=g.d0,b=g.d1,u=g.alpha;
    if(b<=a){ if(a>0){ b=a; a=a-1; u=1; } else { b=Math.min(1,s1.options.length-1); u=0; } }
    if(pl&&S_playing()) pl.click();
    const fire=(el,v)=>{ if(+el.value!==v){ el.value=String(v); el.dispatchEvent(new Event('change',{bubbles:true})); } };
    if(a<+s1.value){ fire(s0,a); fire(s1,b); } else { fire(s1,b); fire(s0,a); }
    sc.value=String(Math.round(u*1000)); sc.dispatchEvent(new Event('input',{bubbles:true}));
    P.pos=k; P.applied={k,T0:+s0.value,T1:+s1.value,prog:+sc.value/1000};
    const st=floorState(floor); st.playhead=k; saveFloorState(floor,st);
    paint(floor); return P.applied;
  }
  function S_playing(){ const pl=document.getElementById('play'); return !!(pl&&pl.getAttribute('aria-label')==='Pause'); }

  function play(floor){ const P=STATES[floor]; if(sys()!==floor) return false; if(!P.frames||P.dirty) buildFrames(floor); if(!P.frames) return false;
    if(P.pos>=P.frames.length-1) applyFrame(floor,0);
    P.playing=true; P.lastTick=performance.now(); P.remDuringPlay=0;
    const loop=now=>{ if(!P.playing) return; if(sys()!==floor){ P.playing=false; return; }
      if(now-P.lastTick>=P.speed){ P.lastTick=now; P.ticks++; const nx=P.pos+1; if(nx>=P.frames.length){ P.playing=false; paint(floor); return; } applyFrame(floor,nx); }
      P.raf=requestAnimationFrame(loop); };
    P.raf=requestAnimationFrame(loop); paint(floor); return true; }
  function pause(floor){ const P=STATES[floor]; P.playing=false; if(P.raf) cancelAnimationFrame(P.raf); P.raf=0; paint(floor); }

  /* ---------- 3. ligne « Séquence » dans Contexte ---------- */
  function css(){ if(document.getElementById('um-fp-css')) return; const s=document.createElement('style'); s.id='um-fp-css';
    s.textContent='#um-u-mine .um-mine-item[data-fp="1"]{display:none!important}'
      +'#right #um-v70-ctx>#um-fp-seq{align-self:stretch;width:auto;min-width:0;max-width:100%;overflow:hidden;margin-top:4px;border-top:1px solid rgba(232,200,114,.25);padding-top:3px;font:12px/1.35 system-ui,sans-serif;color:#cfd6e0}'
      +'#um-fp-seq>.um-fp-h{cursor:pointer;font:700 12px/1.3 system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;color:#e8c872;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      +'#um-fp-seq>.um-fp-h::before{content:"▸ "}#um-fp-seq.um-fp-open>.um-fp-h::before{content:"▾ "}'
      +'#um-fp-seq:not(.um-fp-open)>.um-fp-b{display:none}'
      +'#um-fp-seq .um-fp-ctl{display:flex;align-items:center;gap:6px;margin-top:3px}'
      +'#um-fp-seq button{background:transparent;border:1px solid rgba(232,200,114,.45);border-radius:4px;color:#e8c872;cursor:pointer;font:12px/1 system-ui,sans-serif;padding:2px 6px}'
      +'#um-fp-seq input[type=range]{flex:1 1 auto;min-width:40px;accent-color:#e8c872;margin:0}'
      +'#um-fp-seq .um-fp-pos{white-space:nowrap;font-variant-numeric:tabular-nums}'
      +'#um-fp-seq .um-fp-pills{display:flex;flex-wrap:wrap;gap:3px;margin-top:3px;max-width:100%}'
      +'#um-fp-seq .um-fp-pill{max-width:100%;white-space:normal;overflow-wrap:anywhere}'
      +'#um-fp-seq .um-fp-pos,#um-fp-seq .um-fp-read{white-space:normal;overflow-wrap:anywhere}'
      +'#um-fp-seq,#um-fp-seq *{box-sizing:border-box}'
      +'#um-fp-seq .um-fp-pill{border:1px solid rgba(201,167,255,.45);border-radius:8px;padding:0 5px;color:#e4d6ff;cursor:pointer;font-size:11px}'
      +'#um-fp-seq .um-fp-pill.on{border-color:#e8c872;color:#e8c872}'
      +'#um-fp-seq .um-fp-read{margin-top:3px;color:#9aa3ad;font:11px/1.35 "IBM Plex Mono",monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
    document.head.appendChild(s); }
  function hideSteps(){ /* les pas de séquence restent hors de « Mes créations » : masqués, jamais retirés */
    const ids=new Set(mineAll().filter(c=>c&&c.pilot&&c.seqId).map(c=>String(c.id)));
    let hidden=0; document.querySelectorAll('#um-u-mine .um-mine-item').forEach(it=>{ const on=ids.has(String(it.dataset.id)); if(on){ hidden++; if(it.dataset.fp!=='1') it.dataset.fp='1'; } else if(it.dataset.fp) delete it.dataset.fp; });
    const hh=document.querySelector('#um-u-mine .um-u-h'); if(hh&&hidden){ const sp=hh.querySelector('span'); const tot=document.querySelectorAll('#um-u-mine .um-mine-item').length-hidden; if(sp){ const t='/ My creations ('+tot+')'; if(sp.textContent!==t) sp.textContent=t; } } }
  function box(floor){
    const ctx=document.getElementById('um-v70-ctx'); if(!ctx) return null;
    let b=document.getElementById('um-fp-seq');
    if(!b){ b=document.createElement('div'); b.id='um-fp-seq';
      b.innerHTML='<div class="um-fp-h" role="button" tabindex="0" aria-expanded="false">Séquence</div><div class="um-fp-b">'
        +'<div class="um-fp-ctl"><button type="button" class="um-fp-play" aria-label="Lecture de la séquence">▶</button><button type="button" class="um-fp-prev" aria-label="Pas précédent">‹</button>'
        +'<input type="range" class="um-fp-scrub" min="0" max="1" step="1" value="0" aria-label="Pas de la séquence"><button type="button" class="um-fp-next" aria-label="Pas suivant">›</button></div>'
        +'<div class="um-fp-pos"></div><div class="um-fp-pills"></div><div class="um-fp-read"></div></div>';
      b.addEventListener('keydown',e=>{ if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('um-fp-h')){ e.preventDefault(); e.target.click(); } });
    }
    if(b.parentNode!==ctx) ctx.appendChild(b);
    b.dataset.floor=floor; return b;
  }
  const fmt=x=>x==null||!Number.isFinite(x)?'—':x.toFixed(4).replace('.',',');
  function paint(floor){
    const b=document.getElementById('um-fp-seq'); if(!b||!PILOT_FLOORS.has(floor)) return; const P=STATES[floor];
    b.classList.toggle('um-fp-open',!!P.open); b.querySelector('.um-fp-h').setAttribute('aria-expanded',String(!!P.open));
    const g=P.cal&&P.cal[P.pos]; const fr=P.frames&&P.frames[P.pos];
    b.querySelector('.um-fp-h').textContent='Séquence'+(g?' · '+g.month+' · pas '+g.subStep+'/30':''); b.querySelector('.um-fp-h').title=(P.seq&&P.seq.name)||'';
    b.querySelector('.um-fp-play').textContent=P.playing?'⏸':'▶';
    const sc=b.querySelector('.um-fp-scrub'); if(P.frames){ sc.max=String(P.frames.length-1); sc.value=String(P.pos); }
    b.querySelector('.um-fp-pos').textContent=g?((P.seq&&P.seq.name?P.seq.name+' · ':'')+'Mois '+g.month+' · pas '+g.subStep+'/30 · '+g.dateLabel+(g.isTradingDay?' · séance':' · interpolé α '+g.alpha.toFixed(2).replace('.',',')+' entre '+g.d0Date+' et '+g.d1Date)):'';
    const pills=b.querySelector('.um-fp-pills'); const cur=fr?fr.stepIdx:-1;
    const h=(P.seq?P.seq.steps:[]).map((s,j)=>'<span class="um-fp-pill'+(j===cur?' on':'')+'" data-j="'+j+'" title="'+esc((s.note||s.name)+' · '+(s.members?s.members.length:0)+' membres')+'">'+(j+1)+' · '+esc(s.note||s.name)+' ('+(s.members?s.members.length:0)+')</span>').join('');
    if(pills.innerHTML!==h) pills.innerHTML=h; else pills.querySelectorAll('.um-fp-pill').forEach(p=>p.classList.toggle('on',+p.dataset.j===cur));
    const f=fr&&fr.fourier;
    b.querySelector('.um-fp-read').textContent=fr?('pas '+(cur+1)+' · '+(fr.members==null?'—':fr.members)+' membres · Fourier court '+[0,1,2].map(k=>fmt(f&&f[k])).join(' / ')+' · long '+[3,4,5].map(k=>fmt(f&&f[k])).join(' / ')):'';
  }

  const OWN=new AbortController(); /* signal propre : le moteur rattache tout écouteur sans signal au démarrage de l'étage, et le changement d'étage / la remanifestation les coupe */
  /* Les clics et le curseur sont écoutés sur le document, en capture : le Hub peut recopier la colonne de droite (balisage sans écouteurs),
     comme le note hub-v2170.js ; la délégation survit à ces recopies et aux changements d'étage. */
  document.addEventListener('click',e=>{
    const t=e.target; if(!t||!t.closest||!t.closest('#um-fp-seq')) return; const f=sys(); if(!PILOT_FLOORS.has(f)) return; const Q=STATES[f];
    if(t.closest('.um-fp-h')){ Q.open=!Q.open; const st=floorState(f); st.open=Q.open; saveFloorState(f,st); paint(f); return; }
    if(t.closest('.um-fp-play')){ Q.playing?pause(f):play(f); return; }
    if(t.closest('.um-fp-prev')){ pause(f); applyFrame(f,Math.max(0,Q.pos-1)); return; }
    if(t.closest('.um-fp-next')){ pause(f); applyFrame(f,Math.min((Q.frames||[]).length-1,Q.pos+1)); return; }
    const pill=t.closest('.um-fp-pill'); if(pill){ pause(f); const j=+pill.dataset.j; const n=(Q.frames||[]).length, m=Q.seq?Q.seq.steps.length:1;
      const k=m>1?Math.round(j*(n-1)/(m-1)):0; applyFrame(f,k); return; }
  },{capture:true,signal:OWN.signal});
  document.addEventListener('keydown',e=>{ const t=e.target; if((e.key==='Enter'||e.key===' ')&&t&&t.classList&&t.classList.contains('um-fp-h')){ e.preventDefault(); t.click(); } },{capture:true,signal:OWN.signal});
  document.addEventListener('input',e=>{ const t=e.target; if(!t||!t.classList||!t.classList.contains('um-fp-scrub')) return; const f=sys(); if(!PILOT_FLOORS.has(f)) return; pause(f); applyFrame(f,+t.value); },{capture:true,signal:OWN.signal});

  /* ---------- synchronisation avec l'étage affiché ---------- */
  let lastSys=null, busy=false;
  function sync(){
    if(busy) return; busy=true;
    try{
      wrapRemanifest(); css();
      const f=sys();
      if(!PILOT_FLOORS.has(f)){
        PILOT_FLOORS.forEach(fl=>{ if(STATES[fl].playing) pause(fl); });
        const b=document.getElementById('um-fp-seq'); if(b) b.remove();
        lastSys=f; return;
      }
      const P=STATES[f];
      if(lastSys!==f){ PILOT_FLOORS.forEach(fl=>{ if(fl!==f&&STATES[fl].playing) pause(fl); });
        const stb=floorState(f); P.open=!!stb.open; P.speed=+stb.speed>0?+stb.speed:600; P.pos=+stb.playhead||0; P.dirty=true; }
      lastSys=f;
      seedDemo(f,false);
      if(P.seeded){ P.seeded=false; if(window.__umRemanifest){ try{ window.__umRemanifest({keep:true}); }catch(e){} } }
      if(P.dirty||!P.frames) buildFrames(f);
      hideSteps();
      if(box(f)) paint(f);
    } finally { busy=false; }
  }
  let pend=false; const schedule=()=>{ if(pend) return; pend=true; setTimeout(()=>{ pend=false; sync(); },60); };
  new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener('hashchange',schedule,{signal:OWN.signal});
  /* créations modifiées dans un autre onglet ou par l'outil Créer : recalcul au prochain tour */
  window.addEventListener('storage',e=>{ if(e.key===MINE_KEY){ PILOT_FLOORS.forEach(fl=>STATES[fl].dirty=true); schedule(); } },{signal:OWN.signal});

  window.__umFourierPilot={
    floors:[...PILOT_FLOORS], stats,
    active(){ const f=sys(); return PILOT_FLOORS.has(f)?f:null; },
    forFloor(floor){ return api(floor); },
    state(floor){ const P=STATES[floor]; if(!P) return null; return {floor,pos:P.pos,playing:P.playing,speed:P.speed,open:P.open,buildMs:P.buildMs,ticks:P.ticks,remDuringPlay:P.remDuringPlay,applied:P.applied,seq:P.seq,frames:P.frames?P.frames.length:0,mode:P.mode,storage:floorState(floor)}; },
    calendar(floor){ const P=STATES[floor]; return P&&P.cal?P.cal.map(x=>Object.assign({},x)):null; },
    frames(floor){ const P=STATES[floor]; return P&&P.frames?P.frames:null; },
    rebuild(floor){ if(!PILOT_FLOORS.has(floor)) return null; STATES[floor].dirty=true; return buildFrames(floor); },
    goto(floor,k){ if(!PILOT_FLOORS.has(floor)||sys()!==floor) return null; pause(floor); return applyFrame(floor,k); },
    play(floor){ return PILOT_FLOORS.has(floor)?play(floor):false; },
    pause(floor){ if(PILOT_FLOORS.has(floor)) pause(floor); },
    setSpeed(floor,ms){ if(!PILOT_FLOORS.has(floor)) return; STATES[floor].speed=Math.max(50,+ms||600); const st=floorState(floor); st.speed=STATES[floor].speed; saveFloorState(floor,st); },
    sync
  };
  schedule();
})();
