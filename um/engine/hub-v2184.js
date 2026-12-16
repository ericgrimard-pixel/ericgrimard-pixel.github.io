/* v21.84 — the top line's X, repurposed (Éric, voix, 16 déc. 2026, 1 h 15 : « the line itself is useless and must be removed, but its X
   button must be preserved and repurposed »). The line « RÉEL graine locale … MANQUANT nœud mère » (#seed-badge) is removed from the page;
   its X (same glyph, same .um-wx look) now sits at the end of the universe row and dismisses the SELECTION LAYER under it
   (Manifestation · Classe 4 · T₀ / T₁, modes, Variations, Attributs / Objets / Fiche). A second click brings it back.
   The universe row (top layer) keeps its own control « ▲ Masquer la barre » (v21.79, unchanged). Nothing else is touched. */
(function(){
  var x=document.getElementById('um-sel-x'); if(!x) return;
  function paint(){ var on=document.body.classList.contains('um-v84-nosel');
    x.setAttribute('aria-pressed',on?'true':'false'); x.textContent=on?'▾':'×';
    x.title=on?'Rappeler la couche de sélection':'Fermer la couche de sélection (Manifestation, T₀ / T₁, modes, Variations) · un 2e clic la rappelle'; }
  x.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); document.body.classList.toggle('um-v84-nosel'); paint(); window.dispatchEvent(new Event('resize')); });
  paint();
  window.__umV84={selHidden:function(){ return document.body.classList.contains('um-v84-nosel'); }};
})();
