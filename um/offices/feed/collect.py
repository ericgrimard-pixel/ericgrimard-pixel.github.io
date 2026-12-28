#!/usr/bin/env python3
"""um/offices/feed/collect.py - fills court-feed.json from the sources listed in sources.json (Claude, 28 Dec 2026). Python 3.9+, no package.
    python3 collect.py              read, and write court-feed.json ONLY if a reading changed
    python3 collect.py --dry        read and report, write nothing
    python3 collect.py --from DIR   read DIR/<source id> instead of the network (tests)
Exit code: 0 changed, 3 nothing new (do not commit), 1 no source could be read. It never commits, pushes, signs in or wakes anything.
It keeps a headline, a date and a link. Not the article, not its author. Items written by hand or by another bot are left as they are."""
import datetime as dt, email.utils, html, json, os, re, sys, tempfile, urllib.request
import xml.etree.ElementTree as ET
HERE = os.path.dirname(os.path.abspath(__file__)); OUT, SRC = os.path.join(HERE, "court-feed.json"), os.path.join(HERE, "sources.json")
MINE, CAP = "collect.py", 8_000_000
UTC = dt.timezone.utc

def clean(s, n=160):
    s = re.sub(r"<[^>]*>", " ", html.unescape(str(s or ""))); s = re.sub(r"[\x00-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069]", " ", s); s = re.sub(r"\s+", " ", s).strip()
    return s if len(s) <= n else s[:n].rsplit(" ", 1)[0] + "…"
def when(s):
    s = (s or "").strip()
    try: d = dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
    except ValueError:
        try: d = email.utils.parsedate_to_datetime(s)
        except (TypeError, ValueError, IndexError): return None
    return (d if d.tzinfo else d.replace(tzinfo=UTC)).astimezone(UTC)
def grab(src, folder):
    if folder:
        with open(os.path.join(folder, src["id"]), "rb") as h: return h.read()
    if not src["url"].startswith("https://"): raise ValueError("https only")
    q = urllib.request.Request(src["url"], headers={"User-Agent": "UniversalMetaphor-CourtFeed/1", "Accept": "application/json" if src["kind"] == "github" else "application/rss+xml, application/atom+xml, application/xml;q=0.9"})
    with urllib.request.urlopen(q, timeout=25) as r:
        if not r.geturl().startswith("https://"): raise ValueError("redirected away from https")
        b = r.read(CAP + 1)
    if len(b) > CAP: raise ValueError("larger than %d bytes" % CAP)
    return b
def tag(e): return e.tag.rsplit("}", 1)[-1].lower()
def entries(src, raw):
    """[(title, link, date, [categories])]"""
    if src["kind"] == "github":
        d = json.loads(raw)
        if not isinstance(d, list): raise ValueError("not a list of releases")
        return [(str(x.get("name") or x.get("tag_name") or "") + (" (pre-release)" if x.get("prerelease") else ""), x.get("html_url") or "", when(x.get("published_at")), []) for x in d if isinstance(x, dict) and not x.get("draft")]
    if re.search(rb"<!(DOCTYPE|ENTITY)", raw, re.I): raise ValueError("a feed with its own DOCTYPE or entities is not read")
    out = []
    for e in ET.fromstring(raw).iter():
        if tag(e) not in ("item", "entry"): continue
        t = link = date = ""; cats = []
        for c in e:
            k = tag(c)
            if k == "title": t = "".join(c.itertext())
            elif k == "link" and c.get("rel", "alternate") == "alternate": link = link or c.get("href") or (c.text or "")
            elif k in ("pubdate", "published") or (k in ("updated", "date") and not date): date = c.text or ""
            elif k == "category": cats.append(c.get("term") or c.text or "")
        out.append((t, link.strip(), when(date), cats))
    return out
def readings(src, raw, conf, now):
    out, low = [], now - dt.timedelta(days=conf["max_age_days"])
    for t, link, d, cats in entries(src, raw):
        t = clean(t)
        if not t or not link.startswith("https://") or not d or not low <= d <= now + dt.timedelta(days=1): continue
        if src.get("only_category") and not re.search(src["only_category"], " ".join(cats), re.I): continue
        if src.get("skip") and re.search(src["skip"], t, re.I): continue
        out.append({"by": MINE, "source": {"name": src["name"], "url": link}, "fetched_at": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "published": d.strftime("%Y-%m-%dT%H:%M:%SZ"),
                    "universe": src["universe"], "subject": src["subject"], "text": src.get("say", "{title}").replace("{title}", t)})
    return sorted(out, key=lambda x: x["published"], reverse=True)[:conf["per_source"]]
def collect(old, conf, folder=None, now=None):
    now = now or dt.datetime.now(UTC).replace(microsecond=0); report, new, bad = [], [], 0; low = (now - dt.timedelta(days=conf["max_age_days"])).strftime("%Y-%m-%dT%H:%M:%SZ")
    mine = [i for i in old if i.get("by") == MINE]; names = {s["name"] for s in conf["sources"]}
    for s in conf["sources"]:
        try: got = readings(s, grab(s, folder), conf, now); report.append("%-14s %d" % (s["id"], len(got)))
        except Exception as e:                                             # one closed door does not empty the room: its last readings stay until too old
            bad += 1; got = [i for i in mine if i["source"]["name"] == s["name"] and i.get("published", "") >= low]; report.append("%-14s NOT READ (%s: %s), %d kept" % (s["id"], type(e).__name__, clean(e, 80), len(got)))
        new += got
    first = {(i["source"]["url"], i["text"]): i.get("fetched_at") for i in mine}; seen, items = set(), []
    for i in sorted(new, key=lambda x: (x["published"], x["source"]["url"]), reverse=True):
        if i["source"]["url"] in seen: continue                            # the newsroom and the blog list the same pages
        seen.add(i["source"]["url"]); i["fetched_at"] = first.get((i["source"]["url"], i["text"])) or i["fetched_at"]; items.append(i)   # the day it was first read
    return [i for i in old if i.get("by") != MINE] + items, report, bad == len(conf["sources"])
def main(a):
    folder = a[a.index("--from") + 1] if "--from" in a else None
    with open(SRC, encoding="utf-8") as h: conf = json.load(h)
    with open(OUT, encoding="utf-8") as h: doc = json.load(h)
    if doc.get("schema") != "um-court-feed/1" or not isinstance(doc.get("items"), list): print("court-feed.json is not an um-court-feed/1 file: not touched"); return 1
    items, report, dead = collect(doc["items"], conf, folder); print("\n".join(report))
    if dead: print("no source could be read: file not touched"); return 1
    if items == doc["items"]: print("nothing new: file not touched"); return 3
    print("%d readings, was %d" % (len(items), len(doc["items"])))
    if "--dry" in a: return 0
    doc["items"] = items; fd, tmp = tempfile.mkstemp(dir=HERE, suffix=".tmp")
    with os.fdopen(fd, "w", encoding="utf-8") as h: json.dump(doc, h, ensure_ascii=False, indent=1); h.write("\n")
    os.chmod(tmp, 0o644); os.replace(tmp, OUT); return 0
if __name__ == "__main__": sys.exit(main(sys.argv[1:]))
