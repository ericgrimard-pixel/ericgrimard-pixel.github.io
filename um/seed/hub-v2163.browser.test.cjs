// Browser test, v21.63 — Fiche lines: on every column floor, the Class 1 Fiche lists every line not on an axis, T₀ → T₁,
// empty cells said [INCOMPLET], nothing imputed (YB1 → Claude, 10 Dec 2026, 11 h 20: wage lines missing from the country Fiche).
// Usage: node hub-v2163.browser.test.cjs URL   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
const open=async(p,sys,id,wait)=>{await p.evaluate(h=>{location.hash=h},sys);await p.waitForTimeout(wait);
  return p.evaluate(([sys,id])=>{const D=LIB.find(x=>x.id===sys).data,i=D.t.findIndex(o=>o.id===id||o.s===id);
    window.__umSelect({kind:1,idx:i});const f=document.getElementById('fiche'),fl=f&&f.querySelector('details.flines');
    const rows=fl?[...fl.querySelectorAll('.row.fl .n')].map(e=>e.textContent):[];
    return {sys:window.__umProbe().sys,h3:(f.querySelector('h3')||{}).textContent||'',has:!!fl,n:rows.length,rows,assign:D.assign.join(','),
      off:D.lines.filter(l=>!D.assign.includes(l.id)).length}},[sys,id]);};
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const tag='fiche-lines '+vp.width+'px';
  await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
  let r=await open(p,'sante-pays','USA',6000);
  const w=r.rows.find(t=>/earnings.*both sexes \(PPP/.test(t))||'';
  ok(r.sys==='sante-pays'&&r.has&&r.n===r.off,tag+' Santé · Countries, USA: Lignes de Fiche block, '+r.n+' lines off the axes');
  ok(/1495,37 → 5985,29/.test(w),tag+' USA wage PPP 1990 → 2024 on the Fiche: '+w.slice(-40));
  ok(r.rows.some(t=>/GDP/.test(t)),tag+' GDP line on the Fiche too');
  r=await open(p,'sante-pays','CAN',500);
  const c=r.rows.find(t=>/earnings.*both sexes \(PPP/.test(t))||'';
  ok(/\[INCOMPLET\] → 4505,41/.test(c),tag+' Canada: no 1990 wage said [INCOMPLET], nothing imputed: '+c.slice(-40));
  ok(r.assign==='u5mr,le,obes,lex_f,lex_m,imr,tfr,cdr,age,km',tag+' geometry unchanged');
  r=await open(p,'moma','moma4609',20000);
  ok(r.sys==='moma'&&r.has&&r.n===r.off&&r.n>=12,tag+' MoMA, Picasso: lines about the works on the Fiche ('+r.n+')');
  ok(r.rows.some(t=>/\[INCOMPLET\] → 2,32/.test(t)),tag+' Picasso on view: [INCOMPLET] in 2020, 2,32 in 2026');
  r=await open(p,'cleveland','AA - Andes',6000);
  ok(r.sys==='cleveland'&&r.has&&r.n===r.off&&r.n>=11,tag+' Cleveland, AA - Andes: lines on the Fiche ('+r.n+')');
  ok(errs.length===0,tag+' no page error '+errs.slice(0,2).join(' | '));
  await ctx.close();
}
await b.close();console.log(fails?('FAILED '+fails):'ALL OK');process.exit(fails?1:0)})();
