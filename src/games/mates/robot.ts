/** Zip and Zap: chunky magnet robots built from simple shapes, their hats, and how they run, jump, hang and cheer. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Seat } from '../../../shared/duo/types';
import { F } from '../../../shared/mates/duo';

export const SEAT = [
  { main: '#ff8a1f', dark: '#c4560a', light: '#ffd09a', css: '#c4560a' },
  { main: '#2f8fff', dark: '#1657b8', light: '#a9d3ff', css: '#1657b8' },
] as const;

export interface Moves { speed: number; vy: number; f: number; dt: number; t: number; cheer: boolean }

const std = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.08, ...o });
const box = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 3, r);

/** Seat 0 wears a triangle and seat 1 a circle, so nobody needs to tell orange from blue. */
export function badge(seat: Seat, r: number): THREE.BufferGeometry {
  return seat === 0 ? new THREE.CircleGeometry(r * 1.15, 3, Math.PI / 2) : new THREE.CircleGeometry(r, 24);
}

export class Robot {
  readonly root = new THREE.Group();
  private tilt = new THREE.Group();
  private body = new THREE.Group();
  private head = new THREE.Group();
  private legs: THREE.Group[] = [];
  private arms: THREE.Group[] = [];
  private eyes: THREE.Mesh[] = [];
  private magnet = new THREE.Group();
  private tips: THREE.MeshStandardMaterial;
  private hat: THREE.Object3D | null = null;
  private hatNo = -1;
  private step = 0;
  private squash = 0;
  private wasGround = true;
  private stood = 0;

  constructor(readonly seat: Seat) {
    const c = SEAT[seat];
    const main = std(c.main);
    const dark = std(c.dark);
    const grey = std('#59606e', { metalness: 0.3 });
    const white = std('#fff6e8');
    const screen = std('#16202e', { roughness: 0.2 });
    const glow = new THREE.MeshBasicMaterial({ color: '#9dfcff' });
    this.tips = std('#f4f6fb', { emissive: '#9fe8ff', emissiveIntensity: 0 });
    const add = (to: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
      const o = new THREE.Mesh(g, m);
      o.position.set(x, y, z);
      o.castShadow = true;
      to.add(o);
      return o;
    };
    this.root.add(this.tilt);
    this.tilt.add(this.body);
    add(this.body, box(0.78, 0.6, 0.6, 0.2), main, 0, 0.62, 0);
    add(this.body, box(0.82, 0.14, 0.64, 0.06), dark, 0, 0.42, 0);
    // The pack on its back, which is what a pupil sees most.
    add(this.body, box(0.52, 0.44, 0.2, 0.08), white, 0, 0.66, 0.36);
    add(this.body, badge(seat, 0.14), new THREE.MeshBasicMaterial({ color: c.main }), 0, 0.66, 0.465);
    // Head, face to the front (-z).
    this.head.position.y = 0.94;
    this.body.add(this.head);
    add(this.head, box(0.92, 0.6, 0.72, 0.24), main, 0, 0.28, 0);
    add(this.head, box(0.74, 0.42, 0.12, 0.05), screen, 0, 0.28, -0.33);
    for (const s of [-1, 1]) {
      this.eyes.push(add(this.head, new THREE.CapsuleGeometry(0.062, 0.07, 3, 10), glow, s * 0.17, 0.32, -0.385));
      add(this.head, new THREE.CylinderGeometry(0.13, 0.13, 0.12, 16).rotateZ(Math.PI / 2), dark, s * 0.49, 0.28, 0);
    }
    add(this.head, new THREE.TorusGeometry(0.09, 0.022, 6, 12, Math.PI).rotateZ(Math.PI), glow, 0, 0.22, -0.392);
    // The horseshoe magnet on top.
    const red = std('#e5342b', { roughness: 0.3 });
    add(this.magnet, new THREE.TorusGeometry(0.2, 0.085, 10, 20, Math.PI).rotateZ(Math.PI), red, 0, 0.26, 0);
    for (const s of [-1, 1]) {
      add(this.magnet, new THREE.CylinderGeometry(0.085, 0.085, 0.12, 12), red, s * 0.2, 0.32, 0);
      add(this.magnet, new THREE.CylinderGeometry(0.088, 0.088, 0.12, 12), this.tips, s * 0.2, 0.43, 0);
    }
    this.magnet.position.y = 0.55;
    this.head.add(this.magnet);
    for (const s of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(s * 0.2, 0.36, 0);
      add(leg, new THREE.CylinderGeometry(0.09, 0.1, 0.2, 10), grey, 0, -0.12, 0);
      add(leg, box(0.27, 0.18, 0.38, 0.08), dark, 0, -0.27, -0.04);
      this.body.add(leg);
      this.legs.push(leg);
      const arm = new THREE.Group();
      arm.position.set(s * 0.44, 0.78, 0);
      add(arm, new THREE.CapsuleGeometry(0.075, 0.2, 3, 8), grey, s * 0.04, -0.14, 0);
      add(arm, new THREE.SphereGeometry(0.13, 14, 10), dark, s * 0.05, -0.33, 0);
      this.body.add(arm);
      this.arms.push(arm);
    }
  }

