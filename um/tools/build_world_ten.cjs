/* Finance, top floor (Class 4): the ten analyses, from the Yahoo daily series already in engine/data/fin-daily/ (NC trial).
   Éric, voice, 1 Jan 2027, 11 h 53: « there is still no data from Yahoo in Finance ». Every floor below had its daily series; the floor
   Finance opens on (id world) still had its two takes and four analyses.
   Opens the Hub in a browser, lets fin-daily.js load / borrow every floor as it does for a visitor, then writes:
   - world-ten.js : per floor and per title, close and volume at T₀ (first 2026 session) and T₁ (last session), and the ten analyses at both.
   - world-cf.js  : per floor, the daily series 2025 → last session on one calendar, for the time frames of C.
   A floor's series: each title counts for one; mean log return of the titles quoted in both sessions, chained; volume = mean of the titles
   traded that day. Trailing windows (20, 5, 1 sessions) at T₀ look back into 2025. What has no series is not written.
   Usage: NODE_PATH=… node um/tools/build_world_ten.cjs http://localhost:8811/um/ um/engine/data/fin-daily */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await (await b.newContext()).newPage();await p.goto(process.argv[2]+'#/finance',{waitUntil:'load'});await p.waitForTimeout(4000);
const out=await p.evaluate(async()=>{
  const W=LIB.find(s=>s.id==='world'),ids=Object.keys(UM_FIN_DAILY_FILES);
  for(const id of ids)await __umFinDailyLoad(id);
  const floors=W.data.t.filter(t=>t.floor&&!t.c1).map(t=>t.floor);
  for(const id of floors)await __umFinBorrow(id);
  const num=x=>Number.isFinite(x)?+x.toPrecision(6):null;
  const join=(A,C,sym)=>{ /* one title: Map date -> [c,v], 2025 then 2026 */
    const m=new Map();[C,A].forEach(D=>{if(!D)return;const t=D.ix.get(sym);if(!t)return;t.c.forEach((c,k)=>{const d=D.dates[t.o+k];if(c>0&&d)m.set(d,[+c,t.v&&+t.v[k]||0])})});return m};
  const ix=D=>D&&D.dates?{dates:D.dates,ix:new Map(D.t.map(t=>[t.s,t]))}:null;
  const ten=(D,c,v)=>{ /* daily arrays -> the ten at T0 and T1 */
    const i0=D.findIndex(d=>d>='2026-01-01'),i1=D.length-1;if(i0<0||i1<=i0)return null;
    const at=(d)=>{const back=n=>{const e=Math.max(d,n);return e<=i1?c[e]/c[e-n]-1:NaN}; /* no 2025: the first complete window of 2026 */let hi=-Infinity;for(let e=i0;e<=d;e++)hi=Math.max(hi,c[e]);
      let vol=NaN,tv=NaN;const w=Math.max(d,19);if(w<=i1){const r=[];for(let e=w-18;e<=w;e++)r.push(Math.log(c[e]/c[e-1]));const m=r.reduce((a,b)=>a+b,0)/r.length;vol=Math.sqrt(r.reduce((a,b)=>a+(b-m)*(b-m),0)/(r.length-1)*252);
        let s=0;for(let e=w-19;e<=w;e++)s+=c[e]*v[e];tv=Math.log10(Math.max(1,s/20))}
      return [c[d]/c[i0]-1,vol,tv,Math.log10(Math.max(1,c[d]*v[d])),back(1),back(5),back(20),c[d]/hi-1,Math.log10(c[d]),Math.log10(Math.max(1,v[d]))].map(num)};
    return {d:[D[i0],D[i1]],c:[num(c[i0]),num(c[i1])],v:[num(v[i0]),num(v[i1])],x:[at(i0),at(i1)]}};
  const F={},S={},T={},miss=[];
  for(const id of floors){const h=LIB.find(s=>s.id===id);if(!h||h.data.dates.length<=2){miss.push(id);continue}
    const A=ix(h.data),C=ix((window.UM_CFRAMES[id]||{}).data);
    const cal=[...(C?C.dates.filter(d=>d<A.dates[0]):[]),...A.dates],maps=[];
    h.data.t.forEach(t=>{const m=join(A,C,t.s);if(m.size>1)maps.push(m)});
    const lastM=maps.map(()=>null);let L=null;const D=[],c=[],v=[];
    const firsts=maps.map(m=>[...m.values()][0][0]),base=Math.exp(firsts.reduce((a,x)=>a+Math.log(x),0)/firsts.length);
    cal.forEach(d=>{let s=0,n=0,q=0,nv=0,any=0;maps.forEach((m,i)=>{const x=m.get(d);if(!x)return;any++;if(lastM[i]!=null){s+=Math.log(x[0]/lastM[i]);n++}lastM[i]=x[0];if(x[1]>0){q+=x[1];nv++}});
      if(!any)return;if(L==null)L=Math.log(base);else if(n)L+=s/n;D.push(d);c.push(Math.exp(L));v.push(nv?q/nv:(v.length?v[v.length-1]:1))});
    const t=ten(D,c,v);if(!t){miss.push(id);continue}t.n=maps.length;F[id]=t;S[id]={D,c,v}}
  /* titles: the series that goes furthest among the floors that hold it */
  const best=new Map();LIB.forEach(h=>{if(!h.data||!Array.isArray(h.data.dates)||h.data.dates.length<=2||h.borrowed||h.kind||!/^Finance/.test(h.silo||''))return;
    h.data.t.forEach(t=>{const l=h.data.dates[t.o+t.c.length-1],q=best.get(t.s);if(!q||l>q.l)best.set(t.s,{l,h})})});
  const cache=new Map();best.forEach((q,s)=>{let z=cache.get(q.h.id);if(!z){z=[ix(q.h.data),ix((window.UM_CFRAMES[q.h.id]||{}).data)];cache.set(q.h.id,z)}
    const m=join(z[0],z[1],s),D=[...m.keys()],c=[...m.values()].map(x=>x[0]),v=[...m.values()].map(x=>x[1]);for(let k=1;k<v.length;k++)if(!(v[k]>0))v[k]=v[k-1];
    const t=D.length>1?ten(D,c,v):null;if(t)T[s]=t});
  /* one calendar for C: sessions of at least half of the floors; a closed market keeps its last session */
  const cnt={};Object.values(S).forEach(s=>s.D.forEach(d=>cnt[d]=(cnt[d]||0)+1));const nS=Object.keys(S).length,dates=Object.keys(cnt).filter(d=>cnt[d]*2>=nS).sort(),cf={};
  Object.keys(S).forEach(id=>{const s=S[id],c=[],v=[];let k=-1;dates.forEach(d=>{while(k+1<s.D.length&&s.D[k+1]<=d)k++;c.push(k<0?null:+s.c[k].toPrecision(5));v.push(k<0?null:+s.v[k].toPrecision(4))});cf[id]={c,v}});
  UM_BLOOM_ATTACH&&UM_BLOOM_ATTACH();const syms=W.data.t.filter(t=>t.c1).map(t=>t.s);const tx={};syms.forEach(s=>{if(T[s])tx[s]=T[s]});
  return {F,T:tx,cf:{dates,f:cf},miss,missT:syms.filter(s=>!T[s]),nF:floors.length,nT:syms.length}});
