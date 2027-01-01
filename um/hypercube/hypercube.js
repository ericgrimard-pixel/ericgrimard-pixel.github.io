/* Hub · HYPERCUBE — the hypercube option of the X, Y and Z attribute windows (Claude, 1 Jan 2027, no version number: Éric reserves it).
   Sources, nothing invented beyond what is marked OPEN in the ÉCHANGE note:
   · Éric, voice, 31 Dec 2026, ~21 h 20 – 21 h 31 (Toronto):
       « Hypercube is a tool that can be assigned to X, Y, and Z… one attribute can be made of a hypercube, or X and Y, or X, Y, and Z…
         At the end, there's one result for X, Y, and Z that feeds the Fourier. »
       « When you decide to activate a hypercube, it will be in the attribute window, so hypercube is an option… you need a 3D cube on which
         you can assign your analysis and play with your margins. » Then, 1 Jan 2027 (UTC 2 h 34), replacing « the full window »: the hypercube
         window keeps the attribute window's size, so we see what it does in the system; a complete cube, tweaked with buttons and lists on top.
       « a very hyper specialized environment, 3D environment, where not only every face but every edge of the cube will be directly accessible »
       « And this is only accessible from the X, Y, and Z windows. »
       « A and C actually has to be made available on every axis of this hypercube. »
       (His three-face description of 21 h 25, withdrawn then, came back drawn: see « the small miracle » below.)
       « we have to prepare a folder… for a hypercube… just like the manifestation engine »: hence /um/hypercube/, in the engine's language (JavaScript, Three.js).
   · Éric's three drawings, phone photos of 31 Dec 2026, 21 h 46 – 21 h 47, sent 1 Jan 2027 (in ÉCHANGE): (1) the hypercube, each face in
     four cells (A B / C D, 1 2 / 3 4, the curve Σ / Λ Ω), and the window as the inside of the cube, four walls of four cells around an
     « Active Background », « swipe » up, down, left, right; (2) « THE SMALL MIRACLE — CORNERED AIMED TARGETS »: Analysis 1, 2, 3 on the three
     faces of one corner, each with its curve and a tick scale along the edges, NO! / MAYBE! / YES nested toward the corner; (3) « Needle in the
     haystack » and « SUBSTANCIATOR, a tool for physical attributes: shape, colour, spin, satur., angle Z, angle Y »: nested cubes in the centre,
     analysis lists and curves laid along its sides.
   · Éric, voice, 1 Jan 2027, 3 h 00 (UTC): « in that environment, we actually target the middle… we put the cutters of our result line where
     the middle cube is. So for every line… we take the acceptable result zone and we stretch it and make it fit into the width of the cube,
     on that axis. We can repeat that operation 24 times. »
   · Éric, voice, 1 Jan 2027, 2 h 59 (UTC): the labelled cube is the interface cube; « the important one is the one that is cut, sliced,
     and diced ». And, just before: « fantastic demonstrations with just the A and C… three for X, three for Y, three for Z ».
   · Éric, voice, 1 Jan 2027, 2 h 48 (UTC), « very, very foundational »: the interface has the same geometry as what operates it, as the
     mathematics that operates it, and as what inhabits it, « kind of fractal ».
   · Esther–Esmeralda Board Edition Rev. 1.0 (19 Sep 2026) §14: up to twenty-four analyses stacked on one cube; every face is cut by the usual
     threshold zones; the landing zones stay fixed as addresses while the result lines leading to them stretch and compress freely; a point's
     positions together fix one address inside the cube; the absence of a result is a valid result.
   · Locked rule 8 (Éric, 20 Dec 2026, 22 h 26, via Grok's summary of 21 Dec): the hypercube carries scores « on every edge of every face »;
     it never enters The Office. Sketch #2 of 21 Dec (as Grok described it): « CORNERED OR CENTERED ».
   · Canon: knives 20/40/60/80 preset and movable (23 Nov); the ± sense of every Gaussian (7 Dec); a collapse is an average, and a container counts
     as one with the collapse of what it holds (Rule 10, 31 Dec); C compares A with any chosen analysis, the time frame optional (31 Dec).
   Built as one file that any copy of the engine can call: the engine hands its state to window.__umHCBridge at each boot. */
