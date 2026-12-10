// Browser test, v21.59 — birth-country lines (country columns + wages, value of 2024) on every floor whose Class 2 has a
// country column (MLB birthCountry). Fiche lines only, never on an axis. Éric, voice, 9 Dec 2026, 21 h 55 (transversality).
// Usage: node hub-v2159.browser.test.cjs URL   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const tag='birth '+vp.width+'px';
  await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
  const d=await p.evaluate(()=>{const s=LIB.find(x=>x.id==='mlb');const D=s.data;const kl=D.cols.indexOf('b_le'),kw=D.cols.indexOf('b_wage_ppp');
    const nm=i=>D.c2[i].name;const ctyOf=o=>(o.c2||[]).map(nm).find((n,j)=>D.c2[o.c2[j]].ty==='cty');
    const dr=D.t.find(o=>ctyOf(o)==='D.R.'),pr=D.t.find(o=>ctyOf(o)==='P.R.'),us=D.t.find(o=>ctyOf(o)==='USA');
    const T=window.UM_COUNTRY.t,W=window.UM_COUNTRY_WAGES.t,ci=window.UM_COUNTRY.cols.indexOf('le');
    return {kl,kw,n:D.cols.length,lines:D.lines.length,st:D.t.every(o=>o.st.every(v=>!v||v.length===D.cols.length)),
      dr:dr.st.filter(Boolean).map(v=>v[kl]),drRef:T.DOM[1][ci],us:us.st.filter(Boolean).map(v=>v[kw]),usRef:W.USA[1][0],
      pr:pr.st.filter(Boolean).map(v=>v[kl]),assign:D.assign.join(','),tr:(s.transversal||[]).join(' | ')}});
  ok(d.kl>0&&d.kw>0&&d.n===d.lines,tag+' birth-country lines on MLB (cols '+d.n+', lines '+d.lines+')');
  ok(d.st,tag+' every take row has one value per column');
  ok(d.dr.every(v=>v===d.drRef),tag+' D.R. player = DOM life expectancy 2024 at both takes '+JSON.stringify(d.dr)+' / '+d.drRef);
  ok(d.us.every(v=>v===d.usRef),tag+' USA player = USA PPP wage 2024 '+JSON.stringify(d.us));
  ok(d.pr.every(v=>v===null),tag+' P.R. not among the 191: empty, nothing imputed');
  ok(d.assign==='rp,outs,ch,h,hr,bb,sb,pso,er,km',tag+' MLB geometry unchanged ('+d.assign+')');
  ok(/country-birth: 17\d\d\/1798/.test(d.tr),tag+' transversal mark ('+d.tr+')');
  const o=await p.evaluate(()=>{const c=['nfl','nhl','sante-pays','sante-villes'].map(id=>LIB.find(x=>x.id===id)).filter(Boolean);
    return c.map(s=>s.id+':'+s.data.cols.filter(x=>/^b_/.test(x)).length)});
  ok(o.every(x=>/:0$/.test(x)),tag+' floors without a country Class 2 untouched '+o.join(','));
  await p.evaluate(()=>{location.hash='mlb'});await p.waitForTimeout(6000);
  const pr=await p.evaluate(()=>({sys:window.__umProbe().sys,v1:window.__umProbe().visible.filter(x=>x.kind===1).length}));
  ok(pr.sys==='mlb'&&pr.v1>0,tag+' MLB opens and draws '+JSON.stringify(pr));
  ok(errs.length===0,tag+' no page error '+errs.slice(0,2).join(' | '));
  await ctx.close();
}
await b.close();console.log(fails?('FAILED '+fails):'ALL OK');process.exit(fails?1:0)})();
