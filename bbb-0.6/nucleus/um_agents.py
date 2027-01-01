"""
um_agents.py — Ring 4 of 5 — orchestration, and the two keepers over the core.
Nucleus v2, 11 Dec 2026 (Claude). Same skeleton as v1 (Esmeralda admits at the hinge, ESTHER verifies the
invariants, run() drives T0 -> T1); the content grows to the engine as it stands.

Mirror: HUB main 9d6989a (Hub v21.63), um/engine/engine.js rev. 23.17 + relatif 23.20. This ring reads any
HUB floor file (um/engine/data/lib-*.js) as the HUB does, prepares its lines (column floors as given; finance
lines derived exactly as engine.js derives them), and hands one flat struct to the C++ ring. It computes no
metaphor itself: every number comes from Ring 1 through Ring 2.

Canon 06: Esmeralda and ESTHER keep, and bring only what is possible, available and relevant.
Canon 04: a named bias is the reading; an unnamed hole is INCOMPLET — Esmeralda names every hole.

Usage:
    python3 um_agents.py                                  # self-test on a small synthetic floor
    python3 um_agents.py <lib-floor.js> [--t0 N] [--t1 N] [--html out.html] [--json out.json]
"""
import ctypes
import json
import math
import os
import re
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
L = ctypes.CDLL(os.path.join(HERE, "libum.so"))

c_d, c_i, c_p = ctypes.c_double, ctypes.c_int, ctypes.c_void_p
L.um_d4.restype = L.um_phi.restype = L.um_tau.restype = c_d
L.um_cycloid.restype = L.um_cyc.restype = c_d
L.um_cycloid.argtypes = [c_d] * 3
L.um_cyc.argtypes = [c_d]
L.um_zp.restype = c_d
L.um_zp.argtypes = [c_d] * 7
L.um_box.restype = c_i
L.um_box.argtypes = [c_d] * 3
L.um_hinge_why.restype = ctypes.c_char_p
L.um_hinge_state.argtypes = [c_i, c_i, c_p, c_p, c_p]
L.um_pos.argtypes = [c_d, c_d, c_d, c_d, c_p]
L.um_path.argtypes = [c_p, c_p, c_p, c_p, c_i, c_d, c_p]
L.um_short_ghost.argtypes = [c_p, c_p, c_i, c_d, c_p, c_p]
L.um_throw.argtypes = [c_i, c_i, c_i, c_p, c_p, c_p, c_p, c_p, c_p, c_p, c_i, c_i, c_i, c_p, c_p, c_p, c_p, c_p]

UM_NONE = -99
DER = {"fs0": -1, "fs1": -2, "fs2": -3, "fl0": -4, "fl1": -5, "fl2": -6, "km": -7}
DER_IDS = ["fs0", "fs1", "fs2", "fl0", "fl1", "fl2", "km"]
ZN = ["Ω", "φ⁻", "Σ", "φ⁺", "α"]
C3T = [-1.0, -0.4, 0.0, 0.4, 1.0]
ATTR = ["X", "Y", "Z", "Shape", "Stretch", "Colour", "Pitch (fore-aft)", "Spin", "Roll (centre-out)", "Saturation"]
FIN_LINES = ["ytd", "vol20", "tv20", "tv1", "ret1", "ret5", "mom20", "dd", "lprice", "lvol"]
FIN_ASSIGN = ["ytd", "vol20", "tv20", "dd", "mom20", "lvol", "ret1", "ret5", "lprice", "km"]
FIN_ASSIGN_TWO = ["lprice", "lvol", "tv1", "ytd", "ytd", "lvol", "ytd", "lprice", "tv1", "km"]
# The Class 2 family layers on at the opening (engine.js S.layers, rev. 23.12 + v21.44 layersOn).
LAYERS_ON = {"sec", "cty", "genre", "region", "conf", "assoc", "league", "div", "club", "nat", "pos", "mine"}


