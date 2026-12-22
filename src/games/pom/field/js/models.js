/**
 * The Poms and the cats, made of simple shapes and combed fur in code. Fur, bodies and walks are from Pom Patrol (Mangodude1, MIT); Baker, Fetch, the
 * hats and scarves, Bubble Cat, Nurse Cat and four of the boss cats are ours. A model faces +z with its origin at its feet.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function mulberry32(a) {
  return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const _MODEL_GEO = {};
const _MODEL_MAT = {};

// What a part is made of: only a colour and which of the three materials it ends up in.
function _mat(color, opts = {}) {
  const kind = opts.emissive ? 'glow' : opts.opacity < 1 ? 'ghost' : 'solid', key = color + kind;
  return _MODEL_MAT[key] || (_MODEL_MAT[key] = { color: new THREE.Color(color), kind });
}
const MATS = {
  solid: new THREE.MeshLambertMaterial({ vertexColors: true }),
  ghost: new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.6 }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
};

// Shared geometries. Each helper builds a shape once per unique size.
let FINE = false;
function _sphereGeo(r) {
  const k = 's' + r + FINE, [w, h] = FINE ? [16, 12] : r < 0.12 ? [7, 5] : [11, 8];
  return _MODEL_GEO[k] || (_MODEL_GEO[k] = new THREE.SphereGeometry(r, w, h));
}
function _coneGeo(r, h, seg) {
  const k = 'c' + r + '_' + h + '_' + seg;
  return _MODEL_GEO[k] || (_MODEL_GEO[k] = new THREE.ConeGeometry(r, h, seg));
}
function _boxGeo(w, h, d) {
  const k = 'b' + w + '_' + h + '_' + d;
  return _MODEL_GEO[k] || (_MODEL_GEO[k] = new THREE.BoxGeometry(w, h, d));
}
function _cylGeo(rTop, rBot, h, seg) {
  const k = 'y' + rTop + '_' + rBot + '_' + h + '_' + seg;
  return _MODEL_GEO[k] || (_MODEL_GEO[k] = new THREE.CylinderGeometry(rTop, rBot, h, seg));
}
function _torusGeo(r, tube) {
  const k = 't' + r + '_' + tube + FINE;
  return _MODEL_GEO[k] || (_MODEL_GEO[k] = new THREE.TorusGeometry(r, tube, FINE ? 8 : 5, FINE ? 28 : 16));
}
// A cylinder whose pivot is at its TOP end (good for legs that swing).
function _legGeo(r, h) {
  const k = 'leg' + r + '_' + h;
  if (!_MODEL_GEO[k]) {
    const g = new THREE.CylinderGeometry(r, r * 0.85, h, 8);
    g.translate(0, -h / 2, 0);
    _MODEL_GEO[k] = g;
  }
  return _MODEL_GEO[k];
}
// A cylinder that grows upward from y=0 (good for tails).
function _stalkGeo(r, h) {
  const k = 'stalk' + r + '_' + h;
  if (!_MODEL_GEO[k]) {
    const g = new THREE.CylinderGeometry(r * 0.8, r, h, 10);
    g.translate(0, h / 2, 0);
    _MODEL_GEO[k] = g;
  }
  return _MODEL_GEO[k];
}

// Tiny helper: make a mesh, position it, add it to a parent, return it.
// sx/sy/sz are optional stretch factors (turn a sphere into an ellipsoid).
function _put(parent, geo, mat, x, y, z, sx, sy, sz) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (sx !== undefined) m.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz);
  m.castShadow = true;
  parent.add(m);
  return m;
}
// Round a number so it can be part of a cache key (avoids 0.30000000000000004)
const _r3 = v => Math.round(v * 1000) / 1000;

/* Baking: a Pom is about 90 small parts. Every part under one moving group (body, head, a leg) is painted and glued into one shape, kept by key, so
   each model is only a few things to draw and only the first of its kind is ever built. */
const _BAKED = {};
const PLAIN = ['position', 'normal', 'color'];
function _paint(mesh, matrix) {
  const g = mesh.geometry.clone().applyMatrix4(matrix);
  for (const k of Object.keys(g.attributes)) if (!PLAIN.includes(k)) g.deleteAttribute(k);
  if (!g.attributes.color) {
    const n = g.attributes.position.count, a = new Float32Array(n * 3), { r, g: gr, b } = mesh.material.color;
    for (let i = 0; i < n; i++) { a[i * 3] = r; a[i * 3 + 1] = gr; a[i * 3 + 2] = b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  }
  if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
  return g;
}
function _bakeModel(root, key, moving) {
  const groups = [root, ...moving], stop = new Set(groups);
  root.updateMatrixWorld(true);
  const plan = groups.map((g) => {
    const list = [], back = g.matrixWorld.clone().invert();
    const look = (o) => { for (const c of o.children) { if (stop.has(c)) continue; if (c.isMesh) list.push([c, back.clone().multiply(c.matrixWorld)]); look(c); } };
    look(g);
    return [g, list];
  });
  plan.forEach(([g, list], gi) => {
    const kinds = {};
    for (const [m, at] of list) (kinds[m.material.kind] ??= []).push([m, at]);
    for (const o of [...g.children]) if (!stop.has(o) && !o.children.some((c) => stop.has(c))) g.remove(o);
    for (const [kind, parts] of Object.entries(kinds)) {
      const k = `${key}/${gi}/${kind}`;
      _BAKED[k] ??= mergeGeometries(parts.map(([m, at]) => _paint(m, at)));
      const mesh = new THREE.Mesh(_BAKED[k], MATS[kind]);
      mesh.castShadow = kind === 'solid';
      g.add(mesh);
    }
  });
}

const _BLACK = 0x15110e;

/* ---------- 2. POMERANIANS ----------------------------------------------
   Each Pom is a smooth "skin" (a few stretched spheres) covered in a few
   thousand fur strands. A strand is a thin 3-sided cone: dark at the root,
   lighter at the tip, combed backwards and down like real fur. All strands of
   one body part are written into ONE geometry with a colour per corner
   (vertex colours), so a whole fluffy Pom is still only a handful of meshes.
   The random numbers are seeded, so every Barker has exactly the same fur,
   and the fur geometry is built once per Pom type and then shared. */

// Colour recipe for each Pom. fur = main coat, light = chest/socks/eyebrows,
// skin = colour under the fur (shows between strands), size = overall scale.
const _POM_STYLES = {
  barker: { fur: 0xe8842f, light: 0xf4dcae, skin: 0xa8501c, size: 1.0 },
  fetch: { fur: 0xb5783e, light: 0xe6c999, skin: 0x7a4a22, size: 1.0 },
  zoomie: { fur: 0xe2b97e, light: 0xf7e8c8, skin: 0xa8804c, size: 0.95 },
  snow:   { fur: 0xf3f1ea, light: 0xffffff, skin: 0xc9c4b8, size: 1.0 },
  alpha:  { fur: 0x6e3a1e, light: 0xa26a3e, skin: 0x3e1e0e, size: 1.2 },
  baker:  { fur: 0xf0d9a8, light: 0xfff6e0, skin: 0xb89a68, size: 1.02 }
};

const _FUR_MAT = { kind: 'solid' };
// How many strands to grow: fewer and fatter on the road, all of them close up in the menu.
let FLUFF = 0.22;
const FAT = () => (FLUFF < 0.6 ? 2 : 1);
const _FUR_GEO = {};                      // finished fur geometry, by Pom type

// Collects strands and turns them into one BufferGeometry.
function _furBuilder(seed) {
  const rnd = mulberry32(seed);
  const tmpl = new THREE.ConeGeometry(1, 1, 3, 1, true);
  tmpl.translate(0, 0.5, 0);              // root at y = 0, tip at y = 1
  const tp = tmpl.attributes.position.array, tn = tmpl.attributes.normal.array, ti = tmpl.index.array;
  const pos = [], nor = [], col = [], idx = [];
  const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), v = new THREE.Vector3();
  const q = new THREE.Quaternion(), qt = new THREE.Quaternion();
  const c = new THREE.Color();
  return {
    rnd: rnd,
    // p = root position, dir = which way the strand points, len/wid = size, color = THREE.Color
    strand: function (p, dir, len, wid, color) {
      d.copy(dir).normalize();
      q.setFromUnitVectors(up, d);
      qt.setFromAxisAngle(up, rnd() * Math.PI * 2);   // random twist so strands do not line up
      q.multiply(qt);
      const base = pos.length / 3;
      const shade = 0.88 + rnd() * 0.2;                 // each strand slightly lighter or darker
      for (let i = 0; i < tp.length; i += 3) {
        const t = tp[i + 1];                            // 0 at the root, 1 at the tip
        v.set(tp[i] * wid, t * len, tp[i + 2] * wid * 0.55).applyQuaternion(q).add(p);
        pos.push(v.x, v.y, v.z);
        v.set(tn[i], tn[i + 1], tn[i + 2]).applyQuaternion(q);
        nor.push(v.x, v.y, v.z);
        const k = shade * (0.74 + 0.38 * t);            // darker roots, brighter tips
        c.copy(color).multiplyScalar(k);
        col.push(Math.min(1, c.r), Math.min(1, c.g), Math.min(1, c.b));
      }
      for (let i = 0; i < ti.length; i++) idx.push(base + ti[i]);
    },
    build: function () {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      return g;
    }
  };
}

