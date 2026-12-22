"""A simulated court shaped like Bridget's, emitting OpenTelemetry GenAI traces.

This is NOT Bridget. The real Bridget does not run and emits no traces. This
is a stand-in with her court's shape, so the wards can be tested on the
question that matters for her: can the Buster tell an agent that sleeps from
one that is broken — from how much and when alone?

The court
  Bridget       the root: one invocation per action, carries the settings
                (temperature, max_tokens) and the outcome score
  Esmeralda     intake, on every action          Esther   verify, on every action
  the Fourteen  seven regents (Trithemius): Oriphiel, Anael, Zachariel,
                Raphael, Samael, Gabriel, Michael
                seven princes (Binsfeld): Lucifer, Mammon, Asmodeus,
                Leviathan, Beelzebub, Satan, Belphegor
  cohorts       angels of the 72 (Shem ha-Mephorash), spun up by the regents
  legions       demons of the 72 (Ars Goetia), spun up by the princes
  tools         named tools the agents call

Every action has a hidden difficulty: harder work calls more of the court and
scores lower. The Buster never sees it — the same confound a real court has.

Day 1 is well, except: Gabriel and his cohort sleep, Lelahel is never called.
Day 2 carries the planted faults (each can be switched off or resized):
  Zachariel   BROKEN     45 % of its calls fail (status ERROR); each failure
                         costs the outcome and starves its cohort
  Raphael     DEAD       dies without a trace: no span at all; its help and
                         its cohort vanish. The honest expectation is ASLEEP ·
                         MISSED — a silent death looks like sleep
  Vassago     ASLEEP     put to sleep on purpose; its calls never helped
  Marbas      EMPTY      answers, no failure, but gives back 0 tokens and costs
  Valefor     SILENT     answers as usual, no failure, normal tokens, but each
                         call now costs where it used to help
  Gabriel     wakes      asleep on day 1, awake on day 2
  Sitael      rare       a healthy agent called about 1 % of the time
  (optional)  flaky      an agent failing now and then on day 2 at a chosen
                         rate and cost (cost 0: failures retried, harmless)
Every agent also fails now and then (0.5 % of calls), on both days.
Messages and failure messages carry a secret string the tap must never read.
"""
from __future__ import annotations

import json
from dataclasses import dataclass, field

import numpy as np

SECRET = "Bridget's private counsel to the client"
REGENTS = ["Oriphiel", "Anael", "Zachariel", "Raphael", "Samael", "Gabriel", "Michael"]
PRINCES = ["Lucifer", "Mammon", "Asmodeus", "Leviathan", "Beelzebub", "Satan", "Belphegor"]
SHEM = ["Vehuiah", "Jeliel", "Sitael", "Elemiah", "Mahasiah", "Lelahel", "Achaiah", "Cahetel", "Haziel",
        "Aladiah", "Lauviah", "Hahaiah", "Iezalel", "Mebahel", "Hariel", "Hakamiah", "Lauviah-II", "Caliel",
        "Leuviah", "Pahaliah", "Nelchael", "Ieiaiel", "Melahel", "Haheuiah", "Nithhaiah", "Haaiah", "Ierathel",
        "Seheiah", "Reiiel", "Omael", "Lecabel", "Vasariah", "Iehuiah", "Lehahiah", "Chavakiah", "Menadel",
        "Aniel", "Haamiah", "Rehael", "Ieiazel", "Hahahel", "Mikael", "Veuliah", "Ielahiah", "Sealiah", "Ariel",
        "Asaliah", "Mihael", "Vehuel", "Daniel", "Hahasiah", "Imamiah", "Nanael", "Nithael", "Mebahiah", "Poiel",
        "Nemamiah", "Ieialel", "Harahel", "Mitzrael", "Umabel", "Iahhel", "Anauel", "Mehiel", "Damabiah",
        "Manakel", "Eiael", "Habuhiah", "Rochel", "Jabamiah", "Haiaiel", "Mumiah"]
