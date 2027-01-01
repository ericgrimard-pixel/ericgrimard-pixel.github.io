/* v22.22 — Finance daily series and the C column's time frame (Éric, voice, 31 Dec 2026, 15 h 07 – 15 h 08). Node only (no browser).
   1. Loader (engine/fin-daily.js): a floor listed in the manifest loads its A file in place of its two takes (same LIB object, same
      silo / zone / currency), its C file goes to UM_CFRAMES (never into the menus), the floor opens once loaded; the older to_hub.py
      format (window.LIB) is read too; a floor whose file does not load keeps its two takes; an unlisted floor opens at once.
   2. Ten analyses: with a daily series the engine's own line loop (lifted from engine.js) fills all 10 base lines at T₁ (two takes: 4).
   3. C frames (lifted from engine.js): no frame = A's window; a custom frame equal to A's window gives exactly the engine's own values;
      prior week / month / quarter roll both dates back together; a year earlier moves each date one calendar year back (session on or
      before); out-of-range frames are refused; without the C file only the A year is offered.
   4. C draws each object on the cycloidal half-arch from T₀′ to T₁′ (CY), at the pace of A's play.
   5. v22.22b: a Finance floor with two takes whose titles sit in daily floors (sub-floors, S&P 500 deux séances, sectors…) borrows
      their daily series by symbol, on a shared calendar; under half of its titles found, or the Finance top level: unchanged.
   Fixture: synthetic series made here (never shipped). Usage: node um/seed/fin-daily.test.cjs */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ENG=fs.readFileSync(path.join(__dirname,'../engine/engine.js'),'utf8');
