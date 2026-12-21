# Black Box Buster · bbb-0.5

A unit that sits beside a client's AI system. It reads only how much and when, never the content, and it reports to two parties:

- **the client's AI** gets a **FIX**: moves inside its own boundaries. The client's AI re-runs its own simulation and applies the fix only if its own numbers agree.
- **the human operator** gets a **FLAG**: the diagnosis box, read against the agent's main drives. It says what carries the outcome, what modulates it, which levers could climb, which fence is pressed, what never moves, and which motion touches nothing. A flag carries no move. Only the human redraws a boundary.

That is the thin line: one signed packet, one way, and nothing else crosses it.

## The spine (Pandemonium Black Paper, five rings)

The build follows the five-language spine of the Black Paper (7 and 12 Nov 2026). Its rule is that a sixth language is a sixth failure mode at the hinge, so **there is no Rust layer**. The safety the Rust skin was meant to give comes from the C hinge and the crowns instead.

| Ring | Here | Does |
|---|---|---|
| Fortran | `core/bbb_core.f90` | the invariant mathematics: places, zones, E8 walk, witnesses, pair reading, shadows. No I/O, no state. |
| C | `core/bbb_hinge.c` | the one validated door. It refuses fewer than 2 decisions, empty tables, NaN and infinity, and it pre-scales columns so that ±1e308 cannot overflow. It returns 0 or −1, and no exception ever crosses it. |
| C++ | — | not needed in this unit |
| Python | `bbb/` and `client/` | orchestration and the crowns: the sidecar, the popper, the packets, Esther, and the client adapter |
| HTML | — | the scene, still to come (HUB / Circles) |

| Crown | Acts as |
|---|---|
| **Esmeralda** | the steward of the floor and the hinge. The sidecar admits only how much and when, and the hinge admits only a finite table. |
| **Esther** | the verifier. Before anything leaves, 11 invariants are checked, each with its equation (`bbb/crowns.py`); bbb-0.5 adds a twelfth per packet: every channel a packet names, anywhere in it, is a key. |
| **Clavis** | the keyring. The map from anonymous key to real name is held only by the client. |

## Run it

```bash
./build.sh                 # gfortran + gcc → core/libbbb.so, then NUCLEUS v2.1 (sums checked, self-tests)
python3 tests/test_core.py # 9 checks
python3 demo.py            # synthetic 128-lever agent, end to end
python3 daily.py           # the daily reading through NUCLEUS: two days, a drift on day 2
python3 tests/test_connect.py   # the plugs end to end
python3 tests/test_bridget.py   # the wards on a simulated Bridget court (--seeds 10, --sweep, --time)
```

## The wards (bbb-0.5) — asleep is not broken

