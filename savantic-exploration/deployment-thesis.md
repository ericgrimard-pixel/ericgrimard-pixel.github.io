# Deployment Thesis — Katharsis on a Fixed Geometric Substrate

**Status:** DRAFT, uncommitted, prepared 2026-12-12 (America/Toronto) for Éric Grimard
**Folder:** `savantic-exploration/` · **Companions:** [README.md](README.md) · [katharsis.md](katharsis.md) · [role-map.md](role-map.md)

> **How to read this document.** Every claim is tagged:
> **[HUB]** = already defined in this repo (`katharsis.md`, `role-map.md`, `README.md`, Pandemonium Black Paper v2) — used as-is.
> **[SOPH]** = stated in the Sophontic `Geometric-Reasoner-124M` repo (SophonticAI, GitHub).
> **[SAVANT]** = stated in, or read from the files of, `antonypamo/SAVANT-IcosaGNN-IRM` on Hugging Face.
> **[RUN]** = measured by running `verify.py` on 2026-12-12.
> **[INTERP]** = my interpretation. Not a source claim; for Éric to accept, rewrite or strike.

---

## 0. Thesis in one paragraph

**[INTERP]** The 124M reasoner and the 12-role icosahedral GNN are two independent artefacts. Neither mentions Katharsis, Esther, Esmeralda or bones-muscles-fibers (see §7). The thesis is that they can be *deployed together under one architectural reading*: a **fixed geometric skeleton** (bones: the icosahedron and its six diameters, the Esther–Esmeralda one among them), **trainable role activations** (muscles: the 64-dimensional node states), and **many agent fibers anchored to the same bone**. **Katharsis** is then the process that runs along the Esther–Esmeralda diameter and keeps the latent space readable (hygiene) by reducing entropy in real time. The claim is deployable only if a **failure condition** is measured (§5). Without it, this is a metaphor, not an architecture.

## 1. Evidence base (what the sources actually say)

### 1.1 Sophontic Geometric Reasoner 124M — **[SOPH]** + **[RUN]**

| Item | Value |
|---|---|
| Source | https://github.com/SophonticAI/Geometric-Reasoner-124M (public GitHub; **not** on Hugging Face) |
| Cloned commit | `df9caf53b5a0f43f6fa61e9fd96b1a74fd497b60`, 2026-12-10 19:39 EST (committed 2026-12-11 08:39 +08:00) |
| Author / licence | Julian D. Michels, Sophontic Inc. Papers/docs CC-BY-4.0; Python packages and `.safetensors` checkpoints BSD-3-Clause **with explicit patent reservation** (no patent licence granted) |
| What it is (README) | A "`124M`-parameter continuous latent reasoner": 14-paper series, a 3,000-pair MiniBench counterfactual evaluation, checkpoints, and the Perturbation Paradigm toolkit. Base is GPT-2 (`openai-community/gpt2` for the vanilla condition); the Sophontic condition reads the answer "after four latent positions". |
| Reported result (README table) | Strict counterfactual flips, 3,000 pairs: Sophontic 3,000 (100.00%) · Foundation COCONUT 1,814 (60.47%) · textual CoT 739 (24.63%) · vanilla GPT-2 31 (1.03%) |
| `verify.py` | **Exit 0 (PASS).** See §1.2 |

**Important scoping facts.**
- **[SOPH]** The README documents `python3 demo/evaluation/verify.py`; there is **no** `verify.py` at the repo root.
- **[RUN]** `verify.py` has **zero dependencies** (`dependencies = []`) and checks the *recorded* results — SHA-256 digests, schema and parser consistency, and the published totals. It does **not** execute the model. The 652 MB checkpoint was **not** downloaded, so the 100% figure has been re-**verified as recorded data**, not re-**produced**.
- **[HUB]** (`README.md`, Notes) already says: "All Sophontic benchmarks are self-reported. Independent verification pending." That remains true.
- **[SOPH]** The repo contains **no** occurrence of "icosahedr…", "diameter", "bones", "muscle", "fiber", "Katharsis", "Esther" or "Esmeralda" (full-text search, 2026-12-12).
- **[INTERP / correction to a Hub sentence]** The Hub README says the model reasons "through geometric structure alone — no bolted-on chain-of-thought". The Sophontic repo describes *learned latent geometry* (curriculum-trained COCONUT-style latent reasoning on GPT-2), not a fixed polyhedron. "Geometry" in the two artefacts means different things (§3).