(function(){
'use strict';
if(window.__umHCBridge&&window.__umHCBridge.isHC)return;
const AC=new AbortController(),SIG={signal:AC.signal};
const on=(el,t,f,o)=>el&&el.addEventListener(t,f,Object.assign({},o||{},SIG));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AX=['X','Y','Z'],AXC=['#ff8a7a','#8be39a','#7fb8ff']; /* the three axis tints, used only as thin accents */
const KN=[-1,-.6,-.2,.2,.6,1],ZN0=['Ω','φ⁻','Σ','φ⁺','α'],ZC0=['#d9534f','#f0ad4e','#5cb85c','#5bc0de','#9b59b6'];
let API=null,HC=null,UI=null,G3=null;

/* ---------------- The 24 cells: four on each of the six faces ----------------
   Éric's drawing (1): every face split in four cells, 6 × 4 = 24 (Board §14: up to twenty-four analyses stacked on one cube). A face is named
   by its normal (axis n, sign s) and its cells feed that axis: 2 faces × 4 cells = 8 per axis. The drawing's three label families: letters
   on the X faces, the Greek cells on the vertical Y faces (the drawing has them underneath, and Ω on the floor inside), numbers on the Z faces.
   (OPEN: which family goes on which axis is my reading; the two sketches of the same page place them differently.) Cell q is read from
   outside: 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right. The edges carry the scales (drawing 2: ticks along the edges). */
const FAM=[['A','B','C','D'],['⌒','Σ','Λ','Ω'],['1','2','3','4']];
const SLOTS=[],FACES=[];
for(let n=0;n<3;n++)for(const s of [1,-1]){const sg=s>0?'+':'−';FACES.push({n,s,label:'face '+AX[n]+sg});
  for(let q=0;q<4;q++)SLOTS.push({id:'f'+AX[n]+(s>0?'+':'-')+'c'+(q+1),n,s,axis:n,q,a:q&1?.5:-.5,b:q&2?-.5:.5,glyph:FAM[n][q],label:FAM[n][q]+' · face '+AX[n]+sg})}
/* a point of face (n,s) in its reading frame: a to the right, b up, seen from outside; d = depth along the normal (1 = on the face) */
function faceP(n,s,a,b,d){const u=(n+1)%3,v=(n+2)%3,p=[0,0,0];p[n]=s*(d==null?1:d);p[u]=a*s;p[v]=b;return p}

/* ---------------- state per system ---------------- */
function freshState(){return {scope:[false,false,false],slots:{},sel:null,prev:[null,null,null],applied:[false,false,false],from:0,mode:'centre',R:[[1,0,0],[0,1,0],[0,0,1]],cut:'dice',vox:null,accept:1}}
function st(){const id=API&&API.sysId||'_';window.__umHCState=window.__umHCState||{};return window.__umHCState[id]||(window.__umHCState[id]=freshState())}

/* ---------------- numbers ---------------- */
const quant=(P,q)=>{if(!P.length)return 0;const p=(P.length-1)*q,a=Math.floor(p),b=Math.ceil(p);return P[a]+(P[b]-P[a])*(p-a)};
function takes(){const S=API.S;return S.T0===S.T1?[S.T0]:[S.T0,S.T1]}
function pool(id){const L=API.LN[id],P=[];if(!L)return P;for(let i=0;i<API.N1;i++)for(const d of takes()){const x=L[i*API.F+d];if(Number.isFinite(x))P.push(x)}return P.sort((a,b)=>a-b)}
/* A cell holds a stack of analyses, as many as wanted (Éric, 1 Jan 2027, 2 h 37 UTC: « 3, 4, 5… how many analysis you want to stack…
   the previous folding of A and C makes it technically infinitely foldable »). Each layer has its A, its C and its own thresholds. No cap. */
function cellOf(id){const h=st();return h.slots[id]||(h.slots[id]={layers:[{a:null,c:null,cut:null}],cur:0})}
function slotOf(id){const e=cellOf(id);if(!e.layers[e.cur])e.cur=0;return e.layers[e.cur]}
function cellLayers(id){const e=st().slots[id];return e?e.layers.filter(l=>l.a):[]}
function ensureCut(sl){if(!sl.a)return null;const P=pool(sl.a);
  if(!sl.cut||sl.cut.line!==sl.a)sl.cut={line:sl.a,c:[.2,.4,.6,.8].map(q=>quant(P,q)),lo:quant(P,.005),hi:quant(P,.995),pol:1,auto:true};
  else if(sl.cut.auto){sl.cut.c=[.2,.4,.6,.8].map(q=>quant(P,q));sl.cut.lo=quant(P,.005);sl.cut.hi=quant(P,.995)}
  return sl.cut}
/* the engine's own five-zone reading: the landing zones stay fixed addresses (−1, −.6, −.2, .2, .6, 1), the line between the knives stretches */
function normOf(cu){const xs=[cu.lo,...cu.c,cu.hi];const f=x=>{if(!Number.isFinite(x))return NaN;if(x<=xs[0])return -1;if(x>=xs[5])return 1;
  for(let z=0;z<5;z++)if(x<xs[z+1]){const w=xs[z+1]-xs[z];return KN[z]+(w>0?(x-xs[z])/w:.5)*.4}return 1};return cu.pol===-1?(x=>-f(x)):f}
function activeSlots(ax){return SLOTS.filter(s=>s.axis===ax).flatMap(s=>cellLayers(s.id))} /* every set layer of every cell of that axis */
/* one result per axis: the collapse (mean) of the readings of its analyses, take by take; a take with no reading on that axis stays empty */
function axisLine(ax){const sl=activeSlots(ax);if(!sl.length)return null;const NF=API.N1*API.F,out=new Float64Array(NF).fill(NaN);
  const rd=sl.map(o=>{ensureCut(o);return {L:API.LN[o.a],f:normOf(o.cut)}});
  for(let j=0;j<NF;j++){let m=0,n=0;for(const r of rd){const v=r.f(r.L[j]);if(Number.isFinite(v)){m+=v;n++}}if(n)out[j]=m/n}
  return out}
function spearman(A,B){const pr=[],S=API.S;for(let i=0;i<API.N1;i++){const j=i*API.F+S.T1,a=A[j],b=B[j];if(Number.isFinite(a)&&Number.isFinite(b))pr.push([a,b])}
  if(pr.length<3)return {n:pr.length,rho:null};const rk=a=>{const o=a.map((v,i)=>[v,i]).sort((x,y)=>x[0]-y[0]),r=new Array(a.length);let i=0;
    while(i<o.length){let j=i;while(j+1<o.length&&o[j+1][0]===o[i][0])j++;const m=(i+j)/2;for(let t=i;t<=j;t++)r[o[t][1]]=m;i=j+1}return r};
  const ra=rk(pr.map(p=>p[0])),rb=rk(pr.map(p=>p[1])),n=pr.length,ma=(n-1)/2;let ab=0,aa=0,bb=0;
  for(let t=0;t<n;t++){const da=ra[t]-ma,db=rb[t]-ma;ab+=da*db;aa+=da*da;bb+=db*db}return {n,rho:aa&&bb?ab/Math.sqrt(aa*bb):null}}
function lineList(){const L=API.LINES||[],A=API.AVAIL||L.map(l=>l.id),seen={};return L.filter(l=>A.includes(l.id)&&!seen[l.id]&&(seen[l.id]=1))}
function label(id){const i=API.LINEINFO[id];return i?i.label:id}

/* ---------------- Λ arms the engine's λ ----------------
   Éric, 1 Jan 2027, 3 h 13 (UTC), asked whether the hypercube's Λ should set the engine's λ trap: « That should be by default ». The engine's λ
   (v21.50, 7 Dec 2026) catches whatever falls inside three bands, one per axis, on the raw values of the line each axis reads. So, aiming at the
   middle, the hypercube arms the λ that B sets (S.trapZ) with: on an axis it feeds, the middle die (−.2….2 on its result line); on an axis it
   does not feed, that axis's own middle zone (between its knives 2 and 3). It never overwrites a λ someone set by hand, and it takes back only
   the λ it armed (corner aim, hypercube off, or removed). Engine copies without λ traps (the door pages) are left as they are. */
function armLambda(){const S=API.S,T=API.TRAP,h=st();if(!T)return;const z=S.trapZ===1||S.trapZ===3?S.trapZ:3,cur=JSON.stringify(T[z]);
  const ours=h.armed&&h.armedZ===z&&cur===h.armed,empty=!T[z]||T[z].every(b=>!b);
  const want=h.mode==='centre'&&h.applied.some(Boolean);
  if(!want){if(ours)T[z]=[null,null,null];if(ours||!h.armed||h.armedZ!==z||cur!==h.armed){h.armed=null;h.armedZ=null}return}
  if(!ours&&!empty)return; /* a λ set by hand stays */
  const bands=[0,1,2].map(k=>{const line=S.assign[k];if(h.applied[k]&&line==='hc'+k)return {lo:-.2,hi:.2,line};const cu=S.cut[k];return cu&&cu.c&&Number.isFinite(cu.c[1])&&Number.isFinite(cu.c[2])?{lo:Math.min(cu.c[1],cu.c[2]),hi:Math.max(cu.c[1],cu.c[2]),line}:null});
  if(bands.some(b=>!b))return;T[z]=bands;h.armed=JSON.stringify(bands);h.armedZ=z}

/* ---------------- apply to the engine ---------------- */
function apply(){const S=API.S,h=st();let any=false;
  for(let ax=0;ax<3;ax++){const id='hc'+ax;
    if(!h.scope[ax]){if(h.applied[ax]&&S.assign[ax]===id){S.assign[ax]=h.prev[ax]||S.assign[ax];S.cut[ax].auto=true}h.applied[ax]=false;continue}
    const L=axisLine(ax);if(!L){if(h.applied[ax]&&S.assign[ax]===id){S.assign[ax]=h.prev[ax];S.cut[ax].auto=true;h.applied[ax]=false}continue}
    const n=activeSlots(ax).length;API.LN[id]=L;API.LINEINFO[id]={id,label:'Hypercube · '+AX[ax]+' · '+n+' analyse'+(n>1?'s':'')+' → 1 résultat',fmt:'dec3'};
    if(S.assign[ax]!==id){h.prev[ax]=S.assign[ax];S.assign[ax]=id}S.cut[ax].auto=true;h.applied[ax]=true;any=true}
  try{armLambda()}catch(e){console.warn('hypercube λ',e)}
  try{API.rebuild()}catch(e){console.warn('hypercube rebuild',e)}
  try{API.refreshRack&&API.refreshRack()}catch(e){}try{API.drawGauss&&API.drawGauss()}catch(e){}try{API.renderFiche&&API.renderFiche()}catch(e){}
  paintBtn();return any}
function remove(){const S=API.S,h=st();for(let ax=0;ax<3;ax++){if(h.applied[ax]&&S.assign[ax]==='hc'+ax){S.assign[ax]=h.prev[ax]||S.assign[ax];S.cut[ax].auto=true}h.applied[ax]=false;h.scope[ax]=false}
  try{armLambda()}catch(e){}
  try{API.rebuild();API.refreshRack&&API.refreshRack();API.drawGauss&&API.drawGauss();API.renderFiche&&API.renderFiche()}catch(e){}paintBtn()}

/* ---------------- CSS: the Hub's own language (dark glass, IBM Plex Mono, hair-thin silver, gold for what is active) ---------------- */
function css(){if(document.getElementById('umHcCss'))return;const s=document.createElement('style');s.id='umHcCss';s.textContent=`
.umH3Row{position:relative;height:0;z-index:3}
#umHcBtn{position:absolute;top:3px;right:3px;min-width:26px;height:20px;padding:0 5px;font:700 12px/18px "IBM Plex Mono",ui-monospace,monospace;color:#dbe3ee;background:linear-gradient(#111b29,#0b121c);border:1px solid #2a3a52;border-radius:5px;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 1px 2px rgba(0,0,0,.5)}
#umHcBtn sup{font-size:8px;line-height:0;vertical-align:5px;margin-left:1px}
#umHcBtn:hover{border-color:#a6dcff}#umHcBtn[aria-pressed="true"]{border-color:#e8c872;color:#e8c872;background:#1a1608}#umHcBtn[hidden]{display:none!important}
#umHc{position:fixed;z-index:60;display:none;flex-direction:column;gap:5px;padding:8px 10px 10px;box-sizing:border-box;color:#dbe3ee;font:500 12px/1.4 system-ui,"Segoe UI",sans-serif;background:linear-gradient(rgba(12,19,30,.96),rgba(6,10,17,.96));border:1px solid #2a3a52;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.04)}
#umHc.on{display:flex}
#umHc .hcBar{display:flex;align-items:center;gap:6px;cursor:move;user-select:none}
#umHc .hcBar h2{margin:0;flex:1;font:700 13px "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.06em;color:#e9eef6}
#umHc button{font:600 11.5px/22px "IBM Plex Mono",ui-monospace,monospace;color:#dbe3ee;background:linear-gradient(#111b29,#0b121c);border:1px solid #2a3a52;border-radius:6px;padding:0 7px;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 1px 2px rgba(0,0,0,.5)}
#umHc button:hover{border-color:#a6dcff}#umHc button[aria-pressed="true"]{border-color:#e8c872;color:#e8c872;background:#1a1608}#umHc button:disabled{opacity:.45;cursor:default}
#umHc .hcLbl{font:600 10.5px "IBM Plex Mono",ui-monospace,monospace;color:#8fa3c2;letter-spacing:.05em}
#umHc label.r{display:grid;grid-template-columns:20px 1fr;align-items:center;gap:5px}
#umHc label.r b{font:700 12.5px "IBM Plex Mono",ui-monospace,monospace;color:#e8c872;text-align:center}
#umHc select{width:100%;min-width:0;font:500 12px system-ui,sans-serif;color:#dbe3ee;background:#0b121c;border:1px solid #2a3a52;border-radius:5px;padding:2px 3px}
#umHc canvas.g{width:100%;height:92px;display:block;cursor:ew-resize}
#umHc .row{display:flex;gap:5px;align-items:center;justify-content:space-between}
#umHc .mut{color:#8b98ad;font-size:11.5px}#umHc .inc{color:#ff9f6b}
#umHc .hcBox{position:relative;width:min(100%,46vh);aspect-ratio:1/1;margin:0 auto}
#umHc .hcBox svg.walls{position:absolute;inset:0;width:100%;height:100%;touch-action:none;user-select:none;z-index:2}
#umHc .hcBox svg.walls polygon{cursor:pointer}#umHc .hcBox svg.walls polygon:hover{fill-opacity:.3}
#umHc .hcBox svg.walls text{font:700 8px "IBM Plex Mono",ui-monospace,monospace;text-anchor:middle;dominant-baseline:central;pointer-events:none}
#umHc .hcStage{position:absolute;left:18%;top:18%;width:64%;height:64%;box-sizing:border-box;border:0;background:none;pointer-events:none}
#umHc .hcStage canvas{display:block;width:100%;height:100%;cursor:grab}
#umHc .hcStage{cursor:grab}
#umHc #umHcMode{position:absolute;right:0;top:0;width:20px;height:20px;padding:0;line-height:18px;z-index:3;font-size:12px}
#umHc .hcTip{position:absolute;pointer-events:none;font:600 11px "IBM Plex Mono",ui-monospace,monospace;color:#e9eef6;background:rgba(8,13,21,.92);border:1px solid #2a3a52;border-radius:5px;padding:2px 7px;display:none;white-space:nowrap;z-index:2}
#umHc .hcBox canvas.hcCanvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:1}
#umHc .hcDock{position:absolute;left:0;right:0;bottom:0;height:16px;z-index:3;pointer-events:none;box-sizing:border-box;border-top:2px solid #6f8fb0;background:linear-gradient(rgba(10,16,26,.55),rgba(6,10,17,.72));font:600 9px/14px "IBM Plex Mono",ui-monospace,monospace;transition:border-color .2s,box-shadow .2s}
#umHc .hcDock.docked{border-top-color:var(--dockcol)}
#umHc .hcDock.click{border-top-color:#e8c872;box-shadow:0 -2px 8px rgba(232,200,114,.55)}
#umHc .hcDock i{position:absolute;top:-8px;width:2px;height:14px;background:#d5deea;opacity:.95}
#umHc .hcDock i.fixed{background:#e8eef6}
#umHc .hcDock b.mk{position:absolute;top:-7px;width:2px;height:12px;margin-left:-1px;border-radius:1px}
#umHc .hcDock span{position:absolute;right:3px;bottom:0;max-width:62%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#c9d3e0;background:rgba(6,10,17,.6);padding:0 3px}
#umHc .hcBox.locked svg.walls{filter:drop-shadow(0 0 1px rgba(232,200,114,.25))}
#umHc .hcBox svg.walls polygon.hcTugger{cursor:pointer}
#umHc .hcPol{position:absolute;left:4px;bottom:18px;z-index:4;display:none;gap:3px;align-items:center;pointer-events:auto}
#umHc .hcPol.on{display:flex}
#umHc .hcPol button{min-width:22px;height:18px;padding:0 5px;font:700 12px/16px "IBM Plex Mono",ui-monospace,monospace;border-radius:4px}
#umHc .hcPol button[aria-pressed="true"]{border-color:#a6dcff}
#umHc .hcAx{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;font:600 11px "IBM Plex Mono",ui-monospace,monospace;text-align:center}
#umHc .hcAx span{border:1px solid #1c2738;border-radius:5px;padding:1px 0;color:#8b98ad}#umHc .hcAx button{font-size:11px;line-height:18px;padding:0 3px}
#umHc .hcAx span.live{color:#dbe3ee;border-color:#2a3a52}
`;document.head.appendChild(s)}

/* ---------------- the option in the X, Y, Z windows ----------------
   Éric, voice, 1 Jan 2027, 3 h 04 (UTC): « in the attribute window, there is the Gaussian sub window… where you interact with the cutters…
   on the very top right corner of that Gaussian window, because this is the one dimensional line, there is a small button… coherent with the
   style of everything… H3… the small 3 like cube. H cube. This is where you unfold to the chargeable hypercube. » So the entry is one small
   H³ button in the top-right corner of the Gaussian (the one-dimensional line); it shows only when X, Y or Z is open, and unfolds the line into
   the hypercube window. */
function openAxis(){const S=API&&API.S;return S&&S.open>=0&&S.open<=2?S.open:-1}
function mountBtn(){const g=document.getElementById('gauss');if(!g)return;let b=document.getElementById('umHcBtn');
  if(!b){const row=document.createElement('div');row.className='umH3Row';b=document.createElement('button');b.type='button';b.id='umHcBtn';b.innerHTML='H<sup>3</sup>';
    b.title='H³ · déplier la ligne en hypercube (seulement depuis X, Y et Z)';b.setAttribute('aria-label','H cube : déplier la ligne en hypercube');
    row.appendChild(b);g.parentNode.insertBefore(row,g);on(b,'click',()=>{const k=openAxis();if(UI&&UI.classList.contains('on'))closeWin();else openWin(k)})}
  paintBtn()}
function paintBtn(){const b=document.getElementById('umHcBtn');if(!b||!API)return;const k=openAxis();b.hidden=k<0;if(b.parentNode)b.parentNode.hidden=k<0;
  b.setAttribute('aria-pressed',(UI&&UI.classList.contains('on'))||(k>=0&&st().applied[k]&&API.S.assign[k]==='hc'+k)?'true':'false')}

/* ---------------- the hypercube window ----------------
   Éric, voice, 1 Jan 2027, 2 h 34 (UTC), replacing « the full window »: « the hypercube window does not need to occupy a full screen…
   we want to see what it does in the system… it would have to stay in the same size of window as the attribute window, but it would be a
   complete cube we see, and then we would have to tweak it with buttons and lists of analysis on top. » So the window takes the attribute
   window's place and width, the scene stays visible, and every gesture (a place, an analysis, a threshold, the stretch) reaches the system
   at once, as a threshold drag does in the attribute window. Éric, 2 h 36 (UTC), « very important »: as minimalistic as the engine — one edge
   worked at a time (his drawings then showed the 24 as face cells: one cell worked at a time, a click on it, on a wall or in the cube), a minimal number of buttons: assign the analysis (A, with C), tweak the thresholds. To take the
   hypercube off an axis, choose another analysis in that axis's window, as for any analysis. */
const FLYHC={moved:false,x:0,y:0};
function attrWin(){const L=document.getElementById('left');return L&&L.lastElementChild}
function place(){if(!UI||!UI.classList.contains('on'))return;const P=attrWin(),r=P&&P.getBoundingClientRect(),H=innerHeight,W=innerWidth;
  const w=Math.max(300,Math.min(420,r&&r.width>40?r.width:340));UI.style.width=w+'px';
  let x=FLYHC.moved?FLYHC.x:(r&&r.width>40?r.left:60),y=FLYHC.moved?FLYHC.y:(r&&r.height>40?r.top:60);
  UI.style.left=Math.round(Math.max(4,Math.min(W-w-4,x)))+'px';UI.style.top=Math.round(Math.max(4,Math.min(H-Math.min(UI.offsetHeight,120)-4,y)))+'px';
  UI.style.maxHeight=(H-8)+'px';UI.style.overflow='auto'}
function buildUI(){if(UI)return UI;css();const d=document.createElement('div');d.id='umHc';d.setAttribute('role','dialog');d.setAttribute('aria-label','Hypercube');
  d.innerHTML=`<div class="hcBar" id="umHcBar"><h2>H³ · HYPERCUBE</h2><button type="button" id="umHcX" title="Fermer (l’hypercube reste appliqué)" aria-label="Fermer">✕</button></div>
  <div class="hcLbl" id="umHcPlace" aria-live="polite"></div>
  <div class="row" id="umHcLay" role="group" aria-label="Les analyses empilées sur cette case"></div>
  <label class="r"><b>A</b><select id="umHcA" aria-label="A · analyse de la case"></select></label>
  <label class="r"><b>C</b><select id="umHcC" aria-label="C · analyse comparative de la case"></select></label>
  <canvas class="g" id="umHcG" aria-label="Courbe de A : quatre bornes déplaçables ; étirer ou serrer la ligne du résultat"></canvas>
  <span class="mut" id="umHcCut" hidden></span>
  <div class="mut" id="umHcCmp"></div>
  <div class="hcBox" id="umHcBox"><svg class="walls" id="umHcWalls" viewBox="0 0 100 100" role="group" aria-label="L’intérieur du cube : quatre parois de quatre cases ; glisser pour tourner le cube"></svg>
    <div class="hcStage" id="umHcStage"><div class="hcTip" id="umHcTip"></div></div><button type="button" id="umHcMode"></button>
  <div class="hcDock" id="umHcDock" role="group" aria-label="Barre d’ancrage" aria-live="polite"><span id="umHcDockTxt"></span></div>
  <div class="hcPol" id="umHcPolBox" role="group" aria-label="Sens de la face : le bout droit de la courbe est le meilleur"><button type="button" id="umHcPolL" title="Inverser le sens">←</button><button type="button" id="umHcPolR" title="Inverser le sens">→</button></div></div>
  <div class="mut" id="umHcVox" aria-live="polite"></div>
  <div class="hcAx" id="umHcAx"></div>`;
  document.body.appendChild(d);UI=d;
  /* Éric, 1 Jan 2027, 3 h 02 (UTC): on any cell holding an analysis one can tweak it, add one on an unoccupied axis, change the analysis on an
     axis, or change its comparative, « completely open to the user ». So X, Y and Z are three free switches (X, X + Y, X + Y + Z, or any other
     pair), and giving a cell of an axis not yet fed its analysis switches that axis on. */
  on(d.querySelector('#umHcX'),'click',()=>closeWin());
  on(d.querySelector('#umHcA'),'change',e=>{const h=st(),sel=SLOTS.find(x=>x.id===h.sel),o=slotOf(h.sel);o.a=e.target.value||null;o.cut=null;if(o.a){SLOTS.filter(c=>c.n===sel.n&&c.s===sel.s&&c.id!==sel.id).forEach(c=>{const e2=cellOf(c.id);e2.layers.forEach(l=>{l.a=null;l.cut=null})})}const ax=sel.axis;if(o.a&&!h.scope[ax])h.scope[ax]=true;syncDock();live(0)});
  on(d.querySelector('#umHcLay'),'click',ev=>{const b=ev.target.closest('[data-lay]');if(!b)return;const e=cellOf(st().sel);
    if(b.dataset.lay==='+'){e.layers.push({a:null,c:null,cut:null});e.cur=e.layers.length-1}else e.cur=+b.dataset.lay;paintAll()});
  on(d.querySelector('#umHcC'),'change',e=>{slotOf(st().sel).c=e.target.value||null;paintAll()});
  const flipPol=()=>{const c=dockCell()||SLOTS.find(x=>x.id===st().sel);if(!c)return;const o=slotOf(c.id);const cu=ensureCut(o);if(!cu)return;const next=cu.pol===-1?1:-1;cu.pol=next;
    if(window.__umPolarity)try{window.__umPolarity(c.axis,next)}catch(e){}
    live(0)};
  on(d.querySelector('#umHcPolL'),'click',flipPol);
  on(d.querySelector('#umHcPolR'),'click',flipPol);
  on(document,'keydown',e=>{if(!d.classList.contains('on'))return;if(e.key==='Escape'){e.stopPropagation();closeWin();return}
    const k={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];if(!k||/SELECT|INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||''))return;
    if(!d.contains(document.activeElement)&&document.activeElement!==document.body)return;e.preventDefault();e.stopPropagation();turn(k)},{capture:true});
  on(d.querySelector('#umHcAx'),'click',e=>{if(!e.target.closest('#umHcTg'))return;const h=st();h.accept=ACCEPT[(ACCEPT.indexOf(h.accept||1)+1)%ACCEPT.length];paintAll()});
  on(d.querySelector('#umHcMode'),'click',()=>{const h=st();h.mode=h.mode==='centre'?'corner':'centre';h.vox=null;nest();live(0)});
  /* the walls: a tap picks a cell, a swipe turns the cube a quarter turn (Éric's drawing: « swipe » up, down, left, right) */
  const Wl=d.querySelector('#umHcWalls');let sw=null;
  let tug=null;
  on(Wl,'pointerdown',e=>{const tg=e.target.closest&&e.target.closest('[data-tug]');const c=e.target.closest&&e.target.closest('[data-cell]');
    tug=null;sw=null;
    if(tg){const work=dockCell()||SLOTS.find(x=>x.id===st().sel);const o=slotOf(work.id),cu=ensureCut(o);if(cu){const n=+tg.dataset.tug,k=cu.pol===-1?3-n:n;
      const half=tg.dataset.half==='lower'?'lower':'upper';
      tug={o,cu,k,n,half,c:c&&c.dataset.cell,x:e.clientX,y:e.clientY,v:cu.c[k],moved:false};
    }}
    else sw={x:e.clientX,y:e.clientY,c:c&&c.dataset.cell};
    Wl.setPointerCapture(e.pointerId);e.preventDefault()});
  on(Wl,'pointermove',e=>{if(!tug)return;const q=tug;if(Math.hypot(e.clientX-q.x,e.clientY-q.y)>4)q.moved=true});
  on(Wl,'pointerup',e=>{if(tug){const q=tug;tug=null;pushTugger(q);return}
    if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y,c=sw.c;sw=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))>22){turn(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy<0?'up':'down'));return}
    if(c){st().sel=c;paintAll()}});
  on(Wl,'pointercancel',()=>{if(tug){const moved=tug.moved;tug=null;if(moved)live(0)}});
  on(Wl,'pointercancel',()=>{sw=null});
  const bar=d.querySelector('#umHcBar');let dg=null;
  on(bar,'pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;const r=d.getBoundingClientRect();dg={dx:e.clientX-r.left,dy:e.clientY-r.top,id:e.pointerId};bar.setPointerCapture(e.pointerId);e.preventDefault()});
  on(bar,'pointermove',e=>{if(!dg||e.pointerId!==dg.id)return;FLYHC.moved=true;FLYHC.x=e.clientX-dg.dx;FLYHC.y=e.clientY-dg.dy;place()});
  on(bar,'pointerup',()=>{dg=null});on(bar,'dblclick',e=>{if(e.target.closest('button'))return;FLYHC.moved=false;place()});
  on(window,'resize',place);return d}
