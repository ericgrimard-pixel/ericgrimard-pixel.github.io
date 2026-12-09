# Build um/engine/data/lib-mlb.js from the Lahman Baseball Database (R package Lahman 14.0-0, CC-BY-SA 3.0).
# Claude, 9 Dec 2026. Input: a folder of CSVs decoded from the package's data/*.RData by rdata_read.py
# (Batting, Pitching, Fielding, Appearances, People). Same structure as build_nfl.py (v21.54).
import csv, json, sys, os
src = sys.argv[1]; out = sys.argv[2]; shas = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {}
T = ['2024', '2025']
n = lambda v: float(v) if v not in (None, '', 'NA') else 0.0
def rows(name):
    return [r for r in csv.DictReader(open(os.path.join(src, name + '.csv'), encoding='utf-8')) if r['yearID'] in T]
COLS = ['rp', 'outs', 'ch', 'h', 'hr', 'bb', 'sb', 'pso', 'er', 'g']
LINES = [('rp', 'Runs produced per game (runs + runs batted in − home runs)', 'dec2'),
         ('outs', 'Outs recorded as a pitcher per game (IPouts)', 'dec2'),
         ('ch', 'Fielding chances per game (putouts + assists + errors)', 'dec2'),
         ('h', 'Hits per game', 'dec2'), ('hr', 'Home runs per game', 'dec2'), ('bb', 'Walks drawn per game', 'dec2'),
         ('sb', 'Stolen bases per game', 'dec2'), ('pso', 'Strikeouts thrown per game', 'dec2'),
         ('er', 'Earned runs allowed per game', 'dec2'), ('g', 'Games played (G_all)', 'int')]
A = {}  # (player, year) -> accumulators
def acc(p, y):
    return A.setdefault((p, y), {k: 0.0 for k in ['g', 'r', 'rbi', 'h', 'hr', 'bb', 'sb', 'ipo', 'pso', 'er', 'po', 'a', 'e']} | {'tm': None, 'st': -1, 'lg': None, 'posg': {}})
for r in rows('Appearances'):
    acc(r['playerID'], r['yearID'])['g'] += n(r['G_all'])
for r in rows('Batting'):
    d = acc(r['playerID'], r['yearID'])
    for k, c in (('r', 'R'), ('rbi', 'RBI'), ('h', 'H'), ('hr', 'HR'), ('bb', 'BB'), ('sb', 'SB')): d[k] += n(r[c])
    s = int(n(r['stint']))
    if s > d['st']: d['st'] = s; d['tm'] = r['teamID']; d['lg'] = r['lgID']
for r in rows('Pitching'):
    d = acc(r['playerID'], r['yearID'])
    d['ipo'] += n(r['IPouts']); d['pso'] += n(r['SO']); d['er'] += n(r['ER'])
    s = int(n(r['stint']))
    if s > d['st']: d['st'] = s; d['tm'] = r['teamID']; d['lg'] = r['lgID']
for r in rows('Fielding'):
    d = acc(r['playerID'], r['yearID'])
    d['po'] += n(r['PO']); d['a'] += n(r['A']); d['e'] += n(r['E'])
    d['posg'][r['POS']] = d['posg'].get(r['POS'], 0) + n(r['G'])
    s = int(n(r['stint']))
    if s > d['st']: d['st'] = s; d['tm'] = r['teamID']; d['lg'] = r['lgID']
P = {r['playerID']: r for r in csv.DictReader(open(os.path.join(src, 'People.csv'), encoding='utf-8'))}
def stat(d):
    g = d['g']
    if g <= 0: return None
    v = {'rp': (d['r'] + d['rbi'] - d['hr']) / g, 'outs': d['ipo'] / g, 'ch': (d['po'] + d['a'] + d['e']) / g,
         'h': d['h'] / g, 'hr': d['hr'] / g, 'bb': d['bb'] / g, 'sb': d['sb'] / g, 'pso': d['pso'] / g, 'er': d['er'] / g, 'g': g}
    return [round(v[c], 4) if c != 'g' else int(g) for c in COLS]
S = {}
for (p, y), d in A.items():
    st = stat(d)
    if st is None: continue
    k = T.index(y); pe = P.get(p, {})
    name = ((pe.get('nameFirst') or '') + ' ' + (pe.get('nameLast') or '')).strip() or p
    e = S.setdefault(p, {'s': name, 'tm': [None, None], 'lg': [None, None], 'pos': [None, None], 'st': [None, None],
                         'bats': pe.get('bats') or None, 'throws': pe.get('throws') or None, 'cty': pe.get('birthCountry') or None})
    pos = max(sorted(d['posg']), key=lambda q: d['posg'][q]) if d['posg'] else None
    e['tm'][k] = d['tm']; e['lg'][k] = d['lg']; e['pos'][k] = pos; e['st'][k] = st
c2 = []; IX = {}
def card(cid, ty, name):
    if cid not in IX: IX[cid] = len(c2); c2.append({'id': cid, 'ty': ty, 'name': name, 'short': name})
    return IX[cid]