# ------------------------------------------------------------------ the struct of um.h, field for field
class UmIn(ctypes.Structure):
    _fields_ = [
        ("n1", c_i), ("f", c_i), ("t0", c_i), ("t1", c_i), ("nline", c_i),
        ("ln", c_p), ("assign", c_i * 10), ("mode_fourier", c_i), ("ghost", c_i), ("t1only_line", c_i),
        ("cut", (c_d * 6) * 10), ("cut_auto", c_i * 10), ("cut_line", c_i * 10), ("pol", c_i * 10), ("session", c_i),
        ("scope", c_p), ("nz0", c_p), ("trap", ((c_d * 2) * 3) * 2), ("trap_line", (c_i * 3) * 2),
        ("nc", c_i), ("c_off", c_p), ("c_mem", c_p), ("c_on", c_p), ("c_tk", c_p), ("c_agg", c_p), ("w", c_p),
        ("z0c2", c_i), ("z0c3", c_i), ("c3on", c_i * 5), ("store32", c_i), ("ystretch", c_d), ("space", c_i),
        ("exp_", c_d),
    ]


class UmOut(ctypes.Structure):
    _fields_ = [
        ("pres0", c_p), ("pres", c_p), ("trapz", c_p), ("v", c_p), ("zone", c_p), ("der", c_p), ("h3", c_p),
        ("vi", c_p), ("zz", c_p), ("cut", c_p), ("cv", c_p), ("cp", c_p), ("cw", c_p), ("cn", c_p),
        ("c3v", c_p), ("c3n", c_p), ("z0", c_p), ("z0n", c_p), ("c4v", c_p), ("c4n", c_p), ("c4ce", c_p),
        ("off1", c_p), ("off2", c_p), ("n_absent", c_i),
    ]


def ptr(a):
    return None if a is None else a.ctypes.data_as(c_p)


# ------------------------------------------------------------------ reading a HUB floor
def _match_close(s, o):
    d, i = 0, o
    while i < len(s):
        c = s[i]
        if c == '"':
            i += 1
            while s[i] != '"':
                i += 2 if s[i] == "\\" else 1
        elif c in "{[":
            d += 1
        elif c in "}]":
            d -= 1
            if d == 0:
                return i
        i += 1
    raise ValueError("unbalanced floor file")


def load_floor(path):
    """A HUB floor file pushes one JSON system into window.LIB; read it as data, never run it."""
    s = open(path, encoding="utf-8").read()
    m = re.search(r"\.push\(\s*\{", s)
    if not m:
        raise ValueError("no LIB.push in " + path)
    o = m.end() - 1
    return json.loads(s[o:_match_close(s, o) + 1])


