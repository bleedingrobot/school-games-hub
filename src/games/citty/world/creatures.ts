import * as THREE from 'three';
import { SCHOOLS, getMonsterAffinity } from './schools';

function getPrimaryWeakIcon(archetype: string): string {
  const aff = getMonsterAffinity(archetype);
  const first = SCHOOLS.find((t) => t.id === aff.weakSchools[0]);
  return first?.icon ?? '✨';
}

function makeBox(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Creates a crisp floating power/name badge sprite above a 3D character. */
export function makeFloatingBadge(text: string, colorHex: string): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 288;
  canvas.height = 72;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'rgba(10, 14, 28, 0.86)';
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(10, 10, 268, 52, 26);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 144, 37);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.6, 0.65, 1);
  return sprite;
}

/**
 * Lumia — the curious Woodland Fairy companion studying for her Fairy Mathmagic Test!
 */
export class FairyCompanion {
  readonly root = new THREE.Group();
  private readonly body = new THREE.Group();
  private readonly leftWing: THREE.Mesh;
  private readonly rightWing: THREE.Mesh;
  private following = false;
  private capturedPos: THREE.Vector3 | null = null;
  private cheerTimer = 0;
  private readonly targetPos = new THREE.Vector3();

  constructor(startPos: THREE.Vector3) {
    this.root.position.copy(startPos);
    this.root.add(this.body);

    const dressMat = new THREE.MeshStandardMaterial({
      color: 0x9b6bff,
      emissive: 0x5d2eb8,
      emissiveIntensity: 0.45,
      roughness: 0.5,
    });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffe6d0, roughness: 0.7 });
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x6ef7d2,
      emissive: 0x2ec49c,
      emissiveIntensity: 0.35,
      roughness: 0.6,
    });
    const wingMat = new THREE.MeshBasicMaterial({
      color: 0xbefcf0,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1b2238 });

    const dress = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.46, 6), dressMat);
    dress.position.y = 0.25;
    this.body.add(dress);

    const head = makeBox(0.24, 0.24, 0.24, skinMat);
    head.position.y = 0.58;
    this.body.add(head);

    const hair = makeBox(0.28, 0.14, 0.28, hairMat);
    hair.position.set(0, 0.68, -0.02);
    this.body.add(hair);

    for (const s of [-1, 1]) {
      const eye = makeBox(0.04, 0.05, 0.02, eyeMat);
      eye.position.set(s * 0.055, 0.58, 0.12);
      this.body.add(eye);
    }

    const wingGeo = new THREE.PlaneGeometry(0.42, 0.26);
    wingGeo.translate(0.21, 0, 0);
    this.rightWing = new THREE.Mesh(wingGeo, wingMat);
    this.rightWing.position.set(0.05, 0.46, -0.08);
    this.body.add(this.rightWing);

    const wingGeoL = new THREE.PlaneGeometry(0.42, 0.26);
    wingGeoL.translate(-0.21, 0, 0);
    this.leftWing = new THREE.Mesh(wingGeoL, wingMat);
    this.leftWing.position.set(-0.05, 0.46, -0.08);
    this.body.add(this.leftWing);

    // Soft fairy glow halo
    const aura = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 12, 12),
      new THREE.MeshBasicMaterial({
        color: 0x7effdf,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      }),
    );
    aura.position.y = 0.42;
    this.body.add(aura);
  }

  startFollowing(): void {
    this.following = true;
    this.triggerCheer();
  }

  isFollowing(): boolean {
    return this.following && !this.capturedPos;
  }

  setCaptured(cagePos: THREE.Vector3 | null): void {
    this.capturedPos = cagePos ? cagePos.clone() : null;
    if (this.capturedPos) {
      this.root.position.copy(this.capturedPos);
    } else if (this.following) {
      this.triggerCheer();
    }
  }

  isCaptured(): boolean {
    return this.capturedPos !== null;
  }

  triggerCheer(): void {
    this.cheerTimer = 1.0;
  }

  update(dt: number, time: number, kittyPos: THREE.Vector3, kittyYaw: number): void {
    // Wing flutter (faster when trapped inside the Shadow Cage!)
    const wingSpeed = this.capturedPos ? 38 : 24;
    const flap = Math.sin(time * wingSpeed) * 0.62;
    this.rightWing.rotation.y = -0.35 + flap;
    this.leftWing.rotation.y = 0.35 - flap;

    // Gentle hover bob + cheer spin
    let extraY = Math.sin(time * 3.1) * 0.14;
    if (this.cheerTimer > 0) {
      this.cheerTimer = Math.max(0, this.cheerTimer - dt * 1.4);
      extraY += Math.sin(this.cheerTimer * Math.PI) * 0.55;
      this.body.rotation.y = (1 - this.cheerTimer) * Math.PI * 2;
    } else {
      this.body.rotation.y = 0;
    }
    this.body.position.y = extraY;

    if (this.capturedPos) {
      this.root.position.set(
        this.capturedPos.x + Math.cos(time * 2.8) * 0.16,
        this.capturedPos.y,
        this.capturedPos.z + Math.sin(time * 2.8) * 0.16,
      );
      this.root.lookAt(kittyPos.x, this.root.position.y, kittyPos.z);
    } else if (this.following) {
      // Orbit softly over kitty's right-rear shoulder
      const rightX = Math.cos(kittyYaw);
      const rightZ = -Math.sin(kittyYaw);
      const fwdX = Math.sin(kittyYaw);
      const fwdZ = Math.cos(kittyYaw);
      this.targetPos.set(
        kittyPos.x + rightX * 1.05 - fwdX * 0.65 + Math.cos(time * 1.4) * 0.22,
        kittyPos.y + 1.35,
        kittyPos.z + rightZ * 1.05 - fwdZ * 0.65 + Math.sin(time * 1.4) * 0.22,
      );
      this.root.position.lerp(this.targetPos, Math.min(1, dt * 4.5));
      this.root.lookAt(kittyPos.x, kittyPos.y + 0.8, kittyPos.z);
    } else {
      // Face kitty while waiting in the woods clearing
      this.root.lookAt(kittyPos.x, this.root.position.y, kittyPos.z);
    }
  }
}