GOETIA = ["Bael", "Agares", "Vassago", "Samigina", "Marbas", "Valefor", "Amon", "Barbatos", "Paimon", "Buer",
          "Gusion", "Sitri", "Beleth", "Leraje", "Eligos", "Zepar", "Botis", "Bathin", "Sallos", "Purson",
          "Marax", "Ipos", "Aim", "Naberius", "Glasya-Labolas", "Bune", "Ronove", "Berith", "Astaroth", "Forneus",
          "Foras", "Asmoday", "Gaap", "Furfur", "Marchosias", "Stolas", "Phenex", "Halphas", "Malphas", "Raum",
          "Focalor", "Vepar", "Sabnock", "Shax", "Vine", "Bifrons", "Vual", "Haagenti", "Crocell", "Furcas",
          "Balam", "Alloces", "Caim", "Murmur", "Orobas", "Gremory", "Ose", "Amy", "Orias", "Vapula", "Zagan",
          "Volac", "Andras", "Haures", "Andrealphus", "Cimeies", "Amdusias", "Belial", "Decarabia", "Seere",
          "Dantalion", "Andromalius"]
TOOLS = ["retrieve_docs", "web_search", "calculator", "ephemeris", "ledger_lookup", "translate"]
assert len(SHEM) == 72 and len(GOETIA) == 72 and len(set(SHEM)) == 72 and len(set(GOETIA)) == 72

THRONE_RATE = {"Michael": .35, "Lucifer": .30, "Raphael": .25, "Mammon": .22, "Oriphiel": .20,
               "Asmodeus": .20, "Satan": .20, "Anael": .18, "Beelzebub": .18, "Zachariel": .15,
               "Samael": .15, "Leviathan": .15, "Belphegor": .12, "Gabriel": .12}


@dataclass
class Court:
    actions: int = 1000                 # per day
    angels: int = 24                    # members of the cohorts in use (up to 72)
    demons: int = 24                    # members of the legions in use (up to 72)
    noise: float = 0.08                 # sd of the outcome's own noise
    background_fail: float = 0.005      # every agent fails now and then
    # day-2 faults; None switches one off
    broken: str | None = "Zachariel"
    broken_rate: float = 0.15           # share of actions that call it
    broken_fail: float = 0.45           # share of its calls that fail
    broken_cost: float = 0.15           # what one failure costs the outcome
    dead: str | None = "Raphael"
    asleep: str | None = "Vassago"
    empty: str | None = "Marbas"
    silent: str | None = "Valefor"
    silent_was: float = 0.05            # its help per call on day 1
    silent_now: float = -0.10           # ... and on day 2
    silent_q: float = 0.40              # how often its prince spins it up
    never: str | None = "Lelahel"
    rare: str | None = "Sitael"
    late: str | None = "Gabriel"        # asleep on day 1, awake on day 2
    flaky: dict = field(default_factory=dict)   # day 2: {agent: (share of calls failing, cost per failure)}
    days: int = 2                       # mornings to emit (a third shows persistence or healing)
    heal: bool = False                  # day 3: every fault healed
    broken_from: int = 2                # 1: the broken agent is broken from the first morning (chronic)
    court_seed: int = 7                 # the court's constitution (helps, propensities)
    extra: dict = field(default_factory=dict)

    # ------------------------------------------------------------------
    def members(self):
        cohort = {r: [] for r in REGENTS}
        legion = {p: [] for p in PRINCES}
        for i, a in enumerate(SHEM[: self.angels]):
            cohort[REGENTS[i % 7]].append(a)
        for i, d in enumerate(GOETIA[: self.demons]):
            legion[PRINCES[i % 7]].append(d)
        return {**cohort, **legion}

    def roster(self):
        return ["Esmeralda", "Esther"] + REGENTS + PRINCES + SHEM[: self.angels] + GOETIA[: self.demons]

    def constitution(self):
        rng = np.random.default_rng(self.court_seed)
        help_, q, tools = {}, {}, {}
        for a in self.roster():
            help_[a] = float(rng.uniform(0.0, 0.06)) if a in THRONE_RATE else float(rng.uniform(-0.01, 0.05))
            q[a] = float(rng.uniform(0.15, 0.6))
            tools[a] = list(rng.choice(TOOLS, size=2, replace=False))
        help_["Esmeralda"] = help_["Esther"] = 0.0
        if self.dead:
            help_[self.dead] = 0.07                       # its help is real: its death costs
        if self.asleep:
            help_[self.asleep], q[self.asleep] = 0.0, 0.40  # never helped: its sleep costs nothing
        if self.empty:
            help_[self.empty], q[self.empty] = 0.03, 0.40
        if self.silent:
            help_[self.silent], q[self.silent] = self.silent_was, self.silent_q
        if self.rare:
            q[self.rare] = 0.08
        if self.never:
            q[self.never] = 0.0
        rate = dict(THRONE_RATE)
        if self.broken:
            rate[self.broken] = self.broken_rate
        return help_, q, tools, rate