class Floor:
    """One floor ready for the core: lines (nline × n1 × f), weights, cards, defaults as engine.js sets them."""

    def __init__(self, sysd):
        self.sys = sysd
        self.id = sysd.get("id")
        self.kind = sysd.get("kind") or "finance"
        D = self.D = sysd["data"]
        self.dates = D["dates"]
        self.f = len(self.dates)
        self.t = D["t"]
        self.n1 = len(self.t)
        self.two = self.f == 2
        self.names = [str(t.get("s", i)) for i, t in enumerate(self.t)]
        if self.kind == "cols":
            self._cols()
        elif self.kind == "finance":
            self._finance()
        else:
            raise ValueError("[INCOMPLET] floor kind '%s' is read by the HUB (hkFill/hkCards); not yet in the nucleus" % self.kind)
        self.line_index = {k: n for n, k in enumerate(self.lines)}

    # column floors (rev. 23.15): each object carries its columns, one array per take  [engine.js: gcFill, gcCards]
    def _cols(self):
        D, n1, f = self.D, self.n1, self.f
        self.lines = [l["id"] for l in D["lines"]]
        self.labels = {l["id"]: l.get("label", l["id"]) for l in D["lines"]}
        col = {c: k for k, c in enumerate(D["cols"])}
        self.ln = np.full((len(self.lines), n1 * f), np.nan)
        for i, t in enumerate(self.t):
            for d in range(f):
                st = t["st"][min(d, len(t["st"]) - 1)]
                if not st:
                    continue
                for li, lid in enumerate(self.lines):
                    k = col.get(lid)
                    if k is not None and k < len(st) and st[k] is not None:
                        self.ln[li, i * f + d] = st[k]
        self.w = None                                         # members all weigh the same
        mem = [[] for _ in D["c2"]]
        for i, t in enumerate(self.t):
            for ci in t.get("c2", []):
                mem[ci].append(i)
        on = LAYERS_ON | set(D.get("layersOn") or [])
        self.cards = [{"ty": c["ty"], "name": c["name"], "members": mem[ci], "on": c["ty"] in on, "agg": c.get("agg")}
                      for ci, c in enumerate(D["c2"])]
        self.assign = list(D["assign"])
        self.mode = "free" if self.two else "fourier"
        self.ghost = not self.two
        self.t1only = None
        self.ystretch = float(D.get("yStretch") or 1) if (D.get("yStretch") or 0) > 0 else 1.0

    # finance floors: closes and volumes -> the ten lines  [engine.js: the LN fill]
    def _finance(self):
        n1, f = self.n1, self.f
        self.lines = list(FIN_LINES)
        self.labels = {k: k for k in self.lines}
        LN = {k: np.full(n1 * f, np.nan) for k in self.lines}
        for i, t in enumerate(self.t):
            o, n = t["o"], len(t["c"])
            c = lambda d: t["c"][d - o]
            v = lambda d: t["v"][d - o]
            hi = -math.inf
            for d in range(o, o + n):
                j = i * f + d
                cd = c(d)
                hi = max(hi, cd)
                LN["ytd"][j] = cd / c(o) - 1
                LN["ret1"][j] = cd / c(d - 1) - 1 if d > o else 0
                LN["ret5"][j] = cd / c(max(o, d - 5)) - 1
                LN["mom20"][j] = cd / c(max(o, d - 20)) - 1
                LN["dd"][j] = cd / hi - 1
                LN["lprice"][j] = math.log10(cd)
                LN["lvol"][j] = math.log10(max(1, v(d)))
                LN["tv1"][j] = math.log10(max(1, cd * v(d)))
                s = 0.0
                k = 0
                for e in range(max(o, d - 19), d + 1):
                    s += c(e) * v(e)
                    k += 1
                LN["tv20"][j] = math.log10(max(1, s / k))
                rs = [math.log(c(e) / c(e - 1)) for e in range(max(o + 1, d - 19), d + 1)]
                if len(rs) >= 2:
                    m = 0.0
                    for r in rs:
                        m += r
                    m /= len(rs)
                    vv = 0.0
                    for r in rs:
                        vv += (r - m) * (r - m)
                    vv /= len(rs) - 1
                    LN["vol20"][j] = math.sqrt(vv * 252)
        self.ln = np.vstack([LN[k] for k in self.lines])
        wl = LN["tv1" if self.two else "tv20"]                 # weight of a member: traded value
        self.w = np.where(np.isfinite(wl), np.power(10.0, wl), 0.0)
        self.cards = []
        for ty in ("sec", "cty", "ind"):
            g = {}
            for i, t in enumerate(self.t):
                g.setdefault(t.get(ty), []).append(i)
            for nm in sorted(g, key=lambda k: (-len(g[k]), str(k))):
                self.cards.append({"ty": ty, "name": nm, "members": g[nm], "on": ty in LAYERS_ON, "agg": None})
        self.assign = list(FIN_ASSIGN_TWO if self.two else FIN_ASSIGN)
        self.mode = "free" if self.two else "fourier"
        self.ghost = not self.two
        self.t1only = "ytd" if self.two else None
        self.ystretch = 1.0

    def code(self, lid):
        if lid in DER:
            return DER[lid]
        return self.line_index[lid]


# ------------------------------------------------------------------ the run
class Result:
    pass