await b.close();const dir=process.argv[3];
const H='/* Yahoo Finance daily series, NC trial, personal use. Written by um/tools/build_world_ten.cjs. Order of x: ytd vol20 tv20 tv1 ret1 ret5 mom20 dd lprice lvol; [T0],[T1]. */\n';
fs.writeFileSync(path.join(dir,'world-ten.js'),H+'window.UM_WORLD_TEN='+JSON.stringify({floors:out.F,miss:out.miss})+';\n');
fs.writeFileSync(path.join(dir,'world-ten-titles.js'),H+'window.UM_WORLD_TEN_T='+JSON.stringify(out.T)+';\n');
fs.writeFileSync(path.join(dir,'world-cf.js'),H+'window.UM_WORLD_CF='+JSON.stringify(out.cf)+';\n');
const nul=o=>Object.entries(o).filter(([k,t])=>t.x.flat().includes(null)).map(x=>x[0]);
console.log('floors',Object.keys(out.F).length+'/'+out.nF,'missing',out.miss,'with null',nul(out.F).length,nul(out.F).slice(0,10));
console.log('titles',Object.keys(out.T).length+'/'+out.nT,'missing',out.missT.length,out.missT.slice(0,20),'with null',nul(out.T).length);
console.log('calendar',out.cf.dates.length,out.cf.dates[0],out.cf.dates.at(-1));['sp500y','n225','ndx100'].forEach(i=>console.log(i,JSON.stringify(out.F[i])));
})();
