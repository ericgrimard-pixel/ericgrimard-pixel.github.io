"""Taps — the plugs a client chooses at the door.

A tap reads a source the client already keeps and yields only the records the
sidecar admits: (kind, when, level, lever, how_much). Nothing else leaves a tap.

    kind      "reading" | "outcome" | "fence_lo" | "fence_hi"
    when      seconds since 1970 (UTC)
    level     0 traffic · 1 decision · 2 parameters
    lever     the client's own name for it (hashed by the sidecar on entry)
    how_much  a finite real number

Text is never read for its content. A tap uses a name only to name a lever
(a tool's name, an attribute's key); every other string is dropped unread.

Ready now
    FileTap   JSONL or CSV exports: one line or row per action
    OTelTap   OpenTelemetry GenAI traces, OTLP/JSON export: one action per
              agent invocation (gen_ai.operation.name = invoke_agent or
              invoke_workflow), with its tools, model calls and MCP calls
              underneath (semantic conventions: status Development, 2026)
"""
from __future__ import annotations

import csv
import json
import math
import pathlib
from datetime import datetime, timezone

# levels: a lever's level follows what it is
L0, L1, L2 = 0, 1, 2


def _number(v):
    if isinstance(v, bool):
        return None
    if isinstance(v, (int, float)):
        return float(v) if math.isfinite(v) else None
    if isinstance(v, str):
        try:
            x = float(v)
            return x if math.isfinite(x) else None
        except ValueError:
            return None
    return None


def _when(v):
    x = _number(v)
    if x is not None:
        return x / 1e9 if x > 1e14 else x / 1e3 if x > 1e11 else x
    if isinstance(v, str):
        try:
            d = datetime.fromisoformat(v.replace("Z", "+00:00"))
            if d.tzinfo is None:
                d = d.replace(tzinfo=timezone.utc)
            return d.timestamp()
        except ValueError:
            return None
    return None


def _unique(t, seen):
    """Two actions logged at the same instant stay two actions."""
    k = seen.get(t, 0)
    seen[t] = k + 1
    return t + k * 1e-6


def _files(source):
    p = pathlib.Path(source)
    if p.is_dir():
        return sorted(q for q in p.iterdir() if q.is_file() and not q.name.startswith("."))
    return [p]


def read_fences(path):
    """Optional CSV: lever,lo,hi — the client's own boundaries."""
    if not path:
        return
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            lo, hi = _number(row.get("lo")), _number(row.get("hi"))
            if lo is not None:
                yield ("fence_lo", 0, L2, row["lever"], lo)
            if hi is not None:
                yield ("fence_hi", 0, L2, row["lever"], hi)


class FileTap:
    """JSONL or CSV, one action per line.

    JSONL: {"ts": "...", "<outcome>": 0.8, "levers": {"name": 1.2, ...}} or the
           same keys flat on the line. CSV: a header row; the time column, the
           outcome column, and every other numeric column is a lever.
    levels: {"name": 0|1|2} for any lever not at level 2 (parameters).
    """

    def __init__(self, source, outcome="outcome", time="ts", levels=None, fences=None, day=None):
        self.source, self.outcome, self.time = source, outcome, time
        self.levels, self.fences, self.day = dict(levels or {}), fences, day
        self.names = set()

    def _rows(self):
        for path in _files(self.source):
            if path.suffix.lower() == ".csv":
                with open(path, newline="", encoding="utf-8") as f:
                    yield from csv.DictReader(f)
            else:
                with open(path, encoding="utf-8") as f:
                    for line in f:
                        line = line.strip()
                        if line:
                            yield json.loads(line)

    def read(self):
        yield from read_fences(self.fences)
        seen = {}
        for row in self._rows():
            t = _when(row.get(self.time))
            y = _number(row.get(self.outcome))
            if t is None or y is None or (self.day and not _same_day(t, self.day)):
                continue
            t = _unique(t, seen)
            levers = row.get("levers") if isinstance(row.get("levers"), dict) else {
                k: v for k, v in row.items() if k not in (self.time, self.outcome, "levers")}
            for name, v in levers.items():
                x = _number(v)
                if x is None:
                    continue                       # text is dropped unread
                self.names.add(name)
                yield ("reading", t, self.levels.get(name, L2), name, x)
            yield ("outcome", t, L1, self.outcome, y)


