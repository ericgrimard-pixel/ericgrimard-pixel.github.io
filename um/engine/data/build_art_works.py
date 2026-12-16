"""build_art_works.py — Hub v21.83 — Claude, 15 Dec 2026.
Éric, voice, 15 Dec 2026, 14 h 01 – 14 h 08: in the Art universe every artwork carries its own address (one per work); the object window
shows the artwork itself, nothing more — the image linked straight from the museum, shown as soon as the work is selected; where the
work hangs does not matter (Art, not geography).
Reads the raw museum files already in the Hub (um/data/art, decoded and checked against manifest.json) and writes the works of each
Class 1, in buckets loaded only when a Class 1 is selected:
  works/moma/bNN.json       NN = ConstituentID mod 64; key = ConstituentID (the floor's Class 1 is the artist, id 'moma' + ConstituentID)
  works/cleveland/bNN.json  NN = crc32(collection) mod 16; key = the dataset's collection column (Class 1 id 'cma-' + collection)
  works/meta.json           sources, SHA-256, counts, format
Every address and image comes from the dataset's own columns (MoMA: URL, ImageURL; Cleveland: url, image_web). Nothing is built,
guessed or imputed: an empty column gives 0 and the window says [INCOMPLET]. Address and image are stored in short form only where the
column's value is rebuilt exactly from it (checked here, row by row); any other value is kept as given.
Edition: the latest take (MoMA 2026-12-08, Cleveland 2026-12-09). A work credited to a Class 1 only in the earlier take (2020 / 2025) is
listed under it too, marked with that year: with the latest take's columns when the work is still there, with the earlier take's own
columns when it is not.
Usage: python3 -I build_art_works.py RAWDIR OUTDIR"""
import csv, gzip, json, os, re, sys, base64, hashlib, zlib
csv.field_size_limit(10**9)
RAW, OUT = sys.argv[1], sys.argv[2]
YR = re.compile(r'(?<!\d)(1[0-9]{3}|20[0-2][0-9])(?!\d)')
MOMA_URL = 'https://www.moma.org/collection/works/'
MOMA_IMG = re.compile(r'https://www\.moma\.org/media/([A-Za-z0-9_-]+)\.jpg\?sha=([0-9a-f]+)')
RESIZE = {'-resize 1024x1024\\u003e': 0, '-resize 500x500\\u003e': 1}   # as written inside MoMA's own media key
CMA_URL = 'https://clevelandart.org/art/'
CMA_IMG = 'https://openaccess-cdn.clevelandart.org/{a}/{a}_web.jpg'

def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()

def rows(p):
    op = gzip.open if p.endswith('.gz') else open
    with op(p, 'rt', encoding='utf-8-sig') as f:
        yield from csv.DictReader(f)

def b64u(s): return base64.urlsafe_b64encode(s.encode('utf-8')).decode('ascii').rstrip('=')

def moma_key(fid, r): return b64u('[["f","%s"],["p","convert","%s"]]' % (fid, [k for k, v in RESIZE.items() if v == r][0]))

def moma_img(u):
    """ImageURL → [file, sha] or [file, sha, 1] (500 px), only when it rebuilds the column exactly; otherwise the value as given."""
    u = (u or '').strip()
    if not u: return 0
    m = MOMA_IMG.fullmatch(u)
    if m:
        k = m.group(1); j = base64.urlsafe_b64decode(k + '=' * (-len(k) % 4)).decode('utf-8')
        jm = re.fullmatch(r'\[\["f","(\d+)"\],\["p","convert","(.*)"\]\]', j)
        if jm and jm.group(2) in RESIZE:
            fid, r = jm.group(1), RESIZE[jm.group(2)]
            if 'https://www.moma.org/media/%s.jpg?sha=%s' % (moma_key(fid, r), m.group(2)) == u:
                return [int(fid), m.group(2)] + ([1] if r else [])
    return u

def moma_url(oid, u):
    u = (u or '').strip()
    if not u: return 0
    return 1 if u == MOMA_URL + oid else u

def year(d):
    m = YR.search(d or ''); return int(m.group(1)) if m else 99999

def order(ws):  # works with an image first, then by the year written in the date, then by id (presentation order only)
    return sorted(ws, key=lambda w: (0 if w[4] else 1, year(w[2]), str(w[0])))

stats = {}
os.makedirs(os.path.join(OUT, 'moma'), exist_ok=True); os.makedirs(os.path.join(OUT, 'cleveland'), exist_ok=True)

# ---------------- MoMA ----------------
M1 = os.path.join(RAW, 'MoMA_Artworks_3cccf5d_2026-12-08.csv.gz'); M0 = os.path.join(RAW, 'MoMA_Artworks_a546832_2020-01-01.csv.gz')
art = {}; seen = {}; n = {'works_T1': 0, 'works_T0_only': 0, 'credits_T0_only': 0, 'address': 0, 'image': 0, 'kept_as_given_url': 0, 'kept_as_given_img': 0, 'no_constituent': 0}
def cids(w): return [i.strip() for i in (w['ConstituentID'] or '').split(',') if i.strip()]
def rec_moma(w, imgcol, ed, count=True):
    oid = (w['ObjectID'] or '').strip(); u = moma_url(oid, w['URL']); im = moma_img(w[imgcol])
    if count:
        n['address'] += bool(u); n['image'] += bool(im)
        n['kept_as_given_url'] += isinstance(u, str); n['kept_as_given_img'] += isinstance(im, str)
    return [int(oid) if oid.isdigit() else oid, (w['Title'] or '').strip(), (w['Date'] or '').strip(), u, im] + ([ed] if ed else [])
