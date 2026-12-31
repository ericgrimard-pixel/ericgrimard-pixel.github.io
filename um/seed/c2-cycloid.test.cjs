// v22.21 C2 (Éric, voice, 31 Dec 2026, 0 h 34): a strong gain starts fast and lands softly, a strong loss starts slowly and crashes,
// everywhere the cycloid half-arch runs. node um/seed/c2-cycloid.test.cjs
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..');
let bad=0;const ck=(n,ok)=>{bad+=!ok;console.log((ok?'ok   ':'FAIL ')+n)};
const FILES=['engine/engine.js','engine/manifestation-engine.html',...fs.readdirSync(path.join(ROOT,'door/systems')).map(d=>'door/systems/'+d+'/index.html').filter(f=>fs.existsSync(path.join(ROOT,f)))];
for(const f of FILES){const t=fs.readFileSync(path.join(ROOT,f),'utf8');
  const c=t.match(/const cyc=t=>[^;]+;/),y=t.match(/function CY\(a,b,t\)\{[^\n]*?return a\}/);
  ck(f+': cycloid found',!!(c&&y));if(!(c&&y))continue;const CY=new Function(c[0]+y[0]+';return CY;')();
  ck(f+': gain is past half at a quarter (starts fast)',CY(0,1,.25)>.45);ck(f+': gain lands softly (95 % by t = 0.75)',CY(0,1,.75)>.95);
  ck(f+': loss has barely left at a quarter (starts slowly)',CY(1,0,.25)>.95);ck(f+': loss crashes at the end',CY(1,0,.75)<.55);
  ck(f+': ends unchanged and a still axis stays still',CY(0,1,0)===0&&Math.abs(CY(0,1,1)-1)<1e-12&&CY(1,0,1)<1e-12&&CY(.3,.3,.5)===.3);}
const a=fs.readFileSync(path.join(ROOT,'js/app.js'),'utf8');const m=a.match(/const CIN=[^\n]*\n[^\n]*\n/),r=a.match(/const ARCH_V201=(true|false)/);
ck('js/app.js: ARCH_V201 is true (rise = ease-out)',r&&r[1]==='true');
const fo=fs.readFileSync(path.join(ROOT,'..','bbb-0.6','nucleus','um_core.f90'),'utf8');
ck('bbb-0.6 NUCLEUS: dd > 0 takes 1 - um_cyc(1 - s)',/if \(dd > 0d0\) then\s*\n\s*z = z0 \+ dd\*\(1d0 - um_cyc\(1d0 - s\)\)/.test(fo));
console.log(bad?bad+' FAIL':'all ok');process.exit(bad?1:0);
