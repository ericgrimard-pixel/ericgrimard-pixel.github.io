# CLAVIS — The Offices · Grimoire 3D

## Open
```bash
cd /workspace/offices-3d && python3 -m http.server 8765
```
Open **http://127.0.0.1:8765/**

## Navigation
Click overlay · **WASD** move · **E/Space** up · **Q/Ctrl** down · **Esc** unlock.

## Desk dressing (generative skin)

**All 80 desks share the same skeleton** (`js/desk-dressing.js` → `buildDeskSkeleton`). Only the dressing layer changes per agent.

### Pilot — Habuhiah · Belial (pair n°68)
- Shem: **Habuhiah** (agriculture / fécondité de la terre)
- Goétie: **Belial** (roi, 80 légions, deux anges dans un char de feu, voix agréable, excellents familiers)
- Qliphoth: shell of the earth / materiality

| File | Role |
|------|------|
| `data/dressing-prompt.md` | Prompt template (contract for regen / LLM) |
| `data/agents/pair-68-belial-habuhiah.json` | Per-agent input text |
| `data/dressing/pair-68.json` | Generated dressing spec |
| `scripts/regenerate-dressing.py` | Deterministic regenerator |
| `js/desk-dressing.js` | Skeleton + prop builders |

### Regenerate the pilot desk
```bash
cd /workspace/offices-3d
python3 scripts/regenerate-dressing.py --pilot
# then reload the page — fetch loads data/dressing/pair-68.json
```

Selecting desk 68 plays the **pleasant_voice** audio cue and shows dressing props (chariot, flame, dual figures, banner80, earth cube, plant, etc.).

### Rollout
Other desks currently use the shared skeleton without a dressing JSON yet. Add `data/agents/<id>.json` then run `regenerate-dressing.py` (without `--pilot`) once the pilot is approved.

## Removed
Ether portals / angel teleport — **strict symmetry**: every desk is fixed in place.

## Kept
8×10 / rings, two towers, Dee rings, four Esther domains, grimoire page flip, dark cartoon, WASD free-fly, ambient audio, Z17.


## Symbolisme des cercles (3D)
Données: `data/symbolism.json` · Module: `js/symbolism-layer.js`

Toggles HUD: **SOFT/HARD** · **COGITARE** · **CYCLE** · **ACTEURS** · **DEE** · **HERMÈS**

Visible in-scene: opposition Soft↔Hard, Cogitare↔Intelligio, cycle θ↔θ+180°, 16 acteurs liés à leurs contraires, Cour E/W/N/S (fiche), Carte Dee (Sigillum/Heptarchia/Watchtowers/Aires), 7 principes hermétiques, formule Z17.

```bash
cd /workspace/offices-3d && python3 -m http.server 8765
# http://127.0.0.1:8765/
```
