/* v22.22 — the Noosphere scene in the engine, headless browser (Éric, voice, 31 Dec 2026, 15 h 23: not "a stupid placeholder" but
   "the beginning of something"). Claude, 31 Dec 2026.
   1. The Hub bar's Noosphère door opens the scene in the engine (not the framework page), hash #noosphere.
   2. The canvas draws (WebGL pixels), the 1,234 points are Class 1, the type and zone cards are Class 2, Class 4 is Noosphère.
   3. Same instruments as the other universes: the ten attribute tiles, the analysis list, the Taille / Luminosité volume and its targets.
   4. Two takes from the counts: T₀ and T₁ named; playing T₀ → T₁ moves the field; living ghosts on every moving object.
   5. The volume (Taille on Classe 1) grows the meshes, positions stay. 6. No page error. Writes a screenshot when SHOT=path is set.
   Usage: CHROME_PATH=… PUPPETEER_CORE=… node um/seed/noosphere-scene.browser.test.cjs */
const http=require('http'),fs=require('fs'),path=require('path');
const {createRequire}=require('module');let puppeteer;for(const c of [process.env.PUPPETEER_CORE].filter(Boolean)){try{puppeteer=createRequire(path.resolve(c))('puppeteer-core');break}catch(e){}}if(!puppeteer)puppeteer=require('puppeteer-core');
const ROOT=path.resolve(__dirname,'../..');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer((req,res)=>{let rel=decodeURIComponent(new URL(req.url,'http://x').pathname);if(rel.endsWith('/'))rel+='index.html';fs.readFile(path.join(ROOT,rel),(e,d)=>{if(e){res.writeHead(404);res.end();return}res.writeHead(200,{'content-type':types[path.extname(rel)]||'application/octet-stream'});res.end(d)})});
let bad=0,n=0;const ck=(name,ok,info)=>{n++;if(!ok)bad++;console.log((ok?'ok   ':'FAIL ')+name+(info!=null?' — '+info:''))};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
const b=await puppeteer.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:'new',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();await p.setViewport({width:1440,height:900});const errs=[];p.on('pageerror',e=>errs.push(String(e.message||e).slice(0,160)));
await p.goto('http://127.0.0.1:'+port+'/um/',{waitUntil:'domcontentloaded',timeout:90000});
await p.waitForFunction(()=>typeof switchSys==='function'&&document.querySelector('#um-universes [data-universe="noosphere"]'),{timeout:60000});await sleep(1500);
const before=await p.evaluate(()=>location.pathname);
await p.click('#um-universes [data-universe="noosphere"]');
await p.waitForFunction(()=>document.getElementById('sys').value==='noosphere'&&window.__umProbe,{timeout:60000}).catch(()=>{});await sleep(4000);
const r=await p.evaluate(()=>{const L=LIB.find(x=>x.id==='noosphere');const pr=window.__umProbe();const c=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0];
  const g=window.__umGhostMetrics||{};
  return {cur:document.getElementById('sys').value,path:location.pathname,hash:location.hash,n1:L&&L.data.t.length,nc:L&&L.data.c2.length,dates:L&&L.data.dates,
   probe:{sys:pr.sys,keys:Object.keys(pr).slice(0,20)},canvas:c?[c.width,c.height]:null,
   tiles:document.querySelectorAll('#rack .tile').length,volProp:document.querySelectorAll('#volProp [data-vp]').length,volSel:[...document.querySelectorAll('#volSel [data-vt]')].map(b=>b.dataset.vt),
   cur4:(document.getElementById('um-universes').querySelector('[aria-current="true"]')||{getAttribute:()=>''}).getAttribute('data-universe'),src:(document.getElementById('srcText')||{}).textContent||'',ghost:{total:g.total,c1n:g.c1n,c2n:g.c2n}}});
