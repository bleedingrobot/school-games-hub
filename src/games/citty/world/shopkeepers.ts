import * as THREE from 'three';

export type ShopkeeperRole =
  | 'tavern'
  | 'apothecary'
  | 'witch'
  | 'curiosity'
  | 'fishmonger'
  | 'caretaker';

interface KeeperProfile {
  displayName: string;
  title: string;
  accentColor: number;
  hovering: boolean;
  lines: readonly string[];
}

const KEEPER_PROFILES: Record<ShopkeeperRole, KeeperProfile> = {
  tavern: {
    displayName: 'Barnaby',
    title: 'Ghostly Barkeep',
    accentColor: 0xffa838,
    hovering: true,
    lines: [
      'Hoo-hoo! A midnight regular! Warm milk is on the house, little cat.',
      'Mind the hearth — my spectral tail caught a spark last Tuesday!',
      'Meow right back at ya! Best company in Citadel Square.',
    ],
  },
  apothecary: {
    displayName: 'Grimelda',
    title: 'Hooded Alchemist',
    accentColor: 0x56f5a8,
    hovering: false,
    lines: [
      'Careful on the counter! That green brew makes whiskers sparkle.',
      'Fresh catnip elixir, steeped under tonight’s full moon!',
      'Purr-fect timing, kitty. Keep an eye on the cauldron for me!',
    ],
  },
  witch: {
    displayName: 'Morgana',
    title: 'Midnight Witch',
    accentColor: 0xc578ff,
    hovering: true,
    lines: [
      'Ah, my favorite familiar returns! The velvet cat bed is all yours.',
      'Don’t mind the spell circle — it stays extra toasty for naps.',
      'A lucky meow in my cottage brings seven nights of moonbeams!',
    ],
  },
  curiosity: {
    displayName: 'Mr. Rattles',
    title: 'Skeleton Antiquarian',
    accentColor: 0xffd25a,
    hovering: false,
    lines: [
      'I’ve got a bone to pick with dust… oh! Welcome, tiny feline!',
      'Gaze into the crystal ball — it foresees many chin scratches.',
      'Clack-clack! That spooky little meow rattled my ribs!',
    ],
  },
  fishmonger: {
    displayName: 'Capt. Barnacle',
    title: 'Phantom Fishmonger',
    accentColor: 0xff8b4d,
    hovering: true,
    lines: [
      'Ahoy, little stowaway! Sniffing out tonight’s moonlit catch?',
      'Hop right up on the stall — plenty of silver fish to spare!',
      'Arrr, a sea-cat’s meow brings calm mist to Whispering Docks!',
    ],
  },
  caretaker: {
    displayName: 'Hollow Jack',
    title: 'Pumpkin Caretaker',
    accentColor: 0x62ffd0,
    hovering: false,
    lines: [
      'Heh-heh… don’t mind the coffin, the neighbor just went for a stroll.',
      'Always glad to hear soft paws in the Old Graveyard.',
      'What a haunting little meow! Even the ghosts are grinning.',
    ],
  },
};

/**
 * Low-poly animated spooky shopkeeper matching Citty's stylized blocky PS1 charm.
 * Faces +Z in local space.
 */
export class SpookyShopkeeper {
  readonly root = new THREE.Group();
  readonly displayName: string;
  readonly title: string;
  readonly role: ShopkeeperRole;

  private readonly bodyGroup = new THREE.Group();
  private readonly headGroup = new THREE.Group();
  private readonly rightArm = new THREE.Group();
  private readonly leftArm = new THREE.Group();
  private readonly hovering: boolean;
  private readonly lines: readonly string[];

  private baseY = 0;
  private baseRotY = 0;
  private currentYaw = 0;
  private bounce = 0;
  private lineIndex = 0;
  private greetedThisVisit = false;
  private readonly tmpWorldPos = new THREE.Vector3();
  private readonly tmpParentQuat = new THREE.Quaternion();

  constructor(role: ShopkeeperRole) {
    this.role = role;
    const profile = KEEPER_PROFILES[role];
    this.displayName = profile.displayName;
    this.title = profile.title;
    this.hovering = profile.hovering;
    this.lines = profile.lines;

    this.root.add(this.bodyGroup);
    this.buildCharacter(role);
  }

