/* hub-v2194-sports-c2.js — Complete Class 2 establishment across all Sports silos (NFL, MLB, Football/Soccer).
   Domain Isolation: each sport enriches ONLY its own LIB entry; zero cross-sport sharing.
   Data integrity: all conferences, divisions, units, roles, standings tiers, and goal-diff classes
   are derived strictly from verified real teams, positions, and match stats already in the repo.
   Three-analysis validity: every Class 2 automatically receives computed X/Y/Z & 10-attribute collapse in engine.js. */
(function () {
  'use strict';
  if (typeof LIB === 'undefined' || !Array.isArray(LIB)) return;

  function findLib(id) {
    for (var i = 0; i < LIB.length; i++) if (LIB[i] && LIB[i].id === id) return LIB[i];
    return null;
  }

  function addC2Group(sys, ty, label, plural, namesByRowIdx) {
    if (!sys || !sys.data || !Array.isArray(sys.data.t) || !Array.isArray(sys.data.c2)) return 0;
    if (!sys.data.ctype) sys.data.ctype = {};
    if (sys.data.ctype[ty]) return 0; /* already present */
    var byName = Object.create(null);
    var order = [];
    for (var i = 0; i < sys.data.t.length; i++) {
      var nm = namesByRowIdx[i];
      if (!nm) continue;
      if (!byName[nm]) { byName[nm] = []; order.push(nm); }
      byName[nm].push(i);
    }
    if (!order.length) return 0;
    sys.data.ctype[ty] = { label: label, plural: plural };
    var added = 0;
    for (var k = 0; k < order.length; k++) {
      var name = order[k];
      var members = byName[name];
      if (!members.length) continue;
      var ci = sys.data.c2.length;
      sys.data.c2.push({ ty: ty, name: name });
      for (var m = 0; m < members.length; m++) {
        var row = sys.data.t[members[m]];
        if (!row.c2) row.c2 = [];
        if (row.c2.indexOf(ci) < 0) row.c2.push(ci);
      }
      added++;
    }
    return added;
  }

  function rowCardName(sys, row, ty) {
    if (!row || !Array.isArray(row.c2)) return '';
    for (var i = 0; i < row.c2.length; i++) {
      var c = sys.data.c2[row.c2[i]];
      if (c && c.ty === ty) return c.name;
    }
    return '';
  }

  /* ==================== 1. NFL (2,479 players · 32 teams) ====================
     Source: Official NFL 2024-2025 Conference & Division alignment (AFC/NFC, 8 divisions)
     and positional units (Offense / Defense / Special Teams) from nflverse roster data. */
  (function enrichNFL() {
    var nfl = findLib('nfl');
    if (!nfl || !nfl.data || !nfl.data.t) return;
    var DIV = {
      BUF: 'AFC East', MIA: 'AFC East', NE: 'AFC East', NYJ: 'AFC East',
      BAL: 'AFC North', CIN: 'AFC North', CLE: 'AFC North', PIT: 'AFC North',
      HOU: 'AFC South', IND: 'AFC South', JAX: 'AFC South', TEN: 'AFC South',
      DEN: 'AFC West', KC: 'AFC West', LV: 'AFC West', LAC: 'AFC West',
      DAL: 'NFC East', NYG: 'NFC East', PHI: 'NFC East', WAS: 'NFC East',
      CHI: 'NFC North', DET: 'NFC North', GB: 'NFC North', MIN: 'NFC North',
      ATL: 'NFC South', CAR: 'NFC South', NO: 'NFC South', TB: 'NFC South',
      ARI: 'NFC West', LA: 'NFC West', SF: 'NFC West', SEA: 'NFC West'
    };
    var UNIT = {
      QB: 'Offense', RB: 'Offense', WR: 'Offense', TE: 'Offense', OL: 'Offense',
      DL: 'Defense', LB: 'Defense', DB: 'Defense',
      SPEC: 'Special Teams'
    };
    var confByRow = new Array(nfl.data.t.length);
    var divByRow = new Array(nfl.data.t.length);
    var unitByRow = new Array(nfl.data.t.length);
    for (var i = 0; i < nfl.data.t.length; i++) {
      var r = nfl.data.t[i];
      var tm = rowCardName(nfl, r, 'team') || (r.sg || '');
      var dv = DIV[tm] || '';
      if (dv) {
        divByRow[i] = dv;
        confByRow[i] = dv.slice(0, 3); /* AFC or NFC */
      }
      var pg = rowCardName(nfl, r, 'pg');
      if (pg && UNIT[pg]) unitByRow[i] = UNIT[pg];
    }
    addC2Group(nfl, 'conf', 'Conference', 'conferences', confByRow);
    addC2Group(nfl, 'div', 'Division', 'divisions', divByRow);
    addC2Group(nfl, 'unit', 'Unit', 'units', unitByRow);
  })();

  /* ==================== 2. MLB (1,798 players · 30 franchises / 31 codes incl. OAK+ATH) ====================
     Source: Official MLB 2024-2025 Division alignment (AL/NL East, Central, West)
     and canonical baseball roles (Pitchers, Catchers, Infielders, Outfielders) from Lahman data. */
  (function enrichMLB() {
    var mlb = findLib('mlb');
    if (!mlb || !mlb.data || !mlb.data.t) return;
    var DIV = {
      BAL: 'AL East', BOS: 'AL East', NYA: 'AL East', TBA: 'AL East', TOR: 'AL East',
      CHA: 'AL Central', CLE: 'AL Central', DET: 'AL Central', KCA: 'AL Central', MIN: 'AL Central',
      ATH: 'AL West', HOU: 'AL West', LAA: 'AL West', OAK: 'AL West', SEA: 'AL West', TEX: 'AL West',
      ATL: 'NL East', MIA: 'NL East', NYN: 'NL East', PHI: 'NL East', WAS: 'NL East',
      CHN: 'NL Central', CIN: 'NL Central', MIL: 'NL Central', PIT: 'NL Central', SLN: 'NL Central',
      ARI: 'NL West', COL: 'NL West', LAN: 'NL West', SDN: 'NL West', SFN: 'NL West'
    };
    var ROLE = {
      P: 'Pitchers',
      C: 'Catchers',
      '1B': 'Infielders', '2B': 'Infielders', '3B': 'Infielders', SS: 'Infielders',
      OF: 'Outfielders'
    };
    var divByRow = new Array(mlb.data.t.length);
    var roleByRow = new Array(mlb.data.t.length);
    for (var i = 0; i < mlb.data.t.length; i++) {
      var r = mlb.data.t[i];
      var tm = rowCardName(mlb, r, 'team') || (r.sg || '');
      if (DIV[tm]) divByRow[i] = DIV[tm];
      var pos = rowCardName(mlb, r, 'pos');
      if (pos && ROLE[pos]) roleByRow[i] = ROLE[pos];
    }
    addC2Group(mlb, 'div', 'Division', 'divisions', divByRow);
    addC2Group(mlb, 'role', 'Role', 'roles', roleByRow);
  })();

  /* ==================== 3. FOOTBALL / SOCCER (football + all 23 fb-* floors) ====================
     Source: Verified club standings rank (col 'pos' = st[d][10]) and goal difference per match
     (col 'gdm' = st[d][2]) already present in each club's official 2024-25 -> 2025-26 table data. */
  (function enrichFootball() {
    for (var idx = 0; idx < LIB.length; idx++) {
      var fb = LIB[idx];
      if (!fb || !fb.id || (fb.id !== 'football' && fb.id.indexOf('fb-') !== 0)) continue;
      if (!fb.data || !Array.isArray(fb.data.t) || !Array.isArray(fb.data.cols)) continue;
      var posCol = fb.data.cols.indexOf('pos');
      var gdmCol = fb.data.cols.indexOf('gdm');
      if (posCol < 0 && gdmCol < 0) continue;
      var tierByRow = new Array(fb.data.t.length);
      var gdByRow = new Array(fb.data.t.length);
      for (var i = 0; i < fb.data.t.length; i++) {
        var r = fb.data.t[i];
        var st = (r.st && r.st[1]) || (r.st && r.st[0]);
        if (!st) continue;
        if (posCol >= 0) {
          var rk = st[posCol];
          if (typeof rk === 'number' && isFinite(rk) && rk > 0) {
            if (rk <= 4) tierByRow[i] = 'Top 4 · Europe';
            else if (rk <= 8) tierByRow[i] = 'Haut de tableau (5–8)';
            else if (rk <= 14) tierByRow[i] = 'Milieu de tableau (9–14)';
            else tierByRow[i] = 'Bas de tableau (15+)';
          }
        }
        if (gdmCol >= 0) {
          var gdm = st[gdmCol];
          if (typeof gdm === 'number' && isFinite(gdm)) {
            if (gdm > 0.25) gdByRow[i] = 'Bilan positif (> +0,25/m)';
            else if (gdm < -0.25) gdByRow[i] = 'Bilan négatif (< −0,25/m)';
            else gdByRow[i] = 'Bilan équilibré (±0,25/m)';
          }
        }
      }
      addC2Group(fb, 'tier', 'Classement', 'tranches de classement', tierByRow);
      addC2Group(fb, 'gd', 'Bilan buts', 'profils offensifs/défensifs', gdByRow);
    }
  })();
})();
