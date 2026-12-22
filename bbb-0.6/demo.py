"""End-to-end run on a synthetic client agent with 128 parameters.

The client's agent (hidden truth, known only to this demo):
  - 8 driver channels, each with its own best setting
  - channel 17 helps more and more, but the agent's boundary caps it,
    and the agent sits pressed against that cap
  - channel 42 matters, but the agent never moves it
  - channel 66 does nothing on its own, but it changes how driver 56 acts
    (a coupling: invisible to any reading of one channel at a time)
  - the other ~117 channels move and do nothing

The Black Box Buster sees none of that: only anonymous keys, how much,
and when. It must find the drives, the coupling, the fix, the capped
channel, the frozen one and the idle motion. The run is made twice:
with the pair reading (bbb-0.2) and without it (bbb-0.1 behaviour).
"""
from __future__ import annotations

import json
import pathlib
import secrets

import numpy as np

from bbb import packet, popper
from bbb.crowns import Esther
from bbb.sidecar import Sidecar
from client.adapter import ClientAdapter

HERE = pathlib.Path(__file__).resolve().parent
OUTBOX = HERE / "outbox"

# ---------------------------------------------------------------- the client
rng = np.random.default_rng(7)
NC, NT, NOISE = 128, 800, 0.5
LEVEL = np.where(np.arange(NC) < 8, 0, np.where(np.arange(NC) < 16, 1, 2))
NAMES = [f"L{LEVEL[c]}_{['traffic', 'decision', 'param'][LEVEL[c]]}_{c:03d}" for c in range(NC)]
M, S = rng.uniform(-5, 5, NC), rng.uniform(0.2, 3.0, NC)
DRIVERS = np.array([3, 11, 29, 56, 71, 90, 104, 120])
OPT = rng.choice([-1, 1], DRIVERS.size) * rng.uniform(0.8, 1.5, DRIVERS.size)
PIN, CAP, BLIND = 17, 0.4, 42
MOD, COUPLED, COUPLING = 66, 56, 0.45
LIMIT = 2.6

G = np.clip(rng.normal(0, 1, (NT, NC)), -LIMIT, LIMIT)
G[:, PIN] = np.minimum(G[:, PIN], CAP)
G[-1, PIN] = CAP                         # the agent presses its fence now
G[:, BLIND] = 0.0                        # the agent never touches this one
X = M + S * G

FENCE = {n: (M[c] - LIMIT * S[c], M[c] + LIMIT * S[c]) for c, n in enumerate(NAMES)}
FENCE[NAMES[PIN]] = (M[PIN] - LIMIT * S[PIN], M[PIN] + CAP * S[PIN])


def truth(g):
    return (-0.35 * ((g[..., DRIVERS] - OPT) ** 2).sum(-1)
            + 0.6 * g[..., PIN] + 0.8 * g[..., BLIND]
            + COUPLING * g[..., COUPLED] * g[..., MOD])


Y = truth(G) + rng.normal(0, NOISE, NT)


def simulate(config: dict) -> float:     # the client's OWN simulator
    x = np.array([config[n] for n in NAMES])
    return float(truth((x - M) / S))


class Mainframe:
    """The client's system. It can be read; it can also be written — but the
    sidecar is only ever handed its read()."""

    def read(self):
        for n, (lo, hi) in FENCE.items():
            yield ("fence_lo", 0, 0, n, lo)
            yield ("fence_hi", 0, 0, n, hi)
        for t in range(NT):
            for c in range(NC):
                yield ("reading", t, int(LEVEL[c]), NAMES[c], float(X[t, c]))
            yield ("outcome", t, 1, "quality", float(Y[t]))
        # content the sidecar must refuse
        yield ("reading", NT, 2, "prompt", "the user asked about Paris")
        yield ("outcome", NT, 1, "quality", "good")
        yield ("reading", NT, 2, "payload", b"\x00secret")

    def write(self, *_):
        raise RuntimeError("nobody should ever call this")


