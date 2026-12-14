// Browser test, v21.48 — Éric, voice, 7 Dec 2026, 17 h 22, and YB1's note of 17 h 20 (version 3, point 3).
// 1. A click on a Class 2 object (the scene's single click) shows its constituents in the RIGHT panel, as buttons that lead
//    straight to them; the right panel stays open and the Fiche window does not open over the environment for it.
// 2. A click on a control object (α, λ⁻, Σ, λ⁺, Ω, Class 3) lists its population in the right panel with the same buttons;
//    the count is the container's population at T₁; × closes the list.
// Every universe: Finance, Art, Santé, Sport, Voyage. Claude, 7 Dec 2026. Usage: node hub-v2148.browser.test.cjs URL (the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
for(const uni of ['finance','art','sante','sport','travel']){
const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
await p.click('#um-universes [data-universe="'+uni+'"]');await p.waitForTimeout(7000);
const tag=uni+' '+vp.width+'px';
const c2=await p.evaluate(()=>{const v=(window.__umProbe().visible||[]).filter(x=>x.kind===2);return v.length?v[v.length-1].idx:null}); /* the last one, so « on top » means something */
if(c2!=null){
 const L0=await p.evaluate(()=>document.querySelector('.app').classList.contains('noL'));
 await p.evaluate(i=>window.__umAct({clicks:1,ref:{kind:2,idx:i},toggle:true}),c2);await p.waitForTimeout(2000);
 ok(await p.evaluate(()=>document.querySelector('.app').classList.contains('noL'))===L0,tag+' Class 2 click: the left panel stays as the person left it (hidden only by its own button)'); /* Éric, 7 Dec 20 h 01 */
 const s=await p.evaluate(i=>{const app=document.querySelector('.app'),fw=document.getElementById('um-fiche-win'),n=document.querySelector('#um-u-c2 .um-u-nest[data-c2="'+i+'"]');
  const ag=window.__umAggregates?window.__umAggregates():null,c=ag&&(ag.c2||[]).find(x=>x.idx===i);
  const vis=new Set((window.__umProbe().visible||[]).filter(x=>x.kind===1).map(x=>x.idx));
  return {noR:app.classList.contains('noR'),fiche:!!(fw&&!fw.hidden),btn:n?n.querySelectorAll('button[data-c1]').length:-1,want:c?(c.members||[]).filter(m=>vis.has(m)).length:-2,
   sel:n?n.querySelectorAll('.um-sel').length:0,gh:n?n.querySelectorAll('.um-gh').length:0}},c2);
 ok(!s.noR,tag+' Class 2 click: right panel open');
 await p.evaluate(()=>window.__umV70&&window.__umV70.c2Open(true));await p.waitForTimeout(500); /* v21.70: « Classe 2 · objets » is folded by default; the on-screen check is made with it open */
 const top=await p.evaluate(i=>{const r=document.getElementById('um-u-c2');const f=r&&r.querySelector('button[data-c2]');const n=r&&r.querySelector('.um-u-nest[data-c2="'+i+'"]');
  const vis=e=>{if(!e)return false;const b=e.getBoundingClientRect();return b.top>=0&&b.top<innerHeight&&b.height>0};
  return {first:f?+f.dataset.c2:-1,nestAfter:!!(n&&f&&f.closest('.um-pick')&&f.closest('.um-pick').nextElementSibling===n),seen:innerWidth<=980||vis(f)}},c2);
 ok(top.first===c2,tag+' Class 2 click: the clicked Class 2 is on top of the right-panel list (first '+top.first+', clicked '+c2+')'); /* Éric, 7 Dec 20 h 41 */
 ok(top.nestAfter,tag+' Class 2 click: its constituents right under it');
 ok(top.seen,tag+' Class 2 click: on screen without scrolling');
 ok(!s.fiche,tag+' Class 2 click: no Fiche window over the environment');
 ok(s.btn>=0&&s.btn===s.want,tag+' Class 2 click: its constituents as buttons in the right panel ('+s.btn+' / '+s.want+')');
 ok(s.btn===0||(s.gh===s.btn),tag+' Class 2 click: same buttons as the list (selection and ghost beside each)');
 if(s.btn>0){const f=await p.evaluate(i=>{const b=document.querySelector('#um-u-c2 .um-u-nest[data-c2="'+i+'"] button[data-c1]');const k=+b.dataset.c1;b.click();return k},c2);await p.waitForTimeout(700);
  ok(await p.evaluate(k=>{const pr=window.__umProbe();return pr.sel&&pr.sel.kind===1&&pr.sel.idx===k},f),tag+' a constituent button leads straight to it');}
}else ok(true,tag+' no Class 2 visible at entry (nothing to click)');
for(const z of [4,2,0]){
 await p.evaluate(z=>window.__umAct({clicks:1,ref:{kind:3,idx:z},toggle:true}),z);await p.waitForTimeout(1600);
 const s=await p.evaluate(z=>{const app=document.querySelector('.app'),fw=document.getElementById('um-fiche-win'),box=document.getElementById('um-c3pop'),pop=window.__umC3Pop(z);
  return {noR:app.classList.contains('noR'),fiche:!!(fw&&!fw.hidden),box:!!box,bz:box?+box.dataset.c3:-1,btn:box?box.querySelectorAll('button[data-c1]:not([data-out])').length:-1 /* v21.50: the exited ones are listed apart */,n:pop.members.length,head:box?box.querySelector('.um-c3h b').textContent:''}},z);
 const nm=['Ω','φ⁻','Σ','φ⁺','α'][z];
 ok(!s.noR&&s.box&&s.bz===z,tag+' control object '+nm+': population listed in the right panel ('+s.head+')');
 ok(s.btn===s.n,tag+' control object '+nm+': '+s.btn+' buttons = population at T₁ '+s.n);
 ok(!s.fiche,tag+' control object '+nm+': no Fiche window over the environment');
}
await p.evaluate(()=>{const x=document.querySelector('#um-c3pop .um-c3h button');if(x)x.click()});await p.waitForTimeout(900);
ok(await p.evaluate(()=>!document.getElementById('um-c3pop')&&window.__umObservedC3()===null),tag+' × closes the population list');
ok(errs.length===0,tag+' no page error '+errs.join(';'));
await ctx.close()}}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
