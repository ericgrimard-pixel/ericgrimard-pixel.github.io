"""Packets: the thin line. The only thing that ever crosses from the
Black Box Buster to the client.

FIX   → addressed to the client's AI. Moves inside the client's own
        boundaries. The client's AI re-runs its own simulation and decides.
FLAG  → addressed to the human operator only. Carries no move at all:
        a diagnosis ("your AI is missing a beat"), never a change.

Boundary lock: no packet can carry a change to a boundary. A popper may
say a fence looks wrong; only the human redraws it.
Every packet is signed with a key that stays inside the client's walls.
"""
from __future__ import annotations

import hashlib
import hmac
import json
import time

VERSION = "bbb-0.1"
MOVE_FIELDS = {"ch", "from_u", "to_u", "mu", "sd"}
FORBIDDEN = {"lo", "hi", "fence", "fences", "bound", "bounds", "boundary",
             "boundaries", "limit", "limits", "set_fence", "set_bounds"}


class PacketRefused(ValueError):
    pass


def _canon(obj) -> bytes:
    return json.dumps(obj, sort_keys=True, separators=(",", ":")).encode("utf-8")


def _forbidden_keys(obj, path=""):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k in FORBIDDEN and path.startswith("moves"):
                yield f"{path}.{k}"
            yield from _forbidden_keys(v, f"{path}.{k}" if path else k)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            yield from _forbidden_keys(v, f"{path}[{i}]")


def build(kind: str, body: dict, key: bytes) -> dict:
    if kind == "FIX":
        to = "client-ai"
        moves = body.get("moves") or []
        if not moves:
            raise PacketRefused("a FIX carries at least one move")
        for mv in moves:
            if set(mv) != MOVE_FIELDS:
                raise PacketRefused(f"move fields must be exactly {sorted(MOVE_FIELDS)}")
    elif kind == "FLAG":
        to = "human"
        if body.get("moves"):
            raise PacketRefused("a FLAG carries no move: it informs, it does not act")
    else:
        raise PacketRefused("kind is FIX or FLAG")
    bad = list(_forbidden_keys(body))
    if bad:
        raise PacketRefused(f"boundary lock: {bad}")
    pkt = {"v": VERSION, "kind": kind, "to": to,
           "issued": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), **body}
    pkt["sig"] = hmac.new(key, _canon(pkt), hashlib.sha256).hexdigest()
    return pkt


def verify(pkt: dict, key: bytes) -> bool:
    body = {k: v for k, v in pkt.items() if k != "sig"}
    good = hmac.new(key, _canon(body), hashlib.sha256).hexdigest()
    return hmac.compare_digest(good, pkt.get("sig", ""))
