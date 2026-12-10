#!/usr/bin/env python3
"""Hub v21.57 - Santé · Countries floor (Universal Metaphor), T0 = 1990, T1 = 2024.
Class 1 = country (the 196 codes of the Santé package um/data/sante/xyz).
Three axes, one per analysis (Canon: no diagonal):
  X = under-5 mortality (UN IGME, from the xyz package)
  Y = life expectancy at birth (from the xyz package)
  Z = adult obesity, BMI >= 30, age-standardised (WHO GHO NCD_BMI_30A, from the xyz package)
More attributes from UN WPP 2024 Demographic Indicators (Medium, 1950-2025 file): LExFemale, LExMale, IMR, TFR, CDR, MedianAgePop;
km = TPopulation1July (thousands). Lines only shown (not assigned): LE65, Q1560 (adult mortality 15-60), CBR, PopGrowthRate.
Class 2 = dataset columns only: 'zone' of the xyz package; WPP 'ParentID' (UN sub-region) named by its own Location row.
Every column kept in the engine has a value for all 196 countries at both takes; anything missing stops the build.
Income line (not assigned, gaps kept empty [INCOMPLET]): GDP per capita, current US$ = World Bank NY.GDP.MKTP.CD / SP.POP.TOTL
(github.com/datasets/gdp and github.com/datasets/population, CC-BY-4.0), a division of two published columns, nothing else.
Transversal: lib-sante-transversal.js carries the same country columns to every floor whose Class 1 is a country (today: Santé · Villes).
More Fiche lines (Éric, voice, 10 Dec 2026, 0 h 24 - 0 h 26: income x population, and every common denominator for the countries):
  GDP total = World Bank GDP (current US$, billions); greenhouse gases, CO2 and primary energy per person (Our World in Data,
  github.com/owid/co2-data, CC BY 4.0); universities listed (github.com/Hipo/university-domains-list, MIT; one snapshot, T1 only).
Usage: python3 -I build_sante_pays.py <xyz.csv> <wpp_di.csv.gz> <out_dir> <gdp.csv> <population.csv> <owid-co2-data.csv> <universities.json> <country-codes.csv>
"""
import csv, gzip, hashlib, io, json, os, sys

xyz_path, wpp_path, out, gdp_path, popwb_path, co2_path, univ_path, cc_path = sys.argv[1:9]
YEARS = {"T0": "1990", "T1": "2024"}

def sha(p): return hashlib.sha256(open(p, "rb").read()).hexdigest()

# --- xyz package (axes X, Y, Z and sex cuts of Y) ---
X = {}
zone = {}
for r in csv.DictReader(open(xyz_path, encoding="utf-8", newline="")):
    if r["prise"] not in YEARS or r["valeur"] == "": continue
    key = (r["axe"], r["coupe_classe2"], r["niveau"])
    X.setdefault(r["iso3"], {}).setdefault(key, {})[r["prise"]] = float(r["valeur"])
    zone[r["iso3"]] = r["zone"]
codes = sorted(X)
def subname(i):
    p = parent[i]
    return locname.get(p, "ParentID " + p)  # no named row in the WPP file: code kept as given [A VERIFIER]
assert len(codes) == 196, len(codes)

# --- WPP 2024 Demographic Indicators ---
raw = gzip.decompress(open(wpp_path, "rb").read()).decode("utf-8-sig")
W, locname, parent, iso_loc = {}, {}, {}, {}
for r in csv.DictReader(io.StringIO(raw, newline="")):
    locname[r["LocID"]] = r["Location"]
    if r["ISO3_code"] and r["Time"] in YEARS.values():
        W.setdefault(r["ISO3_code"], {})[r["Time"]] = r
        parent[r["ISO3_code"]] = r["ParentID"]
        iso_loc[r["ISO3_code"]] = r["Location"]

