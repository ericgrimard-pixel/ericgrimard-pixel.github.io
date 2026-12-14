// Browser test, v21.54 — Éric, voice, 9 Dec 2026, 11 h 36 – 11 h 37 (Toronto). Usage: node hub-v2154-dim.browser.test.cjs URL
// Observation mode: what is not related to the selection dims out; a selected Class 2 shows its volume and stays fully lit;
// dimming and volume come from ONE selection state (selLitC2 / selLit / selOn in engine.js); releasing removes both together.
// Every universe whose entry floor lists Class 2 rows in the right panel.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
for(const uni of ['finance','art','sante','sport','travel']){
 const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
 await p.click('#um-universes [data-universe="'+uni+'"]');await p.waitForTimeout(6500);
 const st=sel=>p.evaluate(sel=>{const ag=window.__umAggregates();const c2=[];
   for(let i=0;i<ag.c2.length;i++){const d=window.__umDimOf(2,i);if(d&&d.shown)c2.push({i,dim:d.dim,vol:window.__umVolShown(i),lit:window.__umSelLit(2,i)})}
   const mem=new Set();sel.forEach(a=>(ag.c2[a]?ag.c2[a].members:[]).forEach(m=>mem.add(m)));const c1in=[],c1out=[];
   for(let i=0;i<6000;i++){const d=window.__umDimOf(1,i);if(!d)break;if(!d.shown)continue;(mem.has(i)?c1in:c1out).push(d.dim)}
   return {c2,c1in,c1out,pick:window.__umSelObs().c2}},sel);
 const tag=uni+' 1280px';
 const rows=await p.evaluate(()=>[...document.querySelectorAll('#um-u-c2 .um-pick>button[data-c2]')].map(x=>+x.dataset.c2));
 if(!rows.length){ok(true,tag+' no Class 2 row at entry (nothing to select here)');ok(errs.length===0,tag+' no page error '+(errs[0]||''));await p.close();continue}
 const a=rows[0],c=rows.length>1?rows[1]:null;
 const same=(s,m)=>ok(s.c2.every(x=>x.vol===x.lit),tag+' '+m+': volume and lighting from the same state (every shown Class 2: volume ⇔ selected)');
 let s=await st([]);
 ok(s.c2.every(x=>!x.vol)&&s.c2.every(x=>x.dim===1),tag+' before any selection: no Class 2 volume, nothing dimmed');
 await p.evaluate(()=>window.__umV70&&window.__umV70.c2Open(true));await p.click('#um-u-c2 .um-pick>button[data-c2="'+a+'"]');await p.waitForTimeout(1500);
 s=await st([a]);const A=s.c2.find(x=>x.i===a),others=s.c2.filter(x=>x.i!==a);
 ok(!!A&&A.vol&&A.dim===1,tag+' the selected Class 2 shows its volume and is not dimmed ('+JSON.stringify(A)+')');
 ok(s.c1in.every(d=>d===1),tag+' its Class 1 members stay fully lit ('+s.c1in.length+')');
 ok(others.every(x=>!x.vol&&x.dim<1),tag+' every unrelated Class 2 is dimmed and has no volume ('+others.length+')');
 ok(s.c1out.every(d=>d<1),tag+' every unrelated Class 1 is dimmed ('+s.c1out.length+')');
 same(s,'one selected');
 const before=others.length?others[0].dim:(s.c1out.length?s.c1out[0]:null);
 await p.evaluate(()=>{window.__umRestI(1/1.25);window.__umRestI(1/1.25)});await p.waitForTimeout(800);
 s=await st([a]);const A2=s.c2.find(x=>x.i===a),o2=s.c2.filter(x=>x.i!==a);const after=o2.length?o2[0].dim:(s.c1out.length?s.c1out[0]:null);
 ok(A2&&A2.vol&&A2.dim===1&&(before==null||after<before),tag+' « Hors sélection − » dims the rest further ('+before+' → '+after+'); the selection keeps its volume, fully lit');
 await p.evaluate(()=>{window.__umRestI(1.25);window.__umRestI(1.25)});await p.waitForTimeout(300);
 if(c!=null){
  await p.evaluate(()=>window.__umV70&&window.__umV70.c2Open(true));await p.click('#um-u-c2 .um-pick>button[data-c2="'+c+'"]');await p.waitForTimeout(1500);
  s=await st([a,c]);const sa=s.c2.find(x=>x.i===a),sc=s.c2.find(x=>x.i===c);
  ok(sa&&sc&&sa.vol&&sc.vol&&sa.dim===1&&sc.dim===1,tag+' two Class 2 selected: both show their volume, both fully lit (not only the last observed)');
  same(s,'two selected');
  await p.evaluate(()=>window.__umV70&&window.__umV70.c2Open(true));await p.click('#um-u-c2 .um-pick>button[data-c2="'+c+'"]');await p.waitForTimeout(1200);
  s=await st([a]);const ra=s.c2.find(x=>x.i===a),rc=s.c2.find(x=>x.i===c);
  ok(ra&&ra.vol&&ra.dim===1&&rc&&!rc.vol&&rc.dim<1,tag+' the second released: it loses its volume and dims together; the first keeps both');
  same(s,'second released');
 }
 await p.evaluate(()=>window.__umV70&&window.__umV70.c2Open(true));await p.click('#um-u-c2 .um-pick>button[data-c2="'+a+'"]');await p.waitForTimeout(1500);
 s=await st([]);
 ok(s.pick.length===0&&s.c2.every(x=>!x.vol)&&s.c2.every(x=>x.dim===1)&&s.c1out.concat(s.c1in).every(d=>d===1),tag+' everything released: no volume left and nothing dimmed (both removed together)');
 ok(errs.length===0,tag+' no page error '+(errs[0]||''));
 await p.close()}
await b.close();
if(fails){console.log(fails+' checks failed');process.exit(1)}console.log('ALL OK')})();
