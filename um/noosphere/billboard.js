/* um/noosphere/billboard.js — Noosphère : panneau d'affichage des dix nouvelles les plus importantes.
   Éric, voix, 2 janv. 2027, 2 h 32 (Toronto) : « a billboard of the most important news, ten headlines on a billboard ».
   Ligne directrice : un champ texte ; vide = les dix premières mondiales ; rempli = les dix cases se réorganisent sur ce sujet.
   Source : GDELT 2.0 DOC API (api.gdeltproject.org, sans clé, CORS ouvert), la même source GDELT que les comptages de la Noosphère.
   Aucun titre inventé : si la lecture échoue, le panneau affiche « No data ». */
(function () {
  'use strict';
  var API = 'https://api.gdeltproject.org/api/v2/doc/doc';
  var board = document.getElementById('um-billboard');
  if (!board) return;
  var slotsEl = document.getElementById('bb-slots');
  var statusEl = document.getElementById('bb-status');
  var detailEl = document.getElementById('bb-detail');
  var form = document.getElementById('bb-form');
  var input = document.getElementById('bb-guideline');
  var clearBtn = document.getElementById('bb-clear');
  var cache = {};
  var runId = 0;
  var current = null; /* {guideline, stories, meta} */

  /* ---------- texte ---------- */
  var STOP = {};
  ("a an the and or but of to in on at by for with from as is are was were be been being it its this that these those has have had " +
   "will would can could may might says said say after before over into about up out new more most than not no he she they we you i " +
   "his her their our who what which when where why how also amid vs s us u com news live updates video photos watch report reports")
    .split(' ').forEach(function (w) { STOP[w] = 1; });
  function stem(w) {
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 4 && /es$/.test(w) && !/ses$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function toks(title) {
    var t = String(title || '');
    var bar = t.indexOf(' | '); if (bar > 0) t = t.slice(0, bar);          /* « … | NewsRadio WKCY » */
    t = t.replace(/\s[\u2013\u2014-]\s[^\u2013\u2014-]{2,30}$/, '');        /* « … – Ghanamma.com » */
    var w = t.toLowerCase().replace(/[\u2019']/g, '').replace(/\./g, '').match(/[a-z0-9]+/g) || [];
    return w.filter(function (x) { return !STOP[x] && x.length > 1; }).map(stem);
  }
  function normTitle(t) { return String(t || '').toLowerCase().replace(/\W+/g, ' ').trim(); }

  /* ---------- lecture GDELT ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stamp(d) { return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + '00'; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function getJSON(url) {
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
    return fetch(url, { cache: 'no-store', signal: ctl ? ctl.signal : undefined }).then(function (r) {
      clearTimeout(to);
      if (!r.ok) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; }
      return r.text();
    }).then(function (t) {
      try { return JSON.parse(t); } catch (e) { var err = new Error('GDELT answer is not JSON'); err.status = 429; throw err; }
    });
  }
  /* une requête à la fois, au moins 5,5 s entre deux (limite GDELT : une toutes les 5 s) ; nouvel essai si 429 */
  var chain = Promise.resolve(), lastCall = 0;
  function polite(url) {
    var p = chain.then(function attempt() {
      var wait = Math.max(0, lastCall + 5500 - Date.now());
      return sleep(wait).then(function () { lastCall = Date.now(); return getJSON(url); });
    });
    chain = p.catch(function () {});
    return p;
  }
  function withRetry(url, tries, id) {
    return polite(url).catch(function (e) {
      if (tries <= 1 || id !== runId) throw e;
      statusEl.textContent = 'GDELT is busy (' + (e.status || e.message) + '), retrying…';
      return sleep(6500).then(function () { return withRetry(url, tries - 1, id); });
    });
  }
  function url(q, extra) {
    return API + '?query=' + encodeURIComponent(q) + '&mode=artlist&format=json&maxrecords=250' + extra;
  }
  /* Mondial : GDELT rend au plus 250 articles par requête. Deux lectures de 24 h, espacées : sort=hybridrel (pertinence hybride de GDELT,
     répartie sur la journée) puis sort=datedesc (les plus récents). Les doublons (même domaine, même titre) sont retirés. */
  function globalQueries() {
    return [url('sourcelang:english', '&timespan=24h&sort=hybridrel'), url('sourcelang:english', '&timespan=24h&sort=datedesc')];
  }
  function guidelineQuery(g) {
    var words = g.replace(/["()]/g, ' ').trim().split(/\s+/).filter(Boolean);
    var q = words.map(function (w) { return w.length < 3 ? '"' + w + '"' : w; }).join(' ');
    return [url(q + ' sourcelang:english', '&timespan=24h&sort=hybridrel'), url(q + ' sourcelang:english', '&timespan=24h&sort=datedesc')];
  }

  /* ---------- regroupement en sujets ---------- */
  var THR = 0.3;
  function dedupe(arts) {
    var seen = {}, out = [];
    arts.forEach(function (a) {
      if (!a || !a.title || !a.url) return;
      var k = a.domain + '|' + normTitle(a.title);
      if (seen[k]) return;
      seen[k] = 1; out.push(a);
    });
    return out;
  }
  function cluster(arts) {
    var T = arts.map(function (a) { return new Set(toks(a.title)); });
    var df = {};
    T.forEach(function (s) { s.forEach(function (t) { df[t] = (df[t] || 0) + 1; }); });
    var N = arts.length, idf = {};
    Object.keys(df).forEach(function (t) { idf[t] = Math.log((N + 1) / (df[t] + 0.5)); });
    function wsum(s) { var v = 0; s.forEach(function (t) { v += idf[t]; }); return v; }
    function sim(A, B) {
      var inter = [], n = 0;
      A.forEach(function (t) { if (B.has(t)) { inter.push(t); n++; } });
      if (n < 2) return 0;
      var wi = 0; inter.forEach(function (t) { wi += idf[t]; });
      return wi / Math.max(1e-9, Math.min(wsum(A), wsum(B)));
    }
    var cl = [];
    arts.forEach(function (a, i) {
      var best = -1, bs = 0;
      cl.forEach(function (c, ci) { var s = sim(T[i], c.prof); if (s > bs) { bs = s; best = ci; } });
      if (best >= 0 && bs >= THR) {
        var c = cl[best]; c.m.push(i);
        T[i].forEach(function (t) { c.cnt[t] = (c.cnt[t] || 0) + 1; });
        var prof = new Set(), need = Math.max(1, 0.25 * c.m.length);
        Object.keys(c.cnt).forEach(function (t) { if (c.cnt[t] >= need) prof.add(t); });
        c.prof = prof;
      } else {
        var cnt = {}; T[i].forEach(function (t) { cnt[t] = 1; });
        cl.push({ m: [i], prof: new Set(T[i]), cnt: cnt });
      }
    });
    return { cl: cl, T: T, idf: idf };
  }
  function uniq(list) { var s = {}; list.forEach(function (x) { if (x) s[x] = 1; }); return Object.keys(s); }
  function stories(arts) {
    var r = cluster(arts), T = r.T, idf = r.idf;
    var out = r.cl.map(function (c) {
      var m = c.m;
      var domains = uniq(m.map(function (i) { return arts[i].domain; }));
      var countries = uniq(m.map(function (i) { return arts[i].sourcecountry; }));
      var S = domains.length, C = countries.length;
      /* titre représentatif : celui qui ressemble le plus aux autres titres du sujet ; à égalité, le plus récent */
      var best = m[0], bs = -1;
      m.forEach(function (i) {
        var s = 0;
        m.forEach(function (j) {
          if (i === j) return;
          T[i].forEach(function (t) { if (T[j].has(t)) s += idf[t]; });
        });
        if (s > bs + 1e-9 || (Math.abs(s - bs) < 1e-9 && arts[i].seendate > arts[best].seendate)) { bs = s; best = i; }
      });
      var rep = arts[best];
      /* l'autre côté : une source d'un autre pays que le titre représentatif, au titre le plus proche */
      var other = null, os = -1;
      m.forEach(function (i) {
        if (!arts[i].sourcecountry || arts[i].sourcecountry === rep.sourcecountry || arts[i].domain === rep.domain) return;
        var s = 0, shared = 0; T[i].forEach(function (t) { if (T[best].has(t)) { s += idf[t]; shared++; } });
        if (shared >= 2 && s > os) { os = s; other = arts[i]; } /* au moins deux mots communs avec le titre représentatif */
      });
      var latest = m.map(function (i) { return arts[i].seendate; }).sort().pop();
      return {
        score: S * (1 + Math.log(Math.max(C, 1))), sources: S, countries: C, articles: m.length,
        domains: domains, countryList: countries.sort(), rep: rep, other: other, latest: latest,
        members: m.map(function (i) { return arts[i]; })
      };
    });
    out.sort(function (a, b) { return b.score - a.score || b.sources - a.sources || b.articles - a.articles; });
    return out;
  }

  /* ---------- affichage ---------- */
  function fmtTime(sd) { /* 20270102T071500Z → heure de Toronto */
    var m = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})/.exec(sd || '');
    if (!m) return '';
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]));
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(d) + ' Toronto';
    } catch (e) { return sd; }
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function link(a, text) {
    var l = el('a', 'bb-link', text || a.title);
    l.href = a.url; l.target = '_blank'; l.rel = 'noopener noreferrer';
    l.addEventListener('click', function (ev) { ev.stopPropagation(); });
    return l;
  }
  function cleanTitle(t) { return String(t || '').replace(/\s+/g, ' ').trim(); }

  function render(res) {
    current = res;
    slotsEl.textContent = '';
    closeDetail(false);
    var top = res.stories.slice(0, 10);
    top.forEach(function (s, k) {
      var li = el('li', 'bb-slot');
      li.tabIndex = 0;
      li.setAttribute('role', 'button');
      li.setAttribute('aria-label', 'Rank ' + (k + 1) + ': ' + cleanTitle(s.rep.title));
      li.appendChild(el('span', 'bb-rank', String(k + 1)));
      var body = el('div', 'bb-body');
      body.appendChild(el('div', 'bb-head', cleanTitle(s.rep.title)));
      var meta = el('div', 'bb-meta');
      var src = el('span', 'bb-src');
      src.appendChild(document.createTextNode(s.sources + (s.sources > 1 ? ' sources · ' : ' source · ')));
      src.appendChild(link(s.rep, s.rep.domain));
      meta.appendChild(src);
      meta.appendChild(el('span', 'bb-cty', s.countries + (s.countries > 1 ? ' countries' : ' country') + (s.countryList.length ? ' (' + s.countryList.join(', ') + ')' : '')));
      meta.appendChild(el('time', 'bb-time', fmtTime(s.latest)));
      body.appendChild(meta);
      if (s.other) {
        var o = el('div', 'bb-other');
        o.appendChild(document.createTextNode('Other side · ' + s.other.sourcecountry + ' · '));
        o.appendChild(link(s.other, s.other.domain));
        o.appendChild(document.createTextNode(' — ' + cleanTitle(s.other.title)));
        body.appendChild(o);
      }
      li.appendChild(body);
      li.addEventListener('click', function () { openDetail(s, k); });
      li.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openDetail(s, k); } });
      slotsEl.appendChild(li);
    });
    board.classList.toggle('bb-empty', top.length === 0);
    if (!top.length) {
      statusEl.textContent = 'No data: GDELT returned no article' + (res.guideline ? ' for “' + res.guideline + '”' : '') + ' in the last 24 h.';
    } else {
      statusEl.textContent = (res.guideline ? 'Focus: “' + res.guideline + '” · ' : 'World top ten · ') +
        res.meta.articles + ' articles read from GDELT (' + res.meta.what + ') · ' + res.stories.length + ' stories · ' +
        'score = sources × (1 + ln countries) · updated ' + fmtTime(stamp(new Date()).replace(/^(\d{8})(\d{6})$/, '$1T$2Z'));
      if (top.length < 10) statusEl.textContent += ' · only ' + top.length + ' stories found';
    }
  }
  function noData(msg) {
    current = null;
    slotsEl.textContent = '';
    closeDetail(false);
    board.classList.add('bb-empty');
    statusEl.textContent = 'No data: ' + msg + '. No headline is shown rather than an invented one.';
  }

  /* plongée : un clic ouvre le sujet (toutes ses sources) ; double-clic revient */
  function openDetail(s, k) {
    detailEl.textContent = '';
    detailEl.hidden = false;
    slotsEl.hidden = true;
    var h = el('div', 'bb-detail-head');
    h.appendChild(el('span', 'bb-rank', String(k + 1)));
    h.appendChild(el('div', 'bb-head', cleanTitle(s.rep.title)));
    detailEl.appendChild(h);
    detailEl.appendChild(el('p', 'bb-meta', s.sources + ' sources · ' + s.countries + ' countries (' + s.countryList.join(', ') + ') · ' + s.articles + ' articles · score ' + s.score.toFixed(2) + ' = ' + s.sources + ' × (1 + ln ' + Math.max(s.countries, 1) + ')'));
    var ul = el('ul', 'bb-members');
    s.members.slice().sort(function (a, b) { return a.seendate < b.seendate ? 1 : -1; }).forEach(function (a) {
      var li = el('li');
      li.appendChild(link(a, cleanTitle(a.title)));
      li.appendChild(el('span', 'bb-mm', ' · ' + a.domain + (a.sourcecountry ? ' · ' + a.sourcecountry : '') + ' · ' + fmtTime(a.seendate)));
      ul.appendChild(li);
    });
    detailEl.appendChild(ul);
    detailEl.appendChild(el('p', 'bb-back', 'Double-click to step back to the board.'));
    detailEl.scrollIntoView({ block: 'nearest' });
  }
  function closeDetail() {
    detailEl.hidden = true; detailEl.textContent = ''; slotsEl.hidden = false;
  }
  detailEl.addEventListener('dblclick', function () { closeDetail(); });
  board.addEventListener('dblclick', function (ev) { if (!detailEl.hidden) closeDetail(); });

  /* survol : l'élément survolé à 100 %, les autres à ~5 %, rien n'est caché */
  slotsEl.addEventListener('mouseover', function (ev) { if (ev.target.closest('.bb-slot')) slotsEl.classList.add('bb-hovering'); });
  slotsEl.addEventListener('mouseout', function (ev) { if (!ev.relatedTarget || !slotsEl.contains(ev.relatedTarget)) slotsEl.classList.remove('bb-hovering'); });

  /* ---------- cycle ---------- */
  function load(guideline) {
    var id = ++runId;
    var g = (guideline || '').trim();
    clearBtn.hidden = !g;
    var key = g.toLowerCase();
    if (cache[key]) { render(cache[key]); return; }
    slotsEl.textContent = ''; closeDetail();
    statusEl.textContent = 'Reading GDELT' + (g ? ' for “' + g + '”' : '') + '…';
    var qs = g ? guidelineQuery(g) : globalQueries();
    var arts = [], failed = 0, done = 0;
    qs.reduce(function (p, q) {
      return p.then(function () {
        if (id !== runId) return;
        return withRetry(q, 7, id).then(function (d) { arts = arts.concat((d && d.articles) || []); }, function () { failed++; })
          .then(function () { done++; if (id === runId && qs.length > 1) statusEl.textContent = 'Reading GDELT… ' + done + '/' + qs.length; });
      });
    }, Promise.resolve()).then(function () {
      if (id !== runId) return;
      var dd = dedupe(arts);
      if (!dd.length) { noData(failed ? 'GDELT could not be read (' + failed + ' of ' + qs.length + ' requests failed)' : 'GDELT returned no article' + (g ? ' for “' + g + '”' : '')); return; }
      var res = { guideline: g, stories: stories(dd), meta: { articles: dd.length, what: (g ? 'last 24 h, matching the focus' : '24 h, hybridrel + datedesc') + (failed ? ', ' + failed + ' of ' + qs.length + ' readings unavailable' : '') } };
      if (!failed) cache[key] = res;
      render(res);
    });
  }
  form.addEventListener('submit', function (ev) { ev.preventDefault(); load(input.value); });
  clearBtn.addEventListener('click', function () { input.value = ''; load(''); });
  input.addEventListener('search', function () { if (!input.value) load(''); });
  try { var saved = new URLSearchParams(location.search).get('focus'); if (saved) input.value = saved; } catch (e) {}
  load(input.value);
  window.__umBillboard = { load: load, state: function () { return current; } };
})();
