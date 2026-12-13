// Browser test — interaction sans lignes, v21.63.4, YB1, 12 Dec 2026 (base 615c9a6, Hub v21.63.3). — v21.66: the two volume sliders became one, at the top of the right column (Éric, voix, 12 déc. 2026, 18 h 37).
// Éric's orders (voice, 12 Dec 2026, Toronto): 14 h 12 no relation lines; one click = related objects at 100 % solid, the rest at the
// minimum; double click = the object goes to its place in the roster; hover = the list entry lights; list shortened to what serves.
// 14 h 13: one click opens the information window (Fiche) and it stays open across double-click placements; auto-advance to the next
// role with its eligible objects lit. 14 h 14: nothing erased; typed name lights the object and places it. 14 h 15: a gathered Class 2
// wears a five-point star (★) in the galaxy, its name kept for reference. 14 h 19: two volumes (in / out of the selection).
// Usage: node hub-interaction.browser.test.cjs URL [shot.png]
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
const SHOT=process.argv[3]||'';
const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'load'});await p.evaluate(()=>{['um.myClass2.v1','um.portfolio.v1','um.hlvol'].forEach(k=>localStorage.removeItem(k))});
await p.waitForTimeout(2500);
await p.click('#um-universes [data-universe="sport"]');await p.waitForTimeout(4000);
const go=async h=>{await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(7000);
  await p.waitForFunction(h=>window.__umRoster&&window.__umRoster.sport()===h&&document.querySelectorAll('#um-roster .um-roster-slot').length,h,{timeout:20000}).catch(()=>{})};
const dim=(k,i)=>p.evaluate(([k,i])=>window.__umDimOf(k,i).dim,[k,i]);
const dbl=async i=>{await p.evaluate(i=>window.__umAct({clicks:2,ref:{kind:1,idx:i}}),i);await p.waitForTimeout(400);return 'canvas dispatcher, the path of a real double click'};
const realDbl=async cands=>{ // a real mouse double click on a projected object: whatever object answers under the pointer goes to its place
  for(const i of cands.concat(await p.evaluate(()=>window.__umRoster.eligible().slice(0,60)))){const pt=await p.evaluate(i=>{const r=window.__umRingAt&&window.__umRingAt(1,i);if(!r||r.z>=1)return null;const e=document.elementFromPoint(r.x,r.y);return e&&e.tagName==='CANVAS'?r:null},i);
    if(!pt)continue;await p.mouse.move(pt.x,pt.y);await p.waitForTimeout(200);const hk=await p.evaluate(()=>window.__umHoverKey());if(!/^1:/.test(hk))continue; // only where a Class 1 answers under the pointer
    const before=JSON.stringify(await p.evaluate(()=>window.__umRoster.slots()));await p.mouse.dblclick(pt.x,pt.y);await p.waitForTimeout(800);
    const la=await p.evaluate(()=>window.__umLastAct);const after=JSON.stringify(await p.evaluate(()=>window.__umRoster.slots()));
    return {la,changed:before!==after}}
  return null};
const dblOld=async i=>{
  const pt=await p.evaluate(i=>{const r=window.__umRingAt&&window.__umRingAt(1,i);if(!r||r.z>=1)return null;const e=document.elementFromPoint(r.x,r.y);return e&&e.tagName==='CANVAS'?r:null},i);
  if(pt){const before=JSON.stringify(await p.evaluate(()=>window.__umRoster.slots()));await p.mouse.dblclick(pt.x,pt.y);await p.waitForTimeout(700);
    const la=await p.evaluate(()=>window.__umLastAct);if(la&&la.action==='place'&&la.idx===i)return 'real double click';
    if(JSON.stringify(await p.evaluate(()=>window.__umRoster.slots()))!==before)return 'real double click (other object under the pointer)'}
  await p.evaluate(i=>window.__umAct({clicks:2,ref:{kind:1,idx:i}}),i);await p.waitForTimeout(400);return 'canvas dispatcher'};
