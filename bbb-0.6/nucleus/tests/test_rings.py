"""
tests/test_rings.py — Nucleus v2, ring by ring: the hinge's refusals, and YB1's stress test of v1 (11 Dec 2026,
1D-OEfPJ…) replayed on v2. Each line says what held, what broke, what was refined.
Usage: python3 tests/test_rings.py [<lib-sante-pays.js>]
"""
import ctypes
import json
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
import um_agents as U  # noqa: E402

L = U.L
L.um_system_zzero.restype = ctypes.c_double
L.um_system_zzero.argtypes = [ctypes.c_int, ctypes.c_int, ctypes.c_void_p, ctypes.c_void_p]
TAU = L.um_tau()
R = []


def rec(test, ok, detail=""):
    R.append({"test": test, "ok": bool(ok), "detail": str(detail)})
    print(("PASS " if ok else "FAIL ") + test + ("  " + str(detail) if detail != "" else ""))


def v1(rows):
    a = np.ascontiguousarray(np.asarray(rows, dtype=np.float64))
    n, m = a.shape
    z = np.zeros(n * m, np.int32)
    return L.um_system_zzero(n, m, a.ctypes.data_as(ctypes.c_void_p), z.ctypes.data_as(ctypes.c_void_p)), z.reshape(n, m)


def floor(cols, t0, t1, groups=None):
    n = len(t0)
    return U.Floor({"id": "t", "kind": "cols", "data": {"dates": ["T0", "T1"], "cols": cols, "lines": [{"id": c} for c in cols],
                    "assign": [cols[k % len(cols)] for k in range(9)] + ["km"], "ctype": {"g": {"label": "g"}}, "layersOn": ["g"],
                    "c2": [{"ty": "g", "name": "G%d" % k} for k in range(4)],
                    "t": [{"s": "o%d" % i, "st": [list(t0[i]), list(t1[i])], "c2": [int(groups[i]) if groups is not None else i % 4]}
                          for i in range(n)]}})


def refused(fn):
    try:
        fn()
        return None
    except ValueError as e:
        return str(e)


rng = np.random.default_rng(20261211)
base = rng.normal(size=(60, 3))
nxt = base + rng.normal(0, .3, (60, 3))

# ---------------------------------------------------------------- Ring 2: the hinge
hole = base.copy()
hole[3, 1] = np.nan
Rh = U.run(floor(["a", "b", "c"], hole, nxt))
rec("hinge: NaN admitted as absent, named, run goes on (the object is absent at that take only)",
    Rh.n_absent == 1 and Rh.pres0[3 * 2] == 0 and Rh.pres0[3 * 2 + 1] == 1)
rec("hinge: +Inf refused", "infinite" in (refused(lambda: U.run(floor(["a", "b", "c"], np.where(np.arange(60)[:, None] == 3, np.inf, base), nxt))) or ""))
rec("hinge: T1 outside the takes refused", "T0 / T1" in (refused(lambda: U.run(floor(["a", "b", "c"], base, nxt), t1=5)) or ""))
rec("hinge: λ band with lo > hi refused", "λ band" in (refused(lambda: U.run(floor(["a", "b", "c"], base, nxt), traps={1: [(1, 0), (0, 1), (0, 1)]})) or ""))
rec("hinge: a Class 2 member outside the population refused",
    "Class 2" in (refused(lambda: U.run(floor(["a", "b", "c"], base, nxt), cards=[{"ty": "g", "name": "x", "members": [999], "on": 1}])) or ""))
rec("hinge: knives out of order refused in a session",
    "knives" in (refused(lambda: U.run(floor(["a", "b", "c"], base, nxt), session=True, cuts=[[0, 1, 1, 2, 3, 4]] * 10)) or ""))
big = base.copy()
big[:, 0] = np.where(np.arange(60) % 2, 1.7e308, -1.7e308) * rng.random(60)
rec("hinge: a line whose span overflows a double refused (YB1 T33)",
    "span" in (refused(lambda: U.run(floor(["a", "b", "c"], big, nxt))) or ""))

# ---------------------------------------------------------------- YB1's stress test of v1, replayed
z, zz = v1(np.zeros((5, 0)).reshape(5, 0) if False else [[1.0, 2.0]])
rec("T34 v1 entry, n < 2: no abort, NaN returned", math.isnan(z))
try:
    zz5 = L.um_system_zzero(5, 0, None, None)
    rec("T34 v1 entry, 5 × 0 table: no abort, NaN returned", math.isnan(zz5))