/* live: every change reaches the system (the engine rebuilds as it does for a threshold drag); t = wait in ms, so a drag is not recomputed at every pixel */
let liveT=0,liveTo=null;
function live(t){paintAll();clearTimeout(liveTo);const go=()=>{liveT=performance.now();apply();paint3D()};if(!t||performance.now()-liveT>t)go();else liveTo=setTimeout(go,t)}
function openWin(k){if(!API||k<0)return;const h=st(),d=buildUI();h.from=k;
  if(!h.scope.some(Boolean))h.scope=[0,1,2].map(a=>a===k); /* opened from X, it feeds X until a wider scope is chosen */
  if(!h.sel||!SLOTS.find(x=>x.id===h.sel)||SLOTS.find(x=>x.id===h.sel).axis!==k&&!activeSlots(SLOTS.find(x=>x.id===h.sel).axis).length)h.sel=SLOTS.find(x=>x.axis===k).id;
  const P=attrWin();if(P)P.style.visibility='hidden'; /* the hypercube takes the attribute window's place; it comes back on close */
  d.classList.add('on');place();init3D();if(G3){nest();syncDock();G3.dockAnim=null;setGoal(true);G3.root.position.set(0,0,0);fitCube()}paintAll();home();paintBtn()}
function closeWin(){if(UI)UI.classList.remove('on');if(G3)G3.run=false;const P=attrWin();if(P)P.style.visibility='';paintBtn()}

