// Browser test, v21.61 — Cleveland Museum of Art floor under Art, beside Musique · Spotify and MoMA (Éric, voice, 10 Dec 2026, 11 h 15).
// Usage: node hub-v2161.browser.test.cjs URL   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const tag='cleveland '+vp.width+'px';
  await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
  const d=await p.evaluate(()=>{const s=LIB.find(x=>x.id==='cleveland');const D=s.data;const by=window.UM_FLOOR_BY||{};
    const an=D.t.find(o=>o.s==='AA - Andes');const art=LIB.find(x=>x.id==='art');
    return {n:D.t.length,n0:D.t.filter(o=>o.st[0]).length,n1:D.t.filter(o=>o.st[1]).length,an:an.st.map(v=>v.slice(0,3)),
      dept:D.c2.filter(c=>c.ty==='div').length,mem:D.t.every(o=>o.c2.length===1),
      artKids:(by.art&&by.art.children||[]).join(','),artC4:art.data.t.map(x=>x.floor).join(','),
      bcols:D.cols.filter(c=>/^b_/.test(c)).length,assign:D.assign.join(',')}});
  ok(d.n===195&&d.n0===192&&d.n1===194,tag+' 195 collections (192 / 194) '+[d.n,d.n0,d.n1]);
  ok(JSON.stringify(d.an)==='[[233,200,42.0601],[232,200,45.2586]]',tag+' AA - Andes as in the source '+JSON.stringify(d.an));
  ok(d.dept===20&&d.mem,tag+' Class 2 = 20 departments, one per collection');
  ok(d.artKids==='music,moma,cleveland',tag+' Art floor holds Musique, MoMA, Cleveland ('+d.artKids+')');
  ok(d.artC4==='music,moma,cleveland',tag+' Art Class 4 carries the three floors ('+d.artC4+')');
  ok(d.bcols===0&&d.assign==='objects,year,cited,objects,year,cited,objects,year,cited,km',tag+' no country column, geometry as built');
  for(const f of ['cleveland','moma','music']){await p.evaluate(h=>{location.hash=h},f);await p.waitForTimeout(f==='moma'?20000:6000);
    const pr=await p.evaluate(()=>({sys:window.__umProbe().sys,v1:window.__umProbe().visible.filter(x=>x.kind===1).length}));
    ok(pr.sys===f&&(f==='music'||pr.v1>0),tag+' '+f+' opens '+JSON.stringify(pr));}
  ok(errs.length===0,tag+' no page error '+errs.slice(0,2).join(' | '));
  await ctx.close();
}
await b.close();console.log(fails?('FAILED '+fails):'ALL OK');process.exit(fails?1:0)})();
