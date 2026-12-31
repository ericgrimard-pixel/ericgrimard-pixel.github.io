! =====================================================================================================
!  um_core.f90 — Ring 1 of 5 — the invariant numerical core of the Universal Metaphor engine.
!  Nucleus v2, 11 Dec 2026 (Claude). Same skeleton as Nucleus v1 (12 Nov 2026, Drive 1OlzSxbr…):
!  pure procedures only, no I/O, no global state, every entry exposed to C through ISO_C_BINDING.
!
!  Mirror: every formula here is the one the HUB engine runs today — um/engine/engine.js at main
!  9d6989a (Hub v21.63, engine rev. 23.17 + relatif 23.20). The function named in each header is the
!  engine.js function it mirrors. Nothing is added that the engine does not compute.
!
!  Layout shared by every ring:
!    n1 objects (Class 1), f takes; nf = n1*f; take j = i*f + d (0-based i, d)  ->  Fortran column j+1.
!    v(10,nf): the ten attributes of every take, attribute index fastest (= engine.js V[j*10+k]).
!    Masks are signed chars 0/1 (C: unsigned char / signed char).
!    s32 = 1 rounds a stored value to IEEE single precision, as engine.js stores V, CV, C3V, C4V and
!    the ghost clock in Float32Array. That is the only reason the flag exists: exact parity.
! =====================================================================================================
module um_core
  use iso_c_binding
  use, intrinsic :: ieee_arithmetic, only: ieee_is_finite, ieee_value, ieee_quiet_nan
  implicit none
  private
  public :: um_d4, um_phi, um_tau, um_quantile, um_sort, um_cuts, um_fix_order, um_normalise, &
            um_zones, um_box, um_fourier, um_collapse_h, um_collapse_v, um_collapse_t, um_zzero, &
            um_wmean, um_z0, um_c4, um_cyc, um_cycloid, um_zp, um_pos, um_path, um_short_ghost, &
            um_median, um_clock, um_ghost_emit, um_ghost_ruler, um_relax, um_throw, um_hypot3, &
            um_jsin, um_jcos

  real(c_double), parameter :: E_   = 2.718281828459045d0, PI_ = 3.141592653589793d0
  real(c_double), parameter :: PHI_ = 1.618033988749895d0            ! = (1 + sqrt 5) / 2
  real(c_double), parameter :: TAU_ = sqrt(PHI_*PHI_ + 5d0)          ! τ = sqrt(φ² + 5) ≈ 2.7600786
  real(c_double), parameter :: KN(6) = [-1d0, -.6d0, -.2d0, .2d0, .6d0, 1d0]   ! the five zones' edges
  real(c_double), parameter :: DMIN_ = 2d0*PI_/720d0                 ! one minute of the 12-hour dial