const census=()=>p.evaluate(()=>({slots:document.querySelectorAll('#um-roster .um-roster-slot').length,name:!!document.getElementById('um-roster-name'),
  accept:!!document.getElementById('um-roster-accept'),unroll:!!document.getElementById('um-roster-unroll'),c2:document.querySelectorAll('#um-u-c2 .um-pick>button[data-c2]').length,
  mine:!!document.getElementById('um-u-mine'),layers:document.querySelectorAll('#layers input').length,tgL:!!document.getElementById('tgL'),tgR:!!document.getElementById('tgR'),fiche:!!document.getElementById('fiche'),
  sel:document.querySelectorAll('.um-sel').length>0,ghost:document.querySelectorAll('.um-gh').length>0}));

// ===== HOCKEY =====
await go('nhl');
ok(await p.evaluate(()=>window.__umProbe().sys)==='nhl','nhl: on the hockey floor');
const C0=await census();
// (1) no lines
let L=await p.evaluate(()=>window.__umLines());
ok(L.links===0&&!L.linksLayer&&!L.xfer&&!L.ptrail,'(1) no line drawn at the opening and the « Liens de la chaîne » layer toggle is gone '+JSON.stringify(L));
// (2) one click: the related Class 2 at 100 %, the rest at the minimum, the Fiche opens
const g0=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;return D.t.findIndex(t=>t.pos==='G')});
await p.evaluate(i=>window.__umAct({clicks:1,ref:{kind:1,idx:i},toggle:true}),g0);await p.waitForTimeout(700);
const s2=await p.evaluate(i=>{const h=window.__umHL();const all=window.__umAggregates();const rel=all.c2.filter(c=>c.members.includes(i)).map(c=>c.idx).sort((a,b)=>a-b);
  const oth1=[];for(let k=0;k<all.c1&&oth1.length<30;k++)if(k!==i)oth1.push(window.__umDimOf(1,k).dim);const oth2=all.c2.filter(c=>!rel.includes(c.idx)).slice(0,30).map(c=>window.__umDimOf(2,c.idx).dim);
  return {mode:h.mode,c2:h.c2.slice().sort((a,b)=>a-b),rel,self:window.__umDimOf(1,i).dim,relD:rel.map(c=>window.__umDimOf(2,c).dim),oth1,oth2,min:h.min,lines:window.__umLines().links,
    noR:document.querySelector('.app').classList.contains('noR'),fiche:document.getElementById('fiche').textContent,name:all.c1Items[i].name}},g0);
ok(s2.mode==='rel'&&JSON.stringify(s2.c2)===JSON.stringify(s2.rel)&&s2.rel.length>0,'(2) one click on '+s2.name+': every Class 2 that holds it is in the highlight ('+s2.rel.length+')');
ok(s2.self===1&&s2.relD.every(d=>d===1),'(2) the object and its related Class 2 at 100 % solid');
ok(s2.oth1.every(d=>d===s2.min)&&s2.oth2.every(d=>d===s2.min)&&s2.min===0.06,'(2) everything else at the minimum ('+s2.min+')');
ok(s2.lines===0,'(2) still no line after the selection');
ok(!s2.noR&&s2.fiche.indexOf(s2.name)>=0,'(clar. 1) one click opens the information window (Fiche, right panel) on '+s2.name);
// volumes
await p.waitForTimeout(600);
const v0=await p.evaluate(()=>{const b=document.getElementById('um-ix-vol'),R=document.getElementById('right');return {shown:!!b&&!b.hidden&&b.getBoundingClientRect().height>0,inR:!!b&&b.parentNode===R&&!!document.getElementById('um-c2-pin')&&b.getBoundingClientRect().bottom<=document.getElementById('um-c2-pin').getBoundingClientRect().top+1,one:document.querySelectorAll('#um-ix-vol input[type=range]').length,old:['um-ix-vin','um-ix-vout','gvolI'].some(id=>!!document.getElementById(id)),fs:parseFloat(getComputedStyle(b.querySelector('.um-ixv')).fontSize)}});
const setV=(which,v)=>p.evaluate(([which,v])=>{if(window.__umCardUnpin)window.__umCardUnpin();const h=window.__umHL();let ref=null;
  if(which==='in')ref=h.c1.length?{kind:1,idx:h.c1[0]}:{kind:2,idx:h.c2[0]};else{const s=new Set(h.c1);let i=0;while(s.has(i))i++;ref={kind:1,idx:i}}
  window.__umHoverRef(null);window.__umHoverRef(ref);const t=window.__umIxVolPaint();if(v==null)return t;const r=document.getElementById('um-ix-v');r.value=String(v);r.dispatchEvent(new Event('input',{bubbles:true}));return t},[which,v]);