/* ---------------- the controls ---------------- */
function opts(sel,none){return `<option value="">${esc(none||'— aucune (en veille) —')}</option>`+lineList().map(l=>`<option value="${esc(l.id)}"${l.id===sel?' selected':''}>${esc(l.label)}</option>`).join('')}
function paintAll(){if(!UI)return;const h=st(),s=SLOTS.find(x=>x.id===h.sel),o=slotOf(s.id),cu=ensureCut(o);
  UI.querySelector('#umHcPlace').innerHTML=`CASE · <span style="color:${AXC[s.axis]}">${esc(s.label)}</span> → ${AX[s.axis]}${h.scope[s.axis]?'':' · <span class="inc">hors de la portée</span>'}`;
  const e=cellOf(s.id);UI.querySelector('#umHcLay').innerHTML=`<span class="hcLbl">PILE</span><span style="display:flex;gap:3px;flex-wrap:wrap;justify-content:flex-end">`+
    e.layers.map((l,i)=>`<button type="button" data-lay="${i}" aria-pressed="${i===e.cur}" title="${esc(l.a?label(l.a):'en veille')}">${i+1}</button>`).join('')+
    `<button type="button" data-lay="+" title="Empiler une analyse de plus sur cette case">+</button></span>`;
  UI.querySelector('#umHcA').innerHTML=opts(o.a);UI.querySelector('#umHcC').innerHTML=opts(o.c,'— sans comparative —');
  syncFacePol();
  const polBox=UI.querySelector('#umHcPolBox'),work=dockCell(),wcu=work?ensureCut(slotOf(work.id)):null;
  polBox.classList.toggle('on',!!wcu);
  const neg=!!(wcu&&wcu.pol===-1);
  const pL=UI.querySelector('#umHcPolL'),pR=UI.querySelector('#umHcPolR');
  pL.style.color=(API.ZCOL||ZC0)[0];pR.style.color=(API.ZCOL||ZC0)[4];
  pL.setAttribute('aria-pressed',neg?'true':'false');pR.setAttribute('aria-pressed',neg?'true':'false');
  const ptt=neg?'à droite : le plus petit = meilleur':'à droite : le plus grand = meilleur';
  pL.title=ptt;pR.title=ptt;polBox.title=ptt;
  UI.querySelector('#umHcCut').textContent=cu?(h.mode==='centre'?'Zone acceptable entre les bornes 2 et 3 → largeur du cube du milieu':(cu.auto?'Bornes 20 / 40 / 60 / 80 · déplaçables':'Bornes déplacées · résultat étiré')):'';
  let cmp='';if(o.a&&o.c&&API.LN[o.a]&&API.LN[o.c]){const r=spearman(API.LN[o.a],API.LN[o.c]);cmp=r.rho==null?'C : trop peu d’objets communs à T₁.':`C ↔ A : corrélation de rang ${r.rho.toFixed(2)} (Spearman, ${r.n} objets à T₁)`}
  UI.querySelector('#umHcCmp').textContent=cmp||(o.a?'':'Case en veille.');
  UI.querySelector('#umHcG').style.display=o.a?'':'none';
  UI.querySelector('#umHcCut').style.display='none';
  const cmpEl=UI.querySelector('#umHcCmp');cmpEl.style.display=!o.a||!cmpEl.textContent?'none':'';
  UI.querySelector('#umHcAx').innerHTML=[0,1,2].map(a=>{const n=activeSlots(a).length;return `<span class="${h.scope[a]&&n?'live':''}" style="${h.scope[a]&&n?'color:'+AXC[a]:''}">${AX[a]} · ${h.scope[a]?(n?n+' → 1':'0'):'—'}</span>`}).join('')+`<button type="button" id="umHcTg" title="Λ : la zone d’atterrissage, la cible, le piège. Seuil d’acceptation : la part des cases de chaque axe qui doivent accepter l’objet (100 %, 75 %, 50 %) ; cliquer pour changer">Λ</button>`;
  const md=UI.querySelector('#umHcMode');md.textContent=h.mode==='centre'?'▣':'◰';md.title=h.mode==='centre'?'Au milieu : la zone acceptable de chaque case remplit la largeur du cube du milieu ; la cible est le dé du milieu (cliquer pour viser le coin, le petit miracle)':'Dans le coin : la cible est la meilleure zone sur les trois axes, au coin (+, +, +) (cliquer pour viser le centre)';
  syncDock();
  paintWalls();
  drawG(o);paint3D()}
/* the slot's Gaussian: same grammar as the attribute window (five zones, four knives, + at the right unless reversed), drawn small */
let gDrag=-1,gGeo=null;
function drawG(o){const c=UI.querySelector('#umHcG');if(!c)return;const x=c.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1),W=c.clientWidth,H=c.clientHeight;c.width=W*dpr;c.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
  const cu=o.a?ensureCut(o):null;if(!cu){x.fillStyle='#5c6a82';x.font='500 12px system-ui';x.textAlign='center';x.fillText('en veille',W/2,H/2);gGeo=null;return}
  const P=pool(o.a),ZC=API.ZCOL||ZC0,ZN=API.ZN||ZN0,L=6,w=W-12,T=18,h=H-34,span=(cu.hi-cu.lo)||1,x0=cu.lo-span*.04,x1=cu.hi+span*.04,NEG=cu.pol===-1;
  const X=v=>L+(NEG?(x1-v)/(x1-x0):(v-x0)/(x1-x0))*w;gGeo={X,inv:p=>NEG?x1-(p-L)/w*(x1-x0):x0+(p-L)/w*(x1-x0)};
  const e=[x0,...cu.c,x1],zx=z=>NEG?4-z:z;for(let z=0;z<5;z++){const a=X(e[z]),b=X(e[z+1]);x.fillStyle=ZC[zx(z)]+'22';x.fillRect(Math.min(a,b),T,Math.abs(b-a),h)}
  const NB=36,bins=new Array(NB).fill(0);P.forEach(v=>{if(v<cu.lo||v>cu.hi)return;bins[Math.min(NB-1,Math.floor((v-cu.lo)/span*NB))]++});const mx=Math.max(1,...bins);
  x.fillStyle='#4a5a74';bins.forEach((n,b)=>{const a=X(cu.lo+span*b/NB),bb=X(cu.lo+span*(b+1)/NB),hh=n/mx*h;x.fillRect(Math.min(a,bb)+.5,T+h-hh,Math.max(1,Math.abs(bb-a)-1),hh)});
  if(o.c&&API.LN[o.c]){const Q=pool(o.c);if(Q.length>1){const lo=quant(Q,.005),hi=quant(Q,.995),sp=(hi-lo)||1,cb=new Array(NB).fill(0);Q.forEach(v=>{cb[Math.min(NB-1,Math.max(0,Math.floor((v-lo)/sp*NB)))]++});const m2=Math.max(1,...cb);
    x.strokeStyle='#7fd8ff';x.lineWidth=1.5;x.beginPath();cb.forEach((n,b)=>{const px=L+(b+.5)/NB*w,py=T+h-n/m2*h*.92;b?x.lineTo(px,py):x.moveTo(px,py)});x.stroke()}}
  x.font='600 11px system-ui';x.textAlign='center';cu.c.forEach(v=>{const p=X(v);x.strokeStyle='#e9eef6';x.lineWidth=1.1;x.beginPath();x.moveTo(p,T-3);x.lineTo(p,T+h);x.stroke();x.beginPath();x.arc(p,T-6,3.5,0,7);x.fillStyle='#e9eef6';x.fill()});
  for(let z=0;z<5;z++){x.fillStyle=ZC[zx(z)];x.fillText(ZN[zx(z)],(X(e[z])+X(e[z+1]))/2,H-4)}
  if(st().mode==='centre'){const a=X(cu.c[1]),b=X(cu.c[2]);x.strokeStyle='#e8c872';x.lineWidth=1.4;x.strokeRect(Math.min(a,b),T,Math.abs(b-a),h);c.style.cursor='ew-resize'}}
function gX(e){const r=e.target.getBoundingClientRect();return e.clientX-r.left}
/* the knives move freely (Éric, 1 Jan 2027, 3 h 05 UTC: « we twist that, we stretch that line. So what we put in the middle in the cube can be
   like 3 quarters out in the average, in the normalized curve »). The middle die holds whatever stretch knives 2 and 3 frame, wherever it sits on
   the curve: a knife pushes its neighbours instead of stopping at them, and a drag inside the framed stretch slides it whole (knives 2 and 3
   together), so the aim can go three quarters out. The average stays the axis's collapse. */
function pushKnives(cu,k){const eps=(cu.hi-cu.lo)*1e-3||1e-9;for(let i=k+1;i<4;i++)cu.c[i]=Math.min(cu.hi-eps*(4-i),Math.max(cu.c[i],cu.c[i-1]+eps));
  for(let i=k-1;i>=0;i--)cu.c[i]=Math.max(cu.lo+eps*(i+1),Math.min(cu.c[i],cu.c[i+1]-eps))}
function moveKnife(cu,k,v){const eps=(cu.hi-cu.lo)*1e-3||1e-9;cu.c[k]=Math.max(cu.lo+eps*(k+1),Math.min(cu.hi-eps*(4-k),v));pushKnives(cu,k);cu.auto=false}
function slideFrame(cu,c1,c2,d){const eps=(cu.hi-cu.lo)*1e-3||1e-9,w=c2-c1,a=Math.max(cu.lo+2*eps,Math.min(cu.hi-2*eps-w,c1+d));cu.c[1]=a;cu.c[2]=a+w;pushKnives(cu,1);pushKnives(cu,2);cu.auto=false}
on(document,'pointerdown',e=>{if(!e.target||e.target.id!=='umHcG'||!gGeo)return;const o=slotOf(st().sel),cu=o.cut;if(!cu)return;const px=gX(e);let best=-1,bd=10;
  cu.c.forEach((v,z)=>{const dd=Math.abs(gGeo.X(v)-px);if(dd<bd){bd=dd;best=z}});
  if(best>=0)gDrag=best;else{const a=gGeo.X(cu.c[1]),b=gGeo.X(cu.c[2]);if(px>Math.min(a,b)&&px<Math.max(a,b))gDrag={v0:gGeo.inv(px),c1:cu.c[1],c2:cu.c[2]};else return}
  e.target.setPointerCapture(e.pointerId)});
on(document,'pointermove',e=>{if(gDrag===-1||!e.target||e.target.id!=='umHcG')return;const o=slotOf(st().sel),cu=o.cut,v=gGeo.inv(gX(e));
  if(typeof gDrag==='number')moveKnife(cu,gDrag,v);else slideFrame(cu,gDrag.c1,gDrag.c2,v-gDrag.v0);drawG(o);live(90)});
on(document,'pointerup',()=>{if(gDrag!==-1){gDrag=-1;live(0)}});

/* ---------------- the window in the cube's own geometry ----------------
   Éric, voice, 1 Jan 2027, 2 h 48 (UTC), « very, very foundational »: the interface is in the same geometry as the thing that operates it,
   which is in the same geometry as the mathematics that operates it, and as what inhabits it, « kind of fractal ». His drawing (1) shows the
   window as the inside of the cube: four walls of four cells around a back wall, the « Active Background », and « swipe » up, down, left,
   right. So the window is the cube seen from inside: its four walls are the four faces around the back face, cell for cell, and the back
   wall is the live cube itself, turned the same way. A swipe on the walls (or an arrow key) turns the cube a quarter turn; walls and cube
   turn together. h.R holds the turn: it sends the cube's axes to the window's (x right, y up, z toward the viewer). */
const ID3=[[1,0,0],[0,1,0],[0,0,1]];
const ROT={right:[[0,0,1],[0,1,0],[-1,0,0]],left:[[0,0,-1],[0,1,0],[1,0,0]],up:[[1,0,0],[0,0,1],[0,-1,0]],down:[[1,0,0],[0,0,-1],[0,1,0]]};
const mm=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));
const mv=(A,p)=>A.map(r=>r[0]*p[0]+r[1]*p[1]+r[2]*p[2]);
/* the face of the cube that sits in window direction d */
function faceAt(d,R){R=R||st().R;const p=[0,1,2].map(j=>R[0][j]*d[0]+R[1][j]*d[1]+R[2][j]*d[2]),n=p.findIndex(x=>Math.abs(x)>.5);return {n,s:Math.sign(p[n])}}
/* the four walls (top, bottom, left, right) in a 100 × 100 box; the back wall is the square 18…82; t = 0 at the rim, 1 at the back wall */
const WALLS=[{d:[0,1,0],P:(v,t)=>[50+(50-18*t)*v[0],18*t]},{d:[0,-1,0],P:(v,t)=>[50+(50-18*t)*v[0],100-18*t]},
  {d:[-1,0,0],P:(v,t)=>[18*t,50-(50-18*t)*v[1]]},{d:[1,0,0],P:(v,t)=>[100-18*t,50-(50-18*t)*v[1]]}];
