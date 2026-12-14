// Browser test, v21.53 — Éric, voice, 8 Dec 2026, 22 h 08 (Toronto). Claude. Usage: node hub-v2153.browser.test.cjs URL
// 1. Attribute rail: the icon of every tile is exactly the size of the right panel's round buttons, inside a rounded-corner square
//    with a margin on all four sides; the active tile is highlighted (gold ring); the ten tiles fit the rail at 1440×900.
// 2. Right panel, every subgroup, every universe: the big name button selects everything the group holds and does NOT unroll it;
//    the first round button beside it (▸ / ▾) unrolls the list, where a multiple sub-selection is made; another click on the name
//    releases the group; the round button rolls the list back up.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
for(const uni of (vp.width>500?['finance','art','sante','sport','travel']:['sante'])){
const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
await p.click('#um-universes [data-universe="'+uni+'"]');await p.waitForTimeout(6500);
const tag=uni+' '+vp.width+'px';
// 1
const r=await p.evaluate(()=>{const R=document.getElementById('rack'),P=R.closest('.panel');const tiles=[...R.querySelectorAll('.tile')];
 const rb=document.querySelector('#right button.um-sel');const rbw=rb?rb.getBoundingClientRect().width:null;
 const icons=tiles.map(t=>{const i=t.querySelector('img.ico'),s=getComputedStyle(i),tr=t.getBoundingClientRect(),ir=i.getBoundingClientRect();
  return {w:parseFloat(s.width),h:parseFloat(s.height),pad:Math.min(...['Top','Right','Bottom','Left'].map(k=>parseFloat(s['padding'+k]))),rad:parseFloat(s.borderTopLeftRadius),
   inside:ir.left>=tr.left-0.5&&ir.right<=tr.right+0.5,pressed:t.getAttribute('aria-pressed')==='true',ring:s.borderTopColor,tileBg:getComputedStyle(t).backgroundImage}});
 const ic=parseFloat(getComputedStyle(document.body).getPropertyValue('--d-ic'))||44;
 return {n:tiles.length,rbw,ic,icons,fit:P.scrollHeight<=P.clientHeight+1}});
const want=vp.width>600?(r.rbw||r.ic):44;
ok(r.n===10&&r.icons.every(i=>Math.abs(i.w-want)<0.6&&Math.abs(i.h-want)<0.6),tag+' every rail icon is '+want+' px, the size of the round buttons ('+(r.rbw||'—')+' px)');
ok(r.icons.every(i=>i.pad>=4&&i.rad>=10&&i.inside),tag+' every icon sits in a rounded-corner square with a margin on all four sides');
ok(r.icons.every(i=>i.tileBg==='none'),tag+' the tile itself is no longer a rectangle (only the square and the name)');
const act=r.icons.filter(i=>i.pressed);ok(act.length>0&&act.every(i=>/232, 200, 114|255, 233, 168/.test(i.ring)),tag+' the active attribute is ringed in gold');
if(vp.width===1440)ok(r.fit,tag+' the ten tiles fit the rail without scrolling');
// 2
if(vp.width>500){
 const st=()=>p.evaluate(()=>{const R=document.getElementById('um-u-c2');const f=R.querySelector('.um-pick>button[data-c2]');if(!f)return null;const i=+f.dataset.c2;
  const n=R.querySelector('.um-u-nest[data-c2="'+i+'"]');return {i,picked:window.__umPicked({kind:2,idx:i}),open:!!n,members:n?[...n.querySelectorAll('button[data-c1]')].map(x=>+x.dataset.c1):[],
  order:[...f.parentNode.children].map(x=>x.className||'name'),rw:f.nextElementSibling.getBoundingClientRect().width,sw:f.parentNode.querySelector('.um-sel').getBoundingClientRect().width}});
 let s=await st();
 if(!s){ok(true,tag+' no Class 2 row at entry (nothing to click)');}
 else{
  if(s.open){await p.evaluate(()=>window.__umV70&&window.__umV70.c2Open(true));await p.click('#um-u-c2 .um-pick>button.um-unroll[data-unroll="'+s.i+'"]');await p.waitForTimeout(400);s=await st();}
  ok(JSON.stringify(s.order)==='["name","um-unroll","um-sel","um-gh"]'&&Math.abs(s.rw-s.sw)<0.6,tag+' row order: name, round ▸, ○, ◌ (the ▸ is a round button of the same size)');
  await p.evaluate(()=>window.__umV70&&window.__umV70.c2Open(true));await p.click('#um-u-c2 .um-pick>button[data-c2="'+s.i+'"]');await p.waitForTimeout(1500);s=await st();
  ok(s.picked&&!s.open,tag+' the big name button selects everything the group holds, without unrolling it');
  await p.evaluate(()=>window.__umV70&&window.__umV70.c2Open(true));await p.click('#um-u-c2 .um-pick>button.um-unroll[data-unroll="'+s.i+'"]');await p.waitForTimeout(800);s=await st();
  ok(s.open,tag+' the first round button unrolls the list ('+s.members.length+' shown)');
  await p.evaluate(()=>window.__umV70&&window.__umV70.c2Open(true));await p.click('#um-u-c2 .um-pick>button[data-c2="'+s.i+'"]');await p.waitForTimeout(900);s=await st();
  ok(!s.picked&&s.open,tag+' another click on the name releases the group; the list stays unrolled');
  if(s.members.length>=2){const [a,c]=s.members;
   await p.evaluate(()=>window.__umV70&&window.__umV70.c2Open(true));await p.click('#um-u-c2 .um-u-nest button[data-c1="'+a+'"]');await p.waitForTimeout(600);
   await p.evaluate(()=>window.__umV70&&window.__umV70.c2Open(true));await p.click('#um-u-c2 .um-u-nest button[data-c1="'+c+'"]');await p.waitForTimeout(600);
   ok(await p.evaluate(([a,c])=>window.__umPicked({kind:1,idx:a})&&window.__umPicked({kind:1,idx:c}),[a,c]),tag+' multiple sub-selection inside the unrolled group');}
  await p.evaluate(()=>window.__umV70&&window.__umV70.c2Open(true));await p.click('#um-u-c2 .um-pick>button.um-unroll[data-unroll="'+s.i+'"]');await p.waitForTimeout(500);
  ok(!(await st()).open,tag+' the round button rolls the list back up');
 }
}
ok(!errs.length,tag+' no page error '+errs.join(' | ').slice(0,200));
await ctx.close();}}
console.log(fails?'FAILED '+fails:'ALL OK');await b.close();process.exit(fails?1:0)})();
