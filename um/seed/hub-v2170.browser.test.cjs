// Browser test, v21.70 — sélection roster et planches contractées (Éric, voix, 13 déc. 2026, 18 h 43 – 18 h 49). YB1.
// Usage: node hub-v2170.browser.test.cjs URL [shots dir]   (URL = the /um/ page)
// (1) the hand in words (Gauche / Droite / Ambidextre or [INCOMPLET]) on every player entry, every sport; (2) every position included by
// default, the full roster; (3) subgroups collapsed, names only; (4, 9) stacked filters INTERSECT (Russia then Defence = Russian defencemen;
// every pair of dimensions; removing one widens back; clearing gives the full roster), in the roster selection and in the engine's
// picked Class 2; (5) contracted boards: hover lights only the related subgroups, by name; (6) the Class 2 reference row under the roster,
// in step with hover and click; (8) the fixed context slots: present and labelled when empty, filled by hover in step with the
// highlight rule, kept by pin, emptied by release; (10) the selection slot and the unroll slot side by side, a choice fills the unroll;
// (7, 8, 10) no open list outside the slots, every folded piece still reachable; no page error.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL [shots]');process.exit(2)}
const D=process.argv[3]||'';if(D)require('fs').mkdirSync(D,{recursive:true});
const shot=async(p,n,sel)=>{if(!D)return;if(sel)await p.evaluate(s=>{const e=document.querySelector(s);if(e)e.scrollIntoView({block:'start'})},sel);await p.waitForTimeout(250);await p.screenshot({path:D.replace(/\/?$/,'/')+n})};
const go=async(p,h)=>{await p.evaluate(h=>{location.hash=h},h);await p.waitForTimeout(6000);
  await p.waitForFunction(h=>{const d=document.getElementById('um-roster');return window.__umRoster&&window.__umRoster.sport()===h&&d&&d.style.display!=='none'&&document.getElementById('um-v70-pair')},h,{timeout:25000}).catch(()=>{});await p.waitForTimeout(600)};
const pause=p=>p.evaluate(()=>{const b=document.getElementById('play');if(b&&!/▶/.test(b.textContent))b.click()});
const S=p=>p.evaluate(()=>window.__umRoster.sel());
const same=(a,b)=>a.length===b.length&&a.every((x,k)=>x===b[k]);
const sorted=a=>a.slice().sort((x,y)=>x-y);
// open the subgroup chain (toggle events, as a click on the name would)
const openChain=p=>p.evaluate(async()=>{for(let k=0;k<4;k++){const d=[...document.querySelectorAll('#um-v70-unr .um-v70-g')].find(x=>!x.classList.contains('open'));const lv=document.querySelector('#um-v70-unr .um-v70-pl');if(lv)break;if(!d)break;d.querySelector('.um-v70-gh').click();await new Promise(r=>setTimeout(r,250))}return document.querySelectorAll('#um-v70-unr .um-v70-pl').length});
const findPlayer=async p=>{for(let i=0;i<600;i++){const pt=await p.evaluate(i=>{const r=window.__umRingAt&&window.__umRingAt(1,i);if(!r||r.z>=1)return null;const e=document.elementFromPoint(r.x,r.y);return e&&e.tagName==='CANVAS'?r:null},i);if(!pt)continue;
  await p.mouse.move(pt.x,pt.y);await p.waitForTimeout(220);const hk=await p.evaluate(()=>window.__umHoverKey());if(/^1:/.test(hk))return {pt,idx:+hk.slice(2)}}return null};
const emptySpot=async p=>{const pts=await p.evaluate(()=>{const r=document.getElementById('stage').getBoundingClientRect(),out=[];for(let y=r.top+50;y<r.bottom-40;y+=23)for(let x=r.left+20;x<r.right-20;x+=37){const e=document.elementFromPoint(x,y);if(e&&e.tagName==='CANVAS')out.push({x,y})}return out.slice(0,150)});
  for(const pt of pts){await p.mouse.move(pt.x,pt.y);await p.waitForTimeout(120);if(!(await p.evaluate(()=>window.__umHoverKey())))return pt}return pts[0]};
