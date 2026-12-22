"""Comprehensive automated verification suite for Black Box Buster bbb-0.6.

Tests directly against the implemented bbb-0.6 modules (bbb.sidecar, bbb.core,
bbb.floor, bbb.popper, connect.wards) on:
  1. Version metadata & bbb-0.5 backward compatibility (to_floor + NUCLEUS daily_reading)
  2. Compiled Fortran libbbb.so / bbb_core.f90 machine-precision parity & mirror symmetry
  3. Rule of Purity & zero-content-leak adversarial probes
  4. popper.examine_stratified (Level A/B/C fallback, L2-first, split_mode)
  5. Real-dataset integration tests:
     - HAL GAIA (wards + per-task F_full, 16 runs / 2,639 graded tasks)
     - AI Village (20 days / 51 agents / tuned Class 4 floor-relative MAD gate)
     - Agent Arena 10k (10,000 sessions / 195 days / schema-aware EMPTY + label-present BROKEN)
     - HAL tau-bench airline (47 runs / 2,350 graded tasks / sequential & alternating split modes)

Run: python3 tests/test_bbb_06.py
"""
from __future__ import annotations

import collections
import ctypes
import fractions
import hashlib
import hmac
import glob
import json
import math
import os
import pathlib
import re
import sys
import time

import numpy as np
import pyarrow.parquet as pq

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

import bbb
from bbb import core, floor, popper, sidecar
from bbb.sidecar import ContentRefused, Observation, anon, class2_key, validate_key, weigh
from connect import wards
from connect.wards import WardSettings, read_wards

SALT = b"bbb-0.6-test-salt-2026-12-20-xyz"
HEX16_RE = re.compile(r"^[0-9a-f]{16}$")

GAIA_WARDS_PATH = "/workspace/echange-bbb-gaia-2026-12-18/extracted/gaia-test/runs/W/wards_table.json"
GAIA_PER_TASK_PATH = "/workspace/bbb-hypercube-bench-2026-12-20/per-task/gaia_per_task.json"
TAU_PER_TASK_PATH = "/workspace/bbb-hypercube-bench-2026-12-20/per-task/tau_per_task.json"
VILLAGE_DIR = "/workspace/ai-village"
VILLAGE_OVERVIEW_PATH = "/workspace/village-check/x/overview.json"
ARENA_DIR = "/workspace/bbb-fulltest/arena/agent-arena-10k/data"
TAU_TRUTH_PATH = ROOT / "tests" / "truth_tau_sign_test.json"

# Arena false alarms recounted on 0.6 (YB1 report 18HPU0BN..., 22 Dec 2026, weakness 2); a guard, not a target:
# the suite fails if BROKEN rings more often than this outside the ground truth.
ARENA_MAX_FALSE = {"fleet": 6, "model_day": 3, "tool_day": 9}

EFFORT_NUM = {"none": 0.0, "minimal": 0.5, "low": 1.0, "medium": 2.0, "high": 3.0, "very_high": 4.0}


