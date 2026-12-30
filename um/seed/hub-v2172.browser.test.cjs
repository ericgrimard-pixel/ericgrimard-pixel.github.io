// Browser test, v21.72 (Éric, voix, 14 déc. 2026, ~3 h 30 – 3 h 43). YB1.
// Usage: node hub-v2172.browser.test.cjs URL [shots dir]   (URL = the /um/ page)
// (1) the volume slider on top of the right window is gone (#um-ix-vol); the context slots still render.
// (2) the terrain frame IS the hover window: transparent, no inner box (no .crink), halves in the flow, zero internal scrolling, nothing clipped.
// (3) the brown selection strip (#selStrip) is deleted: no trigger brings it back (Class 2 list, ● pick, reference row, toute la Classe 2,
//     header ○); no large brown element is visible; every other window closes.
// (4) no sports terrain outside the sports floors (Finance, Santé, Art).
// (6) the context slots are merged into the panel below (#um-c2-pin): one line says the hovered name; a click unrolls, a click rolls up.
// (7) the removed duplicates are gone; the kept path (the header volume, its « Sélection » target) still works.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL [shots]');process.exit(2)}
const D=process.argv[3]||'';if(D)require('fs').mkdirSync(D,{recursive:true});
const shot=async(p,sel,n)=>{if(!D)return;const bx=sel?await p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();const x=Math.max(0,r.left),y=Math.max(0,r.top);return {x,y,width:Math.min(innerWidth,r.right)-x,height:Math.min(innerHeight,r.bottom)-y}},sel):null;try{await p.screenshot(bx&&bx.width>0&&bx.height>0?{path:D.replace(/\/?$/,'/')+n,clip:bx}:{path:D.replace(/\/?$/,'/')+n})}catch(er){console.log('info shot '+n+' '+er.message.split('\n')[0])}};
const go=async(p,fl)=>{await p.goto(URL+'#'+fl,{waitUntil:'load'});await p.waitForTimeout(7500);await p.waitForFunction(f=>document.getElementById('sys')&&document.getElementById('sys').value===f,fl,{timeout:15000}).catch(()=>{})};
const SPORT=['rink','pitch','gridiron','diamond','court','rugby','oval'];
const BROWN_IDS=['selStrip','selStripT','selChips','selGhostBtn','selReset','selHideBtn','selVolMinus','selVolPlus','selVolNum'];
const brown=p=>p.evaluate(ids=>{const A=innerWidth*innerHeight;const present=ids.filter(i=>document.getElementById(i));
  const big=[...document.querySelectorAll('body *')].filter(e=>{const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return false;const r=e.getBoundingClientRect();if(r.width*r.height<A*.05||r.bottom<0||r.top>innerHeight)return false;
    const m=s.backgroundColor.match(/[\d.]+/g);if(!m)return false;const [R,G,B,a=1]=m.map(Number);return a>.3&&R>B+10&&R>=G&&R<200}).map(e=>e.id||e.className);
  return {present,big}},BROWN_IDS);
const card=p=>p.evaluate(()=>{const t=document.getElementById('tip');if(!t||t.style.display!=='block')return {shown:false};const r=t.getBoundingClientRect(),cs=getComputedStyle(t),st=document.getElementById('stage').getBoundingClientRect();
  const scrollers=[t,...t.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+1&&/auto|scroll/.test(getComputedStyle(e).overflowY)).map(e=>e.className||e.tagName);
  const clipped=[...t.querySelectorAll('*')].filter(e=>{const q=e.getBoundingClientRect();return q.width>0&&q.height>0&&(q.bottom>r.bottom+1||q.right>r.right+1||q.top<r.top-1||q.left<r.left-1)}).map(e=>e.className||e.tagName);
  const halves=[...t.querySelectorAll(':scope>.crk-l,:scope>.crk-r')].map(e=>getComputedStyle(e).position);
  return {shown:true,ter:t.dataset.terrain||'',w:Math.round(r.width),h:Math.round(r.height),sh:t.scrollHeight,ch:t.clientHeight,scrollers,clipped:clipped.slice(0,4),nclip:clipped.length,crink:!!t.querySelector('.crink'),
    bgc:cs.backgroundColor,bgi:cs.backgroundImage,halves,ca:t.querySelectorAll('.crk-r .ca').length,inStage:r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1,overflow:cs.overflow}});