def run(fl, t0=None, t1=None, assign=None, mode=None, ghost=None, pol=None, cuts=None, session=False,
        traps=None, cards=None, space=True, store32=True, z0c2=True, z0c3=True):
    """One rebuild of the system, in the engine's order, through the C++ ring. Returns numpy views."""
    n1, f, nf = fl.n1, fl.f, fl.n1 * fl.f
    I = UmIn()
    I.n1, I.f, I.nline = n1, f, len(fl.lines)
    I.t0 = 0 if t0 is None else t0
    I.t1 = f - 1 if t1 is None else t1
    lnc = np.ascontiguousarray(fl.ln, dtype=np.float64)
    I.ln = ptr(lnc)
    asg = assign or fl.assign
    for k in range(10):
        I.assign[k] = fl.code(asg[k])
    md = mode or fl.mode
    I.mode_fourier = 1 if md == "fourier" else 0
    I.ghost = int(fl.ghost if ghost is None else ghost)
    I.t1only_line = fl.line_index[fl.t1only] if fl.t1only else UM_NONE
    for k in range(10):
        I.cut_auto[k] = 1
        I.cut_line[k] = UM_NONE
        I.pol[k] = -1 if (pol and pol[k] == -1) else 1
        if cuts is not None and cuts[k] is not None:
            for q in range(6):
                I.cut[k][q] = cuts[k][q]
            I.cut_auto[k] = 0
            eff_k = (DER_IDS[k - 3] if 3 <= k <= 8 else "km") if (md == "fourier" and k >= 3) else asg[k]
            I.cut_line[k] = fl.code(eff_k)
    I.session = 1 if session else 0
    for t in range(2):
        for k in range(3):
            I.trap_line[t][k] = UM_NONE
    if traps:                                   # {1: [(lo,hi)|None]*3, 3: [...]} on the raw lines of X, Y, Z
        for z, t in ((1, 0), (3, 1)):
            for k in range(3):
                b = traps.get(z, [None] * 3)[k] if traps.get(z) else None
                if b is not None:
                    I.trap[t][k][0], I.trap[t][k][1] = b
                    I.trap_line[t][k] = fl.code(asg[k])
    cl = cards if cards is not None else fl.cards
    nc = len(cl)
    off = np.zeros(nc + 1, dtype=np.int32)
    for c, cd in enumerate(cl):
        off[c + 1] = off[c] + len(cd["members"])
    mem = np.array([i for cd in cl for i in cd["members"]] or [0], dtype=np.int32)
    con = np.array([1 if cd.get("on") else 0 for cd in cl] or [0], dtype=np.uint8)
    agg = None
    if any(cd.get("agg") for cd in cl):
        agg = np.full((max(nc, 1), 2, len(fl.lines)), np.nan)
        for c, cd in enumerate(cl):
            a = cd.get("agg") or {}
            for d, key in ((0, "t0"), (1, "t1")):
                for lid, val in (a.get(key) or {}).items():
                    if lid in fl.line_index and val is not None:
                        agg[c, d, fl.line_index[lid]] = val
    I.nc = nc
    I.c_off, I.c_mem, I.c_on = ptr(off), ptr(mem), ptr(con)
    I.c_tk = None
    I.c_agg = ptr(agg)
    w = None if fl.w is None else np.ascontiguousarray(fl.w, dtype=np.float64)
    I.w = ptr(w)
    I.scope = I.nz0 = None
    I.z0c2, I.z0c3 = int(z0c2), int(z0c3)
    for z in range(5):
        I.c3on[z] = 1
    I.store32 = int(store32)
    I.ystretch = fl.ystretch
    I.space = int(space)
    I.exp_ = 1.0

    R = Result()
    R.floor, R.n1, R.f, R.nc, R.t0, R.t1 = fl, n1, f, nc, I.t0, I.t1
    R.pres0 = np.zeros(nf, np.uint8)
    R.pres = np.zeros(nf, np.uint8)
    R.trapz = np.zeros(nf, np.int8)
    R.v = np.zeros((nf, 10))
    R.zone = np.zeros((nf, 10), np.int32)
    R.der = np.zeros((7, nf))
    R.h3 = np.zeros((nf, 3))
    R.vi = np.zeros(nf)
    R.zz = np.zeros(f)
    R.cut = np.zeros((10, 6))
    R.cv = np.zeros((max(nc * f, 1), 10))
    R.cp = np.zeros(max(nc * f, 1), np.uint8)
    R.cw = np.zeros(max(nc * f, 1))
    R.cn = np.zeros(max(nc * f, 1), np.int32)
    R.c3v = np.zeros((5, 2, 10))
    R.c3n = np.zeros((5, 2), np.int32)
    R.z0 = np.zeros((2, 3))
    R.z0n = np.zeros(2, np.int32)
    R.c4v = np.zeros((2, 10))
    R.c4n = np.zeros(2, np.int32)
    R.c4ce = np.zeros(2)
    R.off1 = np.zeros((n1, 2, 3))
    R.off2 = np.zeros((max(nc, 1), 2, 3))
    O = UmOut()
    for name in ("pres0", "pres", "trapz", "v", "zone", "der", "h3", "vi", "zz", "cut", "cv", "cp", "cw", "cn",
                 "c3v", "c3n", "z0", "z0n", "c4v", "c4n", "c4ce", "off1", "off2"):
        setattr(O, name, ptr(getattr(R, name)))
    rc = L.um_system_run(ctypes.byref(I), ctypes.byref(O))
    if rc != 0:
        raise ValueError("hinge: " + L.um_hinge_why(rc).decode())
    R.n_absent = O.n_absent
    R.trap_on = {z for z in (1, 3) if traps and traps.get(z) and all(b is not None for b in traps[z])}
    R.eff = [(DER_IDS[k - 3] if 3 <= k <= 8 else "km") if (md == "fourier" and k >= 3) else asg[k] for k in range(10)]
    R.mode = md
    R.cards = cl
    R._keep = (lnc, off, mem, con, agg, w)       # the memory the core read stays alive with the result
    return R


