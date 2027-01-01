// Browser test — the floor Finance opens on carries the ten Yahoo analyses (Éric, voice, 1 Jan 2027, 11 h 53). Claude.
// Usage: node um/seed/hub-world-ten.browser.test.cjs http://localhost:8080/um/ [screenshot folder]
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m,x)=>{console.log((c?'ok   ':'FAIL ')+m+(x!=null?' — '+x:''));if(!c)fails++};
const U=process.argv[2],dir=process.argv[3];const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U+'#/finance',{waitUntil:'load'});await p.waitForTimeout(6000);
const opts=()=>p.evaluate(()=>[...document.getElementById('asel').options].map(o=>o.value));
const base=['ytd','vol20','tv20','tv1','ret1','ret5','mom20','dd','lprice','lvol'];let o=await opts();
ok(await p.evaluate(()=>CURSYS)==='world','Finance opens on its top floor');
ok(base.every(x=>o.includes(x)),'A offers the 10 analyses at the top',base.filter(x=>o.includes(x)).length+'/10');
let w=await p.evaluate(()=>__umWorldTen());ok(w.floors===w.of,'every floor object carries them',w.floors+'/'+w.of);ok(w.cf,"C's series loaded");
if(dir)await p.screenshot({path:dir+'/top.png'});
await p.evaluate(()=>{document.querySelector('.app').classList.remove('noL');document.querySelector('#rack .tile').click()});await p.waitForTimeout(500);
const k=await p.evaluate(()=>document.getElementById('asel').value);ok(k==='ytd','X opens on the return since January',k);
for(const a of base){await p.selectOption('#asel',a);await p.waitForTimeout(150);ok(await p.evaluate(a=>document.getElementById('asel').value===a,a),'assign '+a+' to X')}
await p.selectOption('#asel','vol20');await p.waitForTimeout(400);if(dir)await p.screenshot({path:dir+'/top-A.png'});
await p.click('#gModes [data-gmode="C"]');await p.waitForTimeout(500);
for(const f of ['yr','w','m','q']){const c=await p.evaluate(f=>window.__umCFrame(f),f);ok(c.ok&&c.cmp&&c.cmp.frame===f&&c.cmp.n>180,'C frame '+f,c.from+' → '+c.to+', n '+(c.cmp&&c.cmp.n)+', median '+(c.cmp&&c.cmp.median.toFixed(4)))}
if(dir)await p.screenshot({path:dir+'/top-C.png'});
/* bloom to the titles */
const max=await p.evaluate(()=>{UM_BLOOM_ATTACH();window.UM_BLOOM=UM_BLOOM_MAX;switchSys('world');return UM_BLOOM_MAX});await p.waitForTimeout(6000);
w=await p.evaluate(()=>__umWorldTen());o=await opts();ok(w.titles>4700&&base.every(x=>o.includes(x)),'bloom to the titles (step '+max+') keeps the ten',w.titles+'/'+w.allTitles);
if(dir)await p.screenshot({path:dir+'/top-titles.png'});await p.evaluate(()=>{window.UM_BLOOM=0;switchSys('world')});
/* floors whose series stopped on 4 Nov now run to the end of December */
for(const id of ['sp500y','djia','cty-na-united-states','sec-na-united-states-technology','sp500','ftse100','n225','lq45']){await p.evaluate(id=>switchSys(id),id);
  await p.waitForFunction(id=>CURSYS===id&&!document.body.classList.contains('um-fin-loading'),id,{timeout:30000}).catch(()=>{});await p.waitForTimeout(1500);
  const r=await p.evaluate(id=>{const h=LIB.find(x=>x.id===id);return {n:h.data.dates.length,z:h.data.dates.at(-1),t:h.data.t.length,c:!!UM_CFRAMES[id]}},id);o=await opts();
  ok(r.z>='2026-12-30'&&r.c&&base.every(x=>o.includes(x)),id,r.n+' sessions to '+r.z+', '+r.t+' titles, 2025 '+r.c)}
await p.evaluate(()=>switchSys('ndx100'));await p.waitForTimeout(1500);console.log('note ndx100 ends',await p.evaluate(()=>LIB.find(x=>x.id==='ndx100').data.dates.at(-1)));
ok(!errs.length,'no page error',errs.slice(0,3).join(' | '));console.log(fails?fails+' FAIL':'all ok');await b.close();process.exit(fails?1:0)})();
