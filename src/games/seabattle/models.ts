/**
 * Everything on the water, made in code (docs/SEABATTLE-PLAN.md): toy boats (their shapes after NavalGame's ship-models.js by
 * Ismael Leon, MIT), rocks, islands and pictures of crews. One square is 1 unit; a boat lies along +x with its bow at the end.
 */
import * as THREE from 'three';
import type { Sea } from '../../../shared/seabattle/config';

export interface Paint { hull: string; trim: string; deck: string }

const mats = new Map<string, THREE.MeshLambertMaterial>();
export function mat(colour: string): THREE.MeshLambertMaterial {
  let m = mats.get(colour);
  if (!m) mats.set(colour, (m = new THREE.MeshLambertMaterial({ color: colour })));
  return m;
}
const mesh = (g: THREE.BufferGeometry, colour: string, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(g, mat(colour));
  m.position.set(x, y, z);
  return m;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const tube = (r: number, h: number, top = r) => new THREE.CylinderGeometry(top, r, h, 14);

function hullShape(len: number, beam: number, bow: number): THREE.Shape {
  const s = new THREE.Shape();
  const half = beam / 2;
  const [x0, x1] = [-len / 2, len / 2];
  s.moveTo(x0 + 0.12, -half);
  s.lineTo(x1 - bow, -half);
  s.quadraticCurveTo(x1 - bow * 0.25, -half * 0.8, x1, 0);
  s.quadraticCurveTo(x1 - bow * 0.25, half * 0.8, x1 - bow, half);
  s.lineTo(x0 + 0.12, half);
  s.quadraticCurveTo(x0, half, x0, half * 0.6);
  s.lineTo(x0, -half * 0.6);
  s.quadraticCurveTo(x0, -half, x0 + 0.12, -half);
  return s;
}
const slab = (shape: THREE.Shape, y: number, height: number, colour: string) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 8 });
  g.rotateX(-Math.PI / 2);
  return mesh(g, colour, 0, y, 0);
};

/** How high the hit markers stand on a boat. */
export const DECK = 0.42;

/** A toy boat `len` squares long. */
export function makeBoat(len: number, paint: Paint): THREE.Group {
  const g = new THREE.Group();
  const L = len - 0.16;
  const beam = len === 2 ? 0.6 : 0.72;
  const bow = Math.min(1, L * 0.36);
  g.add(slab(hullShape(L, beam, bow), -0.08, 0.16, paint.trim));
  g.add(slab(hullShape(L + 0.04, beam + 0.05, bow), 0.08, 0.26, paint.hull));
  g.add(slab(hullShape(L - 0.14, beam - 0.14, bow * 0.9), 0.3, 0.05, paint.deck));
  if (len === 2) {
    // A dinghy with a sail.
    g.add(mesh(tube(0.03, 1.1), '#8a5a34', 0.1, 0.85));
    const sail = new THREE.Shape();
    sail.moveTo(0, 0);
    sail.lineTo(-0.62, 0.02);
    sail.lineTo(0, 0.86);
    const cloth = new THREE.Mesh(new THREE.ShapeGeometry(sail), new THREE.MeshLambertMaterial({ color: paint.trim, side: THREE.DoubleSide }));
    cloth.position.set(0.06, 0.5, 0);
    g.add(cloth);
    g.add(mesh(box(0.24, 0.14, 0.02), paint.hull, 0.2, 1.3));
    return g;
  }
  // The wheelhouse, with round windows.
  const cabinAt = len === 3 ? 0.05 : -0.1;
  const w = 0.5 + (len - 3) * 0.28;
  g.add(mesh(box(w, 0.3, 0.44), '#ffffff', cabinAt, 0.5));
  g.add(mesh(box(w + 0.1, 0.06, 0.54), paint.hull, cabinAt, 0.68));
  for (let i = 0; i < len - 1; i++) {
    const at = cabinAt - w / 2 + (w / (len - 1)) * (i + 0.5);
    for (const side of [-1, 1]) {
      const port = mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 12), '#2c6e9e', at, 0.52, side * 0.225);
      port.rotation.x = Math.PI / 2;
      g.add(port);
    }
  }
  const funnels = len - 2;
  for (let i = 0; i < funnels; i++) {
    const at = cabinAt - w / 2 - 0.24 + (len > 3 ? i * 0.42 + 0.4 : 0);
    const low = len > 3 ? 0.88 : 0.58;
    g.add(mesh(tube(0.12, 0.42, 0.1), paint.hull, at, low));
    g.add(mesh(tube(0.125, 0.1, 0.12), paint.trim, at, low + 0.13));
  }
  // The splash-ball thrower: a fat little pot on the front deck (and the back on big boats).
  const pot = (x: number) => {
    const p = new THREE.Group();
    p.add(mesh(tube(0.15, 0.1), paint.trim, 0, 0));
    const barrel = mesh(tube(0.09, 0.24, 0.13), paint.hull, 0.05, 0.14);
    barrel.rotation.z = -0.6;
    p.add(barrel);
    p.position.set(x, 0.4, 0);
    return p;
  };
  g.add(pot(L / 2 - 0.62));
  if (len > 3) g.add(pot(-L / 2 + 0.35));
  return g;
}

