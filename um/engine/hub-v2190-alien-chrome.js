/* hub-v2190-alien-chrome.js — Hub v21.90+ — THE ALIEN MODEL CHROME (Éric, voix, 18 déc. 2026 ; PRINCIPE VERROUILLÉ). YB1. v21.90.
   Le chrome de l'interface se permute entre un modèle « standard » et un modèle visuel « alien ».
   Première modification (modèle alien) : tous les boutons sont inactifs par défaut, ENFONCÉS dans la surface (recessed) ; activés, ils
   RESSORTENT, surélevés hors de la surface (popped out). La profondeur tactile double l'indice d'état, indépendamment de la couleur ou du halo.
   Géométrie strictement identique dans les deux états (mêmes dimensions, padding, rayon, boîte de mise en page : aucun décalage) :
   seuls le décalage de surface (transform: translateY, qui ne touche pas la mise en page) et la polarité des ombres (box-shadow) changent.
   Coût faible : une seule feuille <style>, ombres et transform seulement, transitions courtes.
   INTERACTIVITY KILLS REDUNDANCY : aucun bouton, panneau, popup ni menu ajouté. Le module n'expose qu'une API (window.__umChrome) prête à
   être liée au sélecteur de chrome du Hub, plus des crochets passifs : paramètre d'URL ?chrome=alien|standard et événement
   « um-chrome-toggle » / « um-chrome-set » (detail: 'alien' | 'standard').
   Portée : tout le CSS est sous html[data-um-chrome="alien"] ; en modèle standard, rien ne change.
   Cascade : les règles de design du Hub vivent dans @layer hubdesign avec !important ; une déclaration !important en couche l'emporte sur
   une déclaration !important hors couche. Ce module écrit donc dans @layer hubdesign, chargé en dernier, avec une spécificité au moins
   égale (html:not(#um-alien-z) body …) pour passer après les règles existantes.
   Persistance : localStorage « um.chrome.v1 ». v21.90 : « alien » par défaut (Éric, voix, 18 déc. 2026) ; commutable en « standard » par
   ?chrome=standard, window.__umChrome.set('standard') ou window.__umChrome.toggle(). */
