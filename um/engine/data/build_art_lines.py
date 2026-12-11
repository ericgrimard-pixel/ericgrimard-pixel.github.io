"""build_art_lines.py — Hub v21.62 — Claude, 10 Dec 2026. Éric, voice, 10 Dec 2026, 17 h 16 (relayed by YB1, note 1jWKDNrX…): on the museum floors, take out the
health rows (they have nothing to do with art) and put in the information generally available about the works the museums hold; [INCOMPLET] where none exists.
Reads the raw museum files (um/data/art, decoded and checked against manifest.json) and writes two CSVs of Fiche lines, one row per Class 1 and take:
  moma-art_lines_2020-2026.csv      (artist = ConstituentID; a work credits every ConstituentID it lists, as for the axes)
  cleveland-art_lines_2025-2026.csv (collection = the dataset's collection column)
Usage: python3 -I build_art_lines.py RAWDIR OUTDIR. Only lines: nothing here goes on an axis."""
import csv, re, sys, os, statistics as st
csv.field_size_limit(10**9)
RAW, OUT = sys.argv[1], sys.argv[2]
YR = re.compile(r'(?<!\d)(1[0-9]{3}|20[0-2][0-9])(?!\d)')
def med(v): return round(st.median(v), 2) if v else ''
def pct(k, n): return round(100.0 * k / n, 4) if n else ''
def num(x):
    try: v = float(x); return v if v > 0 else None
    except Exception: return None
# ---- MoMA
TAKES = [('T0', 'a546832_2020-01-01'), ('T1', '3cccf5d_2026-12-08')]
mo = {}
for tk, tag in TAKES:
    art = {r['ConstituentID']: r for r in csv.DictReader(open(os.path.join(RAW, 'MoMA_Artists_' + tag + '.csv'), encoding='utf-8-sig'))}
    acc = {}
    for w in csv.DictReader(open(os.path.join(RAW, 'MoMA_Artworks_' + tag + '.csv'), encoding='utf-8-sig')):
        ids = [i.strip() for i in (w['ConstituentID'] or '').split(',') if i.strip()]
        if not ids: continue
        y = YR.search(w['Date'] or ''); cl = (w['CreditLine'] or '').lower()
        img = (w.get('ImageURL') if 'ImageURL' in w else w.get('ThumbnailURL')) or ''
        for i in ids:
            a = acc.setdefault(i, {'n': 0, 'yr': [], 'wd': [], 'dp': [], 'gift': 0, 'pur': 0, 'cat': 0, 'img': 0, 'view': 0, 'cls': set(), 'med': set()})
            a['n'] += 1
            if y: a['yr'].append(int(y.group(1)))
            v = num(w['Width (cm)']);  a['wd'] += [v] if v else []
            v = num(w['Depth (cm)']);  a['dp'] += [v] if v else []
            a['gift'] += 'gift' in cl; a['pur'] += 'purchase' in cl
            a['cat'] += (w['Cataloged'] == 'Y'); a['img'] += bool(img.strip())
            a['view'] += bool((w.get('OnView') or '').strip())
            if w['Classification']: a['cls'].add(w['Classification'])
            if w['Medium']: a['med'].add(w['Medium'])
    for i, a in acc.items():
        r = art.get(i, {})
        by = int(r['BeginDate']) if (r.get('BeginDate') or '0').isdigit() and int(r.get('BeginDate') or 0) > 0 else ''
        dy = int(r['EndDate']) if (r.get('EndDate') or '0').isdigit() and int(r.get('EndDate') or 0) > 0 else ''
        mo[(i, tk)] = [a['n'], med(a['yr']), med(a['wd']), med(a['dp']), pct(a['gift'], a['n']), pct(a['pur'], a['n']), pct(a['cat'], a['n']),
                       pct(a['img'], a['n']), (pct(a['view'], a['n']) if tk == 'T1' else ''), len(a['cls']), len(a['med']), by, dy]
MO_COLS = ['works', 'creation_year', 'width_cm', 'depth_cm', 'pct_gift', 'pct_purchase', 'pct_cataloged', 'pct_image', 'pct_on_view', 'n_classifications', 'n_mediums', 'birth_year', 'death_year']
with open(os.path.join(OUT, 'moma-art_lines_2020-2026.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['constituent_id', 'take'] + MO_COLS)
    for (i, tk) in sorted(mo, key=lambda k: (int(k[0]) if k[0].isdigit() else 10**9, k[0], k[1])): w.writerow([i, tk] + mo[(i, tk)])
# ---- Cleveland
CT = [('T0', 'a06b182_2025-02-24'), ('T1', '901764d_2026-12-09')]
cv = {}
for tk, tag in CT:
    acc = {}
    for o in csv.DictReader(open(os.path.join(RAW, 'Cleveland_data_' + tag + '.csv'), encoding='utf-8-sig')):
        c = o['collection']
        if not c: continue
        a = acc.setdefault(c, {'n': 0, 'late': [], 'cc0': 0, 'view': 0, 'img': 0, 'exh': 0, 'prov': 0, 'cre': 0, 'gift': 0, 'ty': set(), 'cu': set(), 'te': set()})
        a['n'] += 1
        try: a['late'].append(int(float(o['creation_date_latest'])))
        except Exception: pass
        a['cc0'] += o['share_license_status'] == 'CC0'; a['view'] += bool(o['current_location'].strip())
        a['img'] += bool(o['image_web'].strip()); a['exh'] += bool(o['exhibitions'].strip())
        a['prov'] += o['provenance'].strip() not in ('', '[]'); a['cre'] += o['creators'].strip() not in ('', '[]')
        a['gift'] += 'gift' in o['creditline'].lower()
        if o['type']: a['ty'].add(o['type'])
        if o['culture'].strip() not in ('', '[]'): a['cu'].add(o['culture'])
        if o['technique']: a['te'].add(o['technique'])
    for c, a in acc.items():
        cv[(c, tk)] = [a['n'], med(a['late']), pct(a['cc0'], a['n']), pct(a['view'], a['n']), pct(a['img'], a['n']), pct(a['exh'], a['n']),
                       pct(a['prov'], a['n']), pct(a['cre'], a['n']), pct(a['gift'], a['n']), len(a['ty']), len(a['cu']), len(a['te'])]
CV_COLS = ['objects', 'creation_year_latest', 'pct_cc0', 'pct_on_view', 'pct_image', 'pct_exhibited', 'pct_provenance', 'pct_known_creator', 'pct_gift', 'n_types', 'n_cultures', 'n_techniques']
with open(os.path.join(OUT, 'cleveland-art_lines_2025-2026.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f); w.writerow(['collection', 'take'] + CV_COLS)
    for k in sorted(cv): w.writerow([k[0], k[1]] + cv[k])
print('moma rows', len(mo), 'cleveland rows', len(cv))
