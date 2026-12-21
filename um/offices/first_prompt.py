#!/usr/bin/env python3
"""
first_prompt.py — Hardwired backend CLI for CLAVIS · The Offices.
Reads the exact same single source of truth as js/office-core.js:
  - data/operational-bbb-esmeralda.json
  - data/offices-registre.json

Enforces foundational invariants at the backend layer:
  1. G-2 human-only activation (R_active write lock)
  2. Bridget non-intrusive host invariant (never speaks/asks before human initiates)
  3. Dynamic First Prompt self-pre-prompting from live Office state on every run
  4. Humidity sole multimodal translation gate (>1 domain)
  5. Strict separation of the 3 vocabularies + Triad contract
"""
from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional

ROOT = Path(__file__).resolve().parent
OP_JSON_PATH = ROOT / "data" / "operational-bbb-esmeralda.json"
REG_JSON_PATH = ROOT / "data" / "offices-registre.json"

CANONICAL_DOMAINS = ("lettres", "nombres", "images", "sons")
DOMAIN_LABELS = {
    "lettres": "Lettres / Mots",
    "nombres": "Nombres",
    "images": "Images",
    "sons": "Sons",
}
TRIAD_CONTRACT = {
    "hub": "../#ndx100",
    "bbb": "../door/bbb/",
    "invitation": "../door/invite-email-v2/",
    "office": "./",
}


class CanonicalInvariantError(RuntimeError):
    """Raised when a foundational G-2 or Bridget invariant is violated."""


def load_live_state() -> tuple[Dict[str, Any], Dict[str, Any]]:
    op_data = json.loads(OP_JSON_PATH.read_text(encoding="utf-8"))
    reg_data = json.loads(REG_JSON_PATH.read_text(encoding="utf-8")) if REG_JSON_PATH.exists() else {}
    return op_data, reg_data


def assert_r_active_write_guard(actor: str, human_approved: bool, reason: str = "") -> Dict[str, Any]:
    if actor != "human" or human_approved is not True:
        raise CanonicalInvariantError(
            f'G-2 VIOLATION: R_active write blocked for actor="{actor}" '
            f"(human_approved={human_approved}). Only explicit human activation may touch R_active."
        )
    return {"allowed": True, "actor": "human", "human_approved": True, "reason": reason, "guard": "G-2"}


def request_bridget_host(
    *, human_initiated: bool, prompt: str, live_state: Dict[str, Any], domains: Optional[List[str]] = None
) -> Dict[str, Any]:
    if human_initiated is not True:
        raise CanonicalInvariantError(
            "BRIDGET INVARIANT VIOLATION: Bridget cannot initiate, speak, or ask proactively. Human must initiate first (G-2)."
        )
    clean_prompt = (prompt or "").strip()
    if not clean_prompt:
        raise CanonicalInvariantError(
            "BRIDGET INVARIANT VIOLATION: Empty prompt — Bridget remains silent until explicitly addressed."
        )
    bridget = live_state.get("bridget_court_host") or {
        "name": "Bridget",
        "title": "Hôte et intermédiaire de la Cour des 8",
        "status": "template",
        "guideHref": "../?host=bridget",
    }
    valid_domains = [d for d in (domains or []) if d in CANONICAL_DOMAINS]
    multimodal = len(valid_domains) > 1
    return {
        "responder": bridget.get("name", "Bridget"),
        "role": bridget.get("title", "Hôte et intermédiaire de la Cour des 8"),
        "status": bridget.get("status", "template"),
        "human_initiated": True,
        "advisory_only": True,
        "r_active_mutated": False,
        "guide_href": bridget.get("guideHref", "../?host=bridget"),
        "response": (
            f"Bridget (statut: {bridget.get('status', 'template')} · hôte non-intrusive, sollicitée par l'humain) : "
            f"Demande reçue (« {clean_prompt[:140]}{'…' if len(clean_prompt) > 140 else ''} »). "
            + (
                f"Plusieurs domaines ({', '.join(DOMAIN_LABELS[d] for d in valid_domains)}) → transit proposé par la porte Humidité puis Z17 et la Cour des 8. "
                if multimodal
                else f"Domaine(s) : {', '.join(DOMAIN_LABELS[d] for d in valid_domains) or 'à préciser'} → orientation vers Z17. "
            )
            + "Aucune activation automatique (G-2)."
        ),
    }


