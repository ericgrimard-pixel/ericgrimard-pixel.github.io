"""Voyage — passenger-miles per day as an observable attribute, collapsed on every level (Éric, chat, 4 Dec 2026, 22 h 06:
« Please add miles per Day as an observable variable that collapses on all levels »).
pmiles = Σ passengers per day × non-stop miles, over the same market set as the existing values:
  Class 1 (airport or city): every market with it at either end (DOT market listed once).
  Class 2 region / state / size / flows: every market touching a member, counted ONCE (agg, like pax and rev).
  Class 2 airline: the airline's own share of each market where DOT names it (large_ms or lf_ms × passengers).
  Class 3 / Class 4: the engine's own collapse of the column (nothing to add).
Identity kept: fare_mile = rev ÷ pmiles. Every existing pax / rev / markets value is recomputed first and must match the
published lib exactly; otherwise the script stops. Nothing invented: a take without markets keeps null.
Claude, 4 Dec 2026. Usage: python3 -I add_pmiles.py T1A.csv TABLE1.csv.gz ENGINE_DATA_DIR"""
import sys, csv, json, collections, os

T1A, C0, DD = sys.argv[1:4]
num = lambda v: (float(v.replace(',', '')) if (v or '').strip() not in ('',) else None)
r4 = lambda v, n=4: None if v is None else round(v, n)

def load(p):
    s = open(p, encoding='utf-8').read(); a = s.index('{'); b = s.rindex('}') + 1
    return s[:a], json.loads(s[a:b]), s[b:]

def dump(p, pre, j, post):
    open(p, 'w', encoding='utf-8').write(pre + json.dumps(j, ensure_ascii=False, separators=(',', ':')) + post)

# ---------- markets ----------
def markets_airport():
    M = collections.defaultdict(lambda: [None, None])
    for r in csv.DictReader(open(T1A, encoding='utf-8-sig')):
        yq = (int(r['Year']), int(r['quarter']))
        if yq not in ((2025, 4), (2026, 1)): continue
        d = 0 if yq == (2025, 4) else 1
        k = tuple(sorted((r['airport_1'].strip().upper(), r['airport_2'].strip().upper())))
        m = {'mi': num(r['nsmiles']), 'pax': num(r['passengers']), 'fare': num(r['fare']),
             'clg': r['carrier_lg'].strip().upper(), 'mslg': num(r['large_ms']), 'flg': num(r['fare_lg']),
             'clow': r['carrier_low'].strip().upper(), 'mslow': num(r['lf_ms']), 'flow': num(r['fare_low'])}
        if M[k][d] is not None:
            a = M[k][d]
            if a['pax'] and m['pax'] and a['fare'] is not None and m['fare'] is not None:
                a['fare'] = (a['fare'] * a['pax'] + m['fare'] * m['pax']) / (a['pax'] + m['pax'])
            a['pax'] = (a['pax'] or 0) + (m['pax'] or 0)
        else: M[k][d] = m
    return M

def markets_city():
    """DOT Table 1 (city-pair), same reading and duplicate merge as build_fares_city.py (316d4e7b…bee5)."""
    import gzip, io
    raw = open(C0, 'rb').read()
    if raw[:2] == b'\x1f\x8b': raw = gzip.decompress(raw)
    M = collections.defaultdict(lambda: [None, None])
    for r in csv.DictReader(io.StringIO(raw.decode('utf-8-sig'))):
        try: yq = (int(float(r['Year'])), int(float(r['quarter'])))
        except ValueError: continue
        if yq not in ((2025, 4), (2026, 1)): continue
        d = 0 if yq == (2025, 4) else 1
        k = tuple(sorted((r['city1'], r['city2'])))
        m = {'mi': num(r['nsmiles']), 'pax': num(r['passengers']), 'fare': num(r['fare']),
             'clg': r['carrier_lg'].upper(), 'mslg': num(r['large_ms']), 'flg': num(r['fare_lg']),
             'clow': r['carrier_low'].upper(), 'mslow': num(r['lf_ms']), 'flow': num(r['fare_low'])}
        if M[k][d] is not None:
            a = M[k][d]
            if a['pax'] and m['pax'] and a['fare'] is not None and m['fare'] is not None:
                a['fare'] = (a['fare'] * a['pax'] + m['fare'] * m['pax']) / (a['pax'] + m['pax'])
            a['pax'] = (a['pax'] or 0) + (m['pax'] or 0)
        else: M[k][d] = m
    return M

def c1(M, s, d):
    pax = rev = pm = n = 0
    for k, tk in M.items():
        m = tk[d]
        if not m or m['pax'] is None or m['fare'] is None or s not in k: continue
        pax += m['pax']; rev += m['fare'] * m['pax']; n += 1
        if m['mi']: pm += m['mi'] * m['pax']
    return (pax, rev, pm, n) if pax else None

