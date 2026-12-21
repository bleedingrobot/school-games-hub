import * as THREE from 'three';
import type { MapId } from '../config/balance';

/**
 * Optional painted detail: tileable textures on the ground and on the big buildings of each map, and shared material
 * textures (leaves, bark, wood, car paint, stone, cloth) on the props of every map. Each texture only adds detail: it
 * is divided by its own mean colour (detail around 1.0) and multiplied into the existing colours, so every map and
 * prop keeps its look and brightness.
 *
 * Found by file name in src/games/snack/art/world/ (docs/snack-world-art/config.json paints them). Each set (a map's
 * ground, a map's buildings, each prop material) is only used once all of its files are there, and nothing is drawn
 * with a texture until they have loaded, so without the paintings the game looks exactly as before. Off on the lowest
 * graphics quality. (Spout Town shares Snack Hole's paintings; this file is a copy of Snack Hole's.) Plot ghosts never take them.
 */
const FILES = import.meta.glob<string>('../../../snack/art/world/*.webp', { eager: true, query: '?url', import: 'default' });

function fileUrl(name: string): string | null {
  return Object.entries(FILES).find(([path]) => path.endsWith(`/${name}.webp`))?.[1] ?? null;
}

// ------------------------------------------------------------------ colour facts

/** A colour as written in the map and prop code (sRGB 0..1), with its brightness, spread and hex. */
export interface Srgb {
  r: number;
  g: number;
  b: number;
  lum: number;
  /** max - min channel: 0 for greys. */
  sat: number;
  hex: number;
}

const _sc = new THREE.Color();

export function srgbOf(c: THREE.Color): Srgb {
  const s = _sc.copy(c).convertLinearToSRGB();
  const max = Math.max(s.r, s.g, s.b);
  const min = Math.min(s.r, s.g, s.b);
  return { r: s.r, g: s.g, b: s.b, lum: 0.299 * s.r + 0.587 * s.g + 0.114 * s.b, sat: max - min, hex: c.getHex() };
}

/** Is `hex` one of `list` (each channel within 2/255, as colours go through linear floats and back)? */
function near(hex: number, list: readonly number[]): boolean {
  for (const h of list) {
    if (Math.abs(((hex >> 16) & 255) - ((h >> 16) & 255)) <= 2 && Math.abs(((hex >> 8) & 255) - ((h >> 8) & 255)) <= 2 && Math.abs((hex & 255) - (h & 255)) <= 2) return true;
  }
  return false;
}

// ------------------------------------------------------------------ the tables

interface GroundKind {
  /** Picture name (docs/snack-world-art/config.json), file <name>.webp. */
  file: string;
  /** Metres of ground per texture tile. */
  tile: number;
  /** Does a painted ground colour take this texture? Kinds are tried in order. */
  test: (s: Srgb) => boolean;
}

const isGrass = (s: Srgb) => s.g > s.r + 0.06 && s.g > s.b + 0.12;
const isRoad = (s: Srgb) => s.sat < 0.1 && s.lum > 0.25 && s.lum < 0.5;
/** Pale paving, paths and sand, but not road markings (near white) or water (blue). */
const isPale = (s: Srgb) => s.lum > 0.62 && s.lum < 0.91 && s.sat < 0.25 && s.b <= s.r + 0.02;

const GRASS: GroundKind = { file: 'suburb-grass', tile: 4, test: isGrass };
const ROAD: GroundKind = { file: 'suburb-road', tile: 4, test: isRoad };

