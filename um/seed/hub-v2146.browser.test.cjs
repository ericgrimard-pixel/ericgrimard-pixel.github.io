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
 ok(r.sys==='sports',tag+' Sport floor on screen');
 ok(r.doors.length===2&&r.doors.some(d=>/LNH/.test(d.name))&&r.doors.some(d=>/Football/.test(d.name)),tag+' both options there ('+r.doors.map(d=>d.name).join(' | ')+')');
 ok(r.doors.every(d=>Math.abs(d.k-4)<.01),tag+' each drawn 4 × ('+r.doors.map(d=>d.k.toFixed(3)).join(', ')+')');
 ok(r.doors.every(d=>d.r===0.1),tag+' canon R unchanged (0.1)');
 ok(r.tags&&r.tags.length===2&&r.tags.every(t=>t.shown)&&r.tags[0].col!==r.tags[1].col,tag+' two name tags shown, two colours ('+(r.tags||[]).map(t=>t.name+' '+t.col).join(' | ')+')');
}else{
 ok(!r.tags||r.tags.length===0,tag+' no Sport tag here');
 ok(r.all1.every(k=>Math.abs(k-1)<.01),tag+' Class 1 sizes unchanged ('+r.all1.length+' checked)');
}
ok(errs.length===0,tag+' no page error '+errs.join(';'));
await ctx.close()}}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
