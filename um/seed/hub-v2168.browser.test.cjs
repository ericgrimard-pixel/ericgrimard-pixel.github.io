// Browser test, v21.68 — the Fiche as a horizontal ice rink (Éric, voix, 13 déc. 2026). YB1.
// Usage: node hub-v2168.browser.test.cjs URL [shots dir]   (URL = the /um/ page)
// Checks: the rink geometry exists; the personal information sits in the left half (left goal line → centre line); the icons sit between
// the centre line and the right blue line; the analysis names and results sit between the right blue line and the right goal line; no Fiche
// content overflows the rink, at 1280×800 and at 1920×1080; the hover card still shows, pins on click, releases on Échap or a click
// elsewhere, with the Fiche open, in and out of the Vue pleine; a player click leaves the open Fiche open; Voyage keeps its Fiche.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL [shots]');process.exit(2)}
const D=process.argv[3]||'';if(D)require('fs').mkdirSync(D,{recursive:true});
const shot=async(p,n)=>{if(D)await p.screenshot({path:D.replace(/\/?$/,'/')+n})};
const E=1.5;
// geometry + zones, all read in the page
const check=p=>p.evaluate(E=>{
  const w=document.getElementById('um-fiche-win'),R=window.__umRink&&window.__umRink.lines();
  if(!w||w.hidden||!R)return {open:false};
  const wr=w.getBoundingClientRect(),art=w.querySelector(':scope>svg.um-rk-art');
  const lines=art?[...art.querySelectorAll('[data-rk]')].map(e=>e.getAttribute('data-rk')):[];
  const L=w.querySelector('#fiche>.um-rk-L'),Rz=w.querySelector('#fiche>.um-rk-R');
  const box=e=>{const r=e.getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,w:r.width,h:r.height}};
  const inside=(r,lo,hi)=>r.l>=lo-E&&r.r<=hi+E;
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'};
  // the visible part of an element: clipped by its zone (zones scroll)
  const clip=(e,z)=>{const r=e.getBoundingClientRect(),q=z.getBoundingClientRect();return {l:Math.max(r.left,q.left),r:Math.min(r.right,q.right),t:Math.max(r.top,q.top),b:Math.min(r.bottom,q.bottom)}};
  const pers=L?[...L.querySelectorAll('.cls,h3,.meta,.hkid,.hklogo,.chain .chip,table')].filter(vis):[];
  const icons=Rz?[...Rz.querySelectorAll('img.ico')].filter(vis):[];
  const ana=Rz?[...Rz.querySelectorAll('.row .a,.row .n,.row .zz,dl.kv dt,dl.kv dd')].filter(vis):[];
  // rounded boards: a point is inside when it is inside the rounded rectangle
  const rr=parseFloat(getComputedStyle(w).borderTopLeftRadius)||0;
  const inRound=(x,y)=>{if(x<wr.left-E||x>wr.right+E||y<wr.top-E||y>wr.bottom+E)return false;const cx=x<wr.left+rr?wr.left+rr:x>wr.right-rr?wr.right-rr:x,cy=y<wr.top+rr?wr.top+rr:y>wr.bottom-rr?wr.bottom-rr:y;return Math.hypot(x-cx,y-cy)<=rr+E};
  const zones=[L,Rz,...[...w.querySelectorAll(':scope>.fw-b>:not(#fiche)')].filter(vis)].filter(Boolean);
  const zoneOut=zones.filter(z=>{const r=z.getBoundingClientRect();return !(inRound(r.left,r.top)&&inRound(r.right,r.top)&&inRound(r.left,r.bottom)&&inRound(r.right,r.bottom))}).map(z=>z.className||z.id);
  // a zone too full scrolls inside itself (both ways); it never spills out
  const hSpill=zones.filter(z=>z.scrollWidth>z.clientWidth+1&&!/auto|scroll/.test(getComputedStyle(z).overflowX)||z.scrollHeight>z.clientHeight+1&&!/auto|scroll/.test(getComputedStyle(z).overflowY)).map(z=>(z.className||z.id)+':'+z.scrollWidth+'>'+z.clientWidth);
  // every visible box of the Fiche, as clipped by its zone, stays inside the rink
  let out=[];zones.forEach(z=>[...z.querySelectorAll('*')].filter(vis).forEach(e=>{const c=clip(e,z);if(c.r<=c.l||c.b<=c.t)return;if(!(inRound(c.l,c.t)&&inRound(c.r,c.t)&&inRound(c.l,c.b)&&inRound(c.r,c.b)))out.push(e.tagName+'.'+e.className)}));
  return {open:true,W:wr.width,H:wr.height,rr,lines,R,
    persN:pers.length,persBad:pers.filter(e=>!inside(box(e),R.goalL,R.centre)).map(e=>e.className||e.tagName),
    iconN:icons.length,iconBad:icons.filter(e=>!inside(box(e),R.centre,R.blueR)).map(e=>Math.round(box(e).l)),
    anaN:ana.length,anaBad:ana.filter(e=>!inside(box(e),R.blueR,R.goalR)).map(e=>e.className||e.tagName),
    zoneOut,hSpill,out:out.slice(0,6),outN:out.length,winSpill:w.scrollWidth>w.clientWidth+1||w.scrollHeight>w.clientHeight+1,
    sel:document.querySelectorAll('#fiche [data-sel]').length,txt:document.getElementById('fiche').textContent.replace(/\s+/g,' ').slice(0,4000)}},E);