/** Up to 3 ground textures per map (a texture kind is stored per ground vertex, from its colour). */
const GROUND: Partial<Record<MapId, readonly GroundKind[]>> = {
  suburb: [GRASS, ROAD, { file: 'suburb-pavement', tile: 4, test: isPale }],
  farm: [
    GRASS,
    // Wheat fields.
    { file: 'farm-wheat', tile: 3, test: (s) => s.r > 0.8 && s.g > 0.68 && s.b < 0.55 },
    // Ploughed fields, dirt roads, the farmyard, the pig sty and the pond bank: warm browns and tans.
    { file: 'farm-dirt', tile: 3, test: (s) => s.r >= s.g && s.g >= s.b && s.r - s.b > 0.15 && s.lum < 0.91 },
  ],
  downtown: [GRASS, ROAD, { file: 'downtown-plaza', tile: 3, test: isPale }],
  harbor: [
    ROAD,
    { file: 'harbor-dock', tile: 4, test: isPale },
    // Wooden piers.
    { file: 'harbor-planks', tile: 2, test: (s) => s.r > s.g && s.g > s.b && s.r - s.b > 0.3 && s.lum > 0.3 && s.lum < 0.6 },
  ],
  airport: [GRASS, ROAD, { file: 'airport-apron', tile: 5, test: (s) => s.lum > 0.6 && s.lum < 0.91 && s.sat < 0.2 }],
  spaceport: [
    GRASS,
    // Beach and the crawlerway gravel.
    { file: 'spaceport-sand', tile: 4, test: (s) => s.r > s.b + 0.1 && s.r >= s.g && s.lum > 0.6 && s.lum < 0.92 && s.sat > 0.1 },
    // Launch pads, the hall yard, the landing strip and the city: concrete greys.
    { file: 'spaceport-pad', tile: 5, test: (s) => s.sat <= 0.1 && s.lum > 0.25 && s.lum < 0.91 },
  ],
  moon: [
    // The paved base, solar farm, landing pads and dish yard.
    { file: 'moon-plate', tile: 3, test: (s) => near(s.hex, [0xc9cbd2, 0xd6d8de, 0xb0b1b8, 0x6e6f76]) },
    // Everything else grey: the moon itself, craters and dusty tracks.
    { file: 'moon-dust', tile: 5, test: (s) => s.sat < 0.12 && s.lum < 0.9 },
  ],
};

/** Which faces of which parts take a building texture: slot 1 is the map's wall texture, 2 its roof texture. */
type Face = 'side' | 'slope' | 'top' | 'up' | 'endx' | 'notx';
interface PartRule {
  slot: 1 | 2;
  face: Face;
  /** Part colours (as written in props.ts); left out, any colour. */
  col?: readonly number[];
  /** Only tinted (true) or only untinted (false) parts; left out, either. */
  tint?: boolean;
}

const C = { offwhite: 0xeae6dc, white: 0xf7f7f2, lightgrey: 0xc4c9d0, grey: 0x8c939d, steel: 0xa9b3bf, darkred: 0xa83232, brick: 0xc0583e };

/** Building part rules per prop type (shared by every map; a map's table picks which types use them). */
const FACADE_PARTS: Record<string, readonly PartRule[]> = {
  // Walls: the tinted main block. Roof: the sloped untinted faces (the roof prism), so windows, doors, chimneys,
  // awnings and flat roofs stay plain.
  house: [{ slot: 1, face: 'side', tint: true }, { slot: 2, face: 'slope', tint: false }],
  house2: [{ slot: 1, face: 'side', tint: true }, { slot: 2, face: 'slope', tint: false }],
  shop: [{ slot: 1, face: 'side', tint: true }, { slot: 2, face: 'slope', tint: false }],
  barn: [{ slot: 1, face: 'side', col: [C.darkred] }, { slot: 2, face: 'slope', col: [0x6e2a2a] }],
  farmhouse: [{ slot: 1, face: 'side', col: [C.offwhite] }, { slot: 2, face: 'slope', col: [C.brick] }],
  apartment: [{ slot: 1, face: 'side', tint: true }, { slot: 2, face: 'top', tint: true }, { slot: 2, face: 'top', col: [C.lightgrey] }],
  office: [{ slot: 1, face: 'side', tint: true }, { slot: 2, face: 'top', tint: true }, { slot: 2, face: 'top', col: [C.grey] }],
  skyscraper: [{ slot: 1, face: 'side', tint: true }, { slot: 2, face: 'top', tint: true }, { slot: 2, face: 'top', col: [C.grey] }],
  megatower: [{ slot: 1, face: 'side', col: [C.steel] }, { slot: 2, face: 'top', col: [C.steel] }],
  // A low roof (its slopes are nearly flat).
  warehouse: [{ slot: 1, face: 'side', tint: true }, { slot: 2, face: 'up', col: [C.lightgrey] }],
  container: [{ slot: 1, face: 'side', tint: true }, { slot: 2, face: 'top', tint: true }],
  terminal: [{ slot: 1, face: 'side', col: [C.offwhite] }, { slot: 2, face: 'up', col: [C.steel] }],
  // The half-cylinder shell and its ribs are roof; the back end wall is wall.
  hangar: [{ slot: 1, face: 'endx', col: [C.steel] }, { slot: 2, face: 'notx', col: [C.steel, C.lightgrey] }],
  controltower: [{ slot: 1, face: 'side', col: [C.offwhite] }],
  rockethall: [{ slot: 1, face: 'side', col: [C.offwhite, C.lightgrey] }, { slot: 2, face: 'top', col: [C.offwhite, C.lightgrey] }],
  missioncontrol: [{ slot: 1, face: 'side', col: [C.offwhite, C.lightgrey] }, { slot: 2, face: 'top', col: [C.offwhite, C.lightgrey] }],
  moonbase: [{ slot: 1, face: 'side', col: [C.offwhite, C.lightgrey, C.white] }, { slot: 2, face: 'top', col: [C.lightgrey] }],
  dome: [{ slot: 1, face: 'side', col: [C.offwhite, C.lightgrey] }],
};

