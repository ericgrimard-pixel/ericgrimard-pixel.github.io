"""Per hour: GDELT GKG themes (V1Themes) x Noosphere points. For each article that names a point (same matcher as
noosphere_count_drive_v3.py), count it under each of its themes, for the whole field and for each point named, with the
outlet (SourceCommonName). Usage: python3 -I subjects_hour.py <count_script> <objects.csv> <outdir> HOUR..."""
import importlib.util, sys, os, json, re, collections, tempfile, shutil
script, objs, outdir = sys.argv[1:4]; hours = sys.argv[4:]
spec = importlib.util.spec_from_file_location('cnt', script); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
M.OBJ = objs; m = M.load(); norm = M.norm
DROP = ('TAX_', 'WB_', 'USPEC_', 'EPU_', 'CRISISLEX_', 'UNGP_', 'SOC_POINTSOFINTEREST', 'SOC_GENERALCRIME')
def hits_of(c):
    hits = set()
    for loc in c[9].split(';'):
        p = loc.split('#')
        if len(p) < 3: continue
        iso = m['fips'].get(p[2])
        if iso in m['country']: hits.add(m['country'][iso])
        if p[0] in ('2', '3', '4', '5') and iso:
            for i in m['places'].get(norm(p[1].split(',')[0]), ()):
                if iso in m['byid'][i]['place'].split(';'): hits.add(i)
    cand = set(norm(x) for x in c[13].split(';') if x)
    cand |= set(norm(x.rsplit(',', 1)[0]) for x in c[23].split(';') if x)
    mt = re.search(r'<PAGE_TITLE>(.*?)</PAGE_TITLE>', c[26]) if len(c) > 26 else None
    if mt:
        toks = re.findall(r"[\w'&.-]+", mt.group(1).lower())
        for k in range(1, 6):
            for j in range(len(toks) - k + 1):
                g = ' '.join(toks[j:j + k]); cand.add(g)
                for i in m['places'].get(g, ()): hits.add(i)
    for x in cand:
        for i in m['names'].get(x, ()): hits.add(i)
    return hits
for h in hours:
    tmp = tempfile.mkdtemp(prefix='gdth_'); tot = collections.Counter(); art = collections.defaultdict(collections.Counter)
    dom = collections.defaultdict(lambda: collections.defaultdict(set)); slices = 0
    try:
        for q in ('00', '15', '30', '45'):
            got = 0
            for kind in ('gkg.csv', 'translation.gkg.csv'):
                p = os.path.join(tmp, kind + '.zip')
                if not M.fetch(M.BASE + h + q + '00.' + kind + '.zip', p): continue
                got += 1
                for c in M.rows(p):
                    if len(c) < 24: continue
                    hs = hits_of(c)
                    if not hs: continue
                    th = {t for t in c[7].split(';') if t and not t.startswith(DROP)}
                    src = (c[3] or '').lower()
                    for t in th:
                        tot[t] += 1
                        for i in hs: art[i][t] += 1; dom[i][t].add(src)
                os.remove(p)
            if got == 2: slices += 1
        keep = {t for t, n in tot.items() if n >= 25}
        out = {'hour': h, 'slices': slices, 'tot': {t: tot[t] for t in keep},
               'pt': {i: {t: [art[i][t], sorted(dom[i][t])] for t in art[i] if t in keep} for i in art}}
        json.dump(out, open(os.path.join(outdir, 'th_%s.json' % h), 'w'), separators=(',', ':'))
        print(h, slices, len(keep), flush=True)
    finally: shutil.rmtree(tmp, ignore_errors=True)