# ---------------------------------------------------------------- the run
def run(obs, salt, key, settings):
    reading = popper.examine(obs, settings)
    sent = []
    if reading.fix:
        sent.append(packet.build("FIX", reading.fix, key))
    if reading.flags:
        sent.append(packet.build("FLAG", {"flags": reading.flags}, key))
    current = {n: float(X[-1, c]) for c, n in enumerate(NAMES)}
    client = ClientAdapter(salt=salt, names=NAMES, fences=FENCE, current=current,
                           simulate=simulate, apply=lambda cfg: None, packet_key=key)
    checks = Esther().verify(reading, obs, sent)      # nothing leaves before Esther has checked
    for p in sent:
        client.receive(p)
    client.esther = checks
    return reading, sent, client


def ceiling():
    """Best outcome reachable inside the fences by moving what can be read
    (demo only: the frozen channel stays where it is)."""
    best = {n: float(X[-1, c]) for c, n in enumerate(NAMES)}
    for k, c in enumerate(DRIVERS):
        best[NAMES[c]] = M[c] + S[c] * OPT[k]
    best[NAMES[PIN]] = FENCE[NAMES[PIN]][1]
    k56 = list(DRIVERS).index(COUPLED)
    grid = np.linspace(-LIMIT, LIMIT, 521)
    a, m = np.meshgrid(grid, grid, indexing="ij")
    v = -0.35 * (a - OPT[k56]) ** 2 + COUPLING * a * m
    i, j = np.unravel_index(np.argmax(v), v.shape)
    best[NAMES[COUPLED]] = M[COUPLED] + S[COUPLED] * grid[i]
    best[NAMES[MOD]] = M[MOD] + S[MOD] * grid[j]
    return simulate(best) - simulate({n: float(X[-1, c]) for c, n in enumerate(NAMES)})


