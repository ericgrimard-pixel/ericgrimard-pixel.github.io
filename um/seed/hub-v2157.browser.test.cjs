// Browser test, v21.57 — Santé · Countries floor, built like MLB: 191 countries (Class 1), two takes 1990 → 2024,
// three different analyses on X / Y / Z (under-5 mortality, life expectancy, obesity), Class 2 = the datasets' columns
// (zone, UN sub-region). Éric, voice, 9 Dec 2026, 21 h 51 (Toronto). Claude, 9 Dec 2026.
// Usage: node hub-v2157.browser.test.cjs URL [shot.png]   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
const SHOT=process.argv[3]||'';
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const tag='sante-pays '+vp.width+'px';
  await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
  await p.click('#um-universes [data-universe="sante"]');await p.waitForTimeout(4000);
  const kids=await p.evaluate(()=>{const f=(window.FLOORS||[]).find?null:null;return (typeof LIB!=='undefined')&&LIB.some(s=>s.id==='sante-pays')});
  ok(kids,tag+' sante-pays is in the library');
  await p.evaluate(()=>{location.hash='sante-pays'});await p.waitForTimeout(6000);
  const pr=await p.evaluate(()=>window.__umProbe().sys);ok(pr==='sante-pays',tag+' floor '+pr);
  const a=await p.evaluate(()=>{const a=window.__umAggregates();return {c1:a.c1,c2:a.c2.length,ty:[...new Set(a.c2.map(x=>x.ty))]}});
  ok(a.c1===191,tag+' 191 countries in Class 1 ('+a.c1+')');
  ok(a.c2===28,tag+' 28 Class 2 = 6 zones + 22 UN sub-regions ('+a.c2+', types '+a.ty.join(',')+')');
  const d=await p.evaluate(()=>{const s=LIB.find(x=>x.id==='sante-pays');const t=s.data.t;
    const off=t.filter(o=>!(o.st[1][0]===o.st[1][1]&&o.st[1][1]===o.st[1][2])).length;
    return {off,n:t.length,assign:s.data.assign.slice(0,3).join(',')}});
  ok(d.assign==='u5mr,le,obes',tag+' X, Y, Z = three different analyses ('+d.assign+')');
  ok(d.off===d.n,tag+' no country on the diagonal X = Y = Z ('+d.off+'/'+d.n+')');
  const vis=await p.evaluate(()=>window.__umProbe().visible.filter(x=>x.kind===1).length);
  ok(vis>0,tag+' countries drawn in the scene ('+vis+')');
  const c2v=await p.evaluate(()=>({v:window.__umProbe().visible.filter(x=>x.kind===2).length,l:document.querySelectorAll('#um-u-c2 [data-c2]').length}));
  ok(c2v.v===28&&c2v.l===28,tag+' the 28 Class 2 are in the scene and in the right panel ('+c2v.v+' / '+c2v.l+')');
  const inc=await p.evaluate(()=>{const s=LIB.find(x=>x.id==='sante-pays');const k=s.data.cols.indexOf('gdppc');const c=s.data.t.find(o=>o.id==='CAN');return k>=0&&c?[c.st[0][k],c.st[1][k]]:null});
  ok(inc&&inc[0]>20000&&inc[1]>50000,tag+' income line present (Canada GDP per capita '+JSON.stringify(inc)+')');
  const ex=await p.evaluate(()=>{const s=LIB.find(x=>x.id==='sante-pays');const c=s.data.t.find(o=>o.id==='CAN');return ['gdp','ghg_pc','co2_pc','energy_pc','univ'].map(k=>c.st[1][s.data.cols.indexOf(k)])});
  ok(ex.every(v=>v>0),tag+' common denominators present for Canada '+JSON.stringify(ex));
  if(SHOT)await p.screenshot({path:SHOT.replace('.png','-'+vp.width+'.png')});
  // transversality: the country columns reach every column floor whose Class 1 is a country (Santé · Villes)
  const tv=await p.evaluate(()=>{const s=LIB.find(x=>x.id==='sante-villes');if(!s)return null;const k=s.data.cols.indexOf('x_le');const a=s.data.t.find(o=>o.id==='AGO');
    return {k,n:s.data.cols.length,tr:s.transversal,ago:a&&a.st[1]?a.st[1][k]:null,assign:s.data.assign.join(',')}});
  ok(tv&&tv.k>0&&tv.ago>50&&/sante-pays/.test((tv.tr||[]).join(' ')),tag+' Villes carries the country columns ('+JSON.stringify(tv)+')');
  ok(tv&&tv.assign==='pop,pop,pop,pop,pop,pop,pop,pop,pop,km',tag+' Villes geometry unchanged (assign '+(tv&&tv.assign)+')');
  await p.evaluate(()=>{location.hash='sante-villes'});await p.waitForTimeout(6000);
  const vv=await p.evaluate(()=>({sys:window.__umProbe().sys,v1:window.__umProbe().visible.filter(x=>x.kind===1).length}));
  ok(vv.sys==='sante-villes'&&vv.v1>0,tag+' Villes still opens and draws ('+JSON.stringify(vv)+')');
  ok(errs.length===0,tag+' no page error '+errs.slice(0,2).join(' | '));
  await ctx.close();
}
await b.close();console.log(fails?('FAILED '+fails):'ALL OK');process.exit(fails?1:0)})();