/**
 * Ollie the Lantern Owl — perched on a stump in the Shadow Woods clearing.
 */
export class LanternOwl {
  readonly root = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly bounceGroup = new THREE.Group();
  private hop = 0;

  constructor(pos: THREE.Vector3) {
    this.root.position.copy(pos);

    const stumpMat = new THREE.MeshStandardMaterial({ color: 0x4b3322, roughness: 0.92 });
    const brownMat = new THREE.MeshStandardMaterial({ color: 0x6e4d37, roughness: 0.88 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xe9dbc4, roughness: 0.88 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xffae34, roughness: 0.6 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffe46b });
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x161922 });

    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 0.72, 7), stumpMat);
    stump.position.y = 0.36;
    stump.castShadow = true;
    this.root.add(stump);

    this.bounceGroup.position.y = 0.72;
    this.root.add(this.bounceGroup);

    const body = makeBox(0.58, 0.62, 0.5, brownMat);
    body.position.y = 0.32;
    this.bounceGroup.add(body);

    const belly = makeBox(0.42, 0.44, 0.12, creamMat);
    belly.position.set(0, 0.28, 0.23);
    this.bounceGroup.add(belly);

    for (const s of [-1, 1]) {
      const wing = makeBox(0.12, 0.46, 0.38, brownMat);
      wing.position.set(s * 0.33, 0.32, 0);
      wing.rotation.z = s * 0.1;
      this.bounceGroup.add(wing);
    }

    this.head.position.set(0, 0.76, 0);
    this.bounceGroup.add(this.head);

    const skull = makeBox(0.54, 0.42, 0.46, brownMat);
    this.head.add(skull);

    for (const s of [-1, 1]) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 4), brownMat);
      tuft.position.set(s * 0.2, 0.26, 0.04);
      tuft.rotation.z = -s * 0.25;
      this.head.add(tuft);

      const eye = makeBox(0.14, 0.14, 0.06, eyeMat);
      eye.position.set(s * 0.13, 0.04, 0.22);
      this.head.add(eye);

      const pupil = makeBox(0.06, 0.07, 0.02, pupilMat);
      pupil.position.set(s * 0.13, 0.04, 0.255);
      this.head.add(pupil);
    }

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 4), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, -0.06, 0.28);
    this.head.add(beak);

    const badge = makeFloatingBadge('Ollie', '#ffb347');
    badge.position.set(0, 2.2, 0);
    this.root.add(badge);
  }

  triggerHop(): void {
    this.hop = 1.0;
  }

  update(dt: number, time: number, kittyPos: THREE.Vector3): void {
    if (this.hop > 0) {
      this.hop = Math.max(0, this.hop - dt * 2.5);
      this.bounceGroup.position.y = 0.72 + Math.sin(this.hop * Math.PI) * 0.35;
    } else {
      this.bounceGroup.position.y = 0.72 + Math.sin(time * 2.2) * 0.02;
    }
    const dx = kittyPos.x - this.root.position.x;
    const dz = kittyPos.z - this.root.position.z;
    this.head.rotation.y = Math.atan2(dx, dz) - this.root.rotation.y;
  }
}

/**
 * Straw Training Dummy placed beside Ollie and inside shops for practicing spells!
 */
export class TrainingDummy {
  readonly root = new THREE.Group();
  private readonly pivot = new THREE.Group();
  private wobble = 0;

