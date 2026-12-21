#!/usr/bin/env bash
# Build the core: Fortran ring (invariant mathematics) + C ring (the hinge).
# Needs gfortran and a C compiler.
set -euo pipefail
cd "$(dirname "$0")/core"
# exact ties are intended when ranking, hence -Wno-compare-reals
gfortran -O2 -fPIC -std=f2008 -Wall -Wextra -Wno-compare-reals -c bbb_core.f90 -o bbb_core.o
gcc -O2 -fPIC -std=c99 -Wall -Wextra -c bbb_hinge.c -o bbb_hinge.o
gfortran -shared -o libbbb.so bbb_core.o bbb_hinge.o
rm -f bbb_core.o bbb_hinge.o bbb_core.mod
echo "core built: core/libbbb.so (Fortran core + C hinge)"
# NUCLEUS v2.1 (Claude, 14 Dec 2026), vendored unchanged: check its sums, build its five rings, run its self-tests
cd ../nucleus
grep -v "rings_results\|parity/\|surface-sante\|um_core.mod" SHA256SUMS | sha256sum -c --quiet -
sh build.sh > /dev/null && rm -f um_core.o um_hinge.o um_struct.o um_core.mod tests/rings_results.json
echo "nucleus built: nucleus/libum.so (sums verified, unchanged)"