const LOADER=fs.readFileSync(path.join(__dirname,'../engine/fin-daily.js'),'utf8');
let bad=0,n=0;const ck=(name,ok,info)=>{n++;if(!ok)bad++;console.log((ok?'ok   ':'FAIL ')+name+(info!=null?' — '+info:''))};
/* ---- fixture: business days 2025-01-02 → 2026-12-31, 6 titles, seeded walk ---- */
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const days=[];for(let d=new Date(Date.UTC(2025,0,2));d<=new Date(Date.UTC(2026,11,31));d=new Date(d.getTime()+864e5)){const w=d.getUTCDay();if(w>0&&w<6)days.push(d.toISOString().slice(0,10))}
const A0=days.indexOf('2026-01-02'),dA=days.slice(A0),dC=days.slice(0,A0);
const SYMS=['AAA','BBB','CCC','DDD','EEE','FFF'];
const full=SYMS.map((s,q)=>{let p=50+10*q;const c=[],v=[];for(let k=0;k<days.length;k++){p*=Math.exp((rnd()-.5)*.04);c.push(+p.toFixed(4));v.push(Math.round(1e6*(1+rnd())))}return {s,c,v}});
const mk=(dates,off,startShift)=>({dates,t:full.map((t,q)=>{const o=q===5?startShift:0;return {s:t.s,sec:'Utilities',ind:'x',cty:'Testland',o,c:t.c.slice(off+o,off+dates.length),v:t.v.slice(off+o,off+dates.length)}})});
const FILEA={id:'tst',name:'Test 2026 · année',source:'synthetic',gap:'',data:mk(dA,A0,0)};
const FILEC={id:'tst-c2025',name:'Test 2025',source:'synthetic',gap:'',data:mk(dC,0,30)}; /* FFF lists 30 sessions late in 2025 */
const TWOTAKE={id:'tst',name:'Test · deux séances',silo:'Finance · Test',zone:'Test',cur:'TST',market:true,source:'two',gap:'',data:{dates:['2026-01-02','2026-11-04'],t:full.map(t=>({s:t.s,o:0,c:[t.c[A0],t.c[days.indexOf('2026-11-04')]],v:[1,1]}))}};
/* ---- 1. loader ---- */
async function loaderRun(opts){
  const scripts=[];const head={appendChild(el){if(el.src!==undefined&&el.tagName==='SCRIPT'){scripts.push(el.src);setTimeout(()=>{const f=el.src.split('?')[0].split('/').pop();
      if(opts.fail&&opts.fail.includes(f)){el.onerror&&el.onerror();return}
      const body=opts.files[f];if(body){vm.runInContext(body,ctx);el.onload&&el.onload()}else el.onerror&&el.onerror()},5)}}};
  const doc={head,body:{classList:{add(){},remove(){}}},createElement:t=>({tagName:t.toUpperCase(),textContent:'',src:undefined})};
  const LIB=[JSON.parse(JSON.stringify(TWOTAKE)),{id:'other',data:{dates:['a','b'],t:[]}}];const calls=[];
  const ctx={window:{},document:doc,LIB,setTimeout,Promise,Array,JSON,encodeURIComponent,Error,CURSYS:opts.cur||'world'};ctx.window=ctx;
  ctx.switchSys=function(id){calls.push([id,LIB.find(x=>x.id===id).data.dates.length])};
  ctx.UM_FIN_DAILY_FILES=opts.manifest;vm.createContext(ctx);vm.runInContext(LOADER,ctx);
  return {ctx,LIB,calls,scripts};
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const fileA='(window.UM_FIN_DAILY = window.UM_FIN_DAILY || []).push('+JSON.stringify(FILEA)+');';
  const fileC='(window.UM_FIN_DAILY = window.UM_FIN_DAILY || []).push('+JSON.stringify(FILEC)+');';
  const man={tst:{a:'lib-tst-year.js',c:'lib-tst-c2025.js',v:'22.22-test'}};
  {const r=await loaderRun({manifest:man,files:{'lib-tst-year.js':fileA,'lib-tst-c2025.js':fileC}});
   const hostBefore=r.LIB[0];r.ctx.switchSys('tst');ck('loader: nothing opens before the files are in',r.calls.length===0);
   await wait(60);const h=r.LIB.find(x=>x.id==='tst');
   ck('loader: A file in place of the two takes, same LIB object',h===hostBefore&&h.data.dates.length===dA.length&&h.daily===true,h.data.dates.length+' sessions');
   ck('loader: silo, zone, currency kept',h.silo==='Finance · Test'&&h.zone==='Test'&&h.cur==='TST'&&h.market===true);
   ck('loader: two takes kept at hand',h.twoTake&&h.twoTake.data.dates.length===2);
   ck('loader: C file in UM_CFRAMES, not in LIB (menus)',!!r.ctx.UM_CFRAMES.tst&&!r.LIB.some(x=>x.id==='tst-c2025'));
   ck('loader: the floor opens once loaded, with the daily series',r.calls.length===1&&r.calls[0][0]==='tst'&&r.calls[0][1]===dA.length,JSON.stringify(r.calls));
   ck('loader: both files asked once, with the manifest version',r.scripts.length===2&&r.scripts.every(s=>/fin-daily\/lib-tst-(year|c2025)\.js\?v=22\.22-test$/.test(s)),r.scripts.join(' '));
   r.ctx.switchSys('tst');ck('loader: second entry opens at once, no reload',r.calls.length===2&&r.scripts.length===2);
   r.ctx.switchSys('other');ck('loader: unlisted floor opens at once',r.calls.length===3&&r.calls[2][0]==='other');}
  {const old='window.LIB = window.LIB || [];\nwindow.LIB.push('+JSON.stringify(FILEA)+');';
   const r=await loaderRun({manifest:man,files:{'lib-tst-year.js':old,'lib-tst-c2025.js':fileC}});r.ctx.switchSys('tst');await wait(60);
   ck('loader: older to_hub.py format (window.LIB) read too',r.LIB.find(x=>x.id==='tst').data.dates.length===dA.length&&r.LIB.length===2);}
  {const comb={id:'tst-daily',name:'Test 2025→',source:'syn',data:{dates:days,t:full.map((t,q)=>({s:t.s,o:q===5?10:0,c:t.c.slice(q===5?10:0).map((x,k)=>k===3?null:x),v:t.v.slice(q===5?10:0)}))}};
   const body='window.LIB = window.LIB || [];\nwindow.LIB.push('+JSON.stringify(comb)+');';
   const r=await loaderRun({manifest:{tst:{d:'lib-tst-daily-2025.js',v:'x'}},files:{'lib-tst-daily-2025.js':body}});r.ctx.switchSys('tst');await wait(60);
   const h=r.LIB[0],C=r.ctx.UM_CFRAMES.tst,t0=h.data.t[0];
   const Y0=days.findIndex(d=>d>='2026-01-01');
   ck('loader: combined 2025→ file cut in A (this year) and C (the year before)',h.data.dates[0]===days[Y0]&&h.data.dates.length===days.length-Y0&&C&&C.data.dates.length===Y0&&C.data.dates[0]==='2025-01-02',h.data.dates[0]+' / '+C.data.dates.at(-1));
   ck('loader: combined file, a null session keeps the previous close with volume 0',C.data.t[0].c[3]===C.data.t[0].c[2]&&C.data.t[0].v[3]===0);
   ck('loader: combined file, a title listed late keeps its own first session',C.data.t[5].o===10&&h.data.t[5].o===0);
   ck('loader: combined file, A values are the file\'s values',t0.c[0]===full[0].c[Y0]&&t0.c.length===days.length-Y0);
   const r2=await loaderRun({manifest:{tst:{d:'lib-tst-daily-2025.js',v:'x',cOnly:true}},files:{'lib-tst-daily-2025.js':body}});r2.ctx.switchSys('tst');await wait(60);
   ck('loader: cOnly, a floor whose own series is older takes the longer A of the file, and C (1 Jan 2027)',r2.LIB[0].data.dates.at(-1)===days.at(-1)&&!!r2.ctx.UM_CFRAMES.tst,r2.LIB[0].data.dates.at(-1));}
  {const r=await loaderRun({manifest:man,files:{},fail:['lib-tst-year.js','lib-tst-c2025.js']});r.ctx.switchSys('tst');await wait(60);
   ck('loader: a file that does not load leaves the two takes, the floor still opens',r.LIB[0].data.dates.length===2&&r.calls.length===1&&r.calls[0][1]===2);}
  {const r=await loaderRun({manifest:man,files:{'lib-tst-year.js':fileA,'lib-tst-c2025.js':fileC},cur:'tst'});await wait(60);
   ck('loader: a floor opened by the address before the loader ran is reopened with its daily series',r.LIB[0].data.dates.length===dA.length);}
  /* ---- 1b. borrowing by symbol (v22.22b, Éric, voice, 1 Jan 2027, 3 h 28) ---- */
  {const comb={id:'tst-daily',name:'Test 2025→',source:'syn',data:{dates:days,t:full.map(t=>({s:t.s,o:0,c:t.c.slice(),v:t.v.slice()}))}};
   const body='(window.UM_FIN_DAILY=window.UM_FIN_DAILY||[]).push('+JSON.stringify(comb)+');';
   const mk2=(id,syms,silo)=>({id,name:id+' · deux séances',silo:silo||'Finance · Test',data:{dates:['2026-01-02','2026-11-04'],t:syms.map(s=>({s,sec:'Sx',ind:'Ix',cty:'Testland',o:0,c:[1,2],v:[1,1]}))}});
   const r=await loaderRun({manifest:{tst:{d:'lib-tst-daily-2025.js',v:'x'}},files:{'lib-tst-daily-2025.js':body}});
   r.LIB.push(mk2('cty-test-testland',['AAA','BBB','CCC','DDD','ZZZ']),mk2('few',['AAA','Y1','Y2','Y3','Y4']),mk2('world',['AAA','BBB']),mk2('art-x',['AAA','BBB'],'Art'));
   r.ctx.switchSys('cty-test-testland');ck('borrow: nothing opens before the source floor is in',r.calls.length===0);await wait(80);
   const h=r.LIB.find(x=>x.id==='cty-test-testland'),Y0=days.findIndex(d=>d>='2026-01-01');
   ck('borrow: a derived floor takes the daily series of its titles from the source floor',h.borrowed&&h.data.dates.length===days.length-Y0&&h.data.t.length===4,h.data.dates.length+' sessions, '+h.data.t.length+' titles');
   ck('borrow: the floor opens once built',r.calls.length===1&&r.calls[0][0]==='cty-test-testland'&&r.calls[0][1]>2);
   ck('borrow: a title with no daily series stays out, counted [INCOMPLET]',!h.data.t.some(t=>t.s==='ZZZ')&&/INCOMPLET\] 1 titre/.test(h.gap));
   ck('borrow: values are the source closes, labels are the floor\'s own',h.data.t[0].c[0]===full[0].c[Y0]&&h.data.t[0].sec==='Sx');
   ck('borrow: C (2025) built the same way',!!r.ctx.UM_CFRAMES['cty-test-testland']&&r.ctx.UM_CFRAMES['cty-test-testland'].data.dates.length===Y0);
   ck('borrow: two takes kept at hand',h.twoTake&&h.twoTake.data.dates.length===2);
   r.ctx.switchSys('few');await wait(40);ck('borrow: under half of the titles found = two takes kept',r.LIB.find(x=>x.id==='few').data.dates.length===2&&r.calls.at(-1)[0]==='few');
   r.ctx.switchSys('world');await wait(20);ck('borrow: the Finance top level (takes T₀ / T₁) is never touched',r.LIB.find(x=>x.id==='world').data.dates.length===2);
   r.ctx.switchSys('art-x');await wait(20);ck('borrow: outside Finance, nothing changes',r.LIB.find(x=>x.id==='art-x').data.dates.length===2);}
  /* ---- 2 & 3. engine lines and frames, lifted ---- */
  const a=ENG.indexOf('/* ---------------- Data lines (computed here'),b=ENG.indexOf('/* Ghost v19');
  const f0=ENG.indexOf('const CFRAMES='),f1=ENG.indexOf('function cmpLine(id,k){');
  ck('engine: line block and frame block found',a>0&&b>a&&f0>0&&f1>f0);
  function engine(sysData,cframe){
    const ctx={Math,Float64Array,Number,Object,Array,Map,String,JSON,HK:false,GC:false,DATA:sysData,SYS:{id:'tst'},window:{UM_CFRAMES:cframe?{tst:cframe}:{}},
      S:{T0:0,T1:sysData.dates.length-1}};
    ctx.F=sysData.dates.length;ctx.TK=sysData.t;ctx.N1=sysData.t.length;ctx.TWO=ctx.F===2;ctx.TEN=ctx.TWO&&!!sysData.ten;ctx.NF=ctx.N1*ctx.F;
    vm.createContext(ctx);vm.runInContext('var HKLINES=[];'+ENG.slice(a,b).replace(/^const /gm,'var ')+'\n'+ENG.slice(f0,f1).replace(/^const |^let /gm,'var ')+
      ';this.LN=LN;this.AVAIL=AVAIL;this.cfTimeline=cfTimeline;this.cfRange=cfRange;this.cfLine=cfLine;this.cfVal=cfVal;this.CFRAMES=CFRAMES;',ctx);
    return ctx;
  }
  const E=engine(JSON.parse(JSON.stringify(FILEA.data)),JSON.parse(JSON.stringify(FILEC)));
  const base=['ytd','vol20','tv20','tv1','ret1','ret5','mom20','dd','lprice','lvol'];
  ck('ten analyses available with the daily series',E.AVAIL.length===10&&base.every(x=>E.AVAIL.includes(x)),E.AVAIL.join(' '));
  const T1=E.S.T1,filled=base.filter(x=>{for(let i=0;i<E.N1;i++)if(!Number.isFinite(E.LN[x][i*E.F+T1]))return false;return true});
  ck('all ten lines filled at T₁ for every title',filled.length===10,filled.length+'/10');
  const E2=engine(JSON.parse(JSON.stringify(TWOTAKE.data)),null);
  ck('two takes: four analyses (lprice, lvol, tv1, ytd), as before',E2.AVAIL.join(',')==='lprice,lvol,tv1,ytd');
  const TL=E.cfTimeline();
  ck('C timeline: 2025 file joined before the A file',TL.ok&&TL.ext&&TL.dates[0]==='2025-01-02'&&TL.dates[TL.dates.length-1]==='2026-12-31'&&TL.P===dC.length,TL.dates.length+' sessions, P='+TL.P);
  let r=E.cfRange(0);ck('no frame = A window',r.ok&&r.f===''&&TL.dates[r.a]==='2026-01-02'&&TL.dates[r.b]===dA[dA.length-1]);
  E.S.cfr[0]='cust';E.S.cfc[0]={a:TL.P+E.S.T0,b:TL.P+E.S.T1};r=E.cfRange(0);
  {const L=base.map(id=>{const out=E.cfLine(id,r);let mx=0;for(let i=0;i<E.N1;i++){const j=i*E.F+T1;mx=Math.max(mx,Math.abs(out.B[j]-E.LN[id][j]))}return [id,mx]});
   ck('custom frame = A window gives the engine\'s own values, all ten lines',L.every(([,m])=>m<1e-12),L.map(([id,m])=>id+':'+m.toExponential(1)).join(' '));}
  E.S.T0=dA.indexOf('2026-03-02');E.S.T1=dA.indexOf('2026-06-30');
  E.S.cfr[0]='w';r=E.cfRange(0);ck('prior week: both dates 5 sessions back',r.ok&&r.a===TL.P+E.S.T0-5&&r.b===TL.P+E.S.T1-5,TL.dates[r.a]+' → '+TL.dates[r.b]);
  E.S.cfr[0]='m';r=E.cfRange(0);ck('prior month: both dates 21 sessions back',r.ok&&r.b-r.a===E.S.T1-E.S.T0&&r.b===TL.P+E.S.T1-21);
  E.S.cfr[0]='q';r=E.cfRange(0);ck('prior quarter: both dates 63 sessions back',r.ok&&r.b===TL.P+E.S.T1-63);
  E.S.cfr[0]='yr';r=E.cfRange(0);ck('a year earlier: 2026-03-02 → session on or before 2025-03-02 (a Sunday: 2025-02-28) ; 2026-06-30 → 2025-06-30',r.ok&&TL.dates[r.a]==='2025-02-28'&&TL.dates[r.b]==='2025-06-30',TL.dates[r.a]+' → '+TL.dates[r.b]);
  {const out=E.cfLine('ytd',r);const i=0,a0=days.indexOf(TL.dates[r.a]),b0=days.indexOf(TL.dates[r.b]),want=full[0].c[b0]/full[0].c[a0]-1;
   ck('a year earlier: return since T₀′ from the 2025 closes',Math.abs(out.B[i*E.F+E.S.T1]-want)<1e-12&&out.B0[i*E.F+E.S.T1]===0,out.B[E.S.T1].toFixed(6)+' vs '+want.toFixed(6));
   const k5=5,fa=days.indexOf(TL.dates[r.a]),late=dC[30];ck('a title listed late in 2025 starts at its first session in the frame',days.indexOf(late)>fa?Number.isFinite(out.B[k5*E.F+E.S.T1]):true);}
  {const E4=engine(JSON.parse(JSON.stringify(FILEA.data)),JSON.parse(JSON.stringify(FILEC)));const T4=E4.cfTimeline();E4.S.T0=0;E4.S.cfr[0]='yr';
   T4.dates[T4.P]='2026-01-01';T4.dates[0]='2025-01-02';const r4=E4.cfRange(0);ck('a year earlier from a 1 January session: first session of the file (within a week)',r4.ok&&r4.a===0,T4.dates[r4.a]);}
  E.S.T0=0;E.S.T1=dA.length-1;E.S.cfr[0]='q';E.S.T0=2;r=E.cfRange(0);ck('a frame still inside 2025 when shifted is accepted',r.ok&&TL.dates[r.a]<'2026-01-02');
  E.S.cfr[0]='cust';E.S.cfc[0]={a:10,b:5};r=E.cfRange(0);ck('custom frame with T₁′ before T₀′ refused',!r.ok);
  const E3=engine(JSON.parse(JSON.stringify(FILEA.data)),null);E3.S.T0=0;E3.S.cfr[0]='yr';r=E3.cfRange(0);
  ck('without the C file: a year earlier refused, with the reason',!r.ok&&/fichier C/.test(r.why),r.why);
  E3.S.cfr[0]='w';r=E3.cfRange(0);ck('without the C file: prior week from 2 Jan 2026 is out of the data',!r.ok);
  E3.S.T0=30;r=E3.cfRange(0);ck('without the C file: prior week inside 2026 works',r.ok);
  /* ---- 4. arch ---- */
  const cd=ENG.slice(ENG.indexOf('function cmpDraw(){'),ENG.indexOf('function benchOf('));
  ck('C draws each object at CY(T₀′, T₁′, play) while A plays, T₁′ at rest',/at=\(b0,b1\)=>live&&Number\.isFinite\(b0\)\?CY\(b0,b1,pr\):b1/.test(cd)&&/shown\.push\(at\(b0,b\)\)/.test(cd));
  const cyc=t=>(Math.PI*t-Math.sin(Math.PI*t))/Math.PI,CY=(x,y,t)=>{const D=y-x;return D>0?x+D*(1-cyc(1-t)):D<0?x+D*cyc(t):x};
  ck('arch: a gain covers more than half its way by mid-play (fast start, soft landing)',CY(0,1,.5)>.5&&CY(0,1,.9)>.98);
  ck('arch: a loss covers less than half by mid-play (slow start, abrupt end)',CY(1,0,.5)>.5&&CY(1,0,.1)>.99);
  console.log(`\n${n-bad}/${n} ok`);process.exit(bad?1:0);
})();
