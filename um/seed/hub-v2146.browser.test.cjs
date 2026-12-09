// Browser test, v21.46 — Sport: the two options (LNH and Football · 13 ligues, « FIFA ») are clearly visible and told apart in the galaxy.
// On the Sport floor each Class 1 door is drawn 4 × (the central Class 4 size) and carries its own name tag in its own colour; canon R
// unchanged; other universes unchanged. Claude, 6 Dec 2026. Usage: node hub-v2146.browser.test.cjs URL   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
for(const uni of ['sport','finance','art','sante','travel']){
const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
await p.click('#um-universes [data-universe="'+uni+'"]');await p.waitForTimeout(7000);
const r=await p.evaluate(()=>{const pr=window.__umProbe(),tags=window.__umSportTags?window.__umSportTags():null,c1=window.__umVol.c1;
 const doors=(pr.visible||[]).filter(x=>x.kind===1&&x.door);return {sys:pr.sys,tags,doors:doors.map(d=>({name:d.name,r:d.r,k:window.__umObjScale(1,d.idx)/c1})),
 all1:(pr.visible||[]).filter(x=>x.kind===1).slice(0,50).map(d=>window.__umObjScale(1,d.idx)/c1)}});
const tag=uni+' '+vp.width+'px';
if(uni==='sport'){
 /* v21.49 (Éric, 7 Dec 2026, 17 h 17 – 17 h 20, YB1 version 3): the LNH and FIFA are Class 2 objects on the Sport floor, doors to their
    floor, drawn at the Sport objects' size (0,4); the v21.46 checks on Class 1 doors are read on these Class 2. */
 const sc=await p.evaluate(()=>window.__umSportC2?window.__umSportC2():null);
 const sp=sc?sc.sports:[];
 ok(r.sys==='sports',tag+' Sport floor on screen');
 /* v21.54: the NFL is a third visible sport door (Éric, voice, 8 Dec 2026, 23 h 50). */
 /* v21.55: the MLB is a fourth visible sport door (Éric, voice, 8 Dec 2026, 23 h 44). */
 ok(sp.length===4&&sp.some(d=>/LNH/.test(d.name))&&sp.some(d=>/FIFA/.test(d.name))&&sp.some(d=>/NFL/.test(d.name))&&sp.some(d=>/MLB/.test(d.name))&&sp.every(d=>d.shown&&d.door),tag+' LNH, FIFA, NFL and MLB there, as Class 2 doors ('+sp.map(d=>d.name+' → '+d.floor).join(' | ')+')');
 ok(sp.every(d=>Math.abs(d.r-0.4)<.001),tag+' each drawn at the Sport size 0,4 ('+sp.map(d=>d.r).join(', ')+')');
 ok(r.doors.length===0,tag+' no Class 1 door drawn on the Sport floor');
 ok(r.tags&&r.tags.length===4&&r.tags.every(t=>t.shown)&&new Set(r.tags.map(t=>t.col)).size===4,tag+' four name tags shown, four colours ('+(r.tags||[]).map(t=>t.name+' '+t.col).join(' | ')+')');
}else{
 ok(!r.tags||r.tags.length===0,tag+' no Sport tag here');
 ok(r.all1.every(k=>Math.abs(k-1)<.01),tag+' Class 1 sizes unchanged ('+r.all1.length+' checked)');
}
ok(errs.length===0,tag+' no page error '+errs.join(';'));
await ctx.close()}}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
