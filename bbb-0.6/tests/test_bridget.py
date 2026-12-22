"""The Bridget test: can the Buster tell a sleeping agent from a broken one?

    python3 tests/test_bridget.py            one court, two mornings, the box printed
    python3 tests/test_bridget.py --seeds 10 the same court on 10 seeds, scored
    python3 tests/test_bridget.py --sweep    stress: rarer, milder, larger, shorter

Runs on a SIMULATED court shaped like Bridget's (tests/bridget_sim.py) — the
real Bridget emits no traces. Everything goes through the door exactly as a
client's would: OTel traces → bbb-connect init (with the court's roster) →
read day 1 → read day 2 → the wards in the box and in the signed FLAG.
"""
from __future__ import annotations

import argparse
import contextlib
import dataclasses
import io
import json
import multiprocessing as mp
import pathlib
import sys
import tempfile
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(ROOT / "connect"))
sys.path.insert(0, str(ROOT / "tests"))

from bbb import packet, popper                  # noqa: E402
from bbb.sidecar import anon                    # noqa: E402
import bbb_connect                              # noqa: E402
from bridget_sim import SECRET, Court, emit_day, expected   # noqa: E402

DAYS = ("2026-12-15", "2026-12-16", "2026-12-17")
FAST = dict(present="median", runs=3, generations=12)     # shadows only shape the FIX, not the wards


def label(r):
    if r["state"] == "BROKEN":
        return "BROKEN"
    return r["state"] + (f" · {r['kind']}" if r["kind"] else "")


def run(court: Court, seed: int, fast=True, keep_box=False, check_secret=False):
    t_start = time.time()
    with tempfile.TemporaryDirectory() as d:
        d = pathlib.Path(d)
        (d / "traces").mkdir()
        days = DAYS[: court.days]
        truth = [emit_day(court, d / "traces" / f"day{k}.json", day, k, seed) for k, day in enumerate(days, 1)]
        (d / "roster.txt").write_text("\n".join(court.roster()))
        home = d / ".bbb"
        with contextlib.redirect_stdout(io.StringIO()):
            bbb_connect.main(["--home", str(home), "init", "--kind", "otel", "--source", str(d / "traces"),
                              "--outcome", "bridget.outcome.score", "--roster", str(d / "roster.txt")])
        settings = popper.Settings(**(FAST if fast else dict(present="median")))
        out = {"seed": seed, "days": []}
        for k, day in enumerate(days, 1):
            t0 = time.time()
            reading, sent, names, delta, obs, court_rows = bbb_connect.read_once(home, day, settings)
            box = ""
            if keep_box:
                buf = io.StringIO()
                with contextlib.redirect_stdout(buf):
                    bbb_connect.print_box(reading, sent, names, delta, obs, court_rows)
                box = buf.getvalue()
            flag = next((f for p in sent if p["kind"] == "FLAG" for f in p["flags"] if f["type"] == "wards"), None)
            ring = json.loads((home / "keyring.json").read_text())
            outbox = "".join(p.read_text() for p in (home / "outbox").glob(f"{day}_*.json"))
            leaks = [n for n in court.roster() if f'"{n}"' in outbox or f"agent:{n}" in outbox]
            out["days"].append({
                "day": day, "levers": int(obs.X.shape[1]), "actions": int(obs.X.shape[0]),
                "seconds": round(time.time() - t0, 1),
                "rows": [{k_: r[k_] for k_ in ("agent", "state", "kind", "calls", "errors", "cost", "detail")}
                         for r in court_rows],
                "flag_agents": len(flag["agents"]) if flag else 0,
                "packets_signed": all(packet.verify(p, bytes.fromhex(ring["key"])) for p in sent),
                "names_in_outbox": leaks, "salt_in_outbox": ring["salt"] in outbox,
                "box": box, "truth_calls": truth[k - 1]["calls"], "truth_failed": truth[k - 1]["failed"],
            })
        if keep_box:                                       # the FLAG through the client's own adapter
            sys.path.insert(0, str(ROOT / "client"))
            from adapter import ClientAdapter
            ring = json.loads((home / "keyring.json").read_text())
            ad = ClientAdapter(salt=bytes.fromhex(ring["salt"]), names=[f"agent:{a}" for a in court.roster()],
                               fences={}, current={}, simulate=lambda c: 0.0, apply=lambda c: None,
                               packet_key=bytes.fromhex(ring["key"]))
            flag_pkt = json.loads((home / "outbox" / f"{days[-1]}_FLAG.json").read_text())
            assert ad.receive(flag_pkt) == "to-human"
            w = next(f for f in ad.human_queue[-1] if f["type"] == "wards")
            out["queue"] = [f"{x['ch']}: {x['state']}{' · ' + x['kind'] if x['kind'] else ''}" for x in w["agents"]]
            assert all(x["ch"].startswith("agent:") for x in w["agents"])
        if check_secret:
            from taps import OTelTap
            recs = list(OTelTap(d / "traces", "bridget.outcome.score").read())
            out["secret_read"] = any(SECRET in str(r) for r in recs) or any(isinstance(r[4], str) for r in recs)
    out["seconds"] = round(time.time() - t_start, 1)
    return out


