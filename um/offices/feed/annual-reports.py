#!/usr/bin/env python3
"""um/offices/feed/annual-reports.py - pulls ONE company's latest annual report, on command only (YB, 28 Dec 2026). Python 3.9+, no package.
    python3 annual-reports.py NVDA                 US path: SEC EDGAR (ticker -> CIK -> latest 10-K/20-F/40-F -> XBRL)
    python3 annual-reports.py RY --market ca       Canada path: SEDAR+ first; if SEDAR+ is not machine-readable, EDGAR when the issuer files there
    python3 annual-reports.py NVDA --dry           read and print the record, write nothing
    python3 annual-reports.py NVDA --from DIR      read DIR instead of the network (tests)
    python3 annual-reports.py NVDA --out FILE      write another file than annual-reports.json
It runs only when called: no schedule, no routine, no cron. It never commits, pushes or signs in.
It writes um/offices/feed/annual-reports.json, keyed by ticker, with an atomic write, and leaves every other ticker as it is.
Published numbers only: a field that is not found is null, with a reason. Public company data only.
US source: SEC EDGAR public APIs (company_tickers.json, data.sec.gov submissions and companyfacts) and the filing's own XBRL instance.
SEC asks automated tools to declare a User-Agent with a contact. The SEC rejects any User-Agent that contains "github.com"
(checked 28 Dec 2026: "Undeclared Automated Tool", HTTP 403), so the contact is the public commit address of this repository.
Override it with the environment variable UM_SEC_USER_AGENT if needed."""
import datetime as dt, gzip, html, json, os, re, sys, tempfile, time, urllib.error, urllib.request
import xml.etree.ElementTree as ET
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "annual-reports.json")
SCHEMA = "um-annual-reports/1"
UA = os.environ.get("UM_SEC_USER_AGENT") or "Universal Metaphor Hub eric.grimard@universalmetaphor.ca"
GAP, CAP = 0.15, 80_000_000                                   # SEC limit: 10 requests a second; we stay far under it
ANNUAL = ("10-K", "20-F", "40-F"); AMEND = tuple(f + "/A" for f in ANNUAL)
SEDAR = "https://www.sedarplus.ca/csa-party/service/create.html?targetAppCode=csa-party&service=searchDocuments&_locale=en"
UTC = dt.timezone.utc
_last = [0.0]

class Fail(Exception): pass

def clean(s, n=400):
    s = re.sub(r"<[^>]*>", " ", html.unescape(str(s or ""))); s = re.sub(r"[\x00-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069]", " ", s); s = re.sub(r"\s+", " ", s).strip()
    return s if len(s) <= n else s[:n].rsplit(" ", 1)[0] + "…"
def text_of(raw):
    t = raw.decode("utf-8", "replace") if isinstance(raw, bytes) else raw
    t = re.sub(r"(?is)<(script|style|ix:header)\b.*?</\1>", " ", t); t = re.sub(r"<[^>]+>", " ", t)
    return re.sub(r"\s+", " ", html.unescape(t).replace("\xa0", " ")).strip()
def fetch(url, folder=None, name=None, ua=UA):
    if folder:
        p = os.path.join(folder, name)
        if not os.path.exists(p): raise Fail("fixture %s is missing" % name)
        with open(p, "rb") as h: return h.read()
    if not url.startswith("https://"): raise ValueError("https only")
    wait = GAP - (time.monotonic() - _last[0])
    if wait > 0: time.sleep(wait)
    _last[0] = time.monotonic()
    q = urllib.request.Request(url, headers={"User-Agent": ua, "Accept-Encoding": "gzip, deflate"})
    with urllib.request.urlopen(q, timeout=60) as r:
        if not r.geturl().startswith("https://"): raise ValueError("redirected away from https")
        b = r.read(CAP + 1); enc = (r.headers.get("Content-Encoding") or "").lower()
    if len(b) > CAP: raise ValueError("larger than %d bytes" % CAP)
    if enc == "gzip": b = gzip.decompress(b)
    elif enc == "deflate":
        import zlib; b = zlib.decompress(b)
    return b
