"""Tests of um/offices/feed/annual-reports.py (28 Dec 2026): no network, a small fixture only. python3 um/seed/annual-reports.test.py"""
import importlib.util, json, os, shutil, sys, tempfile
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(HERE, "..", "offices", "feed")
sp = importlib.util.spec_from_file_location("annual_reports", os.path.join(F, "annual-reports.py")); A = importlib.util.module_from_spec(sp); sp.loader.exec_module(A)
bad = 0
def ck(n, ok):
    global bad; bad += not ok; print(("ok   " if ok else "FAIL ") + n)

REQ = ("ticker", "name", "market", "source", "filing", "fetched_at", "employees", "segments", "financials")
FIN = ("revenue", "net_income", "total_assets", "total_liabilities", "equity", "operating_cash_flow", "shares_outstanding")
def schema_errors(doc):
    e = []
    if not isinstance(doc, dict) or doc.get("schema") != "um-annual-reports/1": return ["schema"]
    cs = doc.get("companies")
    if not isinstance(cs, dict): return ["companies is not an object keyed by ticker"]
    for t, r in cs.items():
        for k in REQ:
            if k not in r: e.append("%s: missing %s" % (t, k))
        if r.get("ticker") != t: e.append("%s: key and ticker differ" % t)
        if r.get("market") not in ("us", "ca"): e.append("%s: market" % t)
        s = r.get("source") or {}
        if not s.get("name") or not str(s.get("url", "")).startswith("https://"): e.append("%s: source" % t)
        for k in ("form", "accession", "period_end", "filed"):
            if not (r.get("filing") or {}).get(k): e.append("%s: filing.%s" % (t, k))
        emp = r.get("employees") or {}
        if "value" not in emp or (emp["value"] is None and not emp.get("reason")): e.append("%s: employees" % t)
        if emp.get("method") == "text-extracted" and not emp.get("quote"): e.append("%s: text-extracted employees without the quoted sentence" % t)
        if not isinstance(r.get("segments"), list): e.append("%s: segments" % t)
        elif not r["segments"] and not r.get("segments_reason"): e.append("%s: empty segments without a reason" % t)
        fin = r.get("financials") or {}
        for k in FIN:
            v = fin.get(k)
            if not isinstance(v, dict) or "value" not in v: e.append("%s: financials.%s" % (t, k)); continue
            if v["value"] is None and not v.get("reason"): e.append("%s: financials.%s null without a reason" % (t, k))
            if v["value"] is not None and (not isinstance(v["value"], (int, float)) or not v.get("unit") or not v.get("period_end")): e.append("%s: financials.%s without unit or period" % (t, k))
    return e

# ---- fixture: one mock US filer (XBRL instance, labels) and one mock SEDAR+ bot-check page
tmp = tempfile.mkdtemp()
def put(n, s): open(os.path.join(tmp, n), "w", encoding="utf-8").write(s)
put("company_tickers.json", json.dumps({"0": {"cik_str": 1234, "ticker": "MOCK", "title": "Mock Corp"}}))
put("submissions-CIK0000001234.json", json.dumps({"name": "MOCK CORP", "filings": {"recent": {
    "form": ["8-K", "10-K/A", "10-K", "10-K"], "accessionNumber": ["0000001234-26-000009", "0000001234-26-000008", "0000001234-26-000007", "0000001234-25-000003"],
    "filingDate": ["2026-05-01", "2026-04-01", "2026-02-20", "2025-02-20"], "reportDate": ["2026-05-01", "2025-12-31", "2025-12-31", "2024-12-31"],
    "primaryDocument": ["a.htm", "mock-amend.htm", "mock-20251231.htm", "mock-20241231.htm"], "isXBRL": [1, 1, 1, 1]}}}))
