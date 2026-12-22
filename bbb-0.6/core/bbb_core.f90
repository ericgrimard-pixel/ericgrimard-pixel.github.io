!=======================================================================
! Black Box Buster — numerical core · bbb-0.2
! Fortran 2008, exported through ISO_C_BINDING.
!
! What this core is allowed to do: arithmetic on arrays that the
! sidecar hands in. Nothing else. No file, no socket, no environment
! variable, no global state (each call carries its own random stream).
! The core never sees a name, a text or a payload — only magnitudes
! (how much) arranged in time (when).
!
! Status marks follow the corpus:
!   VERIFIED  — standard mathematics, tested in tests/test_core.py
!   PROPOSED  — design choice of this build, open to revision
!   OPEN      — not settled; named here so the hole is not hidden
!
!   bbb_position       VERIFIED  standard score u and Gaussian place z=erf(u/√2)
!   bbb_zones          PROPOSED  five regions Ω φ− Σ φ+ A, knives preset 20/40/60/80, movable
!   bbb_fold_e8        VERIFIED  nearest point of E8 = D8 ∪ (D8+½) (Conway–Sloane)
!                      OPEN      the fold of n channels onto 8 axes (cf. O-2)
!   bbb_fit_witnesses  PROPOSED  surrogate on [u, u², uᵢ·uⱼ for read pairs], ridge,
!                                bootstrap witnesses
!   bbb_discriminant   PROPOSED  pair reading by discrimination: squeeze the middle
!                                of a splitter channel, compare the two sides
!   bbb_shadows        PROPOSED  shadow climb, robust score, residue gate (Canon 07),
!                                omission pass
!=======================================================================
module bbb_core
  use, intrinsic :: iso_c_binding, only: c_int, c_int64_t, c_double
  use, intrinsic :: iso_fortran_env, only: int64
  implicit none
  private

  integer, parameter :: dp = c_double
  real(dp), parameter :: SQRT2 = sqrt(2.0_dp)

  public :: bbb_position, bbb_zones, bbb_fold_e8, bbb_fit_witnesses, bbb_fitted, &
            bbb_discriminant, bbb_shadows, bbb_predict

