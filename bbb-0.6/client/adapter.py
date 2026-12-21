"""Client side of the thin line. Lives inside the client's walls.

It alone holds the salt (so it alone can turn anonymous keys back into
real names) and the packet key. It receives packets and:

  FIX  → converts moves to its own units, checks them against its own
         boundaries, re-runs its OWN simulation. Inside the boundaries and
         better by its own measure: applied automatically. Otherwise declined.
  FLAG → goes to the human operator's queue, with real names restored.
         Nothing is applied. Only the human redraws a boundary.
"""
from __future__ import annotations

import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))

from bbb.packet import verify  # noqa: E402
from bbb.sidecar import anon   # noqa: E402


class ClientAdapter:
    def __init__(self, *, salt, names, fences, current, simulate, apply, packet_key):
        self._names = {anon(salt, n): n for n in names}
        self._fences = fences            # name -> (lo, hi), the client's own
        self._current = dict(current)    # name -> raw value
        self._simulate = simulate        # the client's own simulator
        self._apply = apply              # the client's own way to change itself
        self._key = packet_key
        self.human_queue = []
        self.log = []

    def receive(self, pkt):
        if not verify(pkt, self._key):
            self.log.append(("rejected", "signature"))
            return "rejected"
        if pkt["kind"] == "FLAG":
            self.human_queue.append(self._readable(pkt))
            self.log.append(("to-human", len(pkt.get("flags", []))))
            return "to-human"
        return self._fix(pkt)

    def _fix(self, pkt):
        candidate = dict(self._current)
        for mv in pkt["moves"]:
            name = self._names.get(mv["ch"])
            if name is None:
                self.log.append(("declined", "unknown channel"))
                return "declined"
            raw = mv["mu"] + mv["sd"] * mv["to_u"]
            lo, hi = self._fences.get(name, (float("-inf"), float("inf")))
            if not lo - 1e-9 <= raw <= hi + 1e-9:
                self.log.append(("to-human", f"{name} outside own boundary"))
                return "to-human"
            candidate[name] = raw
        own_gain = self._simulate(candidate) - self._simulate(self._current)
        if own_gain > 0:
            self._apply(candidate)
            self._current = candidate
            self.log.append(("applied", round(own_gain, 4)))
            return "applied"
        self.log.append(("declined", round(own_gain, 4)))
        return "declined"

    def _readable(self, pkt):
        """Every anonymous key in the diagnosis becomes the client's own name again."""
        def back(v):
            if isinstance(v, dict):
                return {k: back(x) for k, x in v.items()}
            if isinstance(v, list):
                return [back(x) for x in v]
            if isinstance(v, str):
                return self._names.get(v, v)
            return v
        return back(pkt.get("flags", []))
