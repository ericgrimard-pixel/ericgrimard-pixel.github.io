/*
 * Black Box Buster — the hinge (C ring).
 *
 * The one validated door through which a table reaches the Fortran core.
 * It refuses what the core must never see, and it does nothing else.
 *
 *   refuse   nt < 2, nc < 1, a null table, any NaN or infinity  → -1
 *   scale    a column whose largest magnitude exceeds 1e150 is divided by
 *            that magnitude before the moments are taken, so ±1e308 cannot
 *            overflow into NaN; mean and sd are given back in raw units
 *   check    every place the core returns is finite, or the table is refused
 *
 * No exceptions cross this boundary: it returns 0 (admitted) or -1 (refused).
 */
#include <math.h>
#include <stdlib.h>

void bbb_position(int nt, int nc, const double *x, double *u, double *v,
                  double *mu, double *sd, double *umin, double *umax, int *stat);

int bbb_hinge_position(int nt, int nc, const double *x, double *u, double *v,
                       double *mu, double *sd, double *umin, double *umax,
                       int *stat, double *scale)
{
    if (nt < 2 || nc < 1 || !x || !u || !v || !mu || !sd || !umin || !umax || !stat || !scale)
        return -1;
    size_t n = (size_t)nt * (size_t)nc;
    for (size_t i = 0; i < n; i++)
        if (!isfinite(x[i])) return -1;

    double *xs = malloc(sizeof(double) * n);
    if (!xs) return -1;
    for (int c = 0; c < nc; c++) {
        const double *col = x + (size_t)c * nt;
        double m = 0.0;
        for (int t = 0; t < nt; t++) {
            double a = fabs(col[t]);
            if (a > m) m = a;
        }
        scale[c] = (m > 1e150) ? m : 1.0;
        for (int t = 0; t < nt; t++) xs[(size_t)c * nt + t] = col[t] / scale[c];
    }
    bbb_position(nt, nc, xs, u, v, mu, sd, umin, umax, stat);
    free(xs);
    for (int c = 0; c < nc; c++) {
        mu[c] *= scale[c];
        sd[c] *= scale[c];
    }
    for (size_t i = 0; i < n; i++)
        if (!isfinite(u[i]) || !isfinite(v[i])) return -1;
    return 0;
}