const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await go(p,'nhl');
ok(await p.evaluate(()=>document.querySelector('meta[name="um-build"]').content)>='v21.72','um-build v21.72 or later');
// (1) volume slider removed
{const v=await p.evaluate(()=>{const R=document.getElementById('right');return {box:!!document.getElementById('um-ix-vol'),ranges:R?R.querySelectorAll(':scope>div input[type=range]').length:-1,hook:typeof window.__umIxVolPaint,
  ctx:!!document.getElementById('um-v70-ctx'),slots:document.querySelectorAll('#um-v70-ctx .um-v70-s').length,head:!!document.getElementById('vol')&&!!document.getElementById('volSel')}});
 ok(!v.box&&v.hook==='undefined','(1) the volume slider of the right window (#um-ix-vol) is gone');
 ok(v.ctx&&v.slots===8,'(1) the 8 context slots still render ('+v.slots+')');
 ok(v.head,'(1) the one volume of the header (#volSel, #vol) stays')
 {const one=await p.evaluate(()=>{const vols=[...document.querySelectorAll('input[type=range]')].filter(e=>/volume/i.test((e.getAttribute('aria-label')||'')+' '+(e.title||''))).map(e=>e.id||e.className);
   const dup=['gContact','um-ix-v','selVolMinus','selVolPlus','selVolNum'].filter(i=>document.getElementById(i));return {umv:document.querySelectorAll('.um-v').length,vols,dup,sel:document.querySelectorAll('#volSel [data-vt]').length}});
  ok(one.umv===0,'(1b) no per-object volume slider (.um-v) anywhere ('+one.umv+')');
  ok(one.vols.length===1&&one.vols[0]==='vol'&&!one.dup.length,'(1b) exactly one volume control: the header #vol ('+one.vols.join(',')+'; duplicates '+one.dup.join(',')+')');
  ok(one.sel===5,'(1b) its target buttons sit in the header volume itself (#volSel: '+one.sel+')')}
 {const h=await p.evaluate(()=>{localStorage.setItem('um.hlvol',JSON.stringify({in:.3,out:.5}));const a=window.__umHL();window.__umRestI(1/1.25);window.__umRestI(1/1.25);const b=window.__umHL();window.__umRestI(1/window.__umRestI());return {hook:typeof window.__umHLVol,a:[a.vin,a.vout],b:[b.vin,b.vout]}});
  ok(h.hook==='undefined'&&h.a[0]===1&&h.a[1]===0.06,'(1c) fixed highlight: selection 100 %, the rest 6 %, no highlight volume hook ('+h.hook+', '+h.a.join('/')+')');
  ok(h.b[0]===1&&h.b[1]===0.06,'(1c) S.restI no longer touches the OUT level ('+h.b.join('/')+')');await p.evaluate(()=>localStorage.removeItem('um.hlvol'))}}
