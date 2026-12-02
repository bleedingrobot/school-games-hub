/**
 * Draws an Iron Thunder race with three.js (docs/IRON-PLAN.md, sections 5 and 9.3): the track from its simple shape
 * (tarmac, kerbs, gravel, walls, the jump ramp and pit, boost pads, nitro cans, obstacles), the track's own scenery and
 * painted sky (looks.ts, scenery.ts), its timed hazards (hazardFx.ts), rain on wet tracks and dust storms in the canyon,
 * the 9 code-built cars, and a pool of 200 particles reused for flames, sparks, tyre smoke and dust.
 * Loaded only when the game opens. It never changes the race: it reads the world and draws `alpha` of the way between
 * the last two steps.
 *
 * Quality: "pretty" has bloom, every particle and full resolution; "smooth" has no bloom, half the particles and 0.75
 * resolution. On "auto" it starts pretty and drops to smooth after 3 s under 45 frames a second.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { carById } from '../../../shared/iron/config';
import type { Twist } from '../../../shared/iron/cups';
import { flameOf, type RaceEvent, type World } from '../../../shared/iron/physics';
import { VERGE, type Track } from '../../../shared/iron/track';
import { seeded } from '../../../shared/seededRandom';
import { createArenaFx } from './arenaFx';
import type { CarLook } from '../../../shared/iron/garage';
import { buildCar, type CarModel } from './cars';
import { createHazardFx } from './hazardFx';
import type { LoadedLook } from './looks';
import { buildScenery, trackMiddle } from './scenery';
import { createWeaponFx, type FxKit } from './weaponFx';

export type Quality = 'auto' | 'pretty' | 'smooth';

/** Where every car was before the last step (for drawing between steps). */
export interface Snapshot {
  x: Float64Array;
  y: Float64Array;
  z: Float64Array;
  h: Float64Array;
}
export function snapshot(w: World, into?: Snapshot): Snapshot {
  const n = w.cars.length;
  const s = into ?? { x: new Float64Array(n), y: new Float64Array(n), z: new Float64Array(n), h: new Float64Array(n) };
  w.cars.forEach((c, k) => {
    s.x[k] = c.x;
    s.y[k] = c.y;
    s.z[k] = c.z;
    s.h[k] = c.heading;
  });
  return s;
}

export interface RaceView {
  /** Draws the race `alpha` of the way from `prev` to the world now; `seconds` since the last draw. */
  draw(w: World, prev: Snapshot, alpha: number, seconds: number, steer: number): void;
  /** Sparks, flames and shakes for what just happened. */
  events(events: readonly RaceEvent[], w: World): void;
  /** Showroom: the camera circles car `k` (the menu), or follows it (the race). */
  follow(k: number, showroom: boolean): void;
  /** Time Trial: the see-through ghost of your best lap, in car `carId`'s shape, at a place (null = hidden). */
  ghost(carId: string, at: GhostAt | null): void;
  setQuality(q: Quality): void;
  /** What auto quality has settled on. */
  readonly running: 'pretty' | 'smooth';
  resize(): void;
  dispose(): void;
}

/** Where the Time Trial ghost is drawn. */
export interface GhostAt {
  x: number;
  y: number;
  z: number;
  h: number;
}

const PARTICLES = 200;
/** Flame colours by flameOf(): blue, orange, purple nitro, white-hot. */
const FLAMES = ['#000000', '#3ba7ff', '#ff7a1a', '#c04bff', '#fff3c4'].map((c) => new THREE.Color(c));

// ---- Little canvas textures (nothing to download) ----

function canvasTexture(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void, repeat = true): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d') as CanvasRenderingContext2D);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

function speckle(g: CanvasRenderingContext2D, w: number, h: number, base: string, dots: string[], n: number, rand: () => number) {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    g.fillStyle = dots[i % dots.length];
    g.globalAlpha = 0.25 + rand() * 0.4;
    const s = 1 + rand() * 3;
    g.fillRect(rand() * w, rand() * h, s, s);
  }
  g.globalAlpha = 1;
}