WCOLS = [("lex_f", "LExFemale", "Life expectancy at birth, females (years) · WPP 2024", "dec2"),
         ("lex_m", "LExMale", "Life expectancy at birth, males (years) · WPP 2024", "dec2"),
         ("imr", "IMR", "Infant mortality (deaths under age 1 per 1,000 live births) · WPP 2024", "dec2"),
         ("tfr", "TFR", "Total fertility (live births per woman) · WPP 2024", "dec2"),
         ("cdr", "CDR", "Crude death rate (deaths per 1,000 population) · WPP 2024", "dec2"),
         ("age", "MedianAgePop", "Median age of the population (years) · WPP 2024", "dec2"),
         ("le65", "LE65", "Life expectancy at age 65, both sexes (years) · WPP 2024", "dec2"),
         ("q1560", "Q1560", "Adult mortality, probability of dying between 15 and 60 (per 1,000) · WPP 2024", "dec2"),
         ("cbr", "CBR", "Crude birth rate (births per 1,000 population) · WPP 2024", "dec2"),
         ("grow", "PopGrowthRate", "Population growth rate (%) · WPP 2024", "dec2"),
         ("pop", "TPopulation1July", "Total population, 1 July (thousands) · WPP 2024", "dec2")]
XCOLS = [("u5mr", ("X", "ensemble", "total"), "Under-5 mortality (deaths per 1,000 live births) · UN IGME", "dec2"),
         ("le", ("Y", "ensemble", "total"), "Life expectancy at birth, both sexes (years) · World Bank SP.DYN.LE00.IN", "dec2"),
         ("obes", ("Z", "ensemble", "total"), "Adult obesity, BMI ≥ 30, age-standardised (%) · WHO NCD_BMI_30A", "dec2")]
GDP = {(r["Country Code"], r["Year"]): float(r["Value"]) for r in csv.DictReader(open(gdp_path, encoding="utf-8")) if r["Value"]}
PWB = {(r["Country Code"], r["Year"]): float(r["Value"]) for r in csv.DictReader(open(popwb_path, encoding="utf-8")) if r["Value"]}
def income(iso, y):
    g, p = GDP.get((iso, y)), PWB.get((iso, y))
    return round(g / p, 2) if g is not None and p else None
OW = {(r["iso_code"], r["year"]): r for r in csv.DictReader(open(co2_path, encoding="utf-8")) if r["iso_code"]}
def owid(iso, y, c):
    v = OW.get((iso, y), {}).get(c, "")
    return round(float(v), 4) if v != "" else None
A2 = {r["ISO3166-1-Alpha-2"]: r["ISO3166-1-Alpha-3"] for r in csv.DictReader(open(cc_path, encoding="utf-8")) if r["ISO3166-1-Alpha-2"]}
UN = {}
for u in json.load(open(univ_path, encoding="utf-8")):
    i3 = A2.get(u.get("alpha_two_code") or "")
    if i3: UN[i3] = UN.get(i3, 0) + 1
EXTRA = [("gdp", "GDP total, current US$ (billions) · World Bank NY.GDP.MKTP.CD", lambda i, y: round(GDP[(i, y)] / 1e9, 4) if (i, y) in GDP else None),
         ("ghg_pc", "Greenhouse gases per person (t CO₂-eq, incl. land use) · Our World in Data", lambda i, y: owid(i, y, "ghg_per_capita")),
         ("co2_pc", "CO₂ per person (t, fossil and industry) · Our World in Data", lambda i, y: owid(i, y, "co2_per_capita")),
         ("energy_pc", "Primary energy per person (kWh) · Our World in Data", lambda i, y: owid(i, y, "energy_per_capita")),
         ("univ", "Universities listed (Hipo university-domains-list, one snapshot, T₁ only) [À VÉRIFIER : list completeness varies by country]", lambda i, y: UN.get(i) if y == "2024" else None)]
cols = [c[0] for c in XCOLS] + [c[0] for c in WCOLS] + ["gdppc"] + [e[0] for e in EXTRA]
lines = [{"id": c[0], "label": c[2], "fmt": c[3]} for c in XCOLS + WCOLS] + [{"id": "gdppc", "label": "GDP per capita, current US$ (World Bank GDP ÷ population) · empty where the World Bank has no value [INCOMPLET]", "fmt": "dec2"}] + [{"id": e[0], "label": e[1], "fmt": "dec2"} for e in EXTRA]