// A random point on the surface of a stretched sphere (ellipsoid) and its outward normal.
function _onEllipsoid(rnd, part, outP, outN) {
  let x, y, z, l;
  do { x = rnd() * 2 - 1; y = rnd() * 2 - 1; z = rnd() * 2 - 1; l = x * x + y * y + z * z; } while (l > 1 || l < 0.01);
  l = Math.sqrt(l); x /= l; y /= l; z /= l;
  outP.set(part.c[0] + x * part.r[0], part.c[1] + y * part.r[1], part.c[2] + z * part.r[2]);
  outN.set(x / part.r[0], y / part.r[1], z / part.r[2]).normalize();
}
// Is point p inside an ellipsoid part? (shrink < 1 tests a slightly smaller shape)
function _insidePart(p, part, shrink) {
  const a = (p.x - part.c[0]) / part.r[0], b = (p.y - part.c[1]) / part.r[1], e = (p.z - part.c[2]) / part.r[2];
  return a * a + b * b + e * e < shrink * shrink;
}

// Grow fur over a list of ellipsoid parts. Strands that would start inside a
// neighbouring part are skipped, so fur only grows on the outside surface.
// look(p, n, part) returns { len, color, comb, combAmt, wid } for a strand, or null for none.
function _growFur(fb, parts, look) {
  const p = new THREE.Vector3(), n = new THREE.Vector3(), dir = new THREE.Vector3();
  parts.forEach(function (part, i) {
    for (let k = 0; k < part.n * FLUFF; k++) {
      _onEllipsoid(fb.rnd, part, p, n);
      let hidden = false;
      for (let j = 0; j < parts.length; j++) if (j !== i && _insidePart(p, parts[j], 0.97)) { hidden = true; break; }
      if (hidden) continue;
      const s = look(p, n, part);
      if (!s) continue;
      dir.copy(n).addScaledVector(s.comb, s.combAmt === undefined ? 0.85 : s.combAmt);
      dir.x += (fb.rnd() - 0.5) * 0.2; dir.y += (fb.rnd() - 0.5) * 0.2; dir.z += (fb.rnd() - 0.5) * 0.2;
      p.addScaledVector(n, -0.02);                      // root sits just under the skin
      fb.strand(p, dir, s.len * (0.75 + fb.rnd() * 0.5), (s.wid || 0.04) * FAT(), s.color);
    }
  });
}

// Smooth skin under the fur: one stretched sphere per part.
function _skin(parent, parts, mat) {
  parts.forEach(function (pt) { _put(parent, _sphereGeo(1), mat, pt.c[0], pt.c[1], pt.c[2], pt.r[0], pt.r[1], pt.r[2]); });
}

// The shapes the fur grows on. c = centre, r = radii (x, y, z), n = strands to try.
const _POM_BODY = [
  { name: 'torso', c: [0, 0.0, -0.08], r: [0.42, 0.38, 0.56], n: 1500 },
  { name: 'chest', c: [0, 0.08, 0.26], r: [0.35, 0.38, 0.3], n: 700 },
  { name: 'ruff',  c: [0, 0.36, 0.24], r: [0.42, 0.3, 0.3], n: 900 }
];
const _POM_HEAD = [
  { name: 'skull', c: [0, 0.05, 0], r: [0.36, 0.34, 0.34], n: 1300 },
  { name: 'cheek', c: [0.22, -0.13, 0.06], r: [0.17, 0.15, 0.17], n: 260 },
  { name: 'cheek', c: [-0.22, -0.13, 0.06], r: [0.17, 0.15, 0.17], n: 260 }
];
const _POM_LEGS = [
  { name: 'leg',   c: [0.17, 0.3, 0.27],   r: [0.09, 0.2, 0.09], n: 160 },
  { name: 'leg',   c: [-0.17, 0.3, 0.27],  r: [0.09, 0.2, 0.09], n: 160 },
  { name: 'thigh', c: [0.2, 0.36, -0.32],  r: [0.15, 0.2, 0.19], n: 320 },
  { name: 'thigh', c: [-0.2, 0.36, -0.32], r: [0.15, 0.2, 0.19], n: 320 }
];

