/* Proposed addition (Éric, voice, 31 Dec 2026, 1 h 35, 2 h 13, 2 h 14): the Class 4 central object gets the living ghosts.
   Node only (no browser): c4LiveStep is lifted from um/engine/engine.js and run on a cycloid-timed test orbit.
   Checks: n copies at equal steps of time; copy k takes its attributes at play·(1 − k/n), so the tail carries T₀;
   the trail length along the path stays between the minimum (n half-object gaps) and the maximum (10 objects) and grows with the
   ghost volume (×0.25 → minimum, ×16 → maximum); never before T₀; a gain is spread near the head and bunched at the tail (the object
   started fast), a loss the reverse. Usage: node um/seed/c4-living-ghosts.test.cjs */
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=fs.readFileSync(path.join(__dirname,'../engine/engine.js'),'utf8');
const a=src.indexOf('function c4LiveStep('),b=src.indexOf('function c4GhostFrame(');
if(a<0||b<a){console.log('FAIL c4LiveStep not found');process.exit(1)}
let bad=0,n=0;const ck=(name,ok,info)=>{n++;if(!ok)bad++;console.log((ok?'ok   ':'FAIL ')+name+(info!=null?' — '+info:''))};
const CYC=t=>t-Math.sin(2*Math.PI*t)/(2*Math.PI); /* cycloid timing: slow at both ends */
const gainE=t=>1-Math.pow(1-t,2),lossE=t=>t*t;   /* gain: fast then soft; loss: slow then fast */
function run(ease,gAll,play,count,full){
  const N=400,pts=[];for(let i=0;i<=N;i++){const s=ease(i/N);pts.push([0.4*s,0.1*s,0])}
  const at=u=>{const x=Math.max(0,Math.min(1,u))*N,i=Math.min(N-1,Math.floor(x)),f=x-i,p=pts[i],q=pts[i+1];return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,p[2]+(q[2]-p[2])*f]};
  const ctx={Math,S:{gAll},C4O:{R:.012},core:{scale:{x:1}},Array,C4_FULL_RUN:full!==false};vm.createContext(ctx);
  vm.runInContext(src.slice(a,b)+';this.c4LiveStep=c4LiveStep;',ctx);
  return ctx.c4LiveStep({pts,at},at(play),play,count);
}
for(const [name,ease] of [['gain',gainE],['loss',lossE],['cycloid',CYC]]){
  const st=run(ease,1,1,5);
  ck(name+': 5 copies',st.copies.length===5,st.copies.length);
  const gaps=st.copies.map((c,i)=>(i?st.copies[i-1].day:st.play)-c.day);
  ck(name+': equal steps of time',Math.max(...gaps)-Math.min(...gaps)<1e-9,gaps.map(x=>x.toFixed(4)).join(' '));
  ck(name+': copy k attributes at play·(1 − k/5), tail = T₀',st.copies.every(c=>Math.abs(c.u-st.play*(1-c.k/5))<1e-12)&&st.copies[4].u===0);
  ck(name+': never before T₀',st.copies.every(c=>c.day>=-1e-12));
  ck(name+': min ≤ target ≤ max',st.lenMin<=st.lenTarget+1e-12&&st.lenTarget<=st.lenMax+1e-12,[st.lenMin,st.lenTarget,st.lenMax].map(x=>x.toFixed(4)).join(' ≤ '));
  ck(name+': live flag',st.live===1);
}
/* Éric, 31 Dec 2026, 17:13 (« a complete lecture »): the ghosts cover the whole run, the tail is the starting object in place and attributes. */
for(const [name,ease] of [['gain',gainE],['loss',lossE],['cycloid',CYC]])for(const g of [.25,1,16])for(const play of [.3,.8,1]){const st=run(ease,g,play,5);
 const L=Math.min(st.path,st.lenMax),P=[st.obj,...st.copies.map(c=>c.pos)];
 /* 1 Jan 2027 (Éric): whole run, capped at 10 object lengths behind the living object; ghosts at equal time steps inside; attributes at the 20 % marks of the run */
 ck(name+' ×'+g+' at '+play+': trail = whole run capped at 10 object lengths',st.path<=st.lenMax+1e-12?Math.abs(st.span-play)<1e-12:st.span<play,'path '+st.path.toFixed(3)+' cap '+st.lenMax.toFixed(3)+' span '+st.span.toFixed(3));
 ck(name+' ×'+g+' at '+play+': each ghost carries the attributes of its 20 % mark, the last one the starting state',st.copies.every(c=>Math.abs(c.u-play*(1-c.k/5))<1e-12)&&st.copies[4].u===0);}
/* Legacy 2 h 13 range, kept behind C4_FULL_RUN = false */
{const lo=run(CYC,.25,1,5,false),hi=run(CYC,16,1,5,false),mid=run(CYC,1,1,5,false);
 ck('volume ×0.25 → minimum',Math.abs(lo.lenTarget-lo.lenMin)<1e-12);
 ck('volume ×16 → maximum',Math.abs(hi.lenTarget-hi.lenMax)<1e-12);
 ck('volume ×1 → one third of the range',Math.abs(mid.lenTarget-(mid.lenMin+(mid.lenMax-mid.lenMin)/3))<1e-12);
 ck('longer trail with more ghost volume',lo.span<mid.span&&mid.span<=hi.span,[lo.span,mid.span,hi.span].map(x=>x.toFixed(4)).join(' < '));}
{const g=run(gainE,16,1,5),l=run(lossE,16,1,5);
 const sp=st=>st.copies.map((c,i)=>{const p=i?st.copies[i-1].pos:st.obj,q=c.pos;return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])});
 const sg=sp(g),sl=sp(l);
 ck('gain: spacing shrinks toward the head (lands softly)',sg[0]<sg[sg.length-1],sg.map(x=>x.toFixed(4)).join(' '));
 ck('loss: spacing grows toward the head (accelerates)',sl[0]>sl[sl.length-1],sl.map(x=>x.toFixed(4)).join(' '));}
{const z=run(CYC,1,1,0);ck('count 0 → no copies',z.copies.length===0);
 const t=run(CYC,1,1,10);ck('count 10 → 10 copies',t.copies.length===10);}
console.log(bad?bad+' of '+n+' failed':'all '+n+' passed');process.exit(bad?1:0);