// (6) /* v21.73 (Éric, voix, 14 déc. 2026, 19 h 33 – 19 h 50): the Contexte panel comes back open at the head of the right column (its v21.71 place), framed; a click on its line still rolls it up and unrolls it. */
{const m=await p.evaluate(()=>{const R=document.getElementById('right'),pin=document.getElementById('um-c2-pin'),c=document.getElementById('um-v70-ctx'),cs=getComputedStyle(c);
  const tops=[...R.children].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height>20).sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top);
  return {parent:c.parentNode.id,top:Math.round(c.getBoundingClientRect().top),pinTop:Math.round(pin.getBoundingClientRect().top),rfirst:R.firstElementChild===c,first:pin.firstElementChild===c,firstBox:tops[0]&&tops[0].id,border:cs.borderTopWidth,bg:cs.backgroundColor,rightKids:tops.map(e=>e.id||e.className)}});
 ok(m.parent==='right'&&m.top<=m.pinTop,'(6) the context panel sits at the head of the right window ('+m.parent+', '+m.top+' ≤ '+m.pinTop+')');
 {const a=await p.evaluate(()=>document.getElementById('um-v70-ctx').getBoundingClientRect().top);await p.waitForTimeout(1200);const z=await p.evaluate(()=>document.getElementById('um-v70-ctx').getBoundingClientRect().top);ok(Math.abs(a-z)<1,'(6) the merged line stays still ('+Math.round(a)+' → '+Math.round(z)+')')}
 ok(m.firstBox==='um-v70-ctx','(6) the context panel is the first box of the right window ('+m.rightKids.join(',')+')');
 ok(m.border!=='0px','(6) its own frame, as in v21.71 (border '+m.border+')');
 const folded=()=>p.evaluate(()=>{const g=document.querySelector('#um-v70-ctx>.g');return {h:g.getBoundingClientRect().height,cv:getComputedStyle(g).contentVisibility,disp:getComputedStyle(g).display,txt:document.getElementById('um-v72-ctxh').textContent}});
 let f=await folded();ok(f.h>20&&f.cv!=='hidden','(6) the details start open ('+Math.round(f.h)+' px)');
 await p.evaluate(()=>window.__umV70.c2Open(true));await p.waitForTimeout(500);
 const it=await p.evaluate(()=>{const e=[...document.querySelectorAll('#um-u-c2 .um-pick>button[data-c2]')].find(x=>x.getClientRects().length);if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,name:e.textContent.trim(),i:+e.dataset.c2}});
 ok(!!it,'(6) the Class 2 list opens in place (an entry is visible)');
 if(it){await p.mouse.move(it.x,it.y);await p.waitForTimeout(700);f=await folded();const nm=await p.evaluate(i=>window.__umC2All()[i].name,it.i);
  ok(f.txt.indexOf(nm)>=0,'(6) hovering an entry of the group below shows its single name in the unified line (« '+f.txt+' »)');
  await p.click('#um-v72-ctxh');await p.waitForTimeout(400);f=await folded();ok(f.h<1&&f.cv==='hidden'&&f.disp!=='none','(6) a click rolls the details up, by content-visibility (not display:none)');
  await shot(p,'#um-c2-pin','v2172-ctx-unrolled.png');
  await p.click('#um-v72-ctxh');await p.waitForTimeout(400);f=await folded();ok(f.h>20&&f.cv!=='hidden','(6) a second click unrolls them ('+Math.round(f.h)+' px)')}
 const n0=await p.evaluate(()=>!!document.querySelector('.app.noR'));
 await p.evaluate(()=>{const x=document.getElementById('rX');if(x)x.click()});await p.waitForTimeout(600);
 const hid=await p.evaluate(()=>({noR:!!document.querySelector('.app.noR'),vis:document.getElementById('um-v70-ctx').getClientRects().length}));
 ok(!n0&&hid.noR&&hid.vis===0,'(6) right window closed (×): the merged line goes with it');
 await p.evaluate(()=>{const t=document.getElementById('um-r-tab');if(t)t.click()});await p.waitForTimeout(700);
 ok(await p.evaluate(()=>!document.querySelector('.app.noR')&&document.getElementById('um-v70-ctx').getClientRects().length>0),'(6) reopened by the edge handle: the line is back')}