// Build (once per type) the fur geometry for each body part of a Pom.
function _pomFur(type, st) {
  const key = type + FLUFF;
  if (_FUR_GEO[key]) return _FUR_GEO[key];
  const FUR = new THREE.Color(st.fur), LIGHT = new THREE.Color(st.light);
  const mix = (t) => FUR.clone().lerp(LIGHT, Math.max(0, Math.min(1, t)));
  const back = new THREE.Vector3(0, -0.45, -1), down = new THREE.Vector3(0, -1, 0.15);
  const out = {};
  const seed = { barker: 11, fetch: 23, zoomie: 37, snow: 41, alpha: 59, baker: 71 }[type] || 7;

  // BODY (coordinates inside the body group, which sits 0.62 above the feet)
  let fb = _furBuilder(seed);
  _growFur(fb, _POM_BODY, function (p, n, part) {
    if (part.name === 'ruff') {
      // the big lion-like collar: long strands, cream at the front
      const front = p.z > 0.3 && p.y < 0.5;
      return { len: 0.3, color: front ? mix(0.95) : mix(p.z > 0.15 ? 0.45 : 0), comb: down, combAmt: 0.8, wid: 0.045 };
    }
    if (part.name === 'chest') return { len: 0.26, color: mix(p.z > 0.25 ? 0.9 : 0.25), comb: down, combAmt: 0.95, wid: 0.045 };
    if (p.y < -0.18) return { len: 0.1, color: mix(0.5), comb: back, combAmt: 1.6, wid: 0.04 };   // short belly fur keeps the legs visible
    return { len: 0.22, color: mix(0), comb: back, combAmt: 1.25, wid: 0.042 };
  });
  out.body = fb.build();

  // HEAD (coordinates inside the head group)
  fb = _furBuilder(seed + 1);
  _growFur(fb, _POM_HEAD, function (p, n, part) {
    if (part.name === 'cheek') {
      const s = Math.sign(p.x) || 1;
      return { len: 0.2, color: mix(p.y < -0.16 ? 0.35 : 0), comb: new THREE.Vector3(s * 0.9, -0.7, -0.3), combAmt: 0.85, wid: 0.04 };
    }
    const face = p.z > 0.16 && Math.abs(p.x) < 0.27 && p.y < 0.2 && p.y > -0.24;
    if (face && p.z > 0.27 && Math.abs(p.x) < 0.1 && p.y < 0.02) return null;      // bare muzzle bridge
    // tan eyebrow spots above each eye, and pale tufts at the ear roots
    const brow = Math.hypot(Math.abs(p.x) - 0.14, p.y - 0.23) < 0.075 && p.z > 0.2;
    const earBase = Math.hypot(Math.abs(p.x) - 0.19, p.y - 0.32) < 0.09;
    return {
      len: face ? 0.06 : (p.y > 0.2 ? 0.14 : 0.17),
      color: brow || earBase ? mix(0.9) : mix(face && p.y < -0.05 ? 0.5 : 0),
      comb: face ? new THREE.Vector3(0, 0.1, -1) : new THREE.Vector3(0, -0.25, -1),
      combAmt: face ? 1.4 : 1.05,
      wid: face ? 0.03 : 0.04
    };
  });
  out.head = fb.build();

  // TAIL: a plume that rises off the rump and arcs forward over the back
  fb = _furBuilder(seed + 2);
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, -0.02), new THREE.Vector3(0, 0.5, -0.28), new THREE.Vector3(0, 0.6, 0.18));
  const cp = new THREE.Vector3(), dir = new THREE.Vector3(), root = new THREE.Vector3();
  for (let k = 0; k < 900 * FLUFF; k++) {
    const t = fb.rnd();
    curve.getPoint(t, cp);
    dir.set(fb.rnd() * 2 - 1, fb.rnd() * 2 - 1, fb.rnd() * 2 - 1).normalize();
    root.copy(cp).addScaledVector(dir, 0.08);
    const under = dir.y < -0.2 && t > 0.3;
    dir.y += 0.45; dir.z -= 0.35 * (1 - t);                 // splay upward and back
    fb.strand(root, dir, (0.26 + 0.24 * Math.sin(t * Math.PI)) * (0.8 + fb.rnd() * 0.4), 0.05 * FAT(), under ? mix(0.8) : mix(0.1));
  }
  out.tail = fb.build();
  out.tailCurve = curve;

  // LEGS: short fur on the upper legs, long "trousers" on the back thighs
  fb = _furBuilder(seed + 3);
  _growFur(fb, _POM_LEGS, function (p, n, part) {
    if (p.y < 0.2) return null;                                      // smooth cream socks below
    const thigh = part.name === 'thigh';
    return { len: thigh ? 0.24 : 0.13, color: mix(thigh && p.y < 0.32 ? 0.55 : 0.05), comb: down, combAmt: thigh ? 0.9 : 1.2, wid: 0.04 };
  });
  out.legs = fb.build();

  _FUR_GEO[key] = out;
  return out;
}

// One tall pointed ear in its own group, so it can twitch.
function _pomEar(head, s, skinMat, inner) {
  const ear = new THREE.Group();
  ear.position.set(s * 0.19, 0.33, -0.02);
  ear.rotation.set(-0.12, 0, -s * 0.2);
  ear.userData.bz = ear.rotation.z;
  head.add(ear);
  _put(ear, _coneGeo(0.14, 0.42, 14), skinMat, 0, 0.2, 0, 1, 1, 0.5);
  _put(ear, _coneGeo(0.09, 0.3, 12), inner, 0, 0.17, 0.035, 1, 1, 0.3);
  return ear;
}

