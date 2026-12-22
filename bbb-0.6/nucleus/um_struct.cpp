// =====================================================================================================
//  um_struct.cpp — Ring 3 of 5 — the structure: Class 1 → 2 → 3 → 4, and the order of the pipeline.
//  Nucleus v2, 11 Dec 2026 (Claude). Same skeleton as v1 (Class1, Class2, System4, Agent, Registry,
//  one flat C entry for Python); the content grows to the engine as it stands.
//  Mirror: System4::rebuild() runs the steps of engine.js rebuild() (HUB main 9d6989a, v21.63) in the
//  same order, calling only the core through um.h. Every number comes from Ring 1.
// =====================================================================================================
#include <cmath>
#include <cstring>
#include <map>
#include <stdexcept>
#include <string>
#include <vector>
#include "um.h"

namespace um {

constexpr double C3T[5] = {-1.0, -0.4, 0.0, 0.4, 1.0};  // Class 3 on the diagonal X = Y = Z: Ω λ⁻ Σ λ⁺ α
constexpr int TRAPZ_OF[2] = {1, 3};                    // λ⁻ sits in field φ⁻ (zone 1), λ⁺ in φ⁺ (zone 3)

struct Class1 { std::string id; };                     // a data point (one row of the floor)
struct Class2 {                                        // a card: built only from the dataset's own columns
  std::string type, name;
  std::vector<int> members;
};
struct Class3 { int zone; bool on; };                  // a control object: a fixed place that contains

class System4 {                                        // the constituted system (one floor)
 public:
  explicit System4(const um_in &in) : I(in) {}
  int rebuild(um_out &O);