# ------------------------------------------------------------------ the agents
class Agent:
    def __init__(self, name, role):
        self.name, self.role, self.log = name, role, []


class Esmeralda(Agent):
    """Steward of the hinge (day): admits a floor and names every hole before anything is read."""

    def admit(self, fl, t0, t1):
        rep = {"floor": fl.id, "objects": fl.n1, "takes": fl.f, "T0": fl.dates[t0], "T1": fl.dates[t1], "incomplet": []}
        ok = np.isfinite(fl.ln).any()
        inf = np.isinf(fl.ln).any()
        if inf:
            ok = False
            rep["refused"] = "an infinite value in the raw lines"
        ax = [fl.ln[fl.line_index[a]] if a in fl.line_index else None for a in fl.assign[:3]]
        if all(a is not None for a in ax):
            for d, nm in ((t0, "T0"), (t1, "T1")):
                miss = [fl.names[i] for i in range(fl.n1) if not all(np.isfinite(a[i * fl.f + d]) for a in ax)]
                if miss:
                    rep["incomplet"].append({"take": nm, "absent_on_axes": len(miss), "first": miss[:8]})
        rep["absent_values"] = int(np.isnan(fl.ln).sum())
        self.log.append(("admit", bool(ok)))
        rep["ok"] = bool(ok)
        return rep


class Esther(Agent):
    """Verifier of the invariants (night): every rule the geometry promises, checked on the result."""

    def verify(self, R):
        tau = L.um_tau()
        chk = []
        P0 = R.pres0.astype(bool)
        chk.append(("attributes inside [−1, 1]", bool((np.abs(R.v) <= 1 + 1e-12).all())))
        chk.append(("absent takes read 0", bool((R.v[~P0] == 0).all())))
        chk.append(("zones 0..4", bool(((R.zone >= 0) & (R.zone <= 4)).all())))
        k = np.isfinite(R.zz)
        chk.append(("Z-ZERO inside [0, 2τ]", bool(((R.zz[k] >= 0) & (R.zz[k] <= 2 * tau + 1e-12)).all())))
        # v2.1 (YB1 stress test V13, 11 Dec 2026): the check above passes vacuously on NaN. A take whose Z-ZERO is NaN is an
        # empty take (a column absent for every object empties the whole take); ESTHER now names it instead of passing it.
        fl, empty = R.floor, []
        for d in sorted({R.t0, R.t1}):
            if np.isfinite(R.zz[d]):
                continue
            miss = []
            if getattr(fl, "ln", None) is not None:
                idx = sorted({fl.line_index.get(a, -1) if isinstance(a, str) else int(a) for a in fl.assign if a is not None})
                miss = [fl.lines[li] for li in idx if 0 <= li < len(fl.lines) and np.isnan(fl.ln[li, d::fl.f]).all()]
            empty.append("take %d (%s) empty: column %s missing" % (d, fl.dates[d], ", ".join(miss) or "[INCOMPLET : unnamed]"))
        chk.append(("T0 and T1 each have a Z-ZERO" + (" — " + "; ".join(empty) if empty else ""), not empty))
        vi = R.vi[P0]
        chk.append(("vertical collapse inside [0, 2τ]", bool(((vi >= 0) & (vi <= 2 * tau + 1e-12)).all())))
        h = R.h3[P0]
        chk.append(("vertical = mean of the three horizontal triads", bool(np.allclose(h.mean(axis=1), vi, rtol=0, atol=1e-12))))
        cuts_ok = all(np.all(np.diff(R.cut[a]) > 0) for a in range(10))
        chk.append(("knives strictly increasing", bool(cuts_ok)))
        # Class 2 inside its members' hull, attribute by attribute (a weighted mean cannot leave it)
        hull = True
        for c, cd in enumerate(R.cards):
            for d in range(R.f):
                q = c * R.f + d
                if not R.cp[q] or cd.get("agg"):
                    continue
                js = [i * R.f + d for i in cd["members"] if R.pres0[i * R.f + d]]
                if not js:
                    continue
                lo, hi = R.v[js].min(axis=0), R.v[js].max(axis=0)
                if not ((R.cv[q] >= lo - 1e-6) & (R.cv[q] <= hi + 1e-6)).all():
                    hull = False
        chk.append(("each Class 2 inside its members' hull", hull))
        for ti, d in enumerate((R.t0, R.t1)):
            js = np.arange(R.n1) * R.f + d
            caught = int((R.trapz[js] >= 0).sum())
            held = sum(1 for j in js if R.pres[j] and not (L.um_box(R.v[j, 0], R.v[j, 1], R.v[j, 2]) in R.trap_on))
            chk.append(("Class 3 hold the population at %s" % ("T0" if ti == 0 else "T1"),
                        int(R.c3n[:, ti].sum()) == held + caught))
        chk.append(("Z0 inside the chamber", bool((np.abs(R.z0) <= 1 + 1e-12).all())))
        chk.append(("residual-incoherence measure (Canon 07)", "INCOMPLET — no measure fixed yet"))
        self.log.append(("verify", all(c[1] is True for c in chk if isinstance(c[1], bool))))
        return chk


