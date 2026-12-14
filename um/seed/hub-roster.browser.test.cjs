// Browser test — alignement hockey (LNH), v21.63.1, YB1, 11 Dec 2026 (base 9d6989a = v21.63).
// Éric's decisions (voice, 11 Dec 2026, 19 h 35): country-of-origin filter removed; typed player name (accent- and case-blind,
// suggestions limited to the designated position, same refusal rule); slot buttons and pool inside the roster window; Hub style.
// Éric's spec (voice, 11 Dec 2026): (1) blank roster, every position to fill, open count per position; (2) click an open position →
// the pertinent players, filterable by division, club and country of origin; (3) a click on a player object (galaxy or list) assigns
// it to the designated slot; (4) roster complete → Accept seals it: the Class 2 carrying the team name is created through the existing
// creation path (um.myClass2.v1 → engine « mine » card) and manifests as the collapse of exactly the 20 players.
// Usage: node hub-roster.browser.test.cjs URL [shot.png]   (URL = the /um/ page)
// v21.63.4 (YB1, 12 Dec 2026, Éric 14 h 12 – 14 h 14): the galaxy places by DOUBLE click (one click opens the Fiche and lights); auto-advance to the
// next role; a typed name / a double-clicked object goes to its own place (no longer refused when another position is designated).
// v21.63.2 (YB1, 11 Dec 2026, Dream Team multi-sport): same hockey assertions on the generic roster core; the other floors are in hub-roster-sports.browser.test.cjs.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
const SHOT=process.argv[3]||'';
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const tag='nhl '+vp.width+'px';
  await p.goto(URL,{waitUntil:'load'});await p.evaluate(()=>{try{localStorage.removeItem('um.myClass2.v1')}catch(e){}});
  await p.waitForTimeout(2500);
  await p.click('#um-universes [data-universe="sport"]');await p.waitForTimeout(4000);
  await p.evaluate(()=>{location.hash='nhl'});await p.waitForTimeout(6000);
  ok(await p.evaluate(()=>window.__umProbe().sys)==='nhl',tag+' on the hockey floor');
  await p.waitForFunction(()=>{const d=document.getElementById('um-roster');return d&&d.style.display!=='none'&&d.querySelectorAll('.um-roster-slot').length},null,{timeout:15000}).catch(()=>{});
  // (1) blank roster
  const s1=await p.evaluate(()=>{const d=document.getElementById('um-roster');d.open=true;d.scrollIntoView();
    const n={};document.querySelectorAll('#um-roster .um-roster-n').forEach(e=>n[e.dataset.pos]=+e.textContent);
    return {slots:d.querySelectorAll('.um-roster-slot').length,filled:d.querySelectorAll('.um-roster-slot.f').length,n,open:+document.getElementById('um-roster-open').textContent,
      inc:/\[INCOMPLET\]/.test(d.textContent),hook:window.__umRoster.positions(),after:document.getElementById('um-u-mine').nextSibling===d}});
  ok(s1.slots===20&&s1.filled===0,tag+' (1) blank roster: 20 slots, none filled');
  ok(JSON.stringify(s1.n)===JSON.stringify({G:2,D:6,C:4,L:4,R:4})&&s1.open===20,tag+' (1) open count per position '+JSON.stringify(s1.n)+' total '+s1.open);
  ok(s1.inc,tag+' (1) the template origin (not in the data) is flagged [INCOMPLET]');
  ok(s1.after,tag+' placed right after « Mes créations · Classe 2 » (nothing moved)');
  // v21.63.2 design audit (Éric, voice, 22 h 17): the Hub language of v21.50 – v21.63.1 — window header .um-u-h like « Mes créations »,
  // the NAME selects without unfolding, the ROUND button (.um-unroll) unfolds; same window frame as #um-u-mine.
  const au=await p.evaluate(()=>{const d=document.getElementById('um-roster'),m=document.getElementById('um-u-mine');const h=d.querySelector(':scope>.um-u-h'),hm=m.querySelector(':scope>.um-u-h');
    const cs=(e,k)=>getComputedStyle(e).getPropertyValue(k);const u=d.querySelector(':scope>.um-unroll');
    return {tag:d.tagName,summary:!!d.querySelector('summary'),h:!!h,font:h&&hm&&['font-size','font-weight','text-transform','color','letter-spacing'].every(k=>cs(h,k)===cs(hm,k)),
      frame:['background-color','border-top-color','border-radius','padding-top','display'].every(k=>cs(d,k)===cs(m,k)),u:!!u,ur:u&&cs(u,'border-radius'),uref:(document.querySelector('#um-u-c2 .um-unroll')?cs(document.querySelector('#um-u-c2 .um-unroll'),'border-radius'):null)}});
  ok(au.tag==='DIV'&&!au.summary&&au.h&&au.font,tag+' (design) header is the Hub .um-u-h of « Mes créations » (no <summary> title that unfolds on a click)');
  ok(au.frame,tag+' (design) window frame = #um-u-mine (background, border, radius, padding, flex row)');
  ok(au.u&&(au.uref==null||au.ur===au.uref),tag+' (design) a ROUND button (.um-unroll) folds the window, same frame as the Class 2 round button ('+au.ur+')');
  const exp0=await p.evaluate(()=>[...document.querySelectorAll('[aria-expanded="true"],details[open]')].length);
  await p.evaluate(()=>document.querySelector('#um-roster>.um-u-h').click());await p.waitForTimeout(150);
  ok(await p.evaluate(()=>!document.querySelector('#um-roster .b').hidden&&document.getElementById('um-roster-unroll').getAttribute('aria-expanded')==='true'),tag+' (design) a click on the window name folds nothing');
  await p.evaluate(()=>document.getElementById('um-roster-unroll').click());await p.waitForTimeout(150);
  const fold=await p.evaluate(()=>({b:document.querySelector('#um-roster .b').hidden,e:document.getElementById('um-roster-unroll').getAttribute('aria-expanded'),t:document.getElementById('um-roster-unroll').textContent}));
  await p.evaluate(()=>document.getElementById('um-roster-unroll').click());await p.waitForTimeout(150);
  const unf=await p.evaluate(()=>({b:document.querySelector('#um-roster .b').hidden,e:document.getElementById('um-roster-unroll').getAttribute('aria-expanded'),t:document.getElementById('um-roster-unroll').textContent}));
  ok(fold.b&&fold.e==='false'&&fold.t==='▸'&&!unf.b&&unf.e==='true'&&unf.t==='▾',tag+' (design) the round button rolls up (▸) and unrolls (▾) the window');
  const c2n=await p.evaluate(()=>{const b=document.querySelector('#um-u-c2 .um-pick>button[data-c2]');if(!b)return null;const e=b.getAttribute('aria-expanded');b.click();const r={before:e,after:document.querySelector('#um-u-c2 .um-pick>button[data-c2="'+b.dataset.c2+'"]').getAttribute('aria-expanded'),nest:!!document.querySelector('#um-u-c2 .um-u-nest[data-c2="'+b.dataset.c2+'"]')};document.querySelector('#um-u-c2 .um-pick>button[data-c2="'+b.dataset.c2+'"]').click();return r});await p.waitForTimeout(300);
  ok(c2n&&c2n.before==='false'&&c2n.after==='false'&&!c2n.nest,tag+' (design) reference: a Class 2 NAME in the right panel selects without unfolding (Hub rule v21.53)');
  // (2) click open slot G1 → goalies, 3 filters
  await p.evaluate(()=>document.querySelector('#um-roster .um-roster-slot[data-k="0"]').click());await p.waitForTimeout(200);
  const s2=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;const rows=[...document.querySelectorAll('#um-roster-pool .um-roster-pl')].map(e=>+e.dataset.i);
    return {pos:document.getElementById('um-roster-pool').dataset.pos,n:rows.length,allG:rows.every(i=>D.t[i].pos==='G'),nG:D.t.filter(t=>t.pos==='G').length,
      f:['div','club','bc'].map(k=>!!document.getElementById('um-roster-f-'+k))}});
  ok(s2.pos==='G'&&s2.allG&&s2.n===s2.nG,tag+' (2) open slot G1 reveals the goalies only ('+s2.n+' = '+s2.nG+' in the data)');
  ok(s2.f[0]&&s2.f[1],tag+' (2) the division and club filters are there');
  ok(!s2.f[2]&&!(await p.evaluate(()=>/pays d.origine/i.test(document.getElementById('um-roster-pool').textContent))),tag+' (2) the country-of-origin filter is gone (Éric, 19 h 35)');
  const win=await p.evaluate(()=>{const d=document.getElementById('um-roster');const pool=document.getElementById('um-roster-pool');const blk=d.querySelector('.pos[data-pos="G"]');
    return {slots:[...document.querySelectorAll('.um-roster-slot')].every(b=>d.contains(b)),pool:!!pool&&(blk.contains(pool)||!!pool.closest('#um-v70-unr')),q:!!document.getElementById('um-roster-q')&&d.contains(document.getElementById('um-roster-q')),
      gold:(()=>{const a=getComputedStyle(d.querySelector('.um-roster-slot[data-k="0"]')).backgroundImage,b=getComputedStyle(d.querySelector('.um-roster-slot[data-k="1"]')).backgroundImage;return a.indexOf('gradient')>=0&&b.indexOf('gradient')>=0&&a!==b})()}});
  ok(win.slots&&win.pool&&win.q,tag+' (5) the slot buttons, the pool and the name field are inside the roster window, the pool under the designated position (v21.70, Éric 18 h 49: the pool now opens in the right-hand unroll slot, inside the same window)');
  ok(win.gold,tag+' (6) Hub style: slots wear the Hub relief and the designated one the Hub gold (hub-v2151-design.css, aria-pressed)');
  const filt=async(id,val)=>{await p.selectOption('#'+id,val);await p.waitForTimeout(150)};
  const rowsNow=()=>p.evaluate(()=>[...document.querySelectorAll('#um-roster-pool .um-roster-pl')].map(e=>+e.dataset.i));
  const check=(fn,arg)=>p.evaluate(([fn,arg])=>{const D=window.LIB.find(l=>l.id==='nhl').data;const club=t=>{const c=t.cl[1]||t.cl[0];return c?c[c.length-1]:null};
    const rows=[...document.querySelectorAll('#um-roster-pool .um-roster-pl')].map(e=>+e.dataset.i);
    const pred={div:t=>club(t)&&D.clubs[club(t)].div===arg.div,club:t=>club(t)===arg.club,bc:t=>t.bc===arg.bc}[fn];
    const exp=D.t.map((t,i)=>t.pos==='G'&&pred(t)&&(!arg.div||(club(t)&&D.clubs[club(t)].div===arg.div))?i:-1).filter(i=>i>=0);
    return {n:rows.length,exp:exp.length,all:rows.every(i=>pred(D.t[i])),same:JSON.stringify(rows.slice().sort((a,b)=>a-b))===JSON.stringify(exp)}},[fn,arg]);
  await p.evaluate(()=>{const d=document.getElementById('um-roster-f-div');d.scrollIntoView()});
  await filt('um-roster-f-div','atlantic');let c=await check('div',{div:'atlantic'});
  ok(c.n>0&&c.all&&c.same,tag+' (2) filter division = Atlantique: '+c.n+' goalies, exactly the data\'s '+c.exp);
  const club=await p.evaluate(()=>{const o=[...document.querySelectorAll('#um-roster-f-club option')].map(x=>x.value).filter(Boolean);return o.includes('MTL')?'MTL':o[0]});
  await filt('um-roster-f-club',club);c=await check('club',{club,div:'atlantic'});
  ok(c.n>0&&c.all&&c.same,tag+' (2) filter club = '+club+' (club list follows the division): '+c.n+' = '+c.exp);
  await filt('um-roster-f-club','');await filt('um-roster-f-div','');
  // (3a) click a player in the list → slot G1; the same engine object is picked in the galaxy (purity)
  const firstG=(await rowsNow())[0];
  await p.evaluate(i=>document.querySelector('#um-roster-pool .um-roster-pl[data-i="'+i+'"]').click(),firstG);await p.waitForTimeout(400);
  const s3=await p.evaluate(i=>({slot:window.__umRoster.slots()[0].idx,picked:window.__umPicked({kind:1,idx:i}),name:window.__umAggregates().c1Items[i].name,data:window.LIB.find(l=>l.id==='nhl').data.t[i].s,
    nG:+document.querySelector('#um-roster .um-roster-n[data-pos="G"]').textContent,armed:window.__umRoster.armed(),gone:!document.querySelector('#um-roster-pool .um-roster-pl[data-i="'+i+'"]')}),firstG);
  ok(await p.evaluate(()=>!document.querySelector('#um-roster .b').hidden&&!document.querySelector('#right .um-u-nest')&&!document.querySelector('#um-roster [aria-expanded="true"]:not(#um-roster-unroll)')),tag+' (design) a click on a player NAME assigns and selects, it unfolds nothing');
  ok(s3.slot===firstG,tag+' (3) list click assigns '+s3.data+' to G1');
  ok(s3.picked&&s3.name===s3.data,tag+' (3) purity: the same engine object (index '+firstG+', « '+s3.name+' ») is lit in the galaxy');
  ok(s3.nG===1&&s3.armed===1&&s3.gone,tag+' (3) G open count 2 → 1, G2 designated next, the player leaves the pool');
  // (3b) a DOUBLE click on a player object in the galaxy (real mouse double click where that goalie answers under the pointer; else the canvas dispatcher)
  const g3=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;const taken=new Set(window.__umRoster.slots().map(s=>s.idx));
    return D.t.map((t,i)=>t.pos==='G'&&!taken.has(i)?i:-1).filter(i=>i>=0)});
  let how='',got=null;
  for(const i of g3.slice(0,60)){
    const pt=await p.evaluate(i=>{const pt=window.__umRingAt(1,i);if(!pt||pt.z>=1)return null;const e=document.elementFromPoint(pt.x,pt.y);return e&&e.tagName==='CANVAS'?{x:pt.x,y:pt.y}:null},i);
    if(!pt)continue;
    await p.mouse.move(pt.x,pt.y);await p.waitForTimeout(150);if(await p.evaluate(()=>window.__umHoverKey())!=='1:'+i)continue;
    await p.mouse.dblclick(pt.x,pt.y);await p.waitForTimeout(800);
    const s=await p.evaluate(()=>window.__umRoster.slots()[1].idx);if(s!=null){got=s;how='real mouse double click';break}
  }
  if(got==null){const i=g3[g3.length-1];await p.evaluate(i=>window.__umAct({clicks:2,ref:{kind:1,idx:i}}),i);await p.waitForTimeout(600);got=await p.evaluate(()=>window.__umRoster.slots()[1].idx);how='canvas dispatcher __umAct clicks:2 (no goalie answering under the pointer)'}
  const gp=await p.evaluate(i=>i==null?null:{pos:window.LIB.find(l=>l.id==='nhl').data.t[i].pos,picked:window.__umPicked({kind:1,idx:i})},got);
  ok(got!=null&&gp.pos==='G'&&gp.picked,tag+' (3) galaxy double click assigns a goalie to G2 ('+how+')');
  ok(await p.evaluate(()=>window.__umRoster.armed()===2),tag+' (auto-advance) G complete → D1 designated by itself');
  // a centre double-clicked while D1 is designated goes to its own place (C), never to D (v21.63.4)
  await p.evaluate(()=>{if(window.__umRoster.armed()!==2)document.querySelector('#um-roster .um-roster-slot[data-k="2"]').click()});await p.waitForTimeout(150);
  const wrong=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;const i=D.t.findIndex(t=>t.pos==='C');window.__umAct({clicks:2,ref:{kind:1,idx:i}});return i});await p.waitForTimeout(500);
  const w=await p.evaluate(i=>({d1:window.__umRoster.slots()[2].idx,c:window.__umRoster.slots().find(s=>s.idx===i),armed:window.__umRoster.armed()}),wrong);
  ok(w.d1==null&&w.c&&w.c.pos==='C'&&w.armed===2,tag+' (3) a centre double-clicked in the galaxy is not put in a D slot: it goes to its own place ('+(w.c&&w.c.pos+w.c.n)+'), D1 stays designated');
  // the name field: real typing when the field is on screen (ancestor panels opened, as a person would), else the same input/keydown events
  let typedHow='',panelHow='';
  const fillQ=async v=>{
    // v21.63.2: the name field is not covered by anything; a Class 1 click in the galaxy closes both side panels (.app.noL.noR, Hub rule
    // v21.27 / v21.53, attr-parity.test.mjs) and the roster window lives in the right panel. A person reopens it with the right-panel button.
    if(await p.evaluate(()=>document.querySelector('.app').classList.contains('noR'))){const tg=await p.$('#tgR');if(tg&&await tg.isVisible()){await tg.click();await p.waitForTimeout(300);panelHow='right panel reopened with #tgR'}}
    const pt=await p.evaluate(()=>{const q=document.getElementById('um-roster-q');for(let x=q;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;q.scrollIntoView({block:'center'});
      const r=q.getBoundingClientRect();const x=r.x+Math.min(40,r.width/2),y=r.y+r.height/2;return document.elementFromPoint(x,y)===q?{x,y}:null});
    if(!pt)typedHow='input events (field hidden)';
    if(pt){await p.mouse.click(pt.x,pt.y);await p.keyboard.press('Control+A');await p.keyboard.press('Backspace');await p.keyboard.type(v,{delay:5});typedHow=typedHow||'real keyboard typing'}
    else{await p.evaluate(v=>{const q=document.getElementById('um-roster-q');q.focus();q.value=v;q.dispatchEvent(new Event('input',{bubbles:true}))},v)}};
  const enterQ=async()=>{const f=await p.evaluate(()=>document.activeElement&&document.activeElement.id==='um-roster-q');
    if(f)await p.keyboard.press('Enter');else await p.evaluate(()=>document.getElementById('um-roster-q').dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})))};
  // typed name: accent- and case-blind, suggestions only for the designated position, Enter assigns
  await p.evaluate(()=>{if(window.__umRoster.armed()!==2)document.querySelector('#um-roster .um-roster-slot[data-k="2"]').click()});await p.waitForTimeout(150);
  ok(await p.evaluate(()=>window.__umRoster.armed()===2&&document.getElementById('um-roster-pool').dataset.pos==='D'),tag+' (5) a click on D1 in the window designates it');
  const tgt=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;const taken=new Set(window.__umRoster.slots().map(s=>s.idx));
    const i=D.t.findIndex((t,i)=>t.pos==='D'&&!taken.has(i)&&/e/.test(t.s)&&D.t.filter(u=>u.s===t.s).length===1);return {i,name:D.t[i].s,typed:D.t[i].s.toUpperCase().replace('E','É')}});
  await fillQ(tgt.typed.slice(0,Math.max(4,tgt.typed.length-3)));await p.waitForTimeout(200);
  const sg=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;const b=[...document.querySelectorAll('#um-roster-sug .um-roster-sug')].map(e=>+e.dataset.i);const pos=b.map(i=>D.t[i].pos);const k=pos.findIndex(x=>x!=='D');return {n:b.length,dFirst:k<0||pos.slice(k).every(x=>x!=='D'),ids:b}});
  ok(sg.n>0&&sg.dFirst&&sg.ids.includes(tgt.i),tag+' (4) typing « '+tgt.typed.slice(0,Math.max(4,tgt.typed.length-3))+' » suggests the defencemen first ('+sg.n+'), '+tgt.name+' among them (v21.63.4: other positions follow, each goes to its own place)');
  await fillQ(tgt.typed);await enterQ();await p.waitForTimeout(400);
  const ty=await p.evaluate(i=>({slot:window.__umRoster.slots()[2].idx,picked:window.__umPicked({kind:1,idx:i}),armed:window.__umRoster.armed()}),tgt.i);
  ok(ty.slot===tgt.i&&ty.picked&&ty.armed===3,tag+' (4) Enter on « '+tgt.typed+' » ['+typedHow+(panelHow?', '+panelHow:'')+'] (accents and case ignored) assigns '+tgt.name+' to D1, the same object is lit in the galaxy, D2 designated next');
  const wc=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;const taken=new Set(window.__umRoster.slots().map(s=>s.idx));const i=D.t.findIndex((t,k)=>t.pos==='C'&&!taken.has(k)&&D.t.filter(u=>u.s===t.s).length===1);return {i,name:D.t[i].s}});
  await fillQ(wc.name.toLowerCase());await p.waitForTimeout(200);
  const ws=await p.evaluate(()=>document.getElementById('um-roster-sug').textContent);
  await enterQ();await p.waitForTimeout(300);
  const wr=await p.evaluate(i=>({d2:window.__umRoster.slots()[3].idx,msg:(document.getElementById('um-roster-msg')||{}).textContent||'',picked:window.__umPicked({kind:1,idx:i}),c:window.__umRoster.slots().find(s=>s.idx===i),armed:window.__umRoster.armed()}),wc.i);
  ok(wr.d2==null&&wr.c&&wr.c.pos==='C'&&wr.picked&&wr.armed===3,tag+' (4) typing a centre (« '+wc.name.toLowerCase()+' ») while D2 is designated: not put in D, it goes to its own place ('+(wr.c&&wr.c.pos+wr.c.n)+'), lit in the galaxy; D2 stays designated (v21.63.4)');
  await fillQ(tgt.typed.slice(0,3));await p.waitForTimeout(200);
  const si=await p.evaluate(()=>{const b=document.querySelector('#um-roster-sug .um-roster-sug');const i=+b.dataset.i;b.click();return i});await p.waitForTimeout(300);
  ok(await p.evaluate(i=>window.__umRoster.slots()[3].idx===i,si),tag+' (4) a click on a suggestion assigns it to D2');
  // a filled slot can be designated again: G1 replaced
  await p.evaluate(()=>document.querySelector('#um-roster .um-roster-slot[data-k="0"]').click());await p.waitForTimeout(150);
  const rep=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;const taken=new Set(window.__umRoster.slots().map(s=>s.idx));const i=D.t.findIndex((t,i)=>t.pos==='G'&&!taken.has(i));
    document.querySelector('#um-roster-pool .um-roster-pl[data-i="'+i+'"]').click();return i});await p.waitForTimeout(300);
  ok(await p.evaluate(i=>window.__umRoster.slots()[0].idx===i,rep),tag+' (3) a filled slot (G1) designated again takes the new goalie');
  // Accept stays closed until complete
  ok(await p.evaluate(()=>{document.getElementById('um-roster-name').value='x';document.getElementById('um-roster-name').dispatchEvent(new Event('input',{bubbles:true}));return document.getElementById('um-roster-accept').disabled}),tag+' (4) Accept is closed while slots are open');
  // fill the rest through the list (the same click path)
  for(let guard=0;guard<40;guard++){
    const k=await p.evaluate(()=>window.__umRoster.slots().findIndex(s=>s.idx==null));if(k<0)break;
    await p.evaluate(k=>{if(window.__umRoster.armed()!==k)document.querySelector('#um-roster .um-roster-slot[data-k="'+k+'"]').click()},k);await p.waitForTimeout(80);
    await p.evaluate(()=>document.querySelector('#um-roster-pool .um-roster-pl').click());await p.waitForTimeout(120);
  }
  const full=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;const s=window.__umRoster.slots();return {open:+document.getElementById('um-roster-open').textContent,ok:s.every(x=>x.idx!=null&&D.t[x.idx].pos===x.pos),uniq:new Set(s.map(x=>x.idx)).size,ids:s.map(x=>x.idx)}});
  ok(full.open===0&&full.ok&&full.uniq===20,tag+' (4) roster complete: 20 distinct players, each on its own position');
  const TEAM='Équipe parfaite '+vp.width;
  await p.evaluate(t=>{const n=document.getElementById('um-roster-name');n.value=t;n.dispatchEvent(new Event('input',{bubbles:true}))},TEAM);
  ok(await p.evaluate(()=>!document.getElementById('um-roster-accept').disabled),tag+' (4) Accept opens once complete and named');
  await p.evaluate(()=>{const b=document.getElementById('um-roster-accept');b.scrollIntoView();b.click()});await p.waitForTimeout(8000);
  const r=await p.evaluate(t=>{const a=JSON.parse(localStorage.getItem('um.myClass2.v1')||'[]');const c=a.find(x=>x.name===t);const mc=c?window.__umMineCard(c.id):null;
    const ag=mc?window.__umAggregates().c2[mc.idx]:null;const pr=window.__umProbe();const v=mc?pr.visible.find(x=>x.kind===2&&x.idx===mc.idx):null;
    return {n:a.length,c:c?{kindName:c.kindName,universe:c.universe,parts:c.parts.length,sys:[...new Set(c.parts.map(x=>x.sys))]}:null,mc:!!mc,ty:ag&&ag.ty,name:ag&&ag.name,mem:ag?ag.members.slice().sort((x,y)=>x-y):[],vis:!!v,
      cv:mc&&mc.cv,sealed:(document.getElementById('um-roster-sealed')||{}).textContent||'',item:[...document.querySelectorAll('#um-u-mine .um-mine-item .nm')].some(e=>e.textContent.indexOf(t)>=0)}},TEAM);
  ok(r.n===1&&r.c&&r.c.parts===20&&r.c.kindName==='Dream team'&&JSON.stringify(r.c.sys)==='["nhl"]',tag+' (4) Accept stored ONE creation through the existing path: '+JSON.stringify(r.c));
  ok(r.mc&&r.ty==='mine'&&r.name==='✦ '+TEAM,tag+' (4) it is a Class 2 of the floor carrying the team name « '+r.name+' »');
  ok(JSON.stringify(r.mem)===JSON.stringify(full.ids.slice().sort((x,y)=>x-y)),tag+' (4) serpent closure: its members are exactly the 20 roster objects');
  ok(r.vis&&r.cv&&r.cv[0]&&r.cv[1],tag+' (4) manifested in the scene, collapse at T₀ and T₁ '+JSON.stringify(r.cv));
  ok(r.item&&/Scellée/.test(r.sealed),tag+' (4) listed in « Mes créations », roster shows it sealed');
  if(SHOT)await p.screenshot({path:SHOT.replace('.png','-'+vp.width+'.png')});
  ok(errs.length===0,tag+' no page error '+errs.slice(0,2).join(' | '));
  await ctx.close();
}
await b.close();console.log(fails?('FAILED '+fails):'ALL OK');process.exit(fails?1:0)})();
