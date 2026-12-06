#!/usr/bin/env python3
"""Hub v21.44 — Voyage · routes as Class 1 (Éric, voice, 5 Dec 2026, 14 h 47 and 14 h 48, Toronto):
« the detail that was missing is all the routes, from one destination to the other: this is precisely our basic Class 1
  object […] once selected, we show those Class 1 objects, the lowest level of data points; they are only called and made
  obvious once the selection is done, because this extra layer is too heavy to be constantly displayed. »
« once a selection is made, the result has to be obvious, like 30 % more obvious than the rest […] so the user can observe
  the various airlines and routes he can move across. »

Builds engine/data/lib-travel-us-routes.js from files already in the repository, nothing fetched, nothing invented:
  - engine/data/travel-us-fares-routes.js  (DOT Consumer Airfare Report, Table 1a, 2,213 airport pairs, T0 2025 Q4, T1 2026 Q1)
  - engine/data/lib-travel-us-501.js       (airport names, cities, coordinates: OurAirports, public domain)
  - engine/data/travel-us-airline-names.js (carrier code -> name, v21.37)
Class 1 = one route (airport pair, non-directional as in the DOT table). Class 2 = its two airports, its largest carrier and
its lowest-fare carrier (at each take). Class 2 values are weighted ratios (Σ paid ÷ Σ passengers, Σ paid ÷ Σ passenger-miles),
as on the airport floor (v21.38). The floor is marked lazyC1: the engine draws a route only once a selection calls it.
Usage: python3 tools/build_travel_routes.py   (run from um/)
"""
import json, re, hashlib, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
UM = os.path.dirname(HERE)
D = os.path.join(UM, 'engine', 'data')


def js_obj(path, prefix_re):
    s = open(path, encoding='utf-8').read()
    m = re.search(prefix_re, s)
    if not m:
        sys.exit('prefix not found in ' + path)
    dec = json.JSONDecoder()
    obj, _ = dec.raw_decode(s[m.end():])
    return obj, s


routes, routes_src = js_obj(os.path.join(D, 'travel-us-fares-routes.js'), r'window\.UM_TRAVEL_FARES\s*=\s*')
air501, _ = js_obj(os.path.join(D, 'lib-travel-us-501.js'), r'window\.LIB\.push\(')
names, _ = js_obj(os.path.join(D, 'travel-us-airline-names.js'), r'var N\s*=\s*')

meta, rows = routes['meta'], routes['rows']
C = {c: i for i, c in enumerate(meta['cols'])}
ac = air501['data']['cols']
A = {}
for t in air501['data']['t']:
    st = t['st'][0] or t['st'][1]
    A[t['s']] = {'a': t['a'], 'al': t['al'], 'lat': st[ac.index('lat')], 'lon': st[ac.index('lon')]}


def carrier(c):
    if not c:
        return None
    e = names.get(c) or {}
    n = e.get('n') or meta['names'].get(c)
    if not n:
        return c + ' [INCOMPLET : nom]'
    return n + ' (' + c + ')' + (' [' + e['flag'] + ']' if e.get('flag') else '')


def r2(x, n):
    return None if x is None else round(x, n)


COLS = ['fare_pax', 'fare_mile', 'pax', 'rev', 'miles', 'pmiles', 'fare_lg', 'share_lg', 'fare_low', 'share_low',
        'd_fare_pax', 'd_fare_mile', 'lat', 'lon']
LINES = [
    {'id': 'fare_pax', 'label': 'Average fare per passenger on the route (USD, DOT Table 1a)', 'fmt': 'dec2'},
    {'id': 'fare_mile', 'label': 'Fare per mile on the route (USD per non-stop mile)', 'fmt': 'dec3'},
    {'id': 'pax', 'label': 'Passengers per day on the route (both directions)', 'fmt': 'int'},
    {'id': 'rev', 'label': 'Total paid per day on the route (USD, fare × passengers)', 'fmt': 'int'},
    {'id': 'miles', 'label': 'Non-stop distance (miles)', 'fmt': 'int'},
    {'id': 'pmiles', 'label': 'Passenger-miles per day (passengers × non-stop miles; total paid ÷ passenger-miles = fare per mile)', 'fmt': 'int'},
    {'id': 'fare_lg', 'label': "Largest carrier's fare (USD)", 'fmt': 'dec2'},
    {'id': 'share_lg', 'label': "Largest carrier's share of the route's passengers (%)", 'fmt': 'dec2'},
    {'id': 'fare_low', 'label': "Lowest-fare carrier's fare (USD)", 'fmt': 'dec2'},
    {'id': 'share_low', 'label': "Lowest-fare carrier's share of the route's passengers (%)", 'fmt': 'dec2'},
    {'id': 'd_fare_pax', 'label': 'Change of fare per passenger T₀ → T₁ (%, same value at both takes)', 'fmt': 'dec2'},
    {'id': 'd_fare_mile', 'label': 'Change of fare per mile T₀ → T₁ (%, same value at both takes)', 'fmt': 'dec2'},
    {'id': 'lat', 'label': 'Latitude of the route midpoint (between the two airports)', 'fmt': 'dec3'},
    {'id': 'lon', 'label': 'Longitude of the route midpoint (between the two airports)', 'fmt': 'dec3'},
]