A court of agents (Bridget's sixteen thrones, their cohorts and legions) raises a question no single reading answers: when an agent goes quiet, is it asleep or broken? `connect/wards.py` answers it every morning, inside the client's walls, from two things only — the ledger the OTel tap keeps (calls, failures, tokens given back, time, and who called whom) and the Buster's reading of what one call and one failure of each agent do to the outcome. Each agent is compared with the last morning it was seen awake and well.

| State | Meaning |
|---|---|
| AWAKE | called, and well ("woke today" when it was silent before) |
| ASLEEP | not called, though silence at its old rate cannot be chance. **MISSED** when its calls used to help: its sleep may cost, and only the human knows whether it was meant. **FOLLOWS** when every agent that called it is down too: the cause is above it |
| QUIET | not called, but too rarely called before to tell sleep from chance |
| BROKEN | its calls fail beyond its own and the court's background; **UNREACHABLE** when every call fails. The price of one failure is read from the outcome |
| HOLLOW | answers, fails nothing, yet does not do its work. **EMPTY**: gives back next to nothing. **SILENT**: normal volume, but each call now costs the outcome, apart from the court's own change — the agent is missing a beat |
| NEVER SEEN | on the client's roster, never called: asleep or absent cannot be told apart (INCOMPLETE) |

The wards travel in the FLAG with keys only; the client's adapter gives the names back to the human. Tested on a **simulated** court shaped like Bridget's (the real Bridget emits no traces): 170 runs, 350 mornings, 23,360 verdicts, 2 false alarms (0.01 %), 0 on fault-free courts, sleep and breakage never confused. Its honest limit: an agent that dies without leaving a span looks like sleep, so it comes out ASLEEP · MISSED and the cause stays with the human. Full numbers: `tests/bridget_report.txt`.

## The door and the kit (bbb-0.4) — plugging into a real system

A client comes in through the same door as the HUB's ✉ Invitation: `door/bbb-door.html` follows the invitee journey page (um-invite-demo-v2), its frame, type and steps. The client chooses what to allow (traffic, decisions, settings), where the reader runs (inside their own infrastructure by default), how it plugs in, and how their AI hears the fix. The page builds the exact commands for the kit.

The kit runs inside the client's walls and opens no network connection:

```bash
python3 connect/bbb_connect.py init --kind otel  --source ./otlp-export --outcome app.outcome.score
python3 connect/bbb_connect.py init --kind jsonl --source ./actions     --outcome quality   # or csv
python3 connect/bbb_connect.py read            # every morning; --day YYYY-MM-DD for one day
python3 connect/bbb_connect.py status
python3 tests/test_connect.py                  # the plugs, end to end
```

| Plug | Status | What is read |
|---|---|---|
| OpenTelemetry GenAI traces (OTLP/JSON) | ready, tested | one action per outermost `invoke_agent` / `invoke_workflow` span: request settings (L2), duration, tokens, calls per tool and per operation below it (L0), scores (L1). Message, instruction and tool-result attributes are never read. The gen_ai conventions are still marked Development in 2026; MCP calls share them since v1.42 |
| Log export, JSONL or CSV | ready, tested | one line per action; numeric fields are levers, text is dropped unread |
| Observability platform | ready through OTLP | any platform that forwards OpenTelemetry |
| MCP gateway mirror (spec 2026-07-28) | on request | method and tool names ride in request headers, so a read-only mirror counts tool use without opening calls |
| Event stream (Kafka, Kinesis, Pub/Sub) | on request | a read-only consumer group of its own |
| Settings store, open weights | on request | daily snapshot, never written |
| Interpretable features (sparse autoencoders) | next | activations of open models as named features |

Delivery of the fix to the client's AI: a signed file in the outbox or this invitation's email thread (ready); a read-only MCP server or A2A 1.0 with signed Agent Cards (on request).

Two rules came with the first real plugs:
- **The fix moves settings only.** Traffic (L0) and decisions (L1) are read and diagnosed, never set; `Settings.settable = (2,)`. A drive that is not a setting is marked "read, not a setting".
- **Echo levers.** A lever that moves only as an exact sum of others (a total beside its parts, a copy under another name) would split one effect across several names. It is read through its parts and named in the box as an echo (Canon 04).

On a synthetic support agent (900 invocations a day, OTel traces with a secret string in every message attribute), the reading found the two drivers (temperature, document retrieval) and their coupling, read no message, moved temperature from 0.92 toward its true best (0.31 against 0.35), and on the second morning marked temperature as climbing.

## The daily reading — prevention, not autopsy

Class 1 is one **action**: a single decision of the agent, with the levers' readings attached. The levers are the columns, and the days are the takes. The record of each day becomes one HUB floor of kind `cols` (`bbb/floor.py`), which is the format the HUB engine already reads. That floor passes through **NUCLEUS v2.1** (Claude, 14 Dec 2026), which is vendored unchanged in `nucleus/` and has its sums checked at build. The nucleus's own Esmeralda admits the floor and names every hole, and its own ESTHER verifies the invariants. It returns each day's Z-ZERO, the cycloid between the days, and the surface the human looks at. The Buster also reads each day on its own: drives, ladder and fix. This is a layer pushed into the existing structure, and none of the foundation is rewritten.

On day 2, the agent drifts: one driver (lever 29) moves 0.9 sd away from its best. Nothing has broken yet; the outcome only slips (−6.01 → −6.79 per action). The next morning:

```
NUCLEUS Z-ZERO   day 1 2.7008 → day 2 2.8286   (τ 2.7601) · ESTHER 12/13 hold (Canon 07 measure: INCOMPLET in the nucleus)
ladder           L2_param_029   #6 → #1   could add +0.22 → +1.01   ← climbing
                 every other lever holds its place
fix              day 1: 10 moves, 0 stray · day 2: 10 moves, 0 stray, lever 29 brought back toward its best
```

So the drifting lever goes to the top of the list on the morning after, before anyone opens an autopsy. The daily reading takes the day's typical setting as the present (`present="median"`), not its last action.

Needs Python 3.10+ and numpy.

## What the demo shows

The client's agent has 128 levers. Hidden inside it are 8 drivers, a lever pressed against its boundary (17), a lever that never moves (42), and a lever that does nothing alone but changes how driver 56 acts (66, a coupling). The other 117 levers move and do nothing. The buster sees none of this, only keys, numbers and times.

```
surrogate    residue 0.046 on main effects alone → 0.028 with the pairs read
Esther       11/11 invariants hold before anything leaves
POPPER → FIX  (to client AI) moves inside the fence → client re-runs its own simulation → applied
POPPER → FLAG (to human) · diagnosis box, read against the main drives
  drives       9 · drives and pairs explain 97 % of the outcome
     3  L2_param_056  10.3 %  moved by the fix · modulated by L2_param_066 (coupling +0.42, z 12)
     9  L2_param_017   3.3 %  pressed against its upper boundary
  ladder       10 levers · now → could
    # 5 → #1  L2_param_029   9.3 % now · could add +3.75 inside its fence   ↑ rises
    #10 → #3  L2_param_066   0.0 % now · could add +0.87 inside, +1.00 past  ↑ rises
  fence        L2_param_017 pressed against its upper boundary · better past it · unverified
  blind        L2_param_042 never moves · INCOMPLETE
  idle         117 of 127 moving levers touch no main drive

truth check (demo only)
  drives identified 9/9 real · 0 false   coupling 56 × 66 found · 0 false pairs   stray moves 0
  gain captured: with the pair reading 88–97 % of what the fence allows · without it (bbb-0.1) 76 %
```

## How many decisions, how many levers

These numbers come from the same 128-lever agent at different record sizes.

| decisions read | drives found | coupling | pressed fence | gain captured | false readings |
|---:|:--:|:--:|:--:|:--:|:--:|
| 100 | 0 / 9 | missed | missed | 16 % | 0 |
| 200 | 4 / 9 | found | missed | 63 % | 0 |
| 400 | 7 / 9 | found | missed | 69 % | 0 |
| 800 | 9 / 9 | found | sometimes | 83–97 % | 0 |
| 1 600 | 9 / 9 | found | found | 92 % | 0 |
| 3 200 | 9 / 9 | found | found | 91 % | 0 |

The rule of thumb is about 6 decisions per lever for a full reading, and about 12 per lever before a pressed fence is read reliably. With too few decisions it reads less, but it never invents a drive or a pair.

There is no ceiling on the number of levers in principle. The ceiling in this build is the joint witness fit, which grows with the cube of the lever count: 0.2 s for 128 levers, 2.7 s for 256 and 45 s for 512. Past a few hundred levers, the next build reads each lever alone first and keeps only the ones that matter (this is cheap and grows linearly), then hands the joint fit to an optimised linear-algebra library.

## How it reads

Each name is written with its equation beside it.

| Step | Name [equation] | Where |
|---|---|---|
| Place | u [=(x−mean)/sd] for the witnesses. v [=2q−1], where q [=(rank−½)/n] is the empirical percentile and ties take their mean rank. This is the quantile rule of the HUB engine, and it keeps the five zones at 20 % each even on fat tails. | `bbb_position` (through the hinge) |
| Zones | Ω [q<.2] · φ⁻ [−0.6≤v<−0.2] · Σ [.4≤q<.6] · φ⁺ [0.2≤v<0.6] · A [q≥.8]. The knives are preset and movable. | `bbb_zones` |
| Walk | each moment is folded onto 8 axes and placed on its nearest E8 point [E8 = D8 ∪ (D8+½)]. E8 serves as a quantizer only (Canon 08). | `bbb_fold_e8` |
| Witnesses | 16 bootstrap ridge readers on [u, u², uᵢ·uⱼ for the pairs read]. The residue [=SSE/SST] is the share nobody explains. | `bbb_fit_witnesses` |
| Drives | the share of the outcome's variance a lever carries alone [var(w₁u + w₂u²)/var(y) ≥ 1 %], seen in the past half and the present half | `popper.main_drives` |
| Pairs | mode D, Discriminant: each drive's record is cut at its own knives, the middle Σ is squeezed out, and the two sides are compared [z = (slope_A,φ⁺ − slope_Ω,φ⁻)/se]. A pair is kept only if it is read both ways (z ≥ 4) and in both epochs (z ≥ 2). The coupling is then read jointly with every main effect. | `bbb_discriminant`, `popper.read_pairs` |
| Shadows | the cohort and the legion: many nudged copies of the present. Each nudge follows the witnesses 3 times in 4 and builds the contrary the 4th time. Score [mean − 1·sd across witnesses]. | `bbb_shadows` |
| Residue gate | inside the fence, a step is kept only if the witnesses' disagreement does not rise above where the agent already goes [spread ≤ max(spread at present, 90th pct over the record)] (Canon 07) | `bbb_shadows`, `popper.examine` |
| Omission | a move the result does not need, or that is not 3 sd above zero, is dropped | `bbb_shadows` |
| Consensus | 5 shadow runs; a move survives if 3 of them make it. Then past and present must both see it. | `popper.examine` |
| Ladder | each lever runs alone along its reach while the others hold still. Its potential [max of mean − 3·sd] is ranked against its present share. A lever that is not a drive is listed only if both epochs confirm it. | `popper.examine` |

## Purity: mirror position

The mirror is x → −x on any single lever, and it sits on that lever's own median. Its place mirrors (v → −v, so Ω ↔ A and φ⁻ ↔ φ⁺, with Σ staying put), and its boundaries swap. The reading keeps the same drives, pairs and ladder, the coupling changes sign, and the fix in raw units is the exact mirror image. This is tested in `test_mirror`. The E8 walk is **not** mirror-invariant, because the fold sums levers; that fold is OPEN (O-2).

## Security comes from the shape

1. **Read-only.** The sidecar calls only `read()`. In deployment it runs as its own process with a read-only credential.
2. **Content-blind.** Every value must be a finite real number. Text, bytes and objects are refused and counted.
3. **Anonymous.** Lever names are hashed (HMAC-SHA256) with a salt that never leaves the client.
4. **One way out.** The only thing that leaves is a packet. A FIX has exactly five fields per move; a FLAG carries no move at all.
5. **Boundary lock.** No packet can carry a change to a boundary.
6. **Signed.** Packets are HMAC-signed with a key the client holds.
7. **Hinge.** Nothing reaches the core except a finite table of at least two decisions.
8. **Esther.** 11 invariants are verified before anything leaves.

## Provenance

The opposition principle behind the pair reading, which reads a lever through its contrary and squeezes the middle to define the sides, comes from the corpus: the synthetic creativity of the Epiphany Protocol (opposition generates the poppers), Esther's night simulations, and mode D (Discriminant) of the HUB. Sophontic's open release (Geometric Reasoner, paired perturbation records) is a parallel line that Éric pointed to. **No code, weights or data from Sophontic are used here.** Their manuscripts are CC-BY-4.0, and their code and weights are BSD-3 with a patent reservation. The discriminant test is our own, written from the corpus and from classical statistics.

## Status (three levels)

**Holds.** The E8 nearest point (2000 points against the 240 roots). Places and zones at 20 % on fat tails. The hinge's refusals and pre-scaling. Witness recovery. A coupling read that no single lever shows (z 49), recovered at 0.6. The exact mirror. Content refusal, hashing, signature, boundary lock. In the demo: 9/9 drives with 0 false, the coupling found with 0 false pairs, 0 stray moves, and Esther 11/11.

**Breaks.** Nothing in the checks. Esther broke the build once in this version, when the residue gate changed and her equation had not yet followed. She stopped the packet, which is her job, and her equation now matches the gate. In the demo, the pressed fence is not always read at 800 decisions; it is reliable from 1 600.

**To refine.**
- The joint fit grows with the cube of the lever count. It needs screening first and a linear-algebra library past about 500 levers.
- The ladder moves levers one at a time, so a coupled pair's joint potential is shown only through the fix.
- Couplings between two levers that are not drives are not read, because the reading is conditioned on the drives by design.
- In the OTel door test (`tests/test_connect.py`) the fix also nudges two settings that do nothing (top_p, max_tokens) beside temperature. Present since bbb-0.4; to be examined.
- The wards need about 5 failures and 5 % of an agent's calls in one morning to call it broken; a rolling window over several mornings would catch lighter, slower faults.
- In the nucleus floor, each action lives on its own day only, so Esmeralda names every action as absent on the other day. That is by design, and it is named rather than hidden.
- The nucleus marks its Canon 07 residual-incoherence measure as INCOMPLET. The Buster's residue (SSE/SST, and the witnesses' disagreement) is a candidate for it. That decision is Éric's; the nucleus is not changed.

