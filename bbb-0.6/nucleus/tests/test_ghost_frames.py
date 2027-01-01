"""v22.21 (Éric, voice, 31 Dec 2026): short ghosts sit on the eased path and keep their own moment, so each one is drawn with the
shape, colour and angle of that moment. Needs no compiled core: python3 tests/test_ghost_frames.py"""
import ast, math, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); N = os.path.dirname(HERE)
src = open(os.path.join(N, "um_agents.py"), encoding="utf-8").read()
fn = next(n for n in ast.parse(src).body if isinstance(n, ast.FunctionDef) and n.name == "_ghost_frames")
ns = {"np": np, "math": math}; exec(compile(ast.Module([fn], []), "um_agents.py", "exec"), ns); GF = ns["_ghost_frames"]
bad = 0
def ck(n, ok):
    global bad; bad += not ok; print(("ok   " if ok else "FAIL ") + n)
# a bent path: X rises fast then lands, Y falls slowly then crashes (the C2 direction), 32 samples like um_path
c = lambda t: (math.pi * t - math.sin(math.pi * t)) / math.pi
P = np.array([[1 - c(1 - u), 1 - c(u), 0.0] for u in np.linspace(0, 1, 32)])
g, u = GF(P, 5)
ck("5 ghosts, 5 moments", len(g) == 5 and len(u) == 5)
ck("moments step back from the arrival by k/5: the ghosts cover the whole run (31 Dec 2026, 17:13)", all(abs(u[k] - (1 - (k + 1) / 5)) < 1e-12 for k in range(5)))
ck("the last ghost is the starting object: moment 0, at the start of the path", u[-1] == 0 and np.allclose(g[-1], P[0]))
ck("surface data asks for five ghosts when the object moved", "_ghost_frames(path, 5 if ng.value else 0)" in src)
ck("each ghost lies on the eased path (not on the straight chord)", max(abs(gi[0] + gi[1] - 1) for gi in g) > 0.05)
lin = lambda t: P[min(30, int(t * 31))] + (P[min(31, int(t * 31) + 1)] - P[min(30, int(t * 31))]) * (t * 31 - min(30, int(t * 31)))
ck("each ghost is the path at its own moment", all(np.allclose(g[k], lin(u[k])) for k in range(5)))
ck("no ghosts when the core says the object did not move", len(GF(P, 0)[0]) == 0)
page = open(os.path.join(N, "um_surface.html"), encoding="utf-8").read()
ck("surface draws each ghost with its own shape (gu < .5 ? za : zb)", "z:gu<.5?o.za[3]:o.zb[3]" in page)
ck("surface draws each ghost with its own colour, stretch and angle", all(s in page for s in ("col:gcol", "st:lg(LV.stretch,4)", "rot:(lg(LV.roll,8)")))
agents = src
ck("surface data ships the ghosts' moments", '"gu": [round(u, 6) for u in gu]' in agents)
print("all ok" if not bad else "%d FAIL" % bad); sys.exit(1 if bad else 0)
