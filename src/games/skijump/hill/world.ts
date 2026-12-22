/**
 * The place round a hill: snow, the start ramp, metre lines, the gold line, trees (or towers, or crystals), the crowd and the
 * painted sky. Everything comes from the hill's own numbers, seeded, so a hill always looks like itself. A handful of draw
 * calls, no shadows: it has to run on a school Chromebook.
 */
import * as THREE from 'three';
import type { BuiltHill } from './phys/hills';
import { clamp, createRng, type Rng } from './phys/shared';
import type { Hill } from './tour';

const ART = import.meta.glob<string>(['./art/backdrops/*.webp', '!./art/backdrops/*-800.webp'], { eager: true, query: '?url', import: 'default' });
const PLACE_IDS = ['sheep', 'pine', 'neon', 'monster', 'space'];

interface Look { sky: [top: string, low: string]; fog: number; snow: number; bank: number; sun: number; sunI: number; hemi: number; hemiG: number; hemiI: number; ramp: number; night: boolean }
const LOOKS: Look[] = [
  { sky: ['#4aa6ee', '#cfeaff'], fog: 0xcfeaff, snow: 0xffffff, bank: 0xf2f9ff, sun: 0xfff1d0, sunI: 2.3, hemi: 0xdff1ff, hemiG: 0xb9d5e8, hemiI: 1.5, ramp: 0xd9463e, night: false },
  { sky: ['#ef9a62', '#ffe3bd'], fog: 0xffe2cc, snow: 0xffffff, bank: 0xfff4ee, sun: 0xffe2bd, sunI: 2, hemi: 0xe2eaff, hemiG: 0xb8bfe0, hemiI: 1.9, ramp: 0x9a5a2e, night: false },
  { sky: ['#14104a', '#7a2f9e'], fog: 0x4b2a86, snow: 0xbcc6ff, bank: 0x8f94e8, sun: 0xb8c4ff, sunI: 1.5, hemi: 0x9a8cff, hemiG: 0x40307a, hemiI: 1.7, ramp: 0x21e0ff, night: true },
  { sky: ['#233a5e', '#7fc2a6'], fog: 0x6fae9c, snow: 0xe2f6ee, bank: 0xbfe3d6, sun: 0xd8ffe0, sunI: 1.9, hemi: 0xc0f0dc, hemiG: 0x4a5a78, hemiI: 1.5, ramp: 0x6a4a9a, night: false },
  { sky: ['#070518', '#2a1c66'], fog: 0x211650, snow: 0xc9c4ff, bank: 0x9d8df0, sun: 0xffffff, sunI: 1.9, hemi: 0xa99cff, hemiG: 0x2a1c66, hemiI: 1.5, ramp: 0xffc933, night: true },
];

/** Big hills are drawn with bigger things on them, so the lines and trees still read from high up. */
export const bigness = (line: number): number => clamp(Math.pow(line / 90, 0.42), 0.62, 5);
/** Metres between the lines across the snow. */
export const lineStep = (line: number): number => [5, 10, 20, 50, 100, 200, 500].find((n) => line / n <= 11) ?? 1000;

const FONT = '"Fredoka", system-ui, sans-serif';
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _e = new THREE.Euler();
const place = (mesh: THREE.InstancedMesh, i: number, x: number, y: number, z: number, s: number | [number, number, number], turn = 0, tip = 0) => {
  _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, turn, tip)), typeof s === 'number' ? _s.setScalar(s) : _s.set(...s));
  mesh.setMatrixAt(i, _m);
};