  setPlacement(lx: number, ly: number, lz: number, rotY = 0): void {
    this.baseY = ly;
    this.baseRotY = rotY;
    this.currentYaw = rotY;
    this.root.position.set(lx, ly, lz);
    this.root.rotation.y = rotY;
  }

  getWorldPosition(target = this.tmpWorldPos): THREE.Vector3 {
    return this.root.getWorldPosition(target);
  }

  resetVisitGreeting(): void {
    this.greetedThisVisit = false;
  }

  hasGreetedThisVisit(): boolean {
    return this.greetedThisVisit;
  }

  markGreeted(): void {
    this.greetedThisVisit = true;
  }

  triggerGreeting(): { speaker: string; text: string } {
    this.bounce = 1.0;
    const text = this.lines[this.lineIndex % this.lines.length];
    this.lineIndex += 1;
    return {
      speaker: `${this.displayName} (${this.title})`,
      text,
    };
  }

  private makeBox(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  private buildCharacter(role: ShopkeeperRole): void {
    const darkCloak = new THREE.MeshStandardMaterial({ color: 0x1e202b, roughness: 0.9 });
    const spectralMat = new THREE.MeshStandardMaterial({
      color: 0xb6f0ff,
      emissive: 0x3b9ab8,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.82,
      roughness: 0.5,
    });
    const seaGhostMat = new THREE.MeshStandardMaterial({
      color: 0x8ef2d4,
      emissive: 0x2f997a,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.84,
      roughness: 0.5,
    });
    const boneMat = new THREE.MeshStandardMaterial({ color: 0xeae2cf, roughness: 0.85 });
    const eyeGlowMat = (color: number) =>
      new THREE.MeshBasicMaterial({ color });

    // Arms pivot at shoulder height (~1.15)
    this.leftArm.position.set(-0.42, 1.15, 0);
    this.rightArm.position.set(0.42, 1.15, 0);
    this.bodyGroup.add(this.leftArm, this.rightArm);

    // Head sits at ~1.52
    this.headGroup.position.set(0, 1.52, 0);
    this.bodyGroup.add(this.headGroup);

    if (role === 'tavern') {
      // Barnaby the Ghostly Barkeep
      const ghostTail = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.7, 6), spectralMat);
      ghostTail.rotation.x = Math.PI;
      ghostTail.position.y = 0.45;
      this.bodyGroup.add(ghostTail);

      const torso = this.makeBox(0.68, 0.65, 0.46, spectralMat);
      torso.position.y = 1.05;
      this.bodyGroup.add(torso);

      const vest = this.makeBox(0.71, 0.48, 0.49, new THREE.MeshStandardMaterial({ color: 0x5c222a, roughness: 0.85 }));
      vest.position.y = 1.0;
      this.bodyGroup.add(vest);

      const bowTie = this.makeBox(0.24, 0.09, 0.08, new THREE.MeshStandardMaterial({ color: 0xffb347 }));
      bowTie.position.set(0, 1.24, 0.25);
      this.bodyGroup.add(bowTie);

      const head = this.makeBox(0.52, 0.5, 0.5, spectralMat);
      this.headGroup.add(head);
      for (const s of [-1, 1]) {
        const eye = this.makeBox(0.1, 0.13, 0.06, eyeGlowMat(0x162238));
        eye.position.set(s * 0.12, 0.04, 0.24);
        this.headGroup.add(eye);
        const pupil = this.makeBox(0.04, 0.04, 0.02, eyeGlowMat(0xfff1a8));
        pupil.position.set(s * 0.12, 0.05, 0.27);
        this.headGroup.add(pupil);
      }

      const lArm = this.makeBox(0.18, 0.45, 0.18, spectralMat);
      lArm.position.y = -0.18;
      this.leftArm.add(lArm);
      const rArm = this.makeBox(0.18, 0.45, 0.18, spectralMat);
      rArm.position.set(0, -0.14, 0.16);
      rArm.rotation.x = -0.6;
      this.rightArm.add(rArm);
      // Floating mug in hand
      const mug = this.makeBox(0.18, 0.24, 0.18, new THREE.MeshStandardMaterial({ color: 0xc99244 }));
      mug.position.set(0, -0.22, 0.34);
      this.rightArm.add(mug);
    } else if (role === 'apothecary') {
      // Grimelda the Hooded Alchemist
      const robeMat = new THREE.MeshStandardMaterial({ color: 0x1e4a3d, roughness: 0.9 });
      const trimMat = new THREE.MeshStandardMaterial({ color: 0x377a63, roughness: 0.85 });

      const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 1.32, 6), robeMat);
      robe.position.y = 0.66;
      robe.castShadow = true;
      this.bodyGroup.add(robe);

      const collar = this.makeBox(0.7, 0.16, 0.55, trimMat);
      collar.position.y = 1.28;
      this.bodyGroup.add(collar);

      // Deep dark hood with glowing amber alchemist eyes peering out
      const hood = this.makeBox(0.56, 0.52, 0.56, robeMat);
      this.headGroup.add(hood);
      const shadowFace = this.makeBox(0.4, 0.36, 0.08, darkCloak);
      shadowFace.position.set(0, -0.02, 0.25);
      this.headGroup.add(shadowFace);
      const hoodTip = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.46, 4), robeMat);
      hoodTip.position.set(0, 0.42, -0.08);
      hoodTip.rotation.x = -0.35;
      hoodTip.rotation.y = Math.PI / 4;
      this.headGroup.add(hoodTip);
      for (const s of [-1, 1]) {
        const eye = this.makeBox(0.09, 0.07, 0.04, eyeGlowMat(0xffd24c));
        eye.position.set(s * 0.1, 0.02, 0.29);
        this.headGroup.add(eye);
      }

      const lArm = this.makeBox(0.2, 0.5, 0.2, robeMat);
      lArm.position.y = -0.2;
      this.leftArm.add(lArm);
      const rArm = this.makeBox(0.2, 0.5, 0.2, robeMat);
      rArm.position.set(0, -0.14, 0.18);
      rArm.rotation.x = -0.65;
      this.rightArm.add(rArm);
      // Glowing green potion flask
      const flask = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 7, 7),
        new THREE.MeshBasicMaterial({ color: 0x56ffa8 }),
      );
      flask.position.set(0, -0.18, 0.38);
      this.rightArm.add(flask);
    } else if (role === 'witch') {
      // Morgana the Midnight Witch
      const plumMat = new THREE.MeshStandardMaterial({ color: 0x3b1e54, roughness: 0.88 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xf7c948, roughness: 0.4, metalness: 0.3 });

      const dress = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.32, 7), plumMat);
      dress.position.y = 0.72;
      dress.castShadow = true;
      this.bodyGroup.add(dress);

      const faceMat = new THREE.MeshStandardMaterial({ color: 0x8ea69a, roughness: 0.85 });
      const head = this.makeBox(0.46, 0.44, 0.46, faceMat);
      this.headGroup.add(head);
      for (const s of [-1, 1]) {
        const eye = this.makeBox(0.09, 0.08, 0.04, eyeGlowMat(0xd980ff));
        eye.position.set(s * 0.11, 0.03, 0.23);
        this.headGroup.add(eye);
      }
      // Classic wide-brimmed pointy witch hat
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.07, 10), darkCloak);
      brim.position.y = 0.22;
      this.headGroup.add(brim);
      const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.78, 8), darkCloak);
      hatCone.position.set(0, 0.62, -0.04);
      hatCone.rotation.x = -0.15;
      this.headGroup.add(hatCone);
      const buckle = this.makeBox(0.16, 0.12, 0.08, goldMat);
      buckle.position.set(0, 0.3, 0.28);
      this.headGroup.add(buckle);

      const lArm = this.makeBox(0.16, 0.48, 0.16, plumMat);
      lArm.position.y = -0.18;
      this.leftArm.add(lArm);
      const rArm = this.makeBox(0.16, 0.48, 0.16, plumMat);
      rArm.position.set(0, -0.14, 0.16);
      rArm.rotation.x = -0.6;
      this.rightArm.add(rArm);
      // Glowing wand
      const wand = this.makeBox(0.05, 0.05, 0.55, new THREE.MeshStandardMaterial({ color: 0x5c3c24 }));
      wand.position.set(0, -0.18, 0.44);
      this.rightArm.add(wand);
      const wandTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), eyeGlowMat(0xe09eff));
      wandTip.position.set(0, -0.18, 0.72);
      this.rightArm.add(wandTip);
    } else if (role === 'curiosity') {
      // Mr. Rattles the Skeleton Antiquarian
      const coatMat = new THREE.MeshStandardMaterial({ color: 0x2c2840, roughness: 0.85 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd25a, roughness: 0.35, metalness: 0.4 });

      // Legs + coat torso + rib stripes
      for (const s of [-1, 1]) {
        const leg = this.makeBox(0.14, 0.62, 0.14, boneMat);
        leg.position.set(s * 0.16, 0.31, 0);
        this.bodyGroup.add(leg);
      }
      const torso = this.makeBox(0.62, 0.68, 0.38, coatMat);
      torso.position.y = 0.96;
      this.bodyGroup.add(torso);
      for (const ry of [0.82, 0.96, 1.1]) {
        const rib = this.makeBox(0.32, 0.06, 0.06, boneMat);
        rib.position.set(0, ry, 0.2);
        this.bodyGroup.add(rib);
      }

      // Stylized skull head + golden monocle
      const skull = this.makeBox(0.46, 0.42, 0.44, boneMat);
      skull.position.y = 0.05;
      this.headGroup.add(skull);
      const jaw = this.makeBox(0.32, 0.14, 0.32, boneMat);
      jaw.position.set(0, -0.18, 0.05);
      this.headGroup.add(jaw);
      for (const s of [-1, 1]) {
        const socket = this.makeBox(0.11, 0.11, 0.06, darkCloak);
        socket.position.set(s * 0.11, 0.06, 0.21);
        this.headGroup.add(socket);
        const glint = this.makeBox(0.04, 0.04, 0.02, eyeGlowMat(0xffd25a));
        glint.position.set(s * 0.11, 0.06, 0.245);
        this.headGroup.add(glint);
      }
      const monocle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 6, 10), goldMat);
      monocle.position.set(0.11, 0.06, 0.255);
      this.headGroup.add(monocle);

      const lArm = this.makeBox(0.12, 0.5, 0.12, boneMat);
      lArm.position.y = -0.2;
      this.leftArm.add(lArm);
      const rArm = this.makeBox(0.12, 0.5, 0.12, boneMat);
      rArm.position.y = -0.2;
      this.rightArm.add(rArm);
    } else if (role === 'fishmonger') {
      // Captain Barnacle the Phantom Sailor
      const coatMat = new THREE.MeshStandardMaterial({ color: 0x22384a, roughness: 0.88 });

      const ghostBase = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.72, 6), seaGhostMat);
      ghostBase.rotation.x = Math.PI;
      ghostBase.position.y = 0.46;
      this.bodyGroup.add(ghostBase);

      const coat = this.makeBox(0.72, 0.62, 0.48, coatMat);
      coat.position.y = 1.04;
      this.bodyGroup.add(coat);

      const head = this.makeBox(0.5, 0.48, 0.48, seaGhostMat);
      this.headGroup.add(head);
      const beard = this.makeBox(0.42, 0.24, 0.18, new THREE.MeshStandardMaterial({ color: 0x456b68 }));
      beard.position.set(0, -0.22, 0.2);
      this.headGroup.add(beard);
      for (const s of [-1, 1]) {
        const eye = this.makeBox(0.09, 0.09, 0.05, eyeGlowMat(0xffc966));
        eye.position.set(s * 0.12, 0.05, 0.24);
        this.headGroup.add(eye);
      }
      // Tricorn captain hat
      const hatBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.22, 3), darkCloak);
      hatBase.position.y = 0.32;
      hatBase.rotation.y = Math.PI;
      this.headGroup.add(hatBase);

      const lArm = this.makeBox(0.18, 0.46, 0.18, coatMat);
      lArm.position.y = -0.18;
      this.leftArm.add(lArm);
      const rArm = this.makeBox(0.18, 0.46, 0.18, coatMat);
      rArm.position.set(0, -0.14, 0.16);
      rArm.rotation.x = -0.6;
      this.rightArm.add(rArm);
      const lantern = this.makeBox(0.18, 0.24, 0.18, eyeGlowMat(0xffa458));
      lantern.position.set(0, -0.22, 0.36);
      this.rightArm.add(lantern);
    } else {
      // Hollow Jack the Pumpkin-Headed Caretaker
      const cloakMat = new THREE.MeshStandardMaterial({ color: 0x23262e, roughness: 0.92 });
      const pumpkinMat = new THREE.MeshStandardMaterial({
        color: 0xe67322,
        emissive: 0x6b2800,
        emissiveIntensity: 0.35,
        roughness: 0.75,
      });
      const stemMat = new THREE.MeshStandardMaterial({ color: 0x385930, roughness: 0.9 });

      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.56, 1.32, 6), cloakMat);
      body.position.y = 0.66;
      body.castShadow = true;
      this.bodyGroup.add(body);

      const shoulderCape = this.makeBox(0.84, 0.2, 0.56, cloakMat);
      shoulderCape.position.y = 1.24;
      this.bodyGroup.add(shoulderCape);

      // Glowing jack-o'-lantern head!
      const pumpkin = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 7), pumpkinMat);
      pumpkin.scale.set(1.08, 0.92, 1.0);
      pumpkin.castShadow = true;
      this.headGroup.add(pumpkin);
      const stem = this.makeBox(0.08, 0.18, 0.08, stemMat);
      stem.position.set(0, 0.34, 0);
      stem.rotation.z = 0.2;
      this.headGroup.add(stem);

      // Carved glowing eyes & spooky grin
      const glow = eyeGlowMat(0xffe169);
      for (const s of [-1, 1]) {
        const eye = this.makeBox(0.11, 0.09, 0.06, glow);
        eye.position.set(s * 0.12, 0.05, 0.3);
        eye.rotation.z = s * 0.22;
        this.headGroup.add(eye);
      }
      const grin = this.makeBox(0.28, 0.07, 0.06, glow);
      grin.position.set(0, -0.1, 0.31);
      this.headGroup.add(grin);

      const lArm = this.makeBox(0.18, 0.5, 0.18, cloakMat);
      lArm.position.y = -0.2;
      this.leftArm.add(lArm);
      const rArm = this.makeBox(0.18, 0.5, 0.18, cloakMat);
      rArm.position.set(0, -0.14, 0.16);
      rArm.rotation.x = -0.55;
      this.rightArm.add(rArm);
      const lamp = this.makeBox(0.18, 0.26, 0.18, eyeGlowMat(0x62ffd0));
      lamp.position.set(0, -0.24, 0.36);
      this.rightArm.add(lamp);
    }
  }

  update(dt: number, time: number, kittyWorldPos: THREE.Vector3, isKittyInside: boolean): void {
    // Hovering float or gentle breathing bob
    const bobAmp = this.hovering ? 0.13 : 0.035;
    const bobSpeed = this.hovering ? 2.4 : 2.0;
    const idleBob = Math.sin(time * bobSpeed + this.baseRotY) * bobAmp + (this.hovering ? 0.14 : 0);

    // Cheerful bounce when greeted / meowed at
    let reactLift = 0;
    if (this.bounce > 0) {
      this.bounce = Math.max(0, this.bounce - dt * 2.4);
      reactLift = Math.sin(this.bounce * Math.PI) * 0.38;
    }

    this.bodyGroup.position.y = idleBob + reactLift;

    // Gentle waving / idle arm gesture
    const waveBoost = this.bounce > 0 ? Math.sin(this.bounce * Math.PI * 3) * 0.7 : 0;
    this.leftArm.rotation.x = Math.sin(time * 2.1 + this.baseRotY) * 0.14 - waveBoost * 0.6;
    this.rightArm.rotation.z = -0.08 + Math.sin(time * 2.6) * 0.08 + waveBoost * 0.45;
    this.headGroup.rotation.z = Math.sin(time * 1.6 + this.baseRotY) * 0.06;

    // Smoothly turn to watch kitty when kitty is inside the shop!
    let targetLocalYaw = this.baseRotY;
    if (isKittyInside && this.root.parent) {
      this.root.getWorldPosition(this.tmpWorldPos);
      const dx = kittyWorldPos.x - this.tmpWorldPos.x;
      const dz = kittyWorldPos.z - this.tmpWorldPos.z;
      const worldYaw = Math.atan2(dx, dz);

      this.root.parent.getWorldQuaternion(this.tmpParentQuat);
      const parentEuler = new THREE.Euler().setFromQuaternion(this.tmpParentQuat, 'YXZ');
      targetLocalYaw = worldYaw - parentEuler.y;
    }

    let diff = targetLocalYaw - this.currentYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.currentYaw += diff * Math.min(1, dt * 6);
    this.root.rotation.y = this.currentYaw;

    // Keep base Y anchored
    this.root.position.y = this.baseY;
  }
}
