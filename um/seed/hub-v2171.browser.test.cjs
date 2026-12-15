// Browser test, v21.71 (adjusted in v21.72: card width 680, height = its content, no inner rink box, Finance = no frame, checked in hub-v2172) — the « terrain » template of the hover card (Éric, voix, 13 déc. 2026, 18 h 47). YB1.
// Usage: node hub-v2171.browser.test.cjs URL [shots dir]   (URL = the /um/ page)
// The v21.69 rink becomes one instance of a terrain frame (um/engine/terrain.js, window.UM_TERRAIN). For every wired sport or field:
// the right terrain frame (data-terrain + its own markings in the background), the two halves and their contents (left: name, category
// and class, position rink on hockey, members on a Class 2; right: the 10 attributes, icon before name and result, % or [INCOMPLET], the
// former tip lines), nothing outside the frame (each rounded corner read from the CSS), size ≤ 460 × 220, inside the view; pin (gold
// border), Échap releases, a click elsewhere releases. Hockey keeps the v21.69 rink exactly (base CSS, no generated rule). The registry
// terrains with no object on the Hub yet (court, rugby, oval) are checked on the frame only.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL [shots]');process.exit(2)}
const D=process.argv[3]||'';if(D)require('fs').mkdirSync(D,{recursive:true});
const MAXW=680,MAXH=900,GOLD='rgb(232, 200, 114)';
const MARKS={rink:["x1='100'","x1='75'","x1='125'","M11 36.5","M189 36.5"],pitch:["id='t-pitch'","id='halfway'","id='centre'","id='box-l'","id='box-r'","id='goal-l'","id='goal-r'"],
  gridiron:["id='t-gridiron'","id='endzone-l'","id='endzone-r'","id='goal-l'","id='goal-r'","id='midfield'"],diamond:["id='t-diamond'","id='infield'","id='foul-lines'","id='mound'","id='warning-track'"],
  court:["id='t-court'","id='halfway'","id='key-l'","id='key-r'","id='three-l'","id='three-r'"],rugby:["id='t-rugby'","id='try-l'","id='try-r'","id='l22-l'","id='halfway'","id='posts'"],
  oval:["id='t-oval'","id='boundary'","id='inner-circle'","id='strip'","id='creases'"],galerie:["id='t-galerie'","id='canvas-l'","id='canvas-r'"],
  piste:["id='t-piste'","id='edges'","id='centreline'","id='threshold-l'","id='threshold-r'"],neutre:["id='t-neutre'","id='divider'"],tableau:["id='t-tableau'","id='divider'","id='chalk-tray'"]};
