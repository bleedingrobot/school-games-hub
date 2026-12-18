import * as THREE from 'three';
import type { BiText } from './text';
import type { MathBranch } from './text';
import { makeFloatingBadge } from './creatures';

export type OutdoorNpcKind =
  | 'fox'
  | 'tuxedo-cat'
  | 'hedgehog'
  | 'hound'
  | 'toad'
  | 'greta'
  | 'jasper'
  | 'hugo';

export type OutdoorNpcAction = 'hat-shop' | 'teach' | 'study-hub' | 'chat';

export interface OutdoorNpcSpec {
  id: string;
  kind: OutdoorNpcKind;
  name: BiText;
  badgeText: string;
  badgeColor: string;
  x: number;
  z: number;
  action: OutdoorNpcAction;
  preferredBranch?: MathBranch;
  dialogue: BiText;
}

function makeBox(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/**
 * Low-poly animated 3D outdoor animals & townsfolk bringing Midnight Citty to life!
 */
export class OutdoorNpc {
  readonly root = new THREE.Group();
  readonly spec: OutdoorNpcSpec;

  private readonly body = new THREE.Group();
  private readonly tail?: THREE.Object3D;
  private readonly phase: number;
  private hop = 0;

  constructor(spec: OutdoorNpcSpec, groundY: number) {
    this.spec = spec;
    this.phase = (spec.x * 0.21 + spec.z * 0.37) % (Math.PI * 2);
    this.root.position.set(spec.x, groundY, spec.z);
    this.root.add(this.body);

    this.tail = this.buildVisual(spec.kind);

    const badge = makeFloatingBadge(spec.badgeText, spec.badgeColor);
    badge.position.set(0, spec.kind === 'greta' || spec.kind === 'jasper' || spec.kind === 'hugo' ? 2.45 : 1.75, 0);
    this.root.add(badge);
  }

  triggerHop(): void {
    this.hop = 1.0;
  }

  private buildVisual(kind: OutdoorNpcKind): THREE.Object3D | undefined {
    const dark = new THREE.MeshStandardMaterial({ color: 0x1b202b, roughness: 0.6 });
    const white = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.85 });
    const eyeGlow = new THREE.MeshBasicMaterial({ color: 0xffd25a });

    if (kind === 'fox') {
      // Pip the Red Fox (Hat Shopkeeper!)
      const russet = new THREE.MeshStandardMaterial({ color: 0xd95929, roughness: 0.82 });
      const b = makeBox(0.5, 0.38, 0.8, russet);
      b.position.y = 0.42;
      this.body.add(b);
      const chest = makeBox(0.36, 0.26, 0.24, white);
      chest.position.set(0, 0.38, 0.34);
      this.body.add(chest);
      const head = makeBox(0.46, 0.38, 0.48, russet);
      head.position.set(0, 0.72, 0.42);
      this.body.add(head);
      const snout = makeBox(0.24, 0.16, 0.24, white);
      snout.position.set(0, 0.64, 0.68);
      this.body.add(snout);
      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 4), dark);
        ear.position.set(s * 0.15, 0.98, 0.38);
        this.body.add(ear);
        const eye = makeBox(0.08, 0.08, 0.04, eyeGlow);
        eye.position.set(s * 0.12, 0.76, 0.66);
        this.body.add(eye);
      }
      // Cute merchant hat on Pip
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.34, 6), new THREE.MeshStandardMaterial({ color: 0x5c2d91 }));
      hat.position.set(0, 1.04, 0.42);
      this.body.add(hat);
      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0.48, -0.4);
      const tMesh = makeBox(0.22, 0.22, 0.65, russet);
      tMesh.position.set(0, 0.12, -0.28);
      tMesh.rotation.x = 0.35;
      tailPivot.add(tMesh);
      const tip = makeBox(0.2, 0.2, 0.22, white);
      tip.position.set(0, 0.24, -0.56);
      tailPivot.add(tip);
      this.body.add(tailPivot);
      return tailPivot;
    }

    if (kind === 'tuxedo-cat') {
      // Mittens the Sassy Tuxedo Dock-Cat
      const b = makeBox(0.52, 0.38, 0.82, dark);
      b.position.y = 0.4;
      this.body.add(b);
      const bib = makeBox(0.36, 0.26, 0.22, white);
      bib.position.set(0, 0.36, 0.34);
      this.body.add(bib);
      const head = makeBox(0.5, 0.42, 0.44, dark);
      head.position.set(0, 0.68, 0.4);
      this.body.add(head);
      for (const s of [-1, 1]) {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 4), dark);
        ear.position.set(s * 0.15, 0.96, 0.4);
        this.body.add(ear);
        const eye = makeBox(0.09, 0.09, 0.04, new THREE.MeshBasicMaterial({ color: 0x62ffd0 }));
        eye.position.set(s * 0.12, 0.72, 0.62);
        this.body.add(eye);
        const paw = makeBox(0.16, 0.1, 0.18, white);
        paw.position.set(s * 0.16, 0.08, 0.28);
        this.body.add(paw);
      }
      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0.5, -0.4);
      const tMesh = makeBox(0.1, 0.42, 0.1, dark);
      tMesh.position.set(0, 0.18, -0.06);
      tailPivot.add(tMesh);
      this.body.add(tailPivot);
      return tailPivot;
    }

    if (kind === 'hedgehog') {
      // Bramble the Hedgehog
      const quillMat = new THREE.MeshStandardMaterial({ color: 0x5c4636, roughness: 0.92 });
      const bellyMat = new THREE.MeshStandardMaterial({ color: 0xcbb49a, roughness: 0.88 });
      const quills = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), quillMat);
      quills.scale.set(1.0, 0.85, 1.2);
      quills.position.set(0, 0.34, -0.05);
      quills.castShadow = true;
      this.body.add(quills);
      const face = makeBox(0.38, 0.28, 0.34, bellyMat);
      face.position.set(0, 0.28, 0.36);
      this.body.add(face);
      const nose = makeBox(0.1, 0.08, 0.1, dark);
      nose.position.set(0, 0.26, 0.55);
      this.body.add(nose);
      for (const s of [-1, 1]) {
        const eye = makeBox(0.07, 0.07, 0.04, eyeGlow);
        eye.position.set(s * 0.11, 0.34, 0.52);
        this.body.add(eye);
      }
      // Tiny glowing lantern on back
      const lamp = makeBox(0.16, 0.2, 0.16, new THREE.MeshBasicMaterial({ color: 0xffb347 }));
      lamp.position.set(0, 0.76, -0.05);
      this.body.add(lamp);
      return undefined;
    }

    if (kind === 'hound') {
      // Toby the Sleepy Hound
      const tan = new THREE.MeshStandardMaterial({ color: 0xb08052, roughness: 0.86 });
      const earMat = new THREE.MeshStandardMaterial({ color: 0x5e3c24, roughness: 0.88 });
      const b = makeBox(0.66, 0.52, 1.05, tan);
      b.position.y = 0.56;
      this.body.add(b);
      for (const [lx, lz] of [[-0.2, 0.34], [0.2, 0.34], [-0.2, -0.34], [0.2, -0.34]]) {
        const leg = makeBox(0.18, 0.36, 0.18, tan);
        leg.position.set(lx, 0.18, lz);
        this.body.add(leg);
      }
      const head = makeBox(0.56, 0.48, 0.58, tan);
      head.position.set(0, 0.92, 0.56);
      this.body.add(head);
      for (const s of [-1, 1]) {
        const ear = makeBox(0.14, 0.34, 0.22, earMat);
        ear.position.set(s * 0.32, 0.86, 0.5);
        this.body.add(ear);
        const eye = makeBox(0.09, 0.09, 0.04, dark);
        eye.position.set(s * 0.14, 0.98, 0.85);
        this.body.add(eye);
      }
      const nose = makeBox(0.16, 0.12, 0.12, dark);
      nose.position.set(0, 0.86, 0.88);
      this.body.add(nose);
      const tailPivot = new THREE.Group();
      tailPivot.position.set(0, 0.72, -0.52);
      const tMesh = makeBox(0.12, 0.42, 0.12, earMat);
      tMesh.position.set(0, 0.16, -0.08);
      tMesh.rotation.x = -0.35;
      tailPivot.add(tMesh);
      this.body.add(tailPivot);
      return tailPivot;
    }

    if (kind === 'toad') {
      // Quakus the Moon-Toad
      const green = new THREE.MeshStandardMaterial({ color: 0x3b7a57, roughness: 0.75 });
      const belly = new THREE.MeshStandardMaterial({ color: 0xa6d8a8, roughness: 0.8 });
      const b = makeBox(0.68, 0.42, 0.64, green);
      b.position.y = 0.26;
      this.body.add(b);
      const ch = makeBox(0.52, 0.24, 0.18, belly);
      ch.position.set(0, 0.2, 0.28);
      this.body.add(ch);
      for (const s of [-1, 1]) {
        const eyeBump = makeBox(0.18, 0.18, 0.18, green);
        eyeBump.position.set(s * 0.22, 0.52, 0.18);
        this.body.add(eyeBump);
        const eye = makeBox(0.1, 0.1, 0.06, eyeGlow);
        eye.position.set(s * 0.22, 0.54, 0.27);
        this.body.add(eye);
      }
      return undefined;
    }

    // Townsfolk: Greta (amber cloak), Jasper (navy fisherman coat), Hugo (armored watchman)
    const cloakColor = kind === 'greta' ? 0x8a4b2a : kind === 'jasper' ? 0x26415c : 0x3f4756;
    const cloakMat = new THREE.MeshStandardMaterial({ color: cloakColor, roughness: 0.88 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf0c9a8, roughness: 0.8 });

    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 1.28, 6), cloakMat);
    robe.position.y = 0.64;
    robe.castShadow = true;
    this.body.add(robe);

    const head = makeBox(0.46, 0.46, 0.46, skinMat);
    head.position.y = 1.48;
    this.body.add(head);

    for (const s of [-1, 1]) {
      const eye = makeBox(0.08, 0.08, 0.04, dark);
      eye.position.set(s * 0.1, 1.5, 0.23);
      this.body.add(eye);
    }

    // Signature hat / helmet
    if (kind === 'greta') {
      const hood = makeBox(0.52, 0.24, 0.52, cloakMat);
      hood.position.y = 1.72;
      this.body.add(hood);
      const lamp = makeBox(0.2, 0.28, 0.2, new THREE.MeshBasicMaterial({ color: 0xffb347 }));
      lamp.position.set(0.46, 1.05, 0.24);
      this.body.add(lamp);
    } else if (kind === 'jasper') {
      const cap = makeBox(0.54, 0.18, 0.54, new THREE.MeshStandardMaterial({ color: 0xd99b26 }));
      cap.position.y = 1.74;
      this.body.add(cap);
    } else {
      const helm = makeBox(0.54, 0.3, 0.54, new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.4 }));
      helm.position.y = 1.74;
      this.body.add(helm);
      const spear = makeBox(0.08, 2.0, 0.08, new THREE.MeshStandardMaterial({ color: 0x5c3c24 }));
      spear.position.set(0.48, 1.0, 0.12);
      this.body.add(spear);
    }

    return undefined;
  }

  update(dt: number, time: number, kittyPos: THREE.Vector3): void {
    if (this.hop > 0) {
      this.hop = Math.max(0, this.hop - dt * 2.5);
      this.body.position.y = Math.sin(this.hop * Math.PI) * 0.32;
    } else {
      this.body.position.y =
        this.spec.kind === 'toad'
          ? Math.max(0, Math.sin(time * 2.8 + this.phase)) * 0.16
          : Math.sin(time * 2.1 + this.phase) * 0.025;
    }

    if (this.tail) {
      this.tail.rotation.z = Math.sin(time * 5.2 + this.phase) * 0.38;
    }

    const dx = kittyPos.x - this.root.position.x;
    const dz = kittyPos.z - this.root.position.z;
    if (Math.hypot(dx, dz) < 7.5) {
      const targetYaw = Math.atan2(dx, dz);
      let diff = targetYaw - this.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.root.rotation.y += diff * Math.min(1, dt * 6);
    }
  }
}
