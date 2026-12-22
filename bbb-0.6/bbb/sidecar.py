"""The sidecar: sits beside the client's mainframe and reads. That is all.

Three guarantees, enforced in code rather than promised:

1. Read-only.   The sidecar keeps one bound method of the source, `read`,
                and calls nothing else. Python cannot seal an object, so the
                hard guarantee is given at deployment: the sidecar runs as
                its own process with a read-only credential and no inbound
                port. The code has the same shape as that rule.
2. Content-blind. A record is (kind, when, level, channel, how_much).
                `when` and `how_much` must be finite real numbers; anything
                else (text, bytes, objects) is refused and counted.
                The channel name is hashed with the client's salt on entry
                and the name itself is never stored.
3. No egress.   This module imports no network library. What leaves the
                sidecar is a packet (bbb/packet.py), written by the caller.

The blank frame: the same slots for every mainframe, filled as deep as
the client opens.
    L0  traffic     — calls in, decisions out, latency, volume
    L1  decision    — confidence / score attached to each decision
    L2  parameters  — weights, settings, activations (open systems only)
"""
from __future__ import annotations

import hashlib
import hmac
import math
import numbers
import re
from dataclasses import dataclass
from typing import Sequence

import numpy as np

LEVELS = {0: "traffic", 1: "decision", 2: "parameters"}
KINDS = ("reading", "outcome", "fence_lo", "fence_hi")
HEX16_RE = re.compile(r"^[0-9a-f]{16}$")


class ContentRefused(ValueError):
    """A record carried something other than how much and when."""


def anon(salt: bytes, name: str) -> str:
    """Channel key: HMAC-SHA256 of the client's own name, salt held by the client."""
    if not isinstance(salt, (bytes, bytearray)) or len(salt) < 16:
        raise ValueError("the client's salt: at least 16 bytes")
    if not isinstance(name, str):
        raise ContentRefused("name must be str")
    return hmac.new(bytes(salt), name.encode("utf-8"), hashlib.sha256).hexdigest()[:16]


def class2_key(salt: bytes, parts: Sequence[str]) -> str:
    """Hashed Class 2 structural cohort key: HMAC-SHA256[:16] of typed parts."""
    if not isinstance(parts, (list, tuple)) or len(parts) == 0:
        raise ContentRefused("cohort parts must be a non-empty sequence of str")
    for p in parts:
        if not isinstance(p, str):
            raise ContentRefused(f"cohort part must be str, got {type(p).__name__}")
    return anon(salt, "C2:" + "\x1f".join(parts))


def validate_key(key: str) -> str:
    """Enforce that a cohort or channel key is already a 16-char hex HMAC digest."""
    if not isinstance(key, str) or not HEX16_RE.match(key):
        raise ContentRefused("raw or malformed key refused; expected 16-char hex HMAC")
    return key


def weigh(value) -> float:
    if isinstance(value, bool) or not isinstance(value, numbers.Real):
        raise ContentRefused(type(value).__name__)
    v = float(value)
    if not math.isfinite(v):
        raise ContentRefused("non-finite")
    return v


class ReadOnlyTap:
    """The only door to the mainframe. It can read. It has no other verb."""

    __slots__ = ("_read",)

    def __init__(self, source):
        read = getattr(source, "read", None)
        if not callable(read):
            raise TypeError("a source must offer read()")
        self._read = read

    def read(self):
        yield from self._read()


@dataclass(frozen=True)
class Observation:
    keys: tuple          # anonymous channel keys, ordered by (level, key)
    levels: np.ndarray   # level of each channel
    X: np.ndarray        # decisions × channels (how much)
    y: np.ndarray        # outcome quality of each decision (client's own metric)
    t: np.ndarray        # when
    lo: np.ndarray       # client's boundaries (raw units, nan = none declared)
    hi: np.ndarray
    refused: int         # records refused for carrying content
    dropped: int         # decisions dropped (no outcome, or channels not yet seen)

    @property
    def depth(self) -> int:
        return int(self.levels.max()) if self.levels.size else -1

    def frame(self) -> dict:
        """The blank frame and how far it is filled."""
        return {LEVELS[k]: int((self.levels == k).sum()) for k in LEVELS}


class Sidecar:
    def __init__(self, source, salt: bytes):
        if not isinstance(salt, (bytes, bytearray)) or len(salt) < 16:
            raise ValueError("the client's salt: at least 16 bytes")
        self._tap = ReadOnlyTap(source)
        self._salt = bytes(salt)
        self._rows: dict[float, dict[str, float]] = {}
        self._outcome: dict[float, float] = {}
        self._level: dict[str, int] = {}
        self._fence: dict[str, list] = {}
        self.refused = 0

    def observe(self) -> "Sidecar":
        for record in self._tap.read():
            try:
                self._take(*record)
            except (ContentRefused, TypeError, ValueError):
                self.refused += 1
        return self

    def _take(self, kind, when, level, channel, how_much):
        if kind not in KINDS:
            raise ContentRefused("kind")
        t, v = weigh(when), weigh(how_much)
        if kind == "outcome":
            self._outcome[t] = v
            return
        if not isinstance(channel, str):
            raise ContentRefused("channel")
        key = anon(self._salt, channel)          # the name stops here
        if kind == "reading":
            lv = int(weigh(level))
            if lv not in LEVELS:
                raise ContentRefused("level")
            self._level[key] = lv
            self._rows.setdefault(t, {})[key] = v
        else:
            self._fence.setdefault(key, [math.nan, math.nan])[0 if kind == "fence_lo" else 1] = v

    def observation(self) -> Observation:
        keys = tuple(sorted(self._level, key=lambda k: (self._level[k], k)))
        last: dict[str, float] = {}
        X, y, T, dropped = [], [], [], 0
        for t in sorted(self._rows):
            last.update(self._rows[t])           # carry the last known reading forward
            if t in self._outcome and len(last) == len(keys):
                X.append([last[k] for k in keys])
                y.append(self._outcome[t])
                T.append(t)
            else:
                dropped += 1
        fence = [self._fence.get(k, [math.nan, math.nan]) for k in keys]
        return Observation(
            keys=keys,
            levels=np.array([self._level[k] for k in keys], dtype=int),
            X=np.array(X, dtype=float).reshape(len(X), len(keys)),
            y=np.array(y, dtype=float),
            t=np.array(T, dtype=float),
            lo=np.array([f[0] for f in fence], dtype=float),
            hi=np.array([f[1] for f in fence], dtype=float),
            refused=self.refused,
            dropped=dropped,
        )