(function(){
  'use strict';
  if (window.__umChrome) return;

  var KEY = 'um.chrome.v1';
  var MODELS = ['standard', 'alien'];
  var ATTR = 'data-um-chrome';

  /* ---------- sélecteurs réels du Hub (relevés en lecture seule sur um/index.html, um/style.css, um/engine/*) ----------
     button (dont button.tile de l'étagère des attributs, button.chip, button.um-sel / .um-gh / .um-unroll, .seg button, #gModes button,
     #um-universes button), input de type bouton, summary (repli <details>), .btn, .pill / .um-fp-pill,
     les liens dessinés comme des boutons (#um-universes a, a#um-invite-left, a.btn), et les [role="button"] qui sont des commandes
     (flèches d'œuvre .uaw-s, aéroports [data-ap]) — pas les titres de fenêtre pliables (.um-u-h, .um-fp-h), qui sont des cadres. */
  var B = [
    'button',
    'input[type="button"]', 'input[type="submit"]', 'input[type="reset"]',
    'summary',
    '.btn', '.pill', '.um-fp-pill',
    '#um-universes a', 'a#um-invite-left', 'a.btn',
    '[role="button"]:not(.um-u-h):not(.um-fp-h)'
  ];
  /* États actifs tels que le Hub les marque. */
  var A = [
    '[aria-pressed="true"]',
    '[aria-selected="true"]',
    '[aria-checked="true"]',
    '[aria-current="true"]',
    '[aria-current="page"]',
    '[aria-expanded="true"]',
    '[data-picked="1"]',
    '.on', '.active', '.spine-active', '.um-on', '.selected'
  ];
  var NOT_OFF = ':not(:disabled):not([aria-disabled="true"])';

  function list(states, suffix){
    var out = [];
    for (var i = 0; i < B.length; i++){
      if (!states){ out.push(P + B[i] + (suffix || '')); continue; }
      for (var j = 0; j < states.length; j++) out.push(P + B[i] + states[j] + (suffix || ''));
    }
    return out.join(',\n');
  }
  /* Préfixe de portée + spécificité : (2, 1, 1) au minimum, comme html body … du Hub, et l'id nié passe devant à égalité d'ordre. */
  var S = 'html[' + ATTR + '="alien"]:not(#um-alien-z) body ';
  var P = S;

  var EXCL = ':not([id="bridget-open"]):not([hidden])';

  /* Reliefs. Ombres seulement : aucune largeur de bordure, aucun padding, aucune dimension modifiés. */
  var RING = '0 0 0 1px rgba(5,8,13,.9)';
  var IN = /* enfoncé : ombre intérieure sombre en haut/gauche, léger liseré clair en bas/droite, pas d'ombre portée */
      'inset 0 3px 7px rgba(0,0,0,.72),inset 3px 0 6px rgba(0,0,0,.50),inset 0 1px 0 rgba(0,0,0,.55),inset -1px -1px 0 rgba(255,255,255,.20),' + RING;
  var IN_HOVER =
      'inset 0 2px 5px rgba(0,0,0,.60),inset 2px 0 4px rgba(0,0,0,.40),inset 0 1px 0 rgba(0,0,0,.45),inset -1px -1px 0 rgba(255,255,255,.28),' + RING;
  var OUT = /* surélevé : ombre portée vers le bas, biseau clair net en haut, tranche sombre en bas */
      'inset 0 1px 0 rgba(255,255,255,.55),inset 0 -2px 0 rgba(0,0,0,.30),0 2px 0 rgba(5,8,13,.95),0 5px 12px rgba(0,0,0,.55),' + RING;
  var OUT_HOVER =
      'inset 0 1px 0 rgba(255,255,255,.70),inset 0 -2px 0 rgba(0,0,0,.30),0 3px 0 rgba(5,8,13,.95),0 7px 16px rgba(0,0,0,.60),' + RING;
  var PRESS_DOWN = /* appui : le bouton s'enfonce sous le doigt, dans les deux états */
      'inset 0 4px 8px rgba(0,0,0,.80),inset 3px 0 6px rgba(0,0,0,.55),inset 0 1px 0 rgba(0,0,0,.60),inset -1px -1px 0 rgba(255,255,255,.14),' + RING;

  function build(){
    var base = list(null, EXCL);
    var baseOff = list(null, ':disabled') + ',\n' + list(null, '[aria-disabled="true"]');
    var act = list(A, EXCL);
    var hovIn = list(null, EXCL + NOT_OFF + ':hover');
    var hovOut = list(A, EXCL + NOT_OFF + ':hover');
    var press = list(null, EXCL + NOT_OFF + ':active');
    return '@layer hubdesign{\n'
      /* base = inactif : enfoncé */
      + base + '{\n'
      + '  box-shadow:' + IN + '!important;\n'
      + '  transform:translateY(1px)!important;\n'
      + '  transition:transform .12s ease,box-shadow .12s ease,filter .12s ease!important;\n'
      + '}\n'
      /* survol d'un inactif : il remonte à peine, encore enfoncé */
      + hovIn + '{\n  box-shadow:' + IN_HOVER + '!important;\n  transform:translateY(.5px)!important;\n}\n'
      /* actif : surélevé */
      + act + '{\n  box-shadow:' + OUT + '!important;\n  transform:translateY(-1.5px)!important;\n}\n'
      + hovOut + '{\n  box-shadow:' + OUT_HOVER + '!important;\n  transform:translateY(-2px)!important;\n}\n'
      /* appui : enfoncement bref, même géométrie */
      + press + '{\n  box-shadow:' + PRESS_DOWN + '!important;\n  transform:translateY(1.5px)!important;\n  transition-duration:.05s!important;\n}\n'
      /* désactivé : enfoncé, sans mouvement */
      + baseOff + '{\n  box-shadow:' + IN + '!important;\n  transform:translateY(1px)!important;\n}\n'
      /* mouvement réduit : pas de transition, les deux états restent lisibles par le relief */
      + '@media (prefers-reduced-motion:reduce){\n' + base + '{transition:none!important}\n}\n'
      + '}\n';
  }

  function inject(){
    if (document.getElementById('um-alien-chrome-css')) return;
    var css = document.createElement('style');
    css.id = 'um-alien-chrome-css';
    css.textContent = build();
    (document.head || document.documentElement).appendChild(css);
  }

  /* ---------- état ---------- */
  function norm(m){ m = String(m == null ? '' : m).toLowerCase(); return MODELS.indexOf(m) >= 0 ? m : null; }
  function readStored(){ try { return norm(localStorage.getItem(KEY)); } catch (e) { return null; } }
  function writeStored(m){ try { localStorage.setItem(KEY, m); } catch (e) {} }
  function readUrl(){
    try {
      var q = new URLSearchParams(location.search);
      var v = norm(q.get('chrome'));
      if (!v && q.has('alien')) v = 'alien';           /* raccourci ?alien */
      return v;
    } catch (e) { return null; }
  }

  var urlModel = readUrl();
  var current = urlModel || readStored() || 'alien';   /* v21.90 : modèle alien activé par défaut (Éric, voix, 18 déc. 2026 : inscrit, activé, implémenté et poussé) */

  function apply(m, persist){
    current = m;
    var root = document.documentElement;
    if (root.getAttribute(ATTR) !== m) root.setAttribute(ATTR, m);
    if (persist) writeStored(m);
    try { window.dispatchEvent(new CustomEvent('um-chrome-change', { detail: { chrome: m } })); } catch (e) {}
    syncHooks();
    return current;
  }

  /* Crochet minimal : tout élément existant marqué data-um-chrome-toggle devient une bascule standard ⇄ alien, sans rien ajouter à l'écran. */
  function syncHooks(){
    var hs = document.querySelectorAll('[data-um-chrome-toggle]');
    for (var i = 0; i < hs.length; i++){
      hs[i].setAttribute('aria-pressed', current === 'alien' ? 'true' : 'false');
      hs[i].setAttribute('data-um-chrome-state', current);
    }
  }

  var api = {
    version: '21.90',
    models: MODELS.slice(),
    key: KEY,
    get: function(){ return current; },
    set: function(m){ var n = norm(m); if (!n) return current; return apply(n, true); },
    toggle: function(){ return api.set(current === 'alien' ? 'standard' : 'alien'); },
    selectors: { buttons: B.slice(), active: A.slice() }
  };
  window.__umChrome = api;

  inject();
  /* Le paramètre d'URL est un aperçu : il s'applique tout de suite mais n'écrase pas la préférence enregistrée. */
  apply(current, false);

  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target.closest('[data-um-chrome-toggle]') : null;
    if (t) api.toggle();
  }, false);
  window.addEventListener('um-chrome-toggle', function(){ api.toggle(); });
  window.addEventListener('um-chrome-set', function(e){ if (e && e.detail != null) api.set(typeof e.detail === 'object' ? e.detail.chrome : e.detail); });
  window.addEventListener('storage', function(e){ if (e.key === KEY){ var n = norm(e.newValue); if (n && n !== current) apply(n, false); } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', syncHooks);
})();