interface FacadeSet {
  wall: string;
  roof: string;
  /** Metres per texture tile. */
  wallTile: number;
  roofTile: number;
  types: ReadonlySet<string>;
}

/** Up to 2 building textures per map (wall and roof; they may be the same picture, or another map's). */
const FACADES: Partial<Record<MapId, FacadeSet>> = {
  // One storey per wall tile, so the boards line up with the modelled windows.
  suburb: { wall: 'suburb-wall', roof: 'suburb-roof', wallTile: 2.8, roofTile: 2.6, types: new Set(['house', 'house2', 'shop']) },
  farm: { wall: 'farm-planks', roof: 'farm-shingles', wallTile: 2.5, roofTile: 2.4, types: new Set(['barn', 'farmhouse']) },
  downtown: { wall: 'downtown-wall', roof: 'downtown-roof', wallTile: 4, roofTile: 5, types: new Set(['apartment', 'office', 'skyscraper', 'megatower']) },
  harbor: { wall: 'harbor-metal', roof: 'harbor-metal', wallTile: 3, roofTile: 3, types: new Set(['warehouse', 'container']) },
  airport: { wall: 'airport-panel', roof: 'harbor-metal', wallTile: 3, roofTile: 3, types: new Set(['terminal', 'hangar', 'controltower']) },
  spaceport: { wall: 'airport-panel', roof: 'downtown-roof', wallTile: 4, roofTile: 5, types: new Set(['rockethall', 'missioncontrol']) },
  moon: { wall: 'moon-panel', roof: 'moon-panel', wallTile: 3, roofTile: 3, types: new Set(['moonbase', 'dome']) },
};

/** Shared prop materials, on every map: the attribute value is the index + 1. */
const PROP_MATS = [
  { file: 'prop-leaves', tile: 1.2 },
  { file: 'prop-bark', tile: 0.8 },
  { file: 'prop-wood', tile: 1.0 },
  { file: 'prop-carpaint', tile: 2.0 },
  { file: 'prop-stone', tile: 1.5 },
  { file: 'prop-cloth', tile: 0.5 },
] as const;
const P_LEAVES = 1;
const P_BARK = 2;
const P_WOOD = 3;
const P_CAR = 4;
const P_STONE = 5;
const P_CLOTH = 6;

const LEAF_HEX = [0x5cbf4a, 0x3f9a3a, 0x2f8a4a, 0x37a055, 0x6fd15a];
const BARK_HEX = [0x8a5a33, 0x9c7a4a];
const WOOD_HEX = [0xa8703f, 0x7a4e2a];
const STONE_HEX = [0xd6d0c4, C.offwhite, 0x9aa0a6, 0x8e8f97, 0x7d7e86];
/** Vehicle parts that keep their flat colour: glass, tyres, trim, lights. */
const VEHICLE_PLAIN = [0x7ec8f0, 0x3f7fb0, 0x24262b, 0x3a3f47, 0x22252b, 0xfff2a8, 0x2a2d33];
const SKIN = 0xf2c49b;

const TREES = new Set(['tree', 'pine', 'palm', 'bush']);
const WOOD_TYPES = new Set(['bench', 'picnic', 'crate', 'shed', 'fishstall', 'windmill', 'scarecrow', 'busstop', 'farmhouse', 'mailbox']);
const VEHICLES = new Set([
  'car', 'taxi', 'van', 'truck', 'schoolbus', 'bus', 'icecream', 'fueltruck', 'stairtruck', 'forklift', 'tractor', 'buggy', 'astrovan',
  'boat', 'fishingboat', 'yacht', 'smallplane', 'jet', 'jumbo',
]);
const STONE_TYPES = new Set(['statue', 'fountain', 'rock', 'moonrock', 'boulder', 'townhall', 'lighthouse', 'greenhouse']);
/** People: clothes are the parts below the head that are not skin (heads, hats and visors stay plain). */
const PEOPLE = new Set(['person', 'worker', 'pilot', 'engineer', 'astronaut']);
const HEAD_Y = 1.42;

