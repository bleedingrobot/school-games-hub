/**
 * The sky: one colour function used twice, by the sky dome behind the course and by the marble's reflection.
 *
 * Adapted from Marble Loco (https://github.com/johnwlockwood/marble-loco, src/render/glsl.ts and Environment.ts)
 * by John Lockwood, MIT licence. See ../CREDITS.md for the licence text. Changes: a daytime gradient with a sun disc
 * and soft clouds instead of the night sky, and a screen-space dome for this game's orthographic camera.
 * Drawing only.
 */
import * as THREE from 'three';

/** Where the sun is in the world (same side as the game's sun light: from -x, up and +z). */
const WORLD_SUN = new THREE.Vector3(-8, 13, 5).normalize();

/** The colours the sky and the marble's reflection share. Make one per course and give it to both. */
export interface SkyUniforms {
  uSkyTop: { value: THREE.Color };
  uSkyHorizon: { value: THREE.Color };
  uSkyGround: { value: THREE.Color };
  uSunColor: { value: THREE.Color };
  /** The sun's direction in the world, for the marble's reflection. */
  uSunDir: { value: THREE.Vector3 };
  [uniform: string]: THREE.IUniform;
}

export interface SkyColours {
  skyTop: number;
  skyBottom: number;
  sunColour: number;
  ground?: number;
}

export function makeSkyUniforms(c: SkyColours): SkyUniforms {
  return {
    uSkyTop: { value: new THREE.Color(c.skyTop) },
    uSkyHorizon: { value: new THREE.Color(c.skyBottom) },
    // The ground a reflection would hit: the course's ground, a little dimmed.
    uSkyGround: { value: new THREE.Color(c.ground ?? 0xc9b98a).multiplyScalar(0.8) },
    uSunColor: { value: new THREE.Color(c.sunColour) },
    uSunDir: { value: WORLD_SUN.clone() },
  };
}

/** GLSL: `skyColor(dir, sunDir)` and a cheap `skyAmbient(n)`. Needs the uniforms above. */
export const SKY_GLSL = /* glsl */ `
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uSkyGround;
uniform vec3 uSunColor;

vec3 skyColor(vec3 dir, vec3 sunDir){
  float h = dir.y;
  // Ground haze, then horizon, then the zenith.
  vec3 col = mix(uSkyHorizon, uSkyTop, smoothstep(0.0, 0.6, h));
  col = mix(col, uSkyGround, smoothstep(0.0, 0.5, -h));
  // A touch of glow along the horizon.
  col += uSkyHorizon * 0.18 * pow(1.0 - abs(h), 8.0);
  float sd = max(dot(dir, sunDir), 0.0);
  col += uSunColor * pow(sd, 700.0) * 3.0;   // the disc
  col += uSunColor * pow(sd, 10.0) * 0.22;   // the glow round it
  return col;
}

vec3 skyAmbient(vec3 n){
  return mix(uSkyGround, mix(uSkyHorizon, uSkyTop, 0.5), smoothstep(-0.6, 0.6, n.y));
}
`;

/** Value noise for the clouds (2D, three octaves: cheap). */
const CLOUD_GLSL = /* glsl */ `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y);
}
float fbm2(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 3; i++){ s += a * vn(p); p *= 2.03; a *= 0.5; } return s; }
`;

export interface SkyDome {
  object: THREE.Mesh;
  /** Hide it (a painted backdrop is showing instead) or show it again. */
  setVisible(v: boolean): void;
  setAspect(aspect: number): void;
  /** Slow drift of the clouds. Not called with reduced motion. */
  update(seconds: number): void;
  dispose(): void;
}

/**
 * A full-screen sky drawn first, behind everything (no depth, so it can never hide anything).
 * The game's camera is orthographic, so the sky is a function of where you are on the screen, not of a view ray.
 */
export function makeSkyDome(uniforms: SkyUniforms): SkyDome {
  // One big triangle covers the screen.
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uAspect: { value: 16 / 9 }, uTime: { value: 0 } },
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main(){
        vUv = position.xy * 0.5 + 0.5;
        gl_Position = vec4(position.xy, 1.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${SKY_GLSL}
      ${CLOUD_GLSL}
      uniform float uAspect;
      uniform float uTime;
      varying vec2 vUv;
      // The sun sits up on the left of the picture.
      const vec3 SUN_VIEW = vec3(-0.45, 0.55, -1.0);
      void main(){
        vec3 dir = normalize(vec3((vUv.x - 0.5) * 1.6 * uAspect / 1.78, mix(-0.1, 0.8, vUv.y), -1.0));
        vec3 sun = normalize(SUN_VIEW);
        vec3 col = skyColor(dir, sun);
        // Soft clouds in the upper sky, drifting a little.
        float up = smoothstep(0.02, 0.35, dir.y);
        vec2 cp = vec2(dir.x * 2.2 + uTime * 0.012, dir.y * 5.0);
        float n = fbm2(cp * 1.6);
        float cloud = smoothstep(0.52, 0.8, n) * up;
        vec3 cloudCol = mix(vec3(1.0), uSkyHorizon, 0.18) * (0.92 + 0.08 * n);
        col = mix(col, cloudCol, cloud * 0.8);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;
  mesh.matrixAutoUpdate = false;
  return {
    object: mesh,
    setVisible: (v) => { mesh.visible = v; },
    setAspect: (a) => { mat.uniforms.uAspect.value = a; },
    update: (s) => { mat.uniforms.uTime.value = s; },
    dispose() {
      geo.dispose();
      mat.dispose();
      mesh.removeFromParent();
    },
  };
}
