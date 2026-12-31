// v22.21: Finance short ghosts rebuild after the 800 ms bloom, including while paused.
// node um/seed/finance-bloom-ghosts.test.cjs
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(path.join(__dirname,'../engine/engine.js'),'utf8');
const a=src.indexOf("let bloomLevel=0,bloomPrev=0,bloomT0=0;");
const b=src.indexOf("  window.__umBloomInfo=",a);
assert(a>=0&&b>a);
function setup(id){
  let now=1000,timers=[],draws=[];
  const c={SYS:{id},TWO:true,S:{sghost:true,playing:false},alive:true,dirty:false,window:{},
    performance:{now:()=>now},
    setTimeout:(f,ms)=>{const t={f,at:now+ms};timers.push(t);return t},
    clearTimeout:t=>{timers=timers.filter(x=>x!==t)}};
  vm.createContext(c);
  c.buildShortGhost=()=>draws.push(vm.runInContext('bloomK(bloomLevel)',c));
  vm.runInContext(src.slice(a,b)+"\n}",c);
  return {c,draws,advance:ms=>{now+=ms;const due=timers.filter(t=>t.at<=now);timers=timers.filter(t=>t.at>now);due.forEach(t=>t.f())}};
}
let x=setup('world');
x.c.window.__umSetBloom(1);
assert.deepEqual(x.draws,[0]);
x.advance(799);assert.equal(x.draws.length,1);
x.advance(11);assert.deepEqual(x.draws,[0,1]);
x.c.window.__umSetBloom(2);
x.advance(300);x.c.window.__umSetBloom(3);
x.advance(810);assert.deepEqual(x.draws,[0,1,0,0,1]);
x.c.S.sghost=false;x.c.window.__umSetBloom(4);x.advance(810);
assert.equal(x.draws.length,5);
x=setup('world');x.c.window.__umSetBloom(1);x.c.alive=false;x.advance(810);
assert.deepEqual(x.draws,[0]);
x=setup('art');assert.equal(x.c.window.__umSetBloom,undefined);
console.log('finance-bloom-ghosts: ok');