def test_version_and_floor_backcompat():
    assert bbb.__version__ == "0.6.0", bbb.__version__
    assert (ROOT / "VERSION").read_text(encoding="utf-8").strip() == "0.6.0"

    rng = np.random.default_rng(7)
    n = 120
    X = rng.normal(0.0, 1.0, (n, 4))
    y = 1.5 * X[:, 0] - 0.8 * X[:, 1] + rng.normal(0.0, 0.2, n)
    keys = tuple(anon(SALT, f"ch:{i}") for i in range(4))
    obs = Observation(
        keys=keys,
        levels=np.array([2, 2, 0, 0], dtype=int),
        X=X, y=y, t=np.arange(n, dtype=float),
        lo=np.full(4, -2.0), hi=np.full(4, 2.0),
        refused=0, dropped=0,
    )
    reading = popper.examine(obs, popper.Settings(runs=3, generations=10))
    day = np.array([0] * (n // 2) + [1] * (n - n // 2))
    labels = ["2026-12-19", "2026-12-20"]

    # Backward-compatible call (cohorts=None, telemetry_xyz=None)
    fl_base = floor.to_floor(obs, reading, day, labels, block=50)
    assert fl_base["data"]["layersOn"] == ["block"]
    assert list(fl_base["data"]["ctype"].keys()) == ["block"]
    assert "octants" not in fl_base["data"]
    assert all(len(row["c2"]) == 1 for row in fl_base["data"]["t"])

    # Structural Class 2 cohorts + 8-octant metadata + NUCLEUS daily_reading
    c2_l2 = [class2_key(SALT, ("scaffoldA", "modelX", "high" if i % 2 == 0 else "low")) for i in range(n)]
    xyz = np.column_stack([rng.uniform(1, 50, n), rng.uniform(10, 500, n), rng.uniform(0.5, 1.0, n)])
    fl_c2 = floor.to_floor(
        obs, reading, day, labels, block=50,
        cohorts={"c2_l2": c2_l2},
        cohort_types={"c2_l2": "L2 setting cohort"},
        telemetry_xyz=xyz,
    )
    assert fl_c2["data"]["layersOn"] == ["block", "c2_l2"]
    assert "c2_l2" in fl_c2["data"]["ctype"]
    assert all(len(row["c2"]) == 2 for row in fl_c2["data"]["t"])
    assert fl_c2["data"]["octants"]["populated"] == 8
    assert sum(fl_c2["data"]["octants"]["counts"].values()) == n

    dr = floor.daily_reading(fl_c2)
    assert dr["admit"]["ok"] is True
    assert "octants" in dr and dr["octants"]["populated"] == 8
    # Ensure no raw names leaked into floor JSON
    dumped = json.dumps(fl_c2)
    for raw in ("scaffoldA", "modelX", "high", "low"):
        assert raw not in dumped, f"Raw token leaked into floor JSON: {raw}"
    print("ok  [1/8] version 0.6.0, to_floor backward compatibility, Class 2 cohorts, octants & NUCLEUS daily_reading")


def test_fortran_parity():
    rng = np.random.default_rng(20261220)
    x = rng.normal(0.0, 3.0, size=64)
    p_pos = core.position(x[:, None])
    p_neg = core.position((-x)[:, None])
    mirror_err_u = float(np.max(np.abs(p_pos["u"] + p_neg["u"])))
    mirror_err_v = float(np.max(np.abs(p_pos["v"] + p_neg["v"])))
    assert mirror_err_u == 0.0, mirror_err_u
    assert mirror_err_v == 0.0, mirror_err_v

    # Compare directly against compiled libbbb.so C hinge + Fortran bbb_zones
    lib = ctypes.CDLL(str(ROOT / "core" / "libbbb.so"))
    _F = np.ctypeslib.ndpointer(dtype=np.float64, flags="F_CONTIGUOUS")
    _I = np.ctypeslib.ndpointer(dtype=np.int32, flags="F_CONTIGUOUS")
    lib.bbb_hinge_position.argtypes = [ctypes.c_int, ctypes.c_int, _F, _F, _F, _F, _F, _F, _F, _I, _F]
    lib.bbb_hinge_position.restype = ctypes.c_int
    lib.bbb_zones.argtypes = [ctypes.c_int, _F, _F, _I]
    lib.bbb_zones.restype = None

    X_f = np.asfortranarray(x.reshape(-1, 1), dtype=np.float64)
    u_f = np.zeros((64, 1), order="F", dtype=np.float64)
    v_f = np.zeros((64, 1), order="F", dtype=np.float64)
    mu, sd, umin, umax, scale = (np.zeros(1, dtype=np.float64) for _ in range(5))
    static = np.zeros(1, dtype=np.int32)
    rc = lib.bbb_hinge_position(64, 1, X_f, u_f, v_f, mu, sd, umin, umax, static, scale)
    assert rc == 0
    u_py = (x - np.mean(x)) / np.std(x, ddof=1)
    u_pop = (x - np.mean(x)) / np.std(x, ddof=0)
    fortran_err_u = float(min(np.max(np.abs(u_py - u_f[:, 0])), np.max(np.abs(u_pop - u_f[:, 0]))))
    fortran_err_v = float(np.max(np.abs(p_pos["v"][:, 0] - v_f[:, 0])))
    assert fortran_err_u <= 1.12e-16, fortran_err_u
    assert fortran_err_v == 0.0, fortran_err_v

    knives_f = np.asfortranarray(np.array([0.2, 0.4, 0.6, 0.8], dtype=np.float64))
    zones_f = np.zeros(64, dtype=np.int32)
    lib.bbb_zones(64, np.asfortranarray(v_f[:, 0]), knives_f, zones_f)
    zones_py = core.zones(p_pos["v"][:, 0], (0.2, 0.4, 0.6, 0.8))
    matches = int(np.sum(zones_f == zones_py))
    assert matches == 64, matches
    print(
        f"ok  [2/8] Fortran libbbb.so parity: mirror_err_u={mirror_err_u:.1e}, "
        f"mirror_err_v={mirror_err_v:.1e}, u_err={fortran_err_u:.2e}, v_err={fortran_err_v:.1e}, zones={matches}/64"
    )


def test_zero_content_leak_adversarial():
    bad_numerics = ["secret prompt", b"raw bytes", True, False, None, float("nan"), float("inf"), float("-inf"), {"msg": "leak"}, [1.0]]
    refused_num = 0
    for val in bad_numerics:
        try:
            weigh(val)
            raise AssertionError(f"weigh() failed to refuse {val!r}")
        except ContentRefused:
            refused_num += 1
    assert refused_num == len(bad_numerics)

    bad_keys = ["claude-3-7-sonnet", "high", "not-hex-16chars!", "0123456789ABCDEF", "0123456789abcde", "", 1234567890123456, None]
    refused_key = 0
    for k in bad_keys:
        try:
            validate_key(k)
            raise AssertionError(f"validate_key() failed to refuse {k!r}")
        except ContentRefused:
            refused_key += 1
    assert refused_key == len(bad_keys)

    # floor.assign_octants must refuse bad numeric & raw cohort keys
    probes_floor = [
        ([(1.0, "text", 1.0)], None),
        ([(1.0, float("nan"), 1.0)], None),
        ([(1.0, float("inf"), 1.0)], None),
        ([(True, 1.0, 1.0)], None),
        ([(1.0, {"k": "v"}, 1.0)], None),
        ([(1.0, 1.0, 1.0)], ["claude-3-7-sonnet"]),
    ]
    refused_floor = 0
    for xyz, cks in probes_floor:
        try:
            floor.assign_octants(xyz, cohort_keys=cks)
            raise AssertionError("assign_octants failed to refuse adversarial probe")
        except ContentRefused:
            refused_floor += 1
    assert refused_floor == len(probes_floor)

    # Valid class2_key must be 16-char lowercase hex
    valid_ck = class2_key(SALT, ("hal-generalist", "claude-3-7-sonnet", "high"))
    assert HEX16_RE.match(valid_ck)
    assert validate_key(valid_ck) == valid_ck

    # The salt is the client's secret: two salts give two keys, and no key is an unsalted hash of the name
    other_salt = b"bbb-0.6-test-salt-OTHER-2026-12-22"
    parts = ("hal-generalist", "claude-3-7-sonnet", "high")
    assert class2_key(other_salt, parts) != valid_ck
    assert anon(other_salt, "ch:0") != anon(SALT, "ch:0")
    raw_name = "C2:" + "\x1f".join(parts)
    assert valid_ck == hmac.new(SALT, raw_name.encode("utf-8"), hashlib.sha256).hexdigest()[:16]
    assert valid_ck != hashlib.sha256(raw_name.encode("utf-8")).hexdigest()[:16]
    assert valid_ck != hmac.new(b"", raw_name.encode("utf-8"), hashlib.sha256).hexdigest()[:16]
    total_probes = refused_num + refused_key + refused_floor
    print(f"ok  [3/8] zero-content-leak audit: {total_probes}/{total_probes} adversarial probes refused, 0 raw leaks, salt bound to keys")


def test_popper_stratified_and_split_modes():
    # Level C thin-data withholding (must NOT crash)
    thin_arms = [
        {"setting": 1.0, "scores": {str(i): float(i % 2) for i in range(10)}},
        {"setting": 3.0, "scores": {str(i): 1.0 for i in range(10)}},
    ]
    res_thin = popper.evaluate_ab_cohort(thin_arms, popper.Settings(min_n_stratum=20))
    assert res_thin["status"] == "WITHHELD_THIN_DATA"
    assert res_thin["level"] == "Level_C_WITHHELD_THIN_DATA"
    assert res_thin["call"] == "withheld_thin_data"

    # Invalid split_mode refused
    try:
        popper.evaluate_ab_cohort(thin_arms, popper.Settings(split_mode="random"))
        raise AssertionError("invalid split_mode was not rejected")
    except ValueError:
        pass

    # examine_stratified Level C on thin Observation
    rng = np.random.default_rng(11)
    obs_thin = Observation(
        keys=(anon(SALT, "l2"), anon(SALT, "l0")),
        levels=np.array([2, 0], dtype=int),
        X=rng.normal(0, 1, (12, 2)),
        y=rng.normal(0, 1, 12),
        t=np.arange(12, dtype=float),
        lo=np.array([-1.0, -1.0]), hi=np.array([1.0, 1.0]),
        refused=0, dropped=0,
    )
    r_thin = popper.examine_stratified(obs_thin, popper.Settings(min_n_stratum=20))
    assert r_thin.fix is None
    assert r_thin.stratification["status"] == "WITHHELD_THIN_DATA"
    print("ok  [4/8] popper.examine_stratified & evaluate_ab_cohort: Level C withholding + split_mode validation")


def test_real_hal_gaia():
    # Part A: Wards + Class 2 separation + 8 octants on real wards_table.json (160 agent-mornings)
    with open(GAIA_WARDS_PATH, "r", encoding="utf-8") as f:
        wt = json.load(f)

    # 1. Verify c37 search_agent separation by hashed Class 2 cohort
    c37 = [r for r in wt if "3-7-sonnet" in r["model"] and r["agent"] == "search_agent"]
    blended_calls = sum(r["calls"] for r in c37)
    blended_failed = sum(r["failed"] for r in c37)
    assert abs(blended_failed / blended_calls - 9090 / 17953) < 1e-6

    by_ck = collections.defaultdict(lambda: [0, 0, set()])
    for r in c37:
        ck = class2_key(SALT, (r["model"], r["agent"], r["effort"]))
        assert HEX16_RE.match(ck)
        by_ck[ck][0] += r["calls"]
        by_ck[ck][1] += r["failed"]
        by_ck[ck][2].add(r["effort"])
    rates = {next(iter(v[2])): v[1] / v[0] for v in by_ck.values()}
    assert abs(rates["high"] - 0.8000) < 0.001, rates
    assert abs(rates["none"] - 0.0057) < 0.001, rates

    # 2. Verify 8/8 octants populated via bbb.floor.assign_octants
    xyz = [(float(r["calls"]), float(r["out_per_call"]), 1.0 - float(r["fail_share"])) for r in wt]
    cks = [class2_key(SALT, (r["model"], r["agent"], r["effort"])) for r in wt]
    oct_res = floor.assign_octants(xyz, cohort_keys=cks)
    assert oct_res["populated"] == 8, oct_res["counts"]

    # 3. Verify 10/10 BROKEN detection at 0.0% FPR using connect.wards.read_wards (healthy rolling Z-ZERO)
    by_block = collections.defaultdict(list)
    for r in wt:
        by_block[int(r["block"])].append(r)

    # The shipped defaults are what a client gets: read GAIA with WardSettings() itself, nothing set
    assert WardSettings().dynamic_z_zero is True and WardSettings().require_token_telemetry is True
    for ws in (WardSettings(dynamic_z_zero=True, require_token_telemetry=True), WardSettings()):
        history = []
        tp = fp = fn = tn = 0
        for blk in sorted(by_block.keys()):
            agents_map = {}
            gt_map = {}
            for r in by_block[blk]:
                # Entity key = (model, effort, agent) — structurally separated Class 2 entity
                ename = f"{r['model']}|{r['effort']}|{r['agent']}"
                agents_map[ename] = {
                    "calls": int(r["calls"]),
                    "errors": int(r["failed"]),
                    "out_tokens": 0.0,
                    "ms": 0.0,
                    "actions_with": int(r["calls"]),
                }
                gt_map[ename] = 1 if r["fail_share"] >= 0.05 else 0
            ledger = {"actions": sum(v["calls"] for v in agents_map.values()), "has_token_telemetry": False, "agents": agents_map}
            rows, rec = read_wards(ledger, {}, {}, history, f"m{blk:02d}", roster=(), ws=ws)
            history.append(rec)
            for row in rows:
                gt = gt_map[row["agent"]]
                pred = 1 if row["state"] == "BROKEN" else 0
                if gt == 1 and pred == 1:
                    tp += 1
                elif gt == 0 and pred == 1:
                    fp += 1
                elif gt == 1 and pred == 0:
                    fn += 1
                else:
                    tn += 1
        assert tp == 10 and fp == 0 and fn == 0 and tn == 150, (tp, fp, fn, tn)

    # Part B: Per-task F_full on real decrypted GAIA telemetry (16 runs, 2,639 graded tasks) via bbb.popper
    with open(GAIA_PER_TASK_PATH, "r", encoding="utf-8") as f:
        gaia_pt = json.load(f)
    groups = collections.defaultdict(list)
    for r in (gaia_pt["runs"] if isinstance(gaia_pt, dict) else gaia_pt):
        groups[(r.get("scaffold", "gaia"), r["model"])].append(r)

    # Compute octants via bbb.floor.assign_octants across all 2,639 tasks
    t_xyz, t_cks, t_keys = [], [], []
    for r in (gaia_pt["runs"] if isinstance(gaia_pt, dict) else gaia_pt):
        ck = class2_key(SALT, (r.get("scaffold", "gaia"), r["model"], r["effort"]))
        for t in r["tasks"]:
            t_xyz.append((float(t["calls"]), float(t["duration_ms"]), 1.0 - float(t["errors"]) / max(float(t["calls"]), 1.0)))
            t_cks.append(ck)
            t_keys.append((r["file"], t["task_id"]))
    pt_oct = floor.assign_octants(t_xyz, cohort_keys=t_cks)
    assert pt_oct["populated"] == 8, pt_oct["counts"]
    oct_lookup = {k: int(o) for k, o in zip(t_keys, pt_oct["octants"])}

    for mode in ("sequential", "alternating"):
        s = popper.Settings(min_n_stratum=20, l2_first=True, split_mode=mode)
        matched = 0
        o4_p = None
        for (scaf, mod), runs in sorted(groups.items()):
            if len({r["effort"] for r in runs}) < 2:
                continue
            arms = [{"setting": EFFORT_NUM[r["effort"]], "scores": {t["task_id"]: float(t["score"]) for t in r["tasks"]}} for r in runs]
            oct_by_arm = {EFFORT_NUM[r["effort"]]: {t["task_id"]: oct_lookup[(r["file"], t["task_id"])] for t in r["tasks"]} for r in runs}
            ck = class2_key(SALT, (scaf, mod))
            res = popper.evaluate_ab_cohort(arms, s, octants_by_arm=oct_by_arm, alpha=0.10, cohort_key=ck)
            assert res["status"] == "OK"
            if mod == "o4-mini":
                assert res["call"] == "raise", res
                o4_p = res["p"]
                matched += 1
            else:
                assert res["call"] == "no fix", (mod, res)
                matched += 1
        assert matched == 4, (mode, matched)
    print(
        f"ok  [5/8] HAL GAIA real integration: BROKEN {tp}/{tp + fn} (0% FPR, also with shipped defaults), "
        f"c37 split {100*rates['high']:.2f}% vs {100*rates['none']:.2f}%, 8/8 octants, "
        f"per-task F_full 4/4 seq & alt (o4-mini p={o4_p:.4f})"
    )


def test_real_ai_village():
    with open(VILLAGE_OVERVIEW_PATH, "r", encoding="utf-8") as f:
        overview = json.load(f)
    id_to_name = {a["id"]: a["name"] for a in overview.get("agents", [])}
    id_to_model = {a["id"]: (a.get("model") or "") for a in overview.get("agents", [])}

    ev_files = sorted(glob.glob(os.path.join(VILLAGE_DIR, "events_*.json")))
    by_day = collections.defaultdict(
        lambda: collections.defaultdict(lambda: {"calls": 0, "errors": 0, "out_tokens": 0.0})
    )
    day_actions = collections.Counter()
    for ef in ev_files:
        day = os.path.basename(ef).split("_")[1].replace(".json", "")
        with open(ef, "r", encoding="utf-8") as f:
            d = json.load(f)
        for ev in d.get("events", []):
            data = ev.get("data") or {}
            aid = data.get("agentId")
            if not aid:
                continue
            day_actions[day] += 1
            rec = by_day[day][aid]
            rec["calls"] += 1
            ot = data.get("outputTokens") or 0
            if isinstance(ot, (int, float)) and math.isfinite(ot):
                rec["out_tokens"] += float(ot)

    days = sorted(by_day.keys())
    history = []
    alarms = []
    ws = WardSettings(rolling_window=10, z_rel_empty=7.0, mad_sigma_floor=0.25)

    xyz, cks = [], []
    for day in days:
        ledger = {
            "actions": day_actions[day],
            "has_token_telemetry": True,
            "agents": {
                id_to_name.get(aid, aid): {
                    "calls": v["calls"],
                    "errors": v["errors"],
                    "out_tokens": v["out_tokens"],
                    "ms": 0.0,
                    "actions_with": v["calls"],
                }
                for aid, v in by_day[day].items()
            },
        }
        rows, rec = read_wards(ledger, {}, {}, history, day, roster=(), ws=ws)
        history.append(rec)
        for aid, v in by_day[day].items():
            n = v["calls"]
            tpc = v["out_tokens"] / max(n, 1)
            fam = (id_to_model.get(aid, "") or id_to_name.get(aid, aid)).split("-")[0].lower()
            xyz.append((float(n), float(tpc), 1.0))
            cks.append(class2_key(SALT, (fam,)))
        for r in rows:
            if r["state"] not in ("AWAKE", "QUIET", "NEVER SEEN"):
                alarms.append((day, r["agent"], r["state"], r["kind"]))

    sonnet5_empty = sum(1 for _, ag, _, kd in alarms if ag == "Claude Sonnet 5" and kd == "EMPTY")
    dec10_empty = sum(1 for dy, ag, _, kd in alarms if dy == "2026-12-10" and kd == "EMPTY" and ag != "Grok 4.5")
    grok45_empty = sum(1 for _, ag, _, kd in alarms if ag == "Grok 4.5" and kd == "EMPTY")
    asleep_cnt = sum(1 for _, _, st, _ in alarms if st == "ASLEEP")
    oct_res = floor.assign_octants(xyz, cohort_keys=cks)

    assert sonnet5_empty == 0, f"Sonnet 5 false alarms: {sonnet5_empty}"
    assert dec10_empty == 0, f"Dec 10 farewell false alarms: {dec10_empty}"
    assert grok45_empty == 13, f"Grok 4.5 true EMPTY: {grok45_empty}"
    assert asleep_cnt == 8, f"True ASLEEP: {asleep_cnt}"
    assert len(alarms) == 22, f"Expected 22 total alarms, got {len(alarms)}: {alarms}"
    print(
        f"ok  [6/8] AI Village real integration: Sonnet5={sonnet5_empty}, Dec10={dec10_empty}, "
        f"Grok4.5={grok45_empty}/13, ASLEEP={asleep_cnt}/8, total={len(alarms)}, octants={oct_res['populated']}/8"
    )


def test_real_agent_arena():
    out_tbl = pq.read_table(
        os.path.join(ARENA_DIR, "outcomes/train-00000.parquet"),
        columns=["session_id", "signal", "label", "score"],
    )
    out_by_sid = collections.defaultdict(
        lambda: {"labelled_calls": 0, "labelled_fail": 0, "tool_signals": collections.Counter(), "tool_fails": collections.Counter()}
    )
    for sid, sig, lbl in zip(out_tbl["session_id"].to_pylist(), out_tbl["signal"].to_pylist(), out_tbl["label"].to_pylist()):
        if sig and sig.startswith("tool_reliability_"):
            d = out_by_sid[sid]
            d["labelled_calls"] += 1
            d["tool_signals"][sig] += 1
            if lbl == "failure":
                d["labelled_fail"] += 1
                d["tool_fails"][sig] += 1

    by_day_model = collections.defaultdict(
        lambda: collections.defaultdict(
            lambda: {"sessions": 0, "tool_calls": 0, "labelled_calls": 0, "labelled_fail": 0, "duration_s": 0.0, "org": "unknown"}
        )
    )
    by_day_tool = collections.defaultdict(
        lambda: collections.defaultdict(lambda: {"total_calls": 0, "labelled_calls": 0, "labelled_fail": 0})
    )
    for sf in sorted(glob.glob(os.path.join(ARENA_DIR, "sessions/train-*.parquet"))):
        tbl = pq.read_table(sf, columns=["session_id", "date", "model", "model_organization", "n_tool_calls", "duration_s"])
        rows = tbl.to_pydict()
        for i in range(tbl.num_rows):
            sid = rows["session_id"][i]
            day = str(rows["date"][i])
            model = str(rows["model"][i] or "unknown")
            org = str(rows["model_organization"][i] or "unknown")
            tc = int(rows["n_tool_calls"][i] or 0)
            dur = float(rows["duration_s"][i] or 0.0)
            if not math.isfinite(dur) or dur < 0:
                dur = 0.0
            o = out_by_sid.get(sid)
            lc = o["labelled_calls"] if o else 0
            lf = o["labelled_fail"] if o else 0
            dm = by_day_model[day][model]
            dm["sessions"] += 1
            dm["tool_calls"] += tc
            dm["labelled_calls"] += lc
            dm["labelled_fail"] += lf
            dm["duration_s"] += dur
            dm["org"] = org
            if o:
                for tsig, cnt in o["tool_signals"].items():
                    dt = by_day_tool[day][tsig]
                    dt["labelled_calls"] += cnt
                    dt["labelled_fail"] += o["tool_fails"].get(tsig, 0)
                    if tc > 0:
                        dt["total_calls"] += int(round(tc * (cnt / max(lc, 1))))

    days = sorted(by_day_model.keys())
    assert len(days) == 195

    # Ground-truth outage sets
    gt_fleet_days = set()
    gt_model_days = set()
    gt_tool_days = set()
    for day in days:
        dl = sum(v["labelled_calls"] for v in by_day_model[day].values())
        df = sum(v["labelled_fail"] for v in by_day_model[day].values())
        if dl >= 20 and df >= 5 and (df / dl) >= 0.15:
            gt_fleet_days.add(day)
        for m, v in by_day_model[day].items():
            if v["labelled_calls"] >= 10 and v["labelled_fail"] >= 3 and (v["labelled_fail"] / v["labelled_calls"]) >= 0.20:
                gt_model_days.add((day, m))
        for tsig, tv in by_day_tool.get(day, {}).items():
            if tv["labelled_calls"] >= 10 and tv["labelled_fail"] >= 3 and (tv["labelled_fail"] / tv["labelled_calls"]) >= 0.25:
                gt_tool_days.add((day, tsig))

    # Run bbb-0.6 connect.wards.read_wards on model-day stream (decoupled from Esther 50-session gate)
    ws_arena = WardSettings(
        alpha=1e-3, min_fail_rate=0.15, min_failures=3, prior_calls=30.0,
        dynamic_z_zero=True, healthy_fail_cap=0.10, require_token_telemetry=True,
    )
    m_hist = []
    m_empty = 0
    m_mornings = 0
    det_fleet = set()
    det_model = set()
    xyz, cks = [], []

    for day in days:
        day_sess = sum(v["sessions"] for v in by_day_model[day].values())
        if day_sess > 0:
            m_mornings += 1
        agents_map = {}
        for m, v in by_day_model[day].items():
            lat = v["duration_s"] / max(v["sessions"], 1)
            unlab = max(0, v["tool_calls"] - v["labelled_calls"])
            if unlab > 0:
                xyz.append((float(unlab), lat, 1.0))
                cks.append(class2_key(SALT, (v["org"], "unlabelled")))
            if v["labelled_calls"] > 0:
                xyz.append((float(v["labelled_calls"]), lat, 1.0 - v["labelled_fail"] / v["labelled_calls"]))
                cks.append(class2_key(SALT, (v["org"], "labelled")))
                agents_map[m] = {
                    "calls": max(v["tool_calls"], v["labelled_calls"]),
                    "labelled_calls": v["labelled_calls"],
                    "errors": v["labelled_fail"],
                    "out_tokens": 0.0,
                    "ms": v["duration_s"] * 1000.0,
                    "actions_with": v["sessions"],
                }
        ledger = {"actions": max(day_sess, 1), "agents": agents_map}
        rows, rec = read_wards(ledger, {}, {}, m_hist, day, roster=(), ws=ws_arena)
        m_hist.append(rec)
        for r in rows:
            if r["state"] == "HOLLOW" and r["kind"] == "EMPTY":
                m_empty += 1
            if r["state"] == "BROKEN":
                det_fleet.add(day)
                det_model.add((day, r["agent"]))

    # Run bbb-0.6 connect.wards.read_wards on tool-level stream (Test 2)
    ws_tool = WardSettings(
        alpha=1e-3, min_fail_rate=0.20, min_failures=3, prior_calls=30.0,
        dynamic_z_zero=True, healthy_fail_cap=0.15, require_token_telemetry=True,
    )
    t_hist = []
    t_empty = 0
    det_tool = set()
    for day in days:
        tmap = by_day_tool.get(day, {})
        if not tmap:
            continue
        agents_map = {
            tsig: {
                "calls": max(tv["total_calls"], tv["labelled_calls"]),
                "labelled_calls": tv["labelled_calls"],
                "errors": tv["labelled_fail"],
                "out_tokens": 0.0,
                "ms": 0.0,
                "actions_with": tv["labelled_calls"],
            }
            for tsig, tv in tmap.items() if tv["labelled_calls"] > 0
        }
        ledger = {"actions": max(sum(v["calls"] for v in agents_map.values()), 1), "agents": agents_map}
        rows, rec = read_wards(ledger, {}, {}, t_hist, day, roster=(), ws=ws_tool)
        t_hist.append(rec)
        for r in rows:
            if r["state"] == "HOLLOW" and r["kind"] == "EMPTY":
                t_empty += 1
            if r["state"] == "BROKEN":
                det_tool.add((day, r["agent"]))

    oct_res = floor.assign_octants(xyz, cohort_keys=cks)
    fleet_hit = len(gt_fleet_days & det_fleet)
    model_hit = len(gt_model_days & det_model)
    tool_hit = len(gt_tool_days & det_tool)
    # Weakness 2: count the detections outside the ground truth, and show them beside the recall
    fleet_false = len(det_fleet - gt_fleet_days)
    model_false = len(det_model - gt_model_days)
    tool_false = len(det_tool - gt_tool_days)

    assert m_empty == 0 and t_empty == 0, (m_empty, t_empty)
    assert m_mornings == 195, m_mornings
    assert oct_res["populated"] == 8, oct_res["counts"]
    assert fleet_hit == len(gt_fleet_days) == 4, (fleet_hit, len(gt_fleet_days))
    assert model_hit >= 7, (model_hit, len(gt_model_days))
    assert tool_hit >= 12, (tool_hit, len(gt_tool_days))
    assert fleet_false <= ARENA_MAX_FALSE["fleet"], (fleet_false, len(det_fleet))
    assert model_false <= ARENA_MAX_FALSE["model_day"], (model_false, len(det_model))
    assert tool_false <= ARENA_MAX_FALSE["tool_day"], (tool_false, len(det_tool))
    prec = lambda hit, det: hit / len(det) if det else float("nan")
    print(
        f"ok  [7/8] Agent Arena 10k real integration: EMPTY={m_empty}/{t_empty}, "
        f"mornings={m_mornings}/195, fleet={fleet_hit}/{len(gt_fleet_days)}, "
        f"model-day={model_hit}/{len(gt_model_days)}, tool={tool_hit}/{len(gt_tool_days)}, octants={oct_res['populated']}/8; "
        f"false alarms fleet={fleet_false}/{len(det_fleet)} (precision {prec(fleet_hit, det_fleet):.2f}), "
        f"model-day={model_false}/{len(det_model)} ({prec(model_hit, det_model):.2f}), "
        f"tool={tool_false}/{len(det_tool)} ({prec(tool_hit, det_tool):.2f})"
    )


def _sign_test_independent(worst: dict, best: dict) -> tuple[int, int, fractions.Fraction]:
    """Two-sided exact sign test written apart from bbb.popper: plain floats, exact fractions,
    p = sum of every outcome no more likely than the one observed (Binomial(n, 1/2))."""
    common = sorted(set(worst) & set(best))
    b = sum(1 for k in common if float(best[k]) > float(worst[k]))
    a = sum(1 for k in common if float(worst[k]) > float(best[k]))
    n = a + b
    if n == 0:
        return b, a, fractions.Fraction(1)
    pmf = [fractions.Fraction(math.comb(n, i), 2 ** n) for i in range(n + 1)]
    return b, a, min(fractions.Fraction(1), sum(q for q in pmf if q <= pmf[b]))


def test_real_hal_taubench():
    with open(TAU_PER_TASK_PATH, "r", encoding="utf-8") as f:
        tau_pt = json.load(f)
    # Weakness 5: the truth is a recorded table (tests/truth_tau_sign_test.json), not the Buster's own function
    tau_truth = json.loads(TAU_TRUTH_PATH.read_text(encoding="utf-8"))["cohorts"]

    # Octants across all 2,350 graded tasks via bbb.floor.assign_octants
    t_xyz, t_cks, t_keys = [], [], []
    for r in (tau_pt["runs"] if isinstance(tau_pt, dict) else tau_pt):
        ck = class2_key(SALT, (r["scaffold"], r["model"]))
        for t in r["tasks"]:
            t_xyz.append((float(t["calls"]), float(t["completion_tokens"]), 1.0 - float(t["errors"]) / max(float(t["calls"]), 1.0)))
            t_cks.append(ck)
            t_keys.append((r["file"], t["task_id"]))
    oct_res = floor.assign_octants(t_xyz, cohort_keys=t_cks)
    assert oct_res["populated"] == 7, oct_res["counts"]
    oct_lookup = {k: int(o) for k, o in zip(t_keys, oct_res["octants"])}

    groups = collections.defaultdict(list)
    for r in (tau_pt["runs"] if isinstance(tau_pt, dict) else tau_pt):
        groups[(r["scaffold"], r["model"])].append(r)

    summary = {}
    for mode in ("sequential", "alternating"):
        s = popper.Settings(min_n_stratum=20, l2_first=True, split_mode=mode)
        winners_found = winners_total = nulls_held = nulls_total = wrong = aborts = fallback_b = 0
        for (scaf, mod), runs in sorted(groups.items()):
            if len({r["effort"] for r in runs}) < 2:
                continue
            arms = [{"setting": EFFORT_NUM[r["effort"]], "scores": {t["task_id"]: float(t["score"]) for t in r["tasks"]}} for r in runs]
            oct_by_arm = {EFFORT_NUM[r["effort"]]: {t["task_id"]: oct_lookup[(r["file"], t["task_id"])] for t in r["tasks"]} for r in runs}
            ck = class2_key(SALT, (scaf, mod))
            res = popper.evaluate_ab_cohort(arms, s, octants_by_arm=oct_by_arm, alpha=0.10, cohort_key=ck)
            if res["status"] == "WITHHELD_THIN_DATA":
                aborts += 1
            if res["level"] == "Level_B_class2_l2_first_fallback":
                fallback_b += 1

            # Determine paired truth
            best_r = max(runs, key=lambda r: (r["accuracy"], EFFORT_NUM[r["effort"]]))
            worst_r = min(runs, key=lambda r: (r["accuracy"], EFFORT_NUM[r["effort"]]))
            w_sc = {t["task_id"]: t["score"] for t in worst_r["tasks"]}
            b_sc = {t["task_id"]: t["score"] for t in best_r["tasks"]}
            rec = tau_truth[f"{scaf}|{mod}"]
            b_w, a_w, p_ind = _sign_test_independent(w_sc, b_sc)
            assert (rec["worst_effort"], rec["best_effort"], rec["best_wins"], rec["worst_wins"]) == (
                worst_r["effort"], best_r["effort"], b_w, a_w), (scaf, mod, rec)
            assert abs(float(p_ind) - rec["p"]) < 1e-12, (scaf, mod, float(p_ind), rec["p"])
            # the Buster's function must agree with the record, or the suite fails
            pb, pa, p_bb = popper.exact_paired_sign_test(w_sc, b_sc)
            assert (pb, pa) == (b_w, a_w) and abs(p_bb - rec["p"]) < 1e-12, (scaf, mod, pb, pa, p_bb, rec["p"])
            truth = rec["truth"]

            if truth == "no clear winner":
                nulls_total += 1
                if res["call"] == "no fix":
                    nulls_held += 1
                else:
                    wrong += 1
            else:
                winners_total += 1
                if res["call"] == truth:
                    winners_found += 1
                elif res["call"] != "no fix":
                    wrong += 1
        summary[mode] = (winners_found, winners_total, nulls_held, nulls_total, wrong, aborts, fallback_b)

    seq = summary["sequential"]
    alt = summary["alternating"]
    assert seq[:6] == (2, 3, 11, 11, 0, 0), seq
    assert alt[:6] == (3, 3, 11, 11, 0, 0), alt
    assert seq[6] == 11 and alt[6] == 11, (seq[6], alt[6])
    print(
        f"ok  [8/8] HAL tau-bench real integration: seq={seq[0]}/{seq[1]} winners ({seq[2]}/{seq[3]} nulls, 0 wrong, 0 aborts), "
        f"alt={alt[0]}/{alt[1]} winners ({alt[2]}/{alt[3]} nulls, 0 wrong, 0 aborts), "
        f"Level_B fallback={seq[6]}/14, octants={oct_res['populated']}/8, truth from recorded table"
    )


if __name__ == "__main__":
    t0 = time.perf_counter()
    test_version_and_floor_backcompat()
    test_fortran_parity()
    test_zero_content_leak_adversarial()
    test_popper_stratified_and_split_modes()
    test_real_hal_gaia()
    test_real_ai_village()
    test_real_agent_arena()
    test_real_hal_taubench()
    print(f"all 8 bbb-0.6 verification suites passed in {time.perf_counter() - t0:.2f} s")