def jload(b): return json.loads(b.decode("utf-8"))

# ---------- SEC EDGAR ----------
def cik_of(ticker, folder):
    d = jload(fetch("https://www.sec.gov/files/company_tickers.json", folder, "company_tickers.json"))
    want = {ticker, ticker.replace(".", "-"), ticker.replace("-", ".")}
    for v in d.values():
        if str(v.get("ticker", "")).upper() in want: return int(v["cik_str"]), v.get("title") or ""
    raise Fail("ticker %s is not in the SEC ticker list (company_tickers.json)" % ticker)
def latest_annual(cik, folder):
    s = jload(fetch("https://data.sec.gov/submissions/CIK%010d.json" % cik, folder, "submissions-CIK%010d.json" % cik))
    r = s["filings"]["recent"]; rows = []
    for i, f in enumerate(r["form"]):
        if f in ANNUAL + AMEND:
            rows.append({"form": f, "accession": r["accessionNumber"][i], "filed": r["filingDate"][i], "period_end": r["reportDate"][i], "primary": r["primaryDocument"][i], "xbrl": bool(r["isXBRL"][i])})
    rows.sort(key=lambda x: (x["filed"], x["accession"]), reverse=True)
    full = [x for x in rows if x["form"] in ANNUAL]
    if not full: raise Fail("no 10-K, 20-F or 40-F in the EDGAR submissions of CIK %d" % cik)
    pick = full[0]; later = [x for x in rows if x["form"] in AMEND and x["filed"] >= pick["filed"] and x["period_end"] == pick["period_end"]]
    return s, pick, later
def base_url(cik, acc): return "https://www.sec.gov/Archives/edgar/data/%d/%s/" % (cik, acc.replace("-", ""))
def filing_index(cik, acc, folder):
    d = jload(fetch(base_url(cik, acc) + "index.json", folder, "index-%s.json" % acc))
    return [(i["name"], int(i.get("size") or 0)) for i in d["directory"]["item"]]

# ---------- XBRL instance ----------
def local(tag): return tag.rsplit("}", 1)[-1]
def parse_instance(raw):
    root = ET.fromstring(raw); ctx, units = {}, {}
    for c in root:
        n = local(c.tag)
        if n == "context":
            dims, start, end, inst, typed = [], None, None, None, False
            for e in c.iter():
                k = local(e.tag)
                if k == "explicitMember": dims.append((e.get("dimension") or "", (e.text or "").strip()))
                elif k == "typedMember": typed = True
                elif k == "startDate": start = (e.text or "").strip()
                elif k == "endDate": end = (e.text or "").strip()
                elif k == "instant": inst = (e.text or "").strip()
            ctx[c.get("id")] = {"dims": dims, "typed": typed, "start": start, "end": end or inst, "instant": inst is not None}
        elif n == "unit":
            ms = [(m.text or "").strip() for m in c.iter() if local(m.tag) == "measure"]
            units[c.get("id")] = ms
    facts = []
    for el in root:
        cr = el.get("contextRef")
        if not cr or cr not in ctx or el.get("{http://www.w3.org/2001/XMLSchema-instance}nil") in ("true", "1"): continue
        if len(el): continue                                            # text blocks
        facts.append({"concept": local(el.tag), "ns": el.tag[1:].split("}")[0] if el.tag.startswith("{") else "", "ctx": ctx[cr], "unit": units.get(el.get("unitRef"), []),
                      "value": (el.text or "").strip(), "sign": el.get("sign"), "scale": el.get("scale")})
    return facts
def unit_name(ms):
    out = []
    for m in ms:
        m = m.split(":")[-1]
        out.append({"USD": "USD", "CAD": "CAD", "EUR": "EUR", "shares": "shares", "pure": "pure"}.get(m, m))
    return "/".join(out) if out else None
def num(f):
    try: v = float(f["value"].replace(",", ""))
    except ValueError: return None
    if f.get("scale"): v *= 10 ** int(f["scale"])
    if f.get("sign") == "-": v = -v
    return int(v) if v.is_integer() else v
