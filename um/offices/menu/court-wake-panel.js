/* um/offices/menu/court-wake-panel.js — the Court Wake panel of the Agent Menu (Claude, 28 Dec 2026). Engine: court-wake.js (pure).
   It follows the open dossier, reads ../feed/court-feed.json (written by the feed bots) and any reading typed here (kept in this page only).
   It prepares a packet; it never activates an agent. */
(function () {
  'use strict';
  var E = window.UM_COURT_WAKE, anchor = document.getElementById('benchPanel'); if (!E || !anchor || document.getElementById('courtWake')) return;
  var $ = function (id) { return document.getElementById(id); }, esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var agents = [], offices = {}, feed = [], feedNote = '', feedOk = false, shown = 0, typed = [], ref = null, R = null, who = 'bridget', variants = {}, open = -1, talking = false;

  var sec = document.createElement('section'); sec.id = 'courtWake'; sec.className = 'bench-panel'; sec.setAttribute('aria-label', 'Court Wake');
  sec.innerHTML = '<style>' +
    '#courtWake{margin:0 0 18px;scroll-margin-top:84px}#courtWake .cw-top{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;justify-content:space-between;margin-bottom:10px}#courtWake .cw-top h3{margin:0}' +
    '#courtWake .cw-sub{font-size:12px;color:var(--muted)}#courtWake .cw-stages{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}' +
    '#courtWake .cw-st{font:inherit;text-align:left;cursor:pointer;background:var(--bg-card);color:var(--parchment);border:1px solid var(--border);border-radius:8px;padding:7px 9px;min-width:0}' +
    '#courtWake .cw-st:hover,#courtWake .cw-st:focus-visible{border-color:var(--border-gold);outline:none}#courtWake .cw-st[aria-expanded=true]{border-color:var(--gold-bright);background:rgba(217,180,104,.16)}' +
    '#courtWake .cw-st b{display:block;font-size:11.5px;color:var(--gold-bright);line-height:1.25}#courtWake .cw-st span{font-size:11px;color:var(--muted)}' +
    '#courtWake .cw-det{margin:8px 0 0;padding:10px 12px;border:1px solid var(--border);border-radius:8px;background:#110f0d;font-size:12.5px;line-height:1.5;max-height:260px;overflow:auto}#courtWake .cw-det[hidden]{display:none}' +
    '#courtWake .cw-det li{margin:2px 0}#courtWake .cw-det ul,#courtWake ol{margin:0;padding-left:18px}#courtWake .cw-src{color:var(--muted)}#courtWake .cw-ok{color:var(--ok)}#courtWake .cw-pr{color:var(--gold)}' +
    '#courtWake .cw-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}#courtWake select,#courtWake input,#courtWake textarea{background:#110f0d;color:var(--parchment);border:1px solid var(--border);border-radius:6px;padding:6px 8px;font:inherit;font-size:12.5px;box-sizing:border-box}' +
    '#courtWake select{flex:1 1 140px;min-width:0}#courtWake .haiku-card{margin:0}#courtWake .cw-list{font-size:13px;line-height:1.55;margin-top:12px}#courtWake .cw-list li{margin:3px 0;overflow-wrap:anywhere}' +
    '#courtWake details{margin-top:12px;font-size:12.5px}#courtWake summary{cursor:pointer;color:var(--gold)}#courtWake textarea{width:100%;min-height:54px;margin:8px 0;resize:vertical}#courtWake .cw-row input{flex:1 1 200px}' +
    '@media(max-width:900px){#courtWake .cw-stages{grid-template-columns:repeat(2,minmax(0,1fr))}}</style>' +
    '<div class="cw-top"><h3>Court Wake · Haïku Engine</h3><span class="cw-sub" id="cwSub">Reading the open dossier…</span></div>' +
    '<div class="cw-stages" id="cwStages"></div><div class="cw-det" id="cwDet" hidden></div>' +
    '<div class="cw-row"><button type="button" class="btn btn-ghost" id="cwPrev" aria-label="Previous agent">‹</button><select id="cwWho" aria-label="Agent to wake"></select><button type="button" class="btn btn-ghost" id="cwNext" aria-label="Next agent">›</button></div>' +
    '<div class="haiku-card"><div><div class="haiku-kicker" id="cwKick"></div><h3 class="haiku-title">Haïku</h3><div class="haiku-lines" id="cwLines"></div></div>' +
    '<div class="haiku-controls"><button type="button" class="haiku-play" id="cwPlay" data-state="paused">▶ Play</button><button type="button" class="btn btn-ghost" id="cwAgain">↻ Another haïku</button><div class="haiku-note" id="cwNote"></div></div></div>' +
    '<div class="cw-list"><ol id="cwList"></ol></div>' +
    '<div class="cw-row"><button type="button" class="btn" id="cwCopy">Copy this wake</button><button type="button" class="btn" id="cwSave">⬇ Whole court (.json)</button><span class="cw-sub" id="cwMsg" role="status"></span></div>' +
    '<details><summary>Add a reading</summary><textarea id="cwText" placeholder="Paste what a site, a forum or a technical feed says" aria-label="Reading"></textarea><div class="cw-row" style="margin:0"><input id="cwSubj" placeholder="Subject, for example NVIDIA drivers" aria-label="Subject"><input id="cwSrc" placeholder="Source name or address (required)" aria-label="Source"><button type="button" class="btn" id="cwAdd">Add</button><button type="button" class="btn btn-ghost" id="cwClear">Clear mine</button></div></details>';
  anchor.parentNode.insertBefore(sec, anchor);

  /* ---------- the open dossier, as readings: only what the Hub's files hold ---------- */
  var pc = function (x) { return x == null || !isFinite(x) ? null : Math.round(x * 10000) / 100; };
  function chainOf(tk) { var D = window.DATA && window.DATA.SPX, o = D && D.objs.find(function (x) { return x.t === tk; }); return o ? { o: o, all: D.objs } : null; }
  function finChain(name, tk, country) {
    var h = chainOf(tk); if (!h) return { chain: [], peers: [], sheet: false };
    var ok = function (v) { return v && v !== '[INCOMPLET]'; }, C = [['Country', country], ['Exchange', h.o.f], ['Sector', h.o.s], ['Industry', h.o.i], ['Company', name]].filter(function (x) { return ok(x[1]); }).map(function (x) { return { level: x[0], value: x[1] }; });
    return { chain: C, peers: ok(h.o.i) ? h.all.filter(function (x) { return x.i === h.o.i && x.t !== tk; }).map(function (x) { return x.t; }) : [], sheet: true };
  }
  function nhlAlign(code) { var A = window.NHL_ALIGN, d = A && A.divisions.find(function (x) { return x.teams.indexOf(code) >= 0; }), c = d && A.conferences.find(function (x) { return x.id === d.conf; }); return { div: d && d.nameEn, conf: c && c.nameEn, mates: d ? d.teams.filter(function (t) { return t !== code; }) : [] }; }
  function dossier() {
    var api = window.UM_DYN_DOSSIER, e = api && api.current();
    if (!e) {
      if (!ref) return []; var y = ref.yoy_metrics || {}, f = finChain('NVIDIA', 'NVDA', null), P = 'FY2026';
      var L = [{ source: { name: 'NVIDIA FY2026 10-K, read by DuckDB (bench/duckdb_result.json)' }, universe: 'finance', subject: 'NVIDIA', metrics: [{ name: 'Revenue', value: y.fy26_revenue_m, unit: 'M USD', change_pct: y.revenue_yoy_pct, period: P }, { name: 'Net income', value: y.fy26_net_income_m, unit: 'M USD', change_pct: y.net_income_yoy_pct, period: P }, { name: 'Operating income', value: y.fy26_op_income_m, unit: 'M USD', change_pct: y.op_income_yoy_pct, period: P }, { name: 'Gross margin', value: y.fy26_gross_margin_pct, unit: '%', period: P }] }];
      (ref.segments_fy26 || []).forEach(function (s) { L.push({ source: { name: 'NVIDIA FY2026 10-K, read by DuckDB (bench/duckdb_result.json)' }, universe: 'finance', subject: s.segment, metrics: [{ name: 'Revenue', value: s.revenue_fy26_usd_m, unit: 'M USD', change_pct: s.yoy_growth_reported_pct, period: P }] }); });
      if (f.sheet) L.splice(1, 0, { source: { name: 'Hub data sheet (um/js/data-spx)' }, universe: 'finance', subject: 'NVIDIA', sheet: true, chain: f.chain, peers: f.peers });
      return L;
    }
    if (e.kind === 'finance') {
      var g = e.fund && e.fund.sec, c = finChain(e.shortName || e.name, e.ticker, e.fund && e.fund.country), M = [{ name: 'Share price', value: e.last, change_pct: pc(e.chgPct), period: e.d0 + ' to ' + e.d1 }];
      var out = [{ source: { name: 'Hub closes (um/js/data-spx)' }, universe: 'finance', subject: e.shortName || e.name, sheet: c.sheet, chain: c.chain, peers: c.peers, metrics: M }];
      if (g) out.push({ source: { name: 'SEC EDGAR (um/noyau/sec_fundamentals.json)' }, universe: 'finance', subject: e.shortName || e.name, metrics: [{ name: 'Revenue', value: g.REV, unit: 'USD', change_pct: pc(g.REV_G) }, { name: 'Net income', value: g.NET, unit: 'USD' }] });
      return out;
    }
    if (e.kind === 'nhl-player' || e.kind === 'nhl-team') {
      var code = e.code, a = nhlAlign(code), T = e.kind === 'nhl-team', ss = T ? Object.keys(e.st).sort() : e.seasons, s = ss[ss.length - 1], st = (T ? e.st[s] : e.p.st && e.p.st[s]) || {}, per = s ? s.slice(0, 4) + '-' + s.slice(6) : '';
      var K = T ? [['wins', st.w], ['losses', st.l], ['points', st.pts], ['goals', st.gf]] : e.p.pos === 'G' ? [['games', st.gp], ['wins', st.w]] : [['goals', st.g], ['assists', st.a], ['points', st.p], ['games', st.gp]];
      var POS = { C: 'Center', L: 'Left wing', R: 'Right wing', D: 'Defense', G: 'Goalie' };
      var ch = [['League', 'NHL'], ['Conference', a.conf], ['Division', a.div], ['Club', T ? e.name : e.teamName]].concat(T ? [] : [['Position', POS[e.p.pos]], ['Player', e.name]]).filter(function (x) { return x[1]; }).map(function (x) { return { level: x[0], value: x[1] }; });
      return [{ source: { name: 'Hub NHL files (um/js/data-nhl)' }, universe: 'nhl', subject: e.name, sheet: true, chain: ch, peers: T ? a.mates : [], metrics: K.filter(function (k) { return k[1] != null; }).map(function (k) { return { name: k[0], value: k[1], period: per }; }) }];
    }
    return [{ source: { name: 'Typed in this page' }, universe: e.universeLabel || '', subject: e.name, text: e.notes || '' }];
  }

  /* ---------- draw ---------- */
  function cur() { return R && R.court.find(function (a) { return a.agent === who; }); }
  function hush() { if (talking) { try { speechSynthesis.cancel(); } catch (e) {} } talking = false; $('cwPlay').dataset.state = 'paused'; $('cwPlay').textContent = '▶ Play'; }
  function detail(i) {
    var li = function (a) { return a.length ? '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : 'Nothing here.'; }, src = function (s) { return ' <span class="cw-src">[' + (/^https:\/\//.test(s.url || '') ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.name) + '</a>' : esc(s.name || 'no source')) + ']</span>'; };
    /* readings held at a gate or refused are named by number only: their text is never shown nor passed on */
    var out = {}; R.clean.dropped.forEach(function (d) { var m = /^(in\d+)/.exec(d.what); if (m) out[m[1]] = d.why; });
    if (i === 0) return li(R.intake.map(function (r) { return out[r.id] && /gate|orders/.test(out[r.id]) ? esc(r.id) + ' · ' + esc(out[r.id]) : esc(r.subject || r.id) + (r.text ? ': ' + esc(r.text.slice(0, 160)) : r.metrics.length ? ' · ' + r.metrics.length + ' figures' : '') + src(r.source); })) + (feedNote ? '<div class="cw-src">' + esc(feedNote) + '</div>' : '');
    if (i === 1) return li(R.clean.proposals.map(function (p) { return '<b class="' + (p.status === 'confirmed' ? 'cw-ok">✓ confirmed' : 'cw-pr">proposal') + '</b> ' + esc(p.kind) + ': ' + esc(p.text) + ' <span class="cw-src">(' + esc(p.why) + ')</span>'; }));
    if (i === 2) return li(R.clean.patterns.map(function (p) { return esc(p.kind) + ' · ' + esc(p.text) + ' <span class="cw-src">[' + esc(p.sources.filter(function (x, k, a) { return a.indexOf(x) === k; }).join(', ')) + ']</span>'; }));
    if (i === 3) return '<b>' + R.clean.facts.length + ' facts kept.</b> Taken out:' + li(R.clean.dropped.map(function (d) { return esc(d.what) + ' <span class="cw-src">(' + esc(d.why) + ')</span>'; }));
    if (i === 4) return li(R.court.map(function (a) { return '<b>' + esc(a.name) + '</b> · ' + a.haiku.map(esc).join(' / '); }));
    if (i === 5) return 'Fixed order for every agent: its haïku, then its list. The list of ' + esc((cur() || {}).name) + ' is below.';
    return 'Bridget and ' + (R.court.length - 1) + ' agents are ready and asleep. This page prepares; it wakes nobody. Release: ' + esc(R.release) + '.';
  }
  function draw() {
    hush(); if (!R) return; var ex = R.court.filter(function (a) { return a.exact; }).length;
    var pl = function (k, w) { return k + ' ' + w + (k === 1 ? '' : 's'); };
    var n = [pl(R.intake.length, 'reading'), R.clean.proposals.filter(function (p) { return p.status === 'confirmed'; }).length + ' confirmed · ' + R.clean.proposals.filter(function (p) { return p.status !== 'confirmed'; }).length + ' proposed', pl(R.clean.patterns.length, 'pattern'), R.clean.facts.length + ' kept · ' + R.clean.dropped.length + ' out', ex + ' of ' + R.court.length + ' at 5-7-5', R.court.length + ' lists', R.court.length + ' asleep'];
    $('cwStages').innerHTML = R.stages.map(function (s, i) { return '<button type="button" class="cw-st" data-i="' + i + '" aria-expanded="' + (i === open) + '"><b>' + (i + 1) + ' · ' + esc(s) + '</b><span>' + esc(n[i]) + '</span></button>'; }).join('');
    $('cwDet').hidden = open < 0; if (open >= 0) $('cwDet').innerHTML = detail(open);
    var a = cur(), none = !a; ['cwPlay', 'cwAgain', 'cwCopy', 'cwSave', 'cwPrev', 'cwNext', 'cwWho'].forEach(function (k) { $(k).disabled = none; });
    if (none) { $('cwKick').textContent = '[INCOMPLET]'; $('cwLines').innerHTML = ''; $('cwList').innerHTML = ''; $('cwNote').textContent = ''; $('cwSub').textContent = 'No sourced fact in this dossier yet. Add notes or a reading.'; return; }
    $('cwSub').textContent = 'From: ' + R.intake[0].subject + (shown ? ' + ' + shown + (shown === 1 ? ' feed reading' : ' feed readings') : '') + (typed.length ? ' + ' + typed.length + ' of yours' : '');
    if ($('cwWho').options.length !== R.court.length) $('cwWho').innerHTML = R.court.map(function (x) { return '<option value="' + esc(x.agent) + '">' + esc(x.name) + ' · ' + esc(x.role) + '</option>'; }).join('');
    $('cwWho').value = who; $('cwKick').textContent = a.name + ' · Wake · ' + a.syllables.join(' · ');
    $('cwLines').innerHTML = a.haiku.map(function (l, i) { return '<div class="hl"><span class="syl">' + a.syllables[i] + '</span><span>' + esc(l) + '</span></div>'; }).join('');
    $('cwList').innerHTML = a.instructions.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    $('cwNote').textContent = (a.offices.length ? a.offices.length + (a.offices.length > 1 ? ' offices: ' : ' office: ') + a.offices.slice(0, 3).join(', ') + (a.offices.length > 3 ? '…' : '') + ' · ' : '') + 'asleep until G-2'; $('cwMsg').textContent = '';
  }
  /* the feed holds many subjects: an agent wakes only on readings about the open dossier. The whole name, or a company's first word (NVIDIA, Apple), must be in the subject. */
  function mine(D) {
    var n = function (s) { return ' ' + String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' '; };
    var K = D.filter(function (d, i) { return i === 0 || d.sheet; }).map(function (d) { return n(d.subject); }).filter(function (k) { return k.trim(); }), fin = D[0] && D[0].universe === 'finance';
    K.slice().forEach(function (k) { var w = k.trim().split(' ')[0]; if (fin && w.length > 3) K.push(' ' + w + ' '); });
    var L = feed.filter(function (f) { return f && K.some(function (k) { return n(f.subject).indexOf(k) >= 0; }) && (!fin || /finance/i.test(f.universe || 'finance')); });
    feedNote = !feedOk ? 'The bots’ feed could not be read.' : L.length === feed.length ? (feed.length ? '' : 'The bots’ feed is empty for now.') : (feed.length - L.length) + ' other readings in the feed are about something else and stay out.'; shown = L.length; return L;
  }
  function make() { var D = dossier(); return E.run(D, mine(D).concat(typed), agents, { offices: offices, variants: variants }); }
  function build() { R = make(); if (!cur()) who = 'bridget'; draw(); }

  $('cwStages').addEventListener('click', function (ev) { var b = ev.target.closest('.cw-st'); if (!b) return; var i = +b.dataset.i; open = open === i ? -1 : i; draw(); var f = $('cwStages').querySelector('[data-i="' + i + '"]'); if (f) f.focus(); });
  $('cwWho').addEventListener('change', function () { who = this.value; draw(); });
  function step(d) { var i = R.court.findIndex(function (a) { return a.agent === who; }); who = R.court[(i + d + R.court.length) % R.court.length].agent; draw(); }
  $('cwPrev').addEventListener('click', function () { step(-1); }); $('cwNext').addEventListener('click', function () { step(1); });
  $('cwAgain').addEventListener('click', function () { var a = cur(), was = a.haiku.join('|'); for (var i = 0; i < a.ways * 2; i++) { variants[who] = (variants[who] || 0) + 1; R = make(); if (cur().haiku.join('|') !== was) break; } draw(); });
  $('cwPlay').addEventListener('click', function () {
    if (talking) { hush(); return; } if (!window.speechSynthesis) { $('cwMsg').textContent = 'This browser has no voice.'; return; }
    ['benchAudio', 'haikuAudio'].forEach(function (k) { try { $(k).pause(); } catch (e) {} }); speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(cur().haiku.join('. ')); u.lang = 'en-US'; u.rate = .85; var v = speechSynthesis.getVoices().find(function (x) { return /^en/i.test(x.lang); }); if (v) u.voice = v;
    u.onend = u.onerror = function () { if (talking) hush(); }; talking = true; $('cwPlay').dataset.state = 'playing'; $('cwPlay').textContent = '❚❚ Stop'; speechSynthesis.speak(u);
  });
  $('cwCopy').addEventListener('click', function () { var a = cur(), t = a.haiku.join('\n') + '\n\n' + a.instructions.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n'); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { $('cwMsg').textContent = 'Copied: ' + a.name + '.'; }, function () { $('cwMsg').textContent = 'The browser refused the copy.'; }); });
  $('cwSave').addEventListener('click', function () {
    /* only the clean side leaves the page: neither refused text nor anything held at a gate */
    var P = { schema: R.schema, created: R.created, release: R.release, facts: R.clean.facts, patterns: R.clean.patterns, proposals: R.clean.proposals, dropped: R.clean.dropped, court: R.court };
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(P, null, 1)], { type: 'application/json' })); a.download = 'court-wake.json'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  });
  $('cwAdd').addEventListener('click', function () { var t = $('cwText').value.trim(), s = $('cwSrc').value.trim(); if (!t || !s) { $('cwMsg').textContent = t ? 'Name the source first.' : 'Paste a reading first.'; return; } typed.push({ source: { name: s, url: /^https:\/\//.test(s) ? s : '' }, subject: $('cwSubj').value.trim(), text: t, fetched_at: new Date().toISOString() }); $('cwText').value = ''; build(); $('cwMsg').textContent = 'Added.'; });
  $('cwClear').addEventListener('click', function () { typed = []; build(); });
  addEventListener('um-dossier', function () { variants = {}; build(); });

  var get = function (u) { return fetch(u, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); };
  Promise.all([get('catalog.json'), get('bench/operational_model_v1.json').catch(function () { return { offices: [] }; }), get('bench/duckdb_result.json').catch(function () { return null; }), get('../feed/court-feed.json').catch(function () { return null; })]).then(function (r) {
    agents = r[0].agents || []; (r[1].offices || []).forEach(function (o) { var t = o.assigned_tool && o.assigned_tool.tool_id; if (t) (offices[t] = offices[t] || []).push(o.name); }); ref = r[2];
    feed = r[3] && r[3].schema === 'um-court-feed/1' && Array.isArray(r[3].items) ? r[3].items : []; feedOk = !!r[3];
    build(); var n = 0, t = setInterval(function () { if ((window.DATA && window.DATA.SPX && window.DATA.SPX.objs && window.DATA.SPX.objs.length) || ++n > 40) { clearInterval(t); setTimeout(build, 300); } }, 250);   /* the data sheet arrives after the page */
  }).catch(function (e) { $('cwSub').textContent = 'The agent list could not be read (' + e.message + ').'; });
  window.UM_COURT_WAKE_PANEL = { packet: function () { return R; }, build: build };
})();
