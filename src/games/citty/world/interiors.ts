import * as THREE from 'three';
import { AssetLibrary, ModelKey } from './assets';
import type { BoxCollider } from './city';
import { TrainingDummy } from './creatures';
import { ShopkeeperRole, SpookyShopkeeper } from './shopkeepers';

export type ShopTheme = ShopkeeperRole;

export type CardinalFacing = 'south' | 'north' | 'east' | 'west';

export interface EnterableBuildingSpec {
  name: string;
  theme: ShopTheme;
  /** Top-left grid cell (row, col) of the 3x2 (or 2x3 when east/west) footprint in CITY_MAP. */
  row: number;
  col: number;
  facing: CardinalFacing;
}

export interface AnimatedInteriorProp {
  kind: 'candle' | 'bubble' | 'crystal' | 'ember';
  mesh: THREE.Object3D;
  baseY: number;
  phase: number;
}

export interface CutawayWall {
  group: THREE.Group;
  /** Outward-facing normal in world space (unit XZ vector). */
  outwardNormal: THREE.Vector3;
  hidden: boolean;
}

export interface EnterableBuilding {
  name: string;
  center: THREE.Vector3;
  bounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
  };
  roofGroup: THREE.Group;
  roofBaseY: number;
  roofLift: number;
  walls: CutawayWall[];
  interiorLight: THREE.PointLight;
  baseLightIntensity: number;
  signLightColor: number;
  shopkeeper: SpookyShopkeeper;
  dummy: TrainingDummy;
  animatedProps: AnimatedInteriorProp[];
}

const FACING_ROT_Y: Record<CardinalFacing, number> = {
  south: 0,
  north: Math.PI,
  east: Math.PI / 2,
  west: -Math.PI / 2,
};

interface ThemePalette {
  wallPlain: ModelKey;
  wallWindow: ModelKey;
  stoneFloor: boolean;
  signColor: number;
  lightColor: number;
  lightIntensity: number;
  rugColor: number;
}

const THEME_PALETTES: Record<ShopTheme, ThemePalette> = {
  tavern: {
    wallPlain: 'wall-pane-painted-wood',
    wallWindow: 'wall-pane-painted-wood-window',
    stoneFloor: false,
    signColor: 0xffa838,
    lightColor: 0xff9a3c,
    lightIntensity: 5.4,
    rugColor: 0x7c262b,
  },
  apothecary: {
    wallPlain: 'wall-pane-wood',
    wallWindow: 'wall-pane-wood-window',
    stoneFloor: false,
    signColor: 0x56f5a8,
    lightColor: 0x6bffb8,
    lightIntensity: 5.0,
    rugColor: 0x2c4b44,
  },
  witch: {
    wallPlain: 'wall-pane-paint',
    wallWindow: 'wall-pane-paint-window',
    stoneFloor: false,
    signColor: 0xc578ff,
    lightColor: 0xb56cff,
    lightIntensity: 5.0,
    rugColor: 0x452759,
  },
  curiosity: {
    wallPlain: 'wall-pane-painted-wood',
    wallWindow: 'wall-pane-painted-wood-window',
    stoneFloor: false,
    signColor: 0xffd25a,
    lightColor: 0xffc65c,
    lightIntensity: 5.0,
    rugColor: 0x3b3360,
  },
  fishmonger: {
    wallPlain: 'wall-pane-wood',
    wallWindow: 'wall-pane-wood-window',
    stoneFloor: false,
    signColor: 0xff8b4d,
    lightColor: 0xffa458,
    lightIntensity: 5.0,
    rugColor: 0x2f4d5e,
  },
  caretaker: {
    wallPlain: 'wall-pane',
    wallWindow: 'wall-pane-window',
    stoneFloor: true,
    signColor: 0x62ffd0,
    lightColor: 0x5af0be,
    lightIntensity: 4.8,
    rugColor: 0x2e3640,
  },
};

