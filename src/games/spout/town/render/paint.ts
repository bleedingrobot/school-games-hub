import * as THREE from 'three';
import type { MapId } from '../config/balance';

/**
 * Optional painted detail for Sunny Suburb: tileable grass, road and pavement textures on the ground, and weatherboard
 * walls and roof tiles on the houses and the corner shop. Each texture only adds detail: it is divided by its own mean
 * colour (detail around 1.0) and multiplied into the existing colours, so the map keeps its look and brightness.
 *
 * Found by file name in src/games/snack/art/world/. A set with a file missing is simply not used, and nothing is
 * drawn with a texture until all of its files have loaded, so without the paintings the game looks exactly as before.
 * Off on the lowest graphics quality. (Spout Town shares Snack Hole's paintings; this file is a copy of Snack Hole's.)
 */
const FILES = import.meta.glob<string>('../../../snack/art/world/*.webp', { eager: true, query: '?url', import: 'default' });

/** Maps that use the paintings. */
const PAINTED_MAPS: ReadonlySet<MapId> = new Set<MapId>(['suburb']);
/** Prop types whose walls and roofs take the paintings (see facadeAttributes). */
export const FACADE_TYPES: ReadonlySet<string> = new Set(['house', 'house2', 'shop']);

/** Metres of ground per texture tile. */
const GROUND_TILE = 4;
/** Metres of wall per texture tile: one storey, so the painted window sits once per floor. */
const WALL_TILE = 2.8;
/** Metres of roof per texture tile. */
const ROOF_TILE = 2.6;

/** Ground texture kinds, stored per vertex (0 = none). */
export const GROUND_NONE = 0;
const GROUND_GRASS = 1;
const GROUND_ROAD = 2;
const GROUND_PAVEMENT = 3;

type Name = 'grass' | 'road' | 'pavement' | 'wall' | 'roof';

function url(name: Name): string | null {
  return Object.entries(FILES).find(([path]) => path.endsWith(`/suburb-${name}.webp`))?.[1] ?? null;
}

/** Shared by every painted material: textures, their mean colours (linear) and the on switches. */
const uniforms = {
  uPaintGround: { value: 0 },
  uPaintFacade: { value: 0 },
  tGrass: { value: null as THREE.Texture | null },
  tRoad: { value: null as THREE.Texture | null },
  tPavement: { value: null as THREE.Texture | null },
  tWall: { value: null as THREE.Texture | null },
  tRoof: { value: null as THREE.Texture | null },
  uMeanGrass: { value: new THREE.Color(1, 1, 1) },
  uMeanRoad: { value: new THREE.Color(1, 1, 1) },
  uMeanPavement: { value: new THREE.Color(1, 1, 1) },
  uMeanWall: { value: new THREE.Color(1, 1, 1) },
  uMeanRoof: { value: new THREE.Color(1, 1, 1) },
};

const UNIFORM_KEY: Record<Name, { t: keyof typeof uniforms; m: keyof typeof uniforms }> = {
  grass: { t: 'tGrass', m: 'uMeanGrass' },
  road: { t: 'tRoad', m: 'uMeanRoad' },
  pavement: { t: 'tPavement', m: 'uMeanPavement' },
  wall: { t: 'tWall', m: 'uMeanWall' },
  roof: { t: 'tRoof', m: 'uMeanRoof' },
};

interface PaintSet {
  names: Name[];
  urls: string[] | null;
  started: boolean;
  loaded: number;
  switch: { value: number };
}

const GROUND_SET: PaintSet = { names: ['grass', 'road', 'pavement'], urls: null, started: false, loaded: 0, switch: uniforms.uPaintGround };
const FACADE_SET: PaintSet = { names: ['wall', 'roof'], urls: null, started: false, loaded: 0, switch: uniforms.uPaintFacade };
for (const s of [GROUND_SET, FACADE_SET]) {
  const urls = s.names.map(url);
  s.urls = urls.every((u): u is string => u !== null) ? urls : null;
}

let enabled = true;

function refresh(): void {
  for (const s of [GROUND_SET, FACADE_SET]) s.switch.value = enabled && s.urls !== null && s.loaded === s.names.length ? 1 : 0;
}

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

