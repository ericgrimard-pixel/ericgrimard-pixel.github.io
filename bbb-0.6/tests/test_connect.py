"""The door's plugs, end to end. Run: python3 tests/test_connect.py

1. OTelTap on a synthetic agent's OpenTelemetry GenAI traces: the reading
   must find the settings and tools that drive the outcome, and never read
   a message.
2. FileTap on the 128-lever test agent exported as JSONL.
3. bbb-connect init + read on two days: keyring stays local, packets land in
   the outbox, the ladder is compared with the day before.
"""
from __future__ import annotations

import contextlib
import io
import json
import os
import pathlib
import sys
import tempfile

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "connect"))

from bbb import popper                      # noqa: E402
from bbb.sidecar import Sidecar, anon       # noqa: E402
from taps import FileTap, OTelTap           # noqa: E402
import bbb_connect                          # noqa: E402

SECRET = "the customer's private question about invoice 4471"


def _a(k, v):
    if isinstance(v, str):
        return {"key": k, "value": {"stringValue": v}}
    if isinstance(v, int):
        return {"key": k, "value": {"intValue": str(v)}}
    return {"key": k, "value": {"doubleValue": v}}


def otel_export(path, n=900, day="2026-12-15", drift=0.0, seed=3):
    """A support agent: temperature has a best value; retrieval helps, more so
    at low temperature (a coupling); web search does nothing; top_p does nothing."""
    rng = np.random.default_rng(seed)
    t0 = int(np.datetime64(f"{day}T08:00:00").astype("datetime64[ns]").astype(np.int64))
    spans, truth = [], []
    for i in range(n):
        tid, sid = f"{i:032x}", f"{i:08x}aaaaaaaa"
        temp = float(np.clip(rng.normal(0.55 + drift, 0.25), 0.0, 1.4))
        top_p = float(rng.uniform(0.6, 1.0))
        max_tok = int(rng.choice([512, 1024, 2048]))
        n_retr, n_web = int(rng.poisson(2.0)), int(rng.poisson(1.5))
        score = (-2.0 * (temp - 0.35) ** 2 + 0.25 * n_retr - 0.30 * n_retr * (temp - 0.55)
                 + rng.normal(0, 0.15))
        start = t0 + i * 60_000_000_000
        end = start + int(rng.uniform(2, 9) * 1e9)
        spans.append({"traceId": tid, "spanId": sid, "startTimeUnixNano": str(start),
                      "endTimeUnixNano": str(end), "attributes": [
                          _a("gen_ai.operation.name", "invoke_agent"), _a("gen_ai.agent.name", "support"),
                          _a("gen_ai.request.temperature", temp), _a("gen_ai.request.top_p", top_p),
                          _a("gen_ai.request.max_tokens", max_tok), _a("gen_ai.request.seed", 42),
                          _a("gen_ai.input.messages", SECRET), _a("app.outcome.score", score)]})
        k = 0
        for tool, cnt in (("retrieve_docs", n_retr), ("web_search", n_web)):
            for _ in range(cnt):
                k += 1
                spans.append({"traceId": tid, "spanId": f"{i:08x}{k:08x}", "parentSpanId": sid,
                              "startTimeUnixNano": str(start + k * 10**8),
                              "endTimeUnixNano": str(start + k * 10**8 + int(rng.uniform(2e7, 4e8))), "attributes": [
                                  _a("gen_ai.operation.name", "execute_tool"), _a("gen_ai.tool.name", tool),
                                  _a("gen_ai.tool.call.result", SECRET)]})
        k += 1
        spans.append({"traceId": tid, "spanId": f"{i:08x}{k:08x}", "parentSpanId": sid,
                      "startTimeUnixNano": str(start + k * 10**8), "endTimeUnixNano": str(start + k * 10**8 + int(rng.uniform(4e8, 3e9))),
                      "attributes": [_a("gen_ai.operation.name", "chat"),
                                     _a("gen_ai.usage.input_tokens", int(rng.integers(300, 3000))),
                                     _a("gen_ai.usage.output_tokens", int(rng.integers(50, 600))),
                                     _a("gen_ai.output.messages", SECRET)]})
    doc = {"resourceSpans": [{"resource": {"attributes": [_a("service.name", "support-agent")]},
                              "scopeSpans": [{"scope": {"name": "agent"}, "spans": spans}]}]}
    path.write_text(json.dumps(doc))


