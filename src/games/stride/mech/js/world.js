/** Builds one of the five places for the stage: the painted ground, water, ice or lava, the sky, and everything standing about. */
import * as THREE from 'three';
import { ball, cyl, join } from './kit.js';
import { GN, SEG, WATER_Y, WORLD, dice, noise, smooth } from './land.js';
import { DISH, RADAR, THINGS, house, wall } from './scenery.js';

/** a and b: the two ground colours; rock on slopes; edge by the water; road; pad: the flat old base. */
const GROUND = {
  valley: { a: '#6aa83f', b: '#96c556', rock: '#8d8474', edge: '#d9c78c', road: '#bda67c', pad: '#a5a58e', tuft: '#4f9434' },
  canyon: { a: '#e29a5a', b: '#d27a44', rock: '#c26a40', edge: '#f0c890', road: '#f0c08a', pad: '#d8a878', tuft: '#a8b050', band: '#ecb070' },
  snow: { a: '#f2f8ff', b: '#d6e6f6', rock: '#8296b0', edge: '#c4e4f4', road: '#bccbdc', pad: '#c4d0de', tuft: '#ffffff' },
  city: { a: '#8bab58', b: '#a8bc6c', rock: '#8a857a', edge: '#c8ba90', road: '#5f636b', pad: '#94979a', tuft: '#5f9a3c' },
  ember: { a: '#94786f', b: '#7a6463', rock: '#66555c', edge: '#d8662e', road: '#b8967c', pad: '#8f7f80', tuft: '#b04c2c' },
};
/** top and low of the sky, mist, sun [colour, strength, from], sky light, ground light, their strength. */
const SKIES = {
  valley: { top: '#3f94e8', low: '#cdeeff', mist: '#bfe4f7', sun: ['#fff0cc', 2.8, [0.5, 0.75, 0.4]], sky: '#d8efff', gnd: '#93a86a', hi: 1.5, cloud: '#ffffff' },
  canyon: { top: '#3a9ad8', low: '#ffe6bc', mist: '#f4d3a4', sun: ['#ffe9bc', 2.9, [-0.5, 0.7, 0.45]], sky: '#ffeccf', gnd: '#c08050', hi: 1.3, cloud: '#fff6e4' },
  snow: { top: '#5a9ee0', low: '#eef8ff', mist: '#dcecf8', sun: ['#fff6e6', 2, [0.55, 0.6, -0.4]], sky: '#d0e4ff', gnd: '#a0b4cc', hi: 1.25, cloud: '#ffffff' },
  city: { top: '#5aa0c8', low: '#e6f0d0', mist: '#cddfc4', sun: ['#fff0c4', 2.6, [0.6, 0.65, 0.3]], sky: '#e4f2e4', gnd: '#8a9468', hi: 1.45, cloud: '#fffdf0' },
  ember: { top: '#3a2440', low: '#f08a4a', mist: '#96554a', sun: ['#ffc490', 2.5, [-0.45, 0.6, -0.5]], sky: '#d8a0a0', gnd: '#b05a3c', hi: 2, cloud: '#6a4048' },
};
const DUSK = { top: '#5a4aa0', low: '#ffbe8a', mist: '#eeb094', sun: ['#ffcb94', 2.6, [-0.75, 0.42, 0.35]], sky: '#ffd8dc', hi: 1.45, cloud: '#ffd2c8' };
export const skyOf = (place, dusk) => ({ ...SKIES[place.id], ...(dusk && place.id !== 'ember' ? DUSK : {}) });

const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
const texture = (c, rx = 1, ry = rx) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; return t; };
/** Blobs that wrap round the edges, so a tile has no seams. */
function blobs(g, n, size, r, colours, alpha) { for (let i = 0; i < n; i++) { const x = r() * size, y = r() * size, k = 3 + r() * r() * 26; g.fillStyle = colours[Math.floor(r() * colours.length)]; g.globalAlpha = alpha * (0.4 + r() * 0.6); for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) { g.beginPath(); g.ellipse(x + ox, y + oy, k, k * 0.7, i, 0, 7); g.fill(); } } g.globalAlpha = 1; }

let grit = null;
const gritMap = () => (grit ??= texture(canvas(256, 256, (g) => { const r = dice(4); g.fillStyle = '#e9e9e9'; g.fillRect(0, 0, 256, 256); blobs(g, 130, 256, r, ['#ffffff', '#c9c9c9', '#dadada'], 0.5); g.globalAlpha = 0.5; for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? '#b0b0b0' : '#fff'; g.fillRect(r() * 256, r() * 256, 2, 2); } }), WORLD / 22));