  constructor(pos: THREE.Vector3, rotY = 0) {
    this.root.position.copy(pos);
    this.root.rotation.y = rotY;
    this.root.add(this.pivot);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3c24, roughness: 0.9 });
    const strawMat = new THREE.MeshStandardMaterial({ color: 0xd9b36c, roughness: 0.95 });
    const targetRed = new THREE.MeshBasicMaterial({ color: 0xff6b6b });
    const targetWhite = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

    const pole = makeBox(0.14, 1.5, 0.14, woodMat);
    pole.position.y = 0.75;
    this.pivot.add(pole);

    const arms = makeBox(1.05, 0.12, 0.12, woodMat);
    arms.position.y = 1.15;
    this.pivot.add(arms);

    const torso = makeBox(0.52, 0.66, 0.36, strawMat);
    torso.position.y = 1.05;
    this.pivot.add(torso);

    const head = makeBox(0.36, 0.36, 0.36, strawMat);
    head.position.y = 1.62;
    this.pivot.add(head);

    // Painted bullseye on chest
    const ringOuter = new THREE.Mesh(new THREE.CircleGeometry(0.18, 12), targetRed);
    ringOuter.position.set(0, 1.05, 0.19);
    this.pivot.add(ringOuter);
    const ringInner = new THREE.Mesh(new THREE.CircleGeometry(0.09, 10), targetWhite);
    ringInner.position.set(0, 1.05, 0.195);
    this.pivot.add(ringInner);
  }

  triggerHit(): void {
    this.wobble = 1.0;
  }

  update(dt: number): void {
    if (this.wobble > 0) {
      this.wobble = Math.max(0, this.wobble - dt * 1.9);
      this.pivot.rotation.z = Math.sin(this.wobble * Math.PI * 5) * 0.35 * this.wobble;
      this.pivot.rotation.x = -Math.sin(this.wobble * Math.PI * 3) * 0.25 * this.wobble;
    } else {
      this.pivot.rotation.set(0, 0, 0);
    }
  }
}

export type MonsterArchetype =
  | 'slime'
  | 'bat'
  | 'rat'
  | 'imp'
  | 'spider'
  | 'crab'
  | 'pumpkin'
  | 'lantern';

export type ShardId = 'hamlet' | 'docks' | 'west';

export interface MiniBossSpec {
  id: ShardId;
  name: { de: string; en: string };
  district: { de: string; en: string };
  archetype: 'gremlin' | 'king-crab' | 'scarecrow';
  x: number;
  z: number;
  shardColor: number;
}

export interface MonsterSpec {
  id: string;
  archetype: MonsterArchetype;
  name: { de: string; en: string };
  homeX: number;
  homeZ: number;
  /** Multiplier applied to current adaptive baseline spell power (so monsters scale smoothly!). */
  powerScale: number;
  baseLife: number;
  patrolRadius: number;
}

export class SpookyMonster {
  readonly root = new THREE.Group();
  readonly id: string;
  readonly name: { de: string; en: string };
  readonly archetype: MonsterArchetype;
  readonly powerScale: number;
  readonly baseLife: number;
  life: number;
  defeated = false;

  private readonly visual = new THREE.Group();
  private readonly home: THREE.Vector3;
  private readonly patrolRadius: number;
  private readonly phase: number;
  private badge: THREE.Sprite;
  private leftWing?: THREE.Mesh;
  private rightWing?: THREE.Mesh;

  constructor(spec: MonsterSpec, groundY: number) {
    this.id = spec.id;
    this.name = spec.name;
    this.archetype = spec.archetype;
    this.powerScale = spec.powerScale;
    this.baseLife = spec.baseLife;
    this.life = spec.baseLife;
    this.home = new THREE.Vector3(spec.homeX, groundY, spec.homeZ);
    this.patrolRadius = spec.patrolRadius;
    this.phase = (spec.homeX * 0.23 + spec.homeZ * 0.41) % (Math.PI * 2);

    this.root.position.copy(this.home);
    this.root.add(this.visual);
    this.buildVisual(spec.archetype);

    this.badge = makeFloatingBadge(`❤️ ${this.life} · 💥${getPrimaryWeakIcon(this.archetype)}`, '#c578ff');
    this.badge.position.set(0, spec.archetype === 'bat' ? 2.5 : 1.9, 0);
    this.root.add(this.badge);
  }

  setLife(newLife: number): void {
    if (this.life === newLife) return;
    this.life = newLife;
    this.root.remove(this.badge);
    this.badge = makeFloatingBadge(`❤️ ${this.life} · 💥${getPrimaryWeakIcon(this.archetype)}`, '#c578ff');
    this.badge.position.set(0, this.archetype === 'bat' ? 2.5 : 1.9, 0);
    this.root.add(this.badge);
  }

  markDefeated(): void {
    this.defeated = true;
    this.root.visible = false;
  }

  revive(): void {
    this.defeated = false;
    this.root.visible = true;
    this.root.position.copy(this.home);
  }