def days(a, b):
    try: return (dt.date.fromisoformat(b) - dt.date.fromisoformat(a)).days
    except (TypeError, ValueError): return None
def annual_duration(c, period_end):
    d = days(c["start"], c["end"])
    return c["end"] == period_end and d is not None and 330 <= d <= 400

FIN = {  # key: (duration?, [concepts in order of preference])
    "revenue": (True, ["Revenues", "RevenueFromContractWithCustomerExcludingAssessedTax", "RevenueFromContractWithCustomerIncludingAssessedTax", "SalesRevenueNet", "Revenue", "RevenuesNetOfInterestExpense", "InterestAndDividendIncomeOperating", "RevenuesNetOfInterestExpense"]),
    "net_income": (True, ["NetIncomeLoss", "ProfitLoss", "NetIncomeLossAvailableToCommonStockholdersBasic", "ProfitLossAttributableToOwnersOfParent"]),
    "total_assets": (False, ["Assets"]),
    "total_liabilities": (False, ["Liabilities"]),
    "equity": (False, ["StockholdersEquity", "StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest", "Equity", "EquityAttributableToOwnersOfParent"]),
    "operating_cash_flow": (True, ["NetCashProvidedByUsedInOperatingActivities", "NetCashProvidedByUsedInOperatingActivitiesContinuingOperations", "CashFlowsFromUsedInOperatingActivities"]),
    "shares_outstanding": (False, ["CommonStockSharesOutstanding", "EntityCommonStockSharesOutstanding", "NumberOfSharesOutstanding"]),
}
def financials(facts, period_end, accession_facts=None):
    out = {}
    nd = [f for f in facts if not f["ctx"]["dims"] and not f["ctx"]["typed"]]
    for key, (dur, concepts) in FIN.items():
        got = None
        for cpt in concepts:
            for f in nd:
                if f["concept"] != cpt: continue
                c = f["ctx"]
                ok = annual_duration(c, period_end) if dur else (c["instant"] and c["end"] == period_end)
                if key == "shares_outstanding" and cpt == "EntityCommonStockSharesOutstanding" and c["instant"]: ok = True   # cover date, a few weeks after period end
                v = num(f)
                if ok and v is not None: got = (f, v, cpt); break
            if got: break
        if not got and accession_facts is not None:                     # companyfacts fallback (non-dimensional by construction)
            for cpt in concepts:
                for f in accession_facts:
                    if f["concept"] == cpt: got = (f, f["value"], cpt); break
                if got: break
        if got:
            f, v, cpt = got
            out[key] = {"value": v, "unit": unit_name(f["unit"]) if isinstance(f["unit"], list) else f["unit"], "concept": cpt,
                        "period_start": f["ctx"]["start"] if dur else None, "period_end": f["ctx"]["end"]}
        else:
            out[key] = {"value": None, "reason": "not tagged in the annual filing for the fiscal year ending %s" % period_end}
    if out["shares_outstanding"]["value"] is None:
        for f in facts:
            c = f["ctx"]
            if f["concept"] == "CommonStockSharesOutstanding" and c["instant"] and c["end"] == period_end and len(c["dims"]) == 1                and c["dims"][0][0].split(":")[-1] == "StatementEquityComponentsAxis" and c["dims"][0][1].endswith("CommonStockMember") and num(f) is not None:
                out["shares_outstanding"] = {"value": num(f), "unit": unit_name(f["unit"]), "concept": "CommonStockSharesOutstanding", "dimension": ":".join(c["dims"][0]),
                                             "period_start": None, "period_end": c["end"]}; break
    if out["shares_outstanding"]["value"] is None:                       # several classes of common stock, each tagged: keep each published class count
        cls = {}
        for cpt in ("CommonStockSharesOutstanding", "EntityCommonStockSharesOutstanding"):
            for f in facts:
                c = f["ctx"]
                if f["concept"] == cpt and c["instant"] and len(c["dims"]) == 1 and c["dims"][0][0].split(":")[-1] == "StatementClassOfStockAxis" and num(f) is not None                    and (c["end"] == period_end or cpt == "EntityCommonStockSharesOutstanding"):
                    cls.setdefault(c["dims"][0][1], (num(f), f, cpt))
            if cls: break
        if cls:
            f0 = next(iter(cls.values()))
            out["shares_outstanding"] = {"value": None, "unit": unit_name(f0[1]["unit"]), "reason": "no single total is tagged; shares are tagged by class of stock",
                                         "by_class": [{"class": m, "value": v, "concept": cpt, "period_end": f["ctx"]["end"]} for m, (v, f, cpt) in sorted(cls.items())]}
    li, eq, a = out["total_liabilities"], out["equity"], out["total_assets"]
    if li["value"] is None and a["value"] is not None and eq["value"] is not None and eq["concept"] in ("StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest", "Equity"):
        li.clear(); li.update({"value": a["value"] - eq["value"], "unit": a["unit"], "concept": "Assets - %s" % eq["concept"], "period_start": None, "period_end": period_end,
                               "derived": "total assets minus total equity, both as published in this filing"})
    return out
