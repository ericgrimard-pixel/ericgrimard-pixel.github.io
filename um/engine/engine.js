[... earlier output omitted: 2816 lines, 240011 characters dropped from the start ...]
onEl('thrW','change',e=>{S.thrW=e.target.value;window.__umThrW=S.thrW;buildThrowWin();THR.d=-1;dirty=true});

/* ---------------- Picking: hover, click, double-click ---------------- */
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2(),tip=$('tip');
let hover=null,downAt=null;
function pickAt(e){
  const r=renderer.domElement.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*2-1;mouse.y=-(e.clientY-r.top)/r.height*2+1;
  ray.setFromCamera(mouse,camera);
  const vis=HITS.filter(m=>{let p=m;while(p){if(!p.visible)return false;p=p.parent}return true});
  const h=ray.intersectObjects(vis,false);if(!h.length)return null;
  h.sort((a,b)=>a.distance-b.distance);
  /* Exact hover (Éric, v20.2): a Class 1 object answers first, even inside a Class 2, 3 or 4 object or the Z0 marker. */
  const f=h[0];
  if(f.object.userData.ref.kind!==1){const c=f.object.getWorldPosition(new THREE.Vector3()),rr=f.object.geometry.parameters.radius*f.object.getWorldScale(new THREE.Vector3()).x;
    const o1=h.find(x=>x.object.userData.ref.kind===1&&x.object.getWorldPosition(new THREE.Vector3()).distanceTo(c)<=rr);if(o1)return o1.object.userData.ref}
  return f.object.userData.ref;
}
let hovKey='';
function hoverSync(ref){const k=ref&&ref.kind!=null?ref.kind+':'+(ref.idx==null?0:ref.idx):'';if(k===hovKey)return;hovKey=k;if(window.__umHoverSync)try{window.__umHoverSync(ref&&(ref.kind===1||ref.kind===2)&&!ref.side?{kind:ref.kind,idx:ref.idx}:null)}catch(er){}}
window.__umHoverRef=function(ref){hoverSync(ref);return hovKey}; /* v21.63.4 test hook: the same path as the pointer */
window.__umHoverKey=function(){return hovKey};
renderer.domElement.addEventListener('pointermove',e=>{
  const ref=pickAt(e);hover=ref;hoverSync(ref); /* v21.63.4: hover lights the list entry */
  if(PIN){renderer.domElement.style.cursor=ref?'pointer':'';return} /* v21.66: a pinned card stays where it is */
  if(!ref){tip.style.display='none';renderer.domElement.style.cursor='';return}
  renderer.domElement.style.cursor='pointer';
  showCard(ref,false,e.clientX,e.clientY);
});
renderer.domElement.addEventListener('pointerleave',()=>{if(!PIN)tip.style.display='none';hoverSync(null)});
/* v21.66 (Éric, voix, 12 déc. 2026, 18 h 23 – 18 h 41): the hover card. Hockey is the template; the same card on every floor.
   Class 1: the rink and its position (hockey), the ten attributes (icon, analysis of the current line, strength 0–100 %, coloured
   by zone) and the category. Class 2: the same, plus its members. Class 3 container: what it holds now (memberOf / boxOf at the
   current take, never precomputed), the Class 2 found in it first, then the Class 1, alphabetical, the first 10 + « + N autres ».
   A click pins the card (pointer-events on); « + N autres » then opens the whole list inside the card, scrolling, no cap.
   A click elsewhere or Escape unpins. Placed beside the cursor, never over the object, kept inside the view.
   The former tip lines follow, unchanged, under the card (nothing removed). */
let PIN=null,CEXP={};
const CARDN=10,CSORT=(a,b)=>a.name.localeCompare(b.name,'fr',{sensitivity:'base'});
const pc100=v=>Math.round((Math.max(-1,Math.min(1,v))+1)/2*100);
function cardAttrs(v){
  if(!v)return '<div class="ck">[INCOMPLET] aucune valeur à cette prise</div>';
  return '<div class="cattr">'+ATTR.map((A,k)=>{const id=eff(k),li=LINEINFO[id],ok=Number.isFinite(v[k]),z=ok?zoneOf(v[k]):2,lab=li?li.label:'[INCOMPLET]';
    return `<div class="ca" title="${esc((k+1)+'. '+A.name+' · '+lab)}"><img src="${ICO[k]}" alt="${k+1}"><span class="cn">${esc(A.name)} <em>${esc(lab)}</em></span><b style="color:${ok?ZCOL[z]:'#9aa3b8'}">${ok?pc100(v[k])+' %':'[INCOMPLET]'}</b></div>`}).join('')+'</div>';
}
function cardList(key,title,items,pinned){
  const all=items.slice().sort(CSORT),full=!!(pinned&&CEXP[key]),show=full?all:all.slice(0,CARDN),rest=all.length-show.length;
  return `<div class="cg"><div class="ch">${esc(title)} · ${all.length}</div>${all.length?`<div class="cm${full?' cfull':''}">${show.map(x=>`<span>${esc(x.name)}</span>`).join('')}</div>`:''}${rest>0?`<button type="button" class="cmore" data-more="${key}"${pinned?'':' tabindex="-1"'}>+ ${rest} autres</button>`:''}</div>`;
}
function c2In(z,d){ /* the Class 2 shown now whose place falls in the container's box; a set λ holds only what it caught (memberOf) */
  if(z===1||z===3)return [];const out=[]; /* v21.66 (18 h 55): an unarmed λ is empty; an armed λ holds only what it caught */
  for(let c=0;c<NC;c++){const o=O2[c];if(!o||!o.root.visible)continue;const q=c*F+d;if(!CP[q])continue;if(boxOf(CV[q*10],CV[q*10+1],CV[q*10+2])===z)out.push(c)}
  return out;
}
/* v21.69 (Éric, voix, 13 déc. 2026, 17 h 04): the hover card is a small horizontal ice rink. Left half: who / what it is and its classes
   (name, category, position rink, members or contents); right half: the icons, the analysis names and the results (the ten attributes,
   then the former tip lines). Same data, same order inside each half; nothing removed; each half scrolls inside itself. */
/* v21.71 (Éric, voix, 13 déc. 2026, 18 h 47): the rink is one instance of the « terrain » template (terrain.js): one shared renderer for
   every sport and field, same two halves; the terrain of the current floor (and, on the Sports floor, of the sport) is set on the card. */
function cardRink(L,R,X){return window.UM_TERRAIN?window.UM_TERRAIN.render(L,R,X):'<div class="crk-l">'+L+'</div><div class="crk-r">'+R+'</div>'}
function cardTerrain(ref){try{return window.UM_TERRAIN?window.UM_TERRAIN.of(SYS.id,{kind:ref.kind,name:ref.kind===2&&CARDS[ref.idx]?CARDS[ref.idx].name:''}):''}catch(er){return ''}}
/* v21.72-fields (Éric, voix, 14 déc. 2026, 15 h 12): the sport's own field with the object's nominal position lit, as hkRink does for hockey.
   Position = the object's own Class 2 « pos » card from the dataset; nothing added. Empty when the floor has no field or no position. */
function FSC(){try{return !!(window.UM_TERRAIN&&UM_TERRAIN.fs&&UM_TERRAIN.fs(SYS.id))}catch(er){return false}} /* Finance and sports only (Éric: art and health parked, zero changes) */
function cardField(ref,t){try{if(!window.UM_TERRAIN||!t||!FSC())return '';let code='';
  if(HK)code=t.pos;else if(GC&&t.c2)t.c2.forEach(ci=>{const c=CARDS[ci];if(c&&c.ty==='pos'&&!code)code=c.name});
  return code?window.UM_TERRAIN.field(cardTerrain(ref),code):''}catch(er){return ''}}
/* v21.72 (Éric, voix, 14 déc. 2026, 17 h 11): outside hockey, the top of the card gives the Class 2 categories the hovered object belongs to
   (Finance: sector, industry, country; other fields: the dataset's own Class 2 columns); the right half keeps the icons, analysis and results.
   The same Class 2 line is no longer repeated lower in the right half. Hockey: unchanged (« perfect for hockey »). */
/* v21.73 (Éric, voix, 14 déc. 2026, 19 h 33 – 19 h 52): the Class 2 of the hovered object goes back to the Contexte panel (top of the right column), not the card; the card keeps the entity and the icons. cardC2 kept, no longer called. */
function cardC2(t){try{if(HK||!t||!FSC())return '';let rows=[];
  if(GC&&t.c2)rows=t.c2.map(ci=>CARDS[ci]).filter(c=>c&&CTYPE[c.ty]).map(c=>[CTYPE[c.ty].label,c.name]);
  else ['sec','ind','cty'].forEach(ty=>{if(CTYPE[ty]&&t[CTYPE[ty].key]!=null&&t[CTYPE[ty].key]!=='')rows.push([CTYPE[ty].label,t[CTYPE[ty].key]])});
  return rows.length?'<div class="cc2">'+rows.map(r=>`<div><em>${esc(r[0])}</em> · ${esc(String(r[1]))}</div>`).join('')+'</div>':''}catch(er){return ''}}
/* v21.83 (Éric, voix, 15 déc. 2026, 14 h 01 – 14 h 08): in the Art universe the object window shows the artwork itself, linked from the museum,
   as soon as the work is selected (the click that pins the card); one address per artwork; where it hangs does not matter. art-works.js
   draws it under the name, inside the left half of the 460 × 196 card (the card keeps its size; the category and the former lines follow
   under the work, in the half's own scroll). Empty on every other floor and on a plain hover: nothing else on the card changes. */
function cardArt(t,pinned){try{return window.UM_ARTWORK?window.UM_ARTWORK.panel(SYS.id,t,pinned):''}catch(er){return ''}}
function cardHTML(ref,pinned){
  if(!ref||ref.side||!(ref.kind===1||ref.kind===2||ref.kind===3))return tipHTML(ref);
  const d=curD(),body=h=>h.replace(/^<div class="t">[\s\S]*?<\/div>/,'');
  if(ref.kind===3){const z=ref.idx;
    const c1=boxMembers(z,d).filter(i=>!NZ(i)).map(i=>({name:TK[i].s})),c2=c2In(z,d).map(c=>({name:CARDS[c].name}));
    return cardRink(`<div class="t">${esc(C3SYM[z])} · ${esc(ZNL[z])}</div><div class="ck">${lamEmpty(z)?'Classe 3 · λ non armé':'Conteneur de Classe 3'}${C3ON[z]?'':' · non activé'} · ${HK?'saison':GC?'prise':'séance du'} ${esc(DATA.dates[d])}</div>`
      +cardList('c2','Classe 2',c2,pinned)+cardList('c1','Classe 1',c1,pinned),`<div class="cold">${body(tipHTML(ref))}</div>`);}
  const v=vals(ref,d);
  if(ref.kind===1){const i=ref.idx,j=i*F+d,t=TK[i],zb=v?boxOf(v[0],v[1],v[2]):null,tz=TRAPZ[j];
    const cat='Classe 1 · '+(HK?'joueur':GC?'objet':'titre')+(zb!=null?' · '+ZNL[zb]:'')+(tz>=0?' · dans le piège '+C3SYM[tz]:'');
    return cardRink(`<div class="t">${esc(t.s)}</div>${cardArt(t,pinned)}<div class="ck">${esc(cat)}</div><div class="cold">${HK||!FSC()?body(tipHTML(ref)):body(tipHTML(ref)).replace(/^<div class="k">Classe 1 · [\s\S]*?<\/div>/,"")}</div>`,cardAttrs(v),cardField(ref,t));} /* v21.72: the basic information (former tip lines) sits on the left half, under the Class 2 line (outside hockey; the repeated « Classe 1 » line is dropped in Finance and sports); the ten lines alone on the right; the sport field frame carries the position (Claude patch 13ZamAIW) */
  const c=CARDS[ref.idx],zb=v?boxOf(v[0],v[1],v[2]):null;
  const cat='Classe 2 · '+CTYPE[c.ty].label.toLowerCase()+(zb!=null?' · '+ZNL[zb]:'');
  return cardRink(`<div class="t">${esc(c.name)}</div><div class="ck">${esc(cat)}</div>`+cardList('m','Membres',c.members.map(i=>({name:TK[i].s})),pinned)+`<div class="cold">${body(tipHTML(ref))}</div>`,cardAttrs(v)); /* v21.72: basic information left, the ten lines right */
}
const V84=new THREE.Vector3();
function umV84Pts(r){ /* v21.84: screen positions (relative to the card's area r) of the Class 1 and 2 objects drawn now */
  const cr=renderer.domElement.getBoundingClientRect(),out=[];
  const add=o=>{if(!o||!o.root||!o.root.visible)return;o.root.getWorldPosition(V84);V84.project(camera);if(V84.z>1)return;
    out.push((V84.x+1)/2*cr.width+cr.left-r.left,(1-V84.y)/2*cr.height+cr.top-r.top)};
  O1.forEach(add);O2.forEach(add);return out}
function placeCard(cx,cy){
  const CARD=tip.classList.contains('um-card'); /* v21.72: the card takes the height of its content (no inner scroll) and is position:fixed — across the scene's width, down the whole window's height */
  const sr=stage.getBoundingClientRect(),G=26;let r=sr;tip.style.maxHeight=CARD?'':Math.max(160,Math.min(r.height,innerHeight-r.top)-8)+'px';
  if(CARD){tip.style.maxWidth=Math.max(300,Math.round(sr.width)-8)+'px';r={left:sr.left,top:sr.top,width:sr.width,height:innerHeight-sr.top}; /* below the top bar, down to the window's bottom */
    if(tip.offsetHeight>r.height-8){tip.style.maxWidth=Math.min(680,innerWidth-8)+'px';r={left:0,top:sr.top,width:innerWidth,height:innerHeight-sr.top}} /* too tall in a narrow scene (phone): widen over the window */
    if(tip.offsetHeight>r.height-8)r={left:r.left,top:0,width:r.width,height:innerHeight}} /* still too tall: the whole window's height */
  const w=tip.offsetWidth,h=tip.offsetHeight,px=cx-r.left,py=cy-r.top,W=Math.min(r.width,innerWidth-r.left);
  let x=px+G;if(x+w>W-4)x=px-G-w; /* beside the cursor, right or left: never over the object */
  let y=py-Math.min(40,h/2);
  if(x<4){x=Math.max(4,Math.min(W-w-4,px-w/2));y=py+G;if(y+h>r.height-4)y=py-G-h} /* too narrow: above or below */
  y=Math.max(4,Math.min(y,r.height-h-4));
  /* v21.84 (Éric, voix, 16 déc. 2026, 1 h 18) : la carte va dans la région la plus vide de l'écran, jamais sur l'objet survolé.
     Candidats : 9 ancrages de la zone (coins, milieux des bords, centre) + les 4 places à côté du curseur. On compte les objets
     de Classe 1 et 2 dessinés sous chaque place ; la moins peuplée gagne (à égalité, la plus proche du curseur). Taille et contenu inchangés. */
  {const pts=umV84Pts(r),Hh=r.height,cl=(v,a,b)=>Math.max(a,Math.min(v,b));
   const fwq=(()=>{const f=document.getElementById('um-fiche-win');if(!f||f.hidden||!f.getClientRects().length)return null;const q=f.getBoundingClientRect();return {l:q.left-r.left,t:q.top-r.top,r:q.right-r.left,b:q.bottom-r.top}})();
   const C=[];[4,(W-w)/2,W-w-4].forEach(a=>[4,(Hh-h)/2,Hh-h-4].forEach(b=>C.push([a,b])));
   C.push([px+G,py-Math.min(40,h/2)],[px-G-w,py-Math.min(40,h/2)],[px-w/2,py+G],[px-w/2,py-G-h]);
   let best=null,bs=Infinity;
   for(const c of C){const a=cl(c[0],4,Math.max(4,W-w-4)),b=cl(c[1],4,Math.max(4,Hh-h-4));
     if(px>=a-G&&px<=a+w+G&&py>=b-G&&py<=b+h+G)continue; /* never over the hovered object */
     let n=0;for(let k=0;k<pts.length;k+=2){const u=pts[k],v=pts[k+1];if(u>=a&&u<=a+w&&v>=b&&v<=b+h)n++}
     const fh=fwq&&a<fwq.r&&a+w>fwq.l&&b<fwq.b&&b+h>fwq.t?1e9:0;
     const s=fh+n*1e4+Math.hypot(a+w/2-px,b+h/2-py);if(s<bs){bs=s;best=[a,b]}}
   if(best){x=best[0];y=best[1]}
   window.__umV84Card={x:Math.round(x+r.left),y:Math.round(y+r.top),w:w,h:h,pts:pts.length/2};}
  /* v21.67 (Éric, voix, 12 déc. 2026, 21 h 07): in the Vue pleine with the Fiche open, the card sits beside the cursor but never under the Fiche
     (the card lives inside the scene, the Fiche floats above it: a card under it would be hidden). Only when both are on screen; elsewhere unchanged. */
  const fw=(CARD||document.body.classList.contains('um-vue'))?document.getElementById('um-fiche-win'):null; /* v21.72: the fixed card can reach the Fiche in the normal view too */
  if(fw&&!fw.hidden&&fw.getClientRects().length){
    const q=fw.getBoundingClientRect(),F={l:q.left-r.left,t:q.top-r.top,r:q.right-r.left,b:q.bottom-r.top};
    const hit=(a,b)=>a<F.r&&a+w>F.l&&b<F.b&&b+h>F.t,cl=v=>Math.max(4,Math.min(v,r.height-h-4));
    if(hit(x,y)){
      const C=[[px+G,cl(py-Math.min(40,h/2))],[px-G-w,cl(py-Math.min(40,h/2))],[Math.max(4,Math.min(W-w-4,px-w/2)),py-G-h],[Math.max(4,Math.min(W-w-4,px-w/2)),py+G],[F.l-w-4,cl(py-Math.min(40,h/2))],[F.r+4,cl(py-Math.min(40,h/2))],[F.l-w-4,4],[F.r+4,4],[4,cl(F.b+4)],[4,cl(F.t-h-4)]]; /* v21.72: beside the Fiche as a last resort */
      const c=C.find(([a,b])=>a>=4&&a+w<=W-4+.5&&b>=3.5&&b+h<=r.height-3.5&&!hit(a,b)&&!(px>=a&&px<=a+w&&py>=b&&py<=b+h));
      if(c){x=c[0];y=c[1]}
      else if(CARD){ /* v21.72: the card is wider now; if the scene leaves no room beside the Fiche, look across the whole window (below the top bar) */
        const VW=innerWidth,VT=sr.top,VH=innerHeight,hitV=(a,b)=>a<q.right&&a+w>q.left&&b<q.bottom&&b+h>q.top;
        const C2=[[q.left-w-4,VT+4],[q.right+4,VT+4],[q.left-w-4,VH-h-4],[q.right+4,VH-h-4],[4,q.bottom+4],[VW-w-4,q.bottom+4],[4,q.top-h-4],[VW-w-4,q.top-h-4],[4,VT+4],[VW-w-4,VT+4]];
        const c2=C2.find(([a,b])=>a>=4&&a+w<=VW-4&&b>=Math.min(VT,4)&&b+h<=VH-3.5&&!hitV(a,b));if(c2){x=c2[0]-r.left;y=c2[1]-r.top}
        else for(const side of [q.left-12,VW-q.right-12]){if(side<300)continue; /* still no room: narrow the card to the free side of the Fiche (it grows taller) */
          tip.style.maxWidth=Math.round(side)+'px';const w2=tip.offsetWidth,h2=tip.offsetHeight,a=side===q.left-12?4:q.right+4,b=Math.max(VT+4<VH-h2-4?VT+4:4,Math.min(py+r.top-Math.min(40,h2/2),VH-h2-4));
          if(b>=4&&b+h2<=VH-3.5&&!(a<q.right&&a+w2>q.left&&b<q.bottom&&b+h2>q.top)){x=a-r.left;y=b-r.top;break}}}
    }
  }
  tip.style.left=Math.round(x+(CARD?r.left:0))+'px';tip.style.top=Math.round(y+(CARD?r.top:0))+'px';
}
function showCard(ref,pinned,cx,cy){
  let h;try{h=cardHTML(ref,pinned)}catch(er){h=tipHTML(ref)}
  const card=!!(ref&&!ref.side&&(ref.kind===1||ref.kind===2||ref.kind===3));
  const tk=card?cardTerrain(ref):'';if(tk)tip.dataset.terrain=tk;else delete tip.dataset.terrain;
  tip.classList.toggle('um-card',card);tip.classList.toggle('pinned',!!pinned);tip.innerHTML=h;
  tip.style.display='block';placeCard(cx,cy); /* v21.72: the position is a layer (.cpos) inside the card's own frame, built in cardHTML (Claude patch 13ZamAIW): one mechanism */
  return
}
function pinCard(ref,cx,cy){PIN={ref:{kind:ref.kind,idx:ref.idx},x:cx,y:cy};CEXP={};showCard(PIN.ref,true,cx,cy);tip.scrollTop=0}
function unpinCard(){if(!PIN)return;PIN=null;CEXP={};tip.classList.remove('pinned');tip.style.display='none'}
tip.addEventListener('click',e=>{const m=e.target.closest('[data-more]');if(m&&PIN){CEXP[m.dataset.more]=1;showCard(PIN.ref,true,PIN.x,PIN.y)}e.stopPropagation()});
addEventListener('pointerdown',e=>{if(!PIN)return;const t=e.target;if(t===renderer.domElement||(t.closest&&t.closest('#tip')))return;unpinCard()},true); /* v21.72: the #um-ix-vol exception went with the slider */
addEventListener('keydown',e=>{if(e.key==='Escape'&&PIN)unpinCard()});
/* v21.70 test and outer-layer hooks: the Class 2 a reference lights (same rule as hlNow: a Class 1 → every Class 2 that holds it; a Class 2 → itself),
   every Class 2 of the floor, and the intersected filter of the picked Class 2 */
