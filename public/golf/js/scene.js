// The 3D board. One Scene3D lives for the whole session; `build(hole)` swaps
// the per-hole contents and disposes what it replaces.
//
// The world is z-up: x and y are the board, z is height. That matches the
// physics and means three's PlaneGeometry — which lies in XY — is already a
// floor, with no rotation to keep straight.

import * as THREE from 'three';
import {
  BALL_R, BORDER, BORDER_H, CUP_DEPTH, CUP_R, H, W, WALL_H,
  moverRect, terrainZ,
} from './course.js';
import { paintBall, paintSky, paintTurf } from './texture.js';

const SEG_X = 240; // ground grid; cells are ~3.3 units, fine enough that the
const SEG_Y = 180; // cup's cut edge hides under its rim

const WOOD = 0x8a6242;
const WOOD_CAP = 0xa8804f;
const AIM_DOTS = 18;
const PATH_DOTS = 120;
const MAX_PARTICLES = 96;

const SCRATCH_M = new THREE.Matrix4();
const SCRATCH_V = new THREE.Vector3();
const SCRATCH_Q = new THREE.Quaternion();
const SCRATCH_E = new THREE.Euler();
const SCRATCH_S = new THREE.Vector3();
const SCRATCH_C = new THREE.Color();

const powerColor = (p) => (p < 0.4 ? 0x8fe39a : p < 0.75 ? 0xf0cc5c : 0xf07a63);

/** Lowest and highest turf under a rectangle, so nothing floats or sinks. */
function spanUnder(hole, r) {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i <= 4; i++) {
    for (let j = 0; j <= 4; j++) {
      const z = terrainZ(hole, r.x + (r.w * i) / 4, r.y + (r.h * j) / 4);
      if (z < lo) lo = z;
      if (z > hi) hi = z;
    }
  }
  return { lo, hi };
}

