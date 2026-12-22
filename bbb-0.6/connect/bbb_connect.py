"""bbb-connect — the client's side of the door. It runs inside the client's walls.

    python3 connect/bbb_connect.py init   --kind otel  --source ./traces  --outcome app.outcome.score
    python3 connect/bbb_connect.py init   --kind jsonl --source ./actions --outcome quality
    python3 connect/bbb_connect.py read   [--day 2026-12-16]
    python3 connect/bbb_connect.py status

init    writes the keyring here: the salt that hides lever names and the key
        that signs every packet. Neither ever leaves this machine.
read    reads the record (or one day of it) through the chosen tap, writes the
        signed FIX and FLAG to .bbb/outbox/, prints the diagnosis box with your
        own lever names, and compares the ladder with the previous reading.
        With a court of agents (otel), the wards say who is awake, asleep,
        broken or hollow against the last day each was seen well.
status  what is configured, and the readings kept so far.

Nothing here opens a network connection. Delivery of the packets to your AI
(email thread, MCP, A2A) is chosen at the door and set up with you.
"""
from __future__ import annotations

import argparse
import json
import os
import pathlib
import secrets
import sys
from datetime import datetime, timezone

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
sys.path.insert(0, str(HERE))

from bbb import packet, popper                  # noqa: E402
from bbb.crowns import Esther                   # noqa: E402
from bbb.sidecar import Sidecar, anon           # noqa: E402
from taps import FileTap, OTelTap               # noqa: E402
import wards                                    # noqa: E402


def _home(args):
    return pathlib.Path(args.home).resolve()


def _load(home):
    cfg = json.loads((home / "config.json").read_text())
    ring = json.loads((home / "keyring.json").read_text())
    return cfg, bytes.fromhex(ring["salt"]), bytes.fromhex(ring["key"])


def make_tap(cfg, day=None):
    if cfg["kind"] == "otel":
        return OTelTap(cfg["source"], cfg["outcome"], agent=cfg.get("agent"),
                       fences=cfg.get("fences"), day=day)
    return FileTap(cfg["source"], outcome=cfg["outcome"], time=cfg.get("time", "ts"),
                   levels=cfg.get("levels"), fences=cfg.get("fences"), day=day)


def _roster(path):
    """The court as the client declares it: one agent name per line, or a JSON list.
    Lets the wards name an agent that never once appears in the traces."""
    if not path:
        return []
    text = pathlib.Path(path).read_text(encoding="utf-8").strip()
    return json.loads(text) if text.startswith("[") else [ln.strip() for ln in text.splitlines() if ln.strip()]


# ---------------------------------------------------------------------------
def cmd_init(args):
    home = _home(args)
    home.mkdir(parents=True, exist_ok=True)
    ring = home / "keyring.json"
    if not ring.exists():
        ring.write_text(json.dumps({"salt": secrets.token_hex(32), "key": secrets.token_hex(32)}))
        os.chmod(ring, 0o600)
    levels = json.loads(pathlib.Path(args.levels).read_text()) if args.levels else {}
    cfg = {"kind": args.kind, "source": str(pathlib.Path(args.source).resolve()),
           "outcome": args.outcome, "time": args.time, "agent": args.agent,
           "fences": str(pathlib.Path(args.fences).resolve()) if args.fences else None,
           "levels": levels, "roster": _roster(args.roster),
           "created": datetime.now(timezone.utc).isoformat(timespec="seconds")}
    (home / "config.json").write_text(json.dumps(cfg, indent=2))
    print(f"ready · tap {args.kind} · source {cfg['source']} · outcome '{args.outcome}'")
    print(f"keyring kept here only: {ring}")


