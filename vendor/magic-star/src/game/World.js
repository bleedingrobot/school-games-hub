import * as THREE from 'three';
import { GEO, part, toon } from './assets.js';

const GEM_COLORS = [0xff6b9d, 0x4dd0e1, 0xa66cff, 0x7bed9f];
const FLOWER_COLORS = [0xff6b9d, 0xffd93d, 0xffffff, 0xa66cff, 0xff9f43];
const CANDY_COLORS = [0xff6b9d, 0x4dd0e1, 0xffd93d, 0x7bed9f, 0xa66cff];

// Turns level data into meshes plus the lightweight arrays the game uses for collisions.
export class World {
  constructor(level, theme, { quality = 'high' } = {}) {
    this.level = level;
    this.theme = theme;
    this.quality = quality;
    this.group = new THREE.Group();
    this.platforms = [];
    this.items = [];
    this.powerups = [];
    this.obstacles = [];
    this.checkpoints = [];
    this.time = 0;
    this.rand = mulberry(level.seed || 1);

    level.platforms.forEach((p, i) => this.addPlatform(p, i));
    level.stars.forEach(([x, y]) => this.addItem('star', x, y));
    level.coins.forEach(([x, y]) => this.addItem('coin', x, y));
    level.gems.forEach(([x, y], i) => this.addItem('gem', x, y, GEM_COLORS[i % GEM_COLORS.length]));
    level.powerups.forEach((p) => this.addPowerup(p));
    level.obstacles.forEach((o) => this.addObstacle(o));
    level.checkpoints.forEach((c) => this.addCheckpoint(c));
    if (level.goal) this.addGoal(level.goal);
    this.addBackdrop();

    this.totalStars = this.items.filter((i) => i.kind === 'star').length;
  }

  // ---------- platforms ----------
  addPlatform(p, index) {
    const t = this.theme;
    const g = new THREE.Group();
    const depth = 3;
    g.add(part(GEO.box, t.top, { pos: [0, -0.22, 0], scale: [p.w, 0.44, depth] }));
    g.add(part(GEO.box, t.edge, { pos: [0, -0.02, 0], scale: [p.w + 0.12, 0.1, depth + 0.12] }));
    g.add(part(GEO.box, t.side, { pos: [0, -0.85, 0], scale: [p.w * 0.94, 0.9, depth * 0.88] }));
    g.add(part(GEO.cone, t.under, { pos: [0, -2.0, 0], scale: [p.w * 0.82, 1.5, depth * 0.78], rot: [Math.PI, 0, 0] }));
    // Rounded bumps along the front edge give the islands a soft, hand-made look.
    const bumps = Math.max(2, Math.floor(p.w / 1.1));
    for (let b = 0; b < bumps; b++) {
      const bx = -p.w / 2 + (b + 0.5) * (p.w / bumps);
      g.add(part(GEO.sphereLow, t.edge, { pos: [bx, -0.12, depth / 2], scale: [0.55, 0.32, 0.3], shadow: false }));
    }
    if (p.move) {
      // Moving platforms get a glowing rim so children can spot them.
      g.add(part(GEO.box, 0xffffff, { pos: [0, -0.5, depth / 2 + 0.02], scale: [p.w * 0.8, 0.1, 0.05], mat: toon(0xfff7a8, { emissive: 0xfff7a8, emissiveIntensity: 0.8 }), shadow: false }));
    }
    this.decoratePlatform(g, p, index);
    g.position.set(p.x, p.y, 0);
    this.group.add(g);
    this.platforms.push({ ...p, mesh: g, baseX: p.x, baseY: p.y, dx: 0, dy: 0, phase: this.rand() * Math.PI * 2 });
  }