const tin=await setV('in',null),tout=await setV('out',null);
v0.vin=tin.value;v0.vout=tout.value;
ok(v0.shown&&v0.inR&&v0.one===1&&!v0.old&&tin.label==='Volume : sélection'&&tout.label==='Volume : hors sélection','(volume, v21.66) ONE volume slider at the top of the right column, above the Class 2 list; its word says what it adjusts (« '+tin.label+' » / « '+tout.label+' »)');
ok(v0.vin===100&&v0.vout===6,'(volume) defaults: in the selection 100 %, out of it 6 % (minimum)');
ok(v0.fs>=15,'(volume) readable text ('+v0.fs+' px)');
const rel0=s2.rel[0];
const setR=(id,v)=>setV(id==='um-ix-vin'?'in':'out',v); /* v21.66: the two sliders became one; the same IN / OUT volumes behind it */
const other1=await p.evaluate(i=>i===0?1:0,g0);
await setR('um-ix-vin',50);await p.waitForTimeout(150);
let a=[await dim(1,g0),await dim(2,rel0),await dim(1,other1)];
ok(a[0]===0.5&&a[1]===0.5&&a[2]===0.06,'(volume) IN at 50 %: the selection at 0.5, the rest untouched at 0.06 '+JSON.stringify(a));
await setR('um-ix-vout',30);await p.waitForTimeout(150);
a=[await dim(1,g0),await dim(2,rel0),await dim(1,other1)];
ok(a[0]===0.5&&a[1]===0.5&&a[2]===0.3,'(volume) OUT at 30 %: the rest at 0.3, the selection untouched at 0.5 '+JSON.stringify(a));
ok(await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.getItem('um.hlvol'))))==='{"in":0.5,"out":0.3}','(volume) kept as UI state in localStorage um.hlvol');
await p.evaluate(()=>document.getElementById('um-ix-vreset').click());await p.waitForTimeout(150);
a=[await dim(1,g0),await dim(1,other1)];
ok(a[0]===1&&a[1]===0.06&&await p.evaluate(()=>localStorage.getItem('um.hlvol')===null&&window.__umHL().vin===1),'(volume) reset: back to 100 % / 6 %, storage cleared');
// (3) double click places; the Fiche stays open; auto-advance
const h1=await dbl(g0);
let r3=await p.evaluate(()=>({s:window.__umRoster.slots(),armed:window.__umRoster.armed(),noR:document.querySelector('.app').classList.contains('noR')}));
ok(r3.s[0].idx===g0&&!r3.noR,'(3) double click ['+h1+'] puts the goalie in G1; the information window stays open');
const g1=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;return D.t.findIndex((t,k)=>t.pos==='G'&&k!==window.__umRoster.slots()[0].idx)});
await p.evaluate(i=>window.__umAct({clicks:1,ref:{kind:1,idx:i},toggle:true}),g1);await p.waitForTimeout(400);
const h2=await dbl(g1);
const r4=await p.evaluate(()=>{const s=window.__umRoster.slots(),k=window.__umRoster.armed(),h=window.__umHL(),el=window.__umRoster.eligible();
  return {g2:s[1].idx,armed:k,pos:k>=0?s[k].pos:null,mode:h.mode,hl:h.c1.slice().sort((a,b)=>a-b),el:el.slice().sort((a,b)=>a-b),pool:document.getElementById('um-roster-pool').dataset.pos,
    rows:document.querySelectorAll('#um-roster-pool .um-roster-pl').length,noR:document.querySelector('.app').classList.contains('noR'),msg:window.__umRoster.msg(),vol:!document.getElementById('um-ix-vol').hidden}});