/** Hats and scarves (shop.js WEAR). */
const RAINBOW = [0xff5a5a, 0xffa63a, 0xffe14a, 0x5ad46a, 0x4aa8ff, 0xa06aff];
function _wear(head, hat, scarf) {
  if (scarf) {
    const at = scarf === 'rainbow' ? RAINBOW : [scarf];
    at.forEach((c, i) => { _put(head, _torusGeo(_r3(0.27 + i * 0.012), at.length > 1 ? 0.018 : 0.036), _mat(c), 0, -0.27 - i * 0.022, 0.06).rotation.x = Math.PI / 2 - 0.3; });
    _put(head, _coneGeo(0.21, 0.24, 3), _mat(at[at.length - 1]), 0, -0.43, 0.3, 1, 1, 0.22).rotation.set(Math.PI + 0.25, 0, 0);
  }
  const g = new THREE.Group();
  g.position.set(0, 0.34, 0.02); g.rotation.x = -0.12;
  head.add(g);
  const gold = _mat(0xffc62e);
  if (hat === 'party') {
    [0xff5fa2, 0xffe14a, 0x4aa8ff, 0x5ad46a].forEach((c, i) => _put(g, _cylGeo(_r3(0.15 - i * 0.037), _r3(0.187 - i * 0.037), 0.1, 18), _mat(c), 0, 0.05 + i * 0.1, 0));
    _put(g, _sphereGeo(0.06), _mat(0xffffff), 0, 0.46, 0);
  } else if (hat === 'cap') {
    _put(g, _sphereGeo(0.21), _mat(0x3a8af0), 0, 0.02, 0, 1, 0.8, 1); _put(g, _cylGeo(0.2, 0.2, 0.025, 20), _mat(0x2a6acc), 0, 0.02, 0.2, 0.9, 1, 0.9); _put(g, _sphereGeo(0.03), _mat(0xffffff), 0, 0.19, 0);
  } else if (hat === 'flowers') {
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, x = Math.sin(a) * 0.27, z = Math.cos(a) * 0.27; for (let k = 0; k < 5; k++) { const b = (k / 5) * Math.PI * 2; _put(g, _sphereGeo(0.04), _mat([0xff8ac0, 0xffffff, 0xffd24a][i % 3]), _r3(x + Math.cos(b) * 0.05), _r3(0.02 + Math.sin(b) * 0.05), z, 1, 1, 0.8); } _put(g, _sphereGeo(0.035), _mat(i % 3 === 2 ? 0xff7a3a : 0xffc62e), x * 1.1, 0.02, z * 1.1); }
  } else if (hat === 'pirate') {
    const black = _mat(0x2a2430);
    _put(g, _sphereGeo(0.2), black, 0, 0.04, 0, 1, 0.85, 1); _put(g, _sphereGeo(1), black, 0, 0.1, 0.1, 0.36, 0.16, 0.06); _put(g, _sphereGeo(1), black, 0, 0.08, -0.12, 0.34, 0.13, 0.06);
    _put(g, _sphereGeo(0.06), _mat(0xffffff), 0, 0.12, 0.17); _put(g, _sphereGeo(0.02), black, 0.02, 0.13, 0.225); _put(g, _sphereGeo(0.02), black, -0.02, 0.13, 0.225);
  } else if (hat === 'wizard') {
    const blue = _mat(0x4a3fc0);
    _put(g, _cylGeo(0.36, 0.36, 0.03, 24), blue, 0, 0, 0); _put(g, _coneGeo(0.21, 0.36, 20), blue, 0, 0.18, 0); _put(g, _coneGeo(0.09, 0.22, 14), blue, 0.04, 0.4, -0.05).rotation.set(-0.4, 0, -0.5);
    _put(g, _torusGeo(0.2, 0.022), gold, 0, 0.03, 0).rotation.x = Math.PI / 2; [[0.1, 0.16, 0.13], [-0.09, 0.22, 0.09], [0, 0.32, 0.07]].forEach(([x, y, z]) => _put(g, _sphereGeo(0.024), _mat(0xffe88a), x, y, z));
  } else if (hat === 'crown') {
    _put(g, _cylGeo(0.2, 0.18, 0.11, 20), gold, 0, 0.05, 0); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; _put(g, _coneGeo(0.055, 0.15, 5), gold, Math.sin(a) * 0.17, 0.17, Math.cos(a) * 0.17); _put(g, _sphereGeo(0.03), _mat([0xff4a6a, 0x4aa8ff][i % 2]), Math.sin(a) * 0.195, 0.06, Math.cos(a) * 0.195); }
  } else if (hat === 'halo') {
    const glow = _mat(0xfff0a0, { emissive: 1 });
    _put(g, _torusGeo(0.24, 0.025), glow, 0, 0.26, 0).rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; _put(g, _boxGeo(0.07, 0.07, 0.07), glow, Math.sin(a) * 0.24, 0.26, Math.cos(a) * 0.24).rotation.set(0.8, a, 0.8); }
  }
}
/** What a Pom has learned shows: a collar for the first path, a medal for the second. */
const STEP_COLORS = [0x8fd14f, 0xff9a2e, 0xffd23f];
function _steps(head, [a, b]) {
  if (a > 0) _put(head, _torusGeo(0.31, _r3(0.03 + a * 0.01)), _mat(STEP_COLORS[a - 1]), 0, -0.33, 0.05).rotation.x = Math.PI / 2 - 0.25;
  if (b > 0) _put(head, _cylGeo(_r3(0.05 + b * 0.02), _r3(0.05 + b * 0.02), 0.03, 20), _mat(STEP_COLORS[b - 1]), 0, -0.47, 0.38).rotation.x = Math.PI / 2 - 0.25;
}

