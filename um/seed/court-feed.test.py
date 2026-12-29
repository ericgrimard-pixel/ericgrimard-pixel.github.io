"""Tests of um/offices/feed/collect.py (Claude, 28 Dec 2026): no network, mock sources only. python3 um/seed/court-feed.test.py"""
import datetime as dt, importlib.util, json, os, subprocess, sys, tempfile, shutil
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "offices", "feed"); sp = importlib.util.spec_from_file_location("collect", os.path.join(F, "collect.py")); C = importlib.util.module_from_spec(sp); sys.dont_write_bytecode = True; sp.loader.exec_module(C)
bad = 0
def ck(n, ok):
    global bad; bad += not ok; print(("ok   " if ok else "FAIL ") + n)
now = dt.datetime(2026, 12, 28, 12, tzinfo=dt.timezone.utc); S = {"id": "a", "name": "Mock A", "kind": "feed", "url": "https://example.org/a", "universe": "finance", "subject": "X"}
def rss(*it): return ("<rss><channel>" + "".join("<item><title>%s</title><link>%s</link><pubDate>%s</pubDate><description>BODY TEXT</description><author>jane@example.org</author>%s</item>" % (t, l, d, c) for t, l, d, c in it) + "</channel></rss>").encode()
D = "Sun, 27 Dec 2026 10:00:00 GMT"; tmp = tempfile.mkdtemp()
def put(i, b): open(os.path.join(tmp, i), "wb").write(b)
cf = lambda *s: {"max_age_days": 45, "per_source": 3, "sources": list(s)}
put("a", rss(("One &amp;amp; two", "https://example.org/1", D, ""), ("Old", "https://example.org/2", "Sun, 27 Sep 2026 10:00:00 GMT", ""), ("No date", "https://example.org/3", "", ""), ("Bad link", "javascript:alert(1)", D, ""), ("<![CDATA[<b>Tag</b> \u202ehidden]]>", "https://example.org/4", D, "")))
I, r, dead = C.collect([], cf(S), tmp, now)
ck("keeps dated https readings, drops the old, the undated and the unsafe link", sorted(i["source"]["url"][-1] for i in I) == ["1", "4"])
ck("no tag, no hidden character", any(i["text"] == "Tag hidden" for i in I)); ck("neither the article text nor its author is kept", not any(x in json.dumps(I) for x in ("BODY", "jane")))
J, _, _ = C.collect(I, cf(S), tmp, now + dt.timedelta(hours=1)); ck("same sources an hour later: identical, so no write and no commit", J == I)
hand = {"source": {"name": "By hand"}, "text": "kept"}; J, _, _ = C.collect([hand] + I, cf(S), tmp, now); ck("a reading added by hand or by a bot is left alone", J[0] == hand and len(J) == 3)
B = dict(S, id="b", name="Mock B", url="https://example.org/b"); J, r, dead = C.collect(I, cf(S, B), tmp, now); ck("one source down: named, the others still read", len(J) == 2 and "NOT READ" in r[1] and not dead)
os.rename(os.path.join(tmp, "a"), os.path.join(tmp, "z")); J, r, dead = C.collect(I, cf(S), tmp, now); ck("a source that closes keeps its last readings", J == I and dead); J, _, _ = C.collect(I, cf(S), tmp, now + dt.timedelta(days=60)); ck("but not for ever", J == [])
os.rename(os.path.join(tmp, "z"), os.path.join(tmp, "a")); shutil.copy(os.path.join(tmp, "a"), os.path.join(tmp, "b")); J, _, _ = C.collect([], cf(S, B), tmp, now); ck("one page listed by two sources is one reading", len(J) == 2)
put("a", b'<!DOCTYPE x [<!ENTITY a "aaaa">]><rss><channel/></rss>'); _, r, _ = C.collect([], cf(S), tmp, now); ck("a feed with entities is refused", "NOT READ" in r[0])
put("a", rss(("Driver crash", "https://example.org/5", D, "<category>Drivers - Linux</category>"), ("Driver account verification", "https://example.org/6", D, "<category>Drivers - Linux</category>"), ("Robot", "https://example.org/7", D, "<category>Jetson</category>")))
J, _, _ = C.collect([], cf(dict(S, only_category="driver", skip="account")), tmp, now); ck("forum: the driver category only, personal requests left out", [i["text"] for i in J] == ["Driver crash"])
FO = [x for x in json.load(open(os.path.join(F, "sources.json"), encoding="utf-8"))["sources"] if x["id"] == "nvidia-forum"][0]
put("nvidia-forum", rss(("GPU hang after resume", "https://example.org/8", D, "<category>Linux</category>"), ("Black screen", "https://example.org/9", D, "<category>Drivers</category>"), ("Cannot log in", "https://example.org/10", D, "<category>Access/Accounts</category>"), ("Board boot", "https://example.org/11", D, "<category>Jetson Nano</category>"), ("Spark setup", "https://example.org/12", D, "<category>DGX Spark / GB10</category>")))
J, _, _ = C.collect([], cf(FO), tmp, now); ck("forum, as sources.json reads it: the live category names (Linux, Drivers) kept, the others out", sorted(i["text"] for i in J) == ["Black screen", "GPU hang after resume"])
put("g", json.dumps([{"name": "1.2", "html_url": "https://example.org/g", "published_at": "2026-12-27T00:00:00Z", "prerelease": True}, {"name": "draft", "draft": True}]).encode()); J, _, _ = C.collect([], cf(dict(S, id="g", kind="github", say="Posted {title}")), tmp, now); ck("GitHub releases: pre-release said, drafts out", [i["text"] for i in J] == ["Posted 1.2 (pre-release)"])
conf = json.load(open(os.path.join(F, "sources.json"), encoding="utf-8")); ck("sources.json: https only, one id each, terms written", all(s["url"].startswith("https://") and s["terms"] for s in conf["sources"]) and len({s["id"] for s in conf["sources"]}) == len(conf["sources"]))
shutil.rmtree(tmp); print("%d FAIL" % bad if bad else "ALL PASS"); sys.exit(bool(bad))
