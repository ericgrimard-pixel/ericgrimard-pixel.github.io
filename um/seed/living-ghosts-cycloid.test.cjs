/* Proposed addition (Éric, voice, 31 Dec 2026, 1 h 35, 2 h 13, 2 h 14): living ghosts on the Hub.
   Finance (#/finance), after opening the bloom and moving the timeline (Finance shows 0 ghosts on open, a separate known bug):
   - ghost slots are at equal steps of time (sequence and frequency) and their spacing follows the cycloid on the object's own
     axes, measured as the offset from the Z0 thread with the anti-overlap layout offset removed: a gain is spread at the start
     and bunched at landing, a loss is bunched at the start and spread at the end, on X, Y and Z;
   - the ghost volume (Fantôme) sets the trail length between the minimum and the maximum;
   - the tail (oldest) ghost carries the T0 value of every attribute;
   - counts 0, 5, 10 and the Fantôme button keep working.
   Headless Chrome + puppeteer-core. Usage: node um/seed/living-ghosts-cycloid.test.cjs */
const http=require('http'),fs=require('fs'),path=require('path'),{createRequire}=require('module');
let puppeteer;for(const c of [process.env.PUPPETEER_CORE,'/tmp/lg/node_modules/puppeteer-core'].filter(Boolean)){try{puppeteer=createRequire(path.resolve(c))('puppeteer-core');break}catch(e){}}
const ROOT=path.resolve(__dirname,'../..');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer((req,res)=>{let rel=decodeURIComponent(new URL(req.url,'http://x').pathname);if(rel.endsWith('/'))rel+='index.html';fs.readFile(path.join(ROOT,rel),(e,d)=>{if(e){res.writeHead(404);res.end();return}res.writeHead(200,{'content-type':types[path.extname(rel)]||'application/octet-stream'});res.end(d)})});
let bad=0,n=0;const ck=(name,ok,info)=>{n++;if(!ok)bad++;console.log((ok?'ok   ':'FAIL ')+name+(info?' — '+info:''))};
const DMIN=2*Math.PI/720;
const axes=p=>{let a=Math.atan2(p[0],-p[2]);if(a<0)a+=2*Math.PI;return [(a-Math.PI)/(Math.PI-DMIN),p[1],2-Math.hypot(p[0],p[2])]};
const med=L=>{const s=[...L].sort((a,b)=>a-b);return s.length?s[Math.floor(s.length/2)]:null};
const zone=v=>v<-.6?0:v<-.2?1:v<.2?2:v<.6?3:4;
(async()=>{
 await new Promise(r=>server.listen(0,r));const port=server.address().port;
 const b=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage();await p.setViewport({width:1600,height:1000});
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 // read-only debug view of the engine's own arrays, injected into this local copy only (nothing written to disk)
 await p.setRequestInterception(true);
 p.on('request',req=>{if(/\/um\/engine\/engine\.js/.test(req.url())){const f=path.join(ROOT,'um/engine/engine.js');let s=fs.readFileSync(f,'utf8');
   s=s.replace('window.__umProbe=function()','window.__dbgRaw=function(){return {N1,NC,Z0A:[...Z0A],Z0B:[...Z0B],V:Array.from(V),CV:Array.from(CV),OFF1:Array.from(OFF1),OFF2:Array.from(OFF2),LV:{stretch:[...LV.stretch],pitch:[...LV.pitch],roll:[...LV.roll]}}};\nwindow.__umProbe=function()');
   req.respond({status:200,contentType:'text/javascript',body:s});}else req.continue();});
 await p.goto('http://127.0.0.1:'+port+'/um/#/finance',{waitUntil:'domcontentloaded',timeout:90000});
 await p.waitForFunction(()=>typeof window.__umGhostInspect==='function'&&typeof window.__dbgRaw==='function',{timeout:60000});
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));await sleep(3000);
 const data=await p.evaluate(async()=>{
   const sleep=ms=>new Promise(r=>setTimeout(r,ms));
   const open=__umGhostMetrics.total;__umSetBloom(6);await sleep(2500);
   const setVol=v=>{const btn=document.querySelector('#volSel [data-vt="ghost"]');if(btn.getAttribute('aria-pressed')!=='true')btn.click();const el=document.getElementById('volNum');el.value=String(v);el.dispatchEvent(new Event('change',{bubbles:true}));};
   const snap=()=>{const all=[];for(const k of [1,2])for(let i=0;i<800;i++){const g=__umGhostInspect(k,i);if(g.slots.length)all.push({kind:k,idx:i,slots:g.slots.map(s=>({k:s.k,t:s.t,pos:s.pos,shape:s.shape,col:s.col,stretch:s.stretch,rot:s.rot,ta:s.ta}))})}return {total:__umGhostMetrics.total,gAll:__umGhostMetrics.gAll,objs:all}};
   const out={sys:__umAggSys(),open,raw:__dbgRaw(),runs:{}};
   for(const v of [0.25,1,16]){setVol(v);await sleep(800);for(const pr of [0.3,1]){__umSetProg(pr);await sleep(900);out.runs['v'+v+'_p'+pr]=snap();}}
   setVol(1);await sleep(500);
   for(const c of [0,5,10]){__umSetGhostCount(c);await sleep(700);out.runs['c'+c]=snap();}
   __umSetGhostCount(5);await sleep(500);
   const btn=document.getElementById('ghost');btn.click();await sleep(500);out.btnOff=__umGhostMetrics.total;btn.click();await sleep(500);out.btnOn=__umGhostMetrics.total;
   return out;});
 const raw=data.raw;
 ck('Finance is the system under test',data.sys==='world',data.sys);
 ck('ghosts rebuilt after bloom + timeline (known open bug left alone)',data.runs.v1_p1.total>0,'open '+data.open+', at T1 '+data.runs.v1_p1.total);
 const own=(kind,i,s)=>{const OF=kind===1?raw.OFF1:raw.OFF2,q=i*6,w=1-s.t;const a=axes(s.pos.map((x,j)=>x-OF[q+j]*w-OF[q+3+j]*s.t));return a.map((x,k)=>x-(raw.Z0A[k]+(raw.Z0B[k]-raw.Z0A[k])*s.t))};
 for(const key of ['v0.25_p0.3','v1_p0.3','v16_p0.3','v0.25_p1','v1_p1','v16_p1','c10']){
   const run=data.runs[key],pr=key.includes('p0.3')?'0.3':'1';
   let eq=0;for(const o of run.objs){const s=[...o.slots].sort((a,b)=>a.k-b.k);const dt=s.slice(1).map((x,j)=>s[j].t-x.t);if(Math.min(...dt)>=-1e-9&&Math.max(...dt)-Math.min(...dt)<1e-4)eq++}
   ck(key+': every trail has its ghosts at equal steps of time',run.objs.length>0&&eq===run.objs.length,eq+' / '+run.objs.length);
   for(let a=0;a<3;a++){const nm='XYZ'[a];const G=[],Lo=[];
     for(const o of run.objs){const V=o.kind===1?raw.V:raw.CV,i=o.idx;const dl=(V[(i*2+1)*10+a]-raw.Z0B[a])-(V[i*20+a]-raw.Z0A[a]);if(Math.abs(dl)<0.05)continue;
       const s=[...o.slots].sort((x,y)=>x.k-y.k);if(s.length<2)continue;const P=s.map(x=>own(o.kind,i,x)[a]);const g=P.slice(1).map((x,j)=>Math.abs(P[j]-x));if(g[g.length-1]<1e-7)continue;
       (dl>0?G:Lo).push(g[0]/g[g.length-1]);}
     const mg=med(G),ml=med(Lo);
     if(pr==='0.3'){
       ck(key+' '+nm+': gain ghosts spread toward the start',G.length>0&&mg<1,'median near/oldest gap '+mg+' on '+G.length);
       ck(key+' '+nm+': loss ghosts bunched at the start',Lo.length>0&&ml>1,'median near/oldest gap '+ml+' on '+Lo.length);
     }else{
       ck(key+' '+nm+': gain ghosts bunched at landing',G.length>0&&mg<1,'median near/oldest gap '+mg+' on '+G.length);
       ck(key+' '+nm+': loss ghosts spread at the end',Lo.length>0&&ml>1,'median near/oldest gap '+ml+' on '+Lo.length);
     }}
 }
 // volume sets the trail length: higher ghost volume -> tails reach further back
 const reach=k=>{const t=data.runs[k].objs.map(o=>Math.min(...o.slots.map(s=>s.t)));return med(t)};
 const rmin=reach('v0.25_p1'),rdef=reach('v1_p1'),rmax=reach('v16_p1');
 /* Éric, voice, 31 Dec 2026, 17:13 (« a complete lecture »): the ghosts cover the whole run T₀ → now, whatever the ghost volume; the tail is at T₀. Replaces the 2 h 13 check « ghost volume lengthens the trail ». */
 ck('trail covers the whole run at every ghost volume (median tail moment 0 at ×0.25, ×1, ×16, at T1)',rmin===0&&rdef===0&&rmax===0,'×0.25 '+rmin+' · ×1 '+rdef+' · ×16 '+rmax);
 // tail attributes = T0
 for(const key of ['v0.25_p1','v1_p1','v16_p1']){
   const res={forme:[0,0],stretch:[0,0],pitch:[0,0],roll:[0,0],spin:[0,0],ta:[0,0]};const col=new Map();
   for(const o of data.runs[key].objs){const V=o.kind===1?raw.V:raw.CV,A=o.idx*20;const s=[...o.slots].sort((a,b)=>a.k-b.k),t=s[s.length-1];
     const add=(nm,ok)=>{res[nm][0]+=ok?1:0;res[nm][1]++};
     add('forme',t.shape===zone(V[A+3]));add('stretch',Math.abs(t.stretch-raw.LV.stretch[zone(V[A+4])])<1e-4);
     add('pitch',Math.abs(t.rot[0]-raw.LV.pitch[zone(V[A+6])])<1e-4);add('roll',Math.abs(-t.rot[2]-raw.LV.roll[zone(V[A+8])])<1e-4);
     add('spin',Math.abs(t.rot[3])<1e-6);add('ta',t.ta===0);
     const ck2=zone(V[A+5])+':'+zone(V[A+9]);if(!col.has(ck2))col.set(ck2,new Set());col.get(ck2).add(t.col.join(','));}
   for(const nm of Object.keys(res))ck(key+': tail ghost '+nm+' = T0',res[nm][1]>0&&res[nm][0]===res[nm][1],res[nm][0]+' / '+res[nm][1]);
   const one=[...col.values()].every(s=>s.size===1);
   ck(key+': tail ghost colour + saturation = T0 (one tail colour per T0 colour/saturation pair)',one,col.size+' pairs');
 }
 const c=data.runs;ck('count 0 hides the ghosts, 10 doubles them, 5 restores them',c.c0.total===0&&c.c10.total===2*c.c5.total&&c.c5.total>0,'0:'+c.c0.total+' 10:'+c.c10.total+' 5:'+c.c5.total);
 ck('Fantôme button turns ghosts off and on',data.btnOff===0&&data.btnOn>0,'off '+data.btnOff+' on '+data.btnOn);
 ck('0 JavaScript errors',errs.length===0,errs.join(' | '));
 console.log(bad?bad+' FAIL of '+n:'all ok ('+n+'/'+n+')');
 await b.close();server.close();process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