function textures(ground: string, dots: string[]) {
  const rand = seeded(42);
  const road = canvasTexture(256, 256, (g) => {
    speckle(g, 256, 256, '#3a3a40', ['#55555c', '#2a2a2e', '#6a6a70'], 2200, rand);
    // Tyre marks and the dashed centre line.
    g.fillStyle = 'rgba(0,0,0,0.25)';
    g.fillRect(70, 0, 10, 256);
    g.fillRect(176, 0, 10, 256);
    g.fillStyle = '#f2d14a';
    g.fillRect(124, 20, 8, 90);
    g.fillRect(124, 148, 8, 90);
    g.fillStyle = '#e8e8e8';
    g.fillRect(2, 0, 6, 256);
    g.fillRect(248, 0, 6, 256);
  });
  const gravel = canvasTexture(128, 128, (g) => speckle(g, 128, 128, '#8a6a48', ['#a7845c', '#6b5036', '#b99a70'], 1400, rand));
  const dirt = canvasTexture(256, 256, (g) => {
    speckle(g, 256, 256, ground, dots, 3000, rand);
  });
  const kerb = canvasTexture(64, 64, (g) => {
    g.fillStyle = '#e8e8e8';
    g.fillRect(0, 0, 64, 64);
    g.fillStyle = '#d6332b';
    g.fillRect(0, 0, 64, 32);
  });
  const wall = canvasTexture(128, 64, (g) => {
    g.fillStyle = '#b7b2a8';
    g.fillRect(0, 0, 128, 64);
    g.fillStyle = '#f0b400';
    for (let x = -64; x < 128; x += 32) {
      g.beginPath();
      g.moveTo(x, 64);
      g.lineTo(x + 16, 64);
      g.lineTo(x + 48, 40);
      g.lineTo(x + 32, 40);
      g.fill();
    }
    g.fillStyle = '#1d1d1d';
    g.fillRect(0, 36, 128, 4);
    g.fillStyle = 'rgba(0,0,0,0.18)';
    g.fillRect(0, 0, 128, 6);
  });
  const pad = canvasTexture(128, 128, (g) => {
    g.fillStyle = '#1b0f00';
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = '#ffb21e';
    g.lineWidth = 14;
    g.lineCap = 'round';
    for (const y of [24, 80]) {
      g.beginPath();
      g.moveTo(22, y + 34);
      g.lineTo(64, y);
      g.lineTo(106, y + 34);
      g.stroke();
    }
  });
  const start = canvasTexture(128, 32, (g) => {
    for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) {
      g.fillStyle = (x + y) % 2 ? '#111' : '#f5f5f5';
      g.fillRect(x * 8, y * 8, 8, 8);
    }
  });
  const container = canvasTexture(128, 64, (g) => {
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, 128, 64);
    g.fillStyle = 'rgba(0,0,0,0.22)';
    for (let x = 0; x < 128; x += 8) g.fillRect(x, 0, 3, 64);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.fillRect(0, 0, 128, 4);
    g.fillRect(0, 60, 128, 4);
  });
  const shadow = canvasTexture(64, 64, (g) => {
    const grad = g.createRadialGradient(32, 32, 4, 32, 32, 30);
    grad.addColorStop(0, 'rgba(0,0,0,0.6)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  }, false);
  return { road, gravel, dirt, kerb, wall, pad, start, container, shadow };
}

// ---- The track ----

/** A strip along the track between lateral offsets `a` and `b` (m right of centre), `lift` above the ground. */
function strip(T: Track, a: number, b: number, lift: number, vScale: number, skip: (i: number) => boolean): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const point = (i: number, d: number) => {
    const j = i % T.n;
    return [T.x[j] - T.dz[j] * d, T.h[j] + d * T.bank[j] + lift, T.z[j] + T.dx[j] * d];
  };
  for (let i = 0; i <= T.n; i++) {
    const j = i % T.n;
    const wa = a === Infinity ? T.w[j] : a === -Infinity ? -T.w[j] : a;
    const wb = b === Infinity ? T.w[j] : b === -Infinity ? -T.w[j] : b;
    pos.push(...point(i, wa), ...point(i, wb));
    const v = (i === T.n ? T.length : T.s[j]) / vScale;
    uv.push(0, v, 1, v);
    if (i < T.n && !skip(j)) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Walls: a vertical ribbon on each side at the wall line. */
function walls(T: Track): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (const side of [1, -1]) {
    const base = pos.length / 3;
    for (let i = 0; i <= T.n; i++) {
      const j = i % T.n;
      const d = side * (T.w[j] + VERGE + 0.2);
      const x = T.x[j] - T.dz[j] * d;
      const z = T.z[j] + T.dx[j] * d;
      const y = T.h[j] + d * T.bank[j];
      const bottom = T.pit[j] ? y - 4 : y - 0.3;
      pos.push(x, bottom, z, x, y + 1.1, z);
      const v = (i === T.n ? T.length : T.s[j]) / 4;
      uv.push(v, 0, v, 1);
      if (i < T.n && T.wall[j]) {
        const k = base + i * 2;
        if (side > 0) idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
        else idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function buildTrack(scene: THREE.Scene, T: Track, tex: ReturnType<typeof textures>, wet: boolean) {
  const noPit = (i: number) => T.pit[i] === 1;
  const mat = (map: THREE.Texture, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ map, roughness: 0.95, metalness: 0, ...extra });
  tex.road.repeat.set(1, 1);
  // A wet road shines.
  scene.add(new THREE.Mesh(strip(T, -Infinity, Infinity, 0.02, 12, noPit), mat(tex.road, wet ? { roughness: 0.32, metalness: 0.25 } : {})));
  // Gravel verges and kerbs each side.
  const vergeMat = mat(tex.gravel);
  const kerbMat = mat(tex.kerb);
  for (const side of [1, -1]) {
    scene.add(new THREE.Mesh(offsetStrip(T, side, 0, VERGE + 0.3, 0.01, 4, noPit), vergeMat));
    scene.add(new THREE.Mesh(offsetStrip(T, side, -0.1, 0.7, 0.04, 1.6, noPit), kerbMat));
  }
  const wallMat = mat(tex.wall, { side: THREE.DoubleSide, roughness: 0.8 });
  scene.add(new THREE.Mesh(walls(T), wallMat));

  // The jump: ramp sides and a dark pit.
  const pitMat = new THREE.MeshStandardMaterial({ color: '#120c0a', roughness: 1 });
  const rampMat = new THREE.MeshStandardMaterial({ color: '#8f2f1d', roughness: 0.7, metalness: 0.4, side: THREE.DoubleSide });
  for (let i = 0; i < T.n; i++) {
    const j = (i + 1) % T.n;
    if (T.pit[i]) {
      const w = T.w[i] + VERGE + 0.3;
      const m = new THREE.Mesh(new THREE.BoxGeometry(T.len[i] + 0.05, 0.2, w * 2), pitMat);
      m.position.set((T.x[i] + T.x[j]) / 2, T.h[i] - 6, (T.z[i] + T.z[j]) / 2);
      m.rotation.y = -Math.atan2(T.dz[i], T.dx[i]);
      scene.add(m);
    }
    if (T.ramp[i] && T.h[i] > 0.05) {
      for (const side of [1, -1]) {
        const d = side * (T.w[i] + 0.1);
        const h = T.h[i] + d * T.bank[i];
        const m = new THREE.Mesh(new THREE.BoxGeometry(T.len[i] + 0.05, h, 0.3), rampMat);
        m.position.set(T.x[i] - T.dz[i] * d + T.dx[i] * T.len[i] / 2, h / 2, T.z[i] + T.dx[i] * d + T.dz[i] * T.len[i] / 2);
        m.rotation.y = -Math.atan2(T.dz[i], T.dx[i]);
        scene.add(m);
      }
    }
  }

  // Start line and its gantry with the countdown lights.
  const startLine = new THREE.Mesh(new THREE.PlaneGeometry(2.2, T.w[0] * 2), new THREE.MeshStandardMaterial({ map: tex.start, roughness: 0.9 }));
  startLine.rotation.x = -Math.PI / 2;
  startLine.rotation.z = -Math.atan2(T.dz[0], T.dx[0]);
  startLine.position.set(T.x[0], T.h[0] + 0.04, T.z[0]);
  tex.start.repeat.set(1, T.w[0] / 2);
  scene.add(startLine);
  const gantry = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: '#2f3237', metalness: 0.7, roughness: 0.4 });
  const span = T.w[0] + VERGE + 0.6;
  for (const side of [1, -1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 7, 0.5), steel);
    post.position.set(0, 3.5, side * span);
    gantry.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.4, span * 2 + 0.5), steel);
  beam.position.set(0, 7, 0);
  gantry.add(beam);
  const lights: THREE.MeshBasicMaterial[] = [];
  for (let k = 0; k < 4; k++) {
    const m = new THREE.MeshBasicMaterial({ color: '#3a0d0d', toneMapped: false });
    lights.push(m);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), m);
    bulb.position.set(-0.45, 7, (k - 1.5) * 1.3);
    gantry.add(bulb);
  }
  gantry.position.set(T.x[0], T.h[0], T.z[0]);
  gantry.rotation.y = -Math.atan2(T.dz[0], T.dx[0]);
  scene.add(gantry);

  // Boost pads (their chevrons scroll).
  const padMat = new THREE.MeshBasicMaterial({ map: tex.pad, toneMapped: false, color: '#ffffff' });
  tex.pad.repeat.set(1, 1);
  for (const p of T.pads) {
    for (let i = p.from; i !== p.to; i = (i + 1) % T.n) {
      const g = offsetPatch(T, i, p.dMin, p.dMax, 0.06);
      scene.add(new THREE.Mesh(g, padMat));
    }
  }

  // Obstacles.
  const containerColours = ['#c0392b', '#1f6fb2', '#2e8b57', '#e67e22', '#7d3c98'];
  T.boxes.forEach((b, n) => {
    const colour = b.kind === 'container' ? containerColours[n % containerColours.length] : b.kind === 'crusher' ? '#555' : '#9c6b30';
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(b.halfLength * 2, b.height, b.halfWidth * 2),
      new THREE.MeshStandardMaterial({ color: colour, map: b.kind === 'container' ? tex.container : null, roughness: 0.6, metalness: 0.3 }),
    );
    m.position.set(b.x, groundAt(T, b.x, b.z) + b.height / 2, b.z);
    m.rotation.y = -Math.atan2(b.az, b.ax);
    scene.add(m);
    if (b.kind === 'container') {
      // A second, smaller box stacked on top, skewed: a container stack.
      const top = m.clone();
      top.scale.set(0.85, 0.9, 1);
      top.position.y += b.height * 0.95;
      top.rotation.y += 0.12;
      (top.material as THREE.MeshStandardMaterial) = new THREE.MeshStandardMaterial({ color: containerColours[(n + 2) % 5], map: tex.container, roughness: 0.6, metalness: 0.3 });
      scene.add(top);
    }
  });
  const tyre = new THREE.MeshStandardMaterial({ color: '#1e1e1e', roughness: 0.9 });
  const barrel = new THREE.MeshStandardMaterial({ color: '#d7261e', roughness: 0.5, metalness: 0.4 });
  const rock = new THREE.MeshStandardMaterial({ color: '#8a7060', roughness: 1, flatShading: true });
  for (const c of T.circles) {
    const y = groundAt(T, c.x, c.z);
    if (c.kind === 'tyres') {
      for (let k = 0; k < 4; k++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(c.r * 0.7, c.r * 0.3, 6, 12), tyre);
        t.rotation.x = Math.PI / 2;
        t.position.set(c.x, y + 0.3 + k * 0.5, c.z);
        scene.add(t);
      }
    } else if (c.kind === 'barrel') {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(c.r, c.r, 1.4, 12), barrel);
      m.position.set(c.x, y + 0.7, c.z);
      scene.add(m);
    } else {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(c.r * 1.1, 0), rock);
      m.position.set(c.x, y + c.r * 0.6, c.z);
      scene.add(m);
    }
  }
  return { lights, padTex: tex.pad };
}

