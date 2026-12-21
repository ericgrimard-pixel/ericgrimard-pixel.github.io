"""The crowns of the Pandemonium spine, as they act in the Black Box Buster.

Esmeralda — steward of the floor and the hinge. She admits: the sidecar
            takes only how much and when, the C hinge takes only a finite
            table of at least two decisions. (bbb/sidecar.py, core/bbb_hinge.c)
Esther    — verifier of invariants after every migration between rings.
            Nothing leaves for the client or the human until she has checked
            that the reading still holds its equations.
Clavis    — the keyring. The map from anonymous key to the client's own name
            is held only by the client (client/adapter.py); each key is a door
            label that only the client can open.
"""
from __future__ import annotations

import re

import numpy as np

from . import packet as _packet

KEY = re.compile(r"^[0-9a-f]{16}$")


class EstherBroken(RuntimeError):
    pass


def _channels(obj):
    """Every channel a packet names, wherever it sits (moves, drives, ladder, wards)."""
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k == "ch" and isinstance(v, str):
                yield v
            elif k in ("channels", "follows") and isinstance(v, list):
                yield from (c for c in v if isinstance(c, str))
                yield from _channels([c for c in v if not isinstance(c, str)])
            else:
                yield from _channels(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from _channels(v)


class Esther:
    """Each invariant: name [equation] → holds or not."""

    def verify(self, reading, obs, sent=()):
        checks = []

        def check(name, ok):
            checks.append((name, bool(ok)))

        check("residue in [0, 1] [0 ≤ SSE/SST ≤ 1]", 0.0 <= reading.residue <= 1.0)
        check("pairs do not raise the residue [residue ≤ residue_main]",
              reading.residue <= reading.residue_main + 1e-9)
        check("five zones cover every channel [Σ zone counts = channels]",
              sum(reading.zones_now.values()) == len(obs.keys))
        if reading.fix:
            f = reading.fix
            check("the fix leads nowhere less known than where the agent already goes (Canon 07) "
                  "[spread_after ≤ gate = max(spread at present, 90th pct over the record)]",
                  f["residue"]["spread_after"] <= f["residue"]["gate"] + 1e-9)
            inside = True
            for mv in f["moves"]:
                c = obs.keys.index(mv["ch"])
                raw = mv["mu"] + mv["sd"] * mv["to_u"]
                lo, hi = obs.lo[c], obs.hi[c]
                if (not np.isnan(lo) and raw < lo - 1e-9) or (not np.isnan(hi) and raw > hi + 1e-9):
                    inside = False
            check("every move inside the client's fence [lo ≤ μ + σ·u ≤ hi]", inside)
        for p in sent:
            check(f"{p['kind']} carries keys only, never a name",
                  all(KEY.match(m["ch"]) for m in p.get("moves", [])))
            check(f"{p['kind']} boundary lock [no lo/hi/fence field in a move]",
                  not list(_packet._forbidden_keys({k: v for k, v in p.items() if k != "sig"})))
            check(f"{p['kind']} FLAG carries no move", p["kind"] != "FLAG" or not p.get("moves"))
            check(f"{p['kind']} names every channel by its key only [ch, channels ∈ keys]",
                  all(KEY.match(c) for c in _channels(p)))
        broken = [n for n, ok in checks if not ok]
        if broken:
            raise EstherBroken("; ".join(broken))
        return checks
