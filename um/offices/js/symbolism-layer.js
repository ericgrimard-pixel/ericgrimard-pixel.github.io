/**
 * Symbolism layer — concentric taxonomy rings + Dee overlay + opposition links.
 * import { buildSymbolismLayer } from './js/symbolism-layer.js'
 */
import * as THREE from 'three';

function makeLabelTexture(text, opts = {}) {
  const w = opts.w || 256, h = opts.h || 64;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.clearRect(0, 0, w, h);
  g.fillStyle = opts.bg || 'rgba(10,8,14,0.75)';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = opts.border || '#c4a574';
  g.strokeRect(1, 1, w - 2, h - 2);
  g.fillStyle = opts.color || '#e8d4a8';
  g.font = opts.font || '22px Georgia';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function ringLine(radius, color, y = 0.02, opacity = 0.55, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  return new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
}

function diameter(radius, angleRad, color, y = 0.03) {
  const a = angleRad, b = angleRad + Math.PI;
  const geo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius),
    new THREE.Vector3(Math.cos(b) * radius, y, Math.sin(b) * radius)
  ]);
  return new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.7 }));
}

function labelSprite(text, position, scale = 0.55) {
  const mat = new THREE.SpriteMaterial({
    map: makeLabelTexture(text),
    transparent: true,
    depthWrite: false
  });
  const s = new THREE.Sprite(mat);
  s.position.copy(position);
  s.scale.set(scale * 1.6, scale * 0.4, 1);
  return s;
}

function arcMarker(radius, deg, color, y = 0.05) {
  const a = (deg * Math.PI) / 180;
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 8),
    new THREE.MeshStandardMaterial({
      color, emissive: color, emissiveIntensity: 0.7, flatShading: true
    })
  );
  m.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
  return m;
}

/**
 * @param {THREE.Scene} scene
 * @param {object} SYM — symbolism.json
 * @param {object} opts
 * @returns {{ root: THREE.Group, layers: object, setVisible: function, pickables: THREE.Object3D[] }}
 */