  private buildVisual(kind: MonsterArchetype): void {
    if (kind === 'slime') {
      const slimeMat = new THREE.MeshStandardMaterial({
        color: 0x6236a8,
        emissive: 0x351766,
        emissiveIntensity: 0.45,
        roughness: 0.35,
      });
      const blob = makeBox(0.95, 0.72, 0.95, slimeMat);
      blob.position.y = 0.36;
      this.visual.add(blob);
      const top = makeBox(0.7, 0.24, 0.7, slimeMat);
      top.position.y = 0.78;
      this.visual.add(top);
      for (const s of [-1, 1]) {
        const eye = makeBox(0.14, 0.14, 0.06, new THREE.MeshBasicMaterial({ color: 0x62ffd0 }));
        eye.position.set(s * 0.22, 0.46, 0.47);
        this.visual.add(eye);
      }
    } else if (kind === 'bat') {
      const batMat = new THREE.MeshStandardMaterial({ color: 0x2a233d, roughness: 0.8 });
      const body = makeBox(0.55, 0.48, 0.48, batMat);
      body.position.y = 1.35;
      this.visual.add(body);
      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 4), batMat);
        ear.position.set(s * 0.16, 1.7, 0);
        this.visual.add(ear);
        const eye = makeBox(0.1, 0.1, 0.05, new THREE.MeshBasicMaterial({ color: 0xffb347 }));
        eye.position.set(s * 0.12, 1.42, 0.24);
        this.visual.add(eye);
      }
      const wGeoR = new THREE.BoxGeometry(0.72, 0.32, 0.06);
      wGeoR.translate(0.36, 0, 0);
      this.rightWing = new THREE.Mesh(wGeoR, batMat);
      this.rightWing.position.set(0.24, 1.4, 0);
      this.visual.add(this.rightWing);
      const wGeoL = new THREE.BoxGeometry(0.72, 0.32, 0.06);
      wGeoL.translate(-0.36, 0, 0);
      this.leftWing = new THREE.Mesh(wGeoL, batMat);
      this.leftWing.position.set(-0.24, 1.4, 0);
      this.visual.add(this.leftWing);
    } else if (kind === 'rat') {
      const ghostMat = new THREE.MeshStandardMaterial({
        color: 0x6ef0d2,
        emissive: 0x238c73,
        emissiveIntensity: 0.4,
        transparent: true,
        opacity: 0.85,
      });
      const body = makeBox(0.62, 0.42, 0.92, ghostMat);
      body.position.y = 0.28;
      this.visual.add(body);
      const nose = makeBox(0.28, 0.22, 0.32, ghostMat);
      nose.position.set(0, 0.26, 0.56);
      this.visual.add(nose);
      for (const s of [-1, 1]) {
        const ear = makeBox(0.18, 0.2, 0.08, ghostMat);
        ear.position.set(s * 0.2, 0.54, 0.26);
        this.visual.add(ear);
        const eye = makeBox(0.08, 0.08, 0.05, new THREE.MeshBasicMaterial({ color: 0xff7b54 }));
        eye.position.set(s * 0.14, 0.36, 0.47);
        this.visual.add(eye);
      }
    } else if (kind === 'spider') {
      const darkMat = new THREE.MeshStandardMaterial({ color: 0x1a1726, roughness: 0.7 });
      const abd = makeBox(0.75, 0.52, 0.78, darkMat);
      abd.position.set(0, 0.44, -0.18);
      this.visual.add(abd);
      const head = makeBox(0.46, 0.36, 0.42, darkMat);
      head.position.set(0, 0.38, 0.36);
      this.visual.add(head);
      for (const s of [-1, 1]) {
        for (const ey of [0.44, 0.34]) {
          const eye = makeBox(0.08, 0.08, 0.04, new THREE.MeshBasicMaterial({ color: 0x56ffa8 }));
          eye.position.set(s * 0.12, ey, 0.57);
          this.visual.add(eye);
        }
        for (const lz of [-0.35, -0.1, 0.15, 0.35]) {
          const leg = makeBox(0.55, 0.08, 0.08, darkMat);
          leg.position.set(s * 0.5, 0.25, lz);
          leg.rotation.z = -s * 0.45;
          this.visual.add(leg);
        }
      }
    } else if (kind === 'crab') {
      const shellMat = new THREE.MeshStandardMaterial({
        color: 0x3b8ea5,
        emissive: 0x134254,
        emissiveIntensity: 0.4,
        roughness: 0.5,
      });
      const body = makeBox(0.92, 0.38, 0.68, shellMat);
      body.position.y = 0.3;
      this.visual.add(body);
      for (const s of [-1, 1]) {
        const claw = makeBox(0.32, 0.24, 0.38, shellMat);
        claw.position.set(s * 0.55, 0.42, 0.42);
        this.visual.add(claw);
        const eye = makeBox(0.1, 0.14, 0.08, new THREE.MeshBasicMaterial({ color: 0xffd25a }));
        eye.position.set(s * 0.22, 0.56, 0.28);
        this.visual.add(eye);
      }
    } else if (kind === 'pumpkin') {
      const pumpMat = new THREE.MeshStandardMaterial({
        color: 0xe66a1f,
        emissive: 0x7a2b00,
        emissiveIntensity: 0.45,
        roughness: 0.72,
      });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.52, 8, 7), pumpMat);
      bulb.scale.set(1.1, 0.9, 1.0);
      bulb.position.y = 0.52;
      bulb.castShadow = true;
      this.visual.add(bulb);
      const stem = makeBox(0.12, 0.24, 0.12, new THREE.MeshStandardMaterial({ color: 0x2f5e32 }));
      stem.position.set(0, 1.02, 0);
      this.visual.add(stem);
      const glow = new THREE.MeshBasicMaterial({ color: 0xffe46b });
      for (const s of [-1, 1]) {
        const eye = makeBox(0.14, 0.12, 0.08, glow);
        eye.position.set(s * 0.18, 0.6, 0.48);
        eye.rotation.z = s * 0.25;
        this.visual.add(eye);
      }
      const mouth = makeBox(0.38, 0.1, 0.08, glow);
      mouth.position.set(0, 0.36, 0.49);
      this.visual.add(mouth);
    } else if (kind === 'lantern') {
      const iron = new THREE.MeshStandardMaterial({ color: 0x1c202a, roughness: 0.6, metalness: 0.45 });
      const flame = new THREE.MeshBasicMaterial({ color: 0xff70a6 });
      const cage = makeBox(0.62, 0.82, 0.62, iron);
      cage.position.y = 1.25;
      this.visual.add(cage);
      const core = makeBox(0.46, 0.56, 0.66, flame);
      core.position.y = 1.25;
      this.visual.add(core);
      for (const s of [-1, 1]) {
        const eye = makeBox(0.11, 0.11, 0.04, iron);
        eye.position.set(s * 0.12, 1.32, 0.34);
        this.visual.add(eye);
      }
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.36, 4), iron);
      cap.position.y = 1.82;
      cap.rotation.y = Math.PI / 4;
      this.visual.add(cap);
    } else {
      const boneMat = new THREE.MeshStandardMaterial({ color: 0xe6dec8, roughness: 0.85 });
      const cloakMat = new THREE.MeshStandardMaterial({ color: 0x45223e, roughness: 0.88 });
      const body = makeBox(0.56, 0.65, 0.44, cloakMat);
      body.position.y = 0.45;
      this.visual.add(body);
      const head = makeBox(0.46, 0.44, 0.44, boneMat);
      head.position.y = 1.02;
      this.visual.add(head);
      for (const s of [-1, 1]) {
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 4), boneMat);
        horn.position.set(s * 0.18, 1.32, 0);
        horn.rotation.z = -s * 0.3;
        this.visual.add(horn);
        const eye = makeBox(0.1, 0.1, 0.05, new THREE.MeshBasicMaterial({ color: 0xff5a6e }));
        eye.position.set(s * 0.11, 1.05, 0.22);
        this.visual.add(eye);
      }
    }
  }

  update(dt: number, time: number, kittyPos: THREE.Vector3): void {
    if (this.defeated) return;

    const dxK = kittyPos.x - this.root.position.x;
    const dzK = kittyPos.z - this.root.position.z;
    const distToKitty = Math.hypot(dxK, dzK);

    // Pause patrol & face kitty when she approaches closely so tapping is effortless
    if (distToKitty < 5.5) {
      this.root.rotation.y = Math.atan2(dxK, dzK);
    } else if (this.patrolRadius > 0) {
      const ang = time * 0.55 + this.phase;
      const nx = this.home.x + Math.cos(ang) * this.patrolRadius;
      const nz = this.home.z + Math.sin(ang) * this.patrolRadius;
      const vx = nx - this.root.position.x;
      const vz = nz - this.root.position.z;
      this.root.position.x = nx;
      this.root.position.z = nz;
      if (Math.hypot(vx, vz) > 0.001) {
        this.root.rotation.y = Math.atan2(vx, vz);
      }
    }

    if (this.archetype === 'bat' && this.leftWing && this.rightWing) {
      const flap = Math.sin(time * 12 + this.phase) * 0.55;
      this.rightWing.rotation.z = flap;
      this.leftWing.rotation.z = -flap;
      this.visual.position.y = Math.sin(time * 3.2 + this.phase) * 0.24;
    } else {
      const bounce = Math.abs(Math.sin(time * 3.8 + this.phase));
      this.visual.position.y = bounce * 0.22;
      this.visual.scale.set(1 + (1 - bounce) * 0.08, 0.92 + bounce * 0.14, 1 + (1 - bounce) * 0.08);
    }

    // Keep unused dt clean
    void dt;
  }
}

