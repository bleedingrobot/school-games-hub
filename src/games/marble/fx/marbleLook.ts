/**
 * How the marbles look: a glassy ball with a swirl inside that turns with it, a reflection of the sky and a little sparkle,
 * and a short speed trail. Drawing only. Positions are three.js space like renderer.ts: (gridX, height, gridY).
 *
 * The marble shader is adapted from Marble Loco's MarbleMaterial (https://github.com/johnwlockwood/marble-loco,
 * src/render/MarbleMaterial.ts and glsl.ts) by John Lockwood, MIT licence; see ../CREDITS.md for the licence text.
 * Changes: two-colour swirl per marble kind, an optional painted texture mixed in, no shadow-map lookup, no game-state
 * effects, and a daytime sky (./sky.ts). On Simple quality the marble is a plain MeshStandardMaterial instead.
 */
import * as THREE from 'three';
import { BALL_RADIUS } from '../../../../shared/marble/config';
import type { Quality, QualitySettings } from '../quality';
import { makeSkyUniforms, SKY_GLSL, type SkyUniforms } from './sky';

export type MarbleKind = 'player' | 'rival' | 'ghost';

export interface MarbleObject {
  /** Move this one: `root.position.set(x, z + BALL_RADIUS, y)`. */
  root: THREE.Group;
  /** Roll this one: `ball.quaternion.premultiply(spin)`. The highlight is on `root`, so it does not roll. */
  ball: THREE.Mesh;
  /** Simple quality uses a plain standard material; the other levels use the swirl-and-reflection shader. */
  setQuality(q: Quality): void;
  dispose(): void;
}

export interface MarbleOptions {
  /** The course's sky colours, so the ball reflects the sky it is in front of (one set can be shared by every marble). */
  sky?: SkyUniforms;
  quality?: Quality;
}

const SWIRL: Record<'player' | 'rival', { base: string; mid: string; light: string; spark: string }> = {
  player: { base: '#1e3a8a', mid: '#2563eb', light: '#7dd3fc', spark: '#f8fafc' },
  rival: { base: '#9a3412', mid: '#f97316', light: '#fdba74', spark: '#fffbeb' },
};

