// Browser test, v22.22 — Finance daily series + C time frame (Éric, voice, 31 Dec 2026, 15 h 07 – 15 h 08). Claude, 31 Dec 2026.
// Needs the daily files in um/engine/data/fin-daily/ (to_hub.py on Grok's bench). Takes the first floor of the manifest, or argv[3].
// 1. Entering the floor loads its daily series in place of the two takes; the 10 analyses are offered in A (asel), C's file stays out of the menu.
// 2. C: the time-frame row is there; no frame = A's window; a year earlier, prior week / month / quarter and a custom frame give stats
//    with their dates; C is optional (no frame = as before). 3. While A plays, C moves (live). 4. A floor without daily files keeps 4 analyses.
// Usage: node um/seed/hub-v2222-finance.browser.test.cjs http://localhost:8080/um/ [floor]
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m,x)=>{console.log((c?'ok   ':'FAIL ')+m+(x!=null?' — '+x:''));if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL [floor]');process.exit(2)}
const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#/finance',{waitUntil:'load'});await p.waitForTimeout(3000);
const fid=process.argv[3]||await p.evaluate(()=>Object.keys(window.UM_FIN_DAILY_FILES||{})[0]||'');
ok(!!fid,'manifest lists at least one floor',fid);if(!fid){await b.close();process.exit(1)}
await p.evaluate(id=>switchSys(id),fid);await p.waitForFunction(id=>window.CURSYS===id&&LIB.find(x=>x.id===id).daily,fid,{timeout:30000}).catch(()=>{});await p.waitForTimeout(4000);
const r=await p.evaluate(id=>{const h=LIB.find(x=>x.id===id);return {cur:CURSYS,F:h.data.dates.length,daily:!!h.daily,asel:[...document.getElementById('asel').options].map(o=>o.value),inMenu:[...document.getElementById('sys').options].some(o=>o.value===id+'-c2025'),cf:!!(window.UM_CFRAMES||{})[id]}},fid);
ok(r.cur===fid&&r.daily&&r.F>2,'daily series loaded in place of the two takes',r.F+' sessions');
const base=['ytd','vol20','tv20','tv1','ret1','ret5','mom20','dd','lprice','lvol'];
ok(base.every(x=>r.asel.includes(x)),'A offers the 10 analyses',r.asel.filter(x=>base.includes(x)).length+'/10');
ok(!r.inMenu,'the C file is not a menu entry');
const lab=await p.evaluate(f=>{const o=document.querySelector('#sys option[value="'+f+'"]');return o?o.textContent:''},fid);ok(lab&&!/deux séances/.test(lab),'the floor menu no longer says two takes once the series is loaded',lab);
await p.evaluate(()=>{document.querySelector('.app').classList.remove('noL');document.querySelector('#rack .tile').click()});await p.waitForTimeout(500);
await p.click('#gModes [data-gmode="C"]');await p.waitForTimeout(500);
ok(await p.evaluate(()=>!!document.getElementById('gCfr')),'C shows the optional time-frame row');
let c=await p.evaluate(()=>window.__umCFrame());ok(c.frame===''&&c.ok,'no frame = A window',c.from+' → '+c.to);
for(const f of r.cf?['yr','w','m','q']:['w','m','q']){c=await p.evaluate(f=>window.__umCFrame(f),f);
  ok(c.ok&&c.cmp&&c.cmp.frame===f&&c.cmp.n>1&&/fenêtre/.test(await p.evaluate(()=>document.getElementById('gCmpSt').textContent)),'frame '+f,c.from+' → '+c.to+', n '+(c.cmp&&c.cmp.n))}
c=await p.evaluate(()=>{const T=window.__umCFrame();return window.__umCFrame('cust',T.first,T.lastSession)});ok(c.ok&&c.cmp&&c.cmp.n>1,'custom frame over every available session',c.from+' → '+c.to);
ok(await p.evaluate(()=>!!document.getElementById('gCf0')&&!!document.getElementById('gCf1')),'custom frame shows T₀′ and T₁′');
await p.evaluate(()=>window.__umCFrame('w'));await p.evaluate(()=>document.getElementById('play').click());await p.waitForTimeout(1200);
c=await p.evaluate(()=>{window.__umCFrame('w');return window.__umCFrame()});ok(c.cmp&&c.cmp.live,'C moves while A plays (cycloidal half-arch)',c.cmp&&c.cmp.prog);
await p.evaluate(()=>document.getElementById('play').click());
const two=await p.evaluate(()=>{const ids=Object.keys(window.UM_FIN_DAILY_FILES||{});const t=LIB.find(x=>x.market&&x.data&&x.data.dates.length===2&&!ids.includes(x.id));return t?t.id:null});
if(two){await p.evaluate(id=>switchSys(id),two);await p.waitForTimeout(5000);
  const n=await p.evaluate(()=>[...document.getElementById('asel').options].length);ok(n>=4,'a floor without daily files keeps its two takes ('+two+')',n+' options')}
ok(errs.length===0,'no page error',errs.slice(0,3).join(' | '));
console.log(fails?`${fails} FAIL`:'all ok');await b.close();process.exit(fails?1:0)})();