export function skyTexture(s) {
  return texture(canvas(1024, 512, (g, w, h) => {
    const a = g.createLinearGradient(0, 0, 0, h * 0.54), r = dice(12);
    a.addColorStop(0, s.top); a.addColorStop(0.55, s.top); a.addColorStop(1, s.low); g.fillStyle = a; g.fillRect(0, 0, w, h);
    g.fillStyle = s.mist; g.fillRect(0, h * 0.52, w, h);
    for (let i = 0; i < 15; i++) { // Puffy clouds, flat underneath.
      const x = r() * w, y = h * (0.2 + r() * 0.23), k = 14 + r() * 26;
      g.fillStyle = s.cloud;
      for (let j = 0; j < 9; j++) { const u = (j / 8 - 0.5) * 2, rad = k * (1 - u * u * 0.75) * (0.5 + r() * 0.35); for (const ox of [-w, 0, w]) { g.globalAlpha = 0.5; g.beginPath(); g.ellipse(x + ox + u * k * 2.4, y - rad * 0.35, rad * 1.2, rad * 0.62, 0, 0, 7); g.fill(); } }
    }
    g.globalAlpha = 1;
  }));
}

function groundMesh(land) {
  const { place } = land, C = Object.fromEntries(Object.entries(GROUND[place.id]).map(([k, v]) => [k, new THREE.Color(v)])), g = new THREE.PlaneGeometry(WORLD, WORLD, SEG, SEG).rotateX(-Math.PI / 2), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) p.setY(j * GN + i, land.grid[j * GN + i]);
  g.computeVertexNormals();
  const n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), road = land.toRoad(x, z), v = noise(x / 23 + 9, z / 23);
    c.copy(C.a).lerp(C.b, smooth(v * 1.6 - 0.3));
    if (C.band) c.lerp(C.band, 0.55 * smooth(Math.sin(y * 0.9) * 0.8));
    c.lerp(C.rock, smooth((0.9 - n.getY(i)) / 0.16));
    if (place.id === 'valley' && y > 40) c.lerp(new THREE.Color('#ffffff'), smooth((y - 40) / 14));
    if (y < 1.6 && (place.river || place.lake || y < 0.4)) c.lerp(C.edge, smooth((1.8 - y) / 1.6));
    for (const q of land.pads) { const d = Math.hypot(x - q.x, z - q.z); if (q.r > 25 && d < q.r) c.lerp(C.pad, (q.r > 100 ? 0.45 : 0.75) * smooth((q.r - d) / 10)); }
    if (road < 11) c.lerp(C.road, smooth((10.5 - road) / 4));
    c.multiplyScalar(0.9 + 0.2 * noise(x / 6, z / 6 + 40));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, map: gritMap() }));
  m.receiveShadow = true;
  return m;
}
function waterMesh(place) {
  const g = new THREE.PlaneGeometry(WORLD, WORLD).rotateX(-Math.PI / 2).translate(0, WATER_Y - 0.35, 0), r = dice(8);
  if (place.hot) return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: texture(canvas(256, 256, (c) => { c.fillStyle = '#ff7a1c'; c.fillRect(0, 0, 256, 256); blobs(c, 46, 256, r, ['#ffd23a', '#ffb02a'], 0.7); blobs(c, 26, 256, r, ['#a02c12', '#c8401a'], 0.6); }), 16) }));
  if (place.ice) return new THREE.Mesh(g, new THREE.MeshPhongMaterial({ shininess: 90, specular: 0x9ab8d0, map: texture(canvas(256, 256, (c) => { c.fillStyle = '#a8d8f0'; c.fillRect(0, 0, 256, 256); blobs(c, 40, 256, r, ['#c8ecfc', '#94cbe8'], 0.5); c.strokeStyle = '#f4fdff'; c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { let x = r() * 256, y = r() * 256; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 5; j++) c.lineTo((x += (r() - 0.5) * 70), (y += (r() - 0.5) * 70)); c.stroke(); } }), 12) }));
  return new THREE.Mesh(g, new THREE.MeshPhongMaterial({ transparent: true, opacity: 0.82, shininess: 120, specular: 0x88a8b8, map: texture(canvas(256, 256, (c) => { c.fillStyle = '#3f9fd0'; c.fillRect(0, 0, 256, 256); blobs(c, 40, 256, r, ['#58b8e0', '#348cc0'], 0.5); c.strokeStyle = '#ffffff80'; c.lineCap = 'round'; c.lineWidth = 3; for (let i = 0; i < 16; i++) { const x = r() * 220, y = r() * 256; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 12, y - 6, x + 26, y); c.stroke(); } }), 20) }));
}