# ------------------------------------------------------------------ the throw (finance, ghost mode)
def throw(R, d, h, eq=False):
    n1, f, nc = R.n1, R.f, R.nc
    off = [0]
    cid = []
    tys = [cd["ty"] for cd in R.cards]
    for i in range(n1):
        for ty in ("sec", "cty", "ind"):
            if not any(cd["ty"] == ty and cd.get("on") for cd in R.cards):
                continue
            for c, cd in enumerate(R.cards):
                if tys[c] == ty and i in cd["members"]:
                    cid.append(c)
                    break
        off.append(len(cid))
    off = np.array(off, np.int32)
    cid = np.array(cid or [0], np.int32)
    pres = R.pres.astype(np.int8)
    cp = R.cp.astype(np.int8)
    out_i = ctypes.c_int()
    sk, beat, err, err0 = c_d(), c_d(), c_d(), c_d()
    L.um_throw(n1, f, nc, ptr(R.v), ptr(pres), ptr(off), ptr(cid), ptr(R.cv), ptr(cp), ptr(R.cw), d, h, int(eq),
               ctypes.byref(out_i), ctypes.byref(sk), ctypes.byref(beat), ctypes.byref(err), ctypes.byref(err0))
    return {"n": out_i.value, "med": sk.value, "beat": beat.value, "err": err.value, "err0": err0.value}


# ------------------------------------------------------------------ the surface's data (drawing only above this)
def _ghost_frames(path, n, glen=1.0):
    """v22.21 (Éric, voice, 31 Dec 2026: « the ghosts are unable to keep track of the changes of shapes or colors or angles »).
    The short ghosts sit on the object's own eased path (the core's um_path, each axis by its own sign), not on a straight line,
    and each keeps its own moment u, so the surface draws it with the shape, colour and angle the object had there.
    Same spacing as um_short_ghost: ghost k (1..n) is glen*k/n of the way back from the arrival.
    Proposed (Éric, voice, 31 Dec 2026, 17:13, « a complete lecture »): glen = 1 and five ghosts, as on the Hub — the ghosts cover the
    whole run at equal steps of time and the last one is the starting object (moment 0, place and attributes)."""
    P = np.asarray(path, float)
    m = len(P) - 1
    us, gs = [], []
    for k in range(1, n + 1):
        u = 1.0 - glen * k / n
        x = u * m
        i = min(m - 1, int(math.floor(x)))
        f = x - i
        gs.append(P[i] + (P[i + 1] - P[i]) * f)
        us.append(u)
    return np.array(gs).reshape(-1, 3), us