# Éric, voice, 8 Dec 2026, 23 h 52: « the Class 2s are only defined by the columns given by the data set » —
# teamID, lgID, POS (Fielding), bats, throws, birthCountry (People); nothing added.
vals = lambda key: sorted({v for e in S.values() for v in e[key] if v})
for t in vals('tm'): card('team:' + t, 'team', t)
for t in vals('lg'): card('lg:' + t, 'lg', t)
for t in vals('pos'): card('pos:' + t, 'pos', t)
for key, ty in (('bats', 'bats'), ('throws', 'throws'), ('cty', 'cty')):
    for t in sorted({e[key] for e in S.values() if e[key]}): card(ty + ':' + t, ty, t)
out_rows = []
for pid, e in sorted(S.items(), key=lambda x: (x[1]['s'], x[0])):
    mem = set()
    for k in (0, 1):
        if e['tm'][k]: mem.add(IX['team:' + e['tm'][k]])
        if e['lg'][k]: mem.add(IX['lg:' + e['lg'][k]])
        if e['pos'][k]: mem.add(IX['pos:' + e['pos'][k]])
    for key, ty in (('bats', 'bats'), ('throws', 'throws'), ('cty', 'cty')):
        if e[key]: mem.add(IX[ty + ':' + e[key]])
    t0, t1 = e['tm']
    out_rows.append({'s': e['s'], 'id': pid, 'sg': t1 or t0, 'a': (t0 or '—') + ' → ' + (t1 or '—'),
                     'g': [e['pos'][1] or e['pos'][0] or '[INCOMPLET]'], 'st': e['st'], 'c2': sorted(mem)})
both = sum(1 for r in out_rows if r['st'][0] and r['st'][1])
n0 = sum(1 for r in out_rows if r['st'][0]); n1 = sum(1 for r in out_rows if r['st'][1])
sh = lambda k: ('<code>' + shas[k][:8] + '…' + shas[k][-4:] + '</code>') if k in shas else '[INCOMPLET]'
source = (f"Baseball — MLB regular seasons, two takes: T₀ = 2024 ({n0} players), T₁ = 2025 ({n1} players); {len(out_rows)} players in all, {both} at both takes. "
  f"Source: Lahman Baseball Database, R package Lahman 14.0-0 (2026-02-11, GitHub cdalzell/Lahman, commit af8aee2), tables Batting ({sh('Batting')}), Pitching ({sh('Pitching')}), "
  f"Fielding ({sh('Fielding')}), Appearances ({sh('Appearances')}), People ({sh('People')}), read by Claude on 9 Dec 2026; licence CC-BY-SA 3.0, © Sean Lahman. "
  "Every value is per game played (G_all, all teams of the season). Class 2 = the dataset's own columns only: teamID, lgID, POS (the position with the most games), bats, throws, birthCountry; nothing added. "
  "Team of a take = the player's last stint that season (a mid-season trade is not split) [À VÉRIFIER]. A player who never pitched has 0 outs recorded; a pure designated hitter has 0 fielding chances: 0, not missing. "
  "No logo, no photo: the sign on the object is the team code.")
lib = {'id': 'mlb', 'kind': 'cols', 'silo': 'Sports · Baseball', 'name': 'MLB · 2024 → 2025', 'fbParent': 'sports', 'source': source,
  'data': {'two': True, 'sigle': True, 'dates': T, 'unit': 'players', 'cols': COLS, 'lines': [{'id': i, 'label': l, 'fmt': fm} for i, l, fm in LINES],
    'assign': ['rp', 'outs', 'ch', 'h', 'hr', 'bb', 'sb', 'pso', 'er', 'km'], 'kmAlt': 'g',
    'ctype': {'team': {'label': 'Team', 'plural': 'teams'}, 'lg': {'label': 'League', 'plural': 'leagues'}, 'pos': {'label': 'Position', 'plural': 'positions'},
              'bats': {'label': 'Bats', 'plural': 'bats'}, 'throws': {'label': 'Throws', 'plural': 'throws'}, 'cty': {'label': 'Birth country', 'plural': 'birth countries'}},
    'c2': c2, 't': out_rows}}
js = ('/* um/engine/data/lib-mlb.js — Hub v21.55 — Claude, 9 Dec 2026. Éric, voice, 8 Dec 2026, 23 h 44: fill the empty environments with the biggest '
      'public, latest datasets. Built by build_mlb.py from the Lahman Baseball Database (CC-BY-SA 3.0). */\nwindow.LIB = window.LIB || [];\nwindow.LIB.push('
      + json.dumps(lib, ensure_ascii=False, separators=(',', ':')) + ');\n')
open(out, 'w', encoding='utf-8').write(js)
print('players', len(out_rows), 'T0', n0, 'T1', n1, 'both', both, 'c2', len(c2), 'bytes', len(js.encode()))