window.__umRelC2=function(ref){if(!ref)return [];const out=[];const one=ci=>{const c=CARDS[ci];if(c)out.push({idx:ci,ty:c.ty,tyl:CTYPE[c.ty]?CTYPE[c.ty].label:c.ty,name:c.ty==='mine'?'★ '+c.name:c.name})};
  if(ref.kind===1)CARDS.forEach((c,ci)=>{if(c.mset&&c.mset.has(ref.idx))one(ci)});else if(ref.kind===2)one(ref.idx);return out};
window.__umC2All=function(){return CARDS.map((c,ci)=>({idx:ci,ty:c.ty,tyl:CTYPE[c.ty]?CTYPE[c.ty].label:c.ty,name:c.ty==='mine'?'★ '+c.name:c.name,n:c.members?c.members.length:0}))};
window.__umC2Filter=function(){const f=c2PickSet();return f?[...f]:null};
window.__umCardPin=function(){if(!PIN)return null;const r=PIN.ref;return {kind:r.kind,idx:r.idx,name:r.kind===1?TK[r.idx].s:r.kind===2?CARDS[r.idx].name:C3SYM[r.idx]}};
window.__umCardUnpin=unpinCard;
window.__umCard=function(ref,pin,x,y){const r=stage.getBoundingClientRect();x=x==null?r.left+r.width/2:x;y=y==null?r.top+r.height/2:y;if(pin)pinCard(ref,x,y);else{PIN=null;showCard(ref,false,x,y)}const b=tip.getBoundingClientRect();return {html:tip.innerHTML,rect:{x:b.left,y:b.top,w:b.width,h:b.height},pinned:!!PIN}}; /* v21.66 test hook: the same card as the pointer */
window.__umCardMore=function(key){if(!PIN)return false;CEXP[key]=1;showCard(PIN.ref,true,PIN.x,PIN.y);return true};
/* v21.66: the title's ghost volume (S.gvolI), now set by the single volume slider of the right column */
window.__umGvolI=function(i,v){if(i==null||!TK[i])return null;if(typeof v==='number'&&v>0){S.gvolI[i]=Math.max(.25,Math.min(4,v));try{buildGhost()}catch(er){}dirty=true}return {idx:i,name:TK[i].s,v:S.gvolI[i]||1}};
/* The central object is painted after everything else, so a click on its
   picture is a click on it even when a title sits in front along the ray. */
function class4OnTop(e){
  if(!G.c4.visible||!core.parent) return false;
  const r=renderer.domElement.getBoundingClientRect();
  const p=core.getWorldPosition(new THREE.Vector3());
  const sc=core.getWorldScale(new THREE.Vector3()).x||1;
  const dist=Math.max(.2,camera.position.distanceTo(p));
  const px=r.height/(2*Math.tan(camera.fov*Math.PI/360)*dist);
  const rad=Math.max(22,C4O.R*sc*px*1.25);
  p.project(camera);
  if(p.z>1) return false;
  const sx=(p.x*.5+.5)*r.width+r.left, sy=(-p.y*.5+.5)*r.height+r.top;
  return Math.hypot(e.clientX-sx,e.clientY-sy)<=rad;
}
function goParent(){
  const parent=window.UM_FLOOR_BY&&UM_FLOOR_BY[SYS.id]&&UM_FLOOR_BY[SYS.id].parent;
  switchSys(parent||'world');
}
/* A Class 2 names a floor when that floor is the current system's child,
   was built from this system, or is the zone whose name the card carries. */
function class2Floor(idx){
  const c=CARDS[idx];
  if(c&&SPORTC2SYS&&c.ty==='ind'){const fl=[...new Set(c.members.map(i=>TK[i]&&TK[i].floor).filter(Boolean))];return fl.length===1&&LIB.some(x=>x.id===fl[0]&&x.data)?fl[0]:''} /* v21.49: a sport dives into its own floor */
  if(!c||!window.UM_FLOORS) return '';
  if(GC&&DATA.c2f){const f=DATA.c2f[c.cid];return f&&UM_FLOOR_BY[f]?f:''} /* v20.85: football cards name their own floor */
  if(SYS.id==='world'&&c.ty==='sec'){
    const z=UM_FLOORS.find(f=>f.level==='zone'&&f.name===c.name);
    if(z) return z.id;
  }
  const want=c.ty==='sec'?'sector':c.ty==='cty'?'country':c.ty==='ind'?'industry':'';
  if(!want) return '';
  function under(id){
    let f=UM_FLOOR_BY[id], n=0;
    while(f&&n++<8){ if(f.id===SYS.id) return true; f=UM_FLOOR_BY[f.parent]; }
    return false;
  }
  const hits=UM_FLOORS.filter(f=>f.level===want&&f.name===c.name&&(f.parent===SYS.id||f.source===SYS.id||under(f.id)));
  if(!hits.length) return '';
  hits.sort((a,b)=>(a.parent===SYS.id?-1:0)-(b.parent===SYS.id?-1:0)||(b.n||0)-(a.n||0));
  return hits[0].id;
}
/* v20.81 click grammar (Éric, 18 Nov 2026; Claude 1AFT7v9g, 1o6sRwg0, 1SDM1lTC): one click = focus (casts the net,
   engages an actor); two clicks = drill. Two clicks on a Class 2 (or on a door) dive into it; two clicks on the central
   object climb one level with the cousins; on Finance they open the next bloom layer, and once Finance is complete one
   more pair of clicks returns to the HUB home. Two clicks on an actor engaged before them disengage it. The central
   object is a Class 4, never an actor (ACT holds Class 1 indices only), so the two rules never meet. */