### 1.2 `verify.py` result — **[RUN]**

- Command: `.venv-verify/bin/python demo/evaluation/verify.py --report ../verify_report.json` from the repo root (also run as `python3 verify.py` inside `demo/evaluation/`). Python 3.13.5, CPU, stdlib only. Both runs: **exit code 0**, empty stderr, byte-identical stdout.
- Key lines: `"curriculum_pairs": 3000`, `"pair_results": 15000`, `"answer_events": 30000`, `"curriculum_sha256": "sha256:ac390874bf76eda7c0c8c6d16e87d2954ac51eabce885818e59e46412bdec7b4"`.
- Strict flips recomputed from the packets: Sophontic 3000/3000 (6000 correct answers, 0 parse failures) · COCONUT 1814 (106 parse failures) · CoT 739 (38) · vanilla 31 (0). Ten API models at 300 pairs each, e.g. 300/300 for two of them, 48/300 for Llama-3.1-8B-Instruct.
- No failures, no environment fixes needed.

### 1.3 SAVANT-IcosaGNN-IRM — **[SAVANT]**

| Item | Value (as stated on the Hub page / read from files) |
|---|---|
| Owner / id | `antonypamo/SAVANT-IcosaGNN-IRM` — **not** under SophonticAI; no relation to Sophontic is stated |
| Dates | Created 2025-11-25 14:32 EST (19:32 UTC); last modified 2025-11-27 21:58 EST (2025-11-28 02:58 UTC); revision `604d1d92…` |
| Licence | `apache-2.0` in the card metadata. (The card body says to check the Hub page for the licence and "does not define or override" it.) |
| Base model | `antonypamo/RRFSAVANTMADE` (tags also: gnn, icosahedron, rrf, savant, t5; languages en, es) |
| Downloads / likes | 0 / 0 |
| Files | `README.md` 9,913 B · `config_icosa_gnn.json` 471 B · `icosa_gnn.pt` 21,485 B · `.gitattributes` 1,519 B |
| Config | `IcosahedralGNNReasoner`; graph `icosahedron`; `num_nodes` 12; `in_dim` 32; `hidden_dim` 64; `micro_agi_repo` `t5-small`; `embedder_repo` `antonypamo/RRFSAVANTMADE`; roles: física, geometría, información, ética, epistemología, creatividad, simbolismo, entropía, coherencia, musicalidad, cómputo, metacognición |
| Weights (read via pickle opcodes, no unpickling) | `node_emb.weight` [12,32] · `W_self.weight` [64,32] + `.bias` [64] · `W_neigh.weight` [64,32] (no bias) · `w_out.weight` [1,64] + `.bias` [1] → **4,609 parameters**, float32 |
| Intended use (card) | Auxiliary "symbiotic reasoning core": role activations, scoring/control signals, critic/judge of text, educational mapping, research on geometric cognition. Not a text generator. Not for medical/legal/financial decisions; the "ethics" node is "a learned representation, not a normative authority". |
| Eval numbers | **None.** `model_index.results` is empty; the card states training data/losses/"IRM setup" are unknown. |

**[INTERP] Observations from the weights that the card does not state.**
1. The checkpoint holds **no adjacency matrix or buffer**; the icosahedron's edges are not in the files and no model code is published (the card's usage code is labelled "hypothetical", "illustrative pseudo-code"). *Which* role sits at which vertex, and therefore which roles are antipodal, **cannot be verified from the release**.
2. `w_out` is a 64→1 linear head. The Hub's `README.md` says output is "12 role-activation vectors (dim 64)". That is the *hidden state* (the card's pseudo-code returns `role_states: [batch, 12, 64]`); the only shipped readout is scalar.

## 2. Bones, muscles, fibers — the definition (**[HUB]**, unchanged)

Taken from `katharsis.md` and used as the governing definition; I add no new definition.

- **Bones** — fixed geometry: icosahedron, Esther–Esmeralda diameter, phi-tau harmonics, G-zero invariant. (Bridget is the structural layer; Katharsis leaves it untouched.)
- **Muscles** — role activations: 64-dimensional state vectors that fire when a node is pulled by the opposition axis. Tension reshapes emphasis without moving bone.
- **Fibers (myriofibad)** — the multiplicity of agent fibers, each a muscle group anchored to the same bone. Constructive destruction is "instrumented tension exceeding anchor capacity — not prevented, observed."