**OPEN.**
- The fold onto 8 axes (O-2) and the lattice scale.
- Real taps: traces for L0, decision scores for L1, open weights for L2.
- The scene for the human (HUB / Circles).
- Drift of the walk over time.

## Files

```
core/bbb_core.f90     Fortran ring: invariant mathematics
core/bbb_hinge.c      C ring: the validated door
bbb/sidecar.py        Esmeralda's floor: read-only, content-blind, the blank frame L0/L1/L2
bbb/popper.py         drives, pairs, shadows, ladder → FIX and FLAG
bbb/crowns.py         Esther's invariants
bbb/floor.py          the bridge: the agent's record → a NUCLEUS floor (Class 1 = action, takes = days)
bbb/packet.py         the thin line: signed, boundary-locked
bbb/core.py           Python binding
client/adapter.py     client side: Clavis keyring, own simulation, human queue
demo.py               end-to-end run, with and without the pair reading
daily.py              the daily reading through NUCLEUS: two days, a drift on day 2
nucleus/              NUCLEUS v2.1, vendored unchanged (five rings, Esmeralda, ESTHER, surface)
tests/test_core.py    9 checks
tests/test_connect.py the plugs end to end: OTel traces, JSONL export, two mornings through the CLI
connect/taps.py       the plugs: FileTap (JSONL, CSV), OTelTap (OpenTelemetry GenAI, OTLP/JSON)
connect/bbb_connect.py the client's kit: init, read, status (--roster for a court)
connect/wards.py      the wards: awake, asleep, broken, hollow, never seen
tests/bridget_sim.py  a simulated court shaped like Bridget's, with planted faults
tests/test_bridget.py the Bridget test; bridget_report.txt, bridget_output.txt, bridget_results.json
door/bbb-door.html    the invitation door for the Buster
build.sh              build the core
```

Universal Metaphor Initiative · Black Box Buster · bbb-0.5 · 16 December 2026
