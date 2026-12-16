/* um/engine/art-works.js — Hub v21.83 — Claude, 15 déc. 2026.
   Éric, voix, 15 déc. 2026, 14 h 01 – 14 h 08 : dans l'univers Art, chaque œuvre porte son adresse (une par œuvre) ; la fenêtre objet montre
   l'œuvre elle-même, rien de plus : l'image liée directement depuis le musée, affichée dès que l'œuvre est sélectionnée. Le lieu d'exposition
   n'a aucune importance (environnement Art, pas géographique). Spéc. verrouillée YB1 1Qy8nks5… (14 h 09) : vaut pour tous les musées.
   Sélection = le clic qui épingle la carte (bordure or). Au simple survol, la carte ne change pas : aucune image n'est chargée.
   Dans la carte de 460 × 196 (taille gardée), l'œuvre se place sous le nom, dans la moitié gauche ; la catégorie et les lignes suivent dessous.
   La Classe 1 du musée est un artiste (MoMA) ou une collection (Cleveland) : la fenêtre montre ses œuvres, une à la fois (‹ ›), chacune avec
   sa propre adresse (un clic sur l'image ouvre la page de l'œuvre au musée). Adresse et image viennent des colonnes du jeu de données
   (MoMA : URL, ImageURL ; Cleveland : url, image_web), rebâties à l'octet près par build_art_works.py ; colonne vide = [INCOMPLET], rien
   d'inventé. Les œuvres sont chargées par paquets (um/data/art/works/), seulement au clic. Aucun autre élément de la carte n'est touché. */
