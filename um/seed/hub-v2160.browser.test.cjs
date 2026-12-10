// Browser test, v21.60 — MoMA floor under Art (Éric, voice, 10 Dec 2026, 11 h 13), beside Musique · Spotify; Nationality lines (2024) by country.
// Usage: node hub-v2160.browser.test.cjs URL   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const tag='moma '+vp.width+'px';
  const t0=Date.now();await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
  const d=await p.evaluate(()=>{const s=LIB.find(x=>x.id==='moma');const D=s.data;const by=window.UM_FLOOR_BY||{};
    const pic=D.t.find(o=>o.id==='moma4609'),ow=D.t.find(o=>o.id==='moma6210');const kl=D.cols.indexOf('b_le');
    const am=D.t.find(o=>o.a==='American');const cz=D.t.find(o=>o.a==='Nationality unknown');
    const art=LIB.find(x=>x.id==='art');
    return {n:D.t.length,n0:D.t.filter(o=>o.st[0]).length,n1:D.t.filter(o=>o.st[1]).length,
      pic:pic.st.map(v=>v.slice(0,3)),ow:ow?'shown':'out',artKids:(by.art&&by.art.children||[]).join(','),
      artC4:art.data.t.map(x=>x.floor).join(','),kl,amLe:am.st.filter(Boolean).map(v=>v[kl]),usaLe:window.UM_COUNTRY.t.USA[1][window.UM_COUNTRY.cols.indexOf('le')],
      cz:cz?cz.st.filter(Boolean).map(v=>v[kl]):null,lab:D.lines[kl]&&D.lines[kl].label,eq:D.cols.length===D.lines.length,
      full:D.t.every(o=>o.st.every(v=>!v||(v[0]!=null&&v[1]!=null&&v[2]!=null))),tr:(s.transversal||[]).join(' | ')}});
  ok(d.n===1677&&d.n0===1613&&d.n1===1675,tag+' 1 677 artists with at least 15 works at one take (1 613 / 1 675) '+[d.n,d.n0,d.n1]);
  ok(JSON.stringify(d.pic)==='[[1322,28.35,1964],[1424,27.8,1964]]',tag+' Picasso as in the source '+JSON.stringify(d.pic));
  ok(d.ow==='out',tag+' Otto Wagner (4 works) out of view, in the source');
  ok(d.full,tag+' X, Y, Z present at every take where an artist is present');
  ok(d.artKids.indexOf('music,moma')===0,tag+' Art floor holds Musique and MoMA ('+d.artKids+')');
  ok(d.artC4.indexOf('music,moma')===0,tag+' Art Class 4 carries both floors ('+d.artC4+')');
  ok(d.kl>0&&d.eq&&/^Nationality · /.test(d.lab),tag+' nationality lines ('+d.lab+')');
  ok(d.amLe.every(v=>v===d.usaLe),tag+' American artist = USA life expectancy 2024');
  ok(Array.isArray(d.cz)&&d.cz.every(v=>v===null),tag+' "Nationality unknown" not mapped, empty '+JSON.stringify(d.cz));
  await p.evaluate(()=>{location.hash='moma'});await p.waitForTimeout(9000);
  const pr=await p.evaluate(()=>({sys:window.__umProbe().sys,v1:window.__umProbe().visible.filter(x=>x.kind===1).length}));
  ok(pr.sys==='moma'&&pr.v1>0,tag+' MoMA opens and draws '+JSON.stringify(pr));
  await p.evaluate(()=>{location.hash='music'});await p.waitForTimeout(5000);
  const pm=await p.evaluate(()=>window.__umProbe().sys);ok(pm==='music',tag+' Musique · Spotify still opens');
  ok(errs.length===0,tag+' no page error '+errs.slice(0,2).join(' | '));
  console.log('     load + MoMA + music: '+((Date.now()-t0)/1000).toFixed(1)+' s; '+d.tr);
  await ctx.close();
}
await b.close();console.log(fails?('FAILED '+fails):'ALL OK');process.exit(fails?1:0)})();
