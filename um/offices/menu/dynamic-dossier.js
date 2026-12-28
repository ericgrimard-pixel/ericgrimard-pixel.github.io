/* YB-195 · Office menu — dynamic & refreshable dossier + standalone Haïku for ANY result.
 * Default = NVIDIA FY2026 reference dossier (unchanged, prerecorded audio kept).
 * Other results: real Hub data files only (S&P 500 closes, SEC EDGAR fundamentals, company links, NHL players/teams).
 * Custom free-text results: only what was provided. Nothing is imputed.
 */
(function () {
  'use strict';
  if (window.__umDynDossier) return;
  window.__umDynDossier = true;

  var BASE = '../../';
  var LS_KEY = 'um_last_result';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lang() { var l = (document.documentElement.getAttribute('lang') || 'en').toLowerCase(); return l.indexOf('fr') === 0 ? 'fr' : 'en'; }
  function norm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }

  /* ---------------- UI ---------------- */
  var panel = $('benchPanel');
  var bar = document.createElement('section');
  bar.id = 'umResultLink';
  bar.setAttribute('aria-label', 'Result link & refresh');
  bar.innerHTML =
    '<style>' +
    '#umResultLink{margin:0 0 14px;padding:12px 14px;border:1px solid var(--border-gold);border-radius:10px;background:rgba(217,180,104,0.05);display:flex;flex-direction:column;gap:9px}' +
    '#umResultLink .rl-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:space-between}' +
    '#umResultLink .rl-title{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--gold);font-weight:700}' +
    '#umResultLink .rl-status{font-size:12px;color:var(--muted)}' +
    '#umResultLink .rl-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '#umResultLink select,#umResultLink input,#umResultLink textarea{background:#110f0d;color:var(--parchment);border:1px solid var(--border);border-radius:6px;padding:6px 8px;font-size:12.5px}' +
    '#umResultLink input{min-width:220px;flex:1 1 220px}' +
    '#umResultLink textarea{width:100%;min-height:54px;resize:vertical;box-sizing:border-box}' +
    '#umResultLink .btn[disabled]{opacity:.5;cursor:default}' +
    '#umResultLink .rl-live{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--muted);cursor:pointer}' +
    '#briefSpeechBtn{margin:6px 0}' +
    '#haikuRegenBtn{margin-top:6px;font-size:12px;padding:5px 10px}' +
    '#dlXlsxBtn[hidden],#dlMp3Btn[hidden],#briefSpeechBtn[hidden],#haikuRegenBtn[hidden],#benchChartImg[hidden],#dynChart[hidden],#benchAudio[hidden]{display:none!important}' +
    '#dynChart{width:100%;max-width:820px;border-radius:7px;border:1px solid var(--border);background:#110f0d}' +
    '</style>' +
    '<div class="rl-head"><span class="rl-title" id="rlTitle">Lien résultat · Actualiser — Result link &amp; Refresh</span><span class="rl-status" id="rlStatus"></span></div>' +
    '<div class="rl-row">' +
      '<button type="button" class="btn" id="rlRefreshBtn">⟳ Actualiser depuis le résultat · Refresh from result</button>' +
      '<button type="button" class="btn btn-ghost" id="rlNvidiaBtn">◆ NVIDIA · dossier de référence</button>' +
      '<label class="rl-live"><input type="checkbox" id="rlLive" checked> Suivi en direct du Hub · Live Hub follow</label>' +
      '<a class="btn btn-ghost" id="rlShareLink" href="#" title="Lien permanent vers ce dossier">🔗 Lien de ce dossier</a>' +
    '</div>' +
    '<div class="rl-row">' +
      '<select id="rlUniverse" aria-label="Univers · Universe">' +
        '<option value="auto">Auto · tous les univers</option>' +
        '<option value="spx">S&amp;P 500</option>' +
        '<option value="nhl-player">LNH · joueurs</option>' +
        '<option value="nhl-team">LNH · équipes</option>' +
        '<option value="custom">Résultat libre · Custom result</option>' +
      '</select>' +
      '<input type="text" id="rlPick" list="rlPickList" placeholder="Choisir un titre, un joueur, une équipe… ou taper un sujet" aria-label="Sujet">' +
      '<datalist id="rlPickList"></datalist>' +
      '<button type="button" class="btn" id="rlGenBtn">✦ Générer · Generate</button>' +
    '</div>' +
    '<textarea id="rlCustom" placeholder="Résultat libre : colle ici le titre et les notes de ton résultat (seuls ces mots seront utilisés)" aria-label="Résultat libre"></textarea>';
  panel.parentNode.insertBefore(bar, panel);

  var briefBtn = document.createElement('button');
  briefBtn.type = 'button'; briefBtn.id = 'briefSpeechBtn'; briefBtn.className = 'btn';
  briefBtn.setAttribute('data-state', 'paused');
  briefBtn.textContent = '▶ Play briefing';
  briefBtn.hidden = true;
  var benchAudio = $('benchAudio');
  benchAudio.parentNode.insertBefore(briefBtn, benchAudio);

  var regen = document.createElement('button');
  regen.type = 'button'; regen.id = 'haikuRegenBtn'; regen.className = 'btn btn-ghost';
  regen.textContent = '↻ Régénérer le Haïku · Regenerate Haïku';
  regen.hidden = true;
  $('haikuNote').parentNode.insertBefore(regen, $('haikuNote'));

  var dynCanvas = document.createElement('canvas');
  dynCanvas.id = 'dynChart'; dynCanvas.width = 820; dynCanvas.height = 360; dynCanvas.hidden = true;
  var chartImg = $('benchChartImg');
  chartImg.parentNode.insertBefore(dynCanvas, chartImg.nextSibling);

  /* ---------------- NVIDIA snapshot ---------------- */
  var SNAP_IDS = ['benchTimingSummary', 'benchCompanyTitle', 'benchCompanySub', 'benchKpis', 'statusNumbers', 'metaNumbers', 'duckSqlBox', 'duckJsonBox',
    'statusImages', 'metaImages', 'ocrJsonBox', 'statusText', 'metaText', 'dossierMdBox', 'statusSounds', 'metaSounds', 'audioScriptBox',
    'haikuStandaloneLines', 'haikuDurBadge', 'leadershipList', 'sourcesList'];
  var snap = null, snapHead = null, snapLabels = null, nvdaHaikuSrc = '';
  function secHead() { return document.querySelector('.sec-head h2'); }
  function labelEls() {
    var cols = panel.querySelectorAll('.dossier-cols > div > div');
    return [cols[0], cols[1]];
  }
  function takeSnapshot() {
    if (snap) return;
    snap = {};
    SNAP_IDS.forEach(function (id) { var el = $(id); if (el) snap[id] = el.innerHTML; });
    snapHead = secHead() ? secHead().textContent : '';
    var L = labelEls(); snapLabels = [L[0] ? L[0].textContent : '', L[1] ? L[1].textContent : ''];
    nvdaHaikuSrc = $('haikuAudio').getAttribute('src') || '';
    snap.chartSrc = chartImg.getAttribute('src') || '';
    snap.audioSrc = benchAudio.getAttribute('src') || '';
    snap.xlsx = $('dlXlsxBtn').getAttribute('href'); snap.mp3 = $('dlMp3Btn').getAttribute('href');
    snap.kicker = panel.querySelector('.haiku-kicker').textContent;
  }

  /* ---------------- data loading ---------------- */
  var loaded = {};
  function loadScript(src) {
    if (loaded[src]) return loaded[src];
    loaded[src] = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = BASE + src; s.async = false;
      s.onload = function () { res(); }; s.onerror = function () { rej(new Error('load failed ' + src)); };
      document.head.appendChild(s);
    });
    return loaded[src];
  }
  var spxP = null, nhlP = null, secP = null;
  function loadSpx() {
    if (!spxP) spxP = loadScript('js/data-spx-meta.js')
      .then(function () { return Promise.all([loadScript('js/data-spx-objs-00.js'), loadScript('js/data-spx-objs-01.js'), loadScript('js/data-spx-objs-02.js'), loadScript('js/data-company-links.js')]); })
      .then(function () { return window.DATA && window.DATA.SPX; });
    return spxP;
  }
  function loadSec() {
    if (!secP) secP = fetch(BASE + 'noyau/sec_fundamentals.json').then(function (r) { return r.json(); }).catch(function () { return null; });
    return secP;
  }
  function loadNhl() {
    if (!nhlP) nhlP = loadScript('js/data-nhl-meta.js')
      .then(function () { return Promise.all([loadScript('js/data-nhl-players-00.js'), loadScript('js/data-nhl-players-01.js'), loadScript('js/data-nhl-structure.js')]); })
      .then(function () { return window.NHL; });
    return nhlP;
  }

  /* ---------------- formatting ---------------- */
  function fmtBig(v, lg) {
    if (v == null || !isFinite(v)) return null;
    var a = Math.abs(v), s;
    if (a >= 1e12) s = (v / 1e12).toFixed(2) + (lg === 'fr' ? ' T$' : 'T');
    else if (a >= 1e9) s = (v / 1e9).toFixed(2) + (lg === 'fr' ? ' G$' : 'B');
    else if (a >= 1e6) s = (v / 1e6).toFixed(1) + (lg === 'fr' ? ' M$' : 'M');
    else s = v.toLocaleString(lg === 'fr' ? 'fr-CA' : 'en-US');
    return lg === 'fr' ? s : '$' + s;
  }
  function pct(v, lg, signed) {
    if (v == null || !isFinite(v)) return null;
    var x = (v * 100).toFixed(2);
    if (lg === 'fr') x = x.replace('.', ',');
    return (signed && v > 0 ? '+' : '') + x + ' %';
  }
  function num(v, d, lg) { if (v == null || !isFinite(v)) return null; var s = Number(v).toFixed(d == null ? 2 : d); return lg === 'fr' ? s.replace('.', ',') : s; }

  /* ---------------- syllables ---------------- */
  var EN_OVER = { billion: 2, million: 2, trillion: 2, nvidia: 3, apple: 2, microsoft: 3, amazon: 3, google: 2, alphabet: 3, tesla: 2, meta: 2, data: 2, area: 3, idea: 3, real: 1, every: 2, business: 2, different: 3, several: 2, general: 3, company: 3, companies: 3, nasdaq: 2, 's&p': 4 };
  function syllWordEn(w) {
    w = String(w).toLowerCase().replace(/[^a-z&']/g, '');
    if (!w) return 0;
    if (EN_OVER[w] != null) return EN_OVER[w];
    if (/^\d+$/.test(w)) return 1;
    if (/ies$/.test(w) && w.length > 4) { var mm = w.slice(0, -3).match(/[aeiouy]{1,2}/g); return (mm ? mm.length : 0) + 2; }
    if (w.length <= 3) return 1;
    var x = w.replace(/(?:[^laeiouy]es|[^laeiouy]e)$/, '').replace(/^y/, '');
    var m = x.match(/[aeiouy]{1,2}/g);
    var n = m ? m.length : 1;
    if (/[^aeiouy]le$/.test(w) && !/[aeiouy]le$/.test(w)) n += 1;
    if (/[^td]ed$/.test(w) && /(ed)$/.test(w) && !/[^laeiouy]e$/.test(w)) { /* handled */ }
    return Math.max(1, n);
  }
  var FR_OVER = { apple: 2 };
  function syllWordFr(w) {
    var lw = String(w).toLowerCase().replace(/[^a-zàâäéèêëîïôöùûüÿçœæ]/g, '');
    if (FR_OVER[lw] != null) return FR_OVER[lw];
    w = String(w).toLowerCase().replace(/[^a-zàâäéèêëîïôöùûüÿçœæ'-]/gi, '');
    if (!w) return 0;
    var groups = w.match(/[aeiouyàâäéèêëîïôöùûüÿœæ]+/g) || [];
    var n = groups.length;
    // final silent e / es / ent (verb) — approximate
    if (/[^aeiouy]e$/.test(w) && n > 1) n -= 1;
    else if (/[^aeiouy]es$/.test(w) && n > 1) n -= 1;
    else if (/ent$/.test(w) && n > 1 && w.length > 4) n -= 1;
    // hiatus: "ia", "io", "ié" often two syllables in French
    var hi = w.match(/[éèê][oa]|[oa][éè]/g);
    if (hi) n += hi.length;
    if (/tion|sion/.test(w)) { /* io counted by hiatus: ok */ }
    return Math.max(1, n);
  }
  function syll(line, lg) {
    var words = String(line).replace(/[—–-]/g, ' ').split(/\s+/).filter(Boolean);
    var t = 0;
    words.forEach(function (w) {
      var clean = w.replace(/[.,;:!?«»"()]/g, '');
      if (/^\$?\d[\d.,]*%?\$?$/.test(clean)) { t += digitSyll(clean, lg); return; }
      t += lg === 'fr' ? syllWordFr(clean) : syllWordEn(clean);
    });
    return t;
  }
  var DIG_EN = { 0: 2, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 2, 8: 1, 9: 1 };
  function digitSyll(s, lg) {
    var d = s.replace(/[^0-9]/g, '');
    if (lg === 'fr') return d.length; // rough: each digit ~1 syllable (deux, trois…)
    var t = 0; for (var i = 0; i < d.length; i++) t += DIG_EN[+d[i]];
    if (/[.,]/.test(s)) t += 1;
    return t || 1;
  }

  /* ---------------- Haïku composition ---------------- */
  // Each candidate line is [text]. We pick combinations whose estimated syllables are 5 / 7 / 5.
  function pickHaiku(cands, lg, variant) {
    var L = cands.map(function (arr) { return arr.filter(Boolean).map(function (t) { return { t: t, n: syll(t, lg) }; }); });
    var exact = [], near = [];
    L[0].forEach(function (a, i0) { L[1].forEach(function (b, i1) { L[2].forEach(function (c, i2) {
      var d = Math.abs(a.n - 5) + Math.abs(b.n - 7) + Math.abs(c.n - 5);
      var item = { lines: [a.t, b.t, c.t], syl: [a.n, b.n, c.n], d: d, k: i0 * 100 + i1 * 10 + i2 };
      if (a.n === 5 && b.n === 7 && c.n === 5) exact.push(item); else near.push(item);
    }); }); });
    var pool = exact.length ? exact : near.sort(function (x, y) { return x.d - y.d || x.k - y.k; }).slice(0, 6);
    var h = pool[((variant % pool.length) + pool.length) % pool.length];
    h.exact = exact.length > 0;
    return h;
  }

  function financeHaiku(e, lg, variant) {
    var nm = e.shortName || e.name || e.ticker;
    var ind = e.industry && e.industry !== '[INCOMPLET]' ? e.industry : '';
    var sec = e.sector || '';
    var chg = e.chgPct;
    var dir = chg == null ? null : chg >= 0;
    var c;
    if (lg === 'fr') {
      c = [
        [nm + ' s’éveille', 'Sous le ciel, ' + nm, nm + ', lumière', 'Au seuil, ' + nm, nm + ' en marche', nm],
        [ind ? 'Dans ' + ind.toLowerCase() + ', le temps passe' : '', sec ? 'Secteur ' + sec.toLowerCase() + ', longue route' : '',
          dir === true ? 'La courbe monte depuis janvier' : dir === false ? 'La courbe descend depuis janvier' : '',
          'Les séances passent, une à une', 'De janvier à novembre, la route'],
        ['Le dossier se clôt', 'La fiche se ferme', 'Le silence répond', 'Fin de la séance', 'Le marché respire', 'La nuit sur la cote']
      ];
    } else {
      c = [
        [nm + ' at dawn', nm + ' in the light', 'Under ' + nm, nm + ' stands tall', 'Morning for ' + nm, nm],
        [ind ? ind.toLowerCase() + ' moves through the seasons' : '', sec ? 'the ' + sec.toLowerCase() + ' sector keeps its course' : '',
          dir === true ? 'the line climbs since the new year' : dir === false ? 'the line falls since the new year' : '',
          'sessions pass, one candle at a time', 'from January to November, the road'],
        ['the dossier closes', 'the ledger falls still', 'silence after close', 'the market breathes', 'night on the ticker', 'closing bell fades']
      ];
    }
    return pickHaiku(c, lg, variant);
  }
  function playerHaiku(p, lg, variant) {
    var pp = p.p || p;
    var last = String(pp.n || p.name).split(' ').slice(-1)[0];
    var team = p.teamName || '';
    var pos = p.posName || '';
    var nick = team.split(' ').slice(-1)[0];
    var c;
    if (lg === 'fr') {
      c = [
        [last + ' sur la glace', 'La glace, ' + last, last + ' s’élance', last],
        [nick ? nick + ' sous les lumières' : '', nick ? 'Sous l’aile des ' + nick : '', team ? 'Sous les couleurs des ' + team : '', pos ? 'Au poste de ' + pos.toLowerCase() + ', la rondelle file' : '', 'La rondelle glisse sous les lumières', 'Saison après saison, le froid veille'],
        ['Le but résonne', 'Fin du match, silence', 'La sirène se tait', 'La glace se referme', 'Souffle dans l’aréna']
      ];
    } else {
      c = [
        [last + ' on the ice', 'Ice under ' + last, last + ' breaks away', last],
        [nick ? 'the ' + nick + ' skate as one' : '', nick ? 'the ' + nick + ' beneath the lights' : '', nick ? 'the ' + nick + ' chase the puck' : '', team ? 'beneath the colours of the ' + team : '', pos ? 'a ' + pos.toLowerCase() + ' follows the flying puck' : '', 'the puck slides beneath the arena lights', 'season after season, the cold keeps watch'],
        ['the goal horn echoes', 'silence after the game', 'the siren fades out', 'the ice closes over', 'breath in the arena']
      ];
    }
    return pickHaiku(c, lg, variant);
  }
  function teamHaiku(t, lg, variant) {
    var nm = t.name;
    var short = nm.split(' ').slice(-1)[0];
    var c;
    if (lg === 'fr') {
      c = [
        [short + ' sur la glace', 'Les ' + short + ' en chœur', 'Ce soir, les ' + short, short],
        [t.div ? 'Division ' + t.div.toLowerCase() + ', la saison avance' : '', 'Toute une ville retient son souffle', 'Saison après saison, le froid veille'],
        ['Le but résonne', 'Fin du match, silence', 'La sirène se tait', 'La glace se referme']
      ];
    } else {
      c = [
        [short + ' on the ice', 'the ' + short + ' at dawn', 'tonight the ' + short, short + ' arise', 'the ' + short + ' skate', short],
        [t.div ? 'the ' + t.div.toLowerCase() + ' division through the season' : '', t.div ? 'through the ' + t.div.toLowerCase() + ' division they skate' : '', 'a whole city holds its breath tonight', 'season after season, the cold keeps watch', 'the season turns and the crowd rises', 'under the lights the season turns', 'the ' + short + ' hold the line tonight', t.div ? 'the ' + t.div.toLowerCase() + ' division' : '', t.div ? t.div.toLowerCase() + ' division nights' : '', 'the long season rolls on and on'],
        ['the goal horn echoes', 'silence after the game', 'the siren fades out', 'the ice closes over'],
        ['the goal horn echoes', 'silence after the game', 'the siren fades out', 'the ice closes over']
      ];
    }
    return pickHaiku(c, lg, variant);
  }
  function customHaiku(title, notes, lg, variant) {
    // Uses ONLY the provided words, in their original order.
    var raw = (String(title || '') + '\n' + String(notes || '')).trim();
    var clean = function (x) { return x.replace(/^(\s|[.;:!?·|,])+/g, '').replace(/(\s|[.;:!?·|,])+$/g, ''); };
    var clauses = [];
    raw.split(/\n+/).forEach(function (line) {
      line.split(/(?<=[.;:!?·|])\s+/).forEach(function (cl) { cl = clean(cl); if (cl) clauses.push(cl); });
    });
    var mk = function (lines) { lines = lines.map(clean); return { lines: lines, syl: lines.map(function (x) { return x === '[INCOMPLET]' ? 0 : syll(x, lg); }) }; };
    var out = [];
    if (clauses.length >= 3) {
      // three consecutive provided clauses / lines, starting at the title when possible
      for (var s0 = 0; s0 + 2 < clauses.length; s0++) out.push(mk([clauses[s0], clauses[s0 + 1], clauses[s0 + 2]]));
    } else if (clauses.length === 2) {
      // first provided clause/line, then the second split into two consecutive segments
      var w2 = clauses[1].split(/\s+/), best = [];
      var STOP2 = lg === 'fr' ? /^(de|du|des|la|le|les|et|au|aux|à|un|une|en|dans|ou|se)$/i : /^(the|a|an|of|and|to|in|on|at|or|its|their|every)$/i;
      for (var m = 1; m < w2.length; m++) {
        var b1 = w2.slice(0, m).join(' '), b2 = w2.slice(m).join(' ');
        var dd = Math.abs(syll(b1, lg) - 7) + Math.abs(syll(b2, lg) - 5) + (STOP2.test(w2[m]) ? 8 : 0) + (STOP2.test(w2[m - 1]) ? 3 : 0);
        best.push({ h: mk([clauses[0], b1, b2]), d: dd });
      }
      best.sort(function (x, y) { return x.d - y.d; });
      out = best.length ? best.slice(0, 4).map(function (c) { return c.h; }) : [mk([clauses[0], clauses[1], '[INCOMPLET]'])];
    } else {
      var words = raw.replace(/\s+/g, ' ').split(' ').filter(Boolean);
      var brk = {}, cnt = 0;
      words.forEach(function (w, ix) { if (/[.;:!?·|]$/.test(w)) brk[ix + 1] = 1; });
      raw.split(/\n+/).forEach(function (ln) { cnt += ln.trim().split(/\s+/).filter(Boolean).length; if (cnt) brk[cnt] = 1; });
      var STOP = lg === 'fr' ? /^(de|du|des|la|le|les|l|d|et|au|aux|à|a|un|une|en|dans|ou|se|ses|son|sa)$/i : /^(the|a|an|of|and|to|in|on|at|or|its|their)$/i;
      var edge = function (w) { return STOP.test(String(w || '').replace(/[^\p{L}'’]/gu, '')) ? 1 : 0; };
      var N = words.length, cands = [];
      for (var i = 0; i < N; i++) for (var j = i + 1; j < N; j++) for (var k = j + 1; k < N; k++) {
        var A = words.slice(i, j), Bm = words.slice(j, k), C = words.slice(k);
        var sa = syll(A.join(' '), lg), sb = syll(Bm.join(' '), lg), sc = syll(C.join(' '), lg);
        var d = (Math.abs(sa - 5) + Math.abs(sb - 7) + Math.abs(sc - 5)) * 3;
        d += (edge(A[0]) + edge(Bm[0]) + edge(C[0])) * 5 + (edge(A[A.length - 1]) + edge(Bm[Bm.length - 1])) * 3;
        d += (brk[j] ? 0 : 6) + (brk[k] ? 0 : 6) + (i === 0 || brk[i] ? 0 : 3);
        d -= (A.length + Bm.length + C.length) * 0.05;
        cands.push({ h: mk([A.join(' '), Bm.join(' '), C.join(' ')]), d: d });
      }
      cands.sort(function (x, y) { return x.d - y.d; });
      out = cands.slice(0, 5).map(function (c) { return c.h; });
      if (!out.length) {
        var t = clean(String(title || raw)) || '—';
        var parts = words.length >= 3 ? [words[0], words.slice(1, -1).join(' '), words[words.length - 1]] : [t, clean(String(notes || '')) || '[INCOMPLET]', '[INCOMPLET]'];
        out = [mk(parts)];
      }
    }
    var h = out[((variant % out.length) + out.length) % out.length];
    h.exact = h.syl[0] === 5 && h.syl[1] === 7 && h.syl[2] === 5;
    h.fromText = true;
    return h;
  }

  /* ---------------- resolvers ---------------- */
  function parsePayload(raw) {
    if (raw == null) return null;
    if (typeof raw === 'object') return raw;
    var s = String(raw).trim();
    if (!s) return null;
    if (s[0] === '{') { try { return JSON.parse(s); } catch (e) { return { subject: s }; } }
    return { subject: s };
  }
  function urlPayload() {
    var q = new URLSearchParams(location.search);
    var keys = ['subject', 'universe', 'ticker', 'result', 'title', 'summary', 'notes'];
    var p = {}, any = false;
    keys.forEach(function (k) { if (q.has(k) && q.get(k) !== '') { p[k] = q.get(k); any = true; } });
    if (!any) return null;
    if (p.result && !p.subject) { var r = parsePayload(p.result); p = Object.assign({}, r, p); if (!p.subject && r.subject) p.subject = r.subject; }
    return p;
  }
  function storedPayload() {
    try { return parsePayload(localStorage.getItem(LS_KEY)); } catch (e) { return null; }
  }

  async function resolve(p, universeHint) {
    var subj = String(p.ticker || p.subject || p.title || '').trim();
    var uni = String(p.universe || universeHint || 'auto').toLowerCase();
    if (p.custom || uni === 'custom') return customEntity(p);
    var wantsNhl = /nhl|lnh|hockey/.test(uni) || /hockey|lnh|nhl/.test(norm(p.universeLabel || ''));
    var wantsSpx = /spx|sp500|s&p|finance|ndx/.test(uni);
    // S&P 500
    if (!wantsNhl || wantsSpx) {
      var spx = await loadSpx().catch(function () { return null; });
      if (spx) {
        var links = (window.COMPANY_LINKS && window.COMPANY_LINKS.companies) || [];
        var key = subj.toUpperCase();
        var o = spx.objs.find(function (x) { return x.t.toUpperCase() === key; });
        if (!o) {
          var ns = norm(subj);
          var lk = links.find(function (c) { return norm(c.name) === ns; });
          if (!lk && ns.length >= 4) lk = links.find(function (c) { return norm(c.name).indexOf(ns) === 0; });
          if (lk) o = spx.objs.find(function (x) { return x.t === lk.ticker; });
        }
        if (o) return financeEntity(o, spx, links, p);
      }
    }
    // NHL
    if (!wantsSpx) {
      var nhl = await loadNhl().catch(function () { return null; });
      if (nhl) {
        var ns2 = norm(subj);
        var teams = nhl.teams || {};
        var tk = Object.keys(teams).find(function (k) { return k.toLowerCase() === subj.toLowerCase() || norm((teams[k]['20252026'] || teams[k]['20242025'])) === ns2; });
        if (tk && (uni !== 'nhl-player')) return teamEntity(tk, nhl, p);
        var pl = (nhl.players || []).find(function (x) { return norm(x.n) === ns2 || x.id === subj; });
        if (!pl && ns2.length >= 4) pl = (nhl.players || []).find(function (x) { return norm(x.n).indexOf(ns2) >= 0; });
        if (pl) return playerEntity(pl, nhl, p);
      }
    }
    return customEntity(p);
  }

  function shortCompany(name) {
    return String(name || '').replace(/[,.]?\s+(Inc|Corp|Corporation|Company|Co|Ltd|plc|PLC|Holdings|Group|N\.V|S\.A)\.?$/i, '').replace(/[,.]$/, '').trim();
  }

  async function financeEntity(o, spx, links, p) {
    var sec = await loadSec();
    var lk = links.find(function (c) { return c.ticker === o.t; }) || null;
    var f = sec && sec.tickers ? sec.tickers[o.t] : null;
    var dates = spx.dates, c = o.c || [];
    var i0 = c.findIndex(function (v) { return v != null; }), i1 = c.length - 1;
    while (i1 > 0 && c[i1] == null) i1--;
    var first = i0 >= 0 ? c[i0] : null, last = i1 >= 0 ? c[i1] : null;
    var name = lk ? lk.name : o.t;
    return {
      kind: 'finance', ticker: o.t, name: name, shortName: shortCompany(name), sector: o.s, industry: o.i, exch: o.f,
      website: lk ? lk.website : null, websiteSource: lk ? lk.website_source : null, indexes: lk ? lk.indexes : null,
      dates: dates, closes: c, volumes: o.v || [], d0: dates[i0], d1: dates[i1], first: first, last: last,
      chgPct: first && last ? (last / first - 1) : null,
      vol1: o.v ? o.v[i1] : null,
      fund: f, secSource: sec ? sec.source : null, secFetched: sec ? sec.fetched_at_utc : null,
      hub: p && p.source === 'hub' ? p : null
    };
  }
  function teamNameOf(nhl, code, season) {
    var t = nhl.teams && nhl.teams[code]; if (!t) return code;
    return t[season] || t['20252026'] || t['20242025'] || code;
  }
  function posName(pos, lg) {
    var m = { C: ['centre', 'center'], L: ['ailier gauche', 'left wing'], R: ['ailier droit', 'right wing'], D: ['défenseur', 'defenseman'], G: ['gardien', 'goalie'] };
    return m[pos] ? m[pos][lg === 'fr' ? 0 : 1] : pos;
  }
  function playerEntity(pl, nhl, p) {
    var seasons = Object.keys(pl.st || {}).sort();
    var lastS = seasons[seasons.length - 1];
    var code = (pl.ts && (pl.ts['20252026'] || pl.ts[lastS])) || '';
    return { kind: 'nhl-player', p: pl, seasons: seasons, code: code, teamName: code ? teamNameOf(nhl, code, '20252026') : '', pos: pl.pos, name: pl.n, hub: p && p.source === 'hub' ? p : null, nhl: nhl };
  }
  function teamEntity(code, nhl, p) {
    var st = (nhl.teamStats && nhl.teamStats[code]) || {};
    var div = null, conf = null;
    if (window.NHL_ALIGN) {
      var d = NHL_ALIGN.divisions.find(function (x) { return x.teams.indexOf(code) >= 0; });
      if (d) { div = d.nameEn; var cf = NHL_ALIGN.conferences.find(function (x) { return x.id === d.conf; }); conf = cf ? cf.nameEn : null; }
    }
    return { kind: 'nhl-team', code: code, name: teamNameOf(nhl, code, '20252026'), st: st, div: div, conf: conf, hub: p && p.source === 'hub' ? p : null };
  }
  function customEntity(p) {
    var title = String(p.title || p.subject || p.ticker || '').trim();
    var notes = String(p.summary || p.notes || '').trim();
    if (!title && notes) { title = notes.split(/[\n.]/)[0].slice(0, 120); }
    return { kind: 'custom', name: title, notes: notes, universeLabel: p.universeLabel || p.universe || '', cls: p.cls || '', hub: p && p.source === 'hub' ? p : null, raw: p };
  }

  /* ---------------- rendering ---------------- */
  var current = null; // null = NVIDIA
  var variant = 0;
  var speech = { brief: null, haiku: null };

  function setStatus(t) { $('rlStatus').textContent = t || ''; }

  function stopAllSpeech() {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    speech.brief = null; speech.haiku = null;
    setBriefState(false); setHaikuState(false);
  }
  function setHaikuState(playing) {
    var b = $('haikuPlayBtn');
    b.dataset.state = playing ? 'playing' : 'paused';
    b.setAttribute('aria-pressed', playing ? 'true' : 'false');
    b.textContent = playing ? '❚❚ Pause' : '▶ Play';
  }
  function setBriefState(playing) {
    briefBtn.dataset.state = playing ? 'playing' : 'paused';
    briefBtn.textContent = playing ? '❚❚ Pause briefing' : '▶ Play briefing';
  }
  function speak(text, which, onend) {
    if (!window.speechSynthesis) { setStatus('speechSynthesis indisponible · unavailable'); return; }
    window.speechSynthesis.cancel();
    try { benchAudio.pause(); $('haikuAudio').pause(); } catch (e) {}
    setBriefState(false); setHaikuState(false);
    var u = new SpeechSynthesisUtterance(text);
    var lg = current ? current.haikuLang : lang();
    u.lang = lg === 'fr' ? 'fr-CA' : 'en-US';
    var vs = window.speechSynthesis.getVoices() || [];
    var v = vs.find(function (x) { return (x.lang || '').toLowerCase().indexOf(lg) === 0; });
    if (v) u.voice = v;
    u.rate = which === 'haiku' ? 0.85 : 1;
    u.onend = function () { if (which === 'haiku') setHaikuState(false); else setBriefState(false); speech[which] = null; if (onend) onend(); };
    u.onerror = u.onend;
    speech[which] = u;
    if (which === 'haiku') setHaikuState(true); else setBriefState(true);
    window.speechSynthesis.speak(u);
  }

  function kpi(lbl, val, delta) { if (val == null) return ''; return '<div class="kpi-card"><div class="lbl">' + esc(lbl) + '</div><div class="val">' + esc(val) + '</div><div class="delta">' + esc(delta || '') + '</div></div>'; }

  function drawSeries(e) {
    var ctx = dynCanvas.getContext('2d');
    var W = dynCanvas.width, H = dynCanvas.height;
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = '#110f0d'; ctx.fillRect(0, 0, W, H);
    var c = e.closes, vals = c.filter(function (v) { return v != null; });
    if (!vals.length) return;
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), pad = 46;
    ctx.strokeStyle = '#d9b468'; ctx.lineWidth = 2; ctx.beginPath();
    var started = false;
    c.forEach(function (v, i) {
      if (v == null) return;
      var x = pad + (W - pad - 16) * (i / Math.max(1, c.length - 1));
      var y = 40 + (H - 40 - 40) * (1 - (v - mn) / Math.max(1e-9, mx - mn));
      if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.fillStyle = '#e8dcc0'; ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(e.name + ' (' + e.ticker + ') — ' + e.d0 + ' → ' + e.d1, pad, 24);
    ctx.fillStyle = '#9a8f78'; ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(mx.toFixed(2), 4, 46); ctx.fillText(mn.toFixed(2), 4, H - 40);
    ctx.fillText(e.d0, pad, H - 16); ctx.fillText(e.d1, W - 90, H - 16);
    ctx.fillText('Source: Hub · um/js/data-spx-*.js (clôtures publiées)', pad, H - 2 + 0);
  }

  function fundRows(e, lg) {
    var f = e.fund && e.fund.sec; if (!f) return [];
    var L = lg === 'fr' ? {
      REV: 'Revenus', REV_G: 'Croissance des revenus', NET: 'Résultat net', OPM: 'Marge opérationnelle', ASSETS: 'Actifs totaux', EQ: 'Capitaux propres', CASH: 'Trésorerie', DEBT: 'Dette', EPS: 'BPA dilué'
    } : { REV: 'Revenue', REV_G: 'Revenue growth', NET: 'Net income', OPM: 'Operating margin', ASSETS: 'Total assets', EQ: 'Equity', CASH: 'Cash', DEBT: 'Debt', EPS: 'Diluted EPS' };
    var rows = [];
    ['REV', 'REV_G', 'NET', 'OPM', 'ASSETS', 'EQ', 'CASH', 'DEBT', 'EPS'].forEach(function (k) {
      var v = f[k];
      if (v == null) { rows.push([L[k], '[INCOMPLET]']); return; }
      var s = (k === 'REV_G' || k === 'OPM') ? pct(v, lg, k === 'REV_G') : (k === 'EPS' ? num(v, 2, lg) + (lg === 'fr' ? ' $' : ' $') : fmtBig(v, lg));
      rows.push([L[k], s]);
    });
    return rows;
  }

  function renderHaikuCard(h, kicker, lg) {
    var card = $('haikuCard');
    card.setAttribute('data-dynamic', '1');
    card.querySelector('.haiku-kicker').textContent = kicker;
    var syl = h.syl;
    $('haikuStandaloneLines').innerHTML = h.lines.map(function (l, i) { return '<div class="hl"><span class="syl">' + esc(syl[i]) + '</span><span>' + esc(l) + '</span></div>'; }).join('');
    $('haikuDurBadge').textContent = lg === 'fr' ? 'voix FR' : 'voice EN';
    $('haikuProgressBar').style.width = '0%';
    $('haikuPlayBtn').disabled = false;
    setHaikuState(false);
  }

  function renderDynamic(e) {
    takeSnapshot();
    stopAllSpeech();
    var lg = lang();
    current = e; e.haikuLang = lg;
    var h, title, sub, kpis = '', numbers = '', md = '', script = '', left = '', right = '', leftLbl, rightLbl, imgMeta = '';
    var srcNote = lg === 'fr' ? 'Données lues directement dans les fichiers du Hub · aucun chiffre imputé' : 'Data read directly from the Hub data files · no figure imputed';

    if (e.kind === 'finance') {
      h = financeHaiku(e, lg, variant);
      title = e.name + ' (' + e.ticker + ') — ' + (lg === 'fr' ? 'Dossier Finance S&P 500' : 'S&P 500 Finance Dossier');
      sub = [e.sector, e.industry, e.exch, e.indexes].filter(Boolean).join(' · ') + ' · ' + srcNote;
      kpis = kpi(lg === 'fr' ? 'Clôture ' + e.d0 : 'Close ' + e.d0, num(e.first, 2, lg), 'T₀') +
        kpi(lg === 'fr' ? 'Clôture ' + e.d1 : 'Close ' + e.d1, num(e.last, 2, lg), 'T₁') +
        kpi(lg === 'fr' ? 'Variation T₀ → T₁' : 'Change T₀ → T₁', pct(e.chgPct, lg, true), '') +
        (e.fund && e.fund.sec ? kpi(lg === 'fr' ? 'Revenus (SEC)' : 'Revenue (SEC)', e.fund.sec.REV == null ? '[INCOMPLET]' : fmtBig(e.fund.sec.REV, lg), e.fund.sec.REV_G == null ? '' : (lg === 'fr' ? 'croissance ' : 'growth ') + pct(e.fund.sec.REV_G, lg, true)) : '') +
        (e.fund && e.fund.sec ? kpi(lg === 'fr' ? 'Résultat net (SEC)' : 'Net income (SEC)', e.fund.sec.NET == null ? '[INCOMPLET]' : fmtBig(e.fund.sec.NET, lg), '') : '');
      numbers = JSON.stringify({ ticker: e.ticker, name: e.name, sector: e.sector, industry: e.industry, exchange: e.exch, close_T0: { date: e.d0, close: e.first }, close_T1: { date: e.d1, close: e.last }, change_pct: e.chgPct == null ? null : +(e.chgPct * 100).toFixed(2), volume_T1: e.vol1, sec_fundamentals: e.fund ? e.fund.sec : null, market_measures: e.fund ? e.fund.mkt : null }, null, 2);
      var fr = fundRows(e, lg);
      md = '# ' + e.name + ' (' + e.ticker + ')\n\n' + (lg === 'fr' ? 'Secteur' : 'Sector') + ' : ' + (e.sector || '[INCOMPLET]') + ' · ' + (lg === 'fr' ? 'Industrie' : 'Industry') + ' : ' + (e.industry || '[INCOMPLET]') + '\n' +
        (lg === 'fr' ? 'Place' : 'Exchange') + ' : ' + (e.exch || '[INCOMPLET]') + (e.indexes ? ' · ' + e.indexes : '') + '\n' + (e.website ? 'Site : ' + e.website + '\n' : '') +
        '\n## ' + (lg === 'fr' ? 'Cours (Hub · S&P 500)' : 'Prices (Hub · S&P 500)') + '\n- ' + e.d0 + ' : ' + num(e.first, 2, lg) + '\n- ' + e.d1 + ' : ' + num(e.last, 2, lg) + '\n- ' + (lg === 'fr' ? 'Variation' : 'Change') + ' : ' + pct(e.chgPct, lg, true) + '\n' +
        (fr.length ? '\n## ' + (lg === 'fr' ? 'Fondamentaux SEC EDGAR' : 'SEC EDGAR fundamentals') + '\n' + fr.map(function (r) { return '- ' + r[0] + ' : ' + r[1]; }).join('\n') + '\n' : '\n## SEC EDGAR\n- [INCOMPLET]\n') +
        '\n## Haïku\n> ' + h.lines.join('\n> ');
      leftLbl = lg === 'fr' ? 'Identité (fichiers du Hub)' : 'Identity (Hub files)';
      left = '<li><strong>' + esc(e.name) + '</strong> — <span class="dim">' + esc(e.ticker) + '</span></li>' +
        '<li>' + esc(lg === 'fr' ? 'Secteur' : 'Sector') + ' : <span class="dim">' + esc(e.sector || '[INCOMPLET]') + '</span></li>' +
        '<li>' + esc(lg === 'fr' ? 'Industrie' : 'Industry') + ' : <span class="dim">' + esc(e.industry || '[INCOMPLET]') + '</span></li>' +
        (e.fund && e.fund.country ? '<li>' + esc(lg === 'fr' ? 'Pays' : 'Country') + ' : <span class="dim">' + esc(e.fund.country) + '</span></li>' : '');
      rightLbl = lg === 'fr' ? 'Sources de données (Hub)' : 'Data sources (Hub)';
      right = '<li>um/js/data-spx-meta.js + data-spx-objs-00..02.js — ' + esc(lg === 'fr' ? 'clôtures et volumes' : 'closes and volumes') + ' ' + esc(e.d0) + ' → ' + esc(e.d1) + '</li>' +
        (e.website ? '<li><a href="' + esc(e.website) + '" target="_blank" rel="noopener">' + esc(lg === 'fr' ? 'Site officiel' : 'Official site') + '</a> <span class="dim">(' + esc(e.websiteSource || '') + ')</span></li>' : '') +
        (e.fund ? '<li>um/noyau/sec_fundamentals.json — ' + esc(e.secSource || '') + ' · ' + esc((e.secFetched || '').slice(0, 10)) + '</li>' : '<li>SEC EDGAR — [INCOMPLET]</li>');
      imgMeta = lg === 'fr' ? 'Courbe des clôtures publiées, tracée depuis um/js/data-spx-*.js' : 'Published closes curve, drawn from um/js/data-spx-*.js';
      script = (lg === 'fr' ? 'Dossier Finance. ' : 'Finance dossier. ') + e.name + ', ' + e.ticker + '. ' +
        (e.sector ? (lg === 'fr' ? 'Secteur ' : 'Sector ') + e.sector + '. ' : '') +
        (lg === 'fr' ? 'Clôture du ' : 'Close on ') + e.d0 + ' : ' + num(e.first, 2, lg) + '. ' + (lg === 'fr' ? 'Clôture du ' : 'Close on ') + e.d1 + ' : ' + num(e.last, 2, lg) + '. ' +
        (e.chgPct != null ? (lg === 'fr' ? 'Variation : ' : 'Change: ') + pct(e.chgPct, lg, true) + '. ' : '') +
        (e.fund && e.fund.sec && e.fund.sec.REV != null ? (lg === 'fr' ? 'Revenus SEC : ' : 'SEC revenue: ') + fmtBig(e.fund.sec.REV, lg) + '. ' : '');
    } else if (e.kind === 'nhl-player') {
      var p = e.p;
      e.posName = posName(p.pos, lg);
      h = playerHaiku(e, lg, variant);
      title = p.n + ' — ' + (lg === 'fr' ? 'Dossier LNH · joueur' : 'NHL Dossier · player');
      sub = [e.teamName, e.posName, p.nat].filter(Boolean).join(' · ') + ' · ' + srcNote;
      var stL = e.seasons[e.seasons.length - 1], st = (p.st && p.st[stL]) || {};
      var sl = stL.slice(0, 4) + '-' + stL.slice(6);
      if (p.pos === 'G') {
        kpis = kpi(lg === 'fr' ? 'Matchs joués ' + sl : 'Games played ' + sl, st.gp, '') + kpi(lg === 'fr' ? 'Victoires' : 'Wins', st.w, '') + kpi(lg === 'fr' ? 'Moyenne de buts alloués' : 'Goals-against avg', num(st.gaa, 2, lg), '') + kpi(lg === 'fr' ? '% arrêts' : 'Save %', st.svp == null ? null : num(st.svp, 3, lg), '');
      } else {
        kpis = kpi(lg === 'fr' ? 'Matchs joués ' + sl : 'Games played ' + sl, st.gp, '') + kpi(lg === 'fr' ? 'Buts' : 'Goals', st.g, '') + kpi(lg === 'fr' ? 'Passes' : 'Assists', st.a, '') + kpi('Points', st.p, '') + kpi('+/-', st.pm, '');
      }
      numbers = JSON.stringify({ id: p.id, name: p.n, team: e.code, position: p.pos, nationality: p.nat, birth: { date: p.bd, city: p.city, region: p.br, country: p.bc }, shoots: p.shoots, draft: { year: p.dy, round: p.dr, overall: p.dov }, stats: p.st }, null, 2);
      md = '# ' + p.n + '\n\n' + (p.d || '') + '\n\n## ' + (lg === 'fr' ? 'Fiche' : 'Card') + '\n- ' + (lg === 'fr' ? 'Équipe' : 'Team') + ' : ' + (e.teamName || '[INCOMPLET]') + ' (' + e.code + ')\n- Position : ' + e.posName + '\n- ' + (lg === 'fr' ? 'Naissance' : 'Born') + ' : ' + (p.bd || '[INCOMPLET]') + ' · ' + [p.city, p.br, p.bc].filter(Boolean).join(', ') +
        '\n- ' + (lg === 'fr' ? 'Taille / poids' : 'Height / weight') + ' : ' + (p.hcm ? p.hcm + ' cm' : '[INCOMPLET]') + ' / ' + (p.wkg ? p.wkg + ' kg' : '[INCOMPLET]') + '\n- ' + (lg === 'fr' ? 'Tir' : 'Shoots') + ' : ' + (p.shoots || '[INCOMPLET]') +
        '\n\n## Haïku\n> ' + h.lines.join('\n> ');
      leftLbl = lg === 'fr' ? 'Identité (fichiers LNH du Hub)' : 'Identity (Hub NHL files)';
      left = '<li><strong>' + esc(p.n) + '</strong> — <span class="dim">' + esc(e.teamName) + ' · ' + esc(e.posName) + '</span></li><li>' + esc(lg === 'fr' ? 'Nationalité' : 'Nationality') + ' : <span class="dim">' + esc(p.nat || '[INCOMPLET]') + '</span></li>';
      rightLbl = lg === 'fr' ? 'Sources de données (Hub)' : 'Data sources (Hub)';
      right = '<li>um/js/data-nhl-players-00..01.js — ' + esc(p.src || '') + '</li><li><a href="https://www.nhl.com/player/' + esc(p.id) + '" target="_blank" rel="noopener">nhl.com/player/' + esc(p.id) + '</a></li>';
      imgMeta = lg === 'fr' ? 'Pas de série graphique pour ce joueur dans les fichiers du Hub' : 'No chart series for this player in the Hub files';
      script = (lg === 'fr' ? 'Dossier LNH. ' : 'NHL dossier. ') + p.n + '. ' + (p.d || '');
    } else if (e.kind === 'nhl-team') {
      h = teamHaiku(e, lg, variant);
      title = e.name + ' (' + e.code + ') — ' + (lg === 'fr' ? 'Dossier LNH · équipe' : 'NHL Dossier · team');
      sub = [e.conf, e.div].filter(Boolean).join(' · ') + ' · ' + srcNote;
      var ss = Object.keys(e.st).sort(), ls = ss[ss.length - 1], ts = e.st[ls] || {};
      var sl2 = ls ? ls.slice(0, 4) + '-' + ls.slice(6) : '';
      kpis = kpi('MJ · GP ' + sl2, ts.gp, '') + kpi(lg === 'fr' ? 'Victoires' : 'Wins', ts.w, '') + kpi(lg === 'fr' ? 'Défaites' : 'Losses', ts.l, '') + kpi(lg === 'fr' ? 'Prolongation' : 'OT losses', ts.ot, '') + kpi('Points', ts.pts, '') + kpi(lg === 'fr' ? 'Buts pour / contre' : 'Goals for / against', ts.gf != null ? ts.gf + ' / ' + ts.ga : null, '');
      numbers = JSON.stringify({ team: e.code, name: e.name, conference: e.conf, division: e.div, stats: e.st }, null, 2);
      md = '# ' + e.name + ' (' + e.code + ')\n\n' + [e.conf, e.div].filter(Boolean).join(' · ') + '\n\n' + ss.map(function (s) { var x = e.st[s]; return '- ' + s + ' : ' + x.gp + ' MJ · ' + x.w + ' V · ' + x.l + ' D · ' + x.ot + ' DP · ' + x.pts + ' pts · ' + x.gf + ' BP / ' + x.ga + ' BC'; }).join('\n') + '\n\n## Haïku\n> ' + h.lines.join('\n> ');
      leftLbl = lg === 'fr' ? 'Structure (fichiers LNH du Hub)' : 'Structure (Hub NHL files)';
      left = '<li><strong>' + esc(e.name) + '</strong> — <span class="dim">' + esc(e.code) + '</span></li><li>' + esc(e.conf || '') + ' · ' + esc(e.div || '') + '</li>';
      rightLbl = lg === 'fr' ? 'Sources de données (Hub)' : 'Data sources (Hub)';
      right = '<li>um/js/data-nhl-meta.js (teamStats) · um/js/data-nhl-structure.js</li>';
      imgMeta = lg === 'fr' ? 'Pas de série graphique pour cette équipe dans les fichiers du Hub' : 'No chart series for this team in the Hub files';
      script = (lg === 'fr' ? 'Dossier LNH. ' : 'NHL dossier. ') + e.name + '. ' + (ts.pts != null ? ts.pts + ' points, ' + sl2 + '.' : '');
    } else {
      h = customHaiku(e.name, e.notes, lg, variant);
      title = (e.name || (lg === 'fr' ? 'Résultat' : 'Result')) + ' — ' + (lg === 'fr' ? 'Dossier du résultat' : 'Result dossier');
      sub = (e.universeLabel ? e.universeLabel + ' · ' : '') + (lg === 'fr' ? 'Résultat libre : seuls le titre et les notes fournis sont utilisés' : 'Custom result: only the provided title and notes are used');
      kpis = kpi(lg === 'fr' ? 'Sujet' : 'Subject', e.name || '—', e.cls || '') + (e.universeLabel ? kpi(lg === 'fr' ? 'Univers' : 'Universe', e.universeLabel, '') : '');
      numbers = JSON.stringify({ title: e.name, notes: e.notes || null, universe: e.universeLabel || null, context: e.cls || null }, null, 2);
      md = '# ' + e.name + '\n\n' + (e.notes || '') + '\n\n## Haïku\n> ' + h.lines.join('\n> ');
      leftLbl = lg === 'fr' ? 'Résultat fourni' : 'Provided result';
      left = '<li><strong>' + esc(e.name) + '</strong></li>' + (e.cls ? '<li><span class="dim">' + esc(e.cls) + '</span></li>' : '');
      rightLbl = lg === 'fr' ? 'Origine' : 'Origin';
      right = '<li>' + esc(e.hub ? (lg === 'fr' ? 'Hub · dernier résultat sélectionné' : 'Hub · last selected result') : (lg === 'fr' ? 'Saisie / lien URL' : 'Input / URL link')) + '</li>';
      imgMeta = lg === 'fr' ? 'Aucune donnée graphique fournie pour ce résultat' : 'No chart data provided for this result';
      script = (lg === 'fr' ? 'Dossier du résultat. ' : 'Result dossier. ') + e.name + '. ' + (e.notes || '');
    }
    e.haiku = h;
    script += (lg === 'fr' ? ' Haïku de clôture. ' : ' Closing haiku. ') + h.lines.join(' ');
    e.briefScript = script;

    if (secHead()) secHead().textContent = (lg === 'fr' ? '1. Banc d’essai du protocole en direct — Dossier : ' : '1. Live Protocol Bench-Test — Dossier: ') + (e.kind === 'finance' ? e.name + ' (' + e.ticker + ')' : e.name);
    $('benchTimingSummary').textContent = (lg === 'fr' ? 'Généré depuis le résultat · ' : 'Generated from result · ') + new Date().toLocaleTimeString(lg === 'fr' ? 'fr-CA' : 'en-US');
    $('benchCompanyTitle').textContent = title;
    $('benchCompanySub').textContent = sub;
    $('benchKpis').innerHTML = kpis;
    $('statusNumbers').className = 'badge b-candidate'; $('statusNumbers').textContent = lg === 'fr' ? 'Données du Hub' : 'Hub data';
    $('metaNumbers').textContent = srcNote;
    $('duckSqlBox').textContent = e.kind === 'finance' ? 'um/js/data-spx-*.js · um/noyau/sec_fundamentals.json' : e.kind === 'custom' ? (lg === 'fr' ? 'Résultat fourni' : 'Provided result') : 'um/js/data-nhl-*.js';
    $('duckJsonBox').textContent = numbers;
    $('statusImages').className = 'badge b-candidate'; $('statusImages').textContent = e.kind === 'finance' ? (lg === 'fr' ? 'Courbe du Hub' : 'Hub curve') : '—';
    $('metaImages').textContent = imgMeta;
    if (e.kind === 'finance') { drawSeries(e); dynCanvas.hidden = false; chartImg.hidden = true; } else { dynCanvas.hidden = true; chartImg.hidden = true; }
    $('ocrJsonBox').textContent = '';
    $('statusText').className = 'badge b-candidate'; $('statusText').textContent = lg === 'fr' ? 'Généré' : 'Generated';
    $('metaText').textContent = lg === 'fr' ? 'Dossier structuré depuis les données réelles du résultat' : 'Structured dossier from the real result data';
    $('dossierMdBox').textContent = md;
    $('statusSounds').className = 'badge b-candidate'; $('statusSounds').textContent = 'speechSynthesis';
    $('metaSounds').textContent = lg === 'fr' ? 'Lecture vocale du navigateur (FR/EN), indépendante du Haïku' : 'Browser speech (FR/EN), independent of the Haïku';
    try { benchAudio.pause(); } catch (x) {}
    benchAudio.hidden = true;
    briefBtn.hidden = false;
    $('audioScriptBox').innerHTML = '<strong>' + (lg === 'fr' ? 'Texte du briefing lu (+ Haïku de clôture) :' : 'Spoken Briefing Script (+ Closing Haiku):') + '</strong><br>' + esc(script);
    $('dlXlsxBtn').hidden = true; $('dlMp3Btn').hidden = true;
    var L = labelEls(); if (L[0]) L[0].textContent = leftLbl; if (L[1]) L[1].textContent = rightLbl;
    $('leadershipList').innerHTML = left;
    $('sourcesList').innerHTML = right;
    renderHaikuCard(h, (e.kind === 'finance' ? e.ticker + ' · ' : '') + (e.kind === 'finance' ? e.shortName : e.name) + ' · ' + (lg === 'fr' ? 'Joyau de clôture' : 'Closing Jewel') + ' · ' + h.syl.join(' · '), lg);
    regen.hidden = false;
    updateShareLink(e);
    panel.setAttribute('data-dossier', e.kind);
    setStatus((lg === 'fr' ? 'Dossier affiché : ' : 'Showing dossier: ') + (e.kind === 'finance' ? e.ticker + ' · ' + e.name : e.name) +
      (h.lines.indexOf('[INCOMPLET]') >= 0 ? (lg === 'fr' ? ' · pas dans les données du Hub : ajoute des notes pour le Haïku' : ' · not in the Hub data: add notes for its Haïku') : ''));
    try { window.dispatchEvent(new CustomEvent('um-dossier')); } catch (er) {} /* the Court Wake panel follows the open dossier */
  }

  function updateShareLink(e) {
    var q = new URLSearchParams();
    if (!e) q.set('ticker', 'NVDA');
    else if (e.kind === 'finance') { q.set('ticker', e.ticker); q.set('universe', 'spx'); }
    else if (e.kind === 'nhl-player') { q.set('subject', e.name); q.set('universe', 'nhl-player'); }
    else if (e.kind === 'nhl-team') { q.set('subject', e.code); q.set('universe', 'nhl-team'); }
    else { q.set('title', e.name); if (e.notes) q.set('summary', e.notes); q.set('universe', 'custom'); }
    $('rlShareLink').href = location.pathname + '?' + q.toString();
  }

  function restoreNvidia() {
    if (!snap) { current = null; return; }
    stopAllSpeech();
    current = null;
    SNAP_IDS.forEach(function (id) { var el = $(id); if (el && snap[id] != null) el.innerHTML = snap[id]; });
    if (secHead()) secHead().textContent = snapHead;
    var L = labelEls(); if (L[0]) L[0].textContent = snapLabels[0]; if (L[1]) L[1].textContent = snapLabels[1];
    chartImg.hidden = false; dynCanvas.hidden = true;
    benchAudio.hidden = false; briefBtn.hidden = true;
    $('dlXlsxBtn').hidden = false; $('dlMp3Btn').hidden = false;
    var card = $('haikuCard'); card.removeAttribute('data-dynamic');
    card.querySelector('.haiku-kicker').textContent = snap.kicker;
    if (nvdaHaikuSrc) $('haikuAudio').src = nvdaHaikuSrc;
    $('haikuPlayBtn').disabled = !$('haikuAudio').getAttribute('src');
    regen.hidden = true;
    panel.setAttribute('data-dossier', 'nvidia');
    updateShareLink(null);
    setStatus(lang() === 'fr' ? 'Dossier de référence : NVIDIA FY2026' : 'Reference dossier: NVIDIA FY2026');
    try { window.dispatchEvent(new CustomEvent('um-lang-change', { detail: {} })); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('um-dossier')); } catch (e) {}
  }

  async function generate(p, why) {
    if (!p) { setStatus(lang() === 'fr' ? 'Aucun résultat reçu du Hub pour l’instant' : 'No result received from the Hub yet'); return; }
    var subj = String(p.ticker || p.subject || p.title || p.summary || '').trim();
    if (!subj) { setStatus(lang() === 'fr' ? 'Résultat vide' : 'Empty result'); return; }
    if (/^(nvda|nvidia|nvidia corporation)$/i.test(subj) && !p.custom && String(p.universe || '') !== 'custom') { restoreNvidia(); return; }
    setStatus(lang() === 'fr' ? 'Génération…' : 'Generating…');
    try {
      variant = 0;
      var e = await resolve(p, p.universe);
      renderDynamic(e);
      if (why) $('rlStatus').textContent += ' · ' + why;
    } catch (err) {
      console.error('dynamic dossier failed', err);
      setStatus('Erreur : ' + String(err && err.message || err));
    }
  }

  /* ---------------- events ---------------- */
  $('rlRefreshBtn').addEventListener('click', function () {
    var p = storedPayload();
    if (!p) { setStatus(lang() === 'fr' ? 'Aucun résultat du Hub en mémoire (localStorage um_last_result vide)' : 'No Hub result stored yet (localStorage um_last_result empty)'); return; }
    generate(p, lang() === 'fr' ? 'depuis le dernier résultat du Hub' : 'from last Hub result');
  });
  $('rlNvidiaBtn').addEventListener('click', restoreNvidia);
  $('rlGenBtn').addEventListener('click', function () {
    var uni = $('rlUniverse').value;
    var pick = $('rlPick').value.trim();
    var custom = $('rlCustom').value.trim();
    if (uni === 'custom' || (!pick && custom)) {
      var lines = custom || pick;
      var ls = lines.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
      var ttl = pick && custom ? pick : (ls[0] || '');
      var rest = (pick && custom) ? ls : ls.slice(1);
      generate({ title: ttl, summary: rest.join('\n'), universe: 'custom', custom: true });
      return;
    }
    if (!pick) return;
    generate({ subject: pick, universe: uni === 'auto' ? '' : uni });
  });
  $('rlPick').addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); $('rlGenBtn').click(); } });
  regen.addEventListener('click', function () {
    if (!current) return;
    stopAllSpeech();
    variant += 1;
    renderDynamic(current);
  });

  // Standalone Haïku Play: prerecorded NVIDIA track by default, speech for generated dossiers.
  $('haikuPlayBtn').addEventListener('click', function (ev) {
    if (!current) return;
    ev.stopImmediatePropagation(); ev.preventDefault();
    if (speech.haiku && window.speechSynthesis && window.speechSynthesis.speaking) { stopAllSpeech(); return; }
    speak(current.haiku.lines.join('. '), 'haiku');
  }, true);
  briefBtn.addEventListener('click', function () {
    if (!current) return;
    if (speech.brief && window.speechSynthesis && window.speechSynthesis.speaking) { stopAllSpeech(); return; }
    speak(current.briefScript, 'brief');
  });
  benchAudio.addEventListener('play', function () { if (window.speechSynthesis) window.speechSynthesis.cancel(); });

  // Live follow: Hub publishes um_last_result + BroadcastChannel('um-result'); iframes can postMessage.
  function liveOn() { return $('rlLive').checked; }
  try {
    var bc = new BroadcastChannel('um-result');
    bc.onmessage = function (ev) { if (liveOn() && ev.data) generate(parsePayload(ev.data), 'Hub · live'); };
  } catch (e) {}
  window.addEventListener('storage', function (ev) { if (ev.key === LS_KEY && liveOn() && ev.newValue) generate(parsePayload(ev.newValue), 'Hub · live'); });
  window.addEventListener('message', function (ev) {
    var d = ev.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'um-result' && d.payload && liveOn()) generate(parsePayload(d.payload), 'postMessage');
  });
  window.addEventListener('um-lang-change', function () {
    if (current) { var c = current; setTimeout(function () { if (current === c) renderDynamic(c); }, 80); }
  });

  // datalist options
  $('rlUniverse').addEventListener('change', fillList);
  function fillList() {
    var uni = $('rlUniverse').value, dl = $('rlPickList');
    dl.innerHTML = '';
    var add = function (v, label) { var o = document.createElement('option'); o.value = v; if (label) o.label = label; dl.appendChild(o); };
    if (uni === 'nhl-player' || uni === 'nhl-team') {
      loadNhl().then(function (nhl) {
        if ($('rlUniverse').value !== uni) return;
        if (uni === 'nhl-team') Object.keys(nhl.teams).sort().forEach(function (k) { add(k, teamNameOf(nhl, k, '20252026')); });
        else nhl.players.map(function (p) { return p.n; }).sort().forEach(function (n) { add(n); });
      }).catch(function () {});
    } else if (uni !== 'custom') {
      loadSpx().then(function (spx) {
        if (!spx || ($('rlUniverse').value !== uni)) return;
        var links = (window.COMPANY_LINKS && window.COMPANY_LINKS.companies) || [];
        spx.objs.map(function (o) { return o.t; }).sort().forEach(function (t) { var l = links.find(function (c) { return c.ticker === t; }); add(t, l ? l.name : ''); });
      }).catch(function () {});
    }
  }

  function boot() {
    takeSnapshot();
    panel.setAttribute('data-dossier', 'nvidia');
    updateShareLink(null);
    fillList();
    var up = urlPayload();
    if (up) generate(up, 'URL');
    else setStatus(lang() === 'fr' ? 'Dossier de référence : NVIDIA FY2026' : 'Reference dossier: NVIDIA FY2026');
  }
  // Wait until the NVIDIA bench artifacts are rendered so the snapshot is complete.
  var tries = 0;
  (function waitReady() {
    var ready = $('benchKpis').children.length > 0 && ($('haikuAudio').getAttribute('src') || tries > 60);
    if (ready || tries > 80) { boot(); return; }
    tries++; setTimeout(waitReady, 100);
  })();

  window.UM_DYN_DOSSIER = { generate: generate, restoreNvidia: restoreNvidia, current: function () { return current; }, syll: syll };
})();
