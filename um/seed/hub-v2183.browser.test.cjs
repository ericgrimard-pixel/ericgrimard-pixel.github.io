// Browser test, v21.83 (Éric, voix, 15 déc. 2026, 14 h 01 – 14 h 08). Claude.
// Usage: node hub-v2183.browser.test.cjs URL [shots dir]   (URL = the /um/ page)
// Art: the object window shows the artwork itself, linked from the museum, as soon as the work is selected (the click that pins the card).
// (1) MoMA floor: a plain hover card carries no artwork window; the pinned card does (.uaw), with the image of the work and its own address
//     (https://www.moma.org/collection/works/<ObjectID>), or [INCOMPLET] where the dataset's column is empty.
// (1b) the card keeps 460 × 196 (Éric, 14 déc. 19 h 33); the artwork window and its bar sit whole in the left half, no scrolling needed.
// (2) ‹ › step through the Class 1's works, one at a time; the card keeps its size; the counter reads i / N.
// (3) Cleveland floor: the same, address https://clevelandart.org/art/<accession>, image openaccess-cdn.clevelandart.org.
// (4) No artwork window outside the museum floors (nhl, world); no page error.
// Images are answered locally (route) so the test runs offline; the addresses are checked as written, never fetched.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const URL=process.argv[2];if(!URL){console.error('usage: URL [shots]');process.exit(2)}
const D=process.argv[3]||'';if(D)require('fs').mkdirSync(D,{recursive:true});
const ctx=await b.newContext({viewport:{width:1440,height:900}});
// a small framed test picture stands for the museums' images (offline)
const PNG=Buffer.from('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','base64');
let asked=[];
await ctx.route(/^https:\/\/(www\.moma\.org\/media|openaccess-cdn\.clevelandart\.org)\//,r=>{asked.push(r.request().url());r.fulfill({status:200,contentType:'image/png',body:PNG})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const go=async fl=>{await p.goto(URL+'#'+fl,{waitUntil:'load'});await p.waitForTimeout(7500);await p.waitForFunction(f=>document.getElementById('sys')&&document.getElementById('sys').value===f,fl,{timeout:15000}).catch(()=>{})};
const shot=async n=>{if(!D)return;const bx=await p.evaluate(()=>{const r=document.getElementById('tip').getBoundingClientRect();return {x:Math.max(0,r.left-6),y:Math.max(0,r.top-6),width:r.width+12,height:r.height+12}});await p.screenshot({path:D.replace(/\/?$/,'/')+n,clip:bx})};
const state=()=>p.evaluate(()=>{const t=document.getElementById('tip'),u=t.querySelector('.uaw'),r=t.getBoundingClientRect();
  const a=u&&u.querySelector('a.uaw-a'),i=u&&u.querySelector('.uaw-f img');
  return {shown:t.style.display==='block',pinned:t.classList.contains('pinned'),uaw:!!u,key:u?u.dataset.uaw:'',n:u&&u.querySelector('.uaw-n')?u.querySelector('.uaw-n').textContent:'',
    href:a?a.getAttribute('href'):'',src:i?i.getAttribute('src'):'',ref:i?i.getAttribute('referrerpolicy'):'',inc:u?[...u.querySelectorAll('.uaw-i')].map(e=>e.textContent):[],
    cap:u&&u.querySelector('.uaw-c')?u.querySelector('.uaw-c').textContent:'',imgOk:i?(i.complete&&i.naturalWidth>0):false,w:Math.round(r.width),h:Math.round(r.height),
    name:(t.querySelector('.t')||{}).textContent||'',inView:r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1}});
const ready=()=>p.waitForFunction(()=>{const u=document.querySelector('#tip .uaw');return u&&!/^…$/.test((u.querySelector('.uaw-f')||{}).textContent||'')&&(!u.querySelector('img')||u.querySelector('img').complete)},null,{timeout:15000}).catch(()=>{});
async function museum(fl,re,reImg,idx){
  await go(fl);
  const h=await p.evaluate(i=>window.__umCard({kind:1,idx:i},false),idx);
  ok(!/class="uaw"/.test(h.html),fl+': a plain hover card has no artwork window (nothing loaded on hover)');
  await p.evaluate(i=>window.__umCard({kind:1,idx:i},true),idx);await ready();
  let s=await state();console.log('info',fl,JSON.stringify({name:s.name,key:s.key,n:s.n,href:s.href,src:s.src.slice(0,90),inc:s.inc,cap:s.cap.slice(0,60),w:s.w,h:s.h}));
  ok(s.pinned&&s.uaw,fl+': the selected (pinned) card shows the artwork window');
  ok(re.test(s.href),fl+': the artwork links to its own address '+s.href);
  ok(reImg.test(s.src)&&s.ref==='no-referrer',fl+': the image comes straight from the museum ('+s.src.slice(0,60)+'…)');
  ok(s.imgOk,fl+': the image is drawn in the window');
  ok(/^1 \/ \d+$/.test(s.n),fl+': counter '+s.n);ok(s.inView,fl+': the card stays inside the window');
  const fit=await p.evaluate(()=>{const L=document.querySelector('#tip .crk-l'),u=document.querySelector('#tip .uaw'),r=L.getBoundingClientRect(),q=u.getBoundingClientRect();return {top:L.scrollTop,inside:q.top>=r.top-1&&q.bottom<=r.bottom+1&&q.left>=r.left-1&&q.right<=r.right+1}});
  ok(s.w===460&&s.h===196,fl+': the card keeps its 460 × 196 size ('+s.w+' × '+s.h+')');
  ok(fit.inside&&fit.top===0,fl+': the artwork and its bar are whole inside the left half, without scrolling');
  await shot(fl+'-1.png');
  const N=+s.n.split('/')[1],h0=s.h,src0=s.src;
  if(N>1){await p.click('#tip [data-uaw-step="1"]');await ready();let s2=await state();
    ok(s2.n==='2 / '+N,fl+': › shows the next work ('+s2.n+')');ok(s2.pinned,fl+': the card stays selected while stepping');
    ok(Math.abs(s2.h-h0)<=1,fl+': the card keeps its size ('+h0+' → '+s2.h+')');ok(s2.href!==s.href,fl+': the next work has its own address');
    await p.click('#tip [data-uaw-step="-1"]');await p.click('#tip [data-uaw-step="-1"]');await ready();s2=await state();
    ok(s2.n===N+' / '+N,fl+': ‹ wraps to the last work ('+s2.n+')');await shot(fl+'-last.png')}
  await p.evaluate(()=>window.__umCardUnpin());
}
await museum('moma',/^https:\/\/www\.moma\.org\/collection\/works\/\d+$/,/^https:\/\/www\.moma\.org\/media\/[A-Za-z0-9_-]+\.jpg\?sha=[0-9a-f]+$/,0);
await museum('cleveland',/^https:\/\/clevelandart\.org\/art\/[^/]+$/,/^https:\/\/openaccess-cdn\.clevelandart\.org\/[^/]+\/[^/]+_web\.jpg$/,0);
for(const fl of ['nhl','world']){await go(fl);await p.evaluate(()=>window.__umCard({kind:1,idx:0},true));await p.waitForTimeout(300);const s=await state();
  ok(s.pinned&&!s.uaw,fl+': no artwork window outside the museum floors');await p.evaluate(()=>window.__umCardUnpin())}
ok(asked.length>0,'images asked from the museums only on selection ('+asked.length+')');
ok(errs.length===0,'no page error'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