/** A strip from `side × (w + a)` to `side × (w + b)` (relative to each sample's half width). */
function offsetStrip(T: Track, side: number, a: number, b: number, lift: number, vScale: number, skip: (i: number) => boolean) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= T.n; i++) {
    const j = i % T.n;
    for (const off of [a, b]) {
      const d = side * (T.w[j] + off);
      pos.push(T.x[j] - T.dz[j] * d, T.h[j] + d * T.bank[j] + lift, T.z[j] + T.dx[j] * d);
    }
    const v = (i === T.n ? T.length : T.s[j]) / vScale;
    uv.push(0, v, 1, v);
    if (i < T.n && !skip(j)) {
      const k = i * 2;
      if (side > 0) idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      else idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** One sample's piece of road between two lateral offsets (a boost pad). */
function offsetPatch(T: Track, i: number, d0: number, d1: number, lift: number) {
  const j = (i + 1) % T.n;
  const p = (k: number, d: number) => [T.x[k] - T.dz[k] * d, T.h[k] + d * T.bank[k] + lift, T.z[k] + T.dx[k] * d];
  const v0 = (T.s[i] / 4) % 1;
  const v1 = v0 + T.len[i] / 4;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...p(i, d0), ...p(i, d1), ...p(j, d0), ...p(j, d1)], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, v0, 1, v0, 0, v1, 1, v1], 2));
  g.setIndex([0, 1, 2, 1, 3, 2]);
  return g;
}