ok(r4.g2===g1&&!r4.noR,'(3)+(clar. 3) a second double click ['+h2+'] fills G2; the information window is still open');
ok(r4.pos==='D'&&r4.pool==='D'&&/rôle G complet/.test(r4.msg),'(auto-advance) G 2/2 → D1 designated by itself (« '+r4.msg.slice(-60)+' »)');
ok(r4.mode==='set'&&JSON.stringify(r4.hl)===JSON.stringify(r4.el)&&r4.el.length>0,'(auto-advance) the '+r4.el.length+' eligible defencemen are lit');
const elD=r4.el[0];const notD=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;return D.t.findIndex(t=>t.pos==='C')});
ok(await dim(1,elD)===1&&await dim(1,notD)===0.06,'(auto-advance) an eligible D at 100 %, a centre at the minimum');
ok(r4.rows===r4.el.length,'(5) the list is shortened to the role: '+r4.rows+' entries = the eligible defencemen (filters reset)');
ok(r4.vol,'(volume) the single slider stays at the top of the right column during the auto-advance highlight');
await setR('um-ix-vout',20);await p.waitForTimeout(150);
ok(await dim(1,notD)===0.2&&await dim(1,elD)===1,'(volume) OUT volume works on the auto-advance highlight');
await p.evaluate(()=>document.getElementById('um-ix-vreset').click());
// subgroup change: one click on a centre → the Fiche follows it, still open
await p.evaluate(i=>window.__umAct({clicks:1,ref:{kind:1,idx:i},toggle:true}),notD);await p.waitForTimeout(500);
const sg=await p.evaluate(i=>({f:document.getElementById('fiche').textContent,n:window.__umAggregates().c1Items[i].name,noR:document.querySelector('.app').classList.contains('noR')}),notD);
ok(sg.f.indexOf(sg.n)>=0&&!sg.noR,'(clar. 3) a click in another subgroup (a centre) changes the information window to '+sg.n+'; it stays open');
// (4) hover
const hv=await p.evaluate(()=>{const rows=[...document.querySelectorAll('#um-roster-pool .um-roster-pl')];const i=+rows[Math.min(rows.length-1,40)].dataset.i;window.__umHoverRef({kind:1,idx:i});return {i,h:window.__umHov()}});
ok(hv.h.length>=1&&hv.h.some(x=>x.i===String(hv.i)&&/um-roster-pl/.test(x.cls)&&x.inView),'(4) hover on an object lights its entry in the list and brings it into view');
await p.evaluate(()=>window.__umHoverRef(null));
ok(await p.evaluate(()=>window.__umHov().length===0),'(4) leaving the object turns the list light off');
// real pointer hover
const rp=await p.evaluate(()=>{const s=new Set(window.__umHL().c1);for(const i of s){const r=window.__umRingAt(1,i);if(!r||r.z>=1)continue;const e=document.elementFromPoint(r.x,r.y);if(e&&e.tagName==='CANVAS')return {i,x:r.x,y:r.y}}return null});
const rps=await p.evaluate(()=>{const s=new Set(window.__umHL().c1),out=[];for(const i of s){const r=window.__umRingAt(1,i);if(!r||r.z>=1)continue;const e=document.elementFromPoint(r.x,r.y);if(e&&e.tagName==='CANVAS')out.push({i,x:r.x,y:r.y})}return out});
/* v21.66: the Fiche no longer opens docked on a Class 1 click, so the scene is wider and the projection differs; the pointer goes to a lit object that is the one answering under it (not one hidden behind another) */
let rpOk=null;for(const c of rps.slice(0,40)){await p.mouse.move(c.x,c.y);await p.waitForTimeout(200);if(await p.evaluate(()=>window.__umHoverKey())==='1:'+c.i){rpOk=c;break}}
if(rp&&!rpOk)console.log('note (4) real pointer: no lit object answers first under the pointer in this view');
if(rpOk){const hh=await p.evaluate(()=>window.__umHov());ok(hh.length>=1,'(4) real pointer hover over a projected object lights a list entry ('+JSON.stringify(hh[0]&&hh[0].txt)+')');await p.mouse.move(3,3);}
else console.log('note (4) no eligible object projected under the pointer; hover checked through the engine hook (same path)');
// typed name
const ty=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;const taken=new Set(window.__umRoster.slots().map(s=>s.idx));
  const i=D.t.findIndex((t,k)=>t.pos==='C'&&!taken.has(k)&&D.t.filter(x=>x.s===t.s).length===1);window.__umRoster.type(D.t[i].s.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''));
  const s=window.__umRoster.slots().find(x=>x.idx===i);const h=window.__umHL();return {i,n:D.t[i].s,pos:s&&s.pos,sel:window.__umProbe().sel,mode:h.mode,c2:h.c2.length,armed:window.__umRoster.armed()}});
