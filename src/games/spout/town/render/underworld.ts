import * as THREE from 'three';
import type { MapId } from '../config/balance';
import { OBJECT_TYPES } from '../config/objects';
import type { MapData } from '../core/mapgen/builder';
import { PLOT, DORMANT, type World } from '../core/world';
import type { Particles } from './particles';

/**
 * "Underworld" look (Spout Town only, on every map: James liked it on Sunny Suburb, 20 Dec 2026): before the spout passes, the land is black, smoky and
 * misty. Wherever the spout travels, and round every prop it builds, the land comes to life in full
 * colour, and never goes dark again. Add a map id here to try the look on it; empty the set to remove it.
 */
export const UNDERWORLD_MAPS: ReadonlySet<MapId> = new Set<MapId>([
  'suburb', 'farm', 'downtown', 'harbor', 'airport', 'spaceport', 'moon',
]);

/** The mask: one byte per cell over the map's square (0 = dark, 255 = alive). */
const RES = 256;
/** Share of the land alive at which the sky and fog are fully back to normal. */
const FULL_AT = 0.6;

const DARK_SKY = new THREE.Color(0x030208);
const DARK_FOG = new THREE.Color(0x05030c);
const SMOKE_COUNT = 14;

/** Shared with the ground shader (one mask at a time). */
export const lifeUniforms = {
  tLife: { value: null as THREE.Texture | null },
  /** x, z of the mask's corner and 1 / size of the square. */
  uLifeBox: { value: new THREE.Vector3(0, 0, 1) },
  uUwTime: { value: 0 },
};

/** Patches a ground material so it is dark and smoky where the mask is 0 and normal where it is 1. */
export function patchUnderworld(mat: THREE.Material): void {
  const prev = mat.onBeforeCompile;
  const prevKey = mat.customProgramCacheKey();
  mat.onBeforeCompile = (shader, renderer) => {
    prev.call(mat, shader, renderer);
    shader.uniforms.tLife = lifeUniforms.tLife;
    shader.uniforms.uLifeBox = lifeUniforms.uLifeBox;
    shader.uniforms.uUwTime = lifeUniforms.uUwTime;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform sampler2D tLife;
uniform vec3 uLifeBox;
uniform float uUwTime;
float uwHash( vec2 p ) { return fract( sin( dot( p, vec2( 41.3, 289.1 ) ) ) * 43758.5453 ); }
float uwNoise( vec2 p ) {
  vec2 i = floor( p ); vec2 f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( uwHash( i ), uwHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( uwHash( i + vec2( 0.0, 1.0 ) ), uwHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y );
}`,
      )
      .replace(
        '#include <opaque_fragment>',
        `{
  vec2 uwP = vHHWorld.xz;
  float uwLife = texture2D( tLife, ( uwP - uLifeBox.xy ) * uLifeBox.z ).r;
  // Smoky, curling edge: the noise only bites in the soft middle of the blob.
  float uwN = uwNoise( uwP * 0.45 + vec2( uUwTime * 0.12, -uUwTime * 0.07 ) ) * 0.65 + uwNoise( uwP * 1.3 - uUwTime * 0.2 ) * 0.35;
  float uwL = smoothstep( 0.3, 0.7, uwLife + ( uwN - 0.5 ) * 0.7 * 4.0 * uwLife * ( 1.0 - uwLife ) );
  float uwLum = dot( outgoingLight, vec3( 0.299, 0.587, 0.114 ) );
  // Underworld: near black with a cold violet cast, faint embers of purple and teal drifting in the dark.
  float uwHaze = uwNoise( uwP * 0.16 + vec2( uUwTime * 0.05, uUwTime * 0.03 ) );
  vec3 uwDark = vec3( uwLum * 0.13 ) * vec3( 0.75, 0.7, 1.0 ) + vec3( 0.006, 0.004, 0.016 ) + vec3( 0.07, 0.02, 0.1 ) * pow( uwHaze, 4.0 ) + vec3( 0.0, 0.05, 0.065 ) * pow( uwNoise( uwP * 0.3 - uUwTime * 0.04 ), 5.0 );
  // A bright rim where the colour is spreading.
  float uwRim = smoothstep( 0.0, 0.35, uwL ) * ( 1.0 - smoothstep( 0.35, 0.9, uwL ) );
  outgoingLight = mix( uwDark, outgoingLight, uwL ) + vec3( 0.25, 0.75, 1.0 ) * uwRim * 0.28;
}
#include <opaque_fragment>`,
      );
  };
  mat.customProgramCacheKey = () => `${prevKey}-underworld`;
}

const smokeTexture = (): THREE.CanvasTexture => {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,0.9)');
  grad.addColorStop(0.45, 'rgba(255,255,255,0.35)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
};

interface Grower {
  x: number;
  z: number;
  r: number;
  k: number;
}

/**
 * The life mask, the dark mood (sky, fog, lights) and the smoke. One per renderer; `reset` for a
 * new world. Nothing here changes for maps outside UNDERWORLD_MAPS (`active` stays false).
 */
