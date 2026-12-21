"""Checks for the core and the safety rules. Run: python3 tests/test_core.py"""
from __future__ import annotations

import itertools
import math
import pathlib
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))

from bbb import core, packet                       # noqa: E402
from bbb.sidecar import Sidecar, weigh, ContentRefused  # noqa: E402


def e8_roots():
    roots = []
    for i, j in itertools.combinations(range(8), 2):
        for si, sj in itertools.product((1, -1), repeat=2):
            v = np.zeros(8)
            v[i], v[j] = si, sj
            roots.append(v)
    for signs in itertools.product((0.5, -0.5), repeat=8):
        if sum(s < 0 for s in signs) % 2 == 0:
            roots.append(np.array(signs))
    return np.array(roots)


def test_e8():
    roots = e8_roots()
    assert len(roots) == 240
    rng = np.random.default_rng(1)
    X = rng.normal(0, 2.0, (2000, 8))
    cells, dist = core.fold_e8(X, fold=np.arange(8) % 8 + 1, scale=1.0)
    for x, y, d in zip(X, cells, dist):
        frac = y - np.floor(y)
        assert np.all(frac == 0) or np.all(frac == 0.5), "not in D8 ∪ D8+½"
        assert round(y.sum()) % 2 == 0, "coordinate sum must be even"
        # E8's Voronoi-relevant vectors are its 240 roots: nearest iff no root step gets closer
        assert np.all(np.linalg.norm(x - (y + roots), axis=1) >= d - 1e-12), "not the nearest point"
    print("ok  E8: 240 roots; 2000 points land on their nearest lattice point")


def test_position_and_zones():
    rng = np.random.default_rng(2)
    X = rng.normal(5, 3, (500, 3))
    X[:, 2] = 1.0
    p = core.position(X)
    assert p["static"].tolist() == [False, False, True]
    rank = (X[:, 0] < X[7, 0]).sum() + 1
    assert abs(p["v"][7, 0] - (2 * (rank - 0.5) / 500 - 1)) < 1e-14          # v = 2q − 1
    ties = core.position(np.array([[1.0], [2.0], [2.0], [3.0]]))["v"][:, 0]  # mean rank for ties
    assert np.allclose(ties, [-0.75, 0.0, 0.0, 0.75])
    z = np.array([-0.9, -0.3, 0.0, 0.3, 0.9])           # percentiles .05 .35 .5 .65 .95
    assert core.zones(z).tolist() == [1, 2, 3, 4, 5]
    assert core.zones(z, knives=(0.01, 0.30, 0.90, 0.99)).tolist() == [2, 3, 3, 3, 4]
    heavy = rng.standard_t(2, 5000)                      # fat tails: quantile zones stay at 20 % each
    vz = core.position(heavy[:, None])["v"][:, 0]
    share = np.bincount(np.searchsorted([-0.6, -0.2, 0.2, 0.6], vz, side="right"), minlength=5) / 5000
    assert np.all(np.abs(share - 0.2) < 1e-9)
    print("ok  places v = 2q − 1 (ties at mean rank), static channels, five zones at 20 % each "
          "even on fat tails, movable knives")


def test_hinge():
    for bad in (np.zeros((1, 3)), np.array([[1.0, np.nan], [2.0, 3.0]]), np.array([[1.0], [np.inf]])):
        try:
            core.position(bad)
            raise AssertionError("hinge admitted a bad table")
        except core.HingeRefused:
            pass
    big = np.array([[1e308], [-1e308], [5e307], [0.0]])
    p = core.position(big)
    assert np.all(np.isfinite(p["u"])) and p["prescaled"][0]
    print("ok  hinge refuses < 2 decisions, NaN and infinity; ±1e308 admitted without overflow")


def test_witnesses_recover_shape():
    rng = np.random.default_rng(3)
    U = rng.normal(0, 1, (1500, 6))
    y = 2.0 * U[:, 0] - 0.5 * U[:, 1] ** 2 + rng.normal(0, 0.1, 1500)
    W, b, residue = core.fit_witnesses(U, y, lam=1.0, ne=8)
    w = W[:, 0]
    assert abs(w[0] - 2.0) < 0.02 and abs(w[6 + 1] + 0.5) < 0.02
    assert np.all(np.abs(np.delete(w, [0, 7])) < 0.02)
    assert residue < 0.01
    print(f"ok  witnesses recover 2·u0 − 0.5·u1² (residue {residue:.4f})")


def test_pair_reading():
    rng = np.random.default_rng(4)
    U = rng.normal(0, 1, (2000, 10))
    y = 1.5 * U[:, 0] + 0.6 * U[:, 0] * U[:, 7] + rng.normal(0, 0.3, 2000)   # 7 acts only through 0
    W0, b0, _ = core.fit_witnesses(U, y, ne=4)
    r = y - core.fitted(U, W0, b0)
    split = np.zeros(10, bool)
    split[0] = True
    zd, _ = core.discriminant(U, core.position(U)["v"], r, split, np.ones(10, bool))
    assert abs(zd[0, 7]) > 10 and np.all(np.abs(np.delete(zd[0], [0, 7])) < 4)
    W, b, residue = core.fit_witnesses(U, y, pairs=[(0, 7)], ne=4)
    assert abs(W[20].mean() - 0.6) < 0.03 and residue < 0.05
    p = core.predict(W, b, np.eye(10)[0] + np.eye(10)[7], pairs=[(0, 7)])
    assert abs(p.mean() - b.mean() - (W[0].mean() + W[10].mean() + W[7].mean() + W[17].mean() + 0.6)) < 0.05
    print(f"ok  discrimination reads a coupling (z {zd[0, 7]:.0f}) no single channel shows; joint fit recovers 0.6")