/**
 * The prop material of one part (by prop type, the part's colour, whether it is tinted, and its top height), 0 for
 * none. Faces, animals and tiny props stay plain.
 */
export function propMaterialOf(type: string, hex: number, tint: boolean, topY: number): number {
  if (TREES.has(type)) {
    if (near(hex, LEAF_HEX)) return P_LEAVES;
    if (near(hex, BARK_HEX)) return P_BARK;
    return 0;
  }
  if (PEOPLE.has(type)) return topY <= HEAD_Y + 0.01 && !near(hex, [SKIN, 0xf0c040]) ? P_CLOTH : 0;
  if (type === 'scarecrow' && tint) return P_CLOTH;
  if (type === 'fence') return P_WOOD;
  if (WOOD_TYPES.has(type)) return near(hex, WOOD_HEX) ? P_WOOD : 0;
  if (VEHICLES.has(type)) return tint || !near(hex, VEHICLE_PLAIN) ? P_CAR : 0;
  if (STONE_TYPES.has(type)) return near(hex, STONE_HEX) ? P_STONE : 0;
  return 0;
}

// ------------------------------------------------------------------ loading

interface Tex {
  tex: THREE.Texture | null;
  mean: THREE.Color;
  /** 0 not started, 1 loading, 2 ready, 3 failed. */
  state: number;
}

const cache = new Map<string, Tex>();

function entry(file: string): Tex {
  let e = cache.get(file);
  if (!e) {
    e = { tex: null, mean: new THREE.Color(1, 1, 1), state: 0 };
    cache.set(file, e);
  }
  return e;
}

/** Are all of these pictures there (in the build)? */
function exists(files: readonly string[]): boolean {
  return files.every((f) => fileUrl(f) !== null);
}

function ready(files: readonly string[]): boolean {
  return files.every((f) => cache.get(f)?.state === 2);
}

let enabled = true;

/** Graphics quality: the paintings are off on 'low'. */
export function setPaintQuality(q: 'auto' | 'high' | 'low'): void {
  enabled = q !== 'low';
  refresh();
}

/** Mean colour of an image (linear), from a small copy of it. */
function meanColour(img: CanvasImageSource, out: THREE.Color): void {
  const n = 32;
  const cv = document.createElement('canvas');
  cv.width = cv.height = n;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  ctx.drawImage(img, 0, 0, n, n);
  const px = ctx.getImageData(0, 0, n, n).data;
  const c = new THREE.Color();
  let r = 0;
  let g = 0;
  let b = 0;
  for (let i = 0; i < px.length; i += 4) {
    c.setRGB(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255, THREE.SRGBColorSpace);
    r += c.r;
    g += c.g;
    b += c.b;
  }
  const k = 1 / (n * n);
  out.setRGB(Math.max(0.02, r * k), Math.max(0.02, g * k), Math.max(0.02, b * k), THREE.LinearSRGBColorSpace);
}

/** Starts loading the pictures (each once; shared between sets). Returns false if any is missing. */
function load(files: readonly string[]): boolean {
  if (!exists(files) || typeof document === 'undefined') return false;
  const loader = new THREE.TextureLoader();
  for (const f of files) {
    const e = entry(f);
    if (e.state !== 0) continue;
    e.state = 1;
    const tex = loader.load(
      fileUrl(f)!,
      (t) => {
        meanColour(t.image as CanvasImageSource, e.mean);
        e.state = 2;
        refresh();
      },
      undefined,
      () => {
        // A file that fails to load leaves its sets off.
        e.state = 3;
      },
    );
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    e.tex = tex;
  }
  return true;
}

// ------------------------------------------------------------------ shared uniforms

const white = () => new THREE.Color(1, 1, 1);