/** Starts loading a set once; its switch turns on when every file of it has loaded. Returns false if it is not painted. */
function load(s: PaintSet): boolean {
  if (!s.urls || typeof document === 'undefined') return false;
  if (s.started) return true;
  s.started = true;
  const loader = new THREE.TextureLoader();
  s.names.forEach((name, i) => {
    const key = UNIFORM_KEY[name];
    const tex = loader.load(
      s.urls![i],
      (t) => {
        meanColour(t.image as CanvasImageSource, uniforms[key.m].value as THREE.Color);
        s.loaded++;
        refresh();
      },
      undefined,
      () => {
        // A file that fails to load leaves the set off.
      },
    );
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    (uniforms[key.t] as { value: THREE.Texture | null }).value = tex;
  });
  return true;
}

/** Are the ground paintings in use on this map (and loading)? */
export function groundPainted(map: MapId): boolean {
  return PAINTED_MAPS.has(map) && load(GROUND_SET);
}

/** Are the house paintings in use on this map (and loading)? */
export function facadesPainted(map: MapId): boolean {
  return PAINTED_MAPS.has(map) && load(FACADE_SET);
}

/** Are the house paintings there at all (then house geometries get facadeAttributes)? */
export function facadesExist(): boolean {
  return FACADE_SET.urls !== null;
}

// ------------------------------------------------------------------ ground

const _s = new THREE.Color();

/** Which ground texture a painted colour takes: green grass, dark grey road, light grey or beige pavement, else none. */
export function groundKind(c: THREE.Color): number {
  // Judge in sRGB, as the colours are written in the map code.
  const s = _s.copy(c).convertLinearToSRGB();
  const max = Math.max(s.r, s.g, s.b);
  const min = Math.min(s.r, s.g, s.b);
  const lum = 0.299 * s.r + 0.587 * s.g + 0.114 * s.b;
  if (s.g > s.r + 0.06 && s.g > s.b + 0.12) return GROUND_GRASS;
  if (max - min < 0.1 && lum > 0.25 && lum < 0.5) return GROUND_ROAD;
  // Pale paving, paths and sand, but not road markings (near white) or water (blue).
  if (lum > 0.62 && lum < 0.91 && max - min < 0.25 && s.b <= s.r + 0.02) return GROUND_PAVEMENT;
  return GROUND_NONE;
}

/** Adds the painted ground detail to the ground material (on top of any patch it already has). */
export function patchGroundPaint(mat: THREE.Material, strength = 0.85): void {
  const prev = mat.onBeforeCompile;
  const prevKey = mat.customProgramCacheKey();
  mat.onBeforeCompile = (shader, renderer) => {
    prev.call(mat, shader, renderer);
    shader.uniforms.uPaintGround = uniforms.uPaintGround;
    for (const k of ['tGrass', 'tRoad', 'tPavement', 'uMeanGrass', 'uMeanRoad', 'uMeanPavement'] as const) shader.uniforms[k] = uniforms[k];
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float gpaint;\nvarying float vGPaint;\nvarying vec2 vGUv;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvGPaint = gpaint;\nvGUv = position.xz * ${(1 / GROUND_TILE).toFixed(5)};`);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vGPaint;
varying vec2 vGUv;
uniform float uPaintGround;
uniform sampler2D tGrass;
uniform sampler2D tRoad;
uniform sampler2D tPavement;
uniform vec3 uMeanGrass;
uniform vec3 uMeanRoad;
uniform vec3 uMeanPavement;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
if ( uPaintGround > 0.5 ) {
  // Gradients taken outside the branch: the kind changes from shape to shape.
  vec2 gdx = dFdx( vGUv );
  vec2 gdy = dFdy( vGUv );
  if ( vGPaint > 0.5 ) {
    vec3 gt;
    if ( vGPaint < 1.5 ) gt = textureGrad( tGrass, vGUv, gdx, gdy ).rgb / uMeanGrass;
    else if ( vGPaint < 2.5 ) gt = textureGrad( tRoad, vGUv, gdx, gdy ).rgb / uMeanRoad;
    else gt = textureGrad( tPavement, vGUv, gdx, gdy ).rgb / uMeanPavement;
    diffuseColor.rgb *= mix( vec3( 1.0 ), clamp( gt, 0.0, 2.0 ), ${strength.toFixed(3)} );
  }
}`,
      );
  };
  mat.customProgramCacheKey = () => `${prevKey}-gpaint`;
}