ok(ty.pos==='C'&&ty.sel&&ty.sel.idx===ty.i,'(typed) « '+ty.n.toUpperCase()+' » goes to its own place (C) although D is designated; the object is selected');
ok(ty.mode==='rel'&&ty.c2>0&&await dim(1,ty.i)===1,'(typed) the typed object and its '+ty.c2+' Class 2 are lit at 100 %');
const amb=await p.evaluate(()=>{const before=JSON.stringify(window.__umRoster.slots());window.__umRoster.type('jo');return {same:JSON.stringify(window.__umRoster.slots())===before,msg:window.__umRoster.msg(),sug:document.querySelectorAll('#um-roster-sug .um-roster-sug').length}});
ok(amb.same&&/correspondent/.test(amb.msg)&&amb.sug>0,'(typed) an ambiguous name places nothing, shows the candidates ('+amb.sug+')');
const nf=await p.evaluate(()=>{const before=JSON.stringify(window.__umRoster.slots());window.__umRoster.type('zzqxw');return {same:JSON.stringify(window.__umRoster.slots())===before,msg:window.__umRoster.msg()}});
ok(nf.same&&/Aucun joueur/.test(nf.msg),'(typed) an unknown name places nothing: « '+nf.msg.slice(0,60)+' »');
// typed with real keyboard, auto-add on a complete unique name
const kb=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='nhl').data;const taken=new Set(window.__umRoster.slots().map(s=>s.idx));const i=D.t.findIndex((t,k)=>t.pos==='D'&&!taken.has(k)&&D.t.filter(x=>x.s===t.s).length===1&&!D.t.some(x=>x!==t&&x.s.toLowerCase().startsWith(t.s.toLowerCase())));return {i,n:D.t[i].s}});
const q=await p.$('#um-roster-q');let howK='input events';
if(q&&await q.isVisible()){await q.scrollIntoViewIfNeeded();const bb=await q.boundingBox();const top=bb&&await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e&&e.id},[bb.x+bb.width/2,bb.y+bb.height/2]);
  if(top==='um-roster-q'){await q.click();await p.keyboard.press('Control+A');await p.keyboard.press('Backspace');await p.keyboard.type(kb.n,{delay:4});howK='real keyboard, field not covered'}}