  decoratePlatform(g, p, index) {
    const r = this.rand;
    const kind = this.theme.deco;
    const back = -0.95;
    const front = 1.15;
    const span = p.w / 2 - 0.6;
    const rx = () => (r() * 2 - 1) * span;
    if (p.move) return;
    if (kind === 'meadow') {
      if (r() < 0.75) g.add(tree(rx(), back, 0.9 + r() * 0.5, this.theme.leaves));
      const flowers = this.theme.flowers || FLOWER_COLORS;
      for (let i = 0; i < Math.ceil(p.w / 1.4); i++) g.add(flower(rx(), front - r() * 0.3, flowers[(i + index) % flowers.length]));
    } else if (kind === 'clouds') {
      for (let i = 0; i < 3; i++) g.add(part(GEO.sphereLow, 0xffffff, { pos: [rx(), 0.05, back + r() * 0.4], scale: [1.1, 0.7, 0.9], shadow: false }));
      if (r() < 0.5) g.add(balloon(rx(), back, CANDY_COLORS[index % CANDY_COLORS.length]));
    } else if (kind === 'crystal') {
      for (let i = 0; i < 2; i++) g.add(crystal(rx(), back + r() * 0.3, GEM_COLORS[(i + index) % GEM_COLORS.length], 0.6 + r() * 0.8));
      if (r() < 0.6) g.add(mushroom(rx(), front - 0.2));
    } else if (kind === 'candy') {
      if (r() < 0.8) g.add(lollipop(rx(), back, CANDY_COLORS[index % CANDY_COLORS.length]));
      for (let i = 0; i < 3; i++) g.add(part(GEO.sphereLow, CANDY_COLORS[(i + index) % CANDY_COLORS.length], { pos: [rx(), 0.05, front - r() * 0.3], scale: [0.35, 0.3, 0.35] }));
    } else if (kind === 'castle') {
      if (r() < 0.45) g.add(tower(rx(), back - 0.1, 1.4 + r()));
      if (r() < 0.7) g.add(lantern(rx(), front - 0.25));
    }
  }

  // ---------- collectibles ----------
  addItem(kind, x, y, color) {
    let mesh;
    if (kind === 'star') {
      mesh = part(GEO.star, 0xffd93d, { mat: toon(0xffd93d, { emissive: 0xffb400, emissiveIntensity: 0.35 }), scale: [0.9, 0.9, 0.9] });
    } else if (kind === 'coin') {
      mesh = part(GEO.coin, 0xffc93c, { mat: toon(0xffc93c, { emissive: 0xff9f1c, emissiveIntensity: 0.2 }) });
    } else {
      mesh = part(GEO.octa, color, { mat: toon(color, { emissive: color, emissiveIntensity: 0.35 }), scale: [0.55, 0.75, 0.55] });
    }
    mesh.position.set(x, y, 0);
    this.group.add(mesh);
    this.items.push({ kind, mesh, x, y, baseY: y, alive: true, phase: this.rand() * 6 });
  }

