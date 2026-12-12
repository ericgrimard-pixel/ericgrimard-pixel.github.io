// Browser test — Portefeuille idéal (Finance), v21.63.3, YB1, 11 Dec 2026 (base bc9c1e6 = v21.63.2).
// Éric's order (voice, 11 Dec 2026, 22 h 14): a finance ideal-portfolio module with its own structure (weights, not positions).
// Checks: the window on each finance floor, the Hub language (header .um-u-h and frame of « Mes créations », the name selects without
// unfolding, the round button unfolds, ○/● and ghost buttons), adding by list / galaxy click / typed symbol, default equal weights
// [INCOMPLET], manual weights and Σ = 100 %, the weighted return from the source closes, Accept through the existing Create path,
// serpent closure (members = holdings) and the weights kept beside the creation (um.portfolio.v1).
// v21.63.4 (YB1, 12 Dec 2026, Éric 14 h 12): a stock goes into the portfolio by a DOUBLE click in the galaxy (one click opens the Fiche and lights).
// Usage: node hub-portfolio.browser.test.cjs URL   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
const FLOORS=['cac40','sp500'];
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL,{waitUntil:'load'});await p.evaluate(()=>{try{localStorage.removeItem('um.myClass2.v1');localStorage.removeItem('um.portfolio.v1')}catch(e){}});
  await p.waitForTimeout(3000);
  ok(await p.evaluate(()=>{const d=document.getElementById('um-portfolio');return !d||d.style.display==='none'}),'world '+vp.width+'px the portfolio window is not shown on the world floor (Class 1 = indices) [INCOMPLET]');
  const reopen=async()=>{if(await p.evaluate(()=>document.querySelector('.app').classList.contains('noR'))){const tg=await p.$('#tgR');const bb=tg&&await tg.boundingBox();if(bb){await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(300)}}};
  const typeIn=async(sel,v)=>{await reopen();const pt=await p.evaluate(sel=>{const q=document.querySelector(sel);q.scrollIntoView({block:'center'});const r=q.getBoundingClientRect();const x=r.x+Math.min(30,r.width/2),y=r.y+r.height/2;return document.elementFromPoint(x,y)===q?{x,y}:null},sel);
    if(pt){await p.mouse.click(pt.x,pt.y);await p.keyboard.press('Control+A');await p.keyboard.press('Backspace');await p.keyboard.type(v,{delay:5});return 'real keyboard typing'}
    await p.evaluate(([sel,v])=>{const q=document.querySelector(sel);q.focus();q.value=v;q.dispatchEvent(new Event('input',{bubbles:true}))},[sel,v]);return 'input events'};
  for(const fl of FLOORS){
    const tag=fl+' '+vp.width+'px';
    await p.evaluate(fl=>{location.hash=fl},fl);await p.waitForTimeout(7000);
    await p.waitForFunction(fl=>window.__umPortfolio&&window.__umPortfolio.sys()===fl&&document.getElementById('um-portfolio')&&document.getElementById('um-portfolio').style.display!=='none',fl,{timeout:20000}).catch(()=>{});
    const s0=await p.evaluate(()=>{const d=document.getElementById('um-portfolio'),m=document.getElementById('um-u-mine');const r=document.getElementById('um-roster');
      const h=d.querySelector(':scope>.um-u-h'),hm=m.querySelector(':scope>.um-u-h');const cs=(e,k)=>getComputedStyle(e).getPropertyValue(k);const u=document.getElementById('um-pf-unroll'),uref=document.querySelector('#um-u-c2 .um-unroll');
      return {sys:window.__umPortfolio.sys(),tag:d.tagName,place:d.previousElementSibling===(r&&r.parentNode===m.parentNode?r:m),h:!!h,font:h&&hm&&['font-size','font-weight','text-transform','color','letter-spacing'].every(k=>cs(h,k)===cs(hm,k)),
        frame:['background-color','border-top-color','border-radius','padding-top','display','gap'].every(k=>cs(d,k)===cs(m,k)),u:!!u,ur:u&&uref?cs(u,'border-radius')===cs(uref,'border-radius'):!!u,
        inc:/\[INCOMPLET\][^]*égale \(1\/N\)/.test(d.textContent),n:window.__umPortfolio.holdings().length}});
    ok(s0.sys===fl&&s0.tag==='DIV'&&s0.place,tag+' the portfolio window is on the finance floor, right after « Mes créations » (and the hidden sport roster)');
    ok(s0.h&&s0.font,tag+' (design) header = the .um-u-h header of « Mes créations »');
    ok(s0.frame,tag+' (design) window frame = #um-u-mine (background, border, radius, padding, flex row, gap)');
    ok(s0.u&&s0.ur,tag+' (design) a ROUND button (.um-unroll) folds the window, same frame as the Class 2 round button');
    ok(s0.inc&&s0.n===0,tag+' empty at start; no weights in the data → default equal weights (1/N) flagged [INCOMPLET]');
    await p.evaluate(()=>document.querySelector('#um-portfolio>.um-u-h').click());await p.waitForTimeout(120);
    const f0=await p.evaluate(()=>!document.querySelector('#um-portfolio .b').hidden);
    await p.evaluate(()=>document.getElementById('um-pf-unroll').click());await p.waitForTimeout(120);
    const f1=await p.evaluate(()=>({b:document.querySelector('#um-portfolio .b').hidden,t:document.getElementById('um-pf-unroll').textContent}));
    await p.evaluate(()=>document.getElementById('um-pf-unroll').click());await p.waitForTimeout(120);
    const f2=await p.evaluate(()=>({b:document.querySelector('#um-portfolio .b').hidden,t:document.getElementById('um-pf-unroll').textContent}));
    ok(f0&&f1.b&&f1.t==='▸'&&!f2.b&&f2.t==='▾',tag+' (design) a click on the window name folds nothing; the round button rolls up (▸) and unrolls (▾)');
    // designate: « ＋ Ajouter des titres » → the pool (every object of the floor), filters on fields the data holds
    await p.evaluate(()=>document.getElementById('um-pf-add').click());await p.waitForTimeout(250);
    const pl=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id===window.__umAggSys()).data;return {armed:window.__umPortfolio.arming(),pressed:document.getElementById('um-pf-add').getAttribute('aria-pressed'),n:document.querySelectorAll('#um-pf-pool .um-pf-pl').length,N:D.t.length,
      f:[...document.querySelectorAll('[id^="um-pf-f-"]')].map(e=>e.id.slice(8))}});
    ok(pl.armed&&pl.pressed==='true'&&pl.n===pl.N,tag+' « ＋ Ajouter des titres » is designated (Hub gold) and lists every stock of the floor ('+pl.n+' = '+pl.N+')');
    ok(JSON.stringify(pl.f)==='["sec","cty"]',tag+' filters = fields of the data: sector (sec) and country (cty)');
    const sec=await p.evaluate(()=>{const o=[...document.querySelectorAll('#um-pf-f-sec option')].map(x=>x.value).filter(Boolean);return o[0]});
    await p.selectOption('#um-pf-f-sec',sec);await p.waitForTimeout(200);
    const fs=await p.evaluate(sec=>{const D=window.LIB.find(l=>l.id===window.__umAggSys()).data;const rows=[...document.querySelectorAll('#um-pf-pool .um-pf-pl')].map(e=>+e.dataset.i);const want=D.t.map((t,i)=>t.sec===sec?i:-1).filter(i=>i>=0);
      return {n:rows.length,exp:want.length,same:JSON.stringify(rows.slice().sort((a,b)=>a-b))===JSON.stringify(want)}},sec);
    ok(fs.n>0&&fs.same,tag+' filter sector = « '+sec+' »: '+fs.n+' = '+fs.exp+' in the data');
    await p.selectOption('#um-pf-f-sec','');await p.waitForTimeout(200);
    // (a) list click
    const i1=await p.evaluate(()=>+document.querySelector('#um-pf-pool .um-pf-pl').dataset.i);
    await p.evaluate(i=>document.querySelector('#um-pf-pool .um-pf-pl[data-i="'+i+'"]').click(),i1);await p.waitForTimeout(400);
    const a1=await p.evaluate(i=>({h:window.__umPortfolio.holdings(),picked:window.__umPicked({kind:1,idx:i}),name:window.__umAggregates().c1Items[i].name,data:window.LIB.find(l=>l.id===window.__umAggSys()).data.t[i].s,gone:!document.querySelector('#um-pf-pool .um-pf-pl[data-i="'+i+'"]')}),i1);
    ok(a1.h.length===1&&a1.h[0].i===i1&&Math.abs(a1.h[0].w-100)<1e-9&&a1.gone,tag+' (list) click adds '+a1.data+' at 100 % (equal weights), it leaves the pool');
    ok(a1.picked&&a1.name===a1.data,tag+' purity: the same engine object (index '+i1+', « '+a1.name+' ») is lit in the galaxy');
    // (b) real galaxy click
    const cands=await p.evaluate(()=>{const held=new Set(window.__umPortfolio.holdings().map(h=>h.i));const D=window.LIB.find(l=>l.id===window.__umAggSys()).data;const out=[];
      for(let i=0;i<D.t.length&&out.length<8;i++){if(held.has(i))continue;const pt=window.__umRingAt(1,i);if(!pt||pt.z>=1)continue;const e=document.elementFromPoint(pt.x,pt.y);if(e&&e.tagName==='CANVAS')out.push({i,x:pt.x,y:pt.y})}return out});
    let how='',gi=null;
    for(const c of cands){await p.mouse.move(c.x,c.y);await p.waitForTimeout(150);if(await p.evaluate(()=>window.__umHoverKey())!=='1:'+c.i)continue;
      await p.mouse.dblclick(c.x,c.y);await p.waitForTimeout(800);
      const n=await p.evaluate(()=>window.__umPortfolio.holdings().length);if(n===2){gi=await p.evaluate(()=>window.__umPortfolio.holdings()[1].i);how='real mouse double click';break}}
    if(gi==null){const i=await p.evaluate(()=>{const held=new Set(window.__umPortfolio.holdings().map(h=>h.i));const D=window.LIB.find(l=>l.id===window.__umAggSys()).data;return D.t.findIndex((t,i)=>!held.has(i))});
      await p.evaluate(i=>window.__umAct({clicks:2,ref:{kind:1,idx:i}}),i);await p.waitForTimeout(600);gi=await p.evaluate(()=>{const h=window.__umPortfolio.holdings();return h.length===2?h[1].i:null});how='canvas dispatcher __umAct clicks:2 (none answering under the pointer)'}
    const g=await p.evaluate(i=>i==null?null:{w:window.__umPortfolio.holdings().map(h=>h.w),picked:window.__umPicked({kind:1,idx:i})},gi);
    ok(g&&g.picked&&g.w.every(w=>Math.abs(w-50)<1e-9),tag+' (galaxy) a stock double-clicked in the galaxy is added ('+how+'); equal weights 50 % / 50 %');
    // (c) typed symbol (lower case), Enter
    const tgt=await p.evaluate(()=>{const held=new Set(window.__umPortfolio.holdings().map(h=>h.i));const D=window.LIB.find(l=>l.id===window.__umAggSys()).data;
      const i=D.t.findIndex((t,i)=>!held.has(i)&&t.s&&D.t.filter(u=>u.s.toLowerCase().indexOf(t.s.toLowerCase())>=0).length===1);return {i,s:D.t[i].s}});
    const thow=await typeIn('#um-pf-q',tgt.s.toLowerCase());await p.waitForTimeout(200);
    const sug=await p.evaluate(i=>[...document.querySelectorAll('#um-pf-sug .um-pf-sug')].map(e=>+e.dataset.i).includes(i),tgt.i);
    if(await p.evaluate(()=>document.activeElement&&document.activeElement.id==='um-pf-q'))await p.keyboard.press('Enter');else await p.evaluate(()=>document.getElementById('um-pf-q').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})));
    await p.waitForTimeout(400);
    const t3=await p.evaluate(i=>({h:window.__umPortfolio.holdings(),picked:window.__umPicked({kind:1,idx:i})}),tgt.i);
    ok(sug&&t3.h.length===3&&t3.h[2].i===tgt.i&&t3.picked&&t3.h.every(h=>Math.abs(h.w-100/3)<1e-9),tag+' (typed) « '+tgt.s.toLowerCase()+' » ['+thow+'] suggests and adds '+tgt.s+'; equal weights 33,33 %');
    // sleeves: sector NAME selects its holdings without unfolding; ROUND button unfolds
    const sv=await p.evaluate(()=>{const sp=document.querySelector('#um-pf-sleeves .um-pf-sec');const sec=sp.dataset.sec;const u=sp.querySelector('.um-pf-secu');const e0=u.getAttribute('aria-expanded');
      const nest0=!!document.querySelector('.um-pf-nest[data-sec="'+CSS.escape(sec)+'"]');window.__umSetMany(window.__umPortfolio.holdings().map(h=>({kind:1,idx:h.i})),false);sp.querySelector('.um-pf-secn').click();
      const sp2=document.querySelector('#um-pf-sleeves .um-pf-sec[data-sec="'+CSS.escape(sec)+'"]');const D=window.LIB.find(l=>l.id===window.__umAggSys()).data;
      const mem=window.__umPortfolio.holdings().filter(h=>h.sec===sec).map(h=>h.i);
      return {sec,e0,e1:sp2.querySelector('.um-pf-secu').getAttribute('aria-expanded'),nest0,nest1:!!document.querySelector('.um-pf-nest[data-sec="'+CSS.escape(sec)+'"]'),allPicked:mem.every(i=>window.__umPicked({kind:1,idx:i}))}});
    ok(sv.e0===sv.e1&&sv.nest0===sv.nest1&&sv.allPicked,tag+' (design) a sector NAME (« '+sv.sec+' ») selects its holdings and unfolds nothing');
    const ru=await p.evaluate(sec=>{const q=s=>document.querySelector('#um-pf-sleeves .um-pf-sec[data-sec="'+CSS.escape(sec)+'"] .um-pf-secu');const n=()=>!!document.querySelector('.um-pf-nest[data-sec="'+CSS.escape(sec)+'"]');
      const a=n();q().click();const b=n();q().click();const c=n();return {a,b,c}},sv.sec);
    ok(ru.a!==ru.b&&ru.c===ru.a,tag+' (design) the sector ROUND button folds and unfolds its holdings');
    const hn=await p.evaluate(()=>{const b=document.querySelector('#um-portfolio .um-pf-hn');const i=+b.dataset.i;const n0=document.querySelectorAll('#um-portfolio [aria-expanded="true"]').length;b.click();
      return {picked:window.__umPicked({kind:1,idx:i}),same:document.querySelectorAll('#um-portfolio [aria-expanded="true"]').length===n0,sel:document.querySelectorAll('#um-portfolio .um-pf-h').length===document.querySelectorAll('#um-portfolio .um-pf-h .um-sel').length,gh:document.querySelectorAll('#um-portfolio .um-pf-h').length===document.querySelectorAll('#um-portfolio .um-pf-h .um-gh').length}});
    ok(hn.picked&&hn.same,tag+' (design) a holding NAME selects it in the galaxy and unfolds nothing');
    ok(hn.sel&&hn.gh,tag+' (design) every holding carries the Hub ○/● (.um-sel) and ghost (.um-gh) buttons');
    // manual weights: Σ ≠ 100 closes Accept; 50 / 30 / 20 opens it; the weighted return closes on the source
    await p.evaluate(()=>{const n=document.getElementById('um-pf-name');n.value='x';n.dispatchEvent(new Event('input',{bubbles:true}))});
    const ids=t3.h.map(h=>h.i);const W=[50,30,10];
    for(let k=0;k<3;k++)await p.evaluate(([i,w])=>{const e=document.querySelector('#um-portfolio .um-pf-w[data-i="'+i+'"]');e.value=String(w);e.dispatchEvent(new Event('input',{bubbles:true}))},[ids[k],W[k]]);
    await p.waitForTimeout(150);
    const m1=await p.evaluate(()=>({sum:window.__umPortfolio.sum(),mode:window.__umPortfolio.mode(),dis:document.getElementById('um-pf-accept').disabled,tot:document.getElementById('um-pf-total').textContent}));
    ok(Math.abs(m1.sum-90)<1e-9&&m1.mode==='manual'&&m1.dis&&/90,00/.test(m1.tot),tag+' manual weights 50 / 30 / 10: Σ = '+m1.tot+', Accept stays closed');
    const wh=await typeIn('#um-portfolio .um-pf-w[data-i="'+ids[2]+'"]','20');await p.waitForTimeout(200);
    const m2=await p.evaluate(ids=>{const D=window.LIB.find(l=>l.id===window.__umAggSys()).data;const W={};window.__umPortfolio.holdings().forEach(h=>W[h.i]=h.w);
      const exp=ids.reduce((a,i)=>{const c=D.t[i].c;return a+W[i]/100*(c[c.length-1]/c[0]-1)},0);return {sum:window.__umPortfolio.sum(),ret:window.__umPortfolio.ret(),exp,dis:document.getElementById('um-pf-accept').disabled,txt:document.getElementById('um-pf-sum').textContent}},ids);
    ok(Math.abs(m2.sum-100)<1e-9&&!m2.dis,tag+' third weight typed to 20 ['+wh+']: Σ = 100 %, Accept opens');
    ok(Math.abs(m2.ret-m2.exp)<1e-12,tag+' weighted return T₀ → T₁ = Σ wᵢ·(cᵢ,T₁ / cᵢ,T₀ − 1) from the source closes: '+(m2.ret*100).toFixed(4)+' % (« '+m2.txt.slice(0,90)+' »)');
    // × removes a holding (a 4th one added then removed): nothing else changes
    await p.evaluate(()=>{const e=document.querySelector('#um-pf-pool .um-pf-pl');e.click()});await p.waitForTimeout(300);
    const x4=await p.evaluate(()=>{const h=window.__umPortfolio.holdings();return {n:h.length,i:h[3]&&h[3].i,w:h[3]&&h[3].w}});
    await p.evaluate(i=>document.querySelector('#um-portfolio .um-pf-x[data-i="'+i+'"]').click(),x4.i);await p.waitForTimeout(250);
    const x5=await p.evaluate(()=>({n:window.__umPortfolio.holdings().length,sum:window.__umPortfolio.sum()}));
    ok(x4.n===4&&x4.w===0&&x5.n===3&&Math.abs(x5.sum-100)<1e-9,tag+' in manual mode a new holding comes at 0 % (Σ kept); × removes it');
    // Accept → Class 2 through the existing Create path; weights kept beside it
    const NAME='Portefeuille idéal '+fl.toUpperCase()+' '+vp.width;
    await p.evaluate(t=>{const n=document.getElementById('um-pf-name');n.value=t;n.dispatchEvent(new Event('input',{bubbles:true}))},NAME);
    await p.evaluate(()=>{const b=document.getElementById('um-pf-accept');b.scrollIntoView();b.click()});await p.waitForTimeout(8000);
    const r=await p.evaluate(([t,ids])=>{const a=JSON.parse(localStorage.getItem('um.myClass2.v1')||'[]');const c=a.find(x=>x.name===t);const mc=c?window.__umMineCard(c.id):null;
      const ag=mc?window.__umAggregates().c2[mc.idx]:null;const pr=window.__umProbe();const v=mc?pr.visible.find(x=>x.kind===2&&x.idx===mc.idx):null;const W=c?window.__umPortfolio.weightsOf(c.id):null;
      return {c:c?{kindName:c.kindName,parts:c.parts.length,sys:[...new Set(c.parts.map(x=>x.sys))]}:null,mc:!!mc,ty:ag&&ag.ty,name:ag&&ag.name,mem:ag?ag.members.slice().sort((x,y)=>x-y):[],ids:ids.slice().sort((x,y)=>x-y),vis:!!v,
        W:W&&{sys:W.sys,scheme:W.scheme,n:W.weights.length,sum:W.weights.reduce((s,x)=>s+x.w,0),idx:W.weights.map(x=>x.idx).sort((x,y)=>x-y)},sealed:(document.getElementById('um-pf-sealed')||{}).textContent||'',
        item:[...document.querySelectorAll('#um-u-mine .um-mine-item .nm')].some(e=>e.textContent.indexOf(t)>=0)}},[NAME,ids]);
    ok(r.c&&r.c.parts===3&&JSON.stringify(r.c.sys)===JSON.stringify([fl]),tag+' Accept stored the creation through the existing path: '+JSON.stringify(r.c));
    ok(r.mc&&r.ty==='mine'&&r.name==='✦ '+NAME,tag+' a Class 2 of the floor carrying the portfolio name « '+r.name+' »');
    ok(JSON.stringify(r.mem)===JSON.stringify(r.ids),tag+' serpent closure: its members are exactly the 3 holdings');
    ok(r.vis,tag+' manifested in the scene');
    ok(r.W&&r.W.sys===fl&&r.W.n===3&&Math.abs(r.W.sum-100)<1e-6&&JSON.stringify(r.W.idx)===JSON.stringify(r.ids)&&r.W.scheme==='manuelle',tag+' the weights are kept beside the creation (um.portfolio.v1): '+JSON.stringify(r.W));
    ok(r.item&&/Scellé/.test(r.sealed),tag+' listed in « Mes créations », the window shows it sealed');
  }
  ok(errs.length===0,'all '+vp.width+'px no page error '+errs.slice(0,2).join(' | '));
  await ctx.close();
}
await b.close();console.log(fails?('FAILED '+fails):'ALL OK');process.exit(fails?1:0)})();