export class Scene3D {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xbcd4e6, 1100, 3000);

    this.camera = new THREE.PerspectiveCamera(52, 4 / 3, 2, 6000);
    this.camera.up.set(0, 0, 1);

    const skyTex = this.tex(paintSky(), false);
    skyTex.flipY = false;
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(3400, 32, 24),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }),
    );
    sky.rotation.x = Math.PI / 2; // a sphere's poles are on y; the world's are on z
    this.scene.add(sky);

    this.scene.add(new THREE.HemisphereLight(0xcfe4f5, 0x3d6b43, 1.15));
    const sun = new THREE.DirectionalLight(0xfff4e0, 2.7);
    sun.position.set(-420, -560, 900);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const c = sun.shadow.camera;
    c.left = -620; c.right = 620; c.top = 560; c.bottom = -560;
    c.near = 100; c.far = 2200;
    sun.shadow.bias = -0.0009;
    sun.shadow.normalBias = 1.2;
    this.scene.add(sun);
    this.scene.add(sun.target);
    sun.target.position.set(W / 2, H / 2, 0);

    this.ballTex = this.tex(paintBall(), true);
    this.holeGroup = new THREE.Group();
    this.scene.add(this.holeGroup);
    this.movers = [];
    this.water = [];
  }

  tex(canvas, repeat) {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    if (repeat) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(2, 1);
    }
    return t;
  }

  // ---- per-hole construction ---------------------------------------------

  build(hole) {
    this.dispose();
    this.hole = hole;
    this.movers = [];
    this.water = [];
    const g = this.holeGroup;

    g.add(this.buildGround(hole));

    // A slab under the turf, so the board reads as a solid table from a low
    // camera. Its top sits below the deepest hollow.
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(W - 8, H - 8, 26),
      new THREE.MeshStandardMaterial({ color: 0x5c4026, roughness: 1 }),
    );
    slab.position.set(W / 2, H / 2, -46);
    slab.receiveShadow = true;
    g.add(slab);

    const wood = new THREE.MeshStandardMaterial({ color: WOOD, roughness: 0.82 });
    const woodCap = new THREE.MeshStandardMaterial({ color: WOOD_CAP, roughness: 0.7 });

    for (const r of BORDER) g.add(this.wallMesh(hole, r, BORDER_H, wood, woodCap, 62));
    for (const r of hole.blocks) g.add(this.wallMesh(hole, r, WALL_H, wood, woodCap, 8));

    for (const m of hole.movers) {
      // The mesh's children are built in absolute coordinates for the rect at
      // t = 0; the group is then offset by the difference each frame.
      const base = moverRect(m, 0);
      const mesh = this.wallMesh(hole, base, WALL_H, wood, woodCap, 8);
      this.movers.push({ def: m, mesh, bx: base.x + base.w / 2, by: base.y + base.h / 2 });
      g.add(mesh);
    }

    for (const p of hole.posts) g.add(this.postMesh(hole, p));

    g.add(this.cupMesh(hole));
    g.add(this.flagMesh(hole));

    for (const r of hole.water) {
      const mesh = this.waterMesh(hole, r);
      this.water.push(mesh);
      g.add(mesh);
    }

    // Ball.
    this.ball = new THREE.Mesh(
      new THREE.SphereGeometry(BALL_R, 32, 24),
      new THREE.MeshStandardMaterial({ map: this.ballTex, roughness: 0.34, metalness: 0.02 }),
    );
    this.ball.castShadow = true;
    if (this.ballColor) this.ball.material.color.set(this.ballColor);
    this.ballSpin = new THREE.Quaternion();
    this.lastRoll = 0;
    g.add(this.ball);

    // Aim guide: a run of dots laid on the turf, plus a head.
    this.aimMat = new THREE.MeshBasicMaterial({ color: 0x8fe39a, transparent: true, opacity: 0.95 });
    this.aimDots = new THREE.InstancedMesh(new THREE.CircleGeometry(3.4, 12), this.aimMat, AIM_DOTS);
    this.aimDots.frustumCulled = false;
    g.add(this.aimDots);
    // Games Hub: the putt line (where this putt will roll), shown after a right answer.
    this.pathMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
    this.pathDots = new THREE.InstancedMesh(new THREE.CircleGeometry(2.6, 10), this.pathMat, PATH_DOTS);
    this.pathDots.frustumCulled = false;
    this.pathDots.count = 0;
    g.add(this.pathDots);
    this.aimHead = new THREE.Mesh(new THREE.ConeGeometry(7.5, 17, 14), this.aimMat);
    this.aimHead.rotation.x = Math.PI / 2; // cone points along +y before yaw
    g.add(this.aimHead);

    // Confetti. One instanced mesh, resized never — the burst count is capped
    // by the game, and unused instances are parked out of sight.
    this.confetti = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1, 0.34),
      new THREE.MeshStandardMaterial({ roughness: 0.6 }),
      MAX_PARTICLES,
    );
    this.confetti.frustumCulled = false;
    this.confetti.count = 0;
    g.add(this.confetti);
  }

  buildGround(hole) {
    const pos = [];
    const uv = [];
    const idx = [];
    for (let j = 0; j <= SEG_Y; j++) {
      for (let i = 0; i <= SEG_X; i++) {
        const x = (i / SEG_X) * W;
        const y = (j / SEG_Y) * H;
        pos.push(x, y, terrainZ(hole, x, y));
        uv.push(i / SEG_X, 1 - j / SEG_Y);
      }
    }
    // Drop the quads over the cup so the hole is a real hole. The ragged edge
    // this leaves is covered by the rim ring.
    const nearCup = (i, j) => {
      const x = (i / SEG_X) * W;
      const y = (j / SEG_Y) * H;
      return Math.hypot(x - hole.cup.x, y - hole.cup.y) < CUP_R;
    };
    for (let j = 0; j < SEG_Y; j++) {
      for (let i = 0; i < SEG_X; i++) {
        if (nearCup(i, j) || nearCup(i + 1, j) || nearCup(i, j + 1) || nearCup(i + 1, j + 1)) continue;
        const a = j * (SEG_X + 1) + i;
        const b = a + 1;
        const cc = a + SEG_X + 1;
        const d = cc + 1;
        idx.push(a, b, d, a, d, cc);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ map: this.tex(paintTurf(hole), false), roughness: 0.97 }),
    );
    mesh.receiveShadow = true;
    return mesh;
  }

  wallMesh(hole, r, height, side, cap, sink) {
    const { lo, hi } = spanUnder(hole, r);
    const total = height + (hi - lo) + sink;
    const group = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(r.w, r.h, total), side);
    body.position.set(r.x + r.w / 2, r.y + r.h / 2, lo - sink + total / 2);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    const top = new THREE.Mesh(new THREE.BoxGeometry(r.w - 3, r.h - 3, 4), cap);
    top.position.set(r.x + r.w / 2, r.y + r.h / 2, hi + height + 1);
    group.add(top);
    group.userData.height = hi + height;
    return group;
  }

  postMesh(hole, p) {
    const z = terrainZ(hole, p.x, p.y);
    const group = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(p.r, p.r, WALL_H + 10, 30),
      new THREE.MeshStandardMaterial({ color: 0xc9524b, roughness: 0.55 }),
    );
    body.rotation.x = Math.PI / 2; // cylinders are y-axis by default
    body.position.set(p.x, p.y, z - 8 + (WALL_H + 10) / 2);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(p.r * 1.04, p.r * 1.04, 7, 30),
      new THREE.MeshStandardMaterial({ color: 0xefe9e2, roughness: 0.6 }),
    );
    band.rotation.x = Math.PI / 2;
    band.position.set(p.x, p.y, z + WALL_H - 7);
    group.add(band);
    return group;
  }

  cupMesh(hole) {
    const z = terrainZ(hole, hole.cup.x, hole.cup.y);
    const group = new THREE.Group();
    const dark = new THREE.MeshStandardMaterial({ color: 0x0e1410, roughness: 1, side: THREE.DoubleSide });
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(CUP_R, CUP_R, CUP_DEPTH, 40, 1, true), dark);
    wall.rotation.x = Math.PI / 2;
    wall.position.set(hole.cup.x, hole.cup.y, z - CUP_DEPTH / 2);
    group.add(wall);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(CUP_R, 40), dark);
    floor.position.set(hole.cup.x, hole.cup.y, z - CUP_DEPTH);
    group.add(floor);
    const rim = new THREE.Mesh(
      new THREE.RingGeometry(CUP_R, CUP_R + 7, 44),
      new THREE.MeshStandardMaterial({ color: 0xf2f5ec, roughness: 0.75 }),
    );
    rim.position.set(hole.cup.x, hole.cup.y, z + 0.4);
    group.add(rim);
    return group;
  }

  flagMesh(hole) {
    const z = terrainZ(hole, hole.cup.x, hole.cup.y);
    const group = new THREE.Group();
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 1.8, 132, 10),
      new THREE.MeshStandardMaterial({ color: 0xeef2e8, roughness: 0.5 }),
    );
    pole.rotation.x = Math.PI / 2;
    pole.position.set(hole.cup.x, hole.cup.y, z + 66);
    pole.castShadow = true;
    group.add(pole);

    const cloth = new THREE.Mesh(
      new THREE.PlaneGeometry(46, 26, 12, 4),
      new THREE.MeshStandardMaterial({ color: 0xe8504b, roughness: 0.8, side: THREE.DoubleSide }),
    );
    cloth.geometry.translate(23, 0, 0); // hinge at the pole
    cloth.rotation.set(Math.PI / 2, 0, 0);
    cloth.position.set(hole.cup.x, hole.cup.y, z + 112);
    cloth.castShadow = true;
    this.cloth = cloth;
    this.clothRest = cloth.geometry.attributes.position.array.slice();
    group.add(cloth);
    return group;
  }

  waterMesh(hole, r) {
    const geo = new THREE.PlaneGeometry(r.w - 6, r.h - 6, 26, 20);
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: 0x2f86c4, roughness: 0.08, metalness: 0.35,
        transparent: true, opacity: 0.82,
      }),
    );
    mesh.position.set(r.x + r.w / 2, r.y + r.h / 2, terrainZ(hole, r.x + r.w / 2, r.y + r.h / 2) + 1.6);
    mesh.userData.rest = geo.attributes.position.array.slice();
    mesh.receiveShadow = true;
    return mesh;
  }

  // ---- per-frame ----------------------------------------------------------

  update(world, view) {
    const t = world.t;
    const hole = world.hole;

    for (const { def, mesh, bx, by } of this.movers) {
      const r = moverRect(def, t);
      mesh.position.set(r.x + r.w / 2 - bx, r.y + r.h / 2 - by, 0);
    }

    for (const w of this.water) {
      const p = w.geometry.attributes.position;
      const rest = w.userData.rest;
      for (let i = 0; i < p.count; i++) {
        const x = rest[i * 3];
        const y = rest[i * 3 + 1];
        p.array[i * 3 + 2] = Math.sin(x / 22 + t * 2.1) * 1.5 + Math.cos(y / 17 - t * 1.6) * 1.2;
      }
      p.needsUpdate = true;
      w.geometry.computeVertexNormals();
    }

    if (this.cloth) {
      const p = this.cloth.geometry.attributes.position;
      const rest = this.clothRest;
      for (let i = 0; i < p.count; i++) {
        const f = rest[i * 3] / 46;
        p.array[i * 3 + 2] = Math.sin(t * 6 + f * 5.5) * 5 * f;
        p.array[i * 3 + 1] = rest[i * 3 + 1] + Math.sin(t * 5 + f * 4) * 2.2 * f;
      }
      p.needsUpdate = true;
      this.cloth.geometry.computeVertexNormals();
    }

    // Ball. `view.sink` drops it into the cup once it is holed.
    const b = world.ball;
    // Height is derived here rather than stored on the ball, so it cannot be
    // left behind by anything that moves the ball outside a simulation step.
    this.ball.position.set(b.x, b.y, terrainZ(hole, b.x, b.y) + BALL_R - (view.sink || 0));
    // Roll is driven by distance travelled, which the simulation accumulates,
    // not by frame time — so the ball turns by the same amount per metre at any
    // frame rate, and not at all while frames are being withheld.
    const rolled = b.roll - this.lastRoll;
    if (rolled > 0.0001) {
      const sp = Math.hypot(b.vx, b.vy);
      if (sp > 1) {
        SCRATCH_V.set(-b.vy, b.vx, 0).normalize();
        SCRATCH_Q.setFromAxisAngle(SCRATCH_V, rolled / BALL_R);
        this.ballSpin.premultiply(SCRATCH_Q);
        this.ball.quaternion.copy(this.ballSpin);
      }
    }
    this.lastRoll = b.roll;

    // Confetti and splashes.
    const parts = world.particles;
    const n = Math.min(parts.length, MAX_PARTICLES);
    this.confetti.count = n;
    for (let i = 0; i < n; i++) {
      const p = parts[i];
      SCRATCH_Q.setFromEuler(SCRATCH_E.set(p.spin, p.spin * 0.7, p.spin * 1.3));
      SCRATCH_S.setScalar(p.size);
      SCRATCH_V.set(p.x, p.y, p.z);
      SCRATCH_M.compose(SCRATCH_V, SCRATCH_Q, SCRATCH_S);
      this.confetti.setMatrixAt(i, SCRATCH_M);
      SCRATCH_C.set(p.color);
      this.confetti.setColorAt(i, SCRATCH_C);
    }
    if (n) {
      this.confetti.instanceMatrix.needsUpdate = true;
      if (this.confetti.instanceColor) this.confetti.instanceColor.needsUpdate = true;
    }

    // Aim guide.
    const show = view.aiming;
    this.aimDots.visible = show;
    this.aimHead.visible = show;
    if (show) {
      const { angle, power } = view.aim;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const len = 46 + power * 168;
      const col = powerColor(power);
      this.aimMat.color.setHex(col);
      const m = new THREE.Matrix4();
      for (let i = 0; i < AIM_DOTS; i++) {
        const d = BALL_R + 10 + (i / (AIM_DOTS - 1)) * len;
        const x = b.x + dx * d;
        const y = b.y + dy * d;
        m.makeTranslation(x, y, terrainZ(hole, x, y) + 1.2);
        this.aimDots.setMatrixAt(i, m);
      }
      this.aimDots.instanceMatrix.needsUpdate = true;
      const hx = b.x + dx * (BALL_R + 22 + len);
      const hy = b.y + dy * (BALL_R + 22 + len);
      this.aimHead.position.set(hx, hy, terrainZ(hole, hx, hy) + 2);
      this.aimHead.rotation.set(Math.PI / 2, 0, angle - Math.PI / 2);
    }
  }

  /** Games Hub: dots along the putt line ([{x, y}] on the turf), or none. */
  setPath(points) {
    if (!this.pathDots) return;
    const pts = points || [];
    const n = Math.min(PATH_DOTS, pts.length);
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      m.makeTranslation(p.x, p.y, terrainZ(this.hole, p.x, p.y) + 1.6);
      this.pathDots.setMatrixAt(i, m);
    }
    this.pathDots.count = n;
    this.pathDots.instanceMatrix.needsUpdate = true;
  }

  /** Games Hub: the golf ball's colour (the dimples stay). */
  setBallColor(hex) {
    this.ballColor = hex;
    if (this.ball) this.ball.material.color.set(hex);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  resize(w, h, dpr) {
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  dispose() {
    const g = this.holeGroup;
    g.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          if (m.map && m.map !== this.ballTex) m.map.dispose();
          m.dispose();
        }
      }
    });
    g.clear();
  }
}
