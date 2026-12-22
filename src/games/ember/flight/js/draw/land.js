/** The five lands: ground made in strips that move ahead of you, water, trees, houses, sky and far mountains. */
import * as THREE from 'three';
import { HALF, riverX, seeded } from '../world.js';
import { SOLID, ball, cone, light, model, part, tube } from './build.js';
import { houseGeo, rockGeo, treeGeo } from './models.js';

export const LOOKS = [
  { top: 0x3b2a78, mid: 0xc4527a, low: 0xffa45c, fog: 0xe88a62, sun: 0xffe0a0, sunAt: [140, 95], hemi: [0xffd0b0, 0x7a4a5a, 1.5], dir: [0xffd9a0, 2.1], floor: [0x6f8a48, 0x86994c], wall: [0x9a4d32, 0xc96d40, 0xe08a52, 0x7f3a2a], water: 0x2fa6bd, glint: 0xc9fbff, trees: 5, houses: 2 },
  { top: 0x2f8fe0, mid: 0x86cdf5, low: 0xe6f8ff, fog: 0xc4e8f2, sun: 0xfffbe0, sunAt: [-170, 200], hemi: [0xe6f6ff, 0x5a7a48, 1.7], dir: [0xfff2cc, 2.0], floor: [0x5fae52, 0x76c05c], wall: [0x3f8a4e, 0x57a357, 0x7f8f78, 0x96a58c], water: 0x2f9fd8, glint: 0xe0fbff, trees: 13, houses: 1 },
  { top: 0x5a86cf, mid: 0xa9c9ee, low: 0xf3e6f5, fog: 0xd9e6f5, sun: 0xffffff, sunAt: [150, 150], hemi: [0xf0f6ff, 0x8aa4c4, 1.7], dir: [0xfff0e6, 1.7], floor: [0xf1f7ff, 0xe1ecfa], wall: [0xffffff, 0xd8e8f8, 0x8fb4d4, 0x7599bd], water: 0x6fd0e0, glint: 0xffffff, trees: 6, houses: 1 },
  { top: 0x1f3352, mid: 0x4f7690, low: 0xd8c48a, fog: 0x7f9aa6, sun: 0xfff0b8, sunAt: [110, 60], hemi: [0xc8dcea, 0x2f5060, 1.5], dir: [0xffe6b0, 1.6], floor: [0x6e7f68, 0x7f8f70], wall: [0x4b5a6b, 0x61748a, 0x3c4958, 0x76966a], water: 0x2796a6, glint: 0xdffcff, trees: 0, houses: 0 },
  { top: 0x180f34, mid: 0x4a1f4f, low: 0xd9502a, fog: 0x6a2a42, sun: 0xffb060, sunAt: [0, -80], hemi: [0xd8a8d8, 0x6a2a30, 1.45], dir: [0xffa878, 1.5], floor: [0x4f4058, 0x5d4a62], wall: [0x3b2c48, 0x54405f, 0x2c2136, 0x6a4a5f], water: 0x2f7fc0, glint: 0xcfeaff, trees: 4, houses: 1 },
];

const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), u = smooth(0, 1, x - xi), v = smooth(0, 1, y - yi);
  return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v;
}

/** Metres above the water, X in metres across, z flown. */
export function ground(land, X, z) {
  const x = X / HALF, a = Math.abs(x);
  const n = noise(X * 0.035 + 9, z * 0.035), big = noise(X * 0.012 + 50, z * 0.01);
  if (land === 3) {
    // sea, with rocky islands down both sides
    const isle = smooth(0.52, 0.72, noise(Math.sign(x) * 40 + X * 0.006, z * 0.0085)) * smooth(1.05, 1.5, a);
    return -7 + isle * (30 + big * 60 + n * 14);
  }
  const d = Math.abs(x - riverX(z));
  const bank = smooth(0.2, 0.32, d);
  let h = -4 + bank * (5.5 + n * 2.5);
  if (land === 0) {
    // cliffs in steps
    const up = smooth(0.92, 1.18, a + (n - 0.5) * 0.16) * 0.55 + smooth(1.2, 1.5, a + (big - 0.5) * 0.3) * 0.45;
    const t = up * (62 + big * 34);
    h += bank * (Math.floor(t / 13) * 13 + smooth(0.55, 1, (t % 13) / 13) * 13);
  } else if (land === 1) h += bank * (smooth(0.75, 2.4, a) * (30 + big * 46) + smooth(2, 3.6, a) * 45);
  else if (land === 2) h += bank * (smooth(0.9, 1.9, a) * (52 + big * 70) * (0.7 + n * 0.5) + smooth(1.8, 3.4, a) * 60);
  else h += bank * (smooth(0.88, 1.6, a + (n - 0.5) * 0.2) * (42 + big * 52) + smooth(1.8, 3.2, a) * 50 * big);
  return h;
}

