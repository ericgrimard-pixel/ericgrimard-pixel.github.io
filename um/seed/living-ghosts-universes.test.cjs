/* Living ghosts in every universe (Éric, voice, 31 Dec 2026, 12:03 and 12:16: « the completion for the living ghost all over »).
   Headless sweep of one system per universe and level (Finance and its floors, every sport, Art, MoMA, Cleveland, Music, Santé, Voyage).
   For each (31 Dec 2026, 17:13 and 1 Jan 2027, 03:14 UTC: the five ghosts cover the whole run, capped at 10 object lengths behind the living object; each carries every attribute of its 20 % mark, the last one the starting state): every object that moves between T₀ and T₁ and is on stage gets a trail; every trail has its 5 ghosts at equal steps of time
   (mid-run and at T₁); the tail ghost takes its attributes at T₀ (ta = 0); the Class 4 central object carries live ghosts.
   Finance opens on the minimal Hub (bloom 0, only the Class 4 object on stage), so its trails are checked after the bloom opens.
   A snapshot system (one take, e.g. Music) has nothing that moves and must show none. Read-only: a debug view of the engine's gates
   is injected into this local copy only. Usage: CHROME_PATH=… PUPPETEER_CORE=… node um/seed/living-ghosts-universes.test.cjs */
const http=require('http'),fs=require('fs'),path=require('path');
const {createRequire}=require('module');let puppeteer;for(const c of [process.env.PUPPETEER_CORE,'/tmp/lg/node_modules/puppeteer-core'].filter(Boolean)){try{puppeteer=createRequire(path.resolve(c))('puppeteer-core');break}catch(e){}}if(!puppeteer)puppeteer=require('puppeteer-core');
const ROOT=path.resolve(__dirname,'../..');
const IDS=(process.env.UM_SYSTEMS||'world,sp500y,ndx100,nhl,football,fb-eng1,nfl,mlb,nba,rugby,cricket,sports,art,moma,cleveland,music,health,sante-pays,sante-villes,sante-provinces,travel-us,travel-us-fares-cities,travel-us-fares,travel-us-routes').split(',');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer((req,res)=>{let rel=decodeURIComponent(new URL(req.url,'http://x').pathname);if(rel.endsWith('/'))rel+='index.html';fs.readFile(path.join(ROOT,rel),(e,d)=>{if(e){res.writeHead(404);res.end();return}res.writeHead(200,{'content-type':types[path.extname(rel)]||'application/octet-stream'});res.end(d)})});
const DBG=`window.__dbgGate=function(){const r={N1,NC,F,TWO,GCSNAP:!!GCSNAP,HUBW:SYS.id==='world',T0:S.T0,T1:S.T1,gCount:S.gCount|0,ghostActive:ghostActive(),c1:{absent:0,nochange:0,off:0,lazy:0,bloom:0,cardinal:0,eligible:0},c2:{absent:0,nochange:0,layer:0,bloom:0,off:0,eligible:0}};
 const d0=S.T0,d1=S.T1,HUBW=SYS.id==='world',multi=!TWO&&!!S.ghost;const aggOf=(k,i)=>{try{return (window.__umAgg&&__umAgg.of)?__umAgg.of(k,i):'on'}catch(e){return 'on'}};
 for(let i=0;i<N1;i++){const j0=i*F+d0,j1=i*F+d1;if(!PRES[j0]||!PRES[j1]){r.c1.absent++;continue}
  if(!multi&&!sgHasChange(V,(i*F+d0)*10,(i*F+d1)*10)){r.c1.nochange++;continue}
  if(aggOf(1,i)==='off'){r.c1.off++;continue} if(LAZY1&&!lazyOn(i)){r.c1.lazy++;continue}
  if(HUBW&&TK[i]&&TK[i].bloom&&bloomK(TK[i].bloom)<0.02){r.c1.bloom++;continue}
  if(HUBW&&TK[i]&&TK[i].floor&&window.UM_CARDINAL&&UM_CARDINAL[TK[i].floor]){r.c1.cardinal++;continue} r.c1.eligible++}
 for(let ci=0;ci<NC;ci++){const j0=ci*F+d0,j1=ci*F+d1;if(!CP[j0]||!CP[j1]){r.c2.absent++;continue}
  if(!S.layers[CARDS[ci].ty]){r.c2.layer++;continue}
  if(HUBW&&!(window.__umShowAllC2&&window.__umShowAllC2[SYS.id])&&bloomK(cardBloom(ci))<0.02){r.c2.bloom++;continue}
  if(aggOf(2,ci)==='off'){r.c2.off++;continue}
  if(!multi&&!sgHasChange(CV,(ci*F+d0)*10,(ci*F+d1)*10)){r.c2.nochange++;continue} r.c2.eligible++}
 return r};
window.__dbgArc=function(k,i,cur,tail){const multi=!TWO&&!!S.ghost,M=SG_SAMPLES,cum=[0];let prev=null,L=0;for(let m=0;m<=M;m++){const ev=sgSlotEval(k,i,cur*m/M,S.T0,S.T1,multi);if(!ev)return null;if(prev)L+=Math.hypot(ev.pos[0]-prev[0],ev.pos[1]-prev[1],ev.pos[2]-prev[2]);cum[m]=L;prev=ev.pos}
 const x=cur>0?tail/cur*M:0,a=Math.min(M-1,Math.floor(x)),at=cum[a]+(cum[a+1]-cum[a])*(x-a);return {full:L,tailArc:L-at,cap:LG_MAX_OBJ*sgDiameter(k,i)}}; /* same grid as the engine (SG_SAMPLES over T0 -> now) */
window.__umProbe=function()`;
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const b=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
/* v22.22 (Grok, 31 Dec 2026: the 24-system sweep ran past the 120 s limit; Éric, 31 Dec 2026, 19:46: « Complete task b4 push »):
   same systems, same checks, same waits; the systems now run in parallel pages of one browser (UM_LG_CONC, default 4), the engine source is read once,
   and UM_SHARD=k/n runs only the k-th of n slices (e.g. 1/3, 2/3, 3/3) when one run must fit a per-test time limit. Results print in the usual order. */