take = []
for r in rows:
    a1, a2, miles = r[C['a1']], r[C['a2']], r[C['miles']]
    tk = []
    for k in ('t0', 't1'):
        pax, fare, fm = r[C['pax_' + k]], r[C['fare_' + k]], r[C['fare_mile_' + k]]
        if pax is None or fare is None:
            tk.append(None)
            continue
        tk.append({'pax': pax, 'fare': fare, 'fm': fm if fm is not None else (fare / miles if miles else None),
                   'lg': r[C['carrier_lg_' + k]], 'slg': r[C['share_lg_' + k]], 'flg': r[C['fare_lg_' + k]],
                   'low': r[C['carrier_low_' + k]], 'slow': r[C['share_low_' + k]], 'flow': r[C['fare_low_' + k]]})
    if not tk[0] and not tk[1]:
        continue
    take.append((a1, a2, miles, tk))

# Class 2: airports (both ends), largest carrier, lowest-fare carrier
apts = sorted({a for a1, a2, _, _ in take for a in (a1, a2)})
lgs = sorted({x['lg'] for *_, tk in take for x in tk if x and x['lg']})
lows = sorted({x['low'] for *_, tk in take for x in tk if x and x['low']})
c2, IX = [], {}
for a in apts:
    IX['airport:' + a] = len(c2)
    inf = A.get(a)
    c2.append({'id': 'airport:' + a, 'ty': 'airport', 'name': a + ' · ' + (inf['al'] if inf else '[INCOMPLET : aéroport hors des 501]'), 'short': a})
for c in lgs:
    IX['airline:' + c] = len(c2)
    c2.append({'id': 'airline:' + c, 'ty': 'airline', 'name': carrier(c), 'short': c})
for c in lows:
    IX['low:' + c] = len(c2)
    c2.append({'id': 'low:' + c, 'ty': 'low', 'name': carrier(c), 'short': c})
acc = [[{'pax': 0.0, 'rev': 0.0, 'pmiles': 0.0, 'markets': 0} for _ in range(2)] for _ in c2]

T = []
for a1, a2, miles, tk in take:
    i1, i2 = A.get(a1), A.get(a2)
    lat = (i1['lat'] + i2['lat']) / 2 if i1 and i2 else None
    lon = (i1['lon'] + i2['lon']) / 2 if i1 and i2 else None
    st, mem = [], {IX['airport:' + a1], IX['airport:' + a2]}
    dfp = dfm = None
    if tk[0] and tk[1]:
        dfp = 100 * (tk[1]['fare'] - tk[0]['fare']) / tk[0]['fare'] if tk[0]['fare'] else None
        dfm = 100 * (tk[1]['fm'] - tk[0]['fm']) / tk[0]['fm'] if tk[0]['fm'] else None
    for d, x in enumerate(tk):
        if not x:
            st.append(None)
            continue
        rev, pm = x['fare'] * x['pax'], x['pax'] * miles
        st.append([r2(x['fare'], 2), r2(x['fm'], 4), x['pax'], round(rev), miles, round(pm), r2(x['flg'], 2),
                   r2(None if x['slg'] is None else 100 * x['slg'], 2), r2(x['flow'], 2),
                   r2(None if x['slow'] is None else 100 * x['slow'], 2), r2(dfp, 2), r2(dfm, 2), r2(lat, 6), r2(lon, 6)])
        here = {IX['airport:' + a1], IX['airport:' + a2]}
        if x['lg']:
            here.add(IX['airline:' + x['lg']])
        if x['low']:
            here.add(IX['low:' + x['low']])
        mem |= here
        for ci in here:
            g = acc[ci][d]
            g['pax'] += x['pax']; g['rev'] += rev; g['pmiles'] += pm; g['markets'] += 1
    last = tk[1] or tk[0]
    g = [carrier(last['lg'])] if last['lg'] else []
    if last['low'] and last['low'] != last['lg']:
        g.append(carrier(last['low']))
    T.append({'s': a1 + '–' + a2, 'a': a1 + ' ⇄ ' + a2,
              'al': (i1['al'] if i1 else a1 + ' [INCOMPLET : aéroport hors des 501]') + ' ⇄ ' + (i2['al'] if i2 else a2 + ' [INCOMPLET : aéroport hors des 501]'),
              'id': a1 + '-' + a2, 'g': g, 'st': st, 'c2': sorted(mem)})

