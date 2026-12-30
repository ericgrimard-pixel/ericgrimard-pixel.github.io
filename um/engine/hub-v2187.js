/* hub-v2187.js — Hub v21.87, one pass (Éric, voix, 16 déc. 2026, 20 h 49 ; ajout tapé 21 h 02 : « kill the check box and make it foldable
   and coherent in design. avoid useless redundancy »). YB1. Couche extérieure, chargée en dernier ; le moteur n'est touché que par un crochet
   en lecture seule (__umAnaVals, engine.js).
   (1) Ligne du haut : elle ne portait que le bouton des cardinaux (⚖) et son X — v21.89 : retirée, le ⚖ est dans la fenêtre Cardinaux. Le bouton « Fantôme » (#ghost) de l'étagère du haut est retiré
       là où il double les interrupteurs « Fantôme · Classe 1 · 2 · 4 » (systèmes à deux prises) ; la couche fantôme et le volume unique restent.
   (2) Hockey : Gaucher / Droitier en tête de la scène — v21.89 (Éric, voix, 17 déc. 2026, 22 h 08) : retiré de la scène ; le choix est dans
       l'alignement, quand on clique la place à remplir (hub-roster.js). « Not elsewhere, not lost in the bottom … Let's make our work clean. »
   (3) La fenêtre Classe 2 (Contexte → liste Classe 2 → cardinaux) tient la place de tête du panneau de droite et se plie par un seul bouton ;
       les cases à cocher du panneau de droite sont remplacées par des boutons-bascules au style du Hub (même fonction, même état).
   (4) Aucun texte ni document affiché : la prose se replie, l'outil « Lecture » sort, « Portes » ne garde que des boutons vers les systèmes.
       Aucun fichier n'est effacé du dépôt.
   (5) « ＋ Créer » et ses étiquettes v21.86 : inchangés.
   v21.89 (Éric, voix, 17 déc. 2026, 21 h 58 – 22 h 01) : « I saw you introduced the cardinals into the system, but by no means there is a way to
   observe them, to identify them » ; « we have to be able to single them out just like the Class 2 objects, or the Class 1 objects, or any subgroup …
   the general rule is to cut in the fair middle … 50 % might be done by 3 % and 50 % the other by 97 % … that's what we need to see » ; « you will be
   able to call a cardinal for every class too » ; « cardinals become one window in the right panel … below the status window, the diagnostic
   window, the cardinal window has to be there ». Donc : (a) une fenêtre ⚖ Cardinaux, juste sous Contexte, pliable par son titre ; elle porte
   l'appel et remplace la ligne du haut, qui ne servait qu'au bouton ⚖ (ligne retirée : plus rien d'inutile en haut). (b) Chaque appel manifeste
   ses deux moitiés dans le moteur comme des Classe 2 (type « cardw », engine.js) : objets dans la scène marqués ⚖+ / ⚖−, dans les listes, au
   survol, et un clic les allume comme toute Classe 2 (même __umAct). (c) Deux barres montrent la coupe : le poids (≈ 50 | 50) et le nombre
   (ex. 3 % | 97 %). (d) Toute classe : la Classe 2 ouverte (ou l'intersection, créations et cardinaux compris : un cardinal se recoupe, ⚖++ …),
   sinon l'objet de contrôle observé (Classe 3), sinon tout l'étage (Classe 4).
  CARDINAUX (règles d'Éric, 16 déc. 2026, 1 h 30 – 1 h 42) : jamais générés seuls ; convoqués par le bouton ⚖, lié à la Classe 2 ouverte
   (sélection de Classe 2 : son intersection) ou, au niveau du haut, à tout l'étage. Deux familles ; partage par le POIDS : chaque famille tient
   la moitié du poids total (|valeur| de l'analyse ouverte, à T₁), « bonne » du côté du sens + de l'attribut, « mauvaise » de l'autre, avec son
   nombre de représentants. Rien n'est inventé : sans valeurs, [INCOMPLET]. */