function climbC4(){
  if(SYS.id!=='world'){netAscend();return}
  const b=window.UM_BLOOM|0,m=window.UM_BLOOM_MAX||0;
  if(m&&b<m&&window.UM_BLOOM_STEP){UM_BLOOM_STEP();return}
  if(window.UM_HUB_HOME)UM_HUB_HOME();else switchSys('world');
}
window.__umClimb=climbC4;
function hitInfo(e){
  const ref=pickAt(e);let top=class4OnTop(e);
  /* a Class 1 whose picture is nearer the pointer than the central object's answers first (focus camera close to it) */
  if(top&&ref&&ref.kind===1&&window.__umRingAt){const a=__umRingAt(1,ref.idx),b=__umRingAt(4,0);
    if(a&&b&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<Math.hypot(e.clientX-b.x,e.clientY-b.y))top=false}
  const rr=renderer.domElement.getBoundingClientRect();mouse.x=(e.clientX-rr.left)/rr.width*2-1;mouse.y=-(e.clientY-rr.top)/rr.height*2+1;
  ray.setFromCamera(mouse,camera);
  const vis=HITS.filter(m=>{let p=m;while(p){if(!p.visible)return false;p=p.parent}return true});
  const onC4=ray.intersectObjects(vis,false).some(h=>h.object.userData.ref&&h.object.userData.ref.kind===4);
  return {ref,top,onC4,t:performance.now()};
}
/* v21.79 : lecture seule, rien ne change : vrai si le point n’est ni sur un objet ni sur l’objet central (le fond de la galaxie). Lu par hub-v2179.js. */
window.__umBgAt=function(e){try{return !pickAt(e)&&!class4OnTop(e)}catch(er){return false}};
/* The first click of a pair focuses and the camera starts to fly, so the pair is read where the first click landed. */
let FIRST=null;
function umAct(cmd){
  cmd=cmd||{};
  if(cmd.action==='more'){
    const text=window.__umMoreText?window.__umMoreText(cmd.id||'all'):'';
    return {action:'more',id:cmd.id||'all',text:text,sys:SYS.id};
  }
  if(cmd.action==='fold'){
    if(SYS.id!=='world')climbC4();else goParent();
    return {action:'fold',sys:SYS.id};
  }
  const clicks=cmd.clicks||(cmd.action==='plunge'||cmd.action==='layer'?2:1);
  let ref=cmd.ref||null;
  if(!ref&&cmd.kind!=null)ref={kind:+cmd.kind,idx:cmd.idx!=null?+cmd.idx:0,side:cmd.side||''};
  if(cmd.action==='identify'){
    const focused=umAct({clicks:1,ref:ref});
    if(window.__umMoreText)window.__umMoreText('fiche');
    return {action:'identify',kind:focused.kind,idx:focused.idx,sys:SYS.id};
  }
  if(clicks>=2){
    const top=!!cmd.top,onC4=!!cmd.onC4;
    window.__umLastPair={ref:ref&&{kind:ref.kind,idx:ref.idx,side:ref.side||''},top:top,onC4:onC4,was:ACTWAS};
    if(top||(ref&&ref.kind===4&&!ref.side)){climbC4();return {action:'layer',kind:4,sys:SYS.id}}
    if(!ref)return {action:'none',sys:SYS.id};
    /* v21.63.4 (Éric, voice, 12 Dec 2026, 14 h 12): two clicks on a Class 1 move it to its place in the open roster / portfolio
       window; where no such window takes it (__umPlace answers null), two clicks keep their meaning (dive, focus). */
    if(ref.kind===1&&!ref.side&&typeof window.__umPlace==='function'){let pr=null;try{pr=window.__umPlace(ref.idx)}catch(er){pr=null}
      if(pr)return {action:'place',kind:1,idx:ref.idx,sys:SYS.id,result:pr}}
    if(ref.side){switchSys(ref.side);return {action:'plunge',id:ref.side,kind:ref.kind,sys:SYS.id}}
    if(ref.kind===2){const id=class2Floor(ref.idx);if(id){switchSys(id);return {action:'plunge',id:id,kind:2,idx:ref.idx,sys:SYS.id}}}
    if(ref.kind===1){const id=TK[ref.idx]&&TK[ref.idx].floor;if(id){switchSys(id);return {action:'plunge',id:id,kind:1,idx:ref.idx,sys:SYS.id}}}
    if(ref.kind===1&&ACT.has(ref.idx)&&ACTWAS&&ACTWAS.idx===ref.idx&&ACTWAS.was){ACT.delete(ref.idx);netUI();dirty=true;return {action:'release',kind:1,idx:ref.idx,sys:SYS.id}}
    if(onC4&&ref.kind===3&&SYS.id!=='world'){climbC4();return {action:'layer',kind:3,sys:SYS.id}}
    select(ref);
    if(ref.kind===4)enterPlan();else if(ref.kind===1||ref.kind===2)observedFull(ref);
    return {action:'focus',kind:ref.kind,idx:ref.idx,sys:SYS.id};
  }
  if(cmd.toggle){
    const target=ref&&ref.kind!=null?ref:{kind:4,idx:0};
    togglePick(target);
    const on=pickHas(target);
    if(target.kind===1){if(on)ACT.add(target.idx);else ACT.delete(target.idx);netUI()}
    if(on&&(target.kind===1||target.kind===2))observedFull(target);
    if(target.kind===2)observeC2(target.idx);
    if(target.kind===3){observeC3(target.idx);observedFull(target);if(target.idx===1||target.idx===3)lambdaOpen(target.idx)} /* v21.48: the control object's population in the right panel; v21.50: a λ opens B */
    return {action:'focus',kind:target.kind,idx:target.idx==null?0:target.idx,sys:SYS.id};
  }
  if(!ref||ref.kind===4){select({kind:4,idx:0});return {action:'focus',kind:4,sys:SYS.id}}
  select(ref);
  if(ref.kind===2)observeC2(ref.idx);
  if(ref.kind===3){observeC3(ref.idx);if(!cmd.list)observedFull(ref);if(ref.idx===1||ref.idx===3)lambdaOpen(ref.idx)} /* v21.48; v21.50: a λ opens B */
  if((ref.kind===1||ref.kind===2)&&!cmd.list)observedFull(ref); /* v21.27: a click in the panel list keeps the panels (Éric, 29 Nov 23 h 40) */
  if(ref.kind===1){ACT.add(ref.idx);netUI()}
  return {action:'focus',kind:ref.kind,idx:ref.idx,sys:SYS.id};
}
window.__umAct=function(cmd){const out=umAct(cmd);window.__umLastAct=out;return out};
function ascendOrEnter(e){
  const H=(FIRST&&performance.now()-FIRST.t<800)?FIRST:hitInfo(e);FIRST=null;
  window.__umAct({clicks:2,ref:H.ref,top:H.top,onC4:H.onC4});
}
let tapMark=null,ACTWAS=null;
renderer.domElement.addEventListener('pointerdown',e=>{downAt=[e.clientX,e.clientY]});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!downAt)return;const moved=Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1]);downAt=null;
  if(moved>(e.pointerType==='touch'?14:5))return;
  const fresh0=!tapMark||e.timeStamp-tapMark.t>520;
  if(fresh0)FIRST=hitInfo(e);
  const ref=fresh0?FIRST.ref:pickAt(e);
  /* v20.81: one click only focuses. The second click is the same dispatcher as a panel double-click. */
  if(fresh0){
    if(ref&&ref.kind===1)ACTWAS={idx:ref.idx,was:ACT.has(ref.idx)};
    const hit=FIRST.top&&!(ref&&(ref.kind===1||ref.kind===2))?{kind:4,idx:0}:ref;
    window.__umAct({clicks:1,ref:hit||null,top:FIRST.top,toggle:!!hit});
    if(hit&&hit===ref&&!ref.side&&(ref.kind===1||ref.kind===2||ref.kind===3))pinCard(ref,e.clientX,e.clientY);else unpinCard(); /* v21.66: a click pins the card; a click on nothing unpins */
  }
  const now=e.timeStamp,prev=tapMark;tapMark={t:now,x:e.clientX,y:e.clientY,type:e.pointerType||'mouse'};
  if(!prev||prev.type!==tapMark.type||now-prev.t<40||now-prev.t>520)return;
  if(Math.hypot(e.clientX-prev.x,e.clientY-prev.y)>28)return;
  lastTouchNav=performance.now();ascendOrEnter(e);
});
/* A finger double-tap never becomes a dblclick: the orbit handler cancels the touch. Mouse keeps dblclick. */
renderer.domElement.addEventListener('dblclick',e=>{if(lastTouchNav&&performance.now()-lastTouchNav<700)return;ascendOrEnter(e)});
function boxMembers(z,d){const m=[];for(let i=0;i<N1;i++){const j=i*F+d;if(memberOf(j)===z)m.push(i)}return m} /* v21.50: a set λ holds what it caught */
/* The leading object carries its information inside itself: its symbol always; when chosen, a short card. Ghosts carry none. */
let CARD=null;
function infoCard(lines,col){
  const c=document.createElement('canvas'),g=c.getContext('2d'),fs=lines.map((t,i)=>i?28:52),font=i=>`${i?400:500} ${fs[i]}px "IBM Plex Mono", ui-monospace, monospace`;
  let w=0;lines.forEach((t,i)=>{g.font=font(i);w=Math.max(w,g.measureText(t).width)});
  c.width=Math.ceil(w)+40;c.height=Math.ceil(fs.reduce((a,b)=>a+b*1.28,0))+26;
  g.fillStyle='rgba(5,8,13,.82)';g.beginPath();if(g.roundRect)g.roundRect(0,0,c.width,c.height,20);else g.rect(0,0,c.width,c.height);g.fill();
  let y=14;g.textBaseline='top';lines.forEach((t,i)=>{g.font=font(i);g.fillStyle=i?'#cfe0f0':col;g.fillText(t,20,y);y+=fs[i]*1.28});
  const tx=new THREE.CanvasTexture(c);tx.minFilter=THREE.LinearFilter;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,depthTest:false}));sp.renderOrder=11;sp.userData.asp=c.width/c.height;return sp;
}
function setCard(ref){
  if(CARD){CARD.o.root.remove(CARD.sp);CARD.o.card=null;try{CARD.sp.material.map.dispose();CARD.sp.material.dispose()}catch(e){}CARD=null}
  if(!ref||(ref.kind!==1&&ref.kind!==2))return;
  const o=(ref.kind===1?O1:O2)[ref.idx];let lines,col;
  if(ref.kind===1&&HK){const r=hkCardLines(ref.idx);lines=r[0];col=r[1]}
  else if(ref.kind===1&&GC){const t=TK[ref.idx];col='#a6dcff';lines=[t.s,t.a,t.g.join(' · ')]}
  else if(ref.kind===1){const t=TK[ref.idx],j=ref.idx*F+S.T1;col=secCol(t.sec);
    lines=[t.s,t.ind,PRES[j]?DATA.dates[S.T1]+' · '+fmt('lprice',LN.lprice[j])+' · '+(LN.ytd[j]>=0?'+':'')+(LN.ytd[j]*100).toFixed(1)+' %':t.sec]}
  else if(CARDS[ref.idx].ty==='cardw'){const c=CARDS[ref.idx],w=c.cardw,pc=x=>(x*100).toFixed(1).replace('.',',')+' %';col=w.side==='+'?'#5fd690':'#ff6b6b';
    lines=[w.tag+' · '+w.target,'Classe 2 · cardinal · '+pc(w.share)+' du poids',c.members.length+' membres · '+pc(c.members.length/w.N)+' du nombre']} /* v21.89 */
  else{const c=CARDS[ref.idx];col=c.ty==='mine'?'#ffd54a':'#a6dcff';lines=[c.ty==='mine'?'★':c.name,'Classe 2 · '+CTYPE[c.ty].label.toLowerCase(),c.members.length+' membres']} /* v21.63.4: the star, not the name, in the galaxy */
  const sp=infoCard(lines,col),wv=1.9*o.R;sp.scale.set(wv,wv/sp.userData.asp,1);o.root.add(sp);o.card=sp;CARD={o,sp};
  if(o.label)o.label.visible=false;
}
function pk(ref){return ref.kind+':'+(ref.idx==null?0:ref.idx)}
function pickHas(ref){return !!(ref&&ref.kind!=null&&S.pickSet&&S.pickSet.has(pk(ref)))}
function pickAdd(ref){if(ref&&ref.kind!=null&&!ref.side)S.pickSet.add(pk(ref))}
function pickDel(ref){if(ref&&ref.kind!=null)S.pickSet.delete(pk(ref))}
function focusSel(ref){
  const prev=CARD&&CARD.o;S.sel=ref;setCard(ref);HL.mode='rel';HL.key='';
  if(prev&&prev.label&&prev.kind===2)prev.label.visible=S.layers.labels;
  buildTrail();if(S.ghost&&N1>150){buildReplicas();THR.d=-1}updThrSel();renderFiche();drawGauss();dirty=true;
  if(window.__umPickSync)window.__umPickSync();
}
function select(ref){if(ref&&ref.kind!=null&&!ref.side)pickAdd(ref);focusSel(ref)}
function markAct(ref,on){if(!ref||ref.kind!==1)return;if(on)ACT.add(ref.idx);else ACT.delete(ref.idx)}
function restFocus(){
  const rest=[...S.pickSet];
  if(!rest.length)focusSel(null);
  else{const p=rest[rest.length-1].split(':');focusSel({kind:+p[0],idx:+p[1]})}
}
function setPick(ref,on){
  if(!ref||ref.kind==null)return;
  on=!!on;
  if(pickHas(ref)===on)return;
  if(on)pickAdd(ref);else pickDel(ref);
  markAct(ref,on);
  if(on)focusSel(ref);
  else if(S.sel&&pk(S.sel)===pk(ref))restFocus();
  else{dirty=true;if(window.__umPickSync)window.__umPickSync()}
  if(ref.kind===1)netUI();
}
function togglePick(ref){setPick(ref,!pickHas(ref))}
function setMany(refs,on){
  if(!refs||!refs.length)return;
  on=!!on;
  let changed=false;
  refs.forEach(r=>{if(!r||r.kind==null||pickHas(r)===on)return;if(on)pickAdd(r);else pickDel(r);markAct(r,on);changed=true});
  if(!changed)return;
  if(on)focusSel(refs[refs.length-1]);
  else if(!S.sel||!pickHas(S.sel))restFocus();
  else{dirty=true;if(window.__umPickSync)window.__umPickSync()}
  netUI();
}
function gCur(){return S.T0+S.prog*(S.T1-S.T0)}
function curD(){return S.ghost?Math.round(gCur()):(S.prog<.5?S.T0:S.T1)}
/* v21.38: Class 2 weighted values table (column systems whose c2 carry agg {t0:{…}, t1:{…}}) */
function aggBlock(c){
  const a0=c.agg.t0||{},a1=c.agg.t1||{},ks=Object.keys(Object.assign({},a0,a1)).filter(k=>LINEINFO[k]);
  if(!ks.length)return '';
  const f=(k,v)=>Number.isFinite(v)?fmt(k,v):'—';
  const FCM=window.UM_FARE_CHANGE&&window.UM_FARE_CHANGE.mode?window.UM_FARE_CHANGE.mode():'pct'; /* v21.39 (Éric, voice, 4 Dec 2026): the fare change in % (default) or in $, chosen on the Voyage floor */
  const dl=(k)=>{const x=a0[k],y=a1[k];if(!Number.isFinite(x)||!Number.isFinite(y)||!x)return '';const r=100*(y-x)/x,col='color:'+(r>0?'#f08a7a':r<0?'#7fd19a':'#9aa3b8');
    if(FCM==='usd'&&(k==='fare_pax'||k==='fare_mile'))return ' <span style="'+col+'">('+(y-x>0?'+':'')+fmt(k,y-x)+' $)</span>';
    return ' <span style="'+col+'">('+(r>0?'+':'')+r.toFixed(1).replace('.',',')+' %)</span>'};
  const placed=[0,1,2].map(k=>eff(k)).filter(k=>ks.includes(k)),tl=(n,x)=>String(x).indexOf(n)===0?String(x):n+' · '+x,tk0=tl('T₀',DATA.dates[0]),tk1=tl('T₁',DATA.dates[1]);
  return `<h2 style="margin-top:10px">Ratio pondéré de la Classe 2 <span>la valeur de l'ensemble, pas la moyenne des membres</span></h2>
    <table style="width:100%;border-collapse:collapse;font-size:12.5px"><tr><th style="text-align:left"></th><th style="text-align:right">${esc(tk0)}</th><th style="text-align:right">${esc(tk1)}</th></tr>${ks.map(k=>`<tr><td>${esc(LINEINFO[k].label)}</td><td style="text-align:right">${f(k,a0[k])}</td><td style="text-align:right">${f(k,a1[k])}${dl(k)}</td></tr>`).join('')}</table>
    <p class="note">${placed.length?'Placée dans l\'espace par ce ratio sur '+placed.map(k=>esc(LINEINFO[k].label.split(' (')[0])).join(', ')+' ; les autres attributs restent le collapse de ses membres.':'Les axes actuels ne portent pas ces valeurs : la Classe 2 reste le collapse de ses membres.'}</p>`;
}
function vals(ref,d){
  if(ref.kind===1){const j=ref.idx*F+d;return PRES[j]?Array.from(V.subarray(j*10,j*10+10)):null}
  if(ref.kind===2){const q=ref.idx*F+d;return CP[q]?Array.from(CV.subarray(q*10,q*10+10)):null}
  return null;
}
function tipHTML(ref){
  const d=curD();
  if(ref.side)return `<div class="t">${esc(ref.label)}</div><div class="k">Classe 4 · à côté de Finance · hors de la galaxie</div><div class="k" style="margin-top:4px">${esc(ref.note||'')}</div>`;
  if(ref.kind===5)return `<div class="t">Z0 · moyenne de tout</div><div class="k">placeholder : moyennes · fil linéaire de Z0(T₀) à Z0(T₁)</div><div class="k" style="margin-top:5px">Z0(T₀) <b>${z0txt(Z0A)}</b> · ${Z0N[0]} points<br>Z0(T₁) <b>${z0txt(Z0B)}</b> · ${Z0N[1]} points</div><div class="k" style="margin-top:4px">dérive |Δ| <b>${Math.hypot(Z0B[0]-Z0A[0],Z0B[1]-Z0A[1],Z0B[2]-Z0A[2]).toFixed(5)}</b> · ancre des vecteurs de la Classe 4 vivante</div>`;
  if(ref.kind===4){
    const o0=zoneCounts(S.open,S.T0),o1=zoneCounts(S.open,S.T1);
    return `<div class="t">Classe 4 · objet central</div><div class="k">${esc(SYS.name)} · ancre de la chambre en [0, 0, 0] · dans le microcosme, progression Z0 transposée</div><div class="k" style="margin-top:4px">dérive de Z0 |Δ| <b>${Math.hypot(Z0B[0]-Z0A[0],Z0B[1]-Z0A[1],Z0B[2]-Z0A[2]).toFixed(5)}</b> · ${C4N[0]} → ${C4N[1]} ${UN} · microcosme contenu (gain ${MCG.sens.toFixed(3)})</div>
    <div class="k" style="margin-top:5px">Z-ZERO(T₀) ${DATA.dates[S.T0]} <b>${f8(ZZ[S.T0])}</b><br>Z-ZERO(T₁) ${DATA.dates[S.T1]} <b>${f8(ZZ[S.T1])}</b><br>ΔZ <b>${(ZZ[S.T1]-ZZ[S.T0]>=0?'+':'')+f8(ZZ[S.T1]-ZZ[S.T0])}</b></div>
    <div class="k" style="margin-top:5px">${esc(ATTR[S.open].name)} · T₀ ${[4,3,2,1,0].map(z=>ZN[z]+' '+o0[z]).join(' ')}<br>${esc(ATTR[S.open].name)} · T₁ ${[4,3,2,1,0].map(z=>ZN[z]+' '+o1[z]).join(' ')}</div>`;
  }
  if(ref.kind===3){const z=ref.idx,c=boxMembers(z,d).length;
    if(!C3ON[z])return `<div class="t">Classe 3 · piège ${C3SYM[z]} · non activé</div><div class="k">Champ ${ZN[z]} · (X, Y, Z) = ${c3xyz(z)}</div><div class="k" style="margin-top:4px">Prêt à être conditionné pour recevoir sa cible. Champ ouvert : ${c} ${UN} y passent sans être contenus (${HK?'saison':GC?'prise':'séance du'} ${DATA.dates[d]}).</div>`;
    if(z===1||z===3){const tr=trapOn(z),tc=tr?trapCaught(z):null;return `<div class="t">Classe 3 · piège ${C3SYM[z]}</div><div class="k">${esc(ZNL[z])} · ${C3ROLE[z]}</div><div class="k" style="margin-top:4px">${tr?`Piège ${C3SYM[z]} armé : ${tc[0]} contenus à T₀, ${tc[1]} à T₁ — présents dans le piège, exclus de la renormalisation ; ${C3SYM[z]} compte pour un élément de la renormalisation.`:`Classe 3 · λ non armé · frontière médiane du champ ${ZN[z]} en (X, Y, Z) = ${c3xyz(z)} · vide · compte pour un élément de la renormalisation. Placeholder [INCOMPLET] : réglez ses deux bornes avec B sur X, Y et Z pour l’armer.`}</div>`} /* v21.50 */
    return `<div class="t">Classe 3 · conteneur ${C3SYM[z]}</div><div class="k">${esc(ZNL[z])} · ${C3ROLE[z]} · piège fixe actif en (X, Y, Z) = ${c3xyz(z)}</div><div class="k" style="margin-top:4px">${c} ${UN} contenus ${(HK||GC)?'en':'à la séance du'} ${DATA.dates[d]}</div>${(()=>{const v=c3v(z,1)||c3v(z,0);return v?`<div class="k" style="margin-top:4px">manifeste à T₁ : ${esc(ATTR[3].levels[zoneOf(v[3])])} · ${esc(ATTR[5].levels[zoneOf(v[5])])} · rotation ${esc(ATTR[7].levels[zoneOf(v[7])])}</div>`:''})()}`}
  const v0=vals(ref,S.T0),v1=vals(ref,S.T1);
  const ti=ref.kind===1&&S.ghost&&S.thr?thrInfo(ref.idx):null;
  const head=ref.kind===1?`<div class="t">${esc(TK[ref.idx].s)}</div><div class="k">Classe 1 · ${HK?hkTipLine(ref.idx):GC?esc(TK[ref.idx].a)+' · '+esc(TK[ref.idx].g.join(', ')):esc(TK[ref.idx].sec)+' · '+esc(TK[ref.idx].cty)}</div>`+(S.ghost?ghostTip(ref.idx,d):'')+(ti?`<div class="k" style="margin-top:4px">lancer ${ti.h} séances : ${ti.act?'habileté <b>'+pct(1-ti.e/Math.max(1e-9,ti.e0))+'</b> contre l\'immobile':'point lancé, réel pas encore connu'}</div>`:'')
    :`<div class="t">${esc(CARDS[ref.idx].name)}</div><div class="k">Classe 2 · cardinal ${esc(CTYPE[CARDS[ref.idx].ty].label.toLowerCase())} · ${CN[ref.idx*F+d]} membres</div>`;
  if(!v0&&!v1)return head+`<div class="k" style="margin-top:4px">Hors du champ aux deux prises.</div>`;
  const zs=v=>v?v.map(zoneOf):null,a=zs(v0),b=zs(v1),L=b||a,arw=k=>(a?ZN[a[k]]:'·')+' → '+(b?ZN[b[k]]:'·');
  const dv=(v,d)=>v?TAU*(1+v.slice(0,9).reduce((x,y)=>x+y,0)/9)-ZZ[d]:null,e0=dv(v0,S.T0),e1=dv(v1,S.T1),rel=(e0!=null&&e1!=null)?e1-e0:null;
  return head+`<div class="k" style="margin-top:5px">T₀ → T₁ · X ${arw(0)} · Y ${arw(1)} · Z ${arw(2)}<br>à T₁ : ${esc(ATTR[3].levels[L[3]])} · ${esc(ATTR[5].levels[L[5]])} · ${esc(ATTR[9].levels[L[9]])}<br>${rel!=null?`mouvement relatif <b>${(rel>=0?'+':'')+rel.toFixed(5)}</b> · ${rel>=0?'gagne':'perd'} contre son système`:'présent à une seule prise'}</div>`;
}

function ghostTip(i,d){const j=i*F+d,t=TK[i];if(!PRES[j]||!(RVOL[j]>0))return '';
  return `<div class="k" style="margin-top:4px"><span style="color:${secCol(t.sec)}">●</span> séance du ${DATA.dates[d]} · volume ${qty(t.v[d-t.o])} titres · ×${RVOL[j].toFixed(2)} sa médiane · horloge ${esc((GCLKL[S.gclk]||'').toLowerCase())} : ${(CLK[S.gclk]||RVOL)[j].toFixed(2).replace('.',',')} fantôme(s) sur ce pas</div>`}
/* Camera moves */
let tween=null;
function flyTo(p,t,ms){tween={p0:camera.position.clone(),t0:controls.target.clone(),p1:p.clone(),t1:t.clone(),s:performance.now(),ms:ms||700}}
function enterFocus(ref){
  S.focus=ref;S.plan=false;const o=(ref.kind===1?O1:O2)[ref.idx];const p=o.root.position.clone();
  const out=new THREE.Vector3(p.x,0,p.z).normalize();const dist=ref.kind===1?1.3:2.1;
  flyTo(p.clone().add(out.multiplyScalar(dist)).add(new THREE.Vector3(0,dist*.55,0)),p);
  banner('Mode Focus · '+(ref.kind===1?TK[ref.idx].s:CARDS[ref.idx].name)+' · la caméra suit l\'objet');dirty=true;
}
/* 28 nov 00:02 : l'objet observé occupe la vue pleine déjà définie par .noL et .noR. Pas de nouveau bouton. */
function observeC2(idx){
  const n=idx==null||idx<0?null:idx|0;
  if(n!=null)S.obsC3=null; /* v21.48: one observed object at a time in the right panel */
  if(S.obsC2===n)return;
  S.obsC2=n;dirty=true;
  if(window.__umObsSync)window.__umObsSync();
}
/* v21.48 (YB1 for Éric, 7 Dec 2026, 17 h 20): a click on a control object (α, λ⁻/φ⁻, Σ, λ⁺/φ⁺, Ω) lists its population in the right
   panel, with the same buttons as a Class 2. The population is what the container holds at T₁: the Class 1 objects present at T₁
   whose X, Y, Z fall in its box (boxOf, the same rule as containers()). Every universe. */