export function buildSymbolismLayer(scene, SYM, opts = {}) {
  const root = new THREE.Group();
  root.name = 'symbolismLayer';
  const layers = {};
  const pickables = [];
  const R = {
    softHard: opts.rSoftHard ?? 2.05,
    cogitare: opts.rCogitare ?? 2.25,
    cycle: opts.rCycle ?? 2.55,
    actors: opts.rActors ?? 1.15,
    dee: opts.rDeeBase ?? 0.55
  };

  // —— Soft / Hard ——
  {
    const g = new THREE.Group();
    g.name = 'softHard';
    g.add(ringLine(R.softHard, 0xc4a574, 0.025, 0.5));
    g.add(diameter(R.softHard, 0, 0xff8866, 0.04)); // Hard axis marker
    g.add(diameter(R.softHard, Math.PI / 2, 0x88aacc, 0.04)); // Soft orthogonal cue
    g.add(labelSprite('SOFT', new THREE.Vector3(0, 0.12, R.softHard + 0.15)));
    g.add(labelSprite('HARD', new THREE.Vector3(0, 0.12, -(R.softHard + 0.15))));
    g.add(labelSprite('Soft/Hard · I Ching', new THREE.Vector3(R.softHard * 0.7, 0.35, R.softHard * 0.7), 0.7));
    // half-ring tints via thin tubes
    const softArc = new THREE.Mesh(
      new THREE.TorusGeometry(R.softHard, 0.015, 6, 48, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x6a9bb8, transparent: true, opacity: 0.45 })
    );
    softArc.rotation.x = Math.PI / 2; softArc.rotation.z = Math.PI / 2;
    softArc.position.y = 0.03;
    const hardArc = softArc.clone();
    hardArc.material = new THREE.MeshBasicMaterial({ color: 0xcc6644, transparent: true, opacity: 0.45 });
    hardArc.rotation.z = -Math.PI / 2;
    g.add(softArc, hardArc);
    g.userData = { kind: 'ring', ring: 'softHard', symbolism: SYM.softHard };
    layers.softHard = g; root.add(g);
  }

  // —— Cogitare / Intelligio ——
  {
    const g = new THREE.Group();
    g.name = 'cogitare';
    g.add(ringLine(R.cogitare, 0x88aacc, 0.028, 0.45));
    g.add(diameter(R.cogitare, Math.PI / 4, 0xaa88cc, 0.045));
    g.add(labelSprite('COGITARE', new THREE.Vector3(-(R.cogitare + 0.2), 0.14, 0)));
    g.add(labelSprite('INTELLIGIO', new THREE.Vector3(R.cogitare + 0.25, 0.14, 0)));
    g.userData = { kind: 'ring', ring: 'cogitareIntelligio', symbolism: SYM.cogitareIntelligio };
    layers.cogitare = g; root.add(g);
  }

  // —— Creative cycle ——
  {
    const g = new THREE.Group();
    g.name = 'cycle';
    g.add(ringLine(R.cycle, 0xe8c878, 0.03, 0.5));
    (SYM.cycle || []).forEach(ph => {
      if (ph.deg < 0) return;
      const m = arcMarker(R.cycle, ph.deg - 90, 0xe8c878, 0.08); // -90 so 0° at +Zish
      m.userData = { kind: 'cyclePhase', phase: ph };
      g.add(m); pickables.push(m);
      const a = ((ph.deg - 90) * Math.PI) / 180;
      g.add(labelSprite(ph.label, new THREE.Vector3(
        Math.cos(a) * (R.cycle + 0.28), 0.2, Math.sin(a) * (R.cycle + 0.28)
      ), 0.5));
      // opposition chord θ ↔ θ+180
      if (ph.opposite != null) {
        const a0 = ((ph.deg - 90) * Math.PI) / 180;
        const a1 = ((ph.opposite - 90) * Math.PI) / 180;
        const geo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(Math.cos(a0) * R.cycle, 0.06, Math.sin(a0) * R.cycle),
          new THREE.Vector3(Math.cos(a1) * R.cycle, 0.06, Math.sin(a1) * R.cycle)
        ]);
        g.add(new THREE.Line(geo, new THREE.LineBasicMaterial({
          color: 0xe8c878, transparent: true, opacity: 0.25
        })));
      }
    });
    // Triple Collapse marker above
    const col = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.1, 0),
      new THREE.MeshStandardMaterial({ color: 0xffe8a0, emissive: 0xffcc66, emissiveIntensity: 0.8, flatShading: true })
    );
    col.position.set(0, 1.35, 0);
    col.userData = { kind: 'cyclePhase', phase: SYM.cycle?.find(p => p.id === 'collapse') };
    g.add(col); pickables.push(col);
    g.add(labelSprite('CYCLE · θ↔θ+180°', new THREE.Vector3(0, 0.45, R.cycle + 0.35), 0.65));
    g.userData = { kind: 'ring', ring: 'cycle', symbolism: SYM.cycle };
    layers.cycle = g; root.add(g);
  }

  // —— 16 actors ——
  {
    const g = new THREE.Group();
    g.name = 'actors16';
    g.add(ringLine(R.actors, 0xa088cc, 0.035, 0.4));
    const list = SYM.actors16 || [];
    const byId = Object.fromEntries(list.map(a => [a.id, a]));
    list.forEach((act, i) => {
      const a = (i / list.length) * Math.PI * 2 - Math.PI / 2;
      const col = act.softHard === 'hard' ? 0xcc6644
        : act.axis === 'intelligio' ? 0xddaa44
        : act.axis === 'cogitare' ? 0x6688cc
        : 0x88aacc;
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.07, 0),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.55, flatShading: true })
      );
      mesh.position.set(Math.cos(a) * R.actors, 0.15, Math.sin(a) * R.actors);
      mesh.userData = { kind: 'actor16', actor: act };
      g.add(mesh); pickables.push(mesh);
      g.add(labelSprite(act.id.slice(0, 6), new THREE.Vector3(
        Math.cos(a) * (R.actors + 0.22), 0.28, Math.sin(a) * (R.actors + 0.22)
      ), 0.4));
      // link to opposite
      const opp = byId[act.opposite];
      if (opp) {
        const j = list.indexOf(opp);
        if (j > i) {
          const a2 = (j / list.length) * Math.PI * 2 - Math.PI / 2;
          const geo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(Math.cos(a) * R.actors, 0.12, Math.sin(a) * R.actors),
            new THREE.Vector3(Math.cos(a2) * R.actors, 0.12, Math.sin(a2) * R.actors)
          ]);
          g.add(new THREE.Line(geo, new THREE.LineBasicMaterial({
            color: 0xaa88cc, transparent: true, opacity: 0.35
          })));
        }
      }
    });
    g.add(labelSprite('16 ACTEURS · opposés liés', new THREE.Vector3(0, 0.55, R.actors + 0.15), 0.6));
    layers.actors16 = g; root.add(g);
  }

  // —— Dee overlay ——
  {
    const g = new THREE.Group();
    g.name = 'dee';
    (SYM.dee?.rings || []).forEach((r, i) => {
      const rad = r.radius ?? (0.55 + i * 0.4);
      g.add(ringLine(rad, 0x66aa88, 0.015 + i * 0.002, 0.4));
      // square watchtower hint on outer
      if (r.id === 'watchtowers') {
        const sq = new THREE.LineLoop(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(rad, 0.02, rad),
            new THREE.Vector3(-rad, 0.02, rad),
            new THREE.Vector3(-rad, 0.02, -rad),
            new THREE.Vector3(rad, 0.02, -rad)
          ]),
          new THREE.LineBasicMaterial({ color: 0x66aa88, transparent: true, opacity: 0.5 })
        );
        g.add(sq);
      }
      g.add(labelSprite(r.label, new THREE.Vector3(rad * 0.75, 0.18 + i * 0.05, rad * 0.75), 0.45));
    });
    // Enochian-ish heptagon
    const hep = [];
    for (let i = 0; i <= 7; i++) {
      const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
      hep.push(new THREE.Vector3(Math.cos(a) * 0.95, 0.02, Math.sin(a) * 0.95));
    }
    g.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(hep),
      new THREE.LineBasicMaterial({ color: 0x88ccaa, transparent: true, opacity: 0.55 })
    ));
    g.add(labelSprite('CARTE DEE', new THREE.Vector3(0, 0.7, -1.9), 0.7));
    g.userData = { kind: 'ring', ring: 'dee', symbolism: SYM.dee };
    layers.dee = g; root.add(g);
  }

  // —— Hermetic beads near Z17 ——
  {
    const g = new THREE.Group();
    g.name = 'hermetic';
    (SYM.hermetic || []).forEach((h, i) => {
      const a = (i / 7) * Math.PI * 2;
      const m = new THREE.Mesh(
        new THREE.TetrahedronGeometry(0.05, 0),
        new THREE.MeshStandardMaterial({ color: 0xd4b87a, emissive: 0xa08040, emissiveIntensity: 0.4, flatShading: true })
      );
      m.position.set(Math.cos(a) * 0.42, 0.95, Math.sin(a) * 0.42);
      m.userData = { kind: 'hermetic', item: h };
      g.add(m); pickables.push(m);
    });
    layers.hermetic = g; root.add(g);
  }

  // —— Formula ribbon ——
  {
    const g = new THREE.Group();
    g.name = 'formula';
    g.add(labelSprite('Z17 · OPPOSITION → CRÉATION', new THREE.Vector3(0, 1.55, 0), 0.9));
    layers.formula = g; root.add(g);
  }

  scene.add(root);

  function setVisible(name, on) {
    if (layers[name]) layers[name].visible = !!on;
  }

  // defaults: all symbolic rings ON including Dee
  Object.keys(layers).forEach(k => { layers[k].visible = true; });

  return { root, layers, setVisible, pickables, R };
}