function wallCells(R){R=R||st().R;const out=[];WALLS.forEach(w=>{const F=faceAt(w.d,R);SLOTS.filter(c=>c.n===F.n&&c.s===F.s).forEach(c=>{
  const cs=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{const v=mv(R,faceP(c.n,c.s,c.a+i*.5,c.b+j*.5));return w.P(v,(1-v[2])/2)});out.push({c,cs})})});return out}
/* The lower outer and inner cells of the left and right walls are the four tuggers when A is assigned. */

function splitHalves(poly){
 const cy=poly.reduce((m,p)=>m+p[1],0)/poly.length;
 const clip=(keepUpper)=>{
  const out=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length];
   const ain=keepUpper?a[1]<=cy:a[1]>=cy, bin=keepUpper?b[1]<=cy:b[1]>=cy;
   if(ain)out.push(a);
   if(ain!==bin){const u=(cy-a[1])/((b[1]-a[1])||1);out.push([a[0]+(b[0]-a[0])*u,cy]);}
  }
  return out;
 };
 const fmt=ps=>ps.map(p=>p[0].toFixed(2)+','+p[1].toFixed(2)).join(' ');
 return [{half:'upper',pts:fmt(clip(true))},{half:'lower',pts:fmt(clip(false))}];
}
function pushTugger(q){
 const cu=q.cu;if(!cu)return;
 const span=(cu.hi-cu.lo)||1,step=span*0.04;
 const towardRight=q.half==='upper'?1:-1;
 const pol=cu.pol===-1?-1:1;
 moveKnife(cu,q.k,q.v+towardRight*pol*step);
 paintWalls();drawG(q.o);live(0);
}
function syncFacePol(){
 if(!API||!API.S||!API.S.cut)return;
 for(let ax=0;ax<3;ax++){
  const ap=API.S.cut[ax]&&API.S.cut[ax].pol===-1?-1:1;
  SLOTS.filter(s=>s.axis===ax).forEach(s=>{const e=st().slots[s.id];if(!e)return;e.layers.forEach(l=>{if(l.cut)l.cut.pol=ap})});
 }
}
function faceAnalysis(n,s){
 const cells=SLOTS.filter(c=>c.n===n&&c.s===s);
 const sel=st().sel;
 const chosen=cells.find(c=>c.id===sel&&slotOf(c.id).a)||cells.find(c=>slotOf(c.id).a);
 return chosen||null;
}
function tuggerKnife(cu,n){return cu.pol===-1?3-n:n}
function tuggerTension(cu,n,defaults){
 const k=tuggerKnife(cu,n),now=[cu.lo,...cu.c,cu.hi],base=[cu.lo,...defaults,cu.hi];
 const z=[0,1,3,4][k],width=base[z+1]-base[z],delta=(now[z+1]-now[z])-width;
 return width>0?delta/width:(delta===0?0:Math.sign(delta));
}
function tuggerColor(tension){
 const base=[37,45,59],target=tension>=0?[39,103,111]:[112,65,105];
 const a=Math.min(1,Math.abs(tension)),c=base.map((v,i)=>Math.round(v+(target[i]-v)*a));
 return 'rgb('+c.join(',')+')';
}
function paintWalls(){if(!UI)return;const W=UI.querySelector('#umHcWalls');if(!W)return;const h=st();let out='';
 const cells=wallCells(ID3),o=h.sel?slotOf(h.sel):null,cu=o&&o.a?ensureCut(o):null,tuggers=new Map();
 let defaults=null;
 if(cu){
  const P=pool(o.a);defaults=[.2,.4,.6,.8].map(q=>quant(P,q));
  [2,3].forEach((wi,side)=>{
   const lower=cells.slice(wi*4,wi*4+4).map(w=>({w,x:w.cs.reduce((m,p)=>m+p[0],0)/4,y:w.cs.reduce((m,p)=>m+p[1],0)/4}))
    .sort((a,b)=>b.y-a.y).slice(0,2).sort((a,b)=>a.x-b.x);
   lower.forEach((v,j)=>tuggers.set(v.w.c.id,{n:side*2+j,x:v.x,y:v.y}));
  });
 }
  cells.forEach(({c,cs})=>{const cx=cs.reduce((m,p)=>m+p[0],0)/4,cy=cs.reduce((m,p)=>m+p[1],0)/4,pts=cs.map(p=>(cx+(p[0]-cx)*.9).toFixed(2)+','+(cy+(p[1]-cy)*.9).toFixed(2)).join(' ');
    const tg=tuggers.get(c.id);
    if(tg){const n=tg.n,k=tuggerKnife(cu,n),tension=tuggerTension(cu,n,defaults),edge=n<2?'#b58091':'#6c9fb5';
      const halves=splitHalves(cs.map(p=>[cx+(p[0]-cx)*.9, cy+(p[1]-cy)*.9]));
      const title=esc('Tugger · borne '+(k+1)+' · '+(Math.abs(tension)<.005?'tension initiale':(tension>0?'étiré ':'resserré ')+Math.round(Math.abs(tension)*100)+' %')+' · '+c.label);
      halves.forEach(hh=>{out+='<polygon class="hcTugger" data-tug="'+n+'" data-half="'+hh.half+'" data-cell="'+c.id+'" data-cx="'+cx.toFixed(2)+'" data-cy="'+cy.toFixed(2)+'" data-tension="'+tension+'" points="'+hh.pts+'" fill="'+tuggerColor(tension)+'" stroke="'+edge+'" stroke-width=".65"><title>'+title+'</title></polygon>';
        const hp=hh.pts.split(' ').map(s=>s.split(',').map(Number));
        const ax=hp.reduce((m,p)=>m+p[0],0)/hp.length, ay=hp.reduce((m,p)=>m+p[1],0)/hp.length;
        const dir=hh.half==='upper'?1:-1, x1=ax-dir*1.5, x2=ax+dir*1.5;
        out+='<path class="hcTugArrow" pointer-events="none" d="M'+x1.toFixed(2)+' '+ay.toFixed(2)+' L'+x2.toFixed(2)+' '+ay.toFixed(2)+' M'+(x2-dir*0.7).toFixed(2)+' '+(ay-0.55).toFixed(2)+' L'+x2.toFixed(2)+' '+ay.toFixed(2)+' L'+(x2-dir*0.7).toFixed(2)+' '+(ay+0.55).toFixed(2)+'" fill="none" stroke="#c5d0e0" stroke-opacity=".42" stroke-width=".28" stroke-linecap="round" stroke-linejoin="round"/>'});
      return}
    const q=cellLayers(c.id),set=q.length>0,cur=h.sel===c.id,live=h.scope[c.axis],col=cur?'#e8c872':set?AXC[c.axis]:'#8fa3c2';
    out+=`<polygon data-cell="${c.id}" points="${pts}" fill="${col}" fill-opacity="${((cur?.16:set?.10:.03)*(live?1:.5)).toFixed(3)}" stroke="${col}" stroke-opacity="${live?(cur||set?.45:.18):.10}" stroke-width=".5"><title>${esc(c.label+' → '+AX[c.axis]+(set?' · '+q.map(l=>label(l.a)).join(' + '):' · en veille'))}</title></polygon>`});
  const marks=[.2,.4,.6,.8].map(q=>'<line class="hcFixedMark" x1="'+(q*100)+'" y1="96.2" x2="'+(q*100)+'" y2="99.6" stroke="#e8eef6" stroke-width="1.1" pointer-events="none"/>').join('');
  W.innerHTML='<rect x=".3" y=".3" width="99.4" height="99.4" fill="none" stroke="#2a3a52" stroke-width=".6"/>'+marks+out}
function turn(dir){if(!ROT[dir])return;const h=st();h.R=mm(ROT[dir],h.R);paintWalls();if(!G3)return;
  const T=G3.T;
  const axis=(dir==='left'||dir==='right')?new T.Vector3(0,0,-1).applyQuaternion(G3.cam.quaternion):new T.Vector3(1,0,0).applyQuaternion(G3.cam.quaternion);
  const ang=(dir==='right'||dir==='down')?Math.PI/2:-Math.PI/2;
  const rq=new T.Quaternion().setFromAxisAngle(axis,ang);
  const from=G3.goalQ?G3.goalQ.clone():G3.root.quaternion.clone();
  G3.goalQ=nearestOrient(rq.multiply(from));G3.snapLock=true;G3.pendingFace=true;
  G3.dockAnim={start:performance.now(),pos:G3.root.position.clone(),q:G3.root.quaternion.clone(),cam:G3.cam.position.clone()};
  home()}

/* ---------------- the 3D cube: cut, sliced and diced ----------------
   Éric, 1 Jan 2027, 2 h 59 (UTC): the labelled cube is the interface (the walls of the window); « the important one is the one that is cut,
   sliced, and diced ». That is the cube in the back wall. It spans −1…+1 on X, Y, Z, and its fixed addresses are the five zones of every axis
   (−1, −.6, −.2, .2, .6, 1: the four knives of each axis land there, Board §14). CUT: the cube with its cut planes, four per axis. SLICE: one
   slab of the dice, across the axis of the cell being worked. DICE: the 5 × 5 × 5 = 125 dice, each one as large and as bright as what it holds;
   an empty die is a valid result (§14) and stays empty. The dice nest in shells, toward one corner (drawing 2, « cornered aimed targets »)
   or around the centre (drawing 3, the concentric cubes of « Needle in the haystack »); sketch #2 of 21 Dec says « CORNERED OR CENTERED ».
   The aimed die is the Λ (Éric, 1 Jan 2027, 3 h 09 UTC: « whatever falls in the fair middle on the three axis actually fall in a lambda,
   because this is the landing zone. This is the target. This is the trap. »). One small button chooses; the middle is the default (Éric, 3 h 00 UTC: « we actually target the middle »), the corner is the small miracle's
   easy first form. Targeting the middle: on every cell, the acceptable result zone is the stretch between its two inner knives, and the
   engine's reading puts exactly that stretch on the middle die's width (−.2….2) on that axis, whatever the line's own scale; moving those two
   knives bends, stretches or squeezes the line so the acceptable part fills the middle cube. Repeated on each of the 24 cells. The aimed die is
   gold: the needle in the haystack. A needle must be acceptable on every one of its cells, not only on average: an object far out on two cells
   in opposite directions averages to the middle, so it lands in the middle die but is not counted as a needle (◎). The tick scales run along the three edges of the (+, +, +) corner. */