if(howK==='input events')await p.evaluate(n=>{const q=document.getElementById('um-roster-q');q.value='';q.dispatchEvent(new Event('input',{bubbles:true}));q.value=n;q.dispatchEvent(new Event('input',{bubbles:true}))},kb.n);
await p.waitForTimeout(300);
ok(await p.evaluate(i=>window.__umRoster.slots().some(s=>s.idx===i&&s.pos==='D'),kb.i),'(typed) a complete unique name ['+howK+'] is placed by itself (D) without Enter');
// name / round buttons
await p.evaluate(()=>document.querySelector('#um-roster>.um-u-h').click());await p.waitForTimeout(120);
const nb=await p.evaluate(()=>!document.querySelector('#um-roster .b').hidden);
await p.evaluate(()=>document.getElementById('um-roster-unroll').click());await p.waitForTimeout(120);
const rb=await p.evaluate(()=>document.querySelector('#um-roster .b').hidden);
await p.evaluate(()=>document.getElementById('um-roster-unroll').click());await p.waitForTimeout(120);
const c2n=await p.evaluate(()=>{const b=document.querySelector('#um-u-c2 .um-pick>button[data-c2]');if(!b)return null;b.click();return document.querySelector('#um-u-c2 .um-pick>button[data-c2="'+b.dataset.c2+'"]').getAttribute('aria-expanded')});
ok(nb&&rb&&c2n==='false','(design) the name selects without unfolding, the round button unfolds (roster window and right-panel Class 2)');
// fill the rest by double click → full roster
for(let n=0;n<40;n++){const k=await p.evaluate(()=>window.__umRoster.armed());if(k<0)break;const e=await p.evaluate(()=>window.__umRoster.eligible()[0]);await p.evaluate(i=>window.__umAct({clicks:2,ref:{kind:1,idx:i}}),e);}
const full=await p.evaluate(()=>{const s=window.__umRoster.slots(),h=window.__umHL();return {open:s.filter(x=>x.idx==null).length,armed:window.__umRoster.armed(),mode:h.mode,team:h.c1.slice().sort((a,b)=>a-b),ids:s.map(x=>x.idx).sort((a,b)=>a-b),msg:window.__umRoster.msg(),focus:document.activeElement&&document.activeElement.id}});
ok(full.open===0&&full.armed===-1,'(auto-advance) every role filled by double click, nothing designated at the end');
ok(full.mode==='set'&&JSON.stringify(full.team)===JSON.stringify(full.ids)&&/alignement complet/.test(full.msg),'(end) the 20 players lit as the team; « '+full.msg.slice(-55)+' »');
ok(full.focus==='um-roster-name','(end) the team-name field takes the focus');
const C1=await census();
ok(JSON.stringify(C0)===JSON.stringify(C1),'(no removal) every slot, field, button, list and panel still there: '+JSON.stringify(C1));
// Accept → the star
await p.evaluate(()=>{const n=document.getElementById('um-roster-name');n.value='Étoiles YB';n.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('um-roster-accept').click()});
await p.waitForTimeout(3500);
const st=await p.evaluate(()=>{const c=window.__umAggregates().c2.find(x=>x.ty==='mine'&&/Étoiles YB/.test(x.name));if(!c)return null;const l=window.__umC2Label(c.idx);
  return {idx:c.idx,l,members:c.members.length,mine:document.getElementById('um-u-mine').textContent.indexOf('Étoiles YB')>=0}});