(function(){
  var BASE='data/art/works/',NB={moma:64,cleveland:16},V='21.83';
  var B={},P={},CUR={};               /* B : paquets chargés ; P : paquets en cours ; CUR : œuvre montrée par Classe 1 (clé → rang) */
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var CRC=(function(){var t=[],c,n,k;for(n=0;n<256;n++){c=n;for(k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
  function crc32(s){var b=unescape(encodeURIComponent(s)),c=0xFFFFFFFF,i;for(i=0;i<b.length;i++)c=CRC[(c^b.charCodeAt(i))&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
  function b64u(s){return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
  /* La Classe 1 d'un étage de musée : MoMA « moma » + ConstituentID ; Cleveland « cma- » + collection. Ailleurs : rien. */
  function keyOf(t){var id=t&&t.id!=null?String(t.id):'',m=/^moma(\d+)$/.exec(id);
    if(m)return {m:'moma',k:m[1],b:(+m[1])%NB.moma};
    if(id.indexOf('cma-')===0){var k=id.slice(4);return {m:'cleveland',k:k,b:crc32(k)%NB.cleveland}}
    return null}
  /* L'adresse et l'image de l'œuvre, telles que les colonnes du musée les donnent (voir um/data/art/works/meta.json) */
  function addr(m,w){var u=w[3];if(!u)return '';if(typeof u==='string')return u;
    return m==='moma'?'https://www.moma.org/collection/works/'+w[0]:'https://clevelandart.org/art/'+w[0]}
  function img(m,w){var i=w[4];if(!i)return '';if(typeof i==='string')return i;
    if(m==='moma')return 'https://www.moma.org/media/'+b64u('[["f","'+i[0]+'"],["p","convert","-resize '+(i[2]?'500x500':'1024x1024')+'\\u003e"]]')+'.jpg?sha='+i[1];
    return 'https://openaccess-cdn.clevelandart.org/'+w[0]+'/'+w[0]+'_web.jpg'}
  var HOST={moma:'moma.org',cleveland:'clevelandart.org'};
  function load(K){var id=K.m+':'+K.b;if(B[id]||P[id])return;
    P[id]=fetch(BASE+K.m+'/b'+(K.b<10?'0':'')+K.b+'.json?v='+V).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})
      .then(function(j){B[id]=j&&j.w?j.w:{}},function(){B[id]={__err:1}})
      .then(function(){delete P[id];paint(K)})}
  function works(K){var b=B[K.m+':'+K.b];if(!b)return null;if(b.__err)return false;return b[K.k]||[]}
  function body(K){var ws=works(K),key=K.m+':'+K.k;
    if(ws===null)return {f:'<span class="uaw-i">…</span>',bar:''};
    if(ws===false)return {f:'<span class="uaw-i">[INCOMPLET] la liste des œuvres n’a pas pu être chargée</span>',bar:''};
    if(!ws.length)return {f:'<span class="uaw-i">[INCOMPLET] aucune œuvre sous cette Classe 1 dans les données du musée</span>',bar:''};
    var n=ws.length,i=((CUR[key]||0)%n+n)%n,w=ws[i],a=addr(K.m,w),s=img(K.m,w),ttl=(w[1]||'[INCOMPLET] titre')+(w[2]?', '+w[2]:''),ed=w[5]?' · édition '+w[5]:'';
    var tip=esc(ttl+ed)+(a?' — '+esc(HOST[K.m])+' (ouvrir l’adresse de l’œuvre)':' — [INCOMPLET] adresse');
    var pic=s?'<img src="'+esc(s)+'" alt="'+esc(ttl)+'" referrerpolicy="no-referrer" decoding="async" onerror="UM_ARTWORK.err(this)">':'<span class="uaw-i">[INCOMPLET] image</span>';
    var f=a?'<a class="uaw-a" href="'+esc(a)+'" target="_blank" rel="noopener noreferrer" title="'+tip+'">'+pic+'</a>':'<span class="uaw-a" title="'+tip+'">'+pic+'</span>';
    var cap=a?'<a class="uaw-c" href="'+esc(a)+'" target="_blank" rel="noopener noreferrer" title="'+tip+'">'+esc(ttl)+esc(ed)+'</a>':'<span class="uaw-c" title="'+tip+'">'+esc(ttl)+esc(ed)+' · [INCOMPLET] adresse</span>';
    var nav=n>1?'<span class="uaw-s uaw-sl" role="button" tabindex="0" data-uaw-step="-1" aria-label="Œuvre précédente" title="Œuvre précédente">‹</span><span class="uaw-s uaw-sr" role="button" tabindex="0" data-uaw-step="1" aria-label="Œuvre suivante" title="Œuvre suivante">›</span>':'';
    if(n>1){var nx=img(K.m,ws[(i+1)%n]);if(nx){var pre=new Image();pre.referrerPolicy='no-referrer';pre.src=nx}} /* la suivante est prête avant le clic */
    return {f:f+nav,bar:'<span class="uaw-n">'+(i+1)+' / '+n+'</span>'+cap}}
  function html(K){var b=body(K);return '<div class="uaw" data-uaw="'+esc(K.m+':'+K.k)+'"><div class="uaw-f">'+b.f+'</div><div class="uaw-b">'+b.bar+'</div></div>'}
  function paint(K){var sel='#tip .uaw[data-uaw="'+(window.CSS&&CSS.escape?CSS.escape(K.m+':'+K.k):K.m+':'+K.k)+'"]',el=document.querySelector(sel);if(el)el.outerHTML=html(K)}
  /* Appelé par la carte (engine.js, cardHTML, Classe 1) : rien hors des étages de musée ; rien au simple survol ; l'œuvre dès la sélection. */
  function panel(sysId,t,pinned){if(!pinned)return '';var K=keyOf(t);if(!K)return '';load(K);return html(K)}
  function err(el){try{var f=el.closest('.uaw-f')||el.parentNode;var a=el.closest('a');var m='<span class="uaw-i">[INCOMPLET] image : la source du musée ne répond pas</span>';if(a)a.innerHTML=m;else f.innerHTML=m}catch(e){}}
  /* ‹ › sur les bords du cadre (pas des boutons : la carte garde sa taille) : une œuvre à la fois, seulement la fenêtre de l'œuvre est redessinée (la carte garde sa place et sa taille). Écouteur durable :
     un signal à soi, que le changement de système (engine.js) ne coupe pas. */
  function step(s){var box=s.closest('.uaw'),p=(box&&box.getAttribute('data-uaw')||'').split(':'),m=p.shift(),k=p.join(':');if(!NB[m])return false;
    var K=m==='moma'?{m:m,k:k,b:(+k)%NB.moma}:{m:m,k:k,b:crc32(k)%NB.cleveland},ws=works(K);if(!ws||!ws.length)return false;
    var d=+s.getAttribute('data-uaw-step');CUR[m+':'+k]=((CUR[m+':'+k]||0)+d)%ws.length;paint(K);
    var f=document.querySelector('#tip .uaw [data-uaw-step="'+d+'"]');if(f&&document.activeElement&&document.activeElement.hasAttribute&&document.activeElement.hasAttribute('data-uaw-step'))f.focus();return true}
  var ON={capture:true,signal:new AbortController().signal};
  EventTarget.prototype.addEventListener.call(document,'click',function(e){var s=e.target&&e.target.closest&&e.target.closest('#tip [data-uaw-step]');if(s&&step(s))e.preventDefault()},ON);
  EventTarget.prototype.addEventListener.call(document,'keydown',function(e){if(e.key!=='Enter'&&e.key!==' ')return;var s=e.target&&e.target.closest&&e.target.closest('#tip [data-uaw-step]');if(s&&step(s))e.preventDefault()},ON);
  function css(){return [
    /* la carte garde 460 × 196 (Éric, 14 déc. 19 h 33) : nom sur une ligne, l'œuvre dessous, une ligne (rang, titre), le tout dans les 168 px de la moitié gauche */
    '#tip.um-card .crk-l:has(>.uaw)>.t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#tip.um-card .uaw{margin:3px 0 4px}',
    '#tip.um-card .uaw-f{position:relative;height:122px;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 40%,#211c16 0%,#15120e 100%);border:1px solid #8c7a5b;border-radius:3px;box-shadow:inset 0 0 0 3px #15120e,inset 0 0 0 4px rgba(201,169,106,.35),0 2px 8px rgba(0,0,0,.45);overflow:hidden}',
    '#tip.um-card .uaw-a{display:flex;align-items:center;justify-content:center;width:100%;height:100%;padding:7px;box-sizing:border-box;color:#c9a96a;text-decoration:none}',
    '#tip.um-card .uaw-a img{display:block;max-width:100%;max-height:100%;object-fit:contain;box-shadow:0 3px 10px rgba(0,0,0,.6)}',
    '#tip.um-card .uaw-i{font:13px/1.35 var(--f-mono);color:#9aa3b8;text-align:center;padding:0 22px}',
    '#tip.um-card .uaw-s{position:absolute;top:0;bottom:0;width:22px;display:flex;align-items:center;justify-content:center;z-index:1;cursor:pointer;user-select:none;font:600 22px/1 system-ui,sans-serif;color:#e8c872;text-shadow:0 1px 2px #000,0 0 6px rgba(0,0,0,.8);opacity:.8;transition:opacity .12s,background .12s}',
    '#tip.um-card .uaw-sl{left:0;background:linear-gradient(90deg,rgba(13,11,8,.82),rgba(13,11,8,0))}',
    '#tip.um-card .uaw-sr{right:0;background:linear-gradient(270deg,rgba(13,11,8,.82),rgba(13,11,8,0))}',
    '#tip.um-card .uaw-s:hover,#tip.um-card .uaw-s:focus-visible{opacity:1;color:#ffe9a8;outline:none}',
    '#tip.um-card .uaw-sl:hover,#tip.um-card .uaw-sl:focus-visible{background:linear-gradient(90deg,rgba(13,11,8,.95),rgba(13,11,8,.1))}',
    '#tip.um-card .uaw-sr:hover,#tip.um-card .uaw-sr:focus-visible{background:linear-gradient(270deg,rgba(13,11,8,.95),rgba(13,11,8,.1))}',
    '#tip.um-card .uaw-b{display:flex;align-items:baseline;gap:6px;margin-top:3px;font:13px/1.3 var(--f-mono);color:#c9a96a}',
    '#tip.um-card .uaw-n{flex:none;font-variant-numeric:tabular-nums}',
    '#tip.um-card .uaw-c{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#dbe3ee;text-decoration:none}',
    '#tip.um-card a.uaw-c:hover{text-decoration:underline;text-decoration-color:#c9a96a}'].join('\n')}
  (function(){if(document.getElementById('um-artwork-css'))return;var st=document.createElement('style');st.id='um-artwork-css';st.textContent=css();(document.head||document.documentElement).appendChild(st)})();
  window.UM_ARTWORK={panel:panel,err:err,keyOf:keyOf,addr:addr,img:img,crc32:crc32,
    __state:function(){return {loaded:Object.keys(B),pending:Object.keys(P),cur:Object.assign({},CUR)}}};
})();
