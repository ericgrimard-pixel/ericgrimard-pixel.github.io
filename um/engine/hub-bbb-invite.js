/* hub-bbb-invite.js — v22.19 (Éric, voix, 29 déc. 2026, 22 h 01) : barre du haut du Hub = « The Offices » seulement.
   « Black Box Buster » et « ✉ Invitation » quittent la barre du Hub ; ils vivent sur la première ligne de /um/offices/.
   « The Offices » (#um-office-btn), au pluriel, ouvre /um/offices/. */
(function(){
  'use strict';
  var OFF_ID='um-office-btn', OFF_HREF='/um/offices/';
  var tries=0;
  function put(){
    var bar=document.getElementById('um-universes');
    if(bar){
      if(!document.getElementById('um-office-css')){
        var s=document.createElement('style'); s.id='um-office-css';
        s.textContent='html body #um-universes>a#'+OFF_ID+'{margin-left:auto!important;margin-right:0!important;flex:0 0 auto;white-space:nowrap}';
        document.head.appendChild(s);
      }
      var off=document.getElementById(OFF_ID);
      if(!off){ off=document.createElement('a'); off.id=OFF_ID; off.href=OFF_HREF; off.target='_blank'; off.rel='noopener';
        off.textContent='The Offices'; off.title='The Offices \u2014 Esmeralda \u00d7 Esther \u00b7 Black Box Buster \u00b7 Invitation'; }
      if(off.parentNode!==bar||off.nextSibling) bar.appendChild(off);
    }
    if(++tries<240) setTimeout(put,500);
  }
  put();
})();