 private:
  const um_in &I;
  int n1 = 0, f = 0, nf = 0, nc = 0;
  std::vector<signed char> pres0, pres, stat, trapz;
  std::vector<double> v, der;                          // v: 10 × nf ; der: 7 × nf
  int eff(int k) const {                               // [engine.js: eff]
    if (I.mode_fourier && k >= 3 && k <= 8) return -(k - 2);   // fs0..fl2 = −1..−6
    if (I.mode_fourier && k == 9) return UM_DER_KM;
    return I.assign[k];
  }
  const double *line(int id) const {                   // raw line (≥ 0) or derived line (< 0)
    if (id >= 0) return I.ln + (size_t)id * nf;
    return der.data() + (size_t)(-id - 1) * nf;
  }
  bool trapAxis(int t, int k) const { return I.trap_line[t][k] != UM_NONE && I.trap_line[t][k] == eff(k); }
  bool trapOn(int t) const { return trapAxis(t, 0) && trapAxis(t, 1) && trapAxis(t, 2); }
  int memberOf(int j) const;                           // [engine.js: memberOf]
  void normalizeAttr(int k, um_out &O);
  double wOf(int j) const { return I.w ? I.w[j] : 1.0; }
};

int System4::memberOf(int j) const {
  if (trapz[j] >= 0) return trapz[j];
  if (!pres[j]) return -1;
  int b = um_box(v[(size_t)j * 10], v[(size_t)j * 10 + 1], v[(size_t)j * 10 + 2]);
  if ((b == 1 && trapOn(0)) || (b == 3 && trapOn(1))) return -1;
  return b;
}

// [engine.js: normalizeAttr] — pool T0 and T1 (T1 only for the two-take 'ytd'), knives, normalise.
void System4::normalizeAttr(int k, um_out &O) {
  const int id = eff(k);
  const double *raw = line(id);
  std::vector<double> P;
  P.reserve((size_t)n1 * 2);
  const bool t1only = (f == 2 && id >= 0 && id == I.t1only_line);
  for (int i = 0; i < n1; i++) {
    const int takes[2] = {I.t0, I.t1};
    for (int q = t1only ? 1 : 0; q < 2; q++) {
      const int j = i * f + takes[q];
      if (stat[j] && std::isfinite(raw[j])) P.push_back(raw[j]);
    }
  }
  um_sort((int)P.size(), P.data());
  double *cut = O.cut + (size_t)k * 6;
  std::memcpy(cut, I.cut[k], sizeof(double) * 6);
  const bool reset = I.cut_auto[k] || I.cut_line[k] != id;
  if (!I.session) um_cuts((int)P.size(), P.data(), reset ? 1 : 0, cut);
  um_fix_order(cut);
  std::vector<double> y(nf);
  um_normalise(nf, raw, cut, I.pol[k] == -1 ? -1 : 1, pres0.data(), I.store32, y.data());
  for (int j = 0; j < nf; j++) v[(size_t)j * 10 + k] = y[j];
}

int System4::rebuild(um_out &O) {
  n1 = I.n1; f = I.f; nf = n1 * f; nc = I.nc;
  int rc;
  if (n1 == 0) return UM_E_EMPTY;                       // v2.1 (YB1 stress test, 11 Dec 2026): 0 objects is « empty », not « size »
  if (n1 < 1 || f < 1 || I.nline < 1) return UM_E_SIZE;
  if ((long long)n1 * f * 10 > 2147483647LL || (long long)I.nline * n1 * f > 2147483647LL) return UM_E_SIZE;  // int indices
  if ((rc = um_hinge_takes(f, I.t0, I.t1)) != UM_OK) return rc;
  if ((rc = um_hinge_table(I.nline * nf, I.ln, &O.n_absent)) != UM_OK) return rc;
  for (int l = 0; l < I.nline; l++) if ((rc = um_hinge_span(nf, I.ln + (size_t)l * nf)) != UM_OK) return rc;
  if ((rc = um_hinge_mask(nf, I.scope)) != UM_OK) return rc;
  if ((rc = um_hinge_mask(n1, I.nz0)) != UM_OK) return rc;
  for (int k = 0; k < 10; k++) {
    const int a = I.assign[k];
    if (a >= I.nline || (a < 0 && a < UM_DER_KM)) return UM_E_ASSIGN;
    if (I.session && um_hinge_cut(I.cut[k]) != UM_OK) return UM_E_CUT;
  }
  for (int t = 0; t < 2; t++)
    for (int k = 0; k < 3; k++)
      if (I.trap_line[t][k] != UM_NONE && !(std::isfinite(I.trap[t][k][0]) && std::isfinite(I.trap[t][k][1]) &&
                                             I.trap[t][k][0] <= I.trap[t][k][1])) return UM_E_TRAP;
  if (I.w) for (int j = 0; j < nf; j++) if (!std::isfinite(I.w[j]) || I.w[j] < 0) return UM_E_WEIGHT;
  if (nc > 0) {
    if (!I.c_off || !I.c_mem) return UM_E_CARD;
    for (int c = 0; c < nc; c++)
      for (int m = I.c_off[c]; m < I.c_off[c + 1]; m++) if (I.c_mem[m] < 0 || I.c_mem[m] >= n1) return UM_E_CARD;
  }

  pres0.assign(nf, 0); pres.assign(nf, 0); stat.assign(nf, 0); trapz.assign(nf, -1);
  v.assign((size_t)nf * 10, 0.0);
  der.assign((size_t)nf * 7, std::nan(""));

  // 1. presence: a take exists when X, Y and Z are all present; scope narrows it  [engine.js: rebuild]
  const double *ax[3] = {line(eff(0)), line(eff(1)), line(eff(2))};
  for (int j = 0; j < nf; j++) {
    pres0[j] = (std::isfinite(ax[0][j]) && std::isfinite(ax[1][j]) && std::isfinite(ax[2][j])) ? 1 : 0;
    pres[j] = (pres0[j] && (!I.scope || I.scope[j])) ? 1 : 0;
  }
  // 2. the λ traps catch first: what falls inside the three bands leaves the system at that take  [applyTraps]
  for (int t = 0; t < 2; t++) {
    if (!trapOn(t)) continue;
    for (int j = 0; j < nf; j++) {
      if (!pres[j] || trapz[j] >= 0) continue;
      bool inn = true;
      for (int k = 0; k < 3 && inn; k++) {
        const double x = ax[k][j];
        if (!(x >= I.trap[t][k][0] && x <= I.trap[t][k][1])) inn = false;
      }
      if (inn) { trapz[j] = (signed char)TRAPZ_OF[t]; pres[j] = 0; }
    }
  }
  for (int j = 0; j < nf; j++) stat[j] = (pres[j] && !(I.nz0 && I.nz0[j / f])) ? 1 : 0;

  // 3. X, Y, Z ; 4. Fourier ; 5. the six attributes ; 6. collapse ; 7. the tenth
  for (int k = 0; k < 3; k++) normalizeAttr(k, O);
  if (I.mode_fourier) {
    for (int a = 0; a < 3; a++) {
      um_fourier(n1, f, v.data(), a, pres.data(), 5, I.t0, I.t1, I.ghost, der.data() + (size_t)a * nf);
      um_fourier(n1, f, v.data(), a, pres.data(), 63, I.t0, I.t1, I.ghost, der.data() + (size_t)(3 + a) * nf);
    }
  }
  for (int k = 3; k < 9; k++) normalizeAttr(k, O);
  um_collapse_h(nf, v.data(), pres0.data(), O.h3);
  um_collapse_v(nf, 10, 9, v.data(), pres0.data(), O.vi);
  um_collapse_t(n1, f, O.vi, pres0.data(), stat.data(), O.zz, der.data() + (size_t)6 * nf);
  normalizeAttr(9, O);

  // 8. Class 2 — the cards: weighted collapse of the members present at each take  [cardinals]
  std::vector<int> idx;
  std::vector<double> ww;
  for (int c = 0; c < nc; c++) {
    for (int d = 0; d < f; d++) {
      idx.clear(); ww.clear();
      for (int m = I.c_off[c]; m < I.c_off[c + 1]; m++) {
        const int i = I.c_mem[m], j = i * f + d;
        if (!pres0[j]) continue;
        if (I.c_tk && !I.c_tk[(size_t)c * nf + j]) continue;
        if (I.nz0 && I.nz0[i]) continue;
        idx.push_back(j); ww.push_back(wOf(j));
      }
      const int q = c * f + d;
      double wsum = 0;
      um_wmean(nf, v.data(), (int)idx.size(), idx.data(), ww.data(), I.store32, O.cv + (size_t)q * 10, &wsum);
      O.cp[q] = idx.empty() ? 0 : 1; O.cw[q] = wsum; O.cn[q] = (int)idx.size();
      if (I.c_agg && f == 2 && !idx.empty()) {           // a card's own ratio, read through the same knives
        for (int k = 0; k < 9; k++) {
          const int id = eff(k);
          if (id < 0) continue;
          const double a = I.c_agg[((size_t)c * 2 + d) * I.nline + id];
          if (!std::isfinite(a)) continue;
          const signed char one = 1;
          double y;
          um_normalise(1, &a, O.cut + (size_t)k * 6, I.pol[k] == -1 ? -1 : 1, &one, I.store32, &y);
          O.cv[(size_t)q * 10 + k] = y;
        }
      }
    }
  }

  // 9. Class 3 — what each active container holds at T0 and T1  [containers]
  const int takes[2] = {I.t0, I.t1};
  for (int z = 0; z < 5; z++)
    for (int ti = 0; ti < 2; ti++) {
      idx.clear(); ww.clear();
      if (I.c3on[z])
        for (int i = 0; i < n1; i++) {
          const int j = i * f + takes[ti];
          if ((I.nz0 && I.nz0[i]) || memberOf(j) != z) continue;
          idx.push_back(j); ww.push_back(wOf(j));
        }
      double wsum = 0;
      um_wmean(nf, v.data(), (int)idx.size(), idx.data(), ww.data(), I.store32, O.c3v + (size_t)(z * 2 + ti) * 10, &wsum);
      O.c3n[z * 2 + ti] = (int)idx.size();
    }

  // 10. Z0, the anchor ; 11. Class 4, the central object  [z0Compute, c4live]
  for (int ti = 0; ti < 2; ti++) {
    const int d = takes[ti];
    std::vector<int> i1, i2;
    std::vector<double> t3, c3;
    for (int i = 0; i < n1; i++) { const int j = i * f + d; if (stat[j]) i1.push_back(j); }
    if (I.z0c2) for (int c = 0; c < nc; c++) { if (I.c_on && !I.c_on[c]) continue; const int q = c * f + d; if (O.cp[q]) i2.push_back(q); }
    if (I.z0c3) for (int z = 0; z < 5; z++) if (I.c3on[z] && O.c3n[z * 2 + ti]) {
      t3.push_back(C3T[z]);
      for (int k = 0; k < 10; k++) c3.push_back(O.c3v[(size_t)(z * 2 + ti) * 10 + k]);
    }
    um_z0(nf, v.data(), (int)i1.size(), i1.data(), nc * f, O.cv, (int)i2.size(), i2.data(), (int)t3.size(), t3.data(),
          O.z0 + ti * 3, O.z0n + ti);
    um_c4(nf, v.data(), (int)i1.size(), i1.data(), nc * f, O.cv, (int)i2.size(), i2.data(), (int)t3.size(), t3.data(),
          c3.data(), O.z0 + ti * 3, I.store32, O.c4v + ti * 10, O.c4ce + ti);
    O.c4n[ti] = (int)i1.size();
  }

  // 12. spacing — two objects never overlap, at each take  [spacingTakes]
  if (I.space && O.off1 && O.off2) {
    const double dens = (n1 + nc + 5) > 1234 ? std::sqrt(1234.0 / (n1 + nc + 5)) : 1.0, R4 = 4 * (.1 * dens);
    const double ys = I.ystretch > 0 ? I.ystretch : 1.0, exv = I.exp_ > 0 ? I.exp_ : 1.0;
    for (int ti = 0; ti < 2; ti++) {
      const int d = takes[ti];
      std::vector<double> P, R, M, P0;
      std::vector<int> who;                              // ≥ 0: Class 1 i ; < 0: Class 2 −(c+1)
      double p[3];
      for (int i = 0; i < n1; i++) {
        const int j = i * f + d; if (!pres[j]) continue;
        um_pos(v[(size_t)j * 10], v[(size_t)j * 10 + 1], v[(size_t)j * 10 + 2], ys, p);
        P.insert(P.end(), p, p + 3); R.push_back(.1 * dens); M.push_back(1); who.push_back(i);
      }
      for (int c = 0; c < nc; c++) {
        const int q = c * f + d; if (!O.cp[q]) continue;
        um_pos(O.cv[(size_t)q * 10], O.cv[(size_t)q * 10 + 1], O.cv[(size_t)q * 10 + 2], ys, p);
        P.insert(P.end(), p, p + 3); R.push_back(.2 * dens); M.push_back(8); who.push_back(-(c + 1));
      }
      const int nd = (int)who.size();
      for (int z = 0; z < 5; z++) { um_pos(C3T[z], C3T[z], C3T[z], 1.0, p); P.insert(P.end(), p, p + 3); R.push_back(.3); M.push_back(0); }
      P.push_back(0); P.push_back(0); P.push_back(0); R.push_back(R4); M.push_back(0);
      P0 = P;
      um_relax((int)R.size(), nd, P.data(), R.data(), M.data(), exv >= 1 ? 30 : 6, 1.06, 0, 1.0, 3.0, 1.0);
      for (int k = 0; k < nd; k++) {
        double *o = who[k] >= 0 ? O.off1 + ((size_t)who[k] * 2 + ti) * 3 : O.off2 + ((size_t)(-who[k] - 1) * 2 + ti) * 3;
        for (int a = 0; a < 3; a++) {
          const double x = P[(size_t)k * 3 + a] - P0[(size_t)k * 3 + a];
          o[a] = I.store32 ? (double)(float)x : x;
        }
      }
    }
  }

  // hand everything back
  for (int j = 0; j < nf; j++) { O.pres0[j] = pres0[j]; O.pres[j] = pres[j]; O.trapz[j] = trapz[j]; }
  std::memcpy(O.v, v.data(), sizeof(double) * v.size());
  std::memcpy(O.der, der.data(), sizeof(double) * der.size());
  for (int k = 0; k < 10; k++) {
    std::vector<double> col(nf);
    std::vector<int> z(nf);
    for (int j = 0; j < nf; j++) col[j] = v[(size_t)j * 10 + k];
    um_zones(nf, col.data(), z.data());
    for (int j = 0; j < nf; j++) O.zone[(size_t)j * 10 + k] = z[j];
  }
  return UM_OK;
}

// The agents (kept from v1). They hold roles, never classes of objects (three vocabularies, 19 Sep).
struct Agent { std::string name, role; bool awake = false; int wins = 0; };
struct Registry {
  std::map<std::string, Agent> a;
  void add(const Agent &x) { a[x.name] = x; }
};

}  // namespace um