// (3) the brown strip: every trigger
{const T=[['the Class 2 list is requested (▸ Classe 2 · objets)',()=>p.evaluate(()=>window.__umV70.c2Open(true))],
  ['a Class 2 is picked in the list (●)',()=>p.evaluate(()=>{const e=[...document.querySelectorAll('#um-u-c2 .um-pick>button.um-sel')].find(x=>x.getClientRects().length);if(e)e.click();return !!e})],
  ['a chip of the reference row is clicked',()=>p.evaluate(()=>{const e=document.querySelector('#um-v70-c2row .um-v70-c[data-c2]');if(e)e.click();return !!e})],
  ['« Activer toute la Classe 2 »',()=>p.evaluate(()=>{const e=document.getElementById('um-act-c2b');if(e)e.click();return !!e})],
  ['the header ○ of Classe 2 (select all)',()=>p.evaluate(()=>{const e=[...document.querySelectorAll('header .um-sel')][1];if(e)e.click();return !!e})],
  ['__umSelect of a Class 2 (engine path)',()=>p.evaluate(()=>{window.__umSelect({kind:2,idx:1});return true})]];
 for(const [n,f] of T){await f();await p.waitForTimeout(900);const r=await brown(p);ok(!r.present.length&&!r.big.length,'(3) '+n+': no brown strip in the DOM ('+r.present.join(',')+') and no large brown element ('+r.big.join(',')+')')}
 const sel=await p.evaluate(()=>window.__umSelObs());ok(sel.on&&sel.c2.length>0,'(3) the selection still works without the strip ('+sel.c2.length+' Class 2)');
 await shot(p,null,'v2172-selection-no-strip.png');
 // (7) the kept volume path: the header volume, target « Sélection »
 const v=await p.evaluate(()=>{const s=document.querySelector('#volSel [data-vt="sel"]');if(!s||s.hidden)return {shown:false};if(s.getAttribute('aria-pressed')!=='true')s.click();const a=window.__umVol.selVol;document.getElementById('volPlus').click();const b2=window.__umVol.selVol;s.click();return {shown:true,a,b:b2}});
 ok(v.shown&&v.b>v.a,'(7) the selection volume is reached through the one header volume (Sélection: '+v.a+' → '+v.b+')');
 ok(await p.evaluate(()=>!document.getElementById('selVolMinus')&&!document.getElementById('um-ix-v')),'(7) the duplicate volume controls are gone (#selVolMinus, #um-ix-v)')}
// (3) every other window closes
{const W=[['Fiche (#um-fiche-win)','#um-fiche-tg','um-fiche-win','#um-fiche-win .um-wx'],['Outils (#um-drawer)','#um-tools button','um-drawer','#um-drawer-x'],['Créer (#um-creer)','#um-menu-back','um-creer','#um-creer-x']];
 const shown=id=>p.evaluate(id=>{const e=document.getElementById(id);return !!e&&!e.hidden&&e.getClientRects().length>0&&getComputedStyle(e).display!=='none'&&!e.classList.contains('um-closed')},id);
 for(const [n,o,id,x] of W){await p.evaluate(s=>{const e=document.querySelector(s);if(e)e.click()},o);await p.waitForTimeout(700);const a=await shown(id);
  await p.evaluate(s=>{const e=document.querySelector(s);if(e)e.click()},x);await p.waitForTimeout(600);const z=await shown(id);ok(a&&!z,'(3) '+n+' opens and its close button closes it ('+a+' → '+z+')')}
 await p.evaluate(()=>window.__umCard({kind:1,idx:0},true));await p.keyboard.press('Escape');await p.waitForTimeout(300);ok(!(await p.evaluate(()=>!!window.__umCardPin())),'(3) the pinned hover card closes with Échap')}
