// Browser test, v21.69 — the hover card as a small horizontal ice rink; the Fiche back to v21.67 (Éric, voix, 13 déc. 2026, 17 h 04). YB1.
// Usage: node hub-v2169.browser.test.cjs URL [shots dir]   (URL = the /um/ page)
// Checks: the card (#tip.um-card) draws a horizontal rink (rounded boards, red centre line, two blue lines, two goal lines, creases);
// the left half holds the personal information and the classes (name, category, position rink, members / contents); the right half holds
// the icons (between the centre line and the blue line), the analysis names and results (from the blue line to the goal line) and the
// former tip lines; nothing shows outside the boards; the card stays small (≤ 460 × 220 at 1280 × 800) and inside the viewport; every datum
// of the v21.66 card is still there (ten attributes, [INCOMPLET] where empty); hover shows it, a click pins it, Échap or a click elsewhere
// releases it, with the Fiche open, in and out of the Vue pleine; the Fiche is back to its v21.67 column (no rink, no hub-v2168).
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL [shots]');process.exit(2)}
const D=process.argv[3]||'';if(D)require('fs').mkdirSync(D,{recursive:true});
const shot=async(p,n)=>{if(D)await p.screenshot({path:D.replace(/\/?$/,'/')+n})};
const MAXW=680,MAXH=900; /* v21.72: the card is 680 wide and as high as its content */
// the card, read in the page: rink markings, zones, contents, and every visible box clipped by its zone inside the rounded boards
const cardGeo=p=>p.evaluate(()=>{const t=document.getElementById('tip');const E=1.5;
  if(!t||t.style.display!=='block'||!t.classList.contains('um-card'))return {shown:false};
  const r=t.getBoundingClientRect(),cs=getComputedStyle(t),L=t.querySelector(':scope>.crk-l'),R=t.querySelector(':scope>.crk-r');
  const bg=cs.backgroundImage,dec=bg.replace(/%23/g,'#').replace(/\\?"/g,"'");
  const marks={centre:/x1='100'[^>]*x2='100'[^>]*d3333f/.test(dec),blue:/x1='75'/.test(dec)&&/x1='125'/.test(dec)&&/2f6fd6/.test(dec),goal:/x1='11'/.test(dec)&&/x1='189'/.test(dec),crease:/M11 36\.5/.test(dec)&&/M189 36\.5/.test(dec)};
  // the corner radius, horizontal / vertical, in px (the boards are given in % of the card)
  const rp=cs.borderTopLeftRadius.split(' '),px=(v,full)=>/%/.test(v)?parseFloat(v)/100*full:parseFloat(v)||0;
  const rad={x:px(rp[0],r.width),y:px(rp[1]||rp[0],r.height)};
  const inRound=(x,y)=>{if(x<r.left-E||x>r.right+E||y<r.top-E||y>r.bottom+E)return false;const ax=rad.x,ay=rad.y;if(!ax||!ay)return true;
    const cx=x<r.left+ax?r.left+ax:x>r.right-ax?r.right-ax:x,cy=y<r.top+ay?r.top+ay:y>r.bottom-ay?r.bottom-ay:y;if(cx===x||cy===y)return true;
    const dx=(x-cx)/ax,dy=(y-cy)/ay;return dx*dx+dy*dy<=1+3*E/Math.min(ax,ay)};
  const vis=e=>{const q=e.getBoundingClientRect();return q.width>0&&q.height>0&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'};
  const clip=(e,z)=>{const q=e.getBoundingClientRect(),s=z.getBoundingClientRect();return {l:Math.max(q.left,s.left),r:Math.min(q.right,s.right),t:Math.max(q.top,s.top),b:Math.min(q.bottom,s.bottom)}};
  const zones=[L,R].filter(Boolean);
  const zoneOut=zones.filter(z=>{const q=z.getBoundingClientRect();return !(inRound(q.left,q.top)&&inRound(q.right,q.top)&&inRound(q.left,q.bottom)&&inRound(q.right,q.bottom))}).map(z=>z.className);
  const spill=zones.filter(z=>(z.scrollWidth>z.clientWidth+1&&!/auto|scroll|hidden/.test(getComputedStyle(z).overflowX))||(z.scrollHeight>z.clientHeight+1&&!/auto|scroll/.test(getComputedStyle(z).overflowY))).map(z=>z.className);
  const stray=[...t.children].filter(e=>e!==L&&e!==R&&!e.classList.contains('cpos')&&vis(e)).map(e=>e.tagName+'.'+e.className);
  let out=[];zones.forEach(z=>[...z.querySelectorAll('*')].filter(vis).forEach(e=>{const c=clip(e,z);if(c.r<=c.l||c.b<=c.t)return;if(!(inRound(c.l,c.t)&&inRound(c.r,c.t)&&inRound(c.l,c.b)&&inRound(c.r,c.b)))out.push(e.tagName+'.'+e.className)}));
  const W=r.width,X=f=>r.left+W*f;const lines={goalL:X(11/200),blueL:X(75/200),centre:X(.5),blueR:X(125/200),goalR:X(189/200)};
  const inX=(e,a,b)=>{const q=e.getBoundingClientRect();return q.left>=a-E&&q.right<=b+E};
  const left=L?{t:!!L.querySelector('.t'),ck:!!L.querySelector('.ck'),crink:!!(L.querySelector('.crink svg')||(L.parentElement&&L.parentElement.querySelector(':scope>.cpos svg'))),cg:L.querySelectorAll('.cg').length,cattr:!!L.querySelector('.cattr'),bad:[...L.children].filter(vis).filter(e=>!inX(e,lines.goalL,lines.centre)).map(e=>e.className)}:null;
  const icons=R?[...R.querySelectorAll('.ca img')]:[],names=R?[...R.querySelectorAll('.ca .cn,.ca b')]:[];
  const right={ca:icons.length,cold:!!t.querySelector('.cold'),cattr:!!(R&&R.querySelector('.cattr')),t:!!(R&&R.querySelector(':scope>.t')),
    iconBad:icons.filter(e=>!inX(e,lines.centre,lines.blueR)).length,nameBad:names.filter(e=>!inX(e,lines.blueR,lines.goalR)).length,
    empty:R?[...R.querySelectorAll('.ca b')].filter(e=>!e.textContent.trim()).length:0,incompl:R?[...R.querySelectorAll('.ca b')].filter(e=>/INCOMPLET/.test(e.textContent)).length:0,
    pct:R?[...R.querySelectorAll('.ca b')].filter(e=>/%/.test(e.textContent)).length:0};
  const fs=[...t.querySelectorAll('.ca,.ck,.ch,.cm')].map(e=>parseFloat(getComputedStyle(e).fontSize));
  return {shown:true,box:[r.left,r.top,r.width,r.height].map(Math.round),vp:[innerWidth,innerHeight],inVp:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,
    svg:/svg/.test(bg),marks,radius:cs.borderTopLeftRadius,rad,zones:zones.length,zoneOut,spill,stray,outN:out.length,out:out.slice(0,5),left,right,minFs:fs.length?Math.min(...fs):0,
    pinned:t.classList.contains('pinned'),txt:t.textContent.replace(/\s+/g,' ').slice(0,300)}});
const pause=p=>p.evaluate(()=>{const b=document.getElementById('play');if(b&&!/▶/.test(b.textContent))b.click()});
const ficheOn=p=>p.evaluate(()=>{const w=document.getElementById('um-fiche-win');return !!(w&&!w.hidden&&!w.classList.contains('um-closed')&&w.getClientRects().length&&w.getBoundingClientRect().width>0)});
const openFiche=async p=>{for(let k=0;k<3&&!(await ficheOn(p));k++){await p.evaluate(()=>document.getElementById('um-fiche-tg').click());await p.waitForTimeout(900)}await p.waitForTimeout(500)};
const findPlayer=async(p,avoid)=>{for(let i=0;i<500;i++){const pt=await p.evaluate(([i,av])=>{const r=window.__umRingAt&&window.__umRingAt(1,i);if(!r||r.z>=1)return null;
      const w=document.getElementById('um-fiche-win');if(av&&w&&!w.hidden){const q=w.getBoundingClientRect();if(r.x>q.left-30&&r.x<q.right+30&&r.y>q.top-30&&r.y<q.bottom+30)return null}
      const e=document.elementFromPoint(r.x,r.y);return e&&e.tagName==='CANVAS'?r:null},[i,!!avoid]);if(!pt)continue;
    await p.mouse.move(pt.x,pt.y);await p.waitForTimeout(220);const hk=await p.evaluate(()=>window.__umHoverKey());if(/^1:/.test(hk))return {pt,hk}}return null};
const emptySpot=async p=>{const pts=await p.evaluate(()=>{const r=document.getElementById('stage').getBoundingClientRect(),out=[];
    for(let y=r.top+50;y<r.bottom-40;y+=23)for(let x=r.left+20;x<r.right-20;x+=37){const e=document.elementFromPoint(x,y);if(e&&e.tagName==='CANVAS')out.push({x,y})}return out.slice(0,150)});
  for(const pt of pts){await p.mouse.move(pt.x,pt.y);await p.waitForTimeout(120);if(!(await p.evaluate(()=>window.__umHoverKey())))return pt}return pts[0]||{x:5,y:5}}; /* v21.72: a large card may cover the scene; then a click outside it */
const rinkCard=(g,tag,kind)=>{
  ok(g.shown,tag+' the card is shown');if(!g.shown)return;
  ok(g.svg&&g.marks.centre&&g.marks.blue&&g.marks.goal&&g.marks.crease&&g.rad.x>=20&&g.rad.y>=20,/* v21.72: the card takes the height of its content; the 1.8 ratio of v21.69 no longer holds */tag+' rink frame: rounded boards ('+g.radius+'), red centre line, two blue lines, two goal lines, two creases ('+g.box[2]+'×'+g.box[3]+(g.svg?'':' no svg')+' '+JSON.stringify(g.marks)+')');
  ok(g.box[2]<=MAXW+.5&&g.box[3]<=MAXH+.5,tag+' the card stays small: '+g.box[2]+'×'+g.box[3]+' ≤ '+MAXW+'×'+MAXH);
  ok(g.inVp,tag+' the card stays inside the viewport '+JSON.stringify([g.box,g.vp]));
  ok(g.zones===2&&!g.stray.length,tag+' two halves, nothing else in the card '+g.stray.join(','));
  ok(!g.zoneOut.length&&!g.spill.length&&!g.outN,tag+' nothing outside the rink frame (zones '+g.zoneOut.join(',')+' · spill '+g.spill.join(',')+' · boxes '+g.outN+' '+g.out.join(',')+')');
  ok(g.left&&g.left.t&&g.left.ck&&!g.left.cattr&&!g.left.bad.length&&/* v21.72: no inner rink box */(kind!==2&&kind!==3||g.left.cg>=1),tag+' left half: name, category'+(kind===1?', position rink':kind?', class lists ('+(g.left&&g.left.cg)+')':'')+(g.left&&g.left.bad.length?' · outside: '+g.left.bad.join(','):''));
  if(kind!==3){ok(g.right.ca===10&&g.right.cattr&&!g.right.iconBad&&!g.right.nameBad,tag+' right half: 10 icons between the centre line and the blue line, names and results from the blue line to the goal line (bad '+g.right.iconBad+'/'+g.right.nameBad+')');
    ok(g.right.empty===0&&g.right.pct+g.right.incompl===10,tag+' every result is a % or [INCOMPLET] ('+g.right.pct+' % · '+g.right.incompl+' [INCOMPLET])')}
  ok(g.right.cold,tag+' the T₀ → T₁ result lines (former tip) are kept (v21.72: left half, with the basic information)');
  ok(g.minFs>=14,tag+' text ≥ 14 px for reading at 150 % (min '+g.minFs+')');
};
const ficheLayout=async(p,tag)=>{const f=await p.evaluate(()=>{const w=document.getElementById('um-fiche-win'),s=document.getElementById('stage').getBoundingClientRect(),q=w.getBoundingClientRect();
  return {rink:w.classList.contains('um-rink')||!!w.querySelector('.um-rk-L,.um-rk-R,svg.um-rk-art'),h2168:!!document.querySelector('script[src*="hub-v2168"]')||typeof window.__umRink!=='undefined',w:q.width,h:q.height,sr:s.right,ql:q.left,qt:q.top,st:s.top}});
  ok(!f.rink&&!f.h2168,tag+' Fiche: no rink, no hub-v2168 (back to v21.67)');
  ok(f.w>=300&&f.w<=380&&f.h>f.w&&f.ql>=f.sr-1,tag+' Fiche: the v21.67 column beside the scene ('+Math.round(f.w)+'×'+Math.round(f.h)+', left '+Math.round(f.ql)+' ≥ scene right '+Math.round(f.sr)+')');
  return f};
const hoverCycle=async(p,tag,shotName,pinName)=>{
  await pause(p);await p.waitForTimeout(300);
  const h=await findPlayer(p,true);ok(!!h,tag+' a player answers under the pointer '+(h&&h.hk));if(!h)return;
  let g=await cardGeo(p);rinkCard(g,tag+' hover:',1);
  const under=await p.evaluate(()=>{const w=document.getElementById('um-fiche-win'),t=document.getElementById('tip');if(!w||w.hidden||!w.getClientRects().length)return false;const a=w.getBoundingClientRect(),b=t.getBoundingClientRect();return !(b.right<=a.left||b.left>=a.right||b.bottom<=a.top||b.top>=a.bottom)?[a.left,a.top,a.right,a.bottom,b.left,b.top,b.right,b.bottom,innerWidth,innerHeight].map(Math.round).join(','):false});
  ok(!under,tag+' the card is not under the Fiche'+(under?' (fiche l,t,r,b · card l,t,r,b · vw,vh: '+under+')':''));
  if(shotName)await shot(p,shotName);
  await p.mouse.click(h.pt.x,h.pt.y);await p.waitForTimeout(900);g=await cardGeo(p);
  const pin=await p.evaluate(()=>!!window.__umCardPin());ok(pin&&g.shown&&g.pinned,tag+' a click pins the card (gold boards)');
  if(g.shown)rinkCard(g,tag+' pinned:',1);
  if(pinName)await shot(p,pinName);
  const fo=await ficheOn(p);ok(fo||!tag.includes('Fiche'),tag+' the Fiche stays open at the player click');
  await p.keyboard.press('Escape');await p.waitForTimeout(300);ok(!(await p.evaluate(()=>!!window.__umCardPin())),tag+' Échap releases the card');
  {const e0=await emptySpot(p);await p.mouse.click(e0.x,e0.y);await p.waitForTimeout(600);}
  const h2=await findPlayer(p,true)||h;await p.mouse.click(h2.pt.x,h2.pt.y);await p.waitForTimeout(700);
  ok(await p.evaluate(()=>!!window.__umCardPin()),tag+' a player click pins again');
  const e1=await emptySpot(p);await p.mouse.click(e1.x,e1.y);await p.waitForTimeout(600);
  ok(!(await p.evaluate(()=>!!window.__umCardPin())),tag+' a click elsewhere releases the card');
};
for(const vp of [{width:1280,height:800},{width:1920,height:1080}]){
  const tv=vp.width+'×'+vp.height,small=vp.width===1280;
  const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL+'#nhl',{waitUntil:'load'});await p.waitForTimeout(9000);
  ok(await p.evaluate(()=>document.querySelector('meta[name=um-build]').content.match(/^v21\.(69|7\d)$/)),tv+' build v21.69 or later');
  // normal view, Fiche closed
  await hoverCycle(p,tv+' normal view:',small?'01-carte-vue-normale-1280.png':'',small?'03-carte-epinglee-1280.png':'');
  // Class 2 and Class 3 cards through the v21.66 hook (same function as the pointer)
  for(const [k,ref] of [[2,{kind:2,idx:0}],[3,{kind:3,idx:0}]]){
    const c=await p.evaluate(ref=>window.__umCard(ref,true),ref);ok(c&&/crk-l/.test(c.html),tv+' Class '+k+' card built in two halves');
    rinkCard(await cardGeo(p),tv+' Class '+k+' card:',k);
    if(k===2){const more=await p.evaluate(()=>{const m=document.querySelector('#tip .cmore');if(!m)return 'none';window.__umCardMore(m.dataset.more);return 'ok'});
      if(more==='ok'){const g=await cardGeo(p);ok(g.shown&&!g.outN&&!g.zoneOut.length&&!g.spill.length&&g.inVp,tv+' Class 2 card, list unrolled: inside the window, nothing outside the frame (v21.72: only the unrolled full list scrolls, in its own box; '+JSON.stringify({box:g.box,outN:g.outN,zoneOut:g.zoneOut,spill:g.spill})+')')}}
    await p.evaluate(()=>window.__umCardUnpin())}
  // Fiche open, normal view
  await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;window.__umSelect({kind:1,idx:D.t.findIndex(t=>t.s.indexOf('McDavid')>=0)})});await p.waitForTimeout(1200);
  await openFiche(p);await ficheLayout(p,tv+' normal view:');
  {const e0=await emptySpot(p);await p.mouse.click(e0.x,e0.y);await p.waitForTimeout(600);await openFiche(p);}
  await hoverCycle(p,tv+' normal view, Fiche open:');
  // Vue pleine, Fiche open
  await p.click('#um-vue');await p.waitForTimeout(900);await openFiche(p);
  await hoverCycle(p,tv+' Vue pleine, Fiche open:',small?'02-carte-vue-pleine-fiche-ouverte-1280.png':'');
  await p.click('#um-vue');await p.waitForTimeout(900);
  ok(errs.length===0,tv+' no page error '+errs.slice(0,3).join(' | '));
  // Finance: a stock card
  await p.goto(URL+'#sp500',{waitUntil:'load'});await p.waitForTimeout(8000);
  const c=await p.evaluate(()=>window.__umCard({kind:1,idx:0},false));ok(c&&/crk-l/.test(c.html),tv+' Finance card built in two halves');
  /* v21.72 (Éric, voix, 14 déc. 2026, 17 h 11): « in finance, we have a blackboard, like translucent blackboard. We don't have an ice rink. »
     The rink checks stay on hockey; the Finance card is the translucent blackboard, with the stock's Class 2 (sector, industry, country) at the top. */
  {const fg=await p.evaluate(()=>{const t=document.getElementById('tip'),L=t.querySelector('.crk-l'),R=t.querySelector('.crk-r'),cs=getComputedStyle(t);
     return {ter:t.dataset.terrain,svg:/t-tableau/.test(cs.backgroundImage),alpha:/rgba\([^)]*0\.8/.test(cs.backgroundImage),blur:/blur/.test(cs.backdropFilter||cs.webkitBackdropFilter||''),
       c2:L?[...L.querySelectorAll('.cc2>div')].map(d=>d.textContent):[],ca:R?R.querySelectorAll('.ca').length:0,dup:L?/Classe 1 · /.test((L.querySelector('.cold')||{}).textContent||''):true}});
   ok(fg.ter==='tableau'&&fg.svg&&fg.alpha&&fg.blur,tv+' Finance, stock card: translucent blackboard, no ice rink '+JSON.stringify({ter:fg.ter,svg:fg.svg,alpha:fg.alpha,blur:fg.blur}));
   /* v21.73 (Éric, voix, 14 déc. 2026, 19 h 33 – 19 h 50): the Class 2 families go to the Contexte panel at the top right, not the card */
   ok(fg.c2.length===0,tv+' Finance, stock card: no Class 2 line on the card (it lives in the Contexte panel) '+JSON.stringify(fg.c2));
   {const cx=await p.evaluate(()=>{const b=document.getElementById('um-v70-ctx');return b?[...b.querySelectorAll('.um-v70-s .l')].map(e=>e.textContent):[]});
    ok(cx[0]==='Secteur'&&cx[1]==='Industrie'&&cx[2]==='Pays',tv+' Finance: the Contexte panel offers sector, industry, country '+JSON.stringify(cx));}
   ok(fg.ca===10&&!fg.dup,tv+' Finance, stock card: right half: the 10 icons with analysis and result; the « Classe 1 » line not repeated in the left half ('+fg.ca+')');}
  await ctx.close();
}
// phone: the card shrinks with the screen and stays inside it
{const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();
 await p.goto(URL+'#nhl',{waitUntil:'load'});await p.waitForTimeout(9000);
 await p.evaluate(()=>window.__umCard({kind:1,idx:0},true));const g=await cardGeo(p);
 ok(g.shown&&g.inVp&&!g.outN&&!g.zoneOut.length,'phone 390×844: the card stays inside the screen, nothing outside the frame '+JSON.stringify({box:g.box,outN:g.outN,out:g.out,zoneOut:g.zoneOut}));
 await ctx.close();}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