const LONG = 100, ROWS = 9, STRIPS = 11;
const ACROSS = [-300, -236, -186, -150, -122, -102, -88, -76, -66, -58, -50, -42, -34, -26, -18, -10, -2, 6, 14, 22, 30, 38, 46, 54, 62, 72, 84, 98, 118, 146, 182, 232, 300];
const PER = 14;

export class Land {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    scene.add(this.root);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 1);
    this.dir = new THREE.DirectionalLight(0xffffff, 1);
    this.dir.position.set(-60, 120, 70);
    scene.add(this.hemi, this.dir, this.dir.target);
    scene.fog = new THREE.Fog(0xffffff, 260, 860);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1400, 24, 18), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    this.sky.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.sky.geometry.attributes.position.count * 3), 3));
    this.sky.renderOrder = -10;
    const pts = [], r = seeded(4);
    for (let i = 0; i < 420; i++) { const a = r() * 6.283, y = 0.12 + r() * 0.85, q = Math.sqrt(1 - y * y); pts.push(Math.cos(a) * q * 1250, y * 1250, Math.sin(a) * q * 1250); }
    this.stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)), new THREE.PointsMaterial({ color: 0xffffff, size: 2.4, sizeAttenuation: false, transparent: true, opacity: 0.85, fog: false, depthWrite: false }));
    this.sun = new THREE.Group();
    this.sun.add(new THREE.Mesh(new THREE.CircleGeometry(62, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, depthWrite: false })), new THREE.Mesh(new THREE.CircleGeometry(120, 40), light(0xffffff, 0.22)), new THREE.Mesh(new THREE.CircleGeometry(190, 40), light(0xffffff, 0.12)));
    this.sun.children.forEach((m, i) => { m.renderOrder = -9 + i; });
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(1300, 1700, 1, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }));
    this.water.rotation.x = -Math.PI / 2;
    this.glints = new THREE.InstancedMesh(new THREE.PlaneGeometry(7, 0.5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }), 150);
    this.glints.geometry.rotateX(-Math.PI / 2);
    this.glints.frustumCulled = false;
    this.far = new THREE.Group();
    this.clouds = new THREE.Group();
    scene.add(this.sky, this.stars, this.sun, this.water, this.glints, this.far, this.clouds);
    this.strips = Array.from({ length: STRIPS }, () => {
      const geo = new THREE.BufferGeometry();
      const n = (ACROSS.length - 1) * ROWS * 6;
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const mesh = new THREE.Mesh(geo, SOLID);
      mesh.frustumCulled = false;
      this.root.add(mesh);
      return { mesh, at: null };
    });
    this.land = -1;
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3(); this.e = new THREE.Euler();
  }

  set(land, night) {
    if (this.land === land && this.night === night) return;
    this.land = land; this.night = night;
    const L = LOOKS[land];
    const dim = night && land !== 4 ? 0.45 : 1;
    const c = (h, k = dim) => { const x = new THREE.Color(h).multiplyScalar(k); if (k < 1) x.lerp(new THREE.Color(0x1a2358), 0.35); return x; };
    const top = c(L.top, dim * (dim < 1 ? 0.6 : 1)), mid = c(L.mid), low = c(L.low);
    const p = this.sky.geometry.attributes.position, col = this.sky.geometry.attributes.color, k = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / 1400;
      if (y < 0.22) k.copy(low).lerp(mid, smooth(-0.02, 0.22, y)); else k.copy(mid).lerp(top, smooth(0.22, 0.75, y));
      col.setXYZ(i, k.r, k.g, k.b);
    }
    col.needsUpdate = true;
    this.scene.fog.color.copy(c(L.fog));
    this.scene.fog.near = land === 4 || night ? 220 : 280;
    this.hemi.color.set(L.hemi[0]); this.hemi.groundColor.set(L.hemi[1]); this.hemi.intensity = L.hemi[2] * (dim < 1 ? 0.8 : 1.15);
    this.dir.color.set(dim < 1 ? 0xa9c4ff : L.dir[0]); this.dir.intensity = L.dir[1] * (dim < 1 ? 0.75 : 1);
    this.stars.visible = night || land === 4 || land === 0;
    this.stars.material.opacity = night || land === 4 ? 0.95 : 0.35;
    this.sun.visible = L.sunAt[1] > 0;
    this.sun.children.forEach((m) => m.material.color.set(night ? 0xf4f0dc : L.sun));
    this.sun.scale.setScalar(night ? 0.7 : 1);
    this.water.material.color.copy(c(L.water, dim < 1 ? 0.7 : 1));
    this.water.material.emissive.copy(c(L.water, 0.18));
    this.glints.material.color.set(L.glint);
    this.makeFar(land, night);
    if (this.props) for (const m of this.props) { this.root.remove(m); m.dispose(); }
    const inst = (geo) => { const m = new THREE.InstancedMesh(geo, SOLID, STRIPS * PER); m.frustumCulled = false; this.root.add(m); return m; };
    this.props = [inst(treeGeo(land)), inst(houseGeo(land)), inst(rockGeo(land))];
    for (const s of this.strips) s.at = null;
  }

  makeFar(land, night) {
    this.far.clear(); this.clouds.clear();
    const L = LOOKS[land], fog = this.scene.fog.color;
    const r = seeded(land + 11);
    for (const [dist, tall, mix] of [[-820, 150, 0.72], [-700, 85, 0.5]]) {
      const pos = [];
      let y = 40;
      for (let X = -1100; X < 1100; X += 55) {
        const y2 = 20 + r() * tall * (land === 3 ? 0.45 : 1) + Math.min(120, Math.abs(X) * 0.09);
        pos.push(X, -20, 0, X + 55, -20, 0, X + 55, y2, 0, X, -20, 0, X + 55, y2, 0, X, y, 0);
        y = y2;
      }
      const m = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), new THREE.MeshBasicMaterial({ color: new THREE.Color(L.wall[land === 2 ? 2 : 0]).lerp(fog, mix), fog: false }));
      m.position.z = dist;
      this.far.add(m);
    }
    if (land === 4) {
      const body = model([part(tube(46, 330, 330, 14), 0x2b1b38, [0, 145, 0]), ...[0.4, 1.5, 2.3, 3.4, 4.4, 5.4].map((a) => part(cone(60, 120, 5), 0x35223f, [Math.sin(a) * 260, 40, Math.cos(a) * 200]))], new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
      // the lava runs down the side of the cone
      const run = [];
      for (const [turn, wide, down] of [[-0.5, 0.16, 60], [0.12, 0.2, 20], [0.75, 0.13, 120]]) {
        const at = (y, w) => { const q = 50 + (310 - y) * 0.86, k = turn + Math.sin(y * 0.03) * 0.07 + w; return [Math.sin(k) * q, y, Math.cos(k) * q]; };
        for (let y = 312; y > down; y -= 24) {
          const w = wide * (0.5 + 0.5 * (y - down) / 312), w2 = wide * (0.5 + 0.5 * (y - 24 - down) / 312);
          run.push(...at(y, -w), ...at(y - 24, -w2), ...at(y - 24, w2), ...at(y, -w), ...at(y - 24, w2), ...at(y, w));
        }
      }
      const lava = new THREE.Group();
      lava.add(new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(run, 3)), new THREE.MeshBasicMaterial({ color: 0xff6a1e, fog: false, side: THREE.DoubleSide })), new THREE.Mesh(tube(47, 47, 6, 14), new THREE.MeshBasicMaterial({ color: 0xffc24a, fog: false })));
      lava.children[1].position.y = 309;
      const halo = new THREE.Mesh(new THREE.CircleGeometry(230, 32), light(0xff5a1e, 0.35));
      halo.position.set(0, 330, 10);
      const v = new THREE.Group();
      v.add(body, lava, halo);
      v.position.set(60, -25, -1120);
      this.far.add(v);
    }
    if (land === 3) {
      const tower = model([part(tube(7, 11, 70, 12), 0xffffff, [0, 35, 0]), part(tube(9.2, 10, 14, 12), 0xe8402c, [0, 20, 0]), part(tube(8, 8.7, 14, 12), 0xe8402c, [0, 46, 0]), part(tube(9, 9, 3, 12), 0x3a4656, [0, 71, 0]), part(tube(5, 5, 8, 10), 0xffe08a, [0, 76, 0]), part(cone(8, 8, 10), 0xe8402c, [0, 84, 0]), part(tube(30, 60, 26, 9), 0x3a4656, [0, -8, 0])], new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }));
      const beam = new THREE.Mesh(new THREE.ConeGeometry(46, 520, 16, 1, true), light(0xfff0b0, 0.16));
      beam.geometry.translate(0, -260, 0); beam.geometry.rotateZ(Math.PI / 2);
      beam.position.y = 76; beam.name = 'beam';
      const g = new THREE.Group();
      g.add(tower, beam); g.position.set(-150, 0, -640);
      this.far.add(g);
    }
    const puff = new THREE.MeshBasicMaterial({ color: new THREE.Color(night || land === 4 ? 0x4a4270 : land === 3 ? 0x6d8290 : 0xffffff).lerp(fog, 0.35), transparent: true, opacity: night || land === 4 ? 0.7 : 0.85, fog: false });
    for (let i = 0; i < 11; i++) {
      const g = new THREE.Group();
      for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(ball(1, 1), puff); b.position.set((k - 1.5) * 26, (k % 2) * 9, 0); b.scale.set(26 + r() * 12, 13 + r() * 6, 15); g.add(b); }
      g.position.set((r() * 2 - 1) * 900, 210 + r() * 230, -500 - r() * 380);
      g.userData.v = 2 + r() * 5;
      this.clouds.add(g);
    }
  }

  /** Makes one strip of ground, its trees, houses and rocks. */
  fill(i, at) {
    const s = this.strips[i], land = this.land, L = LOOKS[land];
    s.at = at;
    const z0 = at * LONG;
    const pos = s.mesh.geometry.attributes.position.array, col = s.mesh.geometry.attributes.color.array;
    const H = [];
    for (let r = 0; r <= ROWS; r++) H.push(ACROSS.map((X) => ground(land, X + ((at * ROWS + r) % 2 ? 1.6 : -1.6), z0 + (r / ROWS) * LONG)));
    this.cols ??= {};
    const C = this.cols[land] ??= { floor: L.floor.map((h) => new THREE.Color(h)), wall: L.wall.map((h) => new THREE.Color(h)), sand: new THREE.Color([0xd9a86a, 0xc9bd80, 0xcfe4f4, 0x4a5866, 0x7a5a5f][land]), lava: new THREE.Color(0xff7a24) };
    let o = 0;
    const tri = (a, b, c) => {
      const mean = (a[1] + b[1] + c[1]) / 3, steep = Math.max(a[1], b[1], c[1]) - Math.min(a[1], b[1], c[1]);
      const n = hash(Math.round(a[0]), Math.round(a[2]));
      let k;
      if (mean < 0.6) k = C.sand;
      else if (mean < 9 && steep < 6) k = C.floor[n > 0.5 ? 1 : 0];
      else if (land === 0) k = C.wall[Math.floor(mean / 9) % 3 === 0 ? 3 : steep < 3 ? 2 : n > 0.5 ? 1 : 0];
      else if (land === 1) k = steep > 26 ? C.wall[2 + (n > 0.5 ? 1 : 0)] : C.wall[n > 0.5 ? 1 : 0];
      else if (land === 2) k = steep > 22 ? C.wall[2 + (n > 0.6 ? 1 : 0)] : C.wall[n > 0.6 ? 1 : 0];
      else if (land === 3) k = steep > 14 ? C.wall[n > 0.5 ? 1 : 0] : C.wall[n > 0.4 ? 3 : 2];
      else k = noise(a[0] * 0.05, a[2] * 0.012) > 0.71 && steep > 5 ? C.lava : C.wall[Math.floor(n * 4)];
      for (const p of [a, b, c]) { pos[o] = p[0]; pos[o + 1] = p[1]; pos[o + 2] = p[2]; col[o] = k.r; col[o + 1] = k.g; col[o + 2] = k.b; o += 3; }
    };
    for (let r = 0; r < ROWS; r++) {
      const za = -(z0 + (r / ROWS) * LONG), zb = -(z0 + ((r + 1) / ROWS) * LONG);
      for (let x = 0; x < ACROSS.length - 1; x++) {
        const A = [ACROSS[x], H[r][x], za], B = [ACROSS[x + 1], H[r][x + 1], za], D = [ACROSS[x], H[r + 1][x], zb], E = [ACROSS[x + 1], H[r + 1][x + 1], zb];
        tri(A, B, E); tri(A, E, D);
      }
    }
    s.mesh.geometry.attributes.position.needsUpdate = s.mesh.geometry.attributes.color.needsUpdate = true;
    s.mesh.geometry.computeVertexNormals();
    const rand = seeded(at * 977 + land);
    this.props.forEach((m, kind) => {
      const many = [L.trees, L.houses, 4][kind];
      for (let j = 0; j < PER; j++) {
        let size = 0;
        if (j < many) {
          const X = kind === 1 ? (rand() * 1.5 - 0.75) * HALF : (rand() * 3.4 - 1.7) * HALF, z = z0 + rand() * LONG, y = ground(land, X, z);
          if (y > 0.8 && !(kind === 1 && y > 12) && !(kind === 0 && land === 0 && y > 14)) {
            size = kind === 1 ? 1.05 + rand() * 0.3 : 0.8 + rand() * 0.8;
            this.v.set(X, y - 0.4, -z);
          }
        }
        this.m.compose(this.v, this.q.setFromEuler(this.e.set(0, kind === 1 ? rand() - 0.5 : rand() * 6, 0)), this.s.setScalar(size || 0.0001));
        m.setMatrixAt(i * PER + j, this.m);
      }
      m.instanceMatrix.needsUpdate = true;
    });
  }

  update(z, t, dt, cam) {
    const first = Math.floor((z - 90) / LONG);
    let made = 0;
    for (let a = first; a < first + STRIPS; a++) {
      const i = ((a % STRIPS) + STRIPS) % STRIPS;
      if (this.strips[i].at !== a && (made < 2 || a < first + 5)) { this.fill(i, a); made++; }
    }
    for (const o of [this.sky, this.stars]) o.position.set(cam.x, 0, cam.z);
    const at = LOOKS[this.land].sunAt;
    this.sun.position.set(cam.x * 0.9 + at[0] * 4, at[1] * (this.night ? 2.6 : 1.7) + 30, cam.z - 1050);
    this.far.position.set(cam.x * 0.85, 0, cam.z);
    this.clouds.position.set(cam.x * 0.9, 0, cam.z);
    for (const c of this.clouds.children) { c.position.x += c.userData.v * dt; if (c.position.x > 1000) c.position.x = -1000; }
    this.water.position.set(0, this.land === 3 ? Math.sin(t * 0.8) * 0.4 : 0, -z - 500);
    this.dir.position.set(cam.x - 60, 120, cam.z + 40); this.dir.target.position.set(cam.x, 0, cam.z - 60);
    for (let i = 0; i < 150; i++) {
      const gz = Math.floor((z - 40) / 4 / 1 + i) * 4 + 0, w = hash(gz, 3);
      const zz = this.land === 3 ? gz * 1.1 - ((z * 0.1) % 1) : gz;
      const X = this.land === 3 ? (w * 2 - 1) * 110 : (riverX(zz) + (w - 0.5) * 0.3) * HALF;
      const pulse = Math.max(0, Math.sin(t * 1.6 + w * 40));
      this.m.compose(this.v.set(X, 0.35 + (this.land === 3 ? 0.5 : 0), -zz - ((t * 5) % 4)), this.q.identity(), this.s.set(pulse * (this.land === 3 ? 1.7 : 0.8), 1, 1 + (this.land === 3 ? 1.4 : 0)));
      this.glints.setMatrixAt(i, this.m);
    }
    this.glints.instanceMatrix.needsUpdate = true;
    const beam = this.far.getObjectByName?.('beam');
    if (beam) beam.rotation.y = t * 0.7;
  }
}