  addPowerup({ type, x, y }) {
    const g = new THREE.Group();
    const bubble = part(GEO.sphere, 0xffffff, { mat: toon(0xdff6ff, { transparent: true, opacity: 0.45, emissive: 0xffffff, emissiveIntensity: 0.2 }), scale: [1.1, 1.1, 1.1], shadow: false });
    g.add(bubble);
    const icon = new THREE.Group();
    if (type === 'superJump') {
      icon.add(part(GEO.cone, 0x2ecc71, { pos: [0, 0.18, 0], scale: [0.4, 0.3, 0.4] }));
      icon.add(part(GEO.cylinder, 0x2ecc71, { pos: [0, -0.1, 0], scale: [0.16, 0.36, 0.16] }));
    } else if (type === 'speed') {
      icon.add(part(GEO.capsule, 0xff7f50, { scale: [0.26, 0.22, 0.26], rot: [0, 0, Math.PI / 2] }));
      icon.add(part(GEO.cone, 0xff4757, { pos: [0.33, 0, 0], scale: [0.26, 0.24, 0.26], rot: [0, 0, -Math.PI / 2] }));
      icon.add(part(GEO.cone, 0xffd93d, { pos: [-0.34, 0, 0], scale: [0.18, 0.24, 0.18], rot: [0, 0, Math.PI / 2] }));
    } else if (type === 'shield') {
      icon.add(part(GEO.sphere, 0x54a0ff, { scale: [0.48, 0.48, 0.48], mat: toon(0x54a0ff, { emissive: 0x54a0ff, emissiveIntensity: 0.4 }) }));
      icon.add(part(GEO.smallStar, 0xffffff, { pos: [0, 0, 0.24], scale: [0.4, 0.4, 0.4] }));
    } else {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.08, 8, 20, Math.PI), toon(0xff4757));
      arc.userData.disposable = true;
      arc.rotation.z = Math.PI;
      icon.add(arc);
      [-1, 1].forEach((s) => icon.add(part(GEO.box, 0xdfe6e9, { pos: [s * 0.22, 0.12, 0], scale: [0.16, 0.14, 0.16] })));
    }
    g.add(icon);
    g.position.set(x, y, 0);
    this.group.add(g);
    this.powerups.push({ type, mesh: g, icon, x, y, baseY: y, alive: true });
  }

  addObstacle(o) {
    const g = new THREE.Group();
    const color = this.theme.obstacle;
    if (o.type === 'puff') {
      [[0, 0.55, 0, 0.9], [-0.35, 0.45, 0, 0.6], [0.35, 0.45, 0, 0.6], [0, 0.8, -0.1, 0.6]].forEach(([x, y, z, s]) =>
        g.add(part(GEO.sphere, 0xe8e4ff, { pos: [x, y, z], scale: [s, s * 0.85, s] })),
      );
      // Sleepy closed eyes: a friendly face, not a scary one.
      [-1, 1].forEach((s) => g.add(part(GEO.box, 0x5a4fcf, { pos: [s * 0.16, 0.62, 0.42], scale: [0.14, 0.035, 0.03], shadow: false })));
      g.add(part(GEO.sphere, color, { pos: [0, 0.48, 0.42], scale: [0.12, 0.07, 0.04], shadow: false }));
    } else {
      g.add(part(GEO.sphere, color, { pos: [0, 0.42, 0], scale: [0.95, 0.8, 0.85], mat: toon(color, { emissive: color, emissiveIntensity: 0.12 }) }));
      [-1, 1].forEach((s) => {
        g.add(part(GEO.sphere, 0xffffff, { pos: [s * 0.17, 0.52, 0.35], scale: [0.18, 0.2, 0.1], shadow: false }));
        g.add(part(GEO.sphere, 0x2d2a4a, { pos: [s * 0.17, 0.5, 0.4], scale: [0.09, 0.11, 0.05], shadow: false }));
      });
      g.add(part(GEO.sphere, 0xff9eb5, { pos: [-0.3, 0.38, 0.33], scale: [0.1, 0.06, 0.03], shadow: false }));
      g.add(part(GEO.sphere, 0xff9eb5, { pos: [0.3, 0.38, 0.33], scale: [0.1, 0.06, 0.03], shadow: false }));
    }
    g.position.set(o.x, o.y, 0);
    this.group.add(g);
    this.obstacles.push({ ...o, mesh: g, baseX: o.x, baseY: o.y, phase: this.rand() * 6, w: 0.85, h: o.type === 'puff' ? 1.1 : 0.85 });
  }

  addCheckpoint({ x, y }) {
    const g = new THREE.Group();
    g.add(part(GEO.cylinder, 0xffffff, { pos: [0, 1.1, -0.6], scale: [0.08, 2.2, 0.08] }));
    g.add(part(GEO.sphere, 0xffd93d, { pos: [0, 2.25, -0.6], scale: [0.2, 0.2, 0.2] }));
    const flag = part(GEO.box, 0xb2bec3, { pos: [0.4, 1.85, -0.6], scale: [0.75, 0.48, 0.05] });
    g.add(flag);
    g.position.set(x, y, 0);
    this.group.add(g);
    this.checkpoints.push({ x, y, mesh: g, flag, active: false });
  }

  addGoal({ x, y }) {
    const g = new THREE.Group();
    g.add(part(GEO.ring, 0xffd93d, { pos: [0, 1.75, 0], mat: toon(0xffd93d, { emissive: 0xffb400, emissiveIntensity: 0.4 }) }));
    const star = part(GEO.star, 0xffffff, { pos: [0, 1.75, 0], scale: [1.4, 1.4, 1.4], mat: toon(0xfff3a3, { emissive: 0xffe066, emissiveIntensity: 0.7 }) });
    g.add(star);
    [-1, 1].forEach((s) => g.add(part(GEO.cylinder, 0xff8fc7, { pos: [s * 1.35, 0.4, 0], scale: [0.2, 0.8, 0.2] })));
    if (this.theme.deco === 'castle') g.add(castle());
    g.position.set(x, y, 0);
    this.group.add(g);
    this.goal = { x, y, mesh: g, star };
  }

  // ---------- background ----------
  addBackdrop() {
    const r = this.rand;
    const kind = this.theme.deco;
    const length = (this.level.end || 20) + 40;
    const start = -30;
    // Distant clouds in every theme.
    for (let x = start; x < length; x += 9 + r() * 8) {
      const c = new THREE.Group();
      const n = 3 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) {
        c.add(part(GEO.sphereLow, kind === 'castle' ? 0x8c7fd0 : 0xffffff, { pos: [i * 1.1 - n * 0.5, r() * 0.6, 0], scale: [1.8, 1.3, 1.2], shadow: false }));
      }
      c.position.set(x, 6 + r() * 6, -18 - r() * 12);
      this.group.add(c);
    }
    if (kind === 'meadow' || kind === 'candy' || kind === 'crystal') {
      const hillColor = this.theme.hill ?? (kind === 'meadow' ? 0x9be27f : kind === 'candy' ? 0xffc2e2 : 0xa58bff);
      for (let x = start; x < length; x += 14) {
        this.group.add(part(GEO.sphereLow, hillColor, { pos: [x + r() * 6, -9, -28 - r() * 8], scale: [24, 16, 10], shadow: false }));
      }
    }
    if (kind === 'meadow' || this.theme.rainbow) this.group.add(rainbow(length * 0.45, -40));
    if (this.theme.starry) this.group.add(starField(length, r));
    if (kind === 'castle') {
      this.group.add(part(GEO.sphere, 0xfff6c9, { pos: [length * 0.6, 16, -45], scale: [6, 6, 6], mat: toon(0xfff6c9, { emissive: 0xfff6c9, emissiveIntensity: 0.8 }), shadow: false }));
      this.group.add(starField(length, r));
    }
    // Tiny floating islands far away add depth.
    for (let x = start; x < length; x += 18 + r() * 10) {
      const isl = new THREE.Group();
      isl.add(part(GEO.box, this.theme.top, { scale: [3, 0.4, 2], shadow: false }));
      isl.add(part(GEO.cone, this.theme.under, { pos: [0, -1, 0], scale: [2.4, 1.6, 1.6], rot: [Math.PI, 0, 0], shadow: false }));
      isl.position.set(x, 3 + r() * 5, -14 - r() * 6);
      isl.userData.float = r() * 6;
      this.group.add(isl);
    }
  }

  update(dt) {
    this.time += dt;
    const t = this.time;
    for (const p of this.platforms) {
      if (!p.move) continue;
      const off = Math.sin(t * p.move.speed + p.phase) * p.move.range;
      const nx = p.move.axis === 'x' ? p.baseX + off : p.baseX;
      const ny = p.move.axis === 'y' ? p.baseY + off : p.baseY;
      p.dx = nx - p.x;
      p.dy = ny - p.y;
      p.x = nx;
      p.y = ny;
      p.mesh.position.set(nx, ny, 0);
    }
    for (const it of this.items) {
      if (!it.alive) continue;
      it.mesh.rotation.y += dt * (it.kind === 'coin' ? 3 : 1.8);
      if (!it.magnet) it.mesh.position.y = it.baseY + Math.sin(t * 2.5 + it.phase) * 0.12;
    }
    for (const pu of this.powerups) {
      if (!pu.alive) continue;
      pu.mesh.position.y = pu.baseY + Math.sin(t * 2) * 0.15;
      pu.icon.rotation.y += dt * 1.6;
    }
    for (const o of this.obstacles) {
      o.x = o.baseX + Math.sin(t * o.speed * 0.6 + o.phase) * Math.max(0.2, o.range);
      const bounce = o.type === 'puff' ? Math.sin(t * 2 + o.phase) * 0.15 + 0.1 : Math.abs(Math.sin(t * 5 + o.phase)) * 0.25;
      o.y = o.baseY + bounce;
      o.mesh.position.set(o.x, o.y, 0);
      o.squish = Math.max(0, (o.squish || 0) - dt);
      const squish = (o.type === 'puff' ? 1 : 1 + Math.sin(t * 10 + o.phase) * 0.06) * (1 - o.squish * 1.2);
      o.mesh.scale.set(1 / Math.sqrt(squish), squish, 1 / Math.sqrt(squish));
      o.mesh.rotation.y = Math.cos(t * o.speed * 0.6 + o.phase) > 0 ? 0.3 : -0.3;
    }
    if (this.goal) {
      this.goal.star.rotation.y += dt * 1.5;
      this.goal.star.scale.setScalar(1.4 + Math.sin(t * 3) * 0.08);
    }
  }

  dispose() {
    this.group.traverse((o) => {
      if (o.userData.disposable && o.geometry) o.geometry.dispose();
      if (o.userData.disposable && o.isPoints) o.material.dispose();
    });
    this.group.removeFromParent();
  }
}

