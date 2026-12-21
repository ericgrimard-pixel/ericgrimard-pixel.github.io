# CLAVIS · The Offices (app fusionnée)

Fusion des deux apps : **CLAVIS** (catalogue 72 paires / 144 sceaux, seek, domaines, fiches) + **The Offices** (vaisseau 3D, 80 postes, anneaux, 4 domaines Esther, grimoire, Z17, Cour des 8, tours).

## Ouvrir
```bash
cd /workspace/CLAVIS-Offices && python3 -m http.server 8770
```
**http://127.0.0.1:8770/**

## Modes
- **Vaisseau 3D** — Offices
- **Répertoire** — logique CLAVIS (table cherchable, mêmes données)

## Superposition Black Box Buster & Esmeralda (20 déc 2026)
Couche ajoutée, rien n'est remplacé : `data/operational-bbb-esmeralda.json` (72 paires ange ↔ démon avec rôle du registre offices_195.csv, vigilant Yi King, séphira du chœur ; 16 vigilants Yi King ; 8 gouverneurs trigrammes ; 10 séphiroth ; 16 acteurs ; cycle alchimique ; 7 principes hermétiques ; Cour des 8 ; Z17). Affichée dès l'ouverture dans la fiche de droite, sur chaque sceau, siège et Z17, et dans RÉPERTOIRE (colonnes Séphira / Rôle registre / Black Box Buster / Esmeralda + sections). Copies sources : `data/offices-registre.json`, `data/symbolism.json`. Statut : [PROPOSÉ].
Correctif : le dos du grimoire (`Object.assign(..., {position})`) levait une TypeError qui arrêtait la scène 3D ; position posée via `spine.position.set(...)`.
Sauvegarde avant modification : `/workspace/CLAVIS-Offices.bak-2026-12-20/`.
