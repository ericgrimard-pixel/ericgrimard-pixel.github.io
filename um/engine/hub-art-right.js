/* um/engine/hub-art-right.js — Hub v21.99 — YB1, 21 déc. 2026.
   Éric, voix, 21 déc. 2026, ~14 h 52 – 14 h 53 : « the MoMA … I could not get to the pictures of the art. Like, they were there and
   they're not there anymore. Make sure they're accessible. » … « that piece of art should appear in the right window. Just under the
   status window, where all the other information is. That's where the piece of art has to appear. »
   Cause : depuis v21.92 (fenêtre de survol verticale) puis v21.94, la carte de survol des étages hors sport est la carte verticale
   (vtipHTML), qui ne passe plus par cardRink : l'œuvre (art-works.js, v21.83/v21.85, .uaw dans #tip) n'était plus dessinée nulle part.
   Correctif : sur les étages de musée (MoMA, Cleveland), dès qu'une Classe 1 est sélectionnée, l'œuvre apparaît dans le panneau de
   droite (#right), juste sous la fenêtre Diagnostic · Fiche (#um-diag-dock) où l'information de l'objet est affichée. Une œuvre à la
   fois (‹ ›), un clic sur l'image ouvre la page de l'œuvre au musée. Adresses et images : celles d'art-works.js (colonnes du musée),
   rien d'inventé ; colonne vide = [INCOMPLET]. Indépendant de la fenêtre de survol et de ses redimensionnements. */
