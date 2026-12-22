"""From observation to popper.

past     — the decisions already read (positions, zones, the E8 walk)
present  — the last reading: where the agent stands now
drives   — the channels that carry the outcome; every diagnosis is read
           against them
pairs    — what changes a drive's effect, read by discrimination
shadows  — the cohort and the legion: many nudged copies of the present,
           judged by the witnesses

Out come at most two things:
  FIX   moves inside the client's boundaries, gated by residue (Canon 07)
  FLAG  the diagnosis box, for the human, conditioned by the main drives:
        what each drive is doing, what modulates it, which fence it
        presses, what never moves (INCOMPLETE, Canon 04), and the motion
        that touches no drive at all

bbb-0.6 additions:
  - min_n_stratum (default 20) + L2-settings-first hierarchical stratification
    (Level_A octant-stratified -> Level_B Class 2 L2-first -> Level_C WITHHELD_THIN_DATA)
  - Explicit split_mode ("sequential" default for live streams; "alternating" for
    interleaved A/B client experiments)
"""
from __future__ import annotations

import math
from dataclasses import dataclass, field
from typing import Mapping, Sequence

import numpy as np

from . import core
from .sidecar import ContentRefused, Observation, validate_key, weigh

ZONE_NAMES = {1: "Ω", 2: "φ−", 3: "Σ", 4: "φ+", 5: "A"}
SPLIT_MODES = ("sequential", "alternating")


@dataclass
class Settings:
    knives: tuple = (0.2, 0.4, 0.6, 0.8)   # preset, movable
    witnesses: int = 16
    ridge: float = 1.0
    # drives and pairs
    drive_share: float = 0.01               # a drive carries at least 1 % of the outcome's variance
    pairs: bool = True                      # read pairs at all (bbb-0.1 behaviour when False)
    pair_z: float = 4.0                     # a pair must stand 4 sd both ways
    pair_epoch_z: float = 2.0               # ... and 2 sd in the past and in the present
    max_pairs: int = 24
    # the ladder
    ladder_steps: int = 41                  # points along each lever's reach
    ladder_floor: float = 0.05              # a non-drive lever is listed if it could add 5 % of sd(outcome)
    # shadows
    shadows: int = 512                      # per generation
    generations: int = 24
    moves: int = 3                          # channels nudged per shadow
    eps: float = 0.5                        # largest nudge, in standard units
    kappa: float = 1.0                      # how much witness disagreement costs
    tol: float = 0.0                        # residue may not rise (Canon 07)
    gate_quantile: float = 0.9              # ... above where the agent already goes (90th pct of the record)
    zeta: float = 3.0                       # a move must stand 3 sd above zero across witnesses
    runs: int = 5                           # independent shadow runs
    quorum: float = 0.6                     # share of runs that must make a move
    reach: float = 1.0                      # free climb: observed range plus one step
    min_move: float = 0.05
    epoch_z: float = 1.0                    # past and present must each see a move this many sd above zero
    present: str = "last"                   # "last" action, or "median" of the record (daily reading)
    settable: tuple = (2,)                  # levels a fix may move: parameters; traffic and
                                            # decisions are read, never set
    seed: int = 20261216
    # bbb-0.6 Hypercube x Class 2 stratification & split mode
    min_n_stratum: int = 20                 # minimum actions per stratum/arm before finer splitting
    l2_first: bool = True                   # evaluate L2 setting channels upstream of L0/L1 confounders
    split_mode: str = "sequential"          # "sequential" (live streams) | "alternating" (interleaved A/B)


@dataclass
class Reading:
    depth: int
    frame: dict
    decisions: int
    refused: int
    dropped: int
    residue: float
    residue_main: float
    walk: dict
    zones_now: dict
    drives: list = field(default_factory=list)
    pairs: list = field(default_factory=list)
    ladder: list = field(default_factory=list)
    fix: dict | None = None
    flags: list = field(default_factory=list)
    evaluated: int = 0
    effects: dict = field(default_factory=dict)   # per lever: what one unit of it does to the outcome
    stratification: dict | None = None            # bbb-0.6 hierarchical fallback metadata