def companyfacts_annual(cf, acc, period_end):
    """Non-dimensional FY facts of this accession from the companyfacts API, as a fallback list."""
    out = []
    for ns, concepts in (cf.get("facts") or {}).items():
        for cpt, c in concepts.items():
            for u, vals in (c.get("units") or {}).items():
                for v in vals:
                    if v.get("accn") != acc or v.get("fp") != "FY" or v.get("form") not in ANNUAL + AMEND: continue
                    dur = "start" in v
                    if dur and not (v.get("end") == period_end and 330 <= (days(v["start"], v["end"]) or 0) <= 400): continue
                    if not dur and v.get("end") != period_end and cpt != "EntityCommonStockSharesOutstanding": continue
                    out.append({"concept": cpt, "unit": u, "value": v["val"], "ctx": {"start": v.get("start"), "end": v.get("end")}})
    return out

SEG_AXES = ("StatementBusinessSegmentsAxis", "SegmentsAxis")
NOT_A_SEGMENT = ("OperatingSegmentsMember", "ReportableSegmentsMember", "CorporateNonSegmentMember", "MaterialReconcilingItemsMember", "SegmentDiscontinuedOperationsMember",
                 "IntersegmentEliminationMember", "EliminationOfIntersegmentAmountsMember", "AllOtherSegmentsMember" )
REV = ["Revenues", "RevenueFromContractWithCustomerExcludingAssessedTax", "RevenueFromContractWithCustomerIncludingAssessedTax", "SalesRevenueNet", "Revenue", "RevenuesNetOfInterestExpense"]
def labels_of(raw):
    """member local name -> readable label, terse label preferred"""
    lab, role, bylabel = {}, {}, {}
    if not raw: return lab
    root = ET.fromstring(raw); locs, labels, arcs = {}, {}, []
    for e in root.iter():
        n = local(e.tag)
        if n == "loc": locs[e.get("{http://www.w3.org/1999/xlink}label")] = (e.get("{http://www.w3.org/1999/xlink}href") or "").split("#")[-1].split("_", 1)[-1]
        elif n == "label": bylabel.setdefault(e.get("{http://www.w3.org/1999/xlink}label"), []).append((e.get("{http://www.w3.org/1999/xlink}role") or "", clean("".join(e.itertext()), 200)))
        elif n == "labelArc": arcs.append((e.get("{http://www.w3.org/1999/xlink}from"), e.get("{http://www.w3.org/1999/xlink}to")))
    for a, b in arcs:
        if a in locs and b in bylabel:
          for r, t in bylabel[b]:
            m = locs[a]
            rank = 0 if r.endswith("/terseLabel") else 1 if r.endswith("/label") else 2
            if r.endswith(("documentation", "periodStartLabel", "periodEndLabel")) or not t: continue
            if m not in role or rank < role[m]: role[m] = rank; lab[m] = t
    return lab
