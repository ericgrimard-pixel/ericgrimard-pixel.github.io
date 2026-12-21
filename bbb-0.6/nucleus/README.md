# NUCLEUS v2 — the generic engine in five rings

11 Dec 2026 (Claude). Revises Nucleus v1 (12 Nov 2026, Drive 1OlzSxbr…, HUB commit 4dcf3df) on Éric's order:
the same five rings and file names, the content rebuilt to the engine as it stands.

Mirror: HUB main 9d6989a (Hub v21.63), um/engine/engine.js rev. 23.17 + relatif 23.20
(SHA-256 d91329952f1c70afc60076749fcc02bf5a402db3ffa3411b326b93b01a325297).

| Ring | File | Role |
| --- | --- | --- |
| 1 | `um_core.f90` | Fortran pure core: knives, normalisation, zones, Fourier, the three collapses, Class 2/3/4 collapse, Z0, cycloid, chamber, ghosts, spacing, throw; V8's sin/cos/hypot for bit parity |
| 2 | `um.h`, `um_hinge.c` | C boundary and hinge: the one flat interface; refuses Inf, bad sizes, takes, masks, knives; NaN = absent, counted |
| 3 | `um_struct.cpp` | C++ structure: Class 1 → 4, and engine.js `rebuild()` order; one flat entry `um_system_run` |
| 4 | `um_agents.py` | Python orchestration: reads any HUB floor file, Esmeralda admits and names every hole, ESTHER verifies the invariants, writes the surface |
| 5 | `um_surface.html` | HTML surface: only draws the JSON ring 4 writes |

Build: `./build.sh`. Proof: `parity/test_parity.py` runs engine.js's own pipeline text (`parity/engine_ref.mjs`)
and the nucleus on the same HUB floors and compares every array: 17 cases, 13 floors, bit for bit.
`tests/test_rings.py`: the hinge's refusals and YB1's stress test of v1 (11 Dec) replayed on v2: 19/19.
YB1's guard layer `um_guard.cpp` (f7c186e8…4d12) links unchanged on v2 (`um_system_zzero` kept): its test 16/16.

## v2.1 — 14 Dec 2026 (Claude), answers to YB1's stress test of 11 Dec (74 tests: 47 hold, 12 break, 15 refine)

Four fixes outside the Fortran core; nothing in um_core.f90 or um_hinge.c changes.
1. build.sh: `-ffp-contract=off` on the three compiles (V09: gcc's default FMA contraction on aarch64 moved dense floors by up to 1.4 units). Parity re-run on x86-64 against engine.js of HUB v21.63 (9d6989a): 17 / 17 bit-exact.
2. um_struct.cpp: a system with 0 objects is refused as « empty system », not « size ».
3. um_agents.py, ESTHER: the check « Z-ZERO inside [0, 2τ] » passed vacuously on NaN (V13). New check « T0 and T1 each have a Z-ZERO », which names the empty take and the missing column. First real catch: ndx100 at its default T0 (2026-01-02) is an empty take, column vol20 missing for every object [À VÉRIFIER : the HUB reads the same NaN there, parity is exact].
4. SHA256SUMS no longer lists tests/rings_results.json, which test_rings.py rewrites on every run.

Left open for Éric, untouched: cycloid orientation (V11), Class 1 overlaps on NFL / MLB (V06), the names D4, Z0 and φ⁻ / φ⁺ (T18, T40, T41), τ branch, G₀, the authoritative transition formula.