const geo=p=>p.evaluate(()=>{const t=document.getElementById('tip');const E=1.5;
  if(!t||t.style.display!=='block'||!t.classList.contains('um-card'))return {shown:false};
  const r=t.getBoundingClientRect(),cs=getComputedStyle(t),L=t.querySelector(':scope>.crk-l'),R=t.querySelector(':scope>.crk-r');
  let bg=cs.backgroundImage.replace(/url\("([^"]*)"\)/g,(m,u)=>{try{return 'url("'+decodeURIComponent(u)+'")'}catch(e){return m}});bg=bg.replace(/%23/g,'#').replace(/\\?"/g,"'");
  const px=(v,full)=>/%/.test(v)?parseFloat(v)/100*full:parseFloat(v)||0;
  const cr=n=>{const a=cs[n].split(' ');return {x:px(a[0],r.width),y:px(a[1]||a[0],r.height)}};
  const C={tl:cr('borderTopLeftRadius'),tr:cr('borderTopRightRadius'),bl:cr('borderBottomLeftRadius'),br:cr('borderBottomRightRadius')};
  const inF=(x,y)=>{if(x<r.left-E||x>r.right+E||y<r.top-E||y>r.bottom+E)return false;const top=y<r.top+r.height/2,lef=x<r.left+r.width/2,c=C[(top?'t':'b')+(lef?'l':'r')];
    if(!c.x||!c.y)return true;const cx=lef?Math.max(x,r.left+c.x):Math.min(x,r.right-c.x),cy=top?Math.max(y,r.top+c.y):Math.min(y,r.bottom-c.y);if(cx===x||cy===y)return true;
    const dx=(x-cx)/c.x,dy=(y-cy)/c.y;return dx*dx+dy*dy<=1+3*E/Math.min(c.x,c.y)};
  const vis=e=>{const q=e.getBoundingClientRect();return q.width>0&&q.height>0&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'};
  const zones=[L,R].filter(Boolean);
  const zoneOut=zones.filter(z=>{const q=z.getBoundingClientRect();return !(inF(q.left,q.top)&&inF(q.right,q.top)&&inF(q.left,q.bottom)&&inF(q.right,q.bottom))}).map(z=>z.className);
  const spill=zones.filter(z=>(z.scrollWidth>z.clientWidth+1&&!/auto|scroll|hidden/.test(getComputedStyle(z).overflowX))||(z.scrollHeight>z.clientHeight+1&&!/auto|scroll/.test(getComputedStyle(z).overflowY))).map(z=>z.className);
  const stray=[...t.children].filter(e=>e!==L&&e!==R&&!e.classList.contains('cpos')&&vis(e)).map(e=>e.tagName+'.'+e.className);
  const out=[];zones.forEach(z=>{const s=z.getBoundingClientRect();[...z.querySelectorAll('*')].filter(vis).forEach(e=>{const q=e.getBoundingClientRect(),c={l:Math.max(q.left,s.left),r:Math.min(q.right,s.right),t:Math.max(q.top,s.top),b:Math.min(q.bottom,s.bottom)};
    if(c.r<=c.l||c.b<=c.t)return;if(!(inF(c.l,c.t)&&inF(c.r,c.t)&&inF(c.l,c.b)&&inF(c.r,c.b)))out.push(e.tagName+'.'+e.className)})});
  const lr=L&&L.getBoundingClientRect(),rr=R&&R.getBoundingClientRect();
  const cas=R?[...R.querySelectorAll('.ca')]:[];
  const order=cas.filter(a=>{const i=a.querySelector('img'),n=a.querySelector('.cn'),v=a.querySelector('b');if(!i||!n||!v)return true;const qi=i.getBoundingClientRect(),qn=n.getBoundingClientRect(),qv=v.getBoundingClientRect();return !(qi.right<=qn.left+1&&qn.left<qv.right)}).length;
  const res=R?[...R.querySelectorAll('.ca b')].map(e=>e.textContent.trim()):[];
  const fs=[...t.querySelectorAll('.ca,.ck,.ch,.cm')].map(e=>parseFloat(getComputedStyle(e).fontSize));
  return {shown:true,ter:t.dataset.terrain||'',bg,inline:t.getAttribute('style')||'',box:[r.left,r.top,r.width,r.height].map(Math.round),inVp:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,
    zones:zones.length,halves:lr&&rr?lr.right<=rr.left+6&&lr.left<r.left+r.width/2&&rr.right>r.left+r.width/2:false,zoneOut,spill,stray,outN:out.length,out:out.slice(0,4),
    left:L?{t:!!L.querySelector('.t'),name:(L.querySelector('.t')||{}).textContent||'',ck:!!L.querySelector('.ck'),cls:/Classe [123]/.test((L.querySelector('.ck')||{}).textContent||''),crink:!!(L.querySelector('.crink svg')||(L.parentElement&&L.parentElement.querySelector(':scope>.cpos svg'))),cg:L.querySelectorAll('.cg').length,cattr:!!L.querySelector('.cattr')}:null,
    right:{ca:cas.length,cattr:!!(R&&R.querySelector('.cattr')),cold:!!t.querySelector('.cold'),order,bad:res.filter(s=>!/%$/.test(s)&&s!=='[INCOMPLET]').length,incompl:res.filter(s=>s==='[INCOMPLET]').length},
    minFs:fs.length?Math.min(...fs):0,pinned:t.classList.contains('pinned'),border:cs.borderTopColor}});
