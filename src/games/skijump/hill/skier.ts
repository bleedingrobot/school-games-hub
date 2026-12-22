/** The ski jumper: rounded body, big helmet, a scarf that streams behind, and the pupil's own skis. Poses come from the jump. */
import * as THREE from 'three';
import type { SimState } from './phys/types';
import { skiTexture, type Ski } from './skis';

const { clamp, lerp } = THREE.MathUtils;
const capsule = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 5, 12);

export type Mood = 'cheer' | 'sad' | null;

export class Skier {
  readonly group = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly skis: THREE.Group[] = [];
  private readonly arms: THREE.Group[] = [];
  private readonly legs: THREE.Mesh[] = [];
  private readonly suit: THREE.MeshStandardMaterial;
  private readonly helmet: THREE.MeshStandardMaterial;
  private readonly top: THREE.MeshStandardMaterial;
  private readonly scarf: THREE.Mesh[] = [];
  private t = 0;
  private roll = 0;
  private stand = 0;
  /** Eased pose numbers, so one pose melts into the next. */
  private pose = { lean: 0, hip: 0.95, arms: 0.2, v: 0, split: 0 };

  constructor(private readonly ghost = false) {
    const see = ghost ? { transparent: true, opacity: 0.35, depthWrite: false } : {};
    const mat = (color: number, roughness = 0.6) => new THREE.MeshStandardMaterial({ color, roughness, ...see });
    this.suit = mat(0xe5383b);
    this.helmet = mat(0xffffff, 0.3);
    this.top = mat(0xffffff, 0.4);
    const dark = mat(0x20242e, 0.5);
    for (const side of [-1, 1]) {
      const ski = new THREE.Group();
      const plank = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.05, 0.17), [dark, dark, this.top, dark, dark, dark]);
      plank.position.x = 0.15;
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.17), this.helmet);
      tip.position.set(1.48, 0.075, 0);
      tip.rotation.z = 0.38;
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.2, 0.16), dark);
      boot.position.set(0, 0.13, 0);
      ski.add(plank, tip, boot);
      ski.position.z = side * 0.16;
      this.skis.push(ski);
      this.group.add(ski);
      const leg = new THREE.Mesh(capsule(0.105, 0.5), this.suit);
      this.legs.push(leg);
      this.group.add(leg);
      const arm = new THREE.Group();
      const sleeve = new THREE.Mesh(capsule(0.075, 0.42), this.suit);
      sleeve.position.y = -0.26;
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), dark);
      hand.position.y = -0.56;
      arm.add(sleeve, hand);
      arm.position.set(0.02, 0.6, side * 0.25);
      this.arms.push(arm);
      this.body.add(arm);
    }
    const chest = new THREE.Mesh(capsule(0.215, 0.42), this.suit);
    chest.position.y = 0.34;
    const bib = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.26), mat(0xffffff));
    bib.position.set(-0.2, 0.42, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 14), this.helmet);
    head.position.set(0.05, 0.94, 0);
    const goggles = new THREE.Mesh(new THREE.SphereGeometry(0.235, 18, 10, -1.05, 2.1, 1.05, 0.75), new THREE.MeshStandardMaterial({ color: 0x15304f, roughness: 0.1, metalness: 0.6, ...see }));
    goggles.position.set(0.08, 0.94, 0);
    this.body.add(chest, bib, head, goggles);
    for (let i = 0; i < 6; i++) {
      const bit = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.15 - i * 0.008), mat(i % 2 ? 0xffffff : 0xffd23f));
      this.scarf.push(bit);
      this.body.add(bit);
    }
    this.group.add(this.body);
    if (ghost) this.group.traverse((o) => { if (o instanceof THREE.Mesh) o.renderOrder = 2; });
  }

  dress(ski: Ski): void {
    this.suit.color.set(this.ghost ? 0x7fdcff : ski.suit);
    this.helmet.color.set(this.ghost ? 0xdff8ff : ski.helmet);
    this.top.map?.dispose();
    if (this.ghost) return;
    const tex = new THREE.CanvasTexture(skiTexture(ski));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.center.set(0.5, 0.5);
    tex.rotation = -Math.PI / 2;
    this.top.map = tex;
    this.top.needsUpdate = true;
  }

  reset(): void { this.roll = 0; this.stand = 0; this.group.rotation.set(0, 0, 0); }

  /** `slope`: the snow's angle here. `landing`: 0 to 1, arms out for the landing. */
  update(s: Pick<SimState, 'phase' | 'x' | 'y' | 'vx' | 'vy' | 'speed' | 'chordRad' | 'vOpen' | 'wobble' | 'charge' | 'crashed'>, slope: number, dt: number, o: { crouch?: boolean; landing?: number; mood?: Mood; landed?: boolean } = {}): void {
    this.t += dt;
    const flying = s.phase === 'flight';
    const want = { lean: 0.12, hip: 0.86, arms: 0.35, v: 0, split: 0 };
    if (flying) {
      const land = o.landing ?? 0;
      want.lean = lerp(1.28 + s.chordRad * 0.55, 0.2, land);
      want.hip = lerp(0.5, 0.72, land);
      want.arms = lerp(2.95, 1.5, land);
      want.v = s.vOpen * (1 - land);
      want.split = land;
    } else if (s.phase === 'inrun' && o.crouch) Object.assign(want, { lean: 1.25, hip: 0.5, arms: 2.6 });
    else if (o.landed && !s.crashed && s.speed > 6) Object.assign(want, { lean: 0.15, hip: 0.72, arms: 1.45, split: 1 });
    const k = 1 - Math.exp(-dt * 9);
    for (const key of Object.keys(want) as (keyof typeof want)[]) this.pose[key] += (want[key] - this.pose[key]) * k;
    const p = this.pose;

    this.group.position.set(s.x, s.y, 0);
    const along = flying ? s.chordRad : slope;
    const shake = flying ? Math.sin(this.t * 17) * s.wobble * 0.14 : 0;
    this.group.rotation.set(shake * 1.4, 0, 0);
    if (s.crashed && s.speed > 1) {
      this.roll += dt * (3 + s.speed * 0.45);
      this.stand = 0;
      this.group.rotation.z = -this.roll;
      this.group.position.y += 0.6 + Math.abs(Math.sin(this.roll)) * 0.5;
    } else if (s.crashed) {
      // Sitting in the snow, then up again.
      this.stand = Math.min(1, this.stand + dt * 1.1);
      this.group.rotation.x = (1 - this.stand) * 1.1;
    }
    this.skis.forEach((ski, i) => {
      const side = i ? 1 : -1;
      ski.rotation.set(side * p.v * 0.35, -side * p.v * 0.26, along + shake * side * 0.5);
      ski.position.set(side * p.split * 0.36, 0, side * (0.16 + p.v * 0.1));
    });
    // The hips sit over the boots, square to the skis.
    const up = along + Math.PI / 2;
    const back = flying ? -0.05 : 0;
    const hx = Math.cos(up) * p.hip + back - Math.sin(p.lean) * 0.16, hy = Math.sin(up) * p.hip + 0.12;
    this.body.position.set(hx, hy, 0);
    let lean = along * 0.6 - p.lean;
    const cheer = o.mood === 'cheer';
    if (o.mood) lean = -0.05 + (cheer ? Math.sin(this.t * 9) * 0.08 : -0.5);
    this.body.rotation.z = lean;
    if (cheer) this.body.position.y += Math.abs(Math.sin(this.t * 7)) * 0.12;
    this.legs.forEach((leg, i) => {
      const side = i ? 1 : -1;
      const fx = side * p.split * 0.36, fz = side * (0.16 + p.v * 0.1), fy = 0.16;
      const dx = hx - fx, dy = hy - fy;
      leg.position.set(fx + dx / 2, fy + dy / 2, fz * 0.9);
      leg.rotation.z = Math.atan2(dy, dx) - Math.PI / 2;
      leg.scale.y = clamp(Math.hypot(dx, dy) / 0.71, 0.5, 1.3);
    });
    this.arms.forEach((arm, i) => {
      const side = i ? 1 : -1;
      const out = Math.max(p.split, cheer ? 0.4 : 0);
      if (cheer) arm.rotation.set(side * -2.7 + Math.sin(this.t * 10 + i) * 0.2, 0, 0);
      else arm.rotation.set(side * -(0.12 + out * 1.35), 0, p.arms > 2 ? -(p.arms - 2) * 0.35 : 0.25 * (1 - out));
    });
    const wind = clamp(s.speed / 25, 0.1, 1);
    this.scarf.forEach((bit, i) => {
      const flap = Math.sin(this.t * (8 + wind * 14) - i * 0.9) * (0.03 + i * 0.018) * (0.5 + wind);
      const back2 = -0.16 - i * 0.16;
      // Streaming behind however the body leans.
      const a = -this.body.rotation.z;
      const x = back2 * Math.cos(a) * wind, y = back2 * Math.sin(a) * wind - (1 - wind) * i * 0.13 + flap;
      bit.position.set(x - 0.05, 0.74 + y, flap * 1.4);
      bit.rotation.z = a * wind + flap * 3;
    });
  }
}