/**
 * Chapter 1 Endboss — Bramble Shade (Dornenschatten), towering shadow guardian!
 */
export class ChapterEndboss {
  readonly root = new THREE.Group();
  defeated = false;

  private readonly body = new THREE.Group();
  private readonly runes: THREE.Mesh[] = [];
  private readonly beacon: THREE.Mesh;
  private hitShake = 0;

  constructor(pos: THREE.Vector3) {
    this.root.position.copy(pos);
    this.root.add(this.body);

    const shadowMat = new THREE.MeshStandardMaterial({
      color: 0x1a1328,
      emissive: 0x2e1454,
      emissiveIntensity: 0.5,
      roughness: 0.7,
    });
    const vineMat = new THREE.MeshStandardMaterial({
      color: 0x264d36,
      emissive: 0x102e1d,
      emissiveIntensity: 0.4,
      roughness: 0.85,
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffd25a });
    const runeMat = new THREE.MeshBasicMaterial({ color: 0xc578ff });

    const cloak = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.4, 7), shadowMat);
    cloak.position.y = 1.35;
    cloak.castShadow = true;
    this.body.add(cloak);

    const shoulders = makeBox(2.0, 0.55, 1.0, vineMat);
    shoulders.position.y = 2.2;
    this.body.add(shoulders);

    const head = makeBox(1.1, 1.05, 1.0, shadowMat);
    head.position.y = 2.95;
    this.body.add(head);

    for (const s of [-1, 1]) {
      const antler = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.95, 5), vineMat);
      antler.position.set(s * 0.56, 3.7, 0);
      antler.rotation.z = -s * 0.35;
      this.body.add(antler);

      const eye = makeBox(0.24, 0.16, 0.08, eyeMat);
      eye.position.set(s * 0.25, 3.02, 0.51);
      eye.rotation.z = -s * 0.18;
      this.body.add(eye);
    }

    // Orbiting shadow rune crystals
    const runeGeo = new THREE.OctahedronGeometry(0.22, 0);
    for (let i = 0; i < 4; i++) {
      const r = new THREE.Mesh(runeGeo, runeMat);
      this.root.add(r);
      this.runes.push(r);
    }

    // Tall subtle skyward beacon so kids can spot the Chapter Boss across town!
    this.beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.65, 22, 8, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xc578ff,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.beacon.position.y = 11;
    this.root.add(this.beacon);

    const badge = makeFloatingBadge('BOSS', '#ff6b81');
    badge.position.set(0, 4.7, 0);
    this.root.add(badge);
  }

  triggerHit(): void {
    this.hitShake = 1.0;
  }

  markDefeated(): void {
    this.defeated = true;
    this.root.visible = false;
  }

  revive(): void {
    this.defeated = false;
    this.root.visible = true;
  }

  update(dt: number, time: number, kittyPos: THREE.Vector3): void {
    if (this.defeated) return;
    const dx = kittyPos.x - this.root.position.x;
    const dz = kittyPos.z - this.root.position.z;
    this.body.rotation.y = Math.atan2(dx, dz);

    let shakeX = 0;
    if (this.hitShake > 0) {
      this.hitShake = Math.max(0, this.hitShake - dt * 2.5);
      shakeX = Math.sin(this.hitShake * Math.PI * 8) * 0.35 * this.hitShake;
    }
    this.body.position.set(shakeX, Math.sin(time * 2.1) * 0.18 + 0.15, 0);

    this.runes.forEach((r, idx) => {
      const a = time * 1.6 + (idx * Math.PI) / 2;
      r.position.set(Math.cos(a) * 1.9, 2.2 + Math.sin(time * 3 + idx) * 0.35, Math.sin(a) * 1.9);
      r.rotation.y = a * 2;
    });

    this.beacon.rotation.y = time * 0.5;
  }
}