put("index-0000001234-26-000007.json", json.dumps({"directory": {"item": [{"name": "mock-20251231.htm", "size": "900"}, {"name": "mock-20251231_htm.xml", "size": "5000"}, {"name": "mock-20251231_lab.xml", "size": "800"}]}}))
X = 'xmlns:xbrli="http://www.xbrl.org/2003/instance" xmlns:dei="http://xbrl.sec.gov/dei/2025" xmlns:us-gaap="http://fasb.org/us-gaap/2025" xmlns:xbrldi="http://xbrl.org/2006/xbrldi"'
def ctx(i, start, end, dims=""):
    p = "<xbrli:startDate>%s</xbrli:startDate><xbrli:endDate>%s</xbrli:endDate>" % (start, end) if start else "<xbrli:instant>%s</xbrli:instant>" % end
    sc = "<xbrli:segment>%s</xbrli:segment>" % dims if dims else ""
    return '<xbrli:context id="%s"><xbrli:entity><xbrli:identifier scheme="s">1</xbrli:identifier>%s</xbrli:entity><xbrli:period>%s</xbrli:period></xbrli:context>' % (i, sc, p)
SEG = lambda m: '<xbrldi:explicitMember dimension="us-gaap:StatementBusinessSegmentsAxis">mock:%s</xbrldi:explicitMember>' % m
put("mock-20251231_htm.xml", '<xbrli:xbrl %s>' % X
    + ctx("fy", "2025-01-01", "2025-12-31") + ctx("prev", "2024-01-01", "2024-12-31") + ctx("ye", None, "2025-12-31") + ctx("q", "2025-10-01", "2025-12-31")
    + ctx("sa", "2025-01-01", "2025-12-31", SEG("AlphaSegmentMember")) + ctx("sb", "2025-01-01", "2025-12-31", SEG("BetaSegmentMember"))
    + '<xbrli:unit id="usd"><xbrli:measure>iso4217:USD</xbrli:measure></xbrli:unit><xbrli:unit id="sh"><xbrli:measure>xbrli:shares</xbrli:measure></xbrli:unit>'
    + '<dei:DocumentPeriodEndDate contextRef="fy">2025-12-31</dei:DocumentPeriodEndDate>'
    + '<us-gaap:Revenues contextRef="fy" unitRef="usd">1000</us-gaap:Revenues><us-gaap:Revenues contextRef="prev" unitRef="usd">800</us-gaap:Revenues>'
    + '<us-gaap:Revenues contextRef="q" unitRef="usd">300</us-gaap:Revenues>'
    + '<us-gaap:NetIncomeLoss contextRef="fy" unitRef="usd">100</us-gaap:NetIncomeLoss><us-gaap:Assets contextRef="ye" unitRef="usd">5000</us-gaap:Assets>'
    + '<us-gaap:StockholdersEquity contextRef="ye" unitRef="usd">2000</us-gaap:StockholdersEquity>'
    + '<us-gaap:NetCashProvidedByUsedInOperatingActivities contextRef="fy" unitRef="usd">150</us-gaap:NetCashProvidedByUsedInOperatingActivities>'
    + '<us-gaap:CommonStockSharesOutstanding contextRef="ye" unitRef="sh">42</us-gaap:CommonStockSharesOutstanding>'
    + '<us-gaap:Revenues contextRef="sa" unitRef="usd">700</us-gaap:Revenues><us-gaap:Revenues contextRef="sb" unitRef="usd">300</us-gaap:Revenues>'
    + '</xbrli:xbrl>')
L = 'xmlns:link="http://www.xbrl.org/2003/linkbase" xmlns:xlink="http://www.w3.org/1999/xlink"'
put("mock-20251231_lab.xml", '<link:linkbase %s><link:labelLink xlink:type="extended">' % L
    + '<link:loc xlink:type="locator" xlink:label="loc_a" xlink:href="mock.xsd#mock_AlphaSegmentMember"/><link:loc xlink:type="locator" xlink:label="loc_b" xlink:href="mock.xsd#mock_BetaSegmentMember"/>'
    + '<link:label xlink:type="resource" xlink:label="lab_a" xlink:role="http://www.xbrl.org/2003/role/label">Alpha Segment [Member]</link:label>'
    + '<link:label xlink:type="resource" xlink:label="lab_a" xlink:role="http://www.xbrl.org/2003/role/terseLabel">Alpha &amp; Co</link:label>'
    + '<link:label xlink:type="resource" xlink:label="lab_b" xlink:role="http://www.xbrl.org/2003/role/terseLabel">Beta</link:label>'
    + '<link:labelArc xlink:type="arc" xlink:from="loc_a" xlink:to="lab_a"/><link:labelArc xlink:type="arc" xlink:from="loc_b" xlink:to="lab_b"/>'
    + '</link:labelLink></link:linkbase>')
