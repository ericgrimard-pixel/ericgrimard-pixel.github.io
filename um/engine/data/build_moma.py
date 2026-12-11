"""build_moma.py — Hub v21.60 — Claude, 10 Dec 2026. Éric, voice, 10 Dec 2026, 11 h 13: the Art floor exists; that is where the MoMA goes.
Input: moma-art_artists_2020-2026.csv (Drive 1j3f5Ws7…, SHA-256 5b0073fa…805d), built by Claude on 9 Dec 2026 from the MoMA collection
(github.com/MuseumofModernArt/collection, Git LFS, deposited by Grok; T0 = edition 2020-01-01 a546832, T1 = edition 2026-12-08 3cccf5d).
Usage: python3 -I build_moma.py artists.csv lib-moma.js [moma-art_lines_2020-2026.csv]
v21.62 (Éric, voice, 10 Dec 2026, 17 h 16): the optional third file (build_art_lines.py) adds Fiche lines about the works; never an axis."""
import csv, json, sys, hashlib
src, out = sys.argv[1], sys.argv[2]
LX = sys.argv[3] if len(sys.argv) > 3 else None
SHA = hashlib.sha256(open(src, 'rb').read()).hexdigest()
R = list(csv.DictReader(open(src, encoding='utf-8')))
AX = ['x_works', 'y_median_height_cm', 'z_median_acq_year']
COLS = ['works', 'height', 'acq']
LINES = [{'id': 'works', 'label': 'Works held by the MoMA (rows crediting the artist)', 'fmt': 'int'},
         {'id': 'height', 'label': 'Median height of the artist’s works (cm)', 'fmt': 'dec2'},
         {'id': 'acq', 'label': 'Median acquisition year of the artist’s works', 'fmt': 'int'}]
def take(r, k):
    v = [r[a + '_' + k] for a in AX]
    if v[0] == '': return None
    if '' in v: return False
    return [int(float(v[0])), float(v[1]), int(round(float(v[2])))]
MIN_WORKS = 15  # [PROPOSITION] shown: artists holding at least 15 works at one take (a 13 056-artist floor takes minutes to open)
EXTRA = [('creation_year', 'Median creation year of the works (first year written in Date)', 'int'), ('width_cm', 'Median width of the works (cm)', 'dec2'),
         ('depth_cm', 'Median depth of the works (cm)', 'dec2'), ('pct_gift', 'Works acquired as gifts (%, CreditLine)', 'dec2'),
         ('pct_purchase', 'Works acquired by purchase (%, CreditLine)', 'dec2'), ('pct_cataloged', 'Works cataloged (%)', 'dec2'),
         ('pct_image', 'Works with an image online (%)', 'dec2'), ('pct_on_view', 'Works on view (%; the 2020 edition has no OnView column)', 'dec2'),
         ('n_classifications', 'Classifications (number)', 'int'), ('n_mediums', 'Distinct mediums (number)', 'int'),
         ('birth_year', 'Artist birth year (BeginDate)', 'int'), ('death_year', 'Artist death year (EndDate; empty = living or unknown)', 'int')] if LX else []
LV = {}
if LX:
    SHA_L = hashlib.sha256(open(LX, 'rb').read()).hexdigest()
    for r in csv.DictReader(open(LX, encoding='utf-8')):
        LV[(r['constituent_id'], r['take'])] = [None if r[k] == '' else (int(float(r[k])) if f == 'int' else float(r[k])) for k, _, f in EXTRA]
COLS += [k for k, _, _ in EXTRA]
LINES += [{'id': k, 'label': l, 'fmt': f} for k, l, f in EXTRA]
c2, IX, rows, left, below = [], {}, [], 0, 0
def cid(ty, name):
    key = ty + ':' + name
    if key not in IX: IX[key] = len(c2); c2.append({'id': key, 'ty': ty, 'name': name, 'short': name})
    return IX[key]