// ------------------------------------------------------------------ house fronts

/**
 * Adds `facade` (1 wall, 2 roof, 0 plain) and `fuv` (object-space texture coordinates on the face's own plane) to a
 * house geometry. Walls are the tinted main block's upright faces; the roof is the sloped faces of the untinted parts
 * (the roof prism), so windows, doors, chimneys, awnings and flat roofs stay plain.
 */
export function facadeAttributes(g: THREE.BufferGeometry): void {
  if (g.getAttribute('facade')) return;
  const pos = g.getAttribute('position');
  const nor = g.getAttribute('normal');
  const tint = g.getAttribute('tintable');
  const n = pos.count;
  const facade = new Float32Array(n);
  const fuv = new Float32Array(n * 2);
  const nv = new THREE.Vector3();
  const along = new THREE.Vector3();
  const up = new THREE.Vector3();
  const p = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    nv.fromBufferAttribute(nor, i).normalize();
    const tinted = tint ? tint.getX(i) > 0.5 : false;
    let kind = 0;
    if (tinted && Math.abs(nv.y) < 0.3) kind = 1;
    else if (!tinted && nv.y > 0.3 && nv.y < 0.9) kind = 2;
    facade[i] = kind;
    if (!kind) continue;
    along.set(-nv.z, 0, nv.x);
    if (along.lengthSq() < 1e-4) along.set(1, 0, 0);
    along.normalize();
    up.crossVectors(along, nv).normalize();
    p.fromBufferAttribute(pos, i);
    const tile = kind === 1 ? WALL_TILE : ROOF_TILE;
    // Centred on the prop's middle line, walls starting at the ground.
    fuv[i * 2] = p.dot(along) / tile + 0.5;
    fuv[i * 2 + 1] = p.dot(up) / tile;
  }
  g.setAttribute('facade', new THREE.BufferAttribute(facade, 1));
  g.setAttribute('fuv', new THREE.BufferAttribute(fuv, 2));
}

/**
 * Adds the wall and roof paintings to a prop material. With `gate`, they also need the returned uniform at 1 (for a
 * material shared by props of every type, such as the see-through occluder); without, the material is only for house
 * geometries (which carry facadeAttributes).
 */
export function patchFacadePaint(mat: THREE.Material, gate?: { value: number }, strength = 0.8): void {
  const prev = mat.onBeforeCompile;
  const prevKey = mat.customProgramCacheKey();
  mat.onBeforeCompile = (shader, renderer) => {
    prev.call(mat, shader, renderer);
    shader.uniforms.uPaintFacade = uniforms.uPaintFacade;
    for (const k of ['tWall', 'tRoof', 'uMeanWall', 'uMeanRoof'] as const) shader.uniforms[k] = uniforms[k];
    if (gate) shader.uniforms.uFacadeGate = gate;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float facade;\nattribute vec2 fuv;\nvarying float vFacade;\nvarying vec2 vFuv;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFacade = facade;\nvFuv = fuv;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vFacade;
varying vec2 vFuv;
uniform float uPaintFacade;
uniform sampler2D tWall;
uniform sampler2D tRoof;
uniform vec3 uMeanWall;
uniform vec3 uMeanRoof;${gate ? '\nuniform float uFacadeGate;' : ''}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
if ( uPaintFacade > 0.5${gate ? ' && uFacadeGate > 0.5' : ''} ) {
  vec2 fdx = dFdx( vFuv );
  vec2 fdy = dFdy( vFuv );
  if ( vFacade > 0.5 ) {
    vec3 ft = vFacade < 1.5 ? textureGrad( tWall, vFuv, fdx, fdy ).rgb / uMeanWall : textureGrad( tRoof, vFuv, fdx, fdy ).rgb / uMeanRoof;
    diffuseColor.rgb *= mix( vec3( 1.0 ), clamp( ft, 0.0, 2.0 ), ${strength.toFixed(3)} );
  }
}`,
      );
  };
  mat.customProgramCacheKey = () => `${prevKey}-facade${gate ? 'g' : ''}`;
}