const pictures = new Map<string, THREE.CanvasTexture>();
/** An emoji as a picture, by itself or sitting in a rubber ring. */
export function emojiPicture(emoji: string, ring = false): THREE.CanvasTexture {
  const key = `${emoji}${ring}`;
  const had = pictures.get(key);
  if (had) return had;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d') as CanvasRenderingContext2D;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = `${ring ? 74 : 98}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
  x.fillText(emoji, 64, ring ? 50 : 70);
  if (ring) {
    x.lineWidth = 20;
    for (let i = 0; i < 8; i++) {
      x.strokeStyle = i % 2 ? '#ffffff' : '#ff5a3c';
      x.beginPath();
      x.ellipse(64, 92, 46, 20, 0, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
      x.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  pictures.set(key, t);
  return t;
}
export function emojiSprite(emoji: string, size: number, ring = false): THREE.Sprite {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiPicture(emoji, ring), depthWrite: false }));
  s.scale.setScalar(size);
  return s;
}

/** A hit: a fat red button with a white cross. A miss: a white ring. Told apart by shape, not only colour. */
export function hitMark(): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(tube(0.33, 0.16, 0.3), '#ff3b2f'));
  for (const turn of [Math.PI / 4, -Math.PI / 4]) {
    const bar = mesh(box(0.44, 0.05, 0.12), '#ffffff', 0, 0.1);
    bar.rotation.y = turn;
    g.add(bar);
  }
  return g;
}
export function missMark(): THREE.Group {
  const g = new THREE.Group();
  const ring = mesh(new THREE.TorusGeometry(0.25, 0.055, 8, 22), '#ffffff', 0, 0.05);
  ring.rotation.x = Math.PI / 2;
  g.add(ring, mesh(tube(0.07, 0.06), '#ffffff', 0, 0.05));
  return g;
}

