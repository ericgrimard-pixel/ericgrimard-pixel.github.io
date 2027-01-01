# HYPERCUBE — the hypercube option of the X, Y and Z windows

Folder of its own, like the Manifestation engine (`/um/engine/`), in the same language as that engine (JavaScript, Three.js).
Claude, 1 Jan 2027. No version number: Éric reserves the numbering. Not pushed: Grok reviews and pushes after v22.22.

## What it does

- In the attribute window of **X, Y and Z only**, a small **H³** button in the top-right corner of the Gaussian window (the one-dimensional line where the cutters are worked). It unfolds that line into the hypercube (Éric, 1 Jan 2027: "H cube… this is where you unfold to the chargeable hypercube"). No other attribute shows it.
- H³ opens the hypercube window **in the attribute window's place and size**, so the scene stays visible and reacts at once.
- **The window has the cube's own geometry** (Éric, 1 Jan 2027: the interface in the same geometry as what operates it, as the math, as what
  inhabits it, "kind of fractal"). As in his drawing, the window is the **inside of the cube**: four walls of four cells around the back wall,
  and the back wall is the live cube itself (his "Active Background"), turned the same way. **Swipe** the walls (or press an arrow key) and the
  cube turns a quarter turn; walls and cube turn together. Any of the 24 orientations is reachable.
- **24 cells = four on each of the six faces** (his drawing): **A B C D** on the X faces, the Greek cells **⌒ Σ Λ Ω** on the Y faces,
  **1 2 3 4** on the Z faces. A cell feeds the axis of its face (8 cells per axis). **One cell is worked at a time**: tap it on a wall or in the cube.
- The few controls on top: **X · Y · Z**, three free switches (X, X + Y, X + Y + Z or any other pair: giving a cell of an axis not yet fed its analysis switches that axis on), the cell's **stack** (1, 2, … and **+**: no cap),
  **A**, **C**, the cell's **Gaussian with its four knives** (20/40/60/80 preset, movable: the line stretches, the five zones stay as addresses), **±**.
- Every set layer of every cell of an axis is read in the five zones of its own knives; the axis gets **one result**, the collapse (mean) of those
  readings, take by take. It becomes the axis's line (`hc0`, `hc1`, `hc2`), so it feeds the Fourier exactly as any X, Y or Z line does.
