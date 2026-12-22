/**
 * The bats: how each looks (its two rubbers' pattern, handle stripe and ball trail) and how many tour stars it needs. The first
 * is yours from the start; each other one is won with a right answer the first time you pick it (the hub's `bat` moment).
 * shared/pingpong/config.ts BATS_TO_WIN and the plan's "Days of new play" count these.
 */
import * as THREE from 'three';
import { makeCanvas } from './textures.js';

const TAU = Math.PI * 2;
const dots = (g, c, n, r) => { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = i * 2.4, d = 14 * Math.sqrt(i) ; g.beginPath(); g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, r, 0, TAU); g.fill(); } };
const stripes = (g, cs, w) => { g.save(); g.translate(128, 128); g.rotate(-0.6); for (let i = -10; i < 10; i++) { g.fillStyle = cs[(i + 20) % cs.length]; g.fillRect(-220, i * w, 440, w + 1); } g.restore(); };
const star = (g, x, y, r, c, points = 5) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < points * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / points, d = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.fill(); };

export const BATS = [
  { id: 'red', name: 'Club Red', stars: 0, base: '#d11926', trail: 0xbae6fd, draw: () => {} },
  { id: 'lemon', name: 'Lemon Zing', stars: 4, base: '#ffd83a', trail: 0xffe66b, draw: (g) => { g.strokeStyle = '#fff6c4'; g.lineWidth = 8; g.beginPath(); g.arc(128, 128, 92, 0, TAU); g.stroke(); for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(i * TAU / 8) * 92, 128 + Math.sin(i * TAU / 8) * 92); g.stroke(); } } },
  { id: 'ladybird', name: 'Ladybird', stars: 8, base: '#e2302a', trail: 0xff6b5a, draw: (g) => { dots(g, '#1b1b22', 34, 11); g.fillStyle = '#1b1b22'; g.fillRect(123, 0, 10, 256); g.fillRect(0, 0, 256, 46); } },
  { id: 'wave', name: 'Big Wave', stars: 12, base: '#0f8fd0', trail: 0x5fd4ff, draw: (g) => { for (let k = 0; k < 6; k++) { g.strokeStyle = k % 2 ? '#bff0ff' : '#0b5f9c'; g.lineWidth = 12; g.beginPath(); for (let x = -10; x <= 266; x += 8) g.lineTo(x, 34 + k * 40 + Math.sin(x / 22 + k) * 11); g.stroke(); } } },
  { id: 'melon', name: 'Watermelon', stars: 17, base: '#ff4d6a', trail: 0xff8fa8, draw: (g) => { g.lineWidth = 26; g.strokeStyle = '#2f9e44'; g.beginPath(); g.arc(128, 128, 112, 0, TAU); g.stroke(); g.lineWidth = 8; g.strokeStyle = '#eaffd8'; g.beginPath(); g.arc(128, 128, 96, 0, TAU); g.stroke(); g.fillStyle = '#23151a'; for (let i = 0; i < 12; i++) { const a = i * TAU / 12, d = i % 2 ? 38 : 68; g.beginPath(); g.ellipse(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 4, 8, a + Math.PI / 2, 0, TAU); g.fill(); } } },
  { id: 'zebra', name: 'Zebra', stars: 22, base: '#ffffff', trail: 0xffffff, draw: (g) => { for (let k = 0; k < 9; k++) { g.strokeStyle = '#15151c'; g.lineWidth = 13; g.beginPath(); for (let x = -10; x <= 266; x += 10) g.lineTo(x, 10 + k * 31 + Math.sin(x / 34 + k * 0.8) * 14); g.stroke(); } } },
  { id: 'koru', name: 'Koru', stars: 27, base: '#0f6b4f', trail: 0x7ef0b8, draw: (g) => { g.strokeStyle = '#c9f7de'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); for (let a = 0; a < 13; a += 0.15) { const d = 8 + a * 6.4; g.lineTo(128 + Math.cos(a) * d, 122 + Math.sin(a) * d); } g.stroke(); g.fillStyle = '#c9f7de'; g.beginPath(); g.arc(134, 124, 13, 0, TAU); g.fill(); } },
  { id: 'disco', name: 'Disco', stars: 33, base: '#2b1a5a', trail: 0xff7be5, draw: (g) => { const c = ['#ff4fd8', '#7dffd6', '#fff27a', '#8f7bff', '#58c4ff']; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = c[(x * 3 + y * 5) % 5]; g.fillRect(x * 32 + 2, y * 32 + 2, 28, 28); } } },
  { id: 'pizza', name: 'Pizza', stars: 39, base: '#ffc94d', trail: 0xffb84d, draw: (g) => { g.strokeStyle = '#c9803a'; g.lineWidth = 24; g.beginPath(); g.arc(128, 128, 112, 0, TAU); g.stroke(); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 26 * Math.sqrt(i); g.fillStyle = '#d8392b'; g.beginPath(); g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 15, 0, TAU); g.fill(); g.fillStyle = '#3f9b46'; g.fillRect(128 + Math.cos(a + 1) * d, 128 + Math.sin(a + 1) * d, 13, 6); } } },
  { id: 'lightning', name: 'Lightning', stars: 45, base: '#28306e', trail: 0xfff27a, draw: (g) => { g.fillStyle = '#ffe83a'; g.beginPath(); [[150, 14], [70, 140], [122, 140], [96, 244], [190, 104], [136, 104]].forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.stroke(); } },
  { id: 'rainbow', name: 'Rainbow', stars: 51, base: '#ffffff', trail: 0xff9adf, draw: (g) => stripes(g, ['#ff4d4d', '#ff9a3d', '#ffe23d', '#4fd35a', '#3fa9ff', '#8f5bff'], 22) },
  { id: 'galaxy', name: 'Golden Galaxy', stars: 57, base: '#160d3a', trail: 0xffd23f, draw: (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 120); r.addColorStop(0, '#ff8af0'); r.addColorStop(0.45, '#5b2fd0'); r.addColorStop(1, '#0e0830'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 60; i++) { g.fillStyle = '#fff'; g.fillRect((i * 97) % 256, (i * 53) % 256, 3, 3); } star(g, 128, 128, 62, '#ffd23f'); } },
];
export const batById = (id) => BATS.find((b) => b.id === id) ?? BATS[0];