for ci, c in enumerate(c2):
    ag = {}
    for d, k in enumerate(('t0', 't1')):
        g = acc[ci][d]
        if not g['markets']:
            continue
        ag[k] = {'fare_pax': r2(g['rev'] / g['pax'], 2) if g['pax'] else None,
                 'fare_mile': r2(g['rev'] / g['pmiles'], 4) if g['pmiles'] else None,
                 'pax': round(g['pax'], 1), 'rev': round(g['rev']), 'markets': g['markets'], 'pmiles': round(g['pmiles']),
                 'miles': r2(g['pmiles'] / g['pax'], 1) if g['pax'] else None}
    c['agg'] = ag

n_both = sum(1 for t in T if t['st'][0] and t['st'][1])
src_sha = hashlib.sha256(routes_src.encode('utf-8')).hexdigest()
LIB = {
    'id': 'travel-us-routes', 'kind': 'cols', 'silo': 'Travel · United States',
    'name': 'Travel · US routes (' + str(len(T)) + ') · fares 2025 Q4 → 2026 Q1',
    'short': 'Travel routes',
    'source': ('U.S. DOT Consumer Airfare Report, Table 1a (raw CSV table1a_2025q4_2026q1.csv, SHA-256 <code>5d8d6d90…3130</code>), '
               'one object per airport pair (route, both directions), from engine/data/travel-us-fares-routes.js (SHA-256 <code>'
               + src_sha[:8] + '…' + src_sha[-4:] + '</code>). T₀ = 2025 Q4, T₁ = 2026 Q1. ' + str(len(T)) + ' routes, '
               + str(n_both) + ' at both takes, ' + str(len(T) - n_both) + ' at one take only (empty at the other). '
               'Class 2 : the two airports of the route (' + str(len(apts)) + '), its largest carrier (' + str(len(lgs))
               + ') and its lowest-fare carrier (' + str(len(lows)) + ') at each take; Class 2 values are weighted ratios '
               '(Σ paid ÷ Σ passengers, Σ paid ÷ Σ passenger-miles). Routes under the DOT table threshold are not in the table '
               '[INCOMPLET : marchés sous le seuil de la table]. <b>v21.44</b> (Éric, voix, 5 déc. 2026, 14 h 47 : « the routes … '
               'our basic Class 1 object … only called and made obvious once the selection is done ») : les routes ne sont dessinées '
               'qu’à la sélection (aéroport, compagnie, ou route), et la sélection est 30 % plus visible que le reste (14 h 48).'),
    'data': {
        'two': True, 'dates': ['T₀ · 2025 Q4', 'T₁ · 2026 Q1'], 'unit': 'routes', 'cols': COLS, 'lines': LINES,
        'assign': ['fare_pax', 'fare_mile', 'pax', 'rev', 'pmiles', 'fare_lg', 'share_lg', 'fare_low', 'd_fare_pax', 'd_fare_mile', 'km'],
        'kmAlt': 'fare_mile',
        'ctype': {'airport': {'label': 'Airport', 'plural': 'airports'},
                  'airline': {'label': 'Largest carrier', 'plural': 'largest carriers'},
                  'low': {'label': 'Lowest-fare carrier', 'plural': 'lowest-fare carriers'}},
        'lazyC1': True,
        'layersOn': ['airport'],
        'c2': c2, 't': T,
    },
}
out = ('/* v21.44 — Voyage · routes as Class 1, drawn only once a selection calls them (Éric, voice, 5 Dec 2026, 14 h 47–14 h 48).\n'
       '   Built by tools/build_travel_routes.py from travel-us-fares-routes.js, lib-travel-us-501.js and travel-us-airline-names.js. */\n'
       'window.LIB = window.LIB || [];\nwindow.LIB.push(' + json.dumps(LIB, ensure_ascii=False, separators=(',', ':')) + ');\n')
p = os.path.join(D, 'lib-travel-us-routes.js')
open(p, 'w', encoding='utf-8').write(out)
print(p, len(out.encode('utf-8')), 'bytes;', len(T), 'routes;', n_both, 'at both takes;', len(apts), 'airports;', len(lgs), 'largest carriers;', len(lows), 'lowest-fare carriers')