def _epoch_slices(nt: int, split_mode: str = "sequential") -> tuple[slice, slice]:
    """Past/present index slices: sequential (first half vs second half) or alternating (even vs odd)."""
    if split_mode == "sequential":
        half = nt // 2
        return slice(0, half), slice(half, nt)
    if split_mode == "alternating":
        return slice(0, nt, 2), slice(1, nt, 2)
    raise ValueError(f"split_mode must be one of {SPLIT_MODES}, got {split_mode!r}")


# ----------------------------------------------------------------------------
def main_drives(u, y, W, s: Settings, epochs_main):
    """Share of the outcome's variance each channel carries through its own
    main effect (u, u²), confirmed in the past and in the present."""
    nc = u.shape[1]
    vy = float(np.var(y))

    def shares(U, Wm):
        wm = Wm.mean(axis=1)
        contrib = U * wm[:nc] + U ** 2 * wm[nc:2 * nc]
        return contrib.var(axis=0) / vy

    full = shares(u, W)
    sl_past, sl_pres = _epoch_slices(u.shape[0], s.split_mode)
    past = shares(u[sl_past], epochs_main[0][0])
    present = shares(u[sl_pres], epochs_main[1][0])
    is_drive = (full >= s.drive_share) & (past >= s.drive_share / 2) & (present >= s.drive_share / 2)
    return full, is_drive


def read_pairs(u, v, r, drives, readable, s: Settings):
    """Pairs conditioned on the drives: each drive splits the record into its
    low and high sides (middle squeezed out); a channel whose effect differs
    between the sides is coupled to that drive. Kept only if read both ways
    and seen in the past and in the present."""
    zd, beta = core.discriminant(u, v, r, drives, readable, s.knives)
    cand = np.zeros(u.shape[1], dtype=bool)
    cand[np.flatnonzero((np.abs(zd) >= s.pair_z).any(axis=0))] = True
    if not cand.any():
        return []
    zr, br = core.discriminant(u, v, r, cand, drives, s.knives)         # the contrary reading
    sl_past, sl_pres = _epoch_slices(u.shape[0], s.split_mode)
    ze = [core.discriminant(u[sl], v[sl], r[sl], drives, readable, s.knives)[0]
          for sl in (sl_past, sl_pres)]
    found = {}
    for i in np.flatnonzero(drives):
        for j in np.flatnonzero(cand):
            if i == j:
                continue
            z1, z2 = zd[i, j], zr[j, i]
            if min(abs(z1), abs(z2)) < s.pair_z or np.sign(z1) != np.sign(z2):
                continue
            if any(abs(e[i, j]) < s.pair_epoch_z or np.sign(e[i, j]) != np.sign(z1) for e in ze):
                continue
            key = (min(i, j), max(i, j))
            z = min(abs(z1), abs(z2))
            if key not in found or z > found[key]["z"]:
                found[key] = {"drive": int(i), "other": int(j), "z": float(z),
                              "beta": float(0.5 * (beta[i, j] + br[j, i]))}
    best = sorted(found.items(), key=lambda kv: -kv[1]["z"])[: s.max_pairs]
    return [dict(pair=k, **v) for k, v in best]


def echoes(u, static, tol=1e-6, spread=None):
    """Levers that move only as an exact linear sum of other levers (a total
    of its parts, a copy under another name). Fitting them beside their parts
    would split one effect across several names, so they are read through
    their parts and named, never guessed (Canon 04).
    The parts are read first, the widest lever last (spread = raw sd): a
    total spreads wider than any of its parts, so the total is the one named
    echo, and the same lever is named whatever the keys' order."""
    kept, echo = [], np.zeros(u.shape[1], dtype=bool)
    order = np.arange(u.shape[1]) if spread is None else np.argsort(spread, kind="stable")
    for c in order[~static[order]]:
        x = u[:, c].copy()
        n0 = np.linalg.norm(x)
        for b in kept:
            x -= (b @ x) * b
        if np.linalg.norm(x) <= tol * max(n0, 1e-300):
            echo[c] = True
        else:
            kept.append(x / np.linalg.norm(x))
    return echo


