// Browser test, v21.47 — five points of Éric (voice, 7 Dec 2026, 16 h 21 and 16 h 23, Toronto):
// 1-3. Sport: six single visible objects, no Class 2 subdivision: LNH, FIFA (Football · 13 ligues) and four placeholder sports
//      (cricket, baseball, basketball, rugby), each a visible object (body, one ring, name + [INCOMPLET]), placed at random in the galaxy.
// 4. Attribute panel: a ± switch beside the Gaussian curve sets whether the best (α) is the largest (+) or the smallest (−) value.
// 5. Colour-blind chart selector in the Colour window: the standard chart is the default; Okabe–Ito and Paul Tol can be chosen.
// Other universes unchanged. Usage: node hub-v2147.browser.test.cjs URL
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),rev=a=>a.slice().reverse();
const OI=['#D55E00','#E69F00','#009E73','#56B4E9','#CC79A7'],STD=['#ff5c5c','#ffb347','#5fd690','#4fa7ff','#b388ff'];
const PH=['Cricket','Basketball','Rugby']; /* v21.55: Baseball is a real sport (MLB); Cricket, Basketball, Rugby stay placeholders */
const uniSel=u=>'#um-universes [data-universe="'+u+'"]';
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
for(const uni of ['sport','finance','art','sante','travel']){
const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
await p.click(uniSel(uni));await p.waitForTimeout(7000);
const tag=uni+' '+vp.width+'px';
const r=await p.evaluate(()=>{const pr=window.__umProbe(),ph=window.__umSportPlaceholders?window.__umSportPlaceholders():null,sc=window.__umSportC2?window.__umSportC2():null;
 const doors=(pr.visible||[]).filter(x=>x.kind===1&&x.door);
 return {sys:pr.sys,ph,doors:doors.map(d=>d.name),n1:(pr.visible||[]).filter(x=>x.kind===1).length,c2:(pr.visible||[]).filter(x=>x.kind===2).map(x=>x.name),
  pal:window.__umPalette?window.__umPalette().id:null,sc}});
if(uni==='sport'){
 ok(r.sys==='sports',tag+' Sport floor on screen');
 /* v21.49 (Éric, 7 Dec 2026, 17 h 17 – 17 h 20, YB1 version 3): every object but the central one is a Class 2; LNH and FIFA are
    Class 2 doors; no Class 1 is drawn until the whole of the players is available. */
 const sp=r.sc?r.sc.sports:[];
 /* v21.54 (Éric, voice, 8 Dec 2026, 23 h 50): American football is its own sport; the NFL is a third visible Class 2 door. Up to v21.53: LNH and FIFA only. */
 ok(sp.length===4&&sp.some(d=>/LNH/.test(d.name))&&sp.some(d=>/FIFA/.test(d.name))&&sp.some(d=>/NFL/.test(d.name))&&sp.some(d=>/MLB/.test(d.name))&&sp.every(d=>d.door),tag+' LNH, FIFA, NFL and MLB are Class 2 doors ('+sp.map(d=>d.name+' → '+d.floor).join(' | ')+')');
 ok(r.n1===0&&r.doors.length===0,tag+' no Class 1 drawn on the Sport floor ('+r.n1+')');
 const ph=r.ph?r.ph.placeholders:[];
 ok(ph.length===3&&PH.every(n=>ph.some(x=>x.name===n)),tag+' three placeholder sports: '+ph.map(x=>x.name).join(', '));
 ok(ph.length===3&&ph.every(x=>x.inScene&&x.body&&x.ring),tag+' each placeholder is a visible object (in scene, body, ring)');
 ok(ph.length===3&&ph.every(x=>!x.door),tag+' placeholders are not doors (no dive, no subdivision)');
 ok(ph.length===3&&ph.every(x=>Math.abs(x.scale-4)<.01),tag+' placeholders drawn at the Sport door size (4 ×)');
 ok(new Set(ph.map(x=>x.pos.join())).size===3,tag+' three distinct positions');
 ok(same(r.c2.slice().sort(),['FIFA','LNH','MLB','NFL']),tag+' Class 2 in the galaxy: the sports only, the envelopes Sport and Sports off at the opening ('+r.c2.join(', ')+')'); /* v21.48 consolidated, Éric 7 Dec 20 h 01 */
 ok(await p.evaluate(()=>{const pr=window.__umProbe();return !!pr}) && await p.evaluate(()=>[...document.querySelectorAll('input[type=checkbox]')].some(c=>/Sport|secteurs|pays/.test((c.closest('label')||{}).textContent||''))),tag+' the envelopes stay reachable in Couches (nothing removed)');
 ok(sp.length===4&&r.sc.placeholders.length===3&&sp.concat(r.sc.placeholders).every(x=>Math.abs(x.r-0.4)<.001),tag+' the seven sports are of equal size (0,4)'); /* v21.55: 4 real + 3 placeholders */
}else{
 ok(!r.ph||r.ph.placeholders.length===0,tag+' no Sport placeholder here');
}
// 4. ± sense
ok(await p.evaluate(()=>!!document.getElementById('gPolL')&&!!document.getElementById('gPolR')&&document.getElementById('gPolL').textContent==='−'&&document.getElementById('gPolR').textContent==='+'),tag+' − and + buttons at the two ends of the Gaussian curve, + on the right');
for(const k of [1,4]){
 const a=await p.evaluate(k=>window.__umPolarity(k),k);
 ok(a.pol===1,tag+' attribute '+(k+1)+' opens in sense + (largest = α)');
 const c=await p.evaluate(k=>window.__umPolarity(k,-1),k);
 ok(c.pol===-1&&same(c.t1,rev(a.t1))&&same(c.t0,rev(a.t0)),tag+' attribute '+(k+1)+' sense − (smallest = α): zones mirrored');
 const d=await p.evaluate(k=>window.__umPolarity(k,1),k);
 ok(d.pol===1&&same(d.all,a.all),tag+' attribute '+(k+1)+' back to +: first reading restored');
}
if(vp.width>500){
 await p.evaluate(()=>{const e=document.querySelector('#rack .tile[data-k="4"]');if(e)e.click()});await p.waitForTimeout(500);
 await p.click('#gPolR');await p.waitForTimeout(700);
 ok(await p.evaluate(()=>window.__umPolarity(4).pol===-1&&document.getElementById('gPol').getAttribute('aria-pressed')==='true'),tag+' click on the + button: sense −, the smallest comes to the right');
 ok(await p.evaluate(()=>{const e=window.__umGaussEnds();return e&&e.lo>e.hi}),tag+' sense −: the curve is mirrored, the smallest value at the right end');
 await p.click('#gPolL');await p.waitForTimeout(700);
 ok(await p.evaluate(()=>window.__umPolarity(4).pol===1),tag+' second click: back to sense +');
 ok(await p.evaluate(()=>{const e=window.__umGaussEnds();return e&&e.lo<e.hi}),tag+' sense +: the largest value at the right end');
}
// 5. palette
ok(r.pal==='std',tag+' default palette = standard ('+r.pal+')');
await p.evaluate(()=>{const e=document.querySelector('#rack .tile[data-k="5"]');if(e)e.click()});await p.waitForTimeout(400);
ok(await p.evaluate(()=>!document.getElementById('gPalRow').hidden&&document.getElementById('gPal').options.length===3),tag+' Colour window: palette selector shown, three charts');
const po=await p.evaluate(()=>window.__umPalette('oi'));await p.waitForTimeout(300);
ok(po.id==='oi'&&same(po.col,OI),tag+' switch to Okabe–Ito');
const pt=await p.evaluate(()=>window.__umPalette('tol'));await p.waitForTimeout(300);
ok(pt.id==='tol'&&!same(pt.col,STD)&&!same(pt.col,OI),tag+' switch to Paul Tol');
const ps=await p.evaluate(()=>window.__umPalette('std'));
ok(ps.id==='std'&&same(ps.col,STD),tag+' back to the standard chart');
ok(errs.length===0,tag+' no page error '+errs.join(';'));
await ctx.close()}}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