/** wear: { hat, scarf (a colour, 'rainbow' or null), steps: [n, n] }. fine: all the fur, for the menu. */
export function makePom(type, { hat = 'none', scarf = null, steps = [0, 0], fine = false } = {}) {
  FLUFF = fine ? 1 : 0.22; FINE = fine;
  const st = _POM_STYLES[type] || _POM_STYLES.barker;
  const fur = _pomFur(type, st);
  const furSkin = _mat(st.fur), deep = _mat(st.skin), light = _mat(st.light);
  const black = _mat(_BLACK, { rough: 0.18 }), shine = _mat(0xffffff, { rough: 0.1 });
  const iris = _mat(0x3a1a0a, { rough: 0.15 }), lid = _mat(0x1e100a, { rough: 0.6 });
  const pink = _mat(0xe8a29a), tongue = _mat(0xe0656a, { rough: 0.45 });
  const claw = _mat(0x2a1a10, { rough: 0.4 });

  const root = new THREE.Group();          // what the game positions/rotates
  const rig = new THREE.Group();           // inner group we hop/breathe
  rig.scale.setScalar(st.size);
  root.add(rig);

  // --- Body: dark skin under a coat of combed fur, plus the big ruff
  const body = new THREE.Group();
  body.position.y = 0.62;
  rig.add(body);
  _skin(body, _POM_BODY, deep);
  body.add(new THREE.Mesh(fur.body, _FUR_MAT));

  // --- Legs: cream socks with toes and little dark claws, furry upper legs
  [[0.17, 0.27], [-0.17, 0.27], [0.2, -0.32], [-0.2, -0.32]].forEach(function (p) {
    const x = p[0], z = p[1];
    _put(rig, _cylGeo(0.075, 0.085, 0.3, 12), light, x, 0.17, z);               // sock
    _put(rig, _sphereGeo(1), light, x, 0.05, z + 0.04, 0.1, 0.065, 0.13);       // paw
    [-0.05, 0, 0.05].forEach(function (tx) {
      _put(rig, _sphereGeo(0.035), light, x + tx, 0.04, z + 0.15);              // toes
      _put(rig, _coneGeo(0.012, 0.05, 5), claw, x + tx, 0.02, z + 0.19).rotation.x = Math.PI / 2 + 0.4;
    });
  });
  _skin(rig, _POM_LEGS, furSkin);
  rig.add(new THREE.Mesh(fur.legs, _FUR_MAT));

  // --- Head group (looks around + hops). Pivot sits at the neck.
  const head = new THREE.Group();
  head.position.set(0, 1.14, 0.36);
  head.scale.setScalar(1.12);              // big head, like a puppy
  rig.add(head);
  _skin(head, _POM_HEAD, furSkin);
  head.add(new THREE.Mesh(fur.head, _FUR_MAT));
  // fox-like muzzle: smooth and lighter
  _put(head, _sphereGeo(1), light, 0, -0.1, 0.3, 0.15, 0.12, 0.17);
  _put(head, _sphereGeo(1), black, 0, -0.03, 0.465, 0.06, 0.045, 0.045);       // glossy nose
  _put(head, _sphereGeo(0.014), shine, 0.02, -0.01, 0.505);
  _put(head, _boxGeo(0.01, 0.06, 0.01), lid, 0, -0.1, 0.46);                    // line under the nose
  _put(head, _torusGeo(0.055, 0.007), lid, 0, -0.1, 0.44).rotation.set(0.35, 0, Math.PI);  // smile
  if (type !== 'alpha') _put(head, _sphereGeo(1), tongue, 0.012, -0.165, 0.43, 0.035, 0.02, 0.03);
  // eyes: glossy dark brown, black pupil, two shine dots and a dark lid line on top
  [-1, 1].forEach(function (s) {
    const ex = s * 0.145, ey = 0.07, ez = 0.3;
    _put(head, _sphereGeo(0.07), iris, ex, ey, ez, 1, 1, 0.65);
    _put(head, _sphereGeo(0.04), black, ex, ey, ez + 0.035, 1, 1, 0.5);
    _put(head, _sphereGeo(0.018), shine, ex + 0.022, ey + 0.026, ez + 0.05);
    _put(head, _sphereGeo(0.009), shine, ex - 0.02, ey - 0.02, ez + 0.05);
    const l = _put(head, new THREE.TorusGeometry(0.072, 0.011, 4, 8, Math.PI * 0.9), lid, ex, ey + 0.005, ez + 0.012);
    l.rotation.set(-0.25, 0, Math.PI * 0.05 + (s < 0 ? 0.08 : -0.08));
    if (type === 'alpha') {                                          // angry brows slanting down to the middle
      _put(head, _boxGeo(0.14, 0.03, 0.04), _mat(0x2a140a), ex, ey + 0.1, ez + 0.02).rotation.z = s * 0.35;
    }
  });
  const ears = [_pomEar(head, -1, furSkin, pink), _pomEar(head, 1, furSkin, pink)];

  // --- Tail plume
  const tail = new THREE.Group();
  tail.position.set(0, 0.82, -0.48);
  rig.add(tail);
  [0.1, 0.35, 0.6, 0.85].forEach(function (t) {                       // skin core along the plume
    const p = fur.tailCurve.getPoint(t);
    _put(tail, _sphereGeo(0.1), furSkin, p.x, p.y, p.z);
  });
  tail.add(new THREE.Mesh(fur.tail, _FUR_MAT));

  // --- Accessories per type (as on the remodel sheet)
  if (type === 'fetch') {                                            // a sun visor and a tennis ball at the ready
    const green = _mat(0x3f9a4a), ball = _mat(0xd8f03c), seam = _mat(0xffffff);
    if (hat === 'none') {
      _put(head, _torusGeo(0.3, 0.035), green, 0, 0.2, 0.02).rotation.x = Math.PI / 2 - 0.2;
      _put(head, _cylGeo(0.24, 0.24, 0.025, 20), green, 0, 0.22, 0.26, 1, 1, 0.75).rotation.x = 0.15;
    }
    _put(rig, _sphereGeo(0.15), ball, 0.34, 0.15, 0.5);
    _put(rig, _torusGeo(0.15, 0.012), seam, 0.34, 0.15, 0.5).rotation.set(0.6, 0.5, 0);
  }
  if (type === 'baker') {
    const white = _mat(0xffffff), biscuit = _mat(0xc9843e), chip = _mat(0x5a2f16);
    if (hat === 'none') {
      _put(head, _cylGeo(0.19, 0.17, 0.16, 18), white, 0, 0.4, 0);
      [[0, 0.56, 0, 0.19], [0.13, 0.52, 0.05, 0.14], [-0.13, 0.52, 0.05, 0.14], [0.05, 0.52, -0.13, 0.14], [-0.05, 0.53, 0.13, 0.13]].forEach(([x, y, z, q]) => _put(head, _sphereGeo(q), white, x, y, z));
    }
    _put(rig, _cylGeo(0.42, 0.42, 0.04, 24), _mat(0x8fa3b0), 0, 0.03, 0.78);
    [[0, 0], [0.22, 0.05], [-0.22, 0.05], [0.1, -0.2], [-0.1, 0.22]].forEach(([x, z]) => { _put(rig, _cylGeo(0.1, 0.1, 0.06, 14), biscuit, x, 0.08, 0.78 + z); _put(rig, _sphereGeo(0.025), chip, x + 0.03, 0.12, 0.78 + z); _put(rig, _sphereGeo(0.025), chip, x - 0.03, 0.12, 0.8 + z); });
  }
  if (type === 'zoomie' && !scarf) {
    const red = _mat(0xd9483b, { rough: 0.75 });
    _put(head, _torusGeo(0.27, 0.03), red, 0, -0.3, 0.06).rotation.x = Math.PI / 2 - 0.3;
    _put(head, _coneGeo(0.21, 0.24, 3), red, 0, -0.42, 0.3, 1, 1, 0.22).rotation.set(Math.PI + 0.25, 0, 0);
  }
  if (type === 'alpha') {
    const leather = _mat(0x1e140e, { rough: 0.5 }), steel = _mat(0xd8d4c8, { rough: 0.3 }), gold = _mat(0xf2b53a, { rough: 0.3 });
    _put(head, _torusGeo(0.3, 0.045), leather, 0, -0.33, 0.04).rotation.x = Math.PI / 2 - 0.25;
    for (let i = 0; i < 9; i++) {
      const a = -1.5 + (i / 8) * 3.0;                                   // spikes on the front half
      const sp = _put(head, _coneGeo(0.025, 0.09, 6), steel, Math.sin(a) * 0.34, -0.33 - Math.cos(a) * 0.08, 0.04 + Math.cos(a) * 0.31);
      sp.rotation.order = 'YXZ';                                        // turn around y, then tip outward
      sp.rotation.set(Math.PI / 2, a, 0);
    }
    _put(head, _cylGeo(0.055, 0.055, 0.02, 18), gold, 0, -0.47, 0.33).rotation.x = Math.PI / 2 - 0.2;
  }

  _wear(head, hat, scarf);
  _steps(head, steps);
  _bakeModel(root, ['pom', type, hat, scarf, steps.join(''), fine].join('-'), [rig, body, head, tail]);
  root.userData = { type: type, rig: rig, head: head, tail: tail, body: body, baseHeadY: head.position.y, kind: 'pom' };
  return root;
}

// Idle breathing, tail wag, ear twitches, and a hop when firing.
// `firing` may be true/false, or a 0..1 number (e.g. time left of a shot) for a softer hop.
export function animatePom(group, t, firing) {
  const u = group.userData;
  if (!u || u.kind !== 'pom') return;
  const breathe = Math.sin(t * 2.2) * 0.015;
  u.body.scale.set(1 + breathe, 1 + breathe * 1.6, 1 + breathe);
  u.tail.rotation.z = Math.sin(t * 6) * 0.3;                 // wag side to side
  u.tail.rotation.y = Math.sin(t * 3) * 0.1;
  let hop = 0;
  if (firing) {
    const amt = typeof firing === 'number' ? firing : 1;
    hop = Math.abs(Math.sin(t * 14)) * 0.22 * amt;           // quick little bounces
  }
  u.rig.position.y = hop;
  u.head.position.y = u.baseHeadY + breathe * 2;
  u.head.rotation.x = firing ? -0.18 : Math.sin(t * 1.3) * 0.03; // tilt up when barking
  u.head.rotation.z = firing ? 0 : Math.sin(t * 0.7) * 0.07;     // curious head tilt
}

/* ---------- 3. CATS ----------------------------------------------------- */

