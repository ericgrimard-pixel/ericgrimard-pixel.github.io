#!/bin/sh
# Nucleus v2 — build the five rings and run the self-test. Needs gfortran, gcc, g++, python3 + numpy.
set -e
# v2.1 (YB1 stress test V09, 11 Dec 2026): -ffp-contract=off on every ring — gcc fuses a*b+c into FMA by default on
# aarch64 / Apple silicon, which moves dense floors by up to 1.4 units; the proof against engine.js holds only unfused.
cd "$(dirname "$0")"
gfortran -O2 -ffp-contract=off -fPIC -c um_core.f90
gcc      -O2 -ffp-contract=off -fPIC -c um_hinge.c
g++      -O2 -ffp-contract=off -fPIC -std=c++17 -c um_struct.cpp
g++ -shared -o libum.so um_core.o um_hinge.o um_struct.o -lgfortran
python3 um_agents.py
python3 tests/test_rings.py
# Proof against the HUB's own engine.js (needs node ≥ 18 and a HUB checkout):
#   python3 parity/test_parity.py <hub>/um/engine/engine.js <hub>/um/engine/data parity-ledger.json