def pretty(member, labels):
    m = member.split(":")[-1]
    if m in labels:
        t = labels[m]; t = re.sub(r"\s*\[Member\]\s*$", "", t)
        return t
    m = re.sub(r"(Segment)?Member$", "", m)
    return re.sub(r"(?<=[a-z0-9])(?=[A-Z])", " ", m)
def segments(facts, period_end, labels, docs_text, total_revenue):
    found = {}
    for f in facts:
        c = f["ctx"]
        if not c["dims"] or not annual_duration(c, period_end): continue
        seg = [m for ax, m in c["dims"] if ax.split(":")[-1] in SEG_AXES]
        others = [ax for ax, m in c["dims"] if ax.split(":")[-1] not in SEG_AXES and not (ax.split(":")[-1] == "ConsolidationItemsAxis" and m.endswith("OperatingSegmentsMember"))
                  and not (ax.split(":")[-1] == "SegmentConsolidationItemsAxis" and m.endswith("OperatingSegmentsMember"))]
        if len(seg) != 1 or others or f["concept"] not in REV: continue
        m = seg[0]
        if m.split(":")[-1] in NOT_A_SEGMENT: continue
        v = num(f)
        if v is None: continue
        rank = REV.index(f["concept"])
        if m not in found or rank < found[m][0]: found[m] = (rank, v, f)
    if found:
        return [{"name": pretty(m, labels), "member": m, "revenue": v, "unit": unit_name(f["unit"]), "period_start": f["ctx"]["start"], "period_end": f["ctx"]["end"],
                 "concept": f["concept"], "method": "xbrl-tagged segment"} for m, (_, v, f) in sorted(found.items(), key=lambda kv: -kv[1][1])], None
    m = re.search(r"[^.]*\b(?:one|a single|1)\s+(?:single\s+)?(?:operating and reportable|reportable|operating)\s+segment[^.]*\.", docs_text or "")
    if m:
        return [{"name": "Single operating and reportable segment (consolidated)", "revenue": total_revenue, "unit": None, "method": "stated in the filing text", "quote": clean(m.group(0).strip(), 400)}], None
    return [], "no segment tagged on a business-segment axis in the annual filing, and no single-segment statement found in its text"

# ---------- employees ----------
NUM = r"(\d{1,3}(?:,\d{3})+|\d+)"
EMP_PATTERNS = [
    r"Employees \(full-time equivalent\) \(FTE\)\s+" + NUM,
    r"(?:had|have|employed|employs)\s+(?:approximately\s+|about\s+|over\s+|more than\s+)?" + NUM + r"\+?\s+(?:full[- ]time\s+|regular\s+)?(?:employees|people|team members)",
    r"(?:approximately|about|over|more than)\s+" + NUM + r"\+?\s+(?:full[- ]time\s+)?employees",
    NUM + r"\+?\s+(?:full[- ]time\s+)?employees",
]
def sentence_around(t, a, b):
    s = t.rfind(". ", 0, a); s = 0 if s < 0 else s + 2
    e = t.find(". ", b); e = len(t) if e < 0 else e + 1
    return t[s:e].strip()
def employees_from_text(texts, period_end):
    for t in texts:
        for pi, p in enumerate(EMP_PATTERNS):
            for m in re.finditer(p, t):
                sent = sentence_around(t, m.start(), m.end())
                if pi == 0: sent = t[m.start():m.end()].strip()          # a table row has no sentence: quote the row label and its figures
                if re.search(r"\b(region|Israel|country|countries)\b", sent) and "countries" not in sent: continue
                if re.search(r"in \d+ countries", sent) is None and re.search(r"\b(?:in|across) (?:the )?[A-Z][a-z]+ (?:region|and)\b", sent): continue
                v = int(m.group(1).replace(",", ""))
                if v < 10: continue
                return {"value": v, "as_of": period_end, "method": "text-extracted", "approximate": bool(re.search(r"approximately|about|over|more than|\+", m.group(0) + sent[:0])),
                        "quote": clean(sent, 400)}
    return None
