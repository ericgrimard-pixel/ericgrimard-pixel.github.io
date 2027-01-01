#!/usr/bin/env python3
"""Build um/engine/data/lib-noosphere.js (Hub v22.22, Claude, 31 Dec 2026) from the hourly GDELT counts.
T1 = the last 24 counted UTC hours, T0 = the 24 hours just before. Every value comes from the counts; nothing imputed.
Usage: python3 -I build_lib.py <hour_dir> <objects.csv> <out.js> <summary.json> [objects label] [themes_dir]
themes_dir (v22.22 r2, Éric, voice, 31 Dec 2026, 17 h 06 – 17 h 07): th_<hour>.json files from subjects_hour.py (GDELT V1Themes x points,
with outlets). The billboard = the 10 most talked-about subjects in T1 among the articles naming a point; for each subject and point,
the weight = distinct outlets talking about it with that point; silence (0) stays a value."""
import csv, json, os, sys, re, hashlib, collections, datetime as dt
hd, objp, outp, sump = sys.argv[1:5]
OSHA = hashlib.sha256(open(objp, 'rb').read()).hexdigest()
OLAB = sys.argv[5] if len(sys.argv) > 5 else 'v3.1'
THD = sys.argv[6] if len(sys.argv) > 6 else ''
files = sorted(f for f in os.listdir(hd) if re.fullmatch(r'hour_\d{10}\.csv', f))
hours = [f[5:15] for f in files]
assert len(hours) >= 48, len(hours)
hours = hours[-48:]
# the 48 hours must be contiguous
h0 = dt.datetime.strptime(hours[0], '%Y%m%d%H')
assert all(dt.datetime.strptime(h, '%Y%m%d%H') == h0 + dt.timedelta(hours=k) for k, h in enumerate(hours)), 'gap in hours'
W = [hours[:24], hours[24:]]
objs = list(csv.DictReader(open(objp, encoding='utf-8')))
ids = [o['id'] for o in objs]
acc = [collections.defaultdict(lambda: collections.Counter()) for _ in W]   # acc[w][id] -> Counter
hourly = [collections.defaultdict(dict) for _ in W]                      # hourly[w][id][hour] = articles
sha = hashlib.sha256()
for w, hs in enumerate(W):
    for h in hs:
        p = os.path.join(hd, 'hour_%s.csv' % h); b = open(p, 'rb').read(); sha.update(b)
        for r in csv.DictReader(open(p, encoding='utf-8')):
            assert r['slices'] == '4', p
            c = acc[w][r['id']]
            for k in ('articles_eng', 'articles_trans', 'events', 'as_speaker', 'people_sum'): c[k] += int(r[k])
            c['tone_sum'] += float(r['tone_sum'])
            hourly[w][r['id']][h] = int(r['articles_eng']) + int(r['articles_trans'])
# ---- billboard: the 10 world subjects (GDELT themes), weight = outlets per point ----
META = {'LEADER', 'GENERAL_GOVERNMENT', 'MEDIA_MSM', 'MEDIA_SOCIAL', 'AFFECT', 'DELAY', 'MOVEMENT_GENERAL'}  # GDELT's structural tags, not subjects
LABEL = {'GENERAL_HEALTH':'Health','MEDICAL':'Medicine','EDUCATION':'Education','KILL':'Killings','ARMEDCONFLICT':'Armed conflict',
 'LEGISLATION':'Legislation','SECURITY_SERVICES':'Police and security services','NATURAL_DISASTER':'Natural disasters','TRIAL':'Trials',
 'SCIENCE':'Science','ARREST':'Arrests','GEN_HOLIDAY':'Holidays','MARITIME':'Maritime','MILITARY':'Military','WOUND':'Wounded',
 'ELECTION':'Elections','PUBLIC_TRANSPORT':'Public transport','ECON_STOCKMARKET':'Stock markets','AGRICULTURE':'Agriculture',
 'UNREST_BELLIGERENT':'Unrest','ECON_TAXATION':'Taxes','TOURISM':'Tourism','PROTEST':'Protests','NEGOTIATIONS':'Negotiations',
 'TERROR':'Terrorism','CEASEFIRE':'Ceasefire','CYBER_ATTACK':'Cyber attacks','ECON_INFLATION':'Inflation','DRONES':'Drones','CORRUPTION':'Corruption'}
