// Browser test, v21.62 — museum floors (Art · MoMA, Art · Cleveland Museum of Art): no health or country line
// (Éric, voice, 10 Dec 2026, 17 h 16, relayed by YB1); Fiche lines about the works instead; MLB keeps its birth-country lines.
// Usage: node hub-v2162.browser.test.cjs URL   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const tag='art-lines '+vp.width+'px';
  await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
  const d=await p.evaluate(()=>{const g=id=>LIB.find(x=>x.id===id).data;const M=g('moma'),C=g('cleveland'),B=g('mlb');
    const health=/^(b_|x_)|mortal|life exp|obes|BMI|health|santé|wage|earnings|GDP|CO₂|emission/i;
    const bad=D=>D.cols.filter((c,k)=>health.test(c)||health.test(D.lines[k].label)).length;
    const v=(D,id,c)=>{const o=D.t.find(x=>x.id===id||x.s===id);const k=D.cols.indexOf(c);return o.st.map(r=>r?r[k]:'absent')};
    return {mBad:bad(M),cBad:bad(C),mN:M.cols.length,cN:C.cols.length,mEq:M.cols.length===M.lines.length&&M.t.every(o=>o.st.every(r=>!r||r.length===M.cols.length)),
      cEq:C.cols.length===C.lines.length&&C.t.every(o=>o.st.every(r=>!r||r.length===C.cols.length)),
      picY:v(M,'moma4609','creation_year'),picV:v(M,'moma4609','pct_on_view'),picB:v(M,'moma4609','birth_year'),
      anC:v(C,'AA - Andes','pct_cc0'),anT:v(C,'AA - Andes','n_types'),mAx:M.assign.join(','),cAx:C.assign.join(','),
      mlb:B.cols.filter(c=>/^b_/.test(c)).length}});
  ok(d.mBad===0,tag+' MoMA: no health, country or wage line ('+d.mN+' lines)');
  ok(d.cBad===0,tag+' Cleveland: no health, country or wage line ('+d.cN+' lines)');
  ok(d.mN===15&&d.cN===14&&d.mEq&&d.cEq,tag+' lines about the works: MoMA 3 + 12, Cleveland 3 + 11, one value per line');
  ok(JSON.stringify(d.picY)==='[1945,1946]'&&JSON.stringify(d.picB)==='[1881,1881]',tag+' Picasso: median creation year 1945 → 1946, born 1881');
  ok(d.picV[0]===null&&d.picV[1]===2.3174,tag+' Picasso on view: [INCOMPLET] in 2020 (no column), 2.3174 % in 2026');
  ok(JSON.stringify(d.anC)==='[99.1416,99.1379]'&&JSON.stringify(d.anT)==='[15,15]',tag+' AA - Andes: CC0 99.14 %, 15 types');
  ok(d.mAx==='works,height,acq,works,height,acq,works,height,acq,km'&&d.cAx==='objects,year,cited,objects,year,cited,objects,year,cited,km',tag+' axes unchanged');
  ok(d.mlb>0,tag+' MLB keeps its birth-country lines ('+d.mlb+')');
  for(const f of ['moma','cleveland']){await p.evaluate(h=>{location.hash=h},f);await p.waitForTimeout(f==='moma'?20000:6000);
    const pr=await p.evaluate(()=>({sys:window.__umProbe().sys,v1:window.__umProbe().visible.filter(x=>x.kind===1).length}));
    ok(pr.sys===f&&pr.v1>0,tag+' '+f+' opens '+JSON.stringify(pr));}
  ok(errs.length===0,tag+' no page error '+errs.slice(0,2).join(' | '));
  await ctx.close();
}
await b.close();console.log(fails?('FAILED '+fails):'ALL OK');process.exit(fails?1:0)})();
