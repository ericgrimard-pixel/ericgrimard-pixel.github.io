/* hub-bbb-invite.js — Triade de la barre du haut : Black Box Buster · The Office · ✉ Invitation
   « ✉ Invitation » (#um-invite-left) reste intact : un clic ouvre /um/door/invite-email-v2/ comme avant.
   « Black Box Buster » (#um-bbb-invite) ouvre /um/door/bbb/.
   « The Office » (#um-office-btn) ouvre /um/offices/ (CLAVIS · The Offices · Esmeralda × Esther).
   Placés côte à côte dans #um-universes, alignés à droite sans surcharge ni retour à la ligne. */
(function(){
  'use strict';
  var BBB_ID='um-bbb-invite', BBB_HREF='/um/door/bbb/';
  var OFF_ID='um-office-btn', OFF_HREF='/um/offices/';
  function css(){
    if(document.getElementById('um-bbb-invite-css')) return;
    var s=document.createElement('style'); s.id='um-bbb-invite-css';
    s.textContent='html body #um-universes>a#'+BBB_ID+'{margin-left:auto!important;margin-right:6px!important;flex:0 0 auto;white-space:nowrap}'
      +'html body #um-universes>a#'+OFF_ID+'{margin-left:0!important;margin-right:6px!important;flex:0 0 auto;white-space:nowrap}'
      +'html body #um-universes>a#'+OFF_ID+'+a#um-invite-left{margin-left:0!important}';
    document.head.appendChild(s);
  }
  var tries=0;
  function put(){
    var inv=document.getElementById('um-invite-left');
    if(inv&&inv.parentNode){
      var bar=inv.parentNode;
      var bbb=document.getElementById(BBB_ID);
      var off=document.getElementById(OFF_ID);
      css();
      if(!bbb){ bbb=document.createElement('a'); bbb.id=BBB_ID; bbb.href=BBB_HREF; bbb.target='_blank'; bbb.rel='noopener';
        bbb.textContent='Black Box Buster'; bbb.title='Black Box Buster \u2014 porte d\u2019invitation'; }
      if(!off){ off=document.createElement('a'); off.id=OFF_ID; off.href=OFF_HREF; off.target='_blank'; off.rel='noopener';
        off.textContent='The Office'; off.title='CLAVIS \u00b7 The Offices \u2014 Esmeralda \u00d7 Esther, accueil client & 1er prompt'; }
      if(bbb.parentNode!==bar||bbb.nextSibling!==off) bar.insertBefore(bbb,inv);
      if(off.parentNode!==bar||off.nextSibling!==inv) bar.insertBefore(off,inv);
    }
    if(++tries<240) setTimeout(put,500);
  }
  put();
})();
