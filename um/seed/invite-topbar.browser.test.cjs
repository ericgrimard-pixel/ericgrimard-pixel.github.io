// Browser test, v22.19 — Éric, voice, 29 Dec 2026, 22 h 01 (Toronto):
// Black Box Buster and ✉ Invitation leave the Hub's top bar and live on the top line of The Offices (plural);
// one volume, the one underneath: the second ghost slider, Mémoire, Lancer and its weight are erased; a selection takes the volume; « Horloge » leaves the bar for C (comparative) in every attribute window.
// Usage: node invite-topbar.browser.test.cjs HUB_URL   (…/um/)
const {chromium}=require('playwright');
const URL=process.argv[2],SHOT=process.argv[3];if(!URL){console.error('usage: URL');process.exit(2)}
(async()=>{
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
  for(const [sys,w,h] of process.env.ONE?[['ndx100',1600,900],['nhl',1600,900]]:[['ndx100',1600,900],['sp500',1280,800],['nhl',1600,900],['moma',1600,900],['travel-us-fares',1500,950],['world',1600,900],['ndx100',390,844]]){
    const n=sys+' '+w,p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
    await p.goto(URL+'#'+sys,{waitUntil:'load',timeout:120000});
    await p.waitForFunction(()=>window.__umGMode&&document.getElementById('um-office-btn'),null,{timeout:90000});await p.waitForTimeout(5000);
    const r=await p.evaluate(()=>{const q=id=>{const e=document.getElementById(id);if(!e)return null;const x=e.getBoundingClientRect();return {t:x.top,b:x.bottom,l:x.left,r:x.right,w:x.width}};
      const o=document.getElementById('um-office-btn');
      return {bar:q('um-universes'),off:q('um-office-btn'),txt:o.textContent,href:o.getAttribute('href'),n:document.querySelectorAll('#um-office-btn').length,
        inv:!!document.getElementById('um-invite-left'),bbb:!!document.getElementById('um-bbb-invite'),clk:!!document.getElementById('gwBox'),
        gone:['gCountBox','gtauBox','thrBox','thrW','gclk','um-g1','um-g2','um-g4'].filter(i=>document.getElementById(i)),ranges:[...document.querySelectorAll('header input[type=range]')].map(e=>e.id).join(','),hdr:Math.round(document.querySelector('header').getBoundingClientRect().height)}});
    ok(!r.inv&&!r.bbb,n+' Black Box Buster and Invitation are not on the Hub bar');
    ok(r.txt==='The Offices'&&r.href==='/um/offices/'&&r.n===1&&r.off.w>0,n+' The Offices (plural) is on the bar');
    ok(!r.clk,n+' Horloge is not in the top bar');
    ok(!r.gone.length&&r.ranges==='scrub,vol',n+' Mémoire, Lancer, weight and second ghost slider erased; one volume ('+r.ranges+'), header '+r.hdr+' px');
    for(const kind of [1,2]){ /* a selection takes the one volume: up and down, its ghosts with it, nothing else moves; released, all comes back */
      const pick=await p.evaluate(kind=>{const v=__umProbe().visible.filter(x=>x.kind===kind).map(x=>x.idx);if(v.length<2)return null;__umSelect({kind,idx:v[0]});return v},kind);
      if(!pick)continue;await p.waitForTimeout(700);
      const z=await p.evaluate(([kind,v])=>{const sc=()=>[__umObjScale(kind,v[0]),(v.slice(1).map(i=>[i,__umObjScale(kind,i)]).find(x=>!__umInSel(kind,x[0]))||[0,0])[1]];
        const pr=[...document.querySelectorAll('#volSel [data-vt][aria-pressed=true]')].map(b=>b.dataset.vt).join(),b=document.querySelector('#volSel [data-vt=sel]'),a=sc();
        volPlus.click();volPlus.click();const u=sc(),s=__umSelObs();volMinus.click();volMinus.click();volMinus.click();const d=sc();return {pr,shown:!b.hidden,a,u,d,s:[s.vol,s.ghost],all:__umVol.all}},[kind,pick]);
      ok(z.pr==='sel'&&z.shown&&z.u[0]>z.a[0]*1.5&&z.d[0]<z.a[0]&&z.u[1]===z.a[1]&&z.s[0]===z.s[1]&&z.all===1,n+' a selected Class '+kind+' takes the volume '+JSON.stringify(z));
      const rel=await p.evaluate(kind=>{__umPickList().filter(x=>x.kind===1||x.kind===2).forEach(x=>__umSetPick({kind:x.kind,idx:x.idx},false));return true},kind);await p.waitForTimeout(600);
      const e=await p.evaluate(([kind,i])=>({pr:[...document.querySelectorAll('#volSel [data-vt][aria-pressed=true]')].map(b=>b.dataset.vt).join(),s:__umObjScale(kind,i),h:document.querySelector('#volSel [data-vt=sel]').hidden}),[kind,pick[0]]);
      ok(rel&&e.pr==='all'&&e.h&&Math.abs(e.s-z.a[0])<1e-3,n+' released (Class '+kind+'): the volume returns to Tout '+JSON.stringify(e));
    }
    const c=await p.evaluate(()=>{const out=[];for(let k=0;k<10;k++){__umGMode('D');document.querySelector('#rack .tile[data-k="'+k+'"]').click();if(!document.querySelector('.app').classList.contains('gOpen'))document.querySelector('#rack .tile[data-k="'+k+'"]').click();__umGMode('C');
      const s=document.getElementById('gCmp');out.push({k,n:s?s.options.length:0,g:s?[...s.querySelectorAll('optgroup[label="Horloge"] option')].map(o=>o.value):[],v:s&&s.value,st:__umCmp().stats.slice(0,160)})}return out});
    ok(!await p.$('#um-varbar [data-agg="4"]')&&await p.$$eval('#um-varbar input[type=checkbox]',e=>e.length)===2,n+' Variations: Class 1 and Class 2 only, the four end checkboxes are gone');
    const want={ndx100:5,sp500:2,world:2}[sys]||0;
    ok(c.every(x=>x.n>1&&x.g.length===want),n+' C in all ten attribute windows, '+want+' clock columns + the file\'s own list');
    if(want)ok(c.every(x=>x.v==='clk:vol'&&/n \d+/.test(x.st)),n+' preset: volume du jour, compared');
    if(sys==='ndx100'&&w>1000){const z=[];for(const v of ['clk:tv','clk:aret','clk:vol20','clk:sess','clk:vol','dd']){await p.selectOption('#gCmp',v);z.push(await p.evaluate(()=>[__umCmp().id,window.__umGclk,__umCmp().stats.replace(/<[^>]+>/g,'')]))}
      console.log(z.map(x=>x.join(' | ')).join('\n'));ok(z.slice(0,5).every(x=>x[0]==='clk:'+x[1])&&z[5][0]==='dd'&&z[5][1]==='vol',n+' each column compares and sets the ghost spacing; another analysis does not')}
    {await p.selectOption('#um-lang-select','en');await p.waitForTimeout(500);const en=await p.evaluate(()=>[...document.querySelectorAll('header button,header b,#left #gCmp option,#rack .tn')].map(e=>e.textContent.trim()).join('|'));
      ok(/Class 1/.test(en)&&!/Fantôme|Classe|Libre|Attributs|Forme|séances|Masquer|Portes/.test(en),n+' English shows when asked');
      if(SHOT)await p.screenshot({path:SHOT+'/en-'+sys+'-'+w+'.png'});
      await p.selectOption('#um-lang-select','fr');await p.waitForTimeout(400);ok(await p.evaluate(()=>document.getElementById('mFree').textContent==='Libre'&&document.querySelector('#rack .tile[data-k="3"] .tn').textContent==='Forme'),n+' and French comes back')}
    if(SHOT)await p.screenshot({path:SHOT+'/hub-'+sys+'-'+w+'.png'});
    ok(!errs.length,n+' no page error '+errs.join(';'));await p.close();
  }
  for(const [w,h] of [[1500,900],[390,844]]){
    const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));
    await p.goto(URL+'offices/',{waitUntil:'load'});await p.waitForTimeout(4000);
    const r=await p.evaluate(()=>{const q=[...document.querySelectorAll('.escape-pill')].map(e=>{const x=e.getBoundingClientRect();return {id:e.id,href:new window.URL(e.href).pathname,t:x.top,b:x.bottom,l:x.left,r:x.right}});return {q,top:document.getElementById('officesMerge').getBoundingClientRect().top,vw:innerWidth}});
    ok(r.q.some(x=>x.id==='of-bbb'&&/door\/bbb\/$/.test(x.href))&&r.q.some(x=>x.id==='of-invite'&&/invite-email-v2\/$/.test(x.href)),'offices '+w+' both buttons are there');
    ok(r.q.every(x=>x.l>=0&&x.r<=r.vw&&x.b<=r.top),'offices '+w+' the top line is on screen and covers nothing');
    if(w>1000)ok(new Set(r.q.map(x=>Math.round(x.t))).size===1,'offices one line');
    for(const id of ['of-bbb','of-invite']){const [q]=await Promise.all([p.waitForEvent('popup'),p.click('#'+id)]);await q.waitForLoadState();ok((await q.title()).length>0&&!/404/.test(await q.title()),'offices '+w+' '+id+' opens: '+await q.title());await q.close()}
    if(SHOT)await p.screenshot({path:SHOT+'/offices-'+w+'.png'});
    ok(!errs.length,'offices '+w+' no page error '+errs.join(';'));await p.close();
  }
  await b.close();if(fails){console.log(fails+' failed');process.exit(1)}console.log('ALL OK');
})();