def surface_data(R, ns=32):
    """Everything the HTML ring draws, already computed: sampled F-curves, ghosts, zones per attribute."""
    fl, f = R.floor, R.f
    z0a, z0b = np.ascontiguousarray(R.z0[0]), np.ascontiguousarray(R.z0[1])
    ys = fl.ystretch
    pts = np.zeros((ns, 3))
    g = np.zeros((8, 3))
    ng = ctypes.c_int()

    def obj(va, vb, za, zb, o0, o1, name, kind, extra=None):
        L.um_path(ptr(np.ascontiguousarray(va[:3])), ptr(np.ascontiguousarray(vb[:3])), ptr(z0a), ptr(z0b), ns, ys, ptr(pts))
        u = np.linspace(0, 1, ns)[:, None]
        path = pts + o0[None, :] * (1 - u) + o1[None, :] * u
        L.um_short_ghost(ptr(np.ascontiguousarray(path[0])), ptr(np.ascontiguousarray(path[-1])), 8, 0.35, ptr(g), ctypes.byref(ng))
        gp, gu = _ghost_frames(path, 5 if ng.value else 0)  # the core still says whether it moved (ng = 0 when it did not); five ghosts over the whole run (31 Dec 2026, 17:13)
        o = {"n": name, "k": kind, "p": np.round(path, 4).tolist(), "za": za, "zb": zb,
             "g": np.round(gp, 4).tolist(), "gu": [round(u, 6) for u in gu]}
        if extra:
            o.update(extra)
        return o

    objs = []
    for i in range(R.n1):
        ja, jb = i * f + R.t0, i * f + R.t1
        if not (R.pres[ja] and R.pres[jb]):
            continue
        objs.append(obj(R.v[ja], R.v[jb], R.zone[ja].tolist(), R.zone[jb].tolist(), R.off1[i, 0], R.off1[i, 1],
                        fl.names[i], 1))
    for c, cd in enumerate(R.cards):
        qa, qb = c * f + R.t0, c * f + R.t1
        if not (R.cp[qa] and R.cp[qb]):
            continue
        za = [L_zone(x) for x in R.cv[qa]]
        zb = [L_zone(x) for x in R.cv[qb]]
        objs.append(obj(R.cv[qa], R.cv[qb], za, zb, R.off2[c, 0], R.off2[c, 1], str(cd["name"]), 2,
                        {"ty": cd["ty"], "m": len(cd["members"])}))
    p = np.zeros(3)
    c3 = []
    for z in range(5):
        L.um_pos(C3T[z], C3T[z], C3T[z], 1.0, ptr(p))
        c3.append({"z": z, "n": ZN[z] if z in (0, 2, 4) else ("λ⁻" if z == 1 else "λ⁺"), "p": np.round(p, 4).tolist(),
                   "a": int(R.c3n[z, 0]), "b": int(R.c3n[z, 1])})
    thread = []
    for s in range(ns):
        u = s / (ns - 1)
        q = z0a + (z0b - z0a) * u
        L.um_pos(q[0], q[1], q[2], 1.0, ptr(p))
        thread.append(np.round(p, 4).tolist())
    return {"floor": fl.id, "name": fl.sys.get("name", fl.id), "T0": fl.dates[R.t0], "T1": fl.dates[R.t1],
            "attr": ATTR, "eff": R.eff, "objs": objs, "c3": c3, "z0": thread,
            "ease": [[round(1 - L.um_cyc(1 - s / (ns - 1)), 6) for s in range(ns)],  # rise: starts fast (Éric, 31 Dec 2026)
                     [round(L.um_cyc(s / (ns - 1)), 6) for s in range(ns)]],  # fall: starts slowly
            "zz": [none(R.zz[R.t0]), none(R.zz[R.t1])], "c4": [R.c4v[0].round(6).tolist(), R.c4v[1].round(6).tolist()],
            "mirror": "HUB main 9d6989a · v21.63 · engine.js rev. 23.17 + relatif 23.20 · Nucleus v2"}