const ZI=v=>v<-.6?0:v<-.2?1:v<.2?2:v<.6?3:4,ZCEN=[-.8,-.4,0,.4,.8];
/* shell of a die: 0 = the aimed die; cornered, counted from the (+, +, +) die; centred, from the middle die */
function shellOf(i,j,k,mode){return (mode||st().mode)==='centre'?Math.max(Math.abs(i-2),Math.abs(j-2),Math.abs(k-2)):Math.max(4-i,4-j,4-k)}
/* the dice: how many objects land in each of the 125 dice (index i + 5 j + 25 k, i on X, j on Y, k on Z) */
function diceCounts(P){const c=new Array(125).fill(0);for(const p of P){if(!p.every(Number.isFinite))continue;c[ZI(p[0])+5*ZI(p[1])+25*ZI(p[2])]++}return c}
function aimedDie(mode){return (mode||st().mode)==='centre'?[2,2,2]:[4,4,4]}
const zn=z=>((API&&API.ZN)||ZN0)[z];
/* entry into Λ (middle aim). Éric, 1 Jan 2027, 3 h 10 (UTC): « we have to establish lambda by establishing zone on X, Y, and Z. So we trap
   something we're looking for… on X… on many, many axes… And we can have threshold on what is the acceptance level into that lambda. »
   An object enters Λ when, on each of X, Y and Z, at least the acceptance level of that axis's cells read it inside the acceptable zone
   (−.2….2). On an axis the hypercube does not feed, the engine's own reading counts as the one cell. A cell with no reading for that object is
   left out (§14: absence is a valid result); an axis with no reading at all keeps the object out. Levels: 100 % (my pick as the default: every
   cell accepts), 75 %, 50 %; the Λ count in the window is the switch. The engine's λ, armed with the middle die's bands, catches the whole
   middle die; the Λ count, with its acceptance level, is the stricter reading shown in the window. */
const ACCEPT=[1,.75,.5];
function needleFn(level){const h=st(),lv=level==null?(h.accept||1):level,rd=[0,1,2].map(a=>h.scope[a]&&activeSlots(a).length?activeSlots(a).map(o=>{ensureCut(o);return {L:API.LN[o.a],f:normOf(o.cut)}}):null);
  return j=>{for(let a=0;a<3;a++){let n=0,k=0;if(rd[a]){for(const r of rd[a]){const v=r.f(r.L[j]);if(!Number.isFinite(v))continue;n++;if(Math.abs(v)<.2)k++}}
    else{const v=API.V?API.V[j*10+a]:NaN;if(Number.isFinite(v)){n=1;k=Math.abs(v)<.2?1:0}}
    if(!n||k/n<lv-1e-9)return false}return true}}
function dieText(d){const n=G3&&G3.counts?G3.counts[d[0]+5*d[1]+25*d[2]]:0,a=aimedDie();return (d[0]===a[0]&&d[1]===a[1]&&d[2]===a[2]?'Λ · ':'')+'X '+zn(d[0])+' · Y '+zn(d[1])+' · Z '+zn(d[2])+' : '+n+' objet'+(n>1?'s':'')}
function glyphTex(T,g){const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle='rgba(255,255,255,.28)';x.fillRect(0,0,128,128);
  x.font='700 74px "IBM Plex Mono",ui-monospace,monospace';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(g,64,70);return new T.CanvasTexture(cv)}
const HOME=[1.7,1.45,4.2];
function init3D(){const T=window.THREE;if(!T){UI.querySelector('#umHcStage').insertAdjacentHTML('beforeend','<div class="mut inc" style="padding:8px">La 3D n’est pas chargée sur cette page.</div>');return}
  if(G3){G3.run=true;resize();loop();return}
  const stage=UI.querySelector('#umHcStage'),r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(Math.min(2,devicePixelRatio||1));r.setClearColor(0x03060b,0);r.domElement.classList.add('hcCanvas');const hcBox=UI.querySelector('#umHcBox');hcBox.insertBefore(r.domElement,hcBox.querySelector('#umHcMode'));
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.05,100);cam.position.set(...HOME);
  const ctl=null;if(ctl){ctl.enableDamping=true;ctl.dampingFactor=.12;ctl.minDistance=2.4;ctl.maxDistance=14;ctl.enablePan=false}
  const root=new T.Group();sc.add(root);
  /* silver edges, hair-thin (Éric, 15 Nov: thin as a hair, silver) */
  root.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(2,2,2)),new T.LineBasicMaterial({color:0xc9d3e0,transparent:true,opacity:.16})));
  /* the tick scales along the three edges of the (+, +, +) corner: every tenth, the zone addresses longer */
  const tk=[];for(let ax=0;ax<3;ax++){const o1=(ax+1)%3,o2=(ax+2)%3;for(let k=-10;k<=10;k++){const L=[-6,-2,2,6].includes(k)?.09:.035,p=[0,0,0];p[ax]=k/10;p[o1]=1;p[o2]=1;const q1=p.slice(),q2=p.slice();q1[o1]=1-L;q2[o2]=1-L;tk.push(...p,...q1,...p,...q2)}}
  const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(tk,3));root.add(new T.LineSegments(tg,new T.LineBasicMaterial({color:0xc9d3e0,transparent:true,opacity:.12})));
  /* the cut planes: the four knife addresses of every axis, drawn on every face */
  const gp=[];for(let n=0;n<3;n++)for(const sg of [1,-1])for(const q of [-.6,-.2,.2,.6]){gp.push(...faceP(n,sg,q,-1,1.001),...faceP(n,sg,q,1,1.001),...faceP(n,sg,-1,q,1.001),...faceP(n,sg,1,q,1.001))}
  const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(gp,3));const cutL=new T.LineSegments(gg,new T.LineBasicMaterial({color:0x5b6f8e,transparent:true,opacity:.10}));root.add(cutL);
  /* the cells that hold an analysis, and the one being worked, drawn on the see-through cube: a tap picks the cell to tweak */
  const cell={};SLOTS.forEach(c=>{const g=.04,ps=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>faceP(c.n,c.s,c.a+i*(.5-g),c.b+j*(.5-g),1.003));
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(ps.flat(),3));geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));geo.setIndex([0,1,2,0,2,3]);
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x8fa3c2,transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false}));m.userData={slot:c};m.visible=false;root.add(m);cell[c.id]=m});
  /* the 125 dice */
  const pick=[],dice=[],bx=new T.BoxGeometry(.4,.4,.4);
  for(let k=0;k<5;k++)for(let j=0;j<5;j++)for(let i=0;i<5;i++){const m=new T.Mesh(bx,new T.MeshBasicMaterial({color:0x8fa3c2,transparent:true,opacity:.2,depthWrite:false}));
    m.position.set(ZCEN[i],ZCEN[j],ZCEN[k]);m.userData={die:[i,j,k]};m.visible=false;root.add(m);dice.push(m)}
  /* axis labels */
  const lab=(t,c)=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.font='700 36px "IBM Plex Mono",monospace';x.textAlign='center';x.textBaseline='middle';x.fillStyle=c;x.fillText(t,32,34);
    const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false}));sp.scale.set(.24,.24,1);return sp};
  AX.forEach((a,i)=>{for(const s of [1,-1]){const p=[0,0,0];p[i]=s*1.3;const l=lab(a+(s>0?'+':'−'),AXC[i]);l.position.set(...p);root.add(l)}});
  /* objects inside; the aimed ones drawn again, larger, in gold */
  /* The current analysis's four knife positions, visible inside the cube; its fixed zone addresses remain. */
  const tugCuts=new T.Group();tugCuts.visible=false;root.add(tugCuts);
  for(let k=0;k<4;k++){
   const mat=new T.MeshBasicMaterial({color:k<2?0xb58091:0x6c9fb5,transparent:true,opacity:.14,side:T.DoubleSide,depthTest:false,depthWrite:false});
   const plane=new T.Mesh(new T.PlaneGeometry(2,2),mat);plane.renderOrder=5;
   const edge=new T.LineSegments(new T.EdgesGeometry(plane.geometry),new T.LineBasicMaterial({color:k<2?0xc995a5:0x89b8ca,transparent:true,opacity:.95,depthTest:false,depthWrite:false}));
   edge.renderOrder=6;plane.add(edge);tugCuts.add(plane);
  }
  const pg=new T.BufferGeometry(),pts=new T.Points(pg,new T.PointsMaterial({size:.035,vertexColors:true,transparent:true,opacity:.22,depthWrite:false}));root.add(pts);
  const tgG=new T.BufferGeometry(),tgP=new T.Points(tgG,new T.PointsMaterial({size:.075,color:0xe8c872,transparent:true,opacity:.95,depthWrite:false}));root.add(tgP);
  const faceCurves=new T.Group();root.add(faceCurves);
  const faceMesh={};
  for(let n=0;n<3;n++)for(const s of [1,-1]){
    const ps=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>faceP(n,s,a,b,1.006));
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(ps.flat(),3));
    geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));geo.setIndex([0,1,2,0,2,3]);
    const cv=document.createElement('canvas');cv.width=512;cv.height=512;
    const tex=new T.CanvasTexture(cv);
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide,depthWrite:false}));
    m.visible=false;m.renderOrder=4;faceCurves.add(m);faceMesh[n+':'+s]={m,cv,tex};
  }
  G3={T,r,sc,cam,ctl,root,tugCuts,faceCurves,faceMesh,dock:null,dockPos:new T.Vector3(),pick,dice,cell,cutL,pts,pg,tgG,counts:new Array(125).fill(0),run:true,ray:new T.Raycaster(),hover:null,goal:null,goalQ:null,nest:null};
  const stageEl=stage,tip=UI.querySelector('#umHcTip');let down=null;
  const hit=e=>{const b=r.domElement.getBoundingClientRect(),m=new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);G3.ray.setFromCamera(m,cam);const hs=G3.ray.intersectObjects(G3.dice.filter(d=>d.visible).concat(Object.values(G3.cell).filter(c=>c.visible)),false);return hs.length?hs[0].object:null};
  on(stageEl,'pointerdown',e=>{down={x:e.clientX,y:e.clientY}});
  on(stageEl,'pointermove',e=>{const o=hit(e);G3.hover=o;const b=stageEl.getBoundingClientRect();
    if(o){const c=o.userData.slot;tip.textContent=c?c.label+' → '+AX[c.axis]+' · '+(cellLayers(c.id).map(l=>label(l.a)).join(' + ')||'en veille'):dieText(o.userData.die);tip.style.display='block';tip.style.left=Math.min(b.width-40,e.clientX-b.left+12)+'px';tip.style.top=(e.clientY-b.top+10)+'px'}else tip.style.display='none';paint3D()});
  on(stageEl,'pointerleave',()=>{tip.style.display='none';G3.hover=null;paint3D()});
  on(stageEl,'pointerup',e=>{if(!down)return;const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y)>5;down=null;if(moved)return;const o=hit(e);if(o){if(o.userData.slot)st().sel=o.userData.slot.id;else st().vox=o.userData.die;paintAll()}});
  on(stageEl,'dblclick',()=>home());
  new ResizeObserver(resize).observe(stage);resize();loop()}
/* the moving cube is as big as the permanent hollow frame and superposed on it */
function fitCube(){if(!G3)return;const T=G3.T;
 const cam=G3.cam.clone();cam.position.set(...HOME).normalize().multiplyScalar(5.4);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
 const ext=s=>{let m=0;const q=G3.root.quaternion;
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){const v=new T.Vector3(x,y,z).applyQuaternion(q).multiplyScalar(s).project(cam);m=Math.max(m,Math.abs(v.x),Math.abs(v.y))}
  return m};
 const room=dockCell()?.86:.88;
 let lo=.5,hi=6;for(let i=0;i<28;i++){const mid=(lo+hi)/2;if(ext(mid)<room)lo=mid;else hi=mid}
 G3.root.scale.setScalar(lo);G3.root.updateMatrixWorld(true);G3.fit=lo}
