// Browser test, v21.41 correction — Éric, voice, 5 Dec 2026, 0 h 07 (Toronto):
// ✉ Invitation sits on the right side of the top bar, right-aligned, not above the icons column.
// The copy in Outils · Portes stays. Usage: node invite-topbar.browser.test.cjs URL
const {chromium}=require('playwright');
const URL=process.argv[2];if(!URL){console.error('usage: URL');process.exit(2)}
(async()=>{
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
  for(const vp of [{n:'desk',width:1500,height:950},{n:'phone',width:390,height:844}]){
    const p=await b.newPage({viewport:{width:vp.width,height:vp.height}});
    const errs=[];p.on('pageerror',e=>errs.push(String(e)));
    await p.goto(URL+'#travel-us-fares',{waitUntil:'load',timeout:120000});
    await p.waitForFunction(()=>window.__umAggSys&&window.__umAggSys()==='travel-us-fares',null,{timeout:90000});
    await p.waitForTimeout(2500);
    const r=await p.evaluate(()=>{
      const inv=document.getElementById('um-invite-left');
      const first=document.getElementById('um-invite-first');
      const bar=document.getElementById('um-universes');
      const left=document.getElementById('left');
      const ir=inv&&inv.getBoundingClientRect();
      const br=bar&&bar.getBoundingClientRect();
      const lr=left&&left.getBoundingClientRect();
      const overlap=ir&&lr&&ir.width>0&&lr.width>0&&!(ir.right<=lr.left+1||ir.left>=lr.right-1||ir.bottom<=lr.top+1||ir.top>=lr.bottom-1);
      const vis=el=>{if(!el)return false;const r=el.getBoundingClientRect();const s=getComputedStyle(el);return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'};
      return {
        parent:inv&&inv.parentNode&&inv.parentNode.id,
        inLeft:!!document.querySelector('#left #um-invite-left'),
        href:inv&&inv.getAttribute('href'),
        text:inv&&inv.textContent,
        inv:ir&&{x:Math.round(ir.x),y:Math.round(ir.y),w:Math.round(ir.width),h:Math.round(ir.height),right:Math.round(ir.right),left:Math.round(ir.left)},
        bar:br&&{x:Math.round(br.x),y:Math.round(br.y),w:Math.round(br.width),right:Math.round(br.right)},
        icons:lr&&{x:Math.round(lr.x),w:Math.round(lr.width),right:Math.round(lr.right),top:Math.round(lr.top),bottom:Math.round(lr.bottom)},
        vis:vis(inv),
        firstPresent:!!first,
        firstHref:first&&first.getAttribute('href'),
        overlap,
        rightAligned:ir&&br&&(br.right-ir.right)<=8,
        mid:br&&ir&&ir.left>(br.left+br.right)/2
      };
    });
    console.log('==',vp.n,JSON.stringify(r));
    ok(errs.length===0,vp.n+' no page error '+errs.join(';'));
    ok(r.parent==='um-universes'&&r.vis,vp.n+' Invitation is in the top bar #um-universes and visible');
    ok(!r.inLeft,vp.n+' Invitation is not in the icons column #left');
    ok(r.href==='/um/door/invite-email-v2/'&&/Invitation/.test(r.text||''),vp.n+' same link and label');
    ok(!r.overlap,vp.n+' Invitation does not overlap the icons column');
    ok(r.rightAligned,vp.n+' Invitation is right-aligned in the top bar (right edge within 8 px of the bar)');
    ok(r.mid,vp.n+' Invitation sits on the right half of the top bar');
    ok(r.firstPresent&&r.firstHref==='/um/door/invite-email-v2/',vp.n+' Invitation in Outils · Portes is kept');
    await p.close();
  }
  await b.close();
  if(fails){console.log(fails+' failed');process.exit(1)}
  console.log('ALL OK');
})();
