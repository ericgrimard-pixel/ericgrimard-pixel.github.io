// Browser test, v21.40 — Voyage passenger-miles per day (Class 1, Class 2 weighted) and one switch per object in the panels.
// Claude, 4 Dec 2026. Usage: node travel-pmiles-panels.browser.test.cjs URL   (URL = the /um/ page, e.g. http://localhost:8765/um/)
const {chromium}=require('playwright');
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
for(const fl of ['travel-us-fares','travel-us','travel-us-fares-cities','finance','health']){
const p=await b.newPage({viewport:{width:1500,height:950}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+(fl==='finance'?'#sp500':'#'+fl),{waitUntil:'load'});await p.waitForTimeout(6500);
const r=await p.evaluate(()=>{
 const opts=[...document.querySelectorAll('select option')].map(o=>o.textContent);
 const lay=[...document.querySelectorAll('#layers label')].filter(l=>l.offsetParent).map(l=>l.textContent.trim());
 const agg=[...document.querySelectorAll('input[data-agg]')].map(i=>i.dataset.agg+':'+i.getAttribute('aria-checked'));
 const ly={};document.querySelectorAll('#layers input[id^=ly-]').forEach(i=>ly[i.id]=i.checked);
 return {pm:opts.filter(t=>/Passenger-miles/.test(t)).length,lay,agg,ly,sys:document.getElementById('sys').value}});
console.log('==',fl,r.sys,JSON.stringify(r.agg));console.log('   couches visible:',r.lay.slice(0,6).join(' | '));
ok(errs.length===0,fl+' no page error '+errs.join(';'));
if(fl.startsWith('travel')) ok(r.pm>0,fl+' passenger-miles offered in the analysis lists ('+r.pm+')');
ok(!r.lay.some(t=>/^Classe (1|2|4) ·/.test(t)&&!/microcosme|vecteurs|fantôme de trajectoire|diagonale|conteneurs/.test(t)),fl+' no Classe 1/2/4 switch left in Couches');
// agg row state equals layer
for(const a of r.agg){const [k,v]=a.split(/:(?=[^:]*$)/);const l=k==='1'?'ly-c1':k==='4'?'ly-c4':k.startsWith('2ty:')?'ly-'+k.slice(4):null;if(l&&l in r.ly&&!r.ly[l])ok(v==='false',fl+' '+k+' shows masked when its layer is off')}
if(fl==='travel-us-fares'){
 // click "state" row: was off -> on + layer on
 await p.evaluate(()=>document.querySelector('input[data-agg="2ty:state"]').click());await p.waitForTimeout(900);
 let s=await p.evaluate(()=>({a:document.querySelector('input[data-agg="2ty:state"]').getAttribute('aria-checked'),l:document.getElementById('ly-state').checked}));
 ok(s.a==='true'&&s.l,'state: one click -> visible and layer on '+JSON.stringify(s));
 await p.evaluate(()=>document.querySelector('input[data-agg="2ty:state"]').click());await p.waitForTimeout(900);
 s=await p.evaluate(()=>({a:document.querySelector('input[data-agg="2ty:state"]').getAttribute('aria-checked'),l:document.getElementById('ly-state').checked}));
 ok(s.a==='mixed'&&s.l,'state: second click -> ghost, layer on '+JSON.stringify(s));
 await p.evaluate(()=>document.querySelector('input[data-agg="2ty:state"]').click());await p.waitForTimeout(900);
 s=await p.evaluate(()=>({a:document.querySelector('input[data-agg="2ty:state"]').getAttribute('aria-checked'),l:document.getElementById('ly-state').checked}));
 ok(s.a==='false'&&!s.l,'state: third click -> masked, layer off '+JSON.stringify(s));
 // class 1 hide / show
 await p.evaluate(()=>document.querySelector('input[data-agg="1"]').click());await p.waitForTimeout(500);
 await p.evaluate(()=>document.querySelector('input[data-agg="1"]').click());await p.waitForTimeout(900);
 s=await p.evaluate(()=>({a:document.querySelector('input[data-agg="1"]').getAttribute('aria-checked'),l:document.getElementById('ly-c1').checked}));
 ok(s.a==='false'&&!s.l,'Classe 1 masked -> layer off '+JSON.stringify(s));
 await p.evaluate(()=>document.querySelector('input[data-agg="1"]').click());await p.waitForTimeout(900);
 s=await p.evaluate(()=>({a:document.querySelector('input[data-agg="1"]').getAttribute('aria-checked'),l:document.getElementById('ly-c1').checked}));
 ok(s.a==='true'&&s.l,'Classe 1 back visible -> layer on '+JSON.stringify(s));
 ok(errs.length===0,'no page error after clicks '+errs.join(';'));

 await p.evaluate(()=>{const s=document.getElementById('asel');s.value='pmiles';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(1200);
 await p.evaluate(()=>window.__umV70&&window.__umV70.c2Open(true));await p.locator('#um-u-c2 button:has-text("Northeast")').first().click();await p.waitForTimeout(1500);
 const fi=await p.evaluate(()=>{let t='';document.querySelectorAll('h2').forEach(h=>{if(/Ratio pondéré/.test(h.textContent))t+=h.nextElementSibling.innerText});return t});
 const fz=fi.replace(/[\s\u00a0\u202f]/g,'');ok(/Passenger-milesperday[^0-9]*377529655317933428/.test(fz),'Northeast fiche: weighted passenger-miles 377 529 655 -> 317 933 428');
}
await p.close()}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