for r in R:
    st = [take(r, 'T0'), take(r, 'T1')]
    if False in st or st == [None, None]: left += 1; continue
    if max(v[0] for v in st if v) < MIN_WORKS: below += 1; continue
    if EXTRA: st = [(v + LV.get((r['constituent_id'], tk), [None] * len(EXTRA))) if v else v for v, tk in zip(st, ['T0', 'T1'])]
    mem = [cid('cty', r['nationality'])] if r['nationality'] else []
    if r['gender']: mem.append(cid('gen', r['gender']))
    rows.append({'s': r['display_name'] or ('[INCOMPLET] ' + r['constituent_id']), 'id': 'moma' + r['constituent_id'],
                 'sg': (r['nationality'] or '—')[:3].upper(), 'a': r['nationality'] or '—', 'g': [r['gender'] or '[INCOMPLET]'], 'st': st, 'c2': sorted(mem)})
n0 = sum(1 for r in rows if r['st'][0]); n1 = sum(1 for r in rows if r['st'][1]); both = sum(1 for r in rows if r['st'][0] and r['st'][1])
source = ('Art — The Museum of Modern Art (MoMA), New York, collection data, two editions: T₀ = 1 Jan 2020 (commit a546832), T₁ = 8 Dec 2026 (commit 3cccf5d), '
  'github.com/MuseumofModernArt/collection (Artworks.csv, Artists.csv, Git LFS, deposited by Grok on 9 Dec 2026; built by Claude, file SHA-256 <code>' + SHA[:8] + '…' + SHA[-4:] + '</code>). '
  'Class 1 = artist (ConstituentID): ' + f'{len(rows):,}'.replace(',', ' ') + ' artists (' + f'{n0:,}'.replace(',', ' ') + ' at T₀, ' + f'{n1:,}'.replace(',', ' ') + ' at T₁, ' + f'{both:,}'.replace(',', ' ') + ' at both takes). '
  '[PROPOSITION] shown: the ' + f'{len(rows):,}'.replace(',', '\u202f') + ' artists holding at least ' + str(MIN_WORKS) + ' works at one take; the other ' + f'{below:,}'.replace(',', '\u202f') + ' complete artists stay in the source file, out of view (a floor of all 13\u202f056 takes minutes to open). '
  'Three analyses, one per axis: X works held, Y median height of the works (cm), Z median acquisition year. '
  '[INCOMPLET] ' + f'{left:,}'.replace(',', ' ') + ' artists left out of the floor: no height or no full acquisition date at a take where they are present (nothing imputed). '
  'Class 2 = the dataset’s own columns only, as given in the T₁ edition: Nationality and Gender (2020 spellings « Male » / « Female » kept for artists who left the file [À VÉRIFIER]); an empty value gives no Class 2. '
  'Licence: CC0 (MoMA repository) [À VÉRIFIER]. Metadata only: no image of any work.')
lib = {'id': 'moma', 'kind': 'cols', 'silo': 'Art · MoMA', 'name': 'MoMA · 2020 → 2026', 'source': source,
  'data': {'two': True, 'sigle': True, 'dates': ['2020', '2026'], 'unit': 'artists', 'cols': COLS, 'lines': LINES,
    'assign': ['works', 'height', 'acq', 'works', 'height', 'acq', 'works', 'height', 'acq', 'km'], 'kmAlt': 'works',
    'ctype': {'cty': {'label': 'Nationality', 'plural': 'nationalities'}, 'gen': {'label': 'Gender', 'plural': 'genders'}},
    'c2': c2, 't': rows}}
js = ('/* um/engine/data/lib-moma.js — Hub v21.60 — Claude, 10 Dec 2026. Éric, voice, 10 Dec 2026, 11 h 13: the Art floor exists; that is where the MoMA goes. '
      'Built by build_moma.py; do not edit by hand. */\nwindow.LIB = window.LIB || [];\nwindow.LIB.push('
      + json.dumps(lib, ensure_ascii=False, separators=(',', ':')) + ');\n')
open(out, 'w', encoding='utf-8').write(js)
print('below', below, 'artists', len(rows), 'T0', n0, 'T1', n1, 'both', both, 'left', left, 'c2', len(c2), 'bytes', len(js.encode()))
