// Zoom fix (Claude, 1 Jan 2027): the fiche's « Réécrire le système à ce niveau » button (data-scope) must reach the zoom setScope(ci),
// not the Volume scope function, which used to share its name in the same scope and replaced it. node um/seed/scope-zoom.test.cjs
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..');
let bad=0;const ck=(n,ok)=>{bad+=!ok;console.log((ok?'ok   ':'FAIL ')+n)};
const FILES=['engine/engine.js','engine/manifestation-engine.html',...fs.readdirSync(path.join(ROOT,'door/systems')).map(d=>'door/systems/'+d+'/index.html').filter(f=>fs.existsSync(path.join(ROOT,f)))];
for(const f of FILES){const t=fs.readFileSync(path.join(ROOT,f),'utf8');
  const decl=[...t.matchAll(/^function setScope\(([^)]*)\)\{/gm)];
  ck(f+': one function named setScope',decl.length===1);
  if(!decl.length)continue;
  ck(f+': setScope is the zoom (takes a card index, builds SCOPE)',decl.length===1&&decl[0][1]==='ci'&&/function setScope\(ci\)\{[\s\S]{0,200}?SCOPE=new Uint8Array\(NF\)/.test(t));
  ck(f+': the fiche\'s data-scope buttons call setScope with the card index',/\[data-scope\]'\)\.forEach\(b=>b\.addEventListener\('click',\(\)=>setTimeout\(\(\)=>setScope\(\+b\.dataset\.scope\),0\)\)\)/.test(t));
  // Run the functions as the page declares them (same scope, in order): the last declaration of a name is the one a call reaches.
  const src=[...t.matchAll(/^function (setScope|setVolScope)\(([^)]*)\)\{[\s\S]*?\n\}/gm)].map(m=>m[0]).join('\n');
  const el={style:{}},nop=()=>{};let reb=0,r={};
  try{r=new Function('CARDS','NF','F','S','finishVol','paintScope','$','rebuild','select','drawGauss',`let SCOPE=null,SCOPEC=-1;${src}
    setScope(0);return {SCOPEC,n:SCOPE?SCOPE.reduce((a,b)=>a+b,0):0};`)([{members:[1,2]}],6,2,{},nop,nop,()=>el,()=>reb++,nop,nop)}catch(e){r={err:e.message}}
  ck(f+': a click on the zoom of card 0 rewrites the system on its 2 members (4 takes) and rebuilds it',r.SCOPEC===0&&r.n===4&&reb===1);
  if(t.includes("$('vol-scope-'+k)")){
    ck(f+': the Volume scope buttons call setVolScope',/\['all','c1','c2'\]\.forEach\(k=>\{const b=\$\('vol-scope-'\+k\);if\(b\)b\.addEventListener\('click',\(\)=>setVolScope\(k\)\)\}\)/.test(t));
    const S={};let v;try{v=new Function('S','finishVol','paintScope','$',`${src};setVolScope('c2');return S.volScope;`)(S,()=>{},()=>{},()=>null)}catch(e){v=e.message}
    ck(f+': setVolScope still sets the Volume scope',v==='c2');
  }
}
console.log(bad?bad+' FAIL':'all ok');process.exit(bad?1:0);