const CONC=Math.max(1,parseInt(process.env.UM_LG_CONC||'4',10)||4);
const SH=/^(\d+)\/(\d+)$/.exec(process.env.UM_SHARD||'');const RUN=SH?IDS.filter((_,i)=>i%(+SH[2])===(+SH[1])-1):IDS;
const ENGINE_SRC=fs.readFileSync(path.join(ROOT,'um/engine/engine.js'),'utf8').replace('window.__umProbe=function()',DBG);
const res=new Array(RUN.length);
async function runOne(id,slot){
 const p=await b.newPage();await p.setViewport({width:1400,height:900});const errs=[];p.on('pageerror',e=>errs.push(String(e.message||e).slice(0,160)));
 await p.setRequestInterception(true);
 p.on('request',req=>{if(/\/um\/engine\/engine\.js/.test(req.url())){req.respond({status:200,contentType:'text/javascript',body:ENGINE_SRC})}else req.continue()});
 const row={id};
 try{
  await p.goto('http://127.0.0.1:'+port+'/um/#'+id,{waitUntil:'domcontentloaded',timeout:90000});
  await p.waitForFunction(()=>typeof window.__dbgGate==='function'&&window.__umGhostMetrics,{timeout:60000});
  await new Promise(r=>setTimeout(r,3500));
  row.r=await p.evaluate(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms));
   const m=()=>{const g=window.__umGhostMetrics||{};return {prog:g.prog,total:g.total,c1n:g.c1n,c2n:g.c2n,vis:g.visible}};
   const insp=()=>{const L=[];const seen=new Set();for(const k of [1,2]){for(let i=0;i<5000;i++){const g=__umGhostInspect(k,i);if(g.target.kind!==k||g.target.idx!==i)continue;if(!g.slots.length)continue;g.slots.kk=k;g.slots.ii=i;L.push(g.slots)}}
     let eq=0,tail=0,full=0,whole=0,marks=0,capped=0;const n=__umGhostMetrics.gCount;for(const s of L){const dt=s.slice(1).map((x,j)=>s[j].t-x.t);if(dt.length===0||Math.max(...dt)-Math.min(...dt)<2e-4)eq++;const last=s[s.length-1];if(last&&last.ta===0)tail++;if(s.length===n)full++;if(last){const cur=s.length>1?s[0].t+(s[0].t-s[1].t):__umGhostMetrics.prog,a=__dbgArc(s.kk,s.ii,cur,last.t); /* the build's own moment: the timeline may have moved on since */if(a&&(a.full<=a.cap*(1+1e-6)?last.t===0:Math.abs(a.tailArc-a.cap)<=0.01*a.cap))whole++;if(a&&a.full>a.cap*(1+1e-6))capped++;if(s.every((x,j)=>x.ta!=null&&Math.abs(x.ta-cur*(1-(j+1)/s.length))<2e-4))marks++}}
     return {trails:L.length,eq,tail,full,whole,marks,capped}};
   const out={sys:window.__umProbe().sys,open:m(),gate0:__dbgGate()};
   __umSetProg(0.5);await sleep(700);out.mid=m();out.midI=insp();
   __umSetProg(1);await sleep(700);out.end=m();out.endI=insp();out.gate1=__dbgGate();
   if(out.sys==='world'){__umSetBloom(6);await sleep(2000);__umSetProg(1);await sleep(700);out.bloom=m();out.bloomI=insp();}
   const c4=window.__C4LIVE&&window.__C4LIVE.ghost;out.c4=c4?{on:c4.on,copies:c4.copies,mode:c4.mode,len:c4.len}:null;
   return out});
 }catch(e){row.err=String(e.message||e).slice(0,200)}
 row.errs=errs.slice(0,3);res[slot]=row;await p.close();
}
{let next=0;await Promise.all(Array.from({length:Math.min(CONC,RUN.length)},async()=>{while(next<RUN.length){const k=next++;await runOne(RUN[k],k)}}));}
await b.close();server.close();
let bad=0,n=0;const ck=(name,ok,info)=>{n++;if(!ok)bad++;console.log((ok?'ok   ':'FAIL ')+name+(info!=null?' — '+info:''))};
for(const row of res){const id=row.id;if(row.err){ck(id+': loads',false,row.err);continue}
 const x=row.r,g=x.gate1;ck(id+': 0 JavaScript errors',row.errs.length===0,row.errs.join(' | '));
 if(g.GCSNAP){ck(id+': snapshot, nothing moves, no ghosts',x.end.total===0);continue}
 const e=x.sys==='world'?x.bloomI:x.endI,m=x.midI,elig=g.c1.eligible+g.c2.eligible;
 if(x.sys==='world')ck(id+': opens on the minimal Hub, only the Class 4 object on stage',x.gate0.c1.eligible+x.gate0.c2.eligible===0&&x.c4&&x.c4.copies===5);
 else ck(id+': every moving object on stage has a trail',e.trails>0&&e.trails===elig,e.trails+' / '+elig);
 ck(id+': ghosts at equal steps of time (mid-run and T₁)',e.trails>0&&e.eq===e.trails&&m.eq===m.trails,e.eq+'/'+e.trails+' · '+m.eq+'/'+m.trails);
 ck(id+': tail ghost at T₀',e.tail===e.trails&&m.tail===m.trails,e.tail+'/'+e.trails);
 ck(id+': 5 ghosts per trail',e.full===e.trails,e.full+'/'+e.trails);
 ck(id+': each ghost carries every attribute of its 20 % mark of the run, the last one the starting state (Éric, 1 Jan 2027)',e.marks===e.trails&&m.marks===m.trails,e.marks+'/'+e.trails+' · '+m.marks+'/'+m.trails);
 ck(id+': trail = whole run capped at 10 object lengths behind the living object (Éric, 1 Jan 2027)',e.whole===e.trails&&m.whole===m.trails,e.whole+'/'+e.trails+' · '+m.whole+'/'+m.trails+' (capped at T₁: '+e.capped+')');
 ck(id+': Class 4 central object has live ghosts',!!(x.c4&&x.c4.mode==='live'&&x.c4.copies===5),JSON.stringify(x.c4));}
console.log(bad?bad+' of '+n+' failed':'all ok ('+n+'/'+n+')');process.exit(bad?1:0);})();
