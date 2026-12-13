// Browser test, v21.44 — Vue pleine: every panel can leave the view, nothing comes back by itself while buttons are pushed;
// a window closed by × stays closed (fiche included). Claude, 5 Dec 2026. Usage: node hub-v2144.browser.test.cjs URL   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
// what is on screen over or beside the scene (the header bars are not counted: they are the commands)
const shown=p=>p.evaluate(()=>{const out=[];const st=document.getElementById('stage');
 const cands=[...st.children].filter(c=>c.tagName!=='CANVAS');
 [document.body,document.querySelector('.app'),document.querySelector('header'),document.getElementById('right')].forEach(h=>[...h.children].forEach(c=>{if(/SCRIPT|STYLE|LINK|CANVAS/.test(c.tagName)||c.tagName==='HEADER'||c.id==='stage')return;const ps=getComputedStyle(c).position;if(ps==='fixed'||ps==='absolute'||c.id==='left'||c.id==='right')cands.push(c)}));
 ['seed-badge'].forEach(id=>{const e=document.getElementById(id);if(e)cands.push(e)});
 cands.forEach(c=>{if(c.id==='tip'&&c.classList.contains('um-card'))return; /* v21.67 (Éric, voix, 12 déc. 2026, 21 h 07): the hover card is meant to stay usable in the Vue pleine */ if(c.getClientRects().length&&getComputedStyle(c).display!=='none'&&getComputedStyle(c).visibility!=='hidden'){const r=c.getBoundingClientRect();if(r.width>=30&&r.height>=14)out.push(c.id||c.tagName)}});return [...new Set(out)]});
