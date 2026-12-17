/* hub-v2187.js — Hub v21.87, one pass (Éric, voix, 16 déc. 2026, 20 h 49 ; ajout tapé 21 h 02 : « kill the check box and make it foldable
   and coherent in design. avoid useless redundancy »). YB1. Couche extérieure, chargée en dernier ; le moteur n'est touché que par un crochet
   en lecture seule (__umAnaVals, engine.js).
   (1) Ligne du haut : elle ne porte que le bouton des cardinaux (⚖) et son X. Le bouton « Fantôme » (#ghost) de l'étagère du haut est retiré
       là où il double les interrupteurs « Fantôme · Classe 1 · 2 · 4 » (systèmes à deux prises) ; la couche fantôme et le volume unique restent.
   (2) Hockey : Gaucher / Droitier en tête de la surface interactive (la scène), par le clic de la scène (allumer + sélection multiple, intersection).
   (3) La fenêtre Classe 2 (Contexte → liste Classe 2 → cardinaux) tient la place de tête du panneau de droite et se plie par un seul bouton ;
       les cases à cocher du panneau de droite sont remplacées par des boutons-bascules au style du Hub (même fonction, même état).
   (4) Aucun texte ni document affiché : la prose se replie, l'outil « Lecture » sort, « Portes » ne garde que des boutons vers les systèmes.
       Aucun fichier n'est effacé du dépôt.
   (5) « ＋ Créer » et ses étiquettes v21.86 : inchangés.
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

  /* ---------- (1) la ligne du haut : ⚖ + X ---------- */
  function topLine(){
    var hd=document.querySelector('header'); if(!hd) return null;
    var t=$('um-v87-top');
    if(!t){ t=document.createElement('div'); t.id='um-v87-top'; t.setAttribute('role','toolbar'); t.setAttribute('aria-label','Ligne du haut');
      t.innerHTML='<button type="button" id="um-v87-card" aria-pressed="false" title="Convoquer les cardinaux de la Classe 2 ouverte (au niveau du haut : tout l’étage)">⚖ Cardinaux</button>'
        +'<button type="button" id="um-v87-top-x" class="um-wx" aria-pressed="false" aria-label="Fermer la ligne du haut">×</button>'; }
    if(hd.firstChild!==t) hd.insertBefore(t,hd.firstChild);
    return t; }
  function paintTop(){ var off=document.body.classList.contains('um-v87-notop'), x=$('um-v87-top-x'); if(!x) return;
    x.textContent=off?'▾':'×'; x.setAttribute('aria-pressed',off?'true':'false');
    x.title=off?'Rappeler la ligne du haut (⚖ Cardinaux)':'Fermer la ligne du haut (⚖ Cardinaux) · un 2e clic la rappelle'; }

  /* le bouton Fantôme de l'étagère : retiré là où « Fantôme · Classe 1 · 2 · 4 » fait déjà la même chose */
  var ghostDone='';
  function ghost(){ var g=$('ghost'); if(!g) return; var p=safe(function(){return window.__umProbe();},null); if(!p) return;
    var two=!!p.two; document.body.classList.toggle('um-v87-twoghost',two);
    if(two&&ghostDone!==p.sys){ ghostDone=p.sys; if(!p.sghost&&!g.disabled) g.click(); } } /* le fantôme court reste allumé ; les interrupteurs par classe le règlent */

  /* ---------- cardinaux ---------- */
  var CARD=null;
  function target(){
    var pk=safe(function(){return window.__umPickList();},[]).filter(function(o){return o.kind===2;});
    var sysSel=$('sys'), floor=sysSel&&sysSel.selectedOptions&&sysSel.selectedOptions[0]?sysSel.selectedOptions[0].textContent:'';
    if(pk.length){ var f=safe(function(){return window.__umC2Filter();},null)||[];
      return {level:'c2',name:pk.map(function(o){return o.name;}).join(' ∩ '),key:'c2:'+pk.map(function(o){return o.idx;}).sort().join(','),members:f}; }
    return {level:'top',name:floor||'étage',key:'top',members:null}; }
  function summon(){
    var t=target(), A=safe(function(){return window.__umAnaVals();},null), sys=safe(function(){return window.__umProbe().sys;},'');
    var res={sys:sys,level:t.level,target:t.name,key:t.key,analysis:A?A.label:null,attr:A?A.attr:null,take:A?A.take:null,families:null,gap:null};
    if(!A){ res.gap='analyse absente'; return res; }
    var ids=t.members?t.members.slice():A.v.map(function(_,i){return i;});
    var rows=ids.map(function(i){var v=A.v[i];return v==null?null:{i:i,v:v,w:Math.abs(v)};}).filter(Boolean);
    res.n=ids.length; res.nv=rows.length;
    var W=rows.reduce(function(s,r){return s+r.w;},0);
    if(rows.length<2||!(W>0)){ res.gap='poids nul ou trop peu de valeurs'; return res; }
    rows.sort(function(a,b){return A.pol===-1?a.v-b.v:b.v-a.v;}); /* le côté « bon » d'abord, selon le sens de l'attribut */
    var acc=0,cut=0,best=Infinity;
    for(var k=0;k<=rows.length;k++){ var d=Math.abs(acc-W/2); if(d<best){best=d;cut=k;} if(k<rows.length) acc+=rows[k].w; }
    if(cut===0) cut=1; if(cut===rows.length) cut=rows.length-1;
    var g=rows.slice(0,cut), b=rows.slice(cut), wg=g.reduce(function(s,r){return s+r.w;},0);
    res.families=[{side:'+',name:'Bonne',n:g.length,share:wg/W,ids:g.map(function(r){return r.i;})},{side:'−',name:'Mauvaise',n:b.length,share:1-wg/W,ids:b.map(function(r){return r.i;})}];
    res.total=W; return res; }
  function cardBox(){ var pin=$('um-c2-pin'); if(!pin) return null; var b=$('um-v87-cards');
    if(!b){ b=document.createElement('div'); b.id='um-v87-cards'; b.className='um-u-row'; b.setAttribute('aria-live','polite'); }
    if(pin.firstChild!==b) pin.insertBefore(b,pin.firstChild); return b; }
  function paintCards(){ var b=cardBox(), btn=$('um-v87-card'); if(!b) return;
    if(btn) btn.setAttribute('aria-pressed',CARD?'true':'false');
    if(!CARD){ b.hidden=true; b.innerHTML=''; return; } b.hidden=false;
    var h='<span class="um-u-h">⚖ '+esc(CARD.target)+' · '+esc(CARD.attr||'')+'</span>';
    if(CARD.gap) h+='<span class="inc">[INCOMPLET]</span>';
    else CARD.families.forEach(function(f){ h+='<span class="um-v87-fam" data-side="'+f.side+'"><b>'+f.side+'</b> '+f.n+' · '+(f.share*100).toFixed(1)+' %</span>'; });
    b.innerHTML=h; }
  window.__umV87={cards:function(){return CARD;},summon:function(){CARD=summon();paintCards();return CARD;},topOff:function(){return document.body.classList.contains('um-v87-notop');}};

  /* ---------- (2) hockey : Gaucher / Droitier en tête de la scène ---------- */
  function hands(){ return safe(function(){return window.__umC2All();},[]).filter(function(c){return c.ty==='hand'&&/gauch|droit/i.test(c.name);}); }
  function handBar(){ var st=$('stage'), H=hands(), bar=$('um-v87-hand'); if(!st) return;
    if(!H.length){ if(bar) bar.hidden=true; return; }
    var sig=H.map(function(c){return c.idx+':'+c.name+':'+c.n;}).join('|');
    if(!bar){ bar=document.createElement('div'); bar.id='um-v87-hand'; bar.setAttribute('role','group'); bar.setAttribute('aria-label','Main (tir)'); st.appendChild(bar); }
    if(bar.dataset.sig!==sig){ bar.dataset.sig=sig;
      bar.innerHTML='<button type="button" data-h="all">Tous</button>'+H.map(function(c){return '<button type="button" data-h="'+c.idx+'" data-hand="'+(/gauch/i.test(c.name)?'L':'R')+'">'+(/gauch/i.test(c.name)?'◧ ':'◨ ')+esc(c.name)+' · '+c.n+'</button>';}).join(''); }
    bar.hidden=false; [['position','absolute'],['top','8px'],['left','8px'],['right','auto'],['bottom','auto'],['z-index','6'],['margin','0']].forEach(function(kv){ if(bar.style.getPropertyValue(kv[0])!==kv[1]) bar.style.setProperty(kv[0],kv[1],'important'); });
    var pk=new Set(safe(function(){return window.__umPickList();},[]).filter(function(o){return o.kind===2;}).map(function(o){return o.idx;}));
    var any=false; [].forEach.call(bar.querySelectorAll('button[data-h]'),function(b){ if(b.dataset.h==='all') return; var on=pk.has(+b.dataset.h); if(on) any=true; b.setAttribute('aria-pressed',on?'true':'false'); });
    var a=bar.querySelector('[data-h="all"]'); if(a) a.setAttribute('aria-pressed',any?'false':'true'); }
  function act(idx){ if(window.__umAct) window.__umAct({clicks:1,kind:2,idx:idx,toggle:true}); }
  function pickHand(h){ var H=hands(), pk=new Set(safe(function(){return window.__umPickList();},[]).filter(function(o){return o.kind===2;}).map(function(o){return o.idx;}));
    H.forEach(function(c){ if(pk.has(c.idx)&&String(c.idx)!==h) act(c.idx); });
    if(h!=='all'&&!pk.has(+h)) act(+h);
    var c=H.filter(function(x){return String(x.idx)===h;})[0];
    if(window.__umRoster&&__umRoster.sport&&__umRoster.sport()) __umRoster.setF('hand',c?(/gauch/i.test(c.name)?'L':'R'):''); /* la liste de l'alignement suit, un seul chemin */
    handBar(); }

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
  function doors(){ var t=document.querySelector('#um-tools button[data-pane="portes"]'); if(t&&t.textContent!=='Portes') t.textContent='Portes'; var dt=$('um-drawer-t'); if(dt&&/^Portes/.test(dt.textContent)&&dt.textContent!=='Portes') dt.textContent='Portes';
    var p=$('um-pane-portes'); if(!p) return; var box=$('um-v87-doors');
    if(!box){ box=document.createElement('div'); box.id='um-v87-doors'; box.setAttribute('role','group'); box.setAttribute('aria-label','Portes'); }
    if(p.firstChild!==box) p.insertBefore(box,p.firstChild);
    [].forEach.call(p.querySelectorAll('a[href]'),function(a){ if(a.id==='um-invite-first'||a.parentNode===box) return; if(/^(https?:|\/|\.)/.test(a.getAttribute('href')||'')&&!/^#/.test(a.getAttribute('href'))) box.appendChild(a); }); }

  function tick(){ topLine(); paintTop(); ghost(); handBar(); boxes(); couches(); doors(); var b=$('um-v87-cards'); if(!b||b.parentNode!==$('um-c2-pin')) paintCards(); }

  document.addEventListener('click',function(e){ var t=e.target&&e.target.closest?e.target:null; if(!t) return;
    if(t.closest('#um-v87-top-x')){ e.preventDefault(); e.stopPropagation(); document.body.classList.toggle('um-v87-notop'); paintTop(); dispatchEvent(new Event('resize')); return; }
    if(t.closest('#um-v87-card')){ e.preventDefault(); e.stopPropagation(); var tg=target(); if(CARD&&CARD.key===tg.key&&CARD.sys===safe(function(){return window.__umProbe().sys;},'')) CARD=null; else CARD=summon(); paintCards(); return; }
    var hb=t.closest('#um-v87-hand button[data-h]'); if(hb){ e.preventDefault(); e.stopPropagation(); pickHand(hb.dataset.h); return; }
  },{capture:true,signal:KEEP.signal});

  var css=document.createElement('style'); css.id='um-v87-css';
  css.textContent='@layer hubdesign{'
    /* (1) */
    +'html:not(#um-v87-z) body header #um-v87-top{flex:1 1 100%;display:flex;align-items:center;gap:8px;min-height:var(--d-h,44px);order:-1}'
    +'html:not(#um-v87-z) body header #um-v87-top>#um-v87-top-x{margin-left:auto}'
    +'html body.um-v87-notop header #um-v87-top>:not(#um-v87-top-x){display:none!important}'
    +'html body.um-v87-twoghost header #ghost{display:none!important}'
    +'html:not(#um-v87-z) body #um-menu-back,html:not(#um-v87-z) body #um-creer{display:none!important}'          /* « Créer » du haut : fenêtre « En construction » (prose), double de « ＋ Créer » */
    /* (2) */
    +'html:not(#um-v87-z) body #stage{position:relative}html:not(#um-v87-z) body #um-v87-hand{position:absolute;top:8px;left:8px;z-index:6;display:flex;gap:6px;align-items:center}html:not(#um-v87-z) body #um-v87-hand[hidden]{display:none!important}'
    +'html:not(#um-v87-z) body #um-roster label.um-v70-f:has(#um-v70-f-hand){display:none!important}'          /* le filtre « Lancer » de la liste : un seul chemin, en tête de la scène */
    /* (3) */
    +'html:not(#um-v87-z) body #right .um-v87-cbx{display:none!important}'
    +'html:not(#um-v87-z) body #right .um-v87-tg{margin:2px 4px 2px 0}'
    +'html:not(#um-v87-z) body #right .um-v87-tg[aria-pressed=mixed]{opacity:.7;font-style:italic}'
    +'html:not(#um-v87-z) body #right>#um-rg-couches{position:static!important;order:99!important}'
    +'html:not(#um-v87-z) body #right #um-v70-ctx>#um-v72-ctxh{display:block;box-sizing:border-box;min-height:var(--d-h,44px);padding:10px 12px;border:1px solid var(--d-edge,#8FA3C2);border-bottom:3px solid var(--d-bg,#05080D);border-radius:var(--d-r,10px);background:linear-gradient(180deg,var(--d-top,#3D5373) 0%,var(--d-mid,#2A3B55) 55%,var(--d-bot,#162033) 100%);color:var(--d-fg,#F4F8FD)!important}'
    +'html:not(#um-v87-z) body #right #um-v70-ctx:not(.um-v72-open)~#um-c2-pin,html:not(#um-v87-z) body #right #um-c2-pin:has(~#um-v70-ctx:not(.um-v72-open)){display:none!important}'
    +'html:not(#um-v87-z) body #um-v87-cards{gap:6px;flex-wrap:wrap}html:not(#um-v87-z) body #um-v87-cards[hidden]{display:none!important}html:not(#um-v87-z) body .um-v87-fam{display:inline-flex;gap:6px;align-items:center;padding:4px 10px;border:1px solid var(--d-edge,#8FA3C2);border-radius:var(--d-r,10px)}html:not(#um-v87-z) body .um-v87-fam[data-side="+"]{border-color:#5fd690}html:not(#um-v87-z) body .um-v87-fam[data-side="−"]{border-color:#ff6b6b}'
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