lab = lambda t: LABEL.get(t, t.replace('_', ' ').capitalize())
SUBJ = []; sub_out = [dict(), dict()]; sub_tot = [collections.Counter(), collections.Counter()]
if THD:
    for w, hs in enumerate(W):
        dsets = collections.defaultdict(set)
        for h in hs:
            d = json.load(open(os.path.join(THD, 'th_%s.json' % h), encoding='utf-8')); assert d['slices'] == 4, h
            sub_tot[w].update(d['tot'])
            for i, tt in d['pt'].items():
                for t, (n, doms) in tt.items(): dsets[(i, t)].update(doms)
        sub_out[w] = dsets
    SUBJ = [t for t, n in sub_tot[1].most_common() if t not in META and not t.endswith('_IMPLIED') and sub_tot[0][t] > 0][:10]
COLS = ['s%d' % (k + 1) for k in range(len(SUBJ))] + ['idx', 'art', 'hrs', 'ev', 'spk', 'tone', 'trans', 'peak', 'ppl', 'share']
LINES = [{'id':'s%d' % (k + 1),'label':'%s%s: outlets talking about it with this point, 24 h (0 = silent) · GDELT theme %s' % ('Billboard · ' if k == 0 else 'Subject %d · ' % (k + 1), lab(t), t),'fmt':'int'} for k, t in enumerate(SUBJ)] + [
 {'id':'idx','label':'Mentions against the centre (1 = mean of the 1,234 in the same 24 h) · GDELT','fmt':'dec2'},
 {'id':'art','label':'Articles naming it, 24 h (English + translingual GKG) · GDELT','fmt':'int'},
 {'id':'hrs','label':'Persistence: hours named, of 24 · GDELT','fmt':'int'},
 {'id':'ev','label':'Events with it as actor, 24 h · GDELT Events','fmt':'int'},
 {'id':'spk','label':'As speaker: articles it published, 24 h (media and sources, by web domain) · GDELT','fmt':'int'},
 {'id':'tone','label':'Mean tone of the articles naming it (below 0 darker, above 0 brighter) · GDELT','fmt':'dec2'},
 {'id':'trans','label':'Heard in other languages: translingual share of its articles · GDELT','fmt':'pctf'},
 {'id':'peak','label':'Burst: share of its 24 h articles in its busiest hour (1/24 = even, 1 = one flash) · GDELT','fmt':'pctf'},
 {'id':'ppl','label':'People counted in the articles naming it (affected, killed, arrested…), 24 h · GDELT','fmt':'int'},
 {'id':'share','label':'Share of all mentions of the 1,234, 24 h · GDELT','fmt':'pctf'},
]
tot = [sum(acc[w][i]['articles_eng'] + acc[w][i]['articles_trans'] for i in ids) for w in (0, 1)]
mean = [t / len(ids) for t in tot]
def take(w, i):
    c = acc[w][i]; art = c['articles_eng'] + c['articles_trans']; hh = hourly[w].get(i, {})
    return [len(sub_out[w].get((i, t), ())) for t in SUBJ] + [round(art / mean[w], 4), art, sum(1 for v in hh.values() if v > 0), c['events'], c['as_speaker'],
            round(c['tone_sum'] / art, 3) if art else None, round(c['articles_trans'] / art, 4) if art else None,
            round(max(hh.values()) / art, 4) if art else None, c['people_sum'], round(art / tot[w], 6)]