export class Underworld {
  readonly group = new THREE.Group();
  active = false;
  private mask = new Uint8Array(RES * RES);
  private tex = new THREE.DataTexture(this.mask, RES, RES, THREE.RedFormat, THREE.UnsignedByteType);
  private alive = 0;
  private dirty = false;
  private half = 115;
  private cell = 1;
  /** Share of the land alive, smoothed (0..1 of FULL_AT). */
  private reveal = 0;
  private done = new Uint8Array(0);
  private growers: Grower[] = [];
  private lastX = NaN;
  private lastZ = NaN;
  private lastR = 0;
  private smoke: THREE.Sprite[] = [];
  private smokeSeed: { x: number; z: number; s: number; sp: number; ph: number }[] = [];
  private smokeTex: THREE.CanvasTexture | null = null;
  private emberT = 0;
  private time = 0;

  constructor() {
    this.tex.magFilter = THREE.LinearFilter;
    this.tex.minFilter = THREE.LinearFilter;
    this.tex.wrapS = this.tex.wrapT = THREE.ClampToEdgeWrapping;
    this.tex.generateMipmaps = false;
    this.tex.unpackAlignment = 1;
    this.group.visible = false;
  }

  /** New world: everything dark again (or the effect off for maps outside the set). */
  reset(map: MapData, w: World): void {
    this.active = UNDERWORLD_MAPS.has(map.id);
    this.group.visible = this.active;
    lifeUniforms.tLife.value = this.tex;
    this.mask.fill(0);
    this.alive = 0;
    this.reveal = 0;
    this.growers = [];
    this.lastX = NaN;
    this.done = new Uint8Array(w.objects.length);
    this.half = map.half;
    this.cell = map.size / RES;
    lifeUniforms.uLifeBox.value.set(-map.half, -map.half, 1 / map.size);
    this.tex.needsUpdate = true;
    if (!this.active) return;
    if (this.smoke.length === 0) {
      this.smokeTex = smokeTexture();
      for (let i = 0; i < SMOKE_COUNT; i++) {
        const mat = new THREE.SpriteMaterial({ map: this.smokeTex, color: 0x2e2650, transparent: true, opacity: 0, depthWrite: false, fog: false });
        const s = new THREE.Sprite(mat);
        s.renderOrder = 3;
        this.smoke.push(s);
        this.group.add(s);
        this.smokeSeed.push({ x: Math.random(), z: Math.random(), s: 0.7 + Math.random() * 0.8, sp: (0.4 + Math.random()) * 0.35, ph: Math.random() * 6.28 });
      }
    }
  }

  /** Alive at a world point (0..1), from the mask. */
  lifeAt(x: number, z: number): number {
    const i = Math.floor((x + this.half) / this.cell);
    const j = Math.floor((z + this.half) / this.cell);
    if (i < 0 || j < 0 || i >= RES || j >= RES) return 1;
    return this.mask[j * RES + i] / 255;
  }

  /** Soft blob of life: solid to 70% of the radius, fading out to the edge. Life never goes down. */
  private stamp(x: number, z: number, r: number): void {
    const c = this.cell;
    const i0 = Math.max(0, Math.floor((x - r + this.half) / c));
    const i1 = Math.min(RES - 1, Math.ceil((x + r + this.half) / c));
    const j0 = Math.max(0, Math.floor((z - r + this.half) / c));
    const j1 = Math.min(RES - 1, Math.ceil((z + r + this.half) / c));
    const inv = 1 / r;
    for (let j = j0; j <= j1; j++) {
      const dz = (j + 0.5) * c - this.half - z;
      for (let i = i0; i <= i1; i++) {
        const dx = (i + 0.5) * c - this.half - x;
        const d = Math.sqrt(dx * dx + dz * dz) * inv;
        if (d >= 1) continue;
        const t = d <= 0.7 ? 1 : 1 - (d - 0.7) / 0.3;
        const v = Math.round(255 * t * t * (3 - 2 * t));
        const k = j * RES + i;
        const old = this.mask[k];
        if (v > old) {
          if (old < 128 && v >= 128) this.alive++;
          this.mask[k] = v;
          this.dirty = true;
        }
      }
    }
  }