function observeC3(z){
  const n=z==null||z<0||z>4?null:z|0;
  if(n!=null)S.obsC2=null;
  S.obsC3=n;dirty=true;moveSync();
  if(window.__umObsSync)window.__umObsSync();
}
function c3Pop(z,take){
  const d=take===0?S.T0:S.T1,out=[];
  if(z==null||z<0||z>4||!C3ON[z])return out;
  for(let i=0;i<N1;i++){const j=i*F+d;if(NZ(i))continue;if(memberOf(j)===z)out.push(i)} /* v21.50: memberOf */
  return out;
}
/* v21.50 (Éric, voice, 7 Dec 2026, 20 h 47): « when we do a review I want to see objects enter or exit one of the controls — the
   head, the belly, the tail, or the λ ». Entered: held at T₁, not at T₀. Exited: held at T₀, not at T₁. Listed in the right panel;
   in the scene, while a control object is observed, an entering object's edges take that control's colour, an exiting one's red. */
function c3Move(z){const a=new Set(c3Pop(z,0)),bl=c3Pop(z,1),b=new Set(bl);return {entered:bl.filter(i=>!a.has(i)),exited:[...a].filter(i=>!b.has(i))}}
var MOVE=null,MOVEOUT=new THREE.Color('#ff6b6b');
function moveSync(){MOVE=null;const z=S.obsC3;if(z==null)return;const m=c3Move(z);MOVE=new Map();m.entered.forEach(i=>MOVE.set(i,1));m.exited.forEach(i=>MOVE.set(i,-1));MOVE.col=new THREE.Color(ZCOL[z])}
window.__umObserveC3=observeC3;
window.__umObservedC3=function(){return S.obsC3};
window.__umC3Pop=function(z,take){const zz=z==null?S.obsC3:z;if(zz==null)return null;const m=c3Pop(zz,take);
  const mv=c3Move(zz),nm=i=>({idx:i,name:TK[i].s}),lam=zz===1||zz===3;
  return {z:zz,sym:C3SYM[zz],name:ZNL[zz],on:!!C3ON[zz],take:take===0?'T₀':'T₁',date:DATA.dates[take===0?S.T0:S.T1],members:m.map(nm),
   entered:mv.entered.map(nm),exited:mv.exited.map(nm),dates:[DATA.dates[S.T0],DATA.dates[S.T1]],
   trap:lam?{on:trapOn(zz),axes:[0,1,2].map(k=>{const b=trapAxis(zz,k);return b?{lo:b.lo,hi:b.hi,txt:fmt(eff(k),b.lo)+' → '+fmt(eff(k),b.hi)}:null})}:null}};
window.__umObserveC2=observeC2;
window.__umObservedC2=function(){return S.obsC2};
function observedFull(ref){
  if(ref.kind!==3)enterFocus(ref);
  const app=document.querySelector('.app'); if(!app)return;
  /* v21.48 (Éric, voice, 7 Dec 2026, 17 h 22): a click on a Class 2 (or a control object) shows its constituents in the right panel,
     as buttons that lead straight to them; the right panel stays open for it. A Class 1 keeps the full view (v21.27). */
  const vue=!!(window.__umVue&&window.__umVue.on&&window.__umVue.on()); /* in the Vue pleine nothing comes back by itself (v21.44, v21.45) */
  const keepR=(ref.kind===1||ref.kind===2||ref.kind===3)&&!vue; /* v21.63.4 (Éric, voice, 12 Dec 2026, 14 h 13): one click on an object opens its information window (Fiche, right panel); it stays open */
  /* v21.48 (Éric, voice, 7 Dec 2026, 20 h 01): « panels have to be hideable and we click on them when we want to dispose of them »:
     a Class 2 or control-object click no longer hides the left panel; the person hides it with its own button ([). */
  if(!keepR) app.classList.add('noL'); app.classList.toggle('noR',!keepR);
  const bL=$('tgL'), bR=$('tgR');
  if(bL) bL.setAttribute('aria-pressed',app.classList.contains('noL')?'false':'true');
  if(bR) bR.setAttribute('aria-pressed',keepR?'true':'false');
}
function enterPlan(){S.focus=null;S.plan=true;flyTo(new THREE.Vector3(0,10.5,.01),new THREE.Vector3(0,0,0));banner('Mode Plan · cadran vu d\'en haut, midi en haut')}
function exitModes(){S.focus=null;S.plan=false;$('banner').style.display='none';flyTo(HOME.p.clone(),HOME.t.clone());dirty=true}
function banner(t){$('bannerTxt').textContent=t;$('banner').style.display='flex'}
$('bannerExit').addEventListener('click',exitModes);
addEventListener('keydown',e=>{const typing=/INPUT|SELECT|TEXTAREA/.test(e.target.tagName);if(!typing&&(e.key==='+'||e.key==='=')){e.preventDefault();stepVol(1)}if(!typing&&(e.key==='-'||e.key==='_')){e.preventDefault();stepVol(-1)}if(!typing&&(e.key==='f'||e.key==='F')&&!e.metaKey&&!e.ctrlKey){e.preventDefault();setGhost(!S.ghost)}if(e.key==='Escape'&&(S.focus||S.plan))exitModes();if(e.key===' '&&e.target===document.body){e.preventDefault();$('play').click()}});

/* ---------------- Fiche (reading card) ---------------- */
const fiche=$('fiche');
function statusBlock(){
  return `<ul class="status">${HK?hkStatus():''}
  <li><span class="st v">VERIFIED</span>τ = √(φ² + 5) = ${TAU.toFixed(10)} ; τ² − φ = ${(TAU*TAU-PHI).toFixed(10)}</li>
  <li><span class="st g">GOVERNANCE</span>Lecture en deux prises : T₀ et T₁, chacune un état constitué complet, jointes par une seule transition cycloïdale par axe (G-1, G-3), sans les séances intermédiaires.</li>
  <li><span class="st g">GOVERNANCE</span>Conteneurs actifs : α en (+1, +1, +1), la tête du serpent, en haut, à l'intérieur, à 11 h 59 ; Ω en (−1, −1, −1), la queue, en bas, à l'extérieur, à 12 h 01 ; Σ en (0, 0, 0), le ventre, à 6 h. Z : +1 à l'intérieur, −1 à l'extérieur. Chaque conteneur actif manifeste les attributs physiques et angulaires du collapse de ses contenus. Les objets de Classe 1 sont solides. Volume : les positions restent fixes ; seuls les maillages des objets et des fantômes grossissent ou rétrécissent autour de leur point. Le facteur multiplie la taille du canon et de la hiérarchie. Espacement selon le canon des tailles : 0,1 · 0,2 · 0,3 · 0,4, grille calibrée pour 1 234 objets, aucun chevauchement. Pièges λ⁻ (champ φ⁻, entre Ω et Σ) et λ⁺ (champ φ⁺, entre Σ et α) actifs, un λ par champ, même appartenance que α, Σ et Ω. D'autres λ peuvent s'ajouter au champ. +1 à 11 h 59, −1 à 12 h 01. Quatre classes ; cinq zones, quatre bornes 20 / 40 / 60 / 80, fixées à l'ouverture de la session ; chaîne H → V → T par prise ; saturation = 10ᵉ résultat, le collapse (G-4 ; nom fixé par Éric le 6 nov.) ; tout cardinal est Classe 2 (G-5).</li>
  <li><span class="st g">GOVERNANCE</span>Ordre fixe des dix attributs (Éric, 6 nov.) : X, Y, Z ; forme, étirement-écrasement, couleur ; avant-arrière, rotation, centre-extérieur (les trois moments triangulaires, sur X, Y, Z) ; saturation. Chaque case porte son icône : sept icônes Fleur de vie (UM Investor Deck v11, diapo 10) et trois dessins d'Éric (étirement-écrasement, avant-arrière, centre-extérieur), tels quels.</li>
  <li><span class="st g">GOVERNANCE</span>Objet central (Éric, 10 nov., 22 h 51 et 23 h 17 ; YB1 v20.21, « in the core, everywhere ») : la Classe 4 est un seul objet. Sa position dans l'espace n'est pas établie : il se tient dans son espace réservé, le centre creux de la chambre (rayon &lt; 1, où aucun objet de Classe 1, 2 ou 3 ne va), et ne fait que réagir. Son corps manifeste le collapse des attributs physiques et angulaires de tout le système, sur le même ensemble que Z0 (un seul ensemble, une seule moyenne). Il n'a pas d'enveloppe : ce corps est l'objet central, quatre fois la taille d'un objet de Classe 1, dessiné par-dessus tout (Éric, 11 nov., 5 h 32) ; il porte Z-ZERO. Le système est contenu dans sa borne ; les objets de Classe 2 y portent leur propre jeu de tensions. Les vecteurs or partent de Z0(τ), la moyenne de tout (marqueur or sur le fil), pas de lui. Rien ne le chevauche. Un seul chemin dans le cœur du moteur : toutes les ancres et tous les étages futurs le portent. Rév. 23.18 (Éric, 15 nov.) : dans son microcosme, la Classe 4 occupe désormais une place, le collapse du choc micro − macro ; dans la chambre extérieure, elle garde son espace réservé.</li>
  <li><span class="st g">GOVERNANCE</span>Vue d'ouverture (Éric, 11 nov., 13 h 38) : seulement les objets et l'environnement, aucune ligne entre les objets. Vecteurs depuis Z0(τ), traînées des cardinaux, liens club ↔ club, traînée du transfert (LNH) et diagonale Ω–Σ–α attendent dans Couches ; les liens de la chaîne n'apparaissent qu'au choix d'un objet (v21.63.4 : retirés, sur ordre d'Éric ; la surbrillance montre la relation). Tous les liens de la page restent.</li>
  <li><span class="st g">GOVERNANCE</span>Panneaux déplaçables ou effaçables (Éric, 11 nov., 15 h 14) : rien ne doit cacher le moteur. La fenêtre gaussienne, seul panneau posé sur la chambre, se déplace par sa barre de titre (double clic : retour près de son icône) et s'efface par × ou Échap. La fiche s'efface par son ×, par Fiche ◨ ou la touche ] ; la colonne d'icônes par ◧ Attributs ou [ ; Vue pleine (\) efface les deux. Le HUB ne fait que relier le moteur réel ; chaque nouvel étage du HUB devient un nouvel objet du moteur.</li>
  <li><span class="st g">GOVERNANCE</span>Société · Musique (rév. 23.16, ancre #music ; Éric, 11 nov. : « as we build the hub, it's just gonna be another new object in the engine ») : le fichier Spotify 2021 de Gary Kivenko devient un système de Classe 4 du moteur, même squelette que la LNH. Un seul instantané (T₀ = T₁) : aucun mouvement, dérive [INCOMPLET]. Classe 1 montrée : 10 titres les plus populaires par genre (PROPOSED) ; Classe 2 : genres, tonalités, modes, contenu, mesures ; poids égal.</li>
  <li><span class="st g">GOVERNANCE</span>Z-ZERO relatif (Éric, 15 nov. 2026, vocal) : la référence est le point d'entrée du drill-down. Ouvert depuis World, tout se lit par rapport à World ; ouvert depuis Europe, Europe devient le zéro. Un système ouvert seul garde son propre Z-ZERO. La lecture du haut vers le bas ne vaut que si la même mesure court partout : sinon le sous-système se lit seul. La lecture relative est un ratio, Z-ZERO de l'élément lu avec la mesure du point d'entrée / Z-ZERO du point d'entrée, et les seuils la règlent. Le Z-ZERO absolu du système ne change pas.</li>
  <li><span class="st g">GOVERNANCE</span>Microcosme (Éric, 15 nov. 2026, vocal ; rév. 23.18) : le microcosme porte la lecture relative, la chambre extérieure la lecture absolue ; côte à côte, elles montrent les tensions et servent au réglage. Chaque élément du microcosme manifeste ses dix attributs. La Classe 4 y occupe une place : le collapse du choc entre les deux systèmes, micro et macro. À l'ouverture : seulement des objets, aucune ligne, toutes les classes jusqu'à la Classe 1 (le fil Z0 devient une couche à allumer).</li>
  <li><span class="st p">PROPOSED</span>Lecture de la règle (rév. 23.18) : l'élément est lu avec les lignes et les seuils à cinq zones publiés par le point d'entrée ; le choc est, attribut par attribut, micro − macro sur l'ensemble de Z0 (Classe 1 présente ; Classe 2 et Classe 3 selon les cases de Z0), moyenné et borné à ±1 ; la Classe 4 du microcosme se place en Σ + ce choc et en prend les dix attributs (sans choc : un cube vert, droit, immobile, en Σ). Microcosme : rayon 1 → 3 ramené à 0,50 → 0,74, hauteur × 0,3, tailles × 0,24, jamais de chevauchement. Lignes Fourier d'un point d'entrée : recalculées sur les axes lus avec sa mesure.</li>
  <li><span class="st g">GOVERNANCE</span>Confinement du microcosme (rév. 23.19) : le mouvement de l'objet central — fil Z0, dérive, choc micro − macro, espacement — reste dans le volume intérieur de son microcosme. Ce qui dépasserait est repris par un seul gain, lisse, sur tout le déplacement (et sur la taille seulement si le corps est plus grand que le volume). Rien ne sort dans la chambre. Le fantôme de trajectoire est une couche (« Classe 4 · fantôme de trajectoire ») : passé fidèle et très effacé, lancer vers l'avant (Fantôme ou Fourier) doux puis plus ferme, caché quand aucune trajectoire ne s'applique. L'objet central reste premier ; le fil Z0 n'est pas couvert.</li>
  <li><span class="st g">GOVERNANCE</span>Progression Z0 transposée (rév. 23.20) : dans le microcosme, l'objet central parcourt le fil Z0 replié de T₀ à T₁. Sa position relative change avec la séquence, en même temps que la forme, la couleur, l'étirement-écrasement et les angles. L'ancre de la chambre reste en [0, 0, 0]. Le gain lisse garde le corps à l'intérieur de la paroi (0,74). Le fantôme de trajectoire suit cette position vivante.</li>
  <li><span class="st o">OPEN</span>Espace provisoire (Éric, 10 nov., 23 h 20) : c'est du microcosme qu'on projettera un espace provisoire. La règle de projection n'est pas encore donnée ; rien n'est projeté.</li>
  <li><span class="st g">GOVERNANCE</span>Canon Z0 (Éric, 5 nov.) : Z0 est la moyenne de tout, calculée comme un seul ensemble (Classe 1 ; Classe 2 des niveaux actifs si la case est cochée ; conteneurs de Classe 3 actifs si la case est cochée). Fil Z0 linéaire de Z0(T₀) à Z0(T₁) ; chaque objet, chaque fantôme = fil + écart, et l'écart suit la demi-arche cycloïdale axe par axe : montée c(t) = (πt − sin πt)/π, descente 1 − c(1 − t), axe inchangé immobile. Les couleurs suivent la même règle, canal par canal. Pousser et tirer : cocher ou décocher recalcule aussitôt le fil, les positions, les fantômes et les lancers.</li>
  <li><span class="st g">GOVERNANCE</span>Axe de rotation des formes (Éric) : par les sommets, jamais par les faces. Dodécaèdre α de sommet à sommet opposé ; merkaba Ω de pointe à pointe ; tétraèdre φ⁺ sommet en haut, il roule sur sa base ; octaèdre φ⁻ de sommet à sommet ; cube Σ, seule exception, posé à plat sur une face. Survol exact : un objet de Classe 1 répond d'abord, même à l'intérieur d'une Classe 2.</li>
  <li><span class="st g">GOVERNANCE</span>Fantômes réels (Éric, 9 nov.) : un fantôme est une copie de l'objet, avec sa forme, sa couleur, sa saturation, son étirement et ses inclinaisons à ce point du trajet, à la taille du canon. Le volume règle la densité de leur présence le long de la ligne, jamais leur taille. Les fantômes ne portent ni symbole ni information : seul l'objet de tête les porte. Les fantômes lancés sont creux. « Volume au contact » écarte l'environnement jusqu'à ce que, au plus serré, deux fantômes d'une traîne se touchent bord à bord.</li>
  <li><span class="st g">GOVERNANCE</span>Volume du fantôme (spécification Grok, 9 nov.) : un cadran distinct du Volume du système, jamais fusionné ; il règle ensemble la densité de l'écho (plus de fantômes par pas médian, même règle) et sa clarté, globalement et pour chaque titre (fiche). Gradient : l'objet de tête est le plus lumineux, la lumière décroît jusqu'à l'origine, la marque la plus faible encore visible ; c'est le contrôle intégré de la transposition Z0. Icônes révision 2 (jeu préféré d'Éric) : cases 5, 7 et 9 redessinées dans le style Fleur de vie.</li>
  <li><span class="st g">GOVERNANCE</span>Information dans l'objet (règle commune 1, 6 nov.) : chaque objet de Classe 1 porte son symbole en lui ; chaque objet de Classe 2 porte son nom en lui ; l'objet choisi montre en lui sa fiche courte. Même structure pour tout système lu : pour la LNH, la photo du joueur et sa courte description iront dans l'objet. Interface (Éric, 9 nov.) : un clic sur une icône ouvre, dans le même panneau, le choix de l'analyse et les bornes de sa gaussienne ; chaque panneau latéral se masque et revient (touches [ et ]).</li>
  <li><span class="st p">PROPOSED</span>Formes opératoires : écartement minimal des positions affichées (rayons additionnés × 1,06 ; les cardinaux bougent huit fois moins que les titres ; les valeurs des fiches restent celles des données) ; collapse des conteneurs pondéré par la valeur échangée ; bornes calculées sur l'union des deux prises ; D₄ local = τ·(1 + v), soit la diagonale du cuboïde φd × √2d × √3d ; V = moyenne des neuf ; T = moyenne sur tous les points ; Fourier court 5 séances, long 63 ; cardinaux pondérés par la valeur échangée ; conteneur d'un titre = zone de sa projection sur la diagonale ; λ⁻ et λ⁺ posés à ∓0,4 ; échelles de couleur, d'étirement, de rotation et d'inclinaison.</li>
  <li><span class="st g">GOVERNANCE</span>Fantôme v19 (5 nov., Éric, de vive voix), règle universelle : le fantôme va du point de départ (T₀) au point d'arrivée (l'objet à la séance courante). La colonne choisie, le volume d'abord, règle seulement la fréquence d'apparition entre les deux : un fantôme à chaque pas égal de sa grandeur cumulée, et non à chaque séance. Elle ne touche jamais la taille ni l'intensité : tous les fantômes ont la même taille. Deux fantômes ne se chevauchent jamais. La distance entre fantômes exprime l'ampleur du changement ; les grands espaces aux extrêmes sont voulus, l'espace est un attribut de sens. La règle vaut pour chaque colonne.</li>
  <li><span class="st g">GOVERNANCE</span>Bornes de la règle (Éric) : au plus serré du système, les fantômes se touchent bord à bord (×1) ; au plus large, l'écart est le plus long atteint dans le système. Tout tient dans tout avec les mêmes bornes ; ce qui ne répond pas à la règle est nommé hors règle, et c'est une anomalie à lire, pas à corriger.</li>
  <li><span class="st p">PROPOSED</span>Pas de l'horloge = une médiane du titre sur la fenêtre [T₀ du titre, T₁] (médiane standard : moyenne des deux valeurs centrales quand leur nombre est pair ; recalculée quand T₀ ou T₁ bouge ; |rendement du jour| = |rendement log|, comme la volatilité 20 séances, et une séance plate compte dans sa médiane ; un volume nul est une absence et n'y compte pas ; alignée sur le prototype v19 de Grok, note du 5 nov., 20 h 15) (volume du jour ÷ volume médian du titre ; idem pour la valeur échangée, le |rendement du jour| et la volatilité 20 séances) ; « séance » sert de témoin. Le pas de la séance d+1 règle les fantômes du trajet d → d+1, posés en ligne droite dans l'espace des attributs. Diamètre commun = plus courte distance entre deux fantômes d'une même traîne, dans tout le système, hors paroi ; un fantôme posé sur la paroi (au-delà des bornes 0,5 % / 99,5 %) est hors règle : il est dessiné creux, compté, et ne règle pas la règle ; le Volume (F3) dilate l'espacement et le diamètre ensemble. Les copies sont à la taille du canon ; tant que le Volume ne les écarte pas, elles peuvent se chevaucher au plus serré : c'est le Volume au contact qui rétablit le bord à bord. Couleur = secteur. Mémoire : toute la période par défaut (5, 20 ou 63 séances en option). Couche « Fantôme · lignes de trajectoire » : traînées des cardinaux et chemin du titre choisi. En mode Fantôme, Fourier est calculé à chaque séance ; l'espacement des prises ne s'applique pas.</li>
  <li><span class="st o">OPEN</span>Chevauchements entre traînes de titres différents : la règle est appliquée à l'intérieur de chaque traîne ; deux titres au même état se superposent et ce n'est pas corrigé. Placement : Grok pose les titres sur le plan rendement cumulé × volatilité ; ici, la chambre toroïdale ajoute la valeur échangée sur 20 séances en profondeur.</li>
  <li><span class="st p">PROPOSED</span>Lancer devant l'objet réel (rév. 22) : depuis la séance sous le curseur, chaque titre lance h fantômes (5, 10 ou 20), même taille, un par pas médian (l'horloge future, inconnue, compte un pas par séance), sur la demi-arche cycloïdale. Les objets de Classe 2 portent le poids : déplacement lancé = moyenne pondérée des déplacements de ses cardinaux des niveaux actifs (secteur, pays, industrie) sur les h séances précédentes ; poids = valeur échangée du cardinal, ou égal. Précision : quand la séance d + h existe, point lancé contre point réel et contre l'immobile ; habileté = 1 − erreur ÷ erreur de l'immobile. C'est ici que l'âme (ESTHER, Esmeralda, CLAVIS) se branchera : l'écart entre fantômes lancés et fantômes passés est leur terrain.</li>
  <li><span class="st o">OPEN</span>Appariement montée/descente : les formules d'Éric sont suivies telles qu'écrites (Grok signale que « ease-out » désigne d'ordinaire l'autre demi-arche). Icônes X et Y : posées selon les définitions d'Éric (X la diagonale, Y la verticale), alors que les fichiers « case 01 » et « case 02 » de Grok sont dans l'ordre inverse : à confirmer.</li>
  <li><span class="st o">OPEN</span>Pouvoir discriminant au-delà des coordonnées brutes ; seuil d'émergence des Poppers ; source du résidu GEP de 99 % ; pont avec l'âme (CLAVIS) non branché.</li></ul>`;
}
function attrRows(v0,v1,raw0,raw1,ks){
  const sg=x=>(x>=0?'+':'')+x.toFixed(5);
  return ATTR.map((A,k)=>{
    if(ks&&!ks.includes(k))return '';
    const z0=v0?zoneOf(v0[k]):null,z1=v1?zoneOf(v1[k]):null,zl=z1!=null?z1:z0;
    const c0=v0?TAU*(1+v0[k])-ZZ[S.T0]:null,c1=v1?TAU*(1+v1[k])-ZZ[S.T1]:null;
    const chip=z=>z==null?'<span class="z" style="background:var(--line-2);color:var(--muted)">·</span>':`<span class="z" style="background:${ZCOL[z]}">${ZN[z]}</span>`;
    const rawTxt=(raw0||raw1)?`${raw0?esc(raw0(k)):'—'} → ${raw1?esc(raw1(k)):'—'}`:'collapse des membres';
    return `<div class="row"><span class="a"><img class="ico" src="${ICO[k]}" alt="${k+1}">${esc(A.name)} · <span style="color:var(--muted)">${esc(A.levels[zl])}</span></span><span class="zz">${chip(z0)}<i>→</i>${chip(z1)}</span>
    <span class="n">${esc(LINEINFO[eff(k)].label)} : ${rawTxt} · v ${v0?sgn(v0[k]):'—'} → ${v1?sgn(v1[k]):'—'} · D₄ − Z-ZERO ${c0!=null?sg(c0):'—'} → ${c1!=null?sg(c1):'—'}${c0!=null&&c1!=null?' · relatif '+sg(c1-c0):''}</span></div>`;
  }).join('');
}
/* v21.63 — Fiche lines (YB1 → Claude, 10 Dec 2026, 11 h 20: the wage lines were in the analysis list but not on the country Fiche).
   On every column floor (Santé, Villes, Art, Sport, Voyage), the Class 1 Fiche lists every line of the floor that is not on one of the
   ten attributes, T₀ → T₁, as given. An empty cell stays empty and is said [INCOMPLET]; nothing is imputed. Geometry unchanged. */
