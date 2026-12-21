"""The bridge to NUCLEUS v2.1 — a layer, not a rewrite (Standing Rule: structure
fixed, layers push in). The nucleus in nucleus/ is Claude's deposit of 14 Dec
2026, vendored unchanged (its SHA256SUMS are checked by build.sh).

The agent's record becomes one HUB floor of kind "cols", the format the
nucleus and the HUB engine already read:

  Class 1   each action: one decision of the agent (Éric, 16 Dec 2026)
  takes     the days: every action lives in the take of its own day,
            T0 = the earlier day, T1 = the later one
  analyses  the outcome (the client's own metric) and the top levers of the
            ladder, in standard units u [=(x−mean)/sd] so no raw scale leaves
  attributes the nine analyses on the nine attributes, km on the tenth
  Class 2   time containers (blocks of consecutive actions) AND optional
            hashed structural Class 2 cohorts (HMAC-SHA256[:16] keys) with
            canonical (X, Y, Z) 8-octant concentration (O0..O7) in bbb-0.6

Esmeralda (the nucleus's own) admits the floor and names every hole; ESTHER
(the nucleus's own) verifies its invariants; the nucleus gives the Z-ZERO of
each day, the zones, the cycloid T0 → T1 and the surface the human looks at.
That is the daily reading: prevention, not autopsy.
"""
from __future__ import annotations

import importlib
import pathlib
import sys
from typing import Mapping, Sequence

import numpy as np

from . import core
from .sidecar import ContentRefused, validate_key, weigh

NUCLEUS = pathlib.Path(__file__).resolve().parent.parent / "nucleus"

OCTANT_LABELS = tuple(
    f"O{i}({'+' if i & 4 else '-'},{'+' if i & 2 else '-'},{'+' if i & 1 else '-'})"
    for i in range(8)
)


def _nucleus():
    if str(NUCLEUS) not in sys.path:
        sys.path.insert(0, str(NUCLEUS))
    return importlib.import_module("um_agents")


def octant_index(x, y, z, x_ref, y_ref, z_ref) -> int:
    """Map a finite real telemetry triplet (X, Y, Z) relative to its Class 2
    reference Z-ZERO_c2 = (x_ref, y_ref, z_ref) onto canonical octant 0..7.
    Bit 2 = (X >= x_ref), Bit 1 = (Y >= y_ref), Bit 0 = (Z >= z_ref); ties -> '+'.
    """
    dx = weigh(x) - weigh(x_ref)
    dy = weigh(y) - weigh(y_ref)
    dz = weigh(z) - weigh(z_ref)
    return ((1 if dx >= 0.0 else 0) << 2) | ((1 if dy >= 0.0 else 0) << 1) | (1 if dz >= 0.0 else 0)


def octant_label(idx: int) -> str:
    """Canonical label O0(-,-,-) .. O7(+,+,+) for octant index 0..7."""
    if not isinstance(idx, (int, np.integer)) or not (0 <= int(idx) <= 7):
        raise ValueError(f"octant index must be in 0..7, got {idx}")
    return OCTANT_LABELS[int(idx)]


def assign_octants(xyz, cohort_keys: Sequence[str] | None = None) -> dict:
    """Assign each Class 1 point (X=volume, Y=output/latency/cost, Z=reliability)
    to one of the 8 cardinal octants O0..O7 relative to its Class 2 cohort median
    reference Z-ZERO_c2 = (median(X), median(Y), median(Z)).

    Enforces Rule of Purity: every numeric entry is gated by weigh() and every
    cohort key is gated by validate_key() (16-char lowercase hex HMAC).
    """
    rows = []
    for row in xyz:
        if isinstance(row, (str, bytes, dict)) or len(row) != 3:
            raise ContentRefused("each telemetry point must be a 3-element numeric tuple (X, Y, Z)")
        rows.append((weigh(row[0]), weigh(row[1]), weigh(row[2])))
    n = len(rows)
    if n == 0:
        return {
            "octants": np.zeros(0, dtype=int),
            "counts": {lbl: 0 for lbl in OCTANT_LABELS},
            "populated": 0,
            "refs": {},
        }
    arr = np.asarray(rows, dtype=float)
    if cohort_keys is None:
        keys = ["0" * 16] * n
    else:
        if len(cohort_keys) != n:
            raise ValueError(f"cohort_keys length ({len(cohort_keys)}) != xyz length ({n})")
        keys = [validate_key(k) for k in cohort_keys]

    by_cohort: dict[str, list[int]] = {}
    for i, ck in enumerate(keys):
        by_cohort.setdefault(ck, []).append(i)

    refs: dict[str, tuple[float, float, float]] = {}
    octs = np.empty(n, dtype=int)
    counts = [0] * 8
    for ck, idxs in by_cohort.items():
        sub = arr[idxs]
        rx = float(np.median(sub[:, 0]))
        ry = float(np.median(sub[:, 1]))
        rz = float(np.median(sub[:, 2]))
        refs[ck] = (rx, ry, rz)
        for i in idxs:
            oi = octant_index(arr[i, 0], arr[i, 1], arr[i, 2], rx, ry, rz)
            octs[i] = oi
            counts[oi] += 1

    count_map = {OCTANT_LABELS[i]: counts[i] for i in range(8)}
    return {
        "octants": octs,
        "counts": count_map,
        "populated": sum(1 for c in counts if c > 0),
        "refs": refs,
    }