# ----------------------------------------------------------------------------
def examine(obs: Observation, s: Settings = Settings()) -> Reading:
    if obs.X.shape[0] < 3 * max(8, obs.X.shape[1] // 8):
        raise ValueError("too few decisions to read this many channels")

    pos = core.position(obs.X)
    u, v, mu, sd, static = pos["u"], pos["v"], pos["mu"], pos["sd"], pos["static"]
    echo = echoes(pos["u"], static, spread=sd)
    static = static | echo
    act = ~static & np.isin(obs.levels, s.settable)          # what a fix may move
    # the present: the last action (a single reading), or the day's typical
    # setting, the median of its actions (the daily reading)
    u0 = (np.median(u, axis=0) if s.present == "median" else u[-1]).copy()
    nt = u.shape[0]
    sl_past, sl_pres = _epoch_slices(nt, s.split_mode)

    with np.errstate(invalid="ignore", divide="ignore"):
        lo_u = np.where(np.isnan(obs.lo) | static, pos["umin"], (obs.lo - mu) / np.where(sd > 0, sd, 1))
        hi_u = np.where(np.isnan(obs.hi) | static, pos["umax"], (obs.hi - mu) / np.where(sd > 0, sd, 1))
    rlo = np.minimum(pos["umin"], lo_u) - s.reach
    rhi = np.maximum(pos["umax"], hi_u) + s.reach
    rlo[static] = rhi[static] = 0.0

    def fit(U, Y, pairs):
        return core.fit_witnesses(U, Y, pairs=pairs, lam=s.ridge, ne=s.witnesses, seed=s.seed)

    # ---- first reading: main effects only --------------------------------
    W0, b0, residue_main = fit(u, obs.y, None)
    epochs0 = [fit(u[sl], obs.y[sl], None)[:2] for sl in (sl_past, sl_pres)]
    share, is_drive = main_drives(u, obs.y, W0, s, epochs0)
    is_drive &= ~static

    # ---- second reading: pairs conditioned on the drives --------------------
    pairs_found = []
    if s.pairs and is_drive.any():
        r_main = obs.y - core.fitted(u, W0, b0)
        pairs_found = read_pairs(u, v, r_main, is_drive, ~static, s)
    pairs = [p["pair"] for p in pairs_found]

    W, b, residue = fit(u, obs.y, pairs)
    nc = u.shape[1]
    for k, pf in enumerate(pairs_found):       # the coupling, read jointly with every main effect
        pf["beta"] = float(W[2 * nc + k].mean())
    epochs = [fit(u[sl], obs.y[sl], pairs)[:2] for sl in (sl_past, sl_pres)]

    def P(Wm, bm, cfg):
        return core.predict(Wm, bm, cfg, pairs)

    # ---- what one unit of each lever does to the outcome ------------------
    effects = {}
    for c in np.flatnonzero(~static):
        uc = u[:, c]
        contrib = np.outer(uc, W[c]) + np.outer(uc ** 2, W[nc + c])
        per = (uc @ contrib) / float(uc @ uc) / sd[c]
        effects[obs.keys[c]] = {"per_unit": float(per.mean()), "sd": float(per.std(ddof=1))}

    # ---- the residue gate (Canon 07) -----------------------------------------
    feats = np.hstack([u, u ** 2] + [(u[:, i] * u[:, j])[:, None] for i, j in pairs])
    spreads = (feats @ W[: feats.shape[1]] + b).std(axis=1, ddof=1)
    base = P(W, b, u0)
    spread0 = float(np.std(base, ddof=1))
    gate = max(spread0, float(np.quantile(spreads, s.gate_quantile))) * (1 + s.tol) + 1e-12
    tol_eff = gate / max(spread0, 1e-300) - 1.0

    # ---- the cohort and the legion ---------------------------------------
    runs = [core.shadows(W, b, u0, lo_u, hi_u, rlo, rhi, act, pairs,
                         ns=s.shadows, ng=s.generations, m=s.moves, eps=s.eps,
                         kappa=s.kappa, tol=tol_eff, zeta=s.zeta, seed=s.seed + 1 + k)
            for k in range(s.runs)]

    def stats(cfg):
        p = P(W, b, cfg)
        g = p - base
        return float(g.mean()), float(g.mean() - s.kappa * g.std(ddof=1)), float(p.std(ddof=1))

    def consensus(field_):
        best = np.array([r_[field_] for r_ in runs])
        moved_share = (np.abs(best - u0) > s.min_move).mean(axis=0)
        return np.where(moved_share >= s.quorum, np.median(best, axis=0), u0)

    def seen_by_both(cfg, held):
        return all((lambda e: e.mean() - s.epoch_z * e.std(ddof=1) > 0)(P(We, be, cfg) - P(We, be, held))
                   for We, be in epochs)

    cfg_in = np.clip(consensus("best_in"), lo_u, hi_u)
    gain_in, score_in, spread_in = stats(cfg_in)
    if spread_in > gate or score_in <= 0:                 # gate failed: best single run
        k = max(range(s.runs), key=lambda k: runs[k]["score_in"])
        cfg_in = runs[k]["best_in"]
    for c in np.flatnonzero(np.abs(cfg_in - u0) > s.min_move):   # past and present must both see it
        held = cfg_in.copy()
        held[c] = u0[c]
        if not seen_by_both(cfg_in, held) and stats(held)[2] <= gate:
            cfg_in = held
    gain_in, score_in, spread_in = stats(cfg_in)
    cfg_free = consensus("best_free")

    cells, _ = core.fold_e8(v)
    srt = np.sort(u, axis=0)                     # place of the fix on each channel's own record
    v_fix = np.array([2 * np.searchsorted(srt[:, c], cfg_in[c], side="right") / nt - 1
                      for c in range(u.shape[1])])
    v_fix[static] = 0.0
    cell_fix, _ = core.fold_e8(v_fix)
    zone = core.zones(v[-1], s.knives)

    r = Reading(
        depth=obs.depth, frame=obs.frame(), decisions=int(nt),
        refused=obs.refused, dropped=obs.dropped, residue=residue, residue_main=residue_main,
        walk={"cells_visited": int(len({tuple(c) for c in cells})),
              "present": (cells[-1] + 0.0).tolist(), "after_fix": (cell_fix[0] + 0.0).tolist()},
        zones_now={ZONE_NAMES[k]: int((zone == k).sum()) for k in ZONE_NAMES},
        evaluated=int(sum(r_["evaluated"] for r_ in runs)),
        pairs=[{"drive": obs.keys[p["drive"]], "with": obs.keys[p["other"]],
                "coupling": round(p["beta"], 4), "z": round(p["z"], 2)} for p in pairs_found],
        effects=effects,
    )

    # ---- FIX: inside the fence, residue gate passed --------------------
    moved = np.flatnonzero(np.abs(cfg_in - u0) > s.min_move)
    if score_in > 0 and moved.size and spread_in <= gate:
        moved_set = set(moved.tolist())
        r.fix = {
            "moves": [{"ch": obs.keys[c], "from_u": float(u0[c]), "to_u": float(cfg_in[c]),
                       "mu": float(mu[c]), "sd": float(sd[c])} for c in moved],
            "together": [[obs.keys[i], obs.keys[j]] for i, j in pairs if i in moved_set and j in moved_set],
            "expected_gain": {"mean": round(gain_in, 4), "robust": round(score_in, 4)},
            "residue": {"surrogate": round(residue, 4),
                        "spread_before": round(spread0, 4),
                        "spread_after": round(spread_in, 4),
                        "gate": round(gate, 4)},
            "lattice": {"from": r.walk["present"], "to": r.walk["after_fix"]},
        }

    # ---- fences the agent presses -------------------------------------------
    p_free = P(W, b, cfg_free)
    pressed = {}
    for c in np.flatnonzero(((cfg_free > hi_u + s.min_move) | (cfg_free < lo_u - s.min_move)) & act):
        held = cfg_free.copy()
        held[c] = np.clip(held[c], lo_u[c], hi_u[c])
        d = p_free - P(W, b, held)
        if d.mean() - s.zeta * d.std(ddof=1) > 0 and seen_by_both(cfg_free, held):
            upper = cfg_free[c] > hi_u[c]
            pressed[int(c)] = {"ch": obs.keys[c], "side": "upper" if upper else "lower",
                               "at_u": round(float(hi_u[c] if upper else lo_u[c]), 4),
                               "beyond_u": round(float(cfg_free[c]), 4),
                               "extra_gain": round(float(d.mean()), 4),
                               "pressing_now": bool(abs(u0[c] - (hi_u[c] if upper else lo_u[c])) < s.min_move)}

    # ---- the ladder ----------------------------------------------------------
    pot_in, pot_free = np.zeros(u.shape[1]), np.zeros(u.shape[1])
    best_val = u0.copy()
    for c in np.flatnonzero(~static):
        grid = np.unique(np.concatenate([np.linspace(rlo[c], rhi[c], s.ladder_steps),
                                         [lo_u[c], hi_u[c], u0[c]]]))
        for val in grid:
            cfg = u0.copy()
            cfg[c] = val
            g = P(W, b, cfg) - base
            sc = float(g.mean() - s.zeta * g.std(ddof=1))
            if sc > pot_free[c]:
                pot_free[c], best_val[c] = sc, val
            if lo_u[c] - 1e-12 <= val <= hi_u[c] + 1e-12:
                pot_in[c] = max(pot_in[c], sc)
    floor = s.ladder_floor * float(np.std(obs.y))

    def confirmed(c):
        cfg = u0.copy()
        cfg[c] = best_val[c]
        return seen_by_both(cfg, u0)

    listed = [int(c) for c in np.flatnonzero(~static)
              if is_drive[c] or (pot_free[c] >= floor and confirmed(c))]
    now_order = sorted(listed, key=lambda c: -share[c])
    could_order = sorted(listed, key=lambda c: -pot_free[c])
    ladder = []
    for c in now_order:
        a, z_ = now_order.index(c) + 1, could_order.index(c) + 1
        ladder.append({"ch": obs.keys[c], "now_rank": a, "now_share": round(float(share[c]), 4),
                       "could_rank": z_, "could_gain_inside": round(float(pot_in[c]), 4),
                       "could_gain_past_fence": round(float(pot_free[c]), 4),
                       "move": "rises" if z_ < a else "falls" if z_ > a else "holds"})
    r.ladder = ladder

    # ---- the diagnosis box, conditioned by the main drives ------------------
    order = [int(c) for c in np.argsort(-share) if is_drive[c]]
    moved_set = set(moved.tolist()) if r.fix else set()
    coupled = {}
    for p in pairs_found:
        coupled.setdefault(p["drive"], []).append(p)
    drive_rows = []
    for rank, c in enumerate(order, 1):
        state = ("moved by the fix" if c in moved_set
                 else f"pressed against its {pressed[c]['side']} boundary" if c in pressed
                 else "near its best" if act[c] else "read, not a setting")
        drive_rows.append({
            "rank": rank, "ch": obs.keys[c], "share": round(float(share[c]), 4), "state": state,
            "modulated_by": [{"ch": obs.keys[p["other"]], "coupling": round(p["beta"], 4),
                              "z": round(p["z"], 2), "is_drive": bool(is_drive[p["other"]])}
                             for p in coupled.get(c, [])],
        })
    r.drives = drive_rows
    if drive_rows:
        r.flags.append({
            "type": "drives",
            "note": "the channels that carry the outcome, strongest first; every other line is read against them",
            "explained_by_drives_and_pairs": round(1 - residue, 4),
            "drives": drive_rows,
        })

    if ladder:
        r.flags.append({
            "type": "ladder",
            "note": "levers ranked by what they carry now, beside what the shadows say each could carry "
                    "(moved alone, inside its fence and past it); 'rises' marks a lever that could go up the list",
            "levers": ladder,
        })

    if pressed:
        r.flags.append({
            "type": "fence",
            "note": "the outcome keeps improving past a boundary; unverified beyond it — human decision",
            "channels": [{**v, "drive_rank": (order.index(c) + 1) if c in order else None}
                         for c, v in pressed.items()],
        })

    blind = np.flatnonzero(static & ~echo)
    if blind.size:
        r.flags.append({
            "type": "blind",
            "note": "never moves in the record; its effect on the drives cannot be read — INCOMPLETE (Canon 04)",
            "channels": [obs.keys[c] for c in blind],
        })
    if echo.any():
        r.flags.append({
            "type": "echo",
            "note": "moves only as an exact sum of other levers; read through them, never split",
            "channels": [obs.keys[c] for c in np.flatnonzero(echo)],
        })

    touching = set(order) | {p["other"] for p in pairs_found} | set(pressed)
    idle = [c for c in np.flatnonzero(~static) if c not in touching]
    if idle:
        r.flags.append({
            "type": "idle",
            "note": "these channels move, but touch no main drive, alone or in a pair",
            "count": len(idle), "of": int((~static).sum()),
        })
    return r


# ----------------------------------------------------------------------------
# bbb-0.6: min_n-gated L2-first hierarchical stratification & A/B evaluator
# ----------------------------------------------------------------------------
def exact_paired_sign_test(scores_a: Mapping, scores_b: Mapping) -> tuple[int, int, float]:
    """Exact two-sided binomial sign test over discordant paired task outcomes."""
    common = sorted(set(scores_a.keys()) & set(scores_b.keys()))
    b_wins = 0
    a_wins = 0
    for k in common:
        sa = weigh(scores_a[k])
        sb = weigh(scores_b[k])
        if sb > sa:
            b_wins += 1
        elif sa > sb:
            a_wins += 1
    n_disc = b_wins + a_wins
    if n_disc == 0:
        return 0, 0, 1.0
    k_small = min(b_wins, a_wins)
    tail = sum(math.comb(n_disc, i) for i in range(k_small + 1)) / (2 ** n_disc)
    return b_wins, a_wins, min(1.0, 2.0 * tail)


def _select_stratification_level(
    arm_counts_total: Mapping,
    min_n_stratum: int,
    octant_arm_counts: Mapping[int, Mapping] | None = None,
) -> tuple[str, list[int]]:
    """Hierarchical fallback:
      Level_C_WITHHELD_THIN_DATA       if any arm has < min_n_stratum actions
      Level_A_octant_stratified        if >= 1 octant meets min_n_stratum in every arm and covers >= 50%
      Level_B_class2_l2_first_fallback otherwise
    """
    arms = list(arm_counts_total.keys())
    if not arms or min(arm_counts_total.values()) < min_n_stratum:
        return "Level_C_WITHHELD_THIN_DATA", []
    total_n = sum(arm_counts_total.values())
    if octant_arm_counts is not None and total_n > 0:
        qualified = [
            o for o in range(8)
            if o in octant_arm_counts and all(octant_arm_counts[o].get(a, 0) >= min_n_stratum for a in arms)
        ]
        cov = sum(sum(octant_arm_counts[o].values()) for o in qualified) / total_n
        if qualified and cov >= 0.50:
            return "Level_A_octant_stratified", qualified
    return "Level_B_class2_l2_first_fallback", []


def evaluate_ab_cohort(
    arms: Sequence[Mapping],
    s: Settings = Settings(),
    octants_by_arm: Mapping[float, Mapping] | None = None,
    alpha: float = 0.10,
    cohort_key: str | None = None,
) -> dict:
    """Evaluate a paired multi-arm L2 setting cohort upstream of L0/L1 traffic.

    arms: sequence of dicts {"setting": numeric L2 value, "scores": {task_id: numeric score}}
    s:    Settings (uses s.min_n_stratum, s.split_mode)
    octants_by_arm: optional {setting: {task_id: octant_0_to_7}}
    cohort_key: optional 16-char hex HMAC Class 2 cohort key (validated if provided)
    """
    if s.split_mode not in SPLIT_MODES:
        raise ValueError(f"split_mode must be one of {SPLIT_MODES}, got {s.split_mode!r}")
    if cohort_key is not None:
        validate_key(cohort_key)

    parsed = []
    for arm in arms:
        lv = weigh(arm["setting"])
        sc = {tid: weigh(val) for tid, val in arm["scores"].items()}
        acc = float(np.mean(list(sc.values()))) if sc else 0.0
        parsed.append({"setting": lv, "scores": sc, "n": len(sc), "acc": acc})
    parsed.sort(key=lambda a: a["setting"])

    arm_counts_total = {a["setting"]: a["n"] for a in parsed}
    oct_arm_counts = None
    if octants_by_arm is not None:
        oct_arm_counts = {o: {a["setting"]: 0 for a in parsed} for o in range(8)}
        for a in parsed:
            omap = octants_by_arm.get(a["setting"], {})
            for tid in a["scores"]:
                if tid in omap:
                    o = int(omap[tid])
                    if 0 <= o <= 7:
                        oct_arm_counts[o][a["setting"]] += 1

    level, qualified_octants = _select_stratification_level(
        arm_counts_total, s.min_n_stratum, oct_arm_counts
    )
    if level == "Level_C_WITHHELD_THIN_DATA":
        return {
            "status": "WITHHELD_THIN_DATA",
            "level": level,
            "call": "withheld_thin_data",
            "split_mode": s.split_mode,
            "qualified_octants": [],
            "p": 1.0,
            "cohort_key": cohort_key,
        }

    best = max(parsed, key=lambda a: (a["acc"], a["setting"]))
    worst = min(parsed, key=lambda a: (a["acc"], a["setting"]))
    arm_a = worst if best["setting"] != worst["setting"] else parsed[0]
    arm_b = best if best["setting"] != worst["setting"] else parsed[-1]

    common_tids = sorted(
        set.intersection(*(set(a["scores"].keys()) for a in parsed)),
        key=lambda x: (int(x) if str(x).isdigit() else 999999, str(x)),
    )
    b_wins, a_wins, p_all = exact_paired_sign_test(arm_a["scores"], arm_b["scores"])
    direction = "raise" if arm_b["setting"] > arm_a["setting"] else "lower"

    sl_past, sl_pres = _epoch_slices(len(common_tids), s.split_mode)
    past_tids = common_tids[sl_past]
    pres_tids = common_tids[sl_pres]
    diff_past = sum(arm_b["scores"][t] - arm_a["scores"][t] for t in past_tids) / max(len(past_tids), 1)
    diff_pres = sum(arm_b["scores"][t] - arm_a["scores"][t] for t in pres_tids) / max(len(pres_tids), 1)
    agree = (diff_past > 0.0 and diff_pres > 0.0)
    call = direction if (p_all < alpha and agree) else "no fix"

    return {
        "status": "OK",
        "level": level,
        "call": call,
        "split_mode": s.split_mode,
        "qualified_octants": qualified_octants,
        "p": round(p_all, 4),
        "better_on": b_wins,
        "worse_on": a_wins,
        "past_delta": round(diff_past, 4),
        "present_delta": round(diff_pres, 4),
        "halves_agree": agree,
        "cohort_key": cohort_key,
    }


def _slice_observation_channels(obs: Observation, keep_idx: np.ndarray) -> Observation:
    """Return an Observation containing only the selected channel indices."""
    return Observation(
        keys=tuple(obs.keys[i] for i in keep_idx),
        levels=obs.levels[keep_idx],
        X=obs.X[:, keep_idx],
        y=obs.y,
        t=obs.t,
        lo=obs.lo[keep_idx],
        hi=obs.hi[keep_idx],
        refused=obs.refused,
        dropped=obs.dropped,
    )


def examine_stratified(
    obs: Observation,
    s: Settings = Settings(),
    cohort_keys: Sequence[str] | None = None,
    octants: Sequence[int] | None = None,
) -> Reading:
    """bbb-0.6 min_n-gated L2-settings-first stratified examination.

    1. Validates any hashed Class 2 cohort keys (Rule of Purity).
    2. Checks min_n_stratum across octants/cohorts with graceful hierarchical fallback:
         Level_A_octant_stratified -> Level_B_class2_l2_first_fallback -> Level_C_WITHHELD_THIN_DATA
    3. When s.l2_first is True and both L2 (settable) and L0/L1 channels exist,
       evaluates L2 channels upstream of traffic confounders to prevent L0 masking
       while keeping full-observation diagnostic FLAGs.
    """
    n = obs.X.shape[0]
    if cohort_keys is not None:
        if len(cohort_keys) != n:
            raise ValueError(f"cohort_keys length ({len(cohort_keys)}) != decisions ({n})")
        for ck in cohort_keys:
            validate_key(ck)

    min_need = max(s.min_n_stratum, 3 * max(8, obs.X.shape[1] // 8))
    if n < s.min_n_stratum or n < 3 * max(8, obs.X.shape[1] // 8):
        return Reading(
            depth=obs.depth, frame=obs.frame(), decisions=int(n),
            refused=obs.refused, dropped=obs.dropped, residue=1.0, residue_main=1.0,
            walk={"cells_visited": 0, "present": [], "after_fix": []},
            zones_now={},
            fix=None,
            flags=[{"type": "thin_data", "note": f"only {n} decisions (< {min_need}); withheld safely"}],
            stratification={
                "status": "WITHHELD_THIN_DATA",
                "level": "Level_C_WITHHELD_THIN_DATA",
                "split_mode": s.split_mode,
                "l2_first": s.l2_first,
                "min_n_stratum": s.min_n_stratum,
            },
        )

    level = "Level_B_class2_l2_first_fallback"
    qualified_octants: list[int] = []
    if octants is not None:
        if len(octants) != n:
            raise ValueError(f"octants length ({len(octants)}) != decisions ({n})")
        oct_arr = np.asarray(octants, dtype=int)
        qualified_octants = [o for o in range(8) if int((oct_arr == o).sum()) >= s.min_n_stratum]
        cov = sum(int((oct_arr == o).sum()) for o in qualified_octants) / max(n, 1)
        if qualified_octants and cov >= 0.50:
            level = "Level_A_octant_stratified"

    full_reading = examine(obs, s)
    l2_idx = np.flatnonzero(np.isin(obs.levels, s.settable))
    non_l2_idx = np.flatnonzero(~np.isin(obs.levels, s.settable))

    if s.l2_first and l2_idx.size > 0 and non_l2_idx.size > 0:
        l2_obs = _slice_observation_channels(obs, l2_idx)
        if l2_obs.X.shape[0] >= 3 * max(8, l2_obs.X.shape[1] // 8):
            l2_reading = examine(l2_obs, s)
            if l2_reading.fix is not None and full_reading.fix is None:
                full_reading.fix = l2_reading.fix

    full_reading.stratification = {
        "status": "OK",
        "level": level,
        "split_mode": s.split_mode,
        "l2_first": s.l2_first,
        "min_n_stratum": s.min_n_stratum,
        "qualified_octants": qualified_octants,
    }
    return full_reading
