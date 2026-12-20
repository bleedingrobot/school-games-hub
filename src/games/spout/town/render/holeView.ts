import * as THREE from 'three';
import type { SkinDef } from '../config/balance';

/** Pulse decay rate (1/s): -ln(0.92) * 60. */
const PULSE_DECAY = 5;

const SWIRL_MODE: Record<SkinDef['swirl'], number> = { none: 0, spiral: 1, rings: 2, stars: 3, galaxy: 4 };

/**
 * Spout Town's spout: Snack Hole's hole turned round. No pit any more (the ground is not cut
 * open): a shallow pool of glowing water inside the ring, a bright rim, a soft outer glow and a
 * low see-through column of spray rising from the rim. The skin's swirl pattern plays on the
 * water; the upward droplets are particles (GameRenderer.render calls Particles.spray).
 */

const poolFrag = /* glsl */ `
uniform vec3 uRim;
uniform vec3 uSwirl;
uniform float uTime;
uniform float uMode;
uniform float uPulse;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  float a = atan(p.y, p.x);
  // Ripples running outward from the middle, like water pushed up from below.
  float ripple = 0.5 + 0.5 * sin(r * 18.0 - uTime * 5.0);
  float v = 0.0;
  if (uMode > 3.5) {
    float arms = sin(a * 2.0 + log(r + 0.05) * 6.0 - uTime * 1.5);
    v = smoothstep(0.2, 1.0, arms) * (1.0 - r);
    vec2 g = floor((p + 1.0) * 24.0);
    v += step(0.985, hash(g + floor(uTime * 0.5))) * 0.8;
  } else if (uMode > 2.5) {
    vec2 g = floor((p + 1.0) * 14.0 + vec2(uTime * 0.6, 0.0));
    v = step(0.93, hash(g)) * (1.0 - r * 0.7);
  } else if (uMode > 1.5) {
    v = smoothstep(0.55, 1.0, sin(r * 22.0 - uTime * 4.0)) * (1.0 - r);
  } else if (uMode > 0.5) {
    v = smoothstep(0.35, 1.0, sin(a * 3.0 + r * 12.0 + uTime * 3.5)) * (1.0 - r);
  }
  vec3 col = mix(uSwirl, uRim, 0.35 + 0.35 * ripple * r) + vec3(0.25) * (1.0 - r) * (0.6 + 0.4 * ripple);
  col += uRim * v * 0.6 + vec3(1.0) * v * 0.25;
  float alpha = (0.45 + 0.25 * r + 0.15 * ripple) * (0.85 + 0.15 * uPulse);
  gl_FragColor = vec4(col, alpha);
}
`;

const columnVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const columnFrag = /* glsl */ `
uniform vec3 uGlow;
uniform float uTime;
uniform float uPulse;
varying vec2 vUv;
void main() {
  // vUv.x runs round the column, vUv.y from the rim (0) to the top (1).
  float streak = 0.5 + 0.5 * sin(vUv.x * 6.2832 * 14.0 + sin(vUv.x * 40.0) * 1.5);
  float flow = 0.5 + 0.5 * sin(vUv.y * 18.0 - uTime * 9.0 + vUv.x * 30.0);
  float fade = pow(1.0 - vUv.y, 1.6);
  float a = fade * (0.18 + 0.35 * streak * flow) * (0.8 + 0.4 * uPulse);
  gl_FragColor = vec4(uGlow * a, a);
}
`;

const glowFrag = /* glsl */ `
uniform vec3 uGlow;
uniform float uPulse;
varying vec2 vUv;
void main() {
  vec2 p = vUv * 2.0 - 1.0;
  float r = length(p);
  // Ring geometry covers r in [inner, 1]; inner edge is the rim.
  float t = clamp((r - 0.74) / 0.26, 0.0, 1.0);
  float a = pow(1.0 - t, 2.2) * (0.6 + 0.3 * uPulse);
  gl_FragColor = vec4(uGlow * a, a);
}
`;

const basicVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

