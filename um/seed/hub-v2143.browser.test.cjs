// Browser test, v21.43 — Éric, voice, 5 Dec 2026, 14 h 42 – 14 h 46 (Toronto).
//  A. every panel closes with its own close control (real mouse clicks), none of them covered by another panel, and stays closed;
//  B. the control panels do not lie over the scene (docked beside it); on a phone they are bottom sheets inside the screen;
//  C. « Départ » and « Arrivée » sit at the very top of the Fiche, once, and nowhere else;
//  D. the Fiche ↔ scene link, both ways;
//  E. Trajets (Class 1 journeys): nothing by default, only the selection's, reduced and ranked, from existing fields.
// Usage: node hub-v2143.browser.test.cjs URL
const {chromium}=require('playwright');
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
const SYS='travel-us-fares';
(async()=>{
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
  async function fresh(w,h){
    const p=await b.newPage({viewport:{width:w,height:h}});
    p._errs=[];p.on('pageerror',e=>p._errs.push(String(e)));
    await p.addInitScript(()=>{try{localStorage.clear()}catch(e){}});
    await p.goto(URL+'#'+SYS,{waitUntil:'load',timeout:120000});
    await p.waitForFunction(s=>window.__umAggSys&&window.__umAggSys()===s,SYS,{timeout:90000});
    await p.waitForTimeout(3000);
    return p;
  }
  const rect=(p,sel)=>p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return null;const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(r.width<2||r.height<2||s.display==='none'||s.visibility==='hidden'||e.hidden)return null;return {x:r.x,y:r.y,w:r.width,h:r.height,r:r.right,b:r.bottom}},sel);
  const inter=(a,c)=>!a||!c?0:Math.max(0,Math.min(a.r,c.r)-Math.max(a.x,c.x))*Math.max(0,Math.min(a.b,c.b)-Math.max(a.y,c.y));
  const free=(p,sel)=>p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return false;const r=e.getBoundingClientRect();if(r.width<2)return false;const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!t&&(t===e||e.contains(t))},sel);
  const openAll=async(p,desk)=>{
    await p.evaluate(()=>window.UM_TRAVEL_ROUTE.apply('JFK','LAX'));
    await p.evaluate(()=>document.querySelector('#um-tools [data-pane="portes"]').click());
    if(desk)await p.evaluate(()=>document.querySelector('#rack .tile').click());
    await p.waitForTimeout(2500);
  };

  /* ---------- A + B, per screen ---------- */
  for(const vp of [{n:'desk 1440×900',w:1440,h:900,desk:1},{n:'desk 1280×800',w:1280,h:800,desk:1},{n:'phone 390×844',w:390,h:844,desk:0}]){
    const p=await fresh(vp.w,vp.h);
    ok(p._errs.length===0,vp.n+' no page error '+p._errs.join(';'));
    const base=await rect(p,'#um-fiche-win');
    ok(!!base,vp.n+' the Fiche is open on arrival at the Voyage floor (it carries Départ / Arrivée)');
    await openAll(p,vp.desk);
    const R={};for(const [k,s] of [['stage','#stage'],['fiche','#um-fiche-win'],['drawer','#um-drawer'],['gauss','#left>.panel:last-child'],['right','#right']])R[k]=await rect(p,s);
    console.log('   ',vp.n,JSON.stringify(R));
    if(vp.desk){
      ok(inter(R.fiche,R.stage)===0&&inter(R.drawer,R.stage)===0&&(vp.w>=1440?inter(R.gauss,R.stage)===0:true),vp.n+' Fiche, drawer'+(vp.w>=1440?' and Gaussian window':'')+' do not lie over the scene');
      ok(R.stage&&R.stage.w>=(vp.w>=1440?320:240),vp.n+' the scene keeps '+Math.round(R.stage&&R.stage.w)+' px with Fiche + drawer + Gaussian window open');
      ok(inter(R.fiche,R.drawer)===0,vp.n+' Fiche and drawer do not overlap each other');
      ok(inter(R.gauss,R.fiche)===0&&inter(R.gauss,R.drawer)===0,vp.n+' the Gaussian window does not lie over the Fiche or the drawer');
    }else{
      ok(R.fiche&&R.fiche.x>=0&&R.fiche.r<=390&&R.fiche.b<=844+1&&R.fiche.y>=0,vp.n+' the Fiche is a sheet inside the screen');
      ok(R.drawer&&R.drawer.x>=0&&R.drawer.r<=390&&R.drawer.y>=0&&R.drawer.b<=844+1,vp.n+' the Outils drawer is inside the screen (it opened under the screen before)');
      ok(inter(R.fiche,R.drawer)===0,vp.n+' the Fiche and the drawer do not overlap each other');
    }
    /* every close control is reachable (not covered) while everything is open */
    const ctl=[['Fermer du tiroir Outils','#um-drawer-x'],['× de la Fiche','#um-fiche-win > .um-wx']];
    if(vp.desk){ctl.push(['× de la fenêtre gaussienne','#gClose']);ctl.push(['× du panneau des objets','#rX']);}
    for(const [n,s] of ctl)ok(await free(p,s),vp.n+' '+n+' is not covered by another panel');
    /* each closes with a real click and stays closed */
    for(const [n,s,test] of ctl){
      let done=true;
      try{await p.click(s,{timeout:4000})}catch(e){done=false}
      await p.waitForTimeout(400);
      const gone=await p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return true;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width<2||c.display==='none'||c.visibility==='hidden'},s);
      await p.waitForTimeout(1500);
      const gone2=await p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return true;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width<2||c.display==='none'||c.visibility==='hidden'},s);
      ok(done&&gone&&gone2,vp.n+' '+n+' closes its panel with a click and it stays closed');
    }
    /* the scene takes the room back */
    if(vp.desk){await p.waitForTimeout(800);const S2=await rect(p,'#stage');ok(S2&&R.stage&&S2.w>R.stage.w+100,vp.n+' the scene gets its room back once the panels are closed ('+Math.round(R.stage.w)+' → '+Math.round(S2.w)+' px)')}
    /* other closable windows */
    for(const [n,s] of [['× Données de ciblage','#um-travel-cible .um-wx'],['× Aide','#hub-up .um-wx'],['× État de la graine','#seed-badge .um-wx']]){
      let done=true;try{await p.click(s,{timeout:4000})}catch(e){done=false}
      await p.waitForTimeout(2200);
      const gone=await p.evaluate(sel=>{const e=document.querySelector(sel);if(!e)return true;const w=e.parentElement;const r=w.getBoundingClientRect();return r.width<2||getComputedStyle(w).display==='none'},s);
      ok(done&&gone,vp.n+' '+n+' closes and stays closed');
    }
    await p.close();
  }
  /* Escape: the Gaussian window still folds (existing behaviour) */
  {const p=await fresh(1440,900);await p.evaluate(()=>document.querySelector('#rack .tile').click());await p.waitForTimeout(600);
   const o=await rect(p,'#left>.panel:last-child');await p.keyboard.press('Escape');await p.waitForTimeout(500);const c=await rect(p,'#left>.panel:last-child');
   ok(!!o&&!c,'Escape still folds the Gaussian window');await p.close()}

  /* ---------- C. Départ / Arrivée at the very top of the Fiche ---------- */
  {
    const p=await fresh(1440,900);
    const r=await p.evaluate(()=>{
      const win=document.getElementById('um-fiche-win'),body=win&&win.querySelector('.fw-b');
      const first=body&&body.children[0];
      const fromAll=document.querySelectorAll('#tr-from').length,toAll=document.querySelectorAll('#tr-to').length;
      const dep=[...document.querySelectorAll('input')].filter(i=>/^(Départ|Arrivée)$/.test(i.getAttribute('placeholder')||''));
      const outside=dep.filter(i=>!i.closest('#um-fiche-win')).length;
      const f=document.getElementById('tr-from'),t=document.getElementById('tr-to');
      const fr=f.getBoundingClientRect(),wr=win.getBoundingClientRect(),hd=win.querySelector('.fw-h').getBoundingClientRect();
      const others=[...body.children].filter(c=>c.offsetHeight>0&&c!==first).map(c=>c.getBoundingClientRect().top);
      return {firstId:first&&first.id,inFiche:!!f.closest('#um-fiche-win .fw-b'),inFiche2:!!t.closest('#um-fiche-win .fw-b'),fromAll,toAll,outside,
        topGap:fr.top-hd.bottom,belowAll:others.every(y=>y>=fr.top),fixed:getComputedStyle(document.getElementById('um-travel-route')).position,
        sameRow:Math.abs(f.getBoundingClientRect().top-t.getBoundingClientRect().top)<6,
        fare:!!document.querySelector('#um-fiche-win #um-fare-change'),fareFixed:getComputedStyle(document.getElementById('um-fare-change')).position,
        cardAfter:(()=>{const c=document.getElementById('tr-card'),j=document.getElementById('um-jr');return c.compareDocumentPosition(f)&Node.DOCUMENT_POSITION_PRECEDING?true:false})()};
    });
    console.log('   placement',JSON.stringify(r));
    ok(r.firstId==='um-travel-route'&&r.inFiche&&r.inFiche2,'Départ and Arrivée are in the first row of the Fiche window');
    ok(r.fromAll===1&&r.toAll===1&&r.outside===0,'Départ and Arrivée exist once: no copy outside the Fiche (the bottom-left window is gone)');
    ok(r.topGap<40&&r.belowAll,'Départ / Arrivée are at the very top of the Fiche, above every other entry ('+Math.round(r.topGap)+' px under the title bar)');
    ok(r.sameRow&&r.fixed==='static','Départ and Arrivée are side by side in flow (not a floating window)');
    ok(r.fare&&r.fareFixed==='static','the % / $ toggle moved with them into the Fiche, in flow');
    ok(r.cardAfter,'the route card stays below Départ / Arrivée');
    await p.close();
  }

  /* ---------- E. Trajets: lazy, selection only, reduced, ranked ---------- */
  {
    const p=await fresh(1440,900);
    const d0=await p.evaluate(()=>{const s=window.UM_TRAVEL_JOURNEYS.stats();return {s,rows:document.querySelectorAll('#um-jr tr[data-jr],#um-jr tr[data-wp]').length,msg:(document.getElementById('um-jr')||{}).textContent||''}});
    ok(d0.s.materialized===0&&d0.s.rendered===0&&d0.rows===0,'no full render by default: 0 journey built, 0 drawn, 0 row listed ('+d0.s.source+' markets in the source)');
    ok(/aucun/.test(d0.msg)&&/ne sont calculés que pour la sélection/.test(d0.msg),'the empty state says journeys are computed on selection only');
    /* brute force, independent of the module */
    const BF=await p.evaluate(()=>{
      const F=window.UM_TRAVEL_FARES,c=F.meta.cols,I={};c.forEach((k,i)=>I[k]=i);
      const touch=a=>F.rows.filter(r=>r[I.a1]===a||r[I.a2]===a);
      const top=a=>touch(a).filter(r=>r[I.fare_mile_t1]!=null).sort((x,y)=>x[I.fare_mile_t1]-y[I.fare_mile_t1]||(y[I.pax_t1]||0)-(x[I.pax_t1]||0)).slice(0,5).map(r=>r[I.a1]===a?r[I.a2]:r[I.a1]);
      const sea=touch('SEA');
      return {seaTotal:sea.length,seaMissing:sea.filter(r=>r[I.fare_mile_t1]==null).length,seaTop:top('SEA')};
    });
    /* select SEA in the scene → only SEA's journeys */
    await p.evaluate(()=>{window.UM_TRAVEL_JOURNEYS.reset();const it=window.__umAggregates().c1Items.find(x=>x.name==='SEA');window.__umSelect({kind:1,idx:it.idx})});
    await p.waitForTimeout(2200);
    const s1=await p.evaluate(()=>({s:window.UM_TRAVEL_JOURNEYS.stats(),rows:[...document.querySelectorAll('#um-jr tr[data-jr]')].map(r=>r.getAttribute('data-jr')),head:(document.querySelector('#um-jr .jr-h')||{}).textContent,note:(document.querySelector('#um-jr .jr-note')||{}).textContent}));
    console.log('   SEA',JSON.stringify(s1.rows),s1.s);
    ok(s1.rows.length>0&&s1.rows.length<=5&&s1.rows.every(r=>r.split('|')[0]==='SEA'),'selecting SEA activates only SEA\'s journeys ('+s1.rows.length+' rows, all SEA → …)');
    ok(s1.s.materialized<=5&&s1.s.materialized<BF.seaTotal&&s1.s.materialized<s1.s.source/100,'only '+s1.s.materialized+' journey objects built, of '+BF.seaTotal+' SEA markets and '+s1.s.source+' in the source');
    ok(JSON.stringify(s1.rows.map(r=>r.split('|')[1]))===JSON.stringify(BF.seaTop),'the list is the top 5 by fare per mile at T₁ ascending, same as an independent computation');
    ok(/fare_mile_t1/.test(s1.note)&&new RegExp(BF.seaTotal+' marché').test(s1.note),'the criterion (DOT field fare_mile_t1) and the count shown / total are stated');
    if(BF.seaMissing)ok(/INCOMPLET/.test(s1.note),'markets without the ranking field are counted under [INCOMPLET] ('+BF.seaMissing+')');
    /* reverse link: the object selected in the scene lights its entries; a fiche entry focuses its object */
    const lit=await p.evaluate(()=>[...document.querySelectorAll('#um-fiche-win [data-ap].um-on')].map(e=>e.getAttribute('data-ap')));
    ok(lit.includes('SEA'),'the object selected in the scene lights its entries in the Fiche ('+lit.join(',')+')');
    const target=s1.rows[0].split('|')[1];
    await p.click('#um-jr tr[data-jr] [data-ap="'+target+'"]',{timeout:4000});
    await p.waitForTimeout(900);
    const f1=await p.evaluate(()=>{const pr=window.__umProbe();const s=pr.sel||pr.focus;const it=window.__umAggregates().c1Items;const n=s&&s.kind===1?(it.find(x=>x.idx===s.idx)||{}).name:null;return {n,lit:[...document.querySelectorAll('#um-fiche-win [data-ap].um-on')].map(e=>e.getAttribute('data-ap'))}});
    ok(f1.n===target,'clicking '+target+' in the Fiche selects/focuses '+target+' in the scene (selected: '+f1.n+')');
    ok(f1.lit.includes(target),'… and that entry lights up in the Fiche');
    /* a journey row opens the trip: Départ / Arrivée filled, both ends picked, card shown */
    await p.click('#um-jr tr[data-jr] td:last-child',{timeout:4000});
    await p.waitForTimeout(1500);
    const j1=await p.evaluate(()=>({f:document.getElementById('tr-from').value,t:document.getElementById('tr-to').value,r:window.__umTravelRoute,card:!document.getElementById('tr-card').hidden}));
    ok([j1.f,j1.t].sort().join()===['SEA',target].sort().join()&&j1.r&&[j1.r.from,j1.r.to].sort().join()===['SEA',target].sort().join()&&j1.card,'a journey row opens its trip between SEA and '+target+' (Départ '+j1.f+', Arrivée '+j1.t+', card)');
    /* route card codes point at their objects */
    const cardAp=await p.evaluate(()=>[...document.querySelectorAll('#tr-card .tr-h [data-ap]')].map(e=>e.getAttribute('data-ap')));
    ok(cardAp.length===2,'the two ends in the route card are links to their objects ('+cardAp.join(',')+')');
    await p.evaluate(()=>{const e=document.querySelectorAll('#tr-card .tr-h [data-ap]')[1];e.click()});
    await p.waitForTimeout(900);
    const f2=await p.evaluate(()=>{const pr=window.__umProbe();const s=pr.sel||pr.focus;const it=window.__umAggregates().c1Items;return s&&s.kind===1?(it.find(x=>x.idx===s.idx)||{}).name:null});
    ok(f2===cardAp[1],'a route card end selects its airport in the scene ('+f2+')');

    /* stopovers JFK → LAX, step by step */
    await p.evaluate(()=>{window.UM_TRAVEL_JOURNEYS.reset();window.UM_TRAVEL_ROUTE.apply('JFK','LAX')});
    await p.waitForTimeout(1800);
    const BS=await p.evaluate(()=>{
      const F=window.UM_TRAVEL_FARES,c=F.meta.cols,I={};c.forEach((k,i)=>I[k]=i);
      const m={};F.rows.forEach(r=>{m[r[I.a1]+'|'+r[I.a2]]=r;m[r[I.a2]+'|'+r[I.a1]]=r});
      const all=[];F.rows.forEach(r=>{const o=r[I.a1]==='JFK'?r[I.a2]:(r[I.a2]==='JFK'?r[I.a1]:null);if(!o||o==='LAX')return;const r2=m[o+'|LAX'];if(!r2)return;if(r[I.fare_t1]==null||r2[I.fare_t1]==null)return;all.push({w:o,t:r[I.fare_t1]+r2[I.fare_t1]})});
      all.sort((a,b)=>a.t-b.t);
      return {n:all.length,top:all.slice(0,5).map(x=>x.w),totals:all.slice(0,5).map(x=>Math.round(x.t))};
    });
    const w1=await p.evaluate(()=>({rows:[...document.querySelectorAll('#um-jr tr[data-wp]')].map(r=>({w:r.getAttribute('data-wp'),tot:+r.querySelector('td:nth-last-child(2)').textContent.replace(/[^\d]/g,'')})),note:(document.querySelector('#um-jr .jr-note')||{}).textContent,stats:window.UM_TRAVEL_JOURNEYS.stats()}));
    console.log('   stopovers',JSON.stringify(w1.rows),'of',BS.n,w1.stats);
    ok(w1.rows.length>0&&w1.rows.length<=5&&BS.n>w1.rows.length,'the candidate set is reduced: '+w1.rows.length+' shown of '+BS.n+' possible stopovers');
    ok(w1.rows.every((r,i)=>i===0||r.tot>=w1.rows[i-1].tot),'the candidates are ranked by the sum of the legs\' fares at T₁, ascending ('+w1.rows.map(r=>r.w+' '+r.tot).join(', ')+')');
    ok(JSON.stringify(w1.rows.map(r=>r.w))===JSON.stringify(BS.top),'same top 5 as an independent computation ('+BS.top.join(',')+')');
    ok(w1.stats.materialized<=10&&w1.stats.materialized<w1.stats.source/100,'only '+w1.stats.materialized+' journey objects built for the stopovers');
    ok(/fare_t1/.test(w1.note)&&/pas un tarif de bout en bout/.test(w1.note),'the criterion (fare_t1) is stated, and the sum is not presented as a through fare');
    /* step 2: choose the first candidate → next step starts there */
    const first=w1.rows[0].w;
    await p.click('#um-jr tr[data-wp="'+first+'"] td:last-child',{timeout:4000});
    await p.waitForTimeout(1200);
    const w2=await p.evaluate(()=>({seq:window.UM_TRAVEL_JOURNEYS.sequence(),head:(document.querySelector('#um-jr .jr-h')||{}).textContent,rows:[...document.querySelectorAll('#um-jr tr[data-wp]')].map(r=>r.getAttribute('data-wp')),chips:document.querySelectorAll('#um-jr button[data-cut]').length}));
    ok(w2.seq.length===1&&w2.seq[0]===first&&/étape 2/.test(w2.head)&&w2.chips===1,'choosing '+first+' moves to step 2 ('+w2.head.trim()+')');
    ok(w2.rows.length<=5&&!w2.rows.includes(first),'step 2 lists candidates for '+first+' → LAX only (≤ 5, not '+first+')');
    const pk=await p.evaluate(f=>{const it=window.__umAggregates().c1Items.find(x=>x.name===f);return it?window.__umPicked({kind:1,idx:it.idx}):null},first);
    ok(pk===true||pk===null,first+' is lit in the scene as a waypoint'+(pk===null?' (absent from this floor)':''));
    await p.click('#um-jr button[data-cut="0"]',{timeout:4000});
    await p.waitForTimeout(1000);
    const w3=await p.evaluate(()=>window.UM_TRAVEL_JOURNEYS.sequence().length);
    ok(w3===0,'a step chip removes the waypoint again');

    /* too many selected → nothing computed */
    await p.evaluate(()=>{window.UM_TRAVEL_ROUTE.apply('','');document.getElementById('tr-from').value='';document.getElementById('tr-to').value='';document.getElementById('tr-x').click()});
    await p.evaluate(()=>{window.UM_TRAVEL_JOURNEYS.reset();const it=window.__umAggregates().c1Items.slice(0,6);window.__umSetMany(it.map(x=>({kind:1,idx:x.idx})),true)});
    await p.waitForTimeout(2200);
    const big=await p.evaluate(()=>({rows:document.querySelectorAll('#um-jr tr[data-jr],#um-jr tr[data-wp]').length,txt:document.getElementById('um-jr').textContent,s:window.UM_TRAVEL_JOURNEYS.stats()}));
    ok(big.rows===0&&big.s.materialized===0&&/trop large/.test(big.txt),'a wide selection (6 airports) computes no journey at all');
    await p.close();
  }
  /* sparse data is flagged: find a stopover search where a leg has no T₁ fare */
  {
    const p=await fresh(1440,900);
    const found=await p.evaluate(()=>{
      const names=window.__umAggregates().c1Items.map(x=>x.name);
      for(let i=0;i<names.length;i++)for(let j=0;j<names.length;j++){if(i===j)continue;const r=window.UM_TRAVEL_JOURNEYS.stopovers(names[i],names[j]);if(r.unpriced>0&&r.list.length>0)return {a:names[i],b:names[j],u:r.unpriced};}
      return null;
    });
    if(found){
      await p.evaluate(f=>{window.UM_TRAVEL_ROUTE.apply(f.a,f.b)},found);await p.waitForTimeout(1800);
      const t=await p.evaluate(()=>document.getElementById('um-jr').textContent);
      ok(/INCOMPLET/.test(t),'a stopover search with unpriced legs ('+found.a+' → '+found.b+', '+found.u+') flags [INCOMPLET]');
    }else console.log('   (no unpriced stopover case in this data: flag path not exercised)');
    await p.close();
  }
  await b.close();
  if(fails){console.log(fails+' failed');process.exit(1)}
  console.log('ALL OK');
})();