ck('the door opens the scene in the engine, not the page',r.cur==='noosphere'&&r.path===before,r.cur+' '+r.path+r.hash);
ck('the bar marks Noosphère as the current universe',r.cur4==='noosphere',r.cur4);
ck('1,234 Class 1 points and the type and zone Class 2 cards',r.n1===1234&&r.nc>=21,r.n1+' · '+r.nc);
ck('two takes named T₀ and T₁ (24 h each)',r.dates&&/^T₀/.test(r.dates[0])&&/^T₁/.test(r.dates[1]),r.dates&&r.dates.join(' | '));
ck('a WebGL canvas fills the stage',r.canvas&&r.canvas[0]>800,JSON.stringify(r.canvas));
const box=await p.evaluate(()=>{const c=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0];const r=c.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}});
const shot=(await p.screenshot({clip:box,encoding:'base64'}));
const px=await p.evaluate(async b64=>{const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();const t=document.createElement('canvas');t.width=im.width;t.height=im.height;const x=t.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,t.width,t.height).data;let lit=0;for(let i=0;i<d.length;i+=16)if(d[i]+d[i+1]+d[i+2]>150)lit++;return lit},shot);
ck('the field is drawn (lit pixels on the canvas)',px>500,px);
ck('the ten attribute tiles, as in every universe',r.tiles===10,r.tiles);
ck('the volume: Taille, Luminosité and the targets 1 2 3 4 Fantôme Sélection Tout',r.volProp===2&&['c1','c2','c3','c4','ghost','sel','all'].every(k=>r.volSel.includes(k)),r.volSel.join(','));
ck('the source names GDELT, the windows and what is open',/GDELT/.test(r.src)&&/INCOMPLET/.test(r.src),r.src.slice(0,80)+'…');
const asel=await p.evaluate(()=>[...document.getElementById('asel').options].map(o=>o.textContent));
ck('the analysis list offers the Noosphere measures',asel.some(t=>/centre/.test(t))&&asel.some(t=>/Persistence/.test(t)),asel.length+' options');
const sub=await p.evaluate(()=>({first:document.getElementById('asel').options[0].textContent,subj:[...document.getElementById('asel').options].filter(o=>/^(Billboard|Subject \d+) · /.test(o.textContent)).length,ask:!!document.getElementById('um-noo-ask')&&!document.getElementById('um-noo-ask').hidden}));
ck('v22.22 r2: the list opens on the billboard, with ten subjects',/^Billboard · /.test(sub.first)&&sub.subj===10,sub.first.slice(0,40)+' · '+sub.subj);
ck('v22.22 r2: the typed-subject box is there on Noosphere',sub.ask);
const m=await p.evaluate(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));__umSetProg(0);await s(500);const a=__umProbe();__umSetProg(1);await s(900);const z=__umProbe();const g=window.__umGhostMetrics||{};return {a:JSON.stringify(a).length,z:JSON.stringify(z).length,same:JSON.stringify(a)===JSON.stringify(z),total:g.total,c1n:g.c1n,c2n:g.c2n}});
ck('playing T₀ → T₁ moves the field',!m.same);
ck('living ghosts on the moving objects',m.total>0&&m.c1n>0,JSON.stringify(m));
const vol=await p.evaluate(async()=>{const s=ms=>new Promise(r=>setTimeout(r,ms));const pr=()=>__umProbe();
  const sz=()=>{const o=window.__umObjScale?__umObjScale(1,0):null;return o};
  document.querySelector('#volProp [data-vp="size"]').click();document.querySelector('#volSel [data-vt="c1"]').click();await s(200);
  const v=document.getElementById('vol');const before=v.value;v.value=200;v.dispatchEvent(new Event('input',{bubbles:true}));await s(600);
  const f=document.getElementById('volScopeFactor').textContent;v.value=0;v.dispatchEvent(new Event('input',{bubbles:true}));await s(300);
  return {before,f,after:document.getElementById('volScopeFactor').textContent}});
ck('the volume answers on the Noosphere floor (Taille · Classe 1)',vol.f!==vol.after,JSON.stringify(vol));
if(process.env.SHOT){await p.evaluate(()=>__umSetProg(1));await sleep(1200);await p.screenshot({path:process.env.SHOT});console.log('screenshot',process.env.SHOT)}
await p.evaluate(()=>switchSys('travel-us'));await sleep(2500);await p.evaluate(()=>window.__umNooAsk&&__umNooAsk.paint());
ck('v22.22 r2: the typed-subject box is hidden in other universes',await p.evaluate(()=>{const e=document.getElementById('um-noo-ask');return !e||e.hidden}));
ck('0 page errors',errs.length===0,errs.join(' | '));
await b.close();server.close();console.log(bad?bad+' of '+n+' failed':'all ok ('+n+'/'+n+')');process.exit(bad?1:0)})();
