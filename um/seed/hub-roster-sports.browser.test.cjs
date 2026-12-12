// Browser test — Équipe de rêve multi-sport (Dream Team), v21.63.2, YB1, 11 Dec 2026 (base 043fafe = v21.63.1).
// Éric's order (voice, 11 Dec 2026, 20 h 48): one roster structure (generic core + small per-sport config) on the NFL, MLB and
// football (FIFA) floors, same flow as hockey (hub-roster.browser.test.cjs): blank roster with open counts per position, click a slot,
// assign by list, typed name or galaxy click, Accept seals the Class 2 named after the team through the existing Create path.
// Football: the floor's Class 1 is the club, no player data → the roster shows the [INCOMPLET] gap, refuses clubs, Accept stays closed.
// v21.63.4 (YB1, 12 Dec 2026, Éric 14 h 12 – 14 h 14): galaxy placement by DOUBLE click; a player of another position goes to his own
// place; on the football floor (no players) double click keeps its meaning and the roster refuses clubs through its own path.
// Usage: node hub-roster-sports.browser.test.cjs URL [shot.png]   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
const SHOT=process.argv[3]||'';
const SPORTS={
  nfl:{n:{QB:1,RB:1,WR:3,TE:1,OT:2,G:2,C:1,DE:2,DT:2,LB:3,CB:2,S:2,K:1,P:1},acc:{QB:['QB'],RB:['RB','FB'],WR:['WR'],TE:['TE'],OT:['OT','OL'],G:['G','OL'],C:['C','OL'],DE:['DE','DL'],DT:['DT','NT','DL'],LB:['LB','ILB','MLB','OLB'],CB:['CB','DB'],S:['S','FS','SAF','DB'],K:['K'],P:['P']},
    filters:['club'],absent:['div','lg','bc'],wrongFor:'QB',wrongCode:'K'},
  mlb:{n:{C:1,'1B':1,'2B':1,'3B':1,SS:1,LF:1,CF:1,RF:1,DH:1,SP:5,RP:8},acc:{C:['C'],'1B':['1B'],'2B':['2B'],'3B':['3B'],SS:['SS'],LF:['OF'],CF:['OF'],RF:['OF'],DH:['C','1B','2B','3B','SS','OF'],SP:['P'],RP:['P']},
    filters:['lg','club'],absent:['div','bc'],wrongFor:'C',wrongCode:'P'}
};
const go=async(p,h)=>{await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(7000);
  await p.waitForFunction(h=>{const d=document.getElementById('um-roster');return window.__umRoster&&window.__umRoster.sport()===h&&d&&d.style.display!=='none'&&d.querySelectorAll('.um-roster-slot').length},h,{timeout:20000}).catch(()=>{})};