def read_once(home, day=None, settings=None):
    """One reading. Returns (reading, packets, names, ladder_delta, obs, wards)."""
    cfg, salt, key = _load(home)
    tap = make_tap(cfg, day)
    obs = Sidecar(tap, salt).observe().observation()
    need = 3 * max(8, obs.X.shape[1] // 8)
    if obs.X.shape[0] < need:
        raise SystemExit(f"not enough actions yet: {obs.X.shape[0]} read, at least {need} needed "
                         f"for {obs.X.shape[1]} levers (about 6 per lever for a full reading)")
    reading = popper.examine(obs, settings or popper.Settings(present="median"))
    stamp = day or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    names = {anon(salt, n): n for n in tap.names}
    roster = cfg.get("roster") or []
    for a in roster:
        names.setdefault(anon(salt, f"agent:{a}"), f"agent:{a}")
    court, record = [], None
    ledger = getattr(tap, "ledger", None)
    if ledger and (ledger["agents"] or roster):          # the wards: who is asleep, broken, hollow
        court, record = wards.read_wards(ledger, reading.effects, {n: k for k, n in names.items()},
                                         wards.load_history(home, stamp), stamp, roster)
        fl = wards.flag(court, lambda n: anon(salt, n))
        if fl:
            reading.flags.append(fl)
    sent = []
    if reading.fix:
        sent.append(packet.build("FIX", reading.fix, key))
    if reading.flags:
        sent.append(packet.build("FLAG", {"flags": reading.flags}, key))
    Esther().verify(reading, obs, sent)                      # nothing leaves before she checks
    if record:
        wards.keep(home, record)
    out = home / "outbox"
    out.mkdir(exist_ok=True)
    for p in sent:
        (out / f"{stamp}_{p['kind']}.json").write_text(json.dumps(p, indent=2))
    days = home / "days"
    days.mkdir(exist_ok=True)
    snap = {lv["ch"]: [lv["now_rank"], lv["could_rank"]] for lv in reading.ladder}
    before = sorted(p for p in days.glob("*.json") if p.stem < stamp)
    delta = []
    if before:
        prev = json.loads(before[-1].read_text())
        for ch, (now, could) in snap.items():
            if ch in prev and could < prev[ch][1]:
                delta.append((names.get(ch, ch), prev[ch][1], could))
    (days / f"{stamp}.json").write_text(json.dumps(snap))
    return reading, sent, names, delta, obs, court


def print_box(reading, sent, names, delta, obs, court=()):
    nm = lambda k: names.get(k, k)
    print(f"read     {reading.decisions} actions · {len(obs.keys)} levers "
          f"{reading.frame} · refused {reading.refused} content records")
    print(f"reading  drives and pairs explain {100 * (1 - reading.residue):.0f} % of the outcome")
    if reading.fix:
        f = reading.fix
        print(f"FIX      {len(f['moves'])} moves inside your boundaries · expected "
              f"{f['expected_gain']['mean']:+.3f} (robust {f['expected_gain']['robust']:+.3f})")
        for m in f["moves"]:
            raw0, raw1 = m["mu"] + m["sd"] * m["from_u"], m["mu"] + m["sd"] * m["to_u"]
            print(f"           {nm(m['ch']):<34} {raw0:12.4g} → {raw1:.4g}")
    for g in reading.flags:
        if g["type"] == "drives":
            print("FLAG     drives, strongest first")
            for d in g["drives"]:
                mods = "".join(f" · modulated by {nm(m['ch'])} ({m['coupling']:+.2f})" for m in d["modulated_by"])
                print(f"           {d['rank']:>2} {nm(d['ch']):<34} {100 * d['share']:5.1f} %  {d['state']}{mods}")
        elif g["type"] == "ladder":
            print("         ladder, now → could")
            for lv in g["levers"]:
                mark = "↑ could climb" if lv["move"] == "rises" else ""
                print(f"           #{lv['now_rank']:>2} → #{lv['could_rank']:<2} {nm(lv['ch']):<34} {mark}")
        elif g["type"] == "fence":
            for c in g["channels"]:
                print(f"         fence  {nm(c['ch'])} {'pressed against' if c['pressing_now'] else 'limited by'} "
                      f"its {c['side']} boundary · +{c['extra_gain']:.3f} past it, unverified")
        elif g["type"] == "blind":
            print(f"         blind  {', '.join(nm(c) for c in g['channels'])} never moves · INCOMPLETE")
        elif g["type"] == "echo":
            print(f"         echo   {', '.join(nm(c) for c in g['channels'])} only sums other levers · read through them")
        elif g["type"] == "idle":
            print(f"         idle   {g['count']} of {g['of']} moving levers touch no drive")
    if court:
        awake = sum(r["state"] == "AWAKE" for r in court)
        print(f"WARDS    {len(court)} agents in the court · {awake} awake and well")
        for r in court:
            if r["state"] == "AWAKE" and not r["detail"]:
                continue
            tag = r["state"] + (f" · {r['kind']}" if r["kind"] else "")
            print(f"           {r['agent']:<18} {tag:<22} {r['detail']}")
    for name, a, b in delta:
        print(f"since the last reading  {name} climbs #{a} → #{b}")
    print(f"packets  {[p['kind'] for p in sent]} written to the outbox, signed, Esther checked")


def cmd_read(args):
    home = _home(args)
    print_box(*read_once(home, args.day))


def cmd_status(args):
    home = _home(args)
    cfg, _, _ = _load(home)
    days = sorted(p.stem for p in (home / "days").glob("*.json")) if (home / "days").exists() else []
    print(json.dumps({k: v for k, v in cfg.items() if k != "levels"}, indent=2))
    print(f"readings kept: {len(days)}" + (f" · last {days[-1]}" if days else ""))


def main(argv=None):
    ap = argparse.ArgumentParser(prog="bbb-connect", description=__doc__.split("\n")[0])
    ap.add_argument("--home", default=".bbb", help="where the keyring, config and outbox live")
    sub = ap.add_subparsers(dest="cmd", required=True)
    i = sub.add_parser("init")
    i.add_argument("--kind", choices=["otel", "jsonl", "csv"], required=True)
    i.add_argument("--source", required=True, help="a file or a folder of exports")
    i.add_argument("--outcome", required=True, help="the field or span attribute that scores an action")
    i.add_argument("--time", default="ts", help="time field (jsonl, csv)")
    i.add_argument("--agent", default=None, help="read one agent only (otel: gen_ai.agent.name)")
    i.add_argument("--fences", default=None, help="CSV lever,lo,hi: your own boundaries")
    i.add_argument("--levels", default=None, help='JSON {"lever": 0|1}: levers that are traffic or decision')
    i.add_argument("--roster", default=None, help="the agents of the court, one per line (otel): "
                                                   "lets the wards name one never seen")
    i.set_defaults(fn=cmd_init)
    r = sub.add_parser("read")
    r.add_argument("--day", default=None, help="YYYY-MM-DD (UTC); default: the whole record")
    r.set_defaults(fn=cmd_read)
    s = sub.add_parser("status")
    s.set_defaults(fn=cmd_status)
    args = ap.parse_args(argv)
    args.fn(args)


if __name__ == "__main__":
    main()