// Per-type recipe. fur main colour; belly light colour; stripe dark colour; tip = ear/tail tips.
// size = whole-model scale, slim = body width factor, fat = body roundness, leg = leg length.
const _CAT_STYLES = {
  tabby:  { fur: 0xb07a40, belly: 0xe8cda0, stripe: 0x5a3a1e, size: 1.0, slim: 1.0, fat: 1.0, leg: 0.5 },
  zoom:   { fur: 0xc4c8d0, belly: 0xf2f4f6, tip: 0x5e6670, size: 0.95, slim: 0.72, fat: 0.85, leg: 0.6 },
  chonk:  { fur: 0xee8a2e, belly: 0xffd9a0, stripe: 0xc4621c, size: 1.6, slim: 1.0, fat: 1.35, leg: 0.36 },
  shadow: { fur: 0x3a2f58, belly: 0x54467c, size: 1.05, slim: 0.9, fat: 1.0, leg: 0.52, ghost: true },
  bubble: { fur: 0x5cc4c0, belly: 0xe4fbf4, tip: 0x2f8f94, size: 1.1, slim: 1.0, fat: 1.05, leg: 0.46 },
  nurse:  { fur: 0xfafafa, belly: 0xffffff, tip: 0xf4b8c8, size: 1.1, slim: 0.95, fat: 1.05, leg: 0.48 },
  roarsworth: { fur: 0xd0a560, belly: 0xecd49a, tip: 0x4a2a12, size: 2.5, slim: 1.05, fat: 1.1, leg: 0.5 },
  swipe:  { fur: 0xf08a3a, belly: 0xffe0b8, stripe: 0xc0571a, size: 1.9, slim: 0.78, fat: 0.95, leg: 0.6 },
  duchess: { fur: 0xf6e6c8, belly: 0xffffff, tip: 0xe0b890, size: 2.2, slim: 1.1, fat: 1.25, leg: 0.36, eye: 0x4aa0f0, shaggy: 0xfff4e0 },
  frostpaw: { fur: 0xd6ecfa, belly: 0xffffff, tip: 0x86bfe8, size: 2.3, slim: 1.15, fat: 1.25, leg: 0.42, eye: 0x3a8ae0, shaggy: 0xf2faff },
  midnight: { fur: 0x2c2644, belly: 0x453a68, size: 2.6, slim: 0.9, fat: 1.0, leg: 0.58, glow: 0xffd23a },
};

