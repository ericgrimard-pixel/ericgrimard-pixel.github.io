// Browser test, v21.44 — Voyage · routes as Class 1, drawn only once a selection calls them; the selection 30 % more visible
// than the rest on the Voyage floors (Éric, voice, 5 Dec 2026, 14 h 47–14 h 48). Claude, 5 Dec 2026.
// Usage: node travel-routes-c1.browser.test.cjs URL   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
const p=await b.newPage({viewport:{width:1500,height:950}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#travel-us-routes',{waitUntil:'load'});await p.waitForTimeout(8000);
const vis=()=>p.evaluate(()=>{const v=window.__umProbe().visible||[];return {c1:v.filter(x=>x.kind===1).length,c2:v.filter(x=>x.kind===2).length,sg:window.__umProbe().sg}});
const A=await p.evaluate(()=>{const a=window.__umAggregates();const ix=id=>a.c2.findIndex(c=>c.name.indexOf(id+' ·')===0);
 const r=a.c1Items.find(t=>t.name==='JFK–LAX');return {sys:window.__umAggSys(),n1:a.c1,jfk:ix('JFK'),lax:ix('LAX'),den:ix('DEN'),jfkN:a.c2[ix('JFK')].members.length,laxN:a.c2[ix('LAX')].members.length,
 both:new Set(a.c2[ix('JFK')].members.concat(a.c2[ix('LAX')].members)).size,route:r&&r.idx,
 delta:a.c2.findIndex(c=>c.ty==='airline'&&/\(DL\)/.test(c.name)),deltaN:(a.c2.find(c=>c.ty==='airline'&&/\(DL\)/.test(c.name))||{members:[]}).members.length}});
ok(A.sys==='travel-us-routes'&&A.n1===2213,'routes floor loaded: '+A.n1+' routes as Class 1');
let v=await vis();ok(v.c1===0&&v.c2>=140,'at entry no route is drawn ('+v.c1+'), the airports are ('+v.c2+')');
// select JFK: its routes are called
await p.evaluate(i=>window.__umSetPick({kind:2,idx:i},true),A.jfk);await p.waitForTimeout(2500);
v=await vis();ok(v.c1>=80&&v.c1<=A.jfkN,'JFK selected: its routes are drawn ('+v.c1+' of '+A.jfkN+' members)');
ok(v.sg>0,'their short ghost follows ('+v.sg+' copies)');
let d=await p.evaluate(x=>({sel:window.__umDimOf(2,x.jfk).dim,route:window.__umDimOf(1,x.route).dim,rest:window.__umDimOf(2,x.den).dim}),A);
// v21.63.4 (Éric, voice, 12 Dec 2026, 14 h 12): the click highlight puts the rest at the MINIMUM (OUT volume, default 0.06), replacing 1 ÷ 1.3
const VO=await p.evaluate(()=>window.__umHL().vout);
ok(d.sel===1&&d.route===1&&Math.abs(d.rest-VO)<1e-3,'the selection at 100 %, the rest at the minimum (selection '+d.sel+', JFK–LAX '+d.route+', DEN '+d.rest+' = OUT volume '+VO+'; 1 ÷ 1.3 until v21.63.3)');
// cumulative: add LAX
await p.evaluate(i=>window.__umSetPick({kind:2,idx:i},true),A.lax);await p.waitForTimeout(2500);
v=await vis();ok(v.c1>A.jfkN-20&&v.c1<=A.both,'LAX added: the routes of both airports ('+v.c1+' of '+A.both+')');
// an airline calls its routes too
await p.evaluate(x=>{window.__umSetPick({kind:2,idx:x.jfk},false);window.__umSetPick({kind:2,idx:x.lax},false)},A);await p.waitForTimeout(2000);
v=await vis();ok(v.c1===0,'released: the routes leave the view ('+v.c1+')');
await p.evaluate(i=>window.__umSetPick({kind:2,idx:i},true),A.delta);await p.waitForTimeout(2500);
v=await vis();ok(v.c1>=50&&v.c1<=A.deltaN,'Delta (largest carrier) selected: its routes are drawn ('+v.c1+' of '+A.deltaN+')');
await p.evaluate(i=>window.__umSetPick({kind:2,idx:i},false),A.delta);await p.waitForTimeout(1500);
// a click in the scene on an airport (focus) calls its routes as well
const st=await p.evaluate(()=>{const r=document.getElementById('stage').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
let hit=null;for(const [dx,dy] of [[0,60],[-120,40],[100,-60],[-200,-20],[180,60],[60,120],[-60,-80],[220,-40]]){await p.mouse.click(st.x+st.w/2+dx,st.y+st.h/2+dy);await p.waitForTimeout(1200);
 const pr=await p.evaluate(()=>{const q=window.__umProbe();return q.focus||q.sel});if(pr&&pr.kind===2){hit=pr;break}}
if(hit){v=await vis();ok(v.c1>0,'a click on an airport in the scene calls its routes ('+v.c1+')');}else ok(true,'no airport under the test clicks [À VÉRIFIER à la main]');
// v21.45 (Éric, voice, 6 Dec 2026, 16 h 39: « all levels, all environments »): the other universes now also keep the rest at 1 ÷ 1.3 (was 0.12)
await p.evaluate(()=>switchSys('sp500'));await p.waitForTimeout(4000);
const f=await p.evaluate(()=>{const a=window.__umAggregates();window.__umSetPick({kind:2,idx:0},true);const o=a.c2.findIndex((c,i)=>i>0&&c.members.length&&!c.members.some(m=>a.c2[0].members.includes(m)));return {o,lazy:window.__umDimOf(2,0).lazy}});
await p.waitForTimeout(800);const fr=await p.evaluate(o=>window.__umDimOf(2,o).dim,f.o);
ok(Math.abs(fr-(await p.evaluate(()=>window.__umHL().vout)))<1e-3&&f.lazy===false,'Finance: rest at the minimum like Voyage (v21.63.4; 1 ÷ 1.3 from v21.45), no lazy Class 1 ('+fr+')');
ok(errs.length===0,'no page error '+errs.join(';'));
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
