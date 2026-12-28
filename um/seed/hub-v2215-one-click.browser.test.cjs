// Browser test, v22.15 (Claude, 28 Dec 2026). Éric, chat: one single click must never bring the top bar back nor put him out of an environment.
// v22.15b: the empty point is the middle of the widest gap, still empty 700 ms later (before: the first pixel found, on the edge of a moving object),
// and a scene with no empty background left (Focus) must give the bar back on a double click anywhere.
// Usage: node hub-v2215-one-click.browser.test.cjs URL   (URL = the /um/ page)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
for(const f of (process.argv[3]||'world,sp500,nhl,moma,sante-pays,travel-us,sports').split(',')){
 const c=await b.newContext({viewport:{width:1440,height:900}}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL+(URL.indexOf('?')<0?'?':'&')+'t='+Date.now()+'#'+f,{waitUntil:'domcontentloaded',timeout:90000});await p.waitForTimeout(8000);
 const st=()=>p.evaluate(()=>({sys:document.getElementById('sys').value,off:document.body.classList.contains('um-bar-off'),act:window.__umLastAct?__umLastAct.action:null}));
 const gap=()=>p.evaluate(()=>{const q=document.querySelector('#stage canvas').getBoundingClientRect(),S=20,W=Math.floor((q.width-24)/S),H=Math.floor((q.height-24)/S),D=[];let best=null;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=q.left+12+i*S,y=q.top+12+j*S,t=document.elementFromPoint(x,y),f=t&&t.tagName==='CANVAS'&&__umBgAt({clientX:x,clientY:y});
   const v=f?(i&&j?1+Math.min(D[(j-1)*W+i],D[j*W+i-1],D[(j-1)*W+i-1]):1):0;D[j*W+i]=v;if(v&&(!best||v>best[2]))best=[x-(v-1)*S/2,y-(v-1)*S/2,v]}return best});
 const free=e=>p.evaluate(e=>{const t=document.elementFromPoint(e[0],e[1]);return !!t&&t.tagName==='CANVAS'&&__umBgAt({clientX:e[0],clientY:e[1]})},e);
 const empty=async()=>{for(let k=0;k<4;k++){const e=await gap();if(!e)return null;await p.waitForTimeout(700);if(await free(e))return e}return null};
 /* v22.15b: the scene as it is when the FIRST click of a pair lands (objects move, the camera flies): the bar must come back exactly when that point is empty or the scene is crowded */
 await p.evaluate(()=>{addEventListener('pointerup',e=>{const c=e.target.tagName==='CANVAS';(window.__ups=window.__ups||[]).push({free:c&&__umBgAt(e),tight:c&&__umBar.crowded()})},{capture:true})});
 const pair=async(x,y)=>{await p.evaluate(()=>{window.__ups=[]});await p.mouse.dblclick(x,y,{delay:20});await p.waitForTimeout(1500);const u=await p.evaluate(()=>window.__ups[0]||{});return {...await st(),free:u.free,tight:u.tight,back:!!(u.free||u.tight)}};
 const hide=()=>p.evaluate(()=>{if(!document.body.classList.contains('um-bar-off'))document.getElementById('um-bar-x').click()}); /* a pinned card may cover the button */
 const home=(await st()).sys;await p.click('#um-bar-x');await p.waitForTimeout(800);ok((await st()).off,f+': the button hides the bar');
 let bad=0,n=0;for(const [u,v] of [[.05,.04],[.15,.04],[.25,.04],[.5,.3],[.35,.45],[.65,.6],[.05,.95],[.9,.1]]){
  const q=await p.evaluate(()=>{const r=document.querySelector('#stage canvas').getBoundingClientRect();return [r.left,r.top,r.width,r.height]});
  await p.mouse.click(q[0]+q[2]*u,q[1]+q[3]*v);await p.waitForTimeout(800);const s=await st();n++;if(!s.off||s.sys!==home)bad++}
 ok(!bad,f+': '+n+' single clicks over the scene: bar still hidden, still in '+home);
 let e=await empty();if(e){await p.evaluate(()=>{window.__umLastAct=null});await p.mouse.click(e[0],e[1]);await p.waitForTimeout(800);const s=await st();ok(s.off&&s.act==='focus',f+': one click on empty space reaches the engine, bar still hidden')
  e=await empty()||e;await p.mouse.move(e[0],e[1]);await p.mouse.down();await p.mouse.move(e[0]+60,e[1]+30,{steps:4});await p.mouse.up();await p.waitForTimeout(300);ok((await st()).off,f+': a drag does not bring it back');await p.waitForTimeout(5000); /* the camera comes to rest */
  e=await empty();if(e){await p.mouse.dblclick(e[0],e[1],{delay:20});await p.waitForTimeout(1500);const d=await st();ok(!d.off&&d.sys===home,f+': a double click on empty space brings the bar back and nothing else')
  await hide();await p.waitForTimeout(600);const g=await p.evaluate(()=>{for(const k of [1,2])for(const v of __umProbe().visible){if(v.kind!==k)continue;const a=__umRingAt(k,v.idx);if(!a)continue;const t=document.elementFromPoint(a.x,a.y);if(t&&t.tagName==='CANVAS'&&!__umBgAt({clientX:a.x,clientY:a.y}))return [a.x,a.y]}return null});
  if(g&&f!=='world'&&f!=='sports'){const s=await pair(g[0],g[1]);ok(s.off!==s.back,f+': a double click on an object '+(s.tight?'in a crowded scene brings the bar back':s.free?'(it moved away: empty space) brings the bar back':'leaves the bar hidden'))}}
 }else console.log('     '+f+': no empty point found');
 /* v22.15b: go close to objects until no empty background is left, then double-click in the middle of the scene */
 {await hide();await p.waitForTimeout(600);let tight=false;
  for(const [u,v] of [[.5,.3],[.35,.45],[.65,.6],[.45,.55],[.6,.4]]){const q=await p.evaluate(()=>{const r=document.querySelector('#stage canvas').getBoundingClientRect();return [r.left,r.top,r.width,r.height]});
   await p.mouse.click(q[0]+q[2]*u,q[1]+q[3]*v);await p.waitForTimeout(1500);if(!await p.evaluate(()=>__umBar.crowded()))continue;await p.waitForTimeout(2000);if(await p.evaluate(()=>__umBar.crowded())){tight=[q[0]+q[2]*.62,q[1]+q[3]*.55];break}}
  if(tight){ok((await st()).off,f+': close to an object, no empty space left, bar still hidden after single clicks');const d=await pair(tight[0],tight[1]);ok(d.off!==d.back&&d.sys===home,f+': there, one double click '+(d.back?'brings the bar back':'(space opened meanwhile) leaves the bar hidden')+', still in '+home)}
  else console.log('     '+f+': the scene kept its empty space')}
 if(await p.evaluate(()=>{const d=document.getElementById('um-rg-couches');if(d)d.open=true;const x=document.getElementById('hub-center');return !!(x&&x.dataset.up)})){await p.waitForTimeout(500);
  /* the list may lie under the fold on a small screen: the same event sequence a mouse produces, sent to the button */
  const hit=n=>p.evaluate(n=>{const h=document.getElementById('hub-center'),up=h.dataset.up,o=d=>({bubbles:true,cancelable:true,detail:d});
   for(let d=1;d<=n;d++)h.dispatchEvent(new MouseEvent('click',o(d)));if(n===2)h.dispatchEvent(new MouseEvent('dblclick',o(2)));return up},n);
  await hit(1);await p.waitForTimeout(1200);ok((await st()).sys===home,f+': one click on the environment name stays');
  const up=await hit(2);await p.waitForTimeout(2500);const s=(await st()).sys;ok(s===up,f+': two clicks on it go up to '+up+' ('+s+')')}
 ok(!errs.length,f+': no page error '+errs.join(' | '));await c.close()}
await b.close();console.log(fails?fails+' FAIL':'ALL PASS');process.exit(fails?1:0)})();