export function makeCat(type, fine = false) {
  FINE = fine;
  const st = _CAT_STYLES[type] || _CAT_STYLES.tabby;
  const ghost = !!st.ghost;
  const opts = ghost ? { opacity: 0.55 } : {};
  const fur = _mat(st.fur, opts), belly = _mat(st.belly, opts);
  const stripe = st.stripe ? _mat(st.stripe, opts) : fur;
  const tipMat = st.tip ? _mat(st.tip, opts) : fur;
  const eyeMat = ghost || st.glow ? _mat(st.glow || 0xffb000, { emissive: 1 }) : _mat(st.eye || 0xe8d840);
  const pupil = _mat(_BLACK, { rough: 0.3 }), shine = _mat(0xffffff, { rough: 0.2 });
  const noseMat = _mat(ghost ? 0x2a2826 : 0xe58e8e, opts);
  const earIn = ghost ? fur : _mat(0xe9a0a0);
  const whisker = _mat(0xf4ead2, opts);

  const root = new THREE.Group();
  const inner = new THREE.Group();   // scaled so `root.scale` stays free for the game
  inner.scale.setScalar(st.size);
  root.add(inner);

  const w = st.slim * st.fat;        // body width factor
  const f = st.fat;
  const legLen = st.leg;
  const gold = _mat(0xf2b53a);
  const bodyY = legLen + 0.22;       // the body rests on top of the legs

  // --- Body group (bobs while walking): chest, waist and hips, then head and tail.
  const body = new THREE.Group();
  body.position.y = bodyY;
  inner.add(body);
  _put(body, _sphereGeo(0.36), fur, 0, 0.02, 0.24, 0.95 * w, 0.92 * f, 1.1);     // chest
  _put(body, _sphereGeo(0.38), fur, 0, 0, 0, 0.92 * w, 0.82 * f, 1.25);          // waist
  _put(body, _sphereGeo(0.37), fur, 0, 0.02, -0.28, 1.0 * w, 0.9 * f, 1.1);      // hips
  _put(body, _sphereGeo(0.32), belly, 0, -0.14 * f, 0.08, 0.82 * w, 0.6 * f, 1.35); // belly
  _put(body, _sphereGeo(0.24), fur, 0, 0.16, 0.46, 0.95 * w, 1, 1);              // neck
  if (type === 'chonk') _put(body, _sphereGeo(0.34), belly, 0, -0.27, 0.02, 1.05, 0.7, 1.25); // saggy belly

  // Stripes: thin dark boxes laid across the back, following the body's curve.
  if (st.stripe) {
    [-0.42, -0.21, 0.0, 0.21, 0.4].forEach(function (z) {
      const fall = Math.sqrt(Math.max(0, 1 - Math.pow(z / 0.68, 2)));   // body narrows toward the ends
      const topY = 0.4 * 0.86 * f * fall;
      const halfW = 0.38 * w * fall;
      _put(body, _boxGeo(_r3(halfW * 0.9), 0.05, 0.075), stripe, 0, topY - 0.012, z);
      [-1, 1].forEach(function (s2) {                                    // side stripes
        _put(body, _boxGeo(0.04, 0.16, 0.07), stripe, s2 * (halfW - 0.015), 0.06 * f, z).rotation.z = s2 * 0.25;
      });
    });
  }
  if (type === 'zoom') _put(body, _boxGeo(0.08, 0.04, 0.95), tipMat, 0, 0.27, -0.02);  // racing stripe
  if (type === 'shadow') {                                                         // trailing smoke wisps
    _put(body, _sphereGeo(0.16), fur, 0, 0.12, -0.72);
    _put(body, _sphereGeo(0.12), fur, 0.08, 0.2, -0.88);
    _put(body, _sphereGeo(0.08), fur, -0.05, 0.28, -1.0);
  }

  // --- Head
  const head = new THREE.Group();
  head.position.set(0, 0.3, 0.68);
  if (type === 'zoom') head.scale.setScalar(0.9);
  body.add(head);
  _put(head, _sphereGeo(0.3), fur, 0, 0.0, 0, 1.12, 0.95, 1.0);                  // skull
  [-1, 1].forEach(function (s) {
    _put(head, _sphereGeo(0.15), fur, s * 0.17, -0.09, 0.08, 1.1, 0.9, 1);       // wide cat cheeks
    _put(head, _sphereGeo(0.085), belly, s * 0.055, -0.1, 0.25);                 // whisker pads
  });
  _put(head, _sphereGeo(0.07), belly, 0, -0.17, 0.2);                            // chin
  _put(head, _sphereGeo(0.045), noseMat, 0, -0.035, 0.33, 1.3, 0.8, 0.8);
  const eyeScale = ghost ? 1.3 : 1;
  [-1, 1].forEach(function (s) {
    // almond eyes, tilted up at the outer corners
    _put(head, _sphereGeo(0.075), eyeMat, s * 0.13, 0.06, 0.24, 1.1 * eyeScale, 0.85 * eyeScale, 0.6).rotation.z = -s * 0.25;
    if (!ghost) {
      _put(head, _boxGeo(0.022, 0.085, 0.02), pupil, s * 0.13, 0.06, 0.285);     // slit pupil
      _put(head, _sphereGeo(0.015), shine, s * 0.13 + 0.025, 0.09, 0.29);
    }
    // whiskers: three thin strands fanning out from each cheek
    [-1, 0, 1].forEach(function (k) {
      const wsk = _put(head, _boxGeo(0.24, 0.008, 0.008), whisker, s * 0.2, -0.09 + k * 0.025, 0.25);
      wsk.rotation.set(0, s * -0.3, s * k * 0.15);
    });
  });
  if (type === 'tabby') {
    // the "M" mark on the forehead
    [-0.06, 0, 0.06].forEach(function (x) { _put(head, _boxGeo(0.025, 0.1, 0.02), stripe, x, 0.22, 0.2).rotation.x = -0.6; });
  }
  if (type === 'chonk') {
    _put(head, _sphereGeo(0.18), fur, 0.22, -0.1, 0.08);                         // jowls
    _put(head, _sphereGeo(0.18), fur, -0.22, -0.1, 0.08);
    _put(head, _sphereGeo(0.16), belly, 0, -0.22, 0.1, 1.3, 0.7, 1);             // double chin
  }
  // Ears: each in its own group so they can flick
  const ears = [];
  [-1, 1].forEach(function (s) {
    const ear = new THREE.Group();
    ear.position.set(s * 0.19, 0.22, -0.02);
    ear.rotation.z = -s * 0.25;
    if (type === 'zoom') ear.rotation.x = -0.45;                                  // swept back for speed
    ear.userData.bx = ear.rotation.x;
    head.add(ear);
    const eh = (type === 'chonk' ? 0.22 : 0.28) * (ghost && s < 0 ? 0.7 : 1);    // Shadow Cat has a torn ear
    _put(ear, _coneGeo(0.12, eh, 3), fur, 0, eh / 2, 0, 1, 1, 0.55);
    _put(ear, _coneGeo(0.07, _r3(eh * 0.65), 3), earIn, 0, eh * 0.4, 0.035, 1, 1, 0.4);
    if (st.tip) _put(ear, _coneGeo(0.045, 0.1, 3), tipMat, 0, eh - 0.04, 0, 1, 1, 0.6);
    ears.push(ear);
  });

  // Lion: big two-layer mane, steel helmet and armour plates
  if (type === 'roarsworth') {
    const mane = _mat(0x4a2a12), maneLight = _mat(0x6a3d1a);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      _put(head, _sphereGeo(0.19), i % 2 ? mane : maneLight, Math.cos(a) * 0.36, Math.sin(a) * 0.36, -0.1);
    }
    for (let i = 0; i < 10; i++) {
      const a = (i / 10 + 0.05) * Math.PI * 2;
      _put(head, _sphereGeo(0.16), i % 2 ? maneLight : mane, Math.cos(a) * 0.5, Math.sin(a) * 0.48, -0.2);
      _put(head, _coneGeo(0.1, 0.26, 5), mane, Math.cos(a) * 0.6, Math.sin(a) * 0.58, -0.22).rotation.z = a - Math.PI / 2;
    }
    _put(head, _sphereGeo(0.36), mane, 0, 0, -0.24);
    const steel = _mat(0x8c8a80, { rough: 0.45 });
    _put(head, _sphereGeo(0.31), steel, 0, 0.12, -0.03, 1.15, 0.7, 1.05);         // helmet
    _put(head, _boxGeo(0.06, 0.1, 0.5), gold, 0, 0.33, -0.03);                    // crest
    _put(head, _boxGeo(0.06, 0.16, 0.04), steel, 0, 0.1, 0.3);                    // nose guard
    [-1, 1].forEach(function (s) {
      _put(body, _sphereGeo(0.22), steel, s * 0.33 * w, 0.24, 0.24, 1, 0.6, 1.15); // shoulder plates
      _put(body, _torusGeo(0.18, 0.025), gold, s * 0.36 * w, 0.24, 0.24).rotation.y = Math.PI / 2;
    });
    _put(body, _boxGeo(0.46, 0.07, 0.72), steel, 0, 0.34, -0.04);                 // back plate
    _put(body, _boxGeo(0.48, 0.08, 0.05), gold, 0, 0.34, 0.33);
    _put(body, _boxGeo(0.48, 0.08, 0.05), gold, 0, 0.34, -0.41);
  }
  if (type === 'chonk') {
    // collar with a gold bell (the bell does not stop it eating)
    _put(body, _torusGeo(0.26, 0.04), _mat(0xd9483b), 0, 0.14, 0.47).rotation.x = Math.PI / 2 - 0.6;
    _put(body, _sphereGeo(0.07), _mat(0xf2b53a, { rough: 0.35 }), 0, -0.13, 0.62);
  }

  if (type === 'nurse') {
    const red = _mat(0xf0506a), white = _mat(0xffffff);
    _put(head, _boxGeo(0.34, 0.13, 0.12), white, 0, 0.32, 0.02); _put(head, _boxGeo(0.36, 0.03, 0.13), red, 0, 0.27, 0.02);
    _put(head, _sphereGeo(0.032), red, 0.025, 0.345, 0.085); _put(head, _sphereGeo(0.032), red, -0.025, 0.345, 0.085); _put(head, _coneGeo(0.052, 0.07, 4), red, 0, 0.31, 0.085).rotation.x = Math.PI;
    [-1, 1].forEach((s) => { _put(body, _boxGeo(0.12, 0.26, 0.3), red, s * 0.4, 0.05, -0.1); _put(body, _sphereGeo(0.05), white, s * 0.465, 0.06, -0.1, 0.4, 1, 1); });
  }
  if (type === 'bubble') { _put(body, _torusGeo(0.27, 0.05), _mat(0xff9ac8), 0, 0.12, 0.46).rotation.x = Math.PI / 2 - 0.6; _put(head, _sphereGeo(0.06), _mat(0xffffff), 0.1, 0.26, 0.1); }
  if (type === 'swipe') {
    const red = _mat(0xe03a30), strap = _mat(0x5a3a22), glass = _mat(0x9ae0ff);
    _put(body, _torusGeo(0.26, 0.07), red, 0, 0.16, 0.47).rotation.x = Math.PI / 2 - 0.6;
    [0, 1, 2].forEach((k) => _put(body, _boxGeo(0.16, 0.04, 0.24), red, 0.16 + k * 0.03, 0.36 + k * 0.05, 0.2 - k * 0.21).rotation.x = 0.25 - k * 0.1);
    _put(head, _torusGeo(0.3, 0.03), strap, 0, 0.16, 0).rotation.x = Math.PI / 2 - 0.35;
    [-1, 1].forEach((s) => { _put(head, _cylGeo(0.1, 0.1, 0.06, 16), strap, s * 0.11, 0.22, 0.22).rotation.x = 1.1; _put(head, _cylGeo(0.075, 0.075, 0.075, 16), glass, s * 0.11, 0.225, 0.225).rotation.x = 1.1; });
  }
  if (st.shaggy) {                                                                 // long fluffy coat: rows of locks round the face and down the sides
    const lock = _mat(st.shaggy), deep = _mat(st.fur);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; _put(head, _coneGeo(0.11, 0.3, 6), i % 2 ? lock : deep, Math.cos(a) * 0.36, Math.sin(a) * 0.33 - 0.03, -0.04).rotation.z = a - Math.PI / 2; }
    for (let i = 0; i < 9; i++) [-1, 1].forEach((s) => { _put(body, _sphereGeo(1), i % 2 ? lock : deep, s * 0.33 * w, -0.13 - (i % 2) * 0.04, 0.44 - i * 0.115, 0.09, 0.27, 0.1).rotation.z = s * 0.25; });
  }
  if (type === 'duchess') {
    const pearl = _mat(0xffffff), pink = _mat(0xff7ab4);
    for (let i = 0; i < 13; i++) { const a = -1.6 + (i / 12) * 3.2; _put(head, _sphereGeo(0.045), pearl, Math.sin(a) * 0.36, -0.33 - Math.cos(a) * 0.05, 0.02 + Math.cos(a) * 0.34); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; _put(head, _sphereGeo(0.07), pink, 0.25 + Math.cos(a) * 0.08, 0.28 + Math.sin(a) * 0.08, 0.12, 1, 1, 0.6); }
    _put(head, _sphereGeo(0.05), gold, 0.25, 0.28, 0.16);
  }
  if (type === 'frostpaw') {
    const ice = _mat(0x8fdcff, { emissive: 1 }), brow = _mat(0x9ec8e4);
    [-1, 1].forEach((s) => _put(head, _sphereGeo(0.07), brow, s * 0.13, 0.17, 0.25, 1.5, 0.6, 0.7).rotation.z = s * 0.2);
    for (let i = 0; i < 7; i++) _put(head, _coneGeo(0.03, 0.17, 5), ice, -0.24 + i * 0.08, -0.3 - (i % 2) * 0.03, 0.2 - Math.abs(i - 3) * 0.04).rotation.x = Math.PI;
    for (let i = 0; i < 6; i++) [-1, 1].forEach((s) => { _put(body, _coneGeo(0.035, 0.2, 5), ice, s * 0.44 * w, -0.3, 0.4 - i * 0.16).rotation.x = Math.PI; });
  }
  if (type === 'midnight') {
    const cape = _mat(0x6a35b8), star = _mat(0xf4f0ff, { emissive: 1 });
    _put(head, _cylGeo(0.17, 0.15, 0.09, 18), gold, 0, 0.29, 0); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; _put(head, _coneGeo(0.045, 0.14, 5), gold, Math.sin(a) * 0.14, 0.38, Math.cos(a) * 0.14); }
    _put(head, _sphereGeo(0.035), _mat(0xff4a7a), 0, 0.29, 0.17);
    _put(body, _torusGeo(0.29, 0.07), cape, 0, 0.14, 0.42).rotation.x = Math.PI / 2 - 0.6;
    _put(body, _sphereGeo(1), cape, 0, 0.12, -0.2, 0.46, 0.34, 0.62); _put(body, _sphereGeo(1), cape, 0, -0.02, -0.52, 0.5, 0.36, 0.3);
    [[0.2, 0.42, 0], [-0.22, 0.4, -0.2], [0.08, 0.46, -0.36], [0.36, 0.26, -0.3], [-0.38, 0.24, 0], [-0.3, 0.26, -0.55], [0.26, 0.26, -0.62]].forEach(([x, y, z]) => _put(body, _boxGeo(0.055, 0.055, 0.055), star, x, y, z).rotation.set(0.8, 0.4, 0.8));
  }

  // --- Tail: a chain of segments. Each one bends a little more, which makes
  // a smooth curve, and the animation can whip it like a real tail.
  const tail = new THREE.Group();
  tail.position.set(0, 0.1, -0.6);
  body.add(tail);
  const segCount = type === 'zoom' ? 5 : 4;
  const segLen = type === 'zoom' ? 0.17 : 0.15;
  const tailSegs = [];
  let parent = tail;
  for (let i = 0; i < segCount; i++) {
    const seg = new THREE.Group();
    if (i > 0) seg.position.y = segLen;
    seg.rotation.x = i === 0 ? -1.0 : 0.28;          // lean back, then curl upward
    seg.userData.bx = seg.rotation.x;
    parent.add(seg);
    const r = _r3(0.085 * (1 - i * 0.12) * (type === 'chonk' ? 1.2 : 1));
    const last = i === segCount - 1;
    const m = type === 'tabby' ? (i % 2 ? stripe : fur) : (last ? tipMat : fur);
    _put(seg, _stalkGeo(r, segLen), m, 0, 0, 0);
    _put(seg, _sphereGeo(_r3(r * 0.95)), m, 0, segLen, 0);
    if (last && type === 'roarsworth') _put(seg, _sphereGeo(0.15), tipMat, 0, segLen + 0.06, 0);   // tail tuft
    tailSegs.push(seg);
    parent = seg;
  }

  // --- Legs: pivot at the hip so rotation.x swings them. Order: FL, FR, BL, BR.
  const legs = [];
  const lx = 0.2 * w;
  const sock = ghost ? fur : belly;
  [[lx, 0.32, true], [-lx, 0.32, true], [lx, -0.34, false], [-lx, -0.34, false]].forEach(function (p) {
    const leg = new THREE.Group();
    leg.position.set(p[0], legLen + 0.1, p[1]);
    inner.add(leg);
    if (p[2]) _put(leg, _sphereGeo(0.13), fur, 0, -0.02, 0.02, 1, 1.25, 1.1);   // shoulder
    else _put(leg, _sphereGeo(0.16), fur, 0, -0.02, -0.02, 1, 1.25, 1.15);      // thigh
    _put(leg, _legGeo(0.075, legLen), fur, 0, 0, 0);
    _put(leg, _sphereGeo(0.095), sock, 0, -legLen, 0.035, 1, 0.65, 1.35);       // paw
    legs.push(leg);
  });

  _bakeModel(root, 'cat-' + type + fine, [inner, body, head, tail, ...legs]);
  root.userData = {
    type: type, kind: 'cat', body: body, tail: tail, legs: legs, head: head,
    bodyY: bodyY, height: 1.2 * st.size, phase: 0,
    speedScale: type === 'zoom' || type === 'swipe' ? 1.6 : (type === 'chonk' || type === 'roarsworth' ? 0.6 : 1)
  };
  return root;
}

// Walk cycle: body bob, diagonal leg swing, head nod, whipping tail, ear flicks.
export function animateCat(group, t) {
  const u = group.userData;
  if (!u || u.kind !== 'cat') return;
  const s = t * 8 * u.speedScale + u.phase;
  const swing = 0.6;
  const phases = [0, Math.PI, Math.PI, 0];            // diagonal pairs move together
  for (let i = 0; i < u.legs.length; i++) u.legs[i].rotation.x = Math.sin(s + phases[i]) * swing;
  u.body.position.y = u.bodyY + Math.abs(Math.sin(s)) * 0.05;
  u.body.rotation.z = Math.sin(s) * 0.03;             // tiny side roll
  u.head.rotation.x = Math.sin(s * 2) * 0.04;         // nod in step
  u.head.rotation.y = Math.sin(t * 0.9 + u.phase) * 0.15;   // glance around
  u.tail.rotation.y = Math.sin(t * 3 + u.phase) * 0.4;      // sway
  u.tail.rotation.z = Math.sin(t * 3.2 + u.phase) * 0.3;
}
