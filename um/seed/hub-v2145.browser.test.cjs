// Browser test, v21.45 — ⛶ Vue pleine minimale in every universe: the scene fills the screen; over it only the Volume row,
// the Variations panel and the ⛶ button; they still act; the second press gives back the header as it was. Selection 30 % more
// visible in every universe (rest at 1 ÷ 1.3). Claude, 6 Dec 2026. Usage: node hub-v2145.browser.test.cjs URL   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
// every visible control of the header that a person could push or read (buttons, inputs, selects, labelled spans)
const visibleHeader=p=>p.evaluate(()=>[...document.querySelectorAll('header button, header input, header select')].filter(e=>{
  if(!e.getClientRects().length)return false;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return false;
  const r=e.getBoundingClientRect();return r.width>2&&r.height>2}).map(e=>{const k=e.closest('#volSel,#um-varbar,.vol,#um-vue');return (k&&(k.id||(k.querySelector('#volSel')?'vol':k.className)))||(e.id||e.tagName+':'+(e.textContent||'').trim().slice(0,16))}));
const KEPT=new Set(['vol','volSel','um-varbar','um-vue']);
for(const uni of ['finance','art','sante','sport','travel']){
const ctx=await b.newContext({viewport:{width:1500,height:950}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL,{waitUntil:'load'});await p.waitForTimeout(2500);
await p.click('#um-universes [data-universe="'+uni+'"]');await p.waitForTimeout(7000);
const sys=await p.evaluate(()=>{const s=document.getElementById('sys');return s&&s.value});
ok(!!sys&&await p.isVisible('#um-vue'),uni+' system on screen ('+sys+'), ⛶ present');
const h0=await visibleHeader(p);
await p.click('#um-vue');await p.waitForTimeout(1000);
const st=await p.evaluate(()=>{const r=document.getElementById('stage').getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height,W:innerWidth,H:innerHeight}});
ok(st.x<=1&&st.y<=1&&st.w>=st.W-1&&st.h>=st.H-1,uni+' Vue pleine: the scene fills the screen ('+[st.x,st.y,st.w,st.h].map(Math.round).join(',')+' / '+st.W+'×'+st.H+')');
const h1=await visibleHeader(p);const extra=[...new Set(h1.filter(k=>!KEPT.has(k)))];
ok(extra.length===0,uni+' only Volume, Variations and ⛶ over the scene'+(extra.length?' (also: '+extra.join(', ')+')':''));
ok(h1.includes('vol')&&h1.includes('um-varbar')&&h1.includes('um-vue'),uni+' Volume, Variations and ⛶ are there');
ok(await p.evaluate(()=>!!document.querySelector('#left')&&!document.querySelector('#left').getClientRects().length||getComputedStyle(document.querySelector('#left')).display==='none'||document.querySelector('.app').classList.contains('noL')),uni+' side panels away');
// the kept controls still act
const v0=await p.evaluate(()=>+document.getElementById('volNum').value);await p.click('#volPlus');await p.waitForTimeout(300);
const v1=await p.evaluate(()=>+document.getElementById('volNum').value);ok(v1!==v0,uni+' Volume + acts in Vue pleine ('+v0+' → '+v1+')');
const stOf=()=>p.evaluate(()=>[...document.querySelectorAll('#um-varbar input[type=checkbox]')].map(c=>(c.checked?1:0)+(c.indeterminate?2:0)).join(''));
const sv0=await stOf();await p.locator('#um-varbar label').first().click();await p.waitForTimeout(400);const sv1=await stOf();
ok(sv0!==sv1,uni+' a Variations box acts in Vue pleine ('+sv0+' → '+sv1+')');
// the scene can be clicked under the layer (a point low in the screen)
const hit=await p.evaluate(()=>{const e=document.elementFromPoint(innerWidth/2,innerHeight*0.8);return e&&!!e.closest('#stage')});
ok(hit,uni+' the scene answers the mouse under the layer');
// second press: the header is back as it was
await p.click('#um-vue');await p.waitForTimeout(1000);const h2=await visibleHeader(p);
ok(h2.length===h0.length&&h0.every((k,i)=>h2[i]===k),uni+' second press gives back the header ('+h0.length+' → '+h2.length+')');
await p.click('#volMinus');
// selection 30 % more visible: pick the first Class 2 (or Class 1) on screen; the shown objects outside it never fall under 1 ÷ 1.3
const lo=await p.evaluate(async()=>{const pr=window.__umProbe();const v=(pr.visible||[]).filter(x=>x.kind===2).concat((pr.visible||[]).filter(x=>x.kind===1));if(!v.length||!window.__umSetPick)return null;
 window.__umSetPick({kind:v[0].kind,idx:v[0].idx},true);await new Promise(r=>setTimeout(r,2000));
 const ds=[];for(let k of [1,2])for(let i=0;i<6000;i++){const d=window.__umDimOf(k,i);if(!d)break;if(d.shown)ds.push(d.dim)}
 window.__umSetPick({kind:v[0].kind,idx:v[0].idx},false);return ds.length?Math.min(...ds):null});
// v21.63.4 (Éric, voice, 12 Dec 2026, 14 h 12): a selection lights its related objects at 100 % and puts the rest at the MINIMUM
// (the OUT volume, default 0.06), replacing the 1 ÷ 1.3 rest of v21.45 for the click highlight.
if(lo!==null&&lo<0.99){const vo=await p.evaluate(()=>window.__umHL?window.__umHL().vout:null);ok(vo!=null&&Math.abs(lo-vo)<0.005,uni+' after a selection, the rest stands at the minimum, the OUT volume ('+lo.toFixed(4)+' = '+vo+'; 1 ÷ 1.3 from v21.45 to v21.63.3)')}
else console.log('note '+uni+' nothing dimmed after a pick ('+lo+')');
ok(errs.length===0,uni+' no page error '+errs.join(';'));
await ctx.close()}
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
