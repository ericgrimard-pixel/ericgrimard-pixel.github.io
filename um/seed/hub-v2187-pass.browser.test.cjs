// Browser test, v21.87 (Éric, voix, 16 déc. 2026, 20 h 49 ; ajout tapé 21 h 02). YB1.
// Usage: node hub-v2187-pass.browser.test.cjs URL   (URL = the /um/ page)
// Five points across seven floors: (1) top line = ⚖ Cardinaux + its X, no redundant ghost button; cardinals summoned, split by weight;
// X levels independent. (2) hockey handedness at the top of the scene, filtering. (3) Class 2 window first, foldable, no checkbox in the
// right window. (4) no prose visible, Portes = buttons. (5) « ＋ Créer » labels. Plus one click = highlight + multi-select (intersection),
// no duplicate controls, no page error.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
const ctx=await b.newContext({viewport:{width:1440,height:900}});const errs=[];
const EXP={world:'Portefeuille',sp500:'Portefeuille',nhl:'Alignement',moma:'Exposition',cleveland:'Exposition','sante-pays':'Observation','travel-us':'Voyage'}; /* v21.88 (Éric, ≈ 20 h 30, 16 déc.) : Alignement, Exposition, Voyage */
for(const [f,lab] of Object.entries(EXP)){
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(f+': '+e.message));
 await p.goto(URL+(URL.indexOf('?')<0?'?':'&')+'t='+Date.now()+'#'+f,{waitUntil:'domcontentloaded',timeout:90000});await p.waitForTimeout(9000);
 const r=await p.evaluate(async(f)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const $=id=>document.getElementById(id);
  const vis=e=>{if(!e)return false;const R=e.getBoundingClientRect();if(!(R.width>0&&R.height>0))return false;for(let a=e;a&&a!==document.documentElement;a=a.parentElement){const s=getComputedStyle(a);if(s.display==='none'||s.visibility==='hidden'||s.contentVisibility==='hidden')return false}return true};
  const o={};
  o.build=document.querySelector('meta[name=um-build]').content;
  o.top=[...document.querySelectorAll('#um-v87-top button')].filter(vis).map(b=>b.textContent.trim());
  const pr=__umProbe();o.isTwo=pr.two;o.ghostVis=vis($('ghost'));o.sghost=pr.sghost;o.gClass=!!$('um-g1');
  o.volGhost=[...document.querySelectorAll('header .vol button')].some(b=>vis(b)&&/Fantôme/.test(b.textContent));
  o.creerTop=vis($('um-menu-back'));
  const n=$('um-mine-new');o.creer=n&&vis(n)?n.textContent.replace(/\s+/g,' ').trim():null;
  // (4) prose
  const prose=()=>{const out=[];document.querySelectorAll('body *').forEach(e=>{if(/^(SCRIPT|STYLE|OPTION|SELECT|TEXTAREA)$/.test(e.tagName))return;if(e.closest('#tip,#um-fiche-win,#left,#fiche,#banner,a,button,label,summary,.um-u-h,#um-pf-sum'))return; /* exemptions: data cards (#tip hover card, #um-fiche-win/#fiche, #left gaussian window, #banner), controls and their names (a, button, label, summary), section headings (.um-u-h), the portfolio sum readout (#um-pf-sum) */
   const own=[...e.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join('').replace(/\s+/g,' ').trim();if(own.length<45)return;if(!vis(e))return;if(parseFloat(getComputedStyle(e).fontSize)<1)return;out.push((e.id||e.className||e.tagName)+': '+own.slice(0,60))});return out};
  o.prose=prose();
  const pb=document.querySelector('#um-tools button[data-pane="portes"]');o.lectureVis=vis(document.querySelector('#um-tools button[data-pane="lecture"]'));
  if(pb){pb.click();await w(500);const pane=$('um-pane-portes');o.portes={btns:[...pane.querySelectorAll('a,button')].filter(vis).map(x=>x.textContent.trim()),prose:prose().filter(x=>1)};const x=$('um-drawer-x');if(x)x.click();await w(300)}
  // duplicates
  const ctl=[...document.querySelectorAll('header button,header a,#right button,#right a')].filter(vis).map(b=>b.textContent.replace(/\s+/g,' ').trim()).filter(t=>t&&!/^[×▾▸✕◌○●◐]$/.test(t)&&!/^(−|\+)$/.test(t));
  const seen={},dup=[];ctl.forEach(t=>{if(seen[t]&&dup.indexOf(t)<0)dup.push(t);seen[t]=1});
  o.dupHeader=dup.filter(t=>!document.querySelector('#um-c2-pin')||1);
  o.invites=[...document.querySelectorAll('a,button')].filter(e=>vis(e)&&/Invitation/.test(e.textContent)).length;
  // (3) right window
  const R=$('right');o.cbx=[...R.querySelectorAll('input[type=checkbox]')].filter(vis).length;o.cbxAll=R.querySelectorAll('input[type=checkbox]').length;o.tg=R.querySelectorAll('.um-v87-tg').length;
  const cx=$('um-v70-ctx'),co=$('um-rg-couches');
  if(cx&&vis(cx)){const tops=[...R.children].filter(vis).filter(c=>c.id!=='um-v70-ctx'&&!c.classList.contains('rclose')).map(c=>c.getBoundingClientRect().top);o.ctxFirst=tops.every(t=>t>=cx.getBoundingClientRect().top-1);}
  if(co){o.couchesPos=getComputedStyle(co).position;o.couchesBelow=!cx||co.getBoundingClientRect().top>=cx.getBoundingClientRect().bottom-1;}
  const h=$('um-v72-ctxh');if(h){h.click();await w(300);o.fold1={open:cx.classList.contains('um-v72-open'),g:vis(cx.querySelector('.g')),pin:vis($('um-c2-pin'))};h.click();await w(300);o.fold2={open:cx.classList.contains('um-v72-open'),g:vis(cx.querySelector('.g')),pin:vis($('um-c2-pin'))};}
  // a toggle flips its checkbox
  const tgb=[...R.querySelectorAll('.um-v87-tg')].find(b=>vis(b)&&b.closest('#um-rg-couches'))||null;
  if(!tgb&&co){co.open=true;await w(300)}
  const tg2=tgb||[...R.querySelectorAll('.um-v87-tg')].find(b=>vis(b));
  if(tg2){const a=tg2.getAttribute('aria-pressed');tg2.click();await w(400);const b1=tg2.getAttribute('aria-pressed');tg2.click();await w(400);o.tgFlip=[a,b1,tg2.getAttribute('aria-pressed')];}
  if(co)co.open=false;
  // (1) X levels
  const tx=$('um-v87-top-x'),sx=$('um-sel-x'),card=$('um-v87-card'),sel=document.querySelector('header .transport');
  tx.click();await w(200);o.x1={card:vis(card),sel:vis(sel)};tx.click();await w(200);o.x2={card:vis(card),sel:vis(sel)};
  sx.click();await w(200);o.x3={card:vis(card),sel:vis(sel)};sx.click();await w(200);o.x4={card:vis(card),sel:vis(sel)};
  // cardinals, top level
  card.click();await w(300);const ct=__umV87.cards();o.cardTop=ct&&{level:ct.level,gap:ct.gap,fam:ct.families&&ct.families.map(x=>[x.n,+x.share.toFixed(3)]),nv:ct.nv,shown:vis($('um-v87-cards'))};
  card.click();await w(200);o.cardOff=__umV87.cards()===null&&!vis($('um-v87-cards'));
  // one click on Class 2 = highlight + multi-select ; intersection across types
  const all=__umC2All();const byTy={};all.forEach(c=>{if(c.n>=3&&!byTy[c.ty])byTy[c.ty]=c});const two=Object.values(byTy).slice(0,2);
  if(two.length){__umAct({clicks:1,kind:2,idx:two[0].idx,toggle:true});await w(400);
   o.one={picked:__umPickList().filter(x=>x.kind===2).map(x=>x.idx),dim:__umDimOf(2,two[0].idx)};
   card.click();await w(300);const cc=__umV87.cards();o.cardC2=cc&&{level:cc.level,gap:cc.gap,n:cc.n,fam:cc.families&&cc.families.map(x=>[x.n,+x.share.toFixed(3)]),nv:cc.nv,filt:(__umC2Filter()||[]).length,btn:vis(card)};card.click();await w(200);
   if(two[1]){__umAct({clicks:1,kind:2,idx:two[1].idx,toggle:true});await w(400);
    const pl=__umPickList().filter(x=>x.kind===2);const m=pl.map(x=>new Set((x.members||[]).map(y=>typeof y==='object'?y.idx:y)));
    let inter=null;m.forEach(s=>{inter=inter==null?s:new Set([...inter].filter(i=>s.has(i)))});
    o.inter2={picked:pl.map(x=>x.idx),filt:(__umC2Filter()||[]).length,inter:inter?inter.size:null,mem:m.map(s=>s.size)};}
   pl0=__umPickList().filter(x=>x.kind===2);pl0.forEach(x=>__umAct({clicks:1,kind:2,idx:x.idx,toggle:true}));await w(300);}
  var pl0;
  // (2) handedness
  const hb=$('um-v87-hand');o.hand=!!(hb&&vis(hb));
  if(o.hand){const st=$('stage').getBoundingClientRect(),hr=hb.getBoundingClientRect();o.handTop=hr.top-st.top;
   const H=all.filter(c=>c.ty==='hand');const L=H.find(c=>/gauch/i.test(c.name)),Rr=H.find(c=>/droit/i.test(c.name));
   hb.querySelector('[data-hand="L"]').click();await w(500);o.hL={filt:(__umC2Filter()||[]).length,n:L.n,pressed:hb.querySelector('[data-hand="L"]').getAttribute('aria-pressed'),roster:window.__umRoster&&__umRoster.sel()?__umRoster.sel().f.hand:null,rosterIds:window.__umRoster&&__umRoster.sel()?__umRoster.sel().ids.length:null};
   hb.querySelector('[data-hand="R"]').click();await w(500);o.hR={filt:(__umC2Filter()||[]).length,n:Rr.n,picks:__umPickList().filter(x=>x.kind===2).map(x=>x.name)};
   hb.querySelector('[data-h="all"]').click();await w(500);o.hA={picks:__umPickList().filter(x=>x.kind===2).length,pressed:hb.querySelector('[data-h="all"]').getAttribute('aria-pressed')};}
  o.patat=/\bPatat\b/i.test(document.body.innerText);
  return o;},f);
 const tag=f+': ';
 ok(r.build==='v21.88',tag+'um-build v21.88 ('+r.build+')'); /* v21.88 */
 ok(r.top.length===2&&/Cardinaux/.test(r.top[0])&&r.top[1]==='×',tag+'top line = ⚖ Cardinaux + X ('+r.top.join(' | ')+')');
 ok(!r.isTwo||(!r.ghostVis&&r.sghost&&r.gClass),tag+'redundant ghost button gone, ghost layer on, Fantôme · Classe switches kept (two='+r.isTwo+', ghostBtn='+r.ghostVis+', sghost='+r.sghost+')');
 ok(r.volGhost,tag+'ghost volume still reachable in the single volume control');
 ok(!r.creerTop,tag+'top « Créer » (En construction pop-up) gone');
 ok(r.creer&&r.creer.endsWith('· '+lab),tag+'Créer label « '+lab+' » ('+r.creer+')');
 ok(!r.prose.length,tag+'no prose visible'+(r.prose.length?' ('+r.prose[0]+')':''));
 ok(!r.lectureVis&&r.portes&&!r.portes.prose.length&&r.portes.btns.length>0,tag+'Lecture gone; Portes = buttons only ('+(r.portes?r.portes.btns.length+' buttons':'none')+')');
 ok(!r.dupHeader.length,tag+'no duplicate controls'+(r.dupHeader.length?' ('+r.dupHeader.join(', ')+')':''));
 ok(r.invites<=1,tag+'one ✉ Invitation ('+r.invites+')');
 ok(r.cbx===0,tag+'no checkbox visible in the right window ('+r.cbx+' visible of '+r.cbxAll+'; '+r.tg+' toggles)');
 ok(r.ctxFirst!==false&&r.couchesPos==='static'&&r.couchesBelow,tag+'Class 2 window in the prime spot; Couches below, not floating ('+r.ctxFirst+', '+r.couchesPos+', '+r.couchesBelow+')');
 ok(r.fold1&&!r.fold1.open&&!r.fold1.g&&!r.fold1.pin&&r.fold2.open&&r.fold2.g,tag+'Class 2 window folds and unfolds with one control ('+JSON.stringify([r.fold1,r.fold2])+')');
 ok(!r.tgFlip||(r.tgFlip[0]!==r.tgFlip[1]&&r.tgFlip[0]===r.tgFlip[2]),tag+'a toggle flips its setting and back ('+(r.tgFlip?r.tgFlip.join('→'):'no toggle')+')');
 ok(!r.x1.card&&r.x1.sel&&r.x2.card&&r.x2.sel,tag+'top X dismisses the top layer only, and brings it back');
 ok(r.x3.card&&!r.x3.sel&&r.x4.card&&r.x4.sel,tag+'selection X dismisses the selection layer only, and brings it back');
 const fam=c=>c&&!c.gap&&c.fam&&c.fam.length===2&&c.fam.every(x=>x[0]>0&&Math.abs(x[1]-.5)<.15)&&c.fam[0][0]+c.fam[1][0]===c.nv;
 ok(fam(r.cardTop)&&r.cardTop.level==='top'&&r.cardTop.shown,tag+'cardinals at top level: two families ≈ 50/50 by weight '+JSON.stringify(r.cardTop));
 ok(r.cardOff,tag+'cardinals leave on a second click (never on their own)');
 if(r.one){ok(r.one.picked.length===1&&r.one.dim&&r.one.dim.dim===1,tag+'one click on a Class 2: highlighted and in multi-select '+JSON.stringify(r.one));
  if(r.inter2)ok(r.inter2.picked.length===2&&r.inter2.filt===r.inter2.inter,tag+'multi-select across criteria = intersection '+JSON.stringify(r.inter2));
  ok(fam(r.cardC2)&&r.cardC2.level==='c2'&&r.cardC2.n===r.cardC2.filt&&r.cardC2.btn,tag+'cardinals of the opened Class 2: its members, two families ≈ 50/50 '+JSON.stringify(r.cardC2));}
 else ok(true,tag+'no Class 2 on this floor (Class 2 checks n/a)');
 if(f==='nhl'){ok(r.hand&&r.handTop<70,tag+'handedness control at the top of the scene ('+r.handTop+' px)');
  ok(r.hL&&r.hL.filt===r.hL.n&&r.hL.pressed==='true'&&r.hL.roster==='L',tag+'Gaucher filters '+JSON.stringify(r.hL));
  ok(r.hR&&r.hR.filt===r.hR.n&&r.hR.picks.length===1,tag+'Droitier replaces Gaucher '+JSON.stringify(r.hR));
  ok(r.hA&&r.hA.picks===0&&r.hA.pressed==='true',tag+'Tous clears '+JSON.stringify(r.hA));}
 else {ok(!r.hand,tag+'no handedness control outside hockey');ok(!r.patat,tag+'no Patat outside hockey');}
 await p.close();}
ok(!errs.length,'no page error'+(errs.length?' ('+errs[0]+')':''));
console.log(fails?'FAILED '+fails:'ALL OK');await b.close();process.exit(fails?1:0)})();