contains

  !---------------------------------------------------------------------
  ! Every reading becomes a place.
  !   u [=(x−mean)/sd]          standard score, unbounded (for the witnesses)
  !   v [=2q−1], q [=(rank−½)/n] place in (−1, 1) from the empirical
  !                              percentile, ties at their mean rank — the
  !                              same quantile rule as the HUB engine, and
  !                              exact under the mirror x → −x (v → −v)
  ! A channel that never moves is marked static: its effect cannot be
  ! read from observation. It is named, never guessed (Canon 04).
  ! Called only through the C hinge (bbb_hinge.c), which refuses empty or
  ! non-finite tables and pre-scales columns that would overflow.
  !---------------------------------------------------------------------
  subroutine bbb_position(nt, nc, x, u, v, mu, sd, umin, umax, static) &
       bind(C, name="bbb_position")
    integer(c_int), value       :: nt, nc
    real(c_double), intent(in)  :: x(nt, nc)
    real(c_double), intent(out) :: u(nt, nc), v(nt, nc)
    real(c_double), intent(out) :: mu(nc), sd(nc), umin(nc), umax(nc)
    integer(c_int), intent(out) :: static(nc)
    integer  :: c, idx(nt), a, z_, k
    real(dp) :: r

    do c = 1, nc
      mu(c) = sum(x(:, c)) / real(nt, dp)
      sd(c) = sqrt(sum((x(:, c) - mu(c))**2) / real(max(nt - 1, 1), dp))
      if (sd(c) <= 1.0e-12_dp * max(1.0_dp, abs(mu(c)))) then
        static(c) = 1
        sd(c) = 0.0_dp
        u(:, c) = 0.0_dp
        v(:, c) = 0.0_dp
        umin(c) = 0.0_dp
        umax(c) = 0.0_dp
      else
        static(c) = 0
        u(:, c) = (x(:, c) - mu(c)) / sd(c)
        umin(c) = minval(u(:, c))
        umax(c) = maxval(u(:, c))
        call argsort(nt, x(:, c), idx)
        a = 1
        do while (a <= nt)                         ! walk groups of equal values
          z_ = a
          do while (z_ < nt)
            if (x(idx(z_ + 1), c) /= x(idx(a), c)) exit
            z_ = z_ + 1
          end do
          r = 0.5_dp * real(a + z_, dp)            ! mean rank of the tie group
          do k = a, z_
            v(idx(k), c) = 2.0_dp * (r - 0.5_dp) / real(nt, dp) - 1.0_dp
          end do
          a = z_ + 1
        end do
      end if
    end do
  end subroutine bbb_position

  !---------------------------------------------------------------------
  ! Five regions, equation beside each name (q = (v+1)/2, knives preset
  ! 20/40/60/80 and movable):
  !   1 Ω [q<k1]  2 φ⁻ [k1≤q<k2]  3 Σ [k2≤q<k3]  4 φ⁺ [k3≤q<k4]  5 A [q≥k4]
  ! with the preset, φ⁻ [−0.6≤v<−0.2] and φ⁺ [0.2≤v<0.6] as in NUCLEUS.
  !---------------------------------------------------------------------
  subroutine bbb_zones(nc, vrow, knives, zone) bind(C, name="bbb_zones")
    integer(c_int), value       :: nc
    real(c_double), intent(in)  :: vrow(nc), knives(4)
    integer(c_int), intent(out) :: zone(nc)
    integer :: c, k
    real(dp) :: p

    do c = 1, nc
      p = 0.5_dp * (vrow(c) + 1.0_dp)
      zone(c) = 5
      do k = 1, 4
        if (p < knives(k)) then
          zone(c) = k
          exit
        end if
      end do
    end do
  end subroutine bbb_zones

  !---------------------------------------------------------------------
  ! Fold the agent's state, at each moment, onto eight axes and read the
  ! E8 cell it stands in. The sequence of cells is the walk.
  !   fold(c) in 1..8 assigns channel c to an axis (OPEN: coupling map)
  !   v(k) = scale * Σ z / √count      then nearest E8 point
  ! ok = 0 if the fold map is out of range.
  !---------------------------------------------------------------------
  subroutine bbb_fold_e8(nt, nc, z, fold, scale, cells, dist, ok) &
       bind(C, name="bbb_fold_e8")
    integer(c_int), value       :: nt, nc
    real(c_double), intent(in)  :: z(nt, nc)
    integer(c_int), intent(in)  :: fold(nc)
    real(c_double), value       :: scale
    real(c_double), intent(out) :: cells(8, nt), dist(nt)
    integer(c_int), intent(out) :: ok
    integer  :: cnt(8), c, t
    real(dp) :: v(8)

    ok = 1
    if (any(fold < 1) .or. any(fold > 8)) then
      ok = 0
      return
    end if
    cnt = 0
    do c = 1, nc
      cnt(fold(c)) = cnt(fold(c)) + 1
    end do
    do t = 1, nt
      v = 0.0_dp
      do c = 1, nc
        v(fold(c)) = v(fold(c)) + z(t, c)
      end do
      where (cnt > 0) v = scale * v / sqrt(real(cnt, dp))
      call nearest_e8(v, cells(:, t))
      dist(t) = norm2(v - cells(:, t))
    end do
  end subroutine bbb_fold_e8

  !---------------------------------------------------------------------
  ! Witnesses: an ensemble of surrogate readers of the agent.
  ! Features: u (nc), u² (nc), and uᵢ·uⱼ for each pair already read
  ! (np pairs, 1-based indices pi, pj). Ridge fit, each witness on a
  ! bootstrap draw of the decisions; witness 1 sees every decision.
  ! residue = fraction of outcome variance the witnesses cannot explain.
  !---------------------------------------------------------------------
  subroutine bbb_fit_witnesses(nt, nc, np, pi, pj, u, y, lambda, ne, seed, &
                               w, b, residue, ok) bind(C, name="bbb_fit_witnesses")
    integer(c_int), value        :: nt, nc, np, ne
    integer(c_int), intent(in)   :: pi(max(np, 1)), pj(max(np, 1))
    real(c_double), value        :: lambda
    integer(c_int64_t), value    :: seed
    real(c_double), intent(in)   :: u(nt, nc), y(nt)
    real(c_double), intent(out)  :: w(2 * nc + np, ne), b(ne), residue
    integer(c_int), intent(out)  :: ok

    real(dp), allocatable :: f(:, :), fm(:), a(:, :), rhs(:), ys(:), yhat(:)
    integer, allocatable  :: idx(:)
    integer        :: nf, e, t, i, k
    integer(int64) :: state
    real(dp)       :: ym
    logical        :: solved

    nf = 2 * nc + np
    allocate (f(nt, nf), fm(nf), a(nf, nf), rhs(nf), ys(nt), idx(nt), yhat(nt))
    state = seed
    if (state == 0_int64) state = 88172645463325252_int64
    ok = 1

    do e = 1, ne
      if (e == 1) then
        idx = [(t, t = 1, nt)]
      else
        do t = 1, nt
          idx(t) = min(nt, 1 + int(uniform(state) * nt))
        end do
      end if
      f(:, 1:nc)        = u(idx, :)
      f(:, nc+1:2*nc)   = u(idx, :)**2
      do k = 1, np
        f(:, 2*nc+k) = u(idx, pi(k)) * u(idx, pj(k))
      end do
      ys = y(idx)
      ym = sum(ys) / real(nt, dp)
      do i = 1, nf
        fm(i) = sum(f(:, i)) / real(nt, dp)
        f(:, i) = f(:, i) - fm(i)
      end do
      a = matmul(transpose(f), f)
      do i = 1, nf
        a(i, i) = a(i, i) + lambda
      end do
      rhs = matmul(transpose(f), ys - ym)
      call chol_solve(nf, a, rhs, solved)
      if (.not. solved) then
        ok = 0
        return
      end if
      w(:, e) = rhs
      b(e) = ym - dot_product(fm, rhs)
    end do

    call fitted(nt, nc, np, pi, pj, ne, u, w, b, yhat)
    ym = sum(y) / real(nt, dp)
    residue = sum((y - yhat)**2) / max(sum((y - ym)**2), tiny(1.0_dp))
  end subroutine bbb_fit_witnesses

  !---------------------------------------------------------------------
  ! Mean witness prediction for every decision on record.
  !---------------------------------------------------------------------
  subroutine bbb_fitted(nt, nc, np, pi, pj, ne, u, w, b, yhat) bind(C, name="bbb_fitted")
    integer(c_int), value       :: nt, nc, np, ne
    integer(c_int), intent(in)  :: pi(max(np, 1)), pj(max(np, 1))
    real(c_double), intent(in)  :: u(nt, nc), w(2 * nc + np, ne), b(ne)
    real(c_double), intent(out) :: yhat(nt)
    call fitted(nt, nc, np, pi, pj, ne, u, w, b, yhat)
  end subroutine bbb_fitted

  !---------------------------------------------------------------------
  ! Pair reading by discrimination (mode D: squeeze the middle, define
  ! the sides).
  ! For each splitter channel i with split(i) = 1, the decisions are cut
  ! by i's place on the Gaussian: the low side (Ω, φ−) and the high side
  ! (φ+, A); the middle Σ is squeezed out. On each side, the residual
  ! outcome r (what the main effects leave unexplained) is regressed on
  ! every other channel j.
  !   zd(i, j)   = (slope_high − slope_low) / se       does j act differently
  !                                                    depending on where i is?
  !   beta(i, j) = (slope_high − slope_low) / (ū_i,high − ū_i,low)
  !                                                    the coupling, in u·u units
  ! A pair is real only if it is read both ways (i splits j, j splits i);
  ! that test is done by the caller.
  !---------------------------------------------------------------------
  subroutine bbb_discriminant(nt, nc, u, v, r, knives, split, readable, zd, beta) &
       bind(C, name="bbb_discriminant")
    integer(c_int), value       :: nt, nc
    real(c_double), intent(in)  :: u(nt, nc), v(nt, nc), r(nt), knives(4)
    integer(c_int), intent(in)  :: split(nc), readable(nc)
    real(c_double), intent(out) :: zd(nc, nc), beta(nc, nc)
    logical  :: hi_side(nt), lo_side(nt)
    real(dp) :: p(nt), sh, sl, seh, sel, mh, ml
    integer  :: i, j, nh, nl

    zd = 0.0_dp
    beta = 0.0_dp
    do i = 1, nc
      if (split(i) == 0) cycle
      p = 0.5_dp * (v(:, i) + 1.0_dp)
      hi_side = p >= knives(3)
      lo_side = p < knives(2)
      nh = count(hi_side)
      nl = count(lo_side)
      if (nh < 12 .or. nl < 12) cycle
      mh = sum(u(:, i), mask=hi_side) / real(nh, dp)
      ml = sum(u(:, i), mask=lo_side) / real(nl, dp)
      if (mh - ml <= 1.0e-9_dp) cycle
      do j = 1, nc
        if (j == i .or. readable(j) == 0) cycle
        call side_slope(nt, u(:, j), r, hi_side, sh, seh)
        call side_slope(nt, u(:, j), r, lo_side, sl, sel)
        zd(i, j)   = (sh - sl) / sqrt(seh**2 + sel**2 + 1.0e-300_dp)
        beta(i, j) = (sh - sl) / (mh - ml)
      end do
    end do
  end subroutine bbb_discriminant

  !---------------------------------------------------------------------
  ! Shadows (the cohort and the legion). Many copies of the present
  ! configuration u0, each nudged on a few channels, climbed generation
  ! after generation.
  !
  !   score(trial) = mean_e(gain_e) − kappa · sd_e(gain_e)
  ! A move survives only if the witnesses agree it helps: the configuration
  ! that pops is the one that survived the construction of its contrary.
  !
  ! Two climbs:
  !   fenced  — inside the client's boundaries [lo, hi]. Residue gate
  !             (Canon 07): a step is kept only if the witnesses'
  !             disagreement does not rise above the present (tol).
  !             This is the FIX candidate.
  !   free    — only the reach [rlo, rhi]. No gate: it is not a step to
  !             take, it is a question for the human. The FLAG candidate.
  ! After each climb, omission: a move is dropped if the result does not
  ! need it (≥ 98 % of the score without it) or if its own contribution is
  ! not significant across witnesses (mean − zeta·sd ≤ 0, bootstrap test).
  !
  ! drive(c) = mean slope of outcome on channel c at u0 (pairs included)
  ! agree(c) = fraction of witnesses whose slope has the sign of drive(c)
  !---------------------------------------------------------------------
  subroutine bbb_shadows(nc, np, pi, pj, ne, w, b, u0, lo, hi, rlo, rhi, movable, &
                         ns, ng, m, eps, kappa, tol, zeta, seed,                  &
                         drive, agree, spread0,                                   &
                         best_in, score_in, gain_in, spread_in,                   &
                         best_free, score_free, gain_free, spread_free,           &
                         evaluated) bind(C, name="bbb_shadows")
    integer(c_int), value       :: nc, np, ne, ns, ng, m
    integer(c_int), intent(in)  :: pi(max(np, 1)), pj(max(np, 1))
    real(c_double), value       :: eps, kappa, tol, zeta
    integer(c_int64_t), value   :: seed
    real(c_double), intent(in)  :: w(2 * nc + np, ne), b(ne), u0(nc)
    real(c_double), intent(in)  :: lo(nc), hi(nc), rlo(nc), rhi(nc)
    integer(c_int), intent(in)  :: movable(nc)
    real(c_double), intent(out) :: drive(nc), agree(nc), spread0
    real(c_double), intent(out) :: best_in(nc), score_in, gain_in, spread_in
    real(c_double), intent(out) :: best_free(nc), score_free, gain_free, spread_free
    integer(c_int64_t), intent(out) :: evaluated

    real(dp) :: base(ne), slope(ne)
    integer, allocatable :: mov(:)
    integer        :: c, nmov
    integer(int64) :: state

    state = seed
    if (state == 0_int64) state = 88172645463325252_int64
    evaluated = 0

    call predict(nc, np, pi, pj, ne, w, b, u0, base)
    spread0 = stdev(base)

    do c = 1, nc
      call slopes(nc, np, pi, pj, ne, w, u0, c, slope)
      drive(c) = sum(slope) / real(ne, dp)
      agree(c) = real(count(slope * sign(1.0_dp, drive(c)) > 0.0_dp), dp) / real(ne, dp)
    end do

    nmov = count(movable /= 0)
    mov = pack([(c, c = 1, nc)], movable /= 0)

    call climb(.true.,  best_in,   score_in,   gain_in,   spread_in)
    call climb(.false., best_free, score_free, gain_free, spread_free)

  contains

    subroutine assess(trial, sc, gm, sp)
      real(dp), intent(in)  :: trial(nc)
      real(dp), intent(out) :: sc, gm, sp
      real(dp) :: p(ne), g(ne)
      call predict(nc, np, pi, pj, ne, w, b, trial, p)
      g  = p - base
      gm = sum(g) / real(ne, dp)
      sc = gm - kappa * stdev(g)
      sp = stdev(p)
      evaluated = evaluated + 1
    end subroutine assess

    subroutine clamp(fenced, v)
      logical,  intent(in)    :: fenced
      real(dp), intent(inout) :: v(nc)
      v = max(rlo, min(rhi, v))
      if (fenced) v = max(lo, min(hi, v))
    end subroutine clamp

    logical function gated(fenced, sp)
      logical,  intent(in) :: fenced
      real(dp), intent(in) :: sp
      gated = fenced .and. (sp > spread0 * (1.0_dp + tol) + 1.0e-12_dp)
    end function gated

    subroutine climb(fenced, cur, cursc, curgm, cursp)
      logical,  intent(in)  :: fenced
      real(dp), intent(out) :: cur(nc), cursc, curgm, cursp
      real(dp) :: trial(nc), bestg(nc), sc, gm, sp, bsc, bgm, bsp, d
      real(dp) :: pc(ne), pt(ne), dlt(ne), sl(ne)
      logical  :: signif
      integer  :: gen, s, j, k, ch

      cur = u0
      call clamp(fenced, cur)
      call assess(cur, cursc, curgm, cursp)
      if (nmov == 0) return

      do gen = 1, ng
        bestg = cur
        bsc = cursc
        bgm = curgm
        bsp = cursp
        do s = 1, ns
          trial = cur
          do j = 1, m
            k  = min(nmov, 1 + int(uniform(state) * nmov))
            ch = mov(k)
            call slopes(nc, np, pi, pj, ne, w, trial, ch, sl)
            d = sum(sl) / real(ne, dp)
            if (uniform(state) < 0.75_dp) then
              d = sign(1.0_dp, d)                         ! follow the witnesses
            else
              d = -sign(1.0_dp, d)                        ! build the contrary
            end if
            trial(ch) = trial(ch) + d * eps * uniform(state)
          end do
          call clamp(fenced, trial)
          call assess(trial, sc, gm, sp)
          if (gated(fenced, sp)) cycle
          if (sc > bsc) then
            bestg = trial
            bsc = sc
            bgm = gm
            bsp = sp
          end if
        end do
        cur = bestg
        cursc = bsc
        curgm = bgm
        cursp = bsp
      end do

      ! omission
      do k = 1, nmov
        ch = mov(k)
        if (abs(cur(ch) - u0(ch)) < 1.0e-12_dp) cycle
        trial = cur
        trial(ch) = u0(ch)
        call clamp(fenced, trial)
        call assess(trial, sc, gm, sp)
        if (gated(fenced, sp)) cycle
        call predict(nc, np, pi, pj, ne, w, b, cur, pc)
        call predict(nc, np, pi, pj, ne, w, b, trial, pt)
        dlt = pc - pt
        signif = (sum(dlt) / real(ne, dp) - zeta * stdev(dlt)) > 0.0_dp
        if ((.not. signif) .or. sc >= 0.98_dp * cursc) then
          cur = trial
          cursc = sc
          curgm = gm
          cursp = sp
        end if
      end do
    end subroutine climb

  end subroutine bbb_shadows

  !---------------------------------------------------------------------
  ! What each witness predicts for one configuration.
  !---------------------------------------------------------------------
  subroutine bbb_predict(nc, np, pi, pj, ne, w, b, uq, p) bind(C, name="bbb_predict")
    integer(c_int), value       :: nc, np, ne
    integer(c_int), intent(in)  :: pi(max(np, 1)), pj(max(np, 1))
    real(c_double), intent(in)  :: w(2 * nc + np, ne), b(ne), uq(nc)
    real(c_double), intent(out) :: p(ne)
    call predict(nc, np, pi, pj, ne, w, b, uq, p)
  end subroutine bbb_predict

  !=====================================================================
  ! internals
  !=====================================================================

  pure subroutine predict(nc, np, pi, pj, ne, w, b, uq, p)
    integer,  intent(in)  :: nc, np, ne, pi(max(np, 1)), pj(max(np, 1))
    real(dp), intent(in)  :: w(2 * nc + np, ne), b(ne), uq(nc)
    real(dp), intent(out) :: p(ne)
    real(dp) :: x(max(np, 1))
    integer :: e, k
    do k = 1, np
      x(k) = uq(pi(k)) * uq(pj(k))
    end do
    do e = 1, ne
      p(e) = b(e) + dot_product(w(1:nc, e), uq) + dot_product(w(nc+1:2*nc, e), uq * uq)
      if (np > 0) p(e) = p(e) + dot_product(w(2*nc+1:2*nc+np, e), x(1:np))
    end do
  end subroutine predict

  ! per-witness slope of the outcome on channel c at configuration uq
  pure subroutine slopes(nc, np, pi, pj, ne, w, uq, c, sl)
    integer,  intent(in)  :: nc, np, ne, pi(max(np, 1)), pj(max(np, 1)), c
    real(dp), intent(in)  :: w(2 * nc + np, ne), uq(nc)
    real(dp), intent(out) :: sl(ne)
    integer :: k
    sl = w(c, :) + 2.0_dp * w(nc + c, :) * uq(c)
    do k = 1, np
      if (pi(k) == c) sl = sl + w(2*nc + k, :) * uq(pj(k))
      if (pj(k) == c) sl = sl + w(2*nc + k, :) * uq(pi(k))
    end do
  end subroutine slopes

  pure subroutine fitted(nt, nc, np, pi, pj, ne, u, w, b, yhat)
    integer,  intent(in)  :: nt, nc, np, ne, pi(max(np, 1)), pj(max(np, 1))
    real(dp), intent(in)  :: u(nt, nc), w(2 * nc + np, ne), b(ne)
    real(dp), intent(out) :: yhat(nt)
    real(dp) :: wm(2 * nc + np)
    integer :: k
    wm = sum(w, dim=2) / real(ne, dp)
    yhat = sum(b) / real(ne, dp) + matmul(u, wm(1:nc)) + matmul(u**2, wm(nc+1:2*nc))
    do k = 1, np
      yhat = yhat + wm(2*nc + k) * u(:, pi(k)) * u(:, pj(k))
    end do
  end subroutine fitted

  ! simple regression of y on x over the masked decisions
  pure subroutine side_slope(nt, x, y, mask, slope, se)
    integer,  intent(in)  :: nt
    real(dp), intent(in)  :: x(nt), y(nt)
    logical,  intent(in)  :: mask(nt)
    real(dp), intent(out) :: slope, se
    real(dp) :: n, xm, ym, sxx, sxy, rss
    n  = real(count(mask), dp)
    xm = sum(x, mask=mask) / n
    ym = sum(y, mask=mask) / n
    sxx = sum((x - xm)**2, mask=mask)
    sxy = sum((x - xm) * (y - ym), mask=mask)
    if (sxx <= 1.0e-12_dp .or. n < 3.0_dp) then
      slope = 0.0_dp
      se = huge(1.0_dp) / 4.0_dp
      return
    end if
    slope = sxy / sxx
    rss = sum((y - ym - slope * (x - xm))**2, mask=mask)
    se = sqrt(rss / (n - 2.0_dp) / sxx)
  end subroutine side_slope

  ! heapsort of indices (ascending), O(n log n)
  pure subroutine argsort(n, x, idx)
    integer,  intent(in)  :: n
    real(dp), intent(in)  :: x(n)
    integer,  intent(out) :: idx(n)
    integer :: i, j, l, ir, t
    idx = [(i, i = 1, n)]
    if (n < 2) return
    l = n / 2 + 1
    ir = n
    do
      if (l > 1) then
        l = l - 1
        t = idx(l)
      else
        t = idx(ir)
        idx(ir) = idx(1)
        ir = ir - 1
        if (ir == 1) then
          idx(1) = t
          exit
        end if
      end if
      i = l
      j = l + l
      do while (j <= ir)
        if (j < ir) then
          if (x(idx(j)) < x(idx(j + 1))) j = j + 1
        end if
        if (x(t) < x(idx(j))) then
          idx(i) = idx(j)
          i = j
          j = j + j
        else
          j = ir + 1
        end if
      end do
      idx(i) = t
    end do
  end subroutine argsort

  pure real(dp) function stdev(v)
    real(dp), intent(in) :: v(:)
    real(dp) :: mean
    mean = sum(v) / real(size(v), dp)
    stdev = sqrt(sum((v - mean)**2) / real(max(size(v) - 1, 1), dp))
  end function stdev

  ! xorshift64 — shifts and xor only, no overflow, state on the caller's stack
  real(dp) function uniform(s)
    integer(int64), intent(inout) :: s
    s = ieor(s, ishft(s, 13))
    s = ieor(s, ishft(s, -7))
    s = ieor(s, ishft(s, 17))
    uniform = real(ishft(s, -11), dp) * (1.0_dp / 9007199254740992.0_dp)
  end function uniform

  ! nearest point of D8 = { integer vectors with even coordinate sum }
  pure subroutine nearest_d8(x, y)
    real(dp), intent(in)  :: x(8)
    real(dp), intent(out) :: y(8)
    integer :: i
    y = anint(x)
    if (modulo(nint(sum(y)), 2) /= 0) then
      i = maxloc(abs(x - y), dim=1)
      if (x(i) >= y(i)) then
        y(i) = y(i) + 1.0_dp
      else
        y(i) = y(i) - 1.0_dp
      end if
    end if
  end subroutine nearest_d8

  ! nearest point of E8 = D8 ∪ (D8 + ½·1)
  pure subroutine nearest_e8(x, y)
    real(dp), intent(in)  :: x(8)
    real(dp), intent(out) :: y(8)
    real(dp) :: a(8), h(8)
    call nearest_d8(x, a)
    call nearest_d8(x - 0.5_dp, h)
    h = h + 0.5_dp
    if (norm2(x - a) <= norm2(x - h)) then
      y = a
    else
      y = h
    end if
  end subroutine nearest_e8

  ! Cholesky solve of a symmetric positive definite system, in place
  pure subroutine chol_solve(n, a, rhs, ok)
    integer,  intent(in)    :: n
    real(dp), intent(inout) :: a(n, n), rhs(n)
    logical,  intent(out)   :: ok
    integer  :: i, j
    real(dp) :: s
    ok = .true.
    do j = 1, n
      s = a(j, j) - sum(a(j, 1:j-1)**2)
      if (s <= 0.0_dp) then
        ok = .false.
        return
      end if
      a(j, j) = sqrt(s)
      do i = j + 1, n
        a(i, j) = (a(i, j) - sum(a(i, 1:j-1) * a(j, 1:j-1))) / a(j, j)
      end do
    end do
    do i = 1, n
      rhs(i) = (rhs(i) - sum(a(i, 1:i-1) * rhs(1:i-1))) / a(i, i)
    end do
    do i = n, 1, -1
      rhs(i) = (rhs(i) - sum(a(i+1:n, i) * rhs(i+1:n))) / a(i, i)
    end do
  end subroutine chol_solve

end module bbb_core