TYPE = {'country':'Countries','government':'Governments','region':'Regions','city':'Cities','legislature':'Legislatures','court':'Courts','party':'Parties',
 'intergovernmental_organization':'International bodies','central_bank':'Central banks','company':'Companies','media':'Media','source':'Sources',
 'ngo':'NGOs','institution':'Institutions','armed_group':'Armed groups'}
ZONE = {'Africa':'Africa','America':'America','East':'East','Europe':'Europe','Middle_East':'Middle East','South_Pacific':'South Pacific','International':'International'}
c2 = [{'id':'type:'+k,'ty':'type','name':v,'short':v} for k, v in TYPE.items()] + [{'id':'zone:'+k,'ty':'zone','name':v,'short':v} for k, v in ZONE.items()]
c2i = {c['id']: n for n, c in enumerate(c2)}
used = set()
def sig(o):
    if o['type'] == 'country' and len(o['place']) == 3: s = o['place']
    else:
        w = re.findall(r"[A-Za-z0-9]+", o['name']); s = ''.join(x[0] for x in w).upper()[:3] if len(w) >= 3 else (o['name'].upper().replace(' ', '')[:3])
    s = (s + 'XXX')[:3]
    return s
t = []
for o in objs:
    i = o['id']; zt = o['zone'] or 'International'
    st = [take(0, i), take(1, i)]
    a0, a1 = st[0][1], st[1][1]
    t.append({'s': o['name'], 'id': i, 'sg': sig(o),
              'a': '%s · %s · %s · articles %s → %s (24 h, T₀ → T₁)' % (o['name'], TYPE[o['type']][:-1] if TYPE[o['type']].endswith('s') else TYPE[o['type']], ZONE.get(zt, zt), f'{a0:,}', f'{a1:,}'),
              'g': [TYPE[o['type']], ZONE.get(zt, zt)], 'st': st,
              'c2': sorted({c2i['type:'+o['type']], c2i['zone:'+zt]})})
fmt = lambda hs: dt.datetime.strptime(hs[0], '%Y%m%d%H').strftime('%d %b %H:00') + ' → ' + (dt.datetime.strptime(hs[-1], '%Y%m%d%H') + dt.timedelta(hours=1)).strftime('%d %b %H:00') + ' UTC'
seen = [sum(1 for i in ids if acc[w][i]['articles_eng'] + acc[w][i]['articles_trans'] > 0) for w in (0, 1)]
src = (('Noosphere — the 1,234 fundamental data points (objects ' + OLAB + ', SHA-256 <code>' + OSHA[:8] + '…' + OSHA[-4:] + '</code>), each both speaker and subject. '
 'Two takes of 24 hours each, counted hour by hour from the GDELT 2.0 raw files (English and Translingual GKG, Events; storage.googleapis.com/data.gdeltproject.org, no account): '
 'T₀ = %s, T₁ = %s. Hours read: 48 of 48, every hour 4 of 4 fifteen-minute slices; hourly files SHA-256 <code>%s…</code>. '
 'Points named: %d at T₀, %d at T₁; a point not named counts 0 (it stays in the field). All mentions: %s at T₀, %s at T₁. '
 'Relative reading (Éric, 29 Dec 2026): X is each point against the mean of all 1,234 in the same take, so the change T₀ → T₁ is read against the centre. '
) % (
 fmt(W[0]), fmt(W[1]), sha.hexdigest()[:8], seen[0], seen[1], f'{tot[0]:,}', f'{tot[1]:,}') + ('Billboard (Éric, voice, 31 Dec 2026, 17 h 06 – 17 h 07): the analysis list opens on the most talked-about subject of the news world in T₁, then the next nine, ranked by the counts (GDELT V1 themes of the articles that name a point; GDELT\'s structural tags such as LEADER or GENERAL_GOVERNMENT left out): ' + '; '.join('%d. %s' % (k + 1, lab(x)) for k, x in enumerate(SUBJ)) + '. For each subject, a point\'s weight is the number of distinct outlets talking about it with that point (one paper or 200); a point at 0 is silent on it, and silence stays in the field as a value. X Y Z = billboard subject, mentions against the centre, persistence [PROPOSITION]. A subject typed by the user is not served live yet: it needs a new count. ' if SUBJ else 'X Y Z = mentions against the centre, persistence (hours named), events as actor [PROPOSITION — Éric named frequency, emitter and subject; which goes on which axis is open]. ') + (
 'Class 2 = the list\'s own columns only: type (15) and zone (the six Santé zones + International). '
 '<span class="um-gap-badge">INCOMPLET</span> [INCOMPLET] matcher first pass (English names and ' + OLAB + ' aliases; short names such as Apple or BP are missed); tone is GDELT\'s own measure, not yet arrows and flowers; '
 'impacted, heard (audiences), disproportion, organic versus cover story, ties, dissent and embers are open in the Noosphere note and are not drawn. Framework page: noosphere/.')) 