  /** Each frame: paint life round the spout and the new buildings, then set the mood. */
  update(dt: number, world: World, camX: number, camZ: number, camDist: number, rig: { scene: THREE.Scene; hemi: THREE.HemisphereLight; sun: THREE.DirectionalLight; particles: Particles; low: boolean }): void {
    if (!this.active) return;
    this.time += dt;
    lifeUniforms.uUwTime.value = this.time;
    const h = world.main;
    // The spout: a blob a bit bigger than the ring, walked along the path since last frame.
    const r = h.r * 1.7 + 3;
    if (Number.isNaN(this.lastX)) {
      this.lastX = h.x;
      this.lastZ = h.z;
    }
    const dist = Math.hypot(h.x - this.lastX, h.z - this.lastZ);
    if (dist > 0.12 || Math.abs(r - this.lastR) > 0.05) {
      const steps = Math.max(1, Math.ceil(dist / (r * 0.4)));
      for (let s = 1; s <= steps; s++) this.stamp(this.lastX + ((h.x - this.lastX) * s) / steps, this.lastZ + ((h.z - this.lastZ) * s) / steps, r);
      this.lastX = h.x;
      this.lastZ = h.z;
      this.lastR = r;
    }
    // Buildings: life grows round them over a moment, and a little burst of colour goes up.
    if (this.done.length !== world.objects.length) this.done = new Uint8Array(world.objects.length);
    for (const o of world.objects) {
      if (o.state === PLOT || o.state === DORMANT || this.done[o.id]) continue;
      this.done[o.id] = 1;
      const def = OBJECT_TYPES[o.t];
      this.growers.push({ x: o.x, z: o.z, r: Math.max(def.w, def.d) * o.s * 0.5 + 3.5, k: 0 });
      if (!rig.low) {
        const n = Math.min(14, 6 + Math.round(o.f));
        for (let k = 0; k < n; k++) {
          const a = Math.random() * Math.PI * 2;
          const rr = Math.random() * o.f * 0.5;
          const col = ['#ffe27a', '#7ff6ff', '#ff9bd6', '#9bff9b'][k & 3];
          rig.particles.emit(o.x + Math.cos(a) * rr, 0.2, o.z + Math.sin(a) * rr, Math.cos(a) * 2, 2 + Math.random() * 3, Math.sin(a) * 2, col, 0.35 + o.f * 0.1, 0.7 + Math.random() * 0.5, -4);
        }
      }
    }
    for (let i = this.growers.length - 1; i >= 0; i--) {
      const g = this.growers[i];
      g.k = Math.min(1, g.k + dt / 1.4);
      this.stamp(g.x, g.z, g.r * (1 - (1 - g.k) * (1 - g.k)));
      if (g.k >= 1) this.growers.splice(i, 1);
    }
    if (this.dirty) {
      this.dirty = false;
      this.tex.needsUpdate = true;
    }

    // Mood: sky, fog and lights come back as more of the land comes alive.
    const want = Math.min(1, this.alive / (RES * RES) / FULL_AT);
    this.reveal += (want - this.reveal) * (1 - Math.exp(-2 * dt));
    const m = this.reveal;
    const bg = rig.scene.background as THREE.Color | null;
    const fog = rig.scene.fog as THREE.Fog | null;
    const th = this.theme;
    if (bg && th) bg.copy(DARK_SKY).lerp(th.sky, m);
    if (fog && th) fog.color.copy(DARK_FOG).lerp(th.fog, m);
    const dim = 0.62 + 0.38 * m;
    rig.hemi.intensity = th ? th.hemi * dim : rig.hemi.intensity;
    rig.sun.intensity = th ? th.sun * dim : rig.sun.intensity;

    if (rig.low) {
      for (const s of this.smoke) s.visible = false;
      return;
    }
    // Smoke: big soft puffs drifting low over the ground near the view; they thin out over live land.
    const span = camDist * 1.5;
    for (let i = 0; i < this.smoke.length; i++) {
      const sd = this.smokeSeed[i];
      const t = this.time * sd.sp + sd.ph;
      const x = camX + (((sd.x * 2 + t * 0.05 + 4) % 2) - 1) * span + Math.sin(t) * camDist * 0.15;
      const z = camZ + (((sd.z * 2 - t * 0.035 + 4) % 2) - 1) * span + Math.cos(t * 0.8) * camDist * 0.15;
      const sp = this.smoke[i];
      sp.position.set(x, 0.6 + 0.5 * Math.sin(t * 1.3), z);
      const size = camDist * 0.9 * sd.s;
      sp.scale.set(size, size * 0.55, 1);
      const edge = Math.abs(((sd.x * 2 + t * 0.05 + 4) % 2) - 1); // fade at the wrap line
      const mat = sp.material as THREE.SpriteMaterial;
      const target = 0.15 * (1 - this.lifeAt(x, z)) * (1 - edge * edge * edge);
      mat.opacity += (target - mat.opacity) * Math.min(1, dt * 3);
      sp.visible = mat.opacity > 0.01;
    }
    // Embers drifting up out of the dark.
    this.emberT += dt;
    if (this.emberT > 0.09) {
      this.emberT = 0;
      const x = camX + (Math.random() - 0.5) * camDist * 1.8;
      const z = camZ + (Math.random() - 0.5) * camDist * 1.4;
      if (this.lifeAt(x, z) < 0.3) rig.particles.emit(x, 0.2, z, (Math.random() - 0.5) * 0.6, 0.8 + Math.random() * 1.2, (Math.random() - 0.5) * 0.6, Math.random() < 0.6 ? '#b06bff' : '#4fe0ff', 0.14 + Math.random() * 0.12, 1.6 + Math.random() * 1.2, 0);
    }
  }

  /** The map's normal colours (the mood blends towards them). Set by the renderer. */
  theme: { sky: THREE.Color; fog: THREE.Color; hemi: number; sun: number } | null = null;

  dispose(): void {
    this.tex.dispose();
    this.smokeTex?.dispose();
    for (const s of this.smoke) s.material.dispose();
  }
}