/** A painted picture for the Hundred Marble, when one exists: src/games/marble/art/century-hundred.webp (a 256x128 wrap-around swirl). */
const PAINTED = import.meta.glob('../art/century-hundred.{webp,png}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

/** The Hundred Marble (Century Club): a purple-to-teal swirl with gold numbers drifting round it. Drawn in code until a painting exists. */
function hundredTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d');
  if (g) {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0d9488');
    grad.addColorStop(0.5, '#4c1d95');
    grad.addColorStop(1, '#0d9488');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    // Whole sine waves across the width, so the edges meet.
    g.globalAlpha = 0.5;
    g.fillStyle = '#c4b5fd';
    for (const [y0, thick, cycles, phase] of [[26, 12, 2, 0], [80, 14, 3, 1.5]]) {
      g.beginPath();
      for (let x = 0; x <= w; x += 4) g.lineTo(x, y0 + Math.sin((x / w) * Math.PI * 2 * cycles + phase) * 12);
      for (let x = w; x >= 0; x -= 4) g.lineTo(x, y0 + thick + Math.sin((x / w) * Math.PI * 2 * cycles + phase + 0.8) * 12);
      g.closePath();
      g.fill();
    }
    g.globalAlpha = 1;
    g.fillStyle = '#fde68a';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const nums: Array<[string, number, number, number]> = [['100', 30, 40, 26], ['10', 100, 78, 20], ['100', 160, 30, 22], ['1', 215, 70, 24], ['100', 90, 108, 18], ['0', 240, 20, 18]];
    for (const [t, x, y, size] of nums) {
      g.font = `bold ${size}px sans-serif`;
      for (const dx of [-w, 0, w]) g.fillText(t, x + dx, y + Math.sin((x / w) * Math.PI * 4) * 6);
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

/** A coloured swirl on a canvas. The bands use whole sine waves across the width, so the edges meet and there is no seam. */
function swirlTexture(kind: 'player' | 'rival'): THREE.CanvasTexture {
  const c = SWIRL[kind];
  const w = 256;
  const h = 128;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = cv.getContext('2d');
  if (g) {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, c.mid);
    grad.addColorStop(0.5, c.base);
    grad.addColorStop(1, c.mid);
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
    const band = (y0: number, thick: number, cycles: number, phase: number, colour: string, alpha: number) => {
      g.fillStyle = colour;
      g.globalAlpha = alpha;
      g.beginPath();
      for (let x = 0; x <= w; x += 4) g.lineTo(x, y0 + Math.sin((x / w) * Math.PI * 2 * cycles + phase) * 14);
      for (let x = w; x >= 0; x -= 4) g.lineTo(x, y0 + thick + Math.sin((x / w) * Math.PI * 2 * cycles + phase + 0.8) * 14);
      g.closePath();
      g.fill();
    };
    band(30, 16, 2, 0, c.light, 0.9);
    band(62, 10, 3, 1.5, c.spark, 0.85);
    band(86, 18, 2, 3, c.light, 0.7);
    band(14, 6, 4, 2, c.mid, 0.9);
    g.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function highlightTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g = cv.getContext('2d');
  if (g) {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.7)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(cv);
}

/** Towards the camera, up and a bit to the left: where the light shows on a glass ball. (The camera sits at +x +y +z.) */
const HIGHLIGHT_DIR = new THREE.Vector3(1, 1, 1).normalize().multiplyScalar(0.7)
  .add(new THREE.Vector3(-1, 2, -1).normalize().multiplyScalar(0.6))
  .add(new THREE.Vector3(1, 0, -1).normalize().multiplyScalar(-0.4))
  .normalize();

const NOISE_GLSL = /* glsl */ `
float hash13(vec3 p3){
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec3 p){
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash13(i + vec3(0,0,0)), hash13(i + vec3(1,0,0)), f.x),
        mix(hash13(i + vec3(0,1,0)), hash13(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash13(i + vec3(0,0,1)), hash13(i + vec3(1,0,1)), f.x),
        mix(hash13(i + vec3(0,1,1)), hash13(i + vec3(1,1,1)), f.x), f.y),
    f.z);
}
float fbm(vec3 p, int octaves){
  float a = 0.5, s = 0.0;
  for (int i = 0; i < 4; i++){
    if (i >= octaves) break;
    s += a * vnoise(p);
    p *= 2.02;
    a *= 0.5;
  }
  return s;
}
`;

/** The glass marble: a swirl in object space (so it turns with the ball), a fresnel reflection of the sky, and a few sparkles. */
function marbleShader(kind: 'player' | 'rival', sky: SkyUniforms, map: THREE.Texture | null): THREE.ShaderMaterial {
  const c = SWIRL[kind];
  return new THREE.ShaderMaterial({
    uniforms: {
      ...sky,
      uBase: { value: new THREE.Color(c.base) },
      uMid: { value: new THREE.Color(c.mid) },
      uLight: { value: new THREE.Color(c.light) },
      uSpark: { value: new THREE.Color(c.spark) },
      uMap: { value: map },
      uMapMix: { value: map ? 0.85 : 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      varying vec3 vNormalW;
      varying vec3 vObject;
      varying vec2 vUv;
      varying vec3 vView;
      void main(){
        vObject = normalize(position);
        vUv = uv;
        vec4 world = modelMatrix * vec4(position, 1.0);
        vWorld = world.xyz;
        vNormalW = normalize(mat3(modelMatrix) * normal);
        // The game's camera is orthographic: every view ray is parallel, so take the direction from the camera's own axis.
        vView = projectionMatrix[3][3] == 1.0
          ? normalize(vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]))
          : normalize(cameraPosition - world.xyz);
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      ${NOISE_GLSL}
      ${SKY_GLSL}
      uniform vec3 uSunDir;
      uniform vec3 uBase;
      uniform vec3 uMid;
      uniform vec3 uLight;
      uniform vec3 uSpark;
      uniform sampler2D uMap;
      uniform float uMapMix;
      varying vec3 vWorld;
      varying vec3 vNormalW;
      varying vec3 vObject;
      varying vec2 vUv;
      varying vec3 vView;
      void main(){
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(vView);
        vec3 L = normalize(uSunDir);
        vec3 R = reflect(-V, N);

        // Swirl and veining: warped noise in object space, so it turns with the ball and you can see the spin.
        vec3 p = vObject * 2.2;
        vec3 warp = vec3(fbm(p + vec3(0.0, 1.7, 3.1), 2), fbm(p + vec3(4.2, 0.3, 1.1), 2), fbm(p + vec3(2.6, 5.5, 0.7), 2));
        float veins = fbm(p * 1.5 + warp * 2.4, 3);
        float bands = smoothstep(0.36, 0.64, veins);
        vec3 albedo = mix(uBase, uMid, bands);
        albedo = mix(albedo, uLight, smoothstep(0.55, 0.9, veins) * 0.7);
        float filament = smoothstep(0.035, 0.0, abs(veins - 0.5));
        albedo = mix(albedo, uSpark, filament * 0.7);
        // A painted picture (the Hundred Marble), when there is one, is the base colour.
        if (uMapMix > 0.0) albedo = mix(albedo, texture2D(uMap, vUv).rgb, uMapMix);

        float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        vec3 env = skyColor(R, L);
        float ndl = max(dot(N, L), 0.0);
        vec3 ambient = skyAmbient(N);
        vec3 color = albedo * (ambient * 0.75 + uSunColor * ndl * 0.75 + 0.18);
        color = mix(color, env, mix(0.08, 0.7, fres));

        vec3 H = normalize(L + V);
        float ndh = max(dot(N, H), 0.0);
        color += uSunColor * pow(ndh, 140.0) * 1.1;
        // A little sparkle: flecks that flash as the ball turns past the light.
        float fleck = step(0.955, hash13(floor(vObject * 45.0)));
        color += uSunColor * fleck * pow(ndh, 60.0) * 1.6;

        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

/** `hundred` is the Century Club look for the pupil's own marble: colours only, the ball is the same. */
export function makeMarble(kind: MarbleKind, hundred = false, opts: MarbleOptions = {}): MarbleObject {
  const root = new THREE.Group();
  const toDispose: Array<{ dispose(): void }> = [];
  let ball: THREE.Mesh;
  let setQuality: (q: Quality) => void = () => {};
  if (kind === 'ghost') {
    // A pale glow you can see the track through.
    const mat = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending });
    ball = new THREE.Mesh(new THREE.SphereGeometry(BALL_RADIUS, 20, 14), mat);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: highlightTexture(), color: 0x7dd3fc, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.setScalar(BALL_RADIUS * 3.4);
    root.add(halo);
    toDispose.push(halo.material.map as THREE.Texture, halo.material);
    toDispose.push(mat, ball.geometry);
  } else {
    const wear = hundred && kind === 'player';
    const sky = opts.sky ?? makeSkyUniforms({ skyTop: 0x7fc4ec, skyBottom: 0xeaf2f6, sunColour: 0xfff4e0 });
    // The Hundred Marble is a picture; the others get their swirl from the shader (and from a canvas only on Simple quality).
    let picture: THREE.Texture | null = wear ? hundredTexture() : null;
    let simpleMap: THREE.Texture | null = null;
    const glass = marbleShader(kind, sky, picture);
    const plain = new THREE.MeshStandardMaterial({ roughness: 0.2, metalness: 0.1 });
    const simpleTexture = () => picture ?? (simpleMap ??= swirlTexture(kind));
    ball = new THREE.Mesh(new THREE.SphereGeometry(BALL_RADIUS, 32, 20), glass);
    ball.castShadow = true;
    ball.userData.castsShadow = true; // the renderer's shadow set-up keeps this one on (a shader is not a "lit" material type)
    const hi = new THREE.Sprite(new THREE.SpriteMaterial({ map: highlightTexture(), transparent: true, depthWrite: false }));
    hi.scale.setScalar(BALL_RADIUS * 0.8);
    hi.position.copy(HIGHLIGHT_DIR).multiplyScalar(BALL_RADIUS * 0.93);
    root.add(hi);
    setQuality = (q) => {
      const simple = q === 'simple';
      if (simple) {
        plain.map = simpleTexture();
        plain.needsUpdate = true;
      }
      ball.material = simple ? plain : glass;
      hi.visible = simple; // the shader has its own highlight
    };
    setQuality(opts.quality ?? 'normal');
    const painted = wear ? Object.values(PAINTED)[0] : undefined;
    if (painted) {
      new THREE.TextureLoader().load(painted, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = THREE.RepeatWrapping;
        picture?.dispose();
        picture = t;
        glass.uniforms.uMap.value = t;
        plain.map = t;
        plain.needsUpdate = true;
        toDispose.push(t);
      });
    }
    toDispose.push({ dispose: () => { picture?.dispose(); simpleMap?.dispose(); } }, glass, plain, ball.geometry, hi.material.map as THREE.Texture, hi.material);
  }
  root.add(ball);
  return {
    root,
    ball,
    setQuality,
    dispose() {
      for (const d of toDispose) d.dispose();
      root.removeFromParent();
    },
  };
}

// ---- the trail ----

export interface Trail {
  object: THREE.Object3D;
  /** Call every frame with the marble's centre (three.js space) and its speed in tiles per second. */
  push(x: number, y: number, z: number, speed: number): void;
  setVisible(visible: boolean): void;
  setQuality(settings: QualitySettings): void;
  dispose(): void;
}

const TRAIL_POINTS = 14;
/** The trail starts to show above this speed (the top speed is 4.5). */
export const TRAIL_MIN_SPEED = 2.2;
const MIN_GAP = 0.07;
/** A jump bigger than this between two pushes is a respawn: the old trail is dropped. */
const TELEPORT = 1.5;
const VIEW = new THREE.Vector3(1, 1, 1);

export function makeTrail(settings: QualitySettings, reducedMotion = false, colour = 0xbfdbfe): Trail {
  const n = TRAIL_POINTS;
  const pts: Array<{ p: THREE.Vector3; speed: number }> = [];
  const positions = new Float32Array(n * 2 * 3);
  const colours = new Float32Array(n * 2 * 4);
  const idx: number[] = [];
  for (let i = 0; i < n - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const colAttr = new THREE.BufferAttribute(colours, 4);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  colAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('color', colAttr);
  geo.setIndex(idx);
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  mesh.visible = false;
  let wanted = true;
  let allowed = settings.trail;
  const c = new THREE.Color(colour);
  const dir = new THREE.Vector3();
  const side = new THREE.Vector3();
  const last = new THREE.Vector3();

  function rebuild() {
    // Newest point first; each one is a pair of vertices either side of the path, narrower and fainter further back.
    let any = false;
    for (let i = 0; i < n; i++) {
      const k = Math.min(i, pts.length - 1);
      const cur = pts[pts.length - 1 - k];
      if (!cur) {
        for (let j = 0; j < 2; j++) colours[(i * 2 + j) * 4 + 3] = 0;
        continue;
      }
      const prev = pts[pts.length - 2 - k] ?? cur;
      const next = pts[pts.length - k] ?? cur;
      dir.subVectors(next.p, prev.p);
      if (dir.lengthSq() < 1e-8) dir.set(1, 0, 0);
      side.crossVectors(dir, VIEW).normalize();
      const f = 1 - i / (n - 1);
      const half = BALL_RADIUS * 0.55 * f;
      const speedK = Math.min(1, Math.max(0, (cur.speed - TRAIL_MIN_SPEED) / 1.5));
      const a = (i < pts.length ? f * f * speedK * (reducedMotion ? 0.3 : 0.5) : 0);
      if (a > 0.01) any = true;
      for (let j = 0; j < 2; j++) {
        const o = (i * 2 + j) * 3;
        const sgn = j ? 1 : -1;
        positions[o] = cur.p.x + side.x * half * sgn;
        positions[o + 1] = cur.p.y + side.y * half * sgn;
        positions[o + 2] = cur.p.z + side.z * half * sgn;
        const q = (i * 2 + j) * 4;
        colours[q] = c.r; colours[q + 1] = c.g; colours[q + 2] = c.b; colours[q + 3] = a;
      }
    }
    posAttr.needsUpdate = colAttr.needsUpdate = true;
    mesh.visible = any && wanted && allowed;
  }

  return {
    object: mesh,
    push(x, y, z, speed) {
      const p = new THREE.Vector3(x, y, z);
      if (pts.length) {
        last.copy(pts[pts.length - 1].p);
        const d = last.distanceTo(p);
        if (d > TELEPORT) pts.length = 0;
        else if (d < MIN_GAP) {
          pts[pts.length - 1].speed = speed;
          p.copy(last);
        }
      }
      if (!pts.length || p.distanceTo(pts[pts.length - 1].p) >= MIN_GAP) {
        pts.push({ p, speed });
        if (pts.length > n) pts.shift();
      }
      if (allowed && wanted) rebuild();
    },
    setVisible(v) {
      wanted = v;
      if (!v) mesh.visible = false;
    },
    setQuality(s) {
      allowed = s.trail;
      if (!allowed) mesh.visible = false;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
      mesh.removeFromParent();
    },
  };
}
