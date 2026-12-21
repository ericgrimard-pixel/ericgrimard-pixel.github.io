"""The wards — who in the court is awake, asleep, broken or hollow.

Runs inside the client's walls, beside bbb-connect, because only there are
the agents' names known. It reads two things and nothing else:

  the ledger   how many calls each agent took, how many failed, how many
               tokens it gave back, how long it took (the OTel tap keeps it)
  the reading  what one call to each agent, and one failure of each agent,
               does to the outcome (the Buster's witnesses, bbb/popper.py)

and compares today with each agent's causal healthy history.

bbb-0.6 upgrades (general numeric rules; zero agent- or date-specific overrides):
  - Healthy-only rolling Z-ZERO(t) yardstick (W = 10 healthy mornings)
  - Class 4 floor-relative robust MAD 5-sigma EMPTY gate
  - Schema-aware EMPTY gate (disabled when telemetry carries no token channel)
  - Label-present denominator support for partial-label streams (BROKEN)
  - Decoupled from Esther's FIX batch halt: runs on every active morning (n >= 1)

States, one per agent:

  AWAKE          called, and well
  ASLEEP         not called today, though it was called often enough
                 before that silence cannot be chance; well when last seen.
                 MISSED when its calls helped the outcome then: its sleep
                 may cost, and only the human knows whether it was put to
                 sleep on purpose. FOLLOWS when every agent that used to
                 call it is down today: the cause is above it
  QUIET          not called today, but too rarely called before to tell
                 sleep from chance
  BROKEN         called, and failing more than it did (or more than the
                 court does). UNREACHABLE when every call fails
  HOLLOW         called, no failure recorded, yet not doing its work:
                   EMPTY   it gives back next to nothing
                   SILENT  it gives back as usual, but each call now costs
                           the outcome where it used to help or hold —
                           the agent is missing a beat
  NEVER SEEN     on the roster, never called in any reading: asleep or
                 absent cannot be told apart — INCOMPLETE (Canon 04)
"""
from __future__ import annotations

import json
import math
import pathlib
from dataclasses import dataclass


@dataclass
class WardSettings:
    min_expected: float = 5.0          # calls expected under the old rate before silence means sleep
    alpha: float = 1e-4                # a failure excess must be this unlikely under the old rate
    min_fail_rate: float = 0.05        # ... and at least 5 % of today's calls
    min_failures: int = 3
    prior_calls: float = 50.0          # weight of the court's rate in an agent's own failure baseline
    empty_share: float = 0.25          # gives back a quarter or less of what it used to: EMPTY
    min_calls: int = 10                # calls today before a change of effect is read
    z_drop: float = 3.0                # SILENT: effect per call fell this many sd (its own witnesses)
    z_court: float = 3.5               # ... and this many robust sd below the court's own change
    min_court: int = 8                 # agents needed to read the court's change
    z_help: float = 2.0                # MISSED: its calls helped this many sd above zero
    # bbb-0.6 general numeric extensions
    rolling_window: int = 10           # causal window of last W healthy mornings
    z_rel_empty: float = 7.0           # robust MAD-normalized floor-relative z-score gate for EMPTY
    mad_sigma_floor: float = 0.25      # minimum log-scale robust sigma (~28 % daily variance floor)
    near_empty_tpc: float = 15.0       # genuine near-empty collapse guard (tokens/call)
    near_empty_base: float = 30.0      # healthy median tokens/call required for near-empty guard
    dynamic_z_zero: bool = True        # healthy-only rolling Z-ZERO(t) for BROKEN baseline
    healthy_fail_cap: float | None = None  # max fail rate to enter healthy history (default: min_fail_rate / 2)
    require_token_telemetry: bool = True   # schema-aware EMPTY gate


def _poisson_tail(k, lam):
    """P(X >= k) for X ~ Poisson(lam)."""
    if k <= 0:
        return 1.0
    if lam <= 0:
        return 0.0
    if k > lam + 10.0 * math.sqrt(max(lam, 1.0)) + 25.0:
        return 0.0
    term = math.exp(-lam)
    cdf = term
    for i in range(1, k):
        term *= lam / i
        cdf += term
        if cdf >= 1.0:
            return 0.0
    return max(0.0, 1.0 - cdf)


def _median(vals):
    s = sorted(vals)
    m = len(s)
    if m == 0:
        return 0.0
    mid = m // 2
    return float(s[mid]) if m % 2 == 1 else 0.5 * (s[mid - 1] + s[mid])


def _eff(effects, names_to_key, lever):
    k = names_to_key.get(lever)
    return effects.get(k) if k else None


def _eval_calls(v):
    """Denominator for BROKEN failure rate: labelled_calls when partial labels exist, else calls."""
    return int(v["labelled_calls"]) if "labelled_calls" in v else int(v["calls"])