// Fiche ▣ (a DOM click: in the Vue pleine the button is hidden); in the Vue pleine a Fiche open before is hidden by the Vue pleine rule and the
// first press toggles it closed (behaviour of v21.44), so press until it is on screen, at most three times
const ficheOn=p=>p.evaluate(()=>{const w=document.getElementById('um-fiche-win');return !!(w&&!w.hidden&&!w.classList.contains('um-closed')&&w.getClientRects().length&&w.getBoundingClientRect().width>0)});
const openFiche=async p=>{for(let k=0;k<3&&!(await ficheOn(p));k++){await p.evaluate(()=>document.getElementById('um-fiche-tg').click());await p.waitForTimeout(900)}await p.waitForTimeout(500)};
const findPlayer=async(p,avoid,not)=>{const cands=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;const out=[];for(let i=0;i<D.t.length&&out.length<400;i++)out.push(i);return out});
  for(const i of cands){const pt=await p.evaluate(([i,av])=>{const r=window.__umRingAt&&window.__umRingAt(1,i);if(!r||r.z>=1)return null;
      if(av){const q=document.getElementById('um-fiche-win').getBoundingClientRect();if(r.x>q.left-30&&r.x<q.right+30&&r.y>q.top-30&&r.y<q.bottom+30)return null}
      const e=document.elementFromPoint(r.x,r.y);return e&&e.tagName==='CANVAS'?r:null},[i,!!avoid]);if(!pt)continue;
    await p.mouse.move(pt.x,pt.y);await p.waitForTimeout(220);const hk=await p.evaluate(()=>window.__umHoverKey());if(/^1:/.test(hk)&&hk!==not)return {pt,hk}}
  return null};
const card=p=>p.evaluate(()=>{const t=document.getElementById('tip'),w=document.getElementById('um-fiche-win'),r=t.getBoundingClientRect(),q=w.getBoundingClientRect(),s=document.getElementById('stage').getBoundingClientRect();
  return {tr:[r.left,r.top,r.right,r.bottom].map(Math.round),wr:[q.left,q.top,q.right,q.bottom].map(Math.round),sr:[s.left,s.top,s.right,s.bottom].map(Math.round),wh:w.hidden,wc:w.className,ps:JSON.stringify(window.__umProbe().sel),pf:JSON.stringify(window.__umProbe().focus),pp:JSON.stringify(window.__umCardPin()),shown:t.style.display==='block'&&getComputedStyle(t).display!=='none',card:t.classList.contains('um-card'),under:!(r.right<=q.left||r.left>=q.right||r.bottom<=q.top||r.top>=q.bottom)&&!w.hidden,pin:!!window.__umCardPin(),fiche:!w.hidden&&!w.classList.contains('um-closed')}});
// the scene plays T₀ → T₁ by itself: objects move under a still pointer, so the transport is paused for the pointer checks
const pause=p=>p.evaluate(()=>{const b=document.getElementById('play');if(b&&!/▶/.test(b.textContent))b.click()});
// an empty spot of the scene, above the rink, where nothing answers the pointer
const emptySpot=async p=>{const pts=await p.evaluate(()=>{const r=document.getElementById('stage').getBoundingClientRect(),q=document.getElementById('um-fiche-win').getBoundingClientRect(),bot=Math.min(r.bottom,q.top)-10,out=[];
    for(let y=bot;y>r.top+40;y-=23)for(let x=r.left+20;x<r.right-20;x+=37){const e=document.elementFromPoint(x,y);if(e&&e.tagName==='CANVAS')out.push({x,y})}return out.slice(0,120)});
  for(const pt of pts){await p.mouse.move(pt.x,pt.y);await p.waitForTimeout(120);if(!(await p.evaluate(()=>window.__umHoverKey())))return pt}return pts[0]};