// (2) the card: NHL and other sports
for(const [fl,want] of [['nhl','rink'],['nfl','gridiron'],['football','pitch'],['mlb','diamond']]){if(fl!=='nhl')await go(p,fl);
 for(const k of [1,2,3]){const okk=await p.evaluate(k=>{try{window.__umCard({kind:k,idx:0},true);return true}catch(e){return false}},k);if(!okk)continue;await p.waitForTimeout(250);const g=await card(p);
  ok(g.shown&&g.ter===want,'(2) '+fl+' Class '+k+': terrain '+want+' ('+g.ter+')');
  ok(!g.crink&&g.halves.every(x=>x==='static'||x==='absolute'),'(2) '+fl+' Class '+k+': no inner box (no .crink, halves in the flow: '+g.halves.join(',')+')');
  ok(/rgba\(0, 0, 0, 0\)|transparent/.test(g.bgc)&&!/gradient/.test(g.bgi)&&/svg/.test(g.bgi),'(2) '+fl+' Class '+k+': transparent frame, its lines only');
  /* v21.73 (Éric, voix, 14 déc. 2026, 19 h 33 – 19 h 50, replaces the « height of its content » rule of ~3 h 30): « my hover over window is a splash
     over the entire system. I never asked for that. » The card keeps its v21.71 size; a half longer than the card scrolls inside its own half only. */
  {const sz=await p.evaluate(()=>{const t=document.getElementById('tip'),r=t.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),sh:t.scrollHeight,ch:t.clientHeight}});
   ok(sz.w<=460&&sz.h<=220&&sz.sh<=sz.ch+4,'(2) '+fl+' Class '+k+': the card keeps its size ('+sz.w+' × '+sz.h+' ≤ 460 × 220), the card itself does not scroll');
   ok(g.scrollers.every(x=>/crk-[lr]|cfull/.test(x)),'(2) '+fl+' Class '+k+': only a half (or the unrolled full list) scrolls ('+g.scrollers.join(',')+')');}
  if(k!==3)ok(g.ca===10,'(2) '+fl+' Class '+k+': the ten lines ('+g.ca+')');
  ok(g.inStage,'(2) '+fl+' Class '+k+': the window ('+g.w+'×'+g.h+') stays inside the screen');
  if(fl==='sp500'){const n=await p.evaluate(()=>{const t=document.getElementById('tip'),cs=getComputedStyle(t);return {bg:cs.backgroundImage,svg:t.querySelectorAll('svg,img[src*="svg"]:not(.ca img)').length,rad:parseFloat(cs.borderTopLeftRadius)||0,crink:t.querySelectorAll('.crink').length,cls:[...new Set([...t.querySelectorAll('.crk-l>*,.crk-r>*')].map(e=>e.className||e.tagName))].join(',')}});
    ok(/t-tableau/.test(n.bg)&&/rgba\(/.test(n.bg)&&!/x1='75'|x1=%2775/.test(n.bg)&&n.svg===0&&n.crink===0&&n.rad<=12,'(4) Finance ('+sys+') Class '+k+': translucent blackboard (Éric, 17 h 11), no rink, no inner box (bg '+n.bg.slice(0,20)+', svg '+n.svg+', radius '+n.rad+'px; parts: '+n.cls+')');}
  if(k===1)await shot(p,'#tip','v2172-card-'+fl+'.png');
  await p.evaluate(()=>window.__umCardUnpin())}}
// (4) no sports terrain outside sports
ok(await p.evaluate(()=>window.UM_TERRAIN.of('sp500',{kind:2,name:'LNH'})==='tableau'&&window.UM_TERRAIN.of('world',{kind:1})==='tableau'&&window.UM_TERRAIN.keys.indexOf('tableau')>=0&&window.UM_TERRAIN.keys.indexOf('nu')<0),'(4) Finance floors map to « tableau » (the translucent blackboard, Éric 14 déc. 17 h 11), never to a rink');
ok(await p.evaluate(S=>{const of=window.UM_TERRAIN.of;return ['sp500','finance','tsx','unknown-floor','','world','health','art'].every(id=>S.indexOf(of(id,{kind:1,name:'LNH'}))<0)},SPORT),'(4) UM_TERRAIN.of never hands a sports terrain to a non-sports floor (fallback = neutre, Finance = tableau)');
for(const [fl,want] of [['sp500','tableau'],['sante-pays','neutre'],['music','galerie'],['moma','galerie'],['cleveland','galerie']]){await go(p,fl);
 const sys=await p.evaluate(()=>document.getElementById('sys').value);
 for(const k of [1,2,3]){const okk=await p.evaluate(k=>{try{window.__umCard({kind:k,idx:0},true);return true}catch(e){return false}},k);if(!okk)continue;await p.waitForTimeout(200);const g=await card(p);
  ok(g.shown&&g.ter===want&&SPORT.indexOf(g.ter)<0&&g.bgi.indexOf("x1='75'")<0&&g.bgi.indexOf('x1=%2775')<0,'(4) '+fl+' ('+sys+') Class '+k+': '+want+', no rink nor sports frame ('+g.ter+')');
  if(fl==='sp500'){const n=await p.evaluate(()=>{const t=document.getElementById('tip'),cs=getComputedStyle(t);return {bg:cs.backgroundImage,svg:t.querySelectorAll('svg,img[src*="svg"]:not(.ca img)').length,rad:parseFloat(cs.borderTopLeftRadius)||0,crink:t.querySelectorAll('.crink').length,cls:[...new Set([...t.querySelectorAll('.crk-l>*,.crk-r>*')].map(e=>e.className||e.tagName))].join(',')}});
    ok(/t-tableau/.test(n.bg)&&/rgba\(/.test(n.bg)&&!/x1='75'|x1=%2775/.test(n.bg)&&n.svg===0&&n.crink===0&&n.rad<=12,'(4) Finance ('+sys+') Class '+k+': translucent blackboard (Éric, 17 h 11), no rink, no inner box (bg '+n.bg.slice(0,20)+', svg '+n.svg+', radius '+n.rad+'px; parts: '+n.cls+')');}
  if(k===1)await shot(p,'#tip','v2172-card-'+fl+'.png');await p.evaluate(()=>window.__umCardUnpin())}}
// (3b) the brown window = the chip grid of #selStrip (one button per selected Class 2; 99 on NHL, 134 on S&P 500 in v21.71).
//      Every former opening path, on the two big floors: no grid of buttons outside the right panel, no brown element.
const grid=p=>p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>{if(e.closest('#right'))return false;const s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||!e.getClientRects().length)return false;
  return e.querySelectorAll(':scope>button,:scope>*>button').length>=30}).map(e=>(e.id||e.className)+':'+e.querySelectorAll('button').length));