// ---------- decoration builders ----------
function tree(x, z, s, leaves = [0x5fcf63, 0x7ee081]) {
  const g = new THREE.Group();
  g.add(part(GEO.cylinder, 0x8d5a3b, { pos: [0, 0.6 * s, 0], scale: [0.22 * s, 1.2 * s, 0.22 * s] }));
  g.add(part(GEO.sphere, leaves[0], { pos: [0, 1.45 * s, 0], scale: [1.3 * s, 1.1 * s, 1.1 * s] }));
  g.add(part(GEO.sphere, leaves[1], { pos: [0.3 * s, 1.75 * s, 0.15 * s], scale: [0.8 * s, 0.7 * s, 0.7 * s] }));
  g.position.set(x, 0, z);
  return g;
}

function flower(x, z, color) {
  const g = new THREE.Group();
  g.add(part(GEO.cylinder, 0x4caf50, { pos: [0, 0.15, 0], scale: [0.04, 0.3, 0.04], shadow: false }));
  g.add(part(GEO.sphereLow, color, { pos: [0, 0.32, 0], scale: [0.22, 0.14, 0.22], shadow: false }));
  g.add(part(GEO.sphereLow, 0xffd93d, { pos: [0, 0.35, 0.02], scale: [0.09, 0.09, 0.09], shadow: false }));
  g.position.set(x, 0, z);
  return g;
}