/** Ground height near a point (scenery only: the nearest sample). */
function groundAt(T: Track, x: number, z: number): number {
  let best = 0;
  let bd = Infinity;
  for (let i = 0; i < T.n; i += 2) {
    const d = (T.x[i] - x) ** 2 + (T.z[i] - z) ** 2;
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  return T.h[best];
}

/**
 * The sky: the track's painting wrapped round the world on a wide band (mirrored so it has no seam), its horizon on the
 * ground's edge, and above it a dome fading to the painting's top colour.
 */
function buildSky(scene: THREE.Scene, loaded: LoadedLook, cx: number, cz: number) {
  const R = 850;
  const top = new THREE.Color(loaded.top);
  const low = new THREE.Color(loaded.look.fog);
  const g = new THREE.SphereGeometry(900, 24, 12);
  const colours: number[] = [];
  const pos = g.attributes.position;
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 900;
    c.copy(low).lerp(top, Math.min(1, Math.max(0, (y + 0.05) / 0.5)));
    colours.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  const dome = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.position.set(cx, 0, cz);
  dome.renderOrder = -2;
  scene.add(dome);
  if (!loaded.sky) return;
  const tex = new THREE.Texture(loaded.sky);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.MirroredRepeatWrapping;
  tex.repeat.set(4, 1);
  tex.needsUpdate = true;
  // Four copies round the circle; the band is as tall as one copy is wide over the painting's shape.
  const H = (2 * Math.PI * R) / 4 / (loaded.sky.naturalWidth / loaded.sky.naturalHeight);
  const band = new THREE.Mesh(
    new THREE.CylinderGeometry(R, R, H, 64, 1, true),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }),
  );
  band.position.set(cx, H / 2 - (1 - loaded.look.horizon) * H, cz);
  band.renderOrder = -1;
  scene.add(band);
}

/**
 * Rain (wet tracks and the Harbour Cup's twist): streaks falling round the camera. Dust (Desert Canyon): a light haze
 * always, and on the Dust Cup's storm twist a storm rolls through every 45 s for 12 s, closing the fog right in (only
 * the picture: the race is the same).
 */
function makeWeather(scene: THREE.Scene, rain: boolean) {
  const DROPS = 500;
  const pos = new Float32Array(DROPS * 6);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#b8c8e8', transparent: true, opacity: 0.45, fog: false }));
  lines.frustumCulled = false;
  if (rain) scene.add(lines);
  for (let i = 0; i < DROPS; i++) {
    pos[i * 6] = (Math.random() - 0.5) * 70;
    pos[i * 6 + 1] = Math.random() * 30;
    pos[i * 6 + 2] = (Math.random() - 0.5) * 70;
  }
  return {
    update(cam: THREE.Vector3, seconds: number, wind: number) {
      if (!rain) return;
      for (let i = 0; i < DROPS; i++) {
        const o = i * 6;
        pos[o + 1] -= seconds * 38;
        pos[o] += seconds * wind;
        if (pos[o + 1] < -2) {
          pos[o + 1] += 30;
          pos[o] = (Math.random() - 0.5) * 70;
          pos[o + 2] = (Math.random() - 0.5) * 70;
        }
        pos[o + 3] = pos[o] + wind * 0.03;
        pos[o + 4] = pos[o + 1] + 1.1;
        pos[o + 5] = pos[o + 2];
      }
      lines.position.set(cam.x, cam.y - 8, cam.z);
      g.attributes.position.needsUpdate = true;
    },
  };
}

// ---- Particles ----

interface Particles {
  points: THREE.Points;
  spawn(x: number, y: number, z: number, vx: number, vy: number, vz: number, life: number, size: number, colour: THREE.Color, grow?: number): void;
  update(dt: number): void;
  /** Only this many are used (half on smooth). */
  limit: number;
}