- **The core is the cube that is cut, sliced and diced** (Éric: the labelled cube is the interface; "the important one is the one that is cut,
  sliced, and diced"). It is the live cube in the back wall. Its fixed addresses are the five zones of every axis, so it is diced into
  5 × 5 × 5 = 125 dice. **Cut · Slice · Dice**: the cut planes alone (four per axis, with the objects), one slab across the axis of the cell being
  worked, or all 125 dice, each as large and bright as what it holds (an empty die stays empty: absence is a result). Tap a die to read its address
  and count. The cube is see-through: the cells that hold an analysis, and the one being worked, sit on its faces; tap one to tweak it.
- **Every move stays open** (Éric: "completely open to the user"): tweak a cell's knives or ±, add an analysis on an axis not yet fed, change the
  analysis on an axis, change its comparative C.
- **We target the middle** (Éric: "we put the cutters of our result line where the middle cube is… we take the acceptable result zone and we stretch
  it and make it fit into the width of the cube, on that axis… 24 times"). On every cell, the acceptable zone is the stretch between its two inner
  knives; the reading puts exactly that stretch on the middle die's width on that axis, so moving those knives bends, stretches or squeezes the line.
  The stretch can sit anywhere on the curve, three quarters out included: drag inside it to slide it whole; a knife pushes its neighbours.
  The middle die is the aim, in gold: the **Λ** (Éric: "whatever falls in the fair middle on the three axis actually fall in a lambda… the landing zone… the target… the trap"), the needle in the haystack. **Λ n** counts what enters Λ. **Acceptance level** (Éric: "we can have threshold on what is the acceptance level into that lambda"): an object enters Λ when, on each of X, Y and Z, at least that share of the axis's cells read it inside the acceptable zone. 100 % (every cell; my pick as the default), 75 %, 50 %: tap the Λ count to change it.
  One small button switches to the corner aim ("the small miracle — cornered aimed targets", the easy first form); sketch #2 says "CORNERED OR CENTERED".
- **Demo:** three cells per axis, each with its A and C, give three readings per axis; the axis result feeds X, Y and Z, and the engine derives the
  short and long Fouriers from them, so the nine are filled and the Kobayashi Maru reads them.
- To take the hypercube off an axis: choose another analysis in that axis's window, as for any analysis.

## Files

- `hypercube.js` — the whole tool. The engine's bridge line hands it the engine state, and in the Hub engine also the λ traps (`TRAP`). Any copy of the engine hands it its state at each boot (`window.__umHCBridge`), so the same file serves the Hub
  (`/um/index.html`, every universe) and the eight door pages (`/um/door/systems/*`).
- `index.html` — entry page: opens the Hub with the hypercube already open on X, Y or Z (`../index.html?hypercube=X`).

## Sources (nothing else)

- Éric, voice, 31 Dec 2026 – 1 Jan 2027 (the rule in the Canon, the build orders of the call, and the fractal rule).
- Éric's three drawings, phone photos of 31 Dec 2026, 21 h 46–21 h 47 (copies in ÉCHANGE): the 24-cell hypercube and the inside view;
  "The small miracle — cornered aimed targets"; "Needle in the haystack" with the SUBSTANCIATOR.
- *Synthetic Intelligence: Esther and Esmeralda — Board Edition Rev. 1.0* (19 Sep 2026), §14.
- Locked rule 8 (20 Dec 2026): scores on every edge of every face; the hypercube never enters The Office.
- Sketch #2 of 21 Dec 2026 as Grok described it ("CORNERED OR CENTERED"); Canon lines on the knives, the ± sense, the collapse and C.

## OPEN (named, not filled)

1. Which label family goes on which axis: here letters on X, Greek on Y (vertical, as underneath in the drawing), numbers on Z. The inside-view
   sketch puts letters on the ceiling, numbers on the left and Greek on the floor, so the two sketches differ.
2. What the cell labels mean (A B C D, 1 2 3 4, the curve, Σ, Λ, Ω): here they only name the cells.
3. How A and C fold into one reading of a cell: here A gives the reading and C is compared with A (rank correlation at T₁).
4. How the layers of one axis collapse into its result: here the plain mean (Canon: a collapse is an average).
5. The drawing shows three zones (NO! / MAYBE! / YES) and drawing 3 about four rings; the build keeps the Canon's five zones (three nested shells
   around the middle). Sketch #2 also names DRILL and REDUCE: not built, their meaning is not in the sources I have.
5b. Settled by Éric (1 Jan 2027, 3 h 05 UTC): the axis keeps the average; "we twist that, we stretch that line. So what we put in the middle in the
   cube can be like 3 quarters out". So the knives move freely (a knife pushes its neighbours) and a drag inside the framed stretch slides knives
   2 and 3 together: the middle die holds whatever stretch they frame, wherever it sits on the curve.
6. The inside-view sketch's right wall ("Weather maps", a swirl) and the ring of twelve circles around a centre on the back wall (also around
   the rim of the full cube): not built; the back wall shows the live cube.
6b. Settled by Éric (1 Jan 2027, 3 h 13 UTC, "that should be by default"): **the hypercube's Λ arms the engine's λ trap** (v21.50, the three
   bands on X, Y, Z). Aiming at the middle, it arms the λ that B sets with the middle die on each axis it feeds (−.2 … .2 on its result line)
   and the axis's own middle zone on the others; it never overwrites a λ set by hand and takes back only the λ it armed. The engine's λ catches
   the whole middle die; the Λ count with its acceptance level is the stricter reading in the window. The door pages' engine copies have no λ traps,
   so nothing is armed there. The Greek cell labelled Λ on the interface cube is only a name (its meaning is open).
7. The SUBSTANCIATOR (shape, colour, spin, saturation, angle Z, angle Y): the drawing ties the hypercube to physical attributes; tonight's rule
   keeps it to X, Y and Z, so it is not built.
8. Noosphere's 3D scene is in the v22.22 series, not on main yet: it gets the hypercube once it carries the bridge line.