(function(){
  var A=window.UM_ARTWORK; if(!A) return;
  var BASE='data/art/works/',NB={moma:64,cleveland:16},V='21.83';
  var B={},P={},CUR={},SIG='';
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var HOST={moma:'moma.org',cleveland:'clevelandart.org'};
  var NAME={moma:'MoMA',cleveland:'Cleveland Museum of Art'};
  function sysId(){var s=document.getElementById('sys');return s?s.value:''}
  function load(K){var id=K.m+':'+K.b;if(B[id]||P[id])return;
    P[id]=fetch(BASE+K.m+'/b'+(K.b<10?'0':'')+K.b+'.json?v='+V).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
      .then(function(j){B[id]=j&&j.w?j.w:{}},function(){B[id]={__err:1}})
      .then(function(){delete P[id];SIG='';sync()})}
  function works(K){var b=B[K.m+':'+K.b];if(!b)return null;if(b.__err)return false;return b[K.k]||[]}
  /* La Classe 1 sélectionnée sur un étage de musée : la dernière Classe 1 empilée dont la sélection est encore active. */
  function current(){var sys=sysId();if(sys!=='moma'&&sys!=='cleveland')return null;
    var L=[];try{L=window.__umPickList?window.__umPickList():[]}catch(e){L=[]}
    for(var i=L.length-1;i>=0;i--){var p=L[i];if(p.kind!==1)continue;
      var on=true;try{on=window.__umPicked?window.__umPicked({kind:1,idx:p.idx}):true}catch(e){}
      if(!on)continue;var K=A.keyOf({id:p.key});if(K){K.name=p.name;K.idx=p.idx;return K}}
    return null}
  function body(K){var ws=works(K),key=K.m+':'+K.k;
    if(ws===null)return {f:'<span class="uar-i">…</span>',bar:'',loading:1};
    if(ws===false)return {f:'<span class="uar-i">[INCOMPLET] la liste des œuvres n’a pas pu être chargée</span>',bar:''};
    if(!ws.length)return {f:'<span class="uar-i">[INCOMPLET] aucune œuvre sous cette Classe 1 dans les données du musée</span>',bar:''};
    var n=ws.length;if(CUR[key]==null){var f0=0;for(var q=0;q<n;q++){if(A.img(K.m,ws[q])){f0=q;break}}CUR[key]=f0} /* la première œuvre montrée est la première qui a une image, quand il y en a une */
    var i=((CUR[key]||0)%n+n)%n,w=ws[i],a=A.addr(K.m,w),s=A.img(K.m,w),ttl=(w[1]||'[INCOMPLET] titre')+(w[2]?', '+w[2]:''),ed=w[5]?' · édition '+w[5]:'';
    var tip=esc(ttl+ed)+(a?' — '+esc(HOST[K.m])+' (ouvrir l’adresse de l’œuvre)':' — [INCOMPLET] adresse');
    var pic=s?'<img src="'+esc(s)+'" alt="'+esc(ttl)+'" referrerpolicy="no-referrer" decoding="async">':'<span class="uar-i">[INCOMPLET] image</span>';
    var f=a?'<a class="uar-a" href="'+esc(a)+'" target="_blank" rel="noopener noreferrer" title="'+tip+'">'+pic+'</a>':'<span class="uar-a" title="'+tip+'">'+pic+'</span>';
    var cap=a?'<a class="uar-c" href="'+esc(a)+'" target="_blank" rel="noopener noreferrer" title="'+tip+'">'+esc(ttl)+esc(ed)+'</a>':'<span class="uar-c" title="'+tip+'">'+esc(ttl)+esc(ed)+' · [INCOMPLET] adresse</span>';
    var nav=n>1?'<button type="button" class="uar-s uar-sl" data-uar-step="-1" aria-label="Œuvre précédente" title="Œuvre précédente">‹</button><button type="button" class="uar-s uar-sr" data-uar-step="1" aria-label="Œuvre suivante" title="Œuvre suivante">›</button>':'';
    if(n>1){var nx=A.img(K.m,ws[(i+1)%n]);if(nx){var pre=new Image();pre.referrerPolicy='no-referrer';pre.src=nx}}
    return {f:f+nav,bar:'<span class="uar-n">'+(i+1)+' / '+n+'</span>'+cap}}
  function box(){var R=document.getElementById('right');if(!R)return null;
    var el=document.getElementById('um-art-right');
    if(!el){el=document.createElement('section');el.id='um-art-right';el.className='um-cr-keep';el.setAttribute('aria-label','Œuvre');el.hidden=true;
      el.addEventListener('click',function(e){var s=e.target&&e.target.closest&&e.target.closest('[data-uar-step]');if(!s)return;e.preventDefault();step(+s.getAttribute('data-uar-step'))});
      el.addEventListener('error',function(e){var im=e.target;if(!im||im.tagName!=='IMG')return;var a=im.closest('.uar-a')||im.parentNode;a.innerHTML='<span class="uar-i">[INCOMPLET] image : la source du musée ne répond pas</span>'},true)}
    place(R,el);return el}
  /* Juste sous la fenêtre Diagnostic · Fiche (ordre -3000), avant Contexte (-1000). */
  function place(R,el){var dock=document.getElementById('um-diag-dock');
    if(dock&&dock.parentNode===R){if(el.parentNode!==R||el.previousElementSibling!==dock)dock.insertAdjacentElement('afterend',el)}
    else if(el.parentNode!==R)R.insertBefore(el,R.firstChild)}
  function step(d){var K=current();if(!K)return;var ws=works(K);if(!ws||!ws.length)return;var key=K.m+':'+K.k;
    CUR[key]=(((CUR[key]||0)+d)%ws.length+ws.length)%ws.length;SIG='';sync()}
  /* Pas de défilement du panneau de droite : la fenêtre Diagnostic · Fiche (le bloc de statut et l'information de l'objet) reste
     entière en vue ; sur les étages de musée seulement, quand une œuvre est montrée, son corps se limite à la place restante
     (il garde son propre défilement), et le cadre de l'œuvre prend la place libre dessous, sans passer sous le bord visible. */
  function fit(el){var R=document.getElementById('right'),f=el.querySelector('.uar-f'),dock=document.getElementById('um-diag-dock');if(!R||!f)return;
    var db=dock&&dock.querySelector('.um-diag-b');
    if(db)db.style.maxHeight='';f.style.height='';
    var rb=R.getBoundingClientRect(),bottom=rb.bottom;var rc=R.querySelector('.rclose');
    if(rc){var cb=rc.getBoundingClientRect();if(cb.height>0&&cb.top>rb.top&&cb.top<rb.bottom)bottom=cb.top}
    bottom=Math.min(bottom,innerHeight)-4;
    var eb=el.getBoundingClientRect(),fh=f.getBoundingClientRect().height,chrome=eb.height-fh;
    var MINF=150,MIND=120;
    /* v22.05 (Éric, voix, 21 déc. 2026, ~22 h 27) : la bande « Empilés · ce que je regarde » (juste sous l'œuvre depuis v22.03) doit rester visible ;
       sa place est prise sur le corps du bloc de statut (qui garde son propre défilement, au moins MIND), jamais sur l'œuvre, qui garde sa taille v22.03. */
    var strip=document.getElementById('um-stack-strip'),reserve=0;
    if(strip&&!strip.hidden&&strip.parentNode===R){reserve=strip.getBoundingClientRect().height+8}
    var want=Math.max(MINF,Math.min(fh,bottom-eb.top-chrome)); /* la hauteur que l'œuvre aurait sans la bande Empilés (celle de v22.03) */
    var over=reserve?eb.top+chrome+want+reserve-bottom:eb.top+chrome+MINF-bottom;
    if(over>0&&db&&dock&&!dock.classList.contains('um-diag-fold')){var dh=db.getBoundingClientRect().height;db.style.maxHeight=Math.round(Math.max(MIND,dh-over))+'px'}
    eb=el.getBoundingClientRect();
    /* l'œuvre garde la place jusqu'au bas visible, moins la place de la bande Empilés quand elle est affichée (prise sur le statut ci-dessus) */
    var h=Math.max(90,Math.min(fh,bottom-eb.top-chrome-reserve));
    /* v22.05 : la première puce Classe 2 du bloc de statut doit rester entièrement visible sans défilement (Cleveland : sa puce, sur trois lignes,
       dépassait de quelques pixels) ; si elle dépasse, le corps du statut reprend juste ce qu'il faut, et l'œuvre cède ces quelques pixels. */
    if(reserve&&db&&db.style.maxHeight){var c2=db.querySelector('.chain .chip');if(c2&&db.scrollTop===0){var need=c2.getBoundingClientRect().bottom+2-db.getBoundingClientRect().bottom;
      if(need>0&&h-need>=90){db.style.maxHeight=Math.round(db.getBoundingClientRect().height+need)+'px';h-=need}}}
    f.style.height=Math.round(h)+'px'}
  function unfit(){var dock=document.getElementById('um-diag-dock'),db=dock&&dock.querySelector('.um-diag-b');if(db&&db.style.maxHeight)db.style.maxHeight=''}
  function sync(){var el=box();if(!el)return;var K=current();
    if(!K){if(!el.hidden){el.hidden=true;el.innerHTML='';SIG=''}unfit();return}
    load(K);var b=body(K),sig=K.m+':'+K.k+'|'+(CUR[K.m+':'+K.k]||0)+'|'+b.f.length+'|'+b.bar;
    if(sig===SIG&&!el.hidden&&el.innerHTML){if(!b.loading)fit(el);return}SIG=sig;
    el.hidden=false;el.setAttribute('data-uar',K.m+':'+K.k);
    el.innerHTML='<div class="uar-h"><span>Œuvre · '+esc(NAME[K.m])+'</span><b>'+esc(K.name||'')+'</b></div><div class="uar-f" data-uaw="'+esc(K.m+':'+K.k)+'">'+b.f+'</div><div class="uar-b">'+b.bar+'</div>';if(!b.loading)fit(el)}
  var css=[
    '#right>#um-art-right{position:relative;z-index:2;order:-2500!important;flex:0 0 auto;border:1px solid #8c7a5b;border-radius:8px;background:#0d0b08;padding:5px 8px 7px;margin:0}',
    '#um-art-right[hidden]{display:none!important}',
    '#um-art-right .uar-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font:700 12px/1.4 system-ui,sans-serif;color:#e8c872;margin:0 0 4px}',
    '#um-art-right .uar-h b{font-weight:600;color:#f2f5fa;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}',
    '#um-art-right .uar-f{position:relative;height:min(34vh,300px);min-height:150px;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 40%,#211c16 0%,#15120e 100%);border:1px solid #8c7a5b;border-radius:3px;box-shadow:inset 0 0 0 3px #15120e,inset 0 0 0 4px rgba(201,169,106,.35),0 2px 8px rgba(0,0,0,.45);overflow:hidden}',
    '#um-art-right .uar-a{display:flex;align-items:center;justify-content:center;width:100%;height:100%;padding:9px;box-sizing:border-box;color:#c9a96a;text-decoration:none}',
    '#um-art-right .uar-a img{display:block;max-width:100%;max-height:100%;object-fit:contain;box-shadow:0 3px 10px rgba(0,0,0,.6)}',
    '#um-art-right .uar-i{font:13px/1.35 var(--f-mono,monospace);color:#9aa3b8;text-align:center;padding:0 26px}',
    '#um-art-right .uar-s{position:absolute;top:0;bottom:0;width:26px;display:flex;align-items:center;justify-content:center;z-index:1;cursor:pointer;border:0;padding:0;font:600 24px/1 system-ui,sans-serif;color:#e8c872;text-shadow:0 1px 2px #000,0 0 6px rgba(0,0,0,.8);opacity:.8}',
    '#um-art-right .uar-sl{left:0;background:linear-gradient(90deg,rgba(13,11,8,.82),rgba(13,11,8,0))}',
    '#um-art-right .uar-sr{right:0;background:linear-gradient(270deg,rgba(13,11,8,.82),rgba(13,11,8,0))}',
    '#um-art-right .uar-s:hover,#um-art-right .uar-s:focus-visible{opacity:1;color:#ffe9a8;outline:none}',
    '#um-art-right .uar-b{display:flex;align-items:baseline;gap:6px;margin-top:4px;font:13px/1.3 var(--f-mono,monospace);color:#c9a96a}',
    '#um-art-right .uar-n{flex:none;font-variant-numeric:tabular-nums}',
    '#um-art-right .uar-c{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#dbe3ee;text-decoration:none}',
    '#um-art-right a.uar-c:hover{text-decoration:underline;text-decoration-color:#c9a96a}'].join('\n');
  var st=document.createElement('style');st.id='um-art-right-css';st.textContent=css;(document.head||document.documentElement).appendChild(st);
  var sys=document.getElementById('sys');if(sys)sys.addEventListener('change',function(){SIG='';setTimeout(sync,50)});
  document.addEventListener('click',function(){setTimeout(sync,0)},true);
  setInterval(sync,400); /* suit la sélection, le changement d'étage et tout redessin du panneau de droite */
  sync();
  window.__umArtRight={sync:sync,current:current,step:step};
})();