(function(){
  'use strict';
  var $=function(id){return document.getElementById(id);};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
  var safe=function(f,d){try{var v=f();return v==null?d:v;}catch(e){return d;}};
  var KEEP={signal:new AbortController().signal};

  /* le bouton Fantôme de l'étagère : retiré là où « Fantôme · Classe 1 · 2 · 4 » fait déjà la même chose */
  var ghostDone='';
  function ghost(){ var g=$('ghost'); if(!g) return; var p=safe(function(){return window.__umProbe();},null); if(!p) return;
    var two=!!p.two; document.body.classList.toggle('um-v87-twoghost',two);
    if(two&&ghostDone!==p.sys){ ghostDone=p.sys; if(!p.sghost&&!g.disabled) g.click(); } } /* le fantôme court reste allumé ; les interrupteurs par classe le règlent */

  /* ---------- cardinaux (v21.89 : une fenêtre sous Contexte ; chaque moitié est une Classe 2 du moteur) ---------- */
  window.__umCardSpec=window.__umCardSpec||{};               /* { étage : [ appels ] } — page seulement, rien d'enregistré */
  var GAP=null, FOLD=false, MORE=false, PSIG='';
  var sysId=function(){return safe(function(){return window.__umProbe().sys;},'')||safe(function(){return $('sys').value;},'');};
  var specOf=function(){var k=sysId(); return window.__umCardSpec[k]||(window.__umCardSpec[k]=[]);};
  var pc=function(x){return (x*100).toFixed(1).replace('.',',')+' %';};
  function aggC2(){ return safe(function(){return window.__umAggregates().c2;},[]); }
  function target(){
    var pk=safe(function(){return window.__umPickList();},[]).filter(function(o){return o.kind===2;});
    var sysSel=$('sys'), floor=sysSel&&sysSel.selectedOptions&&sysSel.selectedOptions[0]?sysSel.selectedOptions[0].textContent.trim():'';
    if(pk.length){ var C=aggC2(), by={}, f=safe(function(){return window.__umC2Filter();},null)||[];
      pk.forEach(function(o){ var c=C[o.idx]||{}; (by[c.ty||'?']=by[c.ty||'?']||[]).push(o.name); });
      var nm=Object.keys(by).map(function(t){return by[t].join(' ∪ ');}).join(' ∩ ');
      var one=pk.length===1&&C[pk[0].idx]&&C[pk[0].idx].ty==='cardw'?pk[0].name:null;   /* un cardinal qu'on recoupe : ⚖+ → ⚖++ / ⚖+− */
      var path=one?one.split(' · ')[0]:'⚖', base=one?one.split(' · ').slice(1).join(' · '):nm;
      return {level:'c2',cls:'Classe 2',name:base,shown:nm,path:path,key:'c2:'+pk.map(function(o){return o.name;}).sort().join('|'),members:f}; }
    var z=safe(function(){return window.__umObservedC3();},null);
    if(z!=null){ var P=safe(function(){return window.__umC3Pop(z,1);},null);
      if(P) return {level:'c3',cls:'Classe 3',name:P.name,path:'⚖',key:'c3:'+z,members:P.members.map(function(m){return m.idx;})}; }
    return {level:'top',cls:'Classe 4',name:floor||'étage',path:'⚖',key:'top',members:null}; }
  function summon(t){
    var A=safe(function(){return window.__umAnaVals();},null), sys=sysId();
    var res={sys:sys,level:t.level,cls:t.cls,target:t.name,key:t.key,analysis:A?A.label:null,aid:A?A.id:null,attr:A?A.attr:null,take:A?A.take:null,families:null,gap:null};
    if(!A){ res.gap='analyse absente'; return res; }
    var names=safe(function(){return window.__umAggregates().c1Items;},[]);
    var ids=t.members?t.members.slice():A.v.map(function(_,i){return i;});
    var rows=ids.map(function(i){var v=A.v[i];return v==null?null:{i:i,v:v,w:Math.abs(v)};}).filter(Boolean);
    res.n=ids.length; res.nv=rows.length;
    var W=rows.reduce(function(s,r){return s+r.w;},0);
    if(rows.length<2||!(W>0)){ res.gap='poids nul ou trop peu de valeurs'; return res; }
    rows.sort(function(a,b){return A.pol===-1?a.v-b.v:b.v-a.v;}); /* le côté « bon » d'abord, selon le sens de l'attribut */
    var acc=0,cut=0,best=Infinity;
    for(var k=0;k<=rows.length;k++){ var d=Math.abs(acc-W/2); if(d<best){best=d;cut=k;} if(k<rows.length) acc+=rows[k].w; }  /* la coupe au juste milieu du poids */
    if(cut===0) cut=1; if(cut===rows.length) cut=rows.length-1;
    var g=rows.slice(0,cut), b=rows.slice(cut), wg=g.reduce(function(s,r){return s+r.w;},0);
    var mem=function(rs){return rs.map(function(r){return [r.i,(names[r.i]||{}).name];});};
    res.families=[{side:'+',tag:t.path+'+',name:'Bonne',n:g.length,share:wg/W,nshare:g.length/rows.length,ids:g.map(function(r){return r.i;}),m:mem(g)},
                  {side:'−',tag:t.path+'−',name:'Mauvaise',n:b.length,share:1-wg/W,nshare:b.length/rows.length,ids:b.map(function(r){return r.i;}),m:mem(b)}];
    res.total=W; return res; }
  function current(){ var t=target(); return specOf().filter(function(s){return s.key===t.key;})[0]||null; }
  function remanifest(){ if(window.__umRemanifest) try{ window.__umRemanifest({keep:true}); }catch(e){} PSIG=''; paintCards(); }
  function call(){ var t=target(), L=specOf(), i=-1; L.forEach(function(s,k){ if(s.key===t.key) i=k; });
    var A=safe(function(){return window.__umAnaVals();},null);
    if(i>=0&&A&&L[i].aid===A.id&&L[i].take===A.take){ L.splice(i,1); GAP=null; remanifest(); return null; }   /* même cible, même lecture : on relâche */
    var r=summon(t); if(r.gap){ GAP=r; PSIG=''; paintCards(); return r; }
    GAP=null; if(i>=0) L[i]=r; else L.push(r); remanifest(); pop(r); return r; }
  /* appelé, le cardinal surgit comme une sélection : ses deux objets à 100 %, tout le reste s'efface (surbrillance standard) ; un clic sur l'un
     d'eux fait surgir ses membres, par la règle de toute Classe 2 (__umAct → sélection, relation) */
  function pop(r){ var ix=r.families.map(function(f){return cardIdx('cardw:'+r.key+':'+f.side);}).filter(function(i){return i>=0;});
    if(ix.length&&window.__umSetHL) try{ window.__umSetHL({c1:[],c2:ix}); }catch(e){} }
  function release(key){ var L=specOf(); for(var k=L.length-1;k>=0;k--) if(L[k].key===key) L.splice(k,1); remanifest(); }
  function cardIdx(cid){ var C=aggC2(); for(var i=0;i<C.length;i++) if(C[i].cid===cid) return i; return -1; }
  function win(){ var R=$('right'); if(!R) return null; var w=$('um-v89-cw');
    if(!w){ w=document.createElement('div'); w.id='um-v89-cw'; w.setAttribute('role','region'); w.setAttribute('aria-label','Cardinaux');
      w.innerHTML='<button type="button" id="um-v89-cwh" aria-expanded="true">⚖ Cardinaux</button><div class="b"><div class="tg"><span class="um-u-h" id="um-v89-tgt"></span>'
        +'<button type="button" id="um-v87-card" aria-pressed="false">⚖ Appeler</button></div><div id="um-v87-cards" aria-live="polite" hidden></div></div>'; }
    const rb=document.getElementById('um-right-body'), home=(rb&&rb.parentNode===R)?rb:R; /* v22.09 */
    if(w.parentNode!==home) home.appendChild(w);      /* sa place, sous Contexte, est tenue par l'ordre CSS (−999 ; Contexte −1000) */
    return w; }
  function paintCards(){ var w=win(); if(!w) return; var t=target(), L=specOf(), cur=current(), A=safe(function(){return window.__umAnaVals();},null);
    var pk=new Set(safe(function(){return window.__umPickList();},[]).filter(function(o){return o.kind===2;}).map(function(o){return o.cid||('i'+o.idx);}));
    var sig=[sysId(),t.key,t.name,FOLD,A?A.id+':'+A.take:'',L.map(function(s){return s.key+':'+s.aid;}).join('|'),[...pk].join(','),GAP?GAP.key+GAP.gap:'',MORE].join('§');
    if(sig===PSIG) return; PSIG=sig;
    w.classList.toggle('um-v89-fold',FOLD); var h=$('um-v89-cwh'); h.setAttribute('aria-expanded',FOLD?'false':'true'); h.textContent=(FOLD?'▸ ':'▾ ')+'⚖ Cardinaux'+(L.length?' · '+L.length:'');
    $('um-v89-tgt').textContent=t.cls+' · '+(t.shown||t.name); $('um-v89-tgt').title=$('um-v89-tgt').textContent;
    var btn=$('um-v87-card'), same=!!(cur&&A&&cur.aid===A.id&&cur.take===A.take);
    btn.setAttribute('aria-pressed',same?'true':'false'); btn.textContent=same?'⚖ Relâcher':cur?'⚖ Rappeler':'⚖ Appeler';
    btn.title=same?'Relâcher les deux cardinaux de cette cible':'Couper la cible au juste milieu du poids ('+(A?A.attr+' · '+A.label:'analyse ouverte')+')';
    var box=$('um-v87-cards'), H='';
    if(GAP&&GAP.key===t.key) H+='<div class="um-v89-set"><span class="inc">[INCOMPLET] '+esc(GAP.gap)+'</span></div>';
    var par=new Set([...pk].filter(function(c){return /^cardw:/.test(c);}).map(function(c){return c.slice(6).replace(/:[+−]$/,'');}));   /* le couple d'où vient un cardinal sélectionné reste en vue */
    var dealt=function(s){return s.key===t.key||par.has(s.key);}, mine=L.filter(dealt), rest=L.filter(function(s){return !dealt(s);});
    var one=function(s){ var H='';
      H+='<div class="um-v89-set" data-key="'+esc(s.key)+'"><div class="hd"><span class="um-u-h">'+esc(s.families[0].tag.slice(0,-1))+' '+esc(s.target)+' · '+esc(s.attr||'')+'</span>'
        +'<button type="button" class="um-v89-x" data-key="'+esc(s.key)+'" aria-label="Relâcher '+esc(s.target)+'">×</button></div>'
        +(s.n>s.nv?'<span class="inc" title="'+(s.n-s.nv)+' sur '+s.n+' sans valeur pour '+esc(s.analysis||s.attr||'')+' : dans aucune moitié (rien d’inventé)">[INCOMPLET] '+(s.n-s.nv)+' sans valeur</span>':'')
        +'<div class="bars"><div class="bar"><span class="l">poids</span><span class="t">'+s.families.map(function(f){return '<i data-side="'+f.side+'" style="flex-grow:'+Math.max(f.share,.002)+'"></i>';}).join('')+'</span></div>'
        +'<div class="bar"><span class="l">nombre</span><span class="t">'+s.families.map(function(f){return '<i data-side="'+f.side+'" style="flex-grow:'+Math.max(f.nshare,.002)+'"></i>';}).join('')+'</span></div></div>'
        +s.families.map(function(f){ var cid='cardw:'+s.key+':'+f.side;
          return '<button type="button" class="um-v87-fam" data-side="'+f.side+'" data-cid="'+esc(cid)+'" aria-pressed="'+(pk.has(cid)?'true':'false')+'" title="'+esc(f.tag+' · '+s.target)+' : '+f.n+' objets, '+pc(f.nshare)+' du nombre, '+pc(f.share)+' du poids"><b>'+esc(f.tag)+'</b><span class="n">'+f.n+'</span><span class="v">nombre '+pc(f.nshare)+'</span><span class="v">poids '+pc(f.share)+'</span></button>'; }).join('')
        +'</div>'; return H; };
    mine.forEach(function(s){ H+=one(s); });                 /* ce qu'on traite : la cible ouverte */
    if(rest.length){ H+='<button type="button" class="um-v89-more" aria-expanded="'+MORE+'">'+(MORE?'▾ ':'▸ ')+'Autres cardinaux appelés · '+rest.length+'</button>';
      if(MORE) rest.forEach(function(s){ H+=one(s); }); }      /* les autres : une ligne, dépliée à la main */
    box.innerHTML=H; box.hidden=!H; }
  window.__umV87={cards:function(){ return current(); }, all:function(){ return specOf().slice(); }, target:target,
    summon:function(){ return call(); }, release:release, topOff:function(){ return false; }};

  function act(idx){ if(window.__umAct) window.__umAct({clicks:1,kind:2,idx:idx,toggle:true}); }

  /* ---------- (3) cases à cocher du panneau de droite → boutons-bascules ; fenêtre Classe 2 pliable ---------- */
  var PROXY=new WeakMap();
  function boxes(){ var R=$('right'); if(!R) return;
    [].forEach.call(R.querySelectorAll('input[type=checkbox]'),function(inp){ if(PROXY.has(inp)) { syncBox(inp); return; }
      var lab=inp.closest('label'); var txt=(lab?lab.textContent:inp.getAttribute('aria-label')||inp.title||'').replace(/\s+/g,' ').trim()||'·';
      var b=document.createElement('button'); b.type='button'; b.className='um-v87-tg'; b.textContent=txt; b.title=(lab&&lab.title)||inp.title||txt;
      b.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); inp.click(); syncBox(inp); setTimeout(function(){syncBox(inp);},60); });
      var host=lab||inp; host.classList.add('um-v87-cbx'); host.parentNode.insertBefore(b,host.nextSibling); PROXY.set(inp,b); syncBox(inp); }); }
  function syncBox(inp){ var b=PROXY.get(inp); if(!b) return; var st=inp.indeterminate?'mixed':inp.checked?'true':'false'; if(b.getAttribute('aria-pressed')!==st) b.setAttribute('aria-pressed',st); b.disabled=inp.disabled; }
  function couches(){ var s=document.querySelector('#um-rg-couches>summary'); if(s){ var t=s.textContent; var n=t.replace(/^\s*☑\s*/,'').replace(/\s*·\s*(\d+)\/(\d+)\s*cochées/,' · $1/$2'); if(n!==t) s.textContent=n; } }

  /* ---------- (4) pas de texte : la prose se replie ; Portes = boutons vers les systèmes ---------- */
  function doors(){ var t=document.querySelector('#um-tools button[data-pane="portes"]'); var pl=document.documentElement.lang==='en'?'Doors':'Portes'; if(t&&t.textContent!==pl) t.textContent=pl; var dt=$('um-drawer-t'); if(dt&&/^Portes/.test(dt.textContent)&&dt.textContent!=='Portes') dt.textContent='Portes';
    var p=$('um-pane-portes'); if(!p) return; var box=$('um-v87-doors');
    if(!box){ box=document.createElement('div'); box.id='um-v87-doors'; box.setAttribute('role','group'); box.setAttribute('aria-label','Portes'); }
    if(p.firstChild!==box) p.insertBefore(box,p.firstChild);
    [].forEach.call(p.querySelectorAll('a[href]'),function(a){ if(a.id==='um-invite-first'||a.parentNode===box) return; if(/^(https?:|\/|\.)/.test(a.getAttribute('href')||'')&&!/^#/.test(a.getAttribute('href'))) box.appendChild(a); }); }

  function tick(){ ['um-v87-top','um-v87-hand'].forEach(function(id){ var e=$(id); if(e) e.remove(); }); ghost(); boxes(); couches(); doors(); paintCards(); }

  document.addEventListener('click',function(e){ var t=e.target&&e.target.closest?e.target:null; if(!t) return;
    if(t.closest('#um-v89-cwh')){ e.preventDefault(); e.stopPropagation(); FOLD=!FOLD; PSIG=''; paintCards(); return; }
    if(t.closest('.um-v89-more')){ e.preventDefault(); e.stopPropagation(); MORE=!MORE; PSIG=''; paintCards(); return; }
    if(t.closest('#um-v87-card')){ e.preventDefault(); e.stopPropagation(); call(); return; }
    var x=t.closest('.um-v89-x'); if(x){ e.preventDefault(); e.stopPropagation(); release(x.dataset.key); return; }
    var fb=t.closest('#um-v89-cw .um-v87-fam'); if(fb){ e.preventDefault(); e.stopPropagation(); var i=cardIdx(fb.dataset.cid); if(i>=0) act(i); PSIG=''; paintCards(); return; }   /* même chemin que le clic dans la scène */
  },{capture:true,signal:KEEP.signal});

  var css=document.createElement('style'); css.id='um-v87-css';
  css.textContent='@layer hubdesign{'
    /* (1) */
    +'html body.um-v87-twoghost header #ghost{display:none!important}'
    +'html:not(#um-v87-z) body #um-menu-back,html:not(#um-v87-z) body #um-creer{display:none!important}'          /* « Créer » du haut : fenêtre « En construction » (prose), double de « ＋ Créer » */
    /* (2) */
    +'html:not(#um-v87-z) body #um-roster label.um-v70-f:has(#um-v70-f-hand){display:none!important}'          /* le filtre « Lancer » de la Sélection : un seul chemin — v21.89 : dans la place à remplir */
    /* (3) */
    +'html:not(#um-v87-z) body #right .um-v87-cbx{display:none!important}'
    +'html:not(#um-v87-z) body #right .um-v87-tg{margin:2px 4px 2px 0}'
    +'html:not(#um-v87-z) body #right .um-v87-tg[aria-pressed=mixed]{opacity:.7;font-style:italic}'
    +'html:not(#um-v87-z) body #right>#um-rg-couches{position:static!important;order:99!important}'
    +'html:not(#um-v87-z) body #right #um-v70-ctx>#um-v72-ctxh{display:block;box-sizing:border-box;min-height:var(--d-h,44px);padding:10px 12px;border:1px solid var(--d-edge,#8FA3C2);border-bottom:3px solid var(--d-bg,#05080D);border-radius:var(--d-r,10px);background:linear-gradient(180deg,var(--d-top,#3D5373) 0%,var(--d-mid,#2A3B55) 55%,var(--d-bot,#162033) 100%);color:var(--d-fg,#F4F8FD)!important}'
    +'html:not(#um-v87-z) body #right #um-v70-ctx:not(.um-v72-open)~#um-c2-pin,html:not(#um-v87-z) body #right #um-c2-pin:has(~#um-v70-ctx:not(.um-v72-open)){display:none!important}'
    /* v21.89 : la fenêtre ⚖ Cardinaux, sous Contexte, même cadre que les fenêtres du panneau */
    +'html:not(#um-v87-z) body #right>#um-v89-cw{order:-999!important;display:flex;flex-direction:column;gap:6px;border:1px solid #e8c872;border-radius:8px;background:#0a1019;padding:5px 6px;margin:4px 0}'
    +'html:not(#um-v87-z) body #um-v89-cwh{display:block;width:100%;text-align:left;box-sizing:border-box;min-height:var(--d-h,44px);padding:10px 12px;font:700 14px/1.3 system-ui,sans-serif}'
    +'html:not(#um-v87-z) body #um-v89-cw.um-v89-fold>.b{display:none!important}'
    +'html:not(#um-v87-z) body #um-v89-cw>.b{display:flex;flex-direction:column;gap:6px}'
    +'html:not(#um-v87-z) body #um-v89-cw .tg{display:flex;align-items:center;gap:8px}html:not(#um-v87-z) body #um-v89-tgt{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}'
    +'html:not(#um-v87-z) body #um-v87-card{flex:0 0 auto}'
    +'html:not(#um-v87-z) body #um-v87-cards{display:flex;flex-direction:column;gap:8px}html:not(#um-v87-z) body #um-v87-cards[hidden]{display:none!important}'
    +'html:not(#um-v87-z) body .um-v89-set{display:flex;flex-direction:column;gap:5px;border-top:1px solid rgba(143,163,194,.35);padding-top:6px}'
    +'html:not(#um-v87-z) body .um-v89-set .hd{display:flex;align-items:center;gap:6px}html:not(#um-v87-z) body .um-v89-set .hd .um-u-h{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}'
    +'html:not(#um-v87-z) body .um-v89-set .bars{display:flex;flex-direction:column;gap:5px}'
    +'html:not(#um-v87-z) body .um-v89-set .bar{display:flex;align-items:center;gap:6px}html:not(#um-v87-z) body .um-v89-set .bar .l{flex:0 0 52px;font:600 11px/1 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.04em;color:var(--d-edge,#8FA3C2)}'
    +'html:not(#um-v87-z) body .um-v89-set .bar .t{flex:1 1 0;display:flex;height:10px;border-radius:5px;overflow:hidden;background:#05080D;box-shadow:inset 0 1px 2px rgba(0,0,0,.6)}'
    +'html:not(#um-v87-z) body .um-v89-set .bar i{display:block;flex-basis:0;min-width:2px}'
    +'html:not(#um-v87-z) body .um-v89-set .bar i[data-side="+"]{background:linear-gradient(180deg,#8ff0b4,#3fae6e)}html:not(#um-v87-z) body .um-v89-set .bar i[data-side="−"]{background:linear-gradient(180deg,#ff9a9a,#c94848);margin-left:1px}'
    +'html:not(#um-v87-z) body #um-v89-cw .um-v87-fam{display:flex;gap:8px;align-items:baseline;justify-content:flex-start;text-align:left;width:100%;box-sizing:border-box;white-space:nowrap;border-left:4px solid var(--d-edge,#8FA3C2)}'
    +'html:not(#um-v87-z) body #um-v89-cw .um-v87-fam b{flex:0 0 2.6em}html:not(#um-v87-z) body #um-v89-cw .um-v87-fam .n{flex:0 0 auto;min-width:3ch;text-align:right;font-variant-numeric:tabular-nums}'
    +'html:not(#um-v87-z) body #um-v89-cw .um-v87-fam .v{flex:1 1 0;text-align:right;font:500 12px/1.2 ui-monospace,monospace;opacity:.9}'
    +'html:not(#um-v87-z) body #um-v89-cw .um-v87-fam[aria-pressed=true] b{color:inherit}'
    +'html:not(#um-v87-z) body #um-v89-cw .um-v87-fam[data-side="+"]{border-left-color:#5fd690}html:not(#um-v87-z) body #um-v89-cw .um-v87-fam[data-side="−"]{border-left-color:#ff6b6b}'
    +'html:not(#um-v87-z) body #um-v89-cw .um-v87-fam[data-side="+"] b{color:#5fd690}html:not(#um-v87-z) body #um-v89-cw .um-v87-fam[data-side="−"] b{color:#ff6b6b}'
    +'html:not(#um-v87-z) body #um-v89-cw .um-v89-more{width:100%;text-align:left;font-size:13px}'
    +'html:not(#um-v87-z) body #um-v89-cw .inc{font:600 12px ui-monospace,monospace;color:var(--d-g2,#E8C872)}'
    /* (4) */
    +'html:not(#um-v87-z) body #um-tools button[data-pane="lecture"]{display:none!important}'
    +'html:not(#um-v87-z) body #um-pane-portes>:not(#um-v87-doors){display:none!important}html:not(#um-v87-z) body #um-v87-doors{display:flex;flex-direction:column;gap:6px}'
    +'html:not(#um-v87-z) body #modele p.note{display:none!important}'
    +'html:not(#um-v87-z) body #um-travel-cible{display:none!important}'   /* Voyage : la liste de ciblage (document) sort de la scène ; travel-targeting.js reste dans le dépôt */
    +'html:not(#um-v87-z) body #right .note:not(#um-v70-count){font-size:0!important}html:not(#um-v87-z) body #right .note:not(#um-v70-count) .inc{font-size:11px!important}'
    +'html:not(#um-v87-z) body #um-u-c2 .um-u-empty{display:none!important}'
    +'html:not(#um-v87-z) body #um-u-sys>:not(.um-u-h):not(#hub-nav):not(button):not(.um-pick){display:none!important}html:not(#um-v87-z) body #um-u-sys{font-size:0}html:not(#um-v87-z) body #um-u-sys>*{font-size:13px}'
    +'html:not(#um-v87-z) body #right>section.panel:has(#legend),html:not(#um-v87-z) body #right>section.panel.src{display:none!important}'+'}';
  document.head.appendChild(css);
  tick(); setInterval(tick,600);
})();
