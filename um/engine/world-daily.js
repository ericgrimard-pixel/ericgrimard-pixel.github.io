/* Finance, top floor (Class 4): the Yahoo daily series reach it too (Éric, voice, 1 Jan 2027, 11 h 53: « there is still no data from Yahoo
   in Finance … for what I just opened, it's the same »). Every floor below reads its daily series; the floor Finance opens on did not.
   It keeps its two takes T₀ / T₁ (the common measure of every layer), now the first session of 2026 and the last session of each market,
   and each object carries the ten analyses at both, measured on its daily series (data/fin-daily/world-ten.js, written by
   um/tools/build_world_ten.cjs). C's time frames read world-cf.js. Yahoo: NC trial. An object without a daily series keeps its four. */
(function(){
  const W=LIB.find(s=>s.id==='world'),D=window.UM_WORLD_TEN;if(!W||!D||!D.floors)return;
  const put=(t,q)=>{if(!q)return;t.c=q.c.slice();t.v=q.v.slice();t.x=q.x};
  let n=0;W.data.t.forEach(t=>{const q=t.floor&&D.floors[t.floor];if(q){put(t,q);n++}});
  if(!n)return;W.data.ten=true;W.nc=true;
  const ends={};Object.values(D.floors).forEach(q=>ends[q.d[1]]=(ends[q.d[1]]||0)+1);
  const old=Object.values(D.floors).filter(q=>q.d[1]<'2026-12-01').length;
  W.source+=' Dix analyses tirées des séries quotidiennes Yahoo Finance (essai NC, usage personnel) : T₀ = première séance de 2026, T₁ = dernière séance de chaque marché.'+
    (old?' [INCOMPLET] '+old+' étages s’arrêtent début nov. 2026 et n’ont pas 2025 : leurs fenêtres de 1, 5 et 20 séances à T₀ sont les premières complètes de 2026 (tirage 3 à faire).':'');
  const add=(src)=>{const s=document.createElement('script');s.src='engine/data/fin-daily/'+src+'?v=ten-1';s.async=true;document.head.appendChild(s);return s};
  /* titles (bloom to the limit) and C's frames come after the page is open */
  const titles=()=>{const T=window.UM_WORLD_TEN_T;if(T)W.data.t.forEach(t=>{if(t.c1&&!t.x)put(t,T[t.s])});return !!T};
  const go=()=>{add('world-ten-titles.js').onload=()=>{if(titles()&&W.data.t.some(t=>t.c1)&&window.CURSYS==='world'&&typeof switchSys==='function')switchSys('world')};add('world-cf.js')};
  if(document.readyState==='complete')setTimeout(go,0);else window.addEventListener('load',go);
  const at=window.UM_BLOOM_ATTACH;if(at)window.UM_BLOOM_ATTACH=function(){const r=at();if(r)titles();return r};
  window.__umWorldTen=()=>({floors:n,of:W.data.t.filter(t=>!t.c1).length,titles:W.data.t.filter(t=>t.c1&&t.x).length,allTitles:W.data.t.filter(t=>t.c1).length,cf:!!window.UM_WORLD_CF,ends});
})();