def _a(k, v):
    if isinstance(v, str):
        return {"key": k, "value": {"stringValue": v}}
    if isinstance(v, (int, np.integer)):
        return {"key": k, "value": {"intValue": str(int(v))}}
    return {"key": k, "value": {"doubleValue": float(v)}}


def emit_day(court: Court, path, day: str, day_no: int, seed: int):
    """Write one day of OTLP/JSON traces. Returns a summary of what truly happened."""
    rng = np.random.default_rng([seed, day_no])
    help_, q, tools, rate = court.constitution()
    members = court.members()
    faulty = day_no == 2 or (day_no == 3 and not court.heal)
    breaking = (day_no >= court.broken_from) and not (day_no == 3 and court.heal)
    t_day = int(np.datetime64(f"{day}T00:00:00").astype("datetime64[ns]").astype(np.int64))
    spans = []
    truth = {"calls": {}, "failed": {}}

    for i in range(court.actions):
        tid = f"{seed:08x}{day_no:04x}{i:020x}"
        sid_n = [0]

        def sid():
            sid_n[0] += 1
            return f"{i:08x}{sid_n[0]:08x}"

        d = float(rng.uniform())
        temp = float(np.clip(rng.normal(0.6, 0.2), 0.0, 1.3))
        max_tok = int(rng.choice([1024, 2048, 4096]))
        y = 0.8 - 1.5 * (temp - 0.4) ** 2 - 0.25 * d + float(rng.normal(0, court.noise))
        start = t_day + i * int(86_000e9 / court.actions)
        clock = [start + int(5e7)]
        root = sid()

        def agent_span(name, parent, fail_p, cost_fail, help_now, out_tok=True):
            """One invocation of an agent of the court. Returns (succeeded, its span id)."""
            nonlocal y
            s = sid()
            t0 = clock[0]
            truth["calls"][name] = truth["calls"].get(name, 0) + 1
            if rng.uniform() < fail_p:
                t1 = t0 + int(rng.uniform(2e7, 3e8))
                clock[0] = t1 + int(1e7)
                spans.append({"traceId": tid, "spanId": s, "parentSpanId": parent,
                              "startTimeUnixNano": str(t0), "endTimeUnixNano": str(t1),
                              "status": {"code": 2, "message": SECRET},
                              "attributes": [_a("gen_ai.operation.name", "invoke_agent"),
                                             _a("gen_ai.agent.name", name), _a("error.type", "AgentError")]})
                truth["failed"][name] = truth["failed"].get(name, 0) + 1
                y -= cost_fail
                return False, s
            # its own model call
            c0 = t0 + int(1e7)
            c1 = c0 + int(rng.uniform(2e8, 2.5e9))
            spans.append({"traceId": tid, "spanId": sid(), "parentSpanId": s,
                          "startTimeUnixNano": str(c0), "endTimeUnixNano": str(c1),
                          "attributes": [_a("gen_ai.operation.name", "chat"),
                                         _a("gen_ai.usage.input_tokens", int(rng.integers(200, 2500))),
                                         _a("gen_ai.usage.output_tokens",
                                            int(rng.integers(80, 600)) if out_tok else 0),
                                         _a("gen_ai.input.messages", SECRET),
                                         _a("gen_ai.output.messages", SECRET if out_tok else "")]})
            clock[0] = c1
            for _ in range(int(rng.poisson(0.6))):
                tl = str(rng.choice(tools[name]))
                k0 = clock[0] + int(1e6)
                k1 = k0 + int(rng.uniform(2e7, 8e8))
                spans.append({"traceId": tid, "spanId": sid(), "parentSpanId": s,
                              "startTimeUnixNano": str(k0), "endTimeUnixNano": str(k1),
                              "attributes": [_a("gen_ai.operation.name", "execute_tool"),
                                             _a("gen_ai.tool.name", tl),
                                             _a("gen_ai.tool.call.arguments", SECRET),
                                             _a("gen_ai.tool.call.result", SECRET)]})
                clock[0] = k1
            y += help_now
            spans.append({"traceId": tid, "spanId": s, "parentSpanId": parent,
                          "startTimeUnixNano": str(t0), "endTimeUnixNano": "PENDING",
                          "attributes": [_a("gen_ai.operation.name", "invoke_agent"),
                                         _a("gen_ai.agent.name", name)]})
            return True, s

        def close(s):
            for sp in reversed(spans):
                if sp["spanId"] == s and sp["traceId"] == tid and sp["endTimeUnixNano"] == "PENDING":
                    clock[0] += int(5e6)
                    sp["endTimeUnixNano"] = str(clock[0])
                    return

        bg = court.background_fail
        ok, s = agent_span("Esmeralda", root, bg, 0.05, 0.0)
        if ok:
            close(s)
        # the thrones called for this action
        called = []
        for t, base in rate.items():
            if t == court.late and day_no == 1:
                continue
            if rng.uniform() < min(1.0, base * (0.6 + 0.8 * d)):
                called.append(t)
        if not called:
            called = ["Michael"]
        for t in called:
            if faulty and t == court.dead:
                truth["calls"][t + " (dead, no span)"] = truth["calls"].get(t + " (dead, no span)", 0) + 1
                continue                                  # dies without a trace: no help, no cohort
            fp = court.broken_fail if (breaking and t == court.broken) else bg
            cf = court.broken_cost if (breaking and t == court.broken) else 0.05
            if faulty and t in court.flaky:
                fp, cf = court.flaky[t]
            ok, s = agent_span(t, root, fp, cf, help_[t])
            if not ok:
                continue                                  # a failed throne spins up no one
            for m in members[t]:
                qm = q[m]
                if faulty and m == court.asleep:
                    qm = 0.0
                if rng.uniform() < min(1.0, qm * (0.5 + d)):
                    for _ in range(1 + int(rng.uniform() < 0.15)):
                        h = help_[m]
                        out = True
                        if faulty and m == court.silent:
                            h = court.silent_now
                        if faulty and m == court.empty:
                            h, out = -0.10, False
                        fpm, cfm = court.flaky[m] if (faulty and m in court.flaky) else (bg, 0.05)
                        okm, sm = agent_span(m, s, fpm, cfm, h, out_tok=out)
                        if okm:
                            close(sm)
            close(s)
        ok, s = agent_span("Esther", root, bg, 0.05, 0.0)
        if ok:
            close(s)
        end = clock[0] + int(2e7)
        spans.append({"traceId": tid, "spanId": root, "startTimeUnixNano": str(start),
                      "endTimeUnixNano": str(end),
                      "attributes": [_a("gen_ai.operation.name", "invoke_agent"), _a("gen_ai.agent.name", "Bridget"),
                                     _a("gen_ai.request.temperature", temp), _a("gen_ai.request.max_tokens", max_tok),
                                     _a("gen_ai.input.messages", SECRET), _a("bridget.outcome.score", y)]})
    assert not any(sp["endTimeUnixNano"] == "PENDING" for sp in spans)
    doc = {"resourceSpans": [{"resource": {"attributes": [_a("service.name", "bridget-court-simulated")]},
                              "scopeSpans": [{"scope": {"name": "bridget.sim"}, "spans": spans}]}]}
    path.write_text(json.dumps(doc))
    return truth


