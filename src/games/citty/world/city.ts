import * as THREE from 'three';
import { AssetLibrary, ModelKey } from './assets';
import type { CameraBlockerBox } from './cameraOcclusion';
import {
  ArcaneCodeLock,
  Chapter2CageBoss,
  ChapterEndboss,
  CodeLockSpec,
  FairyCompanion,
  LanternOwl,
  MiniBossSpec,
  MonsterSpec,
  ShardMiniBoss,
  SpookyMonster,
  TrainingDummy,
} from './creatures';
import {
  buildEnterableBuilding,
  EnterableBuilding,
  EnterableBuildingSpec,
} from './interiors';
import { OutdoorNpc, OutdoorNpcSpec } from './npcs';

export const TILE_SIZE = 4;
export const GROUND_Y = 0.2;

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** World Y of the top surface; Infinity for full-height walls/buildings. */
  topY: number;
}

export interface CloudEntity {
  mesh: THREE.Group;
  speed: number;
  baseY: number;
}

export interface LanternEntity {
  light?: THREE.PointLight;
  flame: THREE.Mesh;
  baseIntensity: number;
  phase: number;
}

export interface WispEntity {
  mesh: THREE.Mesh;
  origin: THREE.Vector3;
  phase: number;
  speed: number;
  radius: number;
}

export interface BuiltCity {
  group: THREE.Group;
  colliders: BoxCollider[];
  /** 3D AABBs of tall solid walls, towers & buildings for smooth camera wall-occlusion. */
  cameraBlockers: CameraBlockerBox[];
  clouds: CloudEntity[];
  lanterns: LanternEntity[];
  wisps: WispEntity[];
  buildings: EnterableBuilding[];
  fairy: FairyCompanion;
  owl: LanternOwl;
  woodsDummy: TrainingDummy;
  outdoorNpcs: OutdoorNpc[];
  monsters: SpookyMonster[];
  miniBosses: ShardMiniBoss[];
  boss: ChapterEndboss;
  codeLocks: ArcaneCodeLock[];
  chapter2Boss: Chapter2CageBoss;
  prologueSpawn: THREE.Vector3;
  spawnPoint: THREE.Vector3;
  worldHalfSize: number;
  getDistrictName: (x: number, z: number) => string;
}

/**
 * 25x25 Dark & Spooky Retro Fantasy World:
 *   Inner Citadel (rows 7..17, cols 7..17):
 *     T = corner castle tower, W = fortified wall, G = walkable gatehouse
 *     M = central haunted fountain gazebo, P = plaza, R = street
 *     A/B/C/K = stone cottage / timber townhouse / tavern inn / painted keep
 *   Outer Spooky Town (surrounding all 4 sides):
 *     North Hamlet (rows 1..6) — cottages, townhouses, market square
 *     Whispering Docks (cols 18..23) — dark canal (~), wooden piers (=), crates (b)
 *     Old Graveyard & Ruined Chapel (rows 18..23) — iron fences (f), ruins (r/u/U)
 *     West Old Town (cols 1..6) — cramped medieval alleys, watchtower, timber arches (S)
 *     Shadow Woods (outer border) — dark trees (t), shrubs (s), grass (g)
 *   L = street cobblestone with flickering medieval lantern post
 */
const CITY_MAP: readonly string[] = [
  'ttstgttgttggRggttgttgsttt',
  'tgsBRRRA...RLRRBgARRBsgtt',
  'tgARRRRR...RRRRRLRRRRAtgt',
  'tBRbRBARRPRPPPR...ABRbRBt',
  'tgRRCPRRRLRPPPR...PCRRgst',
  'tARRRRBRRRRRRRRRRRRRRRAgt',
  'tgRRRRRRRRRLRLRRRRRRRRRgt',
  'tBRbRBRTWWWWGWWWWTbRBRRBt',
  'tgRCRRRW...PRPRCKWRRRCRgt',
  'tA..RRLW...PPPRRRWLRRR~~t',
  'tB..RRRWRRPPPPRRbWRR~==~t',
  'tg..RRRWPPPPMPPPPWRb===~t',
  'RRRLRRRGPPPPPPPPPGRL===~t',
  'tgRSRRRWbRRRRRRRCWRb===~t',
  'tCRKRRRWAR~~=~~RBWRRR==~t',
  'tARRRRLWRR~~=~~RRW...R~~t',
  'tgRBRRRWKbPRRRPRAW...BRgt',
  'tBRbRARTWWWWGWWWWTRARbRBt',
  'tgRRRRRRRRRLRLRRRRRRRRRgt',
  'tARRRfRRRRRRRR..RRfRRRAgt',
  'tgRBRfrrurRPRR..urfRBRgst',
  'tBRRRfRLrrRURR..LRfRRRBgt',
  'tgARRRfrrrRRRRrrrfRRRAtgt',
  'tgsBRRffffRRRRffffRRBsgtt',
  'tttsttgttggRRggttgttstttt',
];

const ENTERABLE_BUILDINGS: readonly EnterableBuildingSpec[] = [
  { name: 'The Black Cat Tavern', theme: 'tavern', row: 8, col: 8, facing: 'south' },
  { name: 'Potion Apothecary', theme: 'apothecary', row: 1, col: 8, facing: 'south' },
  { name: "Witch's Cottage", theme: 'witch', row: 3, col: 15, facing: 'south' },
  { name: 'Old Curiosity Shop', theme: 'curiosity', row: 9, col: 2, facing: 'east' },
  { name: 'Harbor Fishmonger', theme: 'fishmonger', row: 15, col: 18, facing: 'north' },
  { name: "Caretaker's House", theme: 'caretaker', row: 19, col: 14, facing: 'west' },
];

function cellAt(row: number, col: number): string {
  if (row < 0 || row >= CITY_MAP.length) return 'g';
  const line = CITY_MAP[row];
  if (col < 0 || col >= line.length) return 'g';
  return line[col];
}

function isWalkablePath(row: number, col: number): boolean {
  const ch = cellAt(row, col);
  return ch === 'R' || ch === 'P' || ch === 'G' || ch === '=' || ch === 'L';
}

/**
 * Retro Fantasy Kit doors/windows face -Z in local space.
 * Returns Y rotation so -Z faces the nearest walkable street/plaza.
 */