  wear(n: number) {
    if (n === this.hatNo) return;
    this.hatNo = n;
    if (this.hat) this.head.remove(this.hat);
    this.hat = n ? makeHat(n) : null;
    if (this.hat) {
      // The hat sits on the magnet's curve, tipped a little to one side.
      this.hat.position.set(0, 0.98, 0);
      this.hat.rotation.z = -0.1;
      this.head.add(this.hat);
    }
  }

  /** Moves the parts for one frame. */
  pose(m: Moves) {
    const ground = (m.f & F.ground) > 0;
    const hang = (m.f & F.hang) > 0;
    const fly = (m.f & F.fly) > 0;
    if (ground && !this.wasGround) this.squash = 1;
    this.wasGround = ground;
    this.squash = Math.max(0, this.squash - m.dt * 6);
    const run = ground ? Math.min(1, m.speed / 7) : 0;
    this.step += m.dt * (4 + m.speed * 1.75);
    this.stood = run > 0.05 || !ground ? 0 : this.stood + m.dt;
    const s = Math.sin(this.step);
    const bounce = Math.abs(Math.cos(this.step)) * 0.09 * run;
    const idle = Math.sin(m.t * 2.4) * 0.015 * (1 - run);
    const cheer = m.cheer && ground;
    this.body.position.y = bounce + idle + (cheer ? Math.abs(Math.sin(m.t * 7)) * 0.35 : 0);
    const wide = 1 + this.squash * 0.2;
    this.body.scale.set(wide, (1 - this.squash * 0.24) * (1 + (ground ? 0 : Math.max(-0.08, Math.min(0.12, m.vy * 0.012)))), wide);
    this.tilt.rotation.x = fly ? -1 : hang ? 0 : -0.2 * run;
    this.legs.forEach((leg, i) => {
      const k = i ? -1 : 1;
      leg.rotation.x = ground ? s * k * 0.95 * run : hang ? Math.sin(m.t * 3 + i) * 0.35 : 0.5 * k + 0.15;
    });
    this.arms.forEach((arm, i) => {
      const k = i ? -1 : 1;
      const out = i ? 1 : -1;
      if (hang || fly || m.f & F.magnet || cheer) {
        arm.rotation.x = 0;
        arm.rotation.z = out * (cheer ? 2.6 + Math.sin(m.t * 14) * 0.3 : 2.7);
      } else {
        arm.rotation.x = ground ? -s * k * 0.95 * run : 0;
        arm.rotation.z = out * (ground ? 0.16 : 1.25);
      }
    });
    // Left standing, it looks round at whoever is watching.
    const look = this.stood > 2.5 ? Math.PI * 0.75 * Math.min(1, (this.stood - 2.5) * 3) * (Math.sin(this.stood * 0.5) > 0 ? 1 : -1) : 0;
    this.head.rotation.y += (look - this.head.rotation.y) * Math.min(1, m.dt * 6);
    this.head.rotation.z = run * s * 0.05;
    const blink = m.t % 3.3 < 0.12 ? 0.1 : 1;
    for (const e of this.eyes) e.scale.y = blink;
    this.tips.emissiveIntensity = m.f & F.magnet ? 1.1 + Math.sin(m.t * 18) * 0.4 : 0;
    this.magnet.scale.setScalar(m.f & F.magnet ? 1.25 + Math.sin(m.t * 18) * 0.05 : 1);
    if (this.hatNo === 4 && this.hat) this.hat.children[1].rotation.y += m.dt * (4 + m.speed * 3 + (ground ? 0 : 20));
  }

  close() {
    this.root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    });
  }
}

