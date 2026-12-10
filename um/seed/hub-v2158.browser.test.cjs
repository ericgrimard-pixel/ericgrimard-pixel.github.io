// Browser test, v21.58 — average monthly earnings per country (ILOSTAT EAR_EMTA), Fiche lines on Santé · Countries and,
// with prefix x_, on every floor carrying the country columns (Santé · Villes). Never on an axis. Éric, voice, 10 Dec 2026, 0 h 24.
// Usage: node hub-v2158.browser.test.cjs URL   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const tag='wages '+vp.width+'px';
  await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
  const d=await p.evaluate(()=>{const s=LIB.find(x=>x.id==='sante-pays');const D=s.data;const k=D.cols.indexOf('wage_ppp');
    const usa=D.t.find(o=>o.id==='USA'),can=D.t.find(o=>o.id==='CAN');
    return {k,n:D.cols.length,lines:D.lines.length,st:D.t.every(o=>o.st.every(v=>!v||v.length===D.cols.length)),
      usa:[usa.st[0][k],usa.st[1][k]],can:[can.st[0][k],can.st[1][k]],assign:D.assign.join(','),
      t0:D.t.filter(o=>o.st[0][k]!=null).length,t1:D.t.filter(o=>o.st[1][k]!=null).length}});
  ok(d.k>0&&d.n===d.lines,tag+' wage lines in Santé · Countries (cols '+d.n+', lines '+d.lines+')');
  ok(d.st,tag+' every take row has one value per column');
  ok(d.usa[0]===1495.37&&d.usa[1]===5985.29,tag+' USA PPP 1990 / 2024 as in the source '+JSON.stringify(d.usa));
  ok(d.can[0]===null&&d.can[1]===4505.41,tag+' Canada: no 1990 value, nothing imputed '+JSON.stringify(d.can));
  ok(d.t0===29&&d.t1===76,tag+' coverage 29 (1990) / 76 (2024): '+d.t0+' / '+d.t1);
  ok(d.assign==='u5mr,le,obes,lex_f,lex_m,imr,tfr,cdr,age,km',tag+' geometry unchanged ('+d.assign+')');
  const v=await p.evaluate(()=>{const s=LIB.find(x=>x.id==='sante-villes');const D=s.data;const k=D.cols.indexOf('x_wage_ppp');
    return {k,eq:D.cols.length===D.lines.length,tr:(s.transversal||[]).join(' | '),assign:D.assign.join(',')}});
  ok(v.k>0&&v.eq&&/country-wages/.test(v.tr),tag+' Villes carries the wage lines ('+v.tr+')');
  ok(v.assign==='pop,pop,pop,pop,pop,pop,pop,pop,pop,km',tag+' Villes geometry unchanged');
  await p.evaluate(()=>{location.hash='sante-pays'});await p.waitForTimeout(6000);
  const pr=await p.evaluate(()=>({sys:window.__umProbe().sys,v1:window.__umProbe().visible.filter(x=>x.kind===1).length}));
  ok(pr.sys==='sante-pays'&&pr.v1>0,tag+' Santé · Countries opens and draws '+JSON.stringify(pr));
  ok(errs.length===0,tag+' no page error '+errs.slice(0,2).join(' | '));
  await ctx.close();
}
await b.close();console.log(fails?('FAILED '+fails):'ALL OK');process.exit(fails?1:0)})();
