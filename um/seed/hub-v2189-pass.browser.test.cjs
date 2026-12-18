// Browser test, v21.89 (Claude, 17 déc. 2026). Éric, voix, 21 h 58 – 22 h 22.
// Usage: node hub-v2189-pass.browser.test.cjs URL   (URL = the /um/ page)
// (1) Cardinals: not there at opening; called from the floor (Class 4), any Class 2 (or intersection) and a Class 3; two objects (⚖+ / ⚖−),
//     each the collapse of the members holding half of the weight (fair middle), in the scene, listed, clickable; on call they pop alone
//     (the rest fades); a click on one lights its members; released by the same window. (2) The Cardinaux window sits right under Contexte;
//     no top line. (3) No list opens on its own in the right panel: a Class 2 click or a Class 3 observation gives one fold line, opened and
//     closed by hand. (4) Hierarchy of the Contexte slots (hockey: Association → Division → Équipe → Poste → Main; Finance: Pays → Secteur →
//     Industrie). (5) Hockey: no handedness bar on the scene; the roster starts folded, « ＋ Créer » opens it and closes it; in the place to
//     fill, Gaucher / Droitier filters the list and what the galaxy lights. (6) A stored hockey creation (Patat) shows only on the hockey floor.
//     (7) Finance: the portfolio is folded at opening; « ＋ Créer » opens and closes it. (8) No page error.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
const ctx=await b.newContext({viewport:{width:1440,height:900}});const errs=[];
await ctx.addInitScript(()=>{try{if(!sessionStorage.getItem('v2189seed')){const a=JSON.parse(localStorage.getItem('um.myClass2.v1')||'[]');
  if(!a.some(c=>c&&c.id==='v2189-patat'))a.push({id:'v2189-patat',name:'Patat',home:'nhl',parts:[{kind:1,sys:'nhl',idx:3},{kind:1,sys:'nhl',idx:9}]});
  localStorage.setItem('um.myClass2.v1',JSON.stringify(a));sessionStorage.setItem('v2189seed','1')}}catch(e){}});
