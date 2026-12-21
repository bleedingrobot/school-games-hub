import { An as Vector3, Dt as Matrix4, Gt as PointLight, H as Float32BufferAttribute, L as DynamicDrawUsage, Nt as MeshStandardMaterial, Ot as Mesh, Q as IcosahedronGeometry, Y as Group, Zt as RGBAFormat, _ as BufferGeometry, _t as LinearFilter, at as InterleavedBufferAttribute, cn as ShaderMaterial, et as InstancedBufferAttribute, g as BufferAttribute, j as DataTexture, jn as Vector4, kn as Vector2, kt as MeshBasicMaterial, mn as SphereGeometry, nt as InstancedInterleavedBuffer, rn as RepeatWrapping, rt as InstancedMesh, tt as InstancedBufferGeometry, v as CanvasTexture, vt as LinearMipmapLinearFilter } from "./index-BBKM3kX_.js";
import { l as BALL, r as ARENA } from "./consts-ByL4bmJI.js";
import { n as arenaDistance } from "./arena-DdcqPWxh.js";
import { o as breathe } from "./mount-BbIUjQ6O.js";
//#region src/games/boostball/engine/render/fx/textures.ts
var SPR = {
	glow: 0,
	smokeA: 1,
	smokeB: 2,
	smokeC: 3,
	spark: 4,
	ring: 5,
	shock: 6,
	flare: 7,
	chunkA: 8,
	chunkB: 9,
	confetti: 10,
	blade: 11,
	burst: 12,
	disc: 13,
	streak: 14,
	ember: 15
};
var CELL$1 = 512;
function rng(seed) {
	let a = seed >>> 0;
	return () => {
		a = a + 1831565813 >>> 0;
		let t = a;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function makeNoise(period, seed) {
	const r = rng(seed);
	const g = new Float32Array(period * period);
	for (let i = 0; i < g.length; i++) g[i] = r();
	const at = (x, y) => g[(y % period + period) % period * period + (x % period + period) % period];
	return (x, y) => {
		const x0 = Math.floor(x), y0 = Math.floor(y);
		const fx = x - x0, fy = y - y0;
		const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
		const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
		return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
	};
}
function fbm$1(n, x, y, oct) {
	let s = 0, a = .5, f = 1, tot = 0;
	for (let i = 0; i < oct; i++) {
		s += a * n(x * f + i * 17.3, y * f + i * 9.1);
		tot += a;
		a *= .5;
		f *= 2;
	}
	return s / tot;
}
var queue$1 = null;
var prepared$1 = null;
function pixelCell(g, cell, res, fn) {
	if (queue$1) {
		queue$1.push(() => pixelCellNow(g, cell, res, fn));
		return;
	}
	pixelCellNow(g, cell, res, fn);
}
function pixelCellNow(g, cell, res, fn) {
	const c = document.createElement("canvas");
	c.width = c.height = res;
	const cg = c.getContext("2d");
	const img = cg.createImageData(res, res);
	const d = img.data;
	for (let y = 0; y < res; y++) for (let x = 0; x < res; x++) {
		const u = (x + .5) / res * 2 - 1;
		const v = (y + .5) / res * 2 - 1;
		const [b, a] = fn(u, v, Math.sqrt(u * u + v * v), Math.atan2(v, u));
		const i = (y * res + x) * 4;
		const bb = Math.max(0, Math.min(1, b)) * 255;
		d[i] = d[i + 1] = d[i + 2] = bb;
		d[i + 3] = Math.max(0, Math.min(1, a)) * 255;
	}
	cg.putImageData(img, 0, 0);
	const cx = cell % 4 * CELL$1;
	const cy = Math.floor(cell / 4) * CELL$1;
	g.imageSmoothingEnabled = true;
	g.imageSmoothingQuality = "high";
	g.drawImage(c, cx, cy, CELL$1, CELL$1);
}
var sstep = (a, b, x) => {
	const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};
var edge$1 = (r) => 1 - sstep(.86, .98, r);
async function prepareAtlas(breathe) {
	queue$1 = [];
	let t;
	try {
		t = makeAtlas();
	} finally {
		const q = queue$1;
		queue$1 = null;
		for (const f of q) {
			f();
			await breathe();
		}
	}
	t.needsUpdate = true;
	prepared$1 = t;
}
function makeAtlas() {
	if (prepared$1) {
		const t = prepared$1;
		prepared$1 = null;
		return t;
	}
	const c = document.createElement("canvas");
	c.width = c.height = CELL$1 * 4;
	const g = c.getContext("2d");
	g.clearRect(0, 0, c.width, c.height);
	pixelCell(g, SPR.glow, 256, (_u, _v, r) => {
		const core = Math.exp(-r * r * 9);
		const skirt = Math.pow(Math.max(0, 1 - r), 2.2);
		return [1, (core * .75 + skirt * .45) * edge$1(r)];
	});
	for (let k = 0; k < 3; k++) {
		const n = makeNoise(16, 101 + k * 37);
		pixelCell(g, SPR.smokeA + k, 256, (u, v, r) => {
			const big = fbm$1(n, u * 2.2 + 8, v * 2.2 + 8, 4);
			const fine = fbm$1(n, u * 5 + 3, v * 5 + 11, 3);
			const a = sstep(0, .55, 1 - r * (.95 + (big - .5) * 1.5)) * (.72 + fine * .5);
			return [.62 + .3 * (-v * .5 + .5) + (fine - .5) * .35 + (big - .5) * .2, a * edge$1(r)];
		});
	}
	pixelCell(g, SPR.spark, 128, (_u, _v, r) => [1, (Math.exp(-r * r * 26) + Math.exp(-r * r * 5) * .28) * edge$1(r)]);
	pixelCell(g, SPR.ring, 512, (_u, _v, r) => {
		const d = Math.abs(r - .8);
		return [1, (Math.exp(-(d * d) / 9e-4) + Math.exp(-(d * d) / .006) * .3) * edge$1(r)];
	});
	pixelCell(g, SPR.shock, 512, (_u, _v, r) => {
		return [1, (1 - sstep(.8, .84, r)) * Math.pow(sstep(.2, .82, r), 3.2) * edge$1(r)];
	});
	pixelCell(g, SPR.flare, 256, (u, v, r) => {
		const ax = Math.exp(-Math.abs(v) * 34) * Math.pow(Math.max(0, 1 - Math.abs(u)), 2.4);
		const ay = Math.exp(-Math.abs(u) * 34) * Math.pow(Math.max(0, 1 - Math.abs(v)), 2.4);
		const core = Math.exp(-r * r * 30);
		return [1, Math.min(1, ax + ay + core) * edge$1(r)];
	});
	{
		const n = makeNoise(32, 77);
		pixelCell(g, SPR.burst, 256, (_u, _v, r, ang) => {
			const t = (ang / (Math.PI * 2) + .5) * 32;
			const reach = .25 + (Math.pow(n(t, .5), 2.2) * .9 + Math.pow(n(t * 3, 7.5), 3) * .5) * .75;
			const a = Math.pow(Math.max(0, 1 - r / reach), 1.6) + Math.exp(-r * r * 14) * .9;
			return [1, Math.min(1, a) * edge$1(r)];
		});
	}
	pixelCell(g, SPR.disc, 128, (_u, _v, r) => [1, Math.pow(Math.max(0, 1 - r * r), 2) * edge$1(r)]);
	pixelCell(g, SPR.streak, 256, (u, v) => {
		return [1, Math.pow(Math.max(0, 1 - Math.abs(u)), 1.4) * Math.exp(-v * v * 60)];
	});
	{
		const n = makeNoise(8, 5);
		pixelCell(g, SPR.ember, 128, (u, v, r) => {
			const w = .55 + (n(u * 2 + 4, v * 2 + 4) - .5) * .5;
			return [1, (Math.exp(-(r * r) / (w * w * .16)) + Math.exp(-r * r * 4) * .2) * edge$1(r)];
		});
	}
	const cellOrigin = (cell) => [cell % 4 * CELL$1 + CELL$1 / 2, Math.floor(cell / 4) * CELL$1 + CELL$1 / 2];
	const r = rng(9001);
	for (let k = 0; k < 2; k++) {
		const [ox, oy] = cellOrigin(SPR.chunkA + k);
		const pts = [];
		const sides = 5 + k * 2;
		for (let i = 0; i < sides; i++) {
			const a = i / sides * Math.PI * 2 + r() * .5;
			const rad = CELL$1 * (.2 + r() * .2);
			pts.push([ox + Math.cos(a) * rad, oy + Math.sin(a) * rad * (.7 + k * .2)]);
		}
		const path = () => {
			g.beginPath();
			pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
			g.closePath();
		};
		const grad = g.createLinearGradient(ox - CELL$1 * .3, oy - CELL$1 * .3, ox + CELL$1 * .3, oy + CELL$1 * .3);
		grad.addColorStop(0, "#ffffff");
		grad.addColorStop(.55, "#b9b9b9");
		grad.addColorStop(1, "#6a6a6a");
		g.fillStyle = grad;
		path();
		g.fill();
		g.save();
		path();
		g.clip();
		g.fillStyle = "rgba(0,0,0,0.22)";
		g.beginPath();
		g.moveTo(pts[0][0], pts[0][1]);
		g.lineTo(ox + CELL$1 * .03, oy - CELL$1 * .02);
		g.lineTo(pts[Math.floor(sides / 2)][0], pts[Math.floor(sides / 2)][1]);
		g.lineTo(ox + CELL$1 * .5, oy + CELL$1 * .5);
		g.closePath();
		g.fill();
		g.restore();
	}
	{
		const [ox, oy] = cellOrigin(SPR.confetti);
		const w = CELL$1 * .62, h = CELL$1 * .36;
		const grad = g.createLinearGradient(ox - w / 2, oy - h / 2, ox + w / 2, oy + h / 2);
		grad.addColorStop(0, "#ffffff");
		grad.addColorStop(1, "#c8c8c8");
		g.fillStyle = grad;
		g.beginPath();
		g.roundRect(ox - w / 2, oy - h / 2, w, h, CELL$1 * .05);
		g.fill();
	}
	{
		const [ox, oy] = cellOrigin(SPR.blade);
		g.fillStyle = "#ffffff";
		for (let i = 0; i < 3; i++) {
			const bx = ox + (i - 1) * CELL$1 * .17;
			const lean = (i - 1) * CELL$1 * .1 + (r() - .5) * CELL$1 * .08;
			const hgt = CELL$1 * (.26 + r() * .1);
			g.beginPath();
			g.moveTo(bx - CELL$1 * .035, oy + hgt);
			g.quadraticCurveTo(bx + lean * .4, oy, bx + lean, oy - hgt);
			g.quadraticCurveTo(bx + lean * .5 + CELL$1 * .03, oy, bx + CELL$1 * .035, oy + hgt);
			g.closePath();
			g.fill();
		}
	}
	const t = new CanvasTexture(c);
	t.colorSpace = "";
	t.generateMipmaps = true;
	t.minFilter = LinearMipmapLinearFilter;
	t.magFilter = LinearFilter;
	t.anisotropy = 4;
	t.premultiplyAlpha = false;
	return t;
}
function makeNoiseTexture() {
	const N = 128;
	const a = makeNoise(8, 11), b = makeNoise(8, 23), c = makeNoise(16, 47);
	const data = /* @__PURE__ */ new Uint8Array(65536);
	for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
		const u = x / N * 8, v = y / N * 8;
		const fa = a(u, v) * .55 + a(u * 2, v * 2) * .3 + a(u * 4, v * 4) * .15;
		const fb = b(u, v) * .55 + b(u * 2, v * 2) * .3 + b(u * 4, v * 4) * .15;
		const fc = c(u * 2, v * 2) * .6 + c(u * 4, v * 4) * .4;
		const i = (y * N + x) * 4;
		data[i] = fa * 255;
		data[i + 1] = fb * 255;
		data[i + 2] = fc * 255;
		data[i + 3] = 255;
	}
	const t = new DataTexture(data, N, N, RGBAFormat);
	t.wrapS = t.wrapT = RepeatWrapping;
	t.minFilter = LinearMipmapLinearFilter;
	t.magFilter = LinearFilter;
	t.generateMipmaps = true;
	t.needsUpdate = true;
	return t;
}
//#endregion
//#region src/games/boostball/engine/render/fx/particles.ts
var STRIDE = 36;
var MODE = {
	billboard: 0,
	stretch: 1,
	plane: 2,
	tumble: 4
};
var HIT = {
	pass: 0,
	end: 1,
	bounce: 2
};
var DEFAULTS = {
	drag: 0,
	gravity: 0,
	additive: 1,
	stretch: 0,
	fadeIn: 0,
	heat: 0,
	ax: 0,
	ay: 1,
	az: 0,
	turb: 0,
	hit: 1,
	bounce: .35,
	settle: 0,
	ease: 1,
	fadePow: 1,
	soft: 0,
	pull: 0,
	rot: 0,
	spin: 0,
	delay: 0
};
var M = .5;
var ARENA_GLSL = `
float arenaD(vec3 w) {
  float ax = abs(w.x), az = abs(w.z);
  float d = min(w.y, ${(ARENA.height * M).toFixed(3)} - w.y);
  d = min(d, ${(ARENA.halfX * M).toFixed(3)} - ax);
  d = min(d, (${((ARENA.halfX + ARENA.halfY - ARENA.cornerCut) * M).toFixed(3)} - ax - az) * 0.70710678);
  float mouth = step(ax, ${(ARENA.goalHalfW * M).toFixed(3)}) * step(w.y, ${(ARENA.goalH * M).toFixed(3)});
  d = min(d, ${(ARENA.halfY * M).toFixed(3)} + mouth * ${(ARENA.goalDepth * M).toFixed(3)} - az);
  if (az > ${(ARENA.halfY * M).toFixed(3)}) d = min(d, min(${(ARENA.goalHalfW * M).toFixed(3)} - ax, ${(ARENA.goalH * M).toFixed(3)} - w.y));
  return d;
}
`;
var SUN_GLSL = `
uniform sampler2D tSunMask;
uniform vec3 uSunMaskL;
uniform vec2 uSunMaskHalf;
uniform float uSunShade;
// the sun's share at a point, 0 (deep in the roof's shadow) to 1
float sunShare(vec3 p) {
  vec2 g = p.xz - uSunMaskL.xz * (p.y / max(uSunMaskL.y, 0.05));
  float sun = 1.0 - uSunShade * texture2D(tSunMask, g / uSunMaskHalf * 0.5 + 0.5).r;
  return clamp(sun, 0.0, 1.0);
}
// how brightly something lit stands there: half of it is the sky's light, which the roof does not take away
float sceneLight(vec3 p) {
  return 0.5 + 0.5 * sunShare(p);
}
`;
var noSun = null;
function sunOrNone(sun) {
	if (sun) return sun;
	if (!noSun) {
		const t = new DataTexture(new Uint8Array([
			0,
			0,
			0,
			255
		]), 1, 1, RGBAFormat);
		t.needsUpdate = true;
		noSun = {
			tSunMask: { value: t },
			uSunMaskL: { value: new Vector3(0, 1, 0) },
			uSunMaskHalf: { value: new Vector2(100, 100) },
			uSunShade: { value: 0 }
		};
	}
	return noSun;
}
var VERT$4 = `
uniform float uTime;
uniform float uPx; // radians one pixel covers
attribute vec4 aPosT;
attribute vec4 aVelL;
attribute vec4 aColor;
attribute vec4 aSize;
attribute vec4 aPhys;
attribute vec4 aMisc;
attribute vec4 aAxis;
attribute vec4 aExtra;
attribute vec4 aHit;
varying vec2 vUv;
varying vec4 vColor;
varying vec3 vFx; // additive, distance to the nearest surface, soft distance
${ARENA_GLSL}
${SUN_GLSL}

// closed-form motion with drag and gravity
void fly(inout vec3 p, inout vec3 v, float k, float g, float t) {
  float e = exp(-k * t);
  float f = k > 1e-4 ? (1.0 - e) / k : t;
  float gf = k > 1e-4 ? (t - f) / k : 0.5 * t * t;
  p += v * f;
  p.y -= g * gf;
  v *= e;
  v.y -= g * f;
}

void main() {
  float age = uTime - aPosT.w;
  float life = aVelL.w;
  vUv = vec2(0.0);
  vColor = vec4(0.0);
  vFx = vec3(0.0);
  if (age < 0.0 || age >= life) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    return;
  }
  float t = age / life;
  float k = aPhys.x;
  float g = aPhys.y;
  float mode = aPhys.w;

  vec3 p = aPosT.xyz;
  vec3 vel = aVelL.xyz;
  float tHit = aHit.w;
  float tRest = aExtra.x;
  float spinAge = age;
  bool rested = false;
  if (tHit > 0.0 && age > tHit) {
    fly(p, vel, k, g, tHit);
    vel = aHit.xyz;
    float t2 = age - tHit;
    if (tRest > 0.0 && age >= tRest) {
      t2 = tRest - tHit;
      rested = true;
      spinAge = tRest;
    }
    fly(p, vel, k, g, t2);
    if (rested) vel = vec3(0.0);
  } else {
    fly(p, vel, k, g, age);
  }

  float seed = aSize.z;
  float turb = aAxis.w;
  if (turb > 0.0 && mode < 1.5) {
    p += turb * t * vec3(sin(age * 3.1 + seed * 5.0), sin(age * 2.3 + seed * 9.0) * 0.6, cos(age * 2.7 + seed * 7.0));
  }

  float size = mix(aSize.x, aSize.y, 1.0 - pow(max(1.0 - t, 0.0), aExtra.y));
  float rot = aSize.z + aSize.w * spinAge;
  float cr = cos(rot), sr = sin(rot);
  vec2 c = position.xy;
  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 camFwd = -vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]);
  float depth = -(viewMatrix * vec4(p, 1.0)).z;
  float light = 1.0;
  float thin = 1.0;
  vec3 world;
  if (mode < 0.5) {
    vec2 rc = vec2(c.x * cr - c.y * sr, c.x * sr + c.y * cr) * size;
    world = p + camRight * rc.x + camUp * rc.y + normalize(cameraPosition - p) * (aAxis.x * size);
  } else if (mode < 1.5) {
    vec3 inPlane = vel - camFwd * dot(vel, camFwd);
    float fl = length(inPlane);
    vec3 dir = fl > 1e-4 ? inPlane / fl : camRight;
    vec3 side = cross(camFwd, dir);
    // a streak never gets thinner than a pixel and a bit: it dims instead, so sparks still read from far away
    float wide = max(size, depth * uPx * 1.4);
    thin = sqrt(size / wide);
    float len = wide + fl * aMisc.y;
    world = p + dir * (c.x * len) + side * (c.y * wide);
  } else {
    vec3 n = aAxis.xyz;
    float nl = length(n);
    n = nl > 1e-4 ? n / nl : vec3(0.0, 1.0, 0.0);
    vec3 tx = normalize(cross(n, abs(n.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    vec3 ty = cross(n, tx);
    if (mode > 3.0) {
      // tumble: the face turns about one of its own edges, and catches the light as it goes
      float ca = cos(rot), sa = sin(rot);
      vec3 n2 = n * ca + ty * sa;
      ty = ty * ca - n * sa;
      n = n2;
      if (rested) {
        // lying where it landed
        n = vec3(0.0, 1.0, 0.0);
        tx = vec3(cr, 0.0, sr);
        ty = vec3(-sr, 0.0, cr);
        p.y += 0.02;
      }
      float wide = max(size, depth * uPx * 1.6);
      vec3 toCam = normalize(cameraPosition - p);
      light = 0.55 + 0.45 * abs(dot(n, normalize(vec3(-0.35, 0.8, -0.3)))) + 1.6 * pow(abs(dot(n, toCam)), 12.0) * (rested ? 0.0 : 1.0);
      world = p + (tx * c.x + ty * c.y) * wide;
    } else {
      vec2 rc = vec2(c.x * cr - c.y * sr, c.x * sr + c.y * cr) * size;
      world = p + tx * rc.x + ty * rc.y;
    }
  }

  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);

  float cell = aPhys.z;
  vec2 cellXY = vec2(mod(cell, 4.0), floor(cell / 4.0));
  vUv = vec2((cellXY.x + uv.x) / 4.0, 1.0 - (cellXY.y + 1.0 - uv.y) / 4.0);

  float a = aColor.a * pow(max(1.0 - t, 0.0), aExtra.z) * thin;
  if (aMisc.z > 0.0) a *= smoothstep(0.0, aMisc.z, t);
  // never fill the screen with a sprite right at the lens
  a *= smoothstep(0.2, 1.1, depth);
  // Faded out (or at the lens): every fragment would be dropped (SPRITE_FRAG keeps only coverage >= 0.003, and
  // coverage is at most this alpha), so the quad is not filled at all. (0.0029 leaves room for interpolation rounding.)
  if (!(a >= 0.0029)) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }
  float hot = aMisc.w * pow(max(1.0 - t, 0.0), 3.0);
  vec3 col = aColor.rgb * (1.0 + 2.0 * hot) + vec3(hot) * dot(aColor.rgb, vec3(0.4));
  // what is not light itself is lit by the scene: dimmer under the roof's shadow
  float add = aMisc.x;
  float lit = (1.0 - add) * (1.0 - add);
  col *= mix(1.0, sceneLight(p), lit);
  vColor = vec4(col * light, a);
  vFx = vec3(add, arenaD(world), aExtra.w * size);
}
`;
var FX = { hdr: { value: 0 } };
var FX_OUT = `
uniform float uHdr;
vec3 fxOut(vec3 c) {
  c = max(c, vec3(0.0));
  #ifdef TONE_MAPPING
    c = toneMapping(c);
  #else
    #ifndef FX_SCENE_LIGHT
    if (uHdr < 0.5) {
      float m = max(c.r, max(c.g, c.b));
      if (m > 1.0) c = mix(c / m, vec3(1.0), clamp((m - 1.0) * 0.45, 0.0, 1.0));
    }
    #endif
  #endif
  return linearToOutputTexel(vec4(c, 1.0)).rgb;
}
`;
var SCENE_LIGHT = { FX_SCENE_LIGHT: 1 };
var SPRITE_FRAG = `
${FX_OUT}
uniform sampler2D uAtlas;
uniform float uGain;
varying vec2 vUv;
varying vec4 vColor;
varying vec3 vFx;
void main() {
  vec4 tex = texture2D(uAtlas, vUv);
  float e = tex.a * vColor.a;
  if (vFx.z > 0.0) e *= clamp(vFx.y / vFx.z, 0.0, 1.0);
  if (!(e >= 0.003)) discard;
  float add = vFx.x;
  // The colour is settled first and then weighted by coverage, so a glow falls off evenly on screen
  // instead of ending in a flat bright skirt. Light burns a little hotter in the middle of a sprite.
  vec3 lin = vColor.rgb * tex.r * (1.0 + add * e * e * 0.7) * mix(1.0, uGain, add);
  lin = fxOut(lin);
  gl_FragColor = vec4(lin * e, e * (1.0 - add));
}
`;
var FX_BLEND = {
	transparent: true,
	depthWrite: false,
	depthTest: true,
	toneMapped: true,
	side: 2,
	forceSinglePass: true,
	blending: 5,
	blendEquation: 100,
	blendSrc: 201,
	blendDst: 205,
	blendSrcAlpha: 201,
	blendDstAlpha: 205
};
function spriteMaterial(vertexShader, atlas, sun, extra = {}) {
	return new ShaderMaterial({
		uniforms: {
			uAtlas: { value: atlas },
			uTime: { value: 0 },
			uGain: { value: 2 },
			uPx: { value: .001 },
			uHdr: FX.hdr,
			...sunOrNone(sun),
			...extra
		},
		defines: { ...SCENE_LIGHT },
		vertexShader,
		fragmentShader: SPRITE_FRAG,
		...FX_BLEND
	});
}
function quadGeometry() {
	const g = new InstancedBufferGeometry();
	g.setAttribute("position", new BufferAttribute(new Float32Array([
		-.5,
		-.5,
		0,
		.5,
		-.5,
		0,
		.5,
		.5,
		0,
		-.5,
		.5,
		0
	]), 3));
	g.setAttribute("uv", new BufferAttribute(new Float32Array([
		0,
		0,
		1,
		0,
		1,
		1,
		0,
		1
	]), 2));
	g.setIndex([
		0,
		1,
		2,
		0,
		2,
		3
	]);
	return g;
}
function pitchDistance(x, y, z) {
	return arenaDistance(x * 2, z * 2, y * 2) * .5;
}
var Q = /* @__PURE__ */ new Float64Array(6);
var NRM = new Float64Array([
	0,
	1,
	0
]);
function pathAt(x, y, z, vx, vy, vz, k, g, t) {
	const e = Math.exp(-k * t);
	const f = k > 1e-4 ? (1 - e) / k : t;
	const gf = k > 1e-4 ? (t - f) / k : .5 * t * t;
	Q[0] = x + vx * f;
	Q[1] = y + vy * f - g * gf;
	Q[2] = z + vz * f;
	Q[3] = vx * e;
	Q[4] = vy * e - g * f;
	Q[5] = vz * e;
}
function pitchNormal(x, y, z) {
	const h = .01;
	const dx = pitchDistance(x + h, y, z) - pitchDistance(x - h, y, z);
	const dy = pitchDistance(x, y + h, z) - pitchDistance(x, y - h, z);
	const dz = pitchDistance(x, y, z + h) - pitchDistance(x, y, z - h);
	const l = Math.sqrt(dx * dx + dy * dy + dz * dz);
	if (l < 1e-9) {
		NRM[0] = 0;
		NRM[1] = 1;
		NRM[2] = 0;
	} else {
		NRM[0] = dx / l;
		NRM[1] = dy / l;
		NRM[2] = dz / l;
	}
}
function pitchNormalTo(x, y, z, out) {
	pitchNormal(x, y, z);
	out[0] = NRM[0];
	out[1] = NRM[1];
	out[2] = NRM[2];
}
function firstHit(x, y, z, vx, vy, vz, k, g, tMax) {
	const sp = Math.sqrt(vx * vx + vy * vy + vz * vz);
	const ag = g < 0 ? -g : g;
	let d = pitchDistance(x, y, z);
	if (d > sp * (k > 1e-4 ? Math.min(tMax, 1 / k) : tMax) + .5 * ag * tMax * tMax) return -1;
	const bound = sp + ag * tMax + .001;
	const minStep = tMax / 14;
	let t = 0, tPrev = 0, dPrev = d;
	for (let i = 0; i < 16; i++) {
		const step = d > 0 ? d / bound : 0;
		t = Math.min(t + (step > minStep ? step : minStep), tMax);
		pathAt(x, y, z, vx, vy, vz, k, g, t);
		d = pitchDistance(Q[0], Q[1], Q[2]);
		if (d < 0 && d < dPrev - 1e-4) {
			if (dPrev <= 0) return tPrev;
			let a = tPrev, b = t;
			for (let j = 0; j < 4; j++) {
				const m = (a + b) * .5;
				pathAt(x, y, z, vx, vy, vz, k, g, m);
				if (pitchDistance(Q[0], Q[1], Q[2]) < 0) b = m;
				else a = m;
			}
			return a;
		}
		if (t >= tMax) return -1;
		tPrev = t;
		dPrev = d;
	}
	return -1;
}
var Particles = class {
	mesh;
	max;
	o = { ...DEFAULTS };
	time = 0;
	data;
	buf;
	geo;
	mat;
	head = 0;
	pending = 0;
	rangeA = {
		start: 0,
		count: 0
	};
	rangeB = {
		start: 0,
		count: 0
	};
	ends;
	top = 0;
	drawn = 0;
	lastTime = 0;
	constructor(atlas, max = 4096, sun) {
		this.max = max;
		this.data = new Float32Array(max * STRIDE);
		this.ends = new Float64Array(max);
		const g = quadGeometry();
		this.geo = g;
		this.buf = new InstancedInterleavedBuffer(this.data, STRIDE, 1);
		this.buf.setUsage(DynamicDrawUsage);
		[
			"aPosT",
			"aVelL",
			"aColor",
			"aSize",
			"aPhys",
			"aMisc",
			"aAxis",
			"aExtra",
			"aHit"
		].forEach((n, i) => g.setAttribute(n, new InterleavedBufferAttribute(this.buf, 4, i * 4)));
		g.instanceCount = max;
		this.mat = spriteMaterial(VERT$4, atlas, sun);
		this.mesh = new Mesh(g, this.mat);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = 8;
	}
	reset() {
		return Object.assign(this.o, DEFAULTS);
	}
	spawn(x, y, z, vx, vy, vz, life, size0, size1, r, g, b, a, sprite, mode = 0) {
		const o = this.o;
		const d = this.data;
		let tHit = 0, tRest = 0, hx = 0, hy = 0, hz = 0;
		if (o.hit > 0) {
			const th = firstHit(x, y, z, vx, vy, vz, o.drag, o.gravity, life);
			if (th >= 0) {
				if (o.hit < 2) life = th > .02 ? th : .02;
				else {
					pathAt(x, y, z, vx, vy, vz, o.drag, o.gravity, th);
					const px = Q[0], py = Q[1], pz = Q[2], qvx = Q[3], qvy = Q[4], qvz = Q[5];
					pitchNormal(px, py, pz);
					const nx = NRM[0], ny = NRM[1], nz = NRM[2];
					const vn = qvx * nx + qvy * ny + qvz * nz;
					const keep = .6;
					hx = (qvx - vn * nx) * keep - (vn < 0 ? vn : 0) * nx * o.bounce;
					hy = (qvy - vn * ny) * keep - (vn < 0 ? vn : 0) * ny * o.bounce;
					hz = (qvz - vn * nz) * keep - (vn < 0 ? vn : 0) * nz * o.bounce;
					tHit = th > 1e-4 ? th : 1e-4;
					const left = life - tHit;
					if (left > .02) {
						const t2 = firstHit(px + nx * .02, py + ny * .02, pz + nz * .02, hx, hy, hz, o.drag, o.gravity, left);
						if (t2 >= 0) {
							let flat = false;
							if (o.settle > 0) {
								pathAt(px, py, pz, hx, hy, hz, o.drag, o.gravity, t2);
								pitchNormal(Q[0], Q[1], Q[2]);
								flat = NRM[1] > .6;
							}
							if (flat) tRest = tHit + t2;
							else life = tHit + (t2 > .02 ? t2 : .02);
						}
					}
				}
			}
		}
		let i = this.head * STRIDE;
		d[i++] = x;
		d[i++] = y;
		d[i++] = z;
		d[i++] = this.time + o.delay;
		d[i++] = vx;
		d[i++] = vy;
		d[i++] = vz;
		d[i++] = life;
		d[i++] = r;
		d[i++] = g;
		d[i++] = b;
		d[i++] = a;
		d[i++] = size0;
		d[i++] = size1;
		d[i++] = o.rot;
		d[i++] = o.spin;
		d[i++] = o.drag;
		d[i++] = o.gravity;
		d[i++] = sprite;
		d[i++] = mode;
		d[i++] = o.additive;
		d[i++] = o.stretch;
		d[i++] = o.fadeIn;
		d[i++] = o.heat;
		if (mode === 0) {
			d[i++] = o.pull;
			d[i++] = 0;
			d[i++] = 0;
		} else {
			d[i++] = o.ax;
			d[i++] = o.ay;
			d[i++] = o.az;
		}
		d[i++] = o.turb;
		d[i++] = tRest;
		d[i++] = o.ease;
		d[i++] = o.fadePow;
		d[i++] = o.soft;
		d[i++] = hx;
		d[i++] = hy;
		d[i++] = hz;
		d[i++] = tHit;
		const h = this.head;
		this.ends[h] = Math.fround(this.time + o.delay) + Math.fround(life) + .01 + Math.abs(this.time) * 1e-6;
		if (h >= this.top) this.top = h + 1;
		if (h >= this.drawn) this.drawn = h + 1;
		this.head = (h + 1) % this.max;
		this.pending++;
	}
	flush(gain, pxAngle = .001) {
		this.mat.uniforms.uTime.value = this.time;
		this.mat.uniforms.uGain.value = gain;
		this.mat.uniforms.uPx.value = pxAngle;
		const now = this.time;
		if (now < this.lastTime) this.drawn = this.top;
		this.lastTime = now;
		let n = this.drawn;
		while (n > 0 && this.ends[n - 1] <= now) n--;
		this.drawn = n;
		this.geo.instanceCount = n > 0 ? n : 1;
		if (this.pending === 0) return;
		const ranges = this.buf.updateRanges;
		ranges.length = 0;
		if (this.pending < this.max) {
			const start = (this.head - this.pending + this.max) % this.max;
			const first = Math.min(this.pending, this.max - start);
			this.rangeA.start = start * STRIDE;
			this.rangeA.count = first * STRIDE;
			ranges.push(this.rangeA);
			if (first < this.pending) {
				this.rangeB.start = 0;
				this.rangeB.count = (this.pending - first) * STRIDE;
				ranges.push(this.rangeB);
			}
		}
		this.buf.needsUpdate = true;
		this.pending = 0;
	}
	clear() {
		this.data.fill(0);
		this.ends.fill(0);
		this.head = 0;
		this.top = 0;
		this.drawn = 0;
		this.pending = this.max;
	}
};
//#endregion
//#region src/games/boostball/engine/render/fx/blast.ts
var RING_VERT = `
attribute vec4 aPos; // centre, radius
attribute vec4 aNrm; // normal, band width (share of radius)
attribute vec4 aCol;
varying vec2 vP;
varying vec4 vCol;
varying float vBand;
varying vec3 vW;
void main() {
  vec3 n = normalize(aNrm.xyz + vec3(0.0, 1e-6, 0.0));
  vec3 tx = normalize(cross(n, abs(n.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 ty = cross(n, tx);
  vP = position.xy * 2.0;
  vCol = aCol;
  vBand = max(aNrm.w, 0.02);
  vec3 world = aPos.xyz + (tx * position.x + ty * position.y) * 2.0 * aPos.w;
  // (the ring lies a little above the surface it runs over)
  vW = world + n * 0.5;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;
var RING_FRAG = `
${FX_OUT}
uniform float uGain;
varying vec2 vP;
varying vec4 vCol;
varying float vBand;
varying vec3 vW;
${ARENA_GLSL}
void main() {
  float r = length(vP);
  float aa = max(fwidth(r), 1e-4);
  float lead = 1.0 - smoothstep(0.97 - aa, 0.97 + aa, r);
  float tail = pow(smoothstep(0.97 - vBand, 0.97, r), 2.6);
  // a ring never shows beyond the pitch's own surfaces
  float e = lead * tail * vCol.a * smoothstep(0.0, 0.4, arenaD(vW));
  if (!(e >= 0.003)) discard;
  // the front itself burns hot, the pressure behind it keeps the colour
  vec3 lin = vCol.rgb * (1.0 + 1.6 * pow(tail, 7.0)) * uGain;
  lin = fxOut(lin);
  gl_FragColor = vec4(lin * e, e * 0.2);
}
`;
var MAX_SHOCK = 32;
var SF = 15;
var Shocks = class {
	rings;
	s = /* @__PURE__ */ new Float32Array(480);
	next = 0;
	rPos;
	rNrm;
	rCol;
	rGeo;
	rMat;
	constructor() {
		const dyn = (n) => {
			const a = new InstancedBufferAttribute(new Float32Array(MAX_SHOCK * n), n);
			a.setUsage(DynamicDrawUsage);
			return a;
		};
		this.rGeo = new InstancedBufferGeometry();
		this.rGeo.setAttribute("position", new BufferAttribute(new Float32Array([
			-.5,
			-.5,
			0,
			.5,
			-.5,
			0,
			.5,
			.5,
			0,
			-.5,
			.5,
			0
		]), 3));
		this.rGeo.setIndex([
			0,
			1,
			2,
			0,
			2,
			3
		]);
		this.rPos = dyn(4);
		this.rNrm = dyn(4);
		this.rCol = dyn(4);
		this.rGeo.setAttribute("aPos", this.rPos);
		this.rGeo.setAttribute("aNrm", this.rNrm);
		this.rGeo.setAttribute("aCol", this.rCol);
		this.rMat = new ShaderMaterial({
			uniforms: {
				uGain: { value: 2 },
				uHdr: FX.hdr
			},
			defines: { ...SCENE_LIGHT },
			vertexShader: RING_VERT,
			fragmentShader: RING_FRAG,
			...FX_BLEND
		});
		this.rings = new Mesh(this.rGeo, this.rMat);
		this.rings.frustumCulled = false;
		this.rings.renderOrder = 6;
		this.clear();
	}
	add(time, delay, life, x, y, z, nx, ny, nz, r0, r1, band, r, g, b, a) {
		const s = this.s;
		let i = this.next * SF;
		this.next = (this.next + 1) % MAX_SHOCK;
		s[i++] = time + delay;
		s[i++] = life;
		s[i++] = x;
		s[i++] = y;
		s[i++] = z;
		s[i++] = nx;
		s[i++] = ny;
		s[i++] = nz;
		s[i++] = r0;
		s[i++] = r1;
		s[i++] = band;
		s[i++] = r;
		s[i++] = g;
		s[i++] = b;
		s[i++] = a;
	}
	clear() {
		this.s.fill(0);
		for (let i = 0; i < MAX_SHOCK; i++) this.s[i * SF] = -1e6;
	}
	update(time, gain) {
		const s = this.s;
		let nr = 0;
		const rp = this.rPos.array, rn = this.rNrm.array, rc = this.rCol.array;
		for (let k = 0; k < MAX_SHOCK; k++) {
			const i = k * SF;
			const life = s[i + 1];
			const age = time - s[i];
			if (life <= 0 || age < 0 || age >= life) continue;
			const t = age / life;
			const grow = 1 - Math.pow(1 - t, 3);
			rp[nr * 4] = s[i + 2];
			rp[nr * 4 + 1] = s[i + 3];
			rp[nr * 4 + 2] = s[i + 4];
			rp[nr * 4 + 3] = s[i + 8] + (s[i + 9] - s[i + 8]) * grow;
			rn[nr * 4] = s[i + 5];
			rn[nr * 4 + 1] = s[i + 6];
			rn[nr * 4 + 2] = s[i + 7];
			rn[nr * 4 + 3] = s[i + 10];
			rc[nr * 4] = s[i + 11];
			rc[nr * 4 + 1] = s[i + 12];
			rc[nr * 4 + 2] = s[i + 13];
			rc[nr * 4 + 3] = s[i + 14] * Math.pow(1 - t, 1.6);
			nr++;
		}
		if (nr === 0) {
			rp[0] = 0;
			rp[1] = 5;
			rp[2] = 0;
			rp[3] = 0;
			rn[0] = 0;
			rn[1] = 1;
			rn[2] = 0;
			rn[3] = .2;
			rc[3] = 0;
			nr = 1;
		}
		this.rGeo.instanceCount = nr;
		this.rPos.needsUpdate = this.rNrm.needsUpdate = this.rCol.needsUpdate = true;
		this.rMat.uniforms.uGain.value = gain;
	}
};
//#endregion
//#region src/games/boostball/engine/render/fx/boostatlas.ts
var BSP = {
	lickA: 0,
	lickB: 1,
	lickC: 2,
	lickD: 3,
	shard: 4,
	shard2: 5,
	star: 6,
	streak: 7,
	ringBroken: 8,
	ring: 9,
	puffA: 10,
	puffB: 11,
	core: 12,
	ember: 13,
	spark: 14,
	wisp: 15
};
var CELL = 256;
function noise2(period, seed) {
	const r = rng(seed);
	const g = new Float32Array(period * period);
	for (let i = 0; i < g.length; i++) g[i] = r();
	const at = (x, y) => g[(y % period + period) % period * period + (x % period + period) % period];
	return (x, y) => {
		const x0 = Math.floor(x), y0 = Math.floor(y);
		const fx = x - x0, fy = y - y0;
		const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
		const a = at(x0, y0), b = at(x0 + 1, y0), c = at(x0, y0 + 1), d = at(x0 + 1, y0 + 1);
		return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
	};
}
var fbm = (n, x, y) => n(x, y) * .55 + n(x * 2 + 17.3, y * 2 + 9.1) * .3 + n(x * 4 + 3.7, y * 4 + 21.4) * .15;
var ss = (a, b, x) => {
	const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};
var edge = (r) => 1 - ss(.88, .99, r);
var queue = null;
var prepared = null;
var lastPut = null;
function cell(img, index, fn) {
	if (queue) {
		queue.push(() => cellNow(img, index, fn));
		return;
	}
	cellNow(img, index, fn);
}
function cellNow(img, index, fn) {
	const W = CELL * 4;
	const ox = index % 4 * CELL, oy = Math.floor(index / 4) * CELL;
	const d = img.data;
	for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
		const u = (x + .5) / CELL * 2 - 1;
		const v = (y + .5) / CELL * 2 - 1;
		const r = Math.sqrt(u * u + v * v);
		const [b, a] = fn(u, v, r, Math.atan2(v, u));
		const i = ((oy + y) * W + ox + x) * 4;
		d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(1, b)) * 255;
		d[i + 3] = Math.max(0, Math.min(1, a * edge(r))) * 255;
	}
}
function lick(seed, fork, bend, tear) {
	const n = noise2(8, seed);
	return (u, v) => {
		const t = (u + .7) / 1.62;
		if (t < -.15 || t > 1.02) return [0, 0];
		const yv = v - bend * t * t * .55 - (n(t * 3, 1.7) - .5) * .18 * t;
		const root = t < 0 ? Math.sqrt(Math.max(0, 1 - (t / .15) ** 2)) : 1;
		let w = .4 * Math.pow(Math.max(0, 1 - t), .75) * Math.min(1, (t + .15) / .25) * root;
		w *= .85 + (fbm(n, t * 4 + 3, yv * 3) - .5) * .7;
		let ay = Math.abs(yv);
		if (fork > 0 && t > .45) ay = Math.abs(ay - fork * (t - .45) * .5);
		const inside = w - ay;
		let a = ss(-.012, .012, inside);
		if (tear > 0) {
			const hole = Math.hypot((t - .55) / .12, yv / (.08 + .04 * n(2, 2))) < 1 ? 1 : 0;
			a *= 1 - hole * tear;
		}
		return [.55 + .45 * (ss(0, .5, inside / Math.max(w, .001)) * (1 - ss(.2, .85, t))) + .15 * (1 - t), a];
	};
}
async function prepareBoostAtlas(breathe) {
	queue = [];
	let t;
	try {
		t = makeBoostAtlas();
	} finally {
		const q = queue;
		queue = null;
		for (const f of q) {
			f();
			await breathe();
		}
	}
	lastPut?.();
	t.needsUpdate = true;
	prepared = t;
}
function makeBoostAtlas() {
	if (prepared) {
		const t = prepared;
		prepared = null;
		return t;
	}
	const c = document.createElement("canvas");
	c.width = c.height = CELL * 4;
	const g = c.getContext("2d");
	const img = g.createImageData(c.width, c.height);
	lastPut = () => g.putImageData(img, 0, 0);
	cell(img, BSP.lickA, lick(11, 0, 0, 0));
	cell(img, BSP.lickB, lick(23, .55, .15, 0));
	cell(img, BSP.lickC, lick(37, 0, .6, 0));
	cell(img, BSP.lickD, lick(53, .25, -.35, 1));
	const tri = (seed, sides) => {
		const r = rng(seed);
		const pts = [];
		for (let i = 0; i < sides; i++) {
			const a = i / sides * Math.PI * 2 + (r() - .5) * .8;
			const rad = .45 + r() * .4;
			pts.push(Math.cos(a) * rad, Math.sin(a) * rad * (.45 + r() * .3));
		}
		return (u, v) => {
			let inside = true, minD = 9;
			for (let i = 0; i < sides; i++) {
				const ax = pts[i * 2], ay = pts[i * 2 + 1];
				const bx = pts[(i + 1) % sides * 2], by = pts[(i + 1) % sides * 2 + 1];
				const ex = bx - ax, ey = by - ay;
				const d = (ex * (v - ay) - ey * (u - ax)) / Math.hypot(ex, ey);
				if (d < 0) inside = false;
				if (d < minD) minD = d;
			}
			const a = inside ? ss(0, .02, minD) : 0;
			return [.7 + .3 * (1 - ss(0, .12, minD)) - .15 * v, a];
		};
	};
	cell(img, BSP.shard, tri(71, 3));
	cell(img, BSP.shard2, tri(97, 4));
	cell(img, BSP.star, (u, v, r) => {
		const au = Math.abs(u), av = Math.abs(v);
		const s1 = ss(.02, 0, av - .07 * Math.pow(Math.max(0, 1 - au), 2.2));
		const s2 = ss(.02, 0, au - .07 * Math.pow(Math.max(0, 1 - av), 2.2));
		const core = ss(.2, .1, r);
		return [1, Math.max(s1, s2, core)];
	});
	cell(img, BSP.streak, (u, v) => {
		const w = .12 * Math.pow(Math.max(0, 1 - u * u), 1.2);
		return [1, ss(.015, -.005, Math.abs(v) - w)];
	});
	{
		const n = noise2(16, 5);
		cell(img, BSP.ringBroken, (_u, _v, r, ang) => {
			const t = (ang / (Math.PI * 2) + .5) * 16;
			const k = n(t, .5);
			const w = .025 + .05 * k;
			const d = Math.abs(r - .78 - (n(t * 2, 3.5) - .5) * .06);
			const arc = ss(.36, .42, k);
			return [1, ss(w, w * .6, d) * arc];
		});
	}
	cell(img, BSP.ring, (_u, _v, r) => {
		const d = Math.abs(r - .79);
		return [1, ss(.035, .02, d) + Math.exp(-d * d * 300) * .25 * (r < .79 ? 1 : 0)];
	});
	for (let k = 0; k < 2; k++) {
		const n = noise2(16, 201 + k * 31);
		cell(img, BSP.puffA + k, (u, v, r) => {
			const big = fbm(n, u * 2.2 + 8, v * 2.2 + 8);
			const fine = fbm(n, u * 5 + 3, v * 5 + 11);
			const body = 1 - r * (.95 + (big - .5) * 1.6);
			return [.62 + .3 * (-v * .5 + .5) + (fine - .5) * .35, ss(0, .5, body) * (.7 + fine * .5)];
		});
	}
	cell(img, BSP.core, (_u, _v, r) => [1, Math.max(ss(.36, .3, r), Math.exp(-r * r * 6) * .5)]);
	{
		const n = noise2(8, 9);
		cell(img, BSP.ember, (u, v, r) => {
			const w = .4 + (n(u * 2 + 4, v * 2 + 4) - .5) * .4;
			return [1, ss(w, w - .08, r) + Math.exp(-r * r * 5) * .2];
		});
	}
	cell(img, BSP.spark, (_u, _v, r) => [1, ss(.3, .18, r) + Math.exp(-r * r * 8) * .25]);
	{
		const n = noise2(8, 77);
		cell(img, BSP.wisp, (u, v) => {
			const t = (u + .9) / 1.8;
			const y = v - Math.sin(t * 5.5 + .6) * .22 * t - (n(t * 4, .5) - .5) * .15;
			const w = .09 * Math.sin(Math.PI * Math.max(0, Math.min(1, t))) * (.7 + n(t * 6, 3) * .6);
			return [.8, ss(.02, -.01, Math.abs(y) - w)];
		});
	}
	g.putImageData(img, 0, 0);
	const t = new CanvasTexture(c);
	t.colorSpace = "";
	t.generateMipmaps = true;
	t.minFilter = LinearMipmapLinearFilter;
	t.magFilter = LinearFilter;
	t.anisotropy = 4;
	t.premultiplyAlpha = false;
	return t;
}
//#endregion
//#region src/games/boostball/engine/render/fx/exhaust.ts
var VERT$3 = `
attribute vec4 aCol; // colour (scene light), strength
attribute vec4 aPar; // age 0..1, parcel coordinate, heat (supersonic), seed
attribute vec3 aEdge; // the colour of the band's edges
varying vec2 vUv;
varying vec4 vCol;
varying vec4 vPar;
varying vec3 vEdge;
void main() {
  vUv = uv;
  vCol = aCol;
  vEdge = aEdge;
  vPar = aPar;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`;
var FRAG$3 = `
${FX_OUT}
uniform float uGain;
uniform sampler2D uNoise;
varying vec2 vUv;
varying vec4 vCol;
varying vec4 vPar;
varying vec3 vEdge;
void main() {
  float x = vUv.x * 2.0 - 1.0;
  float age = vPar.x;
  float te = vPar.y;
  float heat = vPar.z;
  float seed = vPar.w;
  float n1 = texture2D(uNoise, vec2(x * 0.32 + seed, te * 2.1)).r;
  float n2 = texture2D(uNoise, vec2(x * 0.75 - seed * 1.7, te * 4.7 + 0.31)).g;
  float n3 = texture2D(uNoise, vec2(seed * 3.0 + x * 0.1, te * 13.7)).b;
  // the band: ragged hard edges that close in as the gas cools, splitting it into strands
  float ax = abs(x + (n3 - 0.5) * 0.35 * age);
  float body = (1.0 - ax) * 0.8 + (n1 - 0.5) * (0.55 + 0.9 * age) + (n2 - 0.5) * 0.5 * age;
  float cut = 0.1 + age * 0.72;
  float band = smoothstep(cut, cut + 0.05, body);
  // a second, brighter layer inside it with its own hard edge
  float inner = smoothstep(cut + 0.22, cut + 0.27, body);
  // the core: a hot line down the middle that breaks into dashes further out
  float cx = abs(x + (n2 - 0.5) * 0.5 * age);
  float dash = smoothstep(0.3 + age * 0.8, 0.36 + age * 0.8, n1 * 0.6 + n3 * 0.6 + heat * 0.08);
  float core = smoothstep(0.24 + 0.1 * heat, 0.12 + 0.06 * heat, cx) * dash * (1.0 - age * 0.6);
  float e = max(band * (0.78 - 0.4 * age), core) * vCol.a;
  if (!(e >= 0.004)) discard;
  vec3 col = vCol.rgb;
  float top = max(col.r, max(col.g, col.b));
  // the core runs white-hot with the team's tint; the band is the team's colour inside, its deep shade at the edges
  vec3 hot = mix(col, vec3(top), 0.6) * (1.8 + 0.5 * heat);
  vec3 lin = mix(mix(vEdge, col, inner), hot, clamp(core * 1.3, 0.0, 1.0)) * uGain;
  gl_FragColor = vec4(fxOut(lin) * e, e * 0.75);
}
`;
var Exhaust = class {
	mesh;
	life;
	width;
	hot;
	cool;
	seed;
	count;
	S;
	every = 1 / 75;
	px;
	py;
	pz;
	vx;
	vy;
	vz;
	tm;
	wt;
	ht;
	sx;
	sy;
	sz;
	head;
	on;
	idle;
	lastPush;
	edge;
	pos;
	col;
	par;
	edg;
	posAttr;
	colAttr;
	parAttr;
	edgAttr;
	mat;
	drag = 7;
	constructor(noise, count, samples) {
		this.count = count;
		this.S = samples;
		const n = count * samples;
		this.px = new Float32Array(n);
		this.py = new Float32Array(n);
		this.pz = new Float32Array(n);
		this.vx = new Float32Array(n);
		this.vy = new Float32Array(n);
		this.vz = new Float32Array(n);
		this.sx = new Float32Array(n);
		this.sy = new Float32Array(n);
		this.sz = new Float32Array(n);
		this.tm = new Float32Array(n).fill(-1e6);
		this.wt = new Float32Array(n);
		this.ht = new Float32Array(n);
		this.head = new Int32Array(count);
		this.on = new Uint8Array(count);
		this.idle = new Uint8Array(count);
		this.lastPush = new Float32Array(count).fill(-1e6);
		this.life = new Float32Array(count).fill(.2);
		this.width = new Float32Array(count).fill(.15);
		this.hot = new Float32Array(count * 3).fill(1);
		this.cool = new Float32Array(count * 3).fill(1);
		this.edge = new Float32Array(count * 3).fill(.5);
		this.edg = new Float32Array(n * 2 * 3);
		this.seed = new Float32Array(count);
		for (let i = 0; i < count; i++) this.seed[i] = i * .618034 % 1;
		this.pos = new Float32Array(n * 2 * 3);
		this.col = new Float32Array(n * 2 * 4);
		this.par = new Float32Array(n * 2 * 4);
		const uv = new Float32Array(n * 2 * 2);
		const index = [];
		for (let r = 0; r < count; r++) for (let j = 0; j < samples; j++) {
			const v = (r * samples + j) * 2;
			uv[v * 2] = 0;
			uv[v * 2 + 1] = j / (samples - 1);
			uv[v * 2 + 2] = 1;
			uv[v * 2 + 3] = j / (samples - 1);
			if (j < samples - 1) index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
		}
		const g = new BufferGeometry();
		this.posAttr = new BufferAttribute(this.pos, 3).setUsage(DynamicDrawUsage);
		this.colAttr = new BufferAttribute(this.col, 4).setUsage(DynamicDrawUsage);
		this.parAttr = new BufferAttribute(this.par, 4).setUsage(DynamicDrawUsage);
		g.setAttribute("position", this.posAttr);
		g.setAttribute("aCol", this.colAttr);
		g.setAttribute("aPar", this.parAttr);
		this.edgAttr = new BufferAttribute(this.edg, 3).setUsage(DynamicDrawUsage);
		g.setAttribute("aEdge", this.edgAttr);
		g.setAttribute("uv", new BufferAttribute(uv, 2));
		g.setIndex(index);
		this.mat = new ShaderMaterial({
			uniforms: {
				uGain: { value: 2 },
				uHdr: FX.hdr,
				uNoise: { value: noise }
			},
			defines: { ...SCENE_LIGHT },
			vertexShader: VERT$3,
			fragmentShader: FRAG$3,
			...FX_BLEND
		});
		this.mesh = new Mesh(g, this.mat);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = 6;
	}
	push(r, t, x, y, z, vx, vy, vz, sx, sy, sz, w, h) {
		const hd = (this.head[r] + 1) % this.S;
		this.head[r] = hd;
		this.set(r * this.S + hd, t, x, y, z, vx, vy, vz, sx, sy, sz, w, h);
	}
	set(i, t, x, y, z, vx, vy, vz, sx, sy, sz, w, h) {
		this.px[i] = x;
		this.py[i] = y;
		this.pz[i] = z;
		this.vx[i] = vx;
		this.vy[i] = vy;
		this.vz[i] = vz;
		this.sx[i] = sx;
		this.sy[i] = sy;
		this.sz[i] = sz;
		this.tm[i] = t;
		this.wt[i] = w;
		this.ht[i] = h;
	}
	feed(r, x, y, z, vx, vy, vz, sx, sy, sz, w, heat, time) {
		if (w > 0) {
			this.idle[r] = 0;
			if (!this.on[r]) {
				this.push(r, time, x, y, z, vx, vy, vz, sx, sy, sz, 0, heat);
				this.push(r, time, x, y, z, vx, vy, vz, sx, sy, sz, w, heat);
				this.on[r] = 1;
				this.lastPush[r] = time;
				return;
			}
			this.set(r * this.S + this.head[r], time, x, y, z, vx, vy, vz, sx, sy, sz, w, heat);
			if (time - this.lastPush[r] >= this.every) {
				this.push(r, time, x, y, z, vx, vy, vz, sx, sy, sz, w, heat);
				this.lastPush[r] = time;
			}
		} else if (this.on[r]) {
			const i = r * this.S + this.head[r];
			this.push(r, this.tm[i], this.px[i], this.py[i], this.pz[i], this.vx[i], this.vy[i], this.vz[i], this.sx[i], this.sy[i], this.sz[i], 0, this.ht[i]);
			this.on[r] = 0;
		}
	}
	clear() {
		this.tm.fill(-1e6);
		this.wt.fill(0);
		this.on.fill(0);
		this.idle.fill(0);
	}
	build(cx, cy, cz, time, gain) {
		const S = this.S, k = this.drag;
		const pos = this.pos, col = this.col, par = this.par;
		for (let r = 0; r < this.count; r++) {
			if (this.idle[r]) continue;
			const base = r * S;
			const life = this.life[r];
			if (!this.on[r] && time - this.tm[base + this.head[r]] >= life) this.idle[r] = 1;
			const halfW = this.width[r] * .5;
			const hr = this.hot[r * 3], hg = this.hot[r * 3 + 1], hb = this.hot[r * 3 + 2];
			const cr = this.cool[r * 3], cg = this.cool[r * 3 + 1], cb = this.cool[r * 3 + 2];
			const seed = this.seed[r];
			const er = this.edge[r * 3], eg = this.edge[r * 3 + 1], eb = this.edge[r * 3 + 2];
			let lx = 0, ly = 0, lz = 0, ltx = 0, lty = 0, ltz = 1;
			let prevX = 0, prevY = 0, prevZ = 0;
			for (let j = 0; j < S; j++) {
				const i = base + (this.head[r] - j + S * 2) % S;
				const t = time - this.tm[i];
				const live = t < life && t >= 0;
				const a01 = live ? t / life : 1;
				let x = lx, y = ly, z = lz;
				if (live || j === 0) {
					const tt = t > 0 ? t : 0;
					const f = (1 - Math.exp(-k * tt)) / k;
					const te = this.tm[i];
					const curl = .55 * tt * tt * 6;
					const cs = Math.sin(te * 11.3 + seed * 40) * .7 + Math.sin(te * 29.1 + seed * 13) * .3;
					x = this.px[i] + this.vx[i] * f + this.sx[i] * cs * curl;
					y = this.py[i] + this.vy[i] * f + this.sy[i] * cs * curl + .6 * tt * tt;
					z = this.pz[i] + this.vz[i] * f + this.sz[i] * cs * curl;
				}
				let tx = j > 0 ? prevX - x : ltx, ty = j > 0 ? prevY - y : lty, tz = j > 0 ? prevZ - z : ltz;
				if (tx * tx + ty * ty + tz * tz < 1e-8) {
					tx = ltx;
					ty = lty;
					tz = ltz;
				}
				ltx = tx;
				lty = ty;
				ltz = tz;
				prevX = x;
				prevY = y;
				prevZ = z;
				lx = x;
				ly = y;
				lz = z;
				const vx = cx - x, vy = cy - y, vz = cz - z;
				let ox = ty * vz - tz * vy, oy = tz * vx - tx * vz, oz = tx * vy - ty * vx;
				const ol = Math.sqrt(ox * ox + oy * oy + oz * oz);
				if (ol > 1e-6) {
					ox /= ol;
					oy /= ol;
					oz /= ol;
				} else {
					ox = 1;
					oy = 0;
					oz = 0;
				}
				const hw = halfW * (.6 + 1.4 * a01);
				const v = (base + j) * 2;
				pos[v * 3] = x - ox * hw;
				pos[v * 3 + 1] = y - oy * hw;
				pos[v * 3 + 2] = z - oz * hw;
				pos[v * 3 + 3] = x + ox * hw;
				pos[v * 3 + 4] = y + oy * hw;
				pos[v * 3 + 5] = z + oz * hw;
				const dc = Math.sqrt(vx * vx + vy * vy + vz * vz);
				const near = dc < .6 ? 0 : dc > 2 ? 1 : (dc - .6) / 1.4;
				const fade = 1 - a01;
				const a = live ? this.wt[i] * Math.min(1, fade * 2.2) * (j === 0 ? .35 : 1) * near : 0;
				const r1 = hr + (cr - hr) * a01, g1 = hg + (cg - hg) * a01, b1 = hb + (cb - hb) * a01;
				col[v * 4] = r1;
				col[v * 4 + 1] = g1;
				col[v * 4 + 2] = b1;
				col[v * 4 + 3] = a;
				col[v * 4 + 4] = r1;
				col[v * 4 + 5] = g1;
				col[v * 4 + 6] = b1;
				col[v * 4 + 7] = a;
				const pc = this.tm[i] % 512;
				const ec = 1 - .45 * a01;
				this.edg[v * 3] = er * ec;
				this.edg[v * 3 + 1] = eg * ec;
				this.edg[v * 3 + 2] = eb * ec;
				this.edg[v * 3 + 3] = er * ec;
				this.edg[v * 3 + 4] = eg * ec;
				this.edg[v * 3 + 5] = eb * ec;
				par[v * 4] = a01;
				par[v * 4 + 1] = pc;
				par[v * 4 + 2] = this.ht[i];
				par[v * 4 + 3] = seed;
				par[v * 4 + 4] = a01;
				par[v * 4 + 5] = pc;
				par[v * 4 + 6] = this.ht[i];
				par[v * 4 + 7] = seed;
			}
		}
		this.posAttr.needsUpdate = true;
		this.colAttr.needsUpdate = true;
		this.parAttr.needsUpdate = true;
		this.edgAttr.needsUpdate = true;
		this.mat.uniforms.uGain.value = gain;
	}
};
//#endregion
//#region src/games/boostball/engine/render/fx/flames.ts
var VERT$2 = `
uniform float uTime;
uniform sampler2D uNoise;
attribute vec4 aFl; // power, seed, surge (0..1: supersonic), layer (0 flame, 1 core)
attribute vec3 aColA;
attribute vec3 aColB;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vV;
varying vec3 vColA;
varying vec3 vColB;
varying vec4 vFl;
varying vec3 vAxis;
void main() {
  float v = uv.y;
  float power = aFl.x;
  float seed = aFl.y;
  float surge = aFl.z;
  float core = aFl.w;
  vUv = uv; vN = vec3(1.0, 0.0, 0.0); vV = vec3(0.0, 0.0, 1.0); vAxis = vec3(0.0, 1.0, 0.0);
  vColA = aColA; vColB = aColB; vFl = aFl;
  if (power < 0.004) {
    gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
    return;
  }
  float a = uv.x * 6.2831853;
  // length flickers frame to frame; the tongues run down the flame and twist slowly
  float f1 = texture2D(uNoise, vec2(uTime * 2.3 + seed, seed * 3.1 + core * 0.5)).r;
  float f2 = texture2D(uNoise, vec2(uTime * 7.9 + seed * 5.0, 0.37 + seed)).g;
  float lenK = 0.8 + 0.32 * f1 + 0.16 * f2;
  float tw = uv.x + uTime * 0.35 + seed;
  float t1 = texture2D(uNoise, vec2(tw * 3.0, v * 0.9 - uTime * 5.3 + seed)).r;
  float t2 = texture2D(uNoise, vec2(tw * 6.0 - seed, v * 2.2 - uTime * 9.7)).b;
  float tongue = (t1 - 0.5) * 1.5 + (t2 - 0.5) * 0.8;
  float rad = 1.0 + tongue * (0.12 + 0.95 * v) * (1.0 - core);
  // shock diamonds pinch the core
  float dn = 3.0 + 2.0 * surge;
  rad *= mix(1.0, 0.62 + 0.38 * abs(cos(v * 3.14159 * dn)), core);
  // the tip whips about
  vec2 sway = vec2(texture2D(uNoise, vec2(uTime * 3.1 + seed, 0.8)).r, texture2D(uNoise, vec2(0.6, uTime * 3.4 + seed)).g) - 0.5;
  sway *= v * v * 1.6 * (1.0 - core);
  vec3 p = vec3(position.x * rad + sway.x, position.y * lenK, position.z * rad + sway.y);
  vec4 world = instanceMatrix * vec4(p, 1.0);
  vec3 nl = vec3(cos(a), 0.0, sin(a));
  vN = mat3(instanceMatrix) * nl;
  vV = cameraPosition - world.xyz;
  vAxis = mat3(instanceMatrix) * vec3(0.0, 1.0, 0.0);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;
var FRAG$2 = `
${FX_OUT}
uniform float uTime;
uniform float uGain;
uniform sampler2D uNoise;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vV;
varying vec3 vColA;
varying vec3 vColB;
varying vec4 vFl;
varying vec3 vAxis;
void main() {
  float power = vFl.x;
  if (power < 0.004) discard;
  float along = clamp(vUv.y, 0.0, 1.0);
  float seed = vFl.y;
  float surge = vFl.z;
  float isCore = vFl.w;
  vec3 view = normalize(vV);
  float al = length(vAxis), nl = length(vN);
  vec3 axis = al > 1e-6 ? vAxis / al : vec3(0.0, 1.0, 0.0);
  vec3 nrm = nl > 1e-6 ? vN / nl : vec3(1.0, 0.0, 0.0);
  float endOn = abs(dot(view, axis));
  // how much gas the eye looks through here: most through the middle, all of it end on
  float thick = clamp(abs(dot(nrm, view)) + endOn * endOn * 0.85, 0.0, 1.0);
  float n1 = texture2D(uNoise, vec2(vUv.x * 3.0 + seed, along * 0.8 - uTime * 6.1)).r;
  float n2 = texture2D(uNoise, vec2(vUv.x * 7.0 - seed, along * 2.0 - uTime * 11.3)).g;
  float n = n1 * 0.6 + n2 * 0.4;
  vec3 col;
  float e;
  if (isCore > 0.5) {
    // white-hot, with brighter knots where the shock diamonds stand
    float dn = 3.0 + 2.0 * surge;
    float knot = pow(abs(cos(along * 3.14159 * dn + 1.5708)), 4.0);
    float tip = smoothstep(1.0, 0.55, along);
    float body = smoothstep(along * 1.1 - 0.25, along * 1.1 - 0.15, n + (1.0 - along) * 0.5);
    col = mix(vec3(1.0), vColA, 0.22 - 0.1 * surge) * (2.2 + 1.2 * knot + 1.0 * surge);
    // a hard silhouette: the core is a solid shape, not a glow
    e = smoothstep(0.28, 0.42, thick) * tip * body;
  } else {
    // the flame: solid at the root, torn into tongues with hard edges towards the tip
    float th = along * 1.08 - 0.1;
    float body = smoothstep(th - 0.035, th + 0.035, n * 0.95 + (1.0 - along) * 0.42);
    float heat = pow(1.0 - along, 1.5);
    float inner = pow(thick, 3.5);
    vec3 cOuter = mix(vColB, vColA, smoothstep(0.05, 0.6, heat));
    vec3 cInner = mix(vColA, vec3(1.0), 0.28) * 1.35;
    col = mix(cOuter * (0.75 + 0.45 * heat), cInner, inner * (0.4 + 0.6 * heat));
    // a crisp bright lip where the gas leaves the port
    col += vec3(0.5) * smoothstep(0.1, 0.0, along) * inner;
    e = clamp((0.42 + 0.58 * pow(thick, 1.2)) * body * (0.72 + 0.28 * heat), 0.0, 1.0);
  }
  e *= min(power, 1.0);
  if (!(e >= 0.004)) discard;
  vec3 lin = fxOut(col * uGain);
  gl_FragColor = vec4(lin * e, e * 0.85);
}
`;
var Flames = class {
	mesh;
	max;
	fl;
	colA;
	colB;
	mat;
	m = new Matrix4();
	constructor(noise, max) {
		this.max = max;
		const rings = 28, seg = 22;
		const pos = [], uv = [], idx = [];
		for (let j = 0; j <= rings; j++) {
			const v = j / rings;
			const s = Math.min(1, v / .12);
			const r = (.72 + .28 * s * s * (3 - 2 * s)) * Math.pow(1 - v, .8);
			for (let i = 0; i <= seg; i++) {
				const a = i / seg * Math.PI * 2;
				pos.push(Math.cos(a) * r, v, Math.sin(a) * r);
				uv.push(i / seg, v);
			}
		}
		for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
			const a = j * 23 + i, b = a + seg + 1;
			idx.push(a, b, a + 1, a + 1, b, b + 1);
		}
		const g = new BufferGeometry();
		g.setAttribute("position", new Float32BufferAttribute(pos, 3));
		g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
		g.setIndex(idx);
		const n = max * 2;
		this.fl = new InstancedBufferAttribute(new Float32Array(n * 4), 4);
		this.colA = new InstancedBufferAttribute(new Float32Array(n * 3), 3);
		this.colB = new InstancedBufferAttribute(new Float32Array(n * 3), 3);
		for (const a of [
			this.fl,
			this.colA,
			this.colB
		]) a.setUsage(DynamicDrawUsage);
		for (let i = 0; i < max; i++) this.fl.array[(max + i) * 4 + 3] = 1;
		g.setAttribute("aFl", this.fl);
		g.setAttribute("aColA", this.colA);
		g.setAttribute("aColB", this.colB);
		this.mat = new ShaderMaterial({
			uniforms: {
				uTime: { value: 0 },
				uGain: { value: 2 },
				uNoise: { value: noise },
				uHdr: FX.hdr
			},
			defines: { ...SCENE_LIGHT },
			vertexShader: VERT$2,
			fragmentShader: FRAG$2,
			...FX_BLEND
		});
		this.mesh = new InstancedMesh(g, this.mat, n);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = 7;
		this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
		for (let i = 0; i < n; i++) this.mesh.setMatrixAt(i, this.m.identity());
	}
	put(i, px, py, pz, ax, ay, az, sx, sy, sz, radius, length) {
		const ux = ay * sz - az * sy, uy = az * sx - ax * sz, uz = ax * sy - ay * sx;
		this.m.set(sx * radius, ax * length, ux * radius, px, sy * radius, ay * length, uy * radius, py, sz * radius, az * length, uz * radius, pz, 0, 0, 0, 1);
		this.mesh.setMatrixAt(i, this.m);
	}
	set(i, px, py, pz, ax, ay, az, sx, sy, sz, radius, length, coreR, coreL, power, seed, a, b, surge) {
		this.put(i, px, py, pz, ax, ay, az, sx, sy, sz, radius, length);
		this.put(this.max + i, px, py, pz, ax, ay, az, sx, sy, sz, radius * coreR, length * coreL);
		const f = this.fl.array;
		const ca = this.colA.array, cb = this.colB.array;
		for (let k = 0; k < 2; k++) {
			const j = k ? this.max + i : i;
			f[j * 4] = power;
			f[j * 4 + 1] = seed + k * .37;
			f[j * 4 + 2] = surge;
			ca[j * 3] = a[0];
			ca[j * 3 + 1] = a[1];
			ca[j * 3 + 2] = a[2];
			cb[j * 3] = b[0];
			cb[j * 3 + 1] = b[1];
			cb[j * 3 + 2] = b[2];
		}
	}
	off(i) {
		const f = this.fl.array;
		f[i * 4] = 0;
		f[(this.max + i) * 4] = 0;
	}
	end(time, gain) {
		this.mat.uniforms.uTime.value = time;
		this.mat.uniforms.uGain.value = gain;
		this.mesh.instanceMatrix.needsUpdate = true;
		this.fl.needsUpdate = true;
		this.colA.needsUpdate = true;
		this.colB.needsUpdate = true;
	}
};
//#endregion
//#region src/games/boostball/engine/render/fx/boost.ts
var S$2 = .5;
var smooth01 = (x) => {
	const t = x < 0 ? 0 : x > 1 ? 1 : x;
	return t * t * (3 - 2 * t);
};
var PORT_F = -.526;
var PORT_R = .182;
var PORT_U = .133;
var clamp01$2 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
var GAS = [
	[
		.8,
		.86,
		.26
	],
	[
		.62,
		.7,
		.2
	],
	[
		.5,
		.52,
		.17
	],
	[
		.88,
		.9,
		.48
	]
];
var Boost = class {
	flames;
	trails;
	parts;
	objects;
	max;
	rnd = rng(7351);
	q = 1;
	time = 0;
	pow;
	surge;
	ignT;
	cutT;
	ringT;
	acc;
	seed;
	heat;
	hot;
	gas;
	gasAt;
	px = 0;
	py = 0;
	pz = 0;
	fx = 0;
	fy = 0;
	fz = 1;
	rx = 1;
	ry = 0;
	rz = 0;
	ux = 0;
	uy = 1;
	uz = 0;
	ox = 0;
	oy = 0;
	oz = 0;
	crx = 1;
	cry = 0;
	crz = 0;
	cux = 0;
	cuy = 1;
	cuz = 0;
	constructor(noise, maxCars, sun) {
		this.max = maxCars;
		this.flames = new Flames(noise, maxCars * 2);
		this.trails = new Exhaust(noise, maxCars * 2, 28);
		this.parts = new Particles(makeBoostAtlas(), 3072, sun);
		this.parts.mesh.renderOrder = 8;
		this.objects = [
			this.trails.mesh,
			this.flames.mesh,
			this.parts.mesh
		];
		this.pow = new Float32Array(maxCars);
		this.surge = new Float32Array(maxCars);
		this.ignT = new Float32Array(maxCars).fill(-10);
		this.cutT = new Float32Array(maxCars).fill(-10);
		this.ringT = new Float32Array(maxCars).fill(-10);
		this.acc = new Float32Array(maxCars * 6);
		this.seed = new Float32Array(maxCars * 2);
		this.heat = new Float32Array(maxCars);
		this.hot = new Float32Array(maxCars);
		this.gas = new Uint8Array(maxCars);
		this.gasAt = new Float32Array(maxCars * 3);
		for (let i = 0; i < this.seed.length; i++) this.seed[i] = this.rnd() * 10;
	}
	reset() {
		this.clear();
		this.pow.fill(0);
		this.surge.fill(0);
		this.acc.fill(0);
		this.ignT.fill(-10);
		this.cutT.fill(-10);
		this.ringT.fill(-10);
		this.heat.fill(0);
		this.hot.fill(0);
	}
	clear() {
		this.parts.clear();
		this.trails.clear();
	}
	setPose(pos, m) {
		this.px = pos.x * S$2;
		this.py = pos.z * S$2;
		this.pz = pos.y * S$2;
		this.fx = m[0];
		this.fy = m[6];
		this.fz = m[3];
		this.rx = m[1];
		this.ry = m[7];
		this.rz = m[4];
		this.ux = m[2];
		this.uy = m[8];
		this.uz = m[5];
	}
	local(f, r, u) {
		this.ox = this.px + this.fx * f + this.rx * r + this.ux * u;
		this.oy = this.py + this.fy * f + this.ry * r + this.uy * u;
		this.oz = this.pz + this.fz * f + this.rz * r + this.uz * u;
	}
	port(car, side) {
		const c = car.config;
		if (this.gas[car.id]) {
			const a = car.id * 3;
			this.local(this.gasAt[a], this.gasAt[a + 1] + side * .04, this.gasAt[a + 2]);
			return;
		}
		if (c.name === "hatch") this.local(PORT_F, side * PORT_R, PORT_U);
		else this.local((c.hitboxOffset[0] - c.hitboxSize[0] * .5) * .01 - .05, side * c.hitboxSize[1] * .0021, (c.hitboxOffset[2] - c.hitboxSize[2] * .5) * .01 + .12);
	}
	count(slot, perSecond, dt) {
		const a = this.acc[slot] + perSecond * dt;
		const n = Math.floor(a);
		this.acc[slot] = a - n;
		return n;
	}
	jetAngle(dx, dy, dz) {
		const sx = dx * this.crx + dy * this.cry + dz * this.crz;
		const sy = dx * this.cux + dy * this.cuy + dz * this.cuz;
		const l = Math.sqrt(sx * sx + sy * sy);
		const a = Math.atan2(sy, sx);
		return l < .35 ? a + (this.rnd() - .5) * 6.283 * (1 - l / .35) : a;
	}
	licks(n, vx, vy, vz, T, k, speedMul, back) {
		const P = this.parts, o = P.reset(), R = this.rnd;
		const dx = -this.fx, dy = -this.fy, dz = -this.fz;
		o.hit = HIT.pass;
		o.additive = .88;
		o.ease = 1.6;
		o.fadePow = 1.4;
		o.heat = .35;
		o.drag = 6;
		const base = this.jetAngle(dx, dy, dz);
		for (let i = 0; i < n; i++) {
			const sp = (6 + R() * 6) * speedMul;
			const jx = (R() - .5) * 1.6, jy = (R() - .5) * 1.6, jz = (R() - .5) * 1.6;
			const at = .06 + R() * .2 * k;
			const lag = back * R();
			o.rot = base + (R() - .5) * .7;
			o.spin = (R() - .5) * 6;
			const hot = R() < .5;
			const c = hot ? T.flameA : T.main;
			const w = hot ? .45 : .1;
			const life = .05 + R() * .07 * (.6 + .4 * k);
			const s0 = (.07 + R() * .07) * k, s1 = (.13 + R() * .15) * k;
			P.spawn(this.ox + dx * at - vx * lag, this.oy + dy * at - vy * lag, this.oz + dz * at - vz * lag, vx * .92 + dx * sp + jx, vy * .92 + dy * sp + jy, vz * .92 + dz * sp + jz, life, s0, s1, c[0] + w, c[1] + w, c[2] + w, .85, BSP.lickA + (i & 3));
		}
	}
	sparks(n, vx, vy, vz, T, speed, back) {
		const P = this.parts, o = P.reset(), R = this.rnd;
		const dx = -this.fx, dy = -this.fy, dz = -this.fz;
		o.additive = .85;
		o.drag = 2.6;
		o.gravity = 3.5;
		o.fadePow = 1.2;
		o.heat = .8;
		o.stretch = .028;
		o.hit = HIT.bounce;
		o.bounce = .4;
		for (let i = 0; i < n; i++) {
			const sp = speed * (.4 + R() * .9);
			const lag = back * R();
			const ember = R() < .3;
			o.stretch = ember ? 0 : .02 + R() * .02;
			o.turb = ember ? .12 : 0;
			o.rot = R() * 6;
			o.spin = (R() - .5) * 12;
			const sz = ember ? .03 + R() * .035 : .012 + R() * .026;
			const w = .35 + R() * .4;
			P.spawn(this.ox + dx * .2 - vx * lag, this.oy + dy * .2 - vy * lag, this.oz + dz * .2 - vz * lag, vx * .45 + dx * sp + (R() - .5) * 3.5, vy * .45 + dy * sp + (R() - .5) * 3.5 + .6, vz * .45 + dz * sp + (R() - .5) * 3.5, .14 + R() * .32, sz, sz * (ember ? .4 : .6), T.bright[0] + w, T.bright[1] + w, T.bright[2] + w, 1, ember ? BSP.ember : BSP.streak, ember ? MODE.billboard : MODE.stretch);
		}
	}
	shards(n, vx, vy, vz, T, back) {
		const P = this.parts, o = P.reset(), R = this.rnd;
		const dx = -this.fx, dy = -this.fy, dz = -this.fz;
		o.additive = .9;
		o.drag = 3.5;
		o.gravity = 1.5;
		o.fadePow = 1.6;
		o.heat = .5;
		o.hit = HIT.pass;
		for (let i = 0; i < n; i++) {
			const sp = 4 + R() * 6;
			const lag = back * R();
			o.ax = R() - .5;
			o.ay = R() - .5;
			o.az = R() - .5;
			o.rot = R() * 6;
			o.spin = (R() - .5) * 34;
			const sz = .035 + R() * .05;
			const w = .25 + R() * .35;
			P.spawn(this.ox + dx * .25 - vx * lag, this.oy + dy * .25 - vy * lag, this.oz + dz * .25 - vz * lag, vx * .6 + dx * sp + (R() - .5) * 4, vy * .6 + dy * sp + (R() - .5) * 4, vz * .6 + dz * sp + (R() - .5) * 4, .18 + R() * .24, sz, sz * .5, T.bright[0] + w, T.bright[1] + w, T.bright[2] + w, 1, BSP.shard + (i & 1), MODE.tumble);
		}
	}
	haze(n, vx, vy, vz, alpha, dust) {
		const P = this.parts, o = P.reset(), R = this.rnd;
		const dx = -this.fx, dy = -this.fy, dz = -this.fz;
		o.additive = 0;
		o.drag = 3.2;
		o.gravity = dust ? -.25 : -.7;
		o.fadeIn = .2;
		o.ease = 2;
		o.fadePow = 1.3;
		o.soft = .35;
		o.turb = .25;
		o.hit = HIT.end;
		for (let i = 0; i < n; i++) {
			const at = .5 + R() * .6;
			o.rot = R() * 6;
			o.spin = (R() - .5) * 1.6;
			const g = dust ? .7 + R() * .1 : .82 + R() * .1;
			const x = this.ox + dx * at, y = dust ? Math.max(.12, this.oy - .15) : this.oy + dy * at, z = this.oz + dz * at;
			P.spawn(x, y, z, vx * .3 + dx * 2 + (R() - .5) * 1.2, vy * .3 + .25 + R() * .4, vz * .3 + dz * 2 + (R() - .5) * 1.2, .45 + R() * .45, .18, .6 + R() * .5, g * (dust ? .98 : 1), g * (dust ? .96 : 1), g * (dust ? .86 : 1.02), alpha, BSP.puffA + (i & 1));
		}
	}
	puffs(n, vx, vy, vz, k, jetShare, back, burst) {
		const P = this.parts, o = P.reset(), R = this.rnd;
		const dx = -this.fx, dy = -this.fy, dz = -this.fz;
		o.additive = 0;
		o.fadeIn = .1;
		o.ease = 1.9;
		o.fadePow = 1.25;
		o.soft = .4;
		o.hit = HIT.end;
		for (let i = 0; i < n; i++) {
			const jet = R() < jetShare;
			o.drag = jet ? 5 : 2.4;
			o.gravity = jet ? -.3 : -.85;
			o.turb = jet ? .2 : .5;
			o.rot = R() * 6;
			o.spin = (R() - .5) * (jet ? 5 : 2.2);
			const sp = (jet ? 6.5 + R() * 4.5 : 1.4 + R() * 2.6) * (1 + burst);
			const spread = (jet ? .9 : 2.2) * (1 + 1.5 * burst);
			const life = jet ? .22 + R() * .18 : .75 + R() * .8;
			const s0 = jet ? .08 + R() * .06 : .18 + R() * .12, s1 = (jet ? .36 + R() * .2 : .95 + R() * .8) * k;
			const keep = jet ? .45 : .12;
			const c = GAS[jet ? R() < .6 ? 0 : 3 : R() < .45 ? 0 : R() < .75 ? 1 : 2];
			const sh = .86 + R() * .28;
			const lag = back * R();
			const sprite = !jet && R() < .22 ? BSP.wisp : BSP.puffA + (i & 1);
			P.spawn(this.ox + dx * .04 - vx * lag, this.oy + dy * .04 - vy * lag, this.oz + dz * .04 - vz * lag, vx * keep + dx * sp + (R() - .5) * spread, vy * keep + dy * sp + (R() - .5) * spread + .35, vz * keep + dz * sp + (R() - .5) * spread, life, s0, s1, c[0] * sh, c[1] * sh, c[2] * sh, jet ? .58 : .36 + R() * .18, sprite);
		}
		P.reset();
	}
	ignite(car, T, time) {
		const i = car.id;
		if (i >= this.max) return;
		this.ignT[i] = time;
		this.setPose(car.body.pos, car.body.rot);
		if (this.gas[i]) {
			const v = car.body.vel;
			this.parts.time = this.time;
			this.port(car, 0);
			this.puffs(Math.round(18 * this.q), v.x * S$2, v.z * S$2, v.y * S$2, 1.2, .3, 0, .9);
			return;
		}
		const v = car.body.vel;
		const vx = v.x * S$2, vy = v.z * S$2, vz = v.y * S$2;
		const P = this.parts, R = this.rnd;
		P.time = this.time;
		for (let s = -1; s <= 1; s += 2) {
			this.port(car, s);
			const x = this.ox - this.fx * .06, y = this.oy - this.fy * .06, z = this.oz - this.fz * .06;
			let o = P.reset();
			o.hit = HIT.pass;
			o.additive = .95;
			o.ease = 3;
			o.fadePow = 1.8;
			o.pull = .25;
			o.rot = R() * 6;
			P.spawn(x, y, z, vx, vy, vz, .08, .08, .32, 2.2, 2.2, 2.2, .9, BSP.core);
			o.rot = R() * .8 - .4;
			P.spawn(x, y, z, vx, vy, vz, .07, .25, .6, 1.4 + T.flameA[0], 1.4 + T.flameA[1], 1.4 + T.flameA[2], .8, BSP.star);
			o = P.reset();
			o.hit = HIT.pass;
			o.additive = .9;
			o.ease = 2.5;
			o.fadePow = 1.4;
			o.ax = this.fx;
			o.ay = this.fy;
			o.az = this.fz;
			o.rot = R() * 6;
			P.spawn(x - this.fx * .1, y - this.fy * .1, z - this.fz * .1, vx * .9 - this.fx * 3, vy * .9 - this.fy * 3, vz * .9 - this.fz * 3, .12, .08, .42, .7 + T.bright[0], .7 + T.bright[1], .7 + T.bright[2], .8, BSP.ringBroken, MODE.plane);
			this.ox = x;
			this.oy = y;
			this.oz = z;
			this.licks(Math.round(7 * this.q), vx, vy, vz, T, 1.3, 1.5, 0);
			this.sparks(Math.round(9 * this.q), vx, vy, vz, T, 9, 0);
			this.shards(Math.round(3 * this.q), vx, vy, vz, T, 0);
		}
		P.reset();
	}
	cut(car, T, time) {
		const i = car.id;
		if (i >= this.max) return;
		this.cutT[i] = time;
		this.setPose(car.body.pos, car.body.rot);
		if (this.gas[i]) {
			const gv = car.body.vel;
			this.parts.time = this.time;
			this.port(car, 0);
			this.puffs(Math.round(4 * this.q), gv.x * S$2, gv.z * S$2, gv.y * S$2, .8, 0, 0, 0);
			return;
		}
		const v = car.body.vel;
		const vx = v.x * S$2, vy = v.z * S$2, vz = v.y * S$2;
		const P = this.parts, R = this.rnd;
		P.time = this.time;
		for (let s = -1; s <= 1; s += 2) {
			this.port(car, s);
			const o = P.reset();
			o.hit = HIT.pass;
			o.additive = .85;
			o.ease = 1.5;
			o.fadePow = 1.3;
			o.drag = 6;
			const base = this.jetAngle(-this.fx, -this.fy, -this.fz);
			for (let k = 0; k < 3; k++) {
				o.delay = .03 + k * .045 + R() * .02;
				o.rot = base + (R() - .5) * .6;
				const sz = .16 - k * .04;
				P.spawn(this.ox, this.oy, this.oz, vx * .95 - this.fx * 4, vy * .95 - this.fy * 4, vz * .95 - this.fz * 4, .06, sz * .5, sz, T.main[0] + .2, T.main[1] + .2, T.main[2] + .2, .8, BSP.lickA + k);
			}
			const w = P.reset();
			w.additive = 0;
			w.drag = 2.5;
			w.gravity = -.6;
			w.fadeIn = .25;
			w.ease = 1.6;
			w.fadePow = 1.2;
			w.turb = .2;
			w.soft = .3;
			w.hit = HIT.end;
			for (let k = 0; k < 3; k++) {
				w.delay = .02 + k * .05;
				w.rot = R() * 6;
				w.spin = (R() - .5) * 1.5;
				const g = .78 + R() * .1;
				P.spawn(this.ox - this.fx * .15, this.oy - this.fy * .15, this.oz - this.fz * .15, vx * .7 - this.fx * 1.2, vy * .7 + .3, vz * .7 - this.fz * 1.2, .6 + R() * .4, .08, .35 + R() * .2, g, g, g * 1.02, .2, k === 1 ? BSP.wisp : BSP.puffA + (k & 1));
			}
			this.sparks(Math.round(3 * this.q), vx, vy, vz, T, 3, 0);
		}
		P.reset();
	}
	breakThrough(car, T) {
		const i = car.id;
		if (i >= this.max) return;
		this.setPose(car.body.pos, car.body.rot);
		const v = car.body.vel;
		const vx = v.x * S$2, vy = v.z * S$2, vz = v.y * S$2;
		const P = this.parts, R = this.rnd;
		P.time = this.time;
		if (this.gas[i]) {
			this.port(car, 0);
			this.puffs(Math.round(22 * this.q), vx, vy, vz, 1.5, .15, 0, 1.6);
			return;
		}
		this.local(-.926, 0, .183);
		const o = P.reset();
		o.hit = HIT.pass;
		o.additive = .9;
		o.ease = 2.2;
		o.fadePow = 1.3;
		o.ax = this.fx;
		o.ay = this.fy;
		o.az = this.fz;
		o.rot = R() * 6;
		P.spawn(this.ox, this.oy, this.oz, vx * .55, vy * .55, vz * .55, .26, .4, 2.2, .9 + T.bright[0], .9 + T.bright[1], .9 + T.bright[2], .7, BSP.ringBroken, MODE.plane);
		P.reset();
		o.hit = HIT.pass;
		o.additive = .85;
		o.stretch = .05;
		o.fadePow = 1.2;
		o.drag = 2;
		const n = Math.round(18 * this.q);
		for (let k = 0; k < n; k++) {
			const a = k / n * 6.283 + R() * .3, rad = 3 + R() * 3;
			const c = Math.cos(a) * rad, s = Math.sin(a) * rad;
			const back = 6 + R() * 6;
			P.spawn(this.ox, this.oy, this.oz, vx * .6 - this.fx * back + this.rx * c + this.ux * s, vy * .6 - this.fy * back + this.ry * c + this.uy * s, vz * .6 - this.fz * back + this.rz * c + this.uz * s, .14 + R() * .1, .03, .015, 1.2, 1.2, 1.25, .8, BSP.streak, MODE.stretch);
		}
		P.reset();
	}
	begin(time, q, camera) {
		this.time = time;
		this.q = q;
		this.parts.time = time;
		const e = camera.matrixWorld.elements;
		this.crx = e[0];
		this.cry = e[1];
		this.crz = e[2];
		this.cux = e[4];
		this.cuy = e[5];
		this.cuz = e[6];
	}
	hide(i, time) {
		for (let s = 0; s < 2; s++) {
			this.flames.off(i * 2 + s);
			this.trails.feed(i * 2 + s, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, time);
		}
		this.pow[i] = 0;
		this.surge[i] = 0;
	}
	holes(i, _car, T, holesOf, wdt, on, alive, vx, vy, vz) {
		const fwd = vx * this.fx + vy * this.fy + vz * this.fz;
		const want = alive ? smooth01((fwd - 4) / 17) : 0;
		let h = this.heat[i];
		h += (want - h) * (1 - Math.exp(-wdt / (want > h ? .3 : .6)));
		this.heat[i] = h;
		const hot = this.hot[i] + ((on ? 1 : 0) - this.hot[i]) * (1 - Math.exp(-(on ? 25 : 8) * wdt));
		this.hot[i] = hot;
		holesOf?.(Math.max(h, on ? 1 : 0, hot), hot, T.flameB[0] * 1.2 + .25, T.flameB[1] * 1.2 + .1, T.flameB[2] * 1.2 + .25);
	}
	car(i, car, pos, rot, T, wdt, G, L, camX, camY, camZ, holesOf, gasPort) {
		const time = this.time, q = this.q, R = this.rnd;
		this.setPose(pos, rot);
		this.gas[i] = gasPort ? 1 : 0;
		if (gasPort) {
			this.gasAt[i * 3] = gasPort.z;
			this.gasAt[i * 3 + 1] = -gasPort.x;
			this.gasAt[i * 3 + 2] = gasPort.y;
		}
		const v = car.body.vel;
		const vx = v.x * S$2, vy = v.z * S$2, vz = v.y * S$2;
		const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);
		const alive = !car.isDemoed;
		const on = alive && car.isBoosting;
		let pow = this.pow[i];
		pow += ((on ? 1 : 0) - pow) * Math.min(1, wdt * (on ? 32 : 15));
		if (!alive) pow = 0;
		this.pow[i] = pow;
		let surge = this.surge[i];
		surge += ((alive && car.isSupersonic ? 1 : 0) - surge) * Math.min(1, wdt * 6);
		this.surge[i] = surge;
		const ign = time - this.ignT[i];
		const over = ign >= 0 && ign < .16 ? 1 - ign / .16 : 0;
		const cutAge = time - this.cutT[i];
		const stutter = !on && cutAge >= 0 && cutAge < .2 ? R() < .35 ? .35 : 1 : 1;
		const shown = pow * stutter;
		this.holes(i, car, T, holesOf, wdt, on, alive, vx, vy, vz);
		if (gasPort) {
			for (let s = 0; s < 2; s++) {
				this.flames.off(i * 2 + s);
				this.trails.feed(i * 2 + s, this.px, this.py, this.pz, 0, 0, 0, 0, 0, 0, 0, 0, time);
			}
			if (!on) return;
			const n = this.count(i * 6, (150 + 60 * surge) * q * pow, wdt);
			if (n > 0) {
				this.port(car, 0);
				this.puffs(n, vx, vy, vz, 1 + .3 * surge, .4, wdt, 0);
			}
			return;
		}
		if (shown < .01) {
			for (let s = 0; s < 2; s++) {
				this.port(car, s === 0 ? -1 : 1);
				this.flames.off(i * 2 + s);
				this.trails.feed(i * 2 + s, this.ox, this.oy, this.oz, 0, 0, 0, 0, 0, 0, 0, 0, time);
			}
			return;
		}
		const speedK = clamp01$2(speed / 23);
		const tcx = camX - this.px, tcy = camY - this.py, tcz = camZ - this.pz;
		const tcl = Math.sqrt(tcx * tcx + tcy * tcy + tcz * tcz) || 1;
		const endOn = Math.abs((tcx * this.fx + tcy * this.fy + tcz * this.fz) / tcl);
		const dx = -this.fx, dy = -this.fy, dz = -this.fz;
		const gasU = 10 + 6 * surge;
		for (let s = 0; s < 2; s++) {
			const slot = i * 2 + s;
			const side = s === 0 ? -1 : 1;
			this.port(car, side);
			const nx = this.ox, ny = this.oy, nz = this.oz;
			const len = (.5 + .08 * speedK + .45 * surge + .3 * over) * (.5 + .5 * shown);
			const rad = .085 * (1 + .3 * over + .12 * surge);
			this.flames.set(slot, nx, ny, nz, dx, dy, dz, this.rx, this.ry, this.rz, rad, len, .38, .5 + .15 * surge, shown, this.seed[slot], T.flameA, T.flameB, surge);
			const tr = this.trails;
			tr.life[slot] = (.19 + .05 * surge) * (1 - .32 * speedK);
			tr.width[slot] = .145 + .02 * surge;
			const hk = .62 + .25 * surge;
			tr.hot[slot * 3] = T.trail[0] * hk;
			tr.hot[slot * 3 + 1] = T.trail[1] * hk;
			tr.hot[slot * 3 + 2] = T.trail[2] * hk;
			tr.cool[slot * 3] = T.flameB[0] * .45;
			tr.cool[slot * 3 + 1] = T.flameB[1] * .45;
			tr.cool[slot * 3 + 2] = T.flameB[2] * .45;
			tr.edge[slot * 3] = T.deep[0] * .3;
			tr.edge[slot * 3 + 1] = T.deep[1] * .3;
			tr.edge[slot * 3 + 2] = T.deep[2] * .3;
			tr.feed(slot, nx + dx * .12, ny + dy * .12, nz + dz * .12, vx + dx * gasU, vy + dy * gasU, vz + dz * gasU, this.rx * side, this.ry * side, this.rz * side, shown * (.85 + .15 * surge), surge, time);
			const fl = .85 + .3 * R();
			G.add(nx + dx * .04, ny + dy * .04, nz + dz * .04, .08 + .05 * endOn, .55 + T.flameA[0] * .6, .55 + T.flameA[1] * .6, .55 + T.flameA[2] * .6, shown * (.16 + .24 * endOn) * fl, SPR.glow, .85, 0, 1, .08);
			G.add(nx - dx * .05, ny - dy * .05, nz - dz * .05, .38 + .12 * over, T.flameA[0], T.flameA[1], T.flameA[2], shown * (.07 + .08 * endOn + .12 * over) * fl, SPR.glow, .5, 0, 1, .02);
			const ringAt = .13 + .05 * surge;
			const rs = (.085 + .025 * surge) * (.9 + .2 * R());
			G.addFlat(nx + dx * ringAt, ny + dy * ringAt, nz + dz * ringAt, rs, .8 + T.bright[0] * .6, .8 + T.bright[1] * .6, .8 + T.bright[2] * .6, shown * (.25 + .35 * surge) * (.4 + .6 * endOn), SPR.ring, this.fx, this.fy, this.fz, .9, R() * 6);
		}
		if (car.isOnGround) {
			const wh = car.wheels[2];
			this.local(-.976, 0, (wh.connection.z - wh.suspensionLength - wh.radius) * S$2 + .03);
			L.addFlat(this.ox, this.oy, this.oz, 1.1 + .3 * surge, T.flameA[0], T.flameA[1], T.flameA[2], shown * (.035 + .02 * surge) * (.9 + .2 * R()), SPR.disc, this.ux, this.uy, this.uz, .6);
		}
		if (!on) return;
		const a = i * 6;
		let n = this.count(a, (150 + 60 * surge) * q * pow, wdt);
		for (let k = 0; k < n; k++) {
			this.port(car, k & 1 ? 1 : -1);
			this.licks(1, vx, vy, vz, T, 1 + .35 * surge, 1 + .5 * surge, wdt);
		}
		n = this.count(a + 1, (36 + 30 * surge) * q * pow, wdt);
		for (let k = 0; k < n; k++) {
			this.port(car, R() < .5 ? -1 : 1);
			this.sparks(1, vx, vy, vz, T, 7 + 4 * surge, wdt);
		}
		n = this.count(a + 2, 12 * q * pow, wdt);
		for (let k = 0; k < n; k++) {
			this.port(car, R() < .5 ? -1 : 1);
			this.shards(1, vx, vy, vz, T, wdt);
		}
		const ground = car.isOnGround && this.uy > .7 && this.py < 2;
		n = this.count(a + 3, (ground ? 10 : 4) * q * pow * (1 - .6 * speedK), wdt);
		for (let k = 0; k < n; k++) {
			this.port(car, R() < .5 ? -1 : 1);
			this.haze(1, vx, vy, vz, ground ? .07 : .04, false);
		}
		if (ground) {
			n = this.count(a + 4, 7 * q * pow, wdt);
			for (let k = 0; k < n; k++) {
				this.port(car, R() < .5 ? -1 : 1);
				this.haze(1, vx, vy, vz, .06 + .05 * (1 - speedK), true);
			}
		}
		if (surge > .5) {
			if (time - this.ringT[i] > .055) {
				this.ringT[i] = time;
				this.local(-.8460000000000001 - R() * .1, 0, PORT_U);
				const P = this.parts, o = P.reset();
				o.hit = HIT.pass;
				o.additive = .9;
				o.ease = 1.6;
				o.fadePow = 1.5;
				o.ax = this.fx;
				o.ay = this.fy;
				o.az = this.fz;
				o.rot = R() * 6;
				o.spin = (R() - .5) * 4;
				const k = surge * (.85 + .3 * R());
				P.spawn(this.ox, this.oy, this.oz, vx * .25, vy * .25, vz * .25, .24, .32, .95, .75 + T.bright[0] * .6, .75 + T.bright[1] * .6, .75 + T.bright[2] * .6, .55 * k, R() < .5 ? BSP.ringBroken : BSP.ring, MODE.plane);
				P.reset();
			}
			n = this.count(a + 5, 34 * q * surge, wdt);
			if (n > 0) {
				const P = this.parts, o = P.reset();
				o.hit = HIT.pass;
				o.additive = .8;
				o.stretch = .035;
				o.fadeIn = .2;
				o.fadePow = 1.1;
				o.drag = 3;
				for (let k = 0; k < n; k++) {
					const ang = R() * 6.283, rr = .15 + R() * .45;
					const c = Math.cos(ang) * rr, sn = Math.sin(ang) * rr;
					this.local(-.8260000000000001 - R() * .5, c, PORT_U + sn * .7);
					const back = 4 + R() * 5;
					P.spawn(this.ox - vx * wdt * R(), this.oy - vy * wdt * R(), this.oz - vz * wdt * R(), vx * .55 - this.fx * back + (this.rx * c + this.ux * sn) * 3, vy * .55 - this.fy * back + (this.ry * c + this.uy * sn) * 3, vz * .55 - this.fz * back + (this.rz * c + this.uz * sn) * 3, .12 + R() * .12, .02, .01, .9 + T.bright[0] * .5, .9 + T.bright[1] * .5, .9 + T.bright[2] * .5, .65, BSP.streak, MODE.stretch);
				}
				P.reset();
			}
		}
	}
	end(gain, pxAngle, camX, camY, camZ) {
		this.parts.reset();
		this.parts.flush(gain, pxAngle);
		this.flames.end(this.time, gain);
		this.trails.build(camX, camY, camZ, this.time, gain);
	}
};
//#endregion
//#region src/games/boostball/engine/render/fx/chunks.ts
var VERT$1 = `
attribute vec4 aCol; // colour, heat
attribute vec3 aScl; // the piece's own scale along its three axes
varying vec3 vN;
varying vec3 vW;
varying vec4 vCol;
varying float vSun;
${SUN_GLSL}
void main() {
  vec4 w = instanceMatrix * vec4(position, 1.0);
  vW = w.xyz;
  // (the matrix carries an uneven scale: the normal is taken back through it)
  vec3 n = mat3(instanceMatrix) * (normal / max(aScl * aScl, vec3(1e-6)));
  float nl = length(n);
  vN = nl > 1e-6 ? n / nl : vec3(0.0, 1.0, 0.0);
  vCol = aCol;
  vSun = sunShare(w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;
var FRAG$1 = `
${FX_OUT}
uniform vec3 uSunDir;
uniform vec4 uBlast; // where the blast is, how bright it still is
uniform vec3 uBlastCol;
varying vec3 vN;
varying vec3 vW;
varying vec4 vCol;
varying float vSun;
void main() {
  vec3 n = normalize(vN);
  vec3 L = normalize(uSunDir);
  vec3 toEye = cameraPosition - vW;
  float el = length(toEye);
  vec3 V = el > 1e-5 ? toEye / el : vec3(0.0, 1.0, 0.0);
  float sun = clamp(vSun, 0.0, 1.0);
  float dif = max(dot(n, L), 0.0) * sun;
  float sky = 0.3 + 0.2 * n.y;
  float spec = pow(max(dot(reflect(-L, n), V), 0.0), 30.0) * sun;
  float rim = pow(1.0 - max(dot(n, V), 0.0), 3.0);
  vec3 toB = uBlast.xyz - vW;
  float bd = max(length(toB), 0.5);
  float blast = (0.35 + 0.65 * max(dot(n, toB / bd), 0.0)) * uBlast.w / (1.0 + bd * bd * 0.012);
  float heat = clamp(vCol.a, 0.0, 1.0);
  vec3 base = vCol.rgb;
  vec3 col = base * (dif * 1.05 + sky) + vec3(0.55) * spec + base * rim * 0.2;
  col += (base * 0.9 + 0.1) * mix(uBlastCol, vec3(1.0), 0.35) * blast;
  col += mix(uBlastCol, vec3(1.0), heat * 0.7) * heat * heat * 2.2;
  gl_FragColor = vec4(fxOut(col), 1.0);
}
`;
var F = 17;
function puffGeometry() {
	const g = new SphereGeometry(1, 18, 12);
	const p = g.getAttribute("position");
	const R = rng(9091);
	const bumps = [];
	for (let k = 0; k < 7; k++) {
		const z = R() * 2 - 1, a = R() * 6.283, r = Math.sqrt(1 - z * z);
		bumps.push([
			r * Math.cos(a),
			r * Math.sin(a),
			z,
			.25 + R() * .3
		]);
	}
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
		const l = Math.hypot(x, y, z) || 1;
		let r = .62;
		for (const b of bumps) {
			const d = (x / l - b[0]) ** 2 + (y / l - b[1]) ** 2 + (z / l - b[2]) ** 2;
			r += b[3] * Math.exp(-d / .32);
		}
		p.setXYZ(i, x / l * r, y / l * r, z / l * r);
	}
	g.computeVertexNormals();
	return g;
}
function shardGeometry() {
	const g = new IcosahedronGeometry(1, 0).toNonIndexed();
	const p = g.getAttribute("position");
	const R = rng(4242);
	const moved = /* @__PURE__ */ new Map();
	for (let i = 0; i < p.count; i++) {
		const key = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
		let to = moved.get(key);
		if (!to) {
			const k = .62 + R() * .6;
			to = [
				p.getX(i) * k + (R() - .5) * .25,
				p.getY(i) * k + (R() - .5) * .25,
				p.getZ(i) * k + (R() - .5) * .25
			];
			moved.set(key, to);
		}
		p.setXYZ(i, to[0], to[1], to[2]);
	}
	g.computeVertexNormals();
	return g;
}
var Chunks = class {
	mesh;
	max;
	s;
	n = 0;
	live = 0;
	col;
	scl;
	mat;
	m = new Matrix4();
	nrm = /* @__PURE__ */ new Float32Array(3);
	rnd = rng(77123);
	shape;
	heatTime;
	constructor(max, sun, shape = "shard", heatTime = .32) {
		this.max = max;
		this.heatTime = heatTime;
		this.shape = shape;
		this.s = new Float32Array(max * F);
		const g = shape === "puff" ? puffGeometry() : shape === "ball" ? new SphereGeometry(1, 14, 10) : shardGeometry();
		this.col = new InstancedBufferAttribute(new Float32Array(max * 4), 4);
		this.scl = new InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3);
		this.col.setUsage(DynamicDrawUsage);
		g.setAttribute("aCol", this.col);
		g.setAttribute("aScl", this.scl);
		const su = sunOrNone(sun);
		this.mat = new ShaderMaterial({
			uniforms: {
				...su,
				uSunDir: su.uSunMaskL,
				uBlast: { value: new Vector4(0, 0, 0, 0) },
				uBlastCol: { value: new Vector3(1, 1, 1) },
				uHdr: FX.hdr
			},
			defines: { ...SCENE_LIGHT },
			vertexShader: VERT$1,
			fragmentShader: FRAG$1,
			toneMapped: true
		});
		this.mesh = new InstancedMesh(g, this.mat, max);
		this.mesh.frustumCulled = false;
		this.mesh.instanceMatrix.setUsage(DynamicDrawUsage);
		this.m.makeScale(0, 0, 0);
		for (let i = 0; i < max; i++) this.mesh.setMatrixAt(i, this.m);
		this.mesh.count = 1;
	}
	clear() {
		this.n = 0;
		this.live = 0;
		this.m.makeScale(0, 0, 0);
		this.mesh.setMatrixAt(0, this.m);
		this.mesh.instanceMatrix.needsUpdate = true;
		this.mesh.count = 1;
		this.mat.uniforms.uBlast.value.w = 0;
	}
	add(x, y, z, vx, vy, vz, size, life, r, g, b) {
		if (this.n >= this.max) return;
		const R = this.rnd, s = this.s;
		const i = this.n * F;
		let ax = R() - .5, ay = R() - .5, az = R() - .5;
		const al = Math.hypot(ax, ay, az) || 1;
		ax /= al;
		ay /= al;
		az /= al;
		s[i] = x;
		s[i + 1] = y;
		s[i + 2] = z;
		s[i + 3] = vx;
		s[i + 4] = vy;
		s[i + 5] = vz;
		s[i + 6] = ax;
		s[i + 7] = ay;
		s[i + 8] = az;
		s[i + 9] = R() * 6.283;
		s[i + 10] = (R() < .5 ? -1 : 1) * (this.shape === "puff" ? 1 + R() * 3 : 4 + R() * 9);
		s[i + 11] = 0;
		s[i + 12] = life;
		const sh = this.shape;
		const sy = sh === "ball" ? 1 : sh === "puff" ? .75 + R() * .25 : .35 + R() * .65;
		const sz = sh === "ball" ? 1 : sh === "puff" ? .7 + R() * .3 : .25 + R() * .55;
		s[i + 13] = size;
		s[i + 14] = size * sy;
		s[i + 15] = size * sz;
		s[i + 16] = 0;
		const c = this.col.array, k = this.scl.array;
		c[this.n * 4] = r;
		c[this.n * 4 + 1] = g;
		c[this.n * 4 + 2] = b;
		c[this.n * 4 + 3] = 1;
		k[this.n * 3] = s[i + 13];
		k[this.n * 3 + 1] = s[i + 14];
		k[this.n * 3 + 2] = s[i + 15];
		this.scl.needsUpdate = true;
		this.n++;
		this.live = this.n;
	}
	update(dt, bx, by, bz, br, bg, bb, glow) {
		const u = this.mat.uniforms;
		u.uBlast.value.set(bx, by, bz, glow);
		u.uBlastCol.value.set(br, bg, bb);
		if (this.live === 0) return;
		const s = this.s, c = this.col.array, m = this.m, e = m.elements, nrm = this.nrm;
		let alive = 0;
		for (let k = 0; k < this.n; k++) {
			const i = k * F;
			const life = s[i + 12];
			let age = s[i + 11];
			if (age >= life) continue;
			age += dt;
			s[i + 11] = age;
			const size = s[i + 13];
			const rad = (s[i + 14] + s[i + 15]) * .4;
			if (age >= life) {
				m.makeScale(0, 0, 0);
				this.mesh.setMatrixAt(k, m);
				continue;
			}
			alive++;
			if (s[i + 16] < .5 && dt > 0) {
				const drag = Math.exp(-.35 * dt);
				let vx = s[i + 3] * drag, vy = (s[i + 4] - 11 * dt) * drag, vz = s[i + 5] * drag;
				let x = s[i] + vx * dt, y = s[i + 1] + vy * dt, z = s[i + 2] + vz * dt;
				const d = pitchDistance(x, y, z) - rad;
				if (d < 0) {
					pitchNormalTo(x, y, z, nrm);
					const vn = vx * nrm[0] + vy * nrm[1] + vz * nrm[2];
					x -= nrm[0] * d;
					y -= nrm[1] * d;
					z -= nrm[2] * d;
					if (vn < 0) {
						const tx = vx - vn * nrm[0], ty = vy - vn * nrm[1], tz = vz - vn * nrm[2];
						vx = tx * .72 - vn * nrm[0] * .34;
						vy = ty * .72 - vn * nrm[1] * .34;
						vz = tz * .72 - vn * nrm[2] * .34;
						s[i + 10] *= .6;
						if (nrm[1] > .7 && vn > -2.2 && Math.hypot(tx, ty, tz) < 1.6) {
							s[i + 16] = 1;
							vx = vy = vz = 0;
							s[i + 12] = Math.min(life, age + .35);
						}
					}
				}
				s[i] = x;
				s[i + 1] = y;
				s[i + 2] = z;
				s[i + 3] = vx;
				s[i + 4] = vy;
				s[i + 5] = vz;
				s[i + 9] += s[i + 10] * dt;
			}
			c[k * 4 + 3] = Math.max(0, 1 - age / this.heatTime);
			const end = (s[i + 12] - age) / .35;
			const sc = end < 1 ? end : 1;
			const ax = s[i + 6], ay = s[i + 7], az = s[i + 8];
			const ca = Math.cos(s[i + 9]), sa = Math.sin(s[i + 9]), t = 1 - ca;
			const sx = size * sc, sy = s[i + 14] * sc, sz = s[i + 15] * sc;
			e[0] = (t * ax * ax + ca) * sx;
			e[1] = (t * ax * ay + sa * az) * sx;
			e[2] = (t * ax * az - sa * ay) * sx;
			e[3] = 0;
			e[4] = (t * ax * ay - sa * az) * sy;
			e[5] = (t * ay * ay + ca) * sy;
			e[6] = (t * ay * az + sa * ax) * sy;
			e[7] = 0;
			e[8] = (t * ax * az + sa * ay) * sz;
			e[9] = (t * ay * az - sa * ax) * sz;
			e[10] = (t * az * az + ca) * sz;
			e[11] = 0;
			e[12] = s[i];
			e[13] = s[i + 1];
			e[14] = s[i + 2];
			e[15] = 1;
			this.mesh.setMatrixAt(k, m);
		}
		this.mesh.count = Math.max(1, this.n);
		this.mesh.instanceMatrix.needsUpdate = true;
		this.col.needsUpdate = true;
		if (alive === 0) {
			this.live = 0;
			this.n = 0;
			this.mesh.count = 1;
		}
	}
};
//#endregion
//#region src/games/boostball/engine/render/fx/sprites.ts
var GLOW_VERT = `
attribute vec4 aPos;
attribute vec4 aCol;
attribute vec4 aPar;
attribute vec4 aNrm;
varying vec2 vUv;
varying vec4 vColor;
varying vec3 vFx;
void main() {
  vec3 p = aPos.xyz;
  float size = aPos.w;
  float rot = aPar.z;
  float cr = cos(rot), sr = sin(rot);
  vec2 c = vec2(position.x * aPar.w, position.y);
  vec2 rc = vec2(c.x * cr - c.y * sr, c.x * sr + c.y * cr) * size;
  vec3 world;
  float soft = 0.0;
  if (dot(aNrm.xyz, aNrm.xyz) < 0.01) {
    vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    vec3 toCam = cameraPosition - p;
    float tl = length(toCam);
    world = p + camRight * rc.x + camUp * rc.y + (tl > 1e-4 ? toCam / tl : vec3(0.0, 1.0, 0.0)) * aNrm.w;
    // a glow that reaches the grass fades into it instead of being cut off
    soft = min(size * 0.22, 1.5);
  } else {
    vec3 n = normalize(aNrm.xyz);
    vec3 tx = normalize(cross(n, abs(n.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    vec3 ty = cross(n, tx);
    world = p + tx * rc.x + ty * rc.y;
  }
  vec4 mv = viewMatrix * vec4(world, 1.0);
  gl_Position = projectionMatrix * mv;
  float cell = aPar.x;
  vec2 cellXY = vec2(mod(cell, 4.0), floor(cell / 4.0));
  vUv = vec2((cellXY.x + uv.x) / 4.0, 1.0 - (cellXY.y + 1.0 - uv.y) / 4.0);
  float a = aCol.a * smoothstep(0.15, 0.8, -(viewMatrix * vec4(p, 1.0)).z);
  vColor = vec4(aCol.rgb, a);
  vFx = vec3(aPar.y, world.y, soft);
}
`;
var Glows = class {
	mesh;
	data;
	buf;
	geo;
	mat;
	n = 0;
	max;
	range = {
		start: 0,
		count: 0
	};
	constructor(atlas, max, renderOrder, polygonOffset = false) {
		this.max = max;
		this.data = new Float32Array(max * 16);
		this.geo = quadGeometry();
		this.buf = new InstancedInterleavedBuffer(this.data, 16, 1);
		this.buf.setUsage(DynamicDrawUsage);
		[
			"aPos",
			"aCol",
			"aPar",
			"aNrm"
		].forEach((nm, i) => this.geo.setAttribute(nm, new InterleavedBufferAttribute(this.buf, 4, i * 4)));
		this.geo.instanceCount = 1;
		this.mat = spriteMaterial(GLOW_VERT, atlas);
		if (polygonOffset) {
			this.mat.polygonOffset = true;
			this.mat.polygonOffsetFactor = -2;
			this.mat.polygonOffsetUnits = -2;
		}
		this.mesh = new Mesh(this.geo, this.mat);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = renderOrder;
	}
	begin() {
		this.n = 0;
	}
	add(x, y, z, size, r, g, b, a, sprite, additive = 1, rot = 0, aspect = 1, pull = 0) {
		this.put(x, y, z, size, r, g, b, a, sprite, additive, rot, aspect, 0, 0, 0, pull);
	}
	addFlat(x, y, z, size, r, g, b, a, sprite, nx, ny, nz, additive = 1, rot = 0, aspect = 1) {
		this.put(x, y, z, size, r, g, b, a, sprite, additive, rot, aspect, nx, ny, nz, 0);
	}
	put(x, y, z, size, r, g, b, a, sprite, additive, rot, aspect, nx, ny, nz, pull) {
		if (this.n >= this.max || !(a > .002)) return;
		const d = this.data;
		let i = this.n * 16;
		d[i++] = x;
		d[i++] = y;
		d[i++] = z;
		d[i++] = size;
		d[i++] = r;
		d[i++] = g;
		d[i++] = b;
		d[i++] = a;
		d[i++] = sprite;
		d[i++] = additive;
		d[i++] = rot;
		d[i++] = aspect;
		d[i++] = nx;
		d[i++] = ny;
		d[i++] = nz;
		d[i++] = pull;
		this.n++;
	}
	end(gain) {
		if (this.n === 0) {
			this.data.fill(0, 0, 16);
			this.n = 1;
		}
		this.geo.instanceCount = this.n;
		this.mat.uniforms.uGain.value = gain;
		const ranges = this.buf.updateRanges;
		ranges.length = 0;
		this.range.count = this.n * 16;
		ranges.push(this.range);
		this.buf.needsUpdate = true;
	}
};
var RIBBON_VERT = `
attribute vec4 aCol;
attribute vec2 aPar; // how fresh this point is (1 at the head, 0 where it ends), how hot the ribbon's middle is
varying vec2 vUv;
varying vec4 vCol;
varying vec2 vPar;
void main() {
  vUv = uv;
  vCol = aCol;
  vPar = aPar;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`;
var RIBBON_FRAG = `
${FX_OUT}
uniform float uGain;
varying vec2 vUv;
varying vec4 vCol;
varying vec2 vPar;
void main() {
  float x = vUv.x * 2.0 - 1.0;
  // with a hot middle the ribbon has a defined edge; without one it is a soft glow
  float across = mix(pow(max(0.0, 1.0 - x * x), 1.6), smoothstep(1.0, 0.72, abs(x)) * (0.55 + 0.45 * (1.0 - x * x)), min(vPar.y, 1.0));
  // a thin line of white heat down the middle, strongest where the ribbon is newest
  float core = exp(-x * x * 40.0) * vPar.y * (0.15 + 0.85 * vPar.x * vPar.x);
  float e = max(across, min(core, 1.0)) * vCol.a;
  if (!(e >= 0.003)) discard;
  vec3 lin = vCol.rgb * (1.0 + 0.6 * pow(across, 5.0));
  float top = max(vCol.r, max(vCol.g, vCol.b));
  lin = mix(lin, vec3(top) * 1.5 + lin * 0.7, clamp(core, 0.0, 1.0)) * uGain;
  lin = fxOut(lin);
  gl_FragColor = vec4(lin * e, e * 0.7);
}
`;
var Ribbons = class {
	mesh;
	width;
	life;
	color;
	tail;
	core;
	every;
	count;
	S;
	px;
	py;
	pz;
	tm;
	wt;
	head;
	on;
	idle;
	lastPush;
	pos;
	col;
	par;
	posAttr;
	colAttr;
	parAttr;
	mat;
	constructor(count, samples) {
		this.count = count;
		this.S = samples;
		const n = count * samples;
		this.px = new Float32Array(n);
		this.py = new Float32Array(n);
		this.pz = new Float32Array(n);
		this.tm = new Float32Array(n).fill(-1e6);
		this.wt = new Float32Array(n);
		this.head = new Int32Array(count);
		this.on = new Uint8Array(count);
		this.idle = new Uint8Array(count);
		this.lastPush = new Float32Array(count).fill(-1e6);
		this.width = new Float32Array(count).fill(.1);
		this.life = new Float32Array(count).fill(.15);
		this.color = new Float32Array(count * 3).fill(1);
		this.tail = new Float32Array(count * 3).fill(-1);
		this.core = new Float32Array(count);
		this.every = new Float32Array(count).fill(1 / 100);
		this.pos = new Float32Array(n * 2 * 3);
		this.col = new Float32Array(n * 2 * 4);
		this.par = new Float32Array(n * 2 * 2);
		const uv = new Float32Array(n * 2 * 2);
		const index = [];
		for (let r = 0; r < count; r++) for (let j = 0; j < samples; j++) {
			const v = (r * samples + j) * 2;
			uv[v * 2] = 0;
			uv[v * 2 + 1] = j / (samples - 1);
			uv[v * 2 + 2] = 1;
			uv[v * 2 + 3] = j / (samples - 1);
			if (j < samples - 1) index.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
		}
		const g = new BufferGeometry();
		this.posAttr = new BufferAttribute(this.pos, 3);
		this.posAttr.setUsage(DynamicDrawUsage);
		this.colAttr = new BufferAttribute(this.col, 4);
		this.colAttr.setUsage(DynamicDrawUsage);
		this.parAttr = new BufferAttribute(this.par, 2);
		this.parAttr.setUsage(DynamicDrawUsage);
		g.setAttribute("position", this.posAttr);
		g.setAttribute("aCol", this.colAttr);
		g.setAttribute("aPar", this.parAttr);
		g.setAttribute("uv", new BufferAttribute(uv, 2));
		g.setIndex(index);
		this.mat = new ShaderMaterial({
			uniforms: {
				uGain: { value: 2 },
				uHdr: FX.hdr
			},
			defines: { ...SCENE_LIGHT },
			vertexShader: RIBBON_VERT,
			fragmentShader: RIBBON_FRAG,
			...FX_BLEND
		});
		this.mesh = new Mesh(g, this.mat);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = 6;
	}
	push(r, x, y, z, t, w) {
		const h = (this.head[r] + 1) % this.S;
		this.head[r] = h;
		const i = r * this.S + h;
		this.px[i] = x;
		this.py[i] = y;
		this.pz[i] = z;
		this.tm[i] = t;
		this.wt[i] = w;
	}
	feed(r, x, y, z, w, time) {
		if (w > 0) {
			this.idle[r] = 0;
			if (!this.on[r]) {
				this.push(r, x, y, z, time, 0);
				this.push(r, x, y, z, time, w);
				this.on[r] = 1;
				this.lastPush[r] = time;
				return;
			}
			const i = r * this.S + this.head[r];
			this.px[i] = x;
			this.py[i] = y;
			this.pz[i] = z;
			this.tm[i] = time;
			this.wt[i] = w;
			if (time - this.lastPush[r] >= this.every[r]) {
				this.push(r, x, y, z, time, w);
				this.lastPush[r] = time;
			}
		} else if (this.on[r]) {
			const i = r * this.S + this.head[r];
			this.push(r, this.px[i], this.py[i], this.pz[i], this.tm[i], 0);
			this.on[r] = 0;
		}
	}
	clear() {
		this.tm.fill(-1e6);
		this.wt.fill(0);
		this.on.fill(0);
		this.idle.fill(0);
	}
	build(cx, cy, cz, time, gain) {
		const S = this.S;
		const pos = this.pos, col = this.col, par = this.par;
		for (let r = 0; r < this.count; r++) {
			if (this.idle[r]) continue;
			const base = r * S;
			const life = this.life[r];
			if (!this.on[r] && time - this.tm[base + this.head[r]] >= life) this.idle[r] = 1;
			const halfW = this.width[r] * .5;
			const cr = this.color[r * 3], cg = this.color[r * 3 + 1], cb = this.color[r * 3 + 2];
			const cool = this.tail[r * 3] >= 0;
			const tr = cool ? this.tail[r * 3] : cr, tg = cool ? this.tail[r * 3 + 1] : cg, tb = cool ? this.tail[r * 3 + 2] : cb;
			const core = this.core[r];
			let sx = 0, sy = 1, sz = 0;
			let lx = 0, ly = 0, lz = 0;
			for (let j = 0; j < S; j++) {
				const i = base + (this.head[r] - j + S * 2) % S;
				const iPrev = base + (this.head[r] - Math.max(j - 1, 0) + S * 2) % S;
				const iNext = base + (this.head[r] - Math.min(j + 1, S - 1) + S * 2) % S;
				const fade = Math.max(0, 1 - (time - this.tm[i]) / life);
				const x = fade > 0 || j === 0 ? this.px[i] : lx, y = fade > 0 || j === 0 ? this.py[i] : ly, z = fade > 0 || j === 0 ? this.pz[i] : lz;
				lx = x;
				ly = y;
				lz = z;
				let tx = this.px[iPrev] - this.px[iNext], ty = this.py[iPrev] - this.py[iNext], tz = this.pz[iPrev] - this.pz[iNext];
				if (time - this.tm[iNext] >= life) {
					tx = this.px[iPrev] - x;
					ty = this.py[iPrev] - y;
					tz = this.pz[iPrev] - z;
				}
				const vx = cx - x, vy = cy - y, vz = cz - z;
				const ox = ty * vz - tz * vy, oy = tz * vx - tx * vz, oz = tx * vy - ty * vx;
				const ol = Math.sqrt(ox * ox + oy * oy + oz * oz);
				if (ol > 1e-6) {
					sx = ox / ol;
					sy = oy / ol;
					sz = oz / ol;
				}
				const hw = halfW * (.25 + .75 * fade);
				const v = (base + j) * 2;
				pos[v * 3] = x - sx * hw;
				pos[v * 3 + 1] = y - sy * hw;
				pos[v * 3 + 2] = z - sz * hw;
				pos[v * 3 + 3] = x + sx * hw;
				pos[v * 3 + 4] = y + sy * hw;
				pos[v * 3 + 5] = z + sz * hw;
				const dc = Math.sqrt(vx * vx + vy * vy + vz * vz);
				const near = dc < .5 ? 0 : dc > 1.8 ? 1 : (dc - .5) / 1.3;
				const a = this.wt[i] * fade * fade * (j === 0 ? 0 : j === 1 ? .55 : 1) * near;
				const f2 = fade * fade;
				const r1 = tr + (cr - tr) * f2, g1 = tg + (cg - tg) * f2, b1 = tb + (cb - tb) * f2;
				col[v * 4] = r1;
				col[v * 4 + 1] = g1;
				col[v * 4 + 2] = b1;
				col[v * 4 + 3] = a;
				col[v * 4 + 4] = r1;
				col[v * 4 + 5] = g1;
				col[v * 4 + 6] = b1;
				col[v * 4 + 7] = a;
				par[v * 2] = fade;
				par[v * 2 + 1] = core;
				par[v * 2 + 2] = fade;
				par[v * 2 + 3] = core;
			}
		}
		this.posAttr.needsUpdate = true;
		this.colAttr.needsUpdate = true;
		this.parAttr.needsUpdate = true;
		this.mat.uniforms.uGain.value = gain;
	}
};
//#endregion
//#region src/games/boostball/engine/render/fx/goal.ts
var MAX_COMETS = 26;
var MAX_PUFFS = 70;
var MAX_BALLS = 80;
var LAST = 5.2;
var AMBER = [
	1,
	.56,
	.2
];
var FIRE$1 = [
	1,
	.3,
	.05
];
var GOLD = [
	1,
	.62,
	.16
];
var REDHOT = [
	.78,
	.16,
	.05
];
var CREAM = [
	.93,
	.89,
	.8
];
var GoalBlast = class {
	light;
	trails;
	chunks;
	balls;
	amount = 1;
	start = -1e6;
	x = 0;
	y = 0;
	z = 0;
	dz = 1;
	cp = /* @__PURE__ */ new Float32Array(78);
	cv = /* @__PURE__ */ new Float32Array(78);
	cl = /* @__PURE__ */ new Float32Array(78);
	rnd;
	parts;
	dim = 1;
	aimed = true;
	constructor(parts, _shocks, rnd, sun) {
		this.parts = parts;
		this.rnd = rnd;
		this.light = new PointLight("#ffffff", 0, 150, 1.1);
		this.light.position.set(0, 6, 0);
		this.trails = new Ribbons(MAX_COMETS, 22);
		for (let i = 0; i < MAX_COMETS; i++) {
			this.trails.width[i] = .38;
			this.trails.life[i] = .42;
			this.trails.core[i] = .7;
			this.trails.every[i] = 1 / 50;
		}
		this.chunks = new Chunks(MAX_PUFFS, sun, "puff", .6);
		this.balls = new Chunks(MAX_BALLS, sun, "ball", 1);
		this.cl.fill(0);
	}
	clear() {
		this.start = -1e6;
		this.cl.fill(0);
		this.light.intensity = 0;
		this.trails.clear();
		this.chunks.clear();
		this.balls.clear();
	}
	trigger(time, x, y, z, dz, _col) {
		const P = this.parts, o = P.reset(), R = this.rnd;
		const q = this.amount;
		this.start = time;
		this.dz = dz;
		this.aimed = false;
		y = Math.max(2.6, Math.min(y, 3.6));
		const line = ARENA.halfY * .5 - 1.2;
		if (z * dz < -line) z = -dz * line;
		x *= .5;
		this.x = x;
		this.y = y;
		this.z = z;
		this.light.color.setRGB(1, .36, .08);
		this.light.position.set(x, y + 1, z - dz * 1.5);
		this.trails.clear();
		this.chunks.clear();
		this.balls.clear();
		const half = (a) => (Math.abs(Math.sin(a)) * .82 + .18) * dz;
		const np = Math.min(MAX_PUFFS, Math.round(18 * q));
		for (let i = 0; i < np; i++) {
			const a = R() * Math.PI, e = .05 + R() * 1;
			const size = .22 + R() * R() * .3;
			const sp = (6 + R() * 16) * (1.25 - size * .5);
			const k = .9 + R() * .1;
			this.chunks.add(x + (R() - .5) * 8, 1 + R() * 4.4, z + dz * (.4 + R() * 1.2), Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp + 3, half(a) * Math.cos(e) * sp, size, 1.1 + R() * .7, CREAM[0] * k, CREAM[1] * k, CREAM[2] * k);
		}
		const nb = Math.min(MAX_BALLS, Math.round(26 * q));
		for (let i = 0; i < nb; i++) {
			const a = R() * Math.PI, e = R() * 1.1 - .05;
			const size = .08 + R() * .07;
			const sp = 7 + R() * 20;
			const c = i % 4 === 0 ? FIRE$1 : REDHOT;
			this.balls.add(x + (R() - .5) * 8, 1 + R() * 4.4, z + dz * (.3 + R()), Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp + 3, half(a) * Math.cos(e) * sp, size, .9 + R() * .7, c[0], c[1], c[2]);
		}
		P.reset();
		o.additive = 1;
		o.stretch = .09;
		o.heat = .5;
		o.drag = .4;
		o.fadePow = 1.5;
		o.hit = HIT.end;
		const nr = Math.round(40 * q);
		for (let i = 0; i < nr; i++) {
			const a = R() * Math.PI * 2, e = Math.asin(Math.min(.98, R() * 1.3 - .3)), sp = 80 + R() * 70;
			P.spawn(x + (R() - .5) * 4, y + (R() - .5) * 2, z, Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp, half(a) * Math.cos(e) * sp, .3 + R() * .35, .07, .03, 1.8, 1.8, 1.8, .8, SPR.spark, MODE.stretch);
		}
		P.reset();
		o.additive = .85;
		o.stretch = .04;
		o.heat = 1;
		o.drag = 1.4;
		o.gravity = 8;
		o.fadePow = 1.2;
		o.hit = HIT.bounce;
		o.bounce = .45;
		const ns = Math.round(260 * q);
		for (let i = 0; i < ns; i++) {
			const a = R() * Math.PI * 2, e = Math.asin(R() * .95), sp = 16 + R() * R() * 64;
			const c = i % 3 === 0 ? AMBER : FIRE$1, k = 1.5;
			P.spawn(x + (R() - .5) * 9, y + (R() - .5) * 3, z, Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp * .75 + 3, half(a) * Math.cos(e) * sp, .7 + R() * 1.1, .1 + R() * .08, .03, c[0] * k, c[1] * k, c[2] * k, 1, SPR.spark, MODE.stretch);
		}
		P.reset();
		o.additive = 0;
		o.gravity = 6;
		o.drag = 1.1;
		o.hit = HIT.end;
		o.fadePow = .6;
		const nc = Math.round(36 * q);
		for (let i = 0; i < nc; i++) {
			const a = R() * Math.PI * 2, e = Math.asin(.15 + R() * .8), sp = 7 + R() * 14;
			o.ax = R() - .5;
			o.ay = R() - .5;
			o.az = R() - .5;
			o.rot = R() * 6.28;
			o.spin = (R() - .5) * 10;
			o.delay = R() * .08;
			const s = .16 + R() * .14, k = .85 + R() * .15;
			P.spawn(x + (R() - .5) * 7, y + (R() - .3) * 2, z + dz * R() * 1.5, Math.cos(a) * Math.cos(e) * sp * .8, Math.sin(e) * sp, half(a) * Math.cos(e) * sp, 1 + R() * .8, s * .7, s * .7, CREAM[0] * k, CREAM[1] * k, CREAM[2] * k, 1, SPR.chunkA + i % 2, MODE.tumble);
		}
		P.reset();
		o.additive = .9;
		o.drag = 2;
		o.gravity = -.3;
		o.turb = 1.6;
		o.fadeIn = .03;
		o.fadePow = 1.1;
		o.heat = .9;
		o.hit = HIT.end;
		const ne = Math.round(380 * q);
		for (let i = 0; i < ne; i++) {
			const a = R() * Math.PI * 2, e = Math.asin(R() * .96), sp = 10 + R() * 60;
			const c = i % 4 === 0 ? AMBER : FIRE$1, k = 1.6;
			o.rot = R() * 6.28;
			P.spawn(x + (R() - .5) * 10, y + (R() - .5) * 4, z, Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp * .6, half(a) * Math.cos(e) * sp, 1.3 + R() * 2, .12 + R() * .12, .05, c[0] * k, c[1] * k, c[2] * k, 1, SPR.ember);
		}
		o.drag = .8;
		o.gravity = -.2;
		o.turb = 1.2;
		o.fadeIn = .1;
		o.heat = .6;
		const na = Math.round(170 * q);
		for (let i = 0; i < na; i++) {
			const a = R() * Math.PI, rad = 6 + R() * 40;
			const c = Math.cos(a), sn = (Math.sin(a) * .9 + .1) * dz;
			const ex = x + c * rad, ey = .3 + R() * R() * 12, ez = z + sn * rad;
			if (pitchDistance(ex, ey, ez) < .6) continue;
			o.rot = R() * 6.28;
			o.delay = rad / 110;
			const col = i % 4 === 0 ? AMBER : FIRE$1, k = 1.5;
			P.spawn(ex, ey, ez, c * (2 + R() * 6), (R() - .3) * 3, sn * (2 + R() * 6), 1.1 + R() * 2, .1 + R() * .12, .04, col[0] * k, col[1] * k, col[2] * k, .9, SPR.ember);
		}
		P.reset();
		o.additive = 0;
		o.drag = 2.2;
		o.gravity = -.7;
		o.soft = .3;
		o.fadeIn = .1;
		o.ease = 2.2;
		o.fadePow = 1.4;
		o.turb = .7;
		o.hit = HIT.end;
		const nm = Math.round(26 * q);
		for (let i = 0; i < nm; i++) {
			const a = R() * Math.PI * 2, sp = 3 + R() * 12;
			o.rot = R() * 6.28;
			o.spin = (R() - .5) * .6;
			o.delay = .12 + R() * .3;
			const k = .85 + R() * .15;
			P.spawn(x + (R() - .5) * 8, .8 + R() * 4.5, z + dz * (.5 + R() * 2), Math.cos(a) * sp, 1 + R() * 4, half(a) * sp, 2 + R() * 1.2, 3.2, 8 + R() * 5, k, k * .98, k * .95, .5, SPR.smokeA + i % 3);
		}
		const ncm = Math.round(MAX_COMETS * (q < 1 ? .6 : 1));
		for (let i = 0; i < MAX_COMETS; i++) {
			if (i >= ncm) {
				this.cl[i * 3 + 1] = 0;
				continue;
			}
			const a = (i + R() * .8) / ncm * Math.PI, e = -.04 + R() * R() * .9, sp = 42 + R() * 30;
			this.cp[i * 3] = x + (R() - .5) * 8;
			this.cp[i * 3 + 1] = y + (R() - .5) * 2.5;
			this.cp[i * 3 + 2] = z + dz * .5;
			this.cv[i * 3] = Math.cos(a) * Math.cos(e) * sp;
			this.cv[i * 3 + 1] = Math.sin(e) * sp;
			this.cv[i * 3 + 2] = half(a) * Math.cos(e) * sp;
			this.cl[i * 3] = -R() * .05;
			this.cl[i * 3 + 1] = .9 + R() * .8;
			this.cl[i * 3 + 2] = 0;
			const tr = this.trails;
			tr.color[i * 3] = 1.35;
			tr.color[i * 3 + 1] = .66;
			tr.color[i * 3 + 2] = .12;
			tr.tail[i * 3] = .75;
			tr.tail[i * 3 + 1] = .14;
			tr.tail[i * 3 + 2] = .02;
		}
		P.reset();
	}
	update(time, dt, cam, glows, pools) {
		const t = time - this.start;
		const P = this.parts, o = P.o, R = this.rnd;
		if (t < 0 || t > LAST) {
			this.light.intensity = 0;
			this.chunks.update(dt, this.x, this.y, this.z, AMBER[0], AMBER[1], AMBER[2], 0);
			this.balls.update(dt, this.x, this.y, this.z, AMBER[0], AMBER[1], AMBER[2], 0);
			this.trails.build(cam.x, cam.y, cam.z, time, 2);
			return;
		}
		const dist = Math.hypot(cam.x - this.x, cam.y - this.y, cam.z - this.z);
		const near = .45 + .55 * Math.min(1, Math.max(0, (dist - 6) / 30));
		const rise = Math.min(1, t * 40);
		const inside = .3 + .7 * Math.min(1, Math.max(0, (dist - 5) / 12));
		const hold = t < .4 ? 1 : Math.exp(-(t - .4) * 5.5);
		if (!this.aimed) {
			{
				const x = this.x, y = this.y, z = this.z, dz = this.dz, q = this.amount;
				const half = (a) => (Math.abs(Math.sin(a)) * .82 + .18) * dz;
				const cd = Math.hypot(cam.x - x, cam.y - y, cam.z - z);
				const dim = Math.min(1, Math.max(.62, (cd - 8) / 22 + .62));
				this.dim = dim;
				P.reset();
				o.drag = 5.5;
				o.gravity = -.8;
				o.fadeIn = .02;
				o.ease = 3;
				o.fadePow = 2.4;
				o.turb = .4;
				o.hit = HIT.pass;
				o.pull = .08;
				const nh = Math.round(32 * Math.max(.6, q));
				for (let i = 0; i < nh; i++) {
					const a = R() * Math.PI * 2, e = (R() - .3) * 1.4, sp = 3 + R() * 8;
					o.rot = R() * 6.28;
					o.spin = (R() - .5) * 1.5;
					o.additive = .6;
					o.heat = .4;
					const k = (1.25 + R() * .3) * dim;
					P.spawn(x + (R() - .5) * 10, y + (R() - .35) * 5, z + dz * R() * 1.5, Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp * .8, half(a) * Math.cos(e) * sp * .35, .85 + R() * .45, 5, 11 + R() * 4, k, k, k * .96, .92, SPR.smokeA + i % 3);
				}
				P.reset();
				o.drag = 3.2;
				o.gravity = -1.2;
				o.fadeIn = .03;
				o.ease = 2.4;
				o.fadePow = 1.5;
				o.turb = .6;
				o.hit = HIT.pass;
				o.pull = .05;
				const nf = Math.round(40 * Math.max(.6, q));
				for (let i = 0; i < nf; i++) {
					const a = i / nf * Math.PI * 2 + R() * .3, ring = 6.5 + R() * 3;
					const ox = Math.cos(a) * ring, oy = Math.max(-1.6, Math.sin(a) * ring * .6);
					const sp = 6 + R() * 12;
					o.rot = R() * 6.28;
					o.spin = (R() - .5) * 2;
					o.additive = .3;
					o.heat = .1;
					const c = i % 3 === 0 ? AMBER : FIRE$1, k = (1.15 + R() * .35) * (.6 + .4 * dim);
					P.spawn(x + ox, y + .6 + oy, z + dz * R() * .8, Math.cos(a) * sp, Math.sin(a) * sp * .6 + 1, dz * (.5 + R() * 1.5), .7 + R() * .5, 3, 7 + R() * 3, c[0] * k, c[1] * k, c[2] * k, .8, SPR.smokeA + i % 3);
				}
			}
			this.aimed = true;
			P.reset();
			o.additive = .95;
			o.stretch = .06;
			o.heat = 1;
			o.drag = .3;
			o.gravity = 9;
			o.fadePow = 1.1;
			o.hit = HIT.bounce;
			o.bounce = .4;
			const n = Math.round(160 * this.amount);
			for (let i = 0; i < n; i++) {
				const f = .45 + R() * .55, side = (R() - .5) * 16;
				const dx = cam.x - this.x, dz2 = cam.z - this.z, dl = Math.max(.001, Math.hypot(dx, dz2));
				const tx = this.x + dx * f - dz2 / dl * side, tz = this.z + dz2 * f + dx / dl * side;
				const T = .45 + R() * .4;
				const sx = this.x + (R() - .5) * 6, sy = this.y + (R() - .3) * 3, sz = this.z;
				const c = i % 3 === 0 ? FIRE$1 : GOLD, k = 1.7;
				P.spawn(sx, sy, sz, (tx - sx) / T, (.2 - sy) / T + 4.5 * T, (tz - sz) / T, T + .25 + R() * .5, .26 + R() * .16, .08, c[0] * k, c[1] * k, c[2] * k, 1, SPR.spark, MODE.stretch);
			}
			P.reset();
		}
		this.light.intensity = (34 * Math.exp(-t * 10) + 30 * hold * Math.min(1, t * 12) + 4 * Math.exp(-t * 1.5)) * (.6 + .4 * near);
		const swell = 1 - Math.exp(-t * 12);
		glows.add(this.x, this.y + .6, this.z, 10 + 5 * swell, 2.3 * this.dim, 2.25 * this.dim, 2.15 * this.dim, hold * rise * inside, SPR.disc, .95, 0, .95, 1.6);
		glows.add(this.x, this.y + .6, this.z, 22 + 8 * swell, 1.15 * this.dim, .85 * this.dim, .5 * this.dim, hold * rise * .6 * inside, SPR.glow, .95, 0, .9, 1.6);
		for (let k = 0; k < 7; k++) {
			const a = k / 6 * Math.PI, r = 8 + 2 * swell;
			glows.add(this.x + Math.cos(a) * r, this.y + .4 + Math.sin(a) * r * .55, this.z, 13 + 4 * swell, FIRE$1[0] * 1.3, FIRE$1[1] * 1.3, FIRE$1[2] * 1.3, (.38 * hold + .06 * Math.exp(-t * 2)) * near * rise, SPR.glow, .85, 0, 1, 2);
		}
		const flash = Math.exp(-t * 14);
		glows.add(this.x, this.y, this.z, 20, 1.8, 1.5, 1.1, flash * .5 * near, SPR.glow, .9, 0, 1, 2);
		glows.add(this.x, this.y, this.z, 60, 1.3, .55, .15, Math.exp(-t * 5) * .45 * near, SPR.burst, .75, .4, 1, 2);
		pools.addFlat(this.x, .05, this.z + this.dz * 3, 26, AMBER[0], AMBER[1], AMBER[2], (.7 * hold + .3 * Math.exp(-t * 2)) * .1, SPR.disc, 0, 1, 0, .5);
		const lit = 2.2 * hold + .3 * Math.exp(-t * 2);
		this.chunks.update(dt, this.x, this.y, this.z, AMBER[0], AMBER[1], AMBER[2], lit);
		this.balls.update(dt, this.x, this.y, this.z, AMBER[0], AMBER[1], AMBER[2], lit);
		const tr = this.trails;
		for (let i = 0; i < MAX_COMETS; i++) {
			const life = this.cl[i * 3 + 1];
			if (life <= 0) continue;
			let age = this.cl[i * 3];
			age += dt;
			this.cl[i * 3] = age;
			if (age < 0) continue;
			const px = this.cp[i * 3], py = this.cp[i * 3 + 1], pz = this.cp[i * 3 + 2];
			const k = Math.exp(-1.5 * dt);
			const vx = this.cv[i * 3] * k, vy = (this.cv[i * 3 + 1] - 12 * dt) * k, vz = this.cv[i * 3 + 2] * k;
			const nx = px + vx * dt, ny = py + vy * dt, nz = pz + vz * dt;
			this.cv[i * 3] = vx;
			this.cv[i * 3 + 1] = vy;
			this.cv[i * 3 + 2] = vz;
			const k01 = age / life;
			const struck = dt > 0 && pitchDistance(nx, ny, nz) < .3;
			const hx = struck ? px : nx, hy = struck ? py : ny, hz = struck ? pz : nz;
			this.cp[i * 3] = hx;
			this.cp[i * 3 + 1] = hy;
			this.cp[i * 3 + 2] = hz;
			const done = age >= life || struck;
			tr.feed(i, hx, hy, hz, done ? 0 : 1, time);
			glows.add(hx, hy, hz, 1.3, 1.9, 1.25, .45, .9 * (1 - k01 * .5), SPR.flare, .9, age * 5 + i, 1, 0);
			glows.add(hx, hy, hz, 2.8, GOLD[0] * 1.2, GOLD[1] * 1.2, GOLD[2] * 1.2, .45, SPR.glow, .6, 0, 1, 0);
			let gone = this.cl[i * 3 + 2] + Math.hypot(hx - px, hy - py, hz - pz);
			if (gone > 1.5) {
				P.reset();
				o.additive = .95;
				o.drag = 3;
				o.gravity = .6;
				o.heat = .7;
				o.fadePow = 1.2;
				o.hit = HIT.end;
				o.turb = .15;
				while (gone > 1.5) {
					gone -= 1.5;
					const f = gone / Math.max(1e-4, Math.hypot(hx - px, hy - py, hz - pz));
					P.spawn(hx - (hx - px) * f, hy - (hy - py) * f, hz - (hz - pz) * f, vx * .03, vy * .03, vz * .03, .5 + R() * .6, .16, .08, AMBER[0] * 1.8, AMBER[1] * 1.8, AMBER[2] * 1.8, 1, SPR.ember);
				}
			}
			this.cl[i * 3 + 2] = gone;
			if (done) {
				this.cl[i * 3 + 1] = 0;
				P.reset();
				o.additive = .85;
				o.drag = 2.5;
				o.gravity = 5;
				o.heat = 1;
				o.stretch = .04;
				o.fadePow = 1.4;
				o.hit = HIT.bounce;
				o.bounce = .4;
				for (let j = 0; j < 14; j++) {
					const a = R() * Math.PI * 2, e = Math.asin(R() * 2 - 1), sp = 4 + R() * 10;
					P.spawn(hx, hy, hz, Math.cos(a) * Math.cos(e) * sp, Math.sin(e) * sp, Math.sin(a) * Math.cos(e) * sp, .3 + R() * .4, .07, .02, FIRE$1[0] * 1.6, FIRE$1[1] * 1.6, FIRE$1[2] * 1.6, 1, SPR.spark, MODE.stretch);
				}
				P.reset();
				o.additive = .85;
				o.ease = 3;
				o.rot = R() * 6;
				o.hit = HIT.pass;
				o.pull = .3;
				P.spawn(hx, hy, hz, 0, 0, 0, .22, .7, 2.6, 1.8, 1.5, 1.1, .5, SPR.flare);
			}
		}
		tr.build(cam.x, cam.y, cam.z, time, 2);
		P.reset();
	}
};
//#endregion
//#region src/games/boostball/engine/render/fx/marker.ts
var N = 14;
var R = .97;
var INNER = [.84, .15];
var GAP = [.07, .55];
var HALF = R * 1.18;
var FILLET = ARENA.filletFloor;
function surface(x, y, out) {
	const w = arenaDistance(x, y, FILLET + .01);
	out.w = w;
	if (w >= FILLET) out.h = 0;
	else {
		const u = FILLET - Math.max(w, 0);
		out.h = FILLET - Math.sqrt(Math.max(0, FILLET * FILLET - u * u));
	}
}
var VERT = `
attribute float aFade;
varying vec2 vP;
varying float vFade;
void main() {
  vP = uv;
  vFade = aFade;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`;
var FRAG = `
uniform float uOuter;
uniform float uInner;
uniform float uInnerA;
uniform float uGap;
uniform float uAlpha;
varying vec2 vP;
varying float vFade;
float band(float d, float halfW, float aa) {
  return clamp((halfW - d) / aa + 0.5, 0.0, 1.0);
}
void main() {
  float r = length(vP);
  float aa = max(fwidth(r), 1e-4);
  float wOut = max(0.036, aa * 0.8);
  float wIn = max(0.028, aa * 0.7);
  float ring = band(abs(r - uOuter), wOut, aa);
  // four arcs centred on the diagonals, gaps on the axes
  float q = abs(mod(atan(vP.y, vP.x), 1.5707963) - 0.7853982); // 0 at an arc's middle, pi/4 at a gap
  float along = q * uInner;
  float aaA = max(fwidth(along), 1e-4);
  float arc = clamp(((0.7853982 - uGap) * uInner - along) / aaA + 0.5, 0.0, 1.0);
  float inner = band(abs(r - uInner), wIn, aa) * uInnerA * arc;
  float line = max(ring, inner);
  // a soft dark edge keeps it readable on the white markings
  float dark = max(band(abs(r - uOuter), wOut + 0.05 + aa, 0.06 + aa), band(abs(r - uInner), wIn + 0.04 + aa, 0.05 + aa) * uInnerA * clamp(((0.7853982 - uGap) * uInner - along) / (aaA + 0.05) + 0.5, 0.0, 1.0)) * 0.34;
  // from far away the rings cannot be told apart, so the marker fills in to a solid spot
  float fill = (1.0 - smoothstep(uOuter - aa, uOuter + aa, r)) * mix(0.07, 0.8, smoothstep(0.05, 0.3, aa));
  float a = max(max(line * 0.95, dark), fill);
  vec3 col = vec3(mix(fill > dark ? 1.0 : 0.0, 1.0, line));
  gl_FragColor = vec4(linearToOutputTexel(vec4(col, 1.0)).rgb, a * uAlpha * vFade);
}
`;
var LINE_FRAG = `
uniform float uAlpha;
varying vec2 vP;
varying float vFade;
void main() {
  // a white core with a soft dark edge, so the line shows against grass, crowd and sky alike
  float x = abs(vP.x * 2.0 - 1.0);
  float core = 1.0 - smoothstep(0.3, 0.5, x);
  float edge = (1.0 - smoothstep(0.5, 1.0, x)) * 0.4;
  float a = max(core, edge) * mix(1.0, 0.45, vP.y) * vFade;
  gl_FragColor = vec4(vec3(core), a * uAlpha);
}
`;
var BallMarker = class {
	mesh;
	line;
	pos;
	fade;
	mat;
	lineMat;
	linePos;
	s = {
		h: 0,
		w: 0
	};
	lineA = 0;
	gridX = NaN;
	gridY = NaN;
	fadeFlat = true;
	pipX = 0;
	pipY = 0;
	pipZ = 0;
	pipSize = 0;
	pip = 0;
	constructor() {
		const n1 = 15;
		const g = new BufferGeometry();
		const uv = /* @__PURE__ */ new Float32Array(450);
		const idx = [];
		for (let j = 0; j < n1; j++) for (let i = 0; i < n1; i++) {
			const k = j * n1 + i;
			uv[k * 2] = (i / N * 2 - 1) * HALF;
			uv[k * 2 + 1] = (j / N * 2 - 1) * HALF;
			if (i < N && j < N) idx.push(k, k + n1, k + 1, k + 1, k + n1, k + n1 + 1);
		}
		this.pos = new BufferAttribute(/* @__PURE__ */ new Float32Array(675), 3);
		this.pos.setUsage(DynamicDrawUsage);
		this.fade = new BufferAttribute((/* @__PURE__ */ new Float32Array(225)).fill(1), 1);
		this.fade.setUsage(DynamicDrawUsage);
		g.setAttribute("position", this.pos);
		g.setAttribute("uv", new BufferAttribute(uv, 2));
		g.setAttribute("aFade", this.fade);
		g.setIndex(idx);
		this.mat = new ShaderMaterial({
			uniforms: {
				uOuter: { value: R },
				uInner: { value: INNER[0] },
				uInnerA: { value: 1 },
				uGap: { value: GAP[0] },
				uAlpha: { value: 1 }
			},
			vertexShader: VERT,
			fragmentShader: FRAG,
			transparent: true,
			depthWrite: false,
			toneMapped: false,
			side: 2,
			forceSinglePass: true,
			polygonOffset: true,
			polygonOffsetFactor: -3,
			polygonOffsetUnits: -3
		});
		this.mesh = new Mesh(g, this.mat);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = 3;
		const lg = new BufferGeometry();
		this.linePos = new BufferAttribute(/* @__PURE__ */ new Float32Array(12), 3);
		this.linePos.setUsage(DynamicDrawUsage);
		lg.setAttribute("position", this.linePos);
		lg.setAttribute("uv", new BufferAttribute(new Float32Array([
			0,
			0,
			1,
			0,
			0,
			1,
			1,
			1
		]), 2));
		lg.setAttribute("aFade", new BufferAttribute(new Float32Array([
			1,
			1,
			1,
			1
		]), 1));
		lg.setIndex([
			0,
			1,
			2,
			1,
			3,
			2
		]);
		this.lineMat = new ShaderMaterial({
			uniforms: { uAlpha: { value: 0 } },
			vertexShader: VERT,
			fragmentShader: LINE_FRAG,
			transparent: true,
			depthWrite: false,
			toneMapped: false,
			side: 2,
			forceSinglePass: true
		});
		this.line = new Mesh(lg, this.lineMat);
		this.line.frustumCulled = false;
		this.line.renderOrder = 4;
	}
	update(bx, by, bz, visible, cam, pxAngle, dt) {
		const s = this.s;
		const p = this.pos.array;
		const f = this.fade.array;
		const n1 = 15;
		surface(bx, by, s);
		const centreH = s.h, centreW = s.w;
		const lift = .02;
		if (bx !== this.gridX || by !== this.gridY) {
			this.gridX = bx;
			this.gridY = by;
			const flat = centreW > FILLET + HALF * 2 * 1.5;
			for (let j = 0; j < n1; j++) for (let i = 0; i < n1; i++) {
				const k = j * n1 + i;
				const ox = (i / N * 2 - 1) * HALF, oy = (j / N * 2 - 1) * HALF;
				let h = 0, fade = 1;
				if (!flat) {
					surface(bx + ox * 2, by + oy * 2, s);
					h = s.h;
					const t = Math.min(1, Math.max(0, (s.w - FILLET * .3) / (FILLET * .65)));
					fade = t * t * (3 - 2 * t);
				}
				p[k * 3] = bx * .5 + ox;
				p[k * 3 + 1] = h * .5 + lift;
				p[k * 3 + 2] = by * .5 + oy;
				f[k] = fade;
			}
			this.pos.needsUpdate = true;
			if (!flat || !this.fadeFlat) this.fade.needsUpdate = true;
			this.fadeFlat = flat;
		}
		const height = Math.max(0, (bz - BALL.radius - centreH) * .5);
		const t = Math.min(1, height / 10);
		const k = t * t * t * (t * (t * 6 - 15) + 10);
		const u = this.mat.uniforms;
		u.uInner.value = INNER[0] + (INNER[1] - INNER[0]) * k;
		u.uGap.value = GAP[0] + (GAP[1] - GAP[0]) * k;
		u.uInnerA.value = 1;
		u.uAlpha.value = visible ? 1 : 0;
		const want = 0;
		this.lineA += (want - this.lineA) * Math.min(1, dt * 10);
		this.lineMat.uniforms.uAlpha.value = this.lineA;
		const x = bx * .5, z = by * .5;
		const top = (bz - BALL.radius) * .5, bot = centreH * .5 + lift;
		const dx = cam.x - x, dz = cam.z - z;
		const dl = Math.sqrt(dx * dx + dz * dz) || 1;
		const dy = cam.y - (top + bot) * .5;
		const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
		const hw = Math.max(.045, dist * pxAngle * 2.4);
		const sx = -dz / dl * hw, sz = dx / dl * hw;
		const l = this.linePos.array;
		l[0] = x - sx;
		l[1] = bot;
		l[2] = z - sz;
		l[3] = x + sx;
		l[4] = bot;
		l[5] = z + sz;
		l[6] = x - sx;
		l[7] = top;
		l[8] = z - sz;
		l[9] = x + sx;
		l[10] = top;
		l[11] = z + sz;
		this.linePos.needsUpdate = true;
		const gy = cam.y - bot;
		const gd = Math.sqrt(dx * dx + gy * gy + dz * dz) || 1;
		const tall = 2 * R * Math.abs(cam.y - bot) / gd / (pxAngle * gd);
		this.pip = visible ? Math.min(1, Math.max(0, (3 - tall) / 2)) : 0;
		this.pipSize = pxAngle * gd * 10;
		this.pipX = x;
		this.pipY = bot + this.pipSize * .25;
		this.pipZ = z;
	}
};
//#endregion
//#region src/games/boostball/engine/render/fx/pads-geometry.ts
var ZONE = {
	body: 0,
	tube: 1,
	lens: 2,
	strip: 3,
	dish: 4
};
var RUBBER = {
	zone: ZONE.body,
	rough: .86,
	metal: 0,
	col: [
		.028,
		.028,
		.031
	]
};
var ENAMEL = {
	zone: ZONE.body,
	rough: .3,
	metal: .08,
	col: [
		.64,
		.65,
		.665
	]
};
var SHELL = {
	zone: ZONE.body,
	rough: .3,
	metal: .08,
	col: [
		.64,
		.65,
		.665
	],
	accent: true
};
var SATIN = {
	zone: ZONE.body,
	rough: .38,
	metal: .25,
	col: [
		.045,
		.047,
		.053
	]
};
var GUNMETAL = {
	zone: ZONE.body,
	rough: .42,
	metal: 1,
	col: [
		.2,
		.21,
		.235
	],
	turned: true
};
var CAST = {
	zone: ZONE.body,
	rough: .5,
	metal: 1,
	col: [
		.15,
		.158,
		.178
	]
};
var TRIM = {
	zone: ZONE.body,
	rough: .48,
	metal: .6,
	col: [
		.07,
		.072,
		.08
	]
};
var STEEL = {
	zone: ZONE.body,
	rough: .27,
	metal: 1,
	col: [
		.72,
		.73,
		.76
	]
};
var SHADOW = {
	zone: ZONE.body,
	rough: .9,
	metal: 0,
	col: [
		.006,
		.006,
		.007
	]
};
var TUBE = {
	zone: ZONE.tube,
	rough: .16,
	metal: 0,
	col: [
		.045,
		.022,
		.008
	]
};
var LENS = {
	zone: ZONE.lens,
	rough: .08,
	metal: 0,
	col: [
		.05,
		.04,
		.035
	]
};
var STRIP = {
	zone: ZONE.strip,
	rough: .3,
	metal: 1,
	col: [
		.11,
		.115,
		.13
	]
};
var DISH = {
	zone: ZONE.dish,
	rough: .2,
	metal: 1,
	col: [
		.34,
		.32,
		.29
	]
};
var S0 = {
	base: .545,
	feet: .6,
	tube: .357,
	lens: .28,
	lensTop: .11,
	top: .138,
	segments: 4
};
var B0 = {
	base: .945,
	feet: 1.03,
	tube: .748,
	lens: .252,
	lensTop: .11,
	top: .15,
	segments: 10,
	armLight: .6,
	armLightTop: .142
};
var SCALE_SMALL = [.9, .58];
var SCALE_BIG = [.84, .56];
var SMALL = {
	base: S0.base * SCALE_SMALL[0],
	feet: S0.feet * SCALE_SMALL[0],
	tube: S0.tube * SCALE_SMALL[0],
	lens: S0.lens * SCALE_SMALL[0],
	lensTop: S0.lensTop * SCALE_SMALL[1],
	top: S0.top * SCALE_SMALL[1],
	segments: S0.segments
};
var BIG = {
	base: B0.base * SCALE_BIG[0],
	feet: B0.feet * SCALE_BIG[0],
	tube: B0.tube * SCALE_BIG[0],
	lens: B0.lens * SCALE_BIG[0],
	lensTop: B0.lensTop * SCALE_BIG[1],
	top: B0.top * SCALE_BIG[1],
	segments: B0.segments,
	armLight: B0.armLight * SCALE_BIG[0],
	armLightTop: B0.armLightTop * SCALE_BIG[1]
};
var unit = (x, y) => {
	const l = Math.hypot(x, y) || 1;
	return [x / l, y / l];
};
var Builder = class {
	segs;
	pos = [];
	nrm = [];
	col = [];
	mat = [];
	uv = [];
	idx = [];
	constructor(segs) {
		this.segs = segs;
	}
	vert(x, y, z, nx, ny, nz, s, u, v) {
		this.pos.push(x, y, z);
		this.nrm.push(nx, ny, nz);
		this.col.push(s.col[0], s.col[1], s.col[2]);
		this.mat.push(s.zone, s.rough, s.metal, s.accent ? 2 : s.turned ? 1 : 0);
		this.uv.push(u, v);
		return this.pos.length / 3 - 1;
	}
	tri(a, b, c) {
		const p = this.pos, n = this.nrm;
		const ux = p[b * 3] - p[a * 3], uy = p[b * 3 + 1] - p[a * 3 + 1], uz = p[b * 3 + 2] - p[a * 3 + 2];
		const vx = p[c * 3] - p[a * 3], vy = p[c * 3 + 1] - p[a * 3 + 1], vz = p[c * 3 + 2] - p[a * 3 + 2];
		const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
		if (cx * cx + cy * cy + cz * cz < 1e-18) return;
		if (cx * (n[a * 3] + n[b * 3] + n[c * 3]) + cy * (n[a * 3 + 1] + n[b * 3 + 1] + n[c * 3 + 1]) + cz * (n[a * 3 + 2] + n[b * 3 + 2] + n[c * 3 + 2]) >= 0) this.idx.push(a, b, c);
		else this.idx.push(a, c, b);
	}
	band(r0, y0, r1, y1, s, n0, n1, u0 = 0, u1 = 1) {
		const own = unit(y1 - y0, r0 - r1);
		const a = n0 ?? own, b = n1 ?? own;
		const N = this.segs;
		const base = this.pos.length / 3;
		for (let i = 0; i <= N; i++) {
			const t = (i / N - .5) * Math.PI * 2, sn = Math.sin(t), cs = Math.cos(t);
			this.vert(r0 * sn, y0, r0 * cs, a[0] * sn, a[1], a[0] * cs, s, u0, i / N);
			this.vert(r1 * sn, y1, r1 * cs, b[0] * sn, b[1], b[0] * cs, s, u1, i / N);
		}
		for (let i = 0; i < N; i++) {
			const k = base + i * 2;
			this.tri(k, k + 1, k + 2);
			this.tri(k + 2, k + 1, k + 3);
		}
	}
	run(pts, stuff) {
		for (let i = 0; i + 1 < pts.length; i++) this.band(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], stuff[Math.min(i, stuff.length - 1)]);
	}
	curve(pts, s) {
		const seg = [];
		for (let i = 0; i + 1 < pts.length; i++) seg.push(unit(pts[i + 1][1] - pts[i][1], pts[i][0] - pts[i + 1][0]));
		const at = (i) => {
			if (pts[i][0] < 1e-6) return [0, 1];
			if (i === 0) return seg[0];
			if (i === pts.length - 1) return seg[seg.length - 1];
			return unit(seg[i - 1][0] + seg[i][0], seg[i - 1][1] + seg[i][1]);
		};
		const last = pts.length - 1;
		for (let i = 0; i < last; i++) this.band(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], s, at(i), at(i + 1), i / last, (i + 1) / last);
	}
	block(t, rOut, rIn, wOut, wIn, yBase, yOut, yIn, bevel, side, top, edge = side) {
		const sn = Math.sin(t), cs = Math.cos(t);
		const corner = (r, w) => [r * sn + w * cs, r * cs - w * sn];
		const c = [
			corner(rOut, -wOut),
			corner(rOut, wOut),
			corner(rIn, wIn),
			corner(rIn, -wIn)
		];
		const h = [
			yOut,
			yOut,
			yIn,
			yIn
		];
		const mx = (c[0][0] + c[1][0] + c[2][0] + c[3][0]) / 4, mz = (c[0][1] + c[1][1] + c[2][1] + c[3][1]) / 4;
		const my = (yBase + (yOut + yIn) / 2) / 2;
		const inset = c.map((p) => {
			const dx = mx - p[0], dz = mz - p[1], l = Math.hypot(dx, dz) || 1;
			return [p[0] + dx / l * bevel * 1.4, p[1] + dz / l * bevel * 1.4];
		});
		const quad = (q, s, uvs) => {
			const ux = q[1][0] - q[0][0], uy = q[1][1] - q[0][1], uz = q[1][2] - q[0][2];
			const vx = q[3][0] - q[0][0], vy = q[3][1] - q[0][1], vz = q[3][2] - q[0][2];
			let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
			const l = Math.hypot(nx, ny, nz) || 1;
			nx /= l;
			ny /= l;
			nz /= l;
			const fx = (q[0][0] + q[2][0]) / 2 - mx, fy = (q[0][1] + q[2][1]) / 2 - my, fz = (q[0][2] + q[2][2]) / 2 - mz;
			if (nx * fx + ny * fy + nz * fz < 0) {
				nx = -nx;
				ny = -ny;
				nz = -nz;
			}
			const v = q.map((p, i) => this.vert(p[0], p[1], p[2], nx, ny, nz, s, uvs ? uvs[i][0] : 0, uvs ? uvs[i][1] : 0));
			this.tri(v[0], v[1], v[2]);
			this.tri(v[0], v[2], v[3]);
		};
		for (let i = 0; i < 4; i++) {
			const j = (i + 1) % 4;
			quad([
				[
					c[i][0],
					yBase,
					c[i][1]
				],
				[
					c[j][0],
					yBase,
					c[j][1]
				],
				[
					c[j][0],
					h[j] - bevel,
					c[j][1]
				],
				[
					c[i][0],
					h[i] - bevel,
					c[i][1]
				]
			], side);
			quad([
				[
					c[i][0],
					h[i] - bevel,
					c[i][1]
				],
				[
					c[j][0],
					h[j] - bevel,
					c[j][1]
				],
				[
					inset[j][0],
					h[j],
					inset[j][1]
				],
				[
					inset[i][0],
					h[i],
					inset[i][1]
				]
			], edge);
		}
		quad([
			[
				inset[0][0],
				h[0],
				inset[0][1]
			],
			[
				inset[1][0],
				h[1],
				inset[1][1]
			],
			[
				inset[2][0],
				h[2],
				inset[2][1]
			],
			[
				inset[3][0],
				h[3],
				inset[3][1]
			]
		], top, [
			[0, 0],
			[1, 0],
			[1, 1],
			[0, 1]
		]);
	}
	bolt(t, r, y, size, height, s) {
		const cx = r * Math.sin(t), cz = r * Math.cos(t);
		const top = this.vert(cx, y + height, cz, 0, 1, 0, s, .5, .5);
		for (let i = 0; i < 6; i++) {
			const a0 = t + i / 6 * Math.PI * 2, a1 = t + (i + 1) / 6 * Math.PI * 2, am = (a0 + a1) / 2;
			const x0 = cx + Math.sin(a0) * size, z0 = cz + Math.cos(a0) * size, x1 = cx + Math.sin(a1) * size, z1 = cz + Math.cos(a1) * size;
			const nx = Math.sin(am), nz = Math.cos(am);
			const v0 = this.vert(x0, y, z0, nx, 0, nz, s, 0, 0), v1 = this.vert(x1, y, z1, nx, 0, nz, s, 1, 0);
			const v2 = this.vert(x1, y + height, z1, nx, 0, nz, s, 1, 1), v3 = this.vert(x0, y + height, z0, nx, 0, nz, s, 0, 1);
			this.tri(v0, v1, v2);
			this.tri(v0, v2, v3);
			const t0 = this.vert(x0, y + height, z0, 0, 1, 0, s, 0, 0), t1 = this.vert(x1, y + height, z1, 0, 1, 0, s, 1, 0);
			this.tri(top, t0, t1);
		}
	}
	build(scale = [1, 1]) {
		const [sx, sy] = scale;
		const pos = new Float32Array(this.pos), nrm = new Float32Array(this.nrm);
		for (let i = 0; i < pos.length; i += 3) {
			pos[i] *= sx;
			pos[i + 1] *= sy;
			pos[i + 2] *= sx;
			const nx = nrm[i] / sx, ny = nrm[i + 1] / sy, nz = nrm[i + 2] / sx, l = Math.hypot(nx, ny, nz) || 1;
			nrm[i] = nx / l;
			nrm[i + 1] = ny / l;
			nrm[i + 2] = nz / l;
		}
		const g = new BufferGeometry();
		g.setAttribute("position", new BufferAttribute(pos, 3));
		g.setAttribute("normal", new BufferAttribute(nrm, 3));
		g.setAttribute("color", new BufferAttribute(new Float32Array(this.col), 3));
		g.setAttribute("aMat", new BufferAttribute(new Float32Array(this.mat), 4));
		g.setAttribute("uv", new BufferAttribute(new Float32Array(this.uv), 2));
		g.setIndex(this.idx);
		return g;
	}
};
var bead = (rc, y, halfW, h, n) => {
	const pts = [];
	for (let k = 0; k <= n; k++) {
		const a = Math.PI * k / n;
		pts.push([rc + halfW * Math.cos(a), y + h * Math.sin(a)]);
	}
	return pts;
};
var dome = (r, y, h, n) => {
	const pts = [];
	for (let k = 0; k <= n; k++) {
		const a = Math.PI * .5 * k / n;
		pts.push([k === n ? 0 : r * Math.cos(a), y + h * Math.sin(a)]);
	}
	return pts;
};
var bowl = (r0, y0, r1, y1, n) => {
	const pts = [];
	for (let k = 0; k <= n; k++) {
		const t = k / n;
		pts.push([r0 + (r1 - r0) * t, y1 + (y0 - y1) * (1 - t) * (1 - t)]);
	}
	return pts;
};
var steps = (detail, full) => Math.max(3, Math.round(full * (detail < 1 ? .7 : 1)));
function smallPadGeometry(detail) {
	const b = new Builder(Math.round(48 * detail));
	b.run([
		[.553, -.02],
		[.538, .036],
		[.514, .036],
		[.52, .043],
		[.52, .071],
		[.494, .097],
		[.402, .104],
		[.388, .093],
		[.388, .086]
	], [
		RUBBER,
		SHADOW,
		SHADOW,
		TRIM,
		SATIN,
		SHELL,
		ENAMEL,
		GUNMETAL
	]);
	b.band(.388, .086, .326, .086, GUNMETAL);
	b.curve(bead(S0.tube, .086, .025, .033, steps(detail, 5)), TUBE);
	b.run([
		[.326, .086],
		[.322, .111],
		[.313, .12],
		[.292, .12],
		[S0.lens, S0.lensTop]
	], [
		GUNMETAL,
		STEEL,
		GUNMETAL,
		STEEL
	]);
	b.curve(dome(S0.lens, S0.lensTop, S0.top - S0.lensTop, steps(detail, 6)), LENS);
	for (let k = 0; k < S0.segments; k++) {
		const t = (k / S0.segments - .5) * Math.PI * 2;
		b.block(t, S0.feet, .49, .1, .085, -.02, .04, .058, .012, RUBBER, RUBBER);
		b.block(t, .556, .318, .06, .046, .03, .1, .132, .01, CAST, STRIP);
		if (detail >= .6) for (const off of [-.42, .42]) b.bolt(t + Math.PI / 4 + off, .452, .099, .016, .009, STEEL);
	}
	return b.build(SCALE_SMALL);
}
function bigPadGeometry(detail) {
	const b = new Builder(Math.round(72 * detail));
	b.run([
		[.955, -.02],
		[.938, .04],
		[.912, .04],
		[.92, .048],
		[.92, .078],
		[.89, .107],
		[.802, .115],
		[.787, .103],
		[.787, .092]
	], [
		RUBBER,
		SHADOW,
		SHADOW,
		TRIM,
		SATIN,
		SHELL,
		ENAMEL,
		GUNMETAL
	]);
	b.band(.787, .092, .709, .092, GUNMETAL);
	b.curve(bead(B0.tube, .092, .031, .038, steps(detail, 5)), TUBE);
	b.run([
		[.709, .092],
		[.704, .12],
		[.694, .128],
		[.462, .106],
		[.452, .12],
		[.43, .12]
	], [
		GUNMETAL,
		STEEL,
		GUNMETAL,
		STEEL,
		GUNMETAL
	]);
	b.curve(bowl(.43, .12, .3, .088, steps(detail, 4)), DISH);
	b.run([
		[.3, .088],
		[.296, .112],
		[.287, .12],
		[.264, .12],
		[B0.lens, B0.lensTop]
	], [
		GUNMETAL,
		STEEL,
		GUNMETAL,
		STEEL
	]);
	b.curve(dome(B0.lens, B0.lensTop, .028, steps(detail, 6)), LENS);
	for (let k = 0; k < B0.segments; k++) {
		const t = (k / B0.segments - .5) * Math.PI * 2;
		if (k % 2 === 0) {
			b.block(t, B0.feet, .89, .13, .115, -.02, .046, .066, .014, RUBBER, RUBBER);
			b.block(t, .958, .47, .074, .05, .03, .115, .15, .012, CAST, STRIP);
		} else b.block(t, .812, .69, .04, .036, .08, .142, .142, .008, CAST, GUNMETAL);
		if (detail >= .6) {
			b.bolt(t + .11, .848, .11, .019, .01, STEEL);
			b.bolt(t - .11, .848, .11, .019, .01, STEEL);
		}
	}
	return b.build(SCALE_BIG);
}
function orbGeometry(detail) {
	const sphere = new SphereGeometry(1, Math.round(32 * detail), Math.round(20 * detail));
	const g = new BufferGeometry();
	g.setAttribute("position", sphere.getAttribute("position"));
	g.setIndex(sphere.getIndex());
	return g;
}
function flameGeometry(detail) {
	const segs = Math.round(20 * detail), rows = Math.max(3, Math.round(5 * detail));
	const pos = [], uv = [], idx = [];
	for (let j = 0; j <= rows; j++) for (let i = 0; i <= segs; i++) {
		const t = i / segs * Math.PI * 2;
		pos.push(Math.sin(t), j / rows, Math.cos(t));
		uv.push(i / segs, j / rows);
	}
	for (let j = 0; j < rows; j++) for (let i = 0; i < segs; i++) {
		const a = j * (segs + 1) + i, c = a + segs + 1;
		idx.push(a, a + 1, c, a + 1, c + 1, c);
	}
	const g = new BufferGeometry();
	g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
	g.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
	g.setIndex(idx);
	return g;
}
//#endregion
//#region src/games/boostball/engine/render/fx/pads-shaders.ts
var PAD_COLORS = `
const vec3 PAD_DEEP = vec3(0.95, 0.16, 0.0);
const vec3 PAD_ORANGE = vec3(1.0, 0.34, 0.0);
const vec3 PAD_AMBER = vec3(1.0, 0.52, 0.03);
const vec3 PAD_HOT = vec3(1.0, 0.74, 0.16);
const vec3 PAD_WHITE = vec3(1.0, 0.9, 0.5);
// Light of a given strength in the pads' colours, like anything hot: a deep red orange when dim, orange, then
// amber through most of its bright range, and only at its very brightest the yellow white of a core.
vec3 padHeat(float i) {
  i = max(0.0, i);
  vec3 c = mix(PAD_DEEP, PAD_ORANGE, smoothstep(0.1, 0.5, i));
  c = mix(c, PAD_AMBER, smoothstep(0.5, 1.4, i));
  c = mix(c, PAD_HOT, smoothstep(1.4, 3.0, i));
  c = mix(c, PAD_WHITE, smoothstep(3.0, 5.5, i));
  return c * i;
}
`;
var PAD_LIGHT = `
vec3 padLight(vec3 add, vec3 under) {
#ifdef TONE_MAPPING
  return linearToOutputTexel(vec4(toneMapping(under + add), 1.0)).rgb - linearToOutputTexel(vec4(toneMapping(under), 1.0)).rgb;
#else
  return linearToOutputTexel(vec4(under + add, 1.0)).rgb - linearToOutputTexel(vec4(under, 1.0)).rgb;
#endif
}
`;
var BODY_VERT_HEAD = `
attribute vec4 aMat;
attribute vec4 aPad; // x, z, big, phase
attribute vec4 aState; // on, progress, phase, flash
varying vec4 vPadMat;
varying vec4 vPadState;
varying vec3 vPadLocal;
varying vec2 vPadUv;
varying vec3 vPadToCam;
`;
var BODY_VERT = `
transformed.xz += aPad.xy;
vPadLocal = position;
vPadMat = aMat;
vPadState = aState;
vPadUv = uv;
vPadToCam = cameraPosition - (modelMatrix * vec4(transformed, 1.0)).xyz;
`;
var BODY_FRAG_HEAD = `
uniform float uPadTime;
uniform float uPadSegs;
uniform float uPadLens;
uniform float uPadTube;
uniform float uPadBig;
uniform sampler2D tPadNoise;
varying vec4 vPadMat;
varying vec4 vPadState;
varying vec3 vPadLocal;
varying vec2 vPadUv;
varying vec3 vPadToCam;
float padHole = 0.0; // 1 where the lens's plate is open
vec2 padLensQ = vec2(0.0); // the point of that plate seen through the glass
${PAD_COLORS}
`;
var BODY_ROUGH = `
float roughnessFactor = vPadMat.y;
{
  float pr = length(vPadLocal.xz);
  float keep = clamp(1.0 - fwidth(pr) * 400.0, 0.0, 1.0);
  roughnessFactor += step(0.5, vPadMat.w) * step(vPadMat.w, 1.5) * keep * 0.1 * sin(pr * 1250.0);
}
`;
var BODY_METAL = `
float metalnessFactor = vPadMat.z;
{
  float zone = vPadMat.x;
  if (zone < 0.5 && vPadMat.w > 1.5) {
    // the shell's top: dark satin paint, white enamel only in a short segment between each pair of clamps, so
    // from high up or far off the pad is a dark mark round its amber lens rather than a white ring
    float sa = (atan(vPadLocal.x, vPadLocal.z + 1e-6) / 6.2831853 + 0.5) * uPadSegs;
    float sf = abs(fract(sa) - 0.5);
    float saa = clamp(fwidth(sa), 1e-4, 0.12);
    float white = clamp((mix(0.19, 0.16, uPadBig) - sf) / saa + 0.5, 0.0, 1.0);
    diffuseColor.rgb = mix(vec3(0.045, 0.047, 0.053), diffuseColor.rgb, white);
    roughnessFactor = mix(0.38, roughnessFactor, white);
    metalnessFactor = mix(0.25, metalnessFactor, white);
  }
  if (zone < 0.5 || zone > 3.5) {
    // paint, rubber and metal are never quite even: a little wear in their colour and in their gloss
    vec3 wear = texture2D(tPadNoise, vPadLocal.xz * 1.3 + vPadState.z * 0.37).rgb;
    float grain = texture2D(tPadNoise, vPadLocal.xz * 7.0 + vPadLocal.y * 9.0).b;
    diffuseColor.rgb *= 0.86 + 0.2 * wear.r + 0.08 * (grain - 0.5);
    roughnessFactor = clamp(roughnessFactor + (wear.g - 0.5) * 0.26 + (grain - 0.5) * 0.1, 0.06, 1.0);
  } else if (zone > 1.5 && zone < 2.5) {
    // the lens: a perforated plate lying a little way under the glass (it shifts as the eye moves)
    vec3 V = normalize(vPadToCam);
    padLensQ = vPadLocal.xz - V.xz * min(0.018 / max(V.y, 0.12), uPadLens * 0.3);
    vec2 g = vec2(padLensQ.x + padLensQ.y, padLensQ.x - padLensQ.y) * (0.7071 / 0.019);
    float fw = max(length(fwidth(vPadLocal)), 1e-4);
    float keep = clamp(1.0 - fw / 0.019 * 1.5, 0.0, 1.0); // too fine to draw: its average instead
    float hole = 1.0 - smoothstep(0.24, 0.34, length(fract(g) - 0.5));
    padHole = mix(0.3, hole, keep);
    diffuseColor.rgb = mix(vec3(0.1, 0.085, 0.075), vec3(0.01), padHole);
  }
}
`;
var BODY_EMISSIVE = `
{
  float zone = vPadMat.x;
  float on = vPadState.x, prog = vPadState.y, ph = vPadState.z, flash = vPadState.w;
  float pr = length(vPadLocal.xz);
  float ang = atan(vPadLocal.x, vPadLocal.z + 1e-6) / 6.2831853 + 0.5;
  float fw = max(length(fwidth(vPadLocal)), 1e-4); // metres of pad under one pixel
  float breathe = 0.5 + 0.5 * sin(uPadTime * 2.1 + ph);
  vec3 e = vec3(0.0);
  if (zone < 0.5) {
    // the housing catches the light of the tube beside it, of the lens, and of the orb over the big one
    float spill = exp(-abs(pr - uPadTube) * 16.0) * 0.5 + exp(-max(pr - uPadLens, 0.0) * 9.0) * 0.45 + uPadBig * 0.1 * (1.0 - smoothstep(0.2, 0.9, pr));
    e = PAD_AMBER * spill * on * (0.06 + 0.5 * dot(diffuseColor.rgb, vec3(0.333)));
  } else if (zone < 1.5) {
    // the tube: full and alive when ready; while the pad recharges it fills round from the first clamp,
    // one length a second, with a bright head
    float aa = fw / (6.2831853 * max(pr, 0.05));
    float filled = smoothstep(-aa, aa, prog - ang);
    float lead = (prog - ang) * uPadSegs;
    float head = exp(-lead * lead * 9.0) * step(-0.02, lead) * (1.0 - on) * step(0.001, prog);
    float crown = max(sin(3.14159 * vPadUv.x), 0.0); // (never below nothing: a negative base to pow() is not a number)
    float flow = 0.5 + 0.5 * sin((ang * uPadSegs - uPadTime * 0.22) * 6.2831853 + ph);
    // a saturated body with a hot line along its crown, and slow pulses running round it
    vec3 ready = padHeat((1.5 + 0.12 * breathe + 0.3 * flow) * (0.55 + 0.45 * crown) + pow(crown, 14.0) * (1.6 + 1.2 * flow));
    vec3 charging = padHeat((0.015 + 0.8 * filled) * (0.55 + 0.45 * crown)) + PAD_HOT * head * 2.6;
    e = mix(charging, ready, on);
    e += PAD_HOT * flash * flash * 3.0;
    // thinner than a pixel it is held down, so it cannot sparkle
    e *= mix(0.4, 1.0, clamp(0.05 / fw, 0.0, 1.0));
  } else if (zone < 2.5) {
    // the lens: fire under the plate. It shows through the holes and bleeds into the glass over the middle.
    float rho = length(padLensQ) / uPadLens;
    float core = exp(-rho * rho * 2.4);
    float churn = texture2D(tPadNoise, padLensQ * 1.6 + vec2(uPadTime * 0.07, -uPadTime * 0.05) + ph).r;
    float under = (0.55 + 1.5 * core) * (0.7 + 0.6 * churn);
    vec3 ready = padHeat((padHole * under * 1.5 + 0.35 * under + 2.6 * pow(core, 6.0)) * (0.9 + 0.1 * breathe));
    vec3 charging = PAD_DEEP * (0.012 + 0.5 * prog * prog * prog) * (padHole + 0.15) * (0.3 + core);
    e = mix(charging, ready, on) + PAD_HOT * flash * flash * 3.0 * (0.3 + core);
    e *= mix(0.6, 1.0, clamp(0.25 / fw, 0.0, 1.0));
  } else if (zone < 3.5) {
    // the light on each clamp: a status line on the small pad, a panel on the big pad's arms. It fills inwards
    // while the pad recharges.
    float halfW = mix(0.13, 0.36, uPadBig);
    float v0 = mix(0.1, 0.3, uPadBig);
    float aaU = max(fwidth(vPadUv.x), 1e-4), aaV = max(fwidth(vPadUv.y), 1e-4);
    float mask = clamp((halfW - abs(vPadUv.x - 0.5)) / aaU + 0.5, 0.0, 1.0) * clamp((vPadUv.y - v0) / aaV + 0.5, 0.0, 1.0) * clamp((0.9 - vPadUv.y) / aaV + 0.5, 0.0, 1.0);
    float along = (vPadUv.y - v0) / (0.9 - v0);
    float lit = mix(smoothstep(-0.02, 0.02, prog - along) * 0.75, 1.0, on);
    e = (mix(PAD_ORANGE * 0.9, padHeat(mix(1.8, 2.2, uPadBig) + 0.25 * breathe), on) * lit + PAD_HOT * flash * flash * 3.0) * mask;
    e *= mix(0.5, 1.0, clamp(0.06 / fw, 0.0, 1.0));
  } else {
    // the bowl shows the orb that hangs over it
    float k = 1.0 - smoothstep(uPadLens, uPadLens * 1.8, pr);
    e = PAD_AMBER * on * (0.04 + 0.5 * k * k) * (0.85 + 0.15 * breathe) + PAD_DEEP * (1.0 - on) * prog * prog * 0.1 * k * k;
  }
  // far across the pitch the lights settle to a warm mark, so the glow pass does not swell every pad into a blob
  e *= mix(1.0, 0.55, smoothstep(14.0, 50.0, length(vPadToCam)));
  totalEmissiveRadiance += max(vec3(0.0), e);
}
`;
var BODY_CAP = `
{
  bool glass = vPadMat.x > 0.5 && vPadMat.x < 3.5;
  vec3 lit = glass ? outgoingLight - totalEmissiveRadiance : outgoingLight;
  float m = max(lit.r, max(lit.g, lit.b));
  lit *= min(1.0, 0.92 / max(m, 1e-4));
  outgoingLight = glass ? lit + totalEmissiveRadiance : lit;
}
`;
var POOL_VERT = `
attribute vec4 aPad; // x, z, big, phase
attribute vec4 aState; // on, progress, phase, flash
uniform vec2 uReach; // small, big (metres)
varying vec2 vP;
varying vec2 vW;
varying vec4 vState;
varying float vBig;
void main() {
  float R = mix(uReach.x, uReach.y, aPad.z);
  vP = position.xy * 2.0 * R;
  vec3 world = vec3(aPad.x + vP.x, 0.02, aPad.y + vP.y);
  vW = world.xz;
  vState = aState;
  vBig = aPad.z;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;
var POOL_FRAG = `
uniform float uTime;
uniform vec2 uReach;
uniform vec2 uRim; // radius of the housing at the turf: small, big
uniform vec2 uHigh; // how high the housing stands: small, big
uniform vec2 uSunOff; // how far a shadow falls for each metre of height (world x, z)
uniform sampler2D tNoise;
uniform sampler2D tSunMask; // the stadium's shade on the pitch (see pitch/sunmask.ts)
uniform vec2 uSunMaskHalf;
varying vec2 vP;
varying vec2 vW;
varying vec4 vState;
varying float vBig;
${PAD_LIGHT}
void main() {
  float d = length(vP);
  float R = mix(uReach.x, uReach.y, vBig);
  float rim = mix(uRim.x, uRim.y, vBig);
  float on = vState.x, prog = vState.y, ph = vState.z, flash = vState.w;
  float x = max(d - rim, 0.0);
  float edge = 1.0 - smoothstep(R * 0.5, R, d);
  float fall = 1.0 / (1.0 + x * x * mix(7.0, 1.6, vBig));
  float breathe = 0.5 + 0.5 * sin(uTime * 2.1 + ph);
  float light = on * mix(0.2, 0.25, vBig) * (0.9 + 0.1 * breathe);
  // a pad that is nearly back shows it on the ground first
  light += (1.0 - on) * prog * prog * prog * mix(0.03, 0.09, vBig);
  // the orb's light moves on the ground
  float a = uTime * 0.25 + ph;
  vec2 rp = vec2(vP.x * cos(a) - vP.y * sin(a), vP.x * sin(a) + vP.y * cos(a));
  float drift = texture2D(tNoise, rp * 0.13 + vec2(ph, uTime * 0.02)).r;
  light *= mix(1.0, 0.62 + 0.76 * drift, vBig);
  // turf does not take light evenly
  float blades = texture2D(tNoise, vW * 2.3).b;
  light *= 0.78 + 0.44 * blades;
  // taken, or back: a ring of light runs out over the grass
  float ringR = mix(R * 0.85, rim, flash);
  float ringW = 0.1 + 0.3 * (1.0 - flash);
  float ring = exp(-(d - ringR) * (d - ringR) / (ringW * ringW)) * flash * flash * 0.5;
  vec3 add = vec3(0.7, 0.3, 0.012) * (light * fall * 0.55 * smoothstep(rim, rim + 0.05, d) + ring) * edge;
  // The housing's shadow: close where it meets the turf (on top of the picture's own occlusion pass),
  // and thrown a little way down-sun wherever the roof is not already shading the pitch.
  float contact = 0.3 * exp(-x / 0.04) * step(rim - 0.06, d);
  float sunlit = 1.0 - texture2D(tSunMask, vW / uSunMaskHalf * 0.5 + 0.5).r;
  float dc = length(vP - uSunOff * mix(uHigh.x, uHigh.y, vBig));
  float thrown = 0.24 * sunlit * (1.0 - smoothstep(rim - 0.04, rim + 0.03, dc));
  float shade = max(contact, thrown);
  if (max(add.r, shade) < 0.003) discard;
  gl_FragColor = vec4(padLight(add, vec3(0.08, 0.16, 0.04)), shade);
}
`;
var ORB_VERT = `
attribute vec4 aOrb; // x, y, z, radius
attribute vec4 aOrbS; // phase, flash, charge, unused
varying vec3 vN;
varying vec3 vV;
varying vec3 vS;
void main() {
  vec3 world = aOrb.xyz + position * aOrb.w;
  vN = position;
  vV = cameraPosition - world;
  vS = aOrbS.xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;
var ORB_FRAG = `
uniform float uTime;
varying vec3 vN;
varying vec3 vV;
varying vec3 vS;
${PAD_COLORS}
float orbHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float orbNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(orbHash(i), orbHash(i + vec3(1.0, 0.0, 0.0)), f.x), mix(orbHash(i + vec3(0.0, 1.0, 0.0)), orbHash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(orbHash(i + vec3(0.0, 0.0, 1.0)), orbHash(i + vec3(1.0, 0.0, 1.0)), f.x), mix(orbHash(i + vec3(0.0, 1.0, 1.0)), orbHash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
    f.z);
}
vec3 orbTurn(vec3 p, float a) {
  float c = cos(a), s = sin(a);
  return vec3(c * p.x + s * p.z, p.y, c * p.z - s * p.x);
}
// How much of the fire inside shows at a point of the sphere: thin seams where the crust has cracked (the
// ridges of a noise), finer ones branching off them, and pools where it has melted through. The whole pattern
// crawls and turns slowly about a leaning axis.
float orbFire(vec3 p, float ph) {
  p = vec3(p.x, p.y * 0.94 + p.z * 0.34, p.z * 0.94 - p.y * 0.34);
  p = orbTurn(p, uTime * 0.28 + ph);
  float warp = orbNoise(p * 2.0 + vec3(0.0, uTime * 0.1, ph));
  vec3 q = p * 3.6 + warp * 1.5;
  float a = orbNoise(q + vec3(0.0, -uTime * 0.12, 0.0));
  float b = orbNoise(q * 2.3 + vec3(ph, uTime * 0.16, 0.0));
  float seams = pow(1.0 - abs(2.0 * a - 1.0), 16.0);
  float fine = pow(1.0 - abs(2.0 * b - 1.0), 12.0);
  float pools = smoothstep(0.66, 0.8, a * 0.62 + b * 0.38);
  return clamp(seams + fine * 0.5 + pools, 0.0, 1.0);
}
void main() {
  vec3 n = normalize(vN);
  vec3 v = normalize(vV);
  float ndv = clamp(dot(n, v), 0.0, 1.0);
  float b2 = 1.0 - ndv * ndv; // how far from the middle of the disc, squared
  float ph = vS.x, flash = vS.y, charge = vS.z;
  float fire = orbFire(n, ph);
  float fres = pow(1.0 - ndv, 4.5);
  float beat = 0.9 + 0.1 * sin(uTime * 5.3 + ph) * sin(uTime * 3.1 + ph * 2.0);
  float core = exp(-b2 * 4.5) * beat;
  // the crust barely glows; the seams and pools show the fire, hottest over the core; the rim burns
  float light = 0.1 + 0.3 * core * core + fire * (1.9 + 2.8 * core) + fres * (2.6 + 0.5 * beat);
  // growing back it is an ember, dimmer and so redder; just back, it burns brighter for a moment
  float k = charge * charge;
  vec3 col = padHeat(light * mix(0.2, 1.0, k) * (1.0 + 1.6 * flash * flash));
  float cover = clamp(0.9 + 0.1 * fres, 0.0, 0.98) * mix(0.8, 1.0, k);
  gl_FragColor = vec4(col, cover);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;
var FLAME_VERT = `
attribute vec4 aF0; // foot: x, y, z; radius
attribute vec4 aF1; // height, phase, strength, unused
uniform float uTime;
varying vec2 vFuv;
varying vec3 vFn;
varying vec3 vFv;
varying vec2 vFs;
void main() {
  float h = position.y;
  float lift = aF1.x * (0.82 + 0.18 * sin(uTime * 1.7 + position.x * 2.0 + position.z * 3.0 + aF1.y));
  float r = aF0.w * (1.0 - 0.3 * h * h);
  float sway = sin(uTime * 2.1 + aF1.y + h * 2.5) * 0.07 * h * h * aF0.w;
  vec3 world = vec3(aF0.x + position.x * r + sway, aF0.y + h * lift, aF0.z + position.z * r + sway * 0.6);
  vFuv = uv;
  vFn = vec3(position.x, 0.25, position.z);
  vFv = cameraPosition - world;
  // right at the lens it fades, so driving through one never washes the screen; far away it thins to a faint
  // shimmer, so a view down the pitch shows warm marks on the turf rather than a field of columns
  float dist = length(vFv);
  vFs = vec2(aF1.z * smoothstep(0.5, 1.8, dist) * mix(1.0, 0.25, smoothstep(9.0, 40.0, dist)), aF1.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;
var FLAME_FRAG = `
uniform float uTime;
uniform sampler2D tNoise;
varying vec2 vFuv;
varying vec3 vFn;
varying vec3 vFv;
varying vec2 vFs;
${PAD_COLORS}
${PAD_LIGHT}
void main() {
  float h = clamp(vFuv.y, 0.0, 1.0);
  float ph = vFs.y;
  // stretched upright, so the heat rises in thin streaks rather than a round tuft
  float n1 = texture2D(tNoise, vec2(vFuv.x * 6.0 + ph, h * 0.16 - uTime * 0.3)).r;
  float n2 = texture2D(tNoise, vec2(vFuv.x * 13.0 - ph, h * 0.4 - uTime * 0.62)).g;
  // whole at the foot, breaking into long tongues as it climbs
  float tongues = smoothstep(0.0, 0.55, n1 * 0.6 + n2 * 0.4 - h * 0.6 + 0.2);
  float fade = pow(1.0 - h, 1.5) * smoothstep(0.0, 0.08, h);
  float facing = abs(dot(normalize(vFn), normalize(vFv)));
  float i = vFs.x * fade * tongues * smoothstep(0.04, 0.8, facing);
  if (i < 0.004) discard;
  float heat = 0.45 + 1.35 * fade;
  vec3 add = padHeat(heat) * (i * 0.85 / heat);
  gl_FragColor = vec4(padLight(add, vec3(0.1, 0.14, 0.07)), 0.0);
}
`;
var GLINT_VERT = `
attribute vec4 aG0; // x, y, z, size (metres)
attribute vec4 aG1; // r, g, b, how far it may grow to keep a size on screen far away
attribute vec4 aG2; // unused, fade above the turf (metres), unused, pull towards the camera
varying vec2 vQ;
varying vec3 vCol;
varying vec2 vPar;
void main() {
  vec3 p = aG0.xyz;
  float dist = length(cameraPosition - p);
  // far away it keeps a size on screen, so a ready pad can still be picked out across the pitch
  vec2 c = position.xy * aG0.w * clamp(dist / 30.0, 1.0, max(aG1.w, 1.0));
  vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 world = p + camRight * c.x + camUp * c.y + normalize(cameraPosition - p) * aG2.w;
  vQ = position.xy * 2.0;
  // (and right at the lens it fades)
  vCol = aG1.rgb * smoothstep(0.4, 1.6, dist);
  vPar = vec2(world.y, aG2.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;
var GLINT_FRAG = `
varying vec2 vQ;
varying vec3 vCol;
varying vec2 vPar;
${PAD_LIGHT}
void main() {
  float r2 = dot(vQ, vQ);
  float I = max(exp(-r2 * 4.0) - 0.0183, 0.0) / 0.9817;
  I = I * (0.6 + 0.4 * I);
  if (vPar.y > 0.0) I *= smoothstep(0.0, vPar.y, vPar.x);
  vec3 add = vCol * I;
#ifndef TONE_MAPPING
  // with the glow pass on, bright things already spread their own light
  add *= 0.7;
#endif
  if (max(add.r, add.g) < 0.002) discard;
  gl_FragColor = vec4(padLight(add, vec3(0.12, 0.17, 0.09)), 0.0);
}
`;
//#endregion
//#region src/games/boostball/engine/render/fx/pads.ts
var S$1 = .5;
var ORB_Y = .78;
var ORB_R = .21;
var RECHARGE_BIG = 10;
var RECHARGE_SMALL = 4;
var MAX_GLINTS = 96;
var GLINT_STRIDE = 12;
var DETAIL = {
	high: 1,
	medium: .6,
	low: .42
};
var clamp01$1 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
var smooth$1 = (a, b, x) => {
	const t = clamp01$1((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};
function instanced(src, attrs, count) {
	const g = new InstancedBufferGeometry();
	g.setIndex(src.getIndex());
	for (const name of Object.keys(src.attributes)) g.setAttribute(name, src.getAttribute(name));
	for (const name of Object.keys(attrs)) g.setAttribute(name, attrs[name]);
	g.instanceCount = count;
	return g;
}
var BLEND_OVER = {
	transparent: true,
	depthWrite: false,
	blending: 5,
	blendEquation: 100,
	blendSrc: 201,
	blendDst: 205,
	blendSrcAlpha: 200,
	blendDstAlpha: 201
};
var PadVisuals = class {
	group = new Group();
	count;
	bundle;
	quality = "";
	clock = { value: 0 };
	on;
	flash;
	was;
	acc;
	phase;
	px;
	pz;
	slot;
	isBig;
	flameAt;
	flameN;
	stateAll;
	stateSmall;
	stateBig;
	orb;
	orbS;
	flameS;
	glints;
	glintBuf;
	glintGeo;
	nGlints = 0;
	small;
	big;
	orbs;
	flames;
	shapes = {};
	build;
	constructor(noise, pads, bundle) {
		this.bundle = bundle;
		const n = pads.length;
		this.count = n;
		this.on = new Float32Array(n).fill(1);
		this.flash = new Float32Array(n);
		this.was = new Uint8Array(n).fill(1);
		this.acc = new Float32Array(n);
		this.phase = new Float32Array(n);
		this.px = new Float32Array(n);
		this.pz = new Float32Array(n);
		this.slot = new Int32Array(n);
		this.isBig = new Uint8Array(n);
		this.flameAt = new Int32Array(n);
		this.flameN = new Int32Array(n);
		for (const g of bundle.pads) g.visible = false;
		this.group.name = "pads";
		let nb = 0, ns = 0;
		for (let i = 0; i < n; i++) {
			this.isBig[i] = pads[i].big ? 1 : 0;
			this.slot[i] = pads[i].big ? nb++ : ns++;
			this.px[i] = pads[i].x * S$1;
			this.pz[i] = pads[i].y * S$1;
			this.phase[i] = i * 2.399 % 6.283;
		}
		const padAll = new InstancedBufferAttribute(new Float32Array(n * 4), 4);
		const padSmall = new InstancedBufferAttribute(new Float32Array(Math.max(1, ns) * 4), 4);
		const padBig = new InstancedBufferAttribute(new Float32Array(Math.max(1, nb) * 4), 4);
		for (let i = 0; i < n; i++) {
			const own = (this.isBig[i] ? padBig : padSmall).array;
			for (const [a, k] of [[padAll.array, i], [own, this.slot[i]]]) {
				a[k * 4] = this.px[i];
				a[k * 4 + 1] = this.pz[i];
				a[k * 4 + 2] = this.isBig[i];
				a[k * 4 + 3] = this.phase[i];
			}
		}
		const dynamic = (count) => {
			const a = new InstancedBufferAttribute(new Float32Array(Math.max(1, count) * 4), 4);
			a.setUsage(DynamicDrawUsage);
			return a;
		};
		this.stateAll = dynamic(n);
		this.stateSmall = dynamic(ns);
		this.stateBig = dynamic(nb);
		this.orb = dynamic(nb);
		this.orbS = dynamic(nb);
		const arms = BIG.segments / 2;
		const nf = ns + nb * (1 + arms);
		const flameAt = new InstancedBufferAttribute(new Float32Array(Math.max(1, nf) * 4), 4);
		this.flameS = dynamic(nf);
		{
			const a = flameAt.array, s = this.flameS.array;
			let f = 0;
			const put = (x, y, z, r, h, ph) => {
				a[f * 4] = x;
				a[f * 4 + 1] = y;
				a[f * 4 + 2] = z;
				a[f * 4 + 3] = r;
				s[f * 4] = h;
				s[f * 4 + 1] = ph;
				s[f * 4 + 2] = 0;
				s[f * 4 + 3] = 0;
				f++;
			};
			for (let i = 0; i < n; i++) {
				this.flameAt[i] = f;
				const x = this.px[i], z = this.pz[i], ph = this.phase[i];
				if (this.isBig[i]) {
					put(x, BIG.lensTop + .003, z, BIG.lens * .94, .3, ph);
					for (let k = 0; k < arms; k++) {
						const t = (k * 2 / BIG.segments - .5) * Math.PI * 2;
						put(x + Math.sin(t) * BIG.armLight, BIG.armLightTop, z + Math.cos(t) * BIG.armLight, .06, .15, ph + k * 1.3);
					}
				} else put(x, SMALL.lensTop + .003, z, SMALL.lens * .94, .3, ph);
				this.flameN[i] = f - this.flameAt[i];
			}
		}
		this.build = (q) => {
			const d = DETAIL[q];
			return {
				small: instanced(smallPadGeometry(d), {
					aPad: padSmall,
					aState: this.stateSmall
				}, ns),
				big: instanced(bigPadGeometry(d), {
					aPad: padBig,
					aState: this.stateBig
				}, nb),
				orb: instanced(orbGeometry(Math.max(d, .6)), {
					aOrb: this.orb,
					aOrbS: this.orbS
				}, nb),
				flame: instanced(flameGeometry(Math.max(d, .6)), {
					aF0: flameAt,
					aF1: this.flameS
				}, nf)
			};
		};
		const first = this.build(bundle.quality);
		this.shapes[bundle.quality] = first;
		this.small = new Mesh(first.small, this.housing(false, noise));
		this.big = new Mesh(first.big, this.housing(true, noise));
		for (const m of [this.small, this.big]) {
			m.receiveShadow = true;
			m.frustumCulled = false;
		}
		this.small.name = "pads-small";
		this.big.name = "pads-big";
		const quad = new InstancedBufferGeometry();
		quad.setAttribute("position", new BufferAttribute(new Float32Array([
			-.5,
			-.5,
			0,
			.5,
			-.5,
			0,
			.5,
			.5,
			0,
			-.5,
			.5,
			0
		]), 3));
		quad.setIndex([
			0,
			1,
			2,
			0,
			2,
			3
		]);
		quad.setAttribute("aPad", padAll);
		quad.setAttribute("aState", this.stateAll);
		quad.instanceCount = n;
		const sun = bundle.sunLight.position.clone().normalize();
		const mask = bundle.sunMask.uniforms;
		const pool = new Mesh(quad, new ShaderMaterial({
			uniforms: {
				uTime: this.clock,
				tNoise: { value: noise },
				uReach: { value: new Vector2(1.5, 2.4) },
				uRim: { value: new Vector2(SMALL.base - .008, BIG.base - .008) },
				uHigh: { value: new Vector2(SMALL.top * .72, BIG.top * .72) },
				uSunOff: { value: new Vector2(-sun.x / Math.max(sun.y, .2), -sun.z / Math.max(sun.y, .2)) },
				tSunMask: mask.tSunMask,
				uSunMaskHalf: mask.uSunMaskHalf
			},
			vertexShader: POOL_VERT,
			fragmentShader: POOL_FRAG,
			...BLEND_OVER,
			side: 2,
			polygonOffset: true,
			polygonOffsetFactor: -4,
			polygonOffsetUnits: -8
		}));
		pool.name = "pads-pool";
		pool.frustumCulled = false;
		pool.renderOrder = 1;
		this.flames = new Mesh(first.flame, new ShaderMaterial({
			uniforms: {
				uTime: this.clock,
				tNoise: { value: noise }
			},
			vertexShader: FLAME_VERT,
			fragmentShader: FLAME_FRAG,
			...BLEND_OVER,
			side: 2
		}));
		this.flames.name = "pads-heat";
		this.flames.frustumCulled = false;
		this.flames.renderOrder = 7;
		this.orbs = new Mesh(first.orb, new ShaderMaterial({
			uniforms: { uTime: this.clock },
			vertexShader: ORB_VERT,
			fragmentShader: ORB_FRAG,
			...BLEND_OVER
		}));
		this.orbs.name = "pads-orbs";
		this.orbs.frustumCulled = false;
		this.orbs.renderOrder = 7.2;
		this.glints = /* @__PURE__ */ new Float32Array(1152);
		this.glintGeo = new InstancedBufferGeometry();
		this.glintGeo.setAttribute("position", quad.getAttribute("position"));
		this.glintGeo.setIndex(quad.getIndex());
		this.glintBuf = new InstancedInterleavedBuffer(this.glints, GLINT_STRIDE, 1);
		this.glintBuf.setUsage(DynamicDrawUsage);
		[
			"aG0",
			"aG1",
			"aG2"
		].forEach((name, i) => this.glintGeo.setAttribute(name, new InterleavedBufferAttribute(this.glintBuf, 4, i * 4)));
		this.glintGeo.instanceCount = 1;
		const glint = new Mesh(this.glintGeo, new ShaderMaterial({
			vertexShader: GLINT_VERT,
			fragmentShader: GLINT_FRAG,
			...BLEND_OVER,
			side: 2
		}));
		glint.name = "pads-glints";
		glint.frustumCulled = false;
		glint.renderOrder = 7.5;
		this.group.add(this.small, this.big, pool, this.flames, this.orbs, glint);
		this.quality = bundle.quality;
	}
	housing(big, noise) {
		const mat = new MeshStandardMaterial({
			vertexColors: true,
			roughness: 1,
			metalness: 1
		});
		const d = big ? BIG : SMALL;
		const uniforms = {
			uPadTime: this.clock,
			uPadSegs: { value: d.segments },
			uPadLens: { value: d.lens },
			uPadTube: { value: d.tube },
			uPadBig: { value: big ? 1 : 0 },
			tPadNoise: { value: noise }
		};
		this.bundle.sunMask.apply(mat);
		const shaded = mat.onBeforeCompile;
		const key = mat.customProgramCacheKey;
		mat.onBeforeCompile = (shader, renderer) => {
			shaded.call(mat, shader, renderer);
			Object.assign(shader.uniforms, uniforms);
			shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\n" + BODY_VERT_HEAD).replace("#include <begin_vertex>", "#include <begin_vertex>\n" + BODY_VERT);
			shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\n" + BODY_FRAG_HEAD).replace("#include <roughnessmap_fragment>", BODY_ROUGH).replace("#include <metalnessmap_fragment>", BODY_METAL).replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n" + BODY_EMISSIVE).replace("#include <opaque_fragment>", BODY_CAP + "#include <opaque_fragment>");
		};
		mat.customProgramCacheKey = () => key.call(mat) + "+pad";
		return mat;
	}
	setQuality(q) {
		this.quality = q;
		const s = this.shapes[q] ?? (this.shapes[q] = this.build(q));
		this.small.geometry = s.small;
		this.big.geometry = s.big;
		this.orbs.geometry = s.orb;
		this.flames.geometry = s.flame;
	}
	reset() {
		this.on.fill(1);
		this.flash.fill(0);
		this.was.fill(1);
	}
	glint(x, y, z, size, r, g, b, grow, soft, pull) {
		if (this.nGlints >= MAX_GLINTS) return;
		const d = this.glints;
		let i = this.nGlints++ * GLINT_STRIDE;
		d[i++] = x;
		d[i++] = y;
		d[i++] = z;
		d[i++] = size;
		d[i++] = r;
		d[i++] = g;
		d[i++] = b;
		d[i++] = grow;
		d[i++] = 0;
		d[i++] = soft;
		d[i++] = 0;
		d[i++] = pull;
	}
	emit(i, perSecond, dt) {
		const a = this.acc[i] + perSecond * dt;
		const n = Math.floor(a);
		this.acc[i] = a - n;
		return n;
	}
	update(pads, time, dt, P, R) {
		if (this.bundle.quality !== this.quality) this.setQuality(this.bundle.quality);
		const low = this.quality === "low";
		this.clock.value = time;
		this.nGlints = 0;
		const all = this.stateAll.array;
		const sm = this.stateSmall.array;
		const bg = this.stateBig.array;
		const orb = this.orb.array;
		const orbS = this.orbS.array;
		const heat = this.flameS.array;
		for (let i = 0; i < this.count && i < pads.length; i++) {
			const p = pads[i];
			const big = this.isBig[i] === 1;
			const x = this.px[i], z = this.pz[i], ph = this.phase[i], k = this.slot[i];
			if (p.active && !this.was[i]) {
				this.flash[i] = Math.max(this.flash[i], .8);
				this.back(i, P, R);
			}
			this.was[i] = p.active ? 1 : 0;
			let on = this.on[i];
			on = p.active ? Math.min(1, on + dt * 4.5) : Math.max(0, on - dt * 12);
			this.on[i] = on;
			const flash = Math.max(0, this.flash[i] - dt * 3);
			this.flash[i] = flash;
			const prog = p.active ? 1 : clamp01$1(1 - p.cooldown / (big ? RECHARGE_BIG : RECHARGE_SMALL));
			const own = big ? bg : sm;
			all[i * 4] = own[k * 4] = on;
			all[i * 4 + 1] = own[k * 4 + 1] = prog;
			all[i * 4 + 2] = own[k * 4 + 2] = ph;
			all[i * 4 + 3] = own[k * 4 + 3] = flash;
			const ease = on * on * (3 - 2 * on);
			const strength = ease + .8 * flash * flash;
			for (let f = this.flameAt[i], end = f + this.flameN[i]; f < end; f++) heat[f * 4 + 2] = strength;
			if (big) {
				const regrow = smooth$1(.1, 1, prog);
				const idle = ORB_R * (1 + .025 * Math.sin(time * 2.3 + ph));
				const r = ORB_R * .52 * regrow * (1 - ease) + idle * (1 + .2 * Math.sin(on * Math.PI)) * ease;
				const charge = .5 * regrow * (1 - ease) + ease;
				const y = ORB_Y + .045 * Math.sin(time * 1.25 + ph) + .014 * Math.sin(time * 2.7 + ph * 2);
				orb[k * 4] = x;
				orb[k * 4 + 1] = y;
				orb[k * 4 + 2] = z;
				orb[k * 4 + 3] = r;
				orbS[k * 4] = ph;
				orbS[k * 4 + 1] = p.active ? flash : 0;
				orbS[k * 4 + 2] = charge;
				orbS[k * 4 + 3] = 0;
				if (charge > .02) {
					const h = .16 * charge * charge;
					this.glint(x, y, z, 1.2 * (.5 + .5 * ease), 1 * h, .4 * h, .02 * h, 1.4, .35, r);
				}
				if (flash > .02) {
					const f = flash * flash * 1.5;
					this.glint(x, y, z, 2.6 - 1.1 * flash, 1 * f, .62 * f, .14 * f, 1, .3, .3);
				}
				const n = this.emit(i, (low ? 4 : 9) * on + (low ? 2 : 5) * (1 - on) * regrow, dt);
				if (n > 0 && r > .01) {
					const o = P.reset();
					o.additive = .85;
					o.stretch = .04;
					o.fadeIn = .25;
					o.fadePow = .7;
					o.turb = .05;
					o.heat = .3;
					for (let j = 0; j < n; j++) {
						const a = R() * 6.283, rad = .15 + R() * .45, life = .55 + R() * .45;
						const sx = x + Math.cos(a) * rad, sz = z + Math.sin(a) * rad, sy = BIG.top * .9;
						const tx = x - Math.sin(a) * r * .5, tz = z + Math.cos(a) * r * .5;
						P.spawn(sx, sy, sz, (tx - sx) / life, (y - sy) / life, (tz - sz) / life, life, .03, .012, 1.15, .6, .12, .95, SPR.spark, MODE.stretch);
					}
					P.reset();
				}
			} else {
				if (on > .02) {
					const c = .15 * ease;
					this.glint(x, .15, z, .85, 1 * c, .36 * c, .01 * c, 1, .15, .05);
					if (!low) {
						const n = this.emit(i, 1.6 * on, dt);
						if (n > 0) {
							const o = P.reset();
							o.gravity = -.25;
							o.turb = .08;
							o.fadeIn = .3;
							o.fadePow = 1;
							o.additive = .7;
							for (let j = 0; j < n; j++) {
								const a = R() * 6.283, rad = R() * SMALL.lens * .85;
								P.spawn(x + Math.cos(a) * rad, SMALL.top, z + Math.sin(a) * rad, 0, .3 + R() * .35, 0, .8 + R() * .6, .035 + R() * .02, .01, 1.1, .55, .1, .85, SPR.ember);
							}
							P.reset();
						}
					}
				}
				if (flash > .02) {
					const f = flash * flash * .8;
					this.glint(x, .15, z, 1.4, 1 * f, .6 * f, .12 * f, 1, .15, .05);
				}
			}
		}
		if (this.nGlints === 0) {
			this.glints.fill(0, 0, GLINT_STRIDE);
			this.nGlints = 1;
		}
		this.glintGeo.instanceCount = this.nGlints;
		this.glintBuf.needsUpdate = true;
		this.stateAll.needsUpdate = true;
		this.stateSmall.needsUpdate = true;
		this.stateBig.needsUpdate = true;
		this.orb.needsUpdate = true;
		this.orbS.needsUpdate = true;
		this.flameS.needsUpdate = true;
	}
	collect(i, car, P, R) {
		if (i < 0 || i >= this.count) return;
		this.flash[i] = 1;
		const big = this.isBig[i] === 1;
		const x = this.px[i], z = this.pz[i];
		const cv = car ? car.body.vel : null;
		const cx = cv ? cv.x * S$1 : 0, cz = cv ? cv.y * S$1 : 0;
		const y = big ? ORB_Y : .15;
		const o = P.reset();
		o.ease = 3;
		o.fadePow = 1.6;
		o.additive = .6;
		P.spawn(x, y, z, cx * .5, 0, cz * .5, big ? .2 : .13, .4, big ? 2.6 : 1.3, 1, .45, .05, big ? .6 : .42, SPR.glow);
		P.reset();
		o.additive = .75;
		o.heat = .8;
		o.drag = 2.2;
		o.gravity = -1.2;
		o.stretch = .035;
		o.fadePow = 1.2;
		const n = big ? 34 : 12;
		for (let j = 0; j < n; j++) {
			const a = R() * 6.283, sp = big ? 1.5 + R() * 4.5 : .8 + R() * 2.6, follow = .55 + R() * .4;
			const h = big ? .25 + R() * .6 : .08 + R() * .12;
			P.spawn(x + Math.cos(a) * .2, h, z + Math.sin(a) * .2, cx * follow + Math.cos(a) * sp, 1 + R() * (big ? 5 : 2.5), cz * follow + Math.sin(a) * sp, .3 + R() * .45, .035, .01, 1.1, .58, .1, 1, SPR.spark, MODE.stretch);
		}
		P.reset();
	}
	back(i, P, R) {
		const big = this.isBig[i] === 1;
		const x = this.px[i], z = this.pz[i];
		const o = P.reset();
		if (big) {
			o.gravity = -1;
			o.drag = 2;
			o.heat = .6;
			o.additive = .7;
			for (let j = 0; j < 14; j++) {
				const a = R() * 6.283, sp = .8 + R() * 2;
				P.spawn(x, ORB_Y, z, Math.cos(a) * sp, (R() - .3) * 3, Math.sin(a) * sp, .35 + R() * .4, .06, .015, 1.1, .56, .1, 1, SPR.ember);
			}
		} else {
			o.gravity = -.6;
			o.drag = 2.5;
			o.heat = .5;
			o.additive = .7;
			for (let j = 0; j < 6; j++) {
				const a = R() * 6.283, sp = .4 + R() * .9;
				P.spawn(x, .12, z, Math.cos(a) * sp, .3 + R() * 1.2, Math.sin(a) * sp, .3 + R() * .3, .045, .012, 1.1, .56, .1, 1, SPR.ember);
			}
		}
		P.reset();
	}
};
var HEAT = {
	time: 0,
	rings: [],
	add(x, y, z, nx, ny, nz, radius, life, strength) {
		this.rings.push({
			x,
			y,
			z,
			nx,
			ny,
			nz,
			t0: this.time,
			life,
			radius,
			strength,
			seed: Math.random() * 50
		});
		if (this.rings.length > 4) this.rings.shift();
	},
	clear() {
		this.rings.length = 0;
	}
};
//#endregion
//#region src/games/boostball/engine/render/effects.ts
async function prepareEffects() {
	await prepareAtlas(() => breathe());
	await prepareBoostAtlas(() => breathe());
}
var MAX_CARS = 8;
var S = .5;
var BALL_R = BALL.radius * S;
var BALL_RIBBON = 16;
var WISP = 17;
var K_FLIP_T = .65;
var TEAM = [{
	main: [
		.08,
		.4,
		1
	],
	bright: [
		.45,
		.8,
		1
	],
	deep: [
		.08,
		.2,
		.9
	],
	flameA: [
		0,
		.34,
		1
	],
	flameB: [
		.3,
		.08,
		.95
	],
	trail: [
		.03,
		.42,
		1
	]
}, {
	main: [
		1,
		.38,
		.03
	],
	bright: [
		1,
		.7,
		.28
	],
	deep: [
		.9,
		.17,
		.03
	],
	flameA: [
		1,
		.4,
		.02
	],
	flameB: [
		.95,
		.05,
		.1
	],
	trail: [
		1,
		.36,
		.02
	]
}];
/** Boost Ball: the pupil's boost colour from the Garage (two hex colours, hot then cool), or null for the team's. */
var mine = null;
var rgb = (hex) => {
	const n = parseInt(hex.replace("#", ""), 16);
	return [
		(n >> 16 & 255) / 255,
		(n >> 8 & 255) / 255,
		(n & 255) / 255
	];
};
function setPlayerBoost(look) {
	if (!look || look === "team") {
		mine = null;
		return;
	}
	const [a, b] = look === "rainbow" ? ["#ff3df0", "#3dd6ff"] : look.split(",");
	const A = rgb(a), B = rgb(b ?? a);
	mine = {
		main: A,
		bright: A.map((x) => Math.min(1, x * .6 + .4)),
		deep: B,
		flameA: A,
		flameB: B,
		trail: A
	};
}
var paletteOf = (car, game) => mine && car === game.player ? mine : TEAM[car.team];
var DUST = [
	.74,
	.78,
	.68
];
var SOIL = [
	.2,
	.14,
	.08
];
var FIRE = [
	1,
	.7,
	.4
];
var SPARK = [
	1.5,
	1,
	.45
];
var clamp01 = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
var smooth = (a, b, x) => {
	const t = clamp01((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};
var Effects = class {
	ready = false;
	root = new Group();
	parts;
	glows;
	pools;
	ribbons;
	boost;
	marker;
	pads;
	shocks;
	outline;
	outlineOff = false;
	flashes = [];
	goal;
	rnd = rng(20261122);
	time = 0;
	q = 1;
	surge = new Float32Array(MAX_CARS);
	acc = /* @__PURE__ */ new Float32Array(48);
	lastImpact = new Float32Array(MAX_CARS).fill(-10);
	seed = /* @__PURE__ */ new Float32Array(16);
	ballAcc = 0;
	lastBall = /* @__PURE__ */ new Float32Array(3);
	lastBounce = -10;
	aux = {
		t: -10,
		x: 0,
		y: 0,
		z: 0,
		r: 1,
		g: 1,
		b: 1,
		i: 0
	};
	px = 0;
	py = 0;
	pz = 0;
	fx = 0;
	fy = 0;
	fz = 1;
	rx = 1;
	ry = 0;
	rz = 0;
	ux = 0;
	uy = 1;
	uz = 0;
	ox = 0;
	oy = 0;
	oz = 0;
	init(game) {
		const B = game.bundle;
		const atlas = makeAtlas();
		const noise = makeNoiseTexture();
		this.parts = new Particles(atlas, 8192, B.sunMask?.uniforms);
		this.glows = new Glows(atlas, 320, 9);
		this.pools = new Glows(atlas, 96, 2, true);
		this.ribbons = new Ribbons(49, 30);
		this.boost = new Boost(noise, MAX_CARS, B.sunMask?.uniforms);
		this.marker = new BallMarker();
		this.pads = new PadVisuals(noise, game.world.pads, B);
		this.shocks = new Shocks();
		this.goal = new GoalBlast(this.parts, this.shocks, this.rnd, B.sunMask?.uniforms);
		for (let i = 0; i < 16; i++) this.seed[i] = this.rnd() * 10;
		const rb = this.ribbons;
		for (let i = 0; i < 16; i++) {
			rb.width[i] = .05;
			rb.life[i] = .14;
			rb.core[i] = 1.2;
			rb.every[i] = 1 / 70;
		}
		rb.width[BALL_RIBBON] = BALL_R * 1.4;
		for (let i = 0; i < 32; i++) {
			rb.width[WISP + i] = .013;
			rb.life[WISP + i] = .45;
			rb.every[WISP + i] = 1 / 60;
			rb.core[WISP + i] = 0;
			rb.color[(WISP + i) * 3] = .95;
			rb.color[(WISP + i) * 3 + 1] = .97;
			rb.color[(WISP + i) * 3 + 2] = 1;
			rb.tail[(WISP + i) * 3] = .7;
			rb.tail[(WISP + i) * 3 + 1] = .78;
			rb.tail[(WISP + i) * 3 + 2] = .9;
		}
		this.outline = new Mesh(new SphereGeometry(BALL_R, 48, 32), new MeshBasicMaterial({
			color: 16777215,
			side: 1,
			transparent: true,
			opacity: 0,
			depthWrite: true,
			toneMapped: false
		}));
		this.outline.name = "ballOutline";
		this.outline.renderOrder = -1;
		this.outline.frustumCulled = false;
		this.outline.visible = false;
		this.root.add(this.outline);
		this.root.name = "effects";
		this.root.add(this.pads.group, this.pools.mesh, this.marker.mesh, this.marker.line, this.shocks.rings, this.ribbons.mesh, this.goal.chunks.mesh, this.goal.balls.mesh, this.goal.trails.mesh, ...this.boost.objects, this.parts.mesh, this.glows.mesh, this.goal.light);
		B.scene.add(this.root);
		this.ready = true;
		this.onReset(game);
	}
	onReset(game) {
		if (!this.ready) return;
		this.clearLive();
		this.boost.reset();
		this.surge.fill(0);
		this.acc.fill(0);
		this.lastImpact.fill(-10);
		this.pads.reset();
		const bp = game.world.ball.pos;
		this.lastBall[0] = bp.x * S;
		this.lastBall[1] = bp.z * S;
		this.lastBall[2] = bp.y * S;
	}
	onTeleport(game) {
		if (!this.ready) return;
		this.clearLive();
		this.boost.reset();
		this.surge.fill(0);
		const bp = game.world.ball.pos;
		this.lastBall[0] = bp.x * S;
		this.lastBall[1] = bp.z * S;
		this.lastBall[2] = bp.y * S;
	}
	clearLive() {
		this.flashes.length = 0;
		HEAT.clear();
		this.parts.clear();
		this.ribbons.clear();
		this.boost.clear();
		this.shocks.clear();
		this.goal.clear();
		this.aux.t = -10;
	}
	setPose(pos, m) {
		this.px = pos.x * S;
		this.py = pos.z * S;
		this.pz = pos.y * S;
		this.fx = m[0];
		this.fy = m[6];
		this.fz = m[3];
		this.rx = m[1];
		this.ry = m[7];
		this.rz = m[4];
		this.ux = m[2];
		this.uy = m[8];
		this.uz = m[5];
	}
	local(f, r, u) {
		this.ox = this.px + this.fx * f + this.rx * r + this.ux * u;
		this.oy = this.py + this.fy * f + this.ry * r + this.uy * u;
		this.oz = this.pz + this.fz * f + this.rz * r + this.uz * u;
	}
	count(slot, perSecond, dt) {
		const a = this.acc[slot] + perSecond * dt;
		const n = Math.floor(a);
		this.acc[slot] = a - n;
		return n;
	}
	deepest(car, nx, ny, nz) {
		const he = car.halfExtents;
		const df = this.fx * nx + this.fy * ny + this.fz * nz, dr = this.rx * nx + this.ry * ny + this.rz * nz, du = this.ux * nx + this.uy * ny + this.uz * nz;
		this.local(Math.abs(df) > .2 ? -Math.sign(df) * he.x * S : 0, Math.abs(dr) > .2 ? -Math.sign(dr) * he.y * S : 0, Math.abs(du) > .2 ? -Math.sign(du) * he.z * S : 0);
	}
	dust(x, y, z, vx, vy, vz, n, k, spread) {
		const P = this.parts, o = P.reset(), R = this.rnd;
		o.additive = 0;
		o.drag = 3.2;
		o.gravity = -.35;
		o.fadeIn = .14;
		o.ease = 2;
		o.soft = .3;
		o.fadePow = 1.25;
		o.turb = .12;
		o.hit = HIT.end;
		for (let i = 0; i < n; i++) {
			const a = (i + R()) / n * 6.283, c = Math.cos(a), s = Math.sin(a), out = spread * (.5 + R());
			const g = .9 + R() * .2;
			o.rot = R() * 6;
			o.spin = (R() - .5) * 2;
			P.spawn(x + c * .15, y + .1 + R() * .1, z + s * .15, vx + c * out, vy + .3 + R() * (.5 + k), vz + s * out, .55 + R() * .5 + .3 * k, .22 + .1 * k, .75 + k * .8 + R() * .3, DUST[0] * g, DUST[1] * g, DUST[2] * g, .13 + .13 * k, SPR.smokeA + i % 3);
		}
		P.reset();
	}
	turf(x, y, z, vx, vz, n, power) {
		const P = this.parts, o = P.reset(), R = this.rnd;
		o.additive = 0;
		o.drag = .5;
		o.gravity = 9.5;
		o.fadePow = .4;
		o.hit = HIT.bounce;
		o.bounce = .2;
		o.settle = 1;
		for (let i = 0; i < n; i++) {
			const soil = i % 3 === 2;
			const g = .55 + R() * .6;
			o.ax = R() - .5;
			o.ay = R() - .5;
			o.az = R() - .5;
			o.rot = R() * 6;
			o.spin = (R() - .5) * 30;
			const s = soil ? .035 + R() * .04 : .06 + R() * .06;
			P.spawn(x + (R() - .5) * .15, y + .04, z + (R() - .5) * .15, vx + (R() - .5) * power * 1.4, 1 + R() * power, vz + (R() - .5) * power * 1.4, .7 + R() * .6, s, s, soil ? SOIL[0] * g : .16 * g, soil ? SOIL[1] * g : .42 * g, soil ? SOIL[2] * g : .1 * g, 1, soil ? SPR.chunkA + (i & 1) : SPR.blade, MODE.tumble);
		}
		P.reset();
	}
	sparks(x, y, z, nx, ny, nz, vx, vy, vz, n, speed, r, g, b, size = 1) {
		const P = this.parts, o = P.reset(), R = this.rnd;
		o.additive = .8;
		o.stretch = .04;
		o.heat = 1;
		o.drag = 2.2;
		o.gravity = 9;
		o.fadePow = 1.3;
		o.hit = HIT.bounce;
		o.bounce = .45;
		for (let i = 0; i < n; i++) {
			let dx = R() * 2 - 1, dy = R() * 2 - 1, dz = R() * 2 - 1;
			const d = dx * nx + dy * ny + dz * nz;
			if (d < 0) {
				dx -= 2 * d * nx;
				dy -= 2 * d * ny;
				dz -= 2 * d * nz;
			}
			const sp = speed * (.3 + R() * R() * 1.2);
			P.spawn(x, y, z, vx + dx * sp, vy + dy * sp, vz + dz * sp, .3 + R() * .55, (.04 + R() * .035) * size, .012, r, g, b, 1, SPR.spark, MODE.stretch);
		}
		P.reset();
	}
	flash(x, y, z, k, r, g, b) {
		const P = this.parts, o = P.reset(), R = this.rnd;
		o.hit = HIT.pass;
		o.pull = .3;
		o.ease = 3;
		o.fadePow = 1.7;
		o.additive = .9;
		o.rot = R() * 6;
		P.spawn(x, y, z, 0, 0, 0, .07 + .05 * k, .2, .5 + 1.1 * k, 1.9, 1.9, 1.9, .6 + .4 * k, SPR.flare);
		o.additive = .7;
		P.spawn(x, y, z, 0, 0, 0, .08 + .06 * k, .25, .5 + .8 * k, r, g, b, .2 + .25 * k, SPR.glow);
		if (k > .55) {
			o.additive = .8;
			o.rot = R() * 6;
			o.fadePow = 2;
			P.spawn(x, y, z, 0, 0, 0, .1 + .05 * k, .5, 1.2 + 2 * k, r + .3, g + .3, b + .3, .45 * k, SPR.burst);
		}
		P.reset();
	}
	pulseLight(x, y, z, c, intensity) {
		const a = this.aux;
		a.t = this.time;
		a.x = x;
		a.y = y;
		a.z = z;
		a.r = c[0];
		a.g = c[1];
		a.b = c[2];
		a.i = intensity;
	}
	onCarEvent(car, e, game) {
		if (!this.ready || !car || car.id >= MAX_CARS) return;
		const P = this.parts, R = this.rnd;
		const T = paletteOf(car, game);
		this.setPose(car.body.pos, car.body.rot);
		const v = car.body.vel;
		const vx = v.x * S, vy = v.z * S, vz = v.y * S;
		const time = this.time;
		const o = P.reset();
		switch (e.type) {
			case "boostStart":
				this.boost.ignite(car, T, time);
				break;
			case "boostEnd":
				this.boost.cut(car, T, time);
				break;
			case "supersonic":
				if (game.match.phase !== "goal" && !(game.replaying && game.replay.index >= game.replay.goalIndex)) this.boost.breakThrough(car, T);
				break;
			case "jump": {
				const c = car.config;
				this.local(.05, 0, (c.hitboxOffset[2] - c.hitboxSize[2] * .5) * .01 - .06);
				const x = this.ox, y = this.oy, z = this.oz;
				if (this.uy > .7 && this.py < 3) {
					this.dust(x, y, z, vx * .35, 0, vz * .35, Math.round(8 * this.q), .25, 2.4);
					this.turf(x, y, z, vx * .4, vz * .4, Math.round(5 * this.q), 1.6);
				}
				this.flashes.push({
					x,
					y,
					z,
					nx: this.ux,
					ny: this.uy,
					nz: this.uz,
					t0: time
				});
				if (this.flashes.length > 8) this.flashes.shift();
				HEAT.add(x + this.ux * .02, y + this.uy * .02, z + this.uz * .02, this.ux, this.uy, this.uz, 1.25, .22, .32);
				break;
			}
			case "kickHit": {
				const b = game.world.ball.pos, x = b.x * S, y = b.z * S, z = b.y * S;
				const dx = x - this.px, dy = y - this.py, dz = z - this.pz, l = Math.hypot(dx, dy, dz) || 1;
				const hx = x - dx / l * .9, hy = y - dy / l * .9, hz = z - dz / l * .9;
				HEAT.add(hx, hy, hz, dx / l, dy / l, dz / l, 2.1, .3, .45);
				this.flashes.push({
					x: hx,
					y: hy,
					z: hz,
					nx: dx / l,
					ny: dy / l,
					nz: dz / l,
					t0: time
				});
				if (this.flashes.length > 8) this.flashes.shift();
				break;
			}
			case "land": {
				const sp = (e.value ?? 0) * S;
				if (sp < 1.4) break;
				const k = clamp01((sp - 1.4) / 6);
				const grass = this.uy > .7 && this.py < 3;
				let cx = 0, cy = 0, cz = 0;
				for (let w = 0; w < 4; w++) {
					const wh = car.wheels[w];
					this.local(wh.connection.x * S, wh.connection.y * S, (wh.connection.z - wh.suspensionLength - wh.radius) * S + .04);
					cx += this.ox * .25;
					cy += this.oy * .25;
					cz += this.oz * .25;
					if (grass) {
						this.dust(this.ox, this.oy, this.oz, vx * .3 + (this.ox - this.px) * 1.5, 0, vz * .3 + (this.oz - this.pz) * 1.5, Math.round((2 + k * 3) * this.q), k, 1.2 + k * 2.2);
						if (k > .25) this.turf(this.ox, this.oy, this.oz, vx * .3, vz * .3, Math.round((2 + k * 4) * this.q), 1.5 + k * 2.5);
					}
				}
				if (!grass && k > .3) this.sparks(cx, cy, cz, this.ux, this.uy, this.uz, vx * .3, vy * .3, vz * .3, Math.round(4 + 10 * k), 3 + 4 * k, SPARK[0], SPARK[1], SPARK[2]);
				break;
			}
			case "respawned": {
				const x = this.px, y = this.py, z = this.pz;
				o.hit = HIT.pass;
				o.ease = 3;
				o.fadePow = 1.5;
				o.additive = .6;
				P.spawn(x, y, z, 0, 0, 0, .26, .8, 3, T.bright[0], T.bright[1], T.bright[2], .55, SPR.glow);
				o.additive = .85;
				o.rot = R() * 6;
				P.spawn(x, y, z, 0, 0, 0, .14, .5, 2, 1.7, 1.7, 1.7, .7, SPR.flare);
				this.shocks.add(time, 0, .36, x, y - .3, z, 0, 1, 0, 2, 1.4, .14, T.bright[0], T.bright[1], T.bright[2], .75);
				this.shocks.add(time, .06, .36, x, y + .6, z, 0, 1, 0, 1.4, 2, .14, T.main[0], T.main[1], T.main[2], .75);
				o.additive = .8;
				o.fadeIn = .3;
				o.fadePow = .4;
				o.stretch = .05;
				o.heat = .4;
				o.ease = 1;
				const n = Math.round(46 * this.q);
				for (let i = 0; i < n; i++) {
					const a = R() * 6.283, el = Math.asin(R() * 1.6 - .6), r = 1.5 + R() * 1.3, life = .22 + R() * .16;
					const nx = Math.cos(a) * Math.cos(el), ny = Math.sin(el), nz = Math.sin(a) * Math.cos(el);
					P.spawn(x + nx * r, y + .1 + ny * r, z + nz * r, -nx * r / life, -ny * r / life, -nz * r / life, life, .035, .02, .4 + T.bright[0], .4 + T.bright[1], .4 + T.bright[2], 1, SPR.spark, MODE.stretch);
				}
				this.pulseLight(x, y + 1, z, T.bright, 8);
				break;
			}
		}
		P.reset();
	}
	onWorldEvent(e, game) {
		if (!this.ready) return;
		const P = this.parts, R = this.rnd;
		const time = this.time;
		const o = P.reset();
		switch (e.type) {
			case "ballBounce": {
				if (e.speed < 7 || time - this.lastBounce < .08) break;
				this.lastBounce = time;
				const k = clamp01((e.speed - 7) / 40);
				const nx = e.normal.x, ny = e.normal.z, nz = e.normal.y;
				const depth = Math.min(0, arenaDistance(e.pos.x, e.pos.y, e.pos.z));
				const x = (e.pos.x - e.normal.x * depth) * S + nx * .06, y = (e.pos.z - e.normal.z * depth) * S + ny * .06, z = (e.pos.y - e.normal.y * depth) * S + nz * .06;
				const grass = ny > .7 && y < 3;
				if (!grass || k > .45) this.shocks.add(time, 0, .28 + .16 * k, x, y, z, nx, ny, nz, .5, 1.2 + 1.8 * k, .11, .9, .9, .9, (grass ? .6 : 1) * (.18 + .32 * k));
				if (!grass && k > .5) this.shocks.add(time, .04, .4 + .2 * k, x, y, z, nx, ny, nz, .4, 2 + 2.4 * k, .07, .8, .8, .8, .28 * k);
				if (grass) {
					this.dust(x, y, z, 0, 0, 0, Math.round((5 + 9 * k) * this.q), k, 2.2 + 3.5 * k);
					if (k > .2) this.turf(x, y, z, 0, 0, Math.round(12 * k * this.q), 2 + 3 * k);
				} else if (k > .25) {
					const bv = game.world.ball.vel;
					this.flash(x, y, z, k * .7, 1.2, 1.2, 1.2);
					this.sparks(x, y, z, nx, ny, nz, bv.x * S * .3, bv.z * S * .3, bv.y * S * .3, Math.round(16 * k * this.q), 3 + 7 * k, 1.5, 1.4, 1.2);
				}
				break;
			}
			case "bump": {
				const k = clamp01(e.speed * 50 / 2300);
				const x = e.pos.x * S, y = e.pos.z * S, z = e.pos.y * S;
				this.flash(x, y, z, .3 + .6 * k, SPARK[0], SPARK[1], SPARK[2]);
				this.sparks(x, y, z, 0, 1, 0, 0, 1.5, 0, Math.round((8 + 30 * k) * this.q), 4 + 9 * k, SPARK[0], SPARK[1], SPARK[2], 1.3);
				break;
			}
			case "carImpact": {
				const car = game.world.cars[e.car];
				if (!car || e.car >= MAX_CARS || e.speed < 6 || time - this.lastImpact[e.car] < .07) break;
				this.lastImpact[e.car] = time;
				const k = clamp01((e.speed - 6) / 28);
				this.setPose(car.hitboxCenter, car.body.rot);
				const n = car.worldContact.normal;
				const nx = n.x, ny = n.z, nz = n.y;
				this.deepest(car, nx, ny, nz);
				const v = car.body.vel;
				let tx = v.x * S, ty = v.z * S, tz = v.y * S;
				const vn = tx * nx + ty * ny + tz * nz;
				tx -= vn * nx;
				ty -= vn * ny;
				tz -= vn * nz;
				if (ny > .7 && this.oy < 3) {
					this.dust(this.ox, this.oy, this.oz, tx * .3, 0, tz * .3, Math.round((4 + 5 * k) * this.q), .4 + .6 * k, 2.5);
					this.turf(this.ox, this.oy, this.oz, tx * .3, tz * .3, Math.round((5 + 9 * k) * this.q), 2 + 3 * k);
					if (k > .3) this.sparks(this.ox, this.oy + .05, this.oz, nx, ny, nz, tx * .5, .5, tz * .5, Math.round(10 * k * this.q), 3 + 5 * k, SPARK[0], SPARK[1], SPARK[2]);
				} else {
					const x = this.ox + nx * .05, y = this.oy + ny * .05, z = this.oz + nz * .05;
					this.flash(x, y, z, .25 + .55 * k, SPARK[0], SPARK[1], SPARK[2]);
					this.sparks(x, y, z, nx, ny, nz, tx * .6, ty * .6, tz * .6, Math.round((18 + 44 * k) * this.q), 5 + 9 * k, SPARK[0], SPARK[1], SPARK[2], 1.6);
				}
				break;
			}
			case "demo": {
				const victim = game.world.cars[e.other];
				const T = TEAM[victim ? victim.team : 0];
				const x = e.pos.x * S, y = e.pos.z * S + .2, z = e.pos.y * S;
				const hitter = game.world.cars[e.car];
				const hv = hitter ? hitter.body.vel : null;
				const ix = hv ? hv.x * S * .35 : 0, iz = hv ? hv.y * S * .35 : 0;
				const q = this.q;
				this.pulseLight(x, y + 1.5, z, FIRE, 26);
				this.shocks.add(time, 0, .4, x, .07, z, 0, 1, 0, .5, 7.5, .07, 1.3, .75, .3, .75);
				this.flash(x, y + .3, z, 1, 1.4, .8, .3);
				o.hit = HIT.pass;
				o.ease = 3;
				o.fadePow = 1.6;
				o.rot = R() * 6;
				o.additive = .9;
				o.pull = .3;
				P.spawn(x, y + .3, z, 0, 0, 0, .14, 1, 5.5, 2.2, 2, 1.7, .9, SPR.flare);
				P.reset();
				o.drag = 4;
				o.gravity = -2.4;
				o.soft = .2;
				o.fadeIn = .06;
				o.fadePow = 1.3;
				o.ease = 2.4;
				o.turb = .3;
				o.hit = HIT.end;
				const nf = Math.round(20 * q);
				for (let i = 0; i < nf; i++) {
					const a = R() * 6.283, el = R() * 1.4, sp = 2 + R() * 8;
					const hot = i % 5 < 2;
					o.rot = R() * 6;
					o.spin = (R() - .5) * 3;
					o.additive = hot ? .75 : .2;
					o.heat = hot ? .7 : .1;
					P.spawn(x, y + .2, z, ix + Math.cos(a) * Math.cos(el) * sp * (hot ? .6 : 1), Math.sin(el) * sp * (hot ? .6 : 1), iz + Math.sin(a) * Math.cos(el) * sp * (hot ? .6 : 1), .3 + R() * .35, .45, (hot ? .9 : 1.5) + R() * .7, hot ? 1.3 : .8, hot ? .62 : .16 + R() * .08, hot ? .1 : .02, hot ? .85 : .9, SPR.smokeA + i % 3);
				}
				P.reset();
				o.additive = 0;
				o.fadeIn = .25;
				o.ease = 2;
				o.fadePow = 1.2;
				o.gravity = -1.6;
				o.drag = 2.5;
				o.soft = .25;
				o.turb = .4;
				o.hit = HIT.end;
				const nsm = Math.round(16 * q);
				for (let i = 0; i < nsm; i++) {
					const a = R() * 6.283, sp = 1 + R() * 5;
					o.rot = R() * 6;
					o.spin = (R() - .5) * 1.2;
					o.delay = R() * .12;
					const gcol = .12 + R() * .14;
					P.spawn(x + (R() - .5), y + R() * .8, z + (R() - .5), ix * .6 + Math.cos(a) * sp, 1.5 + R() * 4, iz * .6 + Math.sin(a) * sp, 1.1 + R() * 1, 1, 3 + R() * 2, gcol, gcol, gcol * 1.05, .55, SPR.smokeA + i % 3);
				}
				P.reset();
				o.additive = 0;
				o.gravity = 11;
				o.fadePow = .3;
				o.hit = HIT.bounce;
				o.bounce = .4;
				o.settle = 1;
				const np = Math.round(24 * q);
				for (let i = 0; i < np; i++) {
					const a = R() * 6.283, el = Math.asin(.15 + R() * .8), sp = 4 + R() * 9;
					o.ax = R() - .5;
					o.ay = R() - .5;
					o.az = R() - .5;
					o.rot = R() * 6;
					o.spin = (R() - .5) * 26;
					const paint = i % 3 === 0;
					const sz = .12 + R() * .2;
					P.spawn(x, y, z, ix + Math.cos(a) * Math.cos(el) * sp, Math.sin(el) * sp, iz + Math.sin(a) * Math.cos(el) * sp, 1.8 + R() * 1.2, sz, sz, paint ? T.main[0] * .8 : .09, paint ? T.main[1] * .8 : .095, paint ? T.main[2] * .8 : .105, 1, SPR.chunkA + i % 2, MODE.tumble);
				}
				this.sparks(x, y, z, 0, 1, 0, ix, 2, iz, Math.round(70 * q), 15, SPARK[0], SPARK[1], SPARK[2], 1.3);
				this.dust(x, .05, z, ix * .3, 0, iz * .3, Math.round(10 * q), 1, 7);
				break;
			}
			case "pad": this.pads.collect(e.pad, game.world.cars[e.car], P, R);
		}
		P.reset();
	}
	onMatchEvent(e, _game) {
		if (!this.ready) return;
		if (e.type === "goal") {
			const dz = e.pos.y > 0 ? -1 : 1;
			this.goal.amount = this.q;
			this.goal.trigger(this.time, e.pos.x * S, e.pos.z * S, e.pos.y * S, dz, TEAM[e.team]);
		} else if (e.type === "kickoffReset" || e.type === "replayStart") this.clearLive();
	}
	frame(game, dt) {
		if (!this.ready) return;
		const B = game.bundle;
		const world = game.world;
		const scale = game.paused ? 0 : game.replaying ? game.replay.speed : game.timeScale * game.match.timeScale;
		const wdt = Math.min(dt, .1) * scale;
		this.time += wdt;
		const time = this.time;
		const P = this.parts, R = this.rnd, G = this.glows, L = this.pools;
		const q = B.quality === "low" ? .5 : 1;
		this.q = q;
		P.time = time;
		G.begin();
		L.begin();
		HEAT.time = time;
		{
			const fl = this.flashes;
			let n = 0;
			for (let i = 0; i < fl.length; i++) if (time - fl[i].t0 < .12) fl[n++] = fl[i];
			fl.length = n;
		}
		for (const f of this.flashes) {
			const k = 1 - (time - f.t0) / .12;
			L.addFlat(f.x + f.nx * .03, f.y + f.ny * .03, f.z + f.nz * .03, 1.5, 1.35, .55, .18, .6 * k * k, SPR.disc, f.nx, f.ny, f.nz, 1);
			G.add(f.x + f.nx * .12, f.y + f.ny * .12, f.z + f.nz * .12, 1, 1.3, .52, .16, .12 * k, SPR.glow, .9, 0, 1, .1);
		}
		const cam = B.camera.position;
		const pxAngle = 2 * Math.tan(B.camera.fov * Math.PI / 360) / Math.max(1, B.renderer.domElement.height);
		const rb = this.ribbons;
		this.boost.begin(time, q, B.camera);
		const nCars = Math.min(world.cars.length, MAX_CARS, game.visuals.length);
		for (let i = 0; i < MAX_CARS; i++) {
			if (i >= nCars) {
				this.boost.hide(i, time);
				for (let k = 0; k < 2; k++) rb.feed(i * 2 + k, 0, 0, 0, 0, time);
				for (let k = 0; k < 4; k++) rb.feed(WISP + i * 4 + k, 0, 0, 0, 0, time);
				continue;
			}
			const car = world.cars[i];
			const vis = game.visuals[i];
			const T = paletteOf(car, game);
			this.setPose(vis.pos, vis.rot);
			const v = car.body.vel;
			const vx = v.x * S, vy = v.z * S, vz = v.y * S;
			const speed = Math.sqrt(vx * vx + vy * vy + vz * vz);
			const alive = !car.isDemoed;
			let surge = this.surge[i];
			surge += ((alive && car.isSupersonic ? 1 : 0) - surge) * Math.min(1, wdt * 7);
			this.surge[i] = surge;
			this.boost.car(i, car, vis.pos, vis.rot, T, wdt, G, L, cam.x, cam.y, cam.z, vis.root?.userData.setHoles, vis.root?.userData.gasPort);
			this.setPose(vis.pos, vis.rot);
			const onFoot = !!vis.root?.userData.gasPort;
			{
				const c = car.config;
				const hl = c.hitboxSize[0] * .005, hw = c.hitboxSize[1] * .005;
				const ox0 = c.hitboxOffset[0] * .01, oz0 = c.hitboxOffset[2] * .01 + c.hitboxSize[2] * .0015;
				const ft = car.flipTime;
				const w = alive && car.isFlipping && !onFoot ? .075 * clamp01(ft / .04) * clamp01((K_FLIP_T - ft) / .18 + .15) * clamp01((speed - 3) / 9) : 0;
				for (let k = 0; k < 4; k++) {
					this.local(ox0 + (k < 2 ? hl : -hl), k % 2 ? hw : -hw, oz0);
					rb.feed(WISP + i * 4 + k, this.ox, this.oy, this.oz, w, time);
				}
			}
			const lat = vx * this.rx + vy * this.ry + vz * this.rz;
			const slide = alive ? clamp01(Math.max(car.handbrakeVal * (speed - 3) / 9, (Math.abs(lat) - 3.5) / 7)) : 0;
			for (let w = 2; w < 4; w++) {
				const wh = car.wheels[w];
				this.local(wh.connection.x * S, wh.connection.y * S, (wh.connection.z - wh.suspensionLength - wh.radius) * S + .04);
				const touching = alive && wh.inContact;
				const rib = i * 2 + w - 2;
				rb.color[rib * 3] = .5 + T.bright[0] * .7;
				rb.color[rib * 3 + 1] = .5 + T.bright[1] * .7;
				rb.color[rib * 3 + 2] = .5 + T.bright[2] * .7;
				rb.tail[rib * 3] = T.main[0];
				rb.tail[rib * 3 + 1] = T.main[1];
				rb.tail[rib * 3 + 2] = T.main[2];
				rb.feed(rib, this.ox, this.oy, this.oz, touching && car.isSupersonic && !onFoot ? .9 * surge : 0, time);
				if (touching && slide > .05) {
					const grass = wh.contactNormal.z > .7;
					const ns = this.count(i * 6 + 2 + (w - 2), (grass ? 46 : 16) * (.4 + .6 * slide) * q, wdt);
					const sgn = lat >= 0 ? 1 : -1;
					if (ns > 0) {
						const o = P.reset();
						o.additive = 0;
						o.drag = 2.2;
						o.gravity = -.45;
						o.fadeIn = .15;
						o.ease = 2;
						o.fadePow = 1.3;
						o.soft = .3;
						o.turb = .15;
						o.hit = HIT.end;
						for (let k = 0; k < ns; k++) {
							const back = wdt * R();
							const g = .9 + R() * .2;
							o.rot = R() * 6;
							o.spin = (R() - .5) * 2.4;
							P.spawn(this.ox - vx * back, this.oy + .08 - vy * back, this.oz - vz * back, vx * .22 + this.rx * sgn * .9 + (R() - .5) * .9, vy * .22 + .3 + R() * .7, vz * .22 + this.rz * sgn * .9 + (R() - .5) * .9, .55 + R() * .7, .18, .6 + R() * .8, DUST[0] * g, DUST[1] * g, DUST[2] * g, .05 + .15 * slide, SPR.smokeA + k % 3);
						}
						if (grass) this.turf(this.ox, this.oy, this.oz, vx * .3 + this.rx * sgn * 1.8, vz * .3 + this.rz * sgn * 1.8, ns + 1 >> 1, 1.3 + slide * 2.4);
					}
				}
			}
			if (alive && car.worldContact.hasContact && speed > 4) {
				const n = car.worldContact.normal;
				const nx = n.x, ny = n.z, nz = n.y;
				const vn = vx * nx + vy * ny + vz * nz;
				const tx = vx - vn * nx, ty = vy - vn * ny, tz = vz - vn * nz;
				const ts = Math.sqrt(tx * tx + ty * ty + tz * tz);
				if (ts > 4) {
					const grass = ny > .7 && this.py < 3;
					const k = clamp01((ts - 4) / 14);
					const ns = this.count(i * 6 + 1, (grass ? 30 : 110) * (.3 + .7 * k) * q, wdt);
					if (ns > 0) {
						const hc = car.hitboxCenter, bp = car.body.pos;
						const sx = this.px, sy = this.py, sz = this.pz;
						this.px += (hc.x - bp.x) * S;
						this.py += (hc.z - bp.z) * S;
						this.pz += (hc.y - bp.y) * S;
						this.deepest(car, nx, ny, nz);
						this.px = sx;
						this.py = sy;
						this.pz = sz;
						const x = this.ox + nx * .05, y = this.oy + ny * .05, z = this.oz + nz * .05;
						this.sparks(x, y, z, nx, ny, nz, tx * .75, ty * .75, tz * .75, ns, 2 + 4 * k, SPARK[0], SPARK[1], SPARK[2], 1.2);
						if (grass) {
							const nt = this.count(i * 6 + 5, 40 * k * q, wdt);
							if (nt > 0) {
								this.dust(x, y, z, tx * .3, 0, tz * .3, nt, k, 1.5);
								this.turf(x, y, z, tx * .4, tz * .4, nt, 2 + 2 * k);
							}
						} else if (R() < .35) G.add(x, y, z, .5 + .5 * k, SPARK[0], SPARK[1], SPARK[2], .5 + .3 * R(), SPR.glow, .8, 0, 1, .2);
					}
				}
			}
			if (alive && car === game.player && surge > .5 && speed > 1) {
				const n = this.count(i * 6 + 4, 60 * q, wdt);
				if (n > 0) {
					const o = P.reset();
					o.stretch = .9;
					o.fadeIn = .3;
					o.fadePow = 1;
					o.additive = .4;
					o.hit = HIT.pass;
					const dx = vx / speed, dy = vy / speed, dz = vz / speed;
					for (let k = 0; k < n; k++) {
						const a = R() * 6.283, rad = 1.3 + R() * 2.6, ahead = 4 + R() * 12;
						const c = Math.cos(a) * rad, s = Math.sin(a) * rad;
						const y = this.py + dy * ahead + this.ry * c + this.uy * s;
						if (y < .15) continue;
						P.spawn(this.px + dx * ahead + this.rx * c + this.ux * s, y, this.pz + dz * ahead + this.rz * c + this.uz * s, dx * 3, dy * 3, dz * 3, .2 + R() * .12, .035, .035, 1, 1, 1, .3, SPR.streak, MODE.stretch);
					}
				}
			}
		}
		{
			const bp = game.ballPos;
			const bx = bp.x * S, by = bp.z * S, bz = bp.y * S;
			const bv = world.ball.vel;
			const sp = Math.sqrt(bv.x * bv.x + bv.y * bv.y + bv.z * bv.z) * 50;
			const visible = !world.ballGone;
			const k = visible ? smooth(1500, 3500, sp) : 0;
			const last = world.ballLastTouch.car >= 0 ? world.cars[world.ballLastTouch.car] : null;
			const T = last ? TEAM[last.team] : null;
			const tr = T ? .5 + T.bright[0] * .55 : 1, tg = T ? .5 + T.bright[1] * .55 : 1, tb = T ? .5 + T.bright[2] * .55 : 1;
			const ri = BALL_RIBBON;
			rb.color[48] = tr;
			rb.color[49] = tg;
			rb.color[50] = tb;
			rb.life[ri] = .1 + .3 * k;
			const mx = bx - this.lastBall[0], my = by - this.lastBall[1], mz = bz - this.lastBall[2];
			const moved = Math.sqrt(mx * mx + my * my + mz * mz);
			const jumped = moved > 4;
			rb.feed(ri, bx, by, bz, jumped ? 0 : k * .4, time);
			if (visible) G.add(bx, by, bz, BALL_R * 3.3, tr, tg, tb, .02 + .2 * k, SPR.glow, .6, 0, 1, 0);
			if (k > .02 && !jumped && wdt > 0) {
				this.ballAcc += moved;
				const o = P.reset();
				o.ease = 1;
				o.fadePow = 1.3;
				o.fadeIn = .4;
				o.additive = .6;
				o.hit = HIT.pass;
				while (this.ballAcc >= .55) {
					this.ballAcc -= .55;
					const f = moved > 1e-5 ? Math.min(1, this.ballAcc / moved) : 0;
					o.rot = R() * 6;
					P.spawn(bx - (bx - this.lastBall[0]) * f, by - (by - this.lastBall[1]) * f, bz - (bz - this.lastBall[2]) * f, 0, 0, 0, .16 + .34 * k, BALL_R * 1.25, BALL_R * .4, tr, tg, tb, .07 * k, SPR.glow);
					if (k > .5 && R() < .6 * q) {
						o.turb = .3;
						o.drag = 1;
						o.additive = .8;
						o.hit = HIT.end;
						P.spawn(bx + (R() - .5) * BALL_R * 1.6, by + (R() - .5) * BALL_R * 1.6, bz + (R() - .5) * BALL_R * 1.6, bv.x * S * .1, bv.z * S * .1, bv.y * S * .1, .3 + R() * .4, .07, .02, tr + .2, tg + .2, tb + .2, .9 * k, SPR.ember);
						o.turb = 0;
						o.drag = 0;
						o.additive = .6;
						o.hit = HIT.pass;
					}
				}
			} else this.ballAcc = 0;
			this.lastBall[0] = bx;
			this.lastBall[1] = by;
			this.lastBall[2] = bz;
			B.ballShadow.visible = false;
			this.marker.update(bp.x, bp.y, bp.z, visible, cam, pxAngle, dt);
			{
				const ol = this.outline, bpos = B.ball.position;
				const dist = cam.distanceTo(bpos);
				const a = smooth(16, 34, dist);
				ol.visible = visible && B.ball.visible && a > .01 && !this.outlineOff;
				if (ol.visible) {
					const h = Math.max(1, B.renderer.domElement.height);
					ol.material.opacity = a;
					ol.position.copy(bpos);
					ol.scale.setScalar(1 + h / 1080 * 1.7 * dist * pxAngle / BALL_R);
				}
			}
			const M = this.marker;
			if (M.pip > .01) G.add(M.pipX, M.pipY, M.pipZ, M.pipSize, 1, 1, 1, M.pip * .95, SPR.disc, .25, 0, 1, 0);
		}
		this.pads.update(world.pads, time, wdt, P, R);
		this.goal.update(time, wdt, cam, G, L);
		{
			const a = this.aux;
			const t = time - a.t;
			if (t >= 0 && t < .6 && this.goal.light.intensity === 0) {
				this.goal.light.position.set(a.x, a.y, a.z);
				this.goal.light.color.setRGB(a.r, a.g, a.b);
				this.goal.light.intensity = a.i * Math.exp(-t * 9);
			}
		}
		this.shocks.update(time, 2);
		P.reset();
		P.flush(2, pxAngle);
		G.end(2);
		L.end(2);
		this.boost.end(2, pxAngle, cam.x, cam.y, cam.z);
		rb.build(cam.x, cam.y, cam.z, time, 2);
	}
};
//#endregion
export { Effects, prepareEffects, setPlayerBoost };