const ctx=p=>p.evaluate(()=>window.__umV70.ctx());
const ctxSet=c=>sorted([].concat(...Object.values(c.slots).map(s=>s.c2)));
// open lists outside the slots: ≥ 6 visible children of one kind, stacked one per line; and no visible ul / ol
const openLists=p=>p.evaluate(()=>{const R=document.getElementById('right');if(!R)return ['no #right'];const out=[];
  const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
  const inSlot=e=>e.closest('#um-v70-sel,#um-v70-unr,#um-v70-ctx,#um-v70-tpl')||(e.closest('details:not([open])')&&e.closest('details:not([open])')!==e&&!e.matches('summary')); /* a folded section is not an open list */
  R.querySelectorAll('*').forEach(e=>{if(inSlot(e)||!vis(e))return;if(/^(UL|OL)$/.test(e.tagName)){out.push(e.tagName+'#'+e.id);return}
    const ch=[...e.children].filter(vis);if(ch.length<6)return;const sig=x=>x.tagName+'.'+[...x.classList].filter(c=>!/^(on|pk|f|um-hov)$/.test(c)).sort().join('.');
    const cnt={};ch.forEach(x=>{cnt[sig(x)]=(cnt[sig(x)]||0)+1});const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];if(top[1]<6)return;
    const items=ch.filter(x=>sig(x)===top[0]),tops=new Set(items.map(x=>Math.round(x.getBoundingClientRect().top)));
    if(items.length/tops.size<1.5)out.push((e.id?'#'+e.id:e.tagName+'.'+e.className)+' ('+items.length+' '+top[0]+')')});return out});