def employees(facts, period_end, texts):
    for f in facts:
        if f["concept"] == "EntityNumberOfEmployees" and not f["ctx"]["dims"]:
            v = num(f)
            if v is not None: return {"value": int(v), "as_of": f["ctx"]["end"], "method": "xbrl dei:EntityNumberOfEmployees"}
    got = employees_from_text(texts, period_end)
    if got: return got
    return {"value": None, "as_of": None, "method": None, "reason": "dei:EntityNumberOfEmployees is not tagged and no employee count sentence was found in the annual filing text"}

# ---------- SEDAR+ ----------
def sedar_probe(folder=None):
    """One plain GET, no challenge solved. Returns (reachable, reason)."""
    try:
        if folder:
            b = fetch(SEDAR, folder, "sedarplus.html"); url = SEDAR
        else:
            wait = GAP - (time.monotonic() - _last[0])
            if wait > 0: time.sleep(wait)
            q = urllib.request.Request(SEDAR, headers={"User-Agent": UA})
            with urllib.request.urlopen(q, timeout=40) as r: b = r.read(2_000_000); url = r.geturl()
    except urllib.error.HTTPError as e:
        return False, "SEDAR+ answered HTTP %d" % e.code
    except Exception as e:
        return False, "SEDAR+ could not be reached (%s: %s)" % (type(e).__name__, clean(e, 80))
    t = b.decode("utf-8", "replace")
    if "perfdrive" in url or re.search(r"Radware|validate\.perfdrive|captcha|Verifying your browser", t, re.I):
        return False, "SEDAR+ answers with a Radware bot-verification page (captcha / browser check); there is no public machine-readable API, and the bot check is not bypassed"
    return True, "SEDAR+ answered without a bot check, but it offers no public machine-readable API or bulk data for annual reports"

# ---------- record ----------
def build(ticker, market, folder=None, now=None):
    ticker = ticker.upper(); now = now or dt.datetime.now(UTC).replace(microsecond=0)
    notes = []
    if market == "ca":
        ok, why = sedar_probe(folder); notes.append("SEDAR+ checked first: " + why)
    cik, title = cik_of(ticker, folder)
    sub, pick, later = latest_annual(cik, folder)
    acc = pick["accession"]; base = base_url(cik, acc)
    items = filing_index(cik, acc, folder); names = [n for n, _ in items]
    inst = [n for n in names if n.endswith("_htm.xml")] or [n for n in names if n.endswith(".xml") and not re.search(r"_(cal|def|lab|pre)\.xml$|FilingSummary|MetaLinks", n)]
    facts = parse_instance(fetch(base + inst[0], folder, inst[0])) if inst else []
    if not inst: notes.append("the annual filing has no XBRL instance")
    cf_fallback = None
    try:
        cf = jload(fetch("https://data.sec.gov/api/xbrl/companyfacts/CIK%010d.json" % cik, folder, "companyfacts-CIK%010d.json" % cik))
        cf_fallback = companyfacts_annual(cf, acc, pick["period_end"])
    except Exception as e:
        notes.append("companyfacts not read (%s)" % type(e).__name__)
    period_end = pick["period_end"]
    for f in facts:
        if f["concept"] == "DocumentPeriodEndDate" and f["value"]:
            try: period_end = dt.datetime.strptime(f["value"], "%Y-%m-%d").date().isoformat()
            except ValueError:
                try: period_end = dt.datetime.strptime(f["value"], "%B %d, %Y").date().isoformat()
                except ValueError: pass
    fin = financials(facts, period_end, cf_fallback)
    lab_name = [n for n in names if n.endswith("_lab.xml")]
    labels = labels_of(fetch(base + lab_name[0], folder, lab_name[0])) if lab_name else {}
    docs = [pick["primary"]] + [n for n, s in sorted(items, key=lambda x: -x[1]) if n.endswith((".htm", ".html")) and n != pick["primary"] and "index" not in n and not re.match(r"R\d+\.htm$", n)]
    texts = []
    for n in docs[:6]:
        try: texts.append(text_of(fetch(base + n, folder, n)))
        except Exception: pass
    emp = employees(facts, period_end, texts)
    tr = fin["revenue"]["value"]
    segs, why = segments(facts, period_end, labels, " ".join(texts), tr)
    if segs and segs[0].get("unit") is None: segs[0]["unit"] = fin["revenue"].get("unit")
    if later: notes.append("a later amendment exists: " + ", ".join("%s %s filed %s" % (x["form"], x["accession"], x["filed"]) for x in later) + "; the full annual report is used")
    src = {"name": "SEC EDGAR", "url": base + pick["primary"]}
    if market == "ca":
        src["note"] = "Canadian issuer; SEDAR+ is not machine-readable from here, and this issuer files its annual report with the SEC (%s), read from EDGAR" % pick["form"]
    rec = {"ticker": ticker, "name": sub.get("name") or title, "market": market, "source": src,
           "filing": {"form": pick["form"], "accession": acc, "period_end": period_end, "filed": pick["filed"], "index": base + acc + "-index.html"},
           "fetched_at": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "employees": emp, "segments": segs, "financials": fin}
    if why: rec["segments_reason"] = why
    if notes: rec["notes"] = notes
    return rec