function ficheLines(j0,j1){
  if(!GC||!DATA.lines)return '';
  const on={};for(let k=0;k<ATTR.length;k++)on[eff(k)]=1;
  const L=DATA.lines.filter(l=>!on[l.id]&&LN[l.id]);if(!L.length)return '';
  const cell=(id,j,p)=>p&&Number.isFinite(LN[id][j])?esc(fmt(id,LN[id][j])):'<span class="fl-gap">[INCOMPLET]</span>';
  let gaps=0;
  const rows=L.map(l=>{const a=PRES[j0]&&Number.isFinite(LN[l.id][j0]),b=PRES[j1]&&Number.isFinite(LN[l.id][j1]);if(!a&&!b)gaps++;
    return `<div class="row fl${!a&&!b?' fl-empty':''}"><span class="n">${esc(l.label)} : ${cell(l.id,j0,PRES[j0])} → ${cell(l.id,j1,PRES[j1])}</span></div>`}).join('');
  return `<details class="flines" open><summary><h2 style="display:inline;margin:0">Lignes de Fiche <span>${L.length} hors des axes${gaps?' · '+gaps+' vides [INCOMPLET]':''}</span></h2></summary><div class="rows">${rows}</div></details>`;
}
(function(){const st=document.createElement('style');st.textContent='#fiche details.flines{margin-top:12px}#fiche details.flines>summary{cursor:pointer;list-style:none}#fiche .row.fl .n{white-space:normal}#fiche .fl-gap{color:#e8c872}#fiche .row.fl-empty{opacity:.62}';document.head.appendChild(st)})();
function curveTxt(v0,v1){
  if(!v0||!v1)return 'Présent à une seule prise : il entre ou sort du champ pendant la transition.';
  const ax=['X','Y','Z'].map((n,a)=>{const d=v1[a]-v0[a];return {n,s:d>0?1:d<0?-1:0}});
  const t=ax.map(o=>o.n+' '+(o.s>0?'monte, c(t)':o.s<0?'descend, 1 − c(1 − t)':'immobile')).join(' · ');
  const straight=ax.every(o=>o.s===ax[0].s&&o.s!==0);
  return 'Courbe F, une par axe, lue contre le fil Z0 : '+t+(straight?'. Trajectoire droite : les trois axes suivent la même courbe, signal d\'anomalie (13 sept.).':'.');
}
function drawSpark(series,cuts,label){
  const c=$('spark');if(!c)return;const g=c.getContext('2d'),dpr=Math.min(2,window.devicePixelRatio||1),W=c.clientWidth,H=c.clientHeight;
  c.width=W*dpr;c.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);
  const fin=series.filter(Number.isFinite);if(!fin.length)return;
  let lo=Math.min(...fin,...(cuts||[])),hi=Math.max(...fin,...(cuts||[]));if(hi===lo)hi=lo+1;
  const X=d=>2+d/(F-1)*(W-4),Y=y=>H-4-(y-lo)/(hi-lo)*(H-14);
  (cuts||[]).forEach((c0,z)=>{g.strokeStyle=ZCOL[z+1]+'66';g.beginPath();g.moveTo(0,Y(c0));g.lineTo(W,Y(c0));g.stroke()});
  g.strokeStyle='#a6dcff';g.lineWidth=1.3;g.beginPath();let st=false;
  series.forEach((y,d)=>{if(!Number.isFinite(y)){st=false;return}st?g.lineTo(X(d),Y(y)):g.moveTo(X(d),Y(y));st=true});g.stroke();
  [[S.T0,'T₀'],[S.T1,'T₁'],[curD(),'']].forEach(([d,t])=>{g.strokeStyle=t?'#5c6a82':'#ffffff';g.beginPath();g.moveTo(X(d),8);g.lineTo(X(d),H);g.stroke();if(t){g.fillStyle='#8b98ad';g.font='9px "IBM Plex Mono", monospace';g.fillText(t,X(d)+2,9)}});
  g.fillStyle='#5c6a82';g.font='9px "IBM Plex Mono", monospace';g.textAlign='right';g.fillText(label,W-2,9);
}
/* Rev. 23.10: the central object holds its reserved space, the hollow centre. Nothing is projected there yet (Éric, 10 Nov., 23 h 20). */
function c4Place(){
  return `<dl class="kv"><dt>Place</dt><dd>espace réservé · centre creux de la chambre (rayon &lt; 1)</dd>
    <dt>Position dans l'espace</dt><dd>non établie · ancre de la chambre en [0, 0, 0]</dd>
    <dt>Microcosme</dt><dd>lecture relative 23.18 conservée · position relative vivante sur la progression Z0 transposée (T₀ → T₁, rév. 23.20) · gain ${MCG.sens.toFixed(3)} · paroi ${MCG.wall.toFixed(2)} · fantôme synchronisé · projection d'un espace provisoire : pas encore</dd></dl>
    <p class="note"><span class="st g">GOVERNANCE</span>Éric, 15 nov. : le microcosme et la couche extérieure forment le gabarit pour comparer les deux lectures, tracer les tensions et ajuster le réglage. <span class="st o">OPEN</span>La projection d'un espace provisoire depuis le microcosme (Éric, 10 nov.) n'a toujours pas de règle.</p>`;
}
function c4Block(){
  const D=[0,1,2].map(a=>Z0B[a]-Z0A[a]),mod=Math.hypot(D[0],D[1],D[2]),sg=x=>(x>=0?'+':'')+x.toFixed(5);
  const dir=mod>0?'('+D.map(x=>(x>=0?'+':'')+(x/mod).toFixed(3)).join(', ')+')':'0 · aucune dérive';
  const z=(ti,k)=>C4N[ti]?ATTR[k].levels[zoneOf(C4V[ti*10+k])]:'—';
  return `<h2 style="margin-top:12px">Objet central · Classe 4 vivante · dérive-comme-signal <span>${C4N[0]} → ${C4N[1]} ${UN}</span></h2>
    <dl class="kv"><dt>Dérive de Z0 · Δ (X, Y, Z)</dt><dd>(${D.map(sg).join(', ')})</dd><dt>Module</dt><dd class="big">${mod.toFixed(5)}</dd><dt>Direction</dt><dd>${dir}</dd>
    <dt>Ensemble de Z0 · Classe ${['1',S.layers.z0c2?'2':'',S.layers.z0c3?'3':''].filter(Boolean).join(' + ')}</dt><dd>${Z0N[0]} → ${Z0N[1]}</dd>
    <dt>Centre-extérieur (distance moyenne à Z0)</dt><dd>${Number.isFinite(C4CE[0])?C4CE[0].toFixed(4):'—'} → ${Number.isFinite(C4CE[1])?C4CE[1].toFixed(4):'—'}</dd></dl>
    <table class="zt">${ATTR.map((A,k)=>`<tr><td><img class="ico" src="${ICO[k]}" alt="${k+1}"> ${esc(A.name)}</td><td>${esc(z(0,k))} → ${esc(z(1,k))}</td></tr>`).join('')}</table>
    <p class="note">L'objet central est la Classe 4 elle-même. Sa position dans l'espace n'est pas établie (Éric, 10 nov., 23 h 17) : il se tient dans son espace réservé, au centre creux de la chambre, et ne fait que réagir. Son corps manifeste le collapse des attributs physiques et angulaires de tout le système à chaque prise — forme, étirement-écrasement, couleur, avant-arrière, rotation, centre-extérieur, avec la saturation — sur le même ensemble que Z0 (un seul ensemble, une seule moyenne). Il passe de T₀ à T₁ par la demi-arche cycloïdale. Pas d'enveloppe autour de lui : ce corps est l'objet central, quatre fois la taille d'un objet de Classe 1, dessiné par-dessus tout. X, Y, Z effondrés sont Z0 lui-même : ils se lisent ici, ils ne placent pas l'objet. Les vecteurs or partent de Z0(τ), la moyenne de tout (marqueur or sur le fil), vers chaque objet rendu (couche « vecteurs depuis Z0(τ) »).</p>
    ${c4Place()}`;
}
function zoneBand(v,z,thr){const e=[-1,-.6,-.2,.2,.6,1];if(z===0)return v<e[1]+thr;if(z===4)return v>=e[4]-thr;return v>=e[z]-thr&&v<e[z+1]+thr}
function axesNow(i){const p0=PRES[i*F+S.T0],p1=PRES[i*F+S.T1];if(!p0&&!p1)return null;const A=(i*F+(p0?S.T0:S.T1))*10,B=(i*F+(p1?S.T1:S.T0))*10,u=S.prog;return [0,1,2].map(k=>CY(V[A+k],V[B+k],u))}
function zoneListHTML(z){
  const thr=S.zoneThr||(S.zoneThr={0:0,1:0,2:0});
  const rows=[];
  for(let i=0;i<N1;i++){const ax=axesNow(i);if(!ax)continue;if(!zoneBand(ax[0],z,+thr[0]||0)||!zoneBand(ax[1],z,+thr[1]||0)||!zoneBand(ax[2],z,+thr[2]||0))continue;rows.push({i,name:TK[i].s,w:wOf(i*F+(PRES[i*F+S.T1]?S.T1:S.T0)),ax})}
  rows.sort((a,b)=>b.w-a.w);
  const gap=rows.length<3?' <span class="um-gap-badge" style="display:inline-block;background:#e0533f;color:#fff;font:700 10px/1.2 system-ui,sans-serif;padding:1px 5px;border-radius:3px">LACUNE / GAP</span>':'';
  const defs='α +1 · Σ 0 · Ω −1 · λ⁺ entre 0 et +1 · λ⁻ entre −1 et 0';
  const sl=(ax,lab)=>`<label style="display:flex;gap:6px;align-items:center;margin:2px 0">${lab} <input data-zthr="${ax}" type="range" min="-0.35" max="0.35" step="0.01" value="${(+thr[ax]||0).toFixed(2)}" aria-label="Seuil ${lab}"></label>`;
  return `<p class="note"><b>${esc(ZNL[z])}</b> · ${defs}. Seuils sur X, Y, Z déjà normalisés par les bornes gaussiennes (S.cut, 20/40/60/80), au T du curseur. <button type="button" id="zone-close">Fermer</button></p>
    <div>${sl(0,'X')}${sl(1,'Y')}${sl(2,'Z')}</div>
    <h2 style="margin-top:10px">Contenu <span id="zone-n">${rows.length}</span>${gap}</h2>
    ${rows.length>20?'<input id="zone-q" type="search" placeholder="Filtrer" aria-label="Filtrer le contenu" style="width:100%;margin:4px 0">':''}
    <div class="members" id="zone-members">${rows.map(r=>`<button type="button" data-zmem="${r.i}">${esc(r.name)} <em>Classe 1</em> <em>${r.ax.map(x=>x.toFixed(2)).join(' ')}</em></button>`).join('')}</div>`;
}
function renderFiche(){
  const s=S.sel||{kind:4},d=curD(),k=S.open,id=eff(k);
  if(s.side){
    fiche.innerHTML=`<div class="cls">Classe 4 · à côté de Finance</div><h3>${esc(s.label)}</h3><div class="meta">${esc(s.note||'')}</div><p class="note">Hors de la galaxie finance : ni agrégat, ni zone, ni dérive de Finance. Double-clic pour entrer. La Classe 4 de cet étage remonte à Finance.</p>`;
    return;
  }
  let h='';
  if(s.kind===5){
    h=`<div class="cls">Z0 · moyenne de tout · placeholder</div><h3>Fil Z0</h3>
    <div class="meta">Un seul ensemble, une seule valeur par prise. Le vrai Z0, produit d'un triple effondrement, n'est pas calculable aujourd'hui. Z0 n'est pas Z-ZERO (sortie scalaire de la chaîne H → V → T), ni la place de l'objet central de Classe 4 : sa position dans l'espace n'est pas établie (Éric, 10 nov., 23 h 17). Z0(τ) est l'ancre des vecteurs or ; Z-ZERO est la valeur que porte l'objet central.</div>
    <dl class="kv"><dt>Z0(T₀) · ${DATA.dates[S.T0]}</dt><dd>${z0txt(Z0A)}</dd><dt>Z0(T₁) · ${DATA.dates[S.T1]}</dt><dd>${z0txt(Z0B)}</dd>
    <dt>Ensemble</dt><dd>${Z0N[0]} → ${Z0N[1]} points</dd><dt>Classe 2</dt><dd>${S.layers.z0c2?'comptée · niveaux '+CTYS.filter(t=>S.layers[t]).map(t=>CTYPE[t].label.toLowerCase()).join(', '):'non comptée'}</dd><dt>Classe 3</dt><dd>${S.layers.z0c3?'comptée (conteneurs actifs habités)':'non comptée'}</dd></dl>
    <p class="note">Pousser et tirer : dans Couches, « Z0 compte la Classe 2 », « Z0 compte la Classe 3 » et les niveaux de Classe 2 changent l'ensemble. Le fil, les positions, les fantômes et les lancers se recalculent aussitôt. Le fil est droit en coordonnées (X, Y, Z) ; dans la chambre toroïdale, il se courbe avec le cadran.</p>`;
  } else if(s.kind===4){
    const o0=zoneCounts(k,S.T0),o1=zoneCounts(k,S.T1);
    const M=[0,1,2,3,4].map(()=>[0,0,0,0,0]);let migr=0;
    for(let i=0;i<N1;i++){const a=i*F+S.T0,b=i*F+S.T1;if(PRES[a]&&PRES[b]){const za=zoneOf(V[a*10+k]),zb=zoneOf(V[b*10+k]);M[za][zb]++;if(za!==zb)migr++}}
    const mx=Math.max(1,...M.flat());
    h=`<div class="cls">Classe 4 · système contenu et borné</div><h3>${esc(SYS.name)}</h3>${SPORTPH.length?`<p class="note">Visibles : ${esc((SYS.visibleSports||[]).join(' · '))}. Placeholders [INCOMPLET], sans donnée : ${esc(SPORTPH.map(p=>p.name).join(' · '))}.</p>`:''}${SYS.empty?`<p class="note" style="color:#e8c872">[INCOMPLET] ${esc(SYS.name)} est vide : aucun étage ni donnée pour l'instant, rien n'est inventé. Deux clics sur l'objet central ramènent à l'accueil du HUB.</p>`:''}
    <div class="meta">${HK?hkMeta4():GC?`${N1} ${UN} · `+Object.keys(CTYPE).map(ty=>CARDS.filter(c=>c.ty===ty).length+' '+CTYPE[ty].plural).join(' · '):`${N1} titres · ${CARDS.filter(c=>c.ty==='sec').length} secteurs · ${CARDS.filter(c=>c.ty==='cty').length} pays · ${CARDS.filter(c=>c.ty==='ind').length} industries`} · 5 conteneurs actifs (Ω, λ⁻, Σ, λ⁺, α) · singularité au centre du système</div>
    <dl class="kv"><dt>Z-ZERO(T₀) · ${DATA.dates[S.T0]}</dt><dd>${f8(ZZ[S.T0])}</dd><dt>Z-ZERO(T₁) · ${DATA.dates[S.T1]}</dt><dd>${f8(ZZ[S.T1])}</dd>
    <dt>ΔZ</dt><dd class="big">${(ZZ[S.T1]-ZZ[S.T0]>=0?'+':'')+f8(ZZ[S.T1]-ZZ[S.T0])}</dd></dl>
    ${relBlock()}
    <dl class="kv"><dt>Z0(T₀) · fil</dt><dd>${z0txt(Z0A)}</dd><dt>Z0(T₁) · fil</dt><dd>${z0txt(Z0B)}</dd></dl>
    <p class="note">singularité : au centre exact du système, un point sombre à liseré clair, où l'on plonge vers l'infini. Le fantôme de l'objet central est le fantôme court : 8 copies sur 35 % du déplacement, en ligne droite derrière T₁. Les marques T₀ et T₁ restent. L'objet central se tient dans son espace réservé, au centre creux de la chambre ; sa position dans l'espace n'est pas établie. Il porte Z-ZERO, sortie scalaire de la chaîne. Le fil Z0 (or pointillé, marqueur or à l'instant) est le repère des mouvements et l'ancre des vecteurs : trois choses distinctes. Pousser et tirer : dans Couches, « Z0 compte la Classe 2 », « Z0 compte la Classe 3 » et les niveaux de Classe 2 changent l'ensemble ; le corps de l'objet central, le fil, les positions, les fantômes et les lancers se recalculent aussitôt.</p>
    ${c4Block()}
    ${S.ghost&&S.thr?thrBlock4():''}${HK?hkBlock4():''}
    <h2 style="margin-top:12px">Bibliothèque de Classe 4 <span>${esc(SYS.silo)} · ${LIB.filter(x=>x.data&&x.silo===SYS.silo).length} / ${LIB.filter(x=>x.silo===SYS.silo).length}</span></h2>
    <div class="chain">${LIB.filter(x=>x.silo===SYS.silo).map(x=>`<button class="chip" type="button" data-sys="${x.id}" ${x.data?'':'disabled'}><span>${esc(x.name)}</span><em>${x.id===SYS.id?'affiché':x.data?'chargé · ouvrir':'en attente de YB1'}</em></button>`).join('')}</div>
    <h2 style="margin-top:12px">Migration T₀ → T₁ <span>${esc(ATTR[k].name)}</span></h2>
    <table class="mig"><tr><th>T₀╲T₁</th>${[0,1,2,3,4].map(z=>`<th style="color:${ZCOL[z]}">${ZN[z]}</th>`).join('')}<th>T₀</th></tr>
    ${[0,1,2,3,4].map(a=>`<tr><th style="color:${ZCOL[a]}">${ZN[a]}</th>${[0,1,2,3,4].map(b=>`<td style="background:${a===b?'#14202f':'rgba(166,220,255,'+(M[a][b]/mx*.35).toFixed(2)+')'}">${M[a][b]||''}</td>`).join('')}<td>${o0[a]}</td></tr>`).join('')}
    <tr><th>T₁</th>${o1.map(x=>`<td>${x}</td>`).join('')}<td></td></tr></table>
    <p class="note">${migr} ${UN} changent de zone. Vers les pôles : volée de corneilles ; retour vers les champs φ : murmuration. Aucun Popper n'est déclaré tant que son seuil reste OPEN.</p>
    <h2 style="margin-top:12px">Relevé de lecture</h2>
    <p class="note">${S.session?`Session ouverte le ${S.session.ouverte.replace('T',' ').slice(0,16)} UTC, mode ${S.session.mode}. Bornes fixées pour les dix attributs.`:'Aucune session ouverte : les bornes restent déplaçables. Ouvrez la session pour les fixer et créer le relevé.'} ${S.records.length} relevé(s) dans cette visite.</p>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button id="copyState" type="button">Copier l'état pour l'âme (JSON)</button></div>
    <div id="dumpBox"></div>
    <h2 style="margin-top:12px">Statuts</h2>${statusBlock()}`;
  } else if(s.kind===3){
    const z=s.idx,rows=ATTR.map((A,kk)=>`<div class="row"><span class="a"><img class="ico" src="${ICO[kk]}" alt="${kk+1}">${esc(A.name)}</span><span class="z" style="background:${ZCOL[z]}">${zoneCounts(kk,S.T0)[z]} → ${zoneCounts(kk,S.T1)[z]}</span></div>`).join('');
    const mem=boxMembers(z,S.T1);
    h=(C3ON[z]?`<div class="cls">Classe 3 · conteneur fixe actif</div><h3>${esc(ZNL[z])}</h3><div class="meta">${C3ROLE[z]} · piège fixe en (X, Y, Z) = ${c3xyz(z)} · rayon 0,3 · T₀ ${DATA.dates[S.T0]} → T₁ ${DATA.dates[S.T1]}</div>
      <h2 style="margin-top:10px">Manifeste le collapse de ses contenus <span>${C3N[z*2]} → ${C3N[z*2+1]} ${UN}</span></h2>
      <p class="note">Forme, étirement-écrasement, couleur, avant-arrière, rotation et centre-extérieur du conteneur : collapse des ${UN} qu'il contient à chaque prise, ${HK?'pondéré par les matchs joués':GC?'à poids égal':'pondéré par la valeur échangée'} comme pour les cardinaux.</p>
      <div class="rows">${attrRows(c3v(z,0),c3v(z,1),null,null,[3,4,5,6,7,8])}</div>`
      :`<div class="cls">Classe 3 · piège <span style="text-transform:none">λ</span> · non activé</div><h3>${C3SYM[z]} · champ ${ZN[z]}</h3><div class="meta">En attente en (X, Y, Z) = ${c3xyz(z)} · rayon 0,3 · T₀ ${DATA.dates[S.T0]} → T₁ ${DATA.dates[S.T1]}</div><p class="note">Prêt à être conditionné pour recevoir sa cible. L'activation est un acte humain : tant qu'il n'est pas activé, le champ ${ZN[z]} reste ouvert et les ${UN} qui y passent ne sont pas contenus.</p>`)+`
    <p class="note">Nombre de ${UN} dans la zone ${ZN[z]}, attribut par attribut, de T₀ à T₁ :</p><div class="rows">${rows}</div>
    ${zoneListHTML(z)}`;
  } else if(s.kind===1&&HK){
    h=hkFiche1(s);
  } else if(s.kind===1&&GC){
    const t=TK[s.idx],j0=s.idx*F+S.T0,j1=s.idx*F+S.T1,v0=vals(s,S.T0),v1=vals(s,S.T1);
    const vz=v1||v0,z0=vz?boxOf(vz[0],vz[1],vz[2]):2;
    h=`<div class="cls">Classe 1 · point de données</div><h3>${esc(t.s)}</h3><div class="meta">${esc(t.a)}${t.al?' · '+esc(t.al):''} · ${esc(DATA.dates[S.T1])}</div>
    <div class="chain">${t.c2.map(ci=>`<button class="chip" type="button" data-sel="2:${ci}"><span>${esc(CARDS[ci].name)}</span><em>Classe 2 · ${esc(CTYPE[CARDS[ci].ty].label.toLowerCase())}</em></button>`).join('')}
      <button class="chip" type="button" data-sel="3:${z0}"><span style="color:${ZCOL[z0]}">${C3ON[z0]?esc(ZNL[z0]):'champ '+ZN[z0]+' ouvert · '+C3SYM[z0]+' non activé'}</span><em>${C3ON[z0]?'Classe 3 · conteneur':'Classe 3 · aucun'}</em></button>
      <button class="chip" type="button" data-sel="4:0"><span>${esc(SYS.name)}</span><em>Classe 4 · système</em></button></div>`;
    if((SYS.id==='travel-us'||SYS.id==='travel-us-fares')&&window.UM_TRAVEL_FARECARD){const fc=window.UM_TRAVEL_FARECARD.card(t.s),k=h.indexOf('<div class="chain">');h=k>=0?h.slice(0,k)+fc+h.slice(k):h+fc} /* v21.38 (Éric, voice, 4 Dec 2026): the common denominators first */
    if(SYS.id==='travel-us'&&window.UM_TRAVEL_DAYS)h+=window.UM_TRAVEL_DAYS.card(t.s); /* v21.34 (Éric, 3 Dec 2026): flight days on the airport's fiche */
    if(!v0&&!v1)h+=`<p class="note">Hors du champ.</p>`;
    else{const r0=PRES[j0]?k2=>fmt(eff(k2),LN[eff(k2)][j0]):null,r1=PRES[j1]?k2=>fmt(eff(k2),LN[eff(k2)][j1]):null;
      h+=`<dl class="kv"><dt>D₄ vertical (÷ 9)</dt><dd>${PRES[j1]?f8(VI[j1]):'—'}</dd><dt>Contre Z-ZERO</dt><dd class="big">${PRES[j1]?((VI[j1]-ZZ[S.T1]>=0?'+':'')+(VI[j1]-ZZ[S.T1]).toFixed(8)):'—'}</dd></dl>
      <p class="note">${GCSNAP?'Un seul instantané : T₀ = T₁, aucun mouvement.':'Deux prises : '+esc(String(DATA.dates[S.T0]).indexOf('T₀')===0?DATA.dates[S.T0]:'T₀ '+DATA.dates[S.T0])+' → '+esc(String(DATA.dates[S.T1]).indexOf('T₁')===0?DATA.dates[S.T1]:'T₁ '+DATA.dates[S.T1])+'.'} ${SYS.id==='travel-us'?'IATA':String(SYS.id).indexOf('travel')===0?'Marché':'Identifiant Spotify'} ${esc(t.id)}.</p><div class="rows">${attrRows(v0,v1,r0,r1)}</div>`}
    h+=ficheLines(j0,j1); /* v21.63 (YB1 → Claude, 10 Dec 2026, 11 h 20; Éric, 8 Dec: every modification applies everywhere): every line of the floor not on an axis, on the Fiche */
  } else if(s.kind===1){
    const t=TK[s.idx],j0=s.idx*F+S.T0,j1=s.idx*F+S.T1,v0=vals(s,S.T0),v1=vals(s,S.T1);
    const cs=['sec','cty','ind'].map(ty=>cardOf(s.idx,ty));
    const vz=v1||v0,z0=vz?boxOf(vz[0],vz[1],vz[2]):2;
    h=`<div class="cls">Classe 1 · point de données</div><h3>${esc(t.s)}</h3><div class="meta">${esc(t.ind)} · T₀ ${DATA.dates[S.T0]} → T₁ ${DATA.dates[S.T1]}${t.o>0?' · coté depuis le '+DATA.dates[t.o]:''}</div>
    <div class="chain">
      <button class="chip" type="button" data-sel="2:${cs[0]}"><span>${esc(t.sec)}</span><em>Classe 2 · secteur</em></button>
      <button class="chip" type="button" data-sel="2:${cs[1]}"><span>${esc(t.cty)}</span><em>Classe 2 · pays</em></button>
      <button class="chip" type="button" data-sel="2:${cs[2]}"><span>${esc(t.ind)}</span><em>Classe 2 · industrie</em></button>
      <button class="chip" type="button" data-sel="3:${z0}"><span style="color:${ZCOL[z0]}">${C3ON[z0]?esc(ZNL[z0]):'champ '+ZN[z0]+' ouvert · '+C3SYM[z0]+' non activé'}</span><em>${C3ON[z0]?'Classe 3 · conteneur à T₁':'Classe 3 · aucun'}</em></button>
      <button class="chip" type="button" data-sel="4:0"><span>${esc(SYS.name)}</span><em>Classe 4 · système</em></button>
      ${LIB.filter(x=>x.data&&x.id!==SYS.id&&x.silo===SYS.silo&&x.tickers&&x.tickers.has(t.s)).map(x=>`<button class="chip" type="button" data-sys="${x.id}" data-tk="${esc(t.s)}"><span>aussi dans ${esc(x.name)}</span><em>Classe 4 · ouvrir</em></button>`).join('')}
    </div>`;
    if(S.ghost){const st=GHOST.stk&&GHOST.stk[s.idx],R=GHOST.ruler,x=v=>(v/R.dg).toFixed(v/R.dg<10?2:0).replace('.',',');
      h+=`<h2 style="margin-top:10px">${esc(GCLKL[S.gclk]||'')} séance par séance <span>×1 = médiane du titre = un fantôme</span></h2><canvas id="vbars" class="vbars" aria-label="Colonne d'horloge de chaque séance rapportée à la médiane du titre"></canvas>`;
      /* v21.66 (Éric, voix, 12 déc. 2026, 18 h 37): the per-title ghost volume moved to the single volume slider of the right column (S.gvolI kept) */
      if(S.thr)h+=thrBlock1(s.idx);
      if(st&&R&&st.n>1)h+=`<p class="note">${st.n} fantômes de T₀ à T₁ · écart le plus serré ×${x(st.min)} · le plus large ×${x(st.max)}${st.out?` · ${st.out} creux, sur la paroi : hors règle`:''} · règle du système : ×1 (bord à bord) → ×${R.max.toFixed(0)}</p>`}
    if(!v0&&!v1)h+=`<p class="note">Hors du champ aux deux prises.</p>`;
    else{
      const e0=PRES[j0]?VI[j0]-ZZ[S.T0]:null,e1=PRES[j1]?VI[j1]-ZZ[S.T1]:null,rel=e0!=null&&e1!=null?e1-e0:null;
      const r0=PRES[j0]?k2=>fmt(eff(k2),LN[eff(k2)][j0]):null,r1=PRES[j1]?k2=>fmt(eff(k2),LN[eff(k2)][j1]):null;
      h+=`<dl class="kv"><dt>Clôture</dt><dd>${PRES[j0]?fmt('lprice',LN.lprice[j0]):'—'} → ${PRES[j1]?fmt('lprice',LN.lprice[j1]):'—'}</dd>
      <dt>D₄ vertical (÷ 9)</dt><dd>${PRES[j0]?f8(VI[j0]):'—'} → ${PRES[j1]?f8(VI[j1]):'—'}</dd>
      <dt>Mouvement relatif</dt><dd class="big">${rel!=null?((rel>=0?'+':'')+rel.toFixed(8)):'—'}</dd></dl>${relRow1(s.idx)}
      <p class="note">${rel!=null?(rel>=0?'Il gagne contre son propre système entre les deux prises.':'Il perd contre son propre système entre les deux prises.')+' ':''}${curveTxt(v0,v1)}</p>
      <div class="rows">${attrRows(v0,v1,r0,r1)}</div>`;
    }
  } else {
    const c=CARDS[s.idx],v0=vals(s,S.T0),v1=vals(s,S.T1),q0=s.idx*F+S.T0,q1=s.idx*F+S.T1;
    const mem=HK?hkSortMembers(c.members):GC?c.members.slice().sort((a,b)=>(LN[DATA.cols[0]][b*F+S.T1]||0)-(LN[DATA.cols[0]][a*F+S.T1]||0)):c.members.slice().sort((a,b)=>(LN[WL][b*F+S.T1]||0)-(LN[WL][a*F+S.T1]||0));
    h=`<div class="cls">Classe 2 · cardinal · ${esc(CTYPE[c.ty].label.toLowerCase())}</div><h3>${esc(c.name)}</h3>
    <div class="meta">Membres dans le champ : ${CN[q0]} à T₀ → ${CN[q1]} à T₁ · poids ${HK?Math.round(CW[q0]).toLocaleString('fr-CA')+' → '+Math.round(CW[q1]).toLocaleString('fr-CA')+' matchs joués':GC?'égal (un '+UN.replace(/s$/,'')+' = un)':usd(CW[q0])+' → '+usd(CW[q1])+' échangés '+(TWO?'le jour même':'par séance (moyenne 20)')}</div>
    <p class="note">Super-instanciateur : collapse pondéré de tous les résultats spatiaux, physiques et angulaires de ses membres, à chaque prise. Il mène la danse. ${curveTxt(v0,v1)}</p>
    <div class="chain"><button class="chip" type="button" data-sel="4:0"><span>${esc(SYS.name)}</span><em>Classe 4 · système</em></button></div>${HK?hkFiche2(s.idx):''}`;
    if(GC&&c.agg)h+=aggBlock(c); /* v21.38: the Class 2's own weighted values (the ratio, not the mean of its members) */
    if(S.ghost&&S.thr&&THR.nowR){const r=THR.nowR.filter(x=>c.mset.has(x.i)),sm=summarize(r);
      h+=`<h2 style="margin-top:10px">Lancers de ses membres <span>${S.thr} séances depuis le ${DATA.dates[THR.d]}</span></h2><p class="note">${sm?`${sm.n} titres mesurés · habileté médiane <b>${pct(sm.med)}</b> · ${pc0(sm.beat)} battent l'immobile.`:'Pas encore mesurables : la séance d + h n\'existe pas dans les données.'}</p>`}
    if(v0||v1)h+=`<div class="rows">${attrRows(v0,v1,null,null)}</div>`;else h+=`<p class="note">Aucun membre dans le champ aux deux prises.</p>`;
    h+=`<h2 style="margin-top:10px">Membres${HK&&c.tk?' (T₀ ∪ T₁)':''} <span>${c.members.length}</span></h2><div class="members">${mem.map(i=>`<button type="button" data-sel="1:${i}">${esc(TK[i].s)}</button>`).join('')}</div>`;
  }
  fiche.innerHTML=h;

  if(S.ghost&&s.kind===1)drawVBars(s.idx);
  fiche.querySelectorAll('[data-sel]').forEach(b=>{
    const go=clicks=>{const [kd,ix]=b.dataset.sel.split(':').map(Number);window.__umAct({clicks:clicks,kind:kd,idx:ix})};
    b.addEventListener('click',()=>go(1));
    b.addEventListener('dblclick',ev=>{ev.preventDefault();go(2)});
  });
  fiche.querySelectorAll('[data-zthr]').forEach(inp=>inp.addEventListener('input',()=>{S.zoneThr[inp.dataset.zthr]=+inp.value;if(S.sel&&S.sel.kind===3)renderFiche()}));
  fiche.querySelectorAll('[data-zmem]').forEach(b=>b.addEventListener('click',()=>{const idx=+b.dataset.zmem;S.sel={kind:1,idx};setCard(S.sel);enterFocus({kind:1,idx});dirty=true;fiche.querySelectorAll('[data-zmem]').forEach(x=>x.style.outline=x===b?'2px solid #e8c872':'')}));
  const zq=fiche.querySelector('#zone-q');if(zq)zq.addEventListener('input',()=>{const q=zq.value.toLowerCase();fiche.querySelectorAll('[data-zmem]').forEach(b=>{b.style.display=b.textContent.toLowerCase().indexOf(q)>=0?'':'none'})});
  const zc=fiche.querySelector('#zone-close');if(zc)zc.addEventListener('click',()=>{S.sel={kind:4};renderFiche()});
  const cp=$('copyState');if(cp)cp.addEventListener('click',copyState);
  fiche.querySelectorAll('[data-scope]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>setScope(+b.dataset.scope),0)));
  fiche.querySelectorAll('[data-sys]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.sys!==SYS.id)setTimeout(()=>switchSys(b.dataset.sys,{tk:b.dataset.tk||null}),0)}));
}
const fmtGV=x=>(x>=10?x.toFixed(0):x.toFixed(2)).replace('.',',').replace(/,?0+$/,'');
function thrBlock1(i){
  const t=thrInfo(i);if(!t)return `<p class="note">Lancer : aucun cardinal actif ne couvre les ${S.thr} séances avant le ${DATA.dates[Math.max(0,THR.d)]||'—'}.</p>`;
  const w=t.ws.map(([c,x])=>`${esc(CARDS[c].name)} ${pc0(x)}`).join(' · ');
  return `<h2 style="margin-top:10px">Lancer devant l'objet <span>${t.h} séances depuis le ${DATA.dates[t.d]}</span></h2>
  <dl class="kv"><dt>Poids des Classe 2</dt><dd>${w}</dd><dt>Déplacement lancé</dt><dd>${v3(t.D)}</dd><dt>Départ</dt><dd>${v3(t.start)}</dd><dt>Point lancé</dt><dd>${v3(t.end)}</dd>
  <dt>Réel · ${t.act?DATA.dates[t.d+t.h]:'à venir'}</dt><dd>${v3(t.act)}</dd>${t.act?`<dt>Erreur · immobile</dt><dd>${t.e.toFixed(3)} · ${t.e0.toFixed(3)}</dd><dt>Habileté</dt><dd class="big">${pct(1-t.e/Math.max(1e-9,t.e0))}</dd>`:''}</dl>
  <p class="note">${t.act?'Copies creuses (arêtes seules) : les fantômes lancés. Losange blanc : où le titre est vraiment allé ; le pointillé blanc mesure l\'erreur.':'La séance d + h n\'existe pas encore dans les données : le lancer attend sa mesure.'} Unités : celles des axes, de −1 à +1.</p>`;
}
function thrBlock4(){
  const a=THR.now,b=THR.win,f=x=>x.toFixed(3).replace('.',',');
  return `<h2 style="margin-top:12px">Lancers pondérés par la Classe 2 <span>${S.thr} séances · poids ${S.thrW==='eq'?'égal':'valeur échangée'}</span></h2>
  <div class="rows"><div class="row"><span class="a">Depuis le ${DATA.dates[Math.max(0,THR.d)]||'—'} · ${a?a.n+' titres':'à mesurer'}</span><span class="big">${a?pct(a.med):'—'}</span><span class="n">${a?pc0(a.beat)+' battent l\'immobile · erreur '+f(a.err)+' contre '+f(a.err0):(THR.d-S.thr<0?'Il faut '+S.thr+' séances avant le lancer pour peser les cardinaux.':'La séance d + h n\'existe pas encore dans les données.')}</span></div>
  <div class="row"><span class="a">Fenêtre T₀ → T₁ · ${THR.winD} séances · ${b?b.n.toLocaleString('fr-CA')+' lancers':'—'}</span><span class="big">${b?pct(b.med):'—'}</span><span class="n">${b?pc0(b.beat)+' battent l\'immobile · erreur '+f(b.err)+' contre '+f(b.err0):'—'}</span></div></div>
  <p class="note">Grand chiffre : habileté médiane, 1 − erreur ÷ erreur de l'immobile. Positive : le poids des cardinaux a mieux placé le titre que de le laisser sur place. Erreurs en unités d'axe (−1 à +1). Mesure de la règle, pas une prévision de marché.</p>`;
}
function drawVBars(i){
  const c=$('vbars');if(!c)return;const g=c.getContext('2d'),dpr=Math.min(2,window.devicePixelRatio||1),W=c.clientWidth,H=c.clientHeight;
  c.width=W*dpr;c.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  const t=TK[i],cd=curD(),lo=-2,hi=3,span=Math.max(1,S.T1-S.T0);
  const Y=r=>H-18-(Math.max(lo,Math.min(hi,Math.log2(r)))-lo)/(hi-lo)*(H-38),X=d=>3+(d-S.T0)/span*(W-6),bw=Math.max(1,(W-6)/(span+1)-.4),y1=Y(1),col=secCol(t.sec);
  g.strokeStyle='#2b3c55';g.lineWidth=1;g.beginPath();g.moveTo(0,y1);g.lineTo(W,y1);g.stroke();
  const WC=CLK[S.gclk]||RVOL;for(let d=S.T0;d<=S.T1;d++){const j=i*F+d,r=WC[j];if(!(r>0))continue;const y=Y(r);g.globalAlpha=d<=cd?.85:.13;g.fillStyle=col;g.fillRect(X(d)-bw/2,Math.min(y,y1),bw,Math.max(1,Math.abs(y1-y)))}
  g.globalAlpha=1;g.strokeStyle='#ffffff';g.beginPath();g.moveTo(X(cd),18);g.lineTo(X(cd),H-17);g.stroke();
  g.font='500 14px system-ui, sans-serif';g.fillStyle='#8FA3C2';g.textAlign='left';g.fillText('×1',2,y1-3);g.fillText(DATA.dates[S.T0],2,H-2);
  g.textAlign='right';g.fillText(DATA.dates[S.T1],W-2,H-2);
  const j=i*F+cd;if(WC[j]>0){g.fillStyle='#F4F8FD';g.fillText(DATA.dates[cd]+' · ×'+WC[j].toFixed(2),W-2,14)}
}
function copyState(){
  const d=curD();
  const out={projet:'Manifestation',systeme:SYS.name,corps:'Universal Metaphor · moteur v2 · rév. 23.17 + relatif 23.20',ame:'CLAVIS × Esmeralda · pont non branché',volume:+S.exp.toFixed(4),transition:'T₀ → T₁, courbe F cycloïdale par axe',mode:S.mode,kobayashi:S.km||S.mode==='fourier',fantome:{actif:S.ghost,horloge:GCLKL[S.gclk],regle:'v20 : un fantôme par médiane cumulée du titre (médiane standard sur la fenêtre [T₀ du titre, T₁]) ; même taille pour tous ; espacement seulement ; bord à bord (×1) au plus serré → écart le plus long du système',diametre:GHOST.ruler?+GHOST.ruler.dg.toPrecision(6):null,ecartMax:GHOST.ruler?+GHOST.ruler.max.toFixed(2):null,fantomes:GHOST.ruler?GHOST.ruler.n:0,horsRegle:GHOST.ruler?GHOST.ruler.out:0,memoire:S.gtau||'toute la période'},
    z0:{T0:Z0A.map(x=>+x.toFixed(6)),T1:Z0B.map(x=>+x.toFixed(6)),ensemble:Z0N.slice(),classe2:S.layers.z0c2,classe3:S.layers.z0c3,regle:'moyenne de tout, un seul ensemble ; fil linéaire ; écart cycloïdal par axe'},
    lancer:{horizon:S.thr,poids:S.thrW,seance:THR.d>=0?DATA.dates[THR.d]:null,maintenant:THR.now,fenetre:THR.win},
    session:S.session,prises:{T0:{date:DATA.dates[S.T0],zzero:+ZZ[S.T0].toFixed(8)},T1:{date:DATA.dates[S.T1],zzero:+ZZ[S.T1].toFixed(8)},dZ:+(ZZ[S.T1]-ZZ[S.T0]).toFixed(8)},
    attributs:ATTR.map((A,k)=>({k:k+1,nom:A.name,ligne:eff(k),bornes:S.cut[k].c.map(x=>+x.toPrecision(8)),sens:S.cut[k].pol===-1?'−':'+'})),palette:window.__umPalId,
    classe1:TK.map((t,i)=>{const a=vals({kind:1,idx:i},S.T0),b=vals({kind:1,idx:i},S.T1),pk=v=>v?{v:v.map(x=>+x.toFixed(4)),zones:v.map(x=>ZN[zoneOf(x)])}:null;return HK?{s:t.s,id:t.id,position:t.pos,nationalite:t.nat,clubs:t.cl,T0:pk(a),T1:pk(b)}:GC?{s:t.s,artistes:t.a,album:t.al,id:t.id,genres:t.g,T0:pk(a),T1:pk(b)}:{s:t.s,secteur:t.sec,pays:t.cty,industrie:t.ind,T0:pk(a),T1:pk(b)}}),
    classe2:CARDS.map((c,ci)=>{const a=vals({kind:2,idx:ci},S.T0),b=vals({kind:2,idx:ci},S.T1);return {type:c.ty,nom:c.name,membres:c.members.length,T0:a?a.map(x=>+x.toFixed(4)):null,T1:b?b.map(x=>+x.toFixed(4)):null}})};
  const txt=JSON.stringify(out,null,1);
  const show=()=>{$('dumpBox').innerHTML='<textarea class="dump" readonly></textarea>';const ta=$('dumpBox').firstChild;ta.value=txt;ta.focus();ta.select()};
  try{navigator.clipboard.writeText(txt).then(()=>{const b=$('copyState');if(b)b.textContent='Copié'},show)}catch(e){show()}
}

/* ---------------- Main loop ---------------- */
let dirty=true,lastD=-1,lastF=0,last=performance.now(),firstFull=0,alive=true;
function computeFirstFull(){for(let d=0;d<F;d++){let n=0;for(let i=0;i<N1;i++)if(PRES[i*F+d])n++;if(n>=.9*N1)return d}return 0}
function tick(now){
  if(!alive)return;
  const dt=Math.min(.1,(now-last)/1000);last=now;
  if(tween){const u=Math.min(1,(now-tween.s)/tween.ms),e=1-(1-u)*(1-u);camera.position.lerpVectors(tween.p0,tween.p1,e);controls.target.lerpVectors(tween.t0,tween.t1,e);if(u>=1)tween=null}
  if(S.playing){setProg(S.prog+dt/S.dur);if(S.prog>=1){S.playing=false;updPlay()}}
  const d0=S.T0,d1=S.T1,t=S.prog;
  c4Frame(S.ghost?tauOf(gCur()):t); /* the central object holds its reserved space; its state is exposed first */
  if(C3DIAG)C3DIAG.visible=!!S.layers.c3d;
  if(S.ghost){const c=gCur(),dA=Math.min(S.T1,Math.floor(c)),dB=Math.min(S.T1,dA+1),tt=c-dA;
    O1.forEach(o=>applyObj(o,dA,dB,tt,dt));O2.forEach(o=>applyObj(o,dA,dB,tt,dt));applyC3(t,dt);relax();}
  else{O1.forEach(o=>applyObj(o,d0,d1,t,dt));O2.forEach(o=>applyObj(o,d0,d1,t,dt));applyC3(t,dt);if(t>0&&t<1)relax();}
  ghostFrame(gCur());sgFrame();
  z0Frame(S.ghost?tauOf(gCur()):t);applyC4(t,dt);vecFrame(S.ghost?tauOf(gCur()):t);microFrame(S.ghost?tauOf(gCur()):t,dt);
  if(S.ghost&&S.thr){const dI=Math.min(S.T1,Math.floor(gCur()));if(dI!==THR.d)buildThrowFrame(dI);
    const U=THRREP.U;U.uSize.value=S.volAll*S.gAll;if(U.uRest)U.uRest.value=S.restI==null?1:S.restI;U.uAll.value=1;U.uGain.value=.35; /* rev. 23.17: the secondary layer stays much softer */U.uSel.value=S.sel&&S.sel.kind===1?S.sel.idx:-1;
    THRREP.group.visible=S.layers.ghost;THR.pts.visible=false;}
  else{THR.pts.visible=false;THRREP.group.visible=false;THR.err.visible=false;THR.land.visible=false;if(THR.d!==-1&&(!S.ghost||!S.thr))THR.d=-1}
  applyTrails();applyLinks();applyXfer();applyPTrail();
  yearPath.visible=!!(S.sel&&(S.sel.kind===1||S.sel.kind===2))&&pathGeo.drawRange.count>1&&(!S.ghost||S.layers.gpaths);
  if(S.focus&&!tween){const o=(S.focus.kind===1?O1:O2)[S.focus.idx];if(o.root.visible){const dlt=o.root.position.clone().multiplyScalar(S.exp).sub(controls.target).multiplyScalar(.12);controls.target.add(dlt);camera.position.add(dlt)}}
  if(S.ghost){const c=gCur(),dA=Math.floor(c),dB=Math.min(S.T1,dA+1);$('date').textContent=DATA.dates[Math.round(c)];$('zzNow').textContent=f8(ZZ[dA]+(ZZ[dB]-ZZ[dA])*(c-dA))}
  else{$('date').textContent=Math.round(t*100)+' %';$('zzNow').textContent=f8(ease(ZZ[d0],ZZ[d1],t))}
  const near=S.ghost?Math.round(gCur()):(t<.5?d0:d1);
  if(near!==lastD||dirty){refreshZbars(near);drawGauss();renderFiche();paintSel();lastD=near;dirty=false}
  controls.update();coreTop();
  requestAnimationFrame(tick);
}

/* ---------------- Start ---------------- */
rebuild();
firstFull=computeFirstFull();S.T0=firstFull;rebuild();
fillTakes();syncControls();
ensureTL();syncGhostUI();
netArrive();netApply();netUI(); /* v20.76 net and dance */
{S.volAll=S.exp;finishVol(false,false);} /* the volume survives a change of system */
setProg(REDUCED?1:0);
renderFiche();drawGauss();refreshZbars(S.T0);
requestAnimationFrame(tick);
if(!REDUCED&&!(keep&&keep.st))setTimeout(()=>{if(alive){S.playing=true;updPlay()}},700);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{drawGauss();renderFiche()});
addEventListener('resize',()=>{drawGauss();renderFiche()});
BOOT.destroy=()=>{alive=false;S.playing=false;BOOT.ac.abort();ro.disconnect();try{renderer.dispose();renderer.forceContextLoss()}catch(e){}renderer.domElement.remove();$('tip').style.display='none';$('banner').style.display='none'};
if(keep&&keep.tk){const i=TK.findIndex(t=>t.s===keep.tk);if(i>=0)select({kind:1,idx:i})}
if(keep&&keep.st){const k=keep.st; /* v21.89: see __umRemanifest({keep:true}) */
  if(Array.isArray(k.assign)&&k.assign.length===S.assign.length)S.assign=k.assign.slice();
  if(k.mode&&k.mode!==S.mode&&!(TWO&&k.mode==='fourier'))S.mode=k.mode;
  if(Number.isInteger(k.T0)&&Number.isInteger(k.T1)&&k.T0>=0&&k.T1<F&&k.T0<k.T1){S.T0=k.T0;S.T1=k.T1}
  if(Number.isInteger(k.open)&&k.open>=0&&k.open<ATTR.length)S.open=k.open;
  rebuild();fillTakes();syncControls();refreshRack();
  if(Number.isFinite(k.prog))setProg(k.prog);S.playing=!!k.playing;updPlay();
  const refs=[];(k.picks||[]).forEach(p=>{if(p.kind===2){let i=p.cid&&CIX[p.cid]!=null?CIX[p.cid]:-1;if(i<0&&!p.cid)i=CARDS.findIndex(c=>c.ty===p.ty&&c.name===p.name);if(i>=0)refs.push({kind:2,idx:i})}
    else if(p.kind===1&&TK[p.idx]&&TK[p.idx].s===p.name)refs.push({kind:1,idx:p.idx})});
  if(refs.length)setMany(refs,true);if(k.obsC3!=null)observeC3(k.obsC3);
  drawGauss();renderFiche();dirty=true}
window.__umRefreshColumns=function(ids){ /* v21.39: the data of some columns changed in place (fare change % <-> $): reload them, keep the scene */
  if(!GC)return false;gcFill();
  for(let k=0;k<ATTR.length;k++)if((ids||[]).includes(eff(k)))S.cut[k].auto=true;
  rebuild();syncControls();drawGauss();renderFiche();
  if(window.__umBoardPaint)try{window.__umBoardPaint()}catch(e){}
  return true};
window.__umC2Label=function(idx){const o=O2[idx];if(!o)return null;return {txt:o.label?o.label.userData.txt:null,shown:!!(o.label&&o.label.visible&&o.root.visible),card:o.card?(CARDS[idx].ty==='mine'?'★':CARDS[idx].name):null,ty:CARDS[idx].ty,name:CARDS[idx].name,mine:CARDS[idx].mine||null}}; /* v21.63.4 */
window.__umLines=function(){const n=linkGeo.drawRange.count;return {links:(n===Infinity?0:n),linksLayer:!!document.getElementById('ly-links'),xfer:!!(xLines.visible||xHi.visible),ptrail:!!(ptLines.visible||ptHi.visible)}}; /* v21.63.4 */
window.__umSelect=select; /* hook for the soul (CLAVIS) bridge and for tests */
window.__umTogglePick=togglePick;
window.__umSetPick=setPick;
window.__umSetMany=setMany;
window.__umPicked=pickHas;
window.__umRefForSys=function(id){
  if(!id||id===SYS.id) return {kind:4,idx:0};
  for(let i=0;i<CARDS.length;i++) if(class2Floor(i)===id) return {kind:2,idx:i};
  for(let i=0;i<TK.length;i++) if(TK[i]&&TK[i].floor===id) return {kind:1,idx:i};
  return null;
};
window.__umAggregates=function(){
  return {
    c1:N1,
    c1Items:TK.map((t,i)=>({idx:i,name:t.s})),
    c4:SYS&&SYS.name||'',
    c3:(typeof C3SYM!=='undefined'?C3SYM.slice():[]),
    c2:CARDS.map((c,i)=>({idx:i,name:c.name,ty:c.ty,cid:c.cid||null,mine:c.mine||null,members:(c.members||[]).slice()})) /* v21.56: cid, mine */
  };
};
/* v21.56: what the creation container reads — the current multi-selection (list and scene), each Class 1 with its stable key */
window.__umPickList=function(){const out=[];S.pickSet.forEach(k=>{const p=k.split(':'),kind=+p[0],idx=+p[1];if(kind===1&&TK[idx])out.push({kind:1,idx,name:TK[idx].s,key:TK[idx].id!=null?String(TK[idx].id):TK[idx].s,sys:SYS.id});
  else if(kind===2&&CARDS[idx])out.push({kind:2,idx,name:CARDS[idx].name,cid:CARDS[idx].cid||null,sys:SYS.id,members:CARDS[idx].members.filter(i=>TK[i]).map(i=>({kind:1,idx:i,name:TK[i].s,key:TK[i].id!=null?String(TK[i].id):TK[i].s,sys:SYS.id}))})});return out};
window.__umCardCV=function(i){if(!CARDS[i])return null;return [S.T0,S.T1].map(d=>{const q=i*F+d;return CP[q]?Array.from(CV.subarray(q*10,q*10+10)).map(v=>+v.toFixed(6)):null})}; /* v21.56 test hook */
/* v21.87 (Éric, voix, 16 déc. 2026, 20 h 49) : lecture seule pour les cardinaux convoqués — la valeur brute de l'analyse ouverte (S.open, ou k) pour chaque Classe 1, à la prise T₁ ; rien n'est calculé ni modifié ici */
window.__umAnaVals=function(k){k=k==null?S.open:k|0;const id=eff(k),L=LN[id];if(!L)return null;const d=S.T1,v=new Array(N1);for(let i=0;i<N1;i++){const j=i*F+d;const x=L[j];v[i]=PRES[j]&&Number.isFinite(x)?x:null}return {k:k,id:id,label:(LINEINFO[id]&&LINEINFO[id].label)||id,attr:ATTR[k].name,take:d,pol:S.cut[k]&&S.cut[k].pol===-1?-1:1,v:v}};
window.__umMineCard=function(id){const i=CARDS.findIndex(c=>c.mine===id);return i<0?null:{idx:i,n:CARDS[i].members.length,cv:[S.T0,S.T1].map(d=>{const q=i*F+d;return CP[q]?Array.from(CV.subarray(q*10,q*10+3)).map(v=>+v.toFixed(5)):null})}};
/* v21.56: re-read the creations and boot the same floor again, same takes, so a new or changed creation manifests at once */
/* v21.90 pilote Fourier (YB1) : lecture seule pour précalculer les images d'une séquence — pour chaque date, CV (10 attributs), présence, poids et effectif
   de chaque Classe 2, et la lecture Fourier fs0..2 / fl0..2 (moyenne sur les membres présents). Les lignes Fourier sont calculées ici sur toutes les séances
   (même formule que fourier(), sans le filtre « deux prises ») dans des tableaux à part : LN n'est pas modifié. Rien n'est exposé hors des étages pilotes. */
if(SYS.id==='ndx100'||SYS.id==='sp500y'){window.__umPilotRead=function(cardIdxs){
  const FL={};const W=[5,63];
  for(let ax=0;ax<3;ax++)for(let w=0;w<2;w++){const out=new Float64Array(N1*F).fill(NaN);FL[(w?'fl':'fs')+ax]=out;const Wn=W[w];
    for(let i=0;i<N1;i++){const u=[];for(let d=0;d<F;d++){const j=i*F+d;if(!PRES[j]){u.length=0;continue}u.push(V[j*10+ax]);if(u.length>Wn)u.shift();
      const n=u.length;if(n<3){out[j]=0;continue}let im=0;const sn=SINT[n];for(let m=0;m<n;m++)im-=u[m]*sn[m];out[j]=2*im/n}}}
  const ids=(cardIdxs||[]).filter(ci=>CARDS[ci]);
  const cards=ids.map(ci=>{const c=CARDS[ci];const per=[];for(let d=0;d<F;d++){const q=ci*F+d;const fo=[0,0,0,0,0,0];let fn=0;
      for(const i of c.members){const j=i*F+d;if(!PRES[j])continue;fn++;['fs0','fs1','fs2','fl0','fl1','fl2'].forEach((k,z)=>{const x=FL[k][j];fo[z]+=Number.isFinite(x)?x:0})}
      per.push({cp:CP[q],cv:Array.from(CV.subarray(q*10,q*10+10)),w:CW[q],n:CN[q],f:fo.map(x=>fn?x/fn:null)})}
    return {ci,cid:c.cid||null,name:c.name,ty:c.ty,members:c.members.slice(),per}});
  return {sys:SYS.id,mode:S.mode,F,dates:DATA.dates.slice(),T0:S.T0,T1:S.T1,cards};
};window.__umPilotRead.calls=0;const _pr=window.__umPilotRead;window.__umPilotRead=function(a){window.__umPilotRead.calls++;return _pr(a)};}
else if(window.__umPilotRead){try{delete window.__umPilotRead}catch(e){window.__umPilotRead=undefined}}
window.__umRemanifest=function(o){let k={}; /* v21.89: with {keep:true} (the cardinal window), the reading survives the re-manifest: analyses, mode, takes,
   open attribute, place in the replay, selection (Class 2 by cid, else type + name; Class 1 by index + symbol), observed control object */
  if(o&&o.keep){const picks=[];S.pickSet.forEach(key=>{const p=key.split(':'),kind=+p[0],idx=+p[1];
      if(kind===2&&CARDS[idx])picks.push({kind,cid:CARDS[idx].cid||null,ty:CARDS[idx].ty,name:CARDS[idx].name});else if(kind===1&&TK[idx])picks.push({kind,idx,name:TK[idx].s})});
    k={st:{assign:S.assign.slice(),mode:S.mode,T0:S.T0,T1:S.T1,open:S.open,prog:S.prog,playing:!!S.playing,obsC3:S.obsC3,picks}}}
  switchSys(SYS.id,k)};
window.__umAggRefresh=function(){dirty=true;if(TWO)buildShortGhost();};
window.__umAggSys=function(){return SYS.id;};
window.__umShowAllC2=window.__umShowAllC2||{};
window.__umActivateC2=function(){
  window.__umShowAllC2[SYS.id]=true;
  let turned=false;
  LAY.forEach(function(pair){
    if(String(pair[1]).indexOf('Classe 2')!==0) return;
    if(!S.layers[pair[0]]) turned=true;
    S.layers[pair[0]]=true;
    const el=$('ly-'+pair[0]); if(el) el.checked=true;
  });
  if(turned) rebuild();
  dirty=true;
  if(TWO) buildShortGhost();
};
if(window.__umShowAllC2[SYS.id]) window.__umActivateC2();
window.__umGhostClass={
  get:function(){return {on:{1:S.gHostK[1]!==false,2:S.gHostK[2]!==false,4:S.gHostK[4]!==false},vol:{1:S.gvolK[1]||1,2:S.gvolK[2]||1,4:S.gvolK[4]||1},master:S.gvol};},
  setOn:function(k,v){S.gHostK[k]=!!v;if(k===4)S.layers.c4gh=!!v;buildShortGhost();syncGhostUI();dirty=true;},
  setVol:function(k,v){S.gvolK[k]=Math.max(.05,Math.min(16,v));buildShortGhost();dirty=true;}
};
/* v21.44: how lit an object is (1 = fully; the rest of a selection stands at 1 ÷ 1.3, every universe since v21.45), and whether a lazy route is called */
window.__umDimOf=function(kind,idx){const o=kind===1?O1[idx]:kind===2?O2[idx]:null;return o?{dim:+focusDim(o).toFixed(4),shown:!!o.root.visible,lazy:LAZY1}:null};
window.__umProbe=function(){
  const vis=[];
  const pack=(o,name,floor)=>{
    if(!o||!o.rings||!o.rings.h.visible) return;
    const root=o.root;
    if(root&&!root.visible) return;
    vis.push({name:name, kind:o.kind, idx:o.idx, door:!!o.rings.v, n:o.rings.v?2:1, r:+o.R.toFixed(4), floor:floor||'', col:'#'+o.faceMat.color.getHexString()});
  };
  O1.forEach(o=>pack(o, TK[o.idx].s, TK[o.idx].floor||''));
  O2.forEach(o=>pack(o, CARDS[o.idx].name, class2Floor(o.idx)||''));
  C3O.forEach((o,z)=>{ if(o) pack(o, C3SYM[z], ''); });
  pack(C4O, SYS.name, '');
  const sides=(window.__umSides||[]).filter(s=>s.group.visible&&s.rings.h.visible).map(s=>({name:s.name, id:s.id, kind:4, door:!!s.rings.v, n:s.rings.v?2:1, r:+s.R.toFixed(4), col:'#'+s.rings.h.material.color.getHexString()}));
  let c2vol=0;O2.forEach(o=>{if(!o.root.visible)return;for(let i=0;i<o.body.children.length;i++)if(o.body.children[i].isMesh&&o.body.children[i].visible){c2vol++;return}});
  return {sg:SGREP.n, sghost:!!S.sghost, two:TWO, sys:SYS.id, z0:+ZZ[S.T0].toFixed(8), z1:+ZZ[S.T1].toFixed(8), focus:S.focus?{kind:S.focus.kind,idx:S.focus.idx}:null, sel:S.sel?{kind:S.sel.kind,idx:S.sel.idx,side:S.sel.side||''}:null, obsC2:S.obsC2, c2vol:c2vol, bloom:bloomLevel, canon:{c1:+(.1*DENS).toFixed(4), c2:+(.2*DENS).toFixed(4), c4:+C4O.R.toFixed(4)}, visible:vis, sides:sides};
};
window.__umRingAt=function(kind, idx){
  let obj=null, pos=null;
  if(kind===1) obj=O1[idx];
  else if(kind===2) obj=O2[idx];
  else if(kind===4) obj=C4O;
  else if(kind==='side'){
    const s=(window.__umSides||[]).find(x=>x.id===idx);
    if(!s) return null;
    pos=s.group.getWorldPosition(new THREE.Vector3());
  }
  if(!pos&&obj) pos=(obj.root||core).getWorldPosition(new THREE.Vector3());
  if(!pos) return null;
  pos.project(camera);
  const r=renderer.domElement.getBoundingClientRect();
  return {x:r.left+(pos.x*.5+.5)*r.width, y:r.top+(-pos.y*.5+.5)*r.height, z:pos.z};
};
})();
}
/* Side panels (Éric, 9 Nov.): either side can be cleared for a full view of the metaphor and brought back. */
(function(){
  const app=document.querySelector('.app');
  const btn=id=>document.getElementById(id);
  const set=(c,on)=>{if(!app)return;app.classList.toggle(c,!on);const b=btn(c==='noL'?'tgL':'tgR');if(b)b.setAttribute('aria-pressed',on?'true':'false');try{localStorage.setItem('um.'+c,on?'1':'0')}catch(e){}};
  const get=c=>{try{return localStorage.getItem('um.'+c)!=='0'}catch(e){return true}};
  const syncV=()=>{const b=btn('tgV');if(b&&app)b.setAttribute('aria-pressed',app.classList.contains('noL')&&app.classList.contains('noR')?'true':'false')};
  if(app){set('noL',get('noL'));set('noR',get('noR'));syncV();
    if(!btn('tgL'))app.classList.remove('noL');
    if(!btn('tgR'))app.classList.remove('noR');
    if(!btn('tgV')&&app.classList.contains('noL')&&app.classList.contains('noR')){app.classList.remove('noL');app.classList.remove('noR')}
  }
  let back={l:true,r:true};
  const tgV=btn('tgV'),tgL=btn('tgL'),tgR=btn('tgR');
  if(tgV)tgV.addEventListener('click',()=>{const l=!app.classList.contains('noL'),r=!app.classList.contains('noR');
    if(l||r){back={l,r};set('noL',false);set('noR',false)}else{set('noL',back.l||!back.r);set('noR',back.r||!back.l)}syncV()});
  [tgL,tgR].forEach(b=>{if(b)b.addEventListener('click',()=>setTimeout(syncV,0))});
  if(tgL)tgL.addEventListener('click',()=>set('noL',app.classList.contains('noL')));
  if(tgR)tgR.addEventListener('click',()=>set('noR',app.classList.contains('noR')));
  const rX=btn('rX');if(rX&&tgR)rX.addEventListener('click',()=>{if(!app.classList.contains('noR'))tgR.click()});
  const fold=()=>{if(app)app.classList.remove('gOpen');document.querySelectorAll('#rack .tile').forEach(b=>b.setAttribute('aria-expanded','false'))};
  const gClose=btn('gClose');if(gClose)gClose.addEventListener('click',fold);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&app&&app.classList.contains('gOpen'))fold()});
  addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||e.metaKey||e.ctrlKey)return;if(e.key==='['&&tgL){e.preventDefault();tgL.click()}if(e.key===']'&&tgR){e.preventDefault();tgR.click()}if(e.key==='\\'&&tgV){e.preventDefault();tgV.click()}});
})();
/* Library selector and #hash routing (#ndx100, #sp500y, #djia, #sp500, #ibov, #n225, #hsi, #asx200, #sti, #ftse100, #dax, #cac40, #sx5e, #tasi, #nhl), one group per silo */
(function(){
  const sel=$o('sys');
  sel.innerHTML=[...new Set(LIB.map(x=>x.silo))].map(s=>`<optgroup label="${esco(s)}">`+LIB.filter(x=>x.silo===s).map(x=>`<option value="${x.id}"${x.data?'':' disabled'}>${esco(x.name)}${x.data?'':' · en attente de YB1'}</option>`).join('')+'</optgroup>').join('');
  sel.addEventListener('change',()=>switchSys(sel.value));
  const hub=document.getElementById('hubHome'); if(hub) hub.addEventListener('click',()=>switchSys('world'));
  function rawHash(){return (location.hash||'').replace(/^#/,'').replace(/^\//,'');}
  function resolved(raw){
    if(window.UM_RESOLVE) return window.UM_RESOLVE(raw);
    if(!raw||raw==='world') return 'world';
    return LIB.some(x=>x.id===raw&&x.data)?raw:'';
  }
  /* v21.09 — a blank menu until a universe is chosen. #/finance, #/art, #/sante, #/sport open directly. */
  const arrived=rawHash();
  const menu=!arrived||arrived==='menu'||arrived==='accueil';
  if(menu) document.body.classList.add('um-menu');
  else {
    const id=resolved(arrived);
    if(id) switchSys(id);
    else { document.body.classList.add('um-menu'); window.__umUnknown=arrived; }
  }
})();

