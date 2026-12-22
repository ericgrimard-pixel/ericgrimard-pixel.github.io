/* =====================================================================================================
   um.h — Ring 2 of 5 — the C boundary: the one flat interface between the core and everything above.
   Nucleus v2, 11 Dec 2026 (Claude). Same role as in v1: every ring above speaks to the core only
   through these declarations; every value crossing them is checked by the hinge (um_hinge.c).
   Mirror: HUB main 9d6989a (v21.63), engine.js rev. 23.17 + relatif 23.20.
   Layout: take j = i*f + d (0-based). Attributes: 10 per take, attribute fastest (V[j*10 + k]).
   ===================================================================================================== */
#ifndef UM_H
#define UM_H
#include <stdint.h>
#ifdef __cplusplus
extern "C" {
#endif

/* ---------- Ring 1: the Fortran core (um_core.f90) ---------- */
double um_d4(void);                       /* nominal sqrt(e²+π²+φ²) = 4.458328665404773 (v1 anchor)      */
double um_phi(void);                      /* φ                                                           */
double um_tau(void);                      /* τ = sqrt(φ²+5)                                              */
double um_quantile(int n, const double *sorted, double q);
void   um_sort(int n, double *x);
void   um_cuts(int n, const double *sorted, int autoc, double cut[6]);
void   um_fix_order(double cut[6]);
void   um_normalise(int n, const double *x, const double cut[6], int pol, const signed char *pres, int s32, double *y);
void   um_zones(int n, const double *v, int *zone);
int    um_box(double x, double y, double z);
void   um_fourier(int n1, int f, const double *v, int ax, const signed char *pres, int win, int t0, int t1, int readall, double *out);
void   um_collapse_h(int nf, const double *v, const signed char *pres0, double *h3);
void   um_collapse_v(int nf, int ld, int m9, const double *v, const signed char *pres0, double *vi);
void   um_collapse_t(int n1, int f, const double *vi, const signed char *pres0, const signed char *stat, double *zz, double *km);
double um_zzero(int n, const double *h);
void   um_wmean(int nf, const double *v, int nm, const int *idx, const double *w, int s32, double out[10], double *wsum);
void   um_z0(int nf, const double *v, int n1s, const int *idx1, int ncf, const double *cv, int n2s, const int *idx2,
             int n3, const double *t3, double z0[3], int *cnt);
void   um_c4(int nf, const double *v, int n1s, const int *idx1, int ncf, const double *cv, int n2s, const int *idx2,
             int n3, const double *t3, const double *c3v, const double z0[3], int s32, double c4[10], double *ce);
double um_hypot3(double a, double b, double c);    /* Math.hypot, as V8 computes it (bit for bit)        */
double um_jsin(double x);                         /* Math.sin, as V8 computes it (fdlibm, bit for bit)   */
double um_jcos(double x);                         /* Math.cos, as V8 computes it (fdlibm, bit for bit)   */
double um_cyc(double t);
double um_cycloid(double z0, double z1, double s);
double um_zp(double va, double vb, double z0a, double z0b, double ta, double tb, double u);
void   um_pos(double x, double y, double z, double ys, double p[3]);
void   um_path(const double va[3], const double vb[3], const double z0a[3], const double z0b[3], int ns, double ys, double *pts);
void   um_short_ghost(const double a[3], const double b[3], int ncopy, double glen, double *out, int *nout);
double um_median(int n, const double *x);
void   um_clock(int ns, const double *x, const signed char *pres, int t0, int t1, int zero_ok, int use_pres, int s32,
                double *out, double *med);
void   um_ghost_emit(int ns, const double *w, const signed char *pres, int t0, int t1, double gstep, int maxn,
                     int *ga, double *gu, int *gc, int *nout);
void   um_ghost_ruler(int np, const double *p, const int *tr, const int *ch, const signed char *outw, double *dmin, double *dmax);
void   um_relax(int n, int nd, double *p, const double *r, const double *m, int its, double pad, int inner,
                double r0, double r1, double y1);
void   um_throw(int n1, int f, int nc, const double *v, const signed char *pres, const int *off, const int *cid,
                const double *cv, const signed char *cp, const double *cw, int d, int h, int eq,
                int *nsc, double *skmed, double *beat, double *err, double *err0);

/* ---------- Ring 2: the hinge (um_hinge.c) — every refusal is a negative code ---------- */
enum {
  UM_OK = 0, UM_E_SIZE = -1, UM_E_INF = -2, UM_E_TAKES = -3, UM_E_MASK = -4, UM_E_CUT = -5,
  UM_E_ASSIGN = -6, UM_E_CARD = -7, UM_E_WEIGHT = -8, UM_E_TRAP = -9, UM_E_EMPTY = -10, UM_E_SPAN = -11
};
const char *um_hinge_why(int code);
int um_hinge_table(int n, const double *x, int *n_absent);   /* NaN = absent, named; ±Inf refused */
int um_hinge_cut(const double cut[6]);                       /* finite and strictly increasing    */
int um_hinge_takes(int f, int t0, int t1);
int um_hinge_mask(int n, const unsigned char *m);            /* 0 / 1 only                         */
int um_hinge_span(int n, const double *x);                   /* max − min of the finite values must be finite */
/* Kept from v1 (same signature): one take, m columns -> zones and Z-ZERO, with the engine's math
   (preset knives, five zones, vertical collapse of the m columns, transversal mean). 0 ok, < 0 refused. */
int um_hinge_state(int n, int m, const double *raw, double *zzero, int *zones);

/* ---------- Ring 3: the system (um_struct.cpp), one flat entry ---------- */
#define UM_DER_FS0 (-1)   /* assign codes below 0 = the engine's derived lines */
#define UM_DER_KM  (-7)   /* −1..−6: fs0 fs1 fs2 fl0 fl1 fl2 ; −7: km (Kobayashi Maru) */
#define UM_NONE    (-99)

typedef struct um_in {
  int n1, f, t0, t1, nline;
  const double *ln;               /* raw lines, nline × n1 × f : ln[(l*n1 + i)*f + d]; NaN = absent          */
  int assign[10];                 /* line per attribute (≥ 0) or derived code (−1..−7)                       */
  int mode_fourier;               /* 1: attributes 4..9 read the Fourier lines, 10 reads km (engine 'fourier')*/
  int ghost;                      /* 1: Fourier read at every take (ghost mode); 0: at T0 and T1 only         */
  int t1only_line;                /* raw line pooled at T1 only (two-take 'ytd'), UM_NONE otherwise           */
  double cut[10][6];              /* knives per attribute: lo c20 c40 c60 c80 hi (in: when not auto)         */
  int cut_auto[10];               /* 1 = preset 20/40/60/80 refreshed from the pool                          */
  int cut_line[10];               /* line the knives were set on; a different line resets them to preset     */
  int pol[10];                    /* +1 / −1 (± switch)                                                      */
  int session;                    /* 1 = knives fixed by an open session (not refreshed)                     */
  const unsigned char *scope;     /* n1*f, or NULL = the whole system                                        */
  const unsigned char *nz0;       /* n1, or NULL: objects shown but left out of every statistic              */
  double trap[2][3][2];           /* λ⁻ (0), λ⁺ (1): [lo, hi] band on the raw line of X, Y, Z                */
  int trap_line[2][3];            /* line each band was set on; UM_NONE = unset                              */
  int nc;                         /* Class 2 cards                                                           */
  const int *c_off, *c_mem;       /* CSR: members of card c = c_mem[c_off[c] .. c_off[c+1]-1]                */
  const unsigned char *c_on;      /* nc: the card's family layer is on (enters Z0 / Class 4 when z0c2)      */
  const unsigned char *c_tk;      /* nc × n1 × f membership per take, or NULL (always a member)              */
  const double *c_agg;            /* nc × 2 × nline: the card's own weighted value per raw line at the take 0 / 1
                                     (two-take column floors, e.g. Σ paid ÷ Σ passengers), NaN = none; or NULL */
  const double *w;                /* n1*f member weights, or NULL (all 1)                                    */
  int z0c2, z0c3;                 /* Z0 counts the Class 2 of the active layers / the inhabited Class 3     */
  int c3on[5];                    /* Ω λ⁻ Σ λ⁺ α                                                             */
  int store32;                    /* 1 = store as engine.js (Float32Array)                                   */
  double ystretch;                /* the floor's Y stretch (1 by default)                                    */
  int space;                      /* 1 = run the spacing at both takes (two objects never overlap)          */
  double exp_;                    /* volume knob (S.exp), 1 by default                                       */
} um_in;

typedef struct um_out {
  unsigned char *pres0, *pres;    /* n1*f                                                                    */
  signed char *trapz;             /* n1*f : 1 = caught by λ⁻, 3 = by λ⁺, −1 none                             */
  double *v;                      /* 10 × n1*f                                                               */
  int *zone;                      /* 10 × n1*f                                                               */
  double *der;                    /* 7 × n1*f : fs0 fs1 fs2 fl0 fl1 fl2 km                                   */
  double *h3;                     /* 3 × n1*f horizontal triads                                              */
  double *vi;                     /* n1*f vertical collapse                                                  */
  double *zz;                     /* f : Z-ZERO, the transversal collapse                                    */
  double *cut;                    /* 10 × 6 knives used                                                      */
  double *cv;                     /* nc*f × 10                                                               */
  unsigned char *cp;              /* nc*f                                                                    */
  double *cw;                     /* nc*f                                                                    */
  int *cn;                        /* nc*f                                                                    */
  double *c3v;                    /* 5 × 2 × 10                                                              */
  int *c3n;                       /* 5 × 2                                                                   */
  double *z0;                     /* 2 × 3 : Z0 at T0, T1                                                    */
  int *z0n;                       /* 2                                                                       */
  double *c4v;                    /* 2 × 10                                                                  */
  int *c4n;                       /* 2                                                                       */
  double *c4ce;                   /* 2                                                                       */
  double *off1;                   /* n1 × 2 × 3 spacing offsets at T0 / T1 (NULL = not asked)               */
  double *off2;                   /* nc × 2 × 3                                                              */
  int n_absent;                   /* absent raw values named by the hinge                                    */
} um_out;

int um_system_run(const um_in *in, um_out *out);
/* Kept from v1 (YB1's um_guard.cpp layers on it): one take, m columns, row-major; NaN on refusal; zones 1..5. */
double um_system_zzero(int n, int m, const double *rowmajor, int *zones_out);

#ifdef __cplusplus
}
#endif
#endif