def score(court: Court, result):
    """Per day: each agent's verdict against what the court truly did."""
    sc = []
    for k, dd in enumerate(result["days"], 1):
        exp = expected(court, k)
        got = {r["agent"]: label(r) for r in dd["rows"]}
        planted, false_alarm = {}, []
        for a, want in exp.items():
            g = got.get(a, "absent")
            g_ok = "ok" if g.startswith(("AWAKE", "QUIET")) else g
            if want == {"ok"}:
                if g_ok != "ok":
                    false_alarm.append((a, g))
            else:
                planted[a] = (sorted(want), g, g in want or (g_ok == "ok" and "QUIET" in want))
        sc.append({"day": dd["day"], "planted": planted, "false_alarms": false_alarm})
    return sc


def _job(args):
    court, seed, fast = args
    res = run(court, seed, fast=fast)
    return court, seed, res, score(court, res)


def many(courts_seeds, fast=True, procs=2):
    with mp.get_context("fork").Pool(procs) as pool:
        return pool.map(_job, [(c, s, fast) for c, s in courts_seeds])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--seeds", type=int, default=0)
    ap.add_argument("--sweep", action="store_true")
    ap.add_argument("--time", action="store_true", help="three mornings: faults that stay, faults that heal, "
                                                         "and a chronic failure from the first morning")
    ap.add_argument("--out", default=None)
    a = ap.parse_args()
    if not a.seeds and not a.sweep and not a.time:
        court = Court()
        res = run(court, 1, fast=False, keep_box=True, check_secret=True)
        for dd in res["days"]:
            print(f"==== {dd['day']} · {dd['actions']} actions · {dd['levers']} levers · {dd['seconds']} s")
            print(dd["box"])
        for s in score(court, res):
            print(s["day"], "planted:", {a: (g, ok) for a, (w, g, ok) in s["planted"].items()})
            print(s["day"], "false alarms:", s["false_alarms"])
            assert all(ok for _, _, ok in s["planted"].values()), s["planted"]
            assert not s["false_alarms"], s["false_alarms"]
        assert not res["secret_read"], "a message, a failure message or a tool result was read"
        for dd in res["days"]:
            assert dd["packets_signed"] and not dd["names_in_outbox"] and not dd["salt_in_outbox"]
        print(f"secret read: {res['secret_read']} · names in the outbox: none · every packet signed")
        print(f"human queue (FLAG through the client's adapter, names restored): {res['queue']}")
        print("all Bridget checks passed")
        return
    results = []
    if a.seeds:
        results += many([(dataclasses.replace(Court(), court_seed=s, extra={"sweep": "main"}), s)
                         for s in range(1, a.seeds + 1)])
        results += many([(dataclasses.replace(Court(), court_seed=s, broken=None, dead=None, asleep=None,
                                              empty=None, silent=None, extra={"sweep": "control"}), s)
                         for s in range(1, a.seeds + 1)])
    if a.sweep:
        grid = []
        seeds = range(101, 106)
        for rate in (0.30, 0.15, 0.08, 0.04):
            for fail in (0.45, 0.20, 0.10):
                grid += [(dataclasses.replace(Court(), broken_rate=rate, broken_fail=fail,
                                              extra={"sweep": "broken", "rate": rate, "fail": fail}), s)
                         for s in seeds]
        for now, sq in ((-0.10, 0.40), (-0.05, 0.40), (0.0, 0.40), (-0.10, 0.15), (-0.05, 0.15)):
            grid += [(dataclasses.replace(Court(), silent_now=now, silent_q=sq,
                                          extra={"sweep": "silent", "now": now, "q": sq}), s) for s in seeds]
        for n in (500, 2000):
            grid += [(dataclasses.replace(Court(), actions=n, extra={"sweep": "actions", "n": n}), s)
                     for s in seeds]
        grid += [(dataclasses.replace(Court(), angels=72, demons=72, extra={"sweep": "scale", "m": 144}), s)
                 for s in seeds]
        for fail, cost in ((0.08, 0.0), (0.08, 0.10), (0.03, 0.10)):
            grid += [(dataclasses.replace(Court(), flaky={"Leviathan": (fail, cost), "Haziel": (fail, cost)},
                                          extra={"sweep": "flaky", "fail": fail, "cost": cost}), s)
                     for s in seeds]
        grid += [(dataclasses.replace(Court(), court_seed=s, extra={"sweep": "held-out"}), s)
                 for s in range(201, 211)]
        grid += [(dataclasses.replace(Court(), court_seed=s, broken=None, dead=None, asleep=None, empty=None,
                                      silent=None, extra={"sweep": "held-out control"}), s)
                 for s in range(201, 211)]
        results += many(grid)
    if a.time:
        grid = []
        for s in range(301, 306):
            grid += [(dataclasses.replace(Court(), court_seed=s, days=3, extra={"sweep": "three days, faults stay"}), s),
                     (dataclasses.replace(Court(), court_seed=s, days=3, heal=True,
                                          extra={"sweep": "three days, healed on day 3"}), s),
                     (dataclasses.replace(Court(), court_seed=s, broken_from=1,
                                          extra={"sweep": "chronic: broken from day 1"}), s)]
        results += many(grid)
    rows = [{"court": {k: v for k, v in dataclasses.asdict(c).items()}, "seed": s, "result":
             {**{k: v for k, v in r.items() if k != "days"},
              "days": [{k: v for k, v in dd.items() if k != "box"} for dd in r["days"]]},
             "score": sc} for c, s, r, sc in results]
    path = pathlib.Path(a.out or ROOT / "tests" / "bridget_results.json")
    path.write_text(json.dumps(rows, indent=1, default=str))
    print(f"{len(rows)} runs written to {path}")


if __name__ == "__main__":
    main()