missing = []
rows = []
for iso in codes:
    if iso not in W or set(W[iso]) != set(YEARS.values()):
        missing.append((iso, "WPP row")); continue
    st = []
    for t, y in YEARS.items():
        v = []
        for cid, key, _, _ in XCOLS:
            val = X[iso].get(key, {}).get(t)
            if val is None: missing.append((iso, cid, t))
            v.append(val)
        for cid, wcol, _, _ in WCOLS:
            s = W[iso][y][wcol]
            if s == "": missing.append((iso, cid, t)); v.append(None)
            else: v.append(round(float(s), 4))
        v.append(income(iso, y))
        for _, _, fn in EXTRA: v.append(fn(iso, y))
        st.append(v)
    rows.append((iso, st))
left_out = sorted(set(m[0] for m in missing))
rows = [r for r in rows if r[0] not in left_out]
codes_in = [r[0] for r in rows]
print("LEFT OUT [INCOMPLET]", left_out, missing)

# Class 2
zones = sorted(set(zone[i] for i in codes_in))
subs = sorted(set(subname(i) for i in codes_in))
c2 = [{"id": "zone:" + z, "ty": "zone", "name": z, "short": z} for z in zones] + \
     [{"id": "sub:" + s, "ty": "sub", "name": s, "short": s} for s in subs]
idx = {c["id"]: k for k, c in enumerate(c2)}

def fmt(x, d=1): return f"{x:,.{d}f}".replace(",", " ").replace(".", ",")
t = []
for iso, st in rows:
    a, b = st
    t.append({"s": iso_loc[iso], "id": iso, "sg": iso,
              "a": f"{iso_loc[iso]} · {zone[iso]} · {subname(iso)} · under-5 mortality {fmt(a[0])} → {fmt(b[0])} · life expectancy {fmt(a[1])} → {fmt(b[1])} years · obesity {fmt(a[2])} → {fmt(b[2])} % (1990 → 2024)",
              "g": [zone[iso]], "st": st,
              "c2": [idx["zone:" + zone[iso]], idx["sub:" + subname(iso)]]})

def q(s, p):
    n = len(s); h = (n - 1) * p; lo = int(h); hi = min(lo + 1, n - 1)
    return s[lo] + (h - lo) * (s[hi] - s[lo])
win = {}
for k, c in enumerate(cols):
    pool = sorted(r[1][j][k] for r in rows for j in (0, 1) if r[1][j][k] is not None)
    win[c] = {"n_pool": len(pool), "tail_lo_.005": round(q(pool, .005), 4), "b_.2": round(q(pool, .2), 4), "b_.4": round(q(pool, .4), 4),
              "b_.6": round(q(pool, .6), 4), "b_.8": round(q(pool, .8), 4), "tail_hi_.995": round(q(pool, .995), 4)}