for(const fl of ['sp500','nhl']){await go(p,fl);
 const T=[['header ○ Classe 2 (select all)',()=>p.evaluate(()=>{const e=document.querySelector('.um-sel[data-mode=many][data-grp="2"]');if(e)e.click();return !!e})],
  ['every type ○ (Agrégats)',()=>p.evaluate(()=>{const a=[...document.querySelectorAll('.um-sel[data-mode=many][data-grp^="2ty:"]')];a.forEach(e=>e.click());return a.length})],
  ['« Activer toute la Classe 2 »',()=>p.evaluate(()=>{const e=document.getElementById('um-act-c2b');if(e)e.click();return !!e})],
  ['the Class 2 list opened and every ● pressed',()=>p.evaluate(()=>{window.__umV70.c2Open(true);const a=[...document.querySelectorAll('#um-u-c2 .um-pick>button.um-sel')];a.forEach(e=>e.click());return a.length})],
  ['__umSetMany of every Class 2 (engine path)',()=>p.evaluate(()=>{const all=window.__umC2All?__umC2All():[];if(window.__umSetMany)__umSetMany(all.map((c,i)=>({kind:2,idx:c.idx!=null?c.idx:i})),true);return all.length})]];
 for(const [n,f] of T){const k=await f();await p.waitForTimeout(1200);const g=await grid(p),r=await brown(p);
  ok(!g.length&&!r.present.length&&!r.big.length,'(3b) '+fl+' · '+n+' ('+k+'): no button grid outside the right panel ('+g.join(',')+'), no brown strip ('+r.present.join(',')+'/'+r.big.join(',')+')')}
 const n=await p.evaluate(()=>window.__umSelObs().c2.length);ok(n>=30,'(3b) '+fl+': the selection holds '+n+' Class 2 and still draws no grid');
 await shot(p,null,'v2172-'+fl+'-select-all-no-grid.png')}