/**
 * District Mini-Boss guarding one of the 3 Moon-Lantern Shards!
 */
export class ShardMiniBoss {
  readonly root = new THREE.Group();
  readonly spec: MiniBossSpec;
  defeated = false;

  private readonly body = new THREE.Group();
  private readonly shardCrystal: THREE.Mesh;
  private readonly beacon: THREE.Mesh;
  private hitShake = 0;

  constructor(spec: MiniBossSpec, groundY: number) {
    this.spec = spec;
    this.root.position.set(spec.x, groundY, spec.z);
    this.root.add(this.body);

    const primaryColor =
      spec.archetype === 'gremlin'
        ? 0x5d576b
        : spec.archetype === 'king-crab'
          ? 0x2d7d9a
          : 0x6b472a;
    const primary = new THREE.MeshStandardMaterial({
      color: primaryColor,
      emissive: primaryColor,
      emissiveIntensity: 0.2,
      roughness: 0.78,
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: spec.shardColor });

    if (spec.archetype === 'king-crab') {
      const shell = makeBox(1.8, 0.78, 1.3, primary);
      shell.position.y = 0.6;
      this.body.add(shell);
      for (const s of [-1, 1]) {
        const claw = makeBox(0.56, 0.44, 0.75, primary);
        claw.position.set(s * 1.08, 0.78, 0.75);
        this.body.add(claw);
        const eye = makeBox(0.18, 0.24, 0.12, eyeMat);
        eye.position.set(s * 0.36, 1.12, 0.52);
        this.body.add(eye);
      }
    } else if (spec.archetype === 'scarecrow') {
      const pole = makeBox(0.24, 2.2, 0.24, primary);
      pole.position.y = 1.1;
      this.body.add(pole);
      const arms = makeBox(2.2, 0.22, 0.22, primary);
      arms.position.y = 1.72;
      this.body.add(arms);
      const coat = new THREE.Mesh(
        new THREE.ConeGeometry(0.76, 1.5, 6),
        new THREE.MeshStandardMaterial({ color: 0x3b2648, roughness: 0.9 }),
      );
      coat.position.y = 1.15;
      this.body.add(coat);
      const head = makeBox(0.76, 0.72, 0.72, new THREE.MeshStandardMaterial({ color: 0xd9b36c }));
      head.position.y = 2.25;
      this.body.add(head);
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.64, 0.85, 6), new THREE.MeshStandardMaterial({ color: 0x1d1a26 }));
      hat.position.y = 2.95;
      this.body.add(hat);
      for (const s of [-1, 1]) {
        const eye = makeBox(0.15, 0.14, 0.06, eyeMat);
        eye.position.set(s * 0.18, 2.3, 0.37);
        this.body.add(eye);
      }
    } else {
      // Cobblestone Gremlin
      const torso = makeBox(1.3, 1.25, 0.95, primary);
      torso.position.y = 0.85;
      this.body.add(torso);
      const head = makeBox(0.92, 0.78, 0.86, primary);
      head.position.y = 1.82;
      this.body.add(head);
      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 4), primary);
        ear.position.set(s * 0.56, 2.02, 0);
        ear.rotation.z = -s * 0.65;
        this.body.add(ear);
        const eye = makeBox(0.18, 0.14, 0.06, eyeMat);
        eye.position.set(s * 0.2, 1.88, 0.44);
        this.body.add(eye);
      }
    }

    // Floating glowing Moon-Lantern Shard hovering above the guardian!
    this.shardCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 0),
      new THREE.MeshBasicMaterial({ color: spec.shardColor }),
    );
    this.shardCrystal.position.y = 3.25;
    this.root.add(this.shardCrystal);

    this.beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.38, 16, 8, 1, true),
      new THREE.MeshBasicMaterial({
        color: spec.shardColor,
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.beacon.position.y = 8;
    this.root.add(this.beacon);

    const badge = makeFloatingBadge('SHARD', `#${spec.shardColor.toString(16).padStart(6, '0')}`);
    badge.position.set(0, 4.15, 0);
    this.root.add(badge);
  }

  triggerHit(): void {
    this.hitShake = 1.0;
  }

  markDefeated(): void {
    this.defeated = true;
    this.root.visible = false;
  }

  revive(): void {
    this.defeated = false;
    this.root.visible = true;
  }

  update(dt: number, time: number, kittyPos: THREE.Vector3): void {
    if (this.defeated) return;
    const dx = kittyPos.x - this.root.position.x;
    const dz = kittyPos.z - this.root.position.z;
    this.body.rotation.y = Math.atan2(dx, dz);

    let shakeX = 0;
    if (this.hitShake > 0) {
      this.hitShake = Math.max(0, this.hitShake - dt * 2.5);
      shakeX = Math.sin(this.hitShake * Math.PI * 8) * 0.3 * this.hitShake;
    }
    this.body.position.set(shakeX, Math.abs(Math.sin(time * 2.6)) * 0.14, 0);

    this.shardCrystal.position.y = 3.25 + Math.sin(time * 3.0) * 0.22;
    this.shardCrystal.rotation.y = time * 1.8;
  }
}

