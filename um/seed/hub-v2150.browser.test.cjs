// Browser test, v21.50 — Éric, voice, 7 Dec 2026, 20 h 41 – 20 h 50 (Toronto).
// 1. A · B · C · D in the window that controls the Gaussian curve (Éric, 8 Dec 0 h 15: not on top of the attribute icons), under its
//    title row: A analysis, B benchmark, C comparative (placeholder), D discriminant (default); a click on the active one leaves it (none).
// 2. A click on a λ opens the attribute panel in B, on X, for that λ.
// 3. B on X, Y, Z sets the λ trap: what falls in the three bands is contained, absent from the system; the population is renormalized.
// 4. Each control object (α, Σ, Ω, λ) lists who entered and who exited between T₀ and T₁; the scene marks them while it is observed.
// 5. What was just clicked is on top of the right panel. Every universe. Claude, 7 Dec 2026. Usage: node hub-v2150.browser.test.cjs URL
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0,caughtAny=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
for(const uni of (vp.width>500?['finance','art','sante','sport','travel']:['sante'])){
const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
await p.click('#um-universes [data-universe="'+uni+'"]');await p.waitForTimeout(7000);
const tag=uni+' '+vp.width+'px';
// 1
const m=await p.evaluate(()=>{const g=document.getElementById('gModes'),L=document.getElementById('left');
  const W=document.querySelector('#left>.panel:last-child'),T=document.getElementById('gtitle'),R=document.getElementById('rack');
  return {there:!!g,first:!!(g&&W&&W.contains(g)&&g.nextElementSibling===T&&!(R&&R.parentNode.contains(g)&&R.parentNode!==W)),keys:g?[...g.querySelectorAll('[data-gmode]')].map(b=>b.dataset.gmode).join(''):'',mode:window.__umGMode().mode}});
ok(m.there&&m.first&&m.keys==='ABCD',tag+' A B C D in the Gaussian window, under its title row, not on the attribute icons ('+m.keys+')');
ok(m.mode==='D',tag+' default mode D · discriminant');
if(vp.width>500){
 await p.evaluate(()=>document.querySelector('.app').classList.remove('noL'));
 await p.evaluate(()=>document.querySelector('#rack .tile').click());await p.waitForTimeout(500); /* the modes are in the Gaussian window: open it */
 await p.click('#gModes [data-gmode="C"]');await p.waitForTimeout(400);
 ok(await p.evaluate(()=>window.__umGMode().mode==='C'&&document.querySelector('.app').classList.contains('gOpen')&&/INCOMPLET/.test(document.getElementById('gModeBox').textContent)),tag+' C opens the comparative window ([INCOMPLET] beyond the analysis list)');
 const cl=await p.evaluate(()=>{const a=[...document.getElementById('asel').options].map(o=>o.value),g=document.getElementById('gCmp');return {same:!!g&&JSON.stringify([...g.options].slice(1).map(o=>o.value))===JSON.stringify(a),pick:a.find(v=>v!==document.getElementById('asel').value)||a[0]}});
 ok(cl.same,tag+' C offers the same analysis list as A');
 await p.selectOption('#gCmp',cl.pick);await p.waitForTimeout(500);
 const cs=await p.evaluate(()=>({c:window.__umCmp(),txt:document.getElementById('gModeBox').textContent}));
 ok(cs.c.id===cl.pick&&/médiane|Aucune valeur/.test(cs.txt),tag+' choosing a C analysis compares it ('+cs.c.stats.replace(/<[^>]+>/g,'').slice(0,140)+')');
 await p.click('#gModes [data-gmode="A"]');await p.waitForTimeout(400);
 ok(await p.evaluate(()=>window.__umGMode().mode==='A'&&document.activeElement&&document.activeElement.id==='asel'),tag+' A opens the analysis choice (focus on Analyse)');
 await p.keyboard.press('Escape');
 await p.click('#gModes [data-gmode="D"]');await p.waitForTimeout(300);
 await p.click('#gModes [data-gmode="D"]');await p.waitForTimeout(300);
 ok(await p.evaluate(()=>window.__umGMode().mode===null&&/Aucun mode/.test(document.getElementById('gModeBox').textContent)&&![...document.querySelectorAll('#gModes [data-gmode]')].some(b=>b.getAttribute('aria-pressed')==='true')),tag+' a click on the active mode leaves it: none');
 await p.click('#gModes [data-gmode="D"]');await p.waitForTimeout(300);
 ok(await p.evaluate(()=>window.__umGMode().mode==='D'),tag+' and back to D');
}
// 2
await p.evaluate(()=>{document.querySelector('.app').classList.add('noL');window.__umAct({clicks:1,ref:{kind:3,idx:3},toggle:true})});await p.waitForTimeout(1500);
const l=await p.evaluate(()=>({g:window.__umGMode(),noL:document.querySelector('.app').classList.contains('noL'),open:document.querySelector('.app').classList.contains('gOpen'),box:document.getElementById('gModeBox').textContent}));
ok(l.g.mode==='B'&&l.g.open===0&&l.g.trapZ===3&&!l.noL&&l.open,tag+' a click on λ⁺ opens the attribute panel in B on X for λ⁺');
ok(/placeholder|INCOMPLET/.test(l.box),tag+' an unset λ says it is a placeholder');
// 3
const before=await p.evaluate(()=>window.__umTrap());
const after=await p.evaluate(()=>{const c=window.__umTrap().cut;for(let k=0;k<3;k++)window.__umTrap(3,k,c[k][0],c[k][3]);return window.__umTrap()});
const pop=await p.evaluate(()=>window.__umC3Pop(3,1));
ok(after[3].on,tag+' B on X, Y, Z sets the λ⁺ trap');
ok(after.n1[1]===before.n1[1]-after[3].caught[1]&&after.n1[0]===before.n1[0]-after[3].caught[0],tag+' caught objects leave the system ('+before.n1.join('/')+' → '+after.n1.join('/')+', caught '+after[3].caught.join('/')+')');
ok(pop.members.length===after[3].listed[1]&&pop.members.length<=after[3].caught[1],tag+' λ⁺ population = what it caught at T₁ ('+pop.members.length+' listed of '+after[3].caught[1]+'; the objects outside Z0 are not listed, as in every container)');
if(after[3].caught[1]>0){caughtAny++;
 ok(after.pool[0]<before.pool[0],tag+' the pools are renormalized without them ('+before.pool[0]+' → '+after.pool[0]+')');
 const a4=await p.evaluate(()=>window.__umC3Pop(4,1).members.map(m=>m.idx)),tr=new Set(pop.members.map(m=>m.idx));
 ok(a4.every(i=>!tr.has(i)),tag+' nothing caught is counted in α too');}
// 4
for(const z of [4,2,0,3]){
 const mv=await p.evaluate(z=>{const a=new Set(window.__umC3Pop(z,0).members.map(m=>m.idx)),b=new Set(window.__umC3Pop(z,1).members.map(m=>m.idx)),m=window.__umC3Move(z);
   return {ok:m.entered.every(i=>b.has(i)&&!a.has(i))&&m.exited.every(i=>a.has(i)&&!b.has(i)),n:[m.entered.length,m.exited.length],want:[[...b].filter(i=>!a.has(i)).length,[...a].filter(i=>!b.has(i)).length]}},z);
 ok(mv.ok&&mv.n[0]===mv.want[0]&&mv.n[1]===mv.want[1],tag+' control '+['Ω','λ⁻','Σ','λ⁺','α'][z]+': entered '+mv.n[0]+', exited '+mv.n[1]);
}
await p.evaluate(()=>window.__umAct({clicks:1,ref:{kind:3,idx:4},toggle:true}));await p.waitForTimeout(1500);
const rp=await p.evaluate(()=>{const box=document.getElementById('um-c3pop'),r=document.getElementById('um-u-c2'),m=window.__umC3Move(4);
  return {box:!!box,first:!!(box&&r&&box===r.querySelector('.um-u-nest')),txt:box?box.textContent:'',out:box?box.querySelectorAll('[data-out]').length:-1,ex:m.exited.length,scene:m.scene.length,want:m.entered.length+m.exited.length}});
ok(rp.box&&rp.first,tag+' α: its list is on top of the right panel');
ok(/↘ \d+ entrés · ↗ \d+ sortis/.test(rp.txt)&&rp.out===rp.ex,tag+' α: entered and exited listed ('+rp.out+' exited buttons)');
ok(rp.scene===rp.want,tag+' α observed: the scene marks '+rp.scene+' moving objects');
// clear
const cl=await p.evaluate(()=>{window.__umTrap(3,null);return window.__umTrap()});
ok(!cl[3].on&&cl.n1[1]===before.n1[1],tag+' clearing the trap brings the population back');
ok(errs.length===0,tag+' no page error '+errs.join(';'));
await ctx.close()}}
ok(caughtAny>0,'a trap caught objects in at least one universe ('+caughtAny+')');
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