/** Shared by every painted material; the ground and building slots hold the current map's pictures. */
const uniforms = {
  uPaintGround: { value: 0 },
  tGround0: { value: null as THREE.Texture | null },
  tGround1: { value: null as THREE.Texture | null },
  tGround2: { value: null as THREE.Texture | null },
  uGroundMean0: { value: white() },
  uGroundMean1: { value: white() },
  uGroundMean2: { value: white() },
  /** 1 / metres per tile, per ground slot. */
  uGroundScale: { value: new THREE.Vector3(0.25, 0.25, 0.25) },
  uPaintFacade: { value: 0 },
  tWall: { value: null as THREE.Texture | null },
  tRoof: { value: null as THREE.Texture | null },
  uMeanWall: { value: white() },
  uMeanRoof: { value: white() },
  uWallScale: { value: 1 / 2.8 },
  uRoofScale: { value: 1 / 2.6 },
  tProp1: { value: null as THREE.Texture | null },
  tProp2: { value: null as THREE.Texture | null },
  tProp3: { value: null as THREE.Texture | null },
  tProp4: { value: null as THREE.Texture | null },
  tProp5: { value: null as THREE.Texture | null },
  tProp6: { value: null as THREE.Texture | null },
  /** Per prop material (index = attribute value, 0 unused): on switch, mean colour, 1 / metres per tile. */
  uPropOn: { value: [0, 0, 0, 0, 0, 0, 0] },
  uPropMean: { value: Array.from({ length: 7 }, () => new THREE.Vector3(1, 1, 1)) },
  uPropScale: { value: [0, ...PROP_MATS.map((m) => 1 / m.tile)] },
};

const GROUND_T = ['tGround0', 'tGround1', 'tGround2'] as const;
const GROUND_M = ['uGroundMean0', 'uGroundMean1', 'uGroundMean2'] as const;
const PROP_T = ['tProp1', 'tProp2', 'tProp3', 'tProp4', 'tProp5', 'tProp6'] as const;

let groundMap: MapId | null = null;
let facadeMap: MapId | null = null;
const propFiles = PROP_MATS.map((m) => m.file);
/** Prop materials whose picture is there (others stay plain). */
const propHas = propFiles.map((f) => exists([f]));

function groundFiles(map: MapId): string[] {
  return (GROUND[map] ?? []).map((k) => k.file);
}

function facadeFiles(map: MapId): string[] {
  const f = FACADES[map];
  return f ? [f.wall, f.roof] : [];
}

function refresh(): void {
  uniforms.uPaintGround.value = enabled && groundMap !== null && ready(groundFiles(groundMap)) ? 1 : 0;
  if (groundMap) {
    // Means are copied in once loaded (the textures were bound when the map was picked).
    groundFiles(groundMap).forEach((f, i) => uniforms[GROUND_M[i]].value.copy(entry(f).mean));
  }
  uniforms.uPaintFacade.value = enabled && facadeMap !== null && ready(facadeFiles(facadeMap)) ? 1 : 0;
  if (facadeMap) {
    const f = FACADES[facadeMap]!;
    uniforms.uMeanWall.value.copy(entry(f.wall).mean);
    uniforms.uMeanRoof.value.copy(entry(f.roof).mean);
  }
  propFiles.forEach((f, i) => {
    const e = cache.get(f);
    uniforms.uPropOn.value[i + 1] = enabled && e?.state === 2 ? 1 : 0;
    if (e?.state === 2) uniforms.uPropMean.value[i + 1].set(e.mean.r, e.mean.g, e.mean.b);
  });
}

/** Are the ground paintings in use on this map (and loading)? Binds them as the current map's. */
export function groundPainted(map: MapId): boolean {
  const kinds = GROUND[map];
  if (!kinds || !load(kinds.map((k) => k.file))) return false;
  groundMap = map;
  kinds.forEach((k, i) => {
    uniforms[GROUND_T[i]].value = entry(k.file).tex;
    uniforms.uGroundScale.value.setComponent(i, 1 / k.tile);
  });
  for (let i = kinds.length; i < 3; i++) uniforms[GROUND_T[i]].value = null;
  refresh();
  return true;
}

/** The prop types whose walls and roofs take this map's building paintings (and starts loading them), or null. */
export function facadesPainted(map: MapId): ReadonlySet<string> | null {
  const f = FACADES[map];
  if (!f || !load([f.wall, f.roof])) return null;
  facadeMap = map;
  uniforms.tWall.value = entry(f.wall).tex;
  uniforms.tRoof.value = entry(f.roof).tex;
  uniforms.uWallScale.value = 1 / f.wallTile;
  uniforms.uRoofScale.value = 1 / f.roofTile;
  refresh();
  return f.types;
}

/** Can this prop type take building paintings on some map (then its geometry gets facadeAttributes)? */
export function facadeTypeExists(type: string): boolean {
  if (!FACADE_PARTS[type]) return false;
  return Object.values(FACADES).some((f) => f.types.has(type) && exists([f.wall, f.roof]));
}

/** Are any building paintings there at all? */
export function facadesExist(): boolean {
  return Object.values(FACADES).some((f) => exists([f.wall, f.roof]));
}

