/** The twelve silly cars and the two drivers (Rusty the fox and Dot the penguin), all made of simple shapes. Forward is +z. */
import * as THREE from 'three';
import type { Seat } from '../../../shared/duo/types';
import { ball, bar, box, cone, join, lump, ring, solid, tube } from './looks';

interface Made { body: THREE.BufferGeometry[]; seat: number; back: number; wheel: string; r?: number }
type Make = () => Made;
const half = (r: number, sx: number, sy: number, sz: number, y: number, c: string) => solid(new THREE.SphereGeometry(r, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(sx, sy, sz).translate(0, y, 0), c);
const lamps = (x: number, y: number, z: number) => [ball(0.17, x, y, z, '#fff6c0'), ball(0.17, -x, y, z, '#fff6c0')];
const buggy = (paint: string, trim: string): Made => ({
  body: [
    box(1.7, 0.42, 3.3, 0, 0.62, 0, paint), solid(new THREE.CylinderGeometry(0.72, 0.85, 1.05, 4).rotateY(Math.PI / 4).rotateX(Math.PI / 2).scale(1.15, 0.42, 1).translate(0, 0.98, 1.05), paint), box(1.5, 0.75, 0.35, 0, 1.1, -0.75, trim),
    box(0.5, 0.04, 3.32, 0, 0.85, 0, trim), ...lamps(0.58, 0.95, 1.6), bar(0.07, 1.5, 0, 1.9, -0.85, '#2b3350', 'x'), tube(0.07, 0.07, 1.3, 0.72, 1.3, -0.85, '#2b3350'), tube(0.07, 0.07, 1.3, -0.72, 1.3, -0.85, '#2b3350'),
    box(1.8, 0.16, 0.3, 0, 0.5, 1.75, '#dfe6f4'), bar(0.12, 0.5, 0.4, 0.55, -1.75, '#8a94ab', 'z'), bar(0.12, 0.5, -0.4, 0.55, -1.75, '#8a94ab', 'z'),
  ], seat: 0.86, back: -0.1, wheel: '#ffffff',
});

const MAKE: readonly Make[] = [
  () => buggy('#f0432f', '#ffd23f'),
  () => ({ body: [half(1.35, 0.78, 0.72, 1.35, 1.35, '#ffffff'), solid(new THREE.TorusGeometry(1.35, 0.13, 8, 28).rotateX(Math.PI / 2).scale(0.78, 1, 1.35).translate(0, 1.38, 0), '#dfe9f5'), solid(new THREE.CylinderGeometry(1.28, 1.28, 0.06, 28).scale(0.76, 1, 1.33).translate(0, 1.12, 0), '#8fd8ff'),
    ...[[0.5, 1.3], [-0.4, 1.4], [0.1, 1.55], [0.6, -1.3], [-0.5, -1.4], [0, -1.5]].map(([x, z], i) => ball(0.26 + (i % 3) * 0.06, x, 1.3, z, '#f4fbff')), tube(0.07, 0.07, 0.8, 0, 1.6, 1.75, '#c9a03a'), bar(0.07, 0.5, 0, 2, 1.55, '#c9a03a', 'z')], seat: 0.78, back: -0.1, wheel: '#ffd23f' }),
  () => ({ body: [box(1.05, 0.75, 1.7, 0, 1.05, 0.95, '#3fae3f'), box(1.6, 0.4, 1.5, 0, 0.8, -0.7, '#3fae3f'), box(1.5, 0.8, 0.25, 0, 1.3, -1.35, '#2f8a34'), box(0.9, 0.6, 0.08, 0, 1.05, 1.83, '#ffe14d'), tube(0.09, 0.09, 1, 0.3, 1.85, 1.2, '#39425c'), tube(0.14, 0.09, 0.2, 0.3, 2.4, 1.2, '#39425c'), ...lamps(0.42, 1.25, 1.85),
    ...[1, -1].map((x) => solid(new THREE.CylinderGeometry(0.95, 0.95, 0.4, 20, 1, false, Math.PI, Math.PI).rotateZ(Math.PI / 2).translate(x * 1.02, 0.85, -0.95), '#ffe14d'))], seat: 1, back: -0.45, wheel: '#ffe14d', r: 0.52 }),
  () => ({ body: [
    ...Array.from({ length: 9 }, (_, i) => { const k = (i - 4) / 4; return ball(0.86 - Math.abs(k) * 0.42, 0, 0.75 + k * k * 1, k * 2, i % 8 ? '#ffd829' : '#7a5a24', 1.05, 0.7, 0.9); }), box(1.2, 0.12, 1.3, 0, 1.24, -0.2, '#fff3b0'),
  ], seat: 0.98, back: -0.2, wheel: '#7ad14a' }),
  () => ({ body: [half(1.3, 0.8, 0.85, 1.35, 1.35, '#ffd829'), solid(new THREE.TorusGeometry(1.26, 0.16, 8, 26).rotateX(Math.PI / 2).scale(0.8, 1, 1.35).translate(0, 1.35, 0), '#ffe45c'), ball(0.72, 0, 2.15, 1.5, '#ffd829'), cone(0.36, 0.6, 0, 2.05, 2.35, '#ff8a1f', 10).rotateX(0), ball(0.13, 0.36, 2.35, 2.02, '#1f2a44'), ball(0.13, -0.36, 2.35, 2.02, '#1f2a44'), cone(0.4, 0.9, 0, 1.75, -1.9, '#ffe45c')], seat: 0.8, back: -0.45, wheel: '#ff8a1f' }),
  () => ({ body: [ball(0.95, 0, 0.95, 1, '#8a4b2a', 0.95, 0.72, 1.15), box(1.6, 0.22, 3.4, 0, 0.42, 0.1, '#4a2a1a'), tube(0.98, 0.9, 1, 0, 1.05, -0.65, '#a55a33', 18), ring(0.97, 0.12, 0, 0, 0, '#e8b15c', 24).rotateX(Math.PI / 2).translate(0, 1.55, -0.65), ...[0.45, 0.85, 1.25].map((z) => bar(0.06, 0.8, 0, 1.6 - (z - 0.45) * 0.35, z, '#ffe9b0', 'x'))], seat: 0.85, back: -0.65, wheel: '#e8b15c' }),
  () => ({ body: [bar(0.55, 3.6, 0.55, 0.95, 0, '#e8a55a', 'z', 14), bar(0.55, 3.6, -0.55, 0.95, 0, '#e8a55a', 'z', 14), bar(0.42, 4.1, 0, 1.2, 0, '#d8452f', 'z', 14), ball(0.42, 0, 1.2, 2.05, '#d8452f'), ball(0.42, 0, 1.2, -2.05, '#d8452f'), ...Array.from({ length: 9 }, (_, i) => ball(0.14, i % 2 ? 0.2 : -0.2, 1.62, 1.8 - i * 0.12 - (i > 4 ? 1.9 : 0), '#ffd829'))], seat: 1.02, back: -0.1, wheel: '#ffd829' }),
  () => ({ body: [solid(new THREE.CylinderGeometry(1.4, 0.9, 1.2, 22).translate(0, 1.1, 0), '#ff8ab8'), ring(1.38, 0.1, 0, 0, 0, '#ffffff', 26).rotateX(Math.PI / 2).translate(0, 1.7, 0), solid(new THREE.CylinderGeometry(1.32, 1.3, 0.06, 22).translate(0, 1.5, 0), '#a5663a'), solid(new THREE.TorusGeometry(0.45, 0.13, 8, 16).rotateY(Math.PI / 2).translate(0, 1.15, -1.55), '#ff8ab8'), tube(1.7, 1.2, 0.18, 0, 0.45, 0, '#ffffff', 26), ...[0, 1.3, 2.6, 3.9, 5.2].map((a) => ball(0.2, Math.sin(a) * 1.2, 1.1, Math.cos(a) * 1.2, '#fff3b0'))], seat: 0.95, back: 0, wheel: '#ffffff' }),
  () => ({ body: [bar(0.85, 2.8, 0, 1.05, -0.1, '#eef3ff', 'z', 18), solid(new THREE.ConeGeometry(0.85, 1.3, 18).rotateX(Math.PI / 2).translate(0, 1.05, 1.95), '#e8342f'), ...[0.95, -0.95].map((x) => box(0.7, 0.12, 0.9, x, 0.9, -1.1, '#e8342f')), box(0.12, 0.9, 0.9, 0, 2, -1.2, '#e8342f'), bar(0.6, 0.4, 0, 1.05, -1.65, '#5a6480', 'z', 14, 0.45), ball(0.24, 0.8, 1.2, 0.9, '#5fd8ff'), ball(0.24, -0.8, 1.2, 0.9, '#5fd8ff'), box(1.2, 0.1, 1.2, 0, 1.86, -0.15, '#5a6480')], seat: 1.35, back: -0.15, wheel: '#e8342f' }),
  () => ({ body: [half(1.3, 0.85, 0.85, 1.35, 1.4, '#2f9c3f'), solid(new THREE.CylinderGeometry(1.3, 1.3, 0.1, 26).scale(0.85, 1, 1.35).translate(0, 1.4, 0), '#e8ffd8'), solid(new THREE.CylinderGeometry(1.15, 1.15, 0.12, 26).scale(0.85, 1, 1.35).translate(0, 1.42, 0), '#ff4f5f'), ...Array.from({ length: 10 }, (_, i) => ball(0.08, Math.sin(i * 0.63) * 0.8, 1.5, Math.cos(i * 0.63) * 1.3, '#2b1a1a', 1, 0.6, 1.5))], seat: 1.1, back: -0.1, wheel: '#8fe05a' }),
  () => ({ body: [ball(1.05, 0, 1.1, -0.2, '#8a5fe0', 0.9, 0.72, 1.45), ball(0.62, 0, 2.1, 1.65, '#8a5fe0', 0.95, 0.85, 1.25), tube(0.45, 0.6, 1.1, 0, 1.65, 1.15, '#8a5fe0'), ball(0.13, 0.4, 2.45, 1.95, '#ffffff'), ball(0.13, -0.4, 2.45, 1.95, '#ffffff'), ball(0.07, 0.43, 2.47, 2.05, '#1f2a44'), ball(0.07, -0.43, 2.47, 2.05, '#1f2a44'), cone(0.42, 1.5, 0, 0, 0, '#8a5fe0').rotateX(-Math.PI / 2).translate(0, 1.15, -2.2), ...[-0.9, -1.3, -1.7].map((z, i) => cone(0.22, 0.5, 0, 1.95 - i * 0.2, z, '#ffd23f', 4)), box(1.2, 0.1, 1.2, 0, 1.78, -0.15, '#6a44c0')], seat: 1.3, back: -0.15, wheel: '#ffd23f' }),
  () => { const m = buggy('#ffc21f', '#fff3b0'); m.body.push(...[-0.5, 0, 0.5].map((x) => cone(0.16, 0.5, x, 2.2, -0.85, '#ffe45c', 4)), lump(0.13, 0, 2.55, -0.85, '#e8342f')); return m; },
];
export const CAR_MAKERS = MAKE.length;

/** One driver, sitting. Seat 0 is Rusty the fox, seat 1 is Dot the penguin. */
function animal(seat: Seat): { body: THREE.BufferGeometry; head: THREE.BufferGeometry; arm: THREE.BufferGeometry } {
  if (seat === 0) {
    return {
      body: join([ball(0.4, 0, 0.42, 0, '#f07a1f', 1, 1.15, 0.9), ball(0.27, 0, 0.42, 0.18, '#fff0dc', 1, 1.2, 0.8), solid(new THREE.TorusGeometry(0.26, 0.09, 8, 14).rotateX(Math.PI / 2).translate(0, 0.82, 0), '#e8342f')]),
      head: join([ball(0.44, 0, 0.3, 0, '#f07a1f', 1.08, 0.95, 0.95), ball(0.24, 0, 0.18, 0.33, '#fff0dc', 1.1, 0.8, 1), ball(0.08, 0, 0.25, 0.58, '#2b1a1a'), cone(0.19, 0.42, 0.28, 0.74, 0, '#f07a1f', 4), cone(0.19, 0.42, -0.28, 0.74, 0, '#f07a1f', 4), cone(0.1, 0.24, 0.28, 0.7, 0.06, '#fff0dc', 4), cone(0.1, 0.24, -0.28, 0.7, 0.06, '#fff0dc', 4), ball(0.08, 0.18, 0.4, 0.38, '#1f2a44'), ball(0.08, -0.18, 0.4, 0.38, '#1f2a44'), ball(0.03, 0.2, 0.43, 0.45, '#ffffff'), ball(0.03, -0.16, 0.43, 0.45, '#ffffff')]),
      arm: join([bar(0.11, 0.55, 0, 0, 0.27, '#f07a1f', 'z'), ball(0.14, 0, 0, 0.56, '#4a2a1a')]),
    };
  }
  return {
    body: join([ball(0.42, 0, 0.42, 0, '#2f5fd0', 1, 1.15, 0.9), ball(0.33, 0, 0.42, 0.15, '#ffffff', 1, 1.2, 0.8), solid(new THREE.TorusGeometry(0.27, 0.09, 8, 14).rotateX(Math.PI / 2).translate(0, 0.84, 0), '#ffd23f')]),
    head: join([ball(0.42, 0, 0.3, 0, '#2f5fd0', 1.05, 1, 1), ball(0.3, 0.13, 0.27, 0.17, '#ffffff', 0.9, 1, 1), ball(0.3, -0.13, 0.27, 0.17, '#ffffff', 0.9, 1, 1), solid(new THREE.ConeGeometry(0.13, 0.32, 8).rotateX(Math.PI / 2).translate(0, 0.22, 0.56), '#ff9a1f'), ball(0.08, 0.17, 0.38, 0.41, '#1f2a44'), ball(0.08, -0.17, 0.38, 0.41, '#1f2a44'), ball(0.03, 0.19, 0.41, 0.48, '#ffffff'), ball(0.03, -0.15, 0.41, 0.48, '#ffffff'), ...[-0.1, 0, 0.1].map((x) => solid(new THREE.ConeGeometry(0.05, 0.28, 5).rotateZ(-x * 4).translate(x, 0.8, -0.02), '#2f5fd0'))]),
    arm: join([ball(0.3, 0, 0, 0.26, '#2f5fd0', 0.35, 0.25, 1)]),
  };
}

export interface Pose { dt: number; t: number; steer: number; speed: number; wheel: Seat; drift: boolean; cheer: boolean; air: boolean }

export class CarModel {
  root = new THREE.Group();
  /** Leans and bounces on its springs. */
  private tilt = new THREE.Group();
  private wheels: { turn: THREE.Group; spin: THREE.Mesh; front: boolean }[] = [];
  private people: { root: THREE.Group; head: THREE.Mesh; arms: THREE.Mesh[]; x: number; hop: number }[] = [];
  private steering: THREE.Group;
  private mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  private lean = 0;
  private spun = 0;

  constructor(look: number) {
    const made = MAKE[Math.max(0, Math.min(MAKE.length - 1, look))]();
    this.root.add(this.tilt);
    const add = (g: THREE.BufferGeometry, to: THREE.Object3D) => {
      const m = new THREE.Mesh(g, this.mat);
      m.castShadow = true;
      to.add(m);
      return m;
    };
    add(join(made.body), this.tilt);
    const r = made.r ?? 0.46;
    for (const [x, z] of [[0.95, 1.15], [-0.95, 1.15], [0.95, -1.15], [-0.95, -1.15]]) {
      const turn = new THREE.Group();
      turn.position.set(x, r, z);
      const spin = add(join([bar(r, 0.36, 0, 0, 0, '#2a2f42', 'x', 18), bar(r * 0.58, 0.4, 0, 0, 0, made.wheel, 'x', 12), box(0.42, r * 0.9, 0.1, 0, 0, 0, '#8a94ab')]), turn);
      this.root.add(turn);
      this.wheels.push({ turn, spin, front: z > 0 });
    }
    for (const seat of [0, 1] as const) {
      const a = animal(seat);
      const root = new THREE.Group();
      add(a.body, root);
      const head = add(a.head, root);
      head.position.y = 0.86;
      const arms = [1, -1].map((k) => {
        const arm = add(a.arm.clone(), root);
        arm.position.set(k * 0.32, 0.6, 0.08);
        return arm;
      });
      a.arm.dispose();
      root.position.set(0, made.seat, made.back);
      this.tilt.add(root);
      this.people.push({ root, head, arms, x: seat ? 0.45 : -0.45, hop: 0 });
    }
    this.steering = new THREE.Group();
    this.steering.position.set(-0.45, made.seat + 0.62, made.back + 0.68);
    this.steering.rotation.x = -0.45;
    add(join([ring(0.26, 0.05, 0, 0, 0, '#1f2a44', 18), box(0.46, 0.06, 0.05, 0, 0, 0, '#1f2a44')]), this.steering);
    this.tilt.add(this.steering);
  }

  pose(p: Pose) {
    const { dt } = p;
    this.spun += (p.speed * dt) / 0.46;
    for (const w of this.wheels) {
      w.spin.rotation.x = this.spun;
      if (w.front) w.turn.rotation.y = -p.steer * 0.5;
    }
    this.lean += (p.steer * Math.min(1, Math.abs(p.speed) / 14) - this.lean) * Math.min(1, dt * 8);
    this.tilt.rotation.z = -this.lean * 0.1;
    this.tilt.rotation.x = p.air ? -0.08 : 0;
    this.tilt.position.y = Math.sin(p.t * 24) * 0.012 + (Math.abs(p.speed) > 3 ? Math.sin(p.t * 13) * 0.02 : 0);
    this.steering.rotation.z = p.steer * 1.6;
    this.people.forEach((a, seat) => {
      // The one with the wheel sits on the right. A swap is a hop over each other.
      const want = seat === p.wheel ? -0.45 : 0.45;
      a.x += Math.max(-dt * 1.9, Math.min(dt * 1.9, want - a.x));
      a.hop = Math.abs(want - a.x) > 0.02 ? Math.sin((Math.abs(want - a.x) / 0.9) * Math.PI) * (seat ? 1.3 : 0.7) : 0;
      a.root.position.x = a.x;
      const jig = p.cheer ? Math.abs(Math.sin(p.t * 7 + seat)) * 0.3 : 0;
      a.root.position.y = this.steering.position.y - 0.62 + a.hop + jig;
      a.head.rotation.y = -p.steer * 0.35 + (p.cheer ? Math.sin(p.t * 6) * 0.2 : 0);
      a.head.rotation.z = this.lean * 0.28;
      a.head.rotation.x = p.drift ? 0.12 : 0;
      a.arms.forEach((arm, i) => {
        const k = i ? -1 : 1;
        const up = p.cheer || p.air;
        arm.rotation.x = up ? -2.2 + Math.sin(p.t * 16 + i) * 0.25 : seat === p.wheel ? -0.12 + k * p.steer * 0.35 : 0.25;
        arm.rotation.y = up ? 0 : -k * 0.3;
      });
    });
  }

  close() {
    this.root.traverse((x) => x instanceof THREE.Mesh && (x.geometry as THREE.BufferGeometry).dispose());
    this.mat.dispose();
  }
}