const FLOORS=['world','sp500','nhl','moma','sante-pays','travel-us','sports'];
for(const f of FLOORS){
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(f+': '+e.message));
 await p.goto(URL+(URL.indexOf('?')<0?'?':'&')+'t='+Date.now()+'#'+f,{waitUntil:'domcontentloaded',timeout:90000});await p.waitForTimeout(9000);
 const r=await p.evaluate(async(f)=>{const w=ms=>new Promise(r=>setTimeout(r,ms));const $=id=>document.getElementById(id);
  const vis=e=>{if(!e)return false;const R=e.getBoundingClientRect();if(!(R.width>0&&R.height>0))return false;for(let a=e;a&&a!==document.documentElement;a=a.parentElement){const s=getComputedStyle(a);if(s.display==='none'||s.visibility==='hidden'||s.contentVisibility==='hidden')return false}return true};
  const lists=()=>{const R=$('right');const bl=[...R.querySelectorAll('*')].filter(e=>vis(e)&&[...e.children].filter(c=>vis(c)&&(c.matches('button,a,[role=button]')||c.querySelector('button'))).length>=6&&!e.closest('#um-roster'));return bl.filter(e=>!bl.some(o=>o!==e&&o.contains(e))).map(e=>(e.id||e.className)+':'+e.children.length)};
  const o={};o.build=document.querySelector('meta[name=um-build]').content;
  o.top=!!$('um-v87-top');o.handBar=!!$('um-v87-hand');
  const cw=$('um-v89-cw'),cx=$('um-v70-ctx');o.win=!!cw&&vis(cw);o.under=cw&&cx&&vis(cx)?Math.round(cw.getBoundingClientRect().top-cx.getBoundingClientRect().bottom):null;
  o.atOpen=__umC2All().filter(c=>c.ty==='cardw').length;
  o.slots=[...document.querySelectorAll('#um-v70-ctx .um-v70-s')].filter(s=>!s.classList.contains('um-nodata')).map(s=>s.querySelector('.l').textContent);
  o.patat=[...document.querySelectorAll('body *')].some(e=>{if(/^(SCRIPT|STYLE)$/.test(e.tagName))return false;const own=[...e.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join('');return /patat/i.test(own)&&vis(e)})||__umC2All().some(c=>/patat/i.test(c.name));
  // (1) floor
  const call=async()=>{$('um-v87-card').click();await w(1500);return __umV87.cards()};
  let s=await call();const C4=__umC2All().filter(c=>c.ty==='cardw');let H=__umHL();
  o.c4=s&&!s.gap?{fam:s.families.map(x=>[x.n,+x.share.toFixed(3),+x.nshare.toFixed(3)]),nv:s.nv,cards:C4.length,pop:H.mode==='set'&&H.c2.length===2&&C4.every(c=>H.c2.indexOf(c.idx)>=0)&&H.c1.length===0,
     rest:C4.length?__umDimOf(1,0).dim:null,lbl:C4.map(c=>__umC2Label(c.idx).txt).join(',')}:{gap:s&&s.gap};
  const fb=document.querySelector('#um-v89-cw .um-v87-fam[data-side="+"]');
  if(fb&&s&&!s.gap){fb.click();await w(600);o.lit={filt:(__umC2Filter()||[]).length,n:s.families[0].n,mode:__umHL().mode}}
  o.parentShown=!!document.querySelector('#um-v89-cw .um-v89-x[data-key="top"]');
  {const x=document.querySelector('#um-v89-cw .um-v89-x[data-key="top"]');if(x){x.click();await w(1200)}}o.rel4=__umC2All().filter(c=>c.ty==='cardw').length;
  __umPickList().filter(x=>x.kind===2).forEach(x=>__umAct({clicks:1,kind:2,idx:x.idx,toggle:true}));await w(300);
  // (1)(3) Class 2
  const vis2=new Set((__umProbe().visible||[]).filter(v=>v.kind===2).map(v=>v.idx));
  const c2=__umC2All().filter(c=>c.ty!=='cardw'&&c.ty!=='mine'&&c.n>=4&&vis2.has(c.idx))[0];
  if(c2){__umAct({clicks:1,kind:2,idx:c2.idx,toggle:true});await w(700);o.lists2=lists();
   const fl=[...document.querySelectorAll('#um-u-c2 .um-fold')].find(vis);o.fold=fl?fl.textContent:null;
   if(fl){fl.click();await w(500);const f2=[...document.querySelectorAll('#um-u-c2 .um-fold')].find(vis);o.foldOpen=f2&&f2.getAttribute('aria-expanded');if(f2){f2.click();await w(500)}o.foldBack=lists().length}
   s=await call();o.c2=s&&!s.gap?{level:s.level,n:s.families.reduce((a,x)=>a+x.n,0),nv:s.nv,ids:s.n,inc:!!document.querySelector('#um-v89-cw .um-v89-set .inc')===(s.n>s.nv),filt:(__umC2Filter()||[]).length,kept:__umPickList().some(x=>x.kind===2&&x.name===c2.name)}:{gap:s&&s.gap};
   $('um-v87-card').click();await w(1200);__umPickList().filter(x=>x.kind===2).forEach(x=>__umAct({clicks:1,kind:2,idx:x.idx,toggle:true}));await w(300);}
  // (1)(3) Class 3
  let z=null;for(const zz of [4,2,0,3,1]){const P=__umC3Pop(zz,1);if(P&&P.members.length>=4){z=zz;break}}
  if(z!=null){__umObserveC3(z);await w(800);o.lists3=lists();s=await call();o.c3=s&&!s.gap?{level:s.level,n:s.families.reduce((a,x)=>a+x.n,0),nv:s.nv}:{gap:s&&s.gap};
   $('um-v87-card').click();await w(1200);__umObserveC3(null);await w(300)}
  o.left=__umC2All().filter(c=>c.ty==='cardw').length;
  // (5) portfolio (Finance): folded at opening, ＋ Créer opens and closes it
  if(f==='sp500'){const pb=()=>{const d=$('um-portfolio');const bb=d&&d.querySelector(':scope>.b');return bb?!bb.hidden:null};o.pf0=pb();$('um-mine-new').click();await w(700);o.pf1=pb();$('um-mine-new').click();await w(700);o.pf2=pb();}
  // (5) roster
  if(f==='nhl'){const rb=()=>{const d=$('um-roster');const bb=d&&d.querySelector(':scope>.b');return bb?!bb.hidden:null};
   o.ro0=rb();$('um-mine-new').click();await w(700);o.ro1=rb();
   const sl=[...document.querySelectorAll('#um-roster .um-roster-slot')].find(x=>/^D1/.test(x.textContent));if(sl){sl.click();await w(600)}
   const hd=[...document.querySelectorAll('#um-roster .um-roster-hd')].map(x=>x.textContent);o.hd=hd;
   const L=document.querySelector('#um-roster .um-roster-hd[data-hv="L"]');if(L){L.click();await w(600);const Ls=[...document.querySelectorAll('#um-roster-pool .lst .um-roster-pl')];o.left1={n:Ls.length,allL:Ls.length>0&&Ls.every(x=>/Gauche/.test(x.textContent)),hl:__umHL().c1.length}}
   if(sl){const s2=[...document.querySelectorAll('#um-roster .um-roster-slot')].find(x=>/^D1/.test(x.textContent));if(s2){s2.click();await w(400)}}
   $('um-mine-new').click();await w(600);o.ro2=rb();}
  return o;},f);
 const t=f+': ';
 ok(r.build==='v21.89',t+'um-build v21.89 ('+r.build+')');
 ok(!r.top&&!r.handBar,t+'no top line, no handedness bar on the scene');
 ok(r.win&&r.under!=null&&r.under>=0&&r.under<40,t+'Cardinaux window right under Contexte ('+r.under+' px)');
 ok(r.atOpen===0,t+'no cardinal at opening');
 const fair=c=>c&&c.fam&&c.fam.length===2&&c.fam.every(x=>x[0]>0&&Math.abs(x[1]-.5)<.15)&&c.fam[0][0]+c.fam[1][0]===c.nv;
 ok(fair(r.c4)&&r.c4.cards===2&&r.c4.lbl==='⚖+,⚖−',t+'floor (Class 4): two cardinal objects at the fair middle of the weight '+JSON.stringify(r.c4&&r.c4.fam));
 ok(r.c4&&r.c4.pop&&r.c4.rest<0.1,t+'called: the two pop alone, the rest fades ('+(r.c4&&r.c4.rest)+')');
 ok(r.lit&&r.lit.filt===r.lit.n&&r.lit.mode==='rel',t+'a click on ⚖+ lights its members '+JSON.stringify(r.lit));
 ok(r.parentShown&&r.rel4===0,t+'on a cardinal, its pair stays in view and is released by its ×');
 if(r.c2){ok(r.c2.level==='c2'&&r.c2.n===r.c2.nv&&r.c2.ids===r.c2.filt&&r.c2.kept&&r.c2.inc,t+'Class 2: its cardinals (members without a value marked [INCOMPLET]), selection kept '+JSON.stringify(r.c2));
  ok(!r.lists2.length,t+'Class 2 click opens no list ('+r.lists2.join(', ')+')');
  ok(r.fold&&/membres/.test(r.fold)&&r.foldOpen==='true'&&r.foldBack===0,t+'one fold line, opened and closed by hand ('+r.fold+')');}
 if(r.c3){ok(r.c3.level==='c3'&&r.c3.n===r.c3.nv,t+'Class 3: its cardinals '+JSON.stringify(r.c3));ok(!r.lists3.length,t+'Class 3 observation opens no list ('+r.lists3.join(', ')+')');}
 ok(r.left===0,t+'nothing left behind');
 if(f==='nhl'){ok(r.slots.slice(0,5).join(' > ')==='Association / ligue > Division > Équipe > Poste > Main',t+'hierarchy: '+r.slots.join(' > '));
  ok(r.ro0===false&&r.ro1===true&&r.ro2===false,t+'roster folded at opening, ＋ Créer opens and closes it');
  ok(r.hd.length>=3&&/Gaucher/.test(r.hd.join())&&r.left1&&r.left1.allL&&r.left1.hl===r.left1.n,t+'Gaucher / Droitier in the place to fill: list and galaxy '+JSON.stringify(r.left1));
  ok(r.patat,t+'Patat on its hockey floor');}
 else {ok(!r.patat,t+'no Patat outside hockey');
  if(f==='sp500')ok(r.pf0===false&&r.pf1===true&&r.pf2===false,t+'portfolio folded at opening, ＋ Créer opens and closes it ('+[r.pf0,r.pf1,r.pf2]+')');
  if(f==='sp500'||f==='world')ok(r.slots.slice(0,3).join(' > ')==='Pays > Secteur > Industrie',t+'hierarchy: '+r.slots.join(' > '));}
 await p.close();}
ok(!errs.length,'no page error'+(errs.length?' ('+errs[0]+')':''));
console.log(fails?'FAILED '+fails:'ALL OK');await b.close();process.exit(fails?1:0)})();