export type CodeLockId = 'north' | 'docks' | 'west';

export interface CodeLockSpec {
  id: CodeLockId;
  name: { de: string; en: string };
  district: { de: string; en: string };
  x: number;
  z: number;
  color: number;
}

/**
 * Chapter 2 Arcane Code-Lock Pylon — kitty solves 3 math riddles to crack its code & break a chain!
 */
export class ArcaneCodeLock {
  readonly root = new THREE.Group();
  readonly spec: CodeLockSpec;
  unlocked = false;

  private readonly lockCore: THREE.Mesh;
  private readonly ring: THREE.Mesh;
  private readonly beacon: THREE.Mesh;
  private readonly coreMat: THREE.MeshBasicMaterial;
  private readonly badge: THREE.Sprite;

  constructor(spec: CodeLockSpec, groundY: number) {
    this.spec = spec;
    this.root.position.set(spec.x, groundY, spec.z);
    this.root.visible = false; // Hidden during Chapter 1

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x2a3148, roughness: 0.85 });
    const base = makeBox(1.2, 0.35, 1.2, stoneMat);
    base.position.y = 0.18;
    this.root.add(base);

    const pillar = makeBox(0.7, 1.5, 0.7, stoneMat);
    pillar.position.y = 1.05;
    this.root.add(pillar);

    // Floating glowing padlock crystal + orbiting rune ring
    this.coreMat = new THREE.MeshBasicMaterial({ color: spec.color });
    this.lockCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), this.coreMat);
    this.lockCore.position.y = 2.45;
    this.root.add(this.lockCore);

    this.ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.72, 0.06, 8, 18),
      new THREE.MeshBasicMaterial({ color: spec.color }),
    );
    this.ring.position.y = 2.45;
    this.root.add(this.ring);

    this.beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.36, 16, 8, 1, true),
      new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.beacon.position.y = 8;
    this.root.add(this.beacon);

    this.badge = makeFloatingBadge('CODE LOCK', `#${spec.color.toString(16).padStart(6, '0')}`);
    this.badge.position.set(0, 3.65, 0);
    this.root.add(this.badge);
  }

  setActive(active: boolean): void {
    this.root.visible = active;
  }

  setUnlocked(unlocked: boolean): void {
    this.unlocked = unlocked;
    this.coreMat.color.setHex(unlocked ? 0x34d399 : this.spec.color);
    (this.ring.material as THREE.MeshBasicMaterial).color.setHex(unlocked ? 0x34d399 : this.spec.color);
    this.beacon.visible = !unlocked;
    this.badge.visible = !unlocked;
  }

  update(_dt: number, time: number): void {
    if (!this.root.visible) return;
    this.lockCore.position.y = 2.45 + Math.sin(time * 2.8) * 0.16;
    this.lockCore.rotation.y = time * (this.unlocked ? 0.6 : 2.1);
    this.ring.rotation.x = time * 1.4;
    this.ring.rotation.y = time * 1.1;
  }
}

/**
 * Chapter 2 Shadow Cage (holding Lumia!) + Endboss Lord Umbra (Schattenmagier Umbra)!
 */
