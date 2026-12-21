# Desk dressing prompt template

Use this template to regenerate the visual dressing for one desk.
All desks share the same skeleton (`buildDeskSkeleton`). Only the dressing spec changes.

## Input

```
DESK_ID: {{desk_id}}
PAIR_N: {{pair_n}}
DOMAIN: {{domain}}
ANGEL_NAME: {{angel_name}}
ANGEL_TEXT:
{{angel_text}}
DEMON_NAME: {{demon_name}}
DEMON_TEXT:
{{demon_text}}
EXTRA_LORE:
{{extra_lore}}
STYLE: dark cartoon, low-poly, grimoire, procedural Three.js primitives only
```

## Output (JSON)

Emit a single JSON object:

```json
{
  "deskId": "pair-68",
  "pairN": 68,
  "palette": { "primary": "#hex", "secondary": "#hex", "emissive": "#hex", "accent": "#hex" },
  "atmosphere": "short mood phrase",
  "clutterLevel": 1-5,
  "props": [
    { "kind": "chariot|flame|wheel|familiar|crown|orb|book|plant|crystal|banner|totem|sigil|earth|coin", "scale": 1.0, "note": "why from text" }
  ],
  "creatureHint": "optional creature motif from appearance",
  "symbolMotifs": ["…"],
  "audioCue": { "kind": "pleasant_voice|drone|chime|none", "freqHz": 220, "gain": 0.02 },
  "sealTint": "#hex",
  "sources": ["quoted phrase → prop mapping"]
}
```

## Rules

1. Same skeleton for every desk — never change desk dimensions or grid slot.
2. Every prop must map to a concrete phrase in ANGEL_TEXT, DEMON_TEXT, or EXTRA_LORE.
3. Prefer readable silhouette over poly count.
4. Dark cartoon: saturated emissives, simple shapes, no PBR photo textures.
5. Dual presence (angel+demon) → at least one celestial accent and one infernal accent.