const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), at = new THREE.Vector3(), size = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
export const PAL = new THREE.MeshLambertMaterial({ vertexColors: true }), SHINE = new THREE.MeshBasicMaterial({ vertexColors: true });
/** Things a camera may be inside (trees, rocks): the nearest part of them is left out, so they never hide the mech. */
const THIN = new THREE.MeshLambertMaterial({ vertexColors: true });
THIN.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  float near = length(vViewPosition);\n  if (near < 13.0 || (near < 21.0 && mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.0) < 1.0)) discard;'); };
const many = (list, places, shadow, group) => { for (const part of join(list).parts) { const m = new THREE.InstancedMesh(part.geometry, part.mat === 'Glow' ? SHINE : THIN, places.length); places.forEach(([x, y, z, sx, sy, sz, turn], i) => m.setMatrixAt(i, m4.compose(at.set(x, y, z), q4.setFromAxisAngle(UP, turn), size.set(sx, sy, sz)))); m.frustumCulled = false; m.castShadow = shadow && part.mat !== 'Glow'; m.receiveShadow = part.mat !== 'Glow'; group.add(m); } };
const solid = (list, group, shadow = true) => { for (const part of join(list).parts) { const m = new THREE.Mesh(part.geometry, part.mat === 'Glow' ? SHINE : PAL); m.castShadow = shadow && part.mat !== 'Glow'; m.receiveShadow = part.mat !== 'Glow'; group.add(m); } return group; };

const made = new Map();
/** { group, water, dishes } for a land, built once. */
export function worldOf(land) {
  if (made.has(land.n)) return made.get(land.n);
  const { place } = land, group = new THREE.Group(), r = dice(place.seed + 3), by = {}, built = [], dishes = [];
  const water = waterMesh(place); water.receiveShadow = !place.hot;
  group.add(groundMesh(land), water);
  for (const t of land.things) {
    if (t.kind === 'house' || t.kind === 'wall') { for (const p of t.kind === 'house' ? house(t.w, t.d, t.h, t.look, place, r) : wall(t.w, t.d, t.h, place)) built.push({ ...p, g: p.g.translate(t.x, t.y, t.z) }); continue; }
    if (t.kind === 'radar') { const tower = solid(RADAR, new THREE.Group()), dish = solid(DISH, new THREE.Group()), arm = new THREE.Group(); tower.position.set(t.x, t.y, t.z); arm.position.y = 28; dish.position.y = 5; dish.rotation.x = 0.9; arm.add(dish); tower.add(arm); group.add(tower); dishes.push(arm); continue; }
    const s = t.s ?? 1;
    (by[t.kind] ??= []).push(t.kind === 'column' ? [t.x, t.y - 0.5, t.z, 1, t.h, 1, t.x] : t.kind === 'pillar' ? [t.x, t.y - 3, t.z, s, t.h + 3, s, t.turn] : [t.x, t.y - 0.2, t.z, s, s, s, t.turn]);
  }
  if (built.length) solid(built, group);
  for (const [kind, places] of Object.entries(by)) many(THINGS[kind](place), places, true, group);
  // Tufts of grass, twigs or snow: they show how fast the mech is going.
  const tufts = [];
  for (let i = 0; i < 1500 && tufts.length < 800; i++) { const x = (r() - 0.5) * (WORLD - 70), z = (r() - 0.5) * (WORLD - 70), y = land.ground(x, z), k = 0.7 + r() * 0.9; if (y > 0.8 && y < 30 && land.toRoad(x, z) > 9) tufts.push([x, y - 0.1, z, k, k, k, r() * 6]); }
  const T = GROUND[place.id].tuft;
  many(place.id === 'snow' ? [ball(T, 0, 0, 0, 0.8, [1.3, 0.4, 1], 0)] : [cyl(T, 0, 0, 0, 0.22, 0.02, 1.2, 3), cyl(T, 0.3, 0, 0.1, 0.2, 0.02, 0.9, 3, [0, 0, -0.4]), cyl(T, -0.3, 0, -0.1, 0.2, 0.02, 0.8, 3, [0.3, 0, 0.4])], tufts, false, group);
  const out = { group, water, dishes };
  made.set(land.n, out);
  return out;
}