def to_floor(
    obs,
    reading,
    day,
    labels,
    block=50,
    analyses=8,
    name="Black Box Buster · agent",
    cohorts: Mapping[str, Sequence[str]] | None = None,
    cohort_types: Mapping[str, str] | None = None,
    telemetry_xyz=None,
):
    """obs: the anonymous observation; reading: popper's reading (for the ladder);
    day: take index of every action (0 … f−1); labels: one label per take.

    bbb-0.6 optional structural Class 2 layers:
      cohorts       mapping {layer_id: [hmac16_key, ...]} aligned with obs.y
      cohort_types  optional mapping {layer_id: human_label}
      telemetry_xyz optional (n_actions, 3) finite numeric (X, Y, Z) for 8-octant metadata

    When cohorts=None and telemetry_xyz=None, returns byte-identical structure to bbb-0.5.
    """
    pos = core.position(np.column_stack([obs.X, obs.y]))
    u = pos["u"]
    key_col = {k: c for c, k in enumerate(obs.keys)}
    top = [lv["ch"] for lv in sorted(reading.ladder, key=lambda lv: lv["now_rank"])][:analyses]
    cols = ["outcome"] + top
    idx = [u.shape[1] - 1] + [key_col[k] for k in top]
    f = len(labels)
    n = len(obs.y)
    nblock = int(np.ceil(n / block))

    ctype = {"block": {"label": f"block of {block} actions"}}
    layers_on = ["block"]
    c2 = [{"ty": "block", "name": f"actions {b * block + 1}–{min((b + 1) * block, n)}"}
          for b in range(nblock)]
    extra_c2_per_action: list[list[int]] = [[] for _ in range(n)]
    primary_cohort_keys: list[str] | None = None

    if cohorts is not None:
        if not isinstance(cohorts, Mapping):
            raise ContentRefused("cohorts must be a mapping of layer_id -> sequence of hashed keys")
        for ty, key_seq in cohorts.items():
            if not isinstance(ty, str) or not ty or ty == "block":
                raise ContentRefused(f"invalid structural cohort layer id: {ty!r}")
            if len(key_seq) != n:
                raise ValueError(f"cohort layer {ty!r} length ({len(key_seq)}) != n_actions ({n})")
            validated = [validate_key(k) for k in key_seq]
            if primary_cohort_keys is None:
                primary_cohort_keys = validated
            lbl = (cohort_types or {}).get(ty, f"Class 2 cohort ({ty})")
            ctype[ty] = {"label": lbl}
            layers_on.append(ty)
            key_to_c2_idx: dict[str, int] = {}
            for i, k in enumerate(validated):
                if k not in key_to_c2_idx:
                    key_to_c2_idx[k] = len(c2)
                    c2.append({"ty": ty, "name": k})
                extra_c2_per_action[i].append(key_to_c2_idx[k])

    t = []
    for i in range(n):
        vals = [None if not np.isfinite(u[i, j]) else round(float(u[i, j]), 6) for j in idx]
        st = [None] * f
        st[int(day[i])] = vals
        c2_ids = [i // block] + extra_c2_per_action[i] if extra_c2_per_action[i] else [i // block]
        t.append({"s": f"a{i:06d}", "st": st, "c2": c2_ids})

    slots = (cols * 9)[:9]
    data = {
        "dates": list(labels), "two": f == 2, "cols": cols,
        "lines": [{"id": "outcome", "label": "outcome (client's own metric)"}]
                 + [{"id": k, "label": f"lever #{r} (ladder)"} for r, k in enumerate(top, 1)],
        "assign": slots + ["km"],
        "ctype": ctype,
        "layersOn": layers_on,
        "c2": c2,
        "t": t,
    }

    if telemetry_xyz is not None:
        if len(telemetry_xyz) != n:
            raise ValueError(f"telemetry_xyz length ({len(telemetry_xyz)}) != n_actions ({n})")
        oct_res = assign_octants(telemetry_xyz, cohort_keys=primary_cohort_keys)
        data["octants"] = {
            "counts": oct_res["counts"],
            "populated": oct_res["populated"],
        }

    return {
        "id": "bbb-agent", "kind": "cols", "name": name,
        "data": data,
    }


def daily_reading(sysd, surface=None):
    """Run the floor through the nucleus, unchanged: Esmeralda admits, the core
    reads, ESTHER verifies. Returns what the human needs for the day."""
    um = _nucleus()
    fl = um.Floor(sysd)
    t0, t1 = 0, fl.f - 1
    rep = um.Esmeralda("Esmeralda", "steward").admit(fl, t0, t1)
    if not rep.get("ok"):
        raise ValueError("Esmeralda refused the floor: " + str(rep.get("refused", rep)))
    R = um.run(fl, t0, t1)
    checks = um.Esther("ESTHER", "verifier").verify(R)
    if surface:
        um.write_surface(R, str(surface))
    zz = [um.none(R.zz[t0]), um.none(R.zz[t1])]
    out = {
        "T0": fl.dates[t0], "T1": fl.dates[t1], "Z-ZERO": zz,
        "path": [um.L.um_cycloid(zz[0] or 0.0, zz[1] or 0.0, s / 5) for s in range(6)],
        "tau": um.L.um_tau(), "admit": rep, "esther": checks,
    }
    if isinstance(sysd.get("data"), dict) and "octants" in sysd["data"]:
        out["octants"] = sysd["data"]["octants"]
    return out