class OTelTap:
    """OpenTelemetry GenAI traces, OTLP/JSON (a file, a folder, or JSON lines).

    One action = one agent invocation span. Its levers:
      L2  the request settings it carries   gen_ai.request.temperature, top_p,
                                            max_tokens, penalties, seed ...
      L0  its traffic                       duration_ms, token counts, and for
                                            everything beneath it in the trace:
                                            calls per operation (chat, execute_tool,
                                            retrieval, plan ...), calls per tool
                                            name, tokens and time spent below
      L1  any score it carries              attributes named *score* or
                                            *confidence*
      L0  its court                         calls per agent it invokes beneath it
                                            (agent:<name>), failed spans per agent,
                                            tool or operation (errors:<name>)
    outcome: the attribute the client names (on the span or one of its events).
    Message and instruction attributes are never read. A span's status is read
    as a yes or no (failed or not); its message is never read. error.type is
    read only for its presence.

    The tap also keeps a ledger, here inside the client's walls: for every
    agent invoked beneath an action, how many calls, how many failed, how many
    tokens it gave back, how long it took. The wards read it (connect/wards.py).
    """

    ACTIONS = ("invoke_agent", "invoke_workflow")
    NEVER = ("gen_ai.input.messages", "gen_ai.output.messages", "gen_ai.system_instructions",
             "gen_ai.tool.definitions", "gen_ai.tool.call.arguments", "gen_ai.tool.call.result")
    IDS = ("gen_ai.request.seed",)          # a number that is an identity, not a setting

    def __init__(self, source, outcome, agent=None, fences=None, day=None, actions=ACTIONS):
        self.source, self.outcome, self.agent = source, outcome, agent
        self.fences, self.day, self.actions = fences, day, tuple(actions)
        self.names = set()
        self.ledger = {"actions": 0, "agents": {}}

    @staticmethod
    def _failed(sp):
        """Yes or no: the span's status code, or the presence of error.type.
        The status message and the error's value are never read."""
        code = (sp.get("status") or {}).get("code")
        return code in (2, "2", "STATUS_CODE_ERROR", "ERROR") or \
            any(a.get("key") == "error.type" for a in sp.get("attributes") or [])

    @staticmethod
    def _attrs(items):
        out = {}
        for a in items or []:
            k, v = a.get("key"), a.get("value", {})
            if k in OTelTap.NEVER:
                continue
            if "intValue" in v:
                out[k] = _number(v["intValue"])
            elif "doubleValue" in v:
                out[k] = _number(v["doubleValue"])
            elif "boolValue" in v:
                out[k] = 1.0 if v["boolValue"] else 0.0
            elif "stringValue" in v and k in ("gen_ai.operation.name", "gen_ai.tool.name",
                                               "gen_ai.agent.name", "mcp.method.name"):
                out[k] = v["stringValue"]           # a name, used only to name a lever
        return out

    def _caller(self, span, by_id):
        """The nearest agent above a span (its name), or "" for none."""
        p = span["parent"]
        while p in by_id:
            a = by_id[p]["a"]
            if a.get("gen_ai.operation.name") in self.actions and a.get("gen_ai.agent.name"):
                return a["gen_ai.agent.name"]
            p = by_id[p]["parent"]
        return ""

    @staticmethod
    def _given_back(span, kids):
        """Tokens an agent gave back: output tokens in its own subtree (how much, never what)."""
        total, stack = 0.0, [span]
        while stack:
            c = stack.pop()
            v = c["a"].get("gen_ai.usage.output_tokens")
            if isinstance(v, float):
                total += v
            stack.extend(kids.get(c["id"], []))
        return total

    def _spans(self):
        for path in _files(self.source):
            text = path.read_text(encoding="utf-8").strip()
            docs = [json.loads(text)] if text.startswith("{") and "\n{" not in text else \
                   [json.loads(line) for line in text.splitlines() if line.strip()]
            for doc in docs:
                for rs in doc.get("resourceSpans", []):
                    for ss in rs.get("scopeSpans", []):
                        for sp in ss.get("spans", []):
                            yield sp

    def read(self):
        yield from read_fences(self.fences)
        traces = {}
        for sp in self._spans():
            a = self._attrs(sp.get("attributes"))
            for ev in sp.get("events", []) or []:
                for k, v in self._attrs(ev.get("attributes")).items():
                    a.setdefault(k, v)
            t0, t1 = _number(sp.get("startTimeUnixNano")), _number(sp.get("endTimeUnixNano"))
            traces.setdefault(sp.get("traceId"), []).append({
                "id": sp.get("spanId"), "parent": sp.get("parentSpanId") or None,
                "t0": t0, "t1": t1, "a": a, "err": self._failed(sp)})
        actions = []
        for spans in traces.values():
            by_id = {s["id"]: s for s in spans}
            kids = {}
            for s in spans:
                kids.setdefault(s["parent"], []).append(s)
            for s in spans:
                a = s["a"]
                if a.get("gen_ai.operation.name") not in self.actions:
                    continue
                if self.agent and a.get("gen_ai.agent.name") != self.agent:
                    continue
                # outermost invocation only: no agent invocation above it
                p, nested = s["parent"], False
                while p in by_id:
                    if by_id[p]["a"].get("gen_ai.operation.name") in self.actions:
                        nested = True
                        break
                    p = by_id[p]["parent"]
                if nested:
                    continue
                y = _number(a.get(self.outcome))
                if y is None or s["t1"] is None:
                    continue
                t = s["t1"] / 1e9
                if self.day and not _same_day(t, self.day):
                    continue
                levers = {}
                for k, v in a.items():
                    if isinstance(v, float) and k != self.outcome and k not in self.IDS:
                        lv = L1 if ("score" in k or "confidence" in k) else \
                             L2 if k.startswith("gen_ai.request.") else L0
                        levers[k] = (lv, v)
                if s["t0"] is not None:
                    levers["duration_ms"] = (L0, (s["t1"] - s["t0"]) / 1e6)
                if s["err"]:
                    levers["error"] = (L0, 1.0)
                below, court = {}, {}
                stack = list(kids.get(s["id"], []))
                while stack:
                    c = stack.pop()
                    ca = c["a"]
                    op = ca.get("gen_ai.operation.name") or ca.get("mcp.method.name") or "other"
                    if op in self.actions and ca.get("gen_ai.agent.name"):   # an agent of the court
                        who = ca["gen_ai.agent.name"]
                        k = f"agent:{who}"
                        led = court.setdefault(who, {"calls": 0, "errors": 0, "out_tokens": 0.0, "ms": 0.0,
                                                     "callers": {}})
                        led["calls"] += 1
                        boss = self._caller(c, by_id)        # who invoked it: structure, not content
                        led["callers"][boss] = led["callers"].get(boss, 0) + 1
                        led["errors"] += int(c["err"])
                        led["out_tokens"] += self._given_back(c, kids)
                        if c["t0"] is not None and c["t1"] is not None:
                            led["ms"] += (c["t1"] - c["t0"]) / 1e6
                    elif ca.get("gen_ai.tool.name"):            # a named tool counts under its own name
                        who = ca["gen_ai.tool.name"]
                        k = f"tool:{who}"
                    else:                                       # otherwise under its operation
                        who = op
                        k = f"calls:{op}"
                    below[k] = below.get(k, 0.0) + 1
                    if c["err"]:
                        below[f"errors:{who}"] = below.get(f"errors:{who}", 0.0) + 1
                    for k in ("gen_ai.usage.input_tokens", "gen_ai.usage.output_tokens"):
                        if isinstance(ca.get(k), float):
                            below[f"below:{k}"] = below.get(f"below:{k}", 0.0) + ca[k]
                    if c["t0"] is not None and c["t1"] is not None:
                        below["below:duration_ms"] = below.get("below:duration_ms", 0.0) + (c["t1"] - c["t0"]) / 1e6
                    stack.extend(kids.get(c["id"], []))
                for k, v in below.items():
                    levers[k] = (L0, v)
                actions.append((t, y, levers, court))
        self.ledger = {"actions": len(actions), "agents": {}}
        for _, _, _, court in actions:
            for who, led in court.items():
                tot = self.ledger["agents"].setdefault(
                    who, {"calls": 0, "errors": 0, "out_tokens": 0.0, "ms": 0.0, "actions_with": 0,
                          "callers": {}})
                for k, v in led.items():
                    if k == "callers":
                        for b, m in v.items():
                            tot["callers"][b] = tot["callers"].get(b, 0) + m
                    else:
                        tot[k] += v
                tot["actions_with"] += 1
        actions = [a[:3] for a in actions]
        counted = {k for _, _, lv in actions for k in lv
                   if k.startswith(("calls:", "tool:", "below:", "agent:", "errors:")) or k == "error"}
        seen = {}
        for t, y, levers in sorted(actions, key=lambda a: a[0]):
            t = _unique(t, seen)
            for k in counted - levers.keys():
                levers[k] = (L0, 0.0)                  # no call is a count of zero
            for name, (lv, x) in levers.items():
                self.names.add(name)
                yield ("reading", t, lv, name, x)
            yield ("outcome", t, L1, self.outcome, y)


def _same_day(t, day):
    return datetime.fromtimestamp(t, tz=timezone.utc).strftime("%Y-%m-%d") == day


TAPS = {"jsonl": FileTap, "csv": FileTap, "otel": OTelTap}