const card=(g,tag,want,kind)=>{
  ok(g.shown,tag+' the card is shown');if(!g.shown)return;
  ok(g.ter===want,tag+' terrain '+want+' (data-terrain='+g.ter+')');
  const miss=(MARKS[want]||[]).filter(m=>g.bg.indexOf(m)<0);ok(/svg/.test(g.bg)&&!miss.length,tag+' its own markings in the frame'+(miss.length?' · missing '+miss.join(','):''));
  ok(g.box[2]<=MAXW+.5&&g.box[3]<=MAXH+.5,tag+' size '+g.box[2]+'×'+g.box[3]+' ≤ '+MAXW+'×'+MAXH);
  ok(g.inVp,tag+' inside the view '+JSON.stringify(g.box));
  ok(g.zones===2&&g.halves&&!g.stray.length,tag+' two halves (left · right), nothing else '+g.stray.join(','));
  ok(!g.zoneOut.length&&!g.spill.length&&!g.outN,tag+' nothing outside the frame (zones '+g.zoneOut.join(',')+' · spill '+g.spill.join(',')+' · boxes '+g.outN+' '+g.out.join(',')+')');
  if(kind==='frame')return;
  ok(g.left&&g.left.t&&g.left.ck&&g.left.cls&&!g.left.cattr&&/* v21.72: the inner rink box (.crink) is dropped */(kind!==2||g.left.cg>=1),tag+' left: name « '+(g.left&&g.left.name.slice(0,30))+' », category and class'+(kind===2?', members ('+(g.left&&g.left.cg)+')':''));
  if(kind!==3){const _k=0;ok(g.right.ca===10&&g.right.cattr&&!g.right.order,tag+' right: the 10 attributes, icon then analysis then result ('+g.right.ca+', out of order '+g.right.order+')');
    ok(!g.right.bad,tag+' every result is a % or [INCOMPLET] ('+g.right.incompl+' [INCOMPLET])')}
  ok(g.right.cold,tag+' the former tip lines are kept (v21.72: on the left half, with the basic information)');
  ok(g.minFs>=14,tag+' text ≥ 14 px (min '+g.minFs+')');
};
const go=async(p,fl)=>{await p.goto(URL+'#'+fl,{waitUntil:'load'});await p.waitForTimeout(7500);await p.waitForFunction(f=>document.getElementById('sys')&&document.getElementById('sys').value===f,fl,{timeout:15000}).catch(()=>{})};
const pause=p=>p.evaluate(()=>{const b=document.getElementById('play');if(b&&!/▶/.test(b.textContent))b.click()});
const findObj=async p=>{for(let i=0;i<400;i++){const pt=await p.evaluate(i=>{const r=window.__umRingAt&&window.__umRingAt(1,i);if(!r||r.z>=1)return null;const e=document.elementFromPoint(r.x,r.y);return e&&e.tagName==='CANVAS'?r:null},i);if(!pt)continue;
  await p.mouse.move(pt.x,pt.y);await p.waitForTimeout(200);const hk=await p.evaluate(()=>window.__umHoverKey());if(/^1:/.test(hk))return {pt,hk}}return null};
const emptySpot=async p=>{const pts=await p.evaluate(()=>{const r=document.getElementById('stage').getBoundingClientRect(),out=[];for(let y=r.top+50;y<r.bottom-40;y+=23)for(let x=r.left+20;x<r.right-20;x+=37){const e=document.elementFromPoint(x,y);if(e&&e.tagName==='CANVAS')out.push({x,y})}return out.slice(0,150)});
  for(const pt of pts){await p.mouse.move(pt.x,pt.y);await p.waitForTimeout(110);if(!(await p.evaluate(()=>window.__umHoverKey())))return pt}return {x:5,y:5}}; /* v21.72: the card is taller (its content height); with no empty spot left in the scene, click outside it */