function makeParticles(count: number, additive: boolean): Particles {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const alpha = new Float32Array(count);
  const size = new Float32Array(count);
  const vel = new Float32Array(count * 3);
  const life = new Float32Array(count);
  const maxLife = new Float32Array(count);
  const base = new Float32Array(count);
  const grow = new Float32Array(count);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));
  g.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexColors: true,
    uniforms: { scale: { value: 600 } },
    vertexShader: `
      attribute float alpha; attribute float size; varying float vA; varying vec3 vC; uniform float scale;
      void main() { vA = alpha; vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * scale / max(0.5, -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `
      varying float vA; varying vec3 vC;
      void main() { vec2 p = gl_PointCoord - 0.5; float d = dot(p, p); if (d > 0.25) discard;
        gl_FragColor = vec4(vC, vA * (1.0 - d * 4.0)); }`,
  });
  (mat as THREE.ShaderMaterial & { toneMapped: boolean }).toneMapped = false;
  const points = new THREE.Points(g, mat);
  points.frustumCulled = false;
  let next = 0;
  const p: Particles = {
    points,
    limit: count,
    spawn(x, y, z, vx, vy, vz, l, s, c, gr = 0) {
      const i = next;
      next = (next + 1) % p.limit;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      vel[i * 3] = vx;
      vel[i * 3 + 1] = vy;
      vel[i * 3 + 2] = vz;
      life[i] = l;
      maxLife[i] = l;
      base[i] = s;
      grow[i] = gr;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    },
    update(dt) {
      for (let i = 0; i < count; i++) {
        if (life[i] <= 0 || i >= p.limit) {
          alpha[i] = 0;
          continue;
        }
        life[i] -= dt;
        const t = Math.max(0, life[i] / maxLife[i]);
        pos[i * 3] += vel[i * 3] * dt;
        pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
        pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
        vel[i * 3 + 1] -= (additive ? 2 : -0.6) * dt;
        alpha[i] = additive ? t : t * 0.55;
        size[i] = base[i] * (1 + grow[i] * (1 - t));
      }
      g.attributes.position.needsUpdate = true;
      g.attributes.color.needsUpdate = true;
      g.attributes.alpha.needsUpdate = true;
      g.attributes.size.needsUpdate = true;
    },
  };
  return p;
}

// ---- The view ----

export interface ViewOptions {
  /** The track's look with its sky painting loaded (looks.ts). */
  look: LoadedLook;
  /** A cup's twist: 'storm' rolls dust storms through the canyon, 'rain' brings the rain. */
  twist?: Twist;
  /** Garage looks per car (garage.ts lookOf): your car's paint, decal, rims, flames. Live races: classmates' looks from the room (lookOfWorn); computer cars drive as they come. */
  looks?: readonly (CarLook | undefined)[];
}

export function createRaceView(canvas: HTMLCanvasElement, w: World, quality: Quality, opts: ViewOptions): RaceView {
  const L = opts.look.look;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = L.exposure;
  const scene = new THREE.Scene();
  const fog = new THREE.Fog(L.fog, L.fogNear, L.fogFar);
  scene.fog = fog;
  const fogCol = new THREE.Color(L.fog);
  const stormCol = new THREE.Color('#c08a5a');
  const camera = new THREE.PerspectiveCamera(70, 1, 0.3, 2000);
  scene.add(new THREE.HemisphereLight(L.hemi[0], L.hemi[1], L.hemi[2]));
  const sunLight = new THREE.DirectionalLight(L.sun[0], L.sun[1]);
  sunLight.position.set(-300, 120, -250);
  scene.add(sunLight);

  const T = w.track;
  const tex = textures(L.ground, L.dots);
  const { cx, cz, reach } = trackMiddle(T);
  buildSky(scene, opts.look, cx, cz);
  if (L.theme === 'docks') {
    // The quay: a concrete pad round the track, and the harbour's dark water out to the sky.
    const quay = new THREE.Mesh(new THREE.CircleGeometry(reach + 70, 48), new THREE.MeshStandardMaterial({ map: tex.dirt, roughness: 0.6 }));
    tex.dirt.repeat.set(40, 40);
    quay.rotation.x = -Math.PI / 2;
    quay.position.set(cx, -0.05, cz);
    scene.add(quay);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshStandardMaterial({ color: '#141a2a', roughness: 0.15, metalness: 0.6 }));
    water.rotation.x = -Math.PI / 2;
    water.position.set(cx, -1.2, cz);
    scene.add(water);
  } else {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshStandardMaterial({ map: tex.dirt, roughness: 1 }));
    tex.dirt.repeat.set(160, 160);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.05;
    scene.add(ground);
  }
  const wet = T.wet || !!w.wet;
  const { lights, padTex } = buildTrack(scene, T, tex, wet);
  buildScenery(scene, T, L.theme, tex.container, !!L.night);
  const hazards = createHazardFx(scene, T, offsetPatch, tex.pad);
  const weather = makeWeather(scene, wet);
  const dusty = T.dust;
  const storms = dusty && opts.twist === 'storm';

  // Nitro cans: purple canisters that spin and bob.
  const canMat = new THREE.MeshBasicMaterial({ color: '#b44bff', toneMapped: false });
  const canCap = new THREE.MeshStandardMaterial({ color: '#e6e6e6', metalness: 0.9, roughness: 0.3 });
  const cans = T.cans.map((c) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(c.big ? 0.55 : 0.38, c.big ? 0.55 : 0.38, c.big ? 1.3 : 0.9, 10), canMat);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.25, 8), canCap);
    cap.position.y = c.big ? 0.75 : 0.55;
    g.add(body, cap);
    g.position.set(c.x, c.y + 1.1, c.z);
    scene.add(g);
    return g;
  });

  // Crates and weapons.
  const weaponFx = createWeaponFx(scene, T, w.cars.length);
  const carPos = w.cars.map(() => new THREE.Vector3());
  // Flag Raid's gates, flags and team markers (arenaFx.ts).
  const arenaFx = createArenaFx(scene, w);
  // Salvage Hunt's gold bolts (salvage.ts): spinning hex nuts with a glow, gone once picked up.
  const boltMeshes = (w.salvage?.bolts ?? []).map((b) => {
    const g = new THREE.Group();
    const nut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.75, 0.45, 6),
      new THREE.MeshStandardMaterial({ color: '#ffcc33', emissive: '#a86b00', emissiveIntensity: 0.7, metalness: 0.9, roughness: 0.25 }),
    );
    nut.rotation.x = Math.PI / 2;
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 12), new THREE.MeshBasicMaterial({ color: '#3a2600' }));
    hole.rotation.x = Math.PI / 2;
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.5, 8, 8, 1, true),
      new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0.25, depthWrite: false, toneMapped: false }),
    );
    beam.position.y = 3;
    g.add(nut, hole, beam);
    g.position.set(b.x, b.y + 1.3, b.z);
    scene.add(g);
    return g;
  });

  // Cars.
  const shadowMat = new THREE.MeshBasicMaterial({ map: tex.shadow, transparent: true, depthWrite: false });
  const models: { m: CarModel; shadow: THREE.Mesh; spin: number }[] = w.cars.map((c, k) => {
    const m = buildCar(carById(c.carId), opts.looks?.[k]);
    scene.add(m.group);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.2), shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    scene.add(shadow);
    return { m, shadow, spin: 0 };
  });

  // Time Trial: the ghost of your best lap, see-through and blue-white.
  let ghostCar: { id: string; m: CarModel } | null = null;
  const ghostMats: THREE.Material[] = [];
  const makeGhost = (carId: string) => {
    if (ghostCar?.id === carId) return ghostCar.m;
    if (ghostCar) scene.remove(ghostCar.m.group);
    const m = buildCar(carById(carId));
    m.group.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const mat = new THREE.MeshBasicMaterial({ color: '#9fe3ff', transparent: true, opacity: 0.32, depthWrite: false, toneMapped: false });
      ghostMats.push(mat);
      o.material = mat;
    });
    scene.add(m.group);
    ghostCar = { id: carId, m };
    return m;
  };

  const headings = new Float64Array(w.cars.length);
  const glow = makeParticles(PARTICLES / 2, true);
  const smoke = makeParticles(PARTICLES / 2, false);
  scene.add(glow.points, smoke.points);

  // Post-processing for pretty quality.
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.6, 0.45, 0.85);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  let chosen: Quality = quality;
  let running: 'pretty' | 'smooth' = quality === 'smooth' ? 'smooth' : 'pretty';
  let slowFor = 0;
  let fpsAvg = 60;
  const applyQuality = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75) * (running === 'smooth' ? 0.75 : 1);
    renderer.setPixelRatio(ratio);
    glow.limit = running === 'smooth' ? PARTICLES / 4 : PARTICLES / 2;
    smoke.limit = glow.limit;
    resize();
  };
  function resize() {
    const r = canvas.parentElement?.getBoundingClientRect() ?? canvas.getBoundingClientRect();
    const wpx = Math.max(1, Math.floor(r.width));
    const hpx = Math.max(1, Math.floor(r.height));
    renderer.setSize(wpx, hpx, false);
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(wpx, hpx);
    camera.aspect = wpx / hpx;
    // Upright screens see more of the road ahead.
    camera.fov = wpx < hpx ? 82 : 68;
    camera.updateProjectionMatrix();
    const pr = renderer.getPixelRatio();
    for (const p of [glow, smoke]) ((p.points.material as THREE.ShaderMaterial).uniforms.scale.value = (hpx * pr) / 2);
  }
  applyQuality();

  let followK = 0;
  let showroom = true;
  let orbit = 0;
  const camPos = new THREE.Vector3();
  const camLook = new THREE.Vector3();
  let camReady = false;
  let shake = 0;
  let fovKick = 0;
  let clockT = 0;
  const tmp = new THREE.Vector3();
  const flameCol = new THREE.Color();
  // Garage flames swap the slide, big-slide and nitro colours (the white-hot launch stays).
  const flamesOf = w.cars.map((_, k) => {
    const f = opts.looks?.[k]?.flames;
    return f ? [FLAMES[0], ...f.map((c) => new THREE.Color(c)), FLAMES[4]] : FLAMES;
  });
  const sparkCol = new THREE.Color('#ffcf5a');
  const dustCol = new THREE.Color('#b99572');
  const smokeCol = new THREE.Color('#d8d2cc');
  const kit: FxKit = {
    burst(x, y, z, n, col, speed, life, size, isSmoke) {
      const sys = isSmoke ? smoke : glow;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.4 + Math.random() * 0.8);
        sys.spawn(x, y, z, Math.cos(a) * v, Math.random() * speed * 0.6, Math.sin(a) * v, life * (0.6 + Math.random() * 0.6), size, col, 1);
      }
    },
    trail(x, y, z, col, size, life, isSmoke) {
      (isSmoke ? smoke : glow).spawn(x, y, z, (Math.random() - 0.5) * 0.6, 0.3, (Math.random() - 0.5) * 0.6, life, size, col, isSmoke ? 1.5 : 0);
    },
    shake(a) {
      shake = Math.max(shake, a);
    },
    kick(a) {
      fovKick = Math.max(fovKick, a);
    },
  };

  const view: RaceView = {
    get running() {
      return running;
    },
    follow(k, room) {
      followK = k;
      showroom = room;
      camReady = false;
    },
    setQuality(q) {
      chosen = q;
      running = q === 'smooth' ? 'smooth' : 'pretty';
      slowFor = 0;
      applyQuality();
    },
    resize,
    ghost(carId, at) {
      if (!at) {
        if (ghostCar) ghostCar.m.group.visible = false;
        return;
      }
      const m = makeGhost(carId);
      m.group.visible = true;
      m.group.position.set(at.x, at.y, at.z);
      m.group.rotation.set(0, -at.h, 0);
    },
    events(events, world) {
      for (const e of events) {
        const c = e.car >= 0 ? world.cars[e.car] : null;
        const y = c ? c.y + 0.6 : 0.6;
        const mine = e.car === followK;
        const burst = (n: number, col: THREE.Color, speed: number, life: number, size: number, sys = glow) => {
          for (let i = 0; i < n; i++) {
            const a = Math.random() * Math.PI * 2;
            const v = speed * (0.4 + Math.random() * 0.8);
            sys.spawn(e.x, y, e.z, Math.cos(a) * v, Math.random() * speed * 0.6, Math.sin(a) * v, life * (0.6 + Math.random() * 0.6), size, col, 1);
          }
        };
        weaponFx.event(e, world, kit, mine);
        switch (e.kind) {
          case 'bump':
            burst(14, sparkCol, 8, 0.45, 0.35);
            if (mine || world.cars[followK] && Math.hypot(world.cars[followK].x - e.x, world.cars[followK].z - e.z) < 6) shake = Math.max(shake, Math.min(1, (e.power ?? 3) / 8));
            break;
          case 'crash':
            burst(24, sparkCol, 10, 0.6, 0.4);
            burst(10, smokeCol, 3, 1.2, 1.6, smoke);
            if (mine) shake = 1;
            break;
          case 'scrape':
            burst(8, sparkCol, 6, 0.35, 0.3);
            if (mine) shake = Math.max(shake, 0.25);
            break;
          case 'land':
            burst(10, dustCol, 4, 0.9, 1.6, smoke);
            if (mine) shake = Math.max(shake, Math.min(0.9, (e.power ?? 4) / 10));
            break;
          case 'launch-big':
          case 'launch-small':
          case 'boost-orange':
          case 'boost-blue':
          case 'pad':
          case 'slip-boost':
            if (mine) fovKick = Math.max(fovKick, e.kind === 'launch-big' || e.kind === 'boost-orange' ? 1 : 0.6);
            break;
          case 'can': {
            burst(16, new THREE.Color('#d48bff'), 5, 0.5, 0.45);
            break;
          }
          case 'tow':
            burst(12, smokeCol, 2, 1.2, 1.8, smoke);
            break;
          case 'towed':
            burst(20, new THREE.Color('#ffe066'), 4, 0.6, 0.4);
            break;
          case 'out':
            burst(30, new THREE.Color('#ff4d4d'), 8, 0.9, 0.5);
            burst(14, smokeCol, 3, 1.4, 2, smoke);
            if (mine) shake = 1;
            break;
          case 'finish':
            if (mine) for (let i = 0; i < 3; i++) burst(20, new THREE.Color(['#ff4d4d', '#ffd43b', '#4dabf7'][i]), 9, 1.2, 0.45);
            break;
        }
      }
    },
    draw(world, prev, alpha, seconds, steer) {
      clockT += seconds;
      // Auto quality: under 45 frames a second for 3 s → smooth.
      if (seconds > 0) fpsAvg = fpsAvg * 0.9 + (1 / seconds) * 0.1;
      if (chosen === 'auto' && running === 'pretty') {
        slowFor = fpsAvg < 45 ? slowFor + seconds : 0;
        if (slowFor > 3) {
          running = 'smooth';
          applyQuality();
        }
      }

      // Countdown lights: red one by one, then all green at GO.
      const st = world.step;
      const lit = Math.floor(st / 30);
      lights.forEach((m, k) => m.color.set(st >= 90 ? (st < 150 ? '#39ff6a' : '#3a0d0d') : k < lit + 1 && st > 0 ? '#ff2020' : '#3a0d0d'));
      padTex.offset.y = -clockT * 1.8;
      cans.forEach((g, n) => {
        g.visible = world.cans[n] <= st;
        g.rotation.y = clockT * 2 + n;
        g.position.y = T.cans[n].y + 1.1 + Math.sin(clockT * 3 + n) * 0.2;
      });

      world.cars.forEach((c, k) => {
        const { m, shadow } = models[k];
        const x = prev.x[k] + (c.x - prev.x[k]) * alpha;
        const y = prev.y[k] + (c.y - prev.y[k]) * alpha;
        const z = prev.z[k] + (c.z - prev.z[k]) * alpha;
        let dh = c.heading - prev.h[k];
        if (dh > Math.PI) dh -= Math.PI * 2;
        else if (dh < -Math.PI) dh += Math.PI * 2;
        const h = prev.h[k] + dh * alpha;
        const towing = c.tow > 0;
        // The tow crane lifts the car up and away; a car out of the Eliminator rises and goes.
        const outFor = c.out ? world.step - c.finished : -1;
        const lift = towing ? (1 - c.tow / 36) * 6 : outFor >= 0 ? Math.min(1, outFor / 40) * 9 : 0;
        m.group.visible = !(towing && c.tow < 6) && !(outFor > 45);
        shadow.visible = outFor < 0;
        // A slide swings the tail out.
        const drift = c.slide * (0.32 + Math.min(0.18, c.slideSteps / 300));
        m.group.position.set(x, y + lift, z);
        m.group.rotation.set(0, -(h + drift), 0);
        // Pitch from climbing or falling, roll from leaning and banking.
        const pitch = c.grounded ? Math.atan2(c.vy, Math.max(4, Math.abs(c.speed))) : Math.max(-0.35, Math.min(0.35, c.vy * 0.03));
        const bank = T.bank[c.seg] ?? 0;
        m.body.position.y = c.bounce;
        const flat = weaponFx.squash(k);
        m.body.scale.set(1 + (1 - flat) * 0.3, flat, 1 + (1 - flat) * 0.2);
        carPos[k].set(x, y + lift, z);
        m.body.rotation.set(-c.roll + bank * 0.8, 0, pitch);
        models[k].spin += (c.speed * seconds) / m.wheelR;
        const steerAngle = k === followK ? steer * 0.45 : 0;
        for (const wh of m.wheels) wh.rotation.z = -models[k].spin;
        for (const wh of m.front) wh.rotation.y = c.slide ? -c.slide * 0.3 : -steerAngle;
        shadow.position.set(x, (c.grounded ? y : T.pit[c.seg] ? T.h[c.seg] - 6 : T.h[c.seg] + c.d * T.bank[c.seg]) + 0.06, z);
        headings[k] = h;
        shadow.rotation.z = -h;
        if (towing) shadow.visible = false;

        // Exhaust flames by boost level; tyre smoke while sliding; dust on the rough.
        const level = flameOf(c);
        const fx = Math.cos(h);
        const fz = Math.sin(h);
        if (level > 0 && Math.random() < (running === 'smooth' ? 0.5 : 0.9)) {
          flameCol.copy(flamesOf[k][level]);
          for (const e of m.exhausts) {
            tmp.copy(e).applyEuler(m.group.rotation).add(m.group.position);
            glow.spawn(tmp.x, tmp.y, tmp.z, -fx * 6 + (Math.random() - 0.5), 0.5 + Math.random(), -fz * 6 + (Math.random() - 0.5), 0.18 + Math.random() * 0.12, level >= 3 ? 0.7 : 0.55, flameCol);
          }
        }
        if (c.slide !== 0 && c.grounded && Math.random() < 0.6) {
          const back = -1.3;
          smoke.spawn(x + fx * back + (Math.random() - 0.5), y + 0.3, z + fz * back + (Math.random() - 0.5), -fx * 2, 1, -fz * 2, 0.9, 1.1, smokeCol, 2);
          // Slide sparks: blue then orange as the slide charges.
          if (c.slideSteps >= 30) {
            flameCol.copy(flamesOf[k][c.slideSteps >= 90 ? 2 : 1]);
            const rx = -fz * c.slide * 0.9;
            const rz = fx * c.slide * 0.9;
            glow.spawn(x + fx * back - rx, y + 0.2, z + fz * back - rz, (Math.random() - 0.5) * 4, 2 + Math.random() * 2, (Math.random() - 0.5) * 4, 0.3, 0.3, flameCol);
          }
        }
        const rough = c.grounded && Math.abs(c.d) > T.w[c.seg] && Math.abs(c.speed) > 6;
        if (rough && Math.random() < 0.5) smoke.spawn(x - fx * 1.5, y + 0.3, z - fz * 1.5, -fx * 2, 1.2, -fz * 2, 0.8, 1.3, dustCol, 1.5);
      });
      weaponFx.draw(world, clockT, seconds, (k) => carPos[k], kit, followK);
      arenaFx?.draw(world, (k) => carPos[k], clockT, followK);
      world.salvage?.bolts.forEach((b, n) => {
        const g = boltMeshes[n];
        if (!g) return;
        g.visible = b.got < 0;
        g.rotation.y = clockT * 2 + n;
        g.position.y = b.y + 1.3 + Math.sin(clockT * 3 + n) * 0.2;
      });
      hazards.draw(world, clockT, kit, followK);
      // Dust: a haze always in the canyon; on the storm twist, storms roll through (45 s apart, 12 s long).
      if (dusty) {
        const t = Math.max(0, (world.step - 90) / 30);
        const inStorm = storms ? t % 45 : 99;
        const s = inStorm > 30 && inStorm < 42 ? Math.min(1, (inStorm - 30) / 2, (42 - inStorm) / 2) : 0;
        fog.far = L.fogFar - (L.fogFar - 70) * s;
        fog.near = L.fogNear - (L.fogNear - 8) * s;
        fog.color.copy(fogCol).lerp(stormCol, s);
        const me = world.cars[followK];
        if (me && Math.random() < 0.25 + s * 0.75) {
          const n = s > 0 ? 3 : 1;
          for (let q = 0; q < n; q++) {
            smoke.spawn(me.x + (Math.random() - 0.5) * 40, me.y + Math.random() * 4, me.z + (Math.random() - 0.5) * 40, 6 + s * 10, 0.2, 2, 1.6, 3 + s * 3, dustCol, 1);
          }
        }
      }
      glow.update(seconds);
      smoke.update(seconds);

      // Camera.
      const me = world.cars[followK];
      if (me) {
        const k = followK;
        const x = prev.x[k] + (me.x - prev.x[k]) * alpha;
        const y = prev.y[k] + (me.y - prev.y[k]) * alpha;
        const z = prev.z[k] + (me.z - prev.z[k]) * alpha;
        const h = headings[k];
        if (showroom) {
          orbit += seconds * 0.35;
          // Upright screens: look below the car so it sits in the gap above the car buttons.
          const upright = camera.aspect < 1;
          camPos.set(x + Math.cos(orbit) * (upright ? 11 : 9), y + 3.2, z + Math.sin(orbit) * (upright ? 11 : 9));
          camLook.set(x, y + (upright ? -2.2 : 1.1), z);
          camera.position.copy(camPos);
        } else {
          const back = 7.5 + Math.min(2, Math.abs(me.speed) * 0.04);
          const want = tmp.set(x - Math.cos(h) * back, y + 3.1, z - Math.sin(h) * back);
          if (!camReady) {
            camPos.copy(want);
            camLook.set(x, y + 1, z);
            camReady = true;
          }
          const ease = 1 - Math.exp(-seconds * 7);
          camPos.lerp(want, ease);
          // Never under the ground (after a jump).
          camPos.y = Math.max(camPos.y, y + 1.2);
          camLook.lerp(new THREE.Vector3(x + Math.cos(h) * 6, y + 1.2, z + Math.sin(h) * 6), 1 - Math.exp(-seconds * 12));
          camera.position.copy(camPos);
          weather.update(camPos, seconds, 4);
          if (shake > 0) {
            camera.position.x += (Math.random() - 0.5) * shake * 0.6;
            camera.position.y += (Math.random() - 0.5) * shake * 0.6;
            shake = Math.max(0, shake - seconds * 2.5);
          }
        }
        camera.lookAt(camLook);
        const boostFov = showroom ? 0 : Math.min(14, (me.speed - 20) * 0.6) * (me.speed > 20 ? 1 : 0) + fovKick * 10;
        fovKick = Math.max(0, fovKick - seconds * 1.2);
        const baseFov = camera.aspect < 1 ? 82 : 68;
        const fov = baseFov + boostFov;
        if (Math.abs(camera.fov - fov) > 0.05) {
          camera.fov += (fov - camera.fov) * Math.min(1, seconds * 6);
          camera.updateProjectionMatrix();
        }
      }
      if (running === 'pretty') composer.render(seconds);
      else renderer.render(scene, camera);
    },
    dispose() {
      for (const m of ghostMats) m.dispose();
      renderer.dispose();
      composer.dispose();
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
          o.geometry.dispose();
        }
      });
    },
  };
  return view;
}