function board(text: string, back: string, ink: string): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 112;
  const c = cv.getContext('2d')!;
  c.fillStyle = back;
  c.beginPath();
  c.roundRect(4, 4, 248, 104, 22);
  c.fill();
  c.fillStyle = ink;
  c.font = `700 ${text.length > 5 ? 58 : 76}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(text, 128, 60, 230);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Speckled, groomed snow: the ground needs something on it to rush past. */
function snowTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#fff';
  c.fillRect(0, 0, 256, 256);
  const rng = createRng(7);
  for (let i = 0; i < 420; i++) {
    const a = 0.03 + rng.next() * 0.07;
    c.fillStyle = `rgba(70,110,170,${a})`;
    c.beginPath();
    c.ellipse(rng.next() * 256, rng.next() * 256, 2 + rng.next() * 13, 1 + rng.next() * 4, 0, 0, 7);
    c.fill();
  }
  for (let y = 0; y < 256; y += 16) { c.fillStyle = 'rgba(70,110,170,0.05)'; c.fillRect(0, y, 256, 5); }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const smooth = (t: number) => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); };

export class World {
  readonly group = new THREE.Group();
  readonly big: number;
  readonly half: number;
  private readonly look: Look;
  private readonly rng: Rng;
  private readonly crowd: { mesh: THREE.InstancedMesh; at: { x: number; y: number; z: number; f: number }[] } | null = null;
  private readonly sky: THREE.Mesh;
  private readonly lineMat: THREE.MeshBasicMaterial;
  private readonly spinners: THREE.Object3D[] = [];
  private bestLine: THREE.Object3D | null = null;
  /** The start hut. The camera behind the skier sits inside it, so it is hidden on the ramp (stage.ts). */
  hut: THREE.Object3D | null = null;
  private cheerUntil = 0;
  private t = 0;

  constructor(readonly built: BuiltHill, hill: Hill, private readonly scene: THREE.Scene) {
    this.look = LOOKS[hill.place];
    this.rng = createRng(hill.line * 17 + hill.place);
    this.big = bigness(hill.line);
    this.half = 5.5 + 3.5 * this.big;
    const { look, big } = this;
    const m = built.poly.marks;

    scene.fog = new THREE.Fog(look.fog, 90 * big, 900 + hill.line * 1.1);
    scene.background = new THREE.Color(look.fog);
    const hemi = new THREE.HemisphereLight(look.hemi, look.hemiG, look.hemiI);
    const sun = new THREE.DirectionalLight(look.sun, look.sunI);
    sun.position.set(-40, 70, 45);
    this.group.add(hemi, sun);
    this.sky = this.makeSky(hill.place);
    this.group.add(this.sky);

    this.group.add(this.ground(), this.ramp());
    this.lineMat = new THREE.MeshBasicMaterial({ color: 0xffb91f });
    const step = lineStep(hill.line);
    for (let d = step; m.tableEdgeS + d < m.outrunFlatS; d += step) if (Math.abs(d - hill.line) > step * 0.3) this.across(d, new THREE.MeshBasicMaterial({ color: look.night ? 0x5a6be0 : 0x7fb2dc }), 0.32, String(d), '#ffffff', '#24507c');
    this.across(hill.line, this.lineMat, 1.15, `${hill.line} m`, '#ffb91f', '#4a2600');
    if (hill.goal[0] === 'metres' && hill.goal[1] > hill.line) this.across(hill.goal[1], new THREE.MeshBasicMaterial({ color: 0xff5fb0 }), 0.7, `★ ${hill.goal[1]}`, '#ff5fb0', '#ffffff');

    this.dressing(hill.place);
    this.crowd = this.people();
    scene.add(this.group);
  }

  // ---------------------------------------------------------------- snow

  private bankAt(x: number, z: number): number {
    const out = Math.abs(z) - this.half;
    if (out <= 0) return 0;
    const { big } = this;
    const lumps = Math.sin(x * 0.045 / big + z * 0.03) * 1.6 + Math.sin(x * 0.11 / big - z * 0.07 / big) * 0.8;
    return smooth(out / (9 * big)) * 1.8 * big + smooth(out / (120 * big)) * 34 * big + lumps * smooth(out / (14 * big)) * big;
  }
  /** The snow's height anywhere (the ramp stands clear of it). */
  groundAt(x: number, z: number): number {
    const { poly, tableEdge } = this.built;
    const maxX = poly.xs[poly.pointCount - 1];
    const cx = clamp(x, 0.001, maxX - 0.001);
    let y = poly.atX(cx).y;
    if (x < tableEdge.x + 1.5) y -= smooth((tableEdge.x + 1.5 - x) / 2.5) * (1.1 + 1.5 * this.big);
    if (x < 0) y -= x * 0.25;
    return y + this.bankAt(x, z);
  }

  private ground(): THREE.Mesh {
    const { built, half, big, look } = this;
    const endX = built.bounds.maxX;
    const xs: number[] = [];
    for (let x = -140 * big; x < built.tableEdge.x - 4; x += 5 * big) xs.push(x);
    for (let x = built.tableEdge.x - 4; x < built.tableEdge.x + 6; x += 0.5) xs.push(x);
    const n = 230;
    for (let i = 1; i <= n; i++) xs.push(built.tableEdge.x + 6 + ((endX - built.tableEdge.x - 6) * i) / n);
    for (let i = 1; i <= 14; i++) xs.push(endX + i * i * 7 * big);
    const side = [half * 0.5, half, half + 3 * big, half + 7 * big, half + 14 * big, half + 26 * big, half + 48 * big, half + 90 * big, half + 170 * big, half + 340 * big];
    const zs = [...side.map((z) => -z).reverse(), 0, ...side];
    const pos = new Float32Array(xs.length * zs.length * 3), uv = new Float32Array(xs.length * zs.length * 2), col = new Float32Array(xs.length * zs.length * 3);
    const track = new THREE.Color(look.snow), bank = new THREE.Color(look.bank), c = new THREE.Color();
    xs.forEach((x, i) => zs.forEach((z, j) => {
      const k = i * zs.length + j;
      pos.set([x, this.groundAt(x, z), z], k * 3);
      uv.set([x / (9 * big), z / (9 * big)], k * 2);
      c.copy(track).lerp(bank, Math.abs(z) > half ? 1 : 0).multiplyScalar(0.965 + 0.035 * Math.sin(x * 0.06 / big + z * 0.2 / big));
      col.set([c.r, c.g, c.b], k * 3);
    }));
    const idx: number[] = [];
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
      const a = i * zs.length + j, b = a + zs.length;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: snowTexture(), vertexColors: true, roughness: 0.92, side: THREE.DoubleSide }));
  }

  /** The start ramp: a snowy track with coloured sides on legs, a start hut on top, and a red-and-white edge to let go at. */
  private ramp(): THREE.Group {
    const g = new THREE.Group();
    const { poly, tableEdge } = this.built;
    const edgeS = poly.marks.tableEdgeS, w = 1.5, n = 90;
    const strip = (z0: number, z1: number, y0: number, y1: number, mat: THREE.Material) => {
      const pos: number[] = [], idx: number[] = [], uv: number[] = [];
      for (let i = 0; i <= n; i++) {
        const p = poly.atS(Math.min(edgeS, (edgeS * i) / n));
        pos.push(p.x, p.y + y0, z0, p.x, p.y + y1, z1);
        uv.push(p.x / 3, 0, p.x / 3, 1);
        if (i) idx.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      g.add(new THREE.Mesh(geo, mat));
    };
    const paint = new THREE.MeshStandardMaterial({ color: this.look.ramp, roughness: 0.6, side: THREE.DoubleSide, ...(this.look.night ? { emissive: this.look.ramp, emissiveIntensity: 0.45 } : {}) });
    const dark = new THREE.MeshStandardMaterial({ color: 0x3a4358, roughness: 0.8, side: THREE.DoubleSide });
    strip(-w, w, -0.03, -0.03, new THREE.MeshStandardMaterial({ map: snowTexture(), color: 0xf4faff, roughness: 0.8, side: THREE.DoubleSide }));
    const grooves = new THREE.MeshBasicMaterial({ color: 0x9fc4e4, side: THREE.DoubleSide });
    for (const z of [-0.16, 0.16]) strip(z - 0.07, z + 0.07, -0.005, -0.005, grooves);
    for (const s of [-1, 1]) { strip(s * w, s * w, 0.45, -0.7, paint); strip(s * (w + 0.12), s * w, 0.45, 0.45, paint); }
    strip(-w, w, -0.7, -0.7, dark);

    const legs: [number, number, number][] = [];
    for (let s = edgeS - 1.5; s > 0; s -= 9) {
      const p = poly.atS(s);
      for (const z of [-w + 0.15, w - 0.15]) legs.push([p.x, p.y - 0.6, z]);
    }
    const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 1, 0.3), dark, legs.length);
    legs.forEach(([x, y, z], i) => { const h = Math.max(0.4, y - this.groundAt(x, z) + 1); place(posts, i, x, y - h / 2, z, [1, h, 1]); });
    g.add(posts);

    // The last few metres: red and white, then the edge itself.
    for (let i = 0; i < 6; i++) {
      const p = poly.atS(edgeS - 0.3 - i * 0.6);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, w * 2), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffffff : 0xff3b30 }));
      bar.position.set(p.x, p.y + 0.012, 0);
      bar.rotation.z = p.angleRad;
      g.add(bar);
    }
    const flagMat = new THREE.MeshBasicMaterial({ color: 0xff3b30, side: THREE.DoubleSide });
    for (const z of [-w - 0.3, w + 0.3]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6), dark);
      pole.position.set(tableEdge.x - 0.2, tableEdge.y + 1.1, z);
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), flagMat);
      flag.position.set(tableEdge.x - 0.65, tableEdge.y + 2.1, z);
      g.add(pole, flag);
    }
    const hut = new THREE.Group(), top = poly.atS(0);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4, 3.2, 5), paint);
    wall.position.set(-3.6, 1.5, 0);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.3, 2), new THREE.MeshBasicMaterial({ color: 0x141b2d }));
    door.position.set(-1.58, 1.1, 0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.3, 1.9, 4), new THREE.MeshStandardMaterial({ color: this.look.snow, roughness: 0.9 }));
    roof.position.set(-3.6, 4, 0);
    roof.rotation.y = Math.PI / 4;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(7, 0.4, 5.6), dark);
    deck.position.set(-3.3, -0.25, 0);
    hut.add(wall, door, roof, deck);
    hut.position.set(top.x, top.y, 0);
    this.hut = hut;
    g.add(hut);
    return g;
  }

  // ---------------------------------------------------------------- lines

  /** A line across the landing hill `d` metres out, with a board on each side. */
  private across(d: number, mat: THREE.Material, thick: number, text: string, back: string, ink: string): THREE.Object3D {
    const { poly } = this.built, { half, big } = this;
    const g = new THREE.Group();
    const p = poly.atS(Math.min(poly.marks.endS - 1, poly.marks.tableEdgeS + d));
    const bar = new THREE.Mesh(new THREE.BoxGeometry(thick * big, 0.12 * big, half * 2), mat);
    bar.position.set(p.x, p.y, 0);
    bar.rotation.z = p.angleRad;
    g.add(bar);
    const face = new THREE.MeshBasicMaterial({ map: board(text, back, ink), transparent: true });
    const size = (thick > 1 ? 1.7 : thick > 0.5 ? 1.35 : 1) * big;
    for (const s of [-1, 1]) {
      const z = s * (half + 1.6 * big);
      const b = new THREE.Mesh(new THREE.PlaneGeometry(3.2 * size, 1.4 * size), face);
      b.position.set(p.x, this.groundAt(p.x, z) + 1.5 * size, z);
      b.rotation.set(0, -Math.PI / 2 + s * 0.45, 0);
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.12 * size, 1.6 * size, 0.12 * size), mat);
      pole.position.set(p.x + 0.1, b.position.y - 1.1 * size, z);
      g.add(b, pole);
    }
    this.group.add(g);
    return g;
  }

  /** The blue line at your longest jump here. */
  showBest(metres: number): void {
    if (this.bestLine) { this.group.remove(this.bestLine); free(this.bestLine); this.bestLine = null; }
    if (metres > 1) this.bestLine = this.across(metres, new THREE.MeshBasicMaterial({ color: 0x1f9bff }), 0.6, 'BEST', '#1f7bff', '#ffffff');
  }

  // ---------------------------------------------------------------- things beside the hill

  /** Spots beside the run: thick near the snow, thinner further out. */
  private spots(n: number, near = 3, far = 95): { x: number; y: number; z: number; r: number; k: number }[] {
    const { built, rng, half, big } = this;
    const from = -70 * big, to = built.bounds.maxX + 60 * big;
    return Array.from({ length: n }, () => {
      const x = from + rng.next() * (to - from), side = rng.next() < 0.5 ? -1 : 1;
      const overRamp = x < built.tableEdge.x + 8;
      const z = side * ((overRamp ? 5 : half) + (near + rng.next() * rng.next() * far) * big);
      return { x, z, y: this.groundAt(x, z), r: rng.next(), k: rng.next() };
    });
  }

  private many(geo: THREE.BufferGeometry, mat: THREE.Material, list: { x: number; y: number; z: number; s: number | [number, number, number]; turn?: number; tip?: number; colour?: number }[]): THREE.InstancedMesh {
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    const c = new THREE.Color();
    list.forEach((o, i) => { place(mesh, i, o.x, o.y, o.z, o.s, o.turn, o.tip); if (o.colour !== undefined) mesh.setColorAt(i, c.set(o.colour)); });
    mesh.frustumCulled = false;
    this.group.add(mesh);
    return mesh;
  }

  private trees(n: number, green: number[], cap: number): void {
    const { big } = this, spots = this.spots(n);
    const leaf = new THREE.MeshStandardMaterial({ roughness: 0.95, flatShading: true }), snow = new THREE.MeshStandardMaterial({ color: cap, roughness: 0.95, flatShading: true });
    const size = (o: { r: number }) => (1 + o.r * 1.1) * big;
    const tier = (r: number, h: number, y: number) => new THREE.ConeGeometry(r, h, 7).translate(0, y, 0);
    const all = (geo: THREE.BufferGeometry, mat: THREE.Material, tint: boolean) => this.many(geo, mat, spots.map((o) => ({ ...o, s: size(o), turn: o.k * 6, ...(tint ? { colour: green[Math.floor(o.k * green.length)] } : {}) })));
    all(new THREE.CylinderGeometry(0.22, 0.3, 1, 5).translate(0, 0.4, 0), new THREE.MeshStandardMaterial({ color: 0x6b4a33, roughness: 1 }), false);
    all(tier(1.6, 2.4, 1.9), leaf, true);
    all(tier(1.25, 2, 3.1), leaf, true);
    all(tier(0.92, 1.5, 4.25), snow, false);
  }

  private dressing(where: number): void {
    const { rng, big, built } = this;
    const dense = clamp(260 + built.def.kM * 0.6, 260, 900);
    if (where === 0) {
      this.trees(dense * 0.45, [0x3f9a55, 0x57b368, 0x2f8450], 0xffffff);
      // Sheep watching from the paddocks.
      const flock = this.spots(70, 2, 40).filter((o) => o.x > built.tableEdge.x);
      const wool = new THREE.MeshStandardMaterial({ color: 0xfff8ea, roughness: 1, flatShading: true }), dark = new THREE.MeshStandardMaterial({ color: 0x33303a, roughness: 0.9 });
      const turned = (o: { z: number; k: number }) => (o.z > 0 ? Math.PI / 2 : -Math.PI / 2) + (o.k - 0.5) * 1.6;
      this.many(new THREE.IcosahedronGeometry(0.62, 1).scale(1.35, 1, 1).translate(0, 0.95, 0), wool, flock.map((o) => ({ ...o, s: big, turn: turned(o) })));
      this.many(new THREE.SphereGeometry(0.3, 8, 6).scale(1.25, 1, 1).translate(0.95, 1.2, 0), dark, flock.map((o) => ({ ...o, s: big, turn: turned(o) })));
      this.many(new THREE.BoxGeometry(0.9, 0.6, 0.55).translate(0, 0.3, 0), dark, flock.map((o) => ({ ...o, s: big, turn: turned(o) })));
      const bales = this.spots(26, 3, 30);
      this.many(new THREE.CylinderGeometry(1, 1, 1.3, 14).rotateX(Math.PI / 2).translate(0, 0.9, 0), new THREE.MeshStandardMaterial({ color: 0xe9c46a, roughness: 1 }), bales.map((o) => ({ ...o, s: big, turn: o.k * 3 })));
      this.fence();
    } else if (where === 1) {
      this.trees(dense * 1.25, [0x1f6b4a, 0x2b7f57, 0x18583f], 0xfff4e8);
      const men = this.spots(34, 1.5, 14).filter((o) => o.x > built.tableEdge.x);
      const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
      this.many(new THREE.SphereGeometry(0.85, 12, 9).translate(0, 0.7, 0), white, men.map((o) => ({ ...o, s: big })));
      this.many(new THREE.SphereGeometry(0.55, 12, 9).translate(0, 1.85, 0), white, men.map((o) => ({ ...o, s: big })));
      this.many(new THREE.ConeGeometry(0.12, 0.6, 7).rotateZ(-Math.PI / 2).translate(0.75, 1.9, 0), new THREE.MeshBasicMaterial({ color: 0xff8a1f }), men.map((o) => ({ ...o, s: big, turn: o.z > 0 ? Math.PI / 2 : -Math.PI / 2 })));
      this.many(new THREE.CylinderGeometry(0.42, 0.5, 0.55, 10).translate(0, 2.5, 0), new THREE.MeshStandardMaterial({ color: 0x9a2f3a }), men.map((o) => ({ ...o, s: big })));
      this.fence();
    } else if (where === 2) {
      const towers = this.spots(dense * 0.42, 6, 120);
      const tex = windows(rng);
      const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.9, roughness: 0.6 });
      const tint = [0x8fa0ff, 0xff9ae6, 0x8ff0ff, 0xc09aff];
      this.many(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.42, 0), mat, towers.map((o) => ({ ...o, s: [(5 + o.k * 5) * big, (12 + o.r * o.r * 46) * big, (5 + o.r * 5) * big] as [number, number, number], colour: tint[Math.floor(o.k * 4)] })));
      this.arches([0xff3fd0, 0x21e0ff, 0xffe14a, 0x7dff6a]);
    } else if (where === 3) {
      const twisted = this.spots(dense * 0.7);
      const bark = new THREE.MeshStandardMaterial({ color: 0x5b3f86, roughness: 1, flatShading: true }), leaf = new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true });
      this.many(new THREE.CylinderGeometry(0.12, 0.42, 4.6, 5).translate(0, 2, 0), bark, twisted.map((o) => ({ ...o, s: (0.9 + o.r) * big, turn: o.k * 6, tip: (o.k - 0.5) * 0.5 })));
      this.many(new THREE.IcosahedronGeometry(1.25, 0).translate(0, 4.4, 0), leaf, twisted.map((o) => ({ ...o, s: (0.9 + o.r) * big, turn: o.k * 6, tip: (o.k - 0.5) * 0.5, colour: [0x3ccf8e, 0xb14ae0, 0x2aa39a][Math.floor(o.r * 3)] })));
      this.monsters();
    } else {
      const gems = this.spots(dense * 0.75, 2, 100);
      this.many(new THREE.OctahedronGeometry(1, 0).scale(0.7, 2.1, 0.7).translate(0, 1.2, 0), new THREE.MeshStandardMaterial({ roughness: 0.15, metalness: 0.2, flatShading: true, emissive: 0x3a2a99, emissiveIntensity: 0.6 }), gems.map((o) => ({ ...o, s: (0.7 + o.r * 1.8) * big, turn: o.k * 6, tip: (o.k - 0.5) * 0.7, colour: [0x59e0ff, 0xff7de0, 0xffe27a, 0x9d7bff][Math.floor(o.r * 4)] })));
      this.arches([0x59e0ff, 0xffc933]);
      this.planets();
    }
  }

  private fence(): void {
    const { poly } = this.built, { half, big } = this, list: { x: number; y: number; z: number; s: number }[] = [];
    const from = poly.marks.tableEdgeS + 8, n = Math.min(160, Math.floor((poly.marks.endS - from) / (2.6 * big)));
    for (let i = 0; i < n; i++) {
      const x = poly.atS(from + ((poly.marks.endS - from - 1) * i) / n).x;
      for (const s of [-1, 1]) list.push({ x, z: s * (half + 0.4), y: this.groundAt(x, s * (half + 0.4)), s: big });
    }
    this.many(new THREE.BoxGeometry(0.16, 1, 0.16).translate(0, 0.4, 0), new THREE.MeshStandardMaterial({ color: 0xa9713f, roughness: 1 }), list);
  }

  /** Glowing hoops high over the run, to fly through. */
  private arches(colours: number[]): void {
    const { poly } = this.built, { half, big } = this;
    for (let i = 0; i < 6; i++) {
      const p = poly.atS(poly.marks.tableEdgeS + (poly.marks.hsPointS - poly.marks.tableEdgeS) * (0.12 + i * 0.17));
      const hoop = new THREE.Mesh(new THREE.TorusGeometry((half + 1.5 * big) * 1.15, 0.28 * big, 8, 40, Math.PI), new THREE.MeshBasicMaterial({ color: colours[i % colours.length] }));
      hoop.position.set(p.x, p.y, 0);
      hoop.scale.y = Math.max(1, (5 + this.built.def.kM * 0.14) / half);
      hoop.rotation.y = Math.PI / 2;
      this.group.add(hoop);
    }
  }

  /** Friendly giants peeping over the trees. */
  private monsters(): void {
    const { poly } = this.built, { half, big } = this;
    const furs = [0x9adcf0, 0x8ee06a, 0xff8a5c, 0xc58bff, 0xffd257];
    for (let i = 0; i < 10; i++) {
      const p = poly.atS(poly.marks.tableEdgeS + (poly.marks.endS - poly.marks.tableEdgeS) * (0.1 + i * 0.088));
      const side = i % 2 ? 1 : -1, z = side * (half + 17 * big), g = new THREE.Group();
      const fur = new THREE.MeshStandardMaterial({ color: furs[i % 5], roughness: 1, flatShading: true });
      const body = new THREE.Mesh(new THREE.SphereGeometry(6, 14, 10), fur);
      body.scale.y = 1.35;
      g.add(body);
      for (const s of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.4, 7), new THREE.MeshStandardMaterial({ color: 0xfff2cf }));
        horn.position.set(0, 8.2, s * 2.9);
        horn.rotation.x = s * 0.45;
        g.add(horn);
      }
      const eyes = i % 3 ? [-1.7, 1.7] : [0];
      for (const e of eyes) {
        const r = eyes.length > 1 ? 1.35 : 2.1;
        const white = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        white.position.set(-4.7, 4, e);
        const dot = new THREE.Mesh(new THREE.SphereGeometry(r * 0.5, 10, 8), new THREE.MeshBasicMaterial({ color: 0x16162a }));
        dot.position.set(-4.7 - r * 0.72, 4.2, e - side * r * 0.3);
        g.add(white, dot);
      }
      const mouth = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.3, 6, 16, Math.PI), new THREE.MeshBasicMaterial({ color: 0x3a1230 }));
      mouth.position.set(-5.7, 1.5, 0);
      mouth.rotation.set(0, Math.PI / 2, Math.PI);
      g.add(mouth);
      g.scale.setScalar(big);
      g.position.set(p.x, this.groundAt(p.x, z) + 3.5 * big, z);
      g.rotation.y = side * 0.55;
      g.userData = { bob: i * 1.3, y: g.position.y };
      this.spinners.push(g);
      this.group.add(g);
    }
  }

  private planets(): void {
    const { built, big, rng } = this, span = built.bounds.maxX;
    const colours = [0xff9a5c, 0x6fd3ff, 0xd98bff, 0xffe08a, 0x7df0b2];
    for (let i = 0; i < 9; i++) {
      const x = span * (0.1 + i * 0.11), side = i % 2 ? 1 : -1, r = (9 + rng.next() * 15) * big, g = new THREE.Group();
      g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 22, 16), new THREE.MeshStandardMaterial({ color: colours[i % 5], roughness: 0.8, fog: false })));
      if (i % 2) {
        const ring = new THREE.Mesh(new THREE.RingGeometry(r * 1.35, r * 1.9, 40), new THREE.MeshBasicMaterial({ color: 0xffe9c0, side: THREE.DoubleSide, transparent: true, opacity: 0.75, fog: false }));
        ring.rotation.x = 1.2;
        g.add(ring);
      }
      g.position.set(x, this.groundAt(Math.min(x, span), 0) + (45 + rng.next() * 60) * big, side * (80 + rng.next() * 90) * big);
      g.userData = { spin: 0.1 };
      this.spinners.push(g);
      this.group.add(g);
    }
  }

  /** The crowd along the run-out, in rows up the banks. */
  private people() {
    const { built, rng, half, big } = this, poly = built.poly;
    const at: { x: number; y: number; z: number; f: number }[] = [];
    const from = poly.marks.tableEdgeS + built.def.kM * 0.75, to = poly.marks.endS - 2, spread = to - from;
    for (let i = 0; i < 620; i++) {
      const x = poly.atS(from + rng.next() * spread).x, side = rng.next() < 0.5 ? -1 : 1, row = Math.floor(rng.next() * 5);
      const z = side * (half + (3.6 + row * 1.25 + rng.next() * 0.4) * big);
      at.push({ x, z, y: this.groundAt(x, z), f: rng.next() * 6 });
    }
    const mesh = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.3, 0.75, 3, 8).translate(0, 0.65, 0), new THREE.MeshStandardMaterial({ roughness: 0.9 }), at.length);
    const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.25, 8, 6).translate(0, 1.55, 0), new THREE.MeshStandardMaterial({ roughness: 0.9 }), at.length);
    const coats = [0xff5a5f, 0x2f8ff0, 0xffd23f, 0x3ddc84, 0xb24bf3, 0xff9226, 0xffffff], skins = [0xf6cfa8, 0xc98f62, 0x8a5a3a, 0xe8b58a], c = new THREE.Color();
    at.forEach((o, i) => { place(mesh, i, o.x, o.y, o.z, big); place(heads, i, o.x, o.y, o.z, big); mesh.setColorAt(i, c.set(coats[i % 7])); heads.setColorAt(i, c.set(skins[(i * 3) % 4])); });
    mesh.frustumCulled = heads.frustumCulled = false;
    mesh.add(heads);
    this.group.add(mesh);
    return { mesh, at };
  }

  // ---------------------------------------------------------------- sky

  private makeSky(where: number): THREE.Mesh {
    const [top, low] = this.look.sky;
    const cv = document.createElement('canvas');
    cv.width = 8;
    cv.height = 256;
    const c = cv.getContext('2d')!, g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, top);
    g.addColorStop(0.62, low);
    g.addColorStop(1, low);
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 256);
    const map = new THREE.CanvasTexture(cv);
    map.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.MeshBasicMaterial({ map, side: THREE.BackSide, fog: false, depthWrite: false }));
    sky.renderOrder = -2;
    sky.frustumCulled = false;
    // The painted view all the way round (four times, turned over each time so the joins match), low on the sky.
    const url = ART[`./art/backdrops/${PLACE_IDS[where]}.webp`];
    if (url) {
      const fade = new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true, fog: false, depthWrite: false, opacity: 0 });
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.97, 1, 48, 1, true), fade);
      wall.position.y = 0.17;
      wall.renderOrder = -1;
      wall.frustumCulled = false;
      sky.add(wall);
      new THREE.TextureLoader().load(url, (t) => {
        t.wrapS = THREE.MirroredRepeatWrapping;
        t.repeat.x = 4;
        t.offset.x = 0.5;
        t.colorSpace = THREE.SRGBColorSpace;
        fade.map = t;
        fade.alphaMap = fadeEdges();
        fade.opacity = 1;
        fade.needsUpdate = true;
      });
    }
    return sky;
  }

  /** People jump up and down for a few seconds. */
  cheer(seconds: number): void { this.cheerUntil = this.t + seconds; }

  update(dt: number, camera: THREE.PerspectiveCamera): void {
    this.t += dt;
    this.sky.position.copy(camera.position);
    this.sky.scale.setScalar(camera.far * 0.92);
    this.lineMat.color.setHSL(0.115, 1, 0.55 + Math.sin(this.t * 4) * 0.08);
    for (const o of this.spinners) {
      if (o.userData.spin) o.rotation.y += dt * o.userData.spin;
      else o.position.y = o.userData.y + Math.sin(this.t * 1.4 + o.userData.bob) * 0.8 * this.big;
    }
    const party = this.t < this.cheerUntil;
    if (this.crowd && (party || this.wasParty)) {
      const { mesh, at } = this.crowd, heads = mesh.children[0] as THREE.InstancedMesh;
      at.forEach((o, i) => { const y = o.y + (party ? Math.abs(Math.sin(this.t * 7 + o.f)) * 0.55 * this.big : 0); place(mesh, i, o.x, y, o.z, this.big); heads.setMatrixAt(i, _m); });
      mesh.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true;
      this.wasParty = party;
    }
  }
  private wasParty = false;

  dispose(): void {
    this.scene.remove(this.group);
    free(this.group);
  }
}

/** Lit windows, for Neon City. */
function windows(rng: Rng): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 256;
  const c = cv.getContext('2d')!;
  c.fillStyle = '#1b1450';
  c.fillRect(0, 0, 64, 256);
  for (let y = 6; y < 250; y += 12) for (let x = 5; x < 60; x += 11) {
    c.fillStyle = rng.next() < 0.55 ? ['#ffe9a0', '#9ff0ff', '#ffb0f0'][Math.floor(rng.next() * 3)] : '#2a2070';
    c.fillRect(x, y, 7, 7);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Clear at the top and bottom, so the painting melts into the sky above and the snow below. */
function fadeEdges(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = 4;
  cv.height = 128;
  const c = cv.getContext('2d')!, g = c.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#000');
  g.addColorStop(0.3, '#fff');
  g.addColorStop(0.68, '#fff');
  g.addColorStop(0.8, '#000');
  c.fillStyle = g;
  c.fillRect(0, 0, 4, 128);
  return new THREE.CanvasTexture(cv);
}

export function free(o: THREE.Object3D): void {
  o.traverse((x) => {
    const mesh = x as Partial<THREE.InstancedMesh>;
    mesh.geometry?.dispose();
    const mats = mesh.material ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : [];
    for (const m of mats as THREE.MeshStandardMaterial[]) { m.map?.dispose(); m.alphaMap?.dispose(); m.emissiveMap?.dispose(); m.dispose(); }
    if (x instanceof THREE.InstancedMesh) x.dispose();
  });
}