except Exception as e:  # noqa: BLE001
    rec("T34 v1 entry, 5 × 0 table: no abort", False, e)
col = [[0.0, rng.random()] for _ in range(21)]
lone = [v1(col + [[x, .5]])[0] for x in (1e-20, 1e-15, 1e-12, 1e-9, 1e-6, 1e-3, 1.0)]
step = max(abs(lone[k + 1] - lone[k]) for k in range(len(lone) - 1))
rec("T32b no discontinuity: one lone value moves Z-ZERO by at most one object's share, 2τ / (m·n)",
    step <= 2 * TAU / (2 * 22) + 1e-12 and abs(lone[-1] - lone[0]) <= 2 * TAU / (2 * 22) + 1e-12,
    "lone value 1e-20 … 1: " + ", ".join("%.4f" % x for x in lone) + "; share = %.4f" % (2 * TAU / 44))
sym = rng.normal(size=(200, 3))
o = sym.copy()
o[0, 0] = 1e6
rec("T35 one outlier moves Z-ZERO by less than 1 %", abs(v1(o)[0] - v1(sym)[0]) / v1(sym)[0] < .01,
    "%.6f -> %.6f" % (v1(sym)[0], v1(o)[0]))
zs = [v1(np.random.default_rng(k).normal(size=(n, 3)))[0] for k, n in enumerate((10, 100, 1000, 10000, 100000))]
rec("T36 Z-ZERO does not drift with n (N(0,1), n = 10 … 100 000)", max(zs) - min(zs) < .02 * TAU,
    ", ".join("%.4f" % x for x in zs) + "  (τ = %.4f)" % TAU)
sp = np.random.default_rng(3).standard_t(3, size=(2511, 1))
_, zone = v1(np.hstack([sp, sp ** 2]))
occ = np.bincount(zone[:, 0], minlength=6)[1:] / 2511
rec("T43 zone occupancy is 20 % each on a fat-tailed column (Student t3, n = 2511)", np.all(np.abs(occ - .2) < .002),
    "[" + ", ".join("%.3f" % x for x in occ) + "]")
rec("T38 the cycloid stays in its ends when s leaves [0, 1]", L.um_cycloid(0, 1, 2.0) == 1.0 and L.um_cycloid(0, 1, -1.0) == 0.0)
Rr = U.run(floor(["a", "b", "c"], base, nxt))
rec("T39 τ is in the collapse: Z-ZERO inside [0, 2τ] and equal to τ(1 + mean of the nine)",
    np.allclose(Rr.zz, [TAU * (1 + Rr.v[np.arange(60) * 2 + d, :9].mean()) for d in (0, 1)], rtol=0, atol=1e-12))
perm = rng.permutation(60)
Rp = U.run(floor(["a", "b", "c"], base[perm], nxt[perm], groups=(np.arange(60) % 4)[perm]))
rec("T37 invariance to the order of the rows", abs(Rp.zz[0] - Rr.zz[0]) < 1e-12 and abs(Rp.zz[1] - Rr.zz[1]) < 1e-12)
Rs = U.run(floor(["a", "b", "c"], base * [1e6, 1, 1e-6], nxt * [1e6, 1, 1e-6]))
rec("T32 positive rescaling of a line leaves the reading unchanged (up to rounding)", np.max(np.abs(Rs.zz - Rr.zz)) < 1e-12)

# ---------------------------------------------------------------- the real floor
lib = sys.argv[1] if len(sys.argv) > 1 else None
if lib:
    fl = U.Floor(U.load_floor(lib))
    Rf = U.run(fl)
    chk = U.Esther("ESTHER", "verifier").verify(Rf)
    rec("ESTHER on %s: every invariant holds" % fl.id, all(c[1] is True for c in chk if isinstance(c[1], bool)),
        "; ".join(c[0] for c in chk if c[1] is False))
    rep = U.Esmeralda("Esmeralda", "steward").admit(fl, 0, fl.f - 1)
    rec("Esmeralda on %s: holes named" % fl.id, rep["ok"], "%d absent values named" % rep["absent_values"])

print(sum(r["ok"] for r in R), "/", len(R))
json.dump(R, open(os.path.join(HERE, "rings_results.json"), "w"), ensure_ascii=False, indent=1)
