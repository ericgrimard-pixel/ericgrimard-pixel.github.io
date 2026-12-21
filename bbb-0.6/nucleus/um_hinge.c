/* =====================================================================================================
   um_hinge.c — Ring 2 of 5 — the hinge: nothing reaches the core unless it passes here.
   Nucleus v2, 11 Dec 2026 (Claude).
   Revised from v1: v1 refused any NaN. The HUB reads NaN as an absent value (the object is not there
   at that take, named [INCOMPLET]), never as an error, so v1 would have refused every real floor
   (Santé · Countries has empty cells). v2 admits NaN and counts it; it refuses only what can corrupt
   the core: ±Inf, wrong sizes, takes out of range, masks other than 0 / 1, knives out of order.
   ===================================================================================================== */
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include "um.h"

const char *um_hinge_why(int code) {
  switch (code) {
    case UM_OK:       return "ok";
    case UM_E_SIZE:   return "refused: size (n1, f, lines or attributes out of range)";
    case UM_E_INF:    return "refused: an infinite value (NaN is admitted as absent; Inf is not)";
    case UM_E_TAKES:  return "refused: T0 / T1 outside the takes";
    case UM_E_MASK:   return "refused: a mask holds a value other than 0 / 1";
    case UM_E_CUT:    return "refused: knives not finite or not strictly increasing";
    case UM_E_ASSIGN: return "refused: an attribute reads a line that does not exist";
    case UM_E_CARD:   return "refused: a Class 2 member outside the population";
    case UM_E_WEIGHT: return "refused: a member weight is negative or not finite";
    case UM_E_TRAP:   return "refused: a λ band is not finite or lo > hi";
    case UM_E_EMPTY:  return "refused: empty system";
    case UM_E_SPAN:   return "refused: a line's span (max − min) overflows a double; rescale it (the knives are scale-invariant)";
  }
  return "refused";
}

int um_hinge_table(int n, const double *x, int *n_absent) {
  int a = 0;
  if (n < 1 || !x) return UM_E_SIZE;
  for (long i = 0; i < n; i++) {
    if (isinf(x[i])) return UM_E_INF;
    if (isnan(x[i])) a++;
  }
  if (n_absent) *n_absent = a;
  return UM_OK;
}

/* Found by YB1's stress test of v1 (T33, 11 Dec): finite values near ±1e308 make max − min overflow and the
   knives turn to NaN. The hinge refuses such a line instead of letting NaN reach Z-ZERO. */
int um_hinge_span(int n, const double *x) {
  double lo = INFINITY, hi = -INFINITY;
  for (long i = 0; i < n; i++) if (isfinite(x[i])) { if (x[i] < lo) lo = x[i]; if (x[i] > hi) hi = x[i]; }
  if (lo <= hi && !isfinite(hi - lo)) return UM_E_SPAN;
  return UM_OK;
}

int um_hinge_cut(const double cut[6]) {
  for (int k = 0; k < 6; k++) if (!isfinite(cut[k])) return UM_E_CUT;
  for (int k = 1; k < 6; k++) if (!(cut[k] > cut[k - 1])) return UM_E_CUT;
  return UM_OK;
}

int um_hinge_takes(int f, int t0, int t1) {
  if (f < 1) return UM_E_SIZE;
  if (t0 < 0 || t1 < 0 || t0 >= f || t1 >= f || t1 < t0) return UM_E_TAKES;
  return UM_OK;
}

int um_hinge_mask(int n, const unsigned char *m) {
  if (!m) return UM_OK;
  for (long i = 0; i < n; i++) if (m[i] > 1) return UM_E_MASK;
  return UM_OK;
}

/* One take, m columns (kept from v1, revised content): for every column, the pool of its present
   values, the preset knives (20/40/60/80, tails 0.5 % / 99.5 %), the five zones; then the vertical
   collapse of the m columns per row, τ(1 + v) averaged, and the transversal mean -> Z-ZERO.
   A row with any absent column is absent (zones = −1) and stays out of Z-ZERO. */
int um_hinge_state(int n, int m, const double *raw, double *zzero, int *zones) {
  int na = 0, rc;
  if (n < 2 || m < 1 || !raw || !zzero || !zones || (long long)n * m > 200000000LL) return UM_E_SIZE;
  if ((rc = um_hinge_table(n * m, raw, &na)) != UM_OK) return rc;
  for (int j = 0; j < m; j++) if ((rc = um_hinge_span(n, raw + (long)j * n)) != UM_OK) return rc;
  signed char *pres = malloc(n);
  double *v = malloc(sizeof(double) * (size_t)n * m), *col = malloc(sizeof(double) * n),
         *y = malloc(sizeof(double) * n), *vi = malloc(sizeof(double) * n), *pool = malloc(sizeof(double) * n);
  int *zc = malloc(sizeof(int) * n);
  if (!pres || !v || !col || !y || !vi || !pool || !zc) { rc = UM_E_SIZE; goto done; }
  for (int i = 0; i < n; i++) {
    pres[i] = 1;
    for (int j = 0; j < m; j++) if (isnan(raw[(long)j * n + i])) pres[i] = 0;
  }
  int np = 0;
  for (int i = 0; i < n; i++) np += pres[i];
  if (np < 1) { rc = UM_E_EMPTY; goto done; }
  for (int j = 0; j < m; j++) {
    int k = 0;
    for (int i = 0; i < n; i++) { col[i] = raw[(long)j * n + i]; if (pres[i]) pool[k++] = col[i]; }
    um_sort(k, pool);
    double cut[6] = {0, 0, 0, 0, 0, 0};
    um_cuts(k, pool, 1, cut);
    um_fix_order(cut);
    um_normalise(n, col, cut, 1, pres, 0, y);
    um_zones(n, y, zc);
    for (int i = 0; i < n; i++) { v[(long)i * m + j] = y[i]; zones[(long)j * n + i] = pres[i] ? zc[i] : -1; }
  }
  um_collapse_v(n, m, m, v, pres, vi);
  { double s = 0; int c = 0; for (int i = 0; i < n; i++) if (pres[i]) { s += vi[i]; c++; } *zzero = s / c; }
  rc = UM_OK;
done:
  free(pres); free(v); free(col); free(y); free(vi); free(pool); free(zc);
  return rc;
}