def L_zone(x):
    return 0 if x < -.6 else 1 if x < -.2 else 2 if x < .2 else 3 if x < .6 else 4


def none(x):
    return None if not np.isfinite(x) else float(x)


def write_surface(R, html_path, ns=32):
    tpl = open(os.path.join(HERE, "um_surface.html"), encoding="utf-8").read()
    data = json.dumps(surface_data(R, ns), ensure_ascii=False, separators=(",", ":"))
    out = tpl.replace('<script id="d" type="application/json">null</script>',
                      '<script id="d" type="application/json">' + data.replace("</", "<\\/") + "</script>")
    open(html_path, "w", encoding="utf-8").write(out)


# ------------------------------------------------------------------ the one-take check kept from v1
def state(table):
    a = np.asfortranarray(np.asarray(table, dtype=np.float64))
    n, m = a.shape
    zz = c_d()
    z = np.zeros((m, n), np.int32)
    rc = L.um_hinge_state(n, m, a.ctypes.data_as(c_p), ctypes.byref(zz), z.ctypes.data_as(c_p))
    if rc != 0:
        raise ValueError("hinge: " + L.um_hinge_why(rc).decode())
    return zz.value, z.T


def synthetic(n=40, seed=7):
    """A small column floor built in memory (three analyses, one Class 2 family), for the self-test."""
    rng = np.random.default_rng(seed)
    t0 = rng.normal(size=(n, 3))
    t1 = t0 + rng.normal(0, .3, (n, 3))
    grp = rng.integers(0, 4, n)
    sysd = {"id": "synthetic", "kind": "cols", "name": "Synthetic · 40 objects",
            "data": {"dates": ["T0", "T1"], "two": True, "cols": ["a", "b", "c"],
                     "lines": [{"id": "a"}, {"id": "b"}, {"id": "c"}],
                     "assign": ["a", "b", "c", "a", "b", "c", "a", "b", "c", "km"],
                     "ctype": {"grp": {"label": "Group"}}, "layersOn": ["grp"],
                     "c2": [{"ty": "grp", "name": "G%d" % g} for g in range(4)],
                     "t": [{"s": "o%02d" % i, "st": [t0[i].tolist(), t1[i].tolist()], "c2": [int(grp[i])]} for i in range(n)]}}
    return Floor(sysd)


def main(argv):
    args = argv[1:]
    opt = {}
    while args and args[-1:] and len(args) >= 2 and args[-2].startswith("--"):
        opt[args[-2][2:]] = args[-1]
        args = args[:-2]
    fl = Floor(load_floor(args[0])) if args else synthetic()
    t0 = int(opt.get("t0", 0))
    t1 = int(opt.get("t1", fl.f - 1))
    esm, est = Esmeralda("Esmeralda", "steward"), Esther("ESTHER", "verifier")
    rep = esm.admit(fl, t0, t1)
    if not rep["ok"]:
        raise SystemExit("Esmeralda refused: " + rep.get("refused", "no data"))
    R = run(fl, t0, t1)
    chk = est.verify(R)
    out = {"D4": L.um_d4(), "tau": L.um_tau(), "floor": fl.id, "T0": fl.dates[t0], "T1": fl.dates[t1],
           "Z-ZERO": [none(R.zz[t0]), none(R.zz[t1])], "Z0": R.z0.round(6).tolist(),
           "class3_held": R.c3n.tolist(), "admit": rep, "esther": chk,
           "path": [L.um_cycloid(none(R.zz[t0]) or 0, none(R.zz[t1]) or 0, s / 5) for s in range(6)]}
    print(json.dumps(out, ensure_ascii=False, indent=1, default=str))
    if "html" in opt:
        write_surface(R, opt["html"])
    if "json" in opt:
        json.dump(surface_data(R), open(opt["json"], "w"), ensure_ascii=False)
    zz, zones = state(np.random.default_rng(7).normal(size=(40, 3)))
    print("v1 entry um_hinge_state, one take, 3 columns: Z-ZERO", round(zz, 6), "first row zones", [ZN[z] for z in zones[0]])
    try:
        state([[1, 2], [float("inf"), 3]])
    except ValueError as e:
        print("hinge test:", e)


if __name__ == "__main__":
    main(sys.argv)