function faceNearestPath(row: number, col: number): number {
  if (isWalkablePath(row - 1, col)) return 0; // face -Z (North)
  if (isWalkablePath(row + 1, col)) return Math.PI; // face +Z (South)
  if (isWalkablePath(row, col + 1)) return -Math.PI / 2; // face +X (East)
  if (isWalkablePath(row, col - 1)) return Math.PI / 2; // face -X (West)
  return ((row * 3 + col * 5) % 4) * (Math.PI / 2);
}

/** Crisp 32x32 dark moonlit mossy grass texture matching Kenney's Retro Fantasy palette. */
function createSpookyGrassTexture(): THREE.CanvasTexture {
  const size = 32;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const palette = ['#3d5a45', '#476650', '#37523f', '#4f7158', '#324b3a'];
  let seed = 4099;
  const rand = (): number => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Subtle shadowy blades and occasional pale moonlit moss specks
  for (let i = 0; i < 30; i++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    ctx.fillStyle = i % 9 === 0 ? '#7a9a86' : '#27392d';
    ctx.fillRect(x, y, 1, 1);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(70, 70);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Hero lantern coordinates that receive real warm dynamic PointLights (budgeted for 60fps). */
const HERO_LANTERN_CELLS = new Set<string>([
  '1,12', // North Hamlet square
  '4,9', // North Village west
  '6,11', // North Gate outside
  '12,3', // West Old Town main street
  '12,19', // Whispering Docks entrance
  '18,13', // South Gate outside
  '21,7', // Old Graveyard west
  '21,17', // Old Graveyard east
]);

export const MONSTER_SPEC_DATA: readonly MonsterSpec[] = [
  // North Hamlet (3)
  { id: 'm-north-slime', archetype: 'slime', name: { de: 'Schattenschleim', en: 'Shadow Slime' }, homeX: -4, homeZ: -32, baseLife: 3, powerScale: 0.65, patrolRadius: 1.8 },
  { id: 'm-hamlet-bat', archetype: 'bat', name: { de: 'Laternenfledermaus', en: 'Lantern Bat' }, homeX: 8, homeZ: -24, baseLife: 3, powerScale: 0.78, patrolRadius: 2.4 },
  { id: 'm-hamlet-lantern', archetype: 'lantern', name: { de: 'Spuklaterne', en: 'Haunted Lantern' }, homeX: -20, homeZ: -24, baseLife: 3, powerScale: 0.9, patrolRadius: 2.0 },
  // Citadel Square & Inner Courtyard (2)
  { id: 'm-citadel-slime', archetype: 'slime', name: { de: 'Moos-Schleim', en: 'Moss Slime' }, homeX: 8, homeZ: 0, baseLife: 3, powerScale: 0.85, patrolRadius: 1.8 },
  { id: 'm-citadel-lantern', archetype: 'lantern', name: { de: 'Burglaterne', en: 'Citadel Lantern' }, homeX: -8, homeZ: 4, baseLife: 3, powerScale: 0.95, patrolRadius: 1.8 },
  // Whispering Docks (3)
  { id: 'm-dock-rat', archetype: 'rat', name: { de: 'Hafen-Geisterratte', en: 'Dock Ghost-Rat' }, homeX: 28, homeZ: 0, baseLife: 3, powerScale: 0.9, patrolRadius: 1.6 },
  { id: 'm-dock-crab', archetype: 'crab', name: { de: 'Nebelkrabbe', en: 'Mist Crab' }, homeX: 36, homeZ: -4, baseLife: 3, powerScale: 1.0, patrolRadius: 1.6 },
  { id: 'm-dock-rat2', archetype: 'rat', name: { de: 'Pier-Ratte', en: 'Pier Phantom-Rat' }, homeX: 36, homeZ: 8, baseLife: 4, powerScale: 1.15, patrolRadius: 1.6 },
  // West Old Town (3)
  { id: 'm-west-spider', archetype: 'spider', name: { de: 'Schattenspinne', en: 'Shadow Spider' }, homeX: -28, homeZ: 0, baseLife: 3, powerScale: 0.85, patrolRadius: 2.0 },
  { id: 'm-west-bat', archetype: 'bat', name: { de: 'Gassen-Fledermaus', en: 'Alley Bat' }, homeX: -28, homeZ: -16, baseLife: 4, powerScale: 1.05, patrolRadius: 2.2 },
  { id: 'm-west-spider2', archetype: 'spider', name: { de: 'Kellerspinne', en: 'Cellar Spider' }, homeX: -28, homeZ: 16, baseLife: 4, powerScale: 1.2, patrolRadius: 2.0 },
  // Old Graveyard & South Outskirts (3)
  { id: 'm-grave-imp', archetype: 'imp', name: { de: 'Knochenwicht', en: 'Bone Imp' }, homeX: -8, homeZ: 24, baseLife: 4, powerScale: 1.0, patrolRadius: 2.0 },
  { id: 'm-grave-pumpkin', archetype: 'pumpkin', name: { de: 'Fluchkürbis', en: 'Cursed Pumpkin' }, homeX: 8, homeZ: 28, baseLife: 4, powerScale: 1.15, patrolRadius: 1.8 },
  { id: 'm-grave-pumpkin2', archetype: 'pumpkin', name: { de: 'Friedhofskürbis', en: 'Graveyard Pumpkin' }, homeX: -12, homeZ: 36, baseLife: 4, powerScale: 1.35, patrolRadius: 1.8 },
];

export function buildCity(assets: AssetLibrary): BuiltCity {
  const group = new THREE.Group();
  const colliders: BoxCollider[] = [];
  const cameraBlockers: CameraBlockerBox[] = [];
  const clouds: CloudEntity[] = [];
  const lanterns: LanternEntity[] = [];
  const wisps: WispEntity[] = [];
  const buildings: EnterableBuilding[] = [];

  const rows = CITY_MAP.length;
  const cols = CITY_MAP[0].length;
  const halfRows = (rows - 1) / 2;
  const halfCols = (cols - 1) / 2;

  const cellToWorld = (row: number, col: number): [number, number] => [
    (col - halfCols) * TILE_SIZE,
    (row - halfRows) * TILE_SIZE,
  ];

  const place = (
    key: ModelKey,
    x: number,
    y: number,
    z: number,
    rotY = 0,
    scale = TILE_SIZE,
  ): THREE.Group => {
    const obj = assets.clone(key);
    obj.scale.setScalar(scale);
    obj.position.set(x, y, z);
    obj.rotation.y = rotY;
    group.add(obj);
    return obj;
  };

  const addBox = (
    cx: number,
    cz: number,
    halfW: number,
    halfD: number,
    topY = Infinity,
  ): void => {
    colliders.push({
      minX: cx - halfW,
      maxX: cx + halfW,
      minZ: cz - halfD,
      maxZ: cz + halfD,
      topY,
    });
  };

  const addCameraBlocker = (
    cx: number,
    cz: number,
    halfW: number,
    halfD: number,
    minY: number,
    maxY: number,
    opts?: {
      buildingIndex?: number;
      cutawayOnly?: boolean;
      occluderObjects?: { visible: boolean }[];
    },
  ): void => {
    cameraBlockers.push({
      minX: cx - halfW,
      maxX: cx + halfW,
      minZ: cz - halfD,
      maxZ: cz + halfD,
      minY,
      maxY,
      buildingIndex: opts?.buildingIndex,
      cutawayOnly: opts?.cutawayOnly,
      occluderObjects: opts?.occluderObjects,
    });
  };

  // Shared materials for medieval lanterns & ghostly wisps
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1b1e26,
    roughness: 0.7,
    metalness: 0.35,
  });
  const warmFlameMat = new THREE.MeshBasicMaterial({ color: 0xffb347 });
  const warmGlowMat = new THREE.MeshBasicMaterial({
    color: 0xff9f38,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  const eerieFlameMat = new THREE.MeshBasicMaterial({ color: 0x6bffc6 });
  const eerieGlowMat = new THREE.MeshBasicMaterial({
    color: 0x4de8b0,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });

  const postGeo = new THREE.BoxGeometry(0.18, 2.5, 0.18);
  const armGeo = new THREE.BoxGeometry(0.65, 0.12, 0.12);
  const capGeo = new THREE.ConeGeometry(0.28, 0.24, 4);
  const flameGeo = new THREE.BoxGeometry(0.28, 0.38, 0.28);
  const glowGeo = new THREE.SphereGeometry(0.62, 10, 10);

  const addLanternPost = (
    lx: number,
    lz: number,
    withLight: boolean,
    eerie = false,
  ): void => {
    const postGroup = new THREE.Group();
    postGroup.position.set(lx, GROUND_Y, lz);

    const post = new THREE.Mesh(postGeo, ironMat);
    post.position.y = 1.25;
    post.castShadow = true;
    postGroup.add(post);

    const arm = new THREE.Mesh(armGeo, ironMat);
    arm.position.set(0.24, 2.42, 0);
    postGroup.add(arm);

    const cap = new THREE.Mesh(capGeo, ironMat);
    cap.position.set(0.46, 2.32, 0);
    cap.rotation.y = Math.PI / 4;
    postGroup.add(cap);

    const flame = new THREE.Mesh(flameGeo, eerie ? eerieFlameMat : warmFlameMat);
    flame.position.set(0.46, 2.02, 0);
    postGroup.add(flame);

    const halo = new THREE.Mesh(glowGeo, eerie ? eerieGlowMat : warmGlowMat);
    halo.position.copy(flame.position);
    postGroup.add(halo);

    let light: THREE.PointLight | undefined;
    if (withLight) {
      const baseIntensity = eerie ? 3.2 : 4.2;
      light = new THREE.PointLight(eerie ? 0x5effc4 : 0xff9b3d, baseIntensity, 24, 1.6);
      light.position.set(0.46, 2.02, 0);
      postGroup.add(light);
    }

    group.add(postGroup);
    lanterns.push({
      light,
      flame,
      baseIntensity: eerie ? 3.2 : 4.2,
      phase: (lx * 0.37 + lz * 0.71) % (Math.PI * 2),
    });
  };

  // Outer dark mossy midnight meadow
  const grassTex = createSpookyGrassTexture();
  const meadow = new THREE.Mesh(
    new THREE.PlaneGeometry(340, 340),
    new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.96,
      metalness: 0,
      // the night lights are dim, so the grass glows a little of its own or it reads as a black void
      emissive: 0xffffff,
      emissiveMap: grassTex,
      emissiveIntensity: 0.22,
    }),
  );
  meadow.rotation.x = -Math.PI / 2;
  meadow.position.y = GROUND_Y - 0.18;
  meadow.receiveShadow = true;
  group.add(meadow);

  const half = TILE_SIZE * 0.5;
  const solidPad = TILE_SIZE * 0.48;

  // Tiles that get cobblestone flooring beneath them
  const cobbledSet = new Set(['R', 'P', 'L', 'G', 'M', 'b', 'S', 'T', 'W', 'A', 'B', 'C', 'K']);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const ch = CITY_MAP[row][col];
      if (ch === '.') continue;
      const [wx, wz] = cellToWorld(row, col);

      const insideCitadel = row >= 7 && row <= 17 && col >= 7 && col <= 17;
      const shouldCobble =
        ch !== '~' &&
        ch !== '=' &&
        ch !== 'g' &&
        ch !== 't' &&
        ch !== 's' &&
        ch !== 'f' &&
        ch !== 'r' &&
        ch !== 'u' &&
        ch !== 'U' &&
        (insideCitadel || cobbledSet.has(ch));

      if (shouldCobble) {
        const floorKey: ModelKey =
          ch === 'P' || ch === 'M' || ch === 'R' || ch === 'L' ? 'floor' : 'floor-flat';
        const floorRot = ((row + col) % 4) * (Math.PI / 2);
        place(floorKey, wx, 0, wz, floorRot);
      }

      if (ch === 'T') {
        // Towering dark castle corner watchtower
        const objs = [
          place('tower-base', wx, 0, wz),
          place('tower', wx, TILE_SIZE, wz),
          place('overhang-round-railing', wx, TILE_SIZE * 1.95, wz),
          place('tower-top', wx, TILE_SIZE * 2.1, wz),
        ];
        addBox(wx, wz, solidPad, solidPad);
        addCameraBlocker(wx, wz, half, half, 0, TILE_SIZE * 3.1, { occluderObjects: objs });
      } else if (ch === 'W') {
        // Fortified castle perimeter wall + battlements
        const isNorth = row === 7;
        const isSouth = row === 17;
        const isWest = col === 7;
        const wallRot = isNorth
          ? 0
          : isSouth
            ? Math.PI
            : isWest
              ? Math.PI / 2
              : -Math.PI / 2;
        const objs = [
          place('wall-fortified', wx, 0, wz, wallRot),
          place('battlement', wx, TILE_SIZE, wz, wallRot),
          place('battlement', wx, TILE_SIZE, wz, wallRot + Math.PI),
        ];
        addBox(wx, wz, solidPad, solidPad);
        addCameraBlocker(wx, wz, half, half, 0, TILE_SIZE * 1.45, { occluderObjects: objs });
      } else if (ch === 'G') {
        // Walkable castle gatehouse archway
        const eastWest = col === 7 || col === 17;
        const gateRot = eastWest ? Math.PI / 2 : 0;
        const objs = [
          place('wall-fortified-gate', wx, 0, wz, gateRot),
          place('wall-fortified-window', wx, TILE_SIZE, wz, gateRot),
          place('battlement', wx, TILE_SIZE * 2, wz, gateRot),
          place('battlement', wx, TILE_SIZE * 2, wz, gateRot + Math.PI),
        ];

        const pillarHalfThick = TILE_SIZE * 0.13;
        const pillarOffset = TILE_SIZE * 0.37;
        if (eastWest) {
          addBox(wx, wz - pillarOffset, half, pillarHalfThick);
          addBox(wx, wz + pillarOffset, half, pillarHalfThick);
          addCameraBlocker(wx, wz - pillarOffset, half, pillarHalfThick, 0, TILE_SIZE * 2.4, {
            occluderObjects: objs,
          });
          addCameraBlocker(wx, wz + pillarOffset, half, pillarHalfThick, 0, TILE_SIZE * 2.4, {
            occluderObjects: objs,
          });
        } else {
          addBox(wx - pillarOffset, wz, pillarHalfThick, half);
          addBox(wx + pillarOffset, wz, pillarHalfThick, half);
          addCameraBlocker(wx - pillarOffset, wz, pillarHalfThick, half, 0, TILE_SIZE * 2.4, {
            occluderObjects: objs,
          });
          addCameraBlocker(wx + pillarOffset, wz, pillarHalfThick, half, 0, TILE_SIZE * 2.4, {
            occluderObjects: objs,
          });
        }
        // Overhead gatehouse arch wall (blocks high camera rays while keeping the ground arch open)
        addCameraBlocker(wx, wz, half, half, TILE_SIZE * 0.85, TILE_SIZE * 2.4, {
          occluderObjects: objs,
        });
      } else if (ch === 'A') {
        // Spooky 1-story stone cottage with gable roof
        const rot = faceNearestPath(row, col);
        const objs = [
          place('wall-door', wx, 0, wz, rot),
          place('roof', wx, TILE_SIZE, wz, rot),
        ];
        addBox(wx, wz, solidPad, solidPad);
        addCameraBlocker(wx, wz, half, half, 0, TILE_SIZE * 1.85, { occluderObjects: objs });
      } else if (ch === 'B') {
        // 2-story painted medieval townhouse with overhang
        const rot = faceNearestPath(row, col);
        const fwdX = -Math.sin(rot);
        const fwdZ = -Math.cos(rot);
        const objs = [
          place('wall-paint-door', wx, 0, wz, rot),
          place('wall-paint-window', wx, TILE_SIZE, wz, rot),
          place('roof', wx, TILE_SIZE * 2, wz, rot),
          place(
            'overhang',
            wx + fwdX * (TILE_SIZE * 0.52),
            TILE_SIZE * 0.72,
            wz + fwdZ * (TILE_SIZE * 0.52),
            rot,
          ),
        ];
        addBox(wx, wz, solidPad, solidPad);
        addCameraBlocker(wx, wz, half, half, 0, TILE_SIZE * 2.85, { occluderObjects: objs });
      } else if (ch === 'C') {
        // Tall gothic tavern / guildhall with pulley crate
        const rot = faceNearestPath(row, col);
        const fwdX = -Math.sin(rot);
        const fwdZ = -Math.cos(rot);
        const objs = [
          place('wall-fortified-door', wx, 0, wz, rot),
          place('wall-paint-window', wx, TILE_SIZE, wz, rot),
          place('roof', wx, TILE_SIZE * 2, wz, rot),
          place(
            'pulley-crate',
            wx + fwdX * (TILE_SIZE * 0.45),
            TILE_SIZE * 2.15,
            wz + fwdZ * (TILE_SIZE * 0.45),
            rot,
            TILE_SIZE * 0.85,
          ),
        ];
        addBox(wx, wz, solidPad, solidPad);
        addCameraBlocker(wx, wz, half, half, 0, TILE_SIZE * 2.85, { occluderObjects: objs });
      } else if (ch === 'K') {
        // Dark keep watchtower
        const objs = [
          place('tower-paint-base', wx, 0, wz),
          place('tower-paint', wx, TILE_SIZE, wz),
          place('overhang-round', wx, TILE_SIZE * 1.95, wz),
          place('tower-top', wx, TILE_SIZE * 2.08, wz),
        ];
        addBox(wx, wz, solidPad, solidPad);
        addCameraBlocker(wx, wz, half, half, 0, TILE_SIZE * 3.1, { occluderObjects: objs });
      } else if (ch === 'S') {
        // Open timber frame / archway over West Old Town alley
        const arch = place('structure', wx, 0, wz, 0);
        addCameraBlocker(wx, wz, half, half, TILE_SIZE * 0.7, TILE_SIZE * 1.4, {
          cutawayOnly: true,
          occluderObjects: [arch],
        });
      } else if (ch === 'L') {
        // Flickering medieval street lantern post placed neatly toward cell edge
        const isGraveyard = row >= 19;
        const withLight = HERO_LANTERN_CELLS.has(`${row},${col}`);
        addLanternPost(wx - 1.15, wz - 1.15, withLight, isGraveyard);
        addBox(wx - 1.15, wz - 1.15, 0.24, 0.24);
      } else if (ch === 'M') {
        // Central haunted citadel fountain gazebo — climbable stone basin + eerie emerald lantern light!
        place('wall-low', wx, 0, wz, 0, 2.16);
        const wScale = 1.88;
        place('water', wx + wScale * 0.5, 1.04 - 0.2 * wScale, wz - wScale * 0.5, 0, wScale);
        const colOff = 0.86;
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            place('column', wx + sx * colOff, 1.06, wz + sz * colOff, 0, 2.6);
          }
        }
        place('overhang-round', wx, 3.6, wz, 0, 2.75);
        // Hanging glowing lantern inside the central gazebo
        const gazeboLight = new THREE.PointLight(0xffaa44, 5.0, 28, 1.5);
        gazeboLight.position.set(wx, 3.15, wz);
        group.add(gazeboLight);
        const gFlame = new THREE.Mesh(flameGeo, warmFlameMat);
        gFlame.position.set(wx, 3.15, wz);
        group.add(gFlame);
        const gHalo = new THREE.Mesh(glowGeo, warmGlowMat);
        gHalo.position.set(wx, 3.15, wz);
        group.add(gHalo);
        lanterns.push({ light: gazeboLight, flame: gFlame, baseIntensity: 5.0, phase: 0.4 });

        addBox(wx, wz, 1.08, 1.08, GROUND_Y + 0.88);
      } else if (ch === '~') {
        // Dark misty canal / harbor water
        place('water', wx + half, -0.78, wz - half);
        if (cellAt(row - 1, col) !== '~' && cellAt(row - 1, col) !== '=') {
          place('fence-wood', wx, GROUND_Y, wz - half + 0.2, 0);
        }
        if (cellAt(row + 1, col) !== '~' && cellAt(row + 1, col) !== '=') {
          place('fence-wood', wx, GROUND_Y, wz + half - 0.2, 0);
        }
        addBox(wx, wz, half, half);
      } else if (ch === '=') {
        // Wooden bridge / harbor pier over dark water
        place('water', wx + half, -0.78, wz - half);
        place('wood-floor', wx, GROUND_Y - 0.13 * TILE_SIZE, wz, 0);
        // Add railings only along sides adjacent to water
        const waterW = cellAt(row, col - 1) === '~';
        const waterE = cellAt(row, col + 1) === '~';
        const waterN = cellAt(row - 1, col) === '~';
        const waterS = cellAt(row + 1, col) === '~';
        if (waterW) {
          place('fence-wood', wx - half + 0.2, GROUND_Y, wz, Math.PI / 2);
          addBox(wx - half + 0.15, wz, 0.18, half);
        }
        if (waterE) {
          place('fence-wood', wx + half - 0.2, GROUND_Y, wz, Math.PI / 2);
          addBox(wx + half - 0.15, wz, 0.18, half);
        }
        if (waterN) {
          place('fence-wood', wx, GROUND_Y, wz - half + 0.2, 0);
          addBox(wx, wz - half + 0.15, half, 0.18);
        }
        if (waterS) {
          place('fence-wood', wx, GROUND_Y, wz + half - 0.2, 0);
          addBox(wx, wz + half - 0.15, half, 0.18);
        }
      } else if (ch === 'b') {
        // Climbable market & dock crates/barrels!
        place('detail-crate', wx - 0.55, GROUND_Y, wz - 0.35, 0.2, TILE_SIZE);
        place('detail-crate-small', wx + 0.55, GROUND_Y, wz + 0.45, -0.3, TILE_SIZE);
        place('barrels', wx + 0.45, GROUND_Y, wz - 0.5, 0.4, TILE_SIZE * 0.65);
        place('detail-barrel', wx - 0.65, GROUND_Y, wz + 0.55, 0, TILE_SIZE);
        addBox(wx, wz, TILE_SIZE * 0.34, TILE_SIZE * 0.34, GROUND_Y + 1.2);
      } else if (ch === 'f') {
        // Spooky wrought-iron graveyard fence
        const horiz = cellAt(row, col - 1) === 'f' || cellAt(row, col + 1) === 'f';
        const fenceRot = horiz ? 0 : Math.PI / 2;
        place('fence', wx, GROUND_Y - 0.18, wz, fenceRot, TILE_SIZE);
        if (horiz) {
          addBox(wx, wz, half, 0.25);
        } else {
          addBox(wx, wz, 0.25, half);
        }
      } else if (ch === 'r') {
        // Crumbling tombstones & crooked ancient pillars
        const seed = row * 17 + col * 31;
        const colKey: ModelKey = seed % 2 === 0 ? 'column-damaged' : 'column-paint-damaged';
        const pillar = place(colKey, wx - 0.5, GROUND_Y - 0.18, wz + 0.3, seed * 0.5, 2.2);
        pillar.rotation.z = ((seed % 5) - 2) * 0.06;
        if (seed % 3 === 0) {
          place('tree-shrub', wx + 0.7, GROUND_Y - 0.18, wz - 0.5, seed, 2.2);
        }
        addBox(wx - 0.5, wz + 0.3, 0.35, 0.35, GROUND_Y + 1.1);
      } else if (ch === 'u') {
        // Ruined chapel side walls & crumbling arches
        place('floor-flat', wx, 0, wz, 0);
        place('column-damaged', wx - 1.2, GROUND_Y, wz - 1.2, 0.2, 3.6);
        place('column-paint-damaged', wx + 1.2, GROUND_Y, wz + 1.1, 1.1, 3.1);
        addBox(wx - 1.2, wz - 1.2, 0.4, 0.4);
        addBox(wx + 1.2, wz + 1.1, 0.4, 0.4);
      } else if (ch === 'U') {
        // Ruined Chapel Centerpiece — walkable gothic archway + eerie ghostly beacon!
        place('floor', wx, 0, wz, 0);
        const chapelArch = place('wall-gate', wx, 0, wz, 0);
        const eerieLight = new THREE.PointLight(0x5effc4, 4.6, 26, 1.5);
        eerieLight.position.set(wx, 2.4, wz);
        group.add(eerieLight);
        const rFlame = new THREE.Mesh(flameGeo, eerieFlameMat);
        rFlame.position.set(wx, 2.4, wz);
        group.add(rFlame);
        const rHalo = new THREE.Mesh(glowGeo, eerieGlowMat);
        rHalo.position.set(wx, 2.4, wz);
        group.add(rHalo);
        lanterns.push({ light: eerieLight, flame: rFlame, baseIntensity: 4.6, phase: 2.1 });

        const pillarHalfThick = TILE_SIZE * 0.13;
        const pillarOffset = TILE_SIZE * 0.37;
        addBox(wx - pillarOffset, wz, pillarHalfThick, half);
        addBox(wx + pillarOffset, wz, pillarHalfThick, half);
        addCameraBlocker(wx - pillarOffset, wz, pillarHalfThick, half, 0, TILE_SIZE * 1.25, {
          occluderObjects: [chapelArch],
        });
        addCameraBlocker(wx + pillarOffset, wz, pillarHalfThick, half, 0, TILE_SIZE * 1.25, {
          occluderObjects: [chapelArch],
        });
        addCameraBlocker(wx, wz, half, half, TILE_SIZE * 0.8, TILE_SIZE * 1.35, {
          occluderObjects: [chapelArch],
        });
      } else if (ch === 't') {
        // Tall dark woodland tree
        const rot = ((row * 7 + col * 3) % 8) * (Math.PI / 4);
        const treeObj = place('tree-large', wx, GROUND_Y - 0.18, wz, rot, TILE_SIZE * 1.05);
        addBox(wx, wz, 0.65, 0.65);
        addCameraBlocker(wx, wz, 1.35, 1.35, 0.8, 7.2, {
          cutawayOnly: true,
          occluderObjects: [treeObj],
        });
      } else if (ch === 's') {
        // Spooky woodland shrub
        const rot = ((row * 5 + col * 2) % 8) * (Math.PI / 4);
        place('tree-shrub', wx, GROUND_Y - 0.18, wz, rot, TILE_SIZE * 0.9);
      }
    }
  }

  // Build the 6 spacious 3x2 enterable spooky shops & houses
  for (const spec of ENTERABLE_BUILDINGS) {
    const isHorizontal = spec.facing === 'south' || spec.facing === 'north';
    const centerRow = spec.row + (isHorizontal ? 0.5 : 1);
    const centerCol = spec.col + (isHorizontal ? 1 : 0.5);
    const [cx, cz] = cellToWorld(centerRow, centerCol);
    const building = buildEnterableBuilding(
      spec,
      cx,
      cz,
      TILE_SIZE,
      GROUND_Y,
      assets,
      group,
      colliders,
    );
    buildings.push(building);
    const bIdx = buildings.length - 1;
    cameraBlockers.push({
      minX: building.bounds.minX - 0.2,
      maxX: building.bounds.maxX + 0.2,
      minZ: building.bounds.minZ - 0.2,
      maxZ: building.bounds.maxZ + 0.2,
      minY: 0,
      maxY: TILE_SIZE * 2.25,
      buildingIndex: bIdx,
      occluderObjects: [building.roofGroup, ...building.walls.map((w) => w.group)],
    });
  }

  // Dense outer haunted forest ring beyond the playable map boundary
  for (let i = 0; i < 44; i++) {
    const angle = (i / 44) * Math.PI * 2;
    const dist = 56 + (i % 4) * 5.5;
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;
    const sc = 4.2 + (i % 3) * 0.65;
    place('tree-large', tx, GROUND_Y - 0.18, tz, angle * 2.1, sc);
  }

  // Floating ghostly wisps & fireflies drifting over the graveyard, canal, plaza & woods
  const wispGeo = new THREE.OctahedronGeometry(0.14, 0);
  const wispEmeraldMat = new THREE.MeshBasicMaterial({ color: 0x72ffd0 });
  const wispAmberMat = new THREE.MeshBasicMaterial({ color: 0xffcc66 });
  const wispCoords: [number, number, number, boolean][] = [
    // Graveyard & Ruined Chapel (eerie emerald wisps)
    [0, 1.8, 36, true],
    [-12, 1.5, 34, true],
    [12, 1.6, 35, true],
    [-8, 2.2, 40, true],
    [9, 2.0, 41, true],
    [-16, 1.7, 38, true],
    [16, 1.9, 39, true],
    // Whispering Docks & Canal (pale emerald mist wisps)
    [34, 1.4, -4, true],
    [38, 1.8, 4, true],
    [36, 1.5, 10, true],
    [40, 2.1, 0, true],
    // Citadel & inner canal
    [0, 2.3, -4, false],
    [-6, 1.6, 8, true],
    [6, 1.6, 8, true],
    // North Hamlet & West Old Town (warm fireflies)
    [0, 2.0, -34, false],
    [-14, 1.8, -32, false],
    [14, 1.9, -32, false],
    [-34, 1.8, 0, false],
    [-32, 2.1, -12, false],
    [-32, 1.7, 14, false],
    // Outer shadow woods
    [-40, 2.4, -36, true],
    [40, 2.2, -36, true],
    [-40, 2.1, 36, true],
    [40, 2.5, 36, true],
  ];

  wispCoords.forEach(([x, y, z, eerie], idx) => {
    const mesh = new THREE.Mesh(wispGeo, eerie ? wispEmeraldMat : wispAmberMat);
    mesh.position.set(x, y, z);
    group.add(mesh);
    wisps.push({
      mesh,
      origin: new THREE.Vector3(x, y, z),
      phase: idx * 0.9,
      speed: 0.9 + (idx % 5) * 0.22,
      radius: 1.0 + (idx % 3) * 0.55,
    });
  });

  // Full Moon & starry night sky
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-46, 52, -78);
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(6.8, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xeaf2ff, fog: false }),
  );
  moonGroup.add(moon);
  const moonHalo = new THREE.Mesh(
    new THREE.SphereGeometry(10.5, 16, 16),
    new THREE.MeshBasicMaterial({
      color: 0x7c9ed6,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      fog: false,
    }),
  );
  moonGroup.add(moonHalo);
  group.add(moonGroup);

  // Subtle twinkling starfield high overhead
  const starCount = 260;
  const starPositions = new Float32Array(starCount * 3);
  let starSeed = 7919;
  const starRand = (): number => {
    starSeed = (starSeed * 16807) % 2147483647;
    return (starSeed - 1) / 2147483646;
  };
  for (let i = 0; i < starCount; i++) {
    const theta = starRand() * Math.PI * 2;
    const phi = 0.18 + starRand() * 0.95;
    const r = 130;
    starPositions[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
    starPositions[i * 3 + 1] = Math.cos(phi) * r + 15;
    starPositions[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      color: 0xd9e8ff,
      size: 0.9,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.75,
      fog: false,
    }),
  );
  group.add(stars);

  // Moody moonlit clouds drifting slowly across the night sky
  const cloudConfigs: [number, number, number, number, number][] = [
    [-42, 26, -38, 5.0, 0.35],
    [10, 29, -46, 5.8, 0.26],
    [40, 25, -10, 4.4, 0.42],
    [-30, 27, 28, 5.2, 0.31],
    [22, 30, 36, 5.6, 0.24],
    [-8, 28, 4, 4.6, 0.38],
  ];
  for (const [cx, cy, cz, scale, speed] of cloudConfigs) {
    const cloudMesh = assets.clone('cloud');
    cloudMesh.scale.set(scale * 1.5, scale * 0.72, scale);
    cloudMesh.position.set(cx, cy, cz);
    cloudMesh.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = false;
        o.receiveShadow = false;
      }
    });
    group.add(cloudMesh);
    clouds.push({ mesh: cloudMesh, speed, baseY: cy });
  }

  // Spawn points: Prologue clearing in the North Shadow Woods + Citadel Square Home
  const [woodsX, woodsZ] = cellToWorld(0, 12);
  const prologueSpawn = new THREE.Vector3(woodsX, GROUND_Y, woodsZ + 1.2);
  const [spawnX, spawnZ] = cellToWorld(12, 12);
  const spawnPoint = new THREE.Vector3(spawnX, GROUND_Y, spawnZ);

  // Lumia the Woodland Fairy waiting in the dark Shadow Woods clearing!
  const fairy = new FairyCompanion(new THREE.Vector3(woodsX, GROUND_Y + 1.3, woodsZ + 3.6));
  group.add(fairy.root);

  // Ollie the Lantern Owl & straw Training Dummy right beside the clearing trail
  const owl = new LanternOwl(new THREE.Vector3(woodsX + 2.6, GROUND_Y, woodsZ + 4.4));
  group.add(owl.root);
  addBox(woodsX + 2.6, woodsZ + 4.4, 0.65, 0.65);

  const woodsDummy = new TrainingDummy(new THREE.Vector3(woodsX + 2.6, GROUND_Y, woodsZ + 7.2), -Math.PI * 0.4);
  group.add(woodsDummy.root);
  addBox(woodsX + 2.6, woodsZ + 7.2, 0.45, 0.45);

  // 8 Friendly Outdoor Animals & Townsfolk bringing Midnight Citty to life!
  const outdoorNpcSpecs: OutdoorNpcSpec[] = [
    {
      id: 'npc-greta',
      kind: 'greta',
      name: { de: 'Greta die Laternenwächterin', en: 'Greta the Lantern-Keeper' },
      badgeText: 'Greta',
      badgeColor: '#ffb347',
      x: -4,
      z: -24,
      action: 'chat',
      dialogue: {
        de: 'Die Mondlaternen flackern! Der Kopfstein-Kobold im Norddorf hat den 1. Mond-Scherben versteckt — holt ihn zurück!',
        en: 'Our Moon-Lanterns are fading! The Cobblestone Gremlin in North Hamlet stole the 1st Moon-Lantern Shard — bring it back!',
      },
    },
    {
      id: 'npc-pip',
      kind: 'fox',
      name: { de: 'Pip der Rotfuchs', en: 'Pip the Red Fox' },
      badgeText: 'Pip · Style',
      badgeColor: '#ff70a6',
      x: 12,
      z: -32,
      action: 'hat-shop',
      dialogue: {
        de: 'Psst, kleines Kätzchen! Tausche Sternenfunken in meiner Boutique gegen Hüte, Kleidung, Schuhe & Gesichts-Looks!',
        en: 'Psst, little kitten! Trade Starlight Sparks in my boutique for hats, outfits, shoes & face looks!',
      },
    },
    {
      id: 'npc-mittens',
      kind: 'tuxedo-cat',
      name: { de: 'Mittens die Hafenkatze', en: 'Mittens the Dock Cat' },
      badgeText: 'Mittens',
      badgeColor: '#62ffd0',
      x: 24,
      z: -4,
      action: 'teach',
      preferredBranch: 'fractions',
      dialogue: {
        de: 'Miau! Auf dem Pier lauert die Nebel-Königskrabbe mit dem Hafen-Scherben. Willst du vorher einen Bruch- oder Logik-Zauber lernen?',
        en: 'Meow! The Mist-Claw King Crab guards the Docks Shard at the pier end. Want to learn a fraction or logic spell first?',
      },
    },
    {
      id: 'npc-jasper',
      kind: 'jasper',
      name: { de: 'Alter Jasper (Fährmann)', en: 'Old Jasper the Ferryman' },
      badgeText: 'Jasper',
      badgeColor: '#7eb6ff',
      x: 32,
      z: 4,
      action: 'chat',
      dialogue: {
        de: 'Ohne den Hafen-Mond-Scherben kann meine Fähre nicht durch den Nebel fahren! Die Königskrabbe sitzt draußen am Ende des Piers.',
        en: 'Without the Docks Moon-Shard, my ferry is fog-bound! The Mist-Claw King Crab sits out at the tip of the wooden pier.',
      },
    },
    {
      id: 'npc-bramble',
      kind: 'hedgehog',
      name: { de: 'Igel Brombeer', en: 'Bramble the Hedgehog' },
      badgeText: 'Bramble',
      badgeColor: '#ffb347',
      x: -24,
      z: -4,
      action: 'teach',
      preferredBranch: 'logic',
      dialogue: {
        de: 'Raschel! Die Uhrwerk-Vogelscheuche spukt westlich von hier mit dem 3. Scherben! Ich kann dir und Lumia vorher einen Zauber zeigen!',
        en: 'Rustle! The Clockwork Scarecrow haunts the alley west of here with the 3rd Shard! Let me teach you and Lumia a spell first!',
      },
    },
    {
      id: 'npc-toby',
      kind: 'hound',
      name: { de: 'Toby der müde Hund', en: 'Toby the Sleepy Hound' },
      badgeText: 'Toby',
      badgeColor: '#ffd25a',
      x: 4,
      z: -4,
      action: 'study-hub',
      dialogue: {
        de: 'Wuff! Ich passe auf den Brunnen auf. Sobald ihr alle 3 Mond-Scherben habt, können wir hier für Lumias Feen-Prüfung lernen!',
        en: 'Woof! I guard the square fountain. Once you gather all 3 Moon-Shards, meet right here for Lumia’s Fairy Mathmagic Study Session!',
      },
    },
    {
      id: 'npc-quakus',
      kind: 'toad',
      name: { de: 'Quakus die Mondkröte', en: 'Quakus the Moon-Toad' },
      badgeText: 'Quakus',
      badgeColor: '#56f5a8',
      x: 0,
      z: 12,
      action: 'chat',
      dialogue: {
        de: 'Quak! Geheimtipp: Wenn dein Zauber mindestens 2 Punkte stärker ist als ein Monster, gibt’s Extra-Sternenfunken für Pips Hutladen!',
        en: 'Ribbit! Secret tip: cast a spell at least 2 Power stronger than a monster to score Overkill Starlight Sparks for Pip’s Hat Shop!',
      },
    },
    {
      id: 'npc-hugo',
      kind: 'hugo',
      name: { de: 'Wächter Hugo', en: 'Watchman Hugo' },
      badgeText: 'Hugo',
      badgeColor: '#94a3b8',
      x: 4,
      z: 24,
      action: 'chat',
      dialogue: {
        de: 'Hinter dem Südtor wartet der Dornenschatten in der Alten Kapelle! Sammelt erst die 3 Mond-Scherben und bereitet Lumia vor!',
        en: 'Beyond the South Gate waits Bramble Shade at the Ruined Chapel! Gather all 3 Moon-Shards and coach Lumia before facing him!',
      },
    },
  ];
  const outdoorNpcs = outdoorNpcSpecs.map((spec) => {
    const npc = new OutdoorNpc(spec, GROUND_Y);
    group.add(npc.root);
    addBox(spec.x, spec.z, 0.55, 0.55);
    return npc;
  });

  // 14 Roaming 3D Spooky Monsters across 8 species (scaled relative to player's strongest LEARNED spell!)
  const monsterSpecs = MONSTER_SPEC_DATA;
  const monsters = monsterSpecs.map((spec) => {
    const m = new SpookyMonster(spec, GROUND_Y);
    group.add(m.root);
    return m;
  });

  // 3 District Mini-Bosses guarding the 3 Moon-Lantern Shards!
  const miniBossSpecs: MiniBossSpec[] = [
    {
      id: 'hamlet',
      name: { de: 'Kopfstein-Kobold', en: 'Cobblestone Gremlin' },
      district: { de: 'Norddorf', en: 'North Hamlet' },
      archetype: 'gremlin',
      x: 0,
      z: -36,
      shardColor: 0xffb347,
    },
    {
      id: 'docks',
      name: { de: 'Nebel-Königskrabbe', en: 'Mist-Claw King Crab' },
      district: { de: 'Flüster-Docks', en: 'Whispering Docks' },
      archetype: 'king-crab',
      x: 40,
      z: 0,
      shardColor: 0x62ffd0,
    },
    {
      id: 'west',
      name: { de: 'Uhrwerk-Vogelscheuche', en: 'Clockwork Scarecrow' },
      district: { de: 'Westliche Altstadt', en: 'West Old Town' },
      archetype: 'scarecrow',
      x: -40,
      z: 0,
      shardColor: 0xc578ff,
    },
  ];
  const miniBosses = miniBossSpecs.map((spec) => {
    const mb = new ShardMiniBoss(spec, GROUND_Y);
    group.add(mb.root);
    return mb;
  });

  // Chapter 1 Endboss: Bramble Shade guarding the Old Graveyard south of the Ruined Chapel!
  const [bossX, bossZ] = cellToWorld(22, 12);
  const boss = new ChapterEndboss(new THREE.Vector3(bossX, GROUND_Y, bossZ));
  group.add(boss.root);
  addBox(bossX, bossZ, 1.15, 1.15);

  // Chapter 2: 3 Arcane Code-Lock Pylons + Shadow Cage holding Lumia & Lord Umbra!
  const codeLockSpecs: CodeLockSpec[] = [
    {
      id: 'north',
      name: { de: 'Nord-Runenschloss', en: 'North Rune Lock' },
      district: { de: 'Norddorf', en: 'North Hamlet' },
      x: -12,
      z: -32,
      color: 0xffb347,
    },
    {
      id: 'docks',
      name: { de: 'Hafen-Runenschloss', en: 'Docks Rune Lock' },
      district: { de: 'Flüster-Docks', en: 'Whispering Docks' },
      x: 36,
      z: 4,
      color: 0x62ffd0,
    },
    {
      id: 'west',
      name: { de: 'Altstadt-Runenschloss', en: 'West Alley Rune Lock' },
      district: { de: 'Westliche Altstadt', en: 'West Old Town' },
      x: -36,
      z: -8,
      color: 0xc578ff,
    },
  ];
  const codeLocks = codeLockSpecs.map((spec) => {
    const lock = new ArcaneCodeLock(spec, GROUND_Y);
    group.add(lock.root);
    return lock;
  });

  const chapter2Boss = new Chapter2CageBoss(new THREE.Vector3(bossX, GROUND_Y, bossZ));
  group.add(chapter2Boss.root);

  const getDistrictName = (x: number, z: number): string => {
    for (const b of buildings) {
      if (
        x >= b.bounds.minX &&
        x <= b.bounds.maxX &&
        z >= b.bounds.minZ &&
        z <= b.bounds.maxZ
      ) {
        return b.name;
      }
    }
    const col = Math.round(x / TILE_SIZE + halfCols);
    const row = Math.round(z / TILE_SIZE + halfRows);
    if (row >= 7 && row <= 17 && col >= 7 && col <= 17) {
      return 'Citadel Square';
    }
    if (row <= 0 || row >= rows - 1 || col <= 0 || col >= cols - 1) {
      return 'Shadow Woods';
    }
    if (row <= 6) {
      return 'North Hamlet';
    }
    if (row >= 18) {
      return col >= 5 && col <= 19 ? 'Old Graveyard' : 'South Outskirts';
    }
    if (col >= 18) {
      return 'Whispering Docks';
    }
    return 'West Old Town';
  };

  return {
    group,
    colliders,
    cameraBlockers,
    clouds,
    lanterns,
    wisps,
    buildings,
    fairy,
    owl,
    woodsDummy,
    outdoorNpcs,
    monsters,
    miniBosses,
    boss,
    codeLocks,
    chapter2Boss,
    prologueSpawn,
    spawnPoint,
    worldHalfSize: (Math.max(rows, cols) * TILE_SIZE) / 2 - 0.5,
    getDistrictName,
  };
}