def compute_live_snapshot(op_data: Dict[str, Any], reg_data: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    cog_counts = {"template": 0, "wired": 0, "live": 0, "other": 0}
    for cog in op_data.get("cogs8", []):
        st = cog.get("status", "other")
        cog_counts[st if st in cog_counts else "other"] += 1
    sephirot = op_data.get("sephirot", [])
    kether = next((s for s in sephirot if s.get("sephira") == "Kether"), {})
    tiphareth = next((s for s in sephirot if s.get("sephira") == "Tiphareth"), {})
    bridget = op_data.get("bridget_court_host", {})
    reg_count = sum(len(v) for v in (reg_data or {}).values() if isinstance(v, list)) if reg_data else None
    return {
        "capturedAt": datetime.now(timezone.utc).isoformat(),
        "cogsTotal": len(op_data.get("cogs8", [])),
        "cogCounts": cog_counts,
        "pairsCount": len(op_data.get("pairs", [])),
        "sigilsCount": len(op_data.get("pairs", [])) * 2,
        "vigilantsCount": len(op_data.get("vigilants16", [])),
        "trigramsCount": len(op_data.get("trigramGovernors8", [])),
        "sephirotCount": len(sephirot),
        "courtCount": len(op_data.get("court8", [])),
        "registreEntriesCount": reg_count,
        "bridgetStatus": bridget.get("status", "template"),
        "bridgetNonIntrusive": bridget.get("humanInitiatedOnly") is True and bridget.get("autoSpeak") is False,
        "z17BoundaryClean": ("Z17" not in kether.get("esmeralda", "")) and ("Z17" in tiphareth.get("esmeralda", "")),
        "g2Locked": True,
        "rActiveLocked": True,
    }


def build_first_prompt_packet(
    op_data: Dict[str, Any],
    *,
    human_initiated: bool,
    domains: List[str],
    pointing: str,
    alias: str = "",
    ask_bridget: bool = False,
    reg_data: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    if human_initiated is not True:
        raise CanonicalInvariantError("G-2 VIOLATION: First Prompt intake must be explicitly initiated by a human/client.")
    clean_domains = list(dict.fromkeys(d for d in domains if d in CANONICAL_DOMAINS))
    if not clean_domains:
        raise ValueError("INTAKE ERROR: Select at least one canonical domain (lettres, nombres, images, sons).")
    clean_pointing = (pointing or "").strip()
    if not clean_pointing:
        raise ValueError("INTAKE ERROR: Client pointing text is required.")

    client_alias = (alias or "").strip()[:80] or "Client anonyme (0-fuite)"
    snapshot = compute_live_snapshot(op_data, reg_data)
    humidity_gate_active = len(clean_domains) > 1
    trigrams = op_data.get("trigramGovernors8", [])[: (4 if humidity_gate_active else 3)]
    matched_pairs = []
    for d in clean_domains:
        for p in [x for x in op_data.get("pairs", []) if x.get("domain") == d][:2]:
            matched_pairs.append({
                "n": p["n"],
                "domain": p["domain"],
                "sephira": p.get("sephira", ""),
                "angel": p["angel"]["name"],
                "demon": p["demon"]["name"],
                "sigilPair": p.get("sigilPair", ""),
            })
    bridget_advisory = (
        request_bridget_host(human_initiated=True, prompt=clean_pointing, live_state=op_data, domains=clean_domains)
        if ask_bridget
        else None
    )
    cycle_id = f"FP-{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')}-{len(clean_domains)}D"
    receiving = "\n".join([
        f"[PRE-PROMPT 1 · AGENTS DE RÉCEPTION — {cycle_id} · STATUT PROPOSE]",
        f"- Rouages (8) : {snapshot['cogCounts']['template']} template · {snapshot['cogCounts']['wired']} wired · {snapshot['cogCounts']['live']} live",
        f"- Vaisseau intact : {snapshot['pairsCount']} paires ({snapshot['sigilsCount']} sceaux) · {snapshot['vigilantsCount']} vigilants · {snapshot['sephirotCount']} séphiroth · {snapshot['courtCount']} sièges Cour des 8",
        f"- Demandeur : {client_alias} | Domaines : {', '.join(DOMAIN_LABELS[d] for d in clean_domains)}",
        f"- Porte Humidité : {'ACTIVE (>1 domaine)' if humidity_gate_active else 'INACTIVE (1 domaine)'}",
        f"- Pointage client : « {clean_pointing} »",
        "- Ordre : Z17 en premier → seuils trigrammes → " + ("Humidité → " if humidity_gate_active else "") + "paires de réception → Bridget uniquement si sollicitée.",
        *[f"  * Trigramme {g['trigram']} ({g['axis']}) : {g['bbb']}" for g in trigrams],
        *[f"  * Paire #{p['n']} [{DOMAIN_LABELS[p['domain']]} · {p['sephira']}] : {p['angel']} ↔ {p['demon']}" for p in matched_pairs],
    ])
    proceeding = "\n".join([
        f"[PRE-PROMPT 2 · EXÉCUTION & BOUCLAGE (« BOUCLER LA BOUCLE ») — {cycle_id}]",
        "1. Pôle Diurne · ESMERALDA : construire le champ autour du pointage (16 acteurs, sans choisir à la place de l'humain, R_active verrouillé).",
        "2. Cour des 8 : projection télémétrique proposée O0…O7 (séparée des pôles traditionnels).",
        "3. Pôle Nocturne · ESTHER : préparer F(A) et audit matinal Z-ZERO(T0) → Z-ZERO(T1), journalisé.",
        "4. Retour Humain · MALKUTH / G-2 : activation exclusivement humaine.",
    ])
    return {
        "cycleId": cycle_id,
        "snapshot": snapshot,
        "humidityGateActive": humidity_gate_active,
        "matchedPairs": matched_pairs,
        "bridgetAdvisory": bridget_advisory,
        "receivingPrePrompt": receiving,
        "proceedingPrePrompt": proceeding,
        "journalEntry": {
            "cycleId": cycle_id,
            "at": snapshot["capturedAt"],
            "clientAlias": client_alias,
            "domains": clean_domains,
            "humidityGateActive": humidity_gate_active,
            "rActiveMutated": False,
            "g2Guard": "ENFORCED",
        },
        "triad": TRIAD_CONTRACT,
    }




class EquilibriumController:
    """Default equilibrium relaxation: relax back to last balanced state unless human commits under G-2."""

    def __init__(self, initial_balanced: Dict[str, Any]) -> None:
        self._last_balanced = json.loads(json.dumps(initial_balanced))
        self._current = json.loads(json.dumps(initial_balanced))

    @property
    def current(self) -> Dict[str, Any]:
        return json.loads(json.dumps(self._current))

    @property
    def last_balanced(self) -> Dict[str, Any]:
        return json.loads(json.dumps(self._last_balanced))

    def perturb(self, next_state: Dict[str, Any]) -> Dict[str, Any]:
        self._current = json.loads(json.dumps(next_state))
        return self.current

    def relax_to_equilibrium(self) -> Dict[str, Any]:
        self._current = json.loads(json.dumps(self._last_balanced))
        return self.current

    def commit_new_equilibrium(
        self, *, actor: str, human_approved: bool, state: Optional[Dict[str, Any]] = None, reason: str = ""
    ) -> Dict[str, Any]:
        assert_r_active_write_guard(actor, human_approved, reason)
        self._last_balanced = json.loads(json.dumps(state if state is not None else self._current))
        self._current = json.loads(json.dumps(self._last_balanced))
        return self.last_balanced


def run_self_tests() -> Dict[str, Any]:
    op_data, reg_data = load_live_state()
    checks = []

    def check(name: str, fn) -> None:
        try:
            fn()
            checks.append({"name": name, "pass": True})
        except Exception as exc:
            checks.append({"name": name, "pass": False, "error": str(exc)})

    def test_g2():
        for actor in ("esmeralda", "esther", "bridget", "lambda", "first-prompt"):
            try:
                assert_r_active_write_guard(actor, True)
            except CanonicalInvariantError:
                pass
            else:
                raise AssertionError(f"Actor {actor} was not blocked!")
        try:
            assert_r_active_write_guard("human", False)
        except CanonicalInvariantError:
            pass
        else:
            raise AssertionError("Unapproved human write was not blocked!")
        assert assert_r_active_write_guard("human", True, "self-test")["allowed"] is True

    def test_bridget():
        for bad_kw in (
            {"human_initiated": False, "prompt": "Hello?"},
            {"human_initiated": True, "prompt": "   "},
        ):
            try:
                request_bridget_host(live_state=op_data, **bad_kw)
            except CanonicalInvariantError:
                pass
            else:
                raise AssertionError(f"Bad Bridget call was not blocked: {bad_kw}")
        res = request_bridget_host(human_initiated=True, prompt="Audit client", live_state=op_data, domains=["lettres", "nombres"])
        assert res["r_active_mutated"] is False and res["human_initiated"] is True

    def test_humidity_and_snapshot():
        snap = compute_live_snapshot(op_data, reg_data)
        assert snap["pairsCount"] == 72 and snap["sigilsCount"] == 144
        assert snap["sephirotCount"] == 10 and snap["vigilantsCount"] == 16 and snap["courtCount"] == 8
        assert snap["cogCounts"]["template"] == 8 and snap["cogCounts"]["live"] == 0
        assert snap["z17BoundaryClean"] is True and snap["bridgetNonIntrusive"] is True
        mono = build_first_prompt_packet(op_data, human_initiated=True, domains=["lettres"], pointing="Mono", reg_data=reg_data)
        multi = build_first_prompt_packet(op_data, human_initiated=True, domains=["lettres", "nombres"], pointing="Multi", reg_data=reg_data)
        assert mono["humidityGateActive"] is False
        assert multi["humidityGateActive"] is True
        assert multi["journalEntry"]["rActiveMutated"] is False

    check("G-2 guard blocks non-human / unapproved R_active writes", test_g2)
    check("Bridget non-intrusive invariant blocks proactive / empty calls", test_bridget)
    check("Live snapshot + Z17 clean + Humidity multimodal gate", test_humidity_and_snapshot)

    def test_equilibrium():
        ctrl = EquilibriumController({"mode": "balanced", "energy": 0})
        ctrl.perturb({"mode": "exploration", "energy": 5})
        assert ctrl.relax_to_equilibrium() == {"mode": "balanced", "energy": 0}
        try:
            ctrl.commit_new_equilibrium(actor="esther", human_approved=True, state={"mode": "auto"})
        except CanonicalInvariantError:
            pass
        else:
            raise AssertionError("Non-human equilibrium commit was not blocked!")
        ctrl.commit_new_equilibrium(actor="human", human_approved=True, state={"mode": "new-balanced", "energy": 0})
        ctrl.perturb({"mode": "temp", "energy": 2})
        assert ctrl.relax_to_equilibrium()["mode"] == "new-balanced"

    check("Equilibrium relaxation default + G-2 commit guard", test_equilibrium)

    passed = sum(1 for c in checks if c["pass"])
    return {"allPassed": passed == len(checks), "passed": passed, "total": len(checks), "results": checks}


def main() -> int:
    parser = argparse.ArgumentParser(description="CLAVIS · The Offices — Hardwired First Prompt CLI")
    parser.add_argument("--self-test", action="store_true", help="Run automated canonical invariant self-tests")
    parser.add_argument("--domains", default="lettres,nombres", help="Comma-separated domains (lettres,nombres,images,sons)")
    parser.add_argument("--pointing", default="", help="Human/client pointing text")
    parser.add_argument("--alias", default="", help="Optional client alias")
    parser.add_argument("--ask-bridget", action="store_true", help="Explicitly address Bridget (human-initiated)")
    parser.add_argument("--json", action="store_true", help="Emit JSON packet")
    args = parser.parse_args()

    if args.self_test:
        res = run_self_tests()
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return 0 if res["allPassed"] else 1

    if not args.pointing.strip():
        parser.error("--pointing is required (or pass --self-test)")

    op_data, reg_data = load_live_state()
    packet = build_first_prompt_packet(
        op_data,
        human_initiated=True,
        domains=[d.strip() for d in args.domains.split(",") if d.strip()],
        pointing=args.pointing,
        alias=args.alias,
        ask_bridget=args.ask_bridget,
        reg_data=reg_data,
    )
    if args.json:
        print(json.dumps(packet, ensure_ascii=False, indent=2))
    else:
        print(packet["receivingPrePrompt"])
        print("\n" + "=" * 68 + "\n")
        print(packet["proceedingPrePrompt"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