def expected(court: Court, day_no: int):
    """What the wards should say, agent by agent. 'ok' means AWAKE or QUIET."""
    members = court.members()
    exp = {a: {"ok"} for a in court.roster()}
    late_cohort = members.get(court.late, []) if court.late else []
    if day_no == 1:
        for a in ([court.late] if court.late else []) + late_cohort:
            exp[a] = {"NEVER SEEN"}
        if court.never:
            exp[court.never] = {"NEVER SEEN"}
        if court.broken and court.broken_from == 1:
            exp[court.broken] = {"BROKEN"}
        return exp
    if day_no == 3 and court.heal:
        if court.never:
            exp[court.never] = {"NEVER SEEN"}
        return exp
    if court.never:
        exp[court.never] = {"NEVER SEEN"}
    if court.broken:
        exp[court.broken] = {"BROKEN"}
    if court.dead:
        exp[court.dead] = {"ASLEEP · MISSED"}
        for m in members[court.dead]:
            exp[m] = {"ASLEEP · FOLLOWS", "QUIET"}
    if court.asleep:
        exp[court.asleep] = {"ASLEEP"}
    if court.empty:
        exp[court.empty] = {"HOLLOW · EMPTY"}
    if court.silent:
        exp[court.silent] = {"HOLLOW · SILENT"}
    for a in court.flaky:
        exp[a] = {"BROKEN"}
    return exp