**Mapping onto the two artefacts**

| Layer | SAVANT-IcosaGNN-IRM **[SAVANT]/[INTERP]** | Sophontic 124M **[SOPH]/[INTERP]** |
|---|---|---|
| Bones | 12-vertex icosahedron (declared in config; edges not shipped). Fits the Hub definition. | **No fixed bone.** Geometry is learned during curriculum training. The nearest analogue is the frozen weights + the fixed K=4 latent pass. |
| Muscles | `hidden_dim=64` node states (`W_self`, `W_neigh`). Exactly the Hub's "64-dimensional state vectors". | The 768-d answer state `h_answer` and the rank-256 MLP readout (Papers 7, 8). |
| Fibers | Not present — the GNN is one reasoner. Fibers would be the *agents* (Esther, Esmeralda, gardienne…) reading it. | Not present. |

## 3. Latent-space hygiene

**[HUB]** Katharsis "is the entropy-reduction mechanism that maintains hygiene in the latent space… It empties the latent space rather than filling it." Hygiene loop: (1) activation enters the 64-d space; (2) Esther measures deviation toward coherence; (3) Esmeralda toward entropy; (4) Katharsis is the real-time comparison; (5) any vector failing G-zero is noise, and unreadability is the failure state.

**Grounding in the sources**
- **[SOPH]** Paper 7 frames representation as a free-energy problem, F[p] = E_p[L] + T·H[p], with H the representational entropy, and states that entropy "depends on the coordinates and scale", so any entropy comparison needs "specified coordinates and a separate entropy estimate". Paper 7 also says the framework originally *predicted* "representational entropy reduction at each successive stage" of the K-pass latent sequence (I did not read the test outcome closely enough to report it), and it reports answer-state Hessian-trace drops of 210× (within the V4 checkpoints), 27× and 24× at two later transitions. This is the closest *published* analogue of "entropy reduction keeps the manifold clean"; it is a different quantity from the Hub's role-level entropy.
- **[SOPH]** Paper 3 ("Dimensional Revelation") defines *accessible dimensionality* — coordinate-aligned axes with independent, meaningful variation — and argues compression increases it. This is a candidate operational meaning for "readable".
- **[SOPH]** The word "hygiene" appears only once in the repo, in `generators/PRINCIPLES.md`, about data-curation steps (decontamination/dedup). It does not refer to latent space.
- **[SAVANT]** The card has entropy and coherence as two of the twelve role nodes, and no hygiene mechanism.

**[INTERP]** The Hub's "G-zero" test and Sophontic's coordinate-dependence caveat point the same way: *a hygiene metric must be defined in fixed coordinates*. The icosahedron could supply those coordinates for the GNN's 64-d space; for GPT-2's 768-d space nothing does yet.

## 4. The Esther–Esmeralda diameter as the Katharsis axis

**[HUB]** Esther (coherence face) and Esmeralda (entropy face) "look in opposite directions along a single diameter of the icosahedron. Katharsis is the coin's edge: the axis itself, not either face." `role-map.md` pairs Esther↔*coherencia* and Esmeralda↔*entropía*. The Pandemonium Black Paper v2 independently gives Esmeralda the hinge (admits only finite tables with ≥2 rows) and Esther the verification of invariants (Z-ZERO ∈ [0,1], zone indices 1–5).

**[INTERP — standard geometry, not from the sources]** An icosahedron has 12 vertices, 30 edges, 20 faces and **6 antipodal vertex pairs** (the "diameters"). Each vertex has 5 neighbours; an antipodal pair is at graph distance 3; removing a pair leaves 10 vertices in two rings of 5. This matches the Hub's phrase "the other ten role nodes" and gives a precise reading: *the diameter is one of six possible axes, and the ten remaining roles sit in two pentagonal rings around it*.

**[INTERP] Deployment consequence.** If *coherencia* and *entropía* are antipodal, the axis is a natural single scalar: the projection of a node-state set onto the coherencia→entropía direction. Katharsis would monitor *how that projection moves the other ten nodes* — exactly the Hub's failure test (§5). **Blocker:** the vertex assignment is not in the release (§1.3). Until the graph construction is obtained or reproduced, "coherencia and entropía are antipodal" is an assumption.