export class Chapter2CageBoss {
  readonly root = new THREE.Group();
  readonly cageCenterOffset = new THREE.Vector3(0, 1.35, 0);
  defeated = false;

  private readonly cageGroup = new THREE.Group();
  private readonly bossBody = new THREE.Group();
  private readonly chainRings: THREE.Mesh[] = [];
  private readonly beacon: THREE.Mesh;
  private hitShake = 0;

  constructor(pos: THREE.Vector3) {
    this.root.position.copy(pos);
    this.root.visible = false; // Hidden until Chapter 2 begins!
    this.root.add(this.cageGroup);
    this.root.add(this.bossBody);

    // 1. Glowing Shadow Cage holding Lumia in the center
    const barMat = new THREE.MeshStandardMaterial({
      color: 0x1f1936,
      emissive: 0x4c1d95,
      emissiveIntensity: 0.45,
      roughness: 0.4,
      metalness: 0.5,
    });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.22, 8), barMat);
    base.position.y = 0.11;
    this.cageGroup.add(base);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.22, 0.72, 8), barMat);
    roof.position.y = 2.85;
    this.cageGroup.add(roof);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.4, 6), barMat);
      bar.position.set(Math.cos(a) * 1.0, 1.35, Math.sin(a) * 1.0);
      this.cageGroup.add(bar);
    }

    // 3 glowing chain rings around the cage (1 breaks per solved Code-Lock!)
    const ringColors = [0xffb347, 0x62ffd0, 0xc578ff];
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.28, 0.06, 8, 20),
        new THREE.MeshBasicMaterial({ color: ringColors[i] }),
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.8 + i * 0.65;
      this.cageGroup.add(ring);
      this.chainRings.push(ring);
    }

    // 2. Lord Umbra (Shadow Warlock) hovering beside the cage!
    this.bossBody.position.set(2.3, 0, 0.6);
    const robeMat = new THREE.MeshStandardMaterial({
      color: 0x160f29,
      emissive: 0x3b0764,
      emissiveIntensity: 0.5,
      roughness: 0.7,
    });
    const trimMat = new THREE.MeshBasicMaterial({ color: 0xff5fa2 });
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.2, 7), robeMat);
    cloak.position.y = 1.2;
    this.bossBody.add(cloak);
    const head = makeBox(0.85, 0.85, 0.85, robeMat);
    head.position.y = 2.55;
    this.bossBody.add(head);
    const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.0, 0.1, 8), robeMat);
    hatBrim.position.y = 3.0;
    this.bossBody.add(hatBrim);
    const hatTip = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.2, 7), robeMat);
    hatTip.position.set(0, 3.6, -0.1);
    hatTip.rotation.x = -0.2;
    this.bossBody.add(hatTip);
    for (const s of [-1, 1]) {
      const eye = makeBox(0.18, 0.12, 0.06, trimMat);
      eye.position.set(s * 0.2, 2.6, 0.44);
      this.bossBody.add(eye);
    }
    const staff = makeBox(0.1, 2.8, 0.1, new THREE.MeshStandardMaterial({ color: 0x4c1d95 }));
    staff.position.set(0.85, 1.5, 0.2);
    this.bossBody.add(staff);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), trimMat);
    orb.position.set(0.85, 2.95, 0.2);
    this.bossBody.add(orb);

    this.beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.75, 24, 8, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xff5fa2,
        transparent: true,
        opacity: 0.13,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    this.beacon.position.y = 12;
    this.root.add(this.beacon);

    const badge = makeFloatingBadge('LORD UMBRA', '#ff5fa2');
    badge.position.set(1.1, 4.7, 0);
    this.root.add(badge);
  }

  getLumiaCageWorldPos(): THREE.Vector3 {
    return this.root.position.clone().add(this.cageCenterOffset);
  }

  setActive(active: boolean): void {
    this.root.visible = active && !this.defeated;
  }

  setBrokenLockCount(brokenCount: number): void {
    this.chainRings.forEach((ring, idx) => {
      ring.visible = idx >= brokenCount;
    });
  }

  triggerHit(): void {
    this.hitShake = 1.0;
  }

  markDefeated(): void {
    this.defeated = true;
    this.root.visible = false;
  }

  revive(): void {
    this.defeated = false;
  }

  update(dt: number, time: number, kittyPos: THREE.Vector3): void {
    if (!this.root.visible || this.defeated) return;
    const dx = kittyPos.x - (this.root.position.x + this.bossBody.position.x);
    const dz = kittyPos.z - (this.root.position.z + this.bossBody.position.z);
    this.bossBody.rotation.y = Math.atan2(dx, dz);

    let shakeX = 0;
    if (this.hitShake > 0) {
      this.hitShake = Math.max(0, this.hitShake - dt * 2.5);
      shakeX = Math.sin(this.hitShake * Math.PI * 8) * 0.35 * this.hitShake;
    }
    this.bossBody.position.x = 2.3 + shakeX;
    this.bossBody.position.y = Math.sin(time * 2.4) * 0.22 + 0.15;

    this.chainRings.forEach((r, idx) => {
      r.rotation.z = time * (idx % 2 === 0 ? 1.5 : -1.5);
    });
    this.beacon.rotation.y = time * 0.6;
  }
}