// Kept from v1 (same signature; YB1's um_guard.cpp layers on it): one take, m columns, row-major.
// Now the engine's math through the hinge (um_hinge_state); nothing is thrown across extern "C";
// a refusal returns NaN. zones_out keeps v1's numbering: 1 Ω … 5 α, 0 = absent row.
extern "C" double um_system_zzero(int n, int m, const double *rowmajor, int *zones_out) {
  if (n < 2 || m < 1 || !rowmajor || !zones_out || (long long)n * m > 200000000LL) return std::nan("");
  try {
    std::vector<double> col((size_t)n * m);
    std::vector<int> z((size_t)n * m);
    for (int i = 0; i < n; i++)
      for (int j = 0; j < m; j++) col[(size_t)j * n + i] = rowmajor[(size_t)i * m + j];
    double zz = std::nan("");
    if (um_hinge_state(n, m, col.data(), &zz, z.data()) != UM_OK) return std::nan("");
    for (int i = 0; i < n; i++)
      for (int j = 0; j < m; j++) { const int q = z[(size_t)j * n + i]; zones_out[(size_t)i * m + j] = q >= 0 ? q + 1 : 0; }
    return zz;
  } catch (...) {
    return std::nan("");
  }
}

extern "C" int um_system_run(const um_in *in, um_out *out) {
  if (!in || !out) return UM_E_SIZE;
  try {
    um::System4 s(*in);
    return s.rebuild(*out);
  } catch (...) {
    return UM_E_SIZE;
  }
}
