// Browser test, v21.56 — « Create » opens an empty container named for the universe (dream team in Sport, portfolio in Finance),
// filled from the multi-selection (right panel or scene), and the saved creation MANIFESTS as a Class 2 of the system: the collapse
// of its members, with the same weighting as every card, present in the scene, read through the same cuts.
// Éric, voice, 9 Dec 2026, 14 h 15 – 14 h 23 (Toronto). Claude, 9 Dec 2026. Usage: node hub-v2156.browser.test.cjs URL (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
const SHOT=process.argv[3]||'';
for(const C of [{uni:'sport',sys:'nhl',kind:'Dream team',fr:'Équipe de rêve'},{uni:'finance',sys:'dax',kind:'Portfolio',fr:'Portefeuille'}]){
 for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const tag=C.sys+' '+vp.width+'px';
  await p.goto(URL,{waitUntil:'load'});await p.evaluate(()=>{try{localStorage.removeItem('um.myClass2.v1')}catch(e){}});
  await p.waitForTimeout(2500);
  await p.click('#um-universes [data-universe="'+C.uni+'"]');await p.waitForTimeout(4000);
  await p.evaluate(s=>{location.hash=s},C.sys);await p.waitForTimeout(6000);
  const s0=await p.evaluate(()=>window.__umProbe().sys);ok(s0===C.sys,tag+' floor '+s0);
  // open the container
  await p.evaluate(()=>{const b=document.getElementById('um-mine-new');b.scrollIntoView();b.click()});await p.waitForTimeout(400);
  const head=await p.evaluate(()=>{const d=document.getElementById('um-mine-comp');return d?d.textContent:''});
  ok(head.indexOf(C.fr)>=0&&head.indexOf(C.kind)>=0,tag+' Create opens « '+C.fr+' / '+C.kind+' »');
  ok(/Vide \/ empty/.test(head),tag+' the container is empty at the start');
  // pick five Class 1 in the engine's multi-selection (as the list or the scene would), then one Class 2 (its members join)
  const pickN=await p.evaluate(()=>{const a=window.__umAggregates();const ids=[0,3,7,11,19].filter(i=>i<a.c1);window.__umSetMany(ids.map(i=>({kind:1,idx:i})),true);return window.__umPickList().length});
  ok(pickN>=5,tag+' five objects picked ('+pickN+')');
  await p.click('#um-mine-add');await p.waitForTimeout(300);
  let n=await p.evaluate(()=>document.querySelectorAll('#um-mine-sel .um-mine-out').length);
  ok(n===5,tag+' « Add the selection » puts them in ('+n+')');
  const c2=await p.evaluate(()=>{const a=window.__umAggregates();const c=a.c2.filter(x=>x.ty!=='mine'&&!['conf','div','club'].includes(x.ty)&&x.members.length>=2&&x.members.length<=40).sort((x,y)=>x.members.length-y.members.length)[0];
    window.__umSetMany([...Array(a.c1).keys()].map(i=>({kind:1,idx:i})),false);window.__umSetMany([{kind:2,idx:c.idx}],true);return c?{name:c.name,m:c.members}:null});
  await p.click('#um-mine-add');await p.waitForTimeout(300);
  n=await p.evaluate(()=>document.querySelectorAll('#um-mine-sel .um-mine-out').length);
  const expect=new Set([0,3,7,11,19].concat(c2?c2.m:[])).size;
  ok(n===expect,tag+' a Class 2 ('+(c2&&c2.name)+') brings all its members ('+n+' = '+expect+')');
  // one out with its ×
  await p.evaluate(()=>document.querySelector('#um-mine-sel .um-mine-out').click());await p.waitForTimeout(200);
  n=await p.evaluate(()=>document.querySelectorAll('#um-mine-sel .um-mine-out').length);ok(n===expect-1,tag+' × takes one out ('+n+')');
  const nm=await p.evaluate(()=>document.getElementById('um-mine-name').value);ok(nm===C.kind+' 1',tag+' default name « '+nm+' »');
  await p.click('#um-mine-go');await p.waitForTimeout(7000);
  // manifested?
  const r=await p.evaluate(()=>{const a=JSON.parse(localStorage.getItem('um.myClass2.v1'));const c=a[a.length-1];const mc=window.__umMineCard(c.id);
    const pr=window.__umProbe();const v=mc?pr.visible.find(x=>x.kind===2&&x.idx===mc.idx):null;const ag=window.__umAggregates().c2[mc?mc.idx:0];
    return {id:c.id,parts:c.parts.length,mc,vis:!!v,r:v?v.r:null,canon:pr.canon.c2,name:ag&&ag.name,ty:ag&&ag.ty,mem:ag?ag.members.length:0,
      list:[...document.querySelectorAll('#um-u-c2 [data-c2]')].some(b=>mc&&+b.dataset.c2===mc.idx),
      dup:[...document.querySelectorAll('#um-u-c2 [data-mine]')].length,sel:pr.sel}});
  ok(!!r.mc,tag+' the creation is a Class 2 of the floor (card '+(r.mc&&r.mc.idx)+', type '+r.ty+', '+r.mem+' members)');
  ok(r.mem===expect-1,tag+' its members are the '+(expect-1)+' chosen');
  ok(r.vis,tag+' present in the scene among the environment (r '+r.r+', canon Class 2 '+r.canon+')');
  ok(r.mc&&r.mc.cv[0]&&r.mc.cv[1]&&r.mc.cv.every(v=>v.every(Number.isFinite)),tag+' collapse at T₀ and T₁: '+JSON.stringify(r.mc&&r.mc.cv));
  ok(r.list,tag+' in the right panel list like any other Class 2');
  ok(r.dup===0,tag+' no doublon (the ✦ shortcut is not repeated once manifested)');
  ok(r.sel&&r.sel.kind===2&&r.mc&&r.sel.idx===r.mc.idx,tag+' the new Class 2 is selected');
  // the collapse follows the same rule as every card: a creation made of one engine Class 2 alone stands exactly where that card stands
  const same=await p.evaluate(async c2n=>{const a=window.__umAggregates();const c=a.c2.find(x=>x.name===c2n);const st=JSON.parse(localStorage.getItem('um.myClass2.v1'));
    st.push({id:'mctest',name:'same as '+c2n,parts:c.members.map(i=>({kind:1,idx:i,name:a.c1Items[i].name,sys:window.__umAggSys()}))});localStorage.setItem('um.myClass2.v1',JSON.stringify(st));
    window.__umRemanifest();await new Promise(r=>setTimeout(r,5000));const b=window.__umAggregates();const c1=b.c2.find(x=>x.name===c2n),m=b.c2.find(x=>x.mine==='mctest');
    const A=window.__umCardCV(c1.idx),B=window.__umCardCV(m.idx);
    localStorage.setItem('um.myClass2.v1',JSON.stringify(st.filter(x=>x.id!=='mctest')));window.__umRemanifest();await new Promise(r=>setTimeout(r,5000));
    return {A,B,eq:JSON.stringify(A)===JSON.stringify(B)}},c2.name);
  ok(same.eq,tag+' same collapse as the engine card « '+c2.name+' » (10 attributes, T₀ and T₁)');
  if(SHOT&&vp.width===1440)await p.screenshot({path:SHOT.replace('.png','-'+C.sys+'.png')});
  // edit: add one more, save, still one card with one more member
  await p.evaluate(()=>{const b=document.querySelector('#um-u-mine .um-mine-item .ed');b.scrollIntoView();b.click()});await p.waitForTimeout(300);
  await p.evaluate(()=>{const a=window.__umAggregates();const s=new Set(a.c2.find(x=>x.ty==='mine').members);const i=[...Array(a.c1).keys()].find(k=>!s.has(k));window.__umSetMany([...window.__umPickList()].map(o=>({kind:o.kind,idx:o.idx})),false);window.__umSetMany([{kind:1,idx:i}],true)});
  await p.click('#um-mine-add');await p.waitForTimeout(200);await p.click('#um-mine-go');await p.waitForTimeout(7000);
  const e=await p.evaluate(()=>{const a=window.__umAggregates();const m=a.c2.filter(x=>x.ty==='mine');return {n:m.length,mem:m[0]?m[0].members.length:0,store:JSON.parse(localStorage.getItem('um.myClass2.v1')).length}});
  ok(e.n===1&&e.store===1&&e.mem===expect,tag+' ✎ edit: same creation, one more member ('+e.mem+')');
  ok(errs.length===0,tag+' no page error '+errs.slice(0,2).join(' | '));
  await ctx.close();
 }
}
await b.close();console.log(fails?('FAILED '+fails):'ALL OK');process.exit(fails?1:0)})();