/** The hats, in the order of HATS (shared/mates/save.ts). */
function makeHat(n: number): THREE.Object3D {
  const g = new THREE.Group();
  const add = (geo: THREE.BufferGeometry, color: string, y: number, x = 0, z = 0, o: THREE.MeshStandardMaterialParameters = {}) => {
    const m = new THREE.Mesh(geo, std(color, o));
    m.position.set(x, y, z);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const cyl = (a: number, b: number, h: number, s = 20) => new THREE.CylinderGeometry(a, b, h, s);
  const ball = (r: number) => new THREE.SphereGeometry(r, 16, 12);
  if (n === 1) {
    add(cyl(0.02, 0.26, 0.5), '#ff4fa0', 0.25);
    add(cyl(0.13, 0.19, 0.09), '#ffe14d', 0.2);
    add(ball(0.09), '#fff', 0.52);
  } else if (n === 2) {
    add(new THREE.SphereGeometry(0.33, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#2fb36b', 0);
    add(box(0.46, 0.05, 0.34, 0.02), '#1d7a47', 0.03, 0, -0.38);
    add(ball(0.05), '#fff', 0.33);
  } else if (n === 3) {
    add(cyl(0.025, 0.025, 0.22), '#3fa34d', 0.1);
    for (let i = 0; i < 6; i++) add(ball(0.11), '#ff6fb0', 0.3 + Math.sin((i * Math.PI) / 3) * 0.16, Math.cos((i * Math.PI) / 3) * 0.16);
    add(ball(0.1), '#ffd23f', 0.3, 0, 0.03);
  } else if (n === 4) {
    add(new THREE.SphereGeometry(0.3, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#ffcf33', 0);
    const p = new THREE.Group();
    for (const s of [0, 1]) {
      const m = new THREE.Mesh(box(0.8, 0.03, 0.12, 0.01), std(s ? '#e5342b' : '#2f8fff'));
      m.rotation.y = (s * Math.PI) / 2;
      p.add(m);
    }
    p.position.y = 0.42;
    g.add(p);
    add(cyl(0.025, 0.025, 0.16), '#59606e', 0.35);
  } else if (n === 5) {
    add(new THREE.SphereGeometry(0.34, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#8e63d6', 0.04);
    add(new THREE.TorusGeometry(0.31, 0.075, 8, 22).rotateX(Math.PI / 2), '#fff', 0.05);
    add(ball(0.12), '#fff', 0.42);
  } else if (n === 6) {
    add(cyl(0.25, 0.24, 0.24), '#fff', 0.12);
    for (let i = 0; i < 6; i++) add(ball(0.17), '#fff', 0.34, Math.cos((i * Math.PI) / 3) * 0.18, Math.sin((i * Math.PI) / 3) * 0.18);
    add(ball(0.2), '#fff', 0.4);
  } else if (n === 7) {
    add(cyl(0.24, 0.28, 0.24), '#252a35', 0.12);
    for (const s of [-1, 1]) {
      const brim = add(box(0.86, 0.3, 0.05, 0.02), '#252a35', 0.16, 0, s * 0.27);
      brim.rotation.x = s * 0.25;
    }
    add(ball(0.09), '#fff', 0.18, 0, 0.32);
    for (const s of [-1, 1]) add(ball(0.05), '#fff', 0.08, s * 0.12, 0.31);
  } else if (n === 8) {
    add(box(0.62, 0.06, 0.62, 0.02), '#ff6a13', 0.02);
    add(cyl(0.05, 0.24, 0.6), '#ff6a13', 0.33);
    add(cyl(0.125, 0.185, 0.15), '#fff', 0.36);
  } else if (n === 9) {
    add(cyl(0.44, 0.44, 0.05, 26), '#4b3bb5', 0.02);
    add(cyl(0.02, 0.28, 0.72), '#4b3bb5', 0.37);
    add(cyl(0.255, 0.285, 0.09), '#ffd23f', 0.09);
    for (const [x, y, z] of [[0.1, 0.35, 0.17], [-0.12, 0.25, 0.2], [0.12, 0.3, -0.18]]) add(new THREE.OctahedronGeometry(0.055), '#ffe88a', y, x, z);
  } else if (n === 10) {
    const gold = { metalness: 0.55, roughness: 0.25 };
    add(new THREE.CylinderGeometry(0.29, 0.27, 0.2, 24, 1, true), '#ffc72e', 0.1, 0, 0, { ...gold, side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) {
      const x = Math.cos((i * Math.PI) / 3) * 0.28;
      const z = Math.sin((i * Math.PI) / 3) * 0.28;
      add(new THREE.ConeGeometry(0.08, 0.2, 8), '#ffc72e', 0.28, x, z, gold);
      add(ball(0.045), i % 2 ? '#e5342b' : '#2f8fff', 0.4, x, z);
    }
  }
  return g;
}
