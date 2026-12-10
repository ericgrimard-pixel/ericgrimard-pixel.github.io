#!/usr/bin/env python3
"""Hub v21.58 - country Fiche lines 'average monthly earnings of employees' (Éric, voice, 10 Dec 2026, 0 h 24: the average salary per country).
Source: ILOSTAT EAR_EMTA_SEX_CUR_NB_A (average monthly earnings of employees by sex and currency; current code of the deprecated
EAR_4MTH_SEX_CUR_NB_A [A VERIFIER]), rplumber.ilo.org, read by Grok 10 Dec 2026 0 h 29 (Toronto), ILOSTAT last update 30/11/2026.
Takes T0 = 1990, T1 = 2024, exact year only: no imputation, no nearest year. Shown as Fiche lines, never on an axis (the column is not whole).
Carried to Santé · Countries (cols as given) and to every floor already carrying the country columns (lib-sante-transversal.js, prefix x_).
Usage: python3 -I build_country_wages.py <EAR_EMTA_SEX_CUR_NB_A.csv.gz> <sante-pays_1990-2024.csv> <out_dir>"""
import csv, gzip, hashlib, io, json, os, sys
gz, sante, out = sys.argv[1:4]
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
codes = [r["iso3"] for r in csv.DictReader(open(sante, encoding="utf-8"))]
V = {}
for r in csv.DictReader(io.StringIO(gzip.decompress(open(gz, "rb").read()).decode("utf-8-sig"), newline="")):
    if r["obs_value"] and r["time"] in ("1990", "2024"):
        V.setdefault((r["ref_area"], r["sex"], r["classif1"], r["time"]), round(float(r["obs_value"]), 2))
COLS = [("wage_ppp", "SEX_T", "CUR_TYPE_PPP", "Average monthly earnings of employees, both sexes (PPP $) · ILOSTAT EAR_EMTA · exact year only [INCOMPLET where empty]"),
        ("wage_usd", "SEX_T", "CUR_TYPE_USD", "Average monthly earnings of employees, both sexes (US$) · ILOSTAT EAR_EMTA · exact year only [INCOMPLET where empty]"),
        ("wage_ppp_f", "SEX_F", "CUR_TYPE_PPP", "Average monthly earnings of employees, women (PPP $) · ILOSTAT EAR_EMTA · exact year only"),
        ("wage_ppp_m", "SEX_M", "CUR_TYPE_PPP", "Average monthly earnings of employees, men (PPP $) · ILOSTAT EAR_EMTA · exact year only")]
tab, cov = {}, {c[0]: {"1990": 0, "2024": 0} for c in COLS}
for iso in codes:
    st = [[V.get((iso, s, cu, y)) for _, s, cu, _ in COLS] for y in ("1990", "2024")]
    for j, y in enumerate(("1990", "2024")):
        for k, c in enumerate(COLS):
            if st[j][k] is not None: cov[c[0]][y] += 1
    if any(v is not None for row in st for v in row): tab[iso] = st
cols = [c[0] for c in COLS]; lines = [{"id": c[0], "label": c[3], "fmt": "dec2"} for c in COLS]
js = ("/* um/engine/data/lib-country-wages.js — Hub v21.58 — Claude, 10 Dec 2026. Éric, voice, 10 Dec 2026, 0 h 24: the average salary per country. "
      "Built by build_country_wages.py; do not edit by hand. ILOSTAT EAR_EMTA_SEX_CUR_NB_A, SHA-256 " + sha(gz) + ". Exact years 1990 / 2024 only, nothing imputed. "
      "Fiche lines only: never assigned to an axis, the floors' geometry is unchanged. Load after lib-sante-transversal.js. */\n"
      "(function(){\n  var L = (typeof LIB !== 'undefined' && LIB) ? LIB : (window.LIB || []);\n"
      "  var COLS = " + json.dumps(cols) + ";\n  var LINES = " + json.dumps(lines, ensure_ascii=False) + ";\n"
      "  var TAB = " + json.dumps(tab, separators=(",", ":")) + ";\n"
      "  var NUL = COLS.map(function () { return null; });\n"
      "  window.UM_COUNTRY_WAGES = {cols: COLS, lines: LINES, takes: ['1990', '2024'], t: TAB};\n"
      "  L.forEach(function (s) {\n"
      "    if (!s || s.kind !== 'cols' || !s.data || !Array.isArray(s.data.t)) return;\n"
      "    var pre = s.id === 'sante-pays' ? '' : ((s.transversal || []).join(' ').indexOf('sante-pays') >= 0 ? 'x_' : null);\n"
      "    if (pre === null || s.data.cols.indexOf(pre + COLS[0]) >= 0) return;\n"
      "    var D = s.data, hit = D.t.filter(function (o) { return TAB[o.id]; }).length;\n"
      "    COLS.forEach(function (c, k) { D.cols.push(pre + c); D.lines.push({id: pre + c, label: (pre ? 'Country · ' : '') + LINES[k].label, fmt: LINES[k].fmt}); });\n"
      "    D.t.forEach(function (o) { var r = TAB[o.id]; o.st = o.st.map(function (v, d) { return v ? v.concat(r ? r[d] : NUL) : v; }); });\n"
      "    s.transversal = (s.transversal || []).concat(['country-wages: ' + hit + '/' + D.t.length + ' with at least one value']);\n"
      "  });\n})();\n")
os.makedirs(out, exist_ok=True)
open(os.path.join(out, "lib-country-wages.js"), "w", encoding="utf-8", newline="\n").write(js)
print(json.dumps({"input_gz_sha256": sha(gz), "countries": len(codes), "with_any_value": len(tab), "coverage": cov,
                  "lib_sha256": sha(os.path.join(out, "lib-country-wages.js"))}, indent=1))