export function buildEnterableBuilding(
  spec: EnterableBuildingSpec,
  cx: number,
  cz: number,
  tileSize: number,
  groundY: number,
  assets: AssetLibrary,
  parentGroup: THREE.Group,
  colliders: BoxCollider[],
): EnterableBuilding {
  const palette = THEME_PALETTES[spec.theme];
  const rotY = FACING_ROT_Y[spec.facing];
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);

  // Spacious 3x2 footprint: 12 units wide (local X: -6..+6) x 8 units deep (local Z: -4..+4)
  const halfW = tileSize * 1.5; // 6
  const halfD = tileSize; // 4
  const wallHeight = 4.6;

  const bGroup = new THREE.Group();
  bGroup.position.set(cx, 0, cz);
  bGroup.rotation.y = rotY;
  parentGroup.add(bGroup);

  const roofGroup = new THREE.Group();
  roofGroup.position.y = wallHeight;
  bGroup.add(roofGroup);

  const animatedProps: AnimatedInteriorProp[] = [];

  const placeLocal = (
    target: THREE.Group,
    key: ModelKey,
    lx: number,
    ly: number,
    lz: number,
    lRotY = 0,
    scaleX = tileSize,
    scaleY = scaleX,
    scaleZ = scaleX,
  ): THREE.Group => {
    const obj = assets.clone(key);
    obj.scale.set(scaleX, scaleY, scaleZ);
    obj.position.set(lx, ly, lz);
    obj.rotation.y = lRotY;
    target.add(obj);
    return obj;
  };

  // Transform a local AABB (at 90-deg facing rotation) into an exact world BoxCollider
  const addLocalBox = (
    lx: number,
    lz: number,
    bHalfW: number,
    bHalfD: number,
    topY = Infinity,
  ): void => {
    const wx = cx + lx * cos + lz * sin;
    const wz = cz - lx * sin + lz * cos;
    const wHalfX = Math.abs(bHalfW * cos) + Math.abs(bHalfD * sin);
    const wHalfZ = Math.abs(bHalfW * sin) + Math.abs(bHalfD * cos);
    colliders.push({
      minX: wx - wHalfX,
      maxX: wx + wHalfX,
      minZ: wz - wHalfZ,
      maxZ: wz + wHalfZ,
      topY,
    });
  };

  const makeBoxMesh = (
    w: number,
    h: number,
    d: number,
    color: number,
    emissive = 0x000000,
    emissiveIntensity = 0,
  ): THREE.Mesh => {
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.85,
      metalness: 0.05,
      emissive,
      emissiveIntensity,
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };

  const addCandle = (lx: number, ly: number, lz: number, color = 0xffbe55, tall = false): void => {
    const h = tall ? 0.44 : 0.24;
    const wax = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.075, h, 6),
      new THREE.MeshStandardMaterial({ color: 0xeee5cf, roughness: 0.85 }),
    );
    wax.position.set(lx, ly + h * 0.5, lz);
    bGroup.add(wax);

    const flame = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.09, 0),
      new THREE.MeshBasicMaterial({ color }),
    );
    flame.position.set(lx, ly + h + 0.09, lz);
    bGroup.add(flame);
    animatedProps.push({
      kind: 'candle',
      mesh: flame,
      baseY: flame.position.y,
      phase: lx * 1.7 + lz * 2.3,
    });
  };

  const addBookshelf = (lx: number, lz: number, shelfRotY = 0): void => {
    const shelf = new THREE.Group();
    shelf.position.set(lx, groundY, lz);
    shelf.rotation.y = shelfRotY;

    const frame = makeBoxMesh(2.2, 2.7, 0.58, 0x473122);
    frame.position.y = 1.35;
    shelf.add(frame);

    const bookColors = [0x8b2e3b, 0x2f5e4e, 0x3b4d7c, 0x8a6429, 0x5c366e, 0x704328];
    for (let row = 0; row < 3; row++) {
      const sy = 0.62 + row * 0.78;
      for (let b = 0; b < 5; b++) {
        const bw = 0.3;
        const bh = 0.38 + ((row * 3 + b) % 3) * 0.07;
        const book = makeBoxMesh(bw, bh, 0.36, bookColors[(row * 5 + b) % bookColors.length]);
        book.position.set(-0.74 + b * 0.37, sy + bh * 0.5, 0.15);
        shelf.add(book);
      }
    }
    bGroup.add(shelf);
  };

  const addCauldron = (lx: number, lz: number, brewColor: number): void => {
    const cauldron = new THREE.Group();
    cauldron.position.set(lx, groundY, lz);

    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.52, 0.88, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: 0.7, metalness: 0.35 }),
    );
    pot.position.y = 0.46;
    pot.castShadow = true;
    cauldron.add(pot);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.64, 0.085, 6, 8),
      new THREE.MeshStandardMaterial({ color: 0x292c34, roughness: 0.6, metalness: 0.4 }),
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.9;
    cauldron.add(rim);

    const brew = new THREE.Mesh(
      new THREE.CircleGeometry(0.6, 8),
      new THREE.MeshBasicMaterial({ color: brewColor }),
    );
    brew.rotation.x = -Math.PI / 2;
    brew.position.y = 0.86;
    cauldron.add(brew);

    for (let i = 0; i < 3; i++) {
      const bubble = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 6, 6),
        new THREE.MeshBasicMaterial({ color: brewColor }),
      );
      const ang = (i / 3) * Math.PI * 2;
      bubble.position.set(Math.cos(ang) * 0.26, 0.96, Math.sin(ang) * 0.26);
      cauldron.add(bubble);
      animatedProps.push({
        kind: 'bubble',
        mesh: bubble,
        baseY: 0.96,
        phase: i * 2.1 + lx,
      });
    }

    bGroup.add(cauldron);
  };

  // --- 1. Interior Flooring (6 tiles spanning local X: -6..+6, Z: -4..+4) ---
  const half = tileSize * 0.5;
  for (const fx of [-tileSize, 0, tileSize]) {
    for (const fz of [-half, half]) {
      if (palette.stoneFloor) {
        placeLocal(bGroup, 'floor', fx, 0, fz, 0);
      } else {
        placeLocal(bGroup, 'wood-floor', fx, groundY - 0.13 * tileSize, fz, 0);
      }
    }
  }

  // Grand woven floor rug (witch gets a glowing arcane spell circle instead!)
  if (spec.theme !== 'witch') {
    const rug = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.04, 3.4),
      new THREE.MeshStandardMaterial({ color: palette.rugColor, roughness: 0.96 }),
    );
    rug.position.set(0, groundY + 0.02, 0.65);
    rug.receiveShadow = true;
    bGroup.add(rug);
  }

  // --- 2. Tall Thickened Perimeter Walls (inset slightly so they never Z-fight adjacent buildings) ---
  const inset = 0.16;
  const wX = halfW - inset; // 5.84
  const wZ = halfD - inset; // 3.84
  const xSpanScale = (wX * 2) / 3;

  const backWallGroup = new THREE.Group();
  const leftWallGroup = new THREE.Group();
  const rightWallGroup = new THREE.Group();
  const frontWallGroup = new THREE.Group();
  bGroup.add(backWallGroup, leftWallGroup, rightWallGroup, frontWallGroup);

  const toWorldNormal = (lx: number, lz: number): THREE.Vector3 =>
    new THREE.Vector3(lx * cos + lz * sin, 0, -lx * sin + lz * cos).normalize();

  const walls: CutawayWall[] = [
    { group: backWallGroup, outwardNormal: toWorldNormal(0, -1), hidden: false },
    { group: leftWallGroup, outwardNormal: toWorldNormal(-1, 0), hidden: false },
    { group: rightWallGroup, outwardNormal: toWorldNormal(1, 0), hidden: false },
    { group: frontWallGroup, outwardNormal: toWorldNormal(0, 1), hidden: false },
  ];

  // Back wall (z = -wZ): 3 panels
  placeLocal(backWallGroup, palette.wallWindow, -xSpanScale, 0, -wZ, Math.PI, xSpanScale, wallHeight, tileSize);
  placeLocal(backWallGroup, palette.wallPlain, 0, 0, -wZ, Math.PI, xSpanScale, wallHeight, tileSize);
  placeLocal(backWallGroup, palette.wallWindow, xSpanScale, 0, -wZ, Math.PI, xSpanScale, wallHeight, tileSize);
  addLocalBox(0, -wZ, wX, 0.24);

  // Left & right side walls slightly inset along Z so corners never Z-fight front/back walls
  const sideSpanScale = (wZ - 0.04);
  placeLocal(leftWallGroup, palette.wallPlain, -wX, 0, -sideSpanScale * 0.5, -Math.PI / 2, sideSpanScale, wallHeight, tileSize);
  placeLocal(leftWallGroup, palette.wallWindow, -wX, 0, sideSpanScale * 0.5, -Math.PI / 2, sideSpanScale, wallHeight, tileSize);
  addLocalBox(-wX, 0, 0.24, wZ);

  placeLocal(rightWallGroup, palette.wallWindow, wX, 0, -sideSpanScale * 0.5, Math.PI / 2, sideSpanScale, wallHeight, tileSize);
  placeLocal(rightWallGroup, palette.wallPlain, wX, 0, sideSpanScale * 0.5, Math.PI / 2, sideSpanScale, wallHeight, tileSize);
  addLocalBox(wX, 0, 0.24, wZ);

  // Front wall (z = +wZ): windowed wings + centered OPEN ARCHED DOORWAY (x = 0)
  placeLocal(frontWallGroup, palette.wallWindow, -xSpanScale, 0, wZ, 0, xSpanScale, wallHeight, tileSize);
  addLocalBox(-xSpanScale, wZ, xSpanScale * 0.5, 0.24);

  placeLocal(frontWallGroup, palette.wallWindow, xSpanScale, 0, wZ, 0, xSpanScale, wallHeight, tileSize);
  addLocalBox(xSpanScale, wZ, xSpanScale * 0.5, 0.24);

  // Center doorway panel (wall-flat-gate: clear opening in local X [-1.0..+1.0])
  placeLocal(frontWallGroup, 'wall-flat-gate', 0, 0, wZ, 0, xSpanScale, wallHeight, tileSize);
  addLocalBox(-1.48, wZ, 0.44, 0.24);
  addLocalBox(1.48, wZ, 0.44, 0.24);

  // --- 3. Exterior Hanging Shop Sign, Doorway Lantern & Welcome Glow ---
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1c1f28,
    roughness: 0.65,
    metalness: 0.4,
  });
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.15), ironMat);
  bracket.position.set(-1.75, 3.85, wZ + 0.55);
  frontWallGroup.add(bracket);

  const signBoard = makeBoxMesh(0.14, 0.68, 0.96, 0x4f3524);
  signBoard.position.set(-1.75, 3.35, wZ + 0.7);
  frontWallGroup.add(signBoard);

  const signEmblem = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.38, 0.56),
    new THREE.MeshBasicMaterial({ color: palette.signColor }),
  );
  signEmblem.position.set(-1.75, 3.35, wZ + 0.7);
  frontWallGroup.add(signEmblem);

  // Glowing lantern hanging over the grand centered archway
  const doorLamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.4, 0.32),
    new THREE.MeshBasicMaterial({ color: palette.signColor }),
  );
  doorLamp.position.set(0, 3.85, wZ + 0.36);
  frontWallGroup.add(doorLamp);

  const doorHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.75, 10, 10),
    new THREE.MeshBasicMaterial({
      color: palette.signColor,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    }),
  );
  doorHalo.position.copy(doorLamp.position);
  frontWallGroup.add(doorHalo);

  // Soft glowing light spill on the doorstep threshold
  const doorstepGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 1.5),
    new THREE.MeshBasicMaterial({
      color: palette.signColor,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );
  doorstepGlow.rotation.x = -Math.PI / 2;
  doorstepGlow.position.set(0, groundY + 0.03, halfD + 0.45);
  bGroup.add(doorstepGlow);

  // --- 4. Cutaway 3x2 Seamless Hipped Roof (lifts & hides when kitty steps inside!) ---
  placeLocal(roofGroup, 'roof-high-side-corner', -tileSize, 0, -half, 0);
  placeLocal(roofGroup, 'roof-high-side', 0, 0, -half, -Math.PI / 2);
  placeLocal(roofGroup, 'roof-high-side-corner', tileSize, 0, -half, -Math.PI / 2);

  placeLocal(roofGroup, 'roof-high-side-corner', -tileSize, 0, half, Math.PI / 2);
  placeLocal(roofGroup, 'roof-high-side', 0, 0, half, Math.PI / 2);
  placeLocal(roofGroup, 'roof-high-side-corner', tileSize, 0, half, Math.PI);

  // Tall medieval chimney poking out of the roof
  placeLocal(roofGroup, 'column', -3.2, 1.4, -1.6, 0, 2.7);

  // --- 5. Cozy Interior PointLight (enabled dynamically when kitty is nearby/inside) ---
  const interiorLight = new THREE.PointLight(
    palette.lightColor,
    palette.lightIntensity,
    22,
    1.45,
  );
  interiorLight.position.set(0, 3.6, 0);
  bGroup.add(interiorLight);

  // --- 6. Spooky Shopkeeper + Training Dummy + Rich 3x2 Interior Furnishings ---
  const shopkeeper = new SpookyShopkeeper(spec.theme);
  bGroup.add(shopkeeper.root);

  // Place a spooky straw Training Dummy in the front-left corner of every shop for re-practicing spells!
  const dummy = new TrainingDummy(new THREE.Vector3(-4.5, groundY, 2.5), Math.PI * 0.25);
  bGroup.add(dummy.root);
  addLocalBox(-4.5, 2.5, 0.45, 0.45);

  if (spec.theme === 'tavern') {
    // Barnaby the Ghostly Barkeep hovering behind the long oak tavern bar!
    shopkeeper.setPlacement(-4.5, groundY, -0.4, Math.PI / 2);
    addLocalBox(-4.5, -0.4, 0.55, 0.55);

    // Long climbable oak tavern bar counter along the left side
    const bar = makeBoxMesh(1.2, 0.95, 5.2, 0x5d3d28);
    bar.position.set(-3.1, groundY + 0.475, -0.4);
    bGroup.add(bar);
    for (const tz of [-2.2, -1.1, 0.5, 1.5]) {
      const mug = makeBoxMesh(0.22, 0.28, 0.22, 0xc7954a);
      mug.position.set(-3.0, groundY + 1.09, tz);
      bGroup.add(mug);
    }
    addCandle(-3.1, groundY + 0.95, -0.3, 0xffc65c);
    addLocalBox(-3.1, -0.4, 0.62, 2.6, groundY + 0.95);

    // Ale barrels tucked behind the bar
    placeLocal(bGroup, 'barrels', -4.7, groundY, -2.7, 0.2, 2.6);
    placeLocal(bGroup, 'detail-barrel', -4.8, groundY, 2.2, 0, 3.0);

    // Grand crackling stone fireplace at the back-right
    const hearth = makeBoxMesh(2.4, 2.5, 1.1, 0x524c48);
    hearth.position.set(3.4, groundY + 1.25, -3.2);
    bGroup.add(hearth);
    const fireHole = makeBoxMesh(1.3, 1.0, 0.55, 0x151010);
    fireHole.position.set(3.4, groundY + 0.6, -2.7);
    bGroup.add(fireHole);
    const embers = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.38, 0.4),
      new THREE.MeshBasicMaterial({ color: 0xff7b29 }),
    );
    embers.position.set(3.4, groundY + 0.26, -2.65);
    bGroup.add(embers);
    animatedProps.push({ kind: 'ember', mesh: embers, baseY: embers.position.y, phase: 0.7 });
    addLocalBox(3.4, -3.2, 1.2, 0.6);

    // Two climbable round tavern tables with flickering candles!
    for (const [tx, tz] of [
      [0.8, -1.2],
      [3.4, 1.3],
    ]) {
      const tblTop = new THREE.Mesh(
        new THREE.CylinderGeometry(1.05, 1.05, 0.14, 8),
        new THREE.MeshStandardMaterial({ color: 0x6b472f, roughness: 0.85 }),
      );
      tblTop.position.set(tx, groundY + 0.84, tz);
      tblTop.castShadow = true;
      bGroup.add(tblTop);
      const tblLeg = makeBoxMesh(0.28, 0.82, 0.28, 0x4a3120);
      tblLeg.position.set(tx, groundY + 0.41, tz);
      bGroup.add(tblLeg);
      addCandle(tx, groundY + 0.91, tz, 0xffbe55);
      addLocalBox(tx, tz, 1.0, 1.0, groundY + 0.91);
    }
  } else if (spec.theme === 'apothecary') {
    // Grimelda the Hooded Alchemist standing behind her glowing potion counter!
    shopkeeper.setPlacement(-1.2, groundY, -2.6, 0);
    addLocalBox(-1.2, -2.6, 0.55, 0.55);

    // Long climbable apothecary counter packed with glowing potion bottles
    const counter = makeBoxMesh(5.2, 0.92, 1.15, 0x4b3526);
    counter.position.set(-1.1, groundY + 0.46, -1.35);
    bGroup.add(counter);
    const potionColors = [0x4fff9e, 0xd46bff, 0xff5a6e, 0x56d8ff, 0xffd252, 0x7eff96];
    potionColors.forEach((col, i) => {
      const bottle = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 7, 7),
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.85,
          roughness: 0.3,
        }),
      );
      bottle.position.set(-3.1 + i * 0.78, groundY + 1.07, -1.35 + (i % 2 === 0 ? 0.14 : -0.14));
      bGroup.add(bottle);
    });
    addCandle(-3.3, groundY + 0.92, -1.0, 0x7effb2);
    addCandle(1.1, groundY + 0.92, -1.0, 0x7effb2);
    addLocalBox(-1.1, -1.35, 2.6, 0.6, groundY + 0.92);

    // Bubbling emerald cauldron on the right side
    addCauldron(3.8, -2.1, 0x55ffb0);
    addLocalBox(3.8, -2.1, 0.78, 0.78);

    // Apothecary bookshelves & herb crates
    addBookshelf(-4.2, -3.45, 0);
    addBookshelf(1.6, -3.45, 0);
    addBookshelf(-5.45, 1.1, Math.PI / 2);
    addLocalBox(-4.2, -3.45, 1.1, 0.35);
    addLocalBox(1.6, -3.45, 1.1, 0.35);
    addLocalBox(-5.45, 1.1, 0.35, 1.1);

    // Climbable spice crate cluster on front-right
    placeLocal(bGroup, 'detail-crate', 4.3, groundY, 1.2, 0.2, 3.6);
    placeLocal(bGroup, 'detail-crate-small', 3.4, groundY, 1.9, -0.35, 3.4);
    addLocalBox(4.0, 1.4, 0.85, 0.75, groundY + 1.08);
  } else if (spec.theme === 'witch') {
    // Morgana the Midnight Witch hovering beside her arcane circle & bubbling cauldron!
    shopkeeper.setPlacement(-2.8, groundY, -1.7, 0.45);
    addLocalBox(-2.8, -1.7, 0.55, 0.55);

    // Large glowing arcane spell circle in the center of the cottage
    const ringOuter = new THREE.Mesh(
      new THREE.RingGeometry(1.85, 2.05, 28),
      new THREE.MeshBasicMaterial({ color: 0xc272ff, side: THREE.DoubleSide }),
    );
    ringOuter.rotation.x = -Math.PI / 2;
    ringOuter.position.set(0.2, groundY + 0.03, 0.4);
    bGroup.add(ringOuter);

    const ringInner = new THREE.Mesh(
      new THREE.RingGeometry(1.05, 1.2, 6),
      new THREE.MeshBasicMaterial({ color: 0xe3a8ff, side: THREE.DoubleSide }),
    );
    ringInner.rotation.x = -Math.PI / 2;
    ringInner.position.set(0.2, groundY + 0.035, 0.4);
    bGroup.add(ringInner);

    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      addCandle(0.2 + Math.cos(a) * 1.98, groundY, 0.4 + Math.sin(a) * 1.98, 0xd88cff, true);
    }

    // Bubbling purple cauldron
    addCauldron(-4.4, -2.3, 0xc96dff);
    addLocalBox(-4.4, -2.3, 0.78, 0.78);

    // Extra-cozy oversized plush velvet cat bed (climbable!) on the right
    const catBed = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.18, 0.38, 10),
      new THREE.MeshStandardMaterial({ color: 0x6f2d8c, roughness: 0.95 }),
    );
    catBed.position.set(4.1, groundY + 0.19, -2.0);
    bGroup.add(catBed);
    addLocalBox(4.1, -2.0, 1.1, 1.1, groundY + 0.38);

    // Spellbook shelves & leaning broom
    addBookshelf(0.2, -3.45, 0);
    addBookshelf(-5.45, 1.2, Math.PI / 2);
    addLocalBox(0.2, -3.45, 1.1, 0.35);
    addLocalBox(-5.45, 1.2, 0.35, 1.1);

    const broomStick = makeBoxMesh(0.09, 2.2, 0.09, 0x6e4a2e);
    broomStick.position.set(5.1, groundY + 1.05, 1.2);
    broomStick.rotation.z = 0.24;
    bGroup.add(broomStick);
    const broomHead = makeBoxMesh(0.34, 0.54, 0.26, 0xb8964e);
    broomHead.position.set(4.84, groundY + 0.28, 1.2);
    broomHead.rotation.z = 0.24;
    bGroup.add(broomHead);
  } else if (spec.theme === 'curiosity') {
    // Mr. Rattles the Skeleton Antiquarian standing beside the floating crystal ball!
    shopkeeper.setPlacement(2.2, groundY, -1.8, -0.35);
    addLocalBox(2.2, -1.8, 0.55, 0.55);

    // Floor-to-ceiling library bookshelves lining the back & left walls
    addBookshelf(-3.6, -3.45, 0);
    addBookshelf(0.0, -3.45, 0);
    addBookshelf(3.6, -3.45, 0);
    addBookshelf(-5.45, 0.2, Math.PI / 2);
    addLocalBox(0, -3.45, 4.9, 0.35);
    addLocalBox(-5.45, 0.2, 0.35, 1.1);

    // Grand climbable velvet pedestal table with a FLOATING CRYSTAL BALL
    const pedTable = makeBoxMesh(2.4, 0.88, 1.6, 0x452b4f);
    pedTable.position.set(-1.1, groundY + 0.44, -0.4);
    bGroup.add(pedTable);
    const crystal = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.38, 1),
      new THREE.MeshStandardMaterial({
        color: 0xaef6ff,
        emissive: 0x5be6ff,
        emissiveIntensity: 0.92,
        roughness: 0.15,
      }),
    );
    crystal.position.set(-1.1, groundY + 1.5, -0.4);
    bGroup.add(crystal);
    animatedProps.push({
      kind: 'crystal',
      mesh: crystal,
      baseY: crystal.position.y,
      phase: 1.2,
    });
    addCandle(-2.0, groundY + 0.88, 0.15, 0xffd25a);
    addCandle(-0.2, groundY + 0.88, -0.95, 0xffd25a);
    addLocalBox(-1.1, -0.4, 1.2, 0.82, groundY + 0.88);

    // Antique curiosity crates & barrels on the right
    placeLocal(bGroup, 'detail-crate', 4.5, groundY, 1.0, 0.25, 3.6);
    placeLocal(bGroup, 'detail-crate-small', 3.6, groundY, 1.9, -0.2, 3.4);
    addLocalBox(4.3, 1.2, 0.8, 0.75, groundY + 1.08);
  } else if (spec.theme === 'fishmonger') {
    // Captain Barnacle the Phantom Sailor hovering behind the fresh fish stall!
    shopkeeper.setPlacement(-1.2, groundY, -2.6, 0);
    addLocalBox(-1.2, -2.6, 0.55, 0.55);

    // Wide climbable harbor fishmonger & bakery stall
    const stall = makeBoxMesh(5.6, 0.92, 1.35, 0x5f402a);
    stall.position.set(-1.2, groundY + 0.46, -1.35);
    bGroup.add(stall);

    // Silvery fish arranged on the stall (kitty heaven!)
    const fishMat = new THREE.MeshStandardMaterial({
      color: 0xa4c6de,
      roughness: 0.32,
      metalness: 0.45,
    });
    for (let i = 0; i < 6; i++) {
      const fish = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.22), fishMat);
      fish.position.set(-3.4 + i * 0.58, groundY + 0.98, -1.32 + (i % 2) * 0.28);
      fish.rotation.y = 0.25 - i * 0.08;
      bGroup.add(fish);
    }
    // Warm crusty bread loaves on the right side
    for (const bx of [0.35, 1.05]) {
      const loaf = makeBoxMesh(0.46, 0.26, 0.3, 0xc98a42);
      loaf.position.set(bx, groundY + 1.05, -1.35);
      bGroup.add(loaf);
    }
    addCandle(-3.6, groundY + 0.92, -0.95, 0xffb352);
    addCandle(1.3, groundY + 0.92, -0.95, 0xffb352);
    addLocalBox(-1.2, -1.35, 2.8, 0.68, groundY + 0.92);

    // Glowing brick baker's oven in back-right
    const oven = makeBoxMesh(2.0, 2.3, 1.4, 0x614c44);
    oven.position.set(4.2, groundY + 1.15, -2.7);
    bGroup.add(oven);
    const ovenGlow = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.5, 0.22),
      new THREE.MeshBasicMaterial({ color: 0xff8030 }),
    );
    ovenGlow.position.set(4.2, groundY + 0.78, -1.96);
    bGroup.add(ovenGlow);
    animatedProps.push({ kind: 'ember', mesh: ovenGlow, baseY: ovenGlow.position.y, phase: 1.9 });
    addLocalBox(4.2, -2.7, 1.02, 0.72);

    // Stacked fish barrels & crates along both front corners
    placeLocal(bGroup, 'barrels', -4.4, groundY, 1.4, 0.4, 2.8);
    addLocalBox(-4.4, 1.4, 0.85, 0.6, groundY + 1.2);
    placeLocal(bGroup, 'detail-crate', 4.4, groundY, 1.4, -0.25, 3.4);
    addLocalBox(4.4, 1.4, 0.56, 0.56, groundY + 1.02);
  } else {
    // Hollow Jack the Pumpkin-Headed Caretaker standing beside his grimoire desk!
    shopkeeper.setPlacement(2.8, groundY, -1.3, -0.35);
    addLocalBox(2.8, -1.3, 0.55, 0.55);

    // Ajar wooden coffin leaking eerie emerald mist on the left
    const coffinBase = makeBoxMesh(1.4, 0.72, 2.8, 0x3b2820);
    coffinBase.position.set(-3.4, groundY + 0.36, -1.0);
    bGroup.add(coffinBase);
    const coffinGlow = new THREE.Mesh(
      new THREE.BoxGeometry(1.04, 0.14, 2.35),
      new THREE.MeshBasicMaterial({ color: 0x5effc4 }),
    );
    coffinGlow.position.set(-3.4, groundY + 0.72, -1.0);
    bGroup.add(coffinGlow);
    const coffinLid = makeBoxMesh(1.42, 0.14, 2.82, 0x4b3328);
    coffinLid.position.set(-3.1, groundY + 0.8, -1.0);
    coffinLid.rotation.y = 0.24;
    bGroup.add(coffinLid);
    addLocalBox(-3.3, -1.0, 0.82, 1.45, groundY + 0.88);

    // Climbable Caretaker's grimoire desk at back-right
    const desk = makeBoxMesh(2.6, 0.9, 1.2, 0x3e2d24);
    desk.position.set(2.4, groundY + 0.45, -2.7);
    bGroup.add(desk);
    const grimoire = makeBoxMesh(0.62, 0.12, 0.46, 0x2f4d43);
    grimoire.position.set(2.2, groundY + 0.96, -2.7);
    bGroup.add(grimoire);
    addCandle(3.2, groundY + 0.9, -2.6, 0x6bffcc, true);
    addLocalBox(2.4, -2.7, 1.32, 0.62, groundY + 0.9);

    // Tall iron candelabras & dusty graveyard crates
    addCandle(-5.0, groundY, 2.1, 0x6bffcc, true);
    addCandle(5.0, groundY, 1.9, 0x6bffcc, true);
    addCandle(-0.5, groundY, -3.1, 0x6bffcc, true);
    placeLocal(bGroup, 'detail-crate', -4.7, groundY, 1.1, 0.15, 3.3);
    addLocalBox(-4.7, 1.1, 0.55, 0.55, groundY + 1.0);
  }

  // Exact world-space interior bounds (handles 3x2 for N/S and 2x3 for E/W)
  const wHalfX = Math.abs(halfW * cos) + Math.abs(halfD * sin);
  const wHalfZ = Math.abs(halfW * sin) + Math.abs(halfD * cos);

  return {
    name: spec.name,
    center: new THREE.Vector3(cx, groundY, cz),
    bounds: {
      minX: cx - wHalfX + 0.2,
      maxX: cx + wHalfX - 0.2,
      minZ: cz - wHalfZ + 0.2,
      maxZ: cz + wHalfZ - 0.2,
    },
    roofGroup,
    roofBaseY: wallHeight,
    roofLift: 0,
    walls,
    interiorLight,
    baseLightIntensity: palette.lightIntensity,
    signLightColor: palette.signColor,
    shopkeeper,
    dummy,
    animatedProps,
  };
}
