// v22.21 (Éric, voice, 31 Dec 2026): the wheel and the arrow keys step the analysis list (A #asel, C #gCmp) one analysis at a time,
// applying each as a click does. No browser needed: node um/seed/analysis-wheel.test.cjs
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
const FILES=['engine/engine.js','engine/manifestation-engine.html',...fs.readdirSync(path.join(ROOT,'door/systems')).map(d=>'door/systems/'+d+'/index.html').filter(f=>fs.existsSync(path.join(ROOT,f)))];
let bad=0;const ck=(n,ok)=>{bad+=!ok;console.log((ok?'ok   ':'FAIL ')+n)};
function harness(src){
  const L={};const document={addEventListener:(t,f)=>{L[t]=f}};
  function Sel(id,vals){const opts=vals.map(v=>({value:v,disabled:false}));const s={id,disabled:false,options:opts,selectedIndex:0,changes:[],
    closest:q=>q.split(',').includes('#'+id)?s:null,dispatchEvent:e=>{s.changes.push(opts[s.selectedIndex].value);return true}};return s}
  let now=1000;const ctx={document,window:{},Date:{now:()=>now},Event:function(t,o){this.type=t},Math};
  vm.runInNewContext(src,ctx);
  const wheel=(s,dy,mode=0)=>{let p=false;L.wheel({target:s,deltaY:dy,deltaMode:mode,preventDefault:()=>{p=true}});now+=50;return p};
  const key=(s,k)=>{let p=false;L.keydown({target:s,key:k,preventDefault:()=>{p=true}});return p};
  const other={closest:()=>null};
  return {Sel,wheel,key,other,L,tick:ms=>{now+=ms}};
}
for(const f of FILES){
  const t=fs.readFileSync(path.join(ROOT,f),'utf8');
  const a=t.indexOf('(function(){const SEL='),b=t.indexOf('/* UM_WHEEL_PICK_END */');
  ck(f+': wheel block present once',a>0&&b>a&&t.indexOf('UM_WHEEL_PICK_BEGIN')===t.lastIndexOf('UM_WHEEL_PICK_BEGIN'));
  if(!(a>0&&b>a))continue;
  const H=harness(t.slice(a,b));
  const s=H.Sel('asel',['ret1','vol20','lvol','tv1']);
  ck(f+': one wheel notch down moves to the next analysis and applies it',H.wheel(s,100)&&s.selectedIndex===1&&s.changes.join()==='vol20');
  H.wheel(s,100);ck(f+': next notch, next analysis',s.selectedIndex===2&&s.changes.length===2);
  H.wheel(s,-100);ck(f+': notch up goes back one',s.selectedIndex===1&&s.changes.at(-1)==='vol20');
  for(let i=0;i<6;i++)H.wheel(s,4);ck(f+': small trackpad deltas add up to one step',s.selectedIndex===1&&s.changes.length===3);
  for(let i=0;i<7;i++)H.wheel(s,8);ck(f+': ... and step once they reach a notch',s.selectedIndex===2);
  H.tick(1000);s.selectedIndex=3;const n=s.changes.length;H.wheel(s,100);ck(f+': stops at the end of the list, no extra change',s.selectedIndex===3&&s.changes.length===n);
  ck(f+': ArrowUp steps and applies',H.key(s,'ArrowUp')&&s.selectedIndex===2&&s.changes.at(-1)==='lvol');
  ck(f+': other keys are left alone',!H.key(s,'Enter')&&s.selectedIndex===2);
  const c=H.Sel('gCmp',['','clk:vol','ret1']);H.tick(1000);
  H.wheel(c,100);ck(f+': C list skips nothing real, steps from the placeholder to the first analysis',c.selectedIndex===1&&c.changes.join()==='clk:vol');
  H.tick(1000);H.wheel(c,-100);ck(f+': C list never steps back onto the empty placeholder',c.selectedIndex===1);
  ck(f+': wheel elsewhere is left alone (page scrolls)',!H.wheel(H.other,100));
  const d=H.Sel('asel',['a','b']);d.disabled=true;H.tick(1000);H.wheel(d,100);ck(f+': a disabled list does not move',d.selectedIndex===0&&!d.changes.length);
}
console.log(bad?bad+' FAIL':'all ok');process.exit(bad?1:0);
