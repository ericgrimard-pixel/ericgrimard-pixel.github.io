"""Thin ctypes binding to the Fortran core (core/libbbb.so).

Python arranges arrays and takes a few means; the model work (positions,
lattice, witnesses, pair reading, shadows, predictions) happens in Fortran.

A model is (W, b, pairs): W has rows [u (nc), u² (nc), uᵢ·uⱼ (one per pair)]
and one column per witness; pairs is a list of 0-based (i, j).
"""
from __future__ import annotations

import ctypes as ct
import pathlib

import numpy as np

_LIB_PATH = pathlib.Path(__file__).resolve().parent.parent / "core" / "libbbb.so"
_lib = ct.CDLL(str(_LIB_PATH))

_F = np.ctypeslib.ndpointer(dtype=np.float64, flags="F_CONTIGUOUS")
_I = np.ctypeslib.ndpointer(dtype=np.int32, flags="F_CONTIGUOUS")
_d, _i, _l = ct.c_double, ct.c_int, ct.c_int64
_pd, _pi, _pl = ct.POINTER(_d), ct.POINTER(_i), ct.POINTER(_l)

_P = [_i, _I, _I]                                   # np, pi, pj
_lib.bbb_hinge_position.argtypes = [_i, _i, _F, _F, _F, _F, _F, _F, _F, _I, _F]
_lib.bbb_hinge_position.restype = ct.c_int
_lib.bbb_zones.argtypes = [_i, _F, _F, _I]
_lib.bbb_fold_e8.argtypes = [_i, _i, _F, _I, _d, _F, _F, _pi]
_lib.bbb_fit_witnesses.argtypes = [_i, _i, *_P, _F, _F, _d, _i, _l, _F, _F, _pd, _pi]
_lib.bbb_fitted.argtypes = [_i, _i, *_P, _i, _F, _F, _F, _F]
_lib.bbb_discriminant.argtypes = [_i, _i, _F, _F, _F, _F, _I, _I, _F, _F]
_lib.bbb_shadows.argtypes = (
    [_i, *_P, _i, _F, _F, _F, _F, _F, _F, _F, _I]    # nc pairs ne w b u0 lo hi rlo rhi movable
    + [_i, _i, _i, _d, _d, _d, _d, _l]               # ns ng m eps kappa tol zeta seed
    + [_F, _F, _pd]                                  # drive agree spread0
    + [_F, _pd, _pd, _pd]                            # best_in score gain spread
    + [_F, _pd, _pd, _pd]                            # best_free score gain spread
    + [_pl]                                          # evaluated
)
_lib.bbb_predict.argtypes = [_i, *_P, _i, _F, _F, _F, _F]
for _fn in ("bbb_zones", "bbb_fold_e8", "bbb_fit_witnesses", "bbb_fitted",
            "bbb_discriminant", "bbb_shadows", "bbb_predict"):
    getattr(_lib, _fn).restype = None


def _f(a):
    return np.asfortranarray(a, dtype=np.float64)


def _int(a):
    return np.asfortranarray(a, dtype=np.int32)


def _pairs(pairs):
    """0-based pairs → (np, pi, pj) 1-based for Fortran (dummy length-1 arrays when empty)."""
    pairs = list(pairs or [])
    if not pairs:
        return 0, _int([1]), _int([1])
    a = np.array(pairs, dtype=np.int32) + 1
    return len(pairs), _int(a[:, 0]), _int(a[:, 1])


class HingeRefused(ValueError):
    """The C hinge refused the table (too small, empty, or not finite)."""


def position(X):
    """Through the C hinge: u [=(x−mean)/sd] and v [=2q−1], q the empirical percentile."""
    X = np.atleast_2d(np.asarray(X, dtype=np.float64))
    if X.ndim != 2 or X.size == 0:
        raise HingeRefused("empty table")
    X = _f(X)
    nt, nc = X.shape
    u, v = np.zeros((nt, nc), order="F"), np.zeros((nt, nc), order="F")
    mu, sd, umin, umax, scale = (np.zeros(nc) for _ in range(5))
    static = np.zeros(nc, dtype=np.int32)
    if _lib.bbb_hinge_position(nt, nc, X, u, v, mu, sd, umin, umax, static, scale) != 0:
        raise HingeRefused("refused at the hinge: needs ≥ 2 decisions, ≥ 1 channel, finite values")
    return dict(u=u, v=v, mu=mu, sd=sd, umin=umin, umax=umax, static=static.astype(bool),
                prescaled=scale > 1.0)


