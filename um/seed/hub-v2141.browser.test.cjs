// Browser test, v21.41 — one unified fiche, selection visibility on the Variations bar, every window closable, no doubles.
// Claude, 4 Dec 2026. Usage: node hub-v2141.browser.test.cjs URL   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
for(const fl of ['travel-us-fares','sp500']){
const p=await b.newPage({viewport:{width:1500,height:950}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#'+fl,{waitUntil:'load'});await p.waitForTimeout(6500);
const g=()=>p.evaluate(()=>{const v=id=>{const e=document.getElementById(id);return !!(e&&e.getClientRects().length>0&&!e.classList.contains('um-closed')&&getComputedStyle(e).display!=='none')};
 return {fw:v('um-fiche-win'),ss:v('selStrip'),ssIn:(document.getElementById('selStrip')||{}).parentNode&&document.getElementById('selStrip').parentNode.id,
 selTop:!!document.querySelector('#volSel [data-vt="sel"]')&&getComputedStyle(document.querySelector('#volSel [data-vt="sel"]')).display!=='none',
 ficheIn:document.getElementById('fiche').parentNode.className, invInLeft:!!document.querySelector('#left #um-invite-left'), invBar:(document.getElementById('um-invite-left')||{}).parentNode&&document.getElementById('um-invite-left').parentNode.id, invFirst:!!document.getElementById('um-invite-first'),ghostAll:!!document.getElementById('um-ghost-c2')&&v('um-ghost-c2'),hideAll:v('um-hide-c2'),
 reopen:v('um-reopen'),nX:document.querySelectorAll('.um-wx').length,oldF:v('um-rg-fiche')}});
let s=await g();
const trv=/^travel/.test(fl);ok(trv?s.fw:!s.fw,fl+(trv?' fiche window open on arrival (v21.43: Départ/Arrivée live at its top)':' fiche window closed before any selection'));ok(!s.selTop,fl+' top volume has no « Sélection » target');ok(s.ficheIn==='fw-b',fl+' engine fiche lives in the unified window');
ok(!s.invInLeft&&s.invBar==='um-universes'&&s.invFirst&&!s.ghostAll&&!s.hideAll&&!s.oldF,fl+' Invitation on the top bar (not in the icons column), still in Outils · Portes; Fantôme/Masquer toute the Classe 2 and Fiche · lecture gone');
// select first class-2 object
/* v21.53 (Éric, voice, 8 Dec 2026, 22 h 08): the name selects the whole group without unrolling; the round ▸ beside it unrolls. Up to
   v21.52 this line clicked the name that started with ▸, which both selected and unrolled. */
await p.evaluate(()=>window.__umV70&&window.__umV70.c2Open(true));await p.locator('#um-u-c2 .um-pick>button[data-c2]').first().click();await p.waitForTimeout(1500);
await p.evaluate(()=>{const f=document.querySelector('#um-u-c2 .um-pick>button[data-c2]');const u=f&&f.parentNode.querySelector('.um-unroll');if(u&&u.getAttribute('aria-expanded')!=='true')u.click();});await p.waitForTimeout(800);
s=await g();
/* v21.48 (Éric, voice, 7 Dec 2026, 17 h 22): a Class 2 selected shows its constituents in the right panel; the Fiche window no longer
   opens over the environment for it (Fiche ▣ brings it back on demand). This line read « selection opens the fiche » up to v21.47. */
{const nest=await p.evaluate(()=>{const b=document.querySelector('#um-u-c2 button[aria-expanded="true"][data-c2]');return b?!!document.querySelector('#um-u-c2 .um-u-nest[data-c2="'+b.dataset.c2+'"]'):false});
 ok(nest&&!s.fw,fl+' Class 2 selection: its constituents open in the right panel, no Fiche window over the environment');}ok(!s.ss,fl+' v21.72: the brown selection strip is deleted (Éric, voix, 14 déc. 2026); the selection is no longer shown on the Variations bar');
/* v21.72 (Éric, voix, 14 déc. 2026, ~3 h 35): the strip's « Hors sélection » − / + and « Masquer la sélection » are deleted with the strip;
   up to v21.71 these lines clicked #selVolMinus, #selVolPlus and #selHideBtn. The selection volume stays reachable through the one header volume. */
{const z=await p.evaluate(()=>({gone:!document.getElementById('selVolMinus')&&!document.getElementById('selHideBtn')&&!document.getElementById('selStrip'),sel:(()=>{const b=document.querySelector('#volSel [data-vt="sel"]');return !!b&&!b.hidden})()}));
 ok(z.gone&&z.sel,fl+' v21.72: no strip controls; the header volume offers « Sélection »')}
// close every window with ×, then reopen all
const n=await p.evaluate(()=>{const xs=[...document.querySelectorAll('.um-wx')].filter(x=>x.getClientRects().length>0);xs.forEach(x=>x.click());return xs.length});
await p.waitForTimeout(800);s=await g();ok(n>=2&&s.reopen&&!s.fw,fl+' '+n+' windows closed by ×, ↺ Fenêtres shown');
await p.click('#um-reopen');await p.waitForTimeout(800);s=await g();ok(!s.reopen&&s.fw,fl+' ↺ Fenêtres brings them back');
// classe 2 switch cycles whole class 2
const st=async()=>p.evaluate(()=>document.querySelector('input[data-agg="2"]').getAttribute('aria-checked'));
await p.evaluate(()=>document.querySelector('input[data-agg="2"]').click());await p.waitForTimeout(700);const a1=await st();
await p.evaluate(()=>document.querySelector('input[data-agg="2"]').click());await p.waitForTimeout(700);const a2=await st();
await p.evaluate(()=>document.querySelector('input[data-agg="2"]').click());await p.waitForTimeout(700);const a3=await st();
ok(a1==='mixed'&&a2==='false'&&a3==='true',fl+' Classe 2 switch: fantôme → masqué → visible ('+[a1,a2,a3]+')');
ok(errs.length===0,fl+' no page error '+errs.join(';'));
if(fl==='travel-us-fares'){await p.fill('#tr-from','JFK');await p.fill('#tr-to','LAX');await p.dispatchEvent('#tr-to','change');await p.waitForTimeout(1200);
 const t=await p.evaluate(()=>{const c=document.getElementById('tr-card');return [c.parentNode.className,!c.hidden,c.textContent.indexOf('JFK')>=0]});ok(t[0]==='fw-b'&&t[1]&&t[2],'trip card JFK → LAX inside the unified fiche');}
await p.close()}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
