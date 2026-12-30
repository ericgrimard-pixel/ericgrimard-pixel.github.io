// Browser test, v22.20 (Claude, 30 Dec 2026). Éric, voice, 30 Dec 2026, ~0 h 48: « all the other sports are not linked, and the museums
// have been completely unlinked … all the other fields have to be plugged in a completely coherent manner according to the new template ».
// Usage: node hub-v2220-relink.browser.test.cjs URL   (URL = the /um/ page)
// (1) the governance hierarchy (#um-hier) reads every sport as a sport: FIFA = Confédération → Association → Ligue; a one-league floor
//     shows its Class 1 directly; hockey, NFL, MLB, NBA, rugby and cricket keep their chain.
// (2) Créer: NBA, rugby and cricket have their line-up (5, 15 and 11 places), as LNH, NFL and MLB.
// (3) the selection gestures (history, double click in empty space, double click on the centre) run in the museums, music, Santé and Voyage.
// (4) no page error.
// (5) one click on a control object (α, λ, Σ, Ω) shows the list of what it holds (Éric, 29 Dec 2026, 21 h 46).
// (1b) v22.20b: a one-league floor reached from another floor (no reload) shows its own clubs, not the hierarchy of the floor before.
// (6) English chosen: the right panel reads in English (Context window, hierarchy, slots), stays English after the 200 ms refresh, and French comes back.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
const go=async(p,fl)=>{await p.goto(URL+'#'+fl,{waitUntil:'load'});await p.waitForTimeout(7500);await p.waitForFunction(f=>document.getElementById('sys')&&document.getElementById('sys').value===f,fl,{timeout:15000}).catch(()=>{});await p.waitForTimeout(1200)};
const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const hier=()=>p.evaluate(()=>{const m=window.__umHierModel?window.__umHierModel():null;const H=document.getElementById('um-hier');
  return {m,hidden:!H||H.hidden,c1:H?H.querySelectorAll('[data-h1]').length:0,lvl0:H?(H.querySelector('.um-h-lvl')||{}).getAttribute&&H.querySelector('.um-h-lvl').getAttribute('data-ty'):''}});
await go(p,'nhl');
ok(await p.evaluate(()=>document.querySelector('meta[name="um-build"]').content)>='v22.20','um-build v22.20 or later');
const WANT={nhl:['conf','div','club','pos'],nfl:['conf','div','team','unit','pg','pos'],mlb:['lg','div','team','role','pos'],nba:['conf','div','team','role','pos'],rugby:['team','unit','pos'],cricket:['team','pos'],football:['conf','assoc','league'],'fb-uefa':['assoc','league'],'fb-eng':['league']};
for(const [fl,want] of Object.entries(WANT)){await go(p,fl);const h=await hier();
  ok(h.m&&h.m.kind==='sport'&&h.m.chain.join('>')===want.join('>')&&!h.hidden,'(1) '+fl+': sport chain '+(h.m?h.m.kind+' '+h.m.chain.join(' > '):'none')+' (want '+want.join(' > ')+')');}
await go(p,'fb-eng1');{const h=await hier();ok(h.m&&h.m.kind==='sport'&&!h.m.chain.length&&!h.hidden&&h.lvl0==='c1'&&h.c1>=18,'(1) fb-eng1 (one league): its clubs shown directly ('+h.c1+' Class 1, first level '+h.lvl0+')');}
for(const prev of ['fb-eng','nhl','cricket']){await go(p,prev);await go(p,'fb-eng1');const h=await hier();ok(h.m&&!h.m.chain.length&&!h.hidden&&h.lvl0==='c1'&&h.c1>=18,'(1b) '+prev+' then fb-eng1: its own clubs ('+h.c1+' Class 1, first level '+h.lvl0+')');}
for(const [fl,n] of [['nba',5],['rugby',15],['cricket',11],['nhl',20]]){await go(p,fl);
  const r=await p.evaluate(()=>({sport:window.__umRoster?window.__umRoster.sport():'',slots:window.__umRoster?window.__umRoster.slots().length:-1,shown:(document.getElementById('um-roster')||{style:{}}).style.display!=='none'}));
  ok(r.sport===fl&&r.slots===n&&r.shown,'(2) '+fl+': line-up of '+r.slots+' places (want '+n+')');}
for(const fl of ['moma','cleveland','music','sante-pays','travel-us']){await go(p,fl);
  const d=await p.evaluate(()=>window.__umV72C2?window.__umV72C2.state().dom:'?');ok(d==='gen','(3) '+fl+': selection gestures on (dom='+d+')');}
await go(p,'sp500');ok(await p.evaluate(()=>window.__umV72C2.state().dom)==='fin','(3) Finance keeps its own rules');
await go(p,'nhl');ok(await p.evaluate(()=>window.__umV72C2.state().dom)==='sport','(3) Sport keeps its own rules');
await go(p,'nhl');{const c=await p.evaluate(async()=>{if(window.__umAct)window.__umAct({clicks:1,kind:3,idx:2,toggle:true});await new Promise(r=>setTimeout(r,1500));const b=document.getElementById('um-c3pop');const f=b&&b.querySelector('.um-fold[data-fold="c3"]');
  const P=window.__umC3Pop?(window.__umC3Pop(2)||{members:[],exited:[]}):null;
  return {box:!!b,open:f?f.getAttribute('aria-expanded'):'',items:b?b.querySelectorAll('[data-c1]:not([data-out])').length:0,out:b?b.querySelectorAll('[data-c1][data-out]').length:0,pop:P?P.members.length:-1,ex:P?(P.exited||[]).length:-1}});
 /* v22.20b : les membres actuels contre la population, les sortis (↗, data-out, v21.50) contre les sortis ; le test comptait les deux ensemble (411 = 277 + 134) */
 ok(c.box&&c.open==='true'&&c.items===c.pop&&c.out===c.ex,'(5) one click on Σ lists what it holds ('+c.items+' of '+c.pop+' members, '+c.out+' of '+c.ex+' exited, open='+c.open+')');}
await go(p,'nhl');{const e=await p.evaluate(async()=>{const P=window.__umPolyglot;if(!P||!P.set)return {api:false};P.set('en');await new Promise(r=>setTimeout(r,1500));
  const h=document.getElementById('um-v72-ctxh'),R=document.getElementById('right'),txt=R?R.innerText:'';const en1=h?h.textContent:'';await new Promise(r=>setTimeout(r,1200));const en2=h?h.textContent:'';
  P.set('fr');await new Promise(r=>setTimeout(r,1200));return {api:true,en1,en2,fr:h?h.textContent:'',slotsFr:/Équipe|Poste|Contexte ·/.test(txt),hier:/Hiérarchie de gouvernance/.test(txt)}});
 ok(e.api&&/^Context · /.test(e.en1)&&e.en1===e.en2&&/^Contexte · /.test(e.fr)&&!e.slotsFr&&!e.hier,'(6) right panel in English and back ('+JSON.stringify(e)+')');}
ok(!errs.length,'(4) no page error'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
await b.close();console.log(fails?fails+' FAIL':'all ok');process.exit(fails?1:0)})();
