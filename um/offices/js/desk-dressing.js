/**
 * Desk dressing — same skeleton for every desk, text-driven props per agent.
 * API used by index.html:
 *   buildDeskSkeleton({ scale, wood })
 *   applyDressing(group, spec)
 *   buildDressedDesk(spec, opts)
 */
import * as THREE from 'three';

function colorOf(h, fallback = 0xff6a20) {
  try {
    if (typeof h === 'number') return new THREE.Color(h);
    if (typeof h === 'string') return new THREE.Color(h);
  } catch (_) {}
  return new THREE.Color(fallback);
}

/** Identical desk skeleton for all 80 postes */
export function buildDeskSkeleton(opts = {}) {
  const scale = opts.scale ?? 1;
  const woodHex = opts.wood ?? '#2a2430';
  const g = new THREE.Group();
  g.name = 'deskSkeleton';
  const wood = new THREE.MeshStandardMaterial({
    color: colorOf(woodHex), roughness: 0.85, metalness: 0.05, flatShading: true
  });
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 0.32), wood);
  top.position.y = 0.42;
  top.name = 'deskTop';
  const legGeo = new THREE.BoxGeometry(0.04, 0.4, 0.04);
  [[-0.22, 0.2, -0.12], [0.22, 0.2, -0.12], [-0.22, 0.2, 0.12], [0.22, 0.2, 0.12]].forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, wood);
    leg.position.set(x, y, z);
    g.add(leg);
  });
  g.add(top);
  const blotter = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 0.01, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x1a1520, roughness: 0.9, flatShading: true })
  );
  blotter.position.set(0, 0.45, 0);
  blotter.name = 'blotter';
  g.add(blotter);
  g.scale.setScalar(scale);
  g.userData.pickMesh = top;
  return g;
}

function capsuleApprox(r, len, mat) {
  // CapsuleGeometry exists in r160; keep fallback
  if (THREE.CapsuleGeometry) {
    return new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 8), mat);
  }
  const grp = new THREE.Group();
  const cyl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
  const s1 = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 8), mat);
  const s2 = s1.clone();
  s1.position.y = len / 2; s2.position.y = -len / 2;
  grp.add(cyl, s1, s2);
  return grp;
}

function propMesh(kind, pal, scale = 1) {
  const em = colorOf(pal.emissive);
  const cel = colorOf(pal.celestial || '#88aacc');
  const inf = colorOf(pal.infernal || '#cc4422');
  const earth = colorOf(pal.earth || '#5a6a3a');
  const mat = (c, e = 0.4) => new THREE.MeshStandardMaterial({
    color: c, emissive: c, emissiveIntensity: e, roughness: 0.55, metalness: 0.15, flatShading: true
  });
  let m;
  switch (kind) {
    case 'chariot': {
      const grp = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.12), mat(inf, 0.55));
      body.position.y = 0.06;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 6), mat(em, 0.3));
      pole.rotation.z = Math.PI / 2; pole.position.set(0.12, 0.06, 0);
      grp.add(body, pole); m = grp; break;
    }
    case 'flame':
      m = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 6), mat(em, 0.95));
      break;
    case 'wheel':
      m = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12), mat(inf, 0.35));
      m.rotation.y = Math.PI / 2; break;
    case 'dual_figure': {
      const grp = new THREE.Group();
      const a = capsuleApprox(0.025, 0.08, mat(cel, 0.55));
      const b = capsuleApprox(0.025, 0.08, mat(inf, 0.55));
      a.position.set(-0.05, 0.08, 0); b.position.set(0.05, 0.08, 0);
      grp.add(a, b); m = grp; break;
    }
    case 'familiar':
      m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), mat(cel, 0.45));
      break;
    case 'crown':
      m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.04, 8), mat(em, 0.7));
      break;
    case 'banner80': {
      const grp = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), mat(0xcccccc, 0.2));
      pole.position.y = 0.11;
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.06), new THREE.MeshBasicMaterial({
        color: em, side: THREE.DoubleSide, transparent: true, opacity: 0.85
      }));
      flag.position.set(0.05, 0.18, 0);
      // tiny "80" marker as second flag stripe
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, 0.01), mat(em, 0.8));
      stripe.position.set(0.05, 0.16, 0.01);
      grp.add(pole, flag, stripe); m = grp; break;
    }
    case 'earth':
      m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), mat(earth, 0.35));
      break;
    case 'coin':
      m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.008, 12), mat(em, 0.6));
      m.rotation.x = Math.PI / 2; break;
    case 'plant': {
      const grp = new THREE.Group();
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.04, 8), mat(0x4a3020, 0.1));
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 5), mat(earth, 0.4));
      leaf.position.y = 0.08; grp.add(pot, leaf); m = grp; break;
    }
    case 'offering':
      m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.06), mat(0x6a4420, 0.25));
      break;
    case 'voice_marker':
      m = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 16), mat(cel, 0.6));
      m.rotation.x = Math.PI / 2; break;
    case 'book':
      m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.02, 0.05), mat(0x3a2840, 0.2));
      break;
    case 'sigil':
    default:
      m = new THREE.Mesh(new THREE.CircleGeometry(0.05, 12), new THREE.MeshBasicMaterial({
        color: em, transparent: true, opacity: 0.7, side: THREE.DoubleSide
      }));
      m.rotation.x = -Math.PI / 2; break;
  }
  if (m) m.scale.multiplyScalar(scale);
  return m;
}

/** Clear previous dressing layer and apply props from spec onto skeleton */
export function applyDressing(skeleton, spec) {
  if (!skeleton || !spec) return skeleton;
  const old = skeleton.getObjectByName('dressing');
  if (old) skeleton.remove(old);
  const layer = new THREE.Group();
  layer.name = 'dressing';
  const pal = spec.palette || {};
  const props = spec.props || [];
  // support legacy propKinds: string[]
  const list = props.length
    ? props
    : (spec.propKinds || []).map(k => ({ kind: k, scale: 1 }));
  const n = Math.max(1, list.length);
  list.forEach((p, i) => {
    const kind = typeof p === 'string' ? p : p.kind;
    const sc = typeof p === 'object' ? (p.scale || 1) : 1;
    const mesh = propMesh(kind, pal, sc);
    if (!mesh) return;
    const t = (i / n) * Math.PI - Math.PI / 2;
    const r = 0.12 + (i % 3) * 0.03;
    // positions relative to unscaled skeleton (scale is on group)
    const inv = 1 / (skeleton.userData.deskScale || skeleton.scale.x || 1);
    mesh.position.set(Math.cos(t) * r * inv, (0.48 + (i % 2) * 0.02) * inv, Math.sin(t) * r * 0.55 * inv);
    layer.add(mesh);
  });
  const seal = new THREE.Mesh(
    new THREE.CircleGeometry(0.07, 16),
    new THREE.MeshBasicMaterial({
      color: colorOf(spec.sealTint || pal.emissive),
      transparent: true, opacity: 0.5, side: THREE.DoubleSide
    })
  );
  seal.rotation.x = -Math.PI / 2;
  seal.position.set(0, 0.455, -0.08);
  layer.add(seal);
  skeleton.add(layer);
  skeleton.userData.dressingSpec = spec;
  return skeleton;
}

export function buildDressedDesk(spec, opts = {}) {
  const g = buildDeskSkeleton(opts);
  if (spec) applyDressing(g, spec);
  return g;
}
