// Browser test, v21.86 → v21.88 (Éric, ≈ 20 h 30 : lineup, trip, exposition, playlist, portfolio) (Éric, voix, 16 déc. 2026, 1 h 43 – 1 h 44 : « Create stays universal » ; « That's the lock. Gallery in art, observation. »). Claude.
// Usage: node hub-v2186-creer.browser.test.cjs URL   (URL = the /um/ page)
// (1) « ＋ Créer » is present and visible on every universe's floor, at the same place (#um-mine-new in #um-u-mine).
// (2) Its label names what is created there: Finance = Portefeuille, Sport = Équipe de rêve, Art = Galerie, Santé = Observation; Voyage keeps the generic name.
// (3) Art and Santé: the composer opens under that name, a real object of the floor is chosen, the creation is named and kept as a Class 2 of that floor.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const go=async f=>{await p.goto(URL+'#'+f,{waitUntil:'load'});await p.waitForTimeout(8000)};
const EXP={world:'Portefeuille',sp500:'Portefeuille',nhl:'Alignement',music:'Playlist',moma:'Exposition',cleveland:'Exposition','sante-pays':'Observation','travel-us':'Voyage'};
for(const [f,lab] of Object.entries(EXP)){await go(f);
  const r=await p.evaluate(()=>{const n=document.getElementById('um-mine-new');if(!n)return null;const R=n.getBoundingClientRect();
    return {t:n.textContent.replace(/\s+/g,' ').trim(),vis:R.width>0&&R.height>0,inMine:!!n.closest('#um-u-mine')}});
  ok(r&&r.vis&&r.inMine,f+': « ＋ Créer » present and visible in « Mes créations »');
  ok(r&&r.t.endsWith('· '+lab),f+': label « '+lab+' » ('+(r?r.t:'absent')+')');}
for(const [f,fr,en] of [['moma','Exposition','Exhibition'],['music','Playlist','Playlist'],['travel-us','Voyage','Trip'],['sante-pays','Observation','Observation']]){await go(f);
  await p.evaluate(()=>{try{localStorage.removeItem('um.myClass2.v1')}catch(e){}});
  await p.evaluate(()=>document.getElementById('um-mine-new').click());await p.waitForTimeout(400);
  const h=await p.evaluate(()=>{const c=document.getElementById('um-mine-comp');return c?c.querySelector('div').textContent:''});
  ok(h.indexOf(fr+' / '+en)===0,f+': composer opens as « '+fr+' / '+en+' » ('+h.slice(0,40)+')');
  const nm=await p.evaluate(()=>{const i=document.querySelector('#um-mine-list input');if(!i)return null;i.click();return i.parentNode.textContent});
  ok(!!nm,f+': a real object of the floor is chosen ('+nm+')');
  await p.evaluate(n=>{const i=document.getElementById('um-mine-name');i.value=n;i.dispatchEvent(new Event('input',{bubbles:true}));document.getElementById('um-mine-go').click()},'Test '+fr);await p.waitForTimeout(600);
  const c=await p.evaluate(()=>{const a=JSON.parse(localStorage.getItem('um.myClass2.v1')||'[]');return a[a.length-1]||null});
  ok(c&&c.name==='Test '+fr&&c.kindName===en&&c.home===f&&c.parts.length===1,f+': kept as a named Class 2 of the floor ('+(c?c.kindName+' · '+c.home+' · '+c.parts.length:'none')+')');
  await p.evaluate(()=>{try{localStorage.removeItem('um.myClass2.v1')}catch(e){}});}
ok(!errs.length,'no page error'+(errs.length?' ('+errs[0]+')':''));
console.log(fails?'FAILED '+fails:'ALL OK');await b.close();process.exit(fails?1:0)})();