contains

  ! ---------------------------------------------------------------- constants (kept from v1, + φ, τ)
  ! D4 nominal: sqrt(e² + π² + φ²) — the diameter-1 reference case of the corpus. The engine's
  ! collapse does not use it (it uses τ); it is kept as the v1 anchor value 4.458328665404773.
  pure function um_d4() result(r) bind(C, name="um_d4")
    real(c_double) :: r
    r = sqrt(E_**2 + PI_**2 + PHI_**2)
  end function

  pure function um_phi() result(r) bind(C, name="um_phi")
    real(c_double) :: r
    r = PHI_
  end function

  pure function um_tau() result(r) bind(C, name="um_tau")
    real(c_double) :: r
    r = TAU_
  end function

  ! ---------------------------------------------------------------- store as engine.js would
  pure elemental function st(x, s32) result(y)
    real(c_double), intent(in) :: x
    integer(c_int), intent(in) :: s32
    real(c_double) :: y
    if (s32 /= 0) then
      y = real(real(x, c_float), c_double)
    else
      y = x
    end if
  end function

  pure function nan() result(r)
    real(c_double) :: r
    r = ieee_value(0d0, ieee_quiet_nan)
  end function

  ! ---------------------------------------------------------------- quant(P, q)   [engine.js: quant]
  ! P sorted ascending; linear interpolation between the two nearest ranks.
  pure function um_quantile(n, p, q) result(r) bind(C, name="um_quantile")
    integer(c_int), value :: n
    real(c_double), intent(in) :: p(n)
    real(c_double), value :: q
    real(c_double) :: r, x
    integer :: a, b
    if (n < 1) then
      r = 0d0; return
    end if
    x = dble(n - 1)*q
    a = floor(x); b = ceiling(x)
    r = p(a + 1) + (p(b + 1) - p(a + 1))*(x - dble(a))
  end function

  ! ---------------------------------------------------------------- ascending sort (heap sort)
  pure subroutine um_sort(n, x) bind(C, name="um_sort")
    integer(c_int), value :: n
    real(c_double), intent(inout) :: x(n)
    integer :: i, k
    real(c_double) :: t
    do i = n/2, 1, -1
      call sift(x, i, n)
    end do
    do k = n, 2, -1
      t = x(1); x(1) = x(k); x(k) = t
      call sift(x, 1, k - 1)
    end do
  contains
    pure subroutine sift(x, r0, m)
      real(c_double), intent(inout) :: x(:)
      integer, intent(in) :: r0, m
      integer :: r, c
      real(c_double) :: s
      r = r0; s = x(r)
      do
        c = 2*r
        if (c > m) exit
        if (c < m) then
          if (x(c + 1) > x(c)) c = c + 1
        end if
        if (x(c) > s) then
          x(r) = x(c); r = c
        else
          exit
        end if
      end do
      x(r) = s
    end subroutine
  end subroutine

  ! ---------------------------------------------------------------- the knives   [engine.js: normalizeAttr]
  ! cut = [lo, c20, c40, c60, c80, hi] on the raw values of one line, pooled over T0 and T1.
  ! auto /= 0: the preset 20 / 40 / 60 / 80 (Canon, 23 Nov: preset, mobile). The tails 0.5 % / 99.5 %
  ! are refreshed every time outside a session. p must be sorted ascending.
  pure subroutine um_cuts(n, p, auto, cut) bind(C, name="um_cuts")
    integer(c_int), value :: n, auto
    real(c_double), intent(in) :: p(n)
    real(c_double), intent(inout) :: cut(6)
    if (auto /= 0) then
      cut(2) = um_quantile(n, p, .2d0); cut(3) = um_quantile(n, p, .4d0)
      cut(4) = um_quantile(n, p, .6d0); cut(5) = um_quantile(n, p, .8d0)
    end if
    cut(1) = um_quantile(n, p, .005d0)
    cut(6) = um_quantile(n, p, .995d0)
  end subroutine

  ! [engine.js: fixOrder] — the six knives strictly increasing, by the smallest step the span allows.
  pure subroutine um_fix_order(cut) bind(C, name="um_fix_order")
    real(c_double), intent(inout) :: cut(6)
    real(c_double) :: span
    integer :: z
    span = max(1d-9, abs(cut(6) - cut(1)))*1d-4
    do z = 3, 5
      if (cut(z) <= cut(z - 1)) cut(z) = cut(z - 1) + span
    end do
    if (cut(1) >= cut(2)) cut(1) = cut(2) - span
    if (cut(6) <= cut(5)) cut(6) = cut(5) + span
  end subroutine

  ! ---------------------------------------------------------------- normalise   [engine.js: normFn]
  ! Revised from v1 (min-max). A raw value is placed on the five zones by the knives: below lo -> −1,
  ! above hi -> +1, inside zone z a straight line from KN(z) to KN(z+1) (each zone 0.4 wide).
  ! pol = −1 mirrors the reading (the ± switch, 7 Dec): the lowest value then expresses α.
  ! Absent take (pres = 0) -> 0, as engine.js writes it. Non-finite raw on a present take -> 0.
  pure subroutine um_normalise(n, x, cut, pol, pres, s32, y) bind(C, name="um_normalise")
    integer(c_int), value :: n, pol, s32
    real(c_double), intent(in) :: x(n), cut(6)
    integer(c_signed_char), intent(in) :: pres(n)
    real(c_double), intent(out) :: y(n)
    integer :: i
    do i = 1, n
      if (pres(i) == 0) then
        y(i) = 0d0
      else
        y(i) = st(f(x(i)), s32)
      end if
    end do
  contains
    pure function f(xx) result(r)
      real(c_double), intent(in) :: xx
      real(c_double) :: r, w, t
      integer :: z
      if (.not. ieee_is_finite(xx)) then
        r = 0d0
      else if (xx <= cut(1)) then
        r = -1d0
      else if (xx >= cut(6)) then
        r = 1d0
      else
        r = 1d0
        do z = 1, 5
          if (xx < cut(z + 1)) then
            w = cut(z + 1) - cut(z)
            if (w > 0d0) then
              t = (xx - cut(z))/w
            else
              t = .5d0
            end if
            r = KN(z) + t*.4d0
            exit
          end if
        end do
      end if
      if (pol == -1) r = -r
    end function
  end subroutine

  ! ---------------------------------------------------------------- zones   [engine.js: zoneOf]
  ! Revised from v1 (Gaussian σ cuts). 0 Ω  1 φ⁻  2 Σ  3 φ⁺  4 α, read on the normalised value.
  pure subroutine um_zones(n, v, zone) bind(C, name="um_zones")
    integer(c_int), value :: n
    real(c_double), intent(in) :: v(n)
    integer(c_int), intent(out) :: zone(n)
    integer :: i
    do i = 1, n
      zone(i) = zone_of(v(i))
    end do
  end subroutine

  pure elemental function zone_of(v) result(z)
    real(c_double), intent(in) :: v
    integer(c_int) :: z
    if (v < -.6d0) then
      z = 0
    else if (v < -.2d0) then
      z = 1
    else if (v < .2d0) then
      z = 2
    else if (v < .6d0) then
      z = 3
    else
      z = 4
    end if
  end function

  ! [engine.js: boxOf] — the Class 3 container that holds a point: the zone of (X + Y + Z) / 3.
  pure function um_box(x, y, z) result(b) bind(C, name="um_box")
    real(c_double), value :: x, y, z
    integer(c_int) :: b
    b = zone_of(((x + y) + z)/3d0)
  end function

  ! ---------------------------------------------------------------- Fourier   [engine.js: fourier]
  ! Short (win 5) and long (win 63) reading of one spatial axis over the run of present takes:
  ! out = 2/n * ( − Σ u(m) sin(2π m / n) ), n = the window filled so far; n < 3 -> 0.
  ! readall = 0: only T0 and T1 are written (two-take reading); 1: every take (ghost mode).
  ! Takes not written stay NaN, as in engine.js.
  pure subroutine um_fourier(n1, f, v, ax, pres, win, t0, t1, readall, out) bind(C, name="um_fourier")
    integer(c_int), value :: n1, f, ax, win, t0, t1, readall
    real(c_double), intent(in) :: v(10, n1*f)
    integer(c_signed_char), intent(in) :: pres(n1*f)
    real(c_double), intent(out) :: out(n1*f)
    real(c_double) :: u(64), im
    integer :: i, d, j, n, m
    out = nan()
    do i = 0, n1 - 1
      n = 0
      do d = 0, f - 1
        j = i*f + d + 1
        if (pres(j) == 0) then
          n = 0; cycle
        end if
        if (n == win) then
          u(1:n - 1) = u(2:n); n = n - 1
        end if
        n = n + 1; u(n) = v(ax + 1, j)
        if (readall == 0 .and. d /= t0 .and. d /= t1) cycle
        if (n < 3) then
          out(j) = 0d0; cycle
        end if
        im = 0d0
        do m = 0, n - 1
          im = im - u(m + 1)*jsin(2d0*PI_*dble(m)/dble(n))
        end do
        out(j) = 2d0*im/dble(n)
      end do
    end do
  end subroutine

  ! ---------------------------------------------------------------- the collapses   [engine.js: collapse]
  ! Canon (30 Sep): horizontal inside each triad, vertical over the nine, transversal over the population.
  ! Each attribute enters as its local term τ(1 + v), v in [−1, 1]  ->  [0, 2τ].
  !
  ! Horizontal — kept name from v1, revised content: the three triads of one take
  ! (spatial X Y Z, physical shape stretch colour, angular pitch spin roll), each the mean of its three
  ! local terms. Read-out only: the engine's vertical value below is computed in its own order, and
  ! equals the mean of these three up to the last bit of rounding.
  pure subroutine um_collapse_h(nf, v, pres0, h) bind(C, name="um_collapse_h")
    integer(c_int), value :: nf
    real(c_double), intent(in) :: v(10, nf)
    integer(c_signed_char), intent(in) :: pres0(nf)
    real(c_double), intent(out) :: h(3, nf)
    integer :: j, t, k
    real(c_double) :: s
    do j = 1, nf
      if (pres0(j) == 0) then
        h(:, j) = nan(); cycle
      end if
      do t = 0, 2
        s = 0d0
        do k = 1, 3
          s = s + TAU_*(1d0 + v(t*3 + k, j))
        end do
        h(t + 1, j) = s/3d0
      end do
    end do
  end subroutine

  ! Vertical — the nine attributes of one take collapse into one value (transparency is the tenth,
  ! "divided by nine", Canon 30 Sep). Engine order: m = Σ τ(1 + v_k), k = 1..9, then m / 9.
  ! ld = leading dimension of v (10 in the engine), m9 = how many attributes collapse (9 in the engine).
  pure subroutine um_collapse_v(nf, ld, m9, v, pres0, vi) bind(C, name="um_collapse_v")
    integer(c_int), value :: nf, ld, m9
    real(c_double), intent(in) :: v(ld, nf)
    integer(c_signed_char), intent(in) :: pres0(nf)
    real(c_double), intent(out) :: vi(nf)
    integer :: j, k
    real(c_double) :: m
    do j = 1, nf
      if (pres0(j) == 0) then
        vi(j) = nan(); cycle
      end if
      m = 0d0
      do k = 1, m9
        m = m + TAU_*(1d0 + v(k, j))
      end do
      vi(j) = m/dble(m9)
    end do
  end subroutine

  ! Transversal — over the population of each take: Z-ZERO(d) = mean of the vertical values of the
  ! takes counted (present, in scope, not excluded), NaN when none. Then the Kobayashi Maru line,
  ! the tenth attribute's default reading: km = vertical − Z-ZERO, on every take that exists.
  pure subroutine um_collapse_t(n1, f, vi, pres0, stat, zz, km) bind(C, name="um_collapse_t")
    integer(c_int), value :: n1, f
    real(c_double), intent(in) :: vi(n1*f)
    integer(c_signed_char), intent(in) :: pres0(n1*f), stat(n1*f)
    real(c_double), intent(out) :: zz(f), km(n1*f)
    integer :: i, d, j, n
    real(c_double) :: s
    do d = 0, f - 1
      s = 0d0; n = 0
      do i = 0, n1 - 1
        j = i*f + d + 1
        if (pres0(j) /= 0 .and. stat(j) /= 0) then
          s = s + vi(j); n = n + 1
        end if
      end do
      if (n > 0) then
        zz(d + 1) = s/dble(n)
      else
        zz(d + 1) = nan()
      end if
    end do
    do i = 0, n1 - 1
      do d = 0, f - 1
        j = i*f + d + 1
        if (pres0(j) /= 0) then
          km(j) = vi(j) - zz(d + 1)
        else
          km(j) = nan()
        end if
      end do
    end do
  end subroutine

  ! Kept from v1: the plain mean of n values (the transversal step for a one-take table).
  pure function um_zzero(n, h) result(z) bind(C, name="um_zzero")
    integer(c_int), value :: n
    real(c_double), intent(in) :: h(n)
    real(c_double) :: z
    z = sum(h)/n
  end function

  ! ---------------------------------------------------------------- weighted collapse
  ! [engine.js: cardinals, containers] — a Class 2 (or a Class 3 container) is the weighted mean of
  ! the ten attributes of its members at one take. idx = 0-based take indices j, in member order.
  pure subroutine um_wmean(nf, v, nm, idx, w, s32, out, wsum) bind(C, name="um_wmean")
    integer(c_int), value :: nf, nm, s32
    real(c_double), intent(in) :: v(10, nf), w(nm)
    integer(c_int), intent(in) :: idx(nm)
    real(c_double), intent(out) :: out(10), wsum
    real(c_double) :: acc(10)
    integer :: m, k
    acc = 0d0; wsum = 0d0
    do m = 1, nm
      wsum = wsum + w(m)
      do k = 1, 10
        acc(k) = acc(k) + w(m)*v(k, idx(m) + 1)
      end do
    end do
    if (nm > 0) then
      do k = 1, 10
        out(k) = st(acc(k)/wsum, s32)
      end do
    else
      out = 0d0
    end if
  end subroutine

  ! ---------------------------------------------------------------- Z0, the anchor   [engine.js: z0Compute]
  ! Mean of X, Y, Z over one set: the Class 1 takes, then the Class 2 rows, then the Class 3 points
  ! on the diagonal (t3, the same value on the three axes). One set, one mean (Canon Z0, 5 Nov).
  pure subroutine um_z0(nf, v, n1s, idx1, ncf, cv, n2s, idx2, n3, t3, z0, cnt) bind(C, name="um_z0")
    integer(c_int), value :: nf, n1s, ncf, n2s, n3
    real(c_double), intent(in) :: v(10, nf), cv(10, max(ncf, 1)), t3(max(n3, 1))
    integer(c_int), intent(in) :: idx1(max(n1s, 1)), idx2(max(n2s, 1))
    real(c_double), intent(out) :: z0(3)
    integer(c_int), intent(out) :: cnt
    real(c_double) :: s(3)
    integer :: m
    s = 0d0
    do m = 1, n1s
      s(1) = s(1) + v(1, idx1(m) + 1); s(2) = s(2) + v(2, idx1(m) + 1); s(3) = s(3) + v(3, idx1(m) + 1)
    end do
    do m = 1, n2s
      s(1) = s(1) + cv(1, idx2(m) + 1); s(2) = s(2) + cv(2, idx2(m) + 1); s(3) = s(3) + cv(3, idx2(m) + 1)
    end do
    do m = 1, n3
      s(1) = s(1) + t3(m); s(2) = s(2) + t3(m); s(3) = s(3) + t3(m)
    end do
    cnt = n1s + n2s + n3
    if (cnt > 0) then
      z0 = s/dble(cnt)
    else
      z0 = 0d0
    end if
  end subroutine

  ! [engine.js: c4live] — the central object (Class 4): the plain mean of the ten attributes over the
  ! same set as Z0 (a Class 3 point enters with t3 on X, Y, Z and its own collapse on 4..10).
  ! ce = mean distance of the Class 1 points to Z0 (centre-outside reading of the whole system).
  pure subroutine um_c4(nf, v, n1s, idx1, ncf, cv, n2s, idx2, n3, t3, c3v, z0, s32, c4, ce) bind(C, name="um_c4")
    integer(c_int), value :: nf, n1s, ncf, n2s, n3, s32
    real(c_double), intent(in) :: v(10, nf), cv(10, max(ncf, 1)), t3(max(n3, 1)), c3v(10, max(n3, 1)), z0(3)
    integer(c_int), intent(in) :: idx1(max(n1s, 1)), idx2(max(n2s, 1))
    real(c_double), intent(out) :: c4(10), ce
    real(c_double) :: acc(10), e
    integer :: m, k, cnt
    acc = 0d0; e = 0d0
    do m = 1, n1s
      do k = 1, 10
        acc(k) = acc(k) + v(k, idx1(m) + 1)
      end do
      e = e + um_hypot3(v(1, idx1(m) + 1) - z0(1), v(2, idx1(m) + 1) - z0(2), v(3, idx1(m) + 1) - z0(3))
    end do
    do m = 1, n2s
      do k = 1, 10
        acc(k) = acc(k) + cv(k, idx2(m) + 1)
      end do
    end do
    do m = 1, n3
      do k = 1, 10
        if (k <= 3) then
          acc(k) = acc(k) + t3(m)
        else
          acc(k) = acc(k) + c3v(k, m)
        end if
      end do
    end do
    cnt = n1s + n2s + n3
    do k = 1, 10
      if (cnt > 0) then
        c4(k) = st(acc(k)/dble(cnt), s32)
      else
        c4(k) = 0d0
      end if
    end do
    if (n1s > 0) then
      ce = e/dble(n1s)
    else
      ce = nan()
    end if
  end subroutine

  ! ---------------------------------------------------------------- hypot, as the browser computes it
  ! Math.hypot (V8): any NaN -> NaN (unless one is infinite), scale by the largest magnitude,
  ! Kahan-compensated sum of the squares, sqrt × max. Used wherever engine.js calls Math.hypot,
  ! with the same number of arguments, so distances agree to the last bit.
  pure function um_hypot3(a, b, c) result(r) bind(C, name="um_hypot3")
    real(c_double), value :: a, b, c
    real(c_double) :: r
    r = hyp([a, b, c], 3)
  end function

  pure function hyp(x, k) result(r)
    real(c_double), intent(in) :: x(:)
    integer, intent(in) :: k
    real(c_double) :: r, mx, s, comp, nn, summand, pre, ax(k)
    logical :: isn
    integer :: i
    isn = .false.; mx = 0d0
    do i = 1, k
      if (x(i) /= x(i)) then
        isn = .true.; ax(i) = 0d0
      else
        ax(i) = abs(x(i))
        if (ax(i) > mx) mx = ax(i)
      end if
    end do
    if (mx > huge(1d0)) then
      r = mx; return
    end if
    if (isn) then
      r = nan(); return
    end if
    if (mx == 0d0) then
      r = 0d0; return
    end if
    s = 0d0; comp = 0d0
    do i = 1, k
      nn = ax(i)/mx
      summand = nn*nn - comp
      pre = s + summand
      comp = (pre - s) - summand
      s = pre
    end do
    r = sqrt(s)*mx
  end function

  ! ---------------------------------------------------------------- sin and cos, as the browser computes them
  ! V8 computes Math.sin and Math.cos with fdlibm (Sun, 1993): argument reduction by π/2 in three
  ! Cody–Waite steps, then the kernel polynomials below. The system libm differs in the last bit on about
  ! 3 % of arguments, enough to move the spacing of a dense floor. These are fdlibm, line for line, for
  ! |x| < 2^19·π/2 (the engine never goes beyond 2π); checked bit for bit against Node on 200 000 values.
  pure function hiw(x) result(h)
    real(c_double), intent(in) :: x
    integer(c_int64_t) :: h
    h = iand(ishft(transfer(x, 0_c_int64_t), -32), int(z'FFFFFFFF', c_int64_t))
  end function

  pure function ksin(x, y, iy) result(r)
    real(c_double), intent(in) :: x, y
    integer, intent(in) :: iy
    real(c_double) :: r, z, v, q
    real(c_double), parameter :: S1 = -1.66666666666666324348d-01, S2 = 8.33333333332248946124d-03, &
      S3 = -1.98412698298579493134d-04, S4 = 2.75573137070700676789d-06, S5 = -2.50507602534068634195d-08, &
      S6 = 1.58969099521155010221d-10
    z = x*x; v = z*x; q = S2 + z*(S3 + z*(S4 + z*(S5 + z*S6)))
    if (iy == 0) then
      r = x + v*(S1 + z*q)
    else
      r = x - ((z*(.5d0*y - v*q) - y) - v*S1)
    end if
  end function

  pure function kcos(x, y) result(r)
    real(c_double), intent(in) :: x, y
    real(c_double) :: r, z, q, qx, iz, a
    integer(c_int64_t) :: ix
    real(c_double), parameter :: C1 = 4.16666666666666019037d-02, C2 = -1.38888888888741095749d-03, &
      C3 = 2.48015872894767294178d-05, C4 = -2.75573143513906633035d-07, C5 = 2.08757232129817482790d-09, &
      C6 = -1.13596475577881948265d-11
    ix = iand(hiw(x), int(z'7FFFFFFF', c_int64_t))
    if (ix < int(z'3E400000', c_int64_t)) then
      r = 1d0; return
    end if
    z = x*x; q = z*(C1 + z*(C2 + z*(C3 + z*(C4 + z*(C5 + z*C6)))))
    if (ix < int(z'3FD33333', c_int64_t)) then
      r = 1d0 - (.5d0*z - (z*q - x*y))
    else
      if (ix > int(z'3FE90000', c_int64_t)) then
        qx = .28125d0
      else
        qx = transfer(ishft(ix - int(z'00200000', c_int64_t), 32), 0d0)
      end if
      iz = .5d0*z - qx; a = 1d0 - qx
      r = a - (iz - (z*q - x*y))
    end if
  end function

  pure subroutine rem_pio2(x, n, y0, y1)
    real(c_double), intent(in) :: x
    integer, intent(out) :: n
    real(c_double), intent(out) :: y0, y1
    real(c_double), parameter :: IP2 = 6.36619772367581382433d-01, P1 = 1.57079632673412561417d+00, &
      P1T = 6.07710050650619224932d-11, P2 = 6.07710050630396597660d-11, P2T = 2.02226624879595063154d-21, &
      P3 = 2.02226624871116645580d-21, P3T = 8.47842766036889956997d-32
    integer(c_int64_t), parameter :: NP(32) = [ &
      1073291771_c_int64_t, 1074340347_c_int64_t, 1074977148_c_int64_t, 1075388923_c_int64_t, &
      1075800698_c_int64_t, 1076025724_c_int64_t, 1076231611_c_int64_t, 1076437499_c_int64_t, &
      1076643386_c_int64_t, 1076849274_c_int64_t, 1076971356_c_int64_t, 1077074300_c_int64_t, &
      1077177244_c_int64_t, 1077280187_c_int64_t, 1077383131_c_int64_t, 1077486075_c_int64_t, &
      1077589019_c_int64_t, 1077691962_c_int64_t, 1077794906_c_int64_t, 1077897850_c_int64_t, &
      1077968460_c_int64_t, 1078019932_c_int64_t, 1078071404_c_int64_t, 1078122876_c_int64_t, &
      1078174348_c_int64_t, 1078225820_c_int64_t, 1078277292_c_int64_t, 1078328763_c_int64_t, &
      1078380235_c_int64_t, 1078431707_c_int64_t, 1078483179_c_int64_t, 1078534651_c_int64_t]  ! fdlibm npio2_hw
    integer(c_int64_t) :: ix, j, i
    real(c_double) :: z, t, r, w, fn
    ix = iand(hiw(x), int(z'7FFFFFFF', c_int64_t))
    if (ix <= int(z'3FE921FB', c_int64_t)) then
      n = 0; y0 = x; y1 = 0d0; return
    end if
    if (ix < int(z'4002D97C', c_int64_t)) then
      if (x > 0d0) then
        z = x - P1
        if (ix /= int(z'3FF921FB', c_int64_t)) then
          y0 = z - P1T; y1 = (z - y0) - P1T
        else
          z = z - P2; y0 = z - P2T; y1 = (z - y0) - P2T
        end if
        n = 1
      else
        z = x + P1
        if (ix /= int(z'3FF921FB', c_int64_t)) then
          y0 = z + P1T; y1 = (z - y0) + P1T
        else
          z = z + P2; y0 = z + P2T; y1 = (z - y0) + P2T
        end if
        n = -1
      end if
      return
    end if
    t = abs(x); n = int(t*IP2 + .5d0); fn = dble(n)
    r = t - fn*P1; w = fn*P1T
    if (n < 32 .and. ix /= NP(max(n, 1))) then
      y0 = r - w
    else
      j = ishft(ix, -20)
      y0 = r - w
      i = j - iand(ishft(hiw(y0), -20), int(z'7FF', c_int64_t))
      if (i > 16) then
        t = r; w = fn*P2; r = t - w; w = fn*P2T - ((t - r) - w); y0 = r - w
        i = j - iand(ishft(hiw(y0), -20), int(z'7FF', c_int64_t))
        if (i > 49) then
          t = r; w = fn*P3; r = t - w; w = fn*P3T - ((t - r) - w); y0 = r - w
        end if
      end if
    end if
    y1 = (r - y0) - w
    if (x < 0d0) then
      y0 = -y0; y1 = -y1; n = -n
    end if
  end subroutine

  pure function jsin(x) result(r)
    real(c_double), intent(in) :: x
    real(c_double) :: r, y0, y1
    integer :: n
    if (iand(hiw(x), int(z'7FFFFFFF', c_int64_t)) <= int(z'3FE921FB', c_int64_t)) then
      r = ksin(x, 0d0, 0); return
    end if
    call rem_pio2(x, n, y0, y1)
    select case (iand(n, 3))
    case (0); r = ksin(y0, y1, 1)
    case (1); r = kcos(y0, y1)
    case (2); r = -ksin(y0, y1, 1)
    case default; r = -kcos(y0, y1)
    end select
  end function

  pure function jcos(x) result(r)
    real(c_double), intent(in) :: x
    real(c_double) :: r, y0, y1
    integer :: n
    if (iand(hiw(x), int(z'7FFFFFFF', c_int64_t)) <= int(z'3FE921FB', c_int64_t)) then
      r = kcos(x, 0d0); return
    end if
    call rem_pio2(x, n, y0, y1)
    select case (iand(n, 3))
    case (0); r = kcos(y0, y1)
    case (1); r = -ksin(y0, y1, 1)
    case (2); r = -kcos(y0, y1)
    case default; r = ksin(y0, y1, 1)
    end select
  end function

  ! Exposed for the proof only: the browser's sin and cos.
  pure function um_jsin(x) result(r) bind(C, name="um_jsin")
    real(c_double), value :: x
    real(c_double) :: r
    r = jsin(x)
  end function

  pure function um_jcos(x) result(r) bind(C, name="um_jcos")
    real(c_double), value :: x
    real(c_double) :: r
    r = jcos(x)
  end function

  ! ---------------------------------------------------------------- the cycloidal motion
  ! [engine.js: cyc] cyc(t) = (πt − sin πt) / π : 0 -> 1, flat at the start, steep at the end.
  pure function um_cyc(t) result(r) bind(C, name="um_cyc")
    real(c_double), value :: t
    real(c_double) :: r
    r = (PI_*t - jsin(PI_*t))/PI_
  end function

  ! [engine.js: CY] — kept v1 name, revised content: the easing depends on the sign of the move.
  ! D > 0: z0 + D (1 − cyc(1 − s)) (starts fast, lands softly);  D < 0: z0 + D cyc(s) (starts slowly, crashes);  D = 0: stays.
  ! Direction settled by Éric, 31 Dec 2026 (13 Sep / END GAME G-3); branches swapped from v2.1.
  ! (v1 used one branch for both signs.)
  pure function um_cycloid(z0, z1, s0) result(z) bind(C, name="um_cycloid")
    real(c_double), value :: z0, z1, s0
    real(c_double) :: z, dd, s
    s = min(1d0, max(0d0, s0))      ! YB1 T38 (11 Dec): s outside [0, 1] overshot; the engine only passes [0, 1]
    dd = z1 - z0
    if (dd > 0d0) then
      z = z0 + dd*(1d0 - um_cyc(1d0 - s))
    else if (dd < 0d0) then
      z = z0 + dd*um_cyc(s)
    else
      z = z0
    end if
  end function

  ! [engine.js: zp] — one axis between two takes: the straight Z0 thread plus the object's offset to
  ! the thread, carried on the cycloid; clamped to [−1, 1]. ta, tb = the takes' places on the run
  ! (τ = (d − T0) / max(1, T1 − T0)); z0a, z0b = Z0 of this axis at T0 and at T1.
  pure function um_zp(va, vb, z0a, z0b, ta, tb, u) result(r) bind(C, name="um_zp")
    real(c_double), value :: va, vb, z0a, z0b, ta, tb, u
    real(c_double) :: r, tc
    tc = ta + (tb - ta)*u
    r = lin(tc) + um_cycloid(va - lin(ta), vb - lin(tb), u)
    r = min(1d0, max(-1d0, r))
  contains
    pure function lin(t) result(q)
      real(c_double), intent(in) :: t
      real(c_double) :: q
      q = z0a + (z0b - z0a)*t
    end function
  end function

  ! [engine.js: posOf / w3v / AZ] — the chamber. X turns on the 12-hour dial (azimuth π + X(π − one
  ! minute)), Z sets the radius (r = 2 − Z: +1 inside at radius 1, −1 outside at radius 3), Y is the
  ! height (× ys, the floor's own stretch, 1 everywhere except where a floor declares it).
  pure subroutine um_pos(x, y, z, ys, p) bind(C, name="um_pos")
    real(c_double), value :: x, y, z, ys
    real(c_double), intent(out) :: p(3)
    real(c_double) :: a, r
    a = PI_ + x*(PI_ - DMIN_)
    r = 2d0 - z
    p(1) = r*jsin(a); p(2) = y*ys; p(3) = -r*jcos(a)
  end subroutine

  ! [engine.js: fcurve] — the F-curve of one object from T0 to T1: ns samples in the chamber.
  pure subroutine um_path(va, vb, z0a, z0b, ns, ys, pts) bind(C, name="um_path")
    real(c_double), intent(in) :: va(3), vb(3), z0a(3), z0b(3)
    integer(c_int), value :: ns
    real(c_double), value :: ys
    real(c_double), intent(out) :: pts(3, ns)
    integer :: s, a
    real(c_double) :: u, q(3)
    do s = 0, ns - 1
      u = dble(s)/dble(max(1, ns - 1))
      do a = 1, 3
        q(a) = um_zp(va(a), vb(a), z0a(a), z0b(a), 0d0, 1d0, u)
      end do
      call um_pos(q(1), q(2), q(3), ys, pts(:, s + 1))
    end do
  end subroutine

  ! ---------------------------------------------------------------- the short ghost   [engine.js: buildShortGhost]
  ! Two takes only: n copies of the object laid just behind its arrival, along the move, over the
  ! fraction len of it (recipe 1: n = 8, len = 0.35). A move shorter than 1e-4 throws no copy.
  pure subroutine um_short_ghost(a, b, ncopy, glen, out, nout) bind(C, name="um_short_ghost")
    real(c_double), intent(in) :: a(3), b(3)
    integer(c_int), value :: ncopy
    real(c_double), value :: glen
    real(c_double), intent(out) :: out(3, max(ncopy, 1))
    integer(c_int), intent(out) :: nout
    real(c_double) :: dx(3), fr
    integer :: k
    dx = b - a
    nout = 0
    if (dx(1)*dx(1) + dx(2)*dx(2) + dx(3)*dx(3) < 1d-8) return
    do k = 1, ncopy
      fr = glen*dble(k)/dble(ncopy)
      out(:, k) = b - dx*fr
    end do
    nout = ncopy
  end subroutine

  ! ---------------------------------------------------------------- the long ghost   [engine.js: buildClk, buildGhost]
  pure function um_median(n, x) result(m) bind(C, name="um_median")
    integer(c_int), value :: n
    real(c_double), intent(in) :: x(n)
    real(c_double) :: m, y(max(n, 1))
    integer :: h
    if (n < 1) then
      m = 1d0; return
    end if
    y(1:n) = x
    call um_sort(n, y)
    h = n/2
    if (mod(n, 2) == 1) then
      m = y(h + 1)
    else
      m = (y(h) + y(h + 1))/2d0
    end if
  end function

  ! The clock of one object: its column divided by its own median over [first present take ≥ T0, T1].
  ! zero_ok = 1: a zero is a real value (|return| of a flat session) and enters the median.
  ! A median of 0 or no value -> 1. Stored as engine.js stores it (Float32Array) when s32 = 1.
  pure subroutine um_clock(ns, x, pres, t0, t1, zero_ok, use_pres, s32, out, med) bind(C, name="um_clock")
    integer(c_int), value :: ns, t0, t1, zero_ok, use_pres, s32
    real(c_double), intent(in) :: x(ns)
    integer(c_signed_char), intent(in) :: pres(ns)
    real(c_double), intent(out) :: out(ns), med
    real(c_double) :: xs(max(ns, 1))
    integer :: d, d0, n
    d0 = max(t0, 0)
    if (use_pres /= 0) then
      do while (d0 <= t1)
        if (pres(d0 + 1) /= 0) exit
        d0 = d0 + 1
      end do
    end if
    n = 0
    do d = d0, min(ns - 1, t1)
      if (ok(x(d + 1))) then
        n = n + 1; xs(n) = x(d + 1)
      end if
    end do
    med = um_median(n, xs)
    if (med == 0d0) med = 1d0
    do d = 1, ns
      if (ok(x(d)) .and. x(d) > 0d0) then
        out(d) = st(x(d)/med, s32)
      else
        out(d) = 0d0
      end if
    end do
  contains
    pure logical function ok(q)
      real(c_double), intent(in) :: q
      ok = ieee_is_finite(q) .and. (q > 0d0 .or. (zero_ok /= 0 .and. q == 0d0))
    end function
  end subroutine

  ! The long ghost of one object (Ghost v19 universal rule, 5 Nov): a ghost at the start of every run of
  ! present takes, then one ghost at each whole step of the cumulative clock between two takes; the move
  ! d -> d+1 is made during take d+1, whose clock sets the step. gstep = 1 / ghost volume.
  ! Out: ga = the take the ghost leaves from, gu = its place in [0, 1) towards the next take,
  ! gc = the run (chain) it belongs to. nout = ghosts written (never more than maxn).
  pure subroutine um_ghost_emit(ns, w, pres, t0, t1, gstep, maxn, ga, gu, gc, nout) bind(C, name="um_ghost_emit")
    integer(c_int), value :: ns, t0, t1, maxn
    real(c_double), intent(in) :: w(ns)
    integer(c_signed_char), intent(in) :: pres(ns)
    real(c_double), value :: gstep
    integer(c_int), intent(out) :: ga(maxn), gc(maxn), nout
    real(c_double), intent(out) :: gu(maxn)
    integer :: d, chain
    real(c_double) :: c, nxt, ww
    nout = 0; chain = 0; d = t0
    do while (d <= t1)
      do while (d <= t1)
        if (pres(d + 1) /= 0) exit
        d = d + 1
      end do
      if (d > t1) exit
      chain = chain + 1
      if (nout < maxn) then
        nout = nout + 1; ga(nout) = d; gu(nout) = 0d0; gc(nout) = chain
      end if
      c = 0d0; nxt = 1d0
      do while (d < t1)
        if (pres(d + 2) == 0) exit
        ww = max(0d0, w(d + 2))
        do while (ww > 0d0 .and. nxt <= c + ww + 1d-9)
          if (nout < maxn) then
            nout = nout + 1; ga(nout) = d; gu(nout) = (nxt - c)/ww; gc(nout) = chain
          end if
          nxt = nxt + gstep
        end do
        c = c + ww; d = d + 1
      end do
      d = d + 1
    end do
  end subroutine

  ! The ruler of the long ghost, inside the law (5 Nov): over every trail, the shortest distance between
  ! two of its ghosts (edge to edge, × 1) and the longest step between two consecutive ghosts of one run.
  ! A ghost on the wall (out = 1) is outside the law and never sets the ruler.
  ! p(3,np) chamber positions; tr = trail (object) id, grouped; ch = run id. dmin falls back to 1e-3.
  pure subroutine um_ghost_ruler(np, p, tr, ch, outw, dmin, dmax) bind(C, name="um_ghost_ruler")
    integer(c_int), value :: np
    real(c_double), intent(in) :: p(3, max(np, 1))
    integer(c_int), intent(in) :: tr(max(np, 1)), ch(max(np, 1))
    integer(c_signed_char), intent(in) :: outw(max(np, 1))
    real(c_double), intent(out) :: dmin, dmax
    integer :: a, i0, q, r
    real(c_double) :: dd, lmin, lmax
    dmin = huge(1d0); dmax = 0d0
    a = 1
    do while (a <= np)
      i0 = a
      do while (i0 <= np)
        if (tr(i0) /= tr(a)) exit
        i0 = i0 + 1
      end do
      lmin = huge(1d0); lmax = 0d0
      do q = a, i0 - 1
        if (outw(q) /= 0) cycle
        do r = q + 1, i0 - 1
          if (outw(r) /= 0) cycle
          dd = (p(1, r) - p(1, q))**2 + (p(2, r) - p(2, q))**2 + (p(3, r) - p(3, q))**2
          if (r == q + 1 .and. ch(r) == ch(q) .and. dd > lmax) lmax = dd
          if (dd < lmin) lmin = dd
        end do
      end do
      if (lmin < dmin) dmin = lmin
      if (lmax > dmax) dmax = lmax
      a = i0
    end do
    dmin = sqrt(dmin); dmax = sqrt(dmax)
    if (.not. ieee_is_finite(dmin) .or. dmin <= 0d0 .or. dmin >= huge(1d0)) dmin = 1d-3
  end subroutine

  ! ---------------------------------------------------------------- spacing   [engine.js: relaxPts]
  ! Universal rule (Canon, 5 Nov): two objects never overlap. Objects 1..nd move; the rest are fixed
  ! obstacles (m = 0). Each pass buckets the points in cubes of side max(0.02, 2·rmax·pad), visits the 27
  ! neighbour cubes in the engine's order, and pushes overlapping pairs apart in inverse proportion to
  ! their mass. Then the chamber holds them: radius in [r0, r1] (inner = 1: only ≤ r1, the microcosm),
  ! height in [−y1, y1]. Stops at the first pass that moves nothing.
  pure subroutine um_relax(n, nd, p, r, m, its, pad, inner, r0, r1, y1) bind(C, name="um_relax")
    integer(c_int), value :: n, nd, its, inner
    real(c_double), intent(inout) :: p(3, max(n, 1))
    real(c_double), intent(in) :: r(max(n, 1)), m(max(n, 1))
    real(c_double), value :: pad, r0, r1, y1
    integer(c_int64_t) :: key(max(n, 1)), kk
    integer :: ord(max(n, 1)), it, i, j, dx, dy, dz, lo, hi, s, cx, cy, cz
    real(c_double) :: cell, ex, ey, ez, d, mm, ov, wi, wj, rr, rc
    logical :: moved
    if (n < 1) return
    cell = max(.02d0, 2d0*maxval(r(1:n))*pad)
    do it = 1, its
      moved = .false.
      do i = 1, n
        key(i) = kf(floor(p(1, i)/cell), floor(p(2, i)/cell), floor(p(3, i)/cell)); ord(i) = i
      end do
      call sortk(n, key, ord)
      do i = 1, nd
        cx = floor(p(1, i)/cell); cy = floor(p(2, i)/cell); cz = floor(p(3, i)/cell)
        do dx = -1, 1
          do dy = -1, 1
            do dz = -1, 1
              kk = kf(cx + dx, cy + dy, cz + dz)
              call span(kk, lo, hi)
              do s = lo, hi
                j = ord(s)
                if (j == i .or. (j <= nd .and. j < i)) cycle
                ex = p(1, i) - p(1, j); ey = p(2, i) - p(2, j); ez = p(3, i) - p(3, j)
                d = um_hypot3(ex, ey, ez)
                mm = (r(i) + r(j))*pad
                if (d >= mm) cycle
                moved = .true.
                if (d < 1d-6) then
                  ex = jcos(dble(i - 1)*2.399d0); ey = jsin(dble(i - 1)*1.7d0)*.3d0; ez = jsin(dble(i - 1)*2.399d0)
                  d = um_hypot3(ex, ey, ez)
                end if
                ov = (mm - d)/d
                if (m(j) == 0d0) then
                  wi = 1d0; wj = 0d0
                else
                  wi = m(j)/(m(i) + m(j)); wj = m(i)/(m(i) + m(j))
                end if
                p(1, i) = p(1, i) + ex*ov*wi; p(2, i) = p(2, i) + ey*ov*wi; p(3, i) = p(3, i) + ez*ov*wi
                if (wj /= 0d0) then
                  p(1, j) = p(1, j) - ex*ov*wj; p(2, j) = p(2, j) - ey*ov*wj; p(3, j) = p(3, j) - ez*ov*wj
                end if
              end do
            end do
          end do
        end do
      end do
      do i = 1, nd
        rr = hyp([p(1, i), p(3, i)], 2)
        if (inner /= 0) then
          rc = min(r1, rr)
        else
          rc = max(r0, min(r1, rr))
        end if
        if (rr > 1d-9 .and. rc /= rr) then
          p(1, i) = p(1, i)*(rc/rr); p(3, i) = p(3, i)*(rc/rr)
        end if
        if (p(2, i) > y1) then
          p(2, i) = y1
        else if (p(2, i) < -y1) then
          p(2, i) = -y1
        end if
      end do
      if (.not. moved) exit
    end do
  contains
    pure function kf(a, b, c) result(k)
      integer, intent(in) :: a, b, c
      integer(c_int64_t) :: k
      k = ((int(a, c_int64_t) + 4096_c_int64_t)*8192_c_int64_t + (int(b, c_int64_t) + 4096_c_int64_t))*8192_c_int64_t &
          + (int(c, c_int64_t) + 4096_c_int64_t)
    end function
    pure subroutine sortk(nn, key, ord)       ! stable: by cube, then by index (the engine's bucket order)
      integer, intent(in) :: nn
      integer(c_int64_t), intent(in) :: key(:)
      integer, intent(inout) :: ord(:)
      integer :: w(nn)
      integer :: width, l, mid, rgt, x, y, z
      width = 1
      do while (width < nn)
        l = 1
        do while (l <= nn)
          mid = min(l + width - 1, nn); rgt = min(l + 2*width - 1, nn)
          x = l; y = mid + 1; z = l
          do while (x <= mid .and. y <= rgt)
            if (key(ord(y)) < key(ord(x))) then
              w(z) = ord(y); y = y + 1
            else
              w(z) = ord(x); x = x + 1
            end if
            z = z + 1
          end do
          do while (x <= mid)
            w(z) = ord(x); x = x + 1; z = z + 1
          end do
          do while (y <= rgt)
            w(z) = ord(y); y = y + 1; z = z + 1
          end do
          l = l + 2*width
        end do
        ord(1:nn) = w(1:nn)
        width = 2*width
      end do
    end subroutine
    pure subroutine span(k, l, h)             ! the run of ord whose cube key is k (empty: l > h)
      integer(c_int64_t), intent(in) :: k
      integer, intent(out) :: l, h
      integer :: a, b, c
      a = 1; b = n
      do while (a <= b)
        c = (a + b)/2
        if (key(ord(c)) < k) then
          a = c + 1
        else
          b = c - 1
        end if
      end do
      l = a; h = a - 1
      do while (h + 1 <= n)
        if (key(ord(h + 1)) /= k) exit
        h = h + 1
      end do
    end subroutine
  end subroutine

  ! ---------------------------------------------------------------- the throw   [engine.js: thrDelta, thrScore, summarize]
  ! From take d, each object throws its move h takes ahead; the Class 2 it belongs to carry the weight
  ! (Éric, 5 Nov: "where ESTHER, Esmeralda and CLAVIS come in"). D = weighted mean over the object's
  ! cards of (card at d − card at d − h) on X, Y, Z; weight = the card's own weight at d, or 1 (eq = 1).
  ! When take d + h exists, the thrown end point clamp(p + D) is compared with where the object went and
  ! with staying put. skill = 1 − error / stay-put error. Out: n scored, median skill, share that beat
  ! staying put, mean error, mean stay-put error. Cards in CSR form: card k of object i is
  ! cid(off(i)+k), 0-based. cv(10, nc*f), cp(nc*f) presence, cw(nc*f) card weight.
  pure subroutine um_throw(n1, f, nc, v, pres, off, cid, cv, cp, cw, d, h, eq, nsc, skmed, beat, err, err0) &
      bind(C, name="um_throw")
    integer(c_int), value :: n1, f, nc, d, h, eq
    real(c_double), intent(in) :: v(10, n1*f), cv(10, max(nc*f, 1)), cw(max(nc*f, 1))
    integer(c_signed_char), intent(in) :: pres(n1*f), cp(max(nc*f, 1))
    integer(c_int), intent(in) :: off(n1 + 1), cid(*)
    integer(c_int), intent(out) :: nsc
    real(c_double), intent(out) :: skmed, beat, err, err0
    real(c_double) :: dd(3), ww, wsum, e, e0, p, act, en, sk(max(n1, 1)), se, se0
    integer :: i, j, jt, k, c, qa, qb, a, nsk, nbeat
    nsc = 0; nsk = 0; nbeat = 0; se = 0d0; se0 = 0d0
    skmed = nan(); beat = nan(); err = nan(); err0 = nan()
    if (d - h < 0 .or. d + h > f - 1) return
    do i = 0, n1 - 1
      j = i*f + d + 1; jt = j + h
      if (pres(j) == 0 .or. pres(jt) == 0) cycle
      dd = 0d0; wsum = 0d0
      do k = off(i + 1), off(i + 2) - 1
        c = cid(k + 1)
        qa = c*f + d - h + 1; qb = c*f + d + 1
        if (cp(qa) == 0 .or. cp(qb) == 0) cycle
        if (eq /= 0) then
          ww = 1d0
        else
          ww = cw(qb)
        end if
        if (.not. (ww > 0d0)) cycle
        do a = 1, 3
          dd(a) = dd(a) + ww*(cv(a, qb) - cv(a, qa))
        end do
        wsum = wsum + ww
      end do
      if (.not. (wsum > 0d0)) cycle
      dd = dd/wsum
      e = 0d0; e0 = 0d0
      do a = 1, 3
        p = v(a, j); en = min(1d0, max(-1d0, p + dd(a))); act = v(a, jt)
        e = e + (act - en)*(act - en); e0 = e0 + (act - p)*(act - p)
      end do
      e = sqrt(e); e0 = sqrt(e0)
      nsc = nsc + 1
      if (e0 > 1d-9) then
        nsk = nsk + 1; sk(nsk) = 1d0 - e/e0
      end if
      if (e < e0) nbeat = nbeat + 1
      se = se + e; se0 = se0 + e0
    end do
    if (nsc == 0) return
    if (nsk > 0) then
      skmed = um_median(nsk, sk(1:nsk))
    end if
    beat = dble(nbeat)/dble(nsc); err = se/dble(nsc); err0 = se0/dble(nsc)
  end subroutine

end module um_core
