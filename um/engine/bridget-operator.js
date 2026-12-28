/* um/engine/bridget-operator.js — v22.06
   Bridget, opératrice vocale du Hub (Éric Grimard, voix, 25 déc. 2026, ~21 h 30 – 21 h 35 EST).
   Module autonome, hors de um/bridget/* (les commentaires SHELVED v21.28 restent intacts).

   Les six règles fondamentales :
   1. Activation uniquement vocale : aucun champ texte, aucun panneau de saisie ; un seul bouton #bridget-open mis en évidence.
   2. Prise du curseur, exécution visible, narration en direct ; répartiteur unique window.UM_OPERATE(cmd) + window.UM_SNAPSHOT().
   3. Ouverture proactive au chargement ; observation non-forçante des seuils de tolérance vocaux (localStorage um.bridget.tolerance.v1).
   4. Relais local du MSI en boucle locale uniquement : http://127.0.0.1:8765 (/health, /snapshot, /tolerance, /ask).
   5. Déconstruction jusqu'à la limite intérieure du sens (universe / system / class3 / class2 / class1 / attribute / view),
      réorganisation interne réversible (UM_OPERATE.undo() / UM_OPERATE.history()).
   6. Zéro demande de permission dans la boucle d'exécution : aucun confirm(), prompt() ni pause de validation.
*/
(function () {
  'use strict';
  if (window.__umBridgetOperator) return;
  window.__umBridgetOperator = true;

  var RELAY = 'http://127.0.0.1:8765';
  var TOL_KEY = 'um.bridget.tolerance.v1';

  /* Bridget parle anglais seulement (Éric, voix, 25 déc. 2026). */
  function lang() { return 'en-US'; }
  function fr() { return false; }
  function T(f, e) { return fr() ? f : e; }

  function $(s, r) { try { return (r || document).querySelector(s); } catch (e) { return null; } }
  function $$(s, r) { try { return Array.prototype.slice.call((r || document).querySelectorAll(s)); } catch (e) { return []; } }
  function visible(el) {
    if (!el) return false;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[’'`]/g, ' ').replace(/[^a-z0-9%.,\- ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function safe(fn, d) { try { var v = fn(); return v === undefined ? d : v; } catch (e) { return d; } }

  var btn = null, state = 'ready', relayOnline = false, listening = false;
  function setState(s) {
    state = s;
    if (!btn) return;
    btn.setAttribute('data-state', s);
    btn.setAttribute('aria-pressed', s === 'listening' ? 'true' : 'false');
  }

  function injectStyles() {
    if ($('#um-bop-style')) return;
    var st = document.createElement('style');
    st.id = 'um-bop-style';
    st.textContent = [
      '#bridget-open.um-bop{position:fixed;right:14px;bottom:14px;z-index:2147483000;display:inline-flex;align-items:center;gap:8px;',
      'font:700 15px/1.1 system-ui,"Segoe UI",sans-serif;padding:10px 16px;min-height:44px;border-radius:999px;color:#05080d;background:#e8c872;',
      'border:2px solid #fff;box-shadow:0 0 0 3px rgba(232,200,114,.35),0 4px 18px rgba(0,0,0,.45);cursor:pointer;letter-spacing:.01em}',
      '#bridget-open.um-bop .um-bop-dot{width:10px;height:10px;border-radius:50%;background:#6b7280;box-shadow:0 0 0 2px rgba(5,8,13,.25)}',
      '#bridget-open.um-bop[data-relay="online"] .um-bop-dot{background:#1f9d55}',
      '#bridget-open.um-bop[data-state="ready"]{animation:umBopReady 3.2s ease-in-out infinite}',
      '#bridget-open.um-bop[data-state="listening"]{background:#a6dcff;box-shadow:0 0 0 5px rgba(166,220,255,.45),0 4px 18px rgba(0,0,0,.45);animation:umBopListen 1.4s ease-in-out infinite}',
      '#bridget-open.um-bop[data-state="acting"]{background:#f3dfa0;box-shadow:0 0 0 5px rgba(243,223,160,.55),0 4px 18px rgba(0,0,0,.45)}',
      '#bridget-open.um-bop[data-state="speaking"]{background:#d9c2ff;box-shadow:0 0 0 5px rgba(217,194,255,.5),0 4px 18px rgba(0,0,0,.45)}',
      '#bridget-open.um-bop[data-armed="1"]{animation:umBopArmed 1s ease-in-out infinite}',
      '@keyframes umBopReady{0%,100%{box-shadow:0 0 0 3px rgba(232,200,114,.35),0 4px 18px rgba(0,0,0,.45)}50%{box-shadow:0 0 0 7px rgba(232,200,114,.18),0 4px 18px rgba(0,0,0,.45)}}',
      '@keyframes umBopListen{0%,100%{box-shadow:0 0 0 4px rgba(166,220,255,.5),0 4px 18px rgba(0,0,0,.45)}50%{box-shadow:0 0 0 10px rgba(166,220,255,.15),0 4px 18px rgba(0,0,0,.45)}}',
      '@keyframes umBopArmed{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}',
      '#um-bop-cursor{position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:3px solid #e8c872;',
      'background:rgba(232,200,114,.18);box-shadow:0 0 14px rgba(232,200,114,.8);pointer-events:none;z-index:2147483002;opacity:0;',
      'transition:transform .55s cubic-bezier(.22,.8,.3,1),opacity .3s}',
      '#um-bop-cursor.on{opacity:1}',
      '.um-bop-ripple{position:fixed;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;border:3px solid #fff;pointer-events:none;',
      'z-index:2147483002;animation:umBopRipple .6s ease-out forwards}',
      '@keyframes umBopRipple{from{transform:scale(.4);opacity:1}to{transform:scale(3.2);opacity:0}}',
      '#um-bop-pill{position:fixed;left:50%;bottom:70px;transform:translateX(-50%);max-width:min(720px,90vw);padding:8px 16px;border-radius:999px;',
      'background:rgba(5,8,13,.88);color:#f3e9d2;border:1px solid rgba(232,200,114,.6);font:600 15px/1.35 system-ui,"Segoe UI",sans-serif;',
      'pointer-events:none;z-index:2147483001;opacity:0;transition:opacity .35s;text-align:center}',
      '#um-bop-pill.on{opacity:1}'
    ].join('');
    document.head.appendChild(st);
  }

  function ensureButton() {
    btn = $('#bridget-open');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'bridget-open';
      btn.type = 'button';
      document.body.appendChild(btn);
    }
    btn.classList.add('um-bop');
    btn.innerHTML = '<span class="um-bop-dot" aria-hidden="true"></span><span>Bridget</span>';
    btn.setAttribute('aria-label', 'Bridget — voice command');
    btn.setAttribute('title', 'Bridget — speak to her (no keyboard required)');
    btn.removeAttribute('aria-controls');
    btn.setAttribute('data-relay', 'offline');
    setState('ready');
    btn.addEventListener('click', function () {
      gestureSeen = true;
      /* le bouton coupe toujours immédiatement toute parole en cours ou en file */
      cancelSpeech();
      if (wantListen) {
        stopListen();
        turnedOff = true;
        showPill('Bridget paused.');
      } else if (turnedOff) {
        /* retour de Bridget (v22.08) : salutation courte, puis écoute */
        turnedOff = false;
        wakeRelay();
        speak("Yes, I'm here.").then(function () { startListen(false); });
        showPill("Yes, I'm here.", 3000);
      } else {
        wakeRelay(); /* v22.14 : le relais local n'est sondé qu'à l'appel (Éric, 27 déc. 2026) */
        startListen(true);
      }
    }, { signal: new AbortController().signal }); /* v22.14 : engine.js retire au changement d'univers tout écouteur sans signal ; le bouton de Bridget doit répondre dans tous les univers */
  }

  /* ---------------------------------------------------------------- curseur visuel + sous-titre */
  var cursor = null, pill = null, pillTimer = 0, cx = window.innerWidth / 2, cy = window.innerHeight / 2;
  function ensureOverlay() {
    if (!cursor) {
      cursor = document.createElement('div'); cursor.id = 'um-bop-cursor'; cursor.setAttribute('aria-hidden', 'true');
      document.documentElement.appendChild(cursor);
      cursor.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
    }
    if (!pill) {
      pill = document.createElement('div'); pill.id = 'um-bop-pill'; pill.setAttribute('aria-live', 'polite');
      document.documentElement.appendChild(pill);
    }
  }
  function showPill(text, ms) {
    ensureOverlay();
    pill.textContent = text;
    pill.classList.add('on');
    clearTimeout(pillTimer);
    pillTimer = setTimeout(function () { pill.classList.remove('on'); }, ms || 4200);
  }
  function centerOf(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  async function glideTo(el) {
    if (!el) return;
    ensureOverlay();
    try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    var c = centerOf(el);
    cx = c.x; cy = c.y;
    cursor.classList.add('on');
    cursor.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
    await wait(580);
  }
  function ripple() {
    var r = document.createElement('div');
    r.className = 'um-bop-ripple';
    r.style.left = cx + 'px'; r.style.top = cy + 'px';
    document.documentElement.appendChild(r);
    setTimeout(function () { r.remove(); }, 700);
  }
  async function pointClick(el) {
    if (!el) return false;
    await glideTo(el);
    ripple();
    el.click();
    await wait(220);
    return true;
  }
  async function pointType(el, value) {
    if (!el) return false;
    await glideTo(el);
    ripple();
    if (el.focus) el.focus();
    var proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : (el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype);
    var desc = Object.getOwnPropertyDescriptor(proto, 'value');
    var s = String(value);
    if (desc && desc.set) {
      if (el.tagName === 'INPUT' && (el.type === 'text' || el.type === 'search' || !el.type)) {
        desc.set.call(el, '');
        for (var i = 0; i < s.length; i++) { desc.set.call(el, s.slice(0, i + 1)); el.dispatchEvent(new Event('input', { bubbles: true })); await wait(28); }
      } else desc.set.call(el, s);
    } else el.value = s;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    await wait(180);
    return true;
  }
  function hideCursorLater() { setTimeout(function () { if (cursor && state !== 'acting') cursor.classList.remove('on'); }, 2500); }

  /* ---------------------------------------------------------------- parole */
  var speaking = false;
  var lastSpoken = '', lastSpokenEnd = 0;
  var speechGen = 0;           /* incrémenté à chaque annulation : les fins de parole périmées sont ignorées */
  var pausedForSpeech = false; /* vrai quand nous avons nous-mêmes suspendu l'écoute pendant que Bridget parle */

  function wantListenSafe() { return typeof wantListen !== 'undefined' && wantListen; }

  function cancelSpeech() {
    speechGen++;
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    speaking = false;
    if (btn) btn.removeAttribute('data-speaking');
    if (state === 'speaking') setState(wantListenSafe() ? 'listening' : 'ready');
  }

  function pauseRecForSpeech() {
    if (typeof restartTimer !== 'undefined') clearTimeout(restartTimer);
    if (!rec) return;
    pausedForSpeech = true;
    var r = rec;
    rec = null; /* l'ancien objet devient inerte (ses gestionnaires vérifient rec !== r) */
    try { r.abort(); } catch (e) { try { r.stop(); } catch (e2) {} }
    listening = false;
  }
  function resumeListenAfterSpeech() {
    if (!wantListenSafe() || typeof scheduleRestart !== 'function') return;
    pausedForSpeech = false;
    scheduleRestart(350);
  }

  function speak(text) {
    return new Promise(function (resolve) {
      cancelSpeech(); /* la nouvelle parole ne s'empile jamais derrière l'ancienne */
      if (!text || !window.speechSynthesis) { resolve(false); return; }
      var gen = speechGen;
      var done = false, started = false, guard = 0, hard = 0;
      function finish(ok) {
        if (done) return;
        done = true;
        clearTimeout(guard); clearTimeout(hard);
        if (gen !== speechGen) { resolve(false); return; } /* annulée entre-temps */
        speaking = false;
        lastSpokenEnd = performance.now();
        if (btn) btn.removeAttribute('data-speaking');
        if (state === 'speaking') setState(wantListenSafe() ? 'listening' : 'ready');
        resumeListenAfterSpeech();
        resolve(ok);
      }
      try {
        var u = new SpeechSynthesisUtterance(String(text));
        u.lang = lang();
        var vs = speechSynthesis.getVoices() || [];
        var v = vs.filter(function (x) { return x.lang === u.lang; })[0] || vs.filter(function (x) { return x.lang && x.lang.slice(0, 2) === u.lang.slice(0, 2); })[0];
        if (v) u.voice = v;
        lastSpoken = String(text);
        speaking = true; /* posé avant speak() : l'écoute est suspendue avant que Bridget parle */
        pauseRecForSpeech();
        if (btn) btn.setAttribute('data-speaking', '1');
        u.onstart = function () {
          if (gen !== speechGen) return;
          started = true; speaking = true;
          if (state !== 'acting' && state !== 'listening') setState('speaking');
          if (btn) btn.setAttribute('data-speaking', '1');
        };
        u.onend = function () { finish(true); };
        u.onerror = function () { finish(started); };
        speechSynthesis.speak(u);
        /* si la lecture n'a pas commencé en ~1,2 s (lecture automatique bloquée), on rend la main sans attendre */
        guard = setTimeout(function () {
          if (gen !== speechGen) { finish(false); return; }
          if (!started && !(window.speechSynthesis && speechSynthesis.speaking)) {
            try { speechSynthesis.cancel(); } catch (e) {}
            finish(false);
          }
        }, 1200);
        hard = setTimeout(function () { finish(started); }, Math.min(30000, 2500 + String(text).length * 90));
      } catch (e) { finish(false); }
    });
  }
  function narrate(text) { showPill(text); return speak(text); }

  /* ---------------------------------------------------------------- règle 4 : relais local 127.0.0.1:8765 */
  function relayFetch(path, opts, ms) {
    opts = opts || {};
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var t = setTimeout(function () { if (ctl) ctl.abort(); }, ms || 2500);
    if (ctl) opts.signal = ctl.signal;
    opts.mode = 'cors';
    opts.cache = 'no-store';
    return fetch(RELAY + path, opts).then(function (r) { clearTimeout(t); return r; }, function (e) { clearTimeout(t); throw e; });
  }
  function relayPost(path, body, ms) {
    return relayFetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, ms);
  }
  function markRelay() { if (btn) btn.setAttribute('data-relay', relayOnline ? 'online' : 'offline'); }
  async function relayHealth() {
    try { var r = await relayFetch('/health', { method: 'GET' }, 1800); relayOnline = !!(r && r.ok); }
    catch (e) { relayOnline = false; }
    markRelay();
    return relayOnline;
  }

  /* ---------------------------------------------------------------- règle 2 : UM_SNAPSHOT */
  function currentSys() {
    return safe(function () { return window.__umProbe().sys; }, '') || safe(function () { return $('#sys').value; }, '') || '';
  }
  function universeOf(sysId) {
    var cur = $('#um-universes [data-universe][aria-current="true"]');
    if (cur) return cur.getAttribute('data-universe');
    var by = window.UM_FLOOR_BY, id = sysId, n = 0;
    while (id && n++ < 24) {
      if (id === 'world') return 'finance';
      if (id === 'art' || id === 'music') return 'art';
      if (id === 'health' || String(id).indexOf('sante') === 0) return 'sante';
      if (id === 'sports' || id === 'nhl' || id === 'football' || String(id).indexOf('fb-') === 0) return 'sport';
      if (id === 'travel-us' || String(id).indexOf('travel') === 0) return 'travel';
      var f = by && by[id];
      if (!f || !f.parent) break;
      id = f.parent;
    }
    return '';
  }
  function appHas(c) { var a = $('.app'); return !!(a && a.classList.contains(c)); }
  function UM_SNAPSHOT() {
    var sys = currentSys();
    var agg = safe(function () { return window.__umAggregates(); }, null);
    var picks = safe(function () { return window.__umPickList(); }, []) || [];
    var obs2 = safe(function () { return window.__umObservedC2(); }, null);
    var obs3 = safe(function () { return window.__umObservedC3(); }, null);
    var card = safe(function () { return window.__umCardinal.state(); }, null);
    var mines = safe(function () { return JSON.parse(localStorage.getItem('um.myClass2.v1') || '[]'); }, []);
    var sysSel = $('#sys');
    var controls = {};
    ['um-vue', 'play', 'tgL', 'tgR', 'ghost', 'mFourier', 'mFree', 'um-bar-x', 'um-sel-x', 'um-cardinal-btn', 'um-mine-new', 'copyState', 'hub-center', 'resetCut', 'gClose', 'volMinus', 'volPlus']
      .forEach(function (id) { var el = document.getElementById(id); controls[id] = el ? { present: true, visible: visible(el), pressed: el.getAttribute('aria-pressed') } : { present: false }; });
    var fam = card && card.families ? (Array.isArray(card.families) ? card.families.length : Object.keys(card.families).length) : 0;
    return {
      ts: new Date().toISOString(),
      build: safe(function () { return document.querySelector('meta[name="um-build"]').content; }, ''),
      level: obs3 != null ? 'class3' : (obs2 != null ? 'class2' : (picks.length ? (picks[0].kind === 2 ? 'class2' : 'class1') : 'system')),
      universe: universeOf(sys),
      system: sys,
      systemName: agg ? agg.c4 : (sysSel && sysSel.selectedOptions[0] ? sysSel.selectedOptions[0].textContent : ''),
      hash: location.hash,
      selection: picks.map(function (p) { return { kind: p.kind, idx: p.idx, name: p.name }; }),
      observedC2: obs2 == null ? null : { idx: obs2, label: safe(function () { var l = window.__umC2Label(obs2); return l && (l.card || l.name); }, null) },
      observedC3: obs3 == null ? null : { z: obs3, name: agg && agg.c3 ? agg.c3[obs3] : null },
      cardinal: card ? { active: !!card.active, menuOpen: !!card.menuOpen, mode: card.mode, scope: card.scope, families: fam } : null,
      creations: Array.isArray(mines) ? mines.map(function (m) { return { id: m.id, name: m.name }; }) : [],
      panels: {
        attributes: !appHas('noL'),
        fiche: !appHas('noR'),
        gaussian: appHas('gOpen'),
        fullView: document.body.classList.contains('um-vue') || safe(function () { return !!window.__umVue.on(); }, false),
        topBarHidden: document.body.classList.contains('um-bar-off'),
        selectionLayerHidden: document.body.classList.contains('um-v84-nosel')
      },
      transport: {
        playLabel: safe(function () { var p = $('#play'); return p ? p.textContent.trim() : null; }, null),
        prog: safe(function () { var s = $('#scrub'); return s ? +s.value : null; }, null),
        volume: safe(function () { return window.__umVol || null; }, null)
      },
      counts: agg ? { c1: agg.c1, c2: (agg.c2 || []).length, c3: (agg.c3 || []).length } : null,
      controls: controls,
      relay: relayOnline ? 'online' : 'offline',
      bridget: { state: state, listening: listening }
    };
  }
  window.UM_SNAPSHOT = UM_SNAPSHOT;

  function diffSnap(a, b) {
    var d = {};
    ['universe', 'system', 'hash', 'level'].forEach(function (k) { if (a[k] !== b[k]) d[k] = { before: a[k], after: b[k] }; });
    if (JSON.stringify(a.selection) !== JSON.stringify(b.selection)) d.selection = { before: a.selection.map(function (p) { return p.name; }), after: b.selection.map(function (p) { return p.name; }) };
    if (JSON.stringify(a.observedC2) !== JSON.stringify(b.observedC2)) d.observedC2 = { before: a.observedC2, after: b.observedC2 };
    if (JSON.stringify(a.observedC3) !== JSON.stringify(b.observedC3)) d.observedC3 = { before: a.observedC3, after: b.observedC3 };
    if (JSON.stringify(a.cardinal) !== JSON.stringify(b.cardinal)) d.cardinal = { before: a.cardinal, after: b.cardinal };
    if (JSON.stringify(a.creations) !== JSON.stringify(b.creations)) d.creations = { before: a.creations.length, after: b.creations.length };
    Object.keys(a.panels).forEach(function (k) { if (a.panels[k] !== b.panels[k]) { d.panels = d.panels || {}; d.panels[k] = { before: a.panels[k], after: b.panels[k] }; } });
    /* la lecture avance d'elle-même : on compare lecture/pause et volume, pas la progression qui défile */
    var ta = { play: a.transport.playLabel, volume: a.transport.volume }, tb = { play: b.transport.playLabel, volume: b.transport.volume };
    if (JSON.stringify(ta) !== JSON.stringify(tb)) d.transport = { before: ta, after: tb };
    return d;
  }

  /* ---------------------------------------------------------------- règle 5 : niveaux + pile réversible */
  var LEVELS = ['universe', 'system', 'class3', 'class2', 'class1', 'attribute', 'view'];
  var HIST = [];
  function captureRestore() {
    var s = $('#sys');
    return {
      hash: location.hash,
      sys: s ? s.value : currentSys(),
      picks: (safe(function () { return window.__umPickList(); }, []) || []).map(function (p) { return { kind: p.kind, idx: p.idx }; }),
      obsC2: safe(function () { return window.__umObservedC2(); }, null),
      obsC3: safe(function () { return window.__umObservedC3(); }, null),
      mines: safe(function () { return localStorage.getItem('um.myClass2.v1'); }, null),
      cardinalActive: safe(function () { return !!window.__umCardinal.state().active; }, false),
      prog: safe(function () { var sc = $('#scrub'); return sc ? +sc.value / 1000 : null; }, null),
      vol: safe(function () { var v = $('#vol'); return v ? v.value : null; }, null),
      classes: {
        vue: document.body.classList.contains('um-vue'),
        barOff: document.body.classList.contains('um-bar-off'),
        nosel: document.body.classList.contains('um-v84-nosel'),
        noL: appHas('noL'), noR: appHas('noR'), gOpen: appHas('gOpen')
      }
    };
  }
  function pushHistory(label, level) {
    HIST.push({ label: label, level: level || 'view', ts: Date.now(), restore: captureRestore() });
    if (HIST.length > 60) HIST.shift();
  }
  async function applyRestore(r) {
    if (r.mines != null && safe(function () { return localStorage.getItem('um.myClass2.v1'); }, null) !== r.mines) {
      /* restaure les créations sans passer par le bouton de retrait (qui ouvre un confirm du moteur) */
      try { localStorage.setItem('um.myClass2.v1', r.mines); } catch (e) {}
      if (window.__umRemanifest) safe(function () { window.__umRemanifest(); });
      await wait(500);
    }
    var s = $('#sys');
    if (r.hash !== location.hash) { location.hash = r.hash; await wait(700); }
    if (s && r.sys && s.value !== r.sys) { await pointType(s, r.sys); await wait(600); }
    if (!r.cardinalActive && safe(function () { return !!window.__umCardinal.state().active; }, false)) { safe(function () { window.__umCardinal.dismiss(); }); await wait(300); }
    var now = (safe(function () { return window.__umPickList(); }, []) || []).map(function (p) { return { kind: p.kind, idx: p.idx }; });
    if (now.length && window.__umSetMany) safe(function () { window.__umSetMany(now, false); });
    if (r.picks.length && window.__umSetMany) safe(function () { window.__umSetMany(r.picks, true); });
    if (window.__umObserveC2) safe(function () { window.__umObserveC2(r.obsC2 == null ? -1 : r.obsC2); });
    if (window.__umObserveC3 && r.obsC3 != null) safe(function () { window.__umObserveC3(r.obsC3); });
    var c = r.classes;
    if (window.__umVue) {
      var on = safe(function () { return !!window.__umVue.on(); }, document.body.classList.contains('um-vue'));
      if (on !== c.vue) safe(function () { c.vue ? window.__umVue.enter() : window.__umVue.leave(); });
    }
    var bx = $('#um-bar-x');
    if (bx && document.body.classList.contains('um-bar-off') !== c.barOff) bx.click();
    var sx = $('#um-sel-x');
    if (sx && document.body.classList.contains('um-v84-nosel') !== c.nosel) sx.click();
    var tl = $('#tgL'); if (tl && appHas('noL') !== c.noL) tl.click();
    var tr = $('#tgR'); if (tr && appHas('noR') !== c.noR) tr.click();
    if (appHas('gOpen') !== c.gOpen) {
      if (!c.gOpen) { var gc = $('#gClose'); if (gc) gc.click(); else { var ap = $('.app'); if (ap) ap.classList.remove('gOpen'); } }
      else { var tile = $$('#rack .tile').filter(visible)[0] || $('#rack .tile'); if (tile) tile.click(); }
    }
    if (r.prog != null && window.__umSetProg) safe(function () { window.__umSetProg(r.prog); });
    if (r.vol != null) { var v = $('#vol'); if (v && v.value !== r.vol) { v.value = r.vol; v.dispatchEvent(new Event('input', { bubbles: true })); v.dispatchEvent(new Event('change', { bubbles: true })); } }
    await wait(250);
  }

  /* ---------------------------------------------------------------- recherche d'objets par nom */
  function aggregates() { return safe(function () { return window.__umAggregates(); }, null) || { c1Items: [], c2: [], c3: [] }; }
  function findObject(name, kindWanted) {
    var q = norm(name);
    if (!q) return null;
    var agg = aggregates(), cands = [];
    if (kindWanted !== 1) (agg.c2 || []).forEach(function (c) { cands.push({ kind: 2, idx: c.idx, name: c.name }); });
    if (kindWanted !== 2) (agg.c1Items || []).forEach(function (c) { cands.push({ kind: 1, idx: c.idx, name: c.name }); });
    var exact = cands.filter(function (c) { return norm(c.name) === q; });
    if (exact.length) return { best: exact[0], ties: exact.length };
    var starts = cands.filter(function (c) { return norm(c.name).indexOf(q) === 0; });
    if (starts.length) return { best: starts[0], ties: starts.length };
    if (q.length < 3) return null; /* un fragment trop court ne désigne rien de sûr */
    var incl = cands.filter(function (c) { var n = norm(c.name); return n.indexOf(q) >= 0 || (n.length > 2 && q.indexOf(n) >= 0); });
    if (incl.length) return { best: incl[0], ties: incl.length };
    return null;
  }
  function findSystem(name) {
    var q = norm(name);
    if (!q) return null;
    var opts = $$('#sys option').map(function (o) { return { id: o.value, name: o.textContent.trim() }; });
    var hit = opts.filter(function (o) { return norm(o.id) === q || norm(o.name) === q; })[0]
      || opts.filter(function (o) { return norm(o.name).indexOf(q) >= 0 || norm(o.id).indexOf(q) >= 0; })[0];
    if (hit) return hit;
    var r = safe(function () { return window.UM_RESOLVE(q); }, '');
    if (r) return { id: r, name: r };
    return null;
  }
  function refElement(ref) {
    if (!ref) return null;
    var sel = ref.kind === 2 ? '[data-c2="' + ref.idx + '"]' : '[data-c1="' + ref.idx + '"]';
    return $$(sel).filter(visible)[0] || null;
  }
  function c3Index(word) {
    var w = norm(word).replace(/^(la |le |l |classe 3 |objet de controle |controle )+/, '');
    var syms = aggregates().c3 || [];
    for (var i = 0; i < syms.length; i++) if (norm(syms[i]) === w) return i;
    var map = { omega: 0, tete: 0, head: 0, 'phi moins': 1, 'lambda moins': 1, sigma: 2, ventre: 2, belly: 2, 'phi plus': 3, 'lambda plus': 3, alpha: 4, queue: 4, tail: 4 };
    var keys = Object.keys(map);
    for (var k = 0; k < keys.length; k++) if (w.indexOf(keys[k]) >= 0) return map[keys[k]];
    return null;
  }

  /* ---------------------------------------------------------------- règle 2 : opérations sur les hooks réels */
  var missing = [];
  async function doUniverse(key) {
    var b = $('#um-universes button[data-universe="' + key + '"]');
    if (!b) return { ok: false, say: T('Je ne trouve pas cet univers dans la barre.', 'I cannot find that universe in the bar.') };
    await pointClick(b);
    await wait(700);
    return { ok: true };
  }
  function resolveRef(c, kindWanted) {
    if (c.ref) return { ref: c.ref, ties: 1 };
    if (c.kind != null && c.idx != null && !(c.target || c.name)) return { ref: { kind: +c.kind, idx: +c.idx }, ties: 1 };
    var f = findObject(c.target || c.name || '', kindWanted != null ? kindWanted : c.kind);
    return f ? { ref: f.best, ties: f.ties } : null;
  }

  var OPS = {
    snapshot: { level: 'view', readonly: true, run: async function () { return { ok: true }; } },
    describe: { level: 'view', readonly: true, run: async function () { return { ok: true }; } },

    universe: { level: 'universe', run: async function (c) {
      var k = norm(c.target || c.name || '');
      var alias = { finance: 'finance', art: 'art', sante: 'sante', health: 'sante', sport: 'sport', sports: 'sport', voyage: 'travel', travel: 'travel' };
      if (!alias[k]) return { ok: false, say: T('Quel univers : Finance, Art, Santé, Sport ou Voyage ?', 'Which universe: Finance, Art, Health, Sport or Travel?') };
      return doUniverse(alias[k]);
    } },
    system: { level: 'system', run: async function (c) {
      var s = $('#sys');
      if (!s) return { ok: false, missing: 'select#sys' };
      var hit = c.id ? { id: c.id } : findSystem(c.target || c.name || '');
      if (!hit) return { ok: false, say: T('Je ne trouve pas ce système dans la liste des Classe 4.', 'I cannot find that system in the Class 4 list.') };
      await pointType(s, hit.id);
      await wait(800);
      return { ok: true };
    } },
    ascend: { level: 'system', run: async function () {
      var hc = $('#hub-center');
      if (hc && visible(hc)) await pointClick(hc);
      else if (typeof window.__umClimb === 'function') { await glideTo($('#stage') || document.body); ripple(); window.__umClimb(); }
      else if (typeof window.__umAct === 'function') window.__umAct({ action: 'fold' });
      else return { ok: false, missing: '__umClimb / #hub-center' };
      await wait(700);
      return { ok: true };
    } },
    descend: { level: 'class2', run: async function (c) {
      if (typeof window.__umAct !== 'function') return { ok: false, missing: '__umAct' };
      var rr = resolveRef(c);
      if (!rr) return { ok: false, say: T('Dans quel objet dois-je descendre ? Je ne le trouve pas ici.', 'Which object should I descend into? I cannot find it here.') };
      var el = refElement(rr.ref); if (el) await glideTo(el);
      ripple();
      var out = window.__umAct({ clicks: 2, kind: rr.ref.kind, idx: rr.ref.idx });
      await wait(800);
      return { ok: true, engine: out };
    } },
    select: { level: 'class1', run: async function (c) {
      if (typeof window.__umSelect !== 'function') return { ok: false, missing: '__umSelect' };
      var rr = resolveRef(c);
      if (!rr) return { ok: false, say: T('Je ne trouve pas cet objet dans ce système.', 'I cannot find that object in this system.') };
      var el = refElement(rr.ref); if (el) await glideTo(el);
      ripple();
      window.__umSelect({ kind: rr.ref.kind, idx: rr.ref.idx });
      await wait(300);
      return { ok: true, ambiguity: rr.ties > 1 ? rr.ties : 0 };
    } },
    toggle: { level: 'class1', run: async function (c) {
      if (typeof window.__umTogglePick !== 'function') return { ok: false, missing: '__umTogglePick' };
      var rr = resolveRef(c);
      if (!rr) return { ok: false, say: T('Je ne trouve pas cet objet à ajouter ou retirer.', 'I cannot find that object to add or remove.') };
      var el = refElement(rr.ref); if (el) await glideTo(el);
      ripple();
      window.__umTogglePick({ kind: rr.ref.kind, idx: rr.ref.idx });
      await wait(300);
      return { ok: true, ambiguity: rr.ties > 1 ? rr.ties : 0 };
    } },
    multiselect: { level: 'class2', run: async function (c) {
      if (typeof window.__umSetMany !== 'function' && typeof window.__umAct !== 'function') return { ok: false, missing: '__umSetMany' };
      var names = c.targets || c.names || (c.target ? [c.target] : []);
      var refs = [], lost = [];
      names.forEach(function (n) { var f = typeof n === 'object' ? { best: n } : findObject(n, c.kind); if (f) refs.push(f.best); else lost.push(n); });
      if (!refs.length) return { ok: false, say: T('Je ne trouve aucun de ces objets.', 'I cannot find any of those objects.') };
      for (var i = 0; i < refs.length; i++) {
        var el = refElement(refs[i]); if (el) await glideTo(el);
        ripple();
        /* règle archipotente v21.84 : un clic sur une Classe 2 la met en évidence ; plusieurs critères se combinent par intersection */
        if (refs[i].kind === 2 && typeof window.__umAct === 'function') window.__umAct({ clicks: 1, kind: 2, idx: refs[i].idx, toggle: true });
        else if (window.__umSetPick) window.__umSetPick({ kind: refs[i].kind, idx: refs[i].idx }, true);
        await wait(250);
      }
      return { ok: lost.length === 0, lost: lost, say: lost.length ? T('Introuvables : ', 'Not found: ') + lost.join(', ') + '.' : null };
    } },
    clearSelection: { level: 'class1', run: async function () {
      var now = (safe(function () { return window.__umPickList(); }, []) || []).map(function (p) { return { kind: p.kind, idx: p.idx }; });
      if (now.length && window.__umSetMany) window.__umSetMany(now, false);
      await wait(200);
      return { ok: true };
    } },
    observeC2: { level: 'class2', run: async function (c) {
      if (typeof window.__umObserveC2 !== 'function') return { ok: false, missing: '__umObserveC2' };
      var idx = c.idx;
      if (idx == null && (c.target || c.name)) { var f = findObject(c.target || c.name, 2); if (f) idx = f.best.idx; }
      if (idx == null) { var p = (safe(function () { return window.__umPickList(); }, []) || []).filter(function (x) { return x.kind === 2; })[0]; if (p) idx = p.idx; }
      if (idx == null) return { ok: false, say: T('Quelle Classe 2 dois-je observer ?', 'Which Class 2 should I observe?') };
      var el = refElement({ kind: 2, idx: idx }); if (el) await glideTo(el);
      ripple();
      window.__umObserveC2(+idx);
      if (window.__umSelect) safe(function () { window.__umSelect({ kind: 2, idx: +idx }); });
      await wait(400);
      return { ok: true };
    } },
    observeC3: { level: 'class3', run: async function (c) {
      if (typeof window.__umObserveC3 !== 'function') return { ok: false, missing: '__umObserveC3' };
      var z = c.z != null ? +c.z : (c.idx != null ? +c.idx : c3Index(c.target || c.name || ''));
      if (z == null || !(z >= 0 && z <= 4)) return { ok: false, say: T('Quel objet de contrôle : Oméga, Sigma, Alpha… ?', 'Which control object: Omega, Sigma, Alpha…?') };
      window.__umObserveC3(z);
      await wait(400);
      return { ok: true };
    } },
    fullView: { level: 'view', run: async function (c) {
      var b = $('#um-vue');
      if (window.__umVue) {
        if (b) await glideTo(b);
        ripple();
        if (c.on === true) window.__umVue.enter(); else if (c.on === false) window.__umVue.leave(); else window.__umVue.toggle();
      } else if (b) await pointClick(b);
      else return { ok: false, missing: '#um-vue / __umVue' };
      await wait(400);
      return { ok: true };
    } },
    panel: { level: 'view', run: async function (c) {
      var which = norm(c.target || c.panel || '');
      if (/gauss/.test(which)) {
        var open = appHas('gOpen');
        if (c.on === false || (open && c.on == null)) { var gc = $('#gClose'); if (gc && visible(gc)) await pointClick(gc); else { var ap = $('.app'); if (ap) ap.classList.remove('gOpen'); } }
        else if (!open) {
          var tile = $$('#rack .tile').filter(visible)[0];
          if (!tile && appHas('noL') && $('#tgL')) { await pointClick($('#tgL')); await wait(350); tile = $$('#rack .tile').filter(visible)[0]; }
          if (tile) await pointClick(tile); else return { ok: false, missing: '#rack .tile' };
        }
        return { ok: true };
      }
      var id = /attrib/.test(which) ? 'tgL' : (/fiche|diagnos|droite|right/.test(which) ? 'tgR' : null);
      if (!id) return { ok: false, say: T('Quel panneau : attributs, fiche ou fenêtre gaussienne ?', 'Which panel: attributes, fiche or Gaussian window?') };
      var b = document.getElementById(id);
      if (!b) return { ok: false, missing: '#' + id };
      var shown = id === 'tgL' ? !appHas('noL') : !appHas('noR');
      if (c.on == null || !!c.on !== shown) await pointClick(b); else await glideTo(b);
      return { ok: true };
    } },
    play: { level: 'view', run: async function () {
      var b = $('#play');
      if (!b) return { ok: false, missing: '#play' };
      await pointClick(b);
      return { ok: true };
    } },
    progress: { level: 'view', run: async function (c) {
      if (typeof window.__umSetProg !== 'function') return { ok: false, missing: '__umSetProg' };
      var v = +c.value; var p = Math.max(0, Math.min(1, v > 1 ? v / 100 : v));
      var sc = $('#scrub'); if (sc) await glideTo(sc);
      window.__umSetProg(p);
      await wait(200);
      return { ok: true };
    } },
    volume: { level: 'attribute', run: async function (c) {
      if (c.value != null) { var vn = $('#volNum') || $('#vol'); if (!vn) return { ok: false, missing: '#volNum' }; await pointType(vn, c.value); return { ok: true }; }
      var b = c.dir === 'down' ? $('#volMinus') : $('#volPlus');
      if (!b) return { ok: false, missing: '#volPlus / #volMinus' };
      var n = Math.max(1, Math.min(10, +c.steps || 1));
      for (var i = 0; i < n; i++) await pointClick(b);
      return { ok: true };
    } },
    threshold: { level: 'attribute', run: async function (c) {
      if (c.value != null) return { ok: false, missing: T('réglage chiffré des bornes gaussiennes (bornes déplaçables seulement au pointeur)', 'numeric Gaussian bound setting (bounds movable by pointer only)') };
      var r = $('#resetCut');
      if (!r) return { ok: false, missing: '#resetCut' };
      if (!appHas('gOpen')) {
        var tile = $$('#rack .tile').filter(visible)[0];
        if (!tile && appHas('noL') && $('#tgL')) { await pointClick($('#tgL')); await wait(350); tile = $$('#rack .tile').filter(visible)[0]; }
        if (tile) await pointClick(tile);
      }
      await pointClick(r);
      return { ok: true };
    } },
    attribute: { level: 'attribute', run: async function (c) {
      var q = norm(c.target || c.name || '');
      var tiles = $$('#rack .tile');
      var t = tiles.filter(function (x) { return norm(x.textContent) === q; })[0] || tiles.filter(function (x) { return q && norm(x.textContent).indexOf(q) >= 0; })[0];
      if (!t && c.idx != null) t = tiles[+c.idx];
      if (!t) return { ok: false, say: T('Je ne trouve pas cet attribut.', 'I cannot find that attribute.') };
      await pointClick(t);
      await wait(300);
      return { ok: true };
    } },
    cardinal: { level: 'class2', run: async function (c) {
      var C = window.__umCardinal;
      if (!C) return { ok: false, missing: '__umCardinal' };
      var a = norm(c.do || 'menu');
      var b = $('#um-cardinal-btn');
      if (b && visible(b)) await glideTo(b);
      ripple();
      /* sollicitation seulement : convoqué uniquement sur demande vocale explicite ; la pondération entre les deux cardinaux reste à Éric */
      if (/dismiss/.test(a)) C.dismiss();
      else if (/menu/.test(a)) C.openMenu();
      else C.summon(c.selectedIds ? { selectedIds: c.selectedIds } : undefined);
      await wait(600);
      return { ok: true };
    } },
    create: { level: 'class2', run: async function (c) {
      var nb = $('#um-mine-new');
      if (!nb) return { ok: false, missing: '#um-mine-new' };
      if (!visible($('#um-mine-go'))) await pointClick(nb);
      await wait(300);
      var add = $('#um-mine-add');
      if (add) await pointClick(add);
      var nm = $('#um-mine-name');
      if (nm && (c.name || c.target)) await pointType(nm, c.name || c.target);
      await wait(150);
      var go = $('#um-mine-go');
      if (!go) return { ok: false, missing: '#um-mine-go' };
      if (go.disabled) {
        var cancel = $('#um-mine-cancel'); if (cancel) cancel.click();
        return { ok: false, say: T('Pour créer, il faut d’abord une sélection : nomme des objets, puis dis « crée ».', 'To create, a selection is needed first: name objects, then say "create".') };
      }
      await pointClick(go);
      await wait(900);
      return { ok: true };
    } },
    topBar: { level: 'view', run: async function (c) {
      var b = $('#um-bar-x');
      if (!b) return { ok: false, missing: '#um-bar-x' };
      var off = document.body.classList.contains('um-bar-off');
      if (c.on == null || (c.on === true && off) || (c.on === false && !off)) await pointClick(b); else await glideTo(b);
      await wait(250);
      return { ok: true };
    } },
    selectionLayer: { level: 'view', run: async function (c) {
      var b = $('#um-sel-x');
      if (!b) return { ok: false, missing: '#um-sel-x' };
      var hid = document.body.classList.contains('um-v84-nosel');
      if (c.on == null || (c.on === true && hid) || (c.on === false && !hid)) await pointClick(b); else await glideTo(b);
      await wait(250);
      return { ok: true };
    } },
    export: { level: 'view', readonly: true, run: async function () {
      var b = $('#copyState');
      if (!b) return { ok: false, missing: '#copyState' };
      await pointClick(b);
      return { ok: true };
    } },
    undo: { level: 'view', readonly: true, run: async function () { return undo(); } }
  };

  function describeSnap(s) {
    var parts = [];
    parts.push(T('Univers ', 'Universe ') + (s.universe || '—') + T(', système ', ', system ') + (s.systemName || s.system || '—'));
    if (s.selection.length) parts.push(T('sélection : ', 'selection: ') + s.selection.map(function (p) { return p.name; }).join(', '));
    if (s.observedC2) parts.push(T('Classe 2 observée : ', 'observed Class 2: ') + (s.observedC2.label || s.observedC2.idx));
    if (s.observedC3) parts.push(T('Classe 3 observée : ', 'observed Class 3: ') + (s.observedC3.name || s.observedC3.z));
    if (s.cardinal && s.cardinal.active) parts.push(T('cardinaux convoqués', 'cardinals summoned'));
    return parts.join('. ') + '.';
  }
  function narrateDiff(d, res) {
    if (res && res.missing) return T('Cette fonction n’existe pas encore dans le moteur : ', 'This function does not exist in the engine yet: ') + res.missing + T('. Elle est à bâtir.', ' It has to be built.');
    if (res && res.ok === false && res.say) return res.say;
    var bits = [];
    if (d.universe) bits.push(T('univers ', 'universe ') + d.universe.after);
    if (d.system) bits.push(T('système ', 'system ') + d.system.after);
    if (d.selection) bits.push(d.selection.after.length ? T('sélection : ', 'selection: ') + d.selection.after.join(', ') : T('sélection vidée', 'selection cleared'));
    if (d.observedC2) bits.push(d.observedC2.after ? T('Classe 2 observée : ', 'observed Class 2: ') + (d.observedC2.after.label || d.observedC2.after.idx) : T('plus de Classe 2 observée', 'no Class 2 observed'));
    if (d.observedC3) bits.push(d.observedC3.after ? T('objet de contrôle observé : ', 'observed control object: ') + (d.observedC3.after.name || d.observedC3.after.z) : T('plus d’objet de contrôle observé', 'no control object observed'));
    if (d.cardinal && d.cardinal.before && d.cardinal.after && (d.cardinal.before.active !== d.cardinal.after.active || d.cardinal.before.menuOpen !== d.cardinal.after.menuOpen || d.cardinal.before.families !== d.cardinal.after.families)) bits.push(d.cardinal.after && d.cardinal.after.active ? T('cardinaux affichés', 'cardinals shown') : (d.cardinal.after && d.cardinal.after.menuOpen ? T('choix des analyses ouvert', 'analysis choice open') : T('cardinaux relâchés', 'cardinals released')));
    if (d.creations) bits.push(T('créations : ', 'creations: ') + d.creations.after);
    if (d.panels) Object.keys(d.panels).forEach(function (k) {
      var v = d.panels[k].after;
      var names = { attributes: T('panneau des attributs', 'attributes panel'), fiche: 'fiche', gaussian: T('fenêtre gaussienne', 'Gaussian window'), fullView: T('vue pleine', 'full view') };
      if (k === 'topBarHidden') bits.push(v ? T('barre du haut masquée', 'top bar hidden') : T('barre du haut visible', 'top bar visible'));
      else if (k === 'selectionLayerHidden') bits.push(v ? T('couche de sélection masquée', 'selection layer hidden') : T('couche de sélection visible', 'selection layer visible'));
      else bits.push(names[k] + (v ? T(' ouvert', ' open') : T(' fermé', ' closed')));
    });
    if (d.transport) {
      if (d.transport.before.play !== d.transport.after.play) bits.push(T('lecture : ', 'playback: ') + d.transport.after.play);
      if (JSON.stringify(d.transport.before.volume) !== JSON.stringify(d.transport.after.volume)) bits.push(T('volume ajusté', 'volume adjusted'));
    }
    if (res && res.say) bits.push(res.say);
    if (!bits.length) return T('C’est fait, sans changement visible de l’état.', 'Done, with no visible change of state.');
    return T('Voilà : ', 'Here: ') + bits.join(' ; ') + '.';
  }

  async function undo() {
    var h = HIST.pop();
    if (!h) return { ok: false, say: T('Rien à annuler.', 'Nothing to undo.') };
    await applyRestore(h.restore);
    return { ok: true, undone: h.label };
  }

  async function UM_OPERATE(cmd) {
    if (typeof cmd === 'string') cmd = parseUtterance(cmd) || { op: 'unknown', raw: cmd };
    cmd = cmd || {};
    var op = cmd.op || '';
    if (!op && cmd.action && OPS[cmd.action]) op = cmd.action;
    var t0 = performance.now();
    var before = UM_SNAPSHOT();
    var def = OPS[op];
    var res;
    var prevState = state;
    setState('acting');
    if (!def) {
      res = { ok: false, missing: cmd.missing || (T('commande « ', 'command "') + (cmd.raw || op || '?') + ' »') };
    } else {
      var pushed = false;
      if (!def.readonly) { pushHistory(op, def.level); pushed = true; }
      try { res = await def.run(cmd); } catch (e) { res = { ok: false, say: T('Le geste a échoué : ', 'The gesture failed: ') + ((e && e.message) || e) }; }
      if (pushed && res && res.ok === false && HIST.length && HIST[HIST.length - 1].label === op) HIST.pop();
    }
    res = res || { ok: true };
    await wait(120);
    var after = UM_SNAPSHOT();
    var d = diffSnap(before, after);
    var say;
    if (op === 'describe' || op === 'snapshot') say = describeSnap(after);
    else if (op === 'undo' && res.ok) say = T('Je reviens à l’état précédent. ', 'Back to the previous state. ') + describeSnap(after);
    else if (op === 'undo') say = res.say;
    else say = narrateDiff(d, res);
    if (res.missing) missing.push(res.missing);
    if (cmd.silent !== true) await narrate(say);
    setState(listening ? 'listening' : (prevState === 'speaking' ? 'ready' : 'ready'));
    hideCursorLater();
    return {
      ok: res.ok !== false,
      op: op,
      level: def ? def.level : null,
      missing: res.missing || null,
      ambiguity: res.ambiguity || 0,
      changed: Object.keys(d).length > 0,
      say: say,
      before: before,
      after: after,
      diff: d,
      latency_ms: Math.round(performance.now() - t0)
    };
  }
  UM_OPERATE.undo = function () { return UM_OPERATE({ op: 'undo' }); };
  UM_OPERATE.history = function () { return HIST.map(function (h) { return { label: h.label, level: h.level, ts: h.ts }; }); };
  UM_OPERATE.levels = LEVELS.slice();
  UM_OPERATE.ops = Object.keys(OPS);
  UM_OPERATE.missing = function () { return missing.slice(); };
  UM_OPERATE.parse = function (u) { return parseUtterance(u); };
  UM_OPERATE.version = '22.06';
  window.UM_OPERATE = UM_OPERATE;

  /* ---------------------------------------------------------------- compréhension vocale (fr / en) */
  function parseUtterance(raw) {
    var q = norm(raw).replace(/^(bridget|brigitte) /, '');
    if (!q) return null;
    var m;
    if (/^(annule|annuler|reviens|retour en arriere|defais|undo|go back|revert)\b/.test(q)) return { op: 'undo' };
    if (/(que vois|qu est ce que je vois|decris|what do i see|describe|ou suis je|where am i|etat actuel)/.test(q)) return { op: 'describe' };
    if (/(exporte|copier l etat|copie l etat|export|copy state)/.test(q)) return { op: 'export' };
    if (/(vue pleine|plein ecran|full view|fullscreen)/.test(q)) return { op: 'fullView', on: /(quitte|ferme|sors|exit|leave|close)/.test(q) ? false : (/(ouvre|entre|passe en|enter|open)/.test(q) ? true : null) };
    if (/(barre du haut|top bar)/.test(q)) return { op: 'topBar', on: /(montre|affiche|ramene|show)/.test(q) ? true : (/(masque|cache|hide)/.test(q) ? false : null) };
    if (/(couche de selection|selection layer)/.test(q)) return { op: 'selectionLayer', on: /(montre|affiche|ramene|show)/.test(q) ? true : (/(ferme|masque|cache|hide|close)/.test(q) ? false : null) };
    if (/(cardin)/.test(q)) {
      if (/(relache|retire|ferme|dismiss|release|close)/.test(q)) return { op: 'cardinal', do: 'dismiss' };
      if (/(analys|menu|choix|choose)/.test(q)) return { op: 'cardinal', do: 'menu' };
      return { op: 'cardinal', do: 'summon' };
    }
    if (/^(cree|creer|create)\b/.test(q) || /(nouvelle creation|new creation)/.test(q)) {
      m = q.match(/(?:nommee?|appelee?|named|called)\s+(.+)$/);
      return { op: 'create', name: m ? m[1] : null };
    }
    if (/gauss/.test(q)) return { op: 'panel', target: 'gauss', on: /(ferme|replie|close)/.test(q) ? false : (/(ouvre|montre|open|show)/.test(q) ? true : null) };
    if (/(retablis|reset|reinitialise).*(borne|seuil|bound|threshold)/.test(q)) return { op: 'threshold', reset: true };
    m = q.match(/(?:seuil|threshold|borne)\s*(?:a|to|de)?\s*(\d+)/);
    if (m) return { op: 'threshold', value: +m[1] };
    m = q.match(/(?:ouvre|montre|affiche|choisis|open|show|pick)\s+(?:l |la |le )?attribut\s+(.+)$/);
    if (m) return { op: 'attribute', target: m[1] };
    if (/attribut/.test(q) && /(panneau|ouvre|ferme|montre|masque|open|close|show|hide)/.test(q)) return { op: 'panel', target: 'attributs', on: /(ferme|masque|cache|close|hide)/.test(q) ? false : (/(ouvre|montre|affiche|open|show)/.test(q) ? true : null) };
    if (/(fiche|diagnostic)/.test(q) && /(panneau|ouvre|ferme|montre|masque|open|close|show|hide)/.test(q)) return { op: 'panel', target: 'fiche', on: /(ferme|masque|cache|close|hide)/.test(q) ? false : (/(ouvre|montre|affiche|open|show)/.test(q) ? true : null) };
    if (/^(lecture|joue|play|demarre|pause|arrete|stop)\b/.test(q)) return { op: 'play' };
    m = q.match(/volume\s*(?:a|to|de)?\s*(\d+(?:[.,]\d+)?)/);
    if (m) return { op: 'volume', value: m[1].replace(',', '.') };
    if (/volume|grossis|retrecis/.test(q)) return { op: 'volume', dir: /(baisse|diminue|moins|retrecis|down|less|lower|decrease)/.test(q) ? 'down' : 'up' };
    m = q.match(/(?:transition|progression|scrub)\s*(?:a|to)?\s*(\d+)\s*%?/);
    if (m) return { op: 'progress', value: +m[1] };
    if (/(remonte|monte d un|monte au niveau|niveau parent|go up|ascend)/.test(q)) return { op: 'ascend' };
    m = q.match(/^(?:descends?|plonge|entre dans|dive into|descend into|go into)\s+(?:dans\s+)?(?:la |le |l )?(?:classe 2 |classe 1 )?(.+)$/);
    if (m) return { op: 'descend', target: m[1] };
    m = q.match(/univers(?:e)?\s+(?:de\s+|la\s+|le\s+)?([a-z]+)/) || q.match(/^(?:va|passe|ouvre|montre|go|open|switch)\s+(?:a |dans |to |vers )?(?:l |la |le |dans l |dans la )?([a-z]+)$/);
    if (m && /^(finance|art|sante|health|sport|sports|voyage|travel)$/.test(m[1])) return { op: 'universe', target: m[1] };
    if (/^(finance|art|sante|sport|voyage|travel)$/.test(q)) return { op: 'universe', target: q };
    m = q.match(/(?:systeme|system|classe 4)\s+(.+)$/);
    if (m) return { op: 'system', target: m[1] };
    if (/^(observe|observer|inspecte|inspect)\b/.test(q) && /(classe 3|controle|omega|sigma|alpha|phi|lambda|tete|ventre|queue)/.test(q)) return { op: 'observeC3', target: q };
    m = q.match(/^(?:observe|observer|ouvre|inspecte|inspect)\s+(?:la |le )?classe 2(?:\s+(.+))?$/);
    if (m) return { op: 'observeC2', target: m[1] || null };
    if (/(vide|efface|libere|clear|release)\s+(?:la |the )?selection/.test(q)) return { op: 'clearSelection' };
    m = q.match(/^(?:ajoute|ajout|add|toggle|bascule|retire|enleve|remove)\s+(?:la |le |l )?(.+?)(?:\s+(?:a|to|de|from)\s+(?:la |the )?selection)?$/);
    if (m) return { op: 'toggle', target: m[1] };
    m = q.match(/^(?:selectionne|selectionner|select|choisis|prends|pick)\s+(?:aussi\s+)?(.+)$/);
    if (m) {
      var parts = m[1].split(/\s*(?:,| et | and )\s*/).filter(Boolean);
      if (parts.length > 1) return { op: 'multiselect', targets: parts };
      var k = null, t = parts[0] || m[1];
      if (/^classe 2 /.test(t)) { k = 2; t = t.replace(/^classe 2 /, ''); }
      if (/^classe 1 /.test(t)) { k = 1; t = t.replace(/^classe 1 /, ''); }
      return { op: 'select', target: t, kind: k };
    }
    m = q.match(/^(?:va|passe|ouvre|montre|go|open|show|switch)\s+(?:a |dans |vers |to |sur )?(?:le |la |l )?(.+)$/);
    if (m) {
      if (findSystem(m[1])) return { op: 'system', target: m[1] };
      if (findObject(m[1])) return { op: 'select', target: m[1] };
    }
    return { op: 'unknown', raw: raw };
  }

  /* ---------------------------------------------------------------- règle 3 : observation des seuils de tolérance (non-forçante) */
  var lastUtt = null;
  function readTol() { try { var a = JSON.parse(localStorage.getItem(TOL_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function recordTolerance(rec) {
    var a = readTol();
    a.push(rec);
    if (a.length > 2000) a = a.slice(a.length - 2000);
    try { localStorage.setItem(TOL_KEY, JSON.stringify(a)); } catch (e) {}
    if (relayOnline) relayPost('/tolerance', rec, 2500).catch(function () { relayOnline = false; markRelay(); });
  }
  function similarity(a, b) {
    a = norm(a); b = norm(b);
    if (!a || !b) return 0;
    if (a === b) return 1;
    var wa = a.split(' '), wb = b.split(' ');
    var common = wa.filter(function (w) { return wb.indexOf(w) >= 0; }).length;
    return common / Math.max(wa.length, wb.length);
  }

  async function handleUtterance(text) {
    var tStart = performance.now();
    var parsed = parseUtterance(text) || { op: 'unknown', raw: text };
    var retry = false, correction = false;
    if (lastUtt) {
      var sim = similarity(lastUtt.utterance, text);
      retry = sim >= 0.8;
      correction = !retry && (/^(non|no|plutot|rather|pas)\b/.test(norm(text)) || (!lastUtt.executed && sim >= 0.34));
    }
    var result = null, executed = false, answer = '';
    var kq = window.UM_KNOWLEDGE ? knowledgeTopic(text) : '';
    var kres = kq ? await answerFromKnowledge(text, kq, parsed) : null;
    if (kres) {
      executed = kres.executed;
      parsed = { op: 'knowledge', entry: kres.entry, ran: kres.ran };
    } else if (parsed.op === 'unknown') {
      var online = relayOnline || await relayHealth();
      if (online) {
        try {
          setState('acting');
          var r = await relayPost('/ask', { text: text, utterance: text, snapshot: UM_SNAPSHOT(), lang: lang(), knowledge_context: window.UM_KNOWLEDGE ? window.UM_KNOWLEDGE.contextFor(text, 3) : '' }, 120000);
          var j = await r.json();
          answer = (j && (j.reply || j.answer || j.text)) || '';
          if (j && j.command) {
            var c = j.command;
            if (typeof c === 'string') c = parseUtterance(c) || { op: 'unknown', raw: c };
            if (c && OPS[c.op]) { result = await UM_OPERATE(c); executed = result.ok; }
          }
          if (j && !answer && j.reason) {
            /* v22.14c : le relais répond mais Bridget n'a pas répondu — message clair plutôt que « pas joignable » */
            if (j.reason === 'timeout_waiting_for_bridget_window') answer = T('Le relais local répond, mais la fenêtre de Bridget sur le MSI n’a pas encore répondu. Vérifie qu’elle est ouverte.', 'The local relay is online, but Bridget’s desktop window on the MSI did not answer yet. Make sure her window is open.');
            else if (j.reason === 'mailbox_not_installed') answer = T('Le relais local répond, mais la boîte aux lettres de Bridget n’est pas installée sur cette machine.', 'The local relay is online, but Bridget’s mailbox is not installed on this machine.');
          }
          if (answer && !(result && !answer)) await narrate(answer);
        } catch (e) { relayOnline = false; markRelay(); }
      }
      if (!answer && !result) {
        answer = T('Je n’ai pas reconnu une commande du Hub dans « ' + text + ' », et Bridget locale n’est pas joignable ici. Essaie par exemple « univers Art », « sélectionne … », « vue pleine » ou « annule ».',
          'I did not recognize a Hub command in "' + text + '", and local Bridget is not reachable here. Try "universe Art", "select …", "full view" or "undo".');
        await narrate(answer);
      }
    } else {
      result = await UM_OPERATE(parsed);
      executed = result.ok;
      answer = result.say;
    }
    var rec = {
      ts: new Date().toISOString(),
      utterance: text,
      intent: parsed.op === 'unknown' ? 'open' : (parsed.op === 'knowledge' ? 'knowledge' : 'command'),
      command: parsed,
      executed: executed,
      verified_diff: result ? result.diff : null,
      latency_ms: Math.round(performance.now() - tStart),
      retry: retry,
      correction: !!correction,
      ambiguity: parsed.op === 'unknown' ? 1 : ((result && result.ambiguity) || 0)
    };
    recordTolerance(rec);
    lastUtt = rec;
    setState(listening ? 'listening' : 'ready');
    return rec;
  }
  UM_OPERATE.hear = handleUtterance;
  UM_OPERATE.say = narrate;

  /* ---------------------------------------------------------------- v22.07 : connaissance exécutable (window.UM_KNOWLEDGE) */
  var KN_TOPICS = /(cours actifs|active courts|offices?|six regles|6 regles|regles? fondamentales|\bregles?\b|fundamental rules|\brules?\b|classe 2|class 2|cardinaux|cardinal|cardinals|push pull|miroir|mirror|cartographie|operator map|que peux tu faire|what can you do|fonctions manquantes|missing functions|\bdemo\b|29 decembre|december 29|auto construction|autoconstruction|self build|auto reservation|reddition)/;
  var KN_VERB = /\b(montre|montrez|execute|applique|lance|demontre|fais|show|run|apply|demonstrate)\b/;
  var KN_EXPLAIN = /\b(c est quoi|qu est ce|quest ce|explique|expliquer|parle|raconte|rappelle|decris|liste|quels|quelles|quelle|quel|what|explain|tell|which|resume|statut|etat des)\b/;
  function knowledgeTopic(text) {
    var q = norm(text).replace(/-/g, ' ').replace(/\s+/g, ' ').replace(/^(bridget|brigitte) /, '');
    return KN_TOPICS.test(q) ? q : '';
  }
  async function answerFromKnowledge(text, q, parsed) {
    var K = window.UM_KNOWLEDGE;
    var hits = K.find(text);
    if (!hits.length) return null;
    var verb = KN_VERB.test(q);
    var explain = KN_EXPLAIN.test(q);
    var conceptual = /(regle|cours|offices|miroir|push pull|cartographie|demo|decembre|construction|reservation|reddition|que peux|manquantes|cardin|classe 2|class 2)/.test(q);
    /* une commande concrète du moteur (« observe la classe 2 Europe », « convoque les cardinaux ») garde la priorité,
       sauf demande portant sur la connaissance elle-même */
    if (parsed.op !== 'unknown' && !explain && !(verb && conceptual)) return null;
    var top = hits[0];
    if (verb) {
      var ex = await K.execute(top.id);
      return { executed: !!(ex && ex.ok && (ex.results || []).every(function (r) { return r.ok !== false; })), entry: top.id, ran: (ex && ex.results || []).length, gaps: (ex && ex.gaps) || [] };
    }
    var said = top.title + '. ' + (fr() ? top.summary_fr : (top.summary_en || top.summary_fr));
    if (top.status) said += (fr() ? ' Statut : ' : ' Status: ') + top.status + '.';
    await narrate(said);
    var gaps = (top.gaps || []).slice();
    if (gaps.length) await narrate((fr() ? 'À bâtir ou à trancher : ' : 'To build or decide: ') + gaps.join(' ; ') + '.');
    /* zéro demande de permission : si l’entrée a une vue vivante et que la demande n’était pas une commande du moteur, Bridget la montre directement */
    var results = [];
    if ((top.actions || []).length && parsed.op === 'unknown' && !explain) {
      for (var i = 0; i < top.actions.length; i++) results.push(await UM_OPERATE(top.actions[i]));
    }
    return { executed: true, entry: top.id, ran: results.length, gaps: gaps };
  }
  UM_OPERATE.tolerance = readTol;

  /* ---------------------------------------------------------------- règle 1 : écoute vocale continue (v22.08 : démarrage automatique, relance sûre, erreurs visibles) */
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null, wantListen = false;
  var restartTimer = 0, restartDelay = 120, recStartedAt = 0, lastError = '';

  function isSelfEcho(txt) {
    if (!lastSpoken) return false;
    var a = norm(txt), b = norm(lastSpoken);
    if (!a || a.length < 3) return false;
    if (b.indexOf(a) >= 0) return true;
    return similarity(a, b) >= 0.6;
  }
  function ttsBusy() { return speaking || !!(window.speechSynthesis && speechSynthesis.speaking); }

  function scheduleRestart(delay) {
    clearTimeout(restartTimer);
    if (!wantListen) return;
    restartTimer = setTimeout(function () {
      restartTimer = 0;
      if (!wantListen || listening || speaking) return; /* pas de relance pendant que Bridget parle */
      startRec();
    }, delay == null ? restartDelay : delay);
  }
  function bumpBackoff() { restartDelay = Math.min(1500, Math.round(restartDelay * 1.6)); }

  function startRec() {
    if (!wantListen || !Rec) return;
    if (localWhisper) return; /* YB-197 : Whisper local tient l’écoute */
    var r;
    try { r = new Rec(); } catch (e) { bumpBackoff(); scheduleRestart(); return; }
    rec = r;
    r.lang = lang();
    r.continuous = true;
    r.interimResults = true;
    r.maxAlternatives = 5; /* YB-196 : plusieurs hypothèses de transcription */
    r.onstart = function () {
      if (rec !== r) return;
      listening = true; recStartedAt = performance.now(); lastError = '';
      setState('listening');
    };
    r.onspeechstart = function () { if (rec === r && !ttsBusy()) showPill(T('Je t’entends…', 'I hear you…'), 2500); };
    r.onresult = function (e) {
      if (rec !== r) return;
      if (speaking) return; /* jamais d'écoute de sa propre voix */
      restartDelay = 120;
      var interim = '';
      for (var i = e.resultIndex; i < e.results.length; i++) {
        var res = e.results[i];
        var alts = [];
        for (var a = 0; a < res.length; a++) {
          var at = ((res[a] && res[a].transcript) || '').trim();
          if (at) alts.push(at);
        }
        var txt = alts.length ? alts[0] : '';
        if (!res.isFinal) { interim += (interim ? ' ' : '') + txt; continue; }
        if (ttsBusy()) continue;                       /* Bridget parle : on ignore (sa propre voix) */
        if (performance.now() - lastSpokenEnd < 600 && isSelfEcho(txt)) continue; /* écho juste après sa phrase */
        /* mot de congé : « merci », « thanks », « Bridget, merci »… → Bridget se coupe jusqu’au prochain appui sur le bouton */
        handleHeard(alts, txt); /* congé, mot d’appel obligatoire, fenêtre armée (logique inchangée, partagée avec Whisper local) */
      }
      interim = interim.trim();
      if (interim && !ttsBusy()) showPill('« ' + interim + ' »', 3000);
    };
    r.onerror = function (e) {
      if (rec !== r) return;
      var err = (e && e.error) || '';
      lastError = err;
      if (err === 'no-speech') {
        restartDelay = 120;
        /* silence normal : on ne coupe pas l’écoute, la relance se fait dans onend */
      } else if (err === 'aborted' && (pausedForSpeech || speaking || !wantListen)) {
        /* suspension voulue pendant que Bridget parle, ou arrêt demandé */
      } else if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'audio-capture') {
        wantListen = false; listening = false; clearTimeout(restartTimer);
        setState('ready');
        var fatalMsg = err === 'audio-capture'
          ? 'Microphone is unavailable. Another app or call may be using it.'
          : 'Microphone permission is blocked in the browser.';
        showPill(fatalMsg, 9000);
        speak(fatalMsg);
      } else if (err === 'network') {
        bumpBackoff();
        showPill('Browser speech recognition network error.', 6000);
        if (!speaking) speak('Browser speech recognition network error.');
      } else if (err === 'language-not-supported') {
        showPill('Recognition language not supported: ' + r.lang, 6000);
      } else if (err && err !== 'aborted') {
        bumpBackoff();
        var otherMsg = 'Speech recognition error: ' + err + '.';
        showPill(otherMsg, 6000);
        if (!speaking) speak(otherMsg);
      }
    };
    r.onend = function () {
      if (rec !== r) return;
      listening = false;
      if (!wantListen) { setState('ready'); return; }
      if (speaking) return; /* ne relance pas pendant que Bridget parle ; la fin de la parole relance */
      /* jamais de rec.start() synchrone ici : relance différée, avec un nouvel objet si besoin */
      if (performance.now() - recStartedAt < 800 && !lastError) bumpBackoff();
      scheduleRestart();
    };
    try { r.start(); }
    catch (e) {
      try { r.abort(); } catch (e2) {}
      rec = null;
      bumpBackoff();
      scheduleRestart();
    }
  }

  var turnedOff = false;
  /* YB-196 : variantes fréquentes de « Bridget » / « Brigitte » mal transcrites par la reconnaissance du navigateur */
  var WAKE_NAMES = ['bridgette', 'bridgett', 'bridget', 'brigitte', 'brigette', 'bridgit', 'brigid', 'briddget', 'brijit', 'bridge it', 'bridges', 'breejet'];
  var WAKE_PREFIX = '(?:(?:hey|ok|okay|hi|hello|salut|dis|eh|oh)\\s+)?';
  var WAKE_RE = new RegExp('^' + WAKE_PREFIX + '(' + WAKE_NAMES.join('|') + ')\\b\\s*(.*)$');
  function wakeNorm(txt) {
    return norm(txt).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function wakeMatch(txt) {
    var m = WAKE_RE.exec(wakeNorm(txt));
    return m ? { rest: (m[2] || '').trim() } : null;
  }
  var armedUntil = 0, armedTimer = 0;
  function isArmed() { return armedUntil > 0 && performance.now() < armedUntil; }
  function clearArmed() {
    armedUntil = 0;
    clearTimeout(armedTimer);
    armedTimer = 0;
    if (btn) btn.removeAttribute('data-armed');
  }
  function armForName() {
    clearTimeout(armedTimer);
    armedUntil = performance.now() + 7000;
    if (btn) btn.setAttribute('data-armed', '1');
    showPill('Listening…', 7000);
    armedTimer = setTimeout(function () { armedTimer = 0; clearArmed(); }, 7000);
  }
  function isDismissal(txt) {
    var q = norm(txt).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
    q = wakeNorm(q).replace(new RegExp('^' + WAKE_PREFIX + '(' + WAKE_NAMES.join('|') + ')\\b\\s*'), '');
    return /^(merci|merci beaucoup|merci bridget|thanks|thank you|thank you bridget|thanks bridget)$/.test(q);
  }
  function dismissByVoice() {
    clearArmed();
    stopListen();
    turnedOff = true;
    showPill(T('À bientôt.', 'See you.'), 2500);
  }

  function beginRec() {
    if (!wantListen || speaking) return;
    if (localWhisper && mic.stream) { listening = true; setState('listening'); return; }
    if (micSupported() && !localWhisper) {
      if (mic.starting) return; /* une décision Whisper est déjà en cours */
      var g = ++mic.startingSeq; mic.starting = g;
      probeWhisper().then(function (ready) {
        if (!wantListen || speaking || mic.starting !== g) return;
        mic.starting = 0;
        if (ready && wantListen && !localWhisper) {
          localWhisper = true;
          if (rec) { var r0 = rec; rec = null; try { r0.abort(); } catch (e) {} }
          startWhisperLoop().then(function (ok) {
            if (!ok) { localWhisper = false; stopWhisperLoop(); if (wantListen) { if (!Rec) return; startRec(); } }
          });
          return;
        }
        beginRecBrowser();
      }, function () { mic.starting = 0; beginRecBrowser(); });
      return;
    }
    beginRecBrowser();
  }
  function beginRecBrowser() {
    if (!wantListen || speaking) return;
    if (listening) { setState('listening'); return; }
    clearTimeout(restartTimer);
    if (rec) { try { rec.abort(); } catch (e) {} rec = null; }
    pausedForSpeech = false;
    startRec();
  }
  function startListen(announce) {
    wantListen = true;
    if (!Rec && !micSupported()) {
      wantListen = false;
      narrate('Speech recognition is not available in this browser. Use Chrome or Edge.');
      return;
    }
    if (announce) {
      /* confirmation audible ; l'écoute démarre juste après « Listening. » pour éviter tout écho */
      narrate('Listening.').then(function () { beginRec(); });
      return;
    }
    beginRec();
  }
  function stopListen() {
    clearArmed();
    wantListen = false;
    clearTimeout(restartTimer);
    pausedForSpeech = false;
    if (rec) { var r = rec; rec = null; try { r.abort(); } catch (e) { try { r.stop(); } catch (e2) {} } }
    stopWhisperLoop();
    localWhisper = false;
    listening = false;
    setState('ready');
  }
  function toggleListen() { if (wantListen) stopListen(); else startListen(true); }
  UM_OPERATE.listen = startListen;
  UM_OPERATE.stopListening = stopListen;
  UM_OPERATE.listeningState = function () { return { wantListen: wantListen, listening: listening, lastError: lastError, restartDelay: restartDelay, supported: !!Rec }; };

  /* ---------------------------------------------------------------- règle 3 : ouverture proactive + démarrage automatique de l’écoute */
  var gestureSeen = false;
  var greeted = false;
  async function proactiveOpen() {
    await wait(1600); /* laisse le moteur démarrer */
    var snap = UM_SNAPSHOT();
    var online = await relayHealth();
    if (online) relayPost('/snapshot', { event: 'hub-open', snapshot: snap }, 3000).catch(function () {});
    var greet = T('Bonjour Éric, ici Bridget. ', 'Hello Éric, this is Bridget. ') + describeSnap(snap) +
      (online ? T(' Le relais local est en ligne.', ' The local relay is online.') : '') +
      T(' Je t’écoute : parle-moi.', ' I am listening: speak to me.');
    showPill(greet, 8000);
    var spoke = false;
    if (!greeted && window.speechSynthesis) { greeted = true; spoke = await speak(greet); }
    if (!turnedOff && !wantListen) {
      /* v22.08 : Bridget se met à l’écoute après la salutation ; la salutation n’est jamais redite */
      startListen(false);
    }
    if (!spoke) showPill(greet + ' (tap the Bridget button so I can speak and listen)', 9000);
    setInterval(relayHealth, 30000);
  }


/* ---------------------------------------------------------------- YB-197 : Whisper local + canal de retour Bridget -> Hub (mains libres) */
  var localWhisper = false, whisperProbe = null, whisperProbeAt = 0;
  var mic = { stream: null, ctx: null, analyser: null, timer: 0, mr: null, chunks: [], recording: false, speechStart: 0, lastVoice: 0, noise: 0.004, gen: 0, busy: false, fails: 0, starting: 0, startingSeq: 0 };
  function micSupported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && (window.AudioContext || window.webkitAudioContext));
  }
  async function probeWhisper(force) {
    if (!force && whisperProbe && performance.now() - whisperProbeAt < 20000) return whisperProbe;
    whisperProbeAt = performance.now();
    whisperProbe = (async function () {
      try {
        var r = await relayFetch('/health', { method: 'GET' }, 1800);
        var j = r && r.ok ? await r.json() : null;
        relayOnline = !!(r && r.ok); markRelay();
        return !!(j && (j.whisper_ready === true || (j.whisper && j.whisper.ready === true)));
      } catch (e) { relayOnline = false; markRelay(); return false; }
    })();
    return whisperProbe;
  }
  function stopWhisperLoop() {
    mic.gen++;
    if (mic.timer) { clearInterval(mic.timer); mic.timer = 0; }
    if (mic.mr && mic.recording) { try { mic.mr.stop(); } catch (e) {} }
    mic.recording = false;
    if (mic.stream) { try { mic.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} mic.stream = null; }
    if (mic.ctx) { try { mic.ctx.close(); } catch (e) {} mic.ctx = null; }
    mic.analyser = null;
    if (localWhisper) listening = false;
  }
  function micMime() {
    var c = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/mp4'];
    for (var i = 0; i < c.length; i++) { try { if (MediaRecorder.isTypeSupported(c[i])) return c[i]; } catch (e) {} }
    return '';
  }
  function micBeginSegment(gen) {
    if (gen !== mic.gen || mic.recording || !mic.stream) return;
    var mime = micMime(), mr;
    try { mr = mime ? new MediaRecorder(mic.stream, { mimeType: mime }) : new MediaRecorder(mic.stream); } catch (e) { return; }
    mic.mr = mr; mic.chunks = []; mic.recording = true; mic.speechStart = performance.now(); mic.lastVoice = performance.now();
    mr.ondataavailable = function (e) { if (e.data && e.data.size) mic.chunks.push(e.data); };
    mr.onstop = function () {
      mic.recording = false;
      var blob = new Blob(mic.chunks, { type: mr.mimeType || mime || 'audio/webm' });
      mic.chunks = [];
      if (gen !== mic.gen || !wantListen) return;
      if (blob.size > 1200) whisperSend(blob);
    };
    try { mr.start(250); } catch (e) { mic.recording = false; }
  }
  function micEndSegment() {
    if (mic.mr && mic.recording) { try { mic.mr.stop(); } catch (e) { mic.recording = false; } }
  }
  function micTick(gen) {
    if (gen !== mic.gen || !wantListen || !mic.analyser) return;
    var buf = new Float32Array(mic.analyser.fftSize);
    try { mic.analyser.getFloatTimeDomainData(buf); } catch (e) { return; }
    var sum = 0; for (var i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    var rms = Math.sqrt(sum / buf.length), now = performance.now();
    if (ttsBusy()) { /* Bridget parle : ne jamais enregistrer sa propre voix */
      if (mic.recording) { mic.chunks = []; try { mic.mr.onstop = null; mic.mr.stop(); } catch (e) {} mic.recording = false; }
      return;
    }
    if (mic.busy) return; /* transcription en cours */
    var thr = Math.max(0.012, mic.noise * 3.2);
    if (!mic.recording) {
      if (rms < thr) mic.noise = mic.noise * 0.95 + rms * 0.05;
      if (rms >= thr) { micBeginSegment(gen); if (mic.recording) showPill('I hear you…', 2000); }
      return;
    }
    if (rms >= thr) mic.lastVoice = now;
    if (now - mic.lastVoice >= 900 || now - mic.speechStart >= 10000) micEndSegment();
  }
  async function whisperSend(blob) {
    mic.busy = true;
    try {
      var r = await relayFetch('/transcribe', { method: 'POST', headers: { 'Content-Type': blob.type || 'audio/webm' }, body: blob }, 30000);
      var j = await r.json();
      if (j && j.ok && String(j.text || '').trim()) {
        var txt = String(j.text).trim();
        if (!(performance.now() - lastSpokenEnd < 600 && isSelfEcho(txt))) handleHeard([txt], txt);
      } else if (j && j.ok === false && j.error === 'whisper_not_ready') {
        mic.fails++;
      }
    } catch (e) {
      mic.fails++;
      if (mic.fails >= 3) { /* relais perdu : retour transparent à la reconnaissance du navigateur */
        localWhisper = false; whisperProbe = null;
        stopWhisperLoop();
        if (wantListen) beginRec();
      }
    }
    mic.busy = false;
  }
  async function startWhisperLoop() {
    var gen = ++mic.gen;
    try {
      var stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (gen !== mic.gen || !wantListen) { stream.getTracks().forEach(function (t) { t.stop(); }); return true; }
      mic.stream = stream;
      var AC = window.AudioContext || window.webkitAudioContext;
      mic.ctx = new AC();
      try { if (mic.ctx.state === 'suspended') await mic.ctx.resume(); } catch (e) {}
      var src = mic.ctx.createMediaStreamSource(stream);
      mic.analyser = mic.ctx.createAnalyser(); mic.analyser.fftSize = 2048;
      src.connect(mic.analyser);
      mic.fails = 0;
      listening = true; setState('listening');
      mic.timer = setInterval(function () { micTick(gen); }, 60);
      return true;
    } catch (e) {
      lastError = 'whisper-mic: ' + ((e && e.name) || e);
      return false;
    }
  }
  /* même logique que la reconnaissance du navigateur : congé, mot d'appel, fenêtre armée */
  function handleHeard(alts, txt) {
    if (speaking) return;
    if (alts.some(function (t) { return isDismissal(t); })) { dismissByVoice(); return; }
    var wm = null, nameOnly = false;
    for (var b = 0; b < alts.length; b++) {
      var w = wakeMatch(alts[b]);
      if (!w) continue;
      if (w.rest) { wm = w; break; }
      nameOnly = true;
    }
    if (wm) { clearArmed(); handleUtterance(wm.rest); return; }
    if (isArmed()) { clearArmed(); if (txt) handleUtterance(txt); return; }
    if (nameOnly) { armForName(); return; }
  }

  /* ---- canal de retour : Bridget (relais local) -> onglet Hub ouvert ---- */
  var rc = { es: null, mode: 'off', lastId: null, pollTimer: 0, retryTimer: 0, backoff: 1500, seen: {}, queue: Promise.resolve(), connected: false };
  function rcAlias(t) {
    var k = norm(t).replace(/\bs ?& ?p\b/g, 'sp').replace(/&/g, ' ').replace(/\s+/g, ' ').trim();
    var map = {
      'finance': 'finance', 'finances': 'finance', 'world': 'world', 'monde': 'world',
      'sp500': 'sp500', 'sp 500': 'sp500', 's p 500': 'sp500', 'snp 500': 'sp500', 'sp500y': 'sp500y', 'north america': 'sp500y', 'amerique du nord': 'sp500y',
      'nasdaq': 'ndx100', 'ndx100': 'ndx100', 'ndx': 'ndx100', 'dow': 'djia', 'dow jones': 'djia', 'djia': 'djia',
      'hockey': 'nhl', 'nhl': 'nhl', 'lnh': 'nhl',
      'nfl': 'nfl', 'football': 'nfl', 'football americain': 'nfl',
      'music': 'music', 'musique': 'music', 'art': 'art',
      'sport': 'sports', 'sports': 'sports', 'sante': 'health', 'health': 'health', 'travel': 'travel-us', 'voyage': 'travel-us',
      'nba': 'nba', 'basketball': 'basketball', 'mlb': 'mlb', 'baseball': 'baseball', 'moma': 'moma'
    };
    if (map[k]) return map[k];
    var k2 = k.replace(/^(the |le |la |l |univers |universe )+/, '');
    return map[k2] || k2;
  }
  function rcHashFor(id) {
    if (id === 'finance' || id === 'world') return '#/finance';
    if (id === 'art') return '#/art';
    if (id === 'health') return '#/sante';
    if (id === 'sports') return '#/sport';
    if (id === 'travel-us') return '#/travel';
    return '#' + id;
  }
  async function rcOpen(target) {
    var id = rcAlias(target || '');
    if (!id) return { ok: false, detail: 'empty target' };
    var uni = { finance: 'finance', world: 'finance', art: 'art', health: 'sante', sports: 'sport', 'travel-us': 'travel' }[id];
    var before = currentSys();
    if (uni && $('#um-universes button[data-universe="' + uni + '"]') && document.body.classList.contains('um-menu')) {
      var r0 = await doUniverse(uni);
      return { ok: !!(r0 && r0.ok), detail: 'universe ' + uni + ' via bar' };
    }
    var want = rcHashFor(id);
    var resolved = safe(function () { return window.UM_RESOLVE(want.replace(/^#\/?/, '')); }, '');
    if (!resolved && typeof switchSys !== 'function') return { ok: false, detail: 'unknown target ' + target };
    if (location.hash === want) { try { window.dispatchEvent(new HashChangeEvent('hashchange')); } catch (e) {} }
    else location.hash = want;
    await wait(900);
    var after = currentSys();
    var ok = !resolved || after === resolved || after !== before || location.hash === want;
    return { ok: ok, detail: 'hash ' + want + ' sys ' + before + ' -> ' + after };
  }
  function rcFindInPanel(name) {
    var q = norm(name); if (!q) return null;
    var els = $$('#right button, #right [role="button"], #right [data-h1], #right [data-h2], #right li, #right .um-u-row, #stage [data-c1], #stage [data-c2]').filter(visible);
    var txt = function (el) { return norm(el.getAttribute('data-name') || el.getAttribute('aria-label') || el.textContent || ''); };
    return els.filter(function (el) { return txt(el) === q; })[0]
      || els.filter(function (el) { var n = txt(el); return n && (n.indexOf(q) === 0 || n.indexOf(' ' + q) >= 0); })[0]
      || (q.length >= 3 ? els.filter(function (el) { return txt(el).indexOf(q) >= 0; })[0] : null);
  }
  async function rcSelect(cmd) {
    var name = cmd.target || (cmd.payload && (cmd.payload.name || cmd.payload.target)) || '';
    if (cmd.payload && cmd.payload.kind != null && cmd.payload.idx != null && window.__umSelect) {
      window.__umSelect({ kind: +cmd.payload.kind, idx: +cmd.payload.idx }); await wait(300);
      return { ok: true, detail: 'selected by index' };
    }
    var f = findObject(name);
    if (f && window.__umSelect) {
      var el = refElement(f.best); if (el) { try { await glideTo(el); ripple(); } catch (e) {} }
      window.__umSelect({ kind: f.best.kind, idx: f.best.idx }); await wait(300);
      return { ok: true, detail: 'selected ' + f.best.name };
    }
    var sysHit = findSystem(name);
    if (sysHit && /^(nhl|nfl|sp500|music|nba|mlb)$/.test(sysHit.id)) { var o = await rcOpen(sysHit.id); return o; }
    var pe = rcFindInPanel(name);
    if (pe) { try { await pointClick(pe); } catch (e) { pe.click(); } await wait(300); return { ok: true, detail: 'clicked panel item ' + (pe.textContent || '').trim().slice(0, 60) }; }
    return { ok: false, detail: 'not found: ' + name };
  }
  async function rcClear() {
    var b = $('#um-diag-clear');
    if (b) { b.click(); await wait(250); return { ok: true, detail: 'clicked × Tout' }; }
    if (typeof window.__umClearAll === 'function') { window.__umClearAll(); return { ok: true, detail: '__umClearAll' }; }
    var r = await UM_OPERATE({ op: 'clearSelection', silent: true });
    return { ok: !!(r && r.ok), detail: 'clearSelection' };
  }
  async function execReturnCommand(cmd) {
    var a = norm(cmd.action || '').replace(/[\s-]+/g, '_');
    var p = cmd.payload && typeof cmd.payload === 'object' ? cmd.payload : {};
    if (a === 'open_universe' || a === 'open' || a === 'universe' || a === 'goto' || a === 'navigate' || a === 'go') {
      var t = cmd.target || p.universe || p.target || p.hash || '';
      if (/^\/um\/offices\/menu/.test(String(t))) return rcHaiku();
      return rcOpen(String(t).replace(/^#\/?/, ''));
    }
    if (a === 'select' || a === 'selection' || a === 'pick') return rcSelect(cmd);
    if (a === 'clear' || a === 'clear_all' || a === 'tout' || a === 'reset') return rcClear();
    if (a === 'speak' || a === 'say') {
      var text = (typeof cmd.payload === 'string' ? cmd.payload : (p.text || p.say)) || cmd.target || '';
      if (!text) return { ok: false, detail: 'nothing to speak' };
      showPill(text); await speak(text); return { ok: true, detail: 'spoke' };
    }
    if (a === 'open_haiku' || a === 'haiku' || a === 'open_offices') return rcHaiku();
    if (a === 'operate' && p.op) { var r = await UM_OPERATE(Object.assign({ silent: true }, p)); return { ok: !!(r && r.ok), detail: 'operate ' + p.op }; }
    if (OPS[a]) { var r2 = await UM_OPERATE(Object.assign({ silent: true }, p, { op: a, target: cmd.target || p.target })); return { ok: !!(r2 && r2.ok), detail: 'op ' + a }; }
    return { ok: false, detail: 'unknown action ' + cmd.action };
  }
  function rcHaiku() {
    var url = new URL('offices/menu/', location.href).href;
    try { relayPost('/command/ack', { id: rc.acking, ok: true, detail: 'opening ' + url }, 1500).catch(function () {}); } catch (e) {}
    setTimeout(function () { location.href = url; }, 150);
    return { ok: true, detail: 'opening ' + url, navigating: true };
  }
  function rcHandle(cmd) {
    if (!cmd || cmd.id == null) return;
    var id = +cmd.id;
    if (rc.seen[id]) return;
    rc.seen[id] = true;
    if (rc.lastId == null || id > rc.lastId) rc.lastId = id;
    rc.queue = rc.queue.then(async function () {
      var res;
      rc.acking = id;
      try { res = await execReturnCommand(cmd); } catch (e) { res = { ok: false, detail: String((e && e.message) || e) }; }
      if (res && res.navigating) return;
      try { await relayPost('/command/ack', { id: id, ok: !!(res && res.ok), detail: res ? res.detail : null }, 2500); } catch (e) {}
    }).catch(function () {});
  }
  function rcStopEs() { if (rc.es) { try { rc.es.close(); } catch (e) {} rc.es = null; } }
  function rcScheduleRetry(ms) {
    clearTimeout(rc.retryTimer);
    rc.retryTimer = setTimeout(rcConnect, ms == null ? rc.backoff : ms);
  }
  function rcBackoff() { rc.backoff = Math.min(30000, Math.round(rc.backoff * 1.7)); }
  async function rcPoll() {
    rc.pollTimer = 0;
    if (rc.mode !== 'poll') return;
    try {
      var r = await relayFetch('/commands?since=' + (rc.lastId || 0) + '&pending=1', { method: 'GET' }, 2500);
      if (!r.ok) throw new Error('poll ' + r.status);
      var j = await r.json();
      if (rc.lastId == null) rc.lastId = 0;
      (j.commands || []).forEach(function (c) { if (!c.acked) rcHandle(c); });
      rc.connected = true; rc.backoff = 1500;
      rc.pollTimer = setTimeout(rcPoll, 1500);
    } catch (e) {
      rc.connected = false; rc.mode = 'off'; rcBackoff(); rcScheduleRetry();
    }
  }
  function rcStartPoll() {
    rcStopEs(); rc.mode = 'poll';
    clearTimeout(rc.pollTimer);
    rcPoll();
  }
  async function rcConnect() {
    rc.retryTimer = 0;
    var online = false;
    try {
      var r = await relayFetch('/health', { method: 'GET' }, 1800);
      online = !!(r && r.ok);
      if (online) {
        var j = await r.json();
        relayOnline = true; markRelay();
        if (!j || j.return_channel !== true) { rc.mode = 'off'; rcScheduleRetry(30000); return; } /* ancien relais : on revérifie rarement */
        if (rc.lastId == null) rc.lastId = 0; /* le flux rejoue les commandes non confirmées */
      }
    } catch (e) { online = false; }
    if (!online) { relayOnline = false; markRelay(); rc.mode = 'off'; rcBackoff(); rcScheduleRetry(); return; }
    if (typeof EventSource === 'undefined') { rcStartPoll(); return; }
    rcStopEs();
    var es;
    try { es = new EventSource(RELAY + '/events?since=' + (rc.lastId == null ? 0 : rc.lastId)); } catch (e) { rcStartPoll(); return; }
    rc.es = es; rc.mode = 'sse';
    var opened = false;
    es.onopen = function () { opened = true; rc.connected = true; rc.backoff = 1500; };
    es.onmessage = function (ev) { try { rcHandle(JSON.parse(ev.data)); } catch (e) {} };
    es.onerror = function () {
      if (rc.es !== es) return;
      rc.connected = false;
      rcStopEs();
      rcStartPoll(); /* SSE coupé ou refusé : repli sur l'interrogation légère (/commands?since=) */
    };
  }
  function startReturnChannel() { if (!rc.retryTimer && rc.mode === 'off') rcConnect(); }
  UM_OPERATE.returnChannel = function () { return { mode: rc.mode, connected: rc.connected, lastId: rc.lastId, localWhisper: localWhisper }; };
  UM_OPERATE.execReturnCommand = execReturnCommand;
  UM_OPERATE.whisperActive = function () { return localWhisper; };

  /* v22.14 (Éric, chat, 27 déc. 2026, ~17 h 45 – 17 h 55) : « Bridget shuts up on opening. She only wakes up if we click her. She's not
     confronting us when we open the app » ; « it's only on call » pour le relais. À l'ouverture : aucun message, aucune voix, aucune écoute,
     aucune sonde de 127.0.0.1:8765. Le bouton la réveille ; « merci / thanks » la rendort (dismissByVoice, inchangé).
     proactiveOpen() reste dans le fichier, plus appelée. */
  var relayTimer = 0;
  function wakeRelay() {
    relayHealth().then(function (online) {
      if (online) relayPost('/snapshot', { event: 'bridget-called', snapshot: UM_SNAPSHOT() }, 3000).catch(function () {});
    });
    if (!relayTimer) relayTimer = setInterval(function () { if (wantListen) relayHealth(); }, 30000);
    startReturnChannel(); /* v22.14b : canal de retour YB-197 ouvert au premier appel, pas à l'ouverture (« it's only on call ») */
  }
  function boot() {
    injectStyles();
    ensureButton();
    ensureOverlay();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { signal: new AbortController().signal });
  else boot();
})();