const pinned=p=>p.evaluate(()=>!!window.__umCardPin());
const shotCard=async(p,n)=>{if(!D)return;const t=await p.$('#tip');if(t)await t.screenshot({path:D.replace(/\/?$/,'/')+n}).catch(()=>{})};
const shotDone={};
// pin / release: by the pointer when a Class 1 answers under it, else through the v21.66 hook (the same showCard path)
const pinCycle=async(p,tag,want,ref,hk)=>{
  await pause(p);await p.waitForTimeout(300);
  const h=ref?null:await findObj(p);let g;
  if(h){g=await geo(p);card(g,tag+' hover:',want,hk?'hk':1);await p.mouse.click(h.pt.x,h.pt.y);await p.waitForTimeout(800)}
  else{await p.evaluate(r=>window.__umCard(r,true),ref||{kind:1,idx:0});await p.waitForTimeout(300)}
  g=await geo(p);ok(await pinned(p)&&g.pinned&&g.border===GOLD,tag+' '+(h?'a click':'pin (hook)')+' pins the card, gold border ('+g.border+')');
  card(g,tag+' pinned:',want,ref?ref.kind:hk?'hk':1);
  if(!shotDone[want]){shotDone[want]=1;await shotCard(p,'terrain-'+want+'.png')}
  await p.keyboard.press('Escape');await p.waitForTimeout(300);ok(!(await pinned(p)),tag+' Échap releases the card');
  if(h){const e0=await emptySpot(p);if(e0){await p.mouse.click(e0.x,e0.y);await p.waitForTimeout(500)}const h2=await findObj(p)||h;await p.mouse.click(h2.pt.x,h2.pt.y);await p.waitForTimeout(700)}else{await p.evaluate(r=>window.__umCard(r,true),ref||{kind:1,idx:0})}
  ok(await pinned(p),tag+' pinned again');
  /* v21.72: the card is taller and covers more of the scene, so an « empty » canvas point can land on an object (flaky); click elsewhere = the left rail's bare background */
  await p.mouse.click(5,5);await p.waitForTimeout(600);
  ok(!(await pinned(p)),tag+' a click elsewhere releases the card');
};
const ctx=await b.newContext({viewport:{width:1280,height:800}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await go(p,'nhl');
ok(await p.evaluate(()=>!!(window.UM_TERRAIN&&window.UM_TERRAIN.registry&&typeof window.UM_TERRAIN.of==='function'&&typeof window.UM_TERRAIN.render==='function'&&document.getElementById('um-terrain-css'))),'the terrain registry and its shared renderer are loaded');
ok(await p.evaluate(()=>{const R=window.UM_TERRAIN.registry;return Object.keys(R).every(k=>{const t=R[k];return t.label&&t.svg&&t.zones&&t.zones.L&&t.zones.R&&t.icol&&t.radius})}),'every terrain carries its frame geometry, its left zone and its right zone');
ok(await p.evaluate(()=>!/data-terrain="rink"/.test(document.getElementById('um-terrain-css').textContent)),'hockey: no generated rule, the v21.69 rink CSS stays as it was');
// hockey exactly as v21.69 (pointer cycle + Class 2 + Class 3)
await pinCycle(p,'LNH (hockey) Class 1:','rink',null,true);
{await p.evaluate(()=>window.__umCard({kind:1,idx:0},true));const w=await p.evaluate(()=>{const t=document.getElementById('tip'),c=getComputedStyle(t);return {h:t.offsetHeight,r:c.borderTopLeftRadius,inl:t.getAttribute('style')}});
 ok(w.h>0&&w.h<=220&&/14%/.test(w.r)&&/33%/.test(w.r),'LNH (v21.73, Éric 14 déc. 19 h 33): the rink card keeps its v21.71 size ('+w.h+' px ≤ 220), the v21.69 corners 14% / 33% ('+w.r+')');await p.evaluate(()=>window.__umCardUnpin())}
for(const k of [2,3]){await p.evaluate(k=>window.__umCard({kind:k,idx:0},true),k);card(await geo(p),'LNH Class '+k+':','rink',k);await p.evaluate(()=>window.__umCardUnpin())}
// every other wired floor
const FLOORS=[['nfl','gridiron'],['mlb','diamond'],['football','pitch'],['fb-eng1','pitch'],['music','galerie'],['moma','galerie'],['cleveland','galerie'],['sante-pays','neutre'],['travel-us','piste'],['sp500','tableau']] /* v21.72: Finance (sp500) is the translucent blackboard (Éric, 14 déc. 17 h 11; replaces « no frame », 4 h 35) */;
for(const [fl,want] of FLOORS){await go(p,fl);const sys=await p.evaluate(()=>document.getElementById('sys').value);ok(sys===fl,fl+': floor open ('+sys+')');
  await pinCycle(p,fl+' Class 1:',want);
  const k3=await p.evaluate(()=>{try{window.__umCard({kind:3,idx:0},true);return true}catch(e){return false}});if(k3){card(await geo(p),fl+' Class 3:',want,3);await p.evaluate(()=>window.__umCardUnpin())}}
// the Sports floor: each sport's Class 2 gets its own terrain, by the name already shown
await go(p,'sports');
{const names=await p.evaluate(()=>{const o=[];for(let i=0;i<20;i++){try{window.__umCard({kind:2,idx:i},false);const t=document.getElementById('tip');o.push({i,name:(t.querySelector('.crk-l .t')||{}).textContent||'',ter:t.dataset.terrain})}catch(e){break}}return o});
 const exp={LNH:'rink',FIFA:'pitch',NFL:'gridiron',MLB:'diamond'};
 for(const [n,want] of Object.entries(exp)){const c=names.find(x=>x.name===n);ok(!!c,'Sports: the '+n+' Class 2 exists');if(!c)continue;await pinCycle(p,'Sports · '+n+' Class 2:',want,{kind:2,idx:c.i})}
 const env=names.filter(x=>!exp[x.name]);ok(env.length>=1&&env.every(x=>x.ter==='neutre'),'Sports: the envelopes ('+env.map(x=>x.name).join(', ')+') take the neutral frame');
 const ph=await p.evaluate(()=>window.__umSportPlaceholders?window.__umSportPlaceholders().placeholders.map(x=>x.name):[]);
 console.log('info Sports placeholders (no card, [INCOMPLET]): '+ph.join(', '))}
// registry terrains with no object on the Hub yet: frame only, on a real card
await go(p,'nhl');
for(const want of ['court','rugby','oval']){await p.evaluate(w=>{window.__umCard({kind:1,idx:0},true);document.getElementById('tip').dataset.terrain=w},want);await p.waitForTimeout(150);
  const g=await geo(p);card(g,want+' (registry, no object yet):',want,'frame');card(g,want+' (registry, contents):',want,1);ok(g.border===GOLD,want+': pinned gold border');
  if(!shotDone[want]){shotDone[want]=1;await shotCard(p,'terrain-'+want+'.png')}
  await p.keyboard.press('Escape');await p.waitForTimeout(250);ok(!(await pinned(p)),want+': Échap releases')}
ok(errs.length===0,'no page error '+errs.slice(0,3).join(' | '));
await ctx.close();
// full view with the Fiche open, on a non-hockey terrain
{const c2=await b.newContext({viewport:{width:1280,height:800}});const q=await c2.newPage();await go(q,'nfl');
 await q.click('#um-vue');await q.waitForTimeout(900);
 for(let k=0;k<3;k++){const on=await q.evaluate(()=>{const w=document.getElementById('um-fiche-win');return !!(w&&!w.hidden&&w.getClientRects().length)});if(on)break;await q.evaluate(()=>document.getElementById('um-fiche-tg').click());await q.waitForTimeout(900)}
 await pinCycle(q,'NFL Vue pleine, Fiche open:','gridiron');await c2.close()}
// phone
{const c3=await b.newContext({viewport:{width:390,height:844}});const q=await c3.newPage();await go(q,'mlb');await q.evaluate(()=>window.__umCard({kind:1,idx:0},true));const g=await geo(q);
 ok(g.shown&&g.inVp&&!g.outN&&!g.zoneOut.length&&g.ter==='diamond','phone 390×844: the diamond card stays inside the screen, nothing outside the frame '+JSON.stringify(g.box));await c3.close()}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