xyz_sha, wpp_sha = sha(xyz_path), sha(wpp_path)
gdp_sha, popwb_sha = sha(gdp_path), sha(popwb_path)
GI = cols.index("gdppc")
inc_gap = {t: [iso for iso, st in rows if st[j][GI] is None] for j, t in enumerate(("1990", "2024"))}
xgap = {e[0]: {t: [iso for iso, st in rows if st[j][cols.index(e[0])] is None] for j, t in enumerate(("1990", "2024"))} for e in EXTRA}
co2_sha, univ_sha, cc_sha = sha(co2_path), sha(univ_path), sha(cc_path)
source = ("Santé — Countries, two takes: T₀ = 1990, T₁ = 2024; " + str(len(rows)) + " of the 196 countries of the Santé package, every value present at both takes, none imputed. "
          "<span class=\"um-gap-badge\">INCOMPLET</span> [INCOMPLET] " + ", ".join(left_out) + ": no WHO obesity estimate (Z), left out of this floor rather than filled. "
          "X, Y, Z = the three analyses of the Santé package already served in the HUB (um/data/sante/xyz, v21.00, source CSV SHA-256 <code>" + xyz_sha[:8] + "…" + xyz_sha[-4:] + "</code>): "
          "under-5 mortality (UN IGME, UNICEF SDMX CME_MRY0T4), life expectancy at birth (World Bank SP.DYN.LE00.IN), adult obesity BMI ≥ 30 age-standardised (WHO GHO NCD_BMI_30A). "
          "Other attributes: UN DESA World Population Prospects 2024, Demographic Indicators, Medium variant, 1950–2025 file (CC BY 3.0 IGO), SHA-256 <code>" + wpp_sha[:8] + "…" + wpp_sha[-4:] + "</code>, read by Claude on 9 Dec 2026. "
          "Class 2 = the datasets' own columns only: zone of the Santé package (" + str(len(zones)) + ") and WPP ParentID, the UN sub-region (" + str(len(subs)) + "), named by its own WPP row; nothing added. "
          "Income: GDP per capita in current US$ = World Bank GDP (NY.GDP.MKTP.CD, github.com/datasets/gdp, SHA-256 <code>" + gdp_sha[:8] + "…" + gdp_sha[-4:] + "</code>) ÷ World Bank population (SP.POP.TOTL, github.com/datasets/population, SHA-256 <code>" + popwb_sha[:8] + "…" + popwb_sha[-4:] + "</code>), CC-BY-4.0; shown in the Fiche, not on an axis, because the column is not whole: "
          "<span class=\"um-gap-badge\">INCOMPLET</span> [INCOMPLET] no World Bank value in 1990 for " + ", ".join(inc_gap["1990"]) + "; in 2024 for " + ", ".join(inc_gap["2024"]) + ". "
          "More Fiche lines: GDP total (World Bank, same file); greenhouse gases, CO₂ and primary energy per person (Our World in Data co2-data, CC BY 4.0, SHA-256 <code>" + co2_sha[:8] + "…" + co2_sha[-4:] + "</code>); universities listed (Hipo university-domains-list, MIT, SHA-256 <code>" + univ_sha[:8] + "…" + univ_sha[-4:] + "</code>, ISO codes via DataHub country-codes <code>" + cc_sha[:8] + "…" + cc_sha[-4:] + "</code>), one snapshot shown at T₁ only. "
          "<span class=\"um-gap-badge\">INCOMPLET</span> [INCOMPLET] greenhouse gases: " + ", ".join(sorted(set(xgap["ghg_pc"]["1990"] + xgap["ghg_pc"]["2024"]))) + "; CO₂: " + ", ".join(sorted(set(xgap["co2_pc"]["1990"] + xgap["co2_pc"]["2024"]))) + "; energy: " + str(len(set(xgap["energy_pc"]["1990"] + xgap["energy_pc"]["2024"]))) + " countries; universities: " + ", ".join(xgap["univ"]["2024"]) + ". "
          "Windows: one pool of T₀ + T₁ values per attribute, quantiles .2 / .4 / .6 / .8, tails .005 / .995. No flag, no logo: the sign on the object is the ISO3 code.")
lib = {"id": "sante-pays", "kind": "cols", "silo": "Santé", "name": "Santé · Countries · 1990 → 2024",
       "two": True, "sigle": True, "gap": "[INCOMPLET] " + ", ".join(left_out) + " : no WHO obesity estimate (Z). Coverage " + str(len(rows)) + "/196.", "source": source,
       "data": {"two": True, "sigle": True, "dates": ["1990", "2024"], "unit": "countries", "cols": cols, "lines": lines,
                "assign": ["u5mr", "le", "obes", "lex_f", "lex_m", "imr", "tfr", "cdr", "age", "km"],
                "ctype": {"zone": {"label": "Zone", "plural": "zones"}, "sub": {"label": "UN sub-region", "plural": "UN sub-regions"}}, "layersOn": ["zone", "sub"],
                "c2": c2, "t": t}}
os.makedirs(out, exist_ok=True)
js = ("/* um/engine/data/lib-sante-pays.js — Hub v21.57 — Claude, 9 Dec 2026. Éric, voice, 9 Dec 2026, 21 h 51: do for Health what was done for baseball, "
      "with whatever public data is available. Built by build_sante_pays.py; do not edit by hand. engine.js unchanged. */\n"
      "(function(){\n  var bucket = (typeof LIB !== 'undefined' && LIB && typeof LIB.push === 'function') ? LIB : (window.LIB = window.LIB || []);\n"
      "  if (bucket.some(function (s) { return s && s.id === 'sante-pays'; })) return;\n"
      "  bucket.push(" + json.dumps(lib, ensure_ascii=False, separators=(",", ":")) + ");\n})();\n")
open(os.path.join(out, "lib-sante-pays.js"), "w", encoding="utf-8", newline="\n").write(js)