def merge(doc, rec):
    doc = doc if isinstance(doc, dict) else {}
    if doc and doc.get("schema") != SCHEMA: raise Fail("annual-reports.json is not an %s file: not touched" % SCHEMA)
    doc.setdefault("schema", SCHEMA)
    doc.setdefault("note", "Written by annual-reports.py, one ticker per command, on explicit command only (never on a schedule). Published numbers only; a field not found is null with a reason.")
    doc.setdefault("companies", {})
    doc["companies"][rec["ticker"]] = rec
    doc["companies"] = dict(sorted(doc["companies"].items()))
    return doc
def write_atomic(path, doc):
    fd, tmp = tempfile.mkstemp(dir=os.path.dirname(os.path.abspath(path)), suffix=".tmp")
    with os.fdopen(fd, "w", encoding="utf-8") as h: json.dump(doc, h, ensure_ascii=False, indent=1); h.write("\n")
    os.chmod(tmp, 0o644); os.replace(tmp, path)
def arg(a, k, default=None): return a[a.index(k) + 1] if k in a and a.index(k) + 1 < len(a) else default
def main(a):
    pos = [x for i, x in enumerate(a) if not x.startswith("--") and (i == 0 or a[i - 1] not in ("--market", "--from", "--out"))]
    if not pos or "-h" in a or "--help" in a: print(__doc__); return 2
    ticker = pos[0].strip().upper(); market = (arg(a, "--market") or "us").lower()
    if not re.fullmatch(r"[A-Z0-9.\-]{1,12}", ticker): print("not a ticker: %s" % clean(ticker, 20)); return 2
    if market not in ("us", "ca"): print("--market must be us or ca"); return 2
    out = arg(a, "--out") or OUT
    try:
        rec = build(ticker, market, arg(a, "--from"))
    except Fail as e:
        print("%s (%s): %s" % (ticker, market, e)); return 1
    except urllib.error.HTTPError as e:
        print("%s (%s): SEC answered HTTP %d %s" % (ticker, market, e.code, e.reason)); return 1
    except Exception as e:
        print("%s (%s): not read (%s: %s)" % (ticker, market, type(e).__name__, clean(e, 120))); return 1
    print(json.dumps(rec, ensure_ascii=False, indent=1))
    if "--dry" in a: print("--dry: nothing written"); return 0
    doc = {}
    if os.path.exists(out):
        with open(out, encoding="utf-8") as h: doc = json.load(h)
    try: doc = merge(doc, rec)
    except Fail as e: print(e); return 1
    write_atomic(out, doc); print("written %s: %d companies" % (out, len(doc["companies"]))); return 0
if __name__ == "__main__": sys.exit(main(sys.argv[1:]))