def zones(vrow, knives=(0.2, 0.4, 0.6, 0.8)):
    """1 Ω [q<k1] · 2 φ⁻ [k1≤q<k2] · 3 Σ [k2≤q<k3] · 4 φ⁺ [k3≤q<k4] · 5 A [q≥k4], q = (v+1)/2."""
    vrow = _f(vrow)
    knives = _f(knives)
    if knives.shape != (4,) or np.any(np.diff(knives) <= 0):
        raise ValueError("four ascending knives")
    zone = np.zeros(vrow.shape[0], dtype=np.int32)
    _lib.bbb_zones(vrow.shape[0], vrow, knives, zone)
    return zone


def fold_e8(Z, fold=None, scale=1.0):
    Z = _f(np.atleast_2d(Z))
    nt, nc = Z.shape
    fold = _int(np.arange(nc) % 8 + 1 if fold is None else fold)
    cells, dist = np.zeros((8, nt), order="F"), np.zeros(nt)
    ok = _i(0)
    _lib.bbb_fold_e8(nt, nc, Z, fold, scale, cells, dist, ct.byref(ok))
    if not ok.value:
        raise ValueError("fold map must assign every channel to an axis 1..8")
    return cells.T.copy(), dist


def fit_witnesses(U, y, pairs=None, lam=1.0, ne=16, seed=20261216):
    U, y = _f(U), _f(y)
    nt, nc = U.shape
    npr, pi, pj = _pairs(pairs)
    W, b = np.zeros((2 * nc + npr, ne), order="F"), np.zeros(ne)
    residue, ok = _d(0.0), _i(0)
    _lib.bbb_fit_witnesses(nt, nc, npr, pi, pj, U, y, lam, ne, seed, W, b,
                           ct.byref(residue), ct.byref(ok))
    if not ok.value:
        raise ArithmeticError("witness fit failed (system not positive definite)")
    return W, b, residue.value


def fitted(U, W, b, pairs=None):
    U, W, b = _f(U), _f(W), _f(b)
    nt, nc = U.shape
    npr, pi, pj = _pairs(pairs)
    yhat = np.zeros(nt)
    _lib.bbb_fitted(nt, nc, npr, pi, pj, W.shape[1], U, W, b, yhat)
    return yhat


def discriminant(U, V, r, split, readable, knives=(0.2, 0.4, 0.6, 0.8)):
    U, V, r = _f(U), _f(V), _f(r)
    nt, nc = U.shape
    zd, beta = np.zeros((nc, nc), order="F"), np.zeros((nc, nc), order="F")
    _lib.bbb_discriminant(nt, nc, U, V, r, _f(knives), _int(split), _int(readable), zd, beta)
    return zd, beta


def predict(W, b, uq, pairs=None):
    """What each witness predicts for configuration uq."""
    W, b, uq = _f(W), _f(b), _f(uq)
    npr, pi, pj = _pairs(pairs)
    p = np.zeros(W.shape[1])
    _lib.bbb_predict(uq.shape[0], npr, pi, pj, W.shape[1], W, b, uq, p)
    return p


def shadows(W, b, u0, lo, hi, rlo, rhi, movable, pairs=None, *, ns=512, ng=24, m=3,
            eps=0.5, kappa=1.0, tol=0.0, zeta=3.0, seed=20261216):
    W, b, u0 = _f(W), _f(b), _f(u0)
    nc, ne = u0.shape[0], W.shape[1]
    npr, pi, pj = _pairs(pairs)
    out = {k: np.zeros(nc) for k in ("drive", "agree", "best_in", "best_free")}
    s = {k: _d(0.0) for k in ("spread0", "score_in", "gain_in", "spread_in",
                              "score_free", "gain_free", "spread_free")}
    evaluated = _l(0)
    _lib.bbb_shadows(
        nc, npr, pi, pj, ne, W, b, u0, _f(lo), _f(hi), _f(rlo), _f(rhi), _int(movable),
        ns, ng, m, eps, kappa, tol, zeta, seed,
        out["drive"], out["agree"], ct.byref(s["spread0"]),
        out["best_in"], ct.byref(s["score_in"]), ct.byref(s["gain_in"]), ct.byref(s["spread_in"]),
        out["best_free"], ct.byref(s["score_free"]), ct.byref(s["gain_free"]), ct.byref(s["spread_free"]),
        ct.byref(evaluated),
    )
    out.update({k: v.value for k, v in s.items()})
    out["evaluated"] = evaluated.value
    return out