/** Are any prop material paintings there (then prop geometries get propAttributes and the prop material the patch)? */
export function propPaintExists(): boolean {
  return propHas.some(Boolean);
}

/** Starts loading the prop material paintings that are there. */
export function loadPropPaint(): void {
  if (typeof document === 'undefined') return;
  propFiles.forEach((f, i) => {
    if (!propHas[i]) return;
    load([f]);
    uniforms[PROP_T[i]].value = entry(f).tex;
  });
  refresh();
}

// ------------------------------------------------------------------ ground

/** Ground texture kinds, stored per vertex (0 = none, else the map's slot + 1). */
export const GROUND_NONE = 0;

/** Which of the map's ground textures a painted colour takes (slot + 1), or none. */
export function groundKind(map: MapId, c: THREE.Color): number {
  const kinds = GROUND[map];
  if (!kinds) return GROUND_NONE;
  const s = srgbOf(c);
  for (let i = 0; i < kinds.length; i++) if (kinds[i].test(s)) return i + 1;
  return GROUND_NONE;
}

/** Adds the painted ground detail to the ground material (on top of any patch it already has). */
export function patchGroundPaint(mat: THREE.Material, strength = 0.85): void {
  const prev = mat.onBeforeCompile;
  const prevKey = mat.customProgramCacheKey();
  mat.onBeforeCompile = (shader, renderer) => {
    prev.call(mat, shader, renderer);
    for (const k of ['uPaintGround', ...GROUND_T, ...GROUND_M, 'uGroundScale'] as const) shader.uniforms[k] = uniforms[k];
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float gpaint;\nvarying float vGPaint;\nvarying vec2 vGPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGPaint = gpaint;\nvGPos = position.xz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vGPaint;
varying vec2 vGPos;
uniform float uPaintGround;
uniform sampler2D tGround0;
uniform sampler2D tGround1;
uniform sampler2D tGround2;
uniform vec3 uGroundMean0;
uniform vec3 uGroundMean1;
uniform vec3 uGroundMean2;
uniform vec3 uGroundScale;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
if ( uPaintGround > 0.5 ) {
  // Tile size by slot (the kind is the same over a whole shape); gradients taken outside the branch.
  vec2 gUv = vGPos * ( vGPaint < 1.5 ? uGroundScale.x : vGPaint < 2.5 ? uGroundScale.y : uGroundScale.z );
  vec2 gdx = dFdx( gUv );
  vec2 gdy = dFdy( gUv );
  if ( vGPaint > 0.5 ) {
    vec3 gt;
    if ( vGPaint < 1.5 ) gt = textureGrad( tGround0, gUv, gdx, gdy ).rgb / uGroundMean0;
    else if ( vGPaint < 2.5 ) gt = textureGrad( tGround1, gUv, gdx, gdy ).rgb / uGroundMean1;
    else gt = textureGrad( tGround2, gUv, gdx, gdy ).rgb / uGroundMean2;
    diffuseColor.rgb *= mix( vec3( 1.0 ), clamp( gt, 0.0, 2.0 ), ${strength.toFixed(3)} );
  }
}`,
      );
  };
  mat.customProgramCacheKey = () => `${prevKey}-gpaint`;
}

// ------------------------------------------------------------------ geometry attributes

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _cc = new THREE.Vector3();
const _n = new THREE.Vector3();
const _vn = new THREE.Vector3();
const _col = new THREE.Color();

/** Outward unit normal of triangle `t` (from its corners, turned to agree with the vertex normals). */
function faceNormal(pos: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, nor: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, t: number): THREE.Vector3 {
  _a.fromBufferAttribute(pos, t * 3);
  _b.fromBufferAttribute(pos, t * 3 + 1).sub(_a);
  _cc.fromBufferAttribute(pos, t * 3 + 2).sub(_a);
  _n.crossVectors(_b, _cc);
  _vn.set(0, 0, 0);
  for (let k = 0; k < 3; k++) _vn.x += nor.getX(t * 3 + k), _vn.y += nor.getY(t * 3 + k), _vn.z += nor.getZ(t * 3 + k);
  if (_n.dot(_vn) < 0) _n.negate();
  if (_n.lengthSq() < 1e-12) _n.copy(_vn);
  return _n.normalize();
}

function faceMatches(face: Face, n: THREE.Vector3): boolean {
  switch (face) {
    case 'side':
      return Math.abs(n.y) < 0.3;
    case 'slope':
      return n.y > 0.3 && n.y < 0.9;
    case 'top':
      return n.y > 0.9;
    case 'up':
      return n.y > 0.3;
    case 'endx':
      return Math.abs(n.x) > 0.5;
    case 'notx':
      return Math.abs(n.x) <= 0.5;
  }
}

/**
 * Adds `facade` (1 wall, 2 roof, 0 plain) and `fuv` (object-space metres on the face's own plane, walls measured up
 * from the ground) to a building geometry, by the type's part rules. The geometry is not indexed (every triangle has
 * its own corners), so each triangle is mapped flat on its own plane.
 */
export function facadeAttributes(g: THREE.BufferGeometry, type: string): void {
  if (g.getAttribute('facade')) return;
  const rules = FACADE_PARTS[type] ?? [];
  const pos = g.getAttribute('position');
  const nor = g.getAttribute('normal');
  const tint = g.getAttribute('tintable');
  const col = g.getAttribute('color');
  const n = pos.count;
  const facade = new Float32Array(n);
  const fuv = new Float32Array(n * 2);
  const along = new THREE.Vector3();
  const up = new THREE.Vector3();
  const p = new THREE.Vector3();
  for (let t = 0; t < n / 3; t++) {
    const i0 = t * 3;
    const nv = faceNormal(pos, nor, t);
    const tinted = tint ? tint.getX(i0) > 0.5 : false;
    const hex = col ? _col.setRGB(col.getX(i0), col.getY(i0), col.getZ(i0)).getHex() : 0;
    let kind = 0;
    for (const r of rules) {
      if (r.tint !== undefined && r.tint !== tinted) continue;
      if (r.col && (tinted || !near(hex, r.col))) continue;
      if (!faceMatches(r.face, nv)) continue;
      kind = r.slot;
      break;
    }
    if (!kind) continue;
    along.set(-nv.z, 0, nv.x);
    if (along.lengthSq() < 1e-4) along.set(1, 0, 0);
    along.normalize();
    up.crossVectors(along, nv).normalize();
    for (let k = 0; k < 3; k++) {
      const i = i0 + k;
      facade[i] = kind;
      p.fromBufferAttribute(pos, i);
      fuv[i * 2] = p.dot(along);
      fuv[i * 2 + 1] = p.dot(up);
    }
  }
  g.setAttribute('facade', new THREE.BufferAttribute(facade, 1));
  g.setAttribute('fuv', new THREE.BufferAttribute(fuv, 2));
}

/** Adds `pmat` (the shared prop material of each part, 0 plain; see propMaterialOf) to a prop geometry. */
export function propAttributes(g: THREE.BufferGeometry, type: string): void {
  if (g.getAttribute('pmat')) return;
  const pos = g.getAttribute('position');
  const tint = g.getAttribute('tintable');
  const col = g.getAttribute('color');
  const facade = g.getAttribute('facade');
  const n = pos.count;
  const pmat = new Float32Array(n);
  for (let t = 0; t < n / 3; t++) {
    const i0 = t * 3;
    // Building faces take the map's painting instead.
    if (facade && facade.getX(i0) > 0.5) continue;
    const tinted = tint ? tint.getX(i0) > 0.5 : false;
    const hex = col ? _col.setRGB(col.getX(i0), col.getY(i0), col.getZ(i0)).getHex() : 0;
    const topY = Math.max(pos.getY(i0), pos.getY(i0 + 1), pos.getY(i0 + 2));
    const m = propMaterialOf(type, hex, tinted, topY);
    if (m && propHas[m - 1]) pmat[i0] = pmat[i0 + 1] = pmat[i0 + 2] = m;
  }
  g.setAttribute('pmat', new THREE.BufferAttribute(pmat, 1));
}

// ------------------------------------------------------------------ prop materials

/**
 * Adds the paintings to a prop material: with `facade`, the current map's wall and roof textures on faces marked by
 * facadeAttributes (a uniform `gate` also has to be 1 when given, for a material shared by props of every type, such
 * as the see-through occluder); with `props`, the shared material textures on parts marked by propAttributes,
 * mapped in object space along the face's main axis. A pixel takes at most one texture lookup.
 */
export function patchPaint(mat: THREE.Material, opts: { facade?: boolean; gate?: { value: number }; props?: boolean }, strength = 0.8): void {
  const { gate, props } = opts;
  const facade = opts.facade || !!gate;
  if (!facade && !props) return;
  const prev = mat.onBeforeCompile;
  const prevKey = mat.customProgramCacheKey();
  mat.onBeforeCompile = (shader, renderer) => {
    prev.call(mat, shader, renderer);
    let vDecl = '';
    let vMain = '';
    let fDecl = '';
    let fMain = '';
    if (facade) {
      for (const k of ['uPaintFacade', 'tWall', 'tRoof', 'uMeanWall', 'uMeanRoof', 'uWallScale', 'uRoofScale'] as const) shader.uniforms[k] = uniforms[k];
      if (gate) shader.uniforms.uFacadeGate = gate;
      vDecl += '\nattribute float facade;\nattribute vec2 fuv;\nvarying float vFacade;\nvarying vec2 vFuv;';
      vMain += '\nvFacade = facade;\nvFuv = fuv;';
      fDecl += `
varying float vFacade;
varying vec2 vFuv;
uniform float uPaintFacade;
uniform sampler2D tWall;
uniform sampler2D tRoof;
uniform vec3 uMeanWall;
uniform vec3 uMeanRoof;
uniform float uWallScale;
uniform float uRoofScale;${gate ? '\nuniform float uFacadeGate;' : ''}`;
      fMain += `
if ( uPaintFacade > 0.5${gate ? ' && uFacadeGate > 0.5' : ''} ) {
  // Walls centred on the prop's middle line, starting at the ground.
  vec2 fUv = vFacade < 1.5 ? vFuv * uWallScale + vec2( 0.5, 0.0 ) : vFuv * uRoofScale;
  vec2 fdx = dFdx( fUv );
  vec2 fdy = dFdy( fUv );
  if ( vFacade > 0.5 ) {
    vec3 ft = vFacade < 1.5 ? textureGrad( tWall, fUv, fdx, fdy ).rgb / uMeanWall : textureGrad( tRoof, fUv, fdx, fdy ).rgb / uMeanRoof;
    diffuseColor.rgb *= mix( vec3( 1.0 ), clamp( ft, 0.0, 2.0 ), ${strength.toFixed(3)} );
  }
}`;
    }
    if (props) {
      for (const k of [...PROP_T, 'uPropOn', 'uPropMean', 'uPropScale'] as const) shader.uniforms[k] = uniforms[k];
      vDecl += '\nattribute float pmat;\nvarying float vPMat;\nvarying vec3 vPPos;';
      vMain += '\nvPMat = pmat;\nvPPos = position;';
      fDecl += `
varying float vPMat;
varying vec3 vPPos;
uniform sampler2D tProp1;
uniform sampler2D tProp2;
uniform sampler2D tProp3;
uniform sampler2D tProp4;
uniform sampler2D tProp5;
uniform sampler2D tProp6;
uniform float uPropOn[ 7 ];
uniform vec3 uPropMean[ 7 ];
uniform float uPropScale[ 7 ];`;
      fMain += `
{
  int pk = int( vPMat + 0.5 );
  // Object space, projected along the face's main axis (the face normal from the position's gradients).
  vec3 pdx = dFdx( vPPos );
  vec3 pdy = dFdy( vPPos );
  vec3 pn = abs( cross( pdx, pdy ) );
  vec2 pUv = ( pn.x > pn.y && pn.x > pn.z ? vPPos.zy : pn.y > pn.z ? vPPos.xz : vPPos.xy ) * uPropScale[ pk ];
  vec2 pgx = dFdx( pUv );
  vec2 pgy = dFdy( pUv );
  if ( pk > 0 && uPropOn[ pk ] > 0.5 ) {
    vec3 pt;
    if ( pk == 1 ) pt = textureGrad( tProp1, pUv, pgx, pgy ).rgb;
    else if ( pk == 2 ) pt = textureGrad( tProp2, pUv, pgx, pgy ).rgb;
    else if ( pk == 3 ) pt = textureGrad( tProp3, pUv, pgx, pgy ).rgb;
    else if ( pk == 4 ) pt = textureGrad( tProp4, pUv, pgx, pgy ).rgb;
    else if ( pk == 5 ) pt = textureGrad( tProp5, pUv, pgx, pgy ).rgb;
    else pt = textureGrad( tProp6, pUv, pgx, pgy ).rgb;
    diffuseColor.rgb *= mix( vec3( 1.0 ), clamp( pt / uPropMean[ pk ], 0.0, 2.0 ), ${strength.toFixed(3)} );
  }
}`;
    }
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>${vDecl}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>${vMain}`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>${fDecl}`)
      .replace('#include <color_fragment>', `#include <color_fragment>${fMain}`);
  };
  mat.customProgramCacheKey = () => `${prevKey}-paint${facade ? (gate ? 'G' : 'F') : ''}${props ? 'P' : ''}`;
}
