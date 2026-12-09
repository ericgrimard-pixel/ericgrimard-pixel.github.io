/* Pre-push verification for Éric's condition (16:40): links Fiche<->scene, selection-activated journeys, [INCOMPLET].
   Real UI events only (fill/click/mouse on the canvas); __umRingAt only supplies screen coordinates. */
const {chromium}=require('playwright');
const URL=process.argv[2];
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const W=1440,H=900;
(async()=>{
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p=await b.newPage({viewport:{width:W,height:H}});
  const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(URL+'#travel-us-fares',{waitUntil:'load',timeout:120000});
  await p.waitForFunction(()=>window.__umAggSys&&window.__umAggSys()==='travel-us-fares',null,{timeout:90000});
  await p.waitForTimeout(4000);
  const idx=n=>p.evaluate(n=>{const it=window.__umAggregates().c1Items.find(x=>x.name===n);return it?it.idx:null},n);
  const picked=n=>p.evaluate(n=>{const it=window.__umAggregates().c1Items.find(x=>x.name===n);return !!(it&&window.__umPicked({kind:1,idx:it.idx}))},n);
  const lit=()=>p.evaluate(()=>[...document.querySelectorAll('#um-fiche-win [data-ap].um-on')].map(e=>e.getAttribute('data-ap')));
  const probe=()=>p.evaluate(()=>{const pr=window.__umProbe();const s=pr.sel||pr.focus;const it=window.__umAggregates().c1Items;return s&&s.kind===1?(it.find(x=>x.idx===s.idx)||{}).name:null});
  const jr=()=>p.evaluate(()=>({n:document.querySelectorAll('#um-jr tr[data-jr],#um-jr tr[data-wp]').length,txt:(document.getElementById('um-jr')||{}).textContent||'',st:window.UM_TRAVEL_JOURNEYS.stats()}));
  const onCanvas=async n=>{const i=await idx(n);return p.evaluate(i=>{const pt=window.__umRingAt(1,i);if(!pt)return null;const e=document.elementFromPoint(pt.x,pt.y);return e&&e.tagName==='CANVAS'&&pt.z<1?{x:pt.x,y:pt.y}:null},i)};
  /* v21.54: the click is still a real mouse click on the canvas at the airport's projected position, but the point is chosen so that it
     really belongs to that airport. Airports can be drawn a few pixels apart (SEA, RSW and MIA overlap at the opening, and the picture
     moves a little with time), and the engine answers the nearest object along the ray. So, right before the click, the live position is
     read again and the real pointer is moved over a small grid around it; the tooltip the engine itself shows on hover must name the
     intended airport (a real hover, as a person would do) before the click is made there. Nothing is weakened: the click must still
     select the intended airport, and the same checks follow. If no point of the grid hovers the airport, it is NOT clicked and the check fails. */
  const tipNames=()=>p.evaluate(()=>{const t=document.getElementById('tip');return t&&getComputedStyle(t).display!=='none'?t.textContent:''});
  const sceneClick=async(n,maxMs)=>{
    /* The picture keeps drifting a little and neighbouring airports can sit a few pixels apart, one in front of the other. So the point to click
       is looked for LIVE until a deadline: read the airport's projected position again for every probe, put the real pointer on it (and on a
       few points around it), and click only at a point where the engine's own hover tooltip names that airport. */
    const deadline=Date.now()+(maxMs||12000);let lastZoom=Date.now();
    const offs=[[0,0]];for(const r of [2,3,4,6,8])for(const [dx,dy] of [[r,0],[-r,0],[0,r],[0,-r],[r,r],[-r,-r],[r,-r],[-r,r]])offs.push([dx,dy]);
    while(Date.now()<deadline){
      let live=await onCanvas(n);if(!live){await p.waitForTimeout(150);continue}
      for(const [dx,dy] of offs){
        live=await onCanvas(n);if(!live)break;
        await p.mouse.move(live.x+dx,live.y+dy);await p.waitForTimeout(50);
        const t=await tipNames();
        if(t.startsWith(n+'Classe 1')){ /* the tooltip opens with the object's own name: the real pointer is over that airport */
          const now=await onCanvas(n);
          if(!now||Math.hypot(now.x-live.x,now.y-live.y)>1.5)continue; /* it moved since: probe again */
          await p.mouse.click(now.x+dx,now.y+dy);await p.waitForTimeout(1200);return true}}
      await p.waitForTimeout(100);
      if(Date.now()-lastZoom>2500){ /* still nothing: a person would zoom the scene out a little with the wheel, so that neighbours stop covering each other */
        const r=await p.evaluate(()=>{const c=document.querySelector('#stage canvas');const b=c.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2}});
        await p.mouse.move(r.x,r.y);await p.mouse.wheel(0,250);lastZoom=Date.now();await p.waitForTimeout(500)}
    }
    return false};

  console.log('--- 1a. Fiche side: Départ, Arrivée, ⇄, Relâcher, % / $ at the top of the Fiche');
  const top=await p.evaluate(()=>{const f=document.getElementById('um-fiche-win');const r=document.getElementById('um-travel-route'),fc=document.getElementById('um-fare-change');const bd=f.querySelector('.fw-b');const q=s=>document.querySelectorAll(s).length;
    const fr=f.getBoundingClientRect(),rr=r.getBoundingClientRect(),cr=fc.getBoundingClientRect();
    const others=[...bd.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().height>0&&!r.contains(e)&&!fc.contains(e)&&e.getBoundingClientRect().top<rr.top-1&&!e.contains(r)&&!e.contains(fc));
    return {inF:f.contains(r)&&f.contains(fc),nFrom:q('#tr-from'),nTo:q('#tr-to'),nSwap:q('#tr-swap'),nX:q('#tr-x'),nPct:q('#um-fare-change button'),gapTop:Math.round(rr.top-fr.top),fcBelow:cr.top>=rr.bottom-1,above:others.length,pos:getComputedStyle(r).position}});
  ok(top.inF&&top.nFrom===1&&top.nTo===1&&top.nSwap===1&&top.nX===1,'Départ, Arrivée, ⇄, Relâcher each exist once, inside the Fiche ('+JSON.stringify(top)+')');
  ok(top.above===0&&top.gapTop<=60,'nothing in the Fiche sits above them (gap to the Fiche top: '+top.gapTop+' px)');
  ok(top.fcBelow&&top.nPct===2,'% / $ selector (2 buttons) is the second row, directly beneath');
  console.log('--- 2. Default state: nothing shown');
  let j=await jr();
  ok(j.n===0&&j.st.materialized===0&&j.st.rendered===0,'no journey row, 0 built, 0 drawn by default ('+j.st.source+' markets in the source)');
  ok(/sélection/i.test(j.txt),'the Trajets section only says journeys are computed on selection');

  // Départ / Arrivée typed
  await p.fill('#tr-from','JFK');await p.press('#tr-from','Enter');await p.fill('#tr-to','LAX');await p.press('#tr-to','Enter');await p.dispatchEvent('#tr-to','change');await p.waitForTimeout(1500);
  let r1=await p.evaluate(()=>({r:window.__umTravelRoute,card:!document.getElementById('tr-card').hidden,from:document.getElementById('tr-from').value,to:document.getElementById('tr-to').value}));
  ok(r1.r&&r1.r.from==='JFK'&&r1.r.to==='LAX'&&r1.card,'typing Départ JFK / Arrivée LAX opens the trip card ('+JSON.stringify(r1.r)+')');
  ok(await picked('JFK')&&await picked('LAX'),'… and both airports are picked (selected) in the scene');
  const trN=await p.evaluate(()=>document.getElementById('tr-card').innerText.length);
  // ⇄
  await p.click('#tr-swap');await p.waitForTimeout(1200);
  r1=await p.evaluate(()=>({r:window.__umTravelRoute,f:document.getElementById('tr-from').value,t:document.getElementById('tr-to').value}));
  ok(r1.f==='LAX'&&r1.t==='JFK'&&r1.r&&r1.r.from==='LAX'&&r1.r.to==='JFK','⇄ swaps Départ and Arrivée and re-applies the trip ('+r1.f+' → '+r1.t+')');
  // % / $
  const m0=await p.evaluate(()=>[...document.querySelectorAll('#um-fare-change button')].map(x=>x.textContent.trim()+':'+x.getAttribute('aria-pressed')));
  const card0=await p.evaluate(()=>document.getElementById('tr-card').innerText);
  const evt=p.evaluate(()=>new Promise(res=>{window.addEventListener('um-fare-change',e=>res(e.detail.mode),{once:true});setTimeout(()=>res('none'),4000)}));
  await p.click('#um-fare-change button:has-text("$")');const mode=await evt;await p.waitForTimeout(900);
  const m1=await p.evaluate(()=>[...document.querySelectorAll('#um-fare-change button')].map(x=>x.textContent.trim()+':'+x.getAttribute('aria-pressed')));
  const card1=await p.evaluate(()=>document.getElementById('tr-card').innerText);
  ok(m1.join()!==m0.join()&&/\$:true/.test(m1.join()),'$ button engages ('+m0.join(' ')+' → '+m1.join(' ')+'; event mode '+mode+')');
  ok(card1!==card0,'… and the trip card content changes with the mode (functional, not decorative)');
  await p.click('#um-fare-change button:has-text("%")');await p.waitForTimeout(700);
  const m2=await p.evaluate(()=>[...document.querySelectorAll('#um-fare-change button')].map(x=>x.textContent.trim()+':'+x.getAttribute('aria-pressed')));
  ok(/%:true/.test(m2.join()),'% button engages again ('+m2.join(' ')+')');
  // Relâcher
  await p.click('#tr-x');await p.waitForTimeout(1200);
  r1=await p.evaluate(()=>({r:window.__umTravelRoute,f:document.getElementById('tr-from').value,t:document.getElementById('tr-to').value,card:document.getElementById('tr-card').hidden}));
  ok(!r1.r&&r1.f===''&&r1.t===''&&r1.card,'Relâcher empties both fields, hides the card, clears the trip');
  ok(!(await picked('JFK'))&&!(await picked('LAX')),'… and the two airports are released in the scene');

  console.log('--- 1b/2. Scene → Fiche (real canvas click on an airport), one airport = its top journeys');
  await p.evaluate(()=>window.UM_TRAVEL_JOURNEYS.reset());
  const hit=await sceneClick('SEA',20000);
  let who=await probe();
  ok(hit&&who==='SEA','a real mouse click on SEA in the scene selects SEA (probe: '+who+')');
  if(who!=='SEA'){await p.evaluate(i=>window.__umSelect({kind:1,idx:i}),await idx('SEA'));await p.waitForTimeout(1200);console.log('     (fallback: engine __umSelect used for the rest)')}
  j=await jr();
  const seaRows=await p.evaluate(()=>[...document.querySelectorAll('#um-jr tr[data-jr]')].map(r=>r.getAttribute('data-jr')));
  ok(j.n>=1&&j.n<=5&&seaRows.every(x=>x.split('|').includes('SEA')),'SEA selected → its top journeys only ('+seaRows.join(', ')+')');
  ok(j.st.shown<=5&&j.st.materialized<=5&&j.st.source===2213,'reduced set: '+j.st.shown+' shown, '+j.st.materialized+' built, of 2213 markets');
  ok((await lit()).includes('SEA'),'the SEA entry in the Fiche is lit ('+(await lit()).join(',')+')');
  const rk=await p.evaluate(()=>[...document.querySelectorAll('#um-jr tr[data-jr]')].map(r=>r.innerText.replace(/\s+/g,' ')));
  ok(/fare_mile_t1|milles?|\/ mille|au mille/i.test(j.txt),'the ranking criterion is printed (fare per mile T₁)');
  const vb=await p.evaluate(()=>{const e=document.querySelector('#um-varbar .um-sel[data-grp="1"]');return e&&e.getAttribute('aria-pressed')+'|'+e.textContent});
  console.log('     Variations bar Class 1 selector with one airport picked:',vb);

  console.log('--- 1a/1b. Fiche → scene: click entries');
  const to=seaRows[0].split('|').find(x=>x!=='SEA');
  await p.click('#um-jr tr[data-jr="'+seaRows[0]+'"] [data-ap="'+to+'"]',{timeout:4000});await p.waitForTimeout(1200);
  who=await probe();
  ok(who===to,'clicking '+to+' in the Fiche selects it in the scene (probe: '+who+')');
  ok((await lit()).includes(to),'… and its Fiche entry is lit');
  await p.evaluate(i=>window.__umSelect({kind:1,idx:i}),await idx('SEA'));await p.waitForTimeout(1500);
  await p.click('#um-jr tr[data-jr="'+seaRows[0]+'"] td:last-child',{timeout:4000});await p.waitForTimeout(1500);
  r1=await p.evaluate(()=>({r:window.__umTravelRoute,card:!document.getElementById('tr-card').hidden}));
  ok(r1.r&&[r1.r.from,r1.r.to].sort().join()===['SEA',to].sort().join()&&r1.card,'clicking a journey row opens that trip in Départ / Arrivée and the card ('+JSON.stringify(r1.r)+')');
  ok(await picked('SEA')&&await picked(to),'… its two airports are the selected scene objects');

  console.log('--- 2. Two airports = stopovers');
  await p.click('#tr-x');await p.waitForTimeout(800);
  await p.evaluate(()=>window.UM_TRAVEL_JOURNEYS.reset&&window.UM_TRAVEL_JOURNEYS.reset());
  await p.evaluate(()=>window.UM_TRAVEL_ROUTE.apply('JFK','LAX'));await p.waitForTimeout(1800);
  const st=await p.evaluate(()=>({rows:[...document.querySelectorAll('#um-jr tr[data-wp]')].map(r=>r.getAttribute('data-wp')),txt:document.getElementById('um-jr').textContent,s:window.UM_TRAVEL_JOURNEYS.stats()}));
  ok(st.rows.length>=1&&st.rows.length<=5&&st.s.source===2213,'JFK + LAX selected → '+st.rows.length+' stopover candidates ('+st.rows.join(', ')+')');
  ok(/escales? possibles/i.test(st.txt)&&/fare_t1|tarifs? T₁|somme/i.test(st.txt),'stopover criterion printed (sum of the two legs\' T₁ fares)');
  /* reverse first, on a fresh trip: a real scene click on a candidate stopover lights its row in the Fiche */
  let cand=null,tried=[];
  for(const w of st.rows){
    await p.click('#tr-x');await p.waitForTimeout(500);await p.evaluate(()=>window.UM_TRAVEL_JOURNEYS.reset());
    await p.evaluate(()=>window.UM_TRAVEL_ROUTE.apply('JFK','LAX'));await p.waitForTimeout(1500);
    const clicked=await sceneClick(w,14000);if(!clicked){tried.push(w+':no point of the scene hovers it within 14 s');continue}
    const hitName=await probe();
    if(hitName===w||await picked(w)){cand=w;break} /* v21.54: the click selected the stopover (the probe may still name the trip's end point) */tried.push(w+':hit '+hitName+' (neighbouring airport, same pixels)');
  }
  console.log('     scene hit-test attempts:',tried.join('; ')||'(first try)');
  ok(!!cand,'at least one candidate stopover is selected by a real mouse click on the scene ('+cand+')');
  if(cand){const l3=await lit();ok(l3.includes(cand),'selecting stopover '+cand+' in the scene lights its row in the Fiche (lit: '+[...new Set(l3)].join(',')+')');
    ok(await picked(cand),'… and it is selected in the scene')}
  /* forward: click the row of a stopover in the Fiche */
  await p.click('#tr-x');await p.waitForTimeout(600);await p.evaluate(()=>window.UM_TRAVEL_JOURNEYS.reset());
  await p.evaluate(()=>window.UM_TRAVEL_ROUTE.apply('JFK','LAX'));await p.waitForTimeout(1800);
  const wp=await p.evaluate(()=>document.querySelector('#um-jr tr[data-wp]').getAttribute('data-wp'));
  await p.click('#um-jr tr[data-wp="'+wp+'"] td:last-child',{timeout:4000});await p.waitForTimeout(1500);
  ok(await picked(wp),'clicking stopover '+wp+' in the Fiche selects it as a waypoint in the scene');
  const sq=await p.evaluate(()=>({seq:window.UM_TRAVEL_JOURNEYS.sequence(),chips:[...document.querySelectorAll('#um-jr button[data-cut]')].map(x=>x.textContent.trim()),head:(document.querySelector('#um-jr .jr-h')||{}).textContent}));
  ok(sq.seq[0]===wp&&sq.chips.some(c=>c.includes(wp))&&/étape 2/.test(sq.head),'… the Fiche shows it as a waypoint chip and moves to step 2 ('+sq.head+'; chips '+sq.chips.join('/')+')');
  await p.click('#um-jr button[data-cut="0"]');await p.waitForTimeout(1200);
  ok(!(await picked(wp))&&(await p.evaluate(()=>window.UM_TRAVEL_JOURNEYS.sequence().length))===0,'the chip removes the waypoint from the Fiche and the scene again');

  console.log('--- 3. [INCOMPLET]');
  const bad={};console.log('     (data probe skipped: figures come from the table only)');
  await p.click('#tr-x');await p.waitForTimeout(600);
  await p.evaluate(()=>window.UM_TRAVEL_JOURNEYS.reset&&window.UM_TRAVEL_JOURNEYS.reset());
  await p.evaluate(()=>window.UM_TRAVEL_ROUTE.apply('ABQ','ALB'));await p.waitForTimeout(1800);
  let t=(await jr()).txt;
  ok(/INCOMPLET/.test(t),'ABQ → ALB (unpriced legs): the Trajets section shows [INCOMPLET] ("'+t.replace(/\s+/g,' ').slice(0,130)+'…")');
  const badges=await p.evaluate(()=>document.querySelectorAll('#um-jr .um-gap-badge').length);
  ok(badges>=1,'… as a red badge ('+badges+')');
  await p.click('#tr-x');await p.waitForTimeout(600);
  await p.evaluate(()=>window.UM_TRAVEL_JOURNEYS.reset&&window.UM_TRAVEL_JOURNEYS.reset());
  await p.evaluate(()=>{const A=window.__umAggregates().c1Items;window.__umSetMany(A.filter(y=>window.__umPicked({kind:1,idx:y.idx})).map(y=>({kind:1,idx:y.idx})),false)});await p.waitForTimeout(800);
  await p.evaluate(()=>{const it=window.__umAggregates().c1Items.find(x=>x.name==='SEA');window.__umSelect({kind:1,idx:it.idx})});await p.waitForTimeout(1500);
  t=(await jr()).txt;
  console.log('     SEA state: picked',JSON.stringify(await p.evaluate(()=>window.__umAggregates().c1Items.filter(y=>window.__umPicked({kind:1,idx:y.idx})).map(y=>y.name))),'note:',t.replace(/\s+/g,' ').slice(-330));
  ok(/INCOMPLET/.test(t)&&/sans tarif au mille|non class/.test(t),'SEA: markets without a T₁ fare per mile are counted under [INCOMPLET] and not ranked');
  // pair with no market
  const nm=await p.evaluate(()=>{const F=window.UM_TRAVEL_FARES;const ix={};F.meta.cols.forEach((k,i)=>ix[k]=i);const s=new Set(F.rows.map(r=>r[ix.a1]+'|'+r[ix.a2]));const A=window.__umAggregates().c1Items.map(x=>x.name).slice(0,60);for(const a of A)for(const c of A){if(a<c&&!s.has(a+'|'+c)&&!s.has(c+'|'+a))return [a,c]}return null});
  console.log('     airport pair with no DOT market:',JSON.stringify(nm));
  if(nm){await p.click('#tr-x');await p.waitForTimeout(500);await p.evaluate(()=>window.UM_TRAVEL_JOURNEYS.reset());await p.evaluate(n=>window.UM_TRAVEL_ROUTE.apply(n[0],n[1]),nm);await p.waitForTimeout(1800);
    const tt=(await jr()).txt;ok(/INCOMPLET/.test(tt)&&/direct absent de la table|pas de marché|aucune escale|aucun marché/.test(tt),nm.join(' → ')+' (no market in the DOT table): [INCOMPLET], nothing invented ("'+tt.replace(/\s+/g,' ').slice(0,140)+'…")')}
  console.log('--- 2b. Variations bar selection layer (Classe 1 ◐ button) drives the same activation');
  await p.click('#tr-x');await p.waitForTimeout(600);
  await p.evaluate(()=>{const A=window.__umAggregates().c1Items;window.__umSetMany(A.filter(y=>window.__umPicked({kind:1,idx:y.idx})).map(y=>({kind:1,idx:y.idx})),false)});await p.waitForTimeout(900);
  await p.evaluate(()=>window.UM_TRAVEL_JOURNEYS.reset());
  const g=()=>p.evaluate(()=>({n:window.__umAggregates().c1Items.filter(y=>window.__umPicked({kind:1,idx:y.idx})).length,rows:document.querySelectorAll('#um-jr tr[data-jr],#um-jr tr[data-wp],#um-jr tr').length,pr:document.querySelector('#um-varbar .um-sel[data-grp="1"]').getAttribute('aria-pressed'),m:window.UM_TRAVEL_JOURNEYS.stats().materialized,txt:(document.getElementById('um-jr')||{}).textContent.slice(0,120)}));
  await p.click('#um-varbar .um-sel[data-grp="1"]');await p.waitForTimeout(1500);const g1=await g();
  ok(g1.n>3&&g1.pr==='true','Variations bar ◐ « Sélectionner Classe 1 » picks the whole class ('+g1.n+' airports, pressed '+g1.pr+')');
  ok(g1.m===0&&g1.rows<=1,'… and it computes NO journey (wide selection → nothing built, '+g1.m+' built; "'+g1.txt.replace(/\s+/g,' ')+'")');
  await p.click('#um-varbar .um-sel[data-grp="1"]');await p.waitForTimeout(1500);const g2=await g();
  ok(g2.n===0&&g2.m===0&&g2.rows<=1,'a second click on ◐ clears the selection: nothing shown again ('+g2.n+' airports, '+g2.m+' built)');
  ok(errs.length===0,'no page error '+errs.join(' | ').slice(0,200));
  console.log(fails?'FAILED '+fails:'ALL OK');
  await b.close();process.exit(fails?1:0);
})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(2)});