for(const vp of [{width:1280,height:800}]){
  const c=await b.newContext({viewport:vp});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL+'#nhl',{waitUntil:'load'});await p.waitForTimeout(9000);
  ok(await p.evaluate(()=>/^v21\.(70|7[1-9])$/.test(document.querySelector('meta[name=um-build]').content)),'build v21.70 or later');
  if(D)await shot(p,'00-fenetre-droite-apres-1280.png');
  for(const h of ['nhl','nfl','mlb','football']){
    if(h!=='nhl')await go(p,h);else await go(p,'nhl');
    const tag=h.toUpperCase()+':';
    let s=await S(p);ok(!!s,tag+' roster selection present');if(!s)continue;
    // (2) every position included, the full roster
    const cb=await p.evaluate(()=>[...document.querySelectorAll('#um-v70-sel .um-v70-pos input')].map(i=>({p:i.dataset.pos,on:i.checked})));
    ok(s.all.every(x=>s.inc.indexOf(x)>=0)&&cb.length>=s.all.length&&cb.every(x=>x.on),tag+' every position included and checked by default ('+s.all.join(',')+')');
    ok(s.ids.length===s.total&&Object.values(s.f).every(v=>!v),tag+' no filter: the full roster ('+s.ids.length+' / '+s.total+')');
    // (10) the two slots side by side
    const pr=await p.evaluate(()=>{const a=document.getElementById('um-v70-sel').getBoundingClientRect(),b=document.getElementById('um-v70-unr').getBoundingClientRect(),t=document.getElementById('um-v70-tpl').getBoundingClientRect();return {at:a.top,bt:b.top,al:a.left,ar:a.right,bl:b.left,w:a.width,bw:b.width,tplAbove:t.bottom<=a.top+1}});
    ok(Math.abs(pr.at-pr.bt)<2&&pr.ar<=pr.bl+1&&pr.w>60&&pr.bw>60,tag+' selection slot (left) and unroll slot (right) side by side '+JSON.stringify(pr));
    ok(pr.tplAbove,tag+' the roster template sits at the top, above the two slots');
    // (3) subgroups collapsed, names only
    const g=await p.evaluate(()=>{const d=[...document.querySelectorAll('#um-v70-unr .um-v70-g')];return {n:d.length,open:d.filter(x=>x.classList.contains('open')).length,inner:document.querySelectorAll('#um-v70-unr .um-v70-in').length,names:d.slice(0,3).map(x=>x.querySelector('.um-v70-gh').textContent.replace(/^[▸▾]\s*/,'').trim())}});
    if(h==='football')ok(g.n===0&&await p.evaluate(()=>/INCOMPLET/.test(document.getElementById('um-v70-unr').textContent)),tag+' no player in the data: [INCOMPLET], nothing invented');
    else ok(g.n>0&&g.open===0&&g.inner===0&&g.names.every(x=>x.length>0),tag+' subgroups collapsed, names only ('+g.n+': '+g.names.join(' | ')+')');
    if(h==='nhl'&&D)await shot(p,'02-roster-complet-en-tete-1280.png','#um-roster');
    if(h==='nhl'&&D)await shot(p,'03-sous-groupes-replies-1280.png','#um-v70-pair');
    // (1) the hand on every player entry
    if(h!=='football'){const n=await openChain(p);
      const hd=await p.evaluate(h=>{const L=[...document.querySelectorAll('#um-v70-unr .um-v70-pl')];const D=window.LIB.find(l=>l.id===h).data;
        return {n:L.length,bad:L.filter(e=>{const s=e.querySelectorAll('.um-hand');if(!s.length)return true;return [...s].some(x=>!/(Gauche|Droite|Ambidextre|\[INCOMPLET\])/.test(x.textContent))}).length,
          wrong:h==='nhl'?L.filter(e=>{const t=D.t[+e.dataset.i],x=e.querySelector('.um-hand');return x.dataset.hand!==(t.sh==='L'||t.sh==='R'?t.sh:'')}).length:0,txt:L[0]?L[0].textContent.replace(/\s+/g,' ').slice(0,80):''}},h);
      ok(n>0&&hd.n>0&&hd.bad===0&&hd.wrong===0,tag+' every player entry shows the hand in words ('+hd.n+' entries; e.g. '+hd.txt+')');
      if(h==='nhl'&&D)await shot(p,'01-selection-main-G-D-1280.png','#um-v70-pair');
      // the designated-role list too
      const pool=await p.evaluate(()=>{const b=document.querySelector('#um-roster .um-roster-slot');b.click();return new Promise(r=>setTimeout(()=>{const L=[...document.querySelectorAll('#um-roster-pool .um-roster-pl')];const inU=!!document.querySelector('#um-v70-unr #um-roster-pool');r({n:L.length,bad:L.filter(e=>!e.querySelector('.um-hand')).length,inU})},400))});
      ok(pool.n>0&&pool.bad===0&&pool.inU,tag+' the designated-role list opens in the unroll slot, hand on each entry ('+pool.n+')');
      await p.evaluate(()=>{const b=document.querySelector('#um-roster .um-roster-slot[aria-pressed="true"]');if(b)b.click()});await p.waitForTimeout(300);
    }
    // (10) a choice in the selection slot fills the unroll slot (a real select)
    if(s.dims.length){const k=s.dims[s.dims.length>3?3:0];const v=await p.evaluate(k=>{const o=[...document.querySelectorAll('#um-v70-f-'+k+' option')].filter(o=>o.value);return o[0]?o[0].value:null},k);
      await p.selectOption('#um-v70-f-'+k,v);await p.waitForTimeout(400);
      const u=await p.evaluate(()=>({h:document.querySelector('#um-v70-unr .um-v70-h').textContent,n:+document.getElementById('um-v70-count').dataset.n,ids:window.__umRoster.sel().ids.length}));
      ok(u.ids>0&&u.ids<s.total&&u.n===u.ids&&u.h.indexOf(String(u.ids))>=0,tag+' a choice ('+k+' = '+v+') in the selection slot fills the unroll slot: '+u.h);
      if(h==='nhl'&&D){await openChain(p);await shot(p,'04-filtre-empile-applique-1280.png','#um-v70-pair')}
      await p.evaluate(()=>window.__umRoster.clearSel());}
    // (9) intersection — roster selection
    if(h!=='football'){
      const R=await p.evaluate(()=>{const s=window.__umRoster.sel(),vals={};s.ids.forEach(i=>vals[i]=window.__umRoster.selVals(i));return {vals,dims:s.dims,all:s.all,total:s.total}});
      const ids=f=>Object.keys(R.vals).map(Number).filter(i=>f(R.vals[i])).sort((a,b)=>a-b);
      const setF=(k,v)=>p.evaluate(([k,v])=>window.__umRoster.setF(k,v),[k,v]);
      const pickVal=k=>{const c={};Object.values(R.vals).forEach(x=>x.v[k].forEach(v=>c[v]=(c[v]||0)+1));return Object.entries(c).sort((a,b)=>b[1]-a[1]).map(e=>e[0])[0]};
      if(h==='nhl'){await setF('nat','RUS');const a=sorted((await S(p)).ids);await p.evaluate(()=>{['G','C','L','R','_autre'].forEach(x=>window.__umRoster.setPos(x,false))});const b2=sorted((await S(p)).ids);
        const want=ids(x=>x.v.nat.indexOf('RUS')>=0&&x.pos.indexOf('D')>=0),allD=ids(x=>x.pos.indexOf('D')>=0);
        ok(same(a,ids(x=>x.v.nat.indexOf('RUS')>=0))&&a.length>0,'NHL: Russia → the Russians only ('+a.length+')');
        ok(same(b2,want)&&b2.length>0&&b2.length<allD.length&&b2.length<a.length,'NHL: Russia then Defence → only the Russian defencemen ('+b2.length+'), not every defenceman ('+allD.length+')');
        await setF('nat','');ok(same(sorted((await S(p)).ids),allD),'NHL: removing Russia widens back to every defenceman ('+allD.length+')');
        await p.evaluate(()=>window.__umRoster.clearSel());ok((await S(p)).ids.length===R.total,'NHL: clearing everything gives the full roster ('+R.total+')');}
      // every pair of dimensions (the positions are one more dimension: a union inside it)
      const D2=R.dims.concat(['pos']);let pairs=0,pairBad=[];
      for(let x=0;x<D2.length;x++)for(let y=x+1;y<D2.length;y++){const kx=D2[x],ky=D2[y];
        const vx=kx==='pos'?null:pickVal(kx),vy=ky==='pos'?null:pickVal(ky),posKeep=R.all[1]||R.all[0];
        const fx=v=>kx==='pos'?v.pos.indexOf(posKeep)>=0:v.v[kx].indexOf(vx)>=0,fy=v=>ky==='pos'?v.pos.indexOf(posKeep)>=0:v.v[ky].indexOf(vy)>=0;
        const apply=async(k,v,on)=>{if(k==='pos')await p.evaluate(([keep,on])=>{const s=window.__umRoster.sel();s.all.concat(['_autre']).forEach(q=>{if(q!==keep)window.__umRoster.setPos(q,!on)})},[posKeep,on]);else await setF(k,on?v:'')};
        await apply(kx,vx,true);const a=sorted((await S(p)).ids);await apply(ky,vy,true);const both=sorted((await S(p)).ids);await apply(kx,vx,false);const back=sorted((await S(p)).ids);await p.evaluate(()=>window.__umRoster.clearSel());
        pairs++;if(!(same(a,ids(fx))&&same(both,ids(v=>fx(v)&&fy(v)))&&same(back,ids(fy))))pairBad.push(kx+'×'+ky+' '+a.length+'/'+both.length+'/'+back.length)}
      ok(pairs>0&&!pairBad.length,tag+' every pair of dimensions intersects, and removing the first widens back to the second ('+pairs+' pairs: '+D2.join(', ')+(pairBad.length?' · bad '+pairBad.join('; '):'')+')');
      ok((await S(p)).ids.length===R.total,tag+' cleared: full roster again');
    }
    // (9) intersection — the engine's picked Class 2 (the rink and the right window act through the same picks)
    if(h==='nhl'||h==='mlb'){
      const r=await p.evaluate(h=>{const all=window.__umC2All();const L=window.LIB.find(l=>l.id===h).data;
        const A=h==='nhl'?all.find(c=>c.ty==='nat'&&/Russie/.test(c.name)):all.find(c=>c.ty==='lg'&&c.name==='AL'),B=h==='nhl'?all.find(c=>c.ty==='pos'&&/^défenseur$/i.test(c.name)):all.find(c=>c.ty==='pos'&&c.name==='P');
        if(!A||!B)return {miss:[!!A,!!B]};
        const mem=ci=>{const s=[];L.t.forEach((t,i)=>{if(window.__umRelC2({kind:1,idx:i}).some(c=>c.idx===ci))s.push(i)});return s};
        const a=mem(A.idx),bb=mem(B.idx),both=a.filter(i=>bb.indexOf(i)>=0);
        (window.__umPickList()||[]).forEach(o=>window.__umSetPick({kind:o.kind,idx:o.idx},false));
        window.__umSelect({kind:2,idx:A.idx});const f1=window.__umC2Filter();
        window.__umSelect({kind:2,idx:B.idx});const f2=window.__umC2Filter(),hl=window.__umHL().c1;
        window.__umSetPick({kind:2,idx:A.idx},false);const f3=window.__umC2Filter();
        (window.__umPickList()||[]).forEach(o=>window.__umSetPick({kind:o.kind,idx:o.idx},false));const f4=window.__umC2Filter();
        const S=x=>(x||[]).slice().sort((p,q)=>p-q).join(',');
        return {A:A.name,B:B.name,a:a.length,b:bb.length,both:both.length,f1ok:S(f1)===S(a),f2ok:S(f2)===S(both),hlok:both.every(i=>hl.indexOf(i)>=0)&&hl.filter(i=>both.indexOf(i)<0).length===0,f3ok:S(f3)===S(bb),f4:f4}},h);
      ok(r.f1ok&&r.f2ok&&r.hlok&&r.both>0&&r.both<r.b,tag+' engine picks: '+r.A+' then '+r.B+' light only their intersection ('+r.both+', not '+r.b+')'+(r.miss?' missing '+r.miss:''));
      ok(r.f3ok,tag+' engine picks: removing '+r.A+' widens back to '+r.B+' ('+r.b+')');
      ok(r.f4===null,tag+' engine picks: everything cleared, no filter left');
    }
    // (6) the Class 2 reference row, under the roster
    const row=await p.evaluate(()=>{const r=document.getElementById('um-v70-c2row'),ro=document.getElementById('um-roster');return {n:r?r.querySelectorAll('.um-v70-c').length:0,all:window.__umC2All().length,under:!!(r&&ro&&ro.compareDocumentPosition(r)&Node.DOCUMENT_POSITION_FOLLOWING&&r.getBoundingClientRect().top>=ro.getBoundingClientRect().bottom-1),oneRow:r?new Set([...r.querySelectorAll('.um-v70-c')].map(e=>e.offsetTop)).size:0}});
    ok(row.n===row.all&&row.under&&row.oneRow===1,tag+' every Class 2 lined up in one row under the roster ('+row.n+'/'+row.all+')');
    // (7, 8, 10) no open list outside the slots
    const ol=await openLists(p);ok(!ol.length,tag+' no open list in the right window outside the slots '+ol.join(', '));
  }
  // (8) fixed slots, hover, pin, release — and (5) contracted boards, (6) the row in step — on the hockey floor
  await go(p,'nhl');await pause(p);await p.waitForTimeout(300);
  {const e0=await emptySpot(p);await p.mouse.click(e0.x,e0.y);await p.keyboard.press('Escape');await p.waitForTimeout(400);}
  let cx=await ctx(p);const L8=['Équipe','Division / ligue','Poste','Origine','Cohorte','Main','Classe 2','Analyse'];
  ok(cx&&L8.every(l=>Object.values(cx.slots).some(s=>s.label===l))&&Object.values(cx.slots).every(s=>s.empty),'fixed slots present and labelled, empty when nothing is hovered or pinned ('+Object.values(cx.slots).map(s=>s.label).join(', ')+')');
  const geo=await p.evaluate(()=>{const c=document.getElementById('um-v70-ctx'),pr=document.getElementById('um-v70-pair');return {afterVol:c.parentNode.id==='right'&&[...c.parentNode.children].filter(e=>e!==c&&e.getClientRects().length).every(e=>e.getBoundingClientRect().top>=c.getBoundingClientRect().bottom-1)&&!document.getElementById('um-ix-vol'),aboveRow:c.getBoundingClientRect().top<document.getElementById('um-v70-c2row').getBoundingClientRect().top,abovePair:c.getBoundingClientRect().top<pr.getBoundingClientRect().top}});
  ok(geo.afterVol&&geo.aboveRow&&geo.abovePair,'layout (v21.73, Éric 14 déc. 19 h 33): the fixed slots are back at the head of the right window (the volume slider stays removed), above the roster slots and the Class 2 row');
  const hp=await findPlayer(p);ok(!!hp,'a player answers under the pointer');
  if(hp){cx=await ctx(p);const rel=sorted(await p.evaluate(i=>window.__umRelC2({kind:1,idx:i}).map(c=>c.idx),hp.idx));const rw=await p.evaluate(()=>window.__umV70.row());
    ok(cx.src==='survol'&&same(ctxSet(cx),rel)&&rel.length>0,'hover fills the slots with exactly the related Class 2 ('+rel.length+')');
    ok(same(sorted(rw.on),rel),'the Class 2 row lights the same ones, in step with the hover');
    ok(Object.values(cx.slots).every(s=>s.txt.length<200)&&!(await p.evaluate(()=>document.querySelector('#um-v70-ctx button,#um-v70-ctx details,#um-v70-ctx ul'))),'slots show element names only, no expanded detail');
    if(D)await shot(p,'05-fentes-remplies-survol-1280.png');
    await p.mouse.click(hp.pt.x,hp.pt.y);await p.waitForTimeout(800);const e1=await emptySpot(p);await p.waitForTimeout(400);
    cx=await ctx(p);const hl=sorted(await p.evaluate(()=>window.__umHL().c2));const pin=await p.evaluate(()=>window.__umCardPin());
    ok(!!pin&&cx.src==='épinglé'&&same(ctxSet(cx),hl)&&hl.length>0,'pin keeps the slots filled with exactly the rink highlight ('+hl.length+')');
    await p.keyboard.press('Escape');await p.waitForTimeout(500);cx=await ctx(p);
    ok(Object.values(cx.slots).every(s=>s.empty)&&!(await p.evaluate(()=>window.__umV70.row().on.length)),'release (Échap) empties the slots and the row');
    // (5) boards contracted to the maximum: the roster rolled, the folded sections closed
    await p.evaluate(()=>{const u=document.getElementById('um-roster-unroll');if(u&&u.getAttribute('aria-expanded')==='true')u.click()});await p.waitForTimeout(300);
    const hp2=await findPlayer(p);if(hp2){cx=await ctx(p);const rel2=sorted(await p.evaluate(i=>window.__umRelC2({kind:1,idx:i}).map(c=>c.idx),hp2.idx));const rw2=await p.evaluate(()=>window.__umV70.row());
      ok(same(ctxSet(cx),rel2)&&same(sorted(rw2.on),rel2)&&rw2.on.length<rw2.n,'contracted boards: hover lights only the related subgroups ('+rel2.length+' of '+rw2.n+'), by name')}
    await p.evaluate(()=>{const u=document.getElementById('um-roster-unroll');if(u&&u.getAttribute('aria-expanded')==='false')u.click()});await p.waitForTimeout(300);
    {const e2=await emptySpot(p);await p.mouse.click(e2.x,e2.y);await p.keyboard.press('Escape');}
  }
  // a click on a chip of the row acts like the Class 2 list (the same button), and lights in step
  {const r=await p.evaluate(()=>{const ch=document.querySelector('#um-v70-c2row .um-v70-c[data-ty="div"]')||document.querySelector('#um-v70-c2row .um-v70-c');const i=+ch.dataset.c2;ch.click();
    return new Promise(res=>setTimeout(()=>{const pk=window.__umPickList().some(o=>o.kind===2&&o.idx===i);const on=ch.classList.contains('pk');window.__umSetPick({kind:2,idx:i},false);res({pk,on,i})},500))});
   ok(r.pk&&r.on,'a click on a Class 2 of the row picks it in the engine selection and the row marks it '+JSON.stringify(r));}
  // (7) every folded piece still reachable
  const reach=await p.evaluate(async()=>{const w=t=>new Promise(r=>setTimeout(r,t));const vis=e=>!!e&&e.getClientRects().length>0&&e.getBoundingClientRect().height>0;
    const o={};o.c2Closed=!vis(document.querySelector('#um-u-c2 .um-pick'));document.getElementById('um-v70-c2tg').click();await w(300);o.c2Open=vis(document.querySelector('#um-u-c2 .um-pick'));document.getElementById('um-v70-c2tg').click();await w(300);
    const ag=document.getElementById('um-agg');o.aggClosed=ag.classList.contains('um-agg-closed');document.getElementById('um-agg-tg').click();await w(300);o.aggOpen=!ag.classList.contains('um-agg-closed')&&vis(ag.querySelector('.um-sel,label'));document.getElementById('um-agg-tg').click();await w(200);
    const co=document.getElementById('um-rg-couches');o.couchesClosed=!co.open;co.open=true;await w(300);o.couchesOpen=vis(document.getElementById('layers'));co.open=false;return o});
  ok(reach.c2Closed&&reach.c2Open,'moved: « Classe 2 · objets » folded under its button, one click opens it again '+JSON.stringify(reach));
  ok(reach.aggClosed&&reach.aggOpen,'moved: « Agrégats » folded (its own button), one click opens it again');
  ok(reach.couchesClosed&&reach.couchesOpen,'moved: « Couches » folded (its section), one click opens it again');
  if(D){await p.evaluate(()=>{const R=document.getElementById('right');if(R)R.scrollTop=0});await shot(p,'06-fenetre-droite-haut-1280.png')}
  ok(errs.length===0,'no page error '+errs.slice(0,3).join(' | '));
  await c.close();
}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