put("mock-20251231.htm", "<html><body><p>Item 1. Business</p><p>Human Capital As of December 31, 2025, we had approximately 1,250 employees in 4 countries.</p></body></html>")
put("companyfacts-CIK0000001234.json", json.dumps({"facts": {}}))
put("sedarplus.html", "<html><head><title>Radware Page</title></head><body>Verifying your browser before proceeding... captcha</body></html>")

rec = A.build("MOCK", "us", tmp)
ck("latest full annual report chosen, not the 8-K, the amendment or the prior year", rec["filing"] == dict(rec["filing"], form="10-K", accession="0000001234-26-000007", filed="2026-02-20", period_end="2025-12-31"))
ck("a later amendment is noted", any("10-K/A" in n for n in rec.get("notes", [])))
f = rec["financials"]
ck("FY revenue of the annual period, not the prior year and not the quarter", f["revenue"]["value"] == 1000 and f["revenue"]["unit"] == "USD" and f["revenue"]["period_start"] == "2025-01-01")
ck("net income, assets, equity, operating cash flow, shares", [f[k]["value"] for k in ("net_income", "total_assets", "equity", "operating_cash_flow", "shares_outstanding")] == [100, 5000, 2000, 150, 42])
ck("untagged liabilities stay null with a reason (never derived from a partial equity)", f["total_liabilities"]["value"] is None and f["total_liabilities"].get("reason"))
ck("employees from the 10-K text, marked text-extracted, sentence quoted", rec["employees"]["value"] == 1250 and rec["employees"]["method"] == "text-extracted" and "approximately 1,250 employees" in rec["employees"]["quote"])
ck("segments with terse labels and segment revenue", [(s["name"], s["revenue"]) for s in rec["segments"]] == [("Alpha & Co", 700), ("Beta", 300)])
doc = A.merge({}, rec)
ck("record passes the schema", schema_errors(doc) == [])
other = dict(rec, ticker="OTHR"); doc2 = A.merge(json.loads(json.dumps(doc)), other)
ck("merge keeps the other tickers", sorted(doc2["companies"]) == ["MOCK", "OTHR"])
try: A.merge({"schema": "something-else"}, rec); ck("a foreign file is not overwritten", False)
except A.Fail: ck("a foreign file is not overwritten", True)
out = os.path.join(tmp, "annual-reports.json")
A.write_atomic(out, doc2); ck("atomic write leaves no temp file and valid JSON", json.load(open(out)) == doc2 and not [n for n in os.listdir(tmp) if n.endswith(".tmp")])
b = json.loads(json.dumps(doc)); b["companies"]["MOCK"]["financials"]["revenue"]["unit"] = None
ck("schema check catches a value without its unit", schema_errors(b) != [])
b = json.loads(json.dumps(doc)); del b["companies"]["MOCK"]["employees"]
ck("schema check catches a missing field", schema_errors(b) != [])
ca = A.build("MOCK", "ca", tmp)
ck("Canada: SEDAR+ bot check detected, not bypassed, EDGAR fallback said", ca["market"] == "ca" and any("Radware" in n and "not bypassed" in n for n in ca["notes"]) and "SEDAR+" in ca["source"].get("note", ""))
try: A.build("NOPE", "us", tmp); ck("unknown ticker: clear error", False)
except A.Fail as e: ck("unknown ticker: clear error", "not in the SEC ticker list" in str(e))
real = os.path.join(F, "annual-reports.json")
if os.path.exists(real):
    ck("published annual-reports.json passes the schema", schema_errors(json.load(open(real, encoding="utf-8"))) == [])
src = open(os.path.join(F, "annual-reports.py"), encoding="utf-8").read()
ck("no schedule, no routine, no cron in the tool", not any(w in src.lower() for w in ("schedule.every", "crontab", "apscheduler")))
shutil.rmtree(tmp); print("%d FAIL" % bad if bad else "ALL PASS"); sys.exit(bool(bad))