/** The bat's rubber as a square picture, for the 3D bat and the rack's cards. */
export function batCanvas(bat) {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = bat.base;
  g.fillRect(0, 0, 256, 256);
  bat.draw(g);
  return c;
}

const BW = 0.077, BH = 0.081;
function bladeShape() {
  const s = new THREE.Shape();
  s.moveTo(0, -BH);
  s.bezierCurveTo(BW * 0.72, -BH, BW, -BH * 0.45, BW, 0.008);
  s.bezierCurveTo(BW, BH * 0.75, BW * 0.52, BH, 0, BH);
  s.bezierCurveTo(-BW * 0.52, BH, -BW, BH * 0.75, -BW, 0.008);
  s.bezierCurveTo(-BW, -BH * 0.45, -BW * 0.72, -BH, 0, -BH);
  return s;
}

/** A 3D bat (Danji Tosaka's: a five-ply blade, two rubbers, a flared handle). `dress(bat)` changes its rubbers. */
export function makeBat(tex, capColour) {
  const group = new THREE.Group();
  const shape = bladeShape();
  const wood = new THREE.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false, curveSegments: 20 });
  wood.translate(0, 0, -0.003);
  const blade = new THREE.Mesh(wood, new THREE.MeshStandardMaterial({ map: tex.edgeTex, roughness: 0.45, metalness: 0.1 }));
  blade.castShadow = true;
  group.add(blade);
  const geo = new THREE.ShapeGeometry(shape, 20);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / (2 * BW) + 0.5, uv.getY(i) / (2 * BH) + 0.5);
  const rubber = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.02 });
  for (const side of [1, -1]) {
    const m = new THREE.Mesh(geo, rubber);
    m.position.z = 0.0038 * side;
    m.rotation.y = side > 0 ? 0 : Math.PI;
    group.add(m);
  }
  const handleGeo = new THREE.CylinderGeometry(0.0135, 0.0185, 0.102, 14);
  handleGeo.scale(1.15, 1, 0.72);
  const handle = new THREE.Mesh(handleGeo, new THREE.MeshStandardMaterial({ map: tex.handleTex, roughness: 0.42, metalness: 0.05 }));
  handle.position.y = -BH - 0.042;
  handle.castShadow = true;
  group.add(handle);
  const capGeo = new THREE.CylinderGeometry(0.0188, 0.0188, 0.005, 14);
  capGeo.scale(1.15, 1, 0.72);
  const cap = new THREE.Mesh(capGeo, new THREE.MeshStandardMaterial({ color: capColour, metalness: 0.6, roughness: 0.3 }));
  cap.position.y = -BH - 0.094;
  group.add(cap);
  group.dress = (bat) => {
    rubber.map?.dispose();
    rubber.map = new THREE.CanvasTexture(batCanvas(bat));
    rubber.map.colorSpace = THREE.SRGBColorSpace;
    rubber.emissive.set(0x000000);
    rubber.needsUpdate = true;
  };
  group.glow = (on) => { rubber.emissive.set(on ? 0xff8a00 : 0x000000); rubber.emissiveIntensity = on ? 0.55 : 0; };
  return group;
}