def _floor_z0_log_tpc(agents_map):
    """Class 4 floor center Z-ZERO_floor(t) = median(log1p(out_tokens / calls)) across active agents."""
    tpcs = [math.log1p(v.get("out_tokens", 0.0) / v["calls"])
            for v in agents_map.values() if v.get("calls", 0) > 0]
    return _median(tpcs) if tpcs else 0.0


def _has_token_telemetry(ledger, history, ws: WardSettings) -> bool:
    """Schema-aware EMPTY gate: False if schema declares no token channel or no tokens ever logged."""
    if not ws.require_token_telemetry:
        return True
    explicit = ledger.get("has_token_telemetry", None)
    if explicit is not None:
        return bool(explicit)
    if any(v.get("out_tokens", 0.0) > 0 for v in ledger.get("agents", {}).values()):
        return True
    return any(v.get("out_tokens", 0.0) > 0 for h in history for v in h.get("agents", {}).values())


def read_wards(ledger, effects, names_to_key, history, day, roster=(), ws: WardSettings = WardSettings()):
    """One morning's wards. Runs on every active morning (decoupled from Esther's
    FIX batch halt). Returns (rows, record) — rows for the box and the FLAG,
    record to keep for tomorrow (inside the client's walls)."""
    N = max(int(ledger["actions"]), 1)
    agents = ledger["agents"]
    seen_before = {a for h in history for a, v in h["agents"].items() if v["calls"] > 0}
    everyone = sorted(set(agents) | seen_before | set(roster))

    has_tokens = _has_token_telemetry(ledger, history, ws)
    z0_floor_t1 = _floor_z0_log_tpc(agents) if has_tokens else 0.0
    fail_cap = ws.healthy_fail_cap if ws.healthy_fail_cap is not None else (ws.min_fail_rate / 2.0)

    def _is_healthy_for_broken(v):
        ec = _eval_calls(v)
        if ec <= 0:
            return False
        if ws.dynamic_z_zero:
            return v.get("state") in ("AWAKE", None) and (int(v["errors"]) / ec) < fail_cap
        return v.get("state") != "BROKEN"

    # The court's failure rate: on healthy past days, or healthy peers today (leave-one-out)
    past_calls = sum(_eval_calls(v) for h in history for v in h["agents"].values() if _is_healthy_for_broken(v))
    past_errs = sum(int(v["errors"]) for h in history for v in h["agents"].values() if _is_healthy_for_broken(v))

    today_healthy_calls = 0
    today_healthy_errs = 0
    for v in agents.values():
        ec = _eval_calls(v)
        ev = int(v["errors"])
        if ec > 0 and (not ws.dynamic_z_zero or (ev / ec) < ws.min_fail_rate):
            today_healthy_calls += ec
            today_healthy_errs += ev

    def last_good(a):
        return next((dict(h["agents"][a], day=h["day"], actions=h["actions"]) for h in reversed(history)
                     if a in h["agents"] and h["agents"][a]["calls"] > 0
                     and h["agents"][a].get("state") in ("AWAKE", None)), None)

    def healthy_token_window(a):
        """Causal rolling window of the last W healthy mornings for agent a."""
        out = []
        for h in history:
            v = h["agents"].get(a)
            if not v:
                continue
            nc = int(v["calls"])
            ne = int(v["errors"])
            ok = nc - ne
            if nc >= ws.min_failures and ok > 0 and v.get("state") in ("AWAKE", None):
                tpc_h = v.get("out_tokens", 0.0) / ok
                hz0 = h.get("floor_z0_log_tpc")
                if hz0 is None:
                    hz0 = _floor_z0_log_tpc(h["agents"])
                out.append((tpc_h, math.log1p(tpc_h) - hz0, h["day"]))
        return out[-ws.rolling_window:] if ws.rolling_window > 0 else out

    # The court's own change since each agent's last good day (SILENT ward)
    changes = []
    for a in agents:
        b, now = last_good(a), _eff(effects, names_to_key, f"agent:{a}")
        if b and b.get("eff_call") and now and agents[a]["calls"] >= ws.min_calls:
            changes.append(now["per_unit"] - b["eff_call"]["per_unit"])
    if len(changes) >= ws.min_court:
        med = _median(changes)
        mad = 1.4826 * _median([abs(c - med) for c in changes])
    else:
        med, mad = 0.0, None

    rows = []
    record = {
        "day": day,
        "actions": N,
        "floor_z0_log_tpc": z0_floor_t1,
        "has_token_telemetry": has_tokens,
        "agents": {},
    }

    for a in everyone:
        t = agents.get(a, {"calls": 0, "errors": 0, "out_tokens": 0.0, "ms": 0.0, "actions_with": 0})
        n, e = int(t["calls"]), int(t["errors"])
        n_eval = _eval_calls(t)
        e_call = _eff(effects, names_to_key, f"agent:{a}")
        e_fail = _eff(effects, names_to_key, f"errors:{a}")
        base = last_good(a)
        last = next((dict(h["agents"][a], day=h["day"]) for h in reversed(history) if a in h["agents"]), None)
        row = {"agent": a, "calls": n, "errors": e, "state": "AWAKE", "kind": "", "detail": "", "cost": 0.0}

        if n == 0:
            if base is None:
                if a in seen_before:
                    row.update(state="QUIET", detail="not called today; never seen well before")
                else:
                    row.update(state="NEVER SEEN",
                               detail="on the roster, never called in any reading: asleep or absent "
                                      "cannot be told apart — INCOMPLETE")
            else:
                rate = base["calls"] / max(base["actions"], 1)
                expect = rate * N
                if expect < ws.min_expected:
                    row.update(state="QUIET",
                               detail=f"not called today; {expect:.1f} calls expected at its old rate — "
                                      "too rare to tell sleep from chance")
                else:
                    row.update(state="ASLEEP",
                               detail=f"not called today; {expect:.0f} calls expected at its rate on "
                                      f"{base['day']}, where it was well")
                    be = base.get("eff_call")
                    if be and be["per_unit"] - ws.z_help * be["sd"] > 0:
                        cost = rate * be["per_unit"]
                        row.update(kind="MISSED", cost=cost,
                                   detail=row["detail"] + f"; each call then added {be['per_unit']:+.3f} "
                                          f"to the outcome — its sleep may cost about {cost:.3f} per action. "
                                          "Asleep on purpose, or gone without a trace? Only the human knows")
            if row["state"] == "ASLEEP":
                silent = [h["day"] for h in history if h["day"] > base["day"]
                          and h["agents"].get(a, {"calls": 0})["calls"] == 0]
                if silent:
                    row["detail"] += f" (silent since {silent[0]})"
        else:
            # Healthy-only rolling Z-ZERO(t) failure baseline, pulled toward healthy court prior
            if past_calls > 0:
                p_court = past_errs / past_calls
            else:
                in_pool = n_eval > 0 and (not ws.dynamic_z_zero or (e / n_eval) < ws.min_fail_rate)
                c_loo = max(today_healthy_calls - (n_eval if in_pool else 0), 1)
                e_loo = max(today_healthy_errs - (e if in_pool else 0), 0)
                p_court = e_loo / c_loo

            hn = sum(_eval_calls(h["agents"][a]) for h in history
                     if a in h["agents"] and _is_healthy_for_broken(h["agents"][a]))
            he = sum(int(h["agents"][a]["errors"]) for h in history
                     if a in h["agents"] and _is_healthy_for_broken(h["agents"][a]))
            p0 = max((he + ws.prior_calls * p_court) / (hn + ws.prior_calls), 1e-4)
            p_tail = _poisson_tail(e, n_eval * p0) if n_eval > 0 else 1.0
            ok_calls = n - e
            per_ok = t.get("out_tokens", 0.0) / max(ok_calls, 1)

            if n_eval >= ws.min_failures and e == n_eval:
                row.update(state="BROKEN", kind="UNREACHABLE",
                           detail=f"every one of its {n_eval} calls failed today")
            elif n_eval > 0 and e >= ws.min_failures and (e / n_eval) >= ws.min_fail_rate and p_tail < ws.alpha:
                row.update(state="BROKEN",
                           detail=f"{e} of {n_eval} calls failed ({100 * e / n_eval:.0f} %) against "
                                  f"{100 * p0:.1f} % expected")
            elif has_tokens and ok_calls >= ws.min_failures:
                w = healthy_token_window(a)
                if w:
                    med_tpc = _median([x[0] for x in w])
                    rel_series = [x[1] for x in w]
                    med_rel = _median(rel_series)
                    mad_rel = _median([abs(rv - med_rel) for rv in rel_series])
                    sigma_rel = max(1.4826 * mad_rel, ws.mad_sigma_floor)
                    r_t1 = math.log1p(per_ok) - z0_floor_t1
                    rel_shift = r_t1 - med_rel
                    z_rel = rel_shift / sigma_rel
                    raw_ratio = per_ok / max(med_tpc, 1e-6)
                    adj_ratio = math.exp(rel_shift)
                    severe_drop = (raw_ratio <= ws.empty_share and adj_ratio <= ws.empty_share
                                   and z_rel <= -ws.z_rel_empty)
                    near_empty = (med_tpc >= ws.near_empty_base and per_ok < ws.near_empty_tpc
                                  and z_rel <= -ws.z_rel_empty)
                    if severe_drop or near_empty:
                        row.update(
                            state="HOLLOW", kind="EMPTY",
                            detail=f"answers without failing, but gives back {per_ok:.0f} tokens per call "
                                   f"(W{len(w)} healthy med {med_tpc:.0f}, z_rel={z_rel:+.2f})",
                        )
            if row["state"] == "AWAKE" and base and n >= ws.min_calls and e_call and base.get("eff_call"):
                be = base["eff_call"]
                drop = e_call["per_unit"] - be["per_unit"]
                z = drop / math.sqrt(e_call["sd"] ** 2 + be["sd"] ** 2 + 1e-300)
                zc = (drop - med) / mad if mad else None
                if z <= -ws.z_drop and e_call["per_unit"] < 0 and (zc is None or zc <= -ws.z_court):
                    row.update(state="HOLLOW", kind="SILENT",
                               detail=f"answers as usual, no failure recorded, but each call now moves the "
                                      f"outcome {e_call['per_unit']:+.3f} (was {be['per_unit']:+.3f} on "
                                      f"{base['day']}; {abs(z):.1f} sd"
                                      + (f", {abs(zc):.1f} sd apart from the court's own change"
                                         if zc is not None else ", court too small to compare")
                                      + ") — missing a beat")

            if row["state"] == "BROKEN" and e_fail and e_fail["per_unit"] + 2 * e_fail["sd"] < 0:
                row["cost"] = -e_fail["per_unit"] * e / N
                row["detail"] += f"; each failure costs {-e_fail['per_unit']:.3f} of the outcome"
            elif row["state"] == "BROKEN":
                row["cost"] = 0.0
                row["detail"] += "; its failures' cost on the outcome is not read apart from zero"
            if row["kind"] == "SILENT":
                row["cost"] = (base["eff_call"]["per_unit"] - e_call["per_unit"]) * n / N
            if row["kind"] == "EMPTY" and e_call and base and base.get("eff_call"):
                row["cost"] = max(0.0, (base["eff_call"]["per_unit"] - e_call["per_unit"]) * n / N)
            if row["state"] == "AWAKE" and last is not None and last["calls"] == 0:
                row["detail"] = "woke today"

        rec_entry = {
            **{k: t.get(k, 0) for k in ("calls", "errors", "out_tokens", "ms", "actions_with")},
            "callers": t.get("callers", {}),
            "eff_call": e_call, "eff_fail": e_fail, "state": row["state"],
        }
        if "labelled_calls" in t:
            rec_entry["labelled_calls"] = int(t["labelled_calls"])
        record["agents"][a] = rec_entry
        row["_callers"] = (base or {}).get("callers", {})
        rows.append(row)

    # An agent asleep because every agent that used to call it is down today
    # follows them: the cause is above it, not in it
    state = {r["agent"]: r["state"] for r in rows}
    for r in rows:
        callers = [b for b, m in r.pop("_callers").items() if m > 0 and b in state]
        if r["state"] == "ASLEEP" and callers and all(state[b] not in ("AWAKE", "HOLLOW") for b in callers):
            r["kind"] = "FOLLOWS"
            r["follows"] = callers
            r["detail"] = f"not called today; every agent that called it is down too ({', '.join(callers)}) — "                           "it follows them, the cause is above it"
    order = {"BROKEN": 0, "HOLLOW": 1, "ASLEEP": 2, "NEVER SEEN": 3, "QUIET": 4, "AWAKE": 5}
    rows.sort(key=lambda r: (order[r["state"]], r["kind"] == "FOLLOWS", -r["cost"], r["agent"]))
    return rows, record


def flag(rows, key_of):
    """The FLAG line for the human: keys only, never a name (the client's
    adapter turns them back into names)."""
    out = [{"ch": key_of(f"agent:{r['agent']}"), "state": r["state"], "kind": r["kind"],
            "calls": r["calls"], "failed": r["errors"], "cost_per_action": round(r["cost"], 4),
            **({"follows": [key_of(f"agent:{b}") for b in r["follows"]]} if r.get("follows") else {})}
           for r in rows if r["state"] not in ("AWAKE", "QUIET")]
    if not out:
        return None
    return {"type": "wards",
            "note": "who in the court is asleep, broken or hollow today, against each agent's causal "
                    "healthy baseline; asleep is not broken, and only the human knows which sleep was meant",
            "agents": out}


def load_history(home, day):
    d = pathlib.Path(home) / "wards"
    if not d.exists():
        return []
    return [json.loads(p.read_text()) for p in sorted(d.glob("*.json")) if p.stem < day]


def keep(home, record):
    d = pathlib.Path(home) / "wards"
    d.mkdir(exist_ok=True)
    (d / f"{record['day']}.json").write_text(json.dumps(record))