// (8) Claude's fields patch (SHA-256 886d7ccc…1c34) with Éric's decision of 15 h 22: a player's card shows its sport's field and its
//     position dot on the field frame itself (no inner .crink box; the .cpos layer of Claude's patch 13ZamAIW is the single mechanism). Finance: blackboard, no dot.
for(const [fl,name,ter,pos] of [['nfl','A.J. Brown','gridiron','WR'],['nhl','','rink',''],['mlb','','diamond',''],['sp500','','tableau','']]){await go(p,fl);
 const g=await p.evaluate(name=>{const v=__umProbe().visible.filter(x=>x.kind===1);const o=name?v.find(x=>x.name===name):v[0];if(!o)return null;window.__umCard({kind:1,idx:o.idx},true);
   const t=document.getElementById('tip'),cs=getComputedStyle(t);return {name:o.name,ter:t.dataset.terrain||'',pos:((t.querySelector('.cpos')||{}).dataset||{}).pos||'',cposN:t.querySelectorAll('.cpos').length,layers:(cs.backgroundImage.match(/url\(/g)||[]).length,dotLayer:!!t.querySelector(':scope>.cpos svg circle'),crink:t.querySelectorAll('.crink,svg.rink').length,
   label:window.UM_TERRAIN.posLabel(t.dataset.terrain,((t.querySelector('.cpos')||{}).dataset||{}).pos||'')}},name);
 if(!g){ok(false,'(8) '+fl+': a player is visible');continue}
 if(ter==='tableau'){ok(g.ter==='tableau'&&!g.pos&&g.cposN===0&&!g.crink,'(8) Finance ('+fl+'): blackboard, no field, no dot ('+g.ter+', '+g.cposN+' position layers)')}
 else{ok(g.ter===ter&&g.ter!=='neutre','(8) '+fl+' · '+g.name+': the card shows its sport field ('+g.ter+'), not the neutral background');
  ok(g.pos&&(!pos||g.pos===pos)&&g.dotLayer&&g.layers===1,'(8) '+fl+' · '+g.name+': position '+g.pos+' ('+g.label+') lit on the field frame (layers '+g.layers+')');
  ok(!g.crink,'(8) '+fl+': no inner box (.crink / svg.rink: '+g.crink+')')}
 await shot(p,'#tip','v2172-field-'+fl+'.png');await p.evaluate(()=>window.__umCardUnpin())}
// (5) Finance Class 2 and sports Class 2 (Éric, voix, 14 déc. 2026, 4 h 35 – 4 h 40; redirection 15 h 06): order, default, click semantics.
const st2=()=>p.evaluate(()=>window.__umV72C2.state());
const clickTy=async(ty,n)=>{const bx=await p.evaluate(([ty,n])=>{const A=window.__umC2All();const e=[...document.querySelectorAll('#um-u-c2 .um-pick>button[data-c2]')].filter(b=>A[+b.dataset.c2].ty===ty)[n];if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,i:+e.dataset.c2}},[ty,n]);
  if(bx){await p.mouse.click(bx.x,bx.y);await p.waitForTimeout(1100)}return bx}; /* > the double-click interval: two items at the same screen spot are two single clicks */