function balloon(x, z, color) {
  const g = new THREE.Group();
  g.add(part(GEO.sphere, color, { pos: [0, 2.1, 0], scale: [0.6, 0.72, 0.6] }));
  g.add(part(GEO.cylinder, 0xffffff, { pos: [0, 1.1, 0], scale: [0.015, 1.6, 0.015], shadow: false }));
  g.position.set(x, 0, z);
  return g;
}

function crystal(x, z, color, h) {
  const g = new THREE.Group();
  g.add(part(GEO.octa, color, { pos: [0, h * 0.6, 0], scale: [0.45, h * 1.3, 0.45], mat: toon(color, { emissive: color, emissiveIntensity: 0.3 }) }));
  g.add(part(GEO.octa, color, { pos: [0.3, h * 0.35, 0.1], scale: [0.28, h * 0.7, 0.28], rot: [0, 0, -0.4], mat: toon(color, { emissive: color, emissiveIntensity: 0.3 }) }));
  g.position.set(x, 0, z);
  return g;
}

function mushroom(x, z) {
  const g = new THREE.Group();
  g.add(part(GEO.cylinder, 0xfff3e0, { pos: [0, 0.2, 0], scale: [0.12, 0.4, 0.12], shadow: false }));
  g.add(part(GEO.sphereLow, 0x7efff5, { pos: [0, 0.42, 0], scale: [0.42, 0.24, 0.42], mat: toon(0x7efff5, { emissive: 0x7efff5, emissiveIntensity: 0.5 }), shadow: false }));
  g.position.set(x, 0, z);
  return g;
}

