"""build_cleveland.py — Hub v21.61 — Claude, 10 Dec 2026. Éric, voice, 10 Dec 2026, 11 h 13 – 11 h 15: the Art floor exists; MoMA and the Cleveland Museum of Art go there, beside Spotify.
Input: cleveland-art_collections_2025-2026.csv (Drive 12Of2cE3…, SHA-256 d112a6f3…6e65), built by Claude on 10 Dec 2026 from the Cleveland Museum of Art Open Access
data.csv (github.com/ClevelandMuseumArt/openaccess, Git LFS, deposited by Grok; T0 = commit a06b182 of 2025-02-24, T1 = commit 901764d of 2026-12-09).
Usage: python3 -I build_cleveland.py collections.csv lib-cleveland.js [cleveland-art_lines_2025-2026.csv]
v21.62 (Éric, voice, 10 Dec 2026, 17 h 16): the optional third file (build_art_lines.py) adds Fiche lines about the objects; never an axis."""
import csv, json, sys, hashlib
src, out = sys.argv[1], sys.argv[2]
LX = sys.argv[3] if len(sys.argv) > 3 else None
SHA = hashlib.sha256(open(src, 'rb').read()).hexdigest()
R = list(csv.DictReader(open(src, encoding='utf-8')))
AX = ['x_objects', 'y_median_year', 'z_pct_cited']
COLS = ['objects', 'year', 'cited']
LINES = [{'id': 'objects', 'label': 'Objects held in the collection', 'fmt': 'int'},
         {'id': 'year', 'label': 'Median creation year of the objects (creation_date_earliest; negative = BCE)', 'fmt': 'int'},
         {'id': 'cited', 'label': 'Objects with at least one citation (%)', 'fmt': 'dec2'}]
def take(r, k):
    v = [r[a + '_' + k] for a in AX]
    if v[0] == '': return None
    if '' in v: return False
    return [int(float(v[0])), int(round(float(v[1]))), round(float(v[2]), 4)]
EXTRA = [('creation_year_latest', 'Median latest creation year (creation_date_latest)', 'int'), ('pct_cc0', 'Objects in the public domain, CC0 (%)', 'dec2'),
         ('pct_on_view', 'Objects on view (%, current_location)', 'dec2'), ('pct_image', 'Objects with an image online (%)', 'dec2'),
         ('pct_exhibited', 'Objects with an exhibition history (%)', 'dec2'), ('pct_provenance', 'Objects with a provenance (%)', 'dec2'),
         ('pct_known_creator', 'Objects with a named creator (%)', 'dec2'), ('pct_gift', 'Objects acquired as gifts (%, creditline)', 'dec2'),
         ('n_types', 'Object types (number)', 'int'), ('n_cultures', 'Cultures (number)', 'int'), ('n_techniques', 'Techniques (number)', 'int')] if LX else []
LV = {}
if LX:
    SHA_L = hashlib.sha256(open(LX, 'rb').read()).hexdigest()
    for r in csv.DictReader(open(LX, encoding='utf-8')):
        LV[(r['collection'], r['take'])] = [None if r[k] == '' else (int(float(r[k])) if f == 'int' else float(r[k])) for k, _, f in EXTRA]
COLS += [k for k, _, _ in EXTRA]
LINES += [{'id': k, 'label': l, 'fmt': f} for k, l, f in EXTRA]
c2, IX, rows, left = [], {}, [], 0
def cid(ty, name):
    key = ty + ':' + name
    if key not in IX: IX[key] = len(c2); c2.append({'id': key, 'ty': ty, 'name': name, 'short': name})
    return IX[key]
for r in R:
    st = [take(r, 'T0'), take(r, 'T1')]
    if False in st or st == [None, None]: left += 1; continue
    if EXTRA: st = [(v + LV.get((r['collection'], tk), [None] * len(EXTRA))) if v else v for v, tk in zip(st, ['T0', 'T1'])]
    mem = [cid('div', r['department'])] if r['department'] else []
    rows.append({'s': r['collection'], 'id': 'cma-' + r['collection'], 'sg': r['collection'][:3].upper().strip(' -'), 'a': r['department'] or '—',
                 'g': [r['department'] or '[INCOMPLET]'], 'st': st, 'c2': mem})
n0 = sum(1 for r in rows if r['st'][0]); n1 = sum(1 for r in rows if r['st'][1]); both = sum(1 for r in rows if r['st'][0] and r['st'][1])
multi = sum(1 for r in R if r['departments_in_collection'] not in ('', '1'))
source = ('Art — The Cleveland Museum of Art, Open Access collection data, two editions: T₀ = 24 Feb 2025 (commit a06b182), T₁ = 9 Dec 2026 (commit 901764d), '
  'github.com/ClevelandMuseumArt/openaccess (data.csv, Git LFS, deposited by Grok on 10 Dec 2026; built by Claude, file SHA-256 <code>' + SHA[:8] + '…' + SHA[-4:] + '</code>). '
  'Class 1 = the dataset’s collection column: ' + str(len(rows)) + ' collections (' + str(n0) + ' at T₀, ' + str(n1) + ' at T₁, ' + str(both) + ' at both takes). '
  'Three analyses, one per axis: X objects held, Y median creation year (creation_date_earliest; negative = BCE), Z share of objects with at least one citation (%). '
  '[À VÉRIFIER] 1 799 objects without a whole creation year at T₀, 5 at T₁, left out of Y. '
  'Class 2 = the dataset’s department column only: ' + str(sum(1 for c in c2 if c['ty'] == 'div')) + ' departments; a collection spanning several departments (' + str(multi) + ') goes to its most frequent one at T₁. '
  'Licence: CC0 except objects marked Copyrighted [À VÉRIFIER]; metadata only, no image of any object.')
lib = {'id': 'cleveland', 'kind': 'cols', 'silo': 'Art · Cleveland Museum of Art', 'name': 'Cleveland Museum of Art · 2025 → 2026', 'source': source,
  'data': {'two': True, 'sigle': True, 'dates': ['2025', '2026'], 'unit': 'collections', 'cols': COLS, 'lines': LINES,
    'assign': ['objects', 'year', 'cited', 'objects', 'year', 'cited', 'objects', 'year', 'cited', 'km'], 'kmAlt': 'objects',
    'ctype': {'div': {'label': 'Department', 'plural': 'departments'}},  # key 'div' (a museum department is a division): a Class 2 key the engine shows on opening, engine.js untouched
    'c2': c2, 't': rows}}
js = ('/* um/engine/data/lib-cleveland.js — Hub v21.61 — Claude, 10 Dec 2026. Éric, voice, 10 Dec 2026, 11 h 13 – 11 h 15: MoMA and the Cleveland Museum of Art go in Art, beside Spotify. '
      'Built by build_cleveland.py; do not edit by hand. */\nwindow.LIB = window.LIB || [];\nwindow.LIB.push('
      + json.dumps(lib, ensure_ascii=False, separators=(',', ':')) + ');\n')
open(out, 'w', encoding='utf-8').write(js)
print('collections', len(rows), 'T0', n0, 'T1', n1, 'both', both, 'left', left, 'c2', len(c2), 'multi', multi, 'bytes', len(js.encode()))