## 5. Testable condition (**[HUB]** with implementation notes **[INTERP]**)

**[HUB]** Katharsis fails when "Esther and Esmeralda's opposition stops producing new angular positions for the other ten role nodes… The backbone has become the cage." The failure is the signal.

Proposed operational reading **[INTERP]**, to be formalised (the Hub defers this):
1. Fix the vertex map (which role sits where). Compute the diameter direction d between the Esther and Esmeralda vertices.
2. For a stream of inputs, record the 10 other node states. Measure their angular positions relative to d (e.g. the angle of each node's state to d).
3. Katharsis is *alive* while the set of angles keeps changing with the input (non-degenerate spread); *failed* when it collapses to a fixed configuration regardless of input.
4. Hygiene check: state vectors failing the G-zero bound are counted as noise. Alarm when the noise fraction crosses a pre-registered threshold.
5. Pre-register thresholds *before* looking at data, in the spirit of Sophontic's own preregistration practice (Paper 14 supplement).

Out of scope: the Popper thread is separate and not wired in here. The only link is the Hub's own sentence that Katharsis "earns its existence by being able to fail".

## 6. Deployment proposal

**[INTERP]** Keep both artefacts as *separate processes behind a narrow interface*, because their licences and natures differ.

1. **Substrate (bones):** SAVANT-IcosaGNN-IRM as the fixed 12-node geometry (Apache-2.0 per card metadata). Reproduce the graph construction and pin it in a test.
2. **Reasoner (muscles source):** Sophontic 124M stays an *independent* strict-flip reasoner. Its outputs are not projected into the icosahedron until a mapping from 768-d to the 32-d `in_dim` exists and has been justified. RRFSAVANTMADE's 32-d embedder is the card's route, which the Hub already lists as a mapping target.
3. **Fibers:** Esther and Esmeralda as *readouts on the diameter* (the Hub's question in `role-map.md`), with gardienne above the graph.
4. **Katharsis:** a monitor, never a generator; logs the §5 statistics.
5. **Licensing caution:** Sophontic checkpoints and code are BSD-3 *with patent reservation*; documentation and papers are CC-BY-4.0. Check before any commercial deployment.
6. **Governance:** the SAVANT card says the "ethics" node is not normative and that high-stakes uses need human review. Keep that language.

## 7. Term-grounding audit — what exists where

| Term | Hub repo | Sophontic repo | SAVANT card/files |
|---|---|---|---|
| bones / muscles / fibers | `katharsis.md` (full definition) | none | none |
| Katharsis | `katharsis.md` | none | none |
| Esther / Esmeralda | Hub docs, Black Paper v2, `um/nucleus` | none | none |
| diameter | `katharsis.md` ("single diameter of the icosahedron") | none | none (icosahedron stated; vertex pairing not shipped) |
| latent-space hygiene | `katharsis.md` | "hygiene" only for data curation | none |
| icosahedron | Hub docs | none | yes (config, card) |
| entropy / coherence | Hub docs | entropy: Papers 1, 7, 9, 10, 11 (and others) | two of the twelve roles |

## 8. Open questions

1. Which pair of roles occupies the Esther–Esmeralda diameter, and is it *coherencia*/*entropía*? (The vertex map is not in the SAVANT release; is there code or a notebook from the author?)
2. Should the 100% strict-flip figure be reproduced by downloading the 652 MB checkpoint and running it on CPU, rather than only verifying the recorded data?
3. Is Sophontic's "geometry" meant to be identified with the icosahedral geometry? The sources say no; the Hub README currently implies yes. Do you want that sentence softened?
4. The Hub `katharsis.md` says its formal definition is pending a YB1 latent-space probe. YB1 was not loaded or contacted for this draft. Is §5 acceptable as a placeholder until then?
5. Do you want the node state read as 64-d vectors (Hub text) or as the scalar `w_out` score (the only shipped head)?
6. Licence/permission: should Sophontic (Julian Michels) or antonypamo be contacted before the thesis is published on the Hub? (Nothing has been sent to anyone.)

---
*Draft only. Not committed, not pushed. Companion HTML: `deployment-thesis.html`.*