function orientList(){if(G3.orients)return G3.orients;const T=G3.T,out=[],seen=new Set();
 const key0=()=> '1,0,0|0,1,0';const qs=[new T.Quaternion()];seen.add(key0());
 const rq=m=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().set(m[0][0],m[0][1],m[0][2],0,m[1][0],m[1][1],m[1][2],0,m[2][0],m[2][1],m[2][2],0,0,0,0,1));
 while(qs.length){const q=qs.shift();out.push(q);for(const d of ['right','left','up','down']){const n=rq(ROT[d]).multiply(q);const key=qq=>[new T.Vector3(1,0,0).applyQuaternion(qq),new T.Vector3(0,1,0).applyQuaternion(qq)].map(v=>v.toArray().map(x=>Math.round(x)).join()).join('|');const k=key(n);if(!seen.has(k)){seen.add(k);qs.push(n)}}}
 G3.orients=out;return out}
function nearestOrient(q){const T=G3.T,base=dockQuaternion(SLOTS.find(c=>c.id==='fX+c1')||SLOTS[0]);
 let best=null,bd=-1;for(const o of orientList()){const c=base.clone().multiply(o);const d=Math.abs(c.dot(q));if(d>bd){bd=d;best=c}}return best}
function lockClick(){if(!UI)return;const box=UI.querySelector('#umHcBox'),bar=UI.querySelector('#umHcDock');box.classList.add('locked');bar.classList.remove('click');void bar.offsetWidth;bar.classList.add('click');clearTimeout(G3&&G3.clickT);if(G3)G3.clickT=setTimeout(()=>{bar.classList.remove('click')},420)}

function adoptLockedFace(){
 const f=faceTowardBar();if(!f)return;
 const pick=faceAnalysis(f.n,f.s)||SLOTS.find(c=>c.n===f.n&&c.s===f.s);
 if(pick&&st().sel!==pick.id)st().sel=pick.id;
 if(G3)G3.faceHold=!slotOf(st().sel).a;
 paintAll();
}
function zoneOf(cu,v){
 const xs=[cu.lo,...cu.c,cu.hi];
 if(!Number.isFinite(v))return -1;
 let z=0;if(v<=xs[0])z=0;else if(v>=xs[5])z=4;else{for(let i=0;i<5;i++)if(v<xs[i+1]||i===4){z=i;break}}
 return cu.pol===-1?4-z:z;
}
function warpX(v,src,dst){
 if(!Number.isFinite(v))return dst[0];
 if(v<=src[0])return dst[0];
 if(v>=src[5])return dst[5];
 for(let i=0;i<5;i++){
  if(v<=src[i+1]||i===4){
   const w=src[i+1]-src[i];
   const t=w>0?(v-src[i])/w:.5;
   return dst[i]+t*(dst[i+1]-dst[i]);
  }
 }
 return dst[5];
}
function paintFaceCurves(){
 if(!G3||!G3.faceMesh||!API)return;
 const ZC=API.ZCOL||ZC0,ZN=API.ZN||ZN0;
 for(let n=0;n<3;n++)for(const s of [1,-1]){
  const slot=G3.faceMesh[n+':'+s],cell=faceAnalysis(n,s);
  if(!cell){slot.m.visible=false;continue}
  const o=slotOf(cell.id),cu=ensureCut(o);if(!cu){slot.m.visible=false;continue}
  const cv=slot.cv,x=cv.getContext('2d'),W=cv.width,H=cv.height;
  x.clearRect(0,0,W,H);
  const work0=dockCell()||faceTowardBar();
  const frontDraw=!!work0&&work0.n===n&&work0.s===s;
  const P=pool(o.a),span=(cu.hi-cu.lo)||1,NEG=cu.pol===-1;
  const L=28,w=W-56,top=18,base=300,bandTop=318,bandH=150;
  const lin=v=>{let f=(v-cu.lo)/span;f=Math.max(0,Math.min(1,f));return L+(NEG?1-f:f)*w};
  const fixed=[cu.lo,...[.2,.4,.6,.8].map(q=>cu.lo+q*span),cu.hi];
  const src=[cu.lo,...cu.c,cu.hi];
  const X=v=>lin(warpX(v,src,fixed));
  const e=fixed;
  for(let z=0;z<5;z++){
   const a=lin(e[z]),b=lin(e[z+1]),zi=NEG?4-z:z;
   x.fillStyle=ZC[zi]+(frontDraw?'33':'55');x.fillRect(Math.min(a,b),top,Math.abs(b-a),base-top);
  }
  const NB=48,bins=new Array(NB).fill(0);
  P.forEach(v=>{if(v<cu.lo||v>cu.hi)return;bins[Math.min(NB-1,Math.floor((v-cu.lo)/span*NB))]++});
  const mx=Math.max(1,...bins);
  const pts=bins.map((bn,b)=>{const v=cu.lo+span*(b+.5)/NB;return {v,py:base-(bn/mx)*(base-top-8)}});
  x.beginPath();
  pts.forEach((pt,b)=>{const px=lin(pt.v);b?x.lineTo(px,pt.py):x.moveTo(px,pt.py)});
  x.strokeStyle='rgba(220,230,245,.16)';x.lineWidth=3;x.stroke();
  x.beginPath();
  pts.forEach((pt,b)=>{const px=X(pt.v);b?x.lineTo(px,pt.py):x.moveTo(px,pt.py)});
  x.lineTo(X(pts[pts.length-1].v),base);x.lineTo(X(pts[0].v),base);x.closePath();
  x.fillStyle='rgba(255,255,255,.22)';x.fill();
  x.beginPath();
  pts.forEach((pt,b)=>{const px=X(pt.v);b?x.lineTo(px,pt.py):x.moveTo(px,pt.py)});
  if(frontDraw){x.strokeStyle='rgba(4,8,14,.9)';x.lineWidth=13;x.stroke()}
  x.beginPath();
  pts.forEach((pt,b)=>{const px=X(pt.v);b?x.lineTo(px,pt.py):x.moveTo(px,pt.py)});
  x.strokeStyle=frontDraw?'#ffffff':'#d5deea';x.lineWidth=frontDraw?7:6;x.stroke();
  x.strokeStyle='rgba(233,238,246,.7)';x.lineWidth=2;x.beginPath();x.moveTo(L,base);x.lineTo(L+w,base);x.stroke();
  fixed.slice(1,5).forEach(v=>{const px=lin(v);x.strokeStyle=frontDraw?'#ffffff':'#c5d0e0';x.lineWidth=frontDraw?2:3;x.beginPath();x.moveTo(px,top-8);x.lineTo(px,bandTop+bandH);x.stroke()});
  const counts=[0,0,0,0,0];
  P.forEach(v=>{const z=zoneOf(cu,v);if(z>=0)counts[z]++});
  for(let z=0;z<5;z++){
   const a=lin(e[z]),b=lin(e[z+1]),zi=NEG?4-z:z;
   x.fillStyle=ZC[zi];x.globalAlpha=frontDraw?.92:.55;x.fillRect(Math.min(a,b)+2,bandTop,Math.max(2,Math.abs(b-a)-4),bandH);
   x.globalAlpha=1;
   x.fillStyle='#0b121c';x.font='700 28px "IBM Plex Mono",monospace';x.textAlign='center';
   x.fillText(ZN[zi]+' · '+counts[zi],(a+b)/2,bandTop+78);
  }
  const work=dockCell()||faceTowardBar();
  const front=!!work&&work.n===n&&work.s===s;
  slot.m.material.opacity=front?1:.14;
  slot.m.material.depthWrite=false;
  slot.m.renderOrder=front?8:3;
  slot.tex.needsUpdate=true;slot.m.visible=true;
 }
}
function faceTowardBar(){if(!G3)return null;const T=G3.T,down=new T.Vector3(0,-1,0).applyQuaternion(G3.cam.quaternion);let best=null,bd=-2;
 SLOTS.forEach(c=>{if(c.q!==0)return;const n=new T.Vector3();n.setComponent(c.n,c.s);n.applyQuaternion(G3.root.quaternion);const d=n.dot(down);if(d>bd){bd=d;best=c}});return best}
function resize(){if(!G3)return;const el=UI.querySelector('#umHcStage'),box=UI.querySelector('#umHcBox'),w=box.clientWidth||1,h=box.clientHeight||1,inner=el.clientHeight||h*.64;G3.r.setSize(w,h,false);G3.cam.aspect=w/h;G3.cam.fov=2*Math.atan(Math.tan(18*Math.PI/180)*h/inner)*180/Math.PI;G3.cam.updateProjectionMatrix();fitCube()}
/* Docking changes only the view; clearing A restores the existing orientation. */
function dockCell(){if(!API)return null;const h=st(),c=SLOTS.find(x=>x.id===h.sel);return c&&slotOf(c.id).a?c:null}
function dockQuaternion(c){
 const T=G3.T,N=new T.Vector3();N.setComponent(c.n,c.s);
 const Y=N.clone().negate(),X=new T.Vector3();X.setComponent((c.n+1)%3,1);
 const Z=new T.Vector3().crossVectors(X,Y);
 const m=new T.Matrix4().set(X.x,X.y,X.z,0,Y.x,Y.y,Y.z,0,Z.x,Z.y,Z.z,0,0,0,0,1);
 const cam=new T.PerspectiveCamera();cam.position.set(...HOME).normalize().multiplyScalar(5.4);cam.lookAt(0,0,0);
 const q=cam.quaternion.clone().multiply(new T.Quaternion().setFromRotationMatrix(m));
 const up=new T.Vector3(0,1,0).applyQuaternion(cam.quaternion);
 const right=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion);
 const yaw=new T.Quaternion().setFromAxisAngle(up,10*Math.PI/180);
 const pitch=new T.Quaternion().setFromAxisAngle(right,-6*Math.PI/180);
 return pitch.multiply(yaw).multiply(q);
}
function placeDock(){
 if(!G3||!G3.dock)return;const T=G3.T,c=SLOTS.find(x=>x.id===G3.dock);
 const cam=new T.PerspectiveCamera(G3.cam.fov,G3.cam.aspect,.05,100);cam.position.set(...HOME).normalize().multiplyScalar(5.4);cam.lookAt(0,0,0);cam.updateMatrixWorld(true);
 const q=dockQuaternion(c),down=new T.Vector3(0,-1,0).applyQuaternion(cam.quaternion);
 const lowest=d=>{let low=1;for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){const v=new T.Vector3(x,y,z).applyQuaternion(q).addScaledVector(down,d).project(cam);low=Math.min(low,v.y)}return low};
 let lo=0,hi=5;for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(lowest(mid)>-1)lo=mid;else hi=mid}
 G3.dockPos.copy(down.multiplyScalar(lo));
}
function barMarks(){
 const bar=UI.querySelector('#umHcDock');bar.querySelectorAll('i,b').forEach(e=>e.remove());
 const c=dockCell();if(!c)return;const o=slotOf(c.id),cu=ensureCut(o),span=(cu.hi-cu.lo)||1,pol=cu.pol===-1;
 const X=v=>{let f=(v-cu.lo)/span;f=Math.max(0,Math.min(1,f));return (pol?1-f:f)*100};
 [.2,.4,.6,.8].forEach(q=>{const i=document.createElement('i');i.className='fixed';i.style.left=((pol?1-q:q)*100)+'%';bar.appendChild(i)});
}
function syncDock(){
 if(!UI||!API)return;const c=dockCell(),bar=UI.querySelector('#umHcDock'),txt=UI.querySelector('#umHcDockTxt');
 const text=c?label(slotOf(c.id).a):'';
 txt.textContent=c?c.label+' · '+text:'';bar.title=c?c.label+' → '+AX[c.axis]+' · '+text:'';
 bar.classList.toggle('docked',!!c);bar.style.setProperty('--dockcol',c?AXC[c.axis]:'#6f8fb0');
 barMarks();
 if(!G3)return;const id=c?c.id:null;
 if(c)G3.faceHold=false;
 if(G3.dock!==id){G3.dock=id;
  if(!c&&G3.faceHold){/* rotated onto a face with no analysis: keep the lock */}
  else {home();
  if(c){G3.goalQ=dockQuaternion(c)}else setGoal(false);}
  if(!c&&G3.faceHold){}
  else G3.dockAnim={start:performance.now(),pos:G3.root.position.clone(),q:G3.root.quaternion.clone(),cam:G3.cam.position.clone()};
  if(c)lockClick()}
}
function paintTugCuts(){
 if(!G3||!API)return;const g=G3.tugCuts;g.visible=false;return;
 const c=dockCell();if(!c)return;
 const o=slotOf(c.id),cu=ensureCut(o),span=cu.hi-cu.lo,pol=cu.pol===-1?-1:1;
 g.children.forEach((plane,k)=>{
  const v=span>0?-1+2*(cu.c[k]-cu.lo)/span:KN[k+1],pos=Math.max(-1,Math.min(1,v))*pol;
  plane.position.set(0,0,0);plane.position.setComponent(c.axis,pos);plane.rotation.set(0,0,0);
  if(c.axis===0)plane.rotation.y=Math.PI/2;else if(c.axis===1)plane.rotation.x=Math.PI/2;
  const n=pol===-1?3-k:k,col=n<2?0xb58091:0x6c9fb5;
  plane.material.color.setHex(col);plane.children[0].material.color.setHex(col);
 });
}
function setGoal(now){if(!G3)return;const T=G3.T,R=st().R,m=new T.Matrix4().set(R[0][0],R[0][1],R[0][2],0,R[1][0],R[1][1],R[1][2],0,R[2][0],R[2][1],R[2][2],0,0,0,0,1);
  G3.goalQ=new T.Quaternion().setFromRotationMatrix(m);if(now)G3.root.quaternion.copy(G3.goalQ)}