def grp(M, members, d):
    pax = rev = pm = n = n0 = 0
    for k, tk in M.items():
        m = tk[d]
        if not m or m['pax'] is None or m['fare'] is None or not (k[0] in members or k[1] in members): continue
        pax += m['pax']; rev += m['fare'] * m['pax']; n += 1; n0 += 1 if m['pax'] else 0
        if m['mi']: pm += m['mi'] * m['pax']
    return pax, rev, pm, (n, n0)

def air(M, code, d, once=True):
    pax = rev = pm = n = 0
    for k, tk in M.items():
        m = tk[d]
        if not m or m['pax'] is None: continue
        for cc, ms, fa in ((m['clg'], m['mslg'], m['flg']), (m['clow'], m['mslow'], m['flow'])):
            if cc != code or ms is None or fa is None: continue
            p = m['pax'] * ms; pax += p; rev += fa * p; n += 1
            if m['mi']: pm += m['mi'] * p
            if once: break   # airport builder: same carrier named twice counted once; city builder: counted for each role
    return pax, rev, pm, n

LINE = {'id': 'pmiles', 'fmt': 'int',
        'label': 'Passenger-miles per day (Σ passengers × non-stop miles; total paid ÷ passenger-miles = fare per mile)'}
REPORT = []
MKT0 = []  # Class 2 whose published market count leaves out zero-passenger markets (pax, rev, pmiles unaffected)

def apply(fname, M, pax_col, rev_col, once=True):
    p = os.path.join(DD, fname); pre, j, post = load(p); D = j['data']
    cols = D['cols']
    if 'pmiles' in cols: sys.exit(f'{fname}: pmiles already present')
    ip, ir = cols.index(pax_col), cols.index(rev_col)
    bad = 0; filled = [0, 0]
    for t in D['t']:
        for d in (0, 1):
            row = t['st'][d]
            v = c1(M, t['id'], d)
            have = row is not None and row[ip] is not None
            if have != (v is not None): bad += 1; print('C1 presence', fname, t['s'], d); continue
            if v is None:
                if row is not None: row.append(None)
                continue
            if r4(v[0], 1) != row[ip] or r4(v[1], 0) != row[ir]: bad += 1; print('C1 value', fname, t['s'], d, v[:2], row[ip], row[ir]); continue
            row.append(r4(v[2], 0) if v[2] else None); filled[d] += 1
    memb = collections.defaultdict(set)
    for t in D['t']:   # members with a fare at either take (the 501 floor carries airports absent from the fare table)
        if not any(r is not None and r[ip] is not None for r in t['st'][:2]): continue
        for ci in t['c2']: memb[ci].add(t['id'])
    bad2 = 0
    for ci, c in enumerate(D['c2']):
        if 'agg' not in c: continue
        for d, tk in ((0, 't0'), (1, 't1')):
            a = c['agg'][tk]
            pax, rev, pm, n = air(M, c['short'], d, once) if c['ty'] == 'airline' else grp(M, memb[ci], d)
            ns = n if isinstance(n, tuple) else (n,)
            if a.get('markets') in ns and a.get('markets') != ns[0]: MKT0.append((fname, c['id'], tk))
            if (r4(pax, 1) if pax else None) != a.get('pax') or (r4(rev, 0) if pax else None) != a.get('rev') or a.get('markets') not in ns:
                bad2 += 1
                if bad2 <= 8: print('C2', fname, c['id'], tk, (r4(pax, 1), r4(rev, 0), n), (a.get('pax'), a.get('rev'), a.get('markets')))
                continue
            a['pmiles'] = r4(pm, 0) if pm else None
    if bad or bad2: sys.exit(f'{fname}: {bad} Class 1 and {bad2} Class 2 values do not reproduce; nothing written')
    # rows shorter than cols (take absent) stay as they are; present rows got one more value
    for t in D['t']:
        for d in (0, 1):
            if t['st'][d] is not None and len(t['st'][d]) != len(cols) + 1: sys.exit(f'{fname}: row length {t["s"]}')
    cols.append('pmiles'); D['lines'].append(dict(LINE))
    if 'pmiles' not in D['assign']: D['assign'].insert(D['assign'].index('rev') + 1 if 'rev' in D['assign'] else len(D['assign']), 'pmiles')
    j['source'] = j['source'] + ' <b>v21.40</b> (Éric, 4 déc. 2026, 22 h 06 : « miles per day as an observable variable that collapses on all levels ») : + passagers-milles par jour (Σ passagers × milles sans escale), Classe 1, Classe 2 (agg, marché compté une fois), Classes 3 et 4 par le collapse du moteur ; total payé ÷ passagers-milles = tarif au mille.'
    dump(p, pre, j, post)
    REPORT.append((fname, len(D['t']), filled, sum(1 for c in D['c2'] if 'agg' in c)))

MA = markets_airport(); MC = markets_city()
apply('lib-travel-us-fares.js', MA, 'pax', 'rev')
apply('lib-travel-us-501.js', MA, 'pax', 'rev')
apply('lib-travel-us-fares-cities.js', MC, 'pax', 'rev', once=True)
for r in REPORT: print('OK', r)
print('markets count without zero-passenger markets [À VÉRIFIER]:', len(MKT0), MKT0[:10])