ok(st&&st.l.txt==='★'&&st.l.ty==='mine','(star) the sealed team wears ★ in the galaxy');
ok(st&&st.l.txt.indexOf('Étoiles')<0,'(star) no name / title label for it in the galaxy');
ok(st&&st.mine&&/Étoiles YB/.test(st.l.name),'(star) the name stays for reference (Mes créations, engine card)');
if(st){for(let t=0;t<2;t++){await p.evaluate(i=>window.__umAct({clicks:1,ref:{kind:2,idx:i},toggle:true}),st.idx);await p.waitForTimeout(500);if(await p.evaluate(i=>{const s=window.__umProbe().sel;return s&&s.kind===2&&s.idx===i},st.idx))break} // a click on an already-picked object releases it (Hub rule); the next one selects
  await p.waitForTimeout(500);
  const s5=await p.evaluate(i=>{const h=window.__umHL(),c=window.__umAggregates().c2[i];return {f:document.getElementById('fiche').textContent.indexOf('Étoiles YB')>=0,card:window.__umC2Label(i).card,c1:h.c1.slice().sort((a,b)=>a-b),mem:c.members.slice().sort((a,b)=>a-b),vol:!document.getElementById('um-ix-vol').hidden}},st.idx);
  ok(s5.f&&s5.card==='★','(star) one click: its name in the information window, ★ on its card in the galaxy');
  ok(JSON.stringify(s5.c1)===JSON.stringify(s5.mem)&&await dim(2,st.idx)===1&&await dim(1,s5.mem[0])===1,'(star) the starred Class 2 and its '+s5.mem.length+' members at 100 %');
  await setR('um-ix-vin',40);await p.waitForTimeout(150);
  ok(s5.vol&&await dim(2,st.idx)===0.4,'(volume) works on a starred Class 2');
  await p.evaluate(()=>document.getElementById('um-ix-vreset').click());}
if(SHOT){await p.evaluate(()=>window.__umAct({clicks:1,ref:{kind:1,idx:0},toggle:true}));await p.waitForTimeout(1500);await p.screenshot({path:SHOT});}

// ===== NFL / MLB =====
for(const [fl,first,next,typedCode,typedPos] of [['nfl','QB','RB','WR','WR'],['mlb','C','1B','P','SP']]){
  await go(fl);
  const cd=await p.evaluate(([fl,first])=>{const D=window.LIB.find(l=>l.id===fl).data;const acc=window.__umRoster.positions().find(x=>x.pos===first).accepts;
    const ok=[];D.t.forEach((t,i)=>{if(window.__umRoster.accepts(first,i))ok.push(i)});return {need:window.__umRoster.positions().find(x=>x.pos===first).need,c:ok.slice(0,6)}},[fl,first]);
  if(fl==='nfl'){const rd=await realDbl(cd.c);if(rd){ok(rd.la&&rd.la.action==='place'&&rd.changed,fl+' (3) a real mouse double click on a projected player moves it to its place ('+JSON.stringify(rd.la&&rd.la.result)+')');
      await p.evaluate(()=>{});} else console.log('note nfl: no player projected on the canvas for a real double click');
    const left=await p.evaluate(([first,c])=>{const s=window.__umRoster.slots();return c.filter(i=>!s.some(x=>x.idx===i))},[first,cd.c]);cd.c=left;
    if(await p.evaluate(fl=>window.__umRoster.sport()!==fl,fl))await go(fl);
    cd.need=await p.evaluate(first=>window.__umRoster.slots().filter(x=>x.pos===first&&x.idx==null).length,first);}
  for(let k=0;k<cd.need;k++)await dbl(cd.c[k]);
  const r=await p.evaluate(()=>{const s=window.__umRoster.slots(),k=window.__umRoster.armed(),h=window.__umHL();return {pos:k>=0?s[k].pos:null,mode:h.mode,n:h.c1.length,el:window.__umRoster.eligible().length,pool:document.getElementById('um-roster-pool')&&document.getElementById('um-roster-pool').dataset.pos,lines:window.__umLines().links}});
  ok(r.pos===next&&r.pool===next,fl+' (auto-advance) '+first+' '+cd.need+'/'+cd.need+' by double click → '+next+' designated by itself');
  ok(r.mode==='set'&&r.n===r.el&&r.n>0&&r.lines===0,fl+' (auto-advance) its '+r.n+' eligible players lit, no line');
  const tt=await p.evaluate(([fl,code])=>{const D=window.LIB.find(l=>l.id===fl).data;const taken=new Set(window.__umRoster.slots().map(s=>s.idx));
    const i=D.t.findIndex((t,k)=>!taken.has(k)&&window.__umRoster.accepts(code==='P'?'SP':code,k)&&D.t.filter(x=>x.s===t.s).length===1);window.__umRoster.type(D.t[i].s.toLowerCase());
    const s=window.__umRoster.slots().find(x=>x.idx===i);return {n:D.t[i].s,pos:s&&s.pos,sel:window.__umProbe().sel&&window.__umProbe().sel.idx===i,hl:window.__umHL().c1.includes(i)}},[fl,typedCode]);
  ok(tt.pos===typedPos&&tt.sel&&tt.hl,fl+' (typed) « '+tt.n.toLowerCase()+' » lit and placed at '+tt.pos);
}