function lollipop(x, z, color) {
  const g = new THREE.Group();
  g.add(part(GEO.cylinder, 0xffffff, { pos: [0, 0.9, 0], scale: [0.08, 1.8, 0.08] }));
  g.add(part(GEO.cylinder, color, { pos: [0, 2.0, 0], scale: [1.0, 0.18, 1.0], rot: [Math.PI / 2, 0, 0] }));
  g.add(part(GEO.cylinder, 0xffffff, { pos: [0, 2.0, 0.02], scale: [0.6, 0.19, 0.6], rot: [Math.PI / 2, 0, 0] }));
  g.add(part(GEO.cylinder, color, { pos: [0, 2.0, 0.04], scale: [0.28, 0.2, 0.28], rot: [Math.PI / 2, 0, 0] }));
  g.position.set(x, 0, z);
  return g;
}

function tower(x, z, h) {
  const g = new THREE.Group();
  g.add(part(GEO.cylinder, 0xb8a9ff, { pos: [0, h / 2, 0], scale: [0.7, h, 0.7] }));
  g.add(part(GEO.cone, 0xff8fc7, { pos: [0, h + 0.45, 0], scale: [0.95, 0.9, 0.95] }));
  g.add(part(GEO.box, 0xffe066, { pos: [0, h * 0.6, 0.36], scale: [0.18, 0.28, 0.02], mat: toon(0xffe066, { emissive: 0xffe066, emissiveIntensity: 0.9 }), shadow: false }));
  g.position.set(x, 0, z);
  return g;
}

function lantern(x, z) {
  const g = new THREE.Group();
  g.add(part(GEO.cylinder, 0x4f3f86, { pos: [0, 0.4, 0], scale: [0.05, 0.8, 0.05], shadow: false }));
  g.add(part(GEO.sphereLow, 0xffe066, { pos: [0, 0.85, 0], scale: [0.26, 0.3, 0.26], mat: toon(0xffe066, { emissive: 0xffe066, emissiveIntensity: 1 }), shadow: false }));
  g.position.set(x, 0, z);
  return g;
}

function castle() {
  const g = new THREE.Group();
  g.add(part(GEO.box, 0xd6ccff, { pos: [0, 1.6, -2.2], scale: [5, 3.2, 1.4] }));
  [-2.4, 0, 2.4].forEach((x, i) => {
    const h = i === 1 ? 5 : 4;
    g.add(part(GEO.cylinder, 0xc3b6ff, { pos: [x, h / 2, -2.2], scale: [1.1, h, 1.1] }));
    g.add(part(GEO.cone, 0xff8fc7, { pos: [x, h + 0.7, -2.2], scale: [1.4, 1.4, 1.4] }));
    g.add(part(GEO.smallStar, 0xffd93d, { pos: [x, h + 1.6, -2.2], scale: [0.5, 0.5, 0.5], mat: toon(0xffd93d, { emissive: 0xffd93d, emissiveIntensity: 0.8 }) }));
  });
  g.add(part(GEO.box, 0x6c5aa8, { pos: [0, 0.9, -1.48], scale: [1.2, 1.8, 0.05], shadow: false }));
  return g;
}

function rainbow(x, z) {
  const g = new THREE.Group();
  const colors = [0xff6b6b, 0xffa94d, 0xffe066, 0x69db7c, 0x4dabf7, 0x9775fa];
  colors.forEach((c, i) => {
    const geo = new THREE.TorusGeometry(26 - i * 1.4, 0.7, 8, 48, Math.PI);
    const m = new THREE.Mesh(geo, toon(c, { emissive: c, emissiveIntensity: 0.25 }));
    m.userData.disposable = true;
    g.add(m);
  });
  g.position.set(x, -6, z);
  return g;
}

function starField(length, r) {
  const count = 220;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = -40 + r() * (length + 80);
    pos[i * 3 + 1] = 4 + r() * 30;
    pos[i * 3 + 2] = -30 - r() * 25;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xfff6c9, size: 0.35, sizeAttenuation: true }));
  pts.userData.disposable = true;
  return pts;
}

function mulberry(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