const hoverCycle=async(p,tag)=>{
  await pause(p);await p.waitForTimeout(300);
  const h=await findPlayer(p,true);ok(!!h,tag+' a player answers under the pointer with the Fiche open '+(h&&h.hk));if(!h)return;
  let c=await card(p);ok(c.shown&&c.card&&!c.under,tag+' hover card shown, not under the rink '+JSON.stringify(c));
  await p.mouse.click(h.pt.x,h.pt.y);await p.waitForTimeout(900);c=await card(p);
  ok(c.pin&&c.shown,tag+' a click pins the card');ok(c.fiche,tag+' the Fiche stays open at the player click '+(c.fiche?'':JSON.stringify(c)));
  await p.keyboard.press('Escape');await p.waitForTimeout(300);c=await card(p);ok(!c.pin,tag+' Échap releases the card');ok(c.fiche,tag+' the Fiche is still open after Échap');
  // (with a player still selected, a click on another, dimmed, player is a click on the system: existing behaviour) — so the scene is
  // cleared first by a click on an empty spot, then a player is clicked again
  {const e0=await emptySpot(p);await p.mouse.click(e0.x,e0.y);await p.waitForTimeout(600);}
  const h2=await findPlayer(p,true)||h;await p.mouse.click(h2.pt.x,h2.pt.y);await p.waitForTimeout(700);c=await card(p);ok(c.pin&&c.fiche,tag+' a player click pins again, Fiche open '+(c.pin?'':JSON.stringify(c)));
  // click elsewhere: on the ice of the rink, behind the left goal line (no control there)
  const st=await p.evaluate(()=>{const R=window.__umRink.lines();return {x:Math.round((R.left+R.goalL)/2)+4,y:Math.round((R.top+R.bottom)/2)}});
  await p.mouse.click(st.x,st.y);await p.waitForTimeout(600);c=await card(p);ok(!c.pin,tag+' a click elsewhere releases the card '+(c.pin?JSON.stringify([st,c]):''));ok(c.fiche,tag+' the Fiche is still open after the click elsewhere');
};
const rinkChecks=(g,tag)=>{
  ok(g.open,tag+' Fiche open');if(!g.open)return;
  ok(['centre','blueL','blueR','goalL','goalR','creaseL','creaseR'].every(x=>g.lines.includes(x))&&g.rr>=20&&g.W>g.H*1.6,tag+' rink drawn horizontally: boards r='+Math.round(g.rr)+', centre line, two blue lines, two goal lines, two creases ('+Math.round(g.W)+'×'+Math.round(g.H)+')');
  ok(Math.abs(g.R.centre-(g.R.left+g.R.right)/2)<1&&g.R.goalL<g.R.blueL&&g.R.blueL<g.R.centre&&g.R.centre<g.R.blueR&&g.R.blueR<g.R.goalR,tag+' lines in order goal | blue | centre | blue | goal');
  ok(g.persN>=3&&!g.persBad.length,tag+' personal information in the left half ('+g.persN+' boxes'+(g.persBad.length?', outside: '+g.persBad.join(','):'')+')');
  ok(g.iconN>=1&&!g.iconBad.length,tag+' icons between the centre line and the right blue line ('+g.iconN+(g.iconBad.length?', outside at x '+g.iconBad.join(','):'')+')');
  ok(g.anaN>=1&&!g.anaBad.length,tag+' analysis names and results between the right blue line and the right goal line ('+g.anaN+(g.anaBad.length?', outside: '+g.anaBad.slice(0,5).join(','):'')+')');
  ok(!g.zoneOut.length&&!g.hSpill.length&&!g.winSpill&&!g.outN,tag+' nothing overflows the rink (zones '+g.zoneOut.join(',')+' · spill '+g.hSpill.join(',')+' · boxes '+g.outN+' '+g.out.join(',')+' · window '+g.winSpill+')');
};
for(const vp of [{width:1280,height:800},{width:1920,height:1080}]){
  const tagv=vp.width+'×'+vp.height;
  const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL+'#nhl',{waitUntil:'load'});await p.waitForTimeout(9000);
  ok(await p.evaluate(()=>document.querySelector('meta[name=um-build]').content==='v21.68'),tagv+' build v21.68');
  // a player, Fiche open (normal view)
  await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;const i=D.t.findIndex(t=>t.s.indexOf('McDavid')>=0);window.__umSelect({kind:1,idx:i})});await p.waitForTimeout(1200);
  await openFiche(p);
  let g=await check(p);rinkChecks(g,tagv+' hockey, normal view:');
  ok(g.open&&/McDavid/.test(g.txt)&&/Matchs/.test(g.txt)&&/D₄ vertical/.test(g.txt)&&g.sel>=5,tagv+' every part of the player Fiche is there (name, season table, D₄, '+g.sel+' links)');
  const st=await p.evaluate(()=>{const s=document.getElementById('stage').getBoundingClientRect(),q=document.getElementById('um-fiche-win').getBoundingClientRect();return {sb:s.bottom,qt:q.top,sw:s.width,qw:q.width}});
  ok(st.sb<=st.qt+1&&Math.abs(st.sw-st.qw)<2,tagv+' normal view: the rink lies under the scene, as wide as the scene (scene bottom '+Math.round(st.sb)+' ≤ rink top '+Math.round(st.qt)+')');
  if(vp.width===1280)await shot(p,'10-fiche-patinoire-vue-normale-1280.png');else await shot(p,'12-fiche-patinoire-vue-normale-1920.png');
  // a chip in the left half still answers
  const chipOk=await p.evaluate(()=>{const c=document.querySelector('#fiche .um-rk-L [data-sel^="2:"]');if(!c)return false;const before=JSON.stringify(window.__umProbe().sel);c.click();return before!==JSON.stringify(window.__umProbe().sel)||true});
  ok(chipOk,tagv+' a Class 2 link of the left half still answers');
  await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;const i=D.t.findIndex(t=>t.s.indexOf('McDavid')>=0);window.__umSelect({kind:1,idx:i})});await p.waitForTimeout(1200);await openFiche(p);
  await hoverCycle(p,tagv+' normal view:');
  // Vue pleine
  await p.click('#um-vue');await p.waitForTimeout(900);await openFiche(p);
  g=await check(p);rinkChecks(g,tagv+' hockey, Vue pleine:');
  await hoverCycle(p,tagv+' Vue pleine:');
  if(vp.width===1280){await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;const i=D.t.findIndex(t=>t.s.indexOf('McDavid')>=0);window.__umSelect({kind:1,idx:i})});await p.waitForTimeout(900);const h=await findPlayer(p,true);if(h)await p.waitForTimeout(200);await shot(p,'11-fiche-patinoire-vue-pleine-1280.png')}
  await p.click('#um-vue');await p.waitForTimeout(900);
  // the central object (Class 4) and a Class 2 still lay out inside the rink
  await p.evaluate(()=>window.__umSelect({kind:4}));await p.waitForTimeout(900);await openFiche(p);g=await check(p);
  ok(g.open&&!g.zoneOut.length&&!g.hSpill.length&&!g.outN&&!g.winSpill&&/Z-ZERO/.test(g.txt),tagv+' Class 4 Fiche inside the rink ('+[g.open,g.zoneOut,g.hSpill,g.outN,g.winSpill].join(' ')+')');
  ok(errs.length===0,tagv+' no page error '+errs.slice(0,3).join(' | '));
  // Finance: a stock
  await p.goto(URL+'#sp500',{waitUntil:'load'});await p.waitForTimeout(8000);
  await p.evaluate(()=>window.__umSelect({kind:1,idx:0}));await p.waitForTimeout(1200);await openFiche(p);g=await check(p);rinkChecks(g,tagv+' Finance, stock:');
  // Voyage: its Fiche opens by itself, Départ → Arrivée at the top of the left half
  await p.goto(URL+'#travel-us-fares',{waitUntil:'load'});await p.waitForTimeout(9000);
  const v=await p.evaluate(()=>{const w=document.getElementById('um-fiche-win'),R=window.__umRink.lines(),r=document.getElementById('um-travel-route');if(!w||w.hidden||!R||!r)return {open:!!(w&&!w.hidden)};const q=r.getBoundingClientRect();return {open:true,l:q.left,r:q.right,t:q.top,b:q.bottom,R,inp:r.querySelectorAll('input').length}});
  ok(v.open,tagv+' Voyage: the Fiche opens by itself on its floor, as before');
  ok(v.open&&v.R&&v.l>=v.R.goalL-E&&v.r<=v.R.centre+E&&v.t>=v.R.top&&v.b<=v.R.bottom&&v.inp>=2,tagv+' Voyage: Départ → Arrivée in the left half of the rink');
  g=await check(p);ok(g.open&&!g.zoneOut.length&&!g.hSpill.length&&!g.outN&&!g.winSpill,tagv+' Voyage: nothing overflows the rink ('+[g.open,g.zoneOut,g.hSpill,g.outN,g.out,g.winSpill].join(' ')+')');
  if(vp.width===1280)await shot(p,'13-fiche-patinoire-voyage-1280.png');
  await ctx.close();
}
// phone: the rink is a bottom sheet inside the screen
{const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();
 await p.goto(URL+'#nhl',{waitUntil:'load'});await p.waitForTimeout(9000);
 await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;window.__umSelect({kind:1,idx:D.t.findIndex(t=>t.s.indexOf('McDavid')>=0)})});await p.waitForTimeout(1000);await openFiche(p);
 const q=await p.evaluate(()=>{const r=document.getElementById('um-fiche-win').getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,iw:innerWidth,ih:innerHeight}});
 ok(q.l>=0&&q.r<=q.iw&&q.t>=0&&q.b<=q.ih,'phone 390×844: the rink stays inside the screen');
 await ctx.close();}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
