import * as THREE from 'three';

export interface KittyAppearance {
  hat: string | null;
  outfit: string | null;
  shoes: string | null;
  face: string | null;
}

/**
 * Low-poly stylized 3D Kitty matching Kenney's vibrant geometric style.
 * Supports simultaneous 3D Hats, Outfits/Clothes, Animated Boots/Shoes, and Face Looks!
 * Faces +Z in local space.
 */
export class KittyCharacter {
  readonly root = new THREE.Group();
  private readonly visual = new THREE.Group();
  private readonly head = new THREE.Group();
  private readonly tailPivot = new THREE.Group();
  private readonly hatSlot = new THREE.Group();
  private readonly hatMeshes = new Map<string, THREE.Group>();
  private readonly outfitMeshes = new Map<string, THREE.Group>();
  private readonly shoeMeshes = new Map<string, THREE.Group[]>();
  private readonly faceMeshes = new Map<string, THREE.Group>();
  private readonly legs: THREE.Mesh[] = [];
  private readonly eyeGlowMat: THREE.MeshStandardMaterial;
  private readonly bellMat: THREE.MeshStandardMaterial;
  private readonly collarHalo: THREE.Mesh;
  private fairyWingL?: THREE.Mesh;
  private fairyWingR?: THREE.Mesh;

  private walkPhase = 0;
  private meowBounce = 0;