def test_otel_tap():
    with tempfile.TemporaryDirectory() as d:
        src = pathlib.Path(d) / "traces.json"
        otel_export(src)
        tap = OTelTap(src, "app.outcome.score")
        records = list(tap.read())
        assert all(SECRET not in str(r) for r in records), "a message was read"
        assert not any(isinstance(r[4], str) for r in records)
        salt = b"0123456789abcdef0123"
        obs = Sidecar(OTelTap(src, "app.outcome.score"), salt).observe().observation()
        r = popper.examine(obs, popper.Settings(present="median", runs=3, generations=12))
        names = {anon(salt, n): n for n in tap.names}
        drives = [names[x["ch"]] for x in r.drives]
        pairs = {frozenset((names[p["drive"]], names[p["with"]])) for p in r.pairs}
        assert "gen_ai.request.temperature" in drives and "tool:retrieve_docs" in drives, drives
        assert "gen_ai.request.top_p" not in drives and "tool:web_search" not in drives
        assert "gen_ai.request.seed" not in tap.names                     # an identity, not a setting
        assert frozenset(("gen_ai.request.temperature", "tool:retrieve_docs")) in pairs, pairs
        print(f"ok  OTel GenAI traces: {obs.X.shape[0]} invocations, {obs.X.shape[1]} levers · drives "
              f"{drives} · coupling temperature × retrieve_docs found · no message read")


def test_file_tap():
    import demo
    with tempfile.TemporaryDirectory() as d:
        src = pathlib.Path(d) / "actions.jsonl"
        with open(src, "w") as f:
            for t in range(demo.NT):
                f.write(json.dumps({"ts": f"2026-12-15T{t // 3600:02d}:{t // 60 % 60:02d}:{t % 60:02d}Z",
                                    "quality": float(demo.Y[t]),
                                    "note": "free text is dropped unread",
                                    "levers": {demo.NAMES[c]: float(demo.X[t, c]) for c in range(demo.NC)}}) + "\n")
        salt = b"0123456789abcdef0123"
        tap = FileTap(src, outcome="quality")
        obs = Sidecar(tap, salt).observe().observation()
        r = popper.examine(obs, popper.Settings(runs=3, generations=12))
        names = {anon(salt, n): n for n in tap.names}
        found = {names[x["ch"]] for x in r.drives}
        real = {demo.NAMES[c] for c in list(demo.DRIVERS) + [demo.PIN]}
        assert len(found & real) >= 8 and not (found - real), (found, real)
        print(f"ok  JSONL export: {obs.X.shape[0]} actions, {obs.X.shape[1]} levers · "
              f"{len(found & real)}/{len(real)} drives, {len(found - real)} false")


def test_cli_two_days():
    with tempfile.TemporaryDirectory() as d:
        d = pathlib.Path(d)
        (d / "traces").mkdir()
        otel_export(d / "traces" / "day1.json", day="2026-12-15", seed=3)
        otel_export(d / "traces" / "day2.json", day="2026-12-16", seed=4, drift=0.35)
        home = d / ".bbb"
        with contextlib.redirect_stdout(io.StringIO()):
            bbb_connect.main(["--home", str(home), "init", "--kind", "otel",
                              "--source", str(d / "traces"), "--outcome", "app.outcome.score"])
        assert oct(os.stat(home / "keyring.json").st_mode)[-3:] == "600"
        fast = popper.Settings(present="median", runs=3, generations=12)
        bbb_connect.read_once(home, "2026-12-15", fast)
        r2, sent, names, delta, obs, court = bbb_connect.read_once(home, "2026-12-16", fast)
        out = sorted(p.name for p in (home / "outbox").iterdir())
        assert any("FLAG" in n for n in out)
        ring = json.loads((home / "keyring.json").read_text())
        assert all(ring["salt"] not in (home / "outbox" / n).read_text() for n in out)
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            bbb_connect.print_box(r2, sent, names, delta, obs, court)
        text = buf.getvalue()
        assert "gen_ai.request.temperature" in text
        print(f"ok  bbb-connect: init (keyring 600, local) · two mornings read · outbox {out} · "
              f"{len(delta)} lever(s) climbing since the day before")
        return text


if __name__ == "__main__":
    test_otel_tap()
    test_file_tap()
    box = test_cli_two_days()
    print("all door checks passed\n")
    print(box)