/** Something no boat can hide on. */
export function rock(sea: Sea['id'], n: number): THREE.Group {
  const g = new THREE.Group();
  const turn = n * 1.7;
  if (sea === 'ice') {
    const a = mesh(new THREE.DodecahedronGeometry(0.42), '#e9f8ff', 0, 0.16);
    a.scale.set(1, 0.9, 0.9);
    a.rotation.y = turn;
    const b = mesh(new THREE.ConeGeometry(0.24, 0.6, 5), '#bfe9ff', 0.1, 0.5, -0.06);
    b.rotation.y = turn;
    g.add(a, b);
  } else if (sea === 'coral') {
    const colours = ['#ff7d92', '#ffa94d', '#c77dff'];
    g.add(mesh(tube(0.4, 0.14, 0.34), '#f5dfae', 0, 0.04));
    for (let i = 0; i < 4; i++) {
      const c = mesh(tube(0.06, 0.45 + (i % 3) * 0.13, 0.1), colours[(n + i) % 3], Math.cos(turn + i * 1.6) * 0.17, 0.3, Math.sin(turn + i * 1.6) * 0.17);
      c.rotation.set(Math.sin(turn + i * 1.6) * 0.35, 0, -Math.cos(turn + i * 1.6) * 0.35);
      g.add(c);
    }
  } else {
    const dark = sea === 'deep';
    const a = mesh(new THREE.DodecahedronGeometry(0.38), dark ? '#9a95c8' : '#a08d78', -0.06, 0.12);
    a.rotation.set(turn, turn * 2, 0);
    const b = mesh(new THREE.DodecahedronGeometry(0.22), dark ? '#c0bbe6' : '#bba890', 0.22, 0.08, 0.14);
    b.rotation.set(0, turn, turn);
    g.add(a, b);
  }
  return g;
}

function palmIsland(big: number): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(1.1 * big, 1.5 * big, 0.3, 18), '#ffe2a3', 0, 0.02));
  g.add(mesh(new THREE.CylinderGeometry(0.6 * big, 0.9 * big, 0.2, 14), '#7fce58', 0, 0.22));
  for (const [x, z, lean, h] of [[0, 0, 0.18, 1.7], [0.42, 0.2, -0.25, 1.25]] as const) {
    const palm = new THREE.Group();
    const trunk = mesh(tube(0.1, h, 0.06), '#a5713f', 0, h / 2);
    palm.add(trunk);
    for (let i = 0; i < 6; i++) {
      const leaf = mesh(new THREE.ConeGeometry(0.16, 0.95, 4), i % 2 ? '#2f9e4c' : '#49b95b', Math.cos(i * 1.05) * 0.38, h + 0.02, Math.sin(i * 1.05) * 0.38);
      leaf.rotation.set(0, -i * 1.05, -Math.PI / 2 - 0.35, 'YXZ');
      leaf.scale.z = 0.35;
      palm.add(leaf);
    }
    palm.position.set(x * big, 0.25, z * big);
    palm.rotation.z = lean;
    g.add(palm);
  }
  return g;
}
function lighthouse(): THREE.Group {
  const g = new THREE.Group();
  g.add(mesh(new THREE.DodecahedronGeometry(1), '#9c8f86', 0, -0.2));
  for (let i = 0; i < 4; i++) g.add(mesh(new THREE.CylinderGeometry(0.42 - i * 0.05, 0.47 - i * 0.05, 0.5, 16), i % 2 ? '#e8402f' : '#ffffff', 0, 0.85 + i * 0.5));
  g.add(mesh(tube(0.22, 0.3), '#ffe66b', 0, 2.74), mesh(new THREE.ConeGeometry(0.34, 0.35, 16), '#e8402f', 0, 3.05));
  return g;
}
function iceberg(big: number): THREE.Group {
  const g = new THREE.Group();
  const a = mesh(new THREE.DodecahedronGeometry(1.1 * big), '#eefaff', 0, 0.3);
  a.scale.y = 1.2;
  const b = mesh(new THREE.ConeGeometry(0.7 * big, 1.9 * big, 6), '#c8ecff', 0.5 * big, 0.9 * big, 0.1);
  g.add(a, b);
  return g;
}
/** A friendly tentacle, waving hello. */
function tentacle(big: number): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    g.add(mesh(new THREE.SphereGeometry((0.34 - t * 0.22) * big, 12, 10), i % 2 ? '#a05be0' : '#8b46cf', Math.sin(t * 3.4) * 0.6 * big, t * 2.1 * big, 0));
  }
  return g;
}
function wreck(): THREE.Group {
  const g = makeBoat(4, { hull: '#7b5233', trim: '#a87b4f', deck: '#8f6a45' });
  g.scale.setScalar(1.1);
  g.rotation.set(0.35, 0.6, 0.3);
  return g;
}

