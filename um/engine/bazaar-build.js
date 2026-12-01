/* v21.23 — Build a manifestation environment from a data file, inside the scene.
   Create mode is not a panel. Bridget asks in English. The engine renders each step. */
(function () {
  var KEY = 'um.bazaar.envs.v1';
  var state = {
    mode: false,
    phase: 'idle',
    table: null,
    source: '',
    slots: { name: '', class1: '', class2: '', size: '', t0: '', t1: '', colour: '', axes: { x: '', y: '', z: '' } },
    asked: [],
    transcript: [],
    builtId: '',
    colourDone: false,
    axesDone: false
  };

  function note(role, text) {
    state.transcript.push({ role: role, text: text });
    return text;
  }
  function headers() { return state.table ? state.table.headers : []; }
  function rows() { return state.table ? state.table.rows : []; }
  function norm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function findHeader(name) {
    var n = norm(name);
    var list = headers();
    for (var i = 0; i < list.length; i++) if (norm(list[i]) === n) return list[i];
    for (var j = 0; j < list.length; j++) if (n && norm(list[j]).indexOf(n) >= 0) return list[j];
    return '';
  }
  function isNumeric(h) {
    var n = 0, num = 0;
    rows().forEach(function (r) {
      var v = String(r[h] == null ? '' : r[h]).replace(/,/g, '').trim();
      if (!v) return;
      n++;
      if (!isNaN(+v)) num++;
    });
    return n > 0 && num / n >= 0.8;
  }
  function numericHeaders() { return headers().filter(isNumeric); }
  function textHeaders() { return headers().filter(function (h) { return !isNumeric(h); }); }
  function oneMatch(re) {
    var hits = headers().filter(function (h) { return re.test(h); });
    return hits.length === 1 ? hits[0] : '';
  }
  function infer() {
    if (!state.slots.class1) state.slots.class1 = oneMatch(/^(city|name|item|title|nom)$/i);
    if (!state.slots.class2) state.slots.class2 = oneMatch(/^(group|sector|groupe)$/i);
    var nums = numericHeaders();
    var years = nums.filter(function (h) { return /^(19|20)\d{2}$/.test(h); }).sort();
    if (!state.slots.t0 && years.length >= 2) {
      state.slots.t0 = years[0];
      state.slots.t1 = years[years.length - 1];
      if (!state.slots.size) state.slots.size = state.slots.t0;
    }
    if (!state.slots.size && nums.length === 1) {
      state.slots.size = nums[0];
      if (!state.slots.t0) { state.slots.t0 = nums[0]; state.slots.t1 = nums[0]; }
    }
  }
  function missing() {
    var need = ['class1', 'class2', 'size', 't0', 't1'];
    return need.filter(function (id) { return !state.slots[id]; });
  }
  function options(list) { return list.length ? list.join(', ') : 'none'; }
  function nextQuestion() {
    var miss = missing();
    if (!state.table) return 'What is the data file? Say a URL, or say local file.';
    if (miss.indexOf('class1') >= 0) {
      return 'Which column is the Class 1 item? ' + options(textHeaders().concat(headers()));
    }
    if (miss.indexOf('class2') >= 0) {
      return 'Which column groups Class 2? ' + options(textHeaders()) + '.';
    }
    if (miss.indexOf('t0') >= 0 || miss.indexOf('t1') >= 0) {
      return 'Which column is T0 and which is T1? The numeric columns are ' + options(numericHeaders()) + '. For example: T0 pop_a and T1 pop_b.';
    }
    if (miss.indexOf('size') >= 0) {
      return 'Which column is the size? ' + options(numericHeaders()) + '.';
    }
    if (!state.colourDone) {
      state.phase = 'colour';
      return 'Which column is the colour? ' + options(textHeaders()) + '. Say skip if there is none.';
    }
    if (!state.axesDone) {
      state.phase = 'axes';
      return 'Which column backs X, which backs Y, and which backs Z? For example: X pop_a, Y pop_b, Z pop_a. Say none if no column is an analysis.';
    }
    state.phase = 'confirm';
    return planText();
  }
  function ruleLine(bank) {
    var rules = bank && bank.rules || [];
    var hit = null;
    rules.forEach(function (r) { if (r && r.id === 'volume-observed-class-2') hit = r; });
    var ghost = null;
    rules.forEach(function (r) { if (r && r.id === 'short-ghost') ghost = r; });
    return (hit ? hit.text + ' ' : '') + (ghost ? ghost.text : '');
  }
  function planText() {
    var s = state.slots;
    var ax = s.axes || {};
    var axes = (ax.x || ax.y || ax.z) ? ('X is backed by ' + (ax.x || 'nothing') + ', Y by ' + (ax.y || 'nothing') + ', Z by ' + (ax.z || 'nothing') + '. ') : 'No column is an analysis, so every point stays visible at 0/3. ';
    return 'Plan. Name: ' + (s.name || 'Bazaar') + '. Class 1 is ' + s.class1 + '. Class 2 is grouped by ' + s.class2 + '. Size is ' + s.size + '. T0 is ' + s.t0 + ' and T1 is ' + s.t1 + '. ' + axes + ruleLine(window.UM_KNOWLEDGE && UM_KNOWLEDGE.bank) + ' Say yes or build it.';
  }
  function parseCsv(text) {
    var rows = [], row = [], cur = '', q = false, i, c;
    text = String(text || '').replace(/^\uFEFF/, '');
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (c !== '\r') cur += c;
    }
    if (cur.length || row.length) { row.push(cur); rows.push(row); }
    if (!rows.length) return null;
    var headers = rows.shift().map(function (h) { return String(h || '').trim(); });
    var data = [];
    rows.forEach(function (r) {
      if (!r.some(function (cell) { return String(cell || '').trim(); })) return;
      var o = {};
      headers.forEach(function (h, k) { o[h] = String(r[k] == null ? '' : r[k]).trim(); });
      data.push(o);
    });
    return { headers: headers, rows: data };
  }
  function parseTable(text) {
    var t = String(text || '').trim();
    if (t.charAt(0) === '[' || t.charAt(0) === '{') {
      var json = JSON.parse(t);
      var list = Array.isArray(json) ? json : (json.rows || json.data || []);
      if (!list.length) return null;
      var headers = Object.keys(list[0]);
      return { headers: headers, rows: list.map(function (r) {
        var o = {};
        headers.forEach(function (h) { o[h] = r[h] == null ? '' : String(r[h]); });
        return o;
      }) };
    }
    return parseCsv(t);
  }
  function slug(s) {
    return String(s || 'bazaar').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'bazaar';
  }
  function num(v) {
    var n = +String(v == null ? '' : v).replace(/,/g, '');
    return isNaN(n) ? 0 : n;
  }
  function buildData() {
    var s = state.slots;
    var lineId = 'size';
    var groups = {};
    var cards = [];
    rows().forEach(function (r) {
      var g = r[s.class2] || 'All';
      if (groups[g] == null) { groups[g] = cards.length; cards.push({ id: 'grp:' + slug(g), ty: 'grp', name: g, short: g.slice(0, 12) }); }
    });
    var items = rows().map(function (r, i) {
      var t0 = num(r[s.t0] != null && r[s.t0] !== '' ? r[s.t0] : r[s.size]);
      var t1 = num(r[s.t1] != null && r[s.t1] !== '' ? r[s.t1] : r[s.size]);
      var name = r[s.class1] || ('Item ' + (i + 1));
      var ax = s.axes || {};
      function backed(col) {
        if (!col) return [];
        var cell = r[col];
        if (cell == null || String(cell).trim() === '') return [];
        return ['col:' + col];
      }
      return { s: name, id: slug(name) + '-' + i, st: [[t0], [t1]], c2: [groups[r[s.class2] || 'All']], analyses: { x: backed(ax.x), y: backed(ax.y), z: backed(ax.z) } };
    });
    var assign = [];
    while (assign.length < 9) assign.push(lineId);
    assign.push('km');
    return {
      dates: ['T0 · ' + (s.t0 || 'T0'), 'T1 · ' + (s.t1 || 'T1')],
      two: true,
      cols: [lineId],
      lines: [{ id: lineId, label: s.size || 'size', fmt: 'num' }],
      assign: assign,
      ctype: { grp: { label: 'Group', plural: 'groups' } },
      c2: cards,
      t: items,
      unit: 'rows'
    };
  }
  function sysRecord() {
    var id = 'bazaar-' + slug(state.slots.name || state.source || 'env');
    return {
      id: id,
      bazaar: true,
      kind: 'cols',
      silo: 'Bazaar',
      name: state.slots.name || 'Bazaar',
      short: state.slots.name || 'Bazaar',
      two: true,
      source: 'Bazaar · ' + (state.source || 'local file') + (state.slots.colour ? ' · colour ' + state.slots.colour : ''),
      axisDoc: {
        x: { means: state.slots.axes && state.slots.axes.x ? state.slots.axes.x : 'no column', backs: state.slots.axes && state.slots.axes.x ? ('column ' + state.slots.axes.x + ', when the cell is filled') : 'no analysis was named' },
        y: { means: state.slots.axes && state.slots.axes.y ? state.slots.axes.y : 'no column', backs: state.slots.axes && state.slots.axes.y ? ('column ' + state.slots.axes.y + ', when the cell is filled') : 'no analysis was named' },
        z: { means: state.slots.axes && state.slots.axes.z ? state.slots.axes.z : 'no column', backs: state.slots.axes && state.slots.axes.z ? ('column ' + state.slots.axes.z + ', when the cell is filled') : 'no analysis was named' }
      },
      data: buildData()
    };
  }
  function remember(rec) {
    var all = [];
    try { all = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { all = []; }
    all = all.filter(function (x) { return x && x.id !== rec.id; });
    all.push(rec);
    try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e2) {}
  }
  function addMenu(rec) {
    if (typeof LIB !== 'undefined') {
      var at = -1;
      for (var i = 0; i < LIB.length; i++) if (LIB[i] && LIB[i].id === rec.id) at = i;
      if (at >= 0) LIB[at] = rec; else LIB.push(rec);
    }
    var sel = document.getElementById('sys');
    if (sel && !sel.querySelector('option[value="' + rec.id + '"]')) {
      var og = sel.querySelector('optgroup[label="Bazaar"]');
      if (!og) { og = document.createElement('optgroup'); og.label = 'Bazaar'; sel.appendChild(og); }
      var opt = document.createElement('option');
      opt.value = rec.id; opt.textContent = rec.name;
      og.appendChild(opt);
    }
    if (window.UM_UNIVERSE_ADD) window.UM_UNIVERSE_ADD(rec);
  }
  function preview(open) {
    var rec = sysRecord();
    addMenu(rec);
    if (typeof switchSys === 'function') switchSys(rec.id);
    state.builtId = rec.id;
    if (open) {
      var play = document.getElementById('play');
      if (play && play.getAttribute('aria-pressed') !== 'true') play.click();
    }
    var first = rec.data.c2[0];
    if (first && window.__umObserveC2) {
      var idx = 0;
      window.__umObserveC2(idx);
    }
    return rec;
  }
  function restore() {
    var all = [];
    try { all = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { all = []; }
    all.forEach(function (rec) { if (rec && rec.id && rec.data) addMenu(rec); });
  }
  function ingest(text, meta) {
    meta = meta || {};
    var table = parseTable(text);
    if (!table || !table.headers.length || !table.rows.length) return note('bridget', 'I could not read that file. I need a CSV or a JSON list of rows.');
    state.table = table;
    state.source = meta.source || state.source || 'local file';
    if (!state.slots.name) state.slots.name = meta.name || 'Bazaar';
    infer();
    state.mode = true;
    state.phase = 'ask';
    var q = nextQuestion();
    if (state.phase !== 'confirm' && missing().length === 0 && state.phase !== 'colour') state.phase = 'ask';
    if (headers().length && state.slots.class1 && state.slots.class2 && (state.slots.size || state.slots.t0)) preview(false);
    return note('bridget', 'I read ' + table.rows.length + ' rows and columns ' + headers().join(', ') + '. ' + q);
  }
  function setSlot(id, header) {
    var h = findHeader(header);
    if (!h) return '';
    state.slots[id] = h;
    return h;
  }
  function applyAnswer(text) {
    var q = norm(text);
    if (/^none$/.test(q) && state.phase === 'axes') {
      state.slots.axes = { x: '', y: '', z: '' };
      state.axesDone = true;
      return note('bridget', nextQuestion());
    }
    if (/^skip$/.test(q)) {
      if (state.phase === 'colour') { state.slots.colour = ''; state.colourDone = true; return note('bridget', nextQuestion()); }
      if (state.phase === 'axes') { state.slots.axes = { x: '', y: '', z: '' }; state.axesDone = true; return note('bridget', nextQuestion()); }
      return note('bridget', 'That one is required. ' + nextQuestion());
    }
    if (state.phase === 'axes') {
      var axm = text.match(/x\s+([a-z0-9 _-]+?)\s*,?\s*y\s+([a-z0-9 _-]+?)\s*,?\s*z\s+([a-z0-9 _-]+)/i);
      if (!axm) return note('bridget', 'Say it as X column, Y column, Z column, or say none. ' + nextQuestion());
      var xb = findHeader(axm[1]), yb = findHeader(axm[2]), zb = findHeader(axm[3]);
      if (!xb || !yb || !zb) return note('bridget', 'I do not see all three columns. ' + nextQuestion());
      state.slots.axes = { x: xb, y: yb, z: zb };
      state.axesDone = true;
      return note('bridget', nextQuestion());
    }
    var group = text.match(/group by\s+(.+)/i);
    if (group) {
      var g = setSlot('class2', group[1]);
      if (!g) return note('bridget', 'I do not see that column. ' + nextQuestion());
    }
    var size = text.match(/size is\s+(.+)/i);
    if (size) {
      var sz = setSlot('size', size[1]);
      if (!sz) return note('bridget', 'I do not see that column. ' + nextQuestion());
    }
    var both = text.match(/t0\s+([a-z0-9 _-]+?)\s+and\s+t1\s+([a-z0-9 _-]+)/i);
    if (both) {
      var a = setSlot('t0', both[1]);
      var b = setSlot('t1', both[2]);
      if (!a || !b) return note('bridget', 'I do not see both columns. ' + nextQuestion());
      if (!state.slots.size) state.slots.size = state.slots.t0;
    }
    if (!group && !size && !both && state.phase !== 'confirm') {
      var miss = missing();
      var pick = findHeader(text);
      if (pick && miss[0]) {
        state.slots[miss[0]] = pick;
        if (miss[0] === 't0' && !state.slots.t1) {
          return note('bridget', 'T0 is ' + pick + '. Which column is T1? ' + options(numericHeaders()) + '.');
        }
        if ((miss[0] === 't0' || miss[0] === 't1') && !state.slots.size) state.slots.size = state.slots.t0 || pick;
      } else if (state.phase === 'colour') {
        var col = findHeader(text);
        if (!col) return note('bridget', 'I do not see that column. Say skip, or name a column: ' + options(textHeaders()) + '.');
        state.slots.colour = col;
        state.colourDone = true;
        return note('bridget', nextQuestion());
      }
    }
    if (state.slots.class1 && state.slots.class2 && (state.slots.t0 || state.slots.size)) preview(false);
    if (missing().length) {
      state.phase = 'ask';
      return note('bridget', nextQuestion());
    }
    return note('bridget', nextQuestion());
  }
  function turn(text) {
    var raw = String(text || '').trim();
    var q = norm(raw);
    note('user', raw);
    if (/^(create|create mode)$/.test(q)) {
      state.mode = true;
      state.phase = state.table ? 'ask' : 'need-source';
      if (!state.table) return note('bridget', 'Create mode. The scene stays here. What is the data file? Say a URL, or say local file.');
      infer();
      return note('bridget', nextQuestion());
    }
    if (/^local file$/.test(q)) {
      state.mode = true;
      var input = document.getElementById('um-bazaar-file');
      if (input) input.click();
      return note('bridget', 'Choose the file. I will read it here in the scene.');
    }
    var url = raw.match(/https?:\/\/\S+/i);
    if (url && (/file is/.test(q) || /build an environment/.test(q) || state.mode)) {
      state.mode = true;
      return fetch(url[0]).then(function (r) {
        if (!r.ok) throw new Error('file');
        return r.text();
      }).then(function (body) {
        return ingest(body, { source: url[0], name: url[0].split('/').pop() });
      }, function () {
        return note('bridget', 'I could not fetch that URL. Say another URL, or say local file.');
      });
    }
    if (state.mode && state.phase === 'confirm' && /^(yes|build it|yes build it)$/.test(q)) {
      var rec = preview(true);
      remember(rec);
      state.phase = 'built';
      return note('bridget', 'Built ' + rec.name + '. It is open. The short ghost plays from T0 to T1. ' + ruleLine(window.UM_KNOWLEDGE && UM_KNOWLEDGE.bank));
    }
    if (state.mode && state.table && state.phase !== 'idle' && state.phase !== 'built') return applyAnswer(raw);
    if (/^build an environment from this file$/.test(q)) {
      state.mode = true;
      if (!state.table) return note('bridget', 'I do not have a file yet. Say a URL, or say local file.');
      infer();
      return note('bridget', nextQuestion());
    }
    return null;
  }

  function fileInput() {
    if (document.getElementById('um-bazaar-file')) return;
    var input = document.createElement('input');
    input.type = 'file';
    input.id = 'um-bazaar-file';
    input.accept = '.csv,.json,text/csv,application/json';
    input.hidden = true;
    input.addEventListener('change', function () {
      var file = input.files && input.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var said = ingest(String(reader.result || ''), { source: file.name, name: file.name.replace(/\.(csv|json)$/i, '') });
        if (window.UM_BAZAAR_SAY) window.UM_BAZAAR_SAY(said);
      };
      reader.readAsText(file);
    });
    document.body.appendChild(input);
  }

  fileInput();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', restore);
  else restore();

  function engine(text, bank) {
    var q = norm(text);
    if (/^what are the rules\??$/.test(q)) {
      return (bank && bank.rules || []).slice(0, 6).map(function (r) { return r.text; }).join(' ');
    }
    if (/^what version is live\??$/.test(q)) return 'The live version is ' + ((bank && bank.happening && bank.happening.version) || 'unknown') + '.';
    if (/^is this point valid\??$/.test(q)) {
      var rule = null;
      (bank && bank.rules || []).forEach(function (r) { if (r && r.id === 'three-analyses') rule = r; });
      return rule ? rule.text : 'A point is valid only when X, Y and Z each have a different analysis.';
    }
    if (/^what is a class two\??$/.test(q)) {
      var role = bank && bank.metaphor && bank.metaphor.classes && bank.metaphor.classes[1];
      return (role ? role.role + ' ' : '') + ((bank && bank.metaphor && bank.metaphor.volume) || '');
    }
    if (/^open finance$/.test(q) && typeof switchSys === 'function') { switchSys('world'); return 'Opening Finance.'; }
    if (/^open art$/.test(q) && typeof switchSys === 'function') { switchSys('art'); return 'Opening Art.'; }
    if (/^open (health|sante|santé)$/.test(q) && typeof switchSys === 'function') { switchSys('health'); return 'Opening Santé.'; }
    if (/^open sports?$/.test(q) && typeof switchSys === 'function') { switchSys('sports'); return 'Opening Sports.'; }
    if (/^play$/.test(q)) { var p = document.getElementById('play'); if (p) p.click(); return 'Playing T0 to T1.'; }
    if (/^pause$/.test(q)) { var p2 = document.getElementById('play'); if (p2 && p2.getAttribute('aria-pressed') === 'true') p2.click(); return 'Paused.'; }
    var openC = q.match(/^open class two (.+)$/);
    if (openC) return observeNamed(openC[1], true);
    if (/^collapse class two$/.test(q)) { if (window.__umObserveC2) window.__umObserveC2(null); return 'No Class 2 volume is shown.'; }
    var sel = q.match(/^(select|deselect) (.+)$/);
    if (sel) return pickNamed(sel[2], sel[1] === 'select');
    var gv = q.match(/^set ghost volume(?: class ([124]))? to ([0-9.]+)$/);
    if (gv && window.__umGhostClass) {
      window.__umGhostClass.setVol(+(gv[1] || 2), +gv[2]);
      return 'Ghost volume for Class ' + (gv[1] || '2') + ' is ' + gv[2] + '. The short ghost stays 8 copies at times 1.';
    }
    var named = q.match(/^open (.+)$/);
    if (named && typeof LIB !== 'undefined') {
      var want = norm(named[1]);
      var hit = null;
      LIB.forEach(function (s) { if (!hit && s && (norm(s.name) === want || (s.bazaar && norm(s.short) === want))) hit = s; });
      if (hit && typeof switchSys === 'function') { switchSys(hit.id); return 'Opening ' + hit.name + '.'; }
    }
    return null;
  }
  function cards() {
    var data = window.__umAggregates ? __umAggregates() : { c1Items: [], c2: [] };
    return data;
  }
  function observeNamed(name, on) {
    var data = cards();
    var n = norm(name);
    var hit = null;
    (data.c2 || []).forEach(function (c) { if (!hit && norm(c.name) === n) hit = c; });
    if (!hit) return 'I do not see that Class 2.';
    if (window.__umObserveC2) window.__umObserveC2(on ? hit.idx : null);
    return on ? ('Showing the volume of ' + hit.name + '. Only this Class 2 has a volume. Its members stay bright.') : 'No Class 2 volume is shown.';
  }
  function pickNamed(name, on) {
    var data = cards();
    var n = norm(name);
    var kind = 0, idx = -1, label = '';
    (data.c2 || []).forEach(function (c) { if (idx < 0 && norm(c.name) === n) { kind = 2; idx = c.idx; label = c.name; } });
    (data.c1Items || []).forEach(function (t) { if (idx < 0 && norm(t.name) === n) { kind = 1; idx = t.idx; label = t.name; } });
    if (idx < 0) return 'I do not see ' + name + '.';
    if (window.__umSetPick) window.__umSetPick({ kind: kind, idx: idx }, on);
    return (on ? 'Selected ' : 'Deselected ') + label + '. The other selected objects stay selected.';
  }

  window.UM_BAZAAR = {
    state: state,
    ingest: ingest,
    turn: turn,
    engine: engine,
    restore: restore,
    parseTable: parseTable
  };
  if (typeof LIB !== 'undefined') window.LIB = LIB;
})();