/** Visual part of a spout: glowing pool, bright rim, soft glow and a low column of spray. */
export class HoleView {
  readonly group = new THREE.Group();
  private pool: THREE.Mesh;
  private column: THREE.Mesh;
  private rim: THREE.Mesh;
  private glow: THREE.Mesh;
  private uniforms = {
    uRim: { value: new THREE.Color() },
    uSwirl: { value: new THREE.Color() },
    uGlow: { value: new THREE.Color() },
    uTime: { value: 0 },
    uMode: { value: 1 },
    uPulse: { value: 0 },
  };
  private rimMat: THREE.MeshBasicMaterial;
  pulse = 0;

  constructor(skin: SkinDef, private helper = false) {
    const u = this.uniforms;
    const poolGeo = new THREE.CircleGeometry(1, 48);
    poolGeo.rotateX(-Math.PI / 2);
    this.pool = new THREE.Mesh(
      poolGeo,
      new THREE.ShaderMaterial({
        uniforms: u,
        vertexShader: basicVert,
        fragmentShader: poolFrag,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    this.pool.renderOrder = 1;

    const colGeo = new THREE.CylinderGeometry(0.97, 1, 1, 48, 1, true);
    colGeo.translate(0, 0.5, 0);
    this.column = new THREE.Mesh(
      colGeo,
      new THREE.ShaderMaterial({
        uniforms: u,
        vertexShader: columnVert,
        fragmentShader: columnFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    );
    this.column.renderOrder = 5;

    const rimGeo = new THREE.RingGeometry(1, 1.08, 64);
    rimGeo.rotateX(-Math.PI / 2);
    this.rimMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.rim = new THREE.Mesh(rimGeo, this.rimMat);
    this.rim.renderOrder = 2;

    const glowGeo = new THREE.RingGeometry(1, 1.35, 64);
    glowGeo.rotateX(-Math.PI / 2);
    // Remap UVs so the shader sees radius 0.74..1 across the ring.
    const uv = glowGeo.getAttribute('uv') as THREE.BufferAttribute;
    const posAttr = glowGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) {
      const x = posAttr.getX(i) / 1.35;
      const z = posAttr.getZ(i) / 1.35;
      uv.setXY(i, x * 0.5 + 0.5, -z * 0.5 + 0.5);
    }
    this.glow = new THREE.Mesh(
      glowGeo,
      new THREE.ShaderMaterial({
        uniforms: u,
        vertexShader: basicVert,
        fragmentShader: glowFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    this.glow.renderOrder = 1;

    this.group.add(this.pool, this.glow, this.rim, this.column);
    this.setSkin(skin);
  }

  setSkin(skin: SkinDef): void {
    const u = this.uniforms;
    u.uRim.value.set(skin.rim);
    u.uSwirl.value.set(skin.swirlColor);
    u.uGlow.value.set(skin.glow);
    u.uMode.value = SWIRL_MODE[skin.swirl];
    if (this.helper) {
      u.uGlow.value.multiplyScalar(0.6);
    }
    this.rimMat.color.set(skin.rim);
  }

  /** `dt` (real frame seconds) eases the pulse back down. */
  update(x: number, z: number, r: number, time: number, visible = true, dt = 1 / 60): void {
    this.group.visible = visible && r > 0.01;
    this.pool.position.set(x, 0.03, z);
    this.pool.scale.set(r, 1, r);
    this.rim.position.set(x, 0.04, z);
    this.rim.scale.set(r, 1, r);
    this.glow.position.set(x, 0.035, z);
    this.glow.scale.set(r, 1, r);
    // A low curtain of spray: tall enough to read as a fountain, short enough never to hide much.
    const colH = Math.min(0.6 + r * 0.55, 6) * (1 + 0.25 * Math.min(1, this.pulse));
    this.column.position.set(x, 0, z);
    this.column.scale.set(r * 1.02, colH, r * 1.02);
    this.uniforms.uTime.value = time;
    // Same decay as the old 0.92 per frame at 60 Hz, independent of frame rate.
    this.pulse *= Math.exp(-PULSE_DECAY * dt);
    this.uniforms.uPulse.value = Math.min(1, this.pulse);
  }

  dispose(): void {
    this.group.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
  }
}