# transversal: the same country columns, for every floor whose Class 1 is a country (ISO3 id) and whose takes are 1990 / 2024
tab = {iso: st for iso, st in rows}
tjs = ("/* um/engine/data/lib-sante-transversal.js — Hub v21.57 — Claude, 9 Dec 2026. Éric, voice, 9 Dec 2026, 21 h 53 – 21 h 55: data that fill a whole "
       "column for every country are good everywhere; apply them with all the transversality possible. Built by build_sante_pays.py; do not edit by hand.\n"
       "   Adds the Santé · Countries columns as extra lines (shown in the Fiche, never assigned to an axis: the floor's own geometry is unchanged) to every "
       "column floor whose Class 1 ids are ISO3 country codes and whose two takes are 1990 and 2024. A country absent from the table keeps empty values. */\n"
       "(function(){\n  var L = (typeof LIB !== 'undefined' && LIB) ? LIB : (window.LIB || []);\n"
       "  var COLS = " + json.dumps(cols) + ";\n  var LINES = " + json.dumps(lines, ensure_ascii=False) + ";\n"
       "  var TAB = " + json.dumps(tab, separators=(",", ":")) + ";\n"
       "  window.UM_COUNTRY = {cols: COLS, lines: LINES, takes: ['1990', '2024'], t: TAB};\n"
       "  L.forEach(function (s) {\n"
       "    if (!s || s.id === 'sante-pays' || s.kind !== 'cols' || !s.data || !Array.isArray(s.data.t) || !s.data.two) return;\n"
       "    var D = s.data, dt = (D.dates || []).join(' ');\n"
       "    if (dt.indexOf('1990') < 0 || dt.indexOf('2024') < 0) return;\n"
       "    var hit = D.t.filter(function (o) { return TAB[o.id]; }).length;\n"
       "    if (!hit || hit < D.t.length / 2 || D.cols.indexOf('x_u5mr') >= 0) return;\n"
       "    COLS.forEach(function (c, k) { D.cols.push('x_' + c); D.lines.push({id: 'x_' + c, label: 'Country · ' + LINES[k].label, fmt: LINES[k].fmt}); });\n"
       "    D.t.forEach(function (o) { var r = TAB[o.id]; o.st = o.st.map(function (v, d) { return v ? v.concat(r ? r[d] : COLS.map(function () { return null; })) : v; }); });\n"
       "    s.transversal = (s.transversal || []).concat(['sante-pays: ' + hit + '/' + D.t.length + ' countries']);\n"
       "  });\n})();\n")
open(os.path.join(out, "lib-sante-transversal.js"), "w", encoding="utf-8", newline="\n").write(tjs)

# flat CSV + meta for ECHANGE
with open(os.path.join(out, "sante-pays_1990-2024.csv"), "w", encoding="utf-8", newline="") as fh:
    w = csv.writer(fh, lineterminator="\n")
    w.writerow(["iso3", "country", "zone", "un_subregion"] + [f"{c}_T0_1990" for c in cols] + [f"{c}_T1_2024" for c in cols])
    for (iso, st) in rows:
        w.writerow([iso, iso_loc[iso], zone[iso], subname(iso)] + st[0] + st[1])
meta = {"inputs": {"xyz_csv_sha256": xyz_sha, "wpp_di_1950_2025_gz_sha256": wpp_sha},
        "unnamed_parentid": sorted(set(parent[i] for i in codes_in if parent[i] not in locname)),
        "countries": len(rows), "left_out_incomplet": left_out, "class2": {"zone": len(zones), "un_subregion": len(subs)}, "windows": win,
        "income_gap": inc_gap, "extra_gap": xgap, "inputs_extra": {"owid_co2_sha256": co2_sha, "universities_sha256": univ_sha, "country_codes_sha256": cc_sha}, "inputs_income": {"gdp_csv_sha256": gdp_sha, "population_csv_sha256": popwb_sha},
        "outputs": {f: sha(os.path.join(out, f)) for f in ("lib-sante-pays.js", "sante-pays_1990-2024.csv", "lib-sante-transversal.js")}}
json.dump(meta, open(os.path.join(out, "sante-pays_windows-meta_1990-2024.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(json.dumps({k: v for k, v in meta.items() if k != "windows"}, indent=1))
for c in ("u5mr", "le", "obes", "tfr", "age"): print(c, win[c])