/** Format symbolism blurb for HUD plate */
export function formatSymbolismBlurb(ud, SYM) {
  if (!ud) return '';
  if (ud.kind === 'actor16' && ud.actor) {
    const a = ud.actor;
    return [
      `<b>Acteur</b> ${a.id} (${a.level})`,
      `Opposé · <b>${a.opposite}</b>`,
      a.iching ? `I Ching · ${a.iching}` : '',
      a.alchemy ? `Alchimie · ${a.alchemy}` : '',
      a.qabalah ? `Qabale · ${a.qabalah}` : '',
      a.tarot ? `Tarot · ${a.tarot}` : '',
      a.planet ? `Planète · ${a.planet}` : '',
      a.softHard ? `Soft/Hard · ${a.softHard}` : '',
      a.axis ? `Axe · ${a.axis}` : '',
      a.note || ''
    ].filter(Boolean).join('<br/>');
  }
  if (ud.kind === 'cyclePhase' && ud.phase) {
    const p = ud.phase;
    return [
      `<b>Cycle</b> ${p.label}` + (p.deg >= 0 ? ` · ${p.deg}°` : ''),
      p.opposite != null ? `Opposé · ${p.opposite}°` : '',
      p.alchemy ? `Alchimie · ${p.alchemy}` : '',
      p.tarot ? `Tarot · ${p.tarot}` : '',
      p.planet ? `Planète · ${p.planet}` : ''
    ].filter(Boolean).join('<br/>');
  }
  if (ud.kind === 'hermetic' && ud.item) {
    return `<b>Hermétisme</b> ${ud.item.fr}<br/>Ancre · ${ud.item.anchor}`;
  }
  if (ud.kind === 'ring') {
    return `<b>Anneau</b> ${ud.ring}<br/>Voir symbolisme croisé Soft/Hard · Cogitare · Cycle · Dee`;
  }
  if (ud.kind === 'court' && ud.court && SYM?.court8) {
    const c = SYM.court8.find(x => x.name === ud.court.name || x.name === ud.court);
    if (c) {
      return [
        `<b>Cour</b> ${c.name} · ${c.pole} · ${c.quarter}`,
        `Opposé · <b>${c.opposite}</b>`,
        `Kerub · ${c.kerub} · Élément · ${c.element}`,
        `Tarot · ${c.tarot} · Planète · ${c.planet}`
      ].join('<br/>');
    }
  }
  return '';
}

export async function loadSymbolism() {
  const res = await fetch('./data/symbolism.json');
  if (!res.ok) throw new Error('symbolism.json missing');
  return res.json();
}