const counts=p=>p.evaluate(()=>{const n={};document.querySelectorAll('#um-roster .um-roster-n').forEach(e=>n[e.dataset.pos]=+e.textContent);return n});
for(const vp of [{width:1440,height:900},{width:390,height:844}]){
  const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL,{waitUntil:'load'});await p.evaluate(()=>{try{localStorage.removeItem('um.myClass2.v1')}catch(e){}});
  await p.waitForTimeout(2500);
  await p.click('#um-universes [data-universe="sport"]');await p.waitForTimeout(4000);
  let panelHow='';
  const reopen=async()=>{if(await p.evaluate(()=>document.querySelector('.app').classList.contains('noR'))){const tg=await p.$('#tgR');const bb=tg&&await tg.boundingBox();if(bb){await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(300);panelHow='right panel reopened with #tgR'}}};
  const fillQ=async v=>{await reopen();
    const pt=await p.evaluate(()=>{const q=document.getElementById('um-roster-q');for(let x=q;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;q.scrollIntoView({block:'center'});
      const r=q.getBoundingClientRect();const x=r.x+Math.min(40,r.width/2),y=r.y+r.height/2;return document.elementFromPoint(x,y)===q?{x,y}:null});
    if(pt){await p.mouse.click(pt.x,pt.y);await p.keyboard.press('Control+A');await p.keyboard.press('Backspace');await p.keyboard.type(v,{delay:5});return 'real keyboard typing'}
    await p.evaluate(v=>{const q=document.getElementById('um-roster-q');q.focus();q.value=v;q.dispatchEvent(new Event('input',{bubbles:true}))},v);return 'input events (field hidden)'};
  // real galaxy click on a Class 1 object among candidates; returns how
  const galaxyClick=async(cands,done)=>{
    const pts=await p.evaluate(cands=>{const out=[];for(const i of cands){const pt=window.__umRingAt(1,i);if(!pt||pt.z>=1)continue;const e=document.elementFromPoint(pt.x,pt.y);if(e&&e.tagName==='CANVAS')out.push({i,x:pt.x,y:pt.y});if(out.length>=8)break}return out},cands.slice(0,400));
    for(const {i,x,y} of pts){const pt={x,y};
      if(!pt)continue;
      await p.mouse.move(pt.x,pt.y);await p.waitForTimeout(150);if(await p.evaluate(()=>window.__umHoverKey())!=='1:'+i)continue;
      await p.mouse.dblclick(pt.x,pt.y);await p.waitForTimeout(800);
      if(await done(i))return {how:'real mouse double click',i};
    }
    const i=cands[cands.length-1];await p.evaluate(i=>window.__umAct({clicks:2,ref:{kind:1,idx:i}}),i);await p.waitForTimeout(600);
    return {how:'canvas dispatcher __umAct clicks:2 (none answering under the pointer)',i};
  };
  for(const sp of ['nfl','mlb']){
    const S=SPORTS[sp];const tag=sp+' '+vp.width+'px';panelHow='';
    await go(p,sp);
    ok(await p.evaluate(()=>window.__umAggSys())===sp&&await p.evaluate(()=>window.__umRoster.sport())===sp,tag+' on the '+sp.toUpperCase()+' floor, the roster follows the floor');
    // (1) blank roster
    const total=Object.values(S.n).reduce((a,b)=>a+b,0);
    const s1=await p.evaluate(()=>{const d=document.getElementById('um-roster');d.open=true;return {slots:d.querySelectorAll('.um-roster-slot').length,filled:d.querySelectorAll('.um-roster-slot.f').length,
      open:+document.getElementById('um-roster-open').textContent,inc:/\[INCOMPLET\]/.test(d.textContent),sportAttr:d.dataset.sport,acc:window.__umRoster.positions(),after:document.getElementById('um-u-mine').nextSibling===d}});
    ok(s1.slots===total&&s1.filled===0&&s1.open===total,tag+' (1) blank roster: '+s1.slots+' slots, none filled, '+s1.open+' open');
    ok(JSON.stringify(await counts(p))===JSON.stringify(S.n),tag+' (1) open count per position '+JSON.stringify(await counts(p)));
    ok(s1.inc,tag+' (1) the standard template (counts absent from the data) is flagged [INCOMPLET]');
    ok(s1.after&&s1.sportAttr===sp,tag+' same place as hockey (after « Mes créations · Classe 2 »), window tagged data-sport='+s1.sportAttr);
    // design audit (Éric, 22 h 17): Hub header .um-u-h, the name folds nothing, the round button (.um-unroll) folds / unfolds
    const dz=await p.evaluate(()=>{const d=document.getElementById('um-roster');const h=d.querySelector(':scope>.um-u-h'),u=document.getElementById('um-roster-unroll');if(!h||!u)return {h:!!h,u:!!u};
      h.click();const a=!d.querySelector('.b').hidden;u.click();const b=d.querySelector('.b').hidden;const u2=document.getElementById('um-roster-unroll');u2.click();const c=!d.querySelector('.b').hidden;
      return {h:true,u:true,tag:d.tagName,a,b,c}});
    ok(dz.h&&dz.u&&dz.tag==='DIV'&&dz.a&&dz.b&&dz.c,tag+' (design) Hub header .um-u-h; a click on the name folds nothing; the round button folds and unfolds '+JSON.stringify(dz));
    // (2) open slot 0 → only players whose position code the slot accepts (independent read of the data's position column)
    const code0=Object.keys(S.n)[0];
    await p.evaluate(()=>document.querySelector('#um-roster .um-roster-slot[data-k="0"]').click());await p.waitForTimeout(250);
    const exp=(c,arg)=>p.evaluate(([acc,arg])=>{const D=window.LIB.find(l=>l.id===window.__umAggSys()).data;const taken=new Set(window.__umRoster.slots().map(s=>s.idx).filter(x=>x!=null));
      const col=(i,ty)=>(D.t[i].c2||[]).map(ci=>D.c2[ci]).filter(x=>x&&x.ty===ty).map(x=>x.short||x.name);
      const want=D.t.map((t,i)=>i).filter(i=>!taken.has(i)&&col(i,'pos').some(x=>acc.indexOf(x)>=0)&&(!arg.club||D.t[i].sg===arg.club)&&(!arg.lg||col(i,'lg').indexOf(arg.lg)>=0));
      const rows=[...document.querySelectorAll('#um-roster-pool .um-roster-pl')].map(e=>+e.dataset.i);
      return {n:rows.length,exp:want.length,same:JSON.stringify(rows.slice().sort((a,b)=>a-b))===JSON.stringify(want)}},[c,arg]);
    let e0=await exp(S.acc[code0],{});
    ok(await p.evaluate(()=>document.getElementById('um-roster-pool').dataset.pos)===code0&&e0.n>0&&e0.same,tag+' (2) open slot '+code0+'1 reveals exactly the players coded '+S.acc[code0].join('/')+' ('+e0.n+' = '+e0.exp+' in the data)');
    const fl=await p.evaluate(()=>[...document.querySelectorAll('[id^="um-roster-f-"]')].map(e=>e.id.slice(12)));
    ok(JSON.stringify(fl)===JSON.stringify(S.filters),tag+' (2) filters = fields the data holds: '+fl.join(', '));
    ok(await p.evaluate(()=>/\[INCOMPLET\][^]*Division/.test(document.getElementById('um-roster-pool').textContent)),tag+' (2) the missing division field is flagged [INCOMPLET], not invented');
    if(S.filters.includes('lg')){await p.selectOption('#um-roster-f-lg','AL');await p.waitForTimeout(150);const e=await exp(S.acc[code0],{lg:'AL'});
      ok(e.n>0&&e.same,tag+' (2) filter league = AL: '+e.n+' = '+e.exp)}
    const club=await p.evaluate(()=>[...document.querySelectorAll('#um-roster-f-club option')].map(x=>x.value).filter(Boolean)[0]);
    await p.selectOption('#um-roster-f-club',club);await p.waitForTimeout(150);
    let ec=await exp(S.acc[code0],{club,lg:S.filters.includes('lg')?'AL':''});
    ok(ec.n>0&&ec.same,tag+' (2) filter team = '+club+': '+ec.n+' = '+ec.exp);
    await p.selectOption('#um-roster-f-club','');if(S.filters.includes('lg'))await p.selectOption('#um-roster-f-lg','');await p.waitForTimeout(150);
    // (3a) list click → slot 0, same object lit in the galaxy
    const first=await p.evaluate(()=>+document.querySelector('#um-roster-pool .um-roster-pl').dataset.i);
    await p.evaluate(i=>document.querySelector('#um-roster-pool .um-roster-pl[data-i="'+i+'"]').click(),first);await p.waitForTimeout(400);
    const a0=await p.evaluate(i=>({slot:window.__umRoster.slots()[0].idx,picked:window.__umPicked({kind:1,idx:i}),name:window.__umAggregates().c1Items[i].name,data:window.LIB.find(l=>l.id===window.__umAggSys()).data.t[i].s,armed:window.__umRoster.armed()}),first);
    ok(await p.evaluate(()=>!document.querySelector('#um-roster .b').hidden&&!document.querySelector('#um-roster [aria-expanded="true"]:not(#um-roster-unroll)')),tag+' (design) a click on a player NAME assigns and selects, it unfolds nothing');
    ok(a0.slot===first&&a0.picked&&a0.name===a0.data&&a0.armed===1,tag+' (3) list click assigns « '+a0.data+' » to '+code0+'1; purity: the same engine object (index '+first+') is lit in the galaxy; '+(S.n[code0]>1?code0+'2 designated next':code0+' complete → the next role designated by itself (v21.63.4 auto-advance)'));
    // (3b) real galaxy click for slot 1
    const k1=1,code1=await p.evaluate(()=>window.__umRoster.slots()[1].pos);
    await p.evaluate(()=>{if(window.__umRoster.armed()!==1)document.querySelector('#um-roster .um-roster-slot[data-k="1"]').click()});await p.waitForTimeout(150);
    const c1=await p.evaluate(acc=>{const D=window.LIB.find(l=>l.id===window.__umAggSys()).data;const taken=new Set(window.__umRoster.slots().map(s=>s.idx));
      return D.t.map((t,i)=>i).filter(i=>!taken.has(i)&&(D.t[i].c2||[]).map(ci=>D.c2[ci]).some(x=>x&&x.ty==='pos'&&acc.indexOf(x.short||x.name)>=0))},S.acc[code1]);
    const g=await galaxyClick(c1,async()=>(await p.evaluate(()=>window.__umRoster.slots()[1].idx))!=null);
    const g1=await p.evaluate(()=>{const i=window.__umRoster.slots()[1].idx;return i==null?null:{i,picked:window.__umPicked({kind:1,idx:i})}});
    ok(g1&&c1.includes(g1.i)&&g1.picked,tag+' (3) galaxy double click assigns a '+code1+' player to '+code1+(code1===code0?'2':'1')+' ('+g.how+')');
    // wrong position refused
    await p.evaluate(()=>{const k=window.__umRoster.slots().findIndex(s=>s.idx==null);if(window.__umRoster.armed()!==k)document.querySelector('#um-roster .um-roster-slot[data-k="'+k+'"]').click()});await p.waitForTimeout(150);
    const wk=await p.evaluate(()=>window.__umRoster.armed());const wpos=await p.evaluate(k=>window.__umRoster.slots()[k].pos,wk);
    const wrong=await p.evaluate(([acc])=>{const D=window.LIB.find(l=>l.id===window.__umAggSys()).data;const taken=new Set(window.__umRoster.slots().map(s=>s.idx));
      const i=D.t.findIndex((t,i)=>!taken.has(i)&&(t.c2||[]).map(ci=>D.c2[ci]).filter(x=>x&&x.ty==='pos').length>0&&!(t.c2||[]).map(ci=>D.c2[ci]).some(x=>x&&x.ty==='pos'&&acc.indexOf(x.short||x.name)>=0));
      window.__umAct({clicks:2,ref:{kind:1,idx:i}});return i},[S.acc[wpos]]);await p.waitForTimeout(500);
    const w=await p.evaluate(([k,i])=>{const s=window.__umRoster.slots();const at=s.find(x=>x.idx===i);return {s:s[k].idx,msg:(document.getElementById('um-roster-msg')||{}).textContent||'',at:at?at.pos:null,fits:at?window.__umRoster.accepts(at.pos,i):null}},[wk,wrong]);
    ok(w.s==null&&((w.at&&w.fits)||/non assigné/.test(w.msg)),tag+' (3) a player of another position double-clicked in the galaxy is not put in '+wpos+': '+(w.at?'he goes to his own place ('+w.at+')':'« '+w.msg.slice(0,90)+' »'));
    // typed name (accent- and case-blind), Enter assigns
    const tgt=await p.evaluate(acc=>{const D=window.LIB.find(l=>l.id===window.__umAggSys()).data;const taken=new Set(window.__umRoster.slots().map(s=>s.idx));
      const i=D.t.findIndex((t,i)=>!taken.has(i)&&t.s&&/e/.test(t.s)&&D.t.filter(u=>u.s===t.s).length===1&&(t.c2||[]).map(ci=>D.c2[ci]).some(x=>x&&x.ty==='pos'&&acc.indexOf(x.short||x.name)>=0));
      return {i,name:D.t[i].s,typed:D.t[i].s.toUpperCase().replace('E','É')}},S.acc[wpos]);
    const how=await fillQ(tgt.typed.slice(0,-1));await p.waitForTimeout(200);
    const sg=await p.evaluate(i=>[...document.querySelectorAll('#um-roster-sug .um-roster-sug')].map(e=>+e.dataset.i).includes(i),tgt.i);
    // v21.63.4: the last letter completes a unique name → placed by itself; Enter then finds an empty field
    if(/real/.test(how))await p.keyboard.type(tgt.typed.slice(-1));else await p.evaluate(v=>{const q=document.getElementById('um-roster-q');q.value=v;q.dispatchEvent(new Event('input',{bubbles:true}))},tgt.typed);
    await p.waitForTimeout(300);if(await p.evaluate(()=>document.activeElement&&document.activeElement.id==='um-roster-q'))await p.keyboard.press('Enter');await p.waitForTimeout(400);
    ok(sg&&await p.evaluate(([k,i])=>window.__umRoster.slots()[k].idx===i,[wk,tgt.i])&&await p.evaluate(i=>window.__umPicked({kind:1,idx:i}),tgt.i),tag+' (4) typing « '+tgt.typed+' » ['+how+(panelHow?', '+panelHow:'')+'] suggests and assigns '+tgt.name+' to '+wpos+', the same object lit');
    // Accept closed while open
    ok(await p.evaluate(()=>{const n=document.getElementById('um-roster-name');n.value='x';n.dispatchEvent(new Event('input',{bubbles:true}));return document.getElementById('um-roster-accept').disabled}),tag+' (4) Accept is closed while slots are open');
    // fill the rest through the list
    for(let guard=0;guard<60;guard++){
      const k=await p.evaluate(()=>window.__umRoster.slots().findIndex(s=>s.idx==null));if(k<0)break;
      await p.evaluate(k=>{if(window.__umRoster.armed()!==k)document.querySelector('#um-roster .um-roster-slot[data-k="'+k+'"]').click()},k);await p.waitForTimeout(80);
      await p.evaluate(()=>{const e=document.querySelector('#um-roster-pool .um-roster-pl');if(e)e.click()});await p.waitForTimeout(120);
    }
    const full=await p.evaluate(acc=>{const D=window.LIB.find(l=>l.id===window.__umAggSys()).data;const s=window.__umRoster.slots();
      const fit=x=>(D.t[x.idx].c2||[]).map(ci=>D.c2[ci]).some(c=>c&&c.ty==='pos'&&acc[x.pos].indexOf(c.short||c.name)>=0);
      return {open:+document.getElementById('um-roster-open').textContent,ok:s.every(x=>x.idx!=null&&fit(x)),uniq:new Set(s.map(x=>x.idx)).size,ids:s.map(x=>x.idx)}},S.acc);
    ok(full.open===0&&full.ok&&full.uniq===total,tag+' (4) roster complete: '+full.uniq+' distinct players, each on a position its code fits');
    const TEAM='Équipe de rêve '+sp.toUpperCase()+' '+vp.width;
    await p.evaluate(t=>{const n=document.getElementById('um-roster-name');n.value=t;n.dispatchEvent(new Event('input',{bubbles:true}))},TEAM);
    ok(await p.evaluate(()=>!document.getElementById('um-roster-accept').disabled),tag+' (4) Accept opens once complete and named');
    await p.evaluate(()=>{const b=document.getElementById('um-roster-accept');b.scrollIntoView();b.click()});await p.waitForTimeout(8000);
    const r=await p.evaluate(t=>{const a=JSON.parse(localStorage.getItem('um.myClass2.v1')||'[]');const c=a.find(x=>x.name===t);const mc=c?window.__umMineCard(c.id):null;
      const ag=mc?window.__umAggregates().c2[mc.idx]:null;const pr=window.__umProbe();const v=mc?pr.visible.find(x=>x.kind===2&&x.idx===mc.idx):null;
      return {c:c?{kindName:c.kindName,parts:c.parts.length,sys:[...new Set(c.parts.map(x=>x.sys))]}:null,mc:!!mc,ty:ag&&ag.ty,name:ag&&ag.name,mem:ag?ag.members.slice().sort((x,y)=>x-y):[],vis:!!v,cv:mc&&mc.cv,
        sealed:(document.getElementById('um-roster-sealed')||{}).textContent||'',item:[...document.querySelectorAll('#um-u-mine .um-mine-item .nm')].some(e=>e.textContent.indexOf(t)>=0)}},TEAM);
    ok(r.c&&r.c.parts===total&&r.c.kindName==='Dream team'&&JSON.stringify(r.c.sys)===JSON.stringify([sp]),tag+' (4) Accept stored the creation through the existing path: '+JSON.stringify(r.c));
    ok(r.mc&&r.ty==='mine'&&r.name==='✦ '+TEAM,tag+' (4) a Class 2 of the floor carrying the team name « '+r.name+' »');
    ok(JSON.stringify(r.mem)===JSON.stringify(full.ids.slice().sort((x,y)=>x-y)),tag+' (4) serpent closure: its members are exactly the '+total+' roster objects');
    ok(r.vis&&r.cv&&r.cv[0]&&r.cv[1]!==undefined,tag+' (4) manifested in the scene '+JSON.stringify(r.cv));
    ok(r.item&&/Scellée/.test(r.sealed),tag+' (4) listed in « Mes créations », roster shows it sealed');
    if(SHOT)await p.screenshot({path:SHOT.replace('.png','-'+sp+'-'+vp.width+'.png')});
  }
  // hockey roster untouched by the other floors (one roster per sport)
  await go(p,'nhl');
  ok(await p.evaluate(()=>window.__umRoster.sport()==='nhl'&&window.__umRoster.slots().length===20&&window.__umRoster.slots().every(s=>s.idx==null)),'nhl '+vp.width+'px back on hockey: its own blank 20-slot roster (state kept per sport)');
  // football (FIFA floors)
  for(const fb of ['football','fb-eng1']){
    const tag=fb+' '+vp.width+'px';
    await go(p,fb);
    const f1=await p.evaluate(()=>{const d=document.getElementById('um-roster');d.open=true;return {sport:window.__umRoster.sport(),slots:d.querySelectorAll('.um-roster-slot').length,txt:d.textContent}});
    ok(f1.sport==='football'&&f1.slots===11,tag+' the football roster is on this floor: 11 slots');
    ok(JSON.stringify(await counts(p))===JSON.stringify({GK:1,D:4,M:4,F:2}),tag+' (1) open count per position '+JSON.stringify(await counts(p))+' (standard 1-4-4-2, [INCOMPLET])');
    ok(/\[INCOMPLET\][^]*Aucun joueur/.test(f1.txt),tag+' the missing player data is flagged [INCOMPLET] (Class 1 = club), nothing invented');
    await p.evaluate(()=>{if(window.__umRoster.armed()!==0)document.querySelector('#um-roster .um-roster-slot[data-k="0"]').click()});await p.waitForTimeout(200);
    ok(await p.evaluate(()=>!!document.getElementById('um-roster-gap')&&!document.querySelector('#um-roster-pool .um-roster-pl')),tag+' (2) slot GK1: no player list, the gap is shown');
    if(fb==='football'){
      const cands=await p.evaluate(()=>window.LIB.find(l=>l.id===window.__umAggSys()).data.t.map((t,i)=>i));
      const g={how:'roster place hook (double click keeps its meaning on this floor: no players to place)'};await p.evaluate(i=>window.__umRoster.place(i),cands[0]);await p.waitForTimeout(300);
      const m=await p.evaluate(()=>({msg:(document.getElementById('um-roster-msg')||{}).textContent||'',s:window.__umRoster.slots().every(x=>x.idx==null)}));
      ok(/est un club/.test(m.msg)&&/non assigné/.test(m.msg)&&m.s,tag+' (3) a club is refused ('+g.how+'): « '+m.msg.slice(0,80)+' »');
    }
    ok(await p.evaluate(()=>{const n=document.getElementById('um-roster-name');if(!n)return true;n.value='x';n.dispatchEvent(new Event('input',{bubbles:true}));const a=document.getElementById('um-roster-accept');return !a||a.disabled}),tag+' (4) Accept stays closed (no players to seal)');
  }
  if(SHOT)await p.screenshot({path:SHOT.replace('.png','-football-'+vp.width+'.png')});
  ok(errs.length===0,'all '+vp.width+'px no page error '+errs.slice(0,2).join(' | '));
  await ctx.close();
}
await b.close();console.log(fails?('FAILED '+fails):'ALL OK');process.exit(fails?1:0)})();