function home(){if(!G3)return;G3.goal=new G3.T.Vector3(...HOME).normalize().multiplyScalar(5.4)}
function nest(){if(!G3)return;const T=G3.T;if(G3.nest){G3.root.remove(G3.nest);G3.nest.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}
  const g=new T.Group(),box=(lo,hi,col,op)=>{const s=hi-lo,c=(hi+lo)/2,l=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(s,s,s)),new T.LineBasicMaterial({color:col,transparent:true,opacity:op}));l.position.set(c,c,c);g.add(l)};
  if(st().mode==='centre'){box(-.6,.6,0x8fa3c2,.3);box(-.2,.2,0xe8c872,.75)}else{[[-.6,.14],[-.2,.2],[.2,.28]].forEach(([b,op])=>box(b,1,0x8fa3c2,op));box(.6,1,0xe8c872,.75)}
  G3.root.add(g);G3.nest=g}
/* the aimed zone: in the corner, the best zone on all three axes; centred, the middle zone on all three */
function inTarget(p,mode){return (mode||st().mode)==='centre'?p.every(x=>Math.abs(x)<.2):p.every(x=>x>=.6)}
function loop(){if(!G3||!G3.run)return;requestAnimationFrame(loop);if(G3.goal){G3.cam.position.lerp(G3.goal,.14);if(G3.cam.position.distanceTo(G3.goal)<.01)G3.goal=null}
  if(G3.dockAnim){const A=G3.dockAnim;if(A.u==null)A.u=0;const raw=Math.min(1,(performance.now()-A.start)/320);A.u=Math.min(raw,A.u+.16);const u=A.u,e=1-Math.pow(1-u,3);
    G3.root.position.set(0,0,0);
    if(G3.goalQ)G3.root.quaternion.copy(A.q).slerp(G3.goalQ,e);
    if(G3.goal)G3.cam.position.copy(A.cam).lerp(G3.goal,e);
    if(u===1){G3.dockAnim=null;G3.goalQ=null;G3.goal=null;fitCube();if(G3.snapLock){G3.snapLock=false;lockClick()}
    if(G3.pendingFace){G3.pendingFace=false;adoptLockedFace()}}}

  else{
    if(G3.goalQ){G3.root.quaternion.slerp(G3.goalQ,.2);if(Math.abs(G3.root.quaternion.dot(G3.goalQ))>.99999){G3.root.quaternion.copy(G3.goalQ);G3.goalQ=null}}
    G3.root.position.set(0,0,0);
  }
  G3.cam.lookAt(0,0,0);if(G3.ctl){G3.ctl.target.set(0,0,0);G3.ctl.update()}G3.r.render(G3.sc,G3.cam)}
function paint3D(){if(!G3||!API)return;const h=st();paintTugCuts();
  const S=API.S,V=API.V,N1=API.N1,Fq=API.F,lines=[0,1,2].map(a=>h.scope[a]&&activeSlots(a).length?axisLine(a):null),pos=[],col=[],tp=[],ZC=API.ZCOL||ZC0,zc=ZC.map(c=>new G3.T.Color(c)),ndl=needleFn();
  for(let i=0;i<N1;i++){const j=i*Fq+S.T1;const p=[0,1,2].map(a=>lines[a]?lines[a][j]:(V?V[j*10+a]:NaN));if(!p.every(Number.isFinite))continue;if(API.PRES&&!API.PRES[j]&&!lines.some(Boolean))continue;
    pos.push(p[0]*.97,p[1]*.97,p[2]*.97);if(h.mode==='centre'?ndl(j):inTarget(p,h.mode))tp.push(p[0]*.97,p[1]*.97,p[2]*.97);const m=(p[0]+p[1]+p[2])/3,z=m<-.6?0:m<-.2?1:m<.2?2:m<.6?3:4,c=zc[z];col.push(c.r*.6+.4,c.g*.6+.4,c.b*.6+.4)}
  G3.pg.setAttribute('position',new G3.T.Float32BufferAttribute(pos,3));G3.pg.setAttribute('color',new G3.T.Float32BufferAttribute(col,3));G3.pg.computeBoundingSphere();
  G3.tgG.setAttribute('position',new G3.T.Float32BufferAttribute(tp,3));G3.tgG.computeBoundingSphere();
  SLOTS.forEach(c=>{const m=G3.cell[c.id],set=cellLayers(c.id).length>0,cur=h.sel===c.id,live=h.scope[c.axis];m.visible=set||cur;if(!m.visible)return;
    m.material.color.set(cur?'#e8c872':AXC[c.axis]);m.material.opacity=((cur?.5:.32)*(live?1:.5)+(G3.hover===m?.2:0))*.28});
  /* cut, slice, dice */
  const P3=[];for(let t=0;t<pos.length;t+=3)P3.push([pos[t]/.97,pos[t+1]/.97,pos[t+2]/.97]);const C=G3.counts=diceCounts(P3),mx=Math.max(1,...C),aim=aimedDie(h.mode),vx=h.vox||aim,sa=SLOTS.find(x=>x.id===h.sel).axis;
  G3.dice.forEach(m=>{const [i,j,k]=m.userData.die,n=C[i+5*j+25*k],isAim=i===aim[0]&&j===aim[1]&&k===aim[2],isSel=i===vx[0]&&j===vx[1]&&k===vx[2];
    const inSlab=[i,j,k][sa]===vx[sa];m.visible=h.cut!=='cut'&&n>0&&(h.cut==='dice'||inSlab);if(!m.visible)return;
    const sc=.3+.62*Math.sqrt(n/mx);m.scale.setScalar(sc);const sh=shellOf(i,j,k,h.mode);
    m.material.color.set(isAim?'#e8c872':isSel?'#ffffff':'#8fa3c2');m.material.opacity=Math.min(.92,(isAim||isSel?.55:.12+.4*n/mx)*(1-.1*Math.min(sh,4))+(G3.hover===m?.2:0))*.22});
  paintFaceCurves();
  const ZCd=API.ZCOL||ZC0;
  G3.dice.forEach(m=>{const [i,j,k]=m.userData.die;if(i===j&&j===k){m.visible=true;m.scale.setScalar(.92);m.material.color.set(ZCd[i]);m.material.opacity=.10}});
  G3.pts.visible=h.cut==='cut';G3.tgG&&(G3.tgG.drawRange.count=Infinity);
  const ve=UI&&UI.querySelector('#umHcVox');if(ve)ve.textContent=h.cut==='cut'?'Cut : les plans de coupe, quatre bornes par axe ; les objets à leur adresse.':(h.cut==='slice'?'Tranche '+AX[sa]+' '+zn(vx[sa])+' · ':'')+'Dé choisi : '+dieText(vx);
  const el=UI&&UI.querySelector('#umHcTg');if(el){el.textContent='Λ '+tp.length/3+(h.mode==='centre'?' · '+Math.round((h.accept||1)*100)+' %':'');el.style.color=tp.length?'#e8c872':''}}

/* ---------------- bridge: every copy of the engine hands its state here at each boot ---------------- */
function bridge(api){API=api;if(UI)closeWin();mountBtn();
  const t=document.getElementById('gtitle');if(t&&!t.__umHcObs){t.__umHcObs=new MutationObserver(paintBtn);t.__umHcObs.observe(t,{childList:true,characterData:true,subtree:true})}
  const rk=document.getElementById('rack');if(rk&&!rk.__umHcObs){rk.__umHcObs=new MutationObserver(paintBtn);rk.__umHcObs.observe(rk,{attributes:true,subtree:true,attributeFilter:['aria-expanded','aria-pressed']})}
  /* /um/hypercube/ opens the Hub with ?hypercube=X (or Y, Z): the window opens from that axis, as a click on its option would */
  try{const p=new URLSearchParams(location.search).get('hypercube');const k=p==null?-1:'XYZ'.indexOf(String(p).toUpperCase())>=0?'XYZ'.indexOf(String(p).toUpperCase()):['0','1','2'].indexOf(p);
    if(k>=0&&!bridge.auto){bridge.auto=true;setTimeout(()=>{try{API.S.open=k;API.refreshRack&&API.refreshRack();API.drawGauss&&API.drawGauss()}catch(e){}openWin(k)},700)}}catch(e){}
}
bridge.isHC=true;window.__umHCBridge=bridge;
window.__umHC={needleFn,moveKnife,slideFrame,slots:SLOTS,cells:SLOTS,faces:FACES,faceAt,wallCells,turn,inTarget,rot:ROT,mm,diceCounts,shellOf,aimedDie,state:()=>st(),apply,remove,open:k=>openWin(k==null?openAxis():k),close:closeWin,axisLine,api:()=>API,view:()=>{if(!G3)return null;const T=G3.T;G3.root.updateMatrixWorld(true);G3.cam.updateMatrixWorld(true);return {dock:G3.dock,position:G3.root.position.toArray(),quaternion:G3.root.quaternion.toArray(),cameraDown:new T.Vector3(0,-1,0).applyQuaternion(G3.cam.quaternion).toArray(),normal:G3.dock?(()=>{const c=SLOTS.find(x=>x.id===G3.dock),v=new T.Vector3();v.setComponent(c.n,c.s);return v.applyQuaternion(G3.root.quaternion).toArray()})():null,corners:[-1,1].flatMap(x=>[-1,1].flatMap(y=>[-1,1].map(z=>new T.Vector3(x,y,z).applyMatrix4(G3.root.matrixWorld).project(G3.cam).toArray()))),cutsVisible:G3.tugCuts.visible,cuts:G3.tugCuts.children.map(p=>p.position.toArray())}}};
const q=window.__umHCQ;if(q&&q.length)bridge(q[q.length-1]);
})();