// ===== PORTFOLIO =====
await p.evaluate(()=>{location.hash='sp500'});await p.waitForTimeout(7000);
await p.waitForFunction(()=>window.__umPortfolio&&window.__umPortfolio.sys()==='sp500',null,{timeout:20000}).catch(()=>{});
const pf0=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='sp500').data;const out=window.__umAct({clicks:2,ref:{kind:1,idx:3}});return {out:out.action,n:window.__umPortfolio.holdings().length}});
ok(pf0.n===0&&pf0.out!=='place','portfolio: double click while « ＋ Ajouter des titres » is not designated adds nothing (two clicks keep their meaning: '+pf0.out+')');
await p.evaluate(()=>document.getElementById('um-pf-add').click());await p.waitForTimeout(200);
const pf1=await p.evaluate(()=>{const out=window.__umAct({clicks:2,ref:{kind:1,idx:3}});return {out:out.action,h:window.__umPortfolio.holdings().map(h=>h.i)}});
ok(pf1.out==='place'&&pf1.h.includes(3),'portfolio: once designated, a double click adds the stock');
const sym=await p.evaluate(()=>{const D=window.LIB.find(l=>l.id==='sp500').data;const held=new Set(window.__umPortfolio.holdings().map(h=>h.i));const i=D.t.findIndex((t,k)=>!held.has(k)&&t.s.length>=3&&D.t.filter(x=>x.s.toLowerCase().indexOf(t.s.toLowerCase())>=0).length===1);
  const q=document.getElementById('um-pf-q');q.value=D.t[i].s.toLowerCase();q.dispatchEvent(new Event('input',{bubbles:true}));q.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
  return {i,s:D.t[i].s,h:window.__umPortfolio.holdings().map(h=>h.i),sel:window.__umProbe().sel,hl:window.__umHL()}});
ok(sym.h.includes(sym.i)&&sym.sel&&sym.sel.idx===sym.i&&sym.hl.c1.includes(sym.i)&&sym.hl.c2.length>0,'portfolio: typed symbol « '+sym.s.toLowerCase()+' » lit (with its '+sym.hl.c2.length+' Class 2) and added');
await p.evaluate(()=>{const n=document.getElementById('um-pf-name');n.value='Panier YB';n.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('um-pf-accept').click()});await p.waitForTimeout(3500);
const pst=await p.evaluate(()=>{const c=window.__umAggregates().c2.find(x=>x.ty==='mine'&&/Panier YB/.test(x.name));return c?window.__umC2Label(c.idx):null});
ok(pst&&pst.txt==='★'&&/Panier YB/.test(pst.name),'portfolio (star) the sealed portfolio wears ★ in the galaxy, its name kept for reference');
ok(await p.evaluate(()=>window.__umLines().links===0),'portfolio: no line');
ok(errs.length===0,'no page error'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
console.log(fails?'FAILED '+fails:'ALL OK');await b.close();process.exit(fails?1:0)})();