const emptyDbl=async()=>{const e=await p.evaluate(()=>{const r=document.getElementById('um-u-c2').getBoundingClientRect();return {x:r.right-6,y:r.top+4}});await p.mouse.dblclick(e.x,e.y);await p.waitForTimeout(500)};
{await go(p,'sp500');await p.evaluate(()=>window.__umV70.c2Open(true));await p.waitForTimeout(1500);
 let s=await st2();ok(s.dom==='fin','(5) S&P 500 is a Finance floor for the Class 2 rules ('+s.dom+')');
 ok(s.groups.slice(0,4).join(',')==='cty,parquets,sec,elements','(5) Finance Class 2: pays, parquets, secteurs, éléments, in this order ('+s.groups.join(',')+')');
 const inc=await p.evaluate(()=>[...document.querySelectorAll('#um-u-c2 .um-v72-gh')].filter(h=>/INCOMPLET/.test(h.textContent)).map(h=>h.dataset.grp));
 ok(inc.indexOf('parquets')>=0&&inc.indexOf('elements')>=0,'(5) parquets and éléments carry no data in this field: flagged [INCOMPLET] ('+inc.join(',')+')');
 const order=await p.evaluate(()=>{const A=window.__umC2All();let g='',bad=0;[...document.querySelectorAll('#um-u-c2>*')].forEach(e=>{if(e.classList.contains('um-v72-gh'))g=e.dataset.grp;const b=e.querySelector&&e.querySelector(':scope>button[data-c2]');if(b&&e.classList.contains('um-pick')&&g!==A[+b.dataset.c2].ty&&!(g!=='cty'&&g!=='sec'&&g!=='parquets'&&g!=='elements'))bad++});return bad});
 ok(order===0,'(5) every Class 2 sits under its own group ('+order+' misplaced)');
 ok(s.all&&!s.picks.length,'(5) everything is selected by default (no isolation)');
 const a=await clickTy('sec',0);s=await st2();ok(a&&s.picks.length===1&&s.picks[0]===a.i,'(5) one click on a sector isolates it ('+s.picks.join(',')+')');
 const hl=await p.evaluate(i=>{const h=window.__umHL?__umHL():null;return h?{mode:h.mode,c1:(h.c1||[]).length}:null},a&&a.i);ok(hl&&hl.c1>0,'(5) its attached Class 1 light up ('+(hl&&hl.c1)+')');
 const b2=await clickTy('sec',1);s=await st2();ok(b2&&s.picks.length===2&&s.picks.indexOf(a.i)>=0&&s.picks.indexOf(b2.i)>=0,'(5) sectors are multi-select: a second sector joins ('+s.picks.join(',')+')');
 const c=await clickTy('cty',0);s=await st2();ok(c&&s.picks.length===3,'(5) a country joins the sectors ('+s.picks.join(',')+')');
 const d=await clickTy('cty',1);s=await st2();ok(d&&s.picks.length===3&&s.picks.indexOf(d.i)>=0&&s.picks.indexOf(c.i)<0,'(5) countries are single-select: the second country replaces the first ('+s.picks.join(',')+')');
 const steps=[];for(let k=0;k<5;k++){await emptyDbl();steps.push((await st2()).picks.length)}
 ok(steps.join(',')==='3,2,1,0,0','(5) two clicks in empty space undo one state at a time, up to the full list ('+steps.join(',')+')');
 ok((await st2()).all,'(5) back to everything selected');
 await clickTy('sec',0);await clickTy('sec',1);
 const cv=await p.evaluate(()=>{const c=document.querySelector('#stage canvas');const r=c.getBoundingClientRect();return {x:r.left+8,y:r.top+8}});
 await p.mouse.dblclick(cv.x,cv.y);await p.waitForTimeout(700);s=await st2();const la=await p.evaluate(()=>(window.__umLastAct||{}).action);
 ok(la!=='none'||s.picks.length===1,'(5) two clicks in the empty galaxy undo one state ('+la+', '+s.picks.length+')');
 await p.evaluate(()=>window.__umV72C2.full());ok((await st2()).all,'(5) the central object path (full) goes straight back to the full list');
 const sel=await p.evaluate(()=>{const t=document.querySelector('#um-u-c2 .um-pick>button[data-c2]');return t?window.__umC2All()[+t.dataset.c2].ty:''});ok(sel==='cty','(5) the first entry of the list is a country ('+sel+')')}
{await go(p,'nhl');await p.evaluate(()=>window.__umV70.c2Open(true));await p.waitForTimeout(1500);
 let s=await st2();ok(s.dom==='sport'&&!s.groups.length,'(5s) NHL: sports rules, no finance groups ('+s.dom+')');
 ok(s.all,'(5s) sports: everything selected by default');
 const a=await clickTy('conf',0);const b2=await clickTy('conf',1);s=await st2();ok(a&&b2&&s.picks.length===1&&s.picks[0]===b2.i,'(5s) sports: one click isolates (single-select per type; multi per sport [INCOMPLET]) ('+s.picks.join(',')+')');
 const c=await clickTy('div',0);s=await st2();ok(c&&s.picks.length===2,'(5s) a division joins the conference ('+s.picks.join(',')+')');
 const steps=[];for(let k=0;k<4;k++){await emptyDbl();steps.push((await st2()).picks.length)}
 ok(steps.join(',')==='1,1,0,0','(5s) two clicks in empty space undo one state at a time ('+steps.join(',')+')');
 ok(await p.evaluate(()=>!!document.getElementById('tip')&&window.UM_TERRAIN.of('nhl',{kind:1})==='rink'),'(5s) the sports terrain is kept (no removal without order)')}
ok(errs.length===0,'no page error '+errs.slice(0,3).join(' | '));
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