def test_content_blind_and_read_only():
    for bad in ("Paris", b"\x00", True, float("nan"), None, [1.0]):
        try:
            weigh(bad)
            raise AssertionError(f"accepted {bad!r}")
        except ContentRefused:
            pass

    class Source:
        def read(self):
            yield ("reading", 0, 2, "w", 1.0)
            yield ("reading", 0, 2, "w", "a sentence")
            yield ("free_text", 0, 2, "w", 1.0)
            yield ("outcome", 0, 1, "q", 0.5)

        def write(self, *_):
            raise AssertionError("the sidecar wrote")

    sc = Sidecar(Source(), b"0123456789abcdef").observe()
    obs = sc.observation()
    assert sc.refused == 2 and obs.X.shape == (1, 1)
    assert "w" not in obs.keys and all(len(k) == 16 for k in obs.keys)
    print("ok  content refused (text, bytes, bool, nan, None, lists); names hashed; only read() called")


def test_packets():
    key = b"k" * 32
    move = {"ch": "abc", "from_u": 0.0, "to_u": 0.5, "mu": 1.0, "sd": 2.0}
    p = packet.build("FIX", {"moves": [move]}, key)
    assert p["to"] == "client-ai" and packet.verify(p, key)
    p["moves"][0]["to_u"] = 9.0
    assert not packet.verify(p, key), "tampering must break the signature"
    for body, kind in (({"moves": [{**move, "hi": 3.0}]}, "FIX"),
                       ({"moves": [move], "flags": []}, "FLAG"),
                       ({"moves": []}, "FIX")):
        try:
            packet.build(kind, body, key)
            raise AssertionError(f"accepted {kind} {body}")
        except packet.PacketRefused:
            pass
    f = packet.build("FLAG", {"flags": [{"type": "fence", "channels": []}]}, key)
    assert f["to"] == "human"
    print("ok  packets signed; tampering detected; boundary lock; FLAG carries no move")


def test_mirror():
    """Purity: flip one lever (x → −x). Its place mirrors (v → −v, Ω ↔ A), the
    reading keeps the same drives, pairs and ladder, and the fix in raw units is
    the mirror image. Mirror position: about each lever's own median."""
    from bbb import popper
    from bbb.sidecar import Observation
    rng = np.random.default_rng(5)
    G = rng.normal(0, 1, (600, 12))
    y = 1.2 * G[:, 0] - 0.4 * (G[:, 1] - 1) ** 2 + 0.5 * G[:, 1] * G[:, 3] + rng.normal(0, 0.3, 600)
    keys = tuple(f"{i:016x}" for i in range(12))
    lo, hi = np.full(12, -2.5), np.full(12, 2.5)

    def read(X, lo_, hi_):
        obs = Observation(keys, np.full(12, 2), X, y, np.arange(600.0), lo_, hi_, 0, 0)
        return popper.examine(obs, popper.Settings(runs=3, generations=12))

    a = read(G, lo, hi)
    M = G.copy(); M[:, 1] *= -1
    lo2, hi2 = lo.copy(), hi.copy(); lo2[1], hi2[1] = -hi[1], -lo[1]
    b = read(M, lo2, hi2)
    assert [d["ch"] for d in a.drives] == [d["ch"] for d in b.drives]
    assert [(p["drive"], p["with"]) for p in a.pairs] == [(p["drive"], p["with"]) for p in b.pairs]
    assert all(abs(p["coupling"] + q["coupling"]) < 1e-6 for p, q in zip(a.pairs, b.pairs))
    assert [(lv["ch"], lv["now_rank"], lv["could_rank"]) for lv in a.ladder] == \
           [(lv["ch"], lv["now_rank"], lv["could_rank"]) for lv in b.ladder]
    ma = {m["ch"]: m["mu"] + m["sd"] * m["to_u"] for m in a.fix["moves"]}
    mb = {m["ch"]: m["mu"] + m["sd"] * m["to_u"] for m in b.fix["moves"]}
    assert ma.keys() == mb.keys()
    assert all(abs(ma[k] - (-mb[k] if k == keys[1] else mb[k])) < 1e-6 for k in ma)
    print("ok  mirror x → −x: same drives, pairs and ladder; coupling and fix mirrored exactly")


if __name__ == "__main__":
    test_e8()
    test_position_and_zones()
    test_hinge()
    test_witnesses_recover_shape()
    test_pair_reading()
    test_mirror()
    test_content_blind_and_read_only()
    test_packets()
    print("all checks passed")
