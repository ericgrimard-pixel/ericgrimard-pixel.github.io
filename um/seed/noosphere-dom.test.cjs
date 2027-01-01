/* v22.21 — Noosphere door and page in a DOM (jsdom): node um/seed/noosphere-dom.test.cjs  (JSDOM_PATH=/path/to/jsdom if not installed) */
const fs=require('fs'),path=require('path');
const {JSDOM,VirtualConsole}=require(process.env.JSDOM_PATH||'jsdom');
const um=process.argv[2]||path.resolve(__dirname,'..'); let pass=0,fail=0; const ok=(c,m)=>{if(c)pass++;else{fail++;console.log('FAIL',m);}};
// 1. Hub bar: clicking Noosphère navigates to noosphere/, Voyage still calls switchSys
{
  const vc=new VirtualConsole(); const nav=[]; vc.on('jsdomError',e=>{ if(/navigation/i.test(e.message)) nav.push(e.message); });
  const html=fs.readFileSync(path.join(um,'index.html'),'utf8');
  const bar=html.match(/<nav id="um-universes"[\s\S]*?<\/nav>/)[0];
  const dom=new JSDOM(`<!doctype html><body>${bar}<p id="um-universe-gap" hidden></p><select id="sys"></select></body>`,{url:'https://example.org/um/',runScripts:'outside-only',virtualConsole:vc});
  const w=dom.window; let sw=[]; w.switchSys=k=>sw.push(k);
  w.eval(fs.readFileSync(path.join(um,'engine/universe-bar.js'),'utf8'));
  const btns=[...w.document.querySelectorAll('#um-universes [data-universe]')].map(b=>b.getAttribute('data-universe'));
  ok(JSON.stringify(btns)==JSON.stringify(['finance','art','sante','sport','travel','noosphere']),'bar order '+btns);
  w.document.querySelector('[data-universe="travel"]').click();
  ok(sw[0]==='travel-us','Voyage still opens travel-us');
  w.document.querySelector('[data-universe="noosphere"]').click();
  ok(nav.length===1,'without the Noosphere system loaded, Noosphère opens its page (jsdom reports the navigation) '+nav.length);
  ok(sw.length===1,'… and does not call switchSys');
  /* v22.22 (Éric, voix, 31 déc. 2026, 15 h 23) : with the system loaded, the door opens the 3D scene in the engine */
  w.LIB=[{id:'noosphere',data:{t:[{}]}}]; w.eval('var LIB=window.LIB;');
  w.document.querySelector('[data-universe="noosphere"]').click();
  ok(sw[1]==='noosphere','with the system loaded, Noosphère opens the scene (switchSys noosphere) '+sw[1]);
  ok(nav.length===1,'… and does not leave the Hub');
}
// 2. Placeholder page renders types and axes from framework.json
(async()=>{
  const page=fs.readFileSync(path.join(um,'noosphere/index.html'),'utf8');
  const dom=new JSDOM(page,{url:'https://example.org/um/noosphere/',runScripts:'dangerously',beforeParse(w){
    w.fetch=u=>Promise.resolve({ok:true,json:()=>Promise.resolve(JSON.parse(fs.readFileSync(path.join(um,'noosphere',u),'utf8')))});
  }});
  await new Promise(r=>setTimeout(r,300));
  const d=dom.window.document;
  ok(d.querySelectorAll('#types div').length===15,'15 type tiles');
  ok(d.querySelectorAll('#axes li').length===5,'5 axes listed');
  ok(/full days so far/.test(d.getElementById('live').textContent),'live input line'); console.log(d.getElementById('live').textContent);
  console.log(`${pass}/${pass+fail} DOM checks`); process.exit(fail?1:0);
})();