/** Things round the edge of a sea, never over a square. `half` is half the board. */
export function scenery(sea: Sea['id'], half: number): THREE.Group {
  const g = new THREE.Group();
  const add = (o: THREE.Object3D, x: number, z: number, turn = 0) => {
    o.position.x = x;
    o.position.z = z;
    o.rotation.y += turn;
    g.add(o);
  };
  const [l, r, back] = [-half - 2.9, half + 2.9, -half - 2.6];
  if (sea === 'bay') {
    add(palmIsland(1.1), l, -half + 0.6);
    add(lighthouse(), r - 0.2, -half + 0.2);
    add(palmIsland(0.9), r + 0.6, half - 1.8, 2);
    add(palmIsland(0.8), l - 1.4, half - 1.4, 4);
  } else if (sea === 'coral') {
    for (const [i, x, z] of [[1, l + 0.8, -half + 1], [2, l + 0.3, 1], [3, r - 0.8, -1.5], [4, r - 0.4, half - 1.5], [5, 1.5, back + 0.9], [6, -2.6, back + 0.8]] as const) {
      const c = rock('coral', i);
      c.scale.setScalar(2.1);
      add(c, x, z);
    }
    add(palmIsland(0.9), r + 0.8, -half - 0.6, 1);
  } else if (sea === 'lagoon') {
    add(palmIsland(1.3), l - 0.2, -half + 0.8);
    add(palmIsland(1.1), r + 0.1, half - 2.4, 3);
    add(wreck(), r, -half + 0.6);
    const chest = emojiSprite('🧰', 1.1);
    chest.position.y = 0.95;
    add(chest, l + 0.5, -half + 1.7);
  } else if (sea === 'ice') {
    add(iceberg(1.2), l, -half + 0.7);
    add(iceberg(0.8), l - 0.3, half - 2, 1);
    add(iceberg(1), r, 0.4, 2);
    add(iceberg(0.7), 2.4, back + 0.2, 3);
    const p = emojiSprite('🐧', 0.9);
    p.position.y = 2.15;
    add(p, l - 0.1, -half + 0.75);
  } else {
    add(tentacle(1.1), l + 0.5, -half + 1);
    add(tentacle(0.9), r - 0.3, -0.4, 2.6);
    add(tentacle(0.8), l + 0.3, half - 1.8, 1);
    add(tentacle(1), r - 0.6, -half - 0.8, 3.4);
    for (const [x, z] of [[l - 0.6, -0.3], [r + 0.4, half - 1.4], [0, back + 0.3]] as const) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 12), new THREE.MeshBasicMaterial({ color: '#ffd86b' }));
      lamp.position.y = 0.5;
      add(lamp, x, z);
      add(mesh(tube(0.3, 0.2), '#e8402f', 0, 0.15), x, z);
    }
  }
  return g;
}

export const WATER: Record<Sea['id'], { deep: string; light: string; far: string; line: string; sun: string; sunPower: number; sky: string }> = {
  bay: { deep: '#1597d4', light: '#4fd0ee', far: '#0c74b4', line: '#ffffff', sun: '#fff4d6', sunPower: 2.4, sky: '#cdefff' },
  coral: { deep: '#12b2b4', light: '#66ecd8', far: '#0a8396', line: '#ffffff', sun: '#fff0dc', sunPower: 2.4, sky: '#d2fff6' },
  lagoon: { deep: '#1d9f86', light: '#8be5a4', far: '#127463', line: '#fff8d8', sun: '#ffdf9e', sunPower: 2.6, sky: '#ffeccb' },
  ice: { deep: '#5fa9d8', light: '#c4ecfb', far: '#3f84b8', line: '#ffffff', sun: '#eef8ff', sunPower: 2.1, sky: '#e6f5ff' },
  deep: { deep: '#33308c', light: '#6657cf', far: '#1f1c5e', line: '#cfc6ff', sun: '#c9bcff', sunPower: 1.9, sky: '#a99bf0' },
};
