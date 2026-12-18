/* hub-bbb-invite.js — porte Black Box Buster : second bouton direct à côté de « ✉ Invitation »
   (demande d'Éric, voix, 16 déc. 2026, 15 h 27 ; note de Claude « POUR GROK — À POUSSER — porte Black Box Buster
   dans ✉ Invitation » ; ordre d'Éric, voix, 17 déc. 2026, 22 h 27 : « Black Box Buster » comme second bouton direct
   à côté du bouton Invitation existant, mince, minimal, barre du haut, sans fenêtre surgissante ni menu déroulant).
   « ✉ Invitation » (#um-invite-left) reste intact : un clic ouvre /um/door/invite-email-v2/ comme avant.
   « Black Box Buster » (#um-bbb-invite) est un lien direct vers /um/door/bbb/, placé juste avant « ✉ Invitation »
   dans #um-universes, pour que « ✉ Invitation » reste aligné à droite. Même style que les boutons de la barre. */
(function(){
  'use strict';
  var ID='um-bbb-invite', HREF='/um/door/bbb/';
  function css(){
    if(document.getElementById('um-bbb-invite-css')) return;
    var s=document.createElement('style'); s.id='um-bbb-invite-css';
    s.textContent='html body #um-universes>a#'+ID+'{margin-left:auto!important;margin-right:6px!important;flex:0 0 auto;white-space:nowrap}'
      +'html body #um-universes>a#'+ID+'+a#um-invite-left{margin-left:0!important}';
    document.head.appendChild(s);
  }
  var tries=0;
  function put(){
    var inv=document.getElementById('um-invite-left');
    if(inv&&inv.parentNode){
      var bar=inv.parentNode, b=document.getElementById(ID);
      css();
      if(!b){ b=document.createElement('a'); b.id=ID; b.href=HREF; b.target='_blank'; b.rel='noopener';
        b.textContent='Black Box Buster'; b.title='Black Box Buster \u2014 porte d\u2019invitation'; }
      if(b.parentNode!==bar||b.nextSibling!==inv) bar.insertBefore(b,inv);
    }
    if(++tries<240) setTimeout(put,500);
  }
  put();
})();