// v21.45: in the minimal Vue pleine these buttons are hidden; the v21.44 mechanism is still checked by a DOM click
const jc=(p,sel)=>p.evaluate(s=>document.querySelector(s).click(),sel);
const stage=p=>p.evaluate(()=>{const r=document.getElementById('stage').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
for(const fl of ['travel-us-fares','health','sp500']){
const ctx=await b.newContext({viewport:{width:1500,height:950}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL+'#'+fl,{waitUntil:'load'});await p.waitForTimeout(7000);
const s0=await shown(p);const w0=(await stage(p)).w;
ok(s0.length>=2&&await p.isVisible('#um-vue'),fl+' panels on screen at start ('+s0.join(',')+'), ⛶ Vue pleine present');
await p.click('#um-vue');await p.waitForTimeout(900);
let s=await shown(p);const w1=(await stage(p)).w;
ok(s.length===0,fl+' Vue pleine: nothing over or beside the scene ('+s.join(',')+')');ok(w1>w0+300,fl+' the scene takes the freed width ('+Math.round(w0)+' → '+Math.round(w1)+')');
// push buttons and click the system: nothing comes back
const st=await stage(p);const cx=st.x+st.w/2,cy=st.y+st.h/2;const back=[];
const acts=[['click',()=>p.mouse.click(cx-100,cy+30)],['click 2',()=>p.mouse.click(cx+90,cy-50)],['double-click',()=>p.mouse.dblclick(cx-100,cy+30)],
 ['volume +',()=>p.click('#volPlus')],['play',()=>jc(p,'#play')],['play again',()=>jc(p,'#play')],['Variations box',()=>p.evaluate(()=>{const c=document.querySelector('#um-varbar input[type=checkbox]');c.click();c.click()})],
 ['universe Finance',()=>jc(p,'#um-universes [data-universe="finance"]')],['universe back',()=>p.goto(URL+'#'+fl)]];
for(const [n,f] of acts){await f();await p.waitForTimeout(n.startsWith('universe')?4500:1000);const x=await shown(p);if(x.length)back.push(n+':'+x.join('+'))}
ok(back.length===0,fl+' while pushing buttons, no panel came back '+back.join(' | '));
ok(await p.evaluate(()=>window.__umVue.on()),fl+' still in Vue pleine after the actions');
// a panel's own button brings back that one panel
await jc(p,'#um-fiche-tg');await p.waitForTimeout(600);s=await shown(p);ok(s.length===1&&s[0]==='um-fiche-win',fl+' Fiche ▣ in Vue pleine brings back the fiche only ('+s.join(',')+')');
await jc(p,'#tgL');await p.waitForTimeout(600);s=await shown(p);ok(s.includes('left'),fl+' Attributs brings back the icons column');
if(!s0.includes('um-fiche-win')){await jc(p,'#um-fiche-tg');await p.waitForTimeout(600);ok(!(await shown(p)).includes('um-fiche-win'),fl+' Fiche ▣ again closes it (it was not open before the Vue pleine)')}
// second press gives back what was there before
await p.click('#um-vue');await p.waitForTimeout(900);s=await shown(p);
ok(s0.every(id=>s.includes(id)),fl+' second press gives back the panels ('+s.join(',')+')');
ok(Math.abs((await stage(p)).w-w0)<2,fl+' the scene is back to its width');
// key \ toggles
await p.keyboard.press('Backslash');await p.waitForTimeout(700);ok((await shown(p)).length===0,fl+' key \\ clears');await p.keyboard.press('Backslash');await p.waitForTimeout(700);ok((await shown(p)).length>0,fl+' key \\ brings back');
// closed by × stays closed: fiche does not reopen on the next selections
const st2=await stage(p);
await p.evaluate(()=>{const w=document.getElementById('um-fiche-win');w.hidden=false});await p.waitForTimeout(700);
await p.evaluate(()=>document.querySelector('#um-fiche-win .um-wx').click());await p.waitForTimeout(700);
let reopened=0;for(const [dx,dy] of [[-100,30],[90,-50],[-180,-10],[150,60]]){await p.mouse.click(st2.x+st2.w/2+dx,st2.y+st2.h/2+dy);await p.waitForTimeout(900);if(await p.evaluate(()=>{const w=document.getElementById('um-fiche-win');return !w.hidden&&!w.classList.contains('um-closed')}))reopened++}
ok(reopened===0,fl+' fiche closed by × does not reopen at the next selections');
await p.click('#um-fiche-tg');await p.waitForTimeout(600);ok(await p.evaluate(()=>{const w=document.getElementById('um-fiche-win');return !w.hidden&&!w.classList.contains('um-closed')}),fl+' Fiche ▣ brings it back');
// after a change of universe the windows' buttons still answer (the engine drops listeners added during a system's run)
await p.click('#um-universes [data-universe="art"]');await p.waitForTimeout(4500);await p.goto(URL+'#'+fl);await p.waitForTimeout(4500);
const nx=await p.evaluate(()=>{const xs=[...document.querySelectorAll('.um-wx')].filter(x=>x.getClientRects().length);xs.forEach(x=>x.click());return xs.length});await p.waitForTimeout(700);
ok(nx>=1&&await p.evaluate(()=>[...document.querySelectorAll('.um-wx')].filter(x=>x.getClientRects().length).length===0),fl+' after a change of universe, every × still closes ('+nx+')');
await p.click('#um-reopen');await p.waitForTimeout(700);ok(await p.evaluate(()=>window.__umWin.closed().length===0),fl+' after a change of universe, ↺ Fenêtres still brings them back');
await p.click('#um-fiche-tg');await p.waitForTimeout(500);ok(await p.evaluate(()=>window.__umWin.closed().includes('um-fiche-win')),fl+' after a change of universe, Fiche ▣ still closes the fiche');
await p.click('#um-vue');await p.waitForTimeout(500);ok(await p.evaluate(()=>window.__umVue.on()),fl+' after a change of universe, ⛶ Vue pleine still answers');await p.click('#um-vue');
ok(errs.length===0,fl+' no page error '+errs.join(';'));
await ctx.close()}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