  constructor() {
    this.root.add(this.visual);

    const orange = new THREE.MeshStandardMaterial({
      color: 0xf4973c,
      roughness: 0.78,
    });
    const orangeDark = new THREE.MeshStandardMaterial({
      color: 0xd97324,
      roughness: 0.8,
    });
    const cream = new THREE.MeshStandardMaterial({
      color: 0xfff3d6,
      roughness: 0.82,
    });
    const pink = new THREE.MeshStandardMaterial({
      color: 0xff8da1,
      roughness: 0.75,
    });
    const dark = new THREE.MeshStandardMaterial({
      color: 0x1e2430,
      roughness: 0.4,
    });
    this.eyeGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xffbf47,
      emissiveIntensity: 0.75,
      roughness: 0.3,
    });
    const collarMat = new THREE.MeshStandardMaterial({
      color: 0xe84158,
      roughness: 0.55,
    });
    const bellMat = new THREE.MeshStandardMaterial({
      color: 0xffd32a,
      roughness: 0.3,
      metalness: 0.35,
      emissive: 0x000000,
      emissiveIntensity: 0,
    });
    this.bellMat = bellMat;

    const makeBox = (
      w: number,
      h: number,
      d: number,
      mat: THREE.Material,
    ): THREE.Mesh => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    // Body
    const body = makeBox(0.56, 0.42, 0.86, orange);
    body.position.set(0, 0.44, 0);
    this.visual.add(body);

    // Cream chest & belly patch
    const belly = makeBox(0.42, 0.24, 0.58, cream);
    belly.position.set(0, 0.34, 0.12);
    this.visual.add(belly);

    // Tabby back stripes
    for (const zOff of [-0.22, -0.02, 0.16]) {
      const stripe = makeBox(0.58, 0.08, 0.1, orangeDark);
      stripe.position.set(0, 0.62, zOff);
      this.visual.add(stripe);
    }

    // Collar + bell
    const collar = makeBox(0.46, 0.1, 0.14, collarMat);
    collar.position.set(0, 0.54, 0.38);
    this.visual.add(collar);

    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), bellMat);
    bell.position.set(0, 0.46, 0.46);
    bell.castShadow = true;
    this.visual.add(bell);

    this.collarHalo = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 10),
      new THREE.MeshBasicMaterial({
        color: 0x62ffd0,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      }),
    );
    this.collarHalo.position.copy(bell.position);
    this.collarHalo.visible = false;
    this.visual.add(this.collarHalo);

    // Head group
    this.head.position.set(0, 0.72, 0.44);
    this.visual.add(this.head);

    const cranium = makeBox(0.56, 0.46, 0.5, orange);
    this.head.add(cranium);

    // Muzzle
    const muzzle = makeBox(0.32, 0.18, 0.16, cream);
    muzzle.position.set(0, -0.09, 0.24);
    this.head.add(muzzle);

    // Nose
    const nose = makeBox(0.09, 0.06, 0.06, pink);
    nose.position.set(0, -0.04, 0.32);
    this.head.add(nose);

    // Eyes
    for (const side of [-1, 1]) {
      const eye = makeBox(0.09, 0.11, 0.06, dark);
      eye.position.set(side * 0.14, 0.04, 0.24);
      this.head.add(eye);

      const glint = makeBox(0.045, 0.045, 0.025, this.eyeGlowMat);
      glint.position.set(side * 0.15, 0.06, 0.27);
      this.head.add(glint);

      // Pointy ears
      const earGeo = new THREE.ConeGeometry(0.13, 0.25, 4);
      const ear = new THREE.Mesh(earGeo, orangeDark);
      ear.position.set(side * 0.18, 0.31, 0.0);
      ear.rotation.y = Math.PI / 4;
      ear.rotation.z = -side * 0.14;
      ear.castShadow = true;
      this.head.add(ear);

      const innerEarGeo = new THREE.ConeGeometry(0.07, 0.16, 4);
      const innerEar = new THREE.Mesh(innerEarGeo, pink);
      innerEar.position.set(side * 0.18, 0.29, 0.04);
      innerEar.rotation.y = Math.PI / 4;
      innerEar.rotation.z = -side * 0.14;
      this.head.add(innerEar);

      // Whiskers
      for (const yOff of [-0.07, -0.12]) {
        const whisker = makeBox(0.22, 0.02, 0.02, cream);
        whisker.position.set(side * 0.26, yOff, 0.24);
        whisker.rotation.z = side * (yOff === -0.07 ? 0.12 : -0.1);
        this.head.add(whisker);
      }
    }

    // Wearable 3D Hat slot + Face overlays on head
    this.hatSlot.position.set(0, 0.24, 0.02);
    this.head.add(this.hatSlot);
    this.buildHats();
    this.buildFaceLooks();

    // Wearable 3D Outfits on body
    this.buildOutfits();

    // Legs (FL, FR, BL, BR)
    const legPositions: [number, number][] = [
      [-0.17, 0.26],
      [0.17, 0.26],
      [-0.17, -0.26],
      [0.17, -0.26],
    ];
    for (const [lx, lz] of legPositions) {
      const leg = makeBox(0.16, 0.28, 0.16, orange);
      leg.position.set(lx, 0.14, lz);
      const paw = makeBox(0.17, 0.08, 0.19, cream);
      paw.position.set(0, -0.1, 0.02);
      leg.add(paw);
      this.visual.add(leg);
      this.legs.push(leg);
    }

    // Wearable 3D Shoes/Boots attached directly to all 4 legs!
    this.buildShoes();

    // Tail
    this.tailPivot.position.set(0, 0.56, -0.42);
    this.visual.add(this.tailPivot);

    const tailBase = makeBox(0.12, 0.42, 0.12, orangeDark);
    tailBase.position.set(0, 0.18, -0.08);
    tailBase.rotation.x = -0.35;
    this.tailPivot.add(tailBase);

    const tailTip = makeBox(0.13, 0.14, 0.13, cream);
    tailTip.position.set(0, 0.37, -0.15);
    this.tailPivot.add(tailTip);
  }

  private buildHats(): void {
    const hatDark = new THREE.MeshStandardMaterial({ color: 0x241936, roughness: 0.85 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd25a, roughness: 0.35, metalness: 0.35 });

    // 1. Starlight Witch Hat
    const witch = new THREE.Group();
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.44, 0.05, 10), hatDark);
    brim.position.y = 0.02;
    witch.add(brim);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 8), hatDark);
    cone.position.set(0, 0.3, -0.03);
    cone.rotation.x = -0.14;
    witch.add(cone);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.08), goldMat);
    band.position.set(0, 0.08, 0.2);
    witch.add(band);
    witch.visible = false;
    this.hatSlot.add(witch);
    this.hatMeshes.set('witch-hat', witch);

    // 2. Golden Cat Crown
    const crown = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.14, 6), goldMat);
    base.position.y = 0.07;
    crown.add(base);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 4), goldMat);
      tip.position.set(Math.cos(a) * 0.18, 0.19, Math.sin(a) * 0.18);
      crown.add(tip);
    }
    crown.visible = false;
    this.hatSlot.add(crown);
    this.hatMeshes.set('crown', crown);

    // 3. Owl Reading Glasses
    const glasses = new THREE.Group();
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xffd25a, metalness: 0.5, roughness: 0.3 });
    for (const s of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 12), rimMat);
      ring.position.set(s * 0.14, -0.2, 0.27);
      glasses.add(ring);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.025, 0.025), rimMat);
    bridge.position.set(0, -0.2, 0.27);
    glasses.add(bridge);
    glasses.visible = false;
    this.hatSlot.add(glasses);
    this.hatMeshes.set('glasses', glasses);

    // 4. Moon-Lantern Halo
    const halo = new THREE.Group();
    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.28, 0.04, 8, 18),
      new THREE.MeshBasicMaterial({ color: 0x62ffd0 }),
    );
    haloRing.rotation.x = Math.PI / 2;
    haloRing.position.y = 0.28;
    halo.add(haloRing);
    halo.visible = false;
    this.hatSlot.add(halo);
    this.hatMeshes.set('moon-halo', halo);

    // 5. Flower Crown (NEW!)
    const flowerCrown = new THREE.Group();
    const vineMat = new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.8 });
    const vine = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.035, 6, 14), vineMat);
    vine.rotation.x = Math.PI / 2;
    vine.position.y = 0.04;
    flowerCrown.add(vine);
    const petalColors = [0xff70a6, 0xffd25a, 0xc578ff, 0x62ffd0, 0xff9f43, 0xff70a6];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const flower = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.075, 0),
        new THREE.MeshStandardMaterial({ color: petalColors[i], roughness: 0.5 }),
      );
      flower.position.set(Math.cos(a) * 0.27, 0.08, Math.sin(a) * 0.27);
      flowerCrown.add(flower);
    }
    flowerCrown.visible = false;
    this.hatSlot.add(flowerCrown);
    this.hatMeshes.set('flower-crown', flowerCrown);

    // 6. Ribbon Magic Bow (NEW!)
    const bow = new THREE.Group();
    const bowMat = new THREE.MeshStandardMaterial({ color: 0xff5fa2, roughness: 0.55 });
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.09), bowMat);
      wing.position.set(s * 0.14, 0.09, 0.04);
      wing.rotation.z = s * 0.22;
      bow.add(wing);
    }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), goldMat);
    knot.position.set(0, 0.08, 0.05);
    bow.add(knot);
    bow.visible = false;
    this.hatSlot.add(bow);
    this.hatMeshes.set('magic-bow', bow);
  }

  private buildOutfits(): void {
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd25a, roughness: 0.35, metalness: 0.35 });

    // 1. Starlight Wizard Cape
    const starCape = new THREE.Group();
    const capeMat = new THREE.MeshStandardMaterial({
      color: 0x5c2d91,
      roughness: 0.72,
      side: THREE.DoubleSide,
    });
    const drape = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.08, 0.78), capeMat);
    drape.position.set(0, 0.67, -0.06);
    drape.rotation.x = -0.08;
    starCape.add(drape);
    for (const s of [-1, 1]) {
      const sideFlap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.26, 0.68), capeMat);
      sideFlap.position.set(s * 0.31, 0.54, -0.08);
      starCape.add(sideFlap);
    }
    const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), goldMat);
    clasp.position.set(0, 0.69, 0.28);
    starCape.add(clasp);
    starCape.visible = false;
    this.visual.add(starCape);
    this.outfitMeshes.set('star-cape', starCape);

    // 2. Cozy Striped Sweater
    const sweater = new THREE.Group();
    const roseMat = new THREE.MeshStandardMaterial({ color: 0xe84a7f, roughness: 0.9 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.9 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.61, 0.45, 0.62), roseMat);
    torso.position.set(0, 0.45, 0.02);
    sweater.add(torso);
    for (const z of [-0.16, 0.04, 0.22]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.63, 0.46, 0.07), stripeMat);
      band.position.set(0, 0.45, z);
      sweater.add(band);
    }
    sweater.visible = false;
    this.visual.add(sweater);
    this.outfitMeshes.set('cozy-sweater', sweater);

    // 3. Shimmer Fairy Wings!
    const wings = new THREE.Group();
    const wingMat = new THREE.MeshBasicMaterial({
      color: 0x8fffdc,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
    });
    const wingGeo = new THREE.BoxGeometry(0.55, 0.04, 0.34);
    this.fairyWingL = new THREE.Mesh(wingGeo, wingMat);
    this.fairyWingL.position.set(-0.36, 0.74, -0.04);
    this.fairyWingL.rotation.z = 0.45;
    this.fairyWingR = new THREE.Mesh(wingGeo, wingMat);
    this.fairyWingR.position.set(0.36, 0.74, -0.04);
    this.fairyWingR.rotation.z = -0.45;
    wings.add(this.fairyWingL, this.fairyWingR);
    wings.visible = false;
    this.visual.add(wings);
    this.outfitMeshes.set('fairy-wings', wings);

    // 4. Royal Velvet Cloak
    const royal = new THREE.Group();
    const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x9b1c31, roughness: 0.68 });
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.1, 0.82), crimsonMat);
    top.position.set(0, 0.67, -0.08);
    top.rotation.x = -0.09;
    royal.add(top);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.12), goldMat);
    trim.position.set(0, 0.69, 0.28);
    royal.add(trim);
    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.1), goldMat);
    backTrim.position.set(0, 0.62, -0.46);
    royal.add(backTrim);
    royal.visible = false;
    this.visual.add(royal);
    this.outfitMeshes.set('royal-cloak', royal);
  }

  private buildShoes(): void {
    const configs: { id: string; colors: number[]; soleColor: number }[] = [
      { id: 'red-boots', colors: [0xd9264a, 0xd9264a, 0xd9264a, 0xd9264a], soleColor: 0xffd25a },
      { id: 'sparkle-sneakers', colors: [0x2ec4b6, 0x2ec4b6, 0x2ec4b6, 0x2ec4b6], soleColor: 0xffffff },
      { id: 'rainbow-socks', colors: [0xff70a6, 0x7eb6ff, 0x62ffd0, 0xffd25a], soleColor: 0xffffff },
      { id: 'gold-slippers', colors: [0xffd25a, 0xffd25a, 0xffd25a, 0xffd25a], soleColor: 0xff9f43 },
    ];

    for (const cfg of configs) {
      const perLeg: THREE.Group[] = [];
      const soleMat = new THREE.MeshStandardMaterial({ color: cfg.soleColor, roughness: 0.45 });
      this.legs.forEach((leg, idx) => {
        const boot = new THREE.Group();
        const bootMat = new THREE.MeshStandardMaterial({
          color: cfg.colors[idx],
          roughness: 0.42,
          metalness: cfg.id === 'gold-slippers' ? 0.45 : 0.08,
        });
        const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.14, 0.21), bootMat);
        cuff.position.set(0, -0.07, 0.02);
        boot.add(cuff);
        const sole = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.045, 0.23), soleMat);
        sole.position.set(0, -0.14, 0.03);
        boot.add(sole);
        boot.visible = false;
        leg.add(boot);
        perLeg.push(boot);
      });
      this.shoeMeshes.set(cfg.id, perLeg);
    }
  }

  private buildFaceLooks(): void {
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xff70a6 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.85 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.2, metalness: 0.5 });
    const goldBasic = new THREE.MeshBasicMaterial({ color: 0xffd25a });

    // 1. Starry Eyes & Rosy Blush
    const starry = new THREE.Group();
    for (const s of [-1, 1]) {
      const blush = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.03), blushMat);
      blush.position.set(s * 0.21, -0.05, 0.25);
      starry.add(blush);
      const star = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.02), whiteMat);
      star.position.set(s * 0.12, 0.08, 0.285);
      starry.add(star);
    }
    starry.visible = false;
    this.head.add(starry);
    this.faceMeshes.set('starry-eyes', starry);

    // 2. Cool Shades!
    const shades = new THREE.Group();
    for (const s of [-1, 1]) {
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.05), darkMat);
      lens.position.set(s * 0.14, 0.04, 0.27);
      shades.add(lens);
    }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.035, 0.05), new THREE.MeshBasicMaterial({ color: 0x62ffd0 }));
    bar.position.set(0, 0.08, 0.275);
    shades.add(bar);
    shades.visible = false;
    this.head.add(shades);
    this.faceMeshes.set('cool-shades', shades);

    // 3. Calico Cutie (snowy forehead tuft + cute eyelashes + pink cheeks)
    const calico = new THREE.Group();
    const tuft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.05), whiteMat);
    tuft.position.set(0, 0.15, 0.24);
    calico.add(tuft);
    for (const s of [-1, 1]) {
      const blush = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.055, 0.03), blushMat);
      blush.position.set(s * 0.21, -0.05, 0.25);
      calico.add(blush);
      const lash = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.022, 0.025), darkMat);
      lash.position.set(s * 0.2, 0.09, 0.265);
      lash.rotation.z = s * 0.35;
      calico.add(lash);
    }
    calico.visible = false;
    this.head.add(calico);
    this.faceMeshes.set('calico-cute', calico);

    // 4. Midnight Mystic (forehead golden star gem + violet glowing eyes)
    const mystic = new THREE.Group();
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), goldBasic);
    gem.position.set(0, 0.14, 0.27);
    mystic.add(gem);
    mystic.visible = false;
    this.head.add(mystic);
    this.faceMeshes.set('midnight-mystic', mystic);
  }

  setHat(hatId: string | null): void {
    for (const [id, group] of this.hatMeshes) {
      group.visible = id === hatId;
    }
  }

  setOutfit(outfitId: string | null): void {
    for (const [id, group] of this.outfitMeshes) {
      group.visible = id === outfitId;
    }
  }

  setShoes(shoesId: string | null): void {
    for (const [id, legBoots] of this.shoeMeshes) {
      const show = id === shoesId;
      for (const b of legBoots) b.visible = show;
    }
  }

  setFace(faceId: string | null): void {
    for (const [id, group] of this.faceMeshes) {
      group.visible = id === faceId;
    }
    // Update kitty's eye glow palette per face look!
    if (faceId === 'starry-eyes') {
      this.eyeGlowMat.color.setHex(0x8fffdc);
      this.eyeGlowMat.emissive.setHex(0x38bdf8);
    } else if (faceId === 'calico-cute') {
      this.eyeGlowMat.color.setHex(0x86efac);
      this.eyeGlowMat.emissive.setHex(0x22c55e);
    } else if (faceId === 'midnight-mystic') {
      this.eyeGlowMat.color.setHex(0xe9d5ff);
      this.eyeGlowMat.emissive.setHex(0xc578ff);
    } else {
      this.eyeGlowMat.color.setHex(0xffe49e);
      this.eyeGlowMat.emissive.setHex(0xffbf47);
    }
  }

  setAppearance(look: KittyAppearance): void {
    this.setHat(look.hat);
    this.setOutfit(look.outfit);
    this.setShoes(look.shoes);
    this.setFace(look.face);
  }

  setCollarLevel(level: number): void {
    if (level <= 0) {
      this.bellMat.emissive.setHex(0x000000);
      this.bellMat.emissiveIntensity = 0;
      this.collarHalo.visible = false;
    } else if (level === 1) {
      this.bellMat.emissive.setHex(0x62ffd0);
      this.bellMat.emissiveIntensity = 0.9;
      (this.collarHalo.material as THREE.MeshBasicMaterial).color.setHex(0x62ffd0);
      this.collarHalo.visible = true;
    } else if (level === 2) {
      this.bellMat.emissive.setHex(0xffd25a);
      this.bellMat.emissiveIntensity = 1.1;
      (this.collarHalo.material as THREE.MeshBasicMaterial).color.setHex(0xffd25a);
      this.collarHalo.visible = true;
    } else {
      // Lv. 3+: Radiant Mystic Violet-Gold!
      this.bellMat.emissive.setHex(0xc578ff);
      this.bellMat.emissiveIntensity = 1.3;
      (this.collarHalo.material as THREE.MeshBasicMaterial).color.setHex(0xc578ff);
      this.collarHalo.visible = true;
    }
  }

  triggerMeow(): void {
    this.meowBounce = 1.0;
  }

  update(dt: number, speed: number, isGrounded: boolean, time: number): void {
    const normalizedSpeed = Math.min(speed / 7, 1.4);

    if (normalizedSpeed > 0.05 && isGrounded) {
      this.walkPhase += dt * (9 + normalizedSpeed * 7);
    } else {
      this.walkPhase *= Math.max(0, 1 - dt * 8);
    }

    const stride = Math.sin(this.walkPhase) * 0.55 * Math.min(normalizedSpeed, 1);
    this.legs[0].rotation.x = stride;
    this.legs[1].rotation.x = -stride;
    this.legs[2].rotation.x = -stride;
    this.legs[3].rotation.x = stride;

    const walkBob = isGrounded ? Math.abs(Math.sin(this.walkPhase)) * 0.06 * Math.min(normalizedSpeed, 1) : 0;
    this.visual.position.y = walkBob;

    if (!isGrounded) {
      this.visual.scale.set(0.92, 1.12, 0.96);
    } else {
      this.visual.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 14));
    }

    // Flutter fairy wings if wearing them!
    if (this.fairyWingL && this.fairyWingR && this.outfitMeshes.get('fairy-wings')?.visible) {
      const flap = Math.sin(time * 12) * 0.3;
      this.fairyWingL.rotation.z = 0.45 + flap;
      this.fairyWingR.rotation.z = -0.45 - flap;
    }

    // Happy wagging tail
    const tailWagFreq = 3.2 + normalizedSpeed * 4;
    this.tailPivot.rotation.z = Math.sin(time * tailWagFreq) * 0.32;
    this.tailPivot.rotation.x = 0.25 + Math.cos(time * 2.5) * 0.08;

    // Head perk on meow
    if (this.meowBounce > 0) {
      this.meowBounce = Math.max(0, this.meowBounce - dt * 3.2);
      const lift = Math.sin(this.meowBounce * Math.PI);
      this.head.rotation.x = -lift * 0.35;
      this.head.scale.setScalar(1 + lift * 0.08);
    } else {
      this.head.rotation.x = Math.sin(time * 2.1) * 0.04;
      this.head.scale.setScalar(1);
    }
  }
}