sysd = {'id':'noosphere','kind':'cols','silo':'Noosphere','name':'Noosphere · 1,234 points · GDELT, 24 h → 24 h','short':'Noosphere','two':True,'sigle':True,
 'gap':'[INCOMPLET] matcher first pass; axes impacted, heard, disproportion not drawn yet.','source':src,
 'data':{'two':True,'sigle':True,'dates':['T₀ · '+fmt(W[0]),'T₁ · '+fmt(W[1])],'unit':'points','cols':COLS,'lines':LINES,
   'assign':(['s1','idx','hrs'] if SUBJ else ['idx','hrs','ev'])+['ev' if SUBJ else 'art','art' if SUBJ else 'spk','spk' if SUBJ else 'tone','tone' if SUBJ else 'trans','trans' if SUBJ else 'peak','peak' if SUBJ else 'ppl','km'],
   'ctype':{'type':{'label':'Type','plural':'types'},'zone':{'label':'Zone','plural':'zones'}},'layersOn':['type','zone'],
   'c2':c2,'t':t,'windows':{'T0':W[0],'T1':W[1]},
   'subjects':[{'col':'s%d' % (k + 1),'theme':x,'label':lab(x),'articles':[sub_tot[0][x],sub_tot[1][x]],'silent':[sum(1 for tt in t if tt['st'][w][k] == 0) for w in (0, 1)]} for k, x in enumerate(SUBJ)]}}
head = '/* um/engine/data/lib-noosphere.js — Hub v22.22 — Claude, 31 Dec 2026. Éric, voice, 31 Dec 2026, 15 h 23: Noosphere not "a stupid placeholder" but "the beginning of something". Built by noosphere/tools/build_lib.py from the hourly GDELT counts; do not edit by hand. */\n'
body = '(function(){\n  var bucket = (typeof LIB !== \'undefined\' && LIB && typeof LIB.push === \'function\') ? LIB : (window.LIB = window.LIB || []);\n  if (bucket.some(function (s) { return s && s.id === \'noosphere\'; })) return;\n  bucket.push(' + json.dumps(sysd, ensure_ascii=False, separators=(',', ':')) + ');\n})();\n'
open(outp, 'w', encoding='utf-8').write(head + body)
json.dump({'T0': fmt(W[0]), 'T1': fmt(W[1]), 'seen': seen, 'total': tot, 'hours_sha8': sha.hexdigest()[:8],
           'top_T1': sorted(((x['st'][1][1], x['s']) for x in t), reverse=True)[:12],
           'risers': sorted(((x['st'][1][0] - x['st'][0][0], x['s']) for x in t), reverse=True)[:8],
           'fallers': sorted(((x['st'][1][0] - x['st'][0][0], x['s']) for x in t))[:8]}, open(sump, 'w'), ensure_ascii=False, indent=1)
print('ok', len(t), os.path.getsize(outp))