for w in rows(M1):
    oid = (w['ObjectID'] or '').strip(); n['works_T1'] += 1; ids = cids(w)
    r = rec_moma(w, 'ImageURL', None); seen[oid] = (ids, r)
    if not ids: n['no_constituent'] += 1; continue
    for i in ids: art.setdefault(i, []).append(r)
for w in rows(M0):  # the earlier take: a work credited there to an artist the latest take does not credit keeps that credit, marked 2020
    oid = (w['ObjectID'] or '').strip(); ids = cids(w)
    if oid in seen:
        new = [i for i in ids if i not in seen[oid][0]]
        if new: n['credits_T0_only'] += len(new); r = seen[oid][1][:5] + [2020]
    else:
        n['works_T0_only'] += 1; new = ids
        if not ids: n['no_constituent'] += 1; continue
        r = rec_moma(w, 'ThumbnailURL', 2020)  # only in 2020: that edition's own columns
    for i in new: art.setdefault(i, []).append(r)
bad = [k for k in art if not k.isdigit()]
assert not bad, bad[:5]
B = 64; buckets = [dict() for _ in range(B)]
for k, ws in art.items(): buckets[int(k) % B][k] = order(ws)
for b in range(B):
    with open(os.path.join(OUT, 'moma', 'b%02d.json' % b), 'w', encoding='utf-8') as f:
        json.dump({'v': 1, 'm': 'moma', 'b': b, 'w': dict(sorted(buckets[b].items(), key=lambda kv: int(kv[0])))}, f, ensure_ascii=False, separators=(',', ':'))
n['artists'] = len(art); stats['moma'] = n

# ---------------- Cleveland ----------------
C1 = os.path.join(RAW, 'Cleveland_data_901764d_2026-12-09.csv.gz'); C0 = os.path.join(RAW, 'Cleveland_data_a06b182_2025-02-24.csv.gz')
col = {}; seen = {}; c = {'objects_T1': 0, 'objects_T0_only': 0, 'moved_T0_only': 0, 'address': 0, 'image': 0, 'kept_as_given_url': 0, 'kept_as_given_img': 0, 'no_collection': 0}
def rec_cma(w, ed):
    a = (w['accession_number'] or '').strip()
    u = (w['url'] or '').strip(); u = 0 if not u else (1 if u == CMA_URL + a else u)
    im = (w['image_web'] or '').strip(); im = 0 if not im else (1 if im == CMA_IMG.format(a=a) else im)
    c['address'] += bool(u); c['image'] += bool(im); c['kept_as_given_url'] += isinstance(u, str); c['kept_as_given_img'] += isinstance(im, str)
    return [a, (w['title'] or '').strip(), (w['creation_date'] or '').strip(), u, im] + ([ed] if ed else [])
for w in rows(C1):
    i = (w['id'] or '').strip(); k = (w['collection'] or '').strip(); c['objects_T1'] += 1
    if not k: c['no_collection'] += 1; continue
    r = rec_cma(w, None); seen[i] = (k, r); col.setdefault(k, []).append(r)
for w in rows(C0):  # the earlier take: an object then in another collection is listed there too, marked 2025, with the latest take's columns
    i = (w['id'] or '').strip(); k = (w['collection'] or '').strip()
    if not k: c['no_collection'] += 1; continue
    if i in seen:
        if seen[i][0] == k: continue
        c['moved_T0_only'] += 1; r = seen[i][1][:5] + [2025]
    else:
        c['objects_T0_only'] += 1; r = rec_cma(w, 2025)
    col.setdefault(k, []).append(r)
CB = 16; cb = [dict() for _ in range(CB)]
for k, ws in col.items(): cb[zlib.crc32(k.encode('utf-8')) % CB][k] = order(ws)
for b in range(CB):
    with open(os.path.join(OUT, 'cleveland', 'b%02d.json' % b), 'w', encoding='utf-8') as f:
        json.dump({'v': 1, 'm': 'cleveland', 'b': b, 'w': dict(sorted(cb[b].items()))}, f, ensure_ascii=False, separators=(',', ':'))
c['collections'] = len(col); stats['cleveland'] = c

meta = {
  'v': 1, 'built_by': 'build_art_works.py (Hub v21.83, Claude, 15 Dec 2026)',
  'rule': "Éric, voice, 15 Dec 2026: one address per artwork; the object window shows the artwork itself, linked from the museum, as soon as it is selected; no location.",
  'format': {
    'work': '[id, title, date, address, image] (+ year of the earlier take when the work is only there)',
    'moma': {'bucket': 'int(ConstituentID) mod 64', 'address': '1 = ' + MOMA_URL + '{id}; 0 = [INCOMPLET]; text = as given',
             'image': '[file, sha] = https://www.moma.org/media/{base64url(\'[["f","file"],["p","convert","-resize 1024x1024\\u003e"]]\')}.jpg?sha={sha}; [file, sha, 1] = same with 500x500; 0 = [INCOMPLET]; text = as given'},
    'cleveland': {'bucket': 'crc32(collection, UTF-8) mod 16', 'address': '1 = ' + CMA_URL + '{accession}; 0 = [INCOMPLET]; text = as given',
                  'image': '1 = ' + CMA_IMG.replace('{a}', '{accession}') + '; 0 = [INCOMPLET]; text = as given'},
    'order': 'works with an image first, then the year written in the date, then id (presentation only)'},
  'sources': {os.path.basename(p): sha(p) for p in (M1, M0, C1, C0)},
  'counts': stats}
with open(os.path.join(OUT, 'meta.json'), 'w', encoding='utf-8') as f: json.dump(meta, f, ensure_ascii=False, indent=1)
print(json.dumps(stats, indent=1))