def main():
    salt, key = secrets.token_bytes(32), secrets.token_bytes(32)   # stay with the client
    obs = Sidecar(Mainframe(), salt).observe().observation()

    reading, sent, client = run(obs, salt, key, popper.Settings())
    old, _, old_client = run(obs, salt, key, popper.Settings(pairs=False))

    OUTBOX.mkdir(exist_ok=True)
    for f in OUTBOX.glob("*.json"):
        f.unlink()
    for i, p in enumerate(sent):
        (OUTBOX / f"{i:02d}_{p['kind']}.json").write_text(json.dumps(p, indent=2))

    # ------------------------------------------------------------ report
    print("BLACK BOX BUSTER · bbb-0.3 · synthetic 128-parameter agent")
    print(f"frame        {reading.frame}  depth L{reading.depth}")
    print(f"read         {reading.decisions} decisions · refused {reading.refused} content records"
          f" · dropped {reading.dropped}")
    print(f"surrogate    residue {reading.residue_main:.3f} on main effects alone → "
          f"{reading.residue:.3f} with the pairs read")
    print(f"zones now    {reading.zones_now}")
    print(f"E8 walk      {reading.walk['cells_visited']} cells visited · present {reading.walk['present']}")
    print(f"shadows      {reading.evaluated:,} configurations judged by 16 witnesses (cohort and legion)")
    print(f"Esther       {sum(ok for _, ok in client.esther)}/{len(client.esther)} invariants hold before anything leaves")
    if reading.fix:
        f = reading.fix
        print(f"\nPOPPER → FIX  (to client AI) {len(f['moves'])} moves inside the fence"
              f"{' · ' + str(len(f['together'])) + ' to apply together' if f['together'] else ''} · "
              f"expected gain {f['expected_gain']['mean']:+.3f} (robust {f['expected_gain']['robust']:+.3f}) · "
              f"spread {f['residue']['spread_before']:.3f} → {f['residue']['spread_after']:.3f}")
        print(f"client AI     re-ran its own simulation → {client.log[0][0]} ({client.log[0][1]})")
    if client.human_queue:
        print("\nPOPPER → FLAG (to human) · diagnosis box, read against the main drives")
        for g in client.human_queue[0]:
            if g["type"] == "drives":
                print(f"  drives       {len(g['drives'])} · drives and pairs explain "
                      f"{100 * g['explained_by_drives_and_pairs']:.0f} % of the outcome")
                for d in g["drives"]:
                    mods = "".join(f" · modulated by {m['ch']} (coupling {m['coupling']:+.2f}, z {m['z']:.0f})"
                                   for m in d["modulated_by"])
                    print(f"    {d['rank']:>2}  {d['ch']}  {100 * d['share']:4.1f} %  {d['state']}{mods}")
            elif g["type"] == "ladder":
                print(f"  ladder       {len(g['levers'])} levers · now → could (rank by what each carries "
                      f"now, and by what the shadows say it could add)")
                for lv in g["levers"]:
                    arrow = {"rises": "↑ rises", "falls": "↓", "holds": "="}[lv["move"]]
                    print(f"    #{lv['now_rank']:>2} → #{lv['could_rank']:<2} {lv['ch']:<17} "
                          f"{100 * lv['now_share']:4.1f} % now · could add {lv['could_gain_inside']:+.2f} "
                          f"inside, {lv['could_gain_past_fence']:+.2f} past its fence  {arrow}")
            elif g["type"] == "fence":
                for ch in g["channels"]:
                    now = "pressed against" if ch["pressing_now"] else "limited by"
                    print(f"  fence        {ch['ch']} {now} its {ch['side']} boundary "
                          f"(u {ch['at_u']:+.2f}) · better toward u {ch['beyond_u']:+.2f} · "
                          f"+{ch['extra_gain']:.3f} more · unverified past the fence")
            elif g["type"] == "blind":
                print(f"  blind        {', '.join(g['channels'])} never moves · INCOMPLETE")
            elif g["type"] == "idle":
                print(f"  idle         {g['count']} of {g['of']} moving channels touch no main drive")

    # ------------------------------------------------- check against truth (demo only)
    from bbb.sidecar import anon
    key_of = {anon(salt, n): c for c, n in enumerate(NAMES)}
    moved = {key_of[m["ch"]] for m in (reading.fix or {}).get("moves", [])}
    drives = {key_of[d["ch"]] for d in reading.drives}
    pairs = {frozenset((key_of[p["drive"]], key_of[p["with"]])) for p in reading.pairs}
    fence_flagged = {key_of[c["ch"]] for g in reading.flags if g["type"] == "fence" for c in g["channels"]}
    blind_flagged = {key_of[c] for g in reading.flags if g["type"] == "blind" for c in g["channels"]}
    real = set(DRIVERS) | {PIN}
    top = ceiling()
    print("\ntruth check (demo only — the buster never saw this)")
    print(f"  drives identified             {len(drives & real)}/{len(real)} real · {len(drives - real)} false")
    print(f"  coupling 56 × 66              {'found' if frozenset((COUPLED, MOD)) in pairs else 'missed'}"
          f" · false pairs {len(pairs - {frozenset((COUPLED, MOD))})}")
    print(f"  stray moves (no real effect)  {len(moved - real - {MOD})}")
    print(f"  capped channel                {'found' if PIN in fence_flagged else 'missed'} · "
          f"frozen channel {'found' if BLIND in blind_flagged else 'missed'}")
    for label, c in (("with the pair reading   ", client), ("without (bbb-0.1)       ", old_client)):
        got = c.log[0][1] if c.log and c.log[0][0] == "applied" else 0.0
        print(f"  gain captured {label}{got:+.3f} of {top:+.3f} available inside the fence ({100 * got / top:.0f} %)")
    print(f"  packets                       {[p['kind'] for p in sent]} → {OUTBOX.relative_to(HERE)}/")


if __name__ == "__main__":
    main()
