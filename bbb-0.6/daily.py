"""The daily reading — prevention, not autopsy.

Two days of the same synthetic agent (demo.py). On day 2 one driver drifts:
the agent slowly moves lever 29 away from its best setting. Nothing has
broken yet; the outcome only slips. The question is whether the reading sees
it the morning after, before anyone would open an autopsy.

Each action is a Class 1 object. The two days are the two takes of one
NUCLEUS floor. The Black Box Buster reads each day on its own (drives,
ladder, fix), and the nucleus reads the two days together (Z-ZERO of each
day, the cycloid between them, Esmeralda's admission, ESTHER's invariants)
and draws the surface the human looks at.
"""
from __future__ import annotations

import pathlib
import secrets

import numpy as np

import demo
from bbb import popper
from bbb.crowns import Esther
from bbb.floor import daily_reading, to_floor
from bbb.sidecar import Observation, Sidecar, anon

HERE = pathlib.Path(__file__).resolve().parent
PER_DAY = 800
DRIFT = 0.9                                   # day 2: lever 29 moves 0.9 sd away from its best


def day_record(seed, drift):
    rng = np.random.default_rng(seed)
    G = np.clip(rng.normal(0, 1, (PER_DAY, demo.NC)), -demo.LIMIT, demo.LIMIT)
    k = list(demo.DRIVERS).index(29)
    G[:, 29] = np.clip(G[:, 29] - np.sign(demo.OPT[k]) * drift, -demo.LIMIT, demo.LIMIT)
    G[:, demo.PIN] = np.minimum(G[:, demo.PIN], demo.CAP)
    G[:, demo.BLIND] = 0.0
    return G, demo.truth(G) + rng.normal(0, demo.NOISE, PER_DAY)


class TwoDays:
    def __init__(self, days):
        self.days = days

    def read(self):
        for n, (lo, hi) in demo.FENCE.items():
            yield ("fence_lo", 0, 0, n, lo)
            yield ("fence_hi", 0, 0, n, hi)
        for d, (G, Y) in enumerate(self.days):
            X = demo.M + demo.S * G
            for i in range(PER_DAY):
                t = d * PER_DAY + i
                for c in range(demo.NC):
                    yield ("reading", t, int(demo.LEVEL[c]), demo.NAMES[c], float(X[i, c]))
                yield ("outcome", t, 1, "quality", float(Y[i]))


def part(obs, a, b):
    return Observation(obs.keys, obs.levels, obs.X[a:b], obs.y[a:b], obs.t[a:b],
                       obs.lo, obs.hi, obs.refused, obs.dropped)


def main():
    salt = secrets.token_bytes(32)
    days = [day_record(101, 0.0), day_record(202, DRIFT)]
    obs = Sidecar(TwoDays(days), salt).observe().observation()
    name = {anon(salt, n): n for n in demo.NAMES}

    readings = []
    for d in range(2):
        o = part(obs, d * PER_DAY, (d + 1) * PER_DAY)
        r = popper.examine(o, popper.Settings(present="median"))
        Esther().verify(r, o)
        readings.append((o, r))

    day = (np.arange(len(obs.y)) >= PER_DAY).astype(int)
    surface = HERE / "outbox" / "agent_two_days_surface.html"
    surface.parent.mkdir(exist_ok=True)
    nuc = daily_reading(to_floor(obs, readings[1][1], day, ["day 1", "day 2"]), surface=surface)

    print("DAILY READING · two days of the same agent · each action a Class 1 object")
    print(f"outcome, mean per action      day 1 {days[0][1].mean():+.3f} · day 2 {days[1][1].mean():+.3f}")
    print(f"NUCLEUS Z-ZERO                day 1 {nuc['Z-ZERO'][0]:.4f} → day 2 {nuc['Z-ZERO'][1]:.4f}"
          f"  (τ {nuc['tau']:.4f}) · cycloid {[round(p, 4) for p in nuc['path']]}")
    held = sum(1 for _, ok in nuc["esther"] if ok is True)
    print(f"Esmeralda admitted {nuc['admit']['objects']} actions on {nuc['admit']['takes']} takes · "
          f"ESTHER {held}/{len(nuc['esther'])} checks hold (Canon 07 measure: INCOMPLET in the nucleus)")

    print("\nladder, day 1 → day 2 (rank by what each lever could still add from the day's typical setting)")
    lad = [{lv["ch"]: lv for lv in r.ladder} for _, r in readings]
    keys = sorted(set(lad[0]) | set(lad[1]), key=lambda k: lad[1].get(k, {"could_rank": 99})["could_rank"])
    for k in keys:
        a, b = lad[0].get(k), lad[1].get(k)
        ra = f"#{a['could_rank']:<2}" if a else " – "
        rb = f"#{b['could_rank']:<2}" if b else " – "
        ga = a["could_gain_inside"] if a else 0.0
        gb = b["could_gain_inside"] if b else 0.0
        mark = "  ← climbing" if a and b and b["could_rank"] < a["could_rank"] and gb > ga + 0.2 else ""
        print(f"  {name[k]:<17} {ra} → {rb}  could add {ga:+.2f} → {gb:+.2f}{mark}")

    for d, (_, r) in enumerate(readings, 1):
        moves = {name[m["ch"]]: m for m in (r.fix or {}).get("moves", [])}
        m29 = moves.get("L2_param_029")
        print(f"day {d} fix    {len(moves)} moves"
              + (f" · L2_param_029 {m29['from_u']:+.2f} → {m29['to_u']:+.2f} (standard units)" if m29 else ""))
    print(f"\nsurface for the human → {surface.relative_to(HERE)}")


if __name__ == "__main__":
    main()
