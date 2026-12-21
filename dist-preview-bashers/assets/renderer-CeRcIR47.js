import { a as BRIDGE, b as SWEEPER, c as CRUMBLE, f as LEVEL, l as DT, m as PLATFORM, n as BALL_RADIUS, x as TIMED } from "./config-DBsyBzjs.js";
import { An as Vector3, Bt as OctahedronGeometry, Cn as TorusGeometry, Dt as Matrix4, E as ConeGeometry, F as DirectionalLight, H as Float32BufferAttribute, Kt as Points, L as DynamicDrawUsage, Nt as MeshStandardMaterial, Ot as Mesh, Q as IcosahedronGeometry, S as ClampToEdgeWrapping, Vt as OrthographicCamera, Wt as PlaneGeometry, Y as Group, Yt as Quaternion, Z as HemisphereLight, _ as BufferGeometry, _n as Sprite, an as SRGBColorSpace, bn as Texture, cn as ShaderMaterial, g as BufferAttribute, h as BoxGeometry, in as RingGeometry, jt as MeshLambertMaterial, k as CylinderGeometry, kn as Vector2, kt as MeshBasicMaterial, l as WebGLRenderer, mn as SphereGeometry, n as mergeGeometries, rn as RepeatWrapping, rt as InstancedMesh, sn as Scene, v as CanvasTexture, vn as SpriteMaterial, w as Color, xn as TextureLoader, z as Euler } from "./index-BBKM3kX_.js";
import { m as century_hundred_default } from "./unlocks-BMuyowh_.js";
import { D as floorHeightAt, F as trapdoorSolid, I as windBlowing, N as platformAt, O as gateOpen, T as bridgePhase, _ as crown_range_small_default, a as gap_and_ice_small_default, b as boulder_beach_default, c as wide_hill_default, d as windy_welly_small_default, f as windy_welly_default, g as geyser_valley_default, h as geyser_valley_small_default, i as harbour_cranes_default, k as geyserPhase, l as alpine_crossing_small_default, m as glacier_run_default, n as steampunk_works_default, o as gap_and_ice_default, p as glacier_run_small_default, r as harbour_cranes_small_default, s as wide_hill_small_default, t as steampunk_works_small_default, u as alpine_crossing_default, v as crown_range_default, y as boulder_beach_small_default } from "./MarblePlay-lS0S8pE6.js";
import { t as settingsFor } from "./RunScreen-BlLfen-9.js";
//#region src/games/marble/fx/particles.ts
/**
* Little bursts of dots: sand puffs, splashes, sparkles, confetti and sparks.
* (The sparks idea is from Marble Loco's Sparks.ts, https://github.com/johnwlockwood/marble-loco, by John Lockwood, MIT licence;
* see ../CREDITS.md. This version is a fresh, much smaller one that uses this file's own point pool.)
* One THREE.Points holds every dot (a fixed pool, as many as the quality allows), so it costs one draw.
* Positions are three.js space like renderer.ts: (gridX, height, gridY).
*/
var VERT = `
  attribute float aSize;
  attribute float aAlpha;
  attribute float aShape;
  attribute vec3 aColour;
  uniform float uViewH;
  varying float vAlpha;
  varying float vShape;
  varying vec3 vColour;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    // World size to pixels: works for the orthographic camera (the game) and a perspective one.
    float persp = projectionMatrix[3][3] == 1.0 ? 1.0 : -mv.z;
    gl_PointSize = aSize * projectionMatrix[1][1] * uViewH * 0.5 / persp;
    vAlpha = aAlpha;
    vShape = aShape;
    vColour = aColour;
  }
`;
var FRAG = `
  varying float vAlpha;
  varying float vShape;
  varying vec3 vColour;
  void main() {
    vec2 p = gl_PointCoord - 0.5;
    float a;
    if (vShape < 0.5) a = smoothstep(0.5, 0.2, length(p));          // soft round dot
    else if (vShape < 1.5) {                                          // four-point star
      vec2 q = abs(p);
      a = smoothstep(0.1, 0.0, min(q.x, q.y) * 3.0 + max(q.x, q.y) - 0.5) + smoothstep(0.25, 0.0, length(p)) * 0.8;
    } else a = step(max(abs(p.x), abs(p.y)), 0.38);                   // square bit of confetti
    a *= vAlpha;
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColour, a);
  }
`;
var SHAPE = {
	dot: 0,
	star: 1,
	square: 2
};
var MAX_RINGS = 4;
var CONFETTI = [
	15680580,
	16436245,
	2278750,
	3900150,
	15485081,
	16347926
];
function createParticles(settings, reducedMotion) {
	const POOL = 400;
	let cap = Math.min(POOL, settings.particles);
	const pos = new Float32Array(POOL * 3);
	const col = new Float32Array(POOL * 3);
	const size = new Float32Array(POOL);
	const alpha = new Float32Array(POOL);
	const shape = new Float32Array(POOL);
	const vel = new Float32Array(POOL * 3);
	const life = new Float32Array(POOL);
	const maxLife = new Float32Array(POOL);
	const grav = new Float32Array(POOL);
	const drag = new Float32Array(POOL);
	const baseSize = new Float32Array(POOL);
	const grow = new Float32Array(POOL);
	const flutter = new Float32Array(POOL);
	let cursor = 0;
	let liveCount = 0;
	let clock = 0;
	const geo = new BufferGeometry();
	const posAttr = new BufferAttribute(pos, 3);
	const colAttr = new BufferAttribute(col, 3);
	const sizeAttr = new BufferAttribute(size, 1);
	const alphaAttr = new BufferAttribute(alpha, 1);
	for (const a of [
		posAttr,
		colAttr,
		sizeAttr,
		alphaAttr
	]) a.setUsage(DynamicDrawUsage);
	geo.setAttribute("position", posAttr);
	geo.setAttribute("aColour", colAttr);
	geo.setAttribute("aSize", sizeAttr);
	geo.setAttribute("aAlpha", alphaAttr);
	geo.setAttribute("aShape", new BufferAttribute(shape, 1));
	const material = new ShaderMaterial({
		vertexShader: VERT,
		fragmentShader: FRAG,
		transparent: true,
		depthWrite: false,
		uniforms: { uViewH: { value: 600 } }
	});
	const points = new Points(geo, material);
	points.frustumCulled = false;
	points.renderOrder = 5;
	const sizeVec = new Vector2();
	points.onBeforeRender = (r) => {
		r.getDrawingBufferSize(sizeVec);
		material.uniforms.uViewH.value = sizeVec.y;
	};
	const ringGeo = new RingGeometry(.8, 1, 32);
	ringGeo.rotateX(-Math.PI / 2);
	const rings = Array.from({ length: MAX_RINGS }, () => {
		const m = new Mesh(ringGeo, new MeshBasicMaterial({
			color: 14742270,
			transparent: true,
			opacity: 0,
			depthWrite: false,
			side: 2
		}));
		m.visible = false;
		m.renderOrder = 4;
		return {
			mesh: m,
			age: 0,
			life: 0
		};
	});
	let nextRing = 0;
	const group = new Group();
	group.add(points);
	for (const r of rings) group.add(r.mesh);
	/** Reduced motion: a third as many dots, and they move gently. */
	const amount = (n) => Math.max(1, Math.round(reducedMotion ? n * .35 : n));
	const speedK = reducedMotion ? .5 : 1;
	const tmp = new Color();
	function spawn(x, y, z, vx, vy, vz, s, lifeS, colour, shp, g, d, gr = 0, fl = 0) {
		if (cap <= 0) return;
		const i = cursor;
		cursor = (cursor + 1) % cap;
		if (life[i] <= 0) liveCount++;
		pos[i * 3] = x;
		pos[i * 3 + 1] = y;
		pos[i * 3 + 2] = z;
		vel[i * 3] = vx * speedK;
		vel[i * 3 + 1] = vy * speedK;
		vel[i * 3 + 2] = vz * speedK;
		tmp.setHex(colour);
		col[i * 3] = tmp.r;
		col[i * 3 + 1] = tmp.g;
		col[i * 3 + 2] = tmp.b;
		baseSize[i] = s;
		size[i] = s;
		shape[i] = shp;
		life[i] = maxLife[i] = lifeS * (reducedMotion ? 1.2 : 1);
		grav[i] = g;
		drag[i] = d;
		grow[i] = gr;
		flutter[i] = fl;
		alpha[i] = 1;
	}
	const rnd = (a, b) => a + Math.random() * (b - a);
	function ring(x, y, z) {
		const r = rings[nextRing];
		nextRing = (nextRing + 1) % MAX_RINGS;
		r.mesh.position.set(x, y + .03, z);
		r.age = 0;
		r.life = reducedMotion ? .7 : .55;
		r.mesh.visible = true;
	}
	return {
		object: group,
		dust(x, y, z, colour = 15258786, power = 1) {
			const n = amount(Math.round(6 + 6 * Math.min(power, 2)));
			for (let k = 0; k < n; k++) {
				const a = rnd(0, Math.PI * 2);
				const v = rnd(.2, .9) * power;
				spawn(x + Math.cos(a) * .15, y + .05, z + Math.sin(a) * .15, Math.cos(a) * v, rnd(.2, .7), Math.sin(a) * v, rnd(.1, .18), rnd(.35, .65), colour, SHAPE.dot, -.4, 2.2, .25);
			}
		},
		splash(x, y, z) {
			const n = amount(22);
			for (let k = 0; k < n; k++) {
				const a = rnd(0, Math.PI * 2);
				const v = rnd(.4, 1.6);
				spawn(x, y, z, Math.cos(a) * v, rnd(2, 4.5), Math.sin(a) * v, rnd(.06, .12), rnd(.6, 1), k % 3 ? 8246268 : 15792639, SHAPE.dot, 11, .4);
			}
			ring(x, y, z);
		},
		sparkle(x, y, z) {
			const n = amount(14);
			for (let k = 0; k < n; k++) {
				const a = rnd(0, Math.PI * 2);
				const v = rnd(.2, .8);
				spawn(x + Math.cos(a) * .2, y + rnd(0, .3), z + Math.sin(a) * .2, Math.cos(a) * v, rnd(.8, 1.8), Math.sin(a) * v, rnd(.14, .26), rnd(.7, 1.1), k % 2 ? 6809849 : 16638023, SHAPE.star, -.5, 1.2);
			}
		},
		confetti(x, y, z) {
			const n = amount(60);
			for (let k = 0; k < n; k++) {
				const a = rnd(0, Math.PI * 2);
				const v = rnd(.5, 2.2);
				spawn(x, y + .3, z, Math.cos(a) * v, rnd(3, 6), Math.sin(a) * v, rnd(.1, .17), rnd(1.4, 2.2), CONFETTI[k % CONFETTI.length], SHAPE.square, 6, .8, 0, reducedMotion ? 0 : rnd(1, 3));
			}
		},
		burst(x, y, z, colours = CONFETTI, power = 1) {
			const n = amount(Math.round(26 * power));
			for (let k = 0; k < n; k++) {
				const a = rnd(0, Math.PI * 2);
				const v = rnd(.8, 2.4) * power;
				spawn(x, y + .3, z, Math.cos(a) * v, rnd(1.5, 3.5), Math.sin(a) * v, rnd(.16, .3), rnd(.6, 1), colours[k % colours.length], k % 2 ? SHAPE.star : SHAPE.dot, 4, 1.4, .6);
			}
		},
		sparks(x, y, z, nx, nz, power = 1, spread = .9) {
			const n = amount(Math.round(8 + 10 * Math.min(power, 1.5)));
			const base = Math.atan2(nz, nx);
			for (let k = 0; k < n; k++) {
				const a = base + rnd(-spread, spread) + (k % 5 === 0 ? Math.PI : 0);
				const v = rnd(1.2, 3.2) * (.6 + .6 * Math.min(power, 1.5));
				spawn(x, y + .15, z, Math.cos(a) * v, rnd(.8, 2.6), Math.sin(a) * v, rnd(.07, .15), rnd(.25, .5), k % 3 === 0 ? 16777215 : k % 3 === 1 ? 16638023 : 16628340, k % 2 ? SHAPE.star : SHAPE.dot, 9, 1.6, -.3);
			}
		},
		update(dt) {
			clock += dt;
			const step = Math.min(dt, .05);
			for (let i = 0; i < POOL; i++) {
				if (life[i] <= 0) continue;
				life[i] -= step;
				if (life[i] <= 0) {
					alpha[i] = 0;
					size[i] = 0;
					liveCount--;
					continue;
				}
				const k = Math.max(0, 1 - drag[i] * step);
				vel[i * 3] *= k;
				vel[i * 3 + 1] = (vel[i * 3 + 1] - grav[i] * step) * k;
				vel[i * 3 + 2] *= k;
				if (flutter[i]) vel[i * 3] += Math.sin(clock * 9 + i) * flutter[i] * step;
				pos[i * 3] += vel[i * 3] * step;
				pos[i * 3 + 1] += vel[i * 3 + 1] * step;
				pos[i * 3 + 2] += vel[i * 3 + 2] * step;
				const t = life[i] / maxLife[i];
				alpha[i] = Math.min(1, t * 2.5);
				size[i] = baseSize[i] * (1 + grow[i] * (1 - t));
			}
			for (const r of rings) {
				if (!r.mesh.visible) continue;
				r.age += step;
				const t = r.age / r.life;
				if (t >= 1) {
					r.mesh.visible = false;
					continue;
				}
				r.mesh.scale.setScalar(.15 + t * .9);
				r.mesh.material.opacity = .7 * (1 - t);
			}
			posAttr.needsUpdate = colAttr.needsUpdate = sizeAttr.needsUpdate = alphaAttr.needsUpdate = true;
		},
		setQuality(s) {
			cap = Math.min(POOL, s.particles);
			for (let i = cap; i < POOL; i++) {
				if (life[i] > 0) liveCount--;
				life[i] = 0;
				alpha[i] = 0;
				size[i] = 0;
			}
			if (cursor >= cap) cursor = 0;
		},
		alive: () => liveCount,
		dispose() {
			geo.dispose();
			material.dispose();
			ringGeo.dispose();
			for (const r of rings) r.mesh.material.dispose();
			group.removeFromParent();
		}
	};
}
/**
* What happened between `prev` and `now` (one physics step, or a few).
* A fall puts the marble back on the track in the same step, so 'fall' (where it went over)
* and 'respawn' (where it is back) come together, and there is no 'land' for that step.
*/
function runEvents(prev, now) {
	const out = [];
	if (now.falls > prev.falls) {
		out.push({
			kind: "fall",
			x: prev.x,
			y: prev.y,
			z: prev.z
		});
		out.push({
			kind: "respawn",
			x: now.x,
			y: now.y,
			z: now.z
		});
	} else if (!prev.grounded && now.grounded) {
		const speed = -(prev.vz - 18 * DT);
		if (speed > 1) out.push({
			kind: "land",
			x: now.x,
			y: now.y,
			z: now.z,
			speed
		});
		if (speed >= 6) out.push({
			kind: "bigair",
			x: now.x,
			y: now.y,
			z: now.z
		});
	}
	if (now.falls === prev.falls && now.steps > prev.steps && prev.outcome === "running") {
		const dvx = now.vx - prev.vx;
		const dvy = now.vy - prev.vy;
		const strength = Math.hypot(dvx, dvy);
		if (strength > 2) out.push({
			kind: "bump",
			x: now.x,
			y: now.y,
			z: now.z,
			nx: dvx / strength,
			ny: dvy / strength,
			strength
		});
	}
	for (const id of now.gemsTaken) if (!prev.gemsTaken.includes(id)) out.push({
		kind: "gem",
		id
	});
	if (now.checkpoints.length > prev.checkpoints.length) out.push({
		kind: "checkpoint",
		x: now.x,
		y: now.y,
		z: now.z
	});
	if (prev.outcome === "running" && now.outcome === "finished") out.push({
		kind: "finish",
		x: now.x,
		y: now.y,
		z: now.z
	});
	return out;
}
//#endregion
//#region src/games/marble/fx/sky.ts
/**
* The sky: one colour function used twice, by the sky dome behind the course and by the marble's reflection.
*
* Adapted from Marble Loco (https://github.com/johnwlockwood/marble-loco, src/render/glsl.ts and Environment.ts)
* by John Lockwood, MIT licence. See ../CREDITS.md for the licence text. Changes: a daytime gradient with a sun disc
* and soft clouds instead of the night sky, and a screen-space dome for this game's orthographic camera.
* Drawing only.
*/
/** Where the sun is in the world (same side as the game's sun light: from -x, up and +z). */
var WORLD_SUN = new Vector3(-8, 13, 5).normalize();
function makeSkyUniforms(c) {
	return {
		uSkyTop: { value: new Color(c.skyTop) },
		uSkyHorizon: { value: new Color(c.skyBottom) },
		uSkyGround: { value: new Color(c.ground ?? 13220234).multiplyScalar(.8) },
		uSunColor: { value: new Color(c.sunColour) },
		uSunDir: { value: WORLD_SUN.clone() }
	};
}
/** GLSL: `skyColor(dir, sunDir)` and a cheap `skyAmbient(n)`. Needs the uniforms above. */
var SKY_GLSL = `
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
var CLOUD_GLSL = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y);
}
float fbm2(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 3; i++){ s += a * vn(p); p *= 2.03; a *= 0.5; } return s; }
`;
/**
* A full-screen sky drawn first, behind everything (no depth, so it can never hide anything).
* The game's camera is orthographic, so the sky is a function of where you are on the screen, not of a view ray.
*/
function makeSkyDome(uniforms) {
	const geo = new BufferGeometry();
	geo.setAttribute("position", new BufferAttribute(new Float32Array([
		-1,
		-1,
		0,
		3,
		-1,
		0,
		-1,
		3,
		0
	]), 3));
	const mat = new ShaderMaterial({
		uniforms: {
			...uniforms,
			uAspect: { value: 16 / 9 },
			uTime: { value: 0 }
		},
		depthTest: false,
		depthWrite: false,
		vertexShader: `
      varying vec2 vUv;
      void main(){
        vUv = position.xy * 0.5 + 0.5;
        gl_Position = vec4(position.xy, 1.0, 1.0);
      }
    `,
		fragmentShader: `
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
    `
	});
	const mesh = new Mesh(geo, mat);
	mesh.frustumCulled = false;
	mesh.renderOrder = -1e3;
	mesh.matrixAutoUpdate = false;
	return {
		object: mesh,
		setVisible: (v) => {
			mesh.visible = v;
		},
		setAspect: (a) => {
			mat.uniforms.uAspect.value = a;
		},
		update: (s) => {
			mat.uniforms.uTime.value = s;
		},
		dispose() {
			geo.dispose();
			mat.dispose();
			mesh.removeFromParent();
		}
	};
}
//#endregion
//#region src/games/marble/fx/marbleLook.ts
var SWIRL = {
	player: {
		base: "#1e3a8a",
		mid: "#2563eb",
		light: "#7dd3fc",
		spark: "#f8fafc"
	},
	rival: {
		base: "#9a3412",
		mid: "#f97316",
		light: "#fdba74",
		spark: "#fffbeb"
	}
};
/** A painted picture for the Hundred Marble, when one exists: src/games/marble/art/century-hundred.webp (a 256x128 wrap-around swirl). */
var PAINTED = /* #__PURE__ */ Object.assign({ "../art/century-hundred.webp": century_hundred_default });
/** The Hundred Marble (Century Club): a purple-to-teal swirl with gold numbers drifting round it. Drawn in code until a painting exists. */
function hundredTexture() {
	const w = 256;
	const h = 128;
	const cv = document.createElement("canvas");
	cv.width = w;
	cv.height = h;
	const g = cv.getContext("2d");
	if (g) {
		const grad = g.createLinearGradient(0, 0, 0, h);
		grad.addColorStop(0, "#0d9488");
		grad.addColorStop(.5, "#4c1d95");
		grad.addColorStop(1, "#0d9488");
		g.fillStyle = grad;
		g.fillRect(0, 0, w, h);
		g.globalAlpha = .5;
		g.fillStyle = "#c4b5fd";
		for (const [y0, thick, cycles, phase] of [[
			26,
			12,
			2,
			0
		], [
			80,
			14,
			3,
			1.5
		]]) {
			g.beginPath();
			for (let x = 0; x <= w; x += 4) g.lineTo(x, y0 + Math.sin(x / w * Math.PI * 2 * cycles + phase) * 12);
			for (let x = w; x >= 0; x -= 4) g.lineTo(x, y0 + thick + Math.sin(x / w * Math.PI * 2 * cycles + phase + .8) * 12);
			g.closePath();
			g.fill();
		}
		g.globalAlpha = 1;
		g.fillStyle = "#fde68a";
		g.textAlign = "center";
		g.textBaseline = "middle";
		for (const [t, x, y, size] of [
			[
				"100",
				30,
				40,
				26
			],
			[
				"10",
				100,
				78,
				20
			],
			[
				"100",
				160,
				30,
				22
			],
			[
				"1",
				215,
				70,
				24
			],
			[
				"100",
				90,
				108,
				18
			],
			[
				"0",
				240,
				20,
				18
			]
		]) {
			g.font = `bold ${size}px sans-serif`;
			for (const dx of [
				-256,
				0,
				w
			]) g.fillText(t, x + dx, y + Math.sin(x / w * Math.PI * 4) * 6);
		}
	}
	const tex = new CanvasTexture(cv);
	tex.colorSpace = SRGBColorSpace;
	tex.wrapS = RepeatWrapping;
	return tex;
}
/** A coloured swirl on a canvas. The bands use whole sine waves across the width, so the edges meet and there is no seam. */
function swirlTexture(kind) {
	const c = SWIRL[kind];
	const w = 256;
	const h = 128;
	const cv = document.createElement("canvas");
	cv.width = w;
	cv.height = h;
	const g = cv.getContext("2d");
	if (g) {
		const grad = g.createLinearGradient(0, 0, 0, h);
		grad.addColorStop(0, c.mid);
		grad.addColorStop(.5, c.base);
		grad.addColorStop(1, c.mid);
		g.fillStyle = grad;
		g.fillRect(0, 0, w, h);
		const band = (y0, thick, cycles, phase, colour, alpha) => {
			g.fillStyle = colour;
			g.globalAlpha = alpha;
			g.beginPath();
			for (let x = 0; x <= w; x += 4) g.lineTo(x, y0 + Math.sin(x / w * Math.PI * 2 * cycles + phase) * 14);
			for (let x = w; x >= 0; x -= 4) g.lineTo(x, y0 + thick + Math.sin(x / w * Math.PI * 2 * cycles + phase + .8) * 14);
			g.closePath();
			g.fill();
		};
		band(30, 16, 2, 0, c.light, .9);
		band(62, 10, 3, 1.5, c.spark, .85);
		band(86, 18, 2, 3, c.light, .7);
		band(14, 6, 4, 2, c.mid, .9);
		g.globalAlpha = 1;
	}
	const tex = new CanvasTexture(cv);
	tex.colorSpace = SRGBColorSpace;
	tex.wrapS = RepeatWrapping;
	return tex;
}
function highlightTexture() {
	const cv = document.createElement("canvas");
	cv.width = cv.height = 64;
	const g = cv.getContext("2d");
	if (g) {
		const grad = g.createRadialGradient(32, 32, 0, 32, 32, 30);
		grad.addColorStop(0, "rgba(255,255,255,1)");
		grad.addColorStop(.35, "rgba(255,255,255,0.7)");
		grad.addColorStop(1, "rgba(255,255,255,0)");
		g.fillStyle = grad;
		g.fillRect(0, 0, 64, 64);
	}
	return new CanvasTexture(cv);
}
/** Towards the camera, up and a bit to the left: where the light shows on a glass ball. (The camera sits at +x +y +z.) */
var HIGHLIGHT_DIR = new Vector3(1, 1, 1).normalize().multiplyScalar(.7).add(new Vector3(-1, 2, -1).normalize().multiplyScalar(.6)).add(new Vector3(1, 0, -1).normalize().multiplyScalar(-.4)).normalize();
var NOISE_GLSL = `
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
function marbleShader(kind, sky, map) {
	const c = SWIRL[kind];
	return new ShaderMaterial({
		uniforms: {
			...sky,
			uBase: { value: new Color(c.base) },
			uMid: { value: new Color(c.mid) },
			uLight: { value: new Color(c.light) },
			uSpark: { value: new Color(c.spark) },
			uMap: { value: map },
			uMapMix: { value: map ? .85 : 0 }
		},
		vertexShader: `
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
		fragmentShader: `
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
    `
	});
}
/** `hundred` is the Century Club look for the pupil's own marble: colours only, the ball is the same. */
function makeMarble(kind, hundred = false, opts = {}) {
	const root = new Group();
	const toDispose = [];
	let ball;
	let setQuality = () => {};
	if (kind === "ghost") {
		const mat = new MeshBasicMaterial({
			color: 12248829,
			transparent: true,
			opacity: .4,
			depthWrite: false,
			blending: 2
		});
		ball = new Mesh(new SphereGeometry(BALL_RADIUS, 20, 14), mat);
		const halo = new Sprite(new SpriteMaterial({
			map: highlightTexture(),
			color: 8246268,
			transparent: true,
			opacity: .45,
			depthWrite: false,
			blending: 2
		}));
		halo.scale.setScalar(BALL_RADIUS * 3.4);
		root.add(halo);
		toDispose.push(halo.material.map, halo.material);
		toDispose.push(mat, ball.geometry);
	} else {
		const wear = hundred && kind === "player";
		const sky = opts.sky ?? makeSkyUniforms({
			skyTop: 8373484,
			skyBottom: 15397622,
			sunColour: 16774368
		});
		let picture = wear ? hundredTexture() : null;
		let simpleMap = null;
		const glass = marbleShader(kind, sky, picture);
		const plain = new MeshStandardMaterial({
			roughness: .2,
			metalness: .1
		});
		const simpleTexture = () => picture ?? (simpleMap ??= swirlTexture(kind));
		ball = new Mesh(new SphereGeometry(BALL_RADIUS, 32, 20), glass);
		ball.castShadow = true;
		ball.userData.castsShadow = true;
		const hi = new Sprite(new SpriteMaterial({
			map: highlightTexture(),
			transparent: true,
			depthWrite: false
		}));
		hi.scale.setScalar(BALL_RADIUS * .8);
		hi.position.copy(HIGHLIGHT_DIR).multiplyScalar(BALL_RADIUS * .93);
		root.add(hi);
		setQuality = (q) => {
			const simple = q === "simple";
			if (simple) {
				plain.map = simpleTexture();
				plain.needsUpdate = true;
			}
			ball.material = simple ? plain : glass;
			hi.visible = simple;
		};
		setQuality(opts.quality ?? "normal");
		const painted = wear ? Object.values(PAINTED)[0] : void 0;
		if (painted) new TextureLoader().load(painted, (t) => {
			t.colorSpace = SRGBColorSpace;
			t.wrapS = RepeatWrapping;
			picture?.dispose();
			picture = t;
			glass.uniforms.uMap.value = t;
			plain.map = t;
			plain.needsUpdate = true;
			toDispose.push(t);
		});
		toDispose.push({ dispose: () => {
			picture?.dispose();
			simpleMap?.dispose();
		} }, glass, plain, ball.geometry, hi.material.map, hi.material);
	}
	root.add(ball);
	return {
		root,
		ball,
		setQuality,
		dispose() {
			for (const d of toDispose) d.dispose();
			root.removeFromParent();
		}
	};
}
var TRAIL_POINTS = 14;
/** The trail starts to show above this speed (the top speed is 4.5). */
var TRAIL_MIN_SPEED = 2.2;
var MIN_GAP = .07;
/** A jump bigger than this between two pushes is a respawn: the old trail is dropped. */
var TELEPORT = 1.5;
var VIEW = new Vector3(1, 1, 1);
function makeTrail(settings, reducedMotion = false, colour = 12573694) {
	const n = TRAIL_POINTS;
	const pts = [];
	const positions = /* @__PURE__ */ new Float32Array(84);
	const colours = /* @__PURE__ */ new Float32Array(112);
	const idx = [];
	for (let i = 0; i < 13; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
	const geo = new BufferGeometry();
	const posAttr = new BufferAttribute(positions, 3);
	const colAttr = new BufferAttribute(colours, 4);
	posAttr.setUsage(DynamicDrawUsage);
	colAttr.setUsage(DynamicDrawUsage);
	geo.setAttribute("position", posAttr);
	geo.setAttribute("color", colAttr);
	geo.setIndex(idx);
	const mat = new MeshBasicMaterial({
		vertexColors: true,
		transparent: true,
		depthWrite: false,
		side: 2
	});
	const mesh = new Mesh(geo, mat);
	mesh.frustumCulled = false;
	mesh.renderOrder = 3;
	mesh.visible = false;
	let wanted = true;
	let allowed = settings.trail;
	const c = new Color(colour);
	const dir = new Vector3();
	const side = new Vector3();
	const last = new Vector3();
	function rebuild() {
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
			const f = 1 - i / 13;
			const half = BALL_RADIUS * .55 * f;
			const speedK = Math.min(1, Math.max(0, (cur.speed - TRAIL_MIN_SPEED) / 1.5));
			const a = i < pts.length ? f * f * speedK * (reducedMotion ? .3 : .5) : 0;
			if (a > .01) any = true;
			for (let j = 0; j < 2; j++) {
				const o = (i * 2 + j) * 3;
				const sgn = j ? 1 : -1;
				positions[o] = cur.p.x + side.x * half * sgn;
				positions[o + 1] = cur.p.y + side.y * half * sgn;
				positions[o + 2] = cur.p.z + side.z * half * sgn;
				const q = (i * 2 + j) * 4;
				colours[q] = c.r;
				colours[q + 1] = c.g;
				colours[q + 2] = c.b;
				colours[q + 3] = a;
			}
		}
		posAttr.needsUpdate = colAttr.needsUpdate = true;
		mesh.visible = any && wanted && allowed;
	}
	return {
		object: mesh,
		push(x, y, z, speed) {
			const p = new Vector3(x, y, z);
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
				pts.push({
					p,
					speed
				});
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
		}
	};
}
//#endregion
//#region src/games/marble/fx/index.ts
/** A landing at least this fast (tiles per second, downwards) also throws sparks. */
var HARD_LAND_SPEED = 3.5;
function createFx(scene, settings, reducedMotion, gemPos) {
	const particles = createParticles(settings, reducedMotion);
	scene.add(particles.object);
	const up = (z) => z;
	return {
		onEvents(events) {
			for (const e of events) if (e.kind === "land") {
				particles.dust(e.x, up(e.z), e.y, 15258786, Math.min(2, e.speed / 5));
				if (e.speed >= HARD_LAND_SPEED) particles.sparks(e.x, up(e.z), e.y, 0, .001, Math.min(1.2, e.speed / 8), Math.PI);
			} else if (e.kind === "bump") {
				const r = BALL_RADIUS * .9;
				particles.sparks(e.x - e.nx * r, up(e.z) + BALL_RADIUS, e.y - e.ny * r, e.nx, e.ny, Math.min(1.5, e.strength / 5));
			} else if (e.kind === "fall") particles.splash(e.x, up(e.z), e.y);
			else if (e.kind === "finish") {
				particles.confetti(e.x, up(e.z), e.y);
				particles.burst(e.x, up(e.z), e.y, void 0, 1.4);
			} else if (e.kind === "checkpoint") particles.burst(e.x, up(e.z), e.y, [
				16638023,
				6809849,
				16361684,
				16777215
			], 1.2);
			else if (e.kind === "bigair") particles.burst(e.x, up(e.z), e.y, [
				6809849,
				16777215,
				10875900
			], .9);
			else if (e.kind === "respawn") particles.sparkle(e.x, up(e.z), e.y);
			else if (e.kind === "gem") {
				const at = gemPos?.(e.id);
				if (at) {
					particles.sparkle(at.x, at.y, at.z);
					particles.burst(at.x, at.y, at.z, [
						2282478,
						10980346,
						16020150,
						16638023
					], .7);
				}
			}
		},
		doorOpen: (x, y, z) => particles.dust(x, y, z, 14075809, 1.5),
		update: (dt) => particles.update(dt),
		setQuality: (s) => particles.setQuality(s),
		dispose() {
			particles.dispose();
		}
	};
}
//#endregion
//#region src/games/marble/look.ts
var PLAIN = {
	diorama: false,
	topPattern: "none",
	wall: {
		base: "planks",
		top: "none",
		post: "none"
	},
	skyTop: 13625843,
	skyBottom: 13625843,
	sunColour: 16774368
};
var WARM = 16769712;
var COOL = 15134719;
var LOOKS = {
	"boulder-beach": {
		diorama: true,
		topPattern: "sand",
		wall: {
			base: "planks",
			top: "log",
			post: "round"
		},
		skyTop: 8373484,
		skyBottom: 16642261,
		sunColour: WARM,
		backdrop: {
			full: boulder_beach_default,
			small: boulder_beach_small_default
		}
	},
	"crown-range": {
		diorama: true,
		topPattern: "tarmac",
		wall: {
			base: "concrete",
			top: "pipe",
			post: "snowpole"
		},
		skyTop: 8110316,
		skyBottom: 15326400,
		sunColour: WARM,
		ground: 13215834,
		backdrop: {
			full: crown_range_default,
			small: crown_range_small_default
		}
	},
	"geyser-valley": {
		diorama: true,
		topPattern: "sinter",
		wall: {
			base: "boardwalk",
			top: "log",
			post: "round",
			tint: 13482144
		},
		skyTop: 9489132,
		skyBottom: 15786694,
		sunColour: WARM,
		ground: 12887932,
		backdrop: {
			full: geyser_valley_default,
			small: geyser_valley_small_default
		}
	},
	"glacier-run": {
		diorama: true,
		topPattern: "snow",
		wall: {
			base: "snowbank",
			top: "none",
			post: "none"
		},
		skyTop: 9228265,
		skyBottom: 14872821,
		sunColour: COOL,
		ground: 14938360,
		backdrop: {
			full: glacier_run_default,
			small: glacier_run_small_default
		}
	},
	"windy-welly": {
		diorama: true,
		topPattern: "concrete",
		wall: {
			base: "hazard",
			top: "pipe",
			post: "bollard"
		},
		skyTop: 8570088,
		skyBottom: 14937840,
		sunColour: WARM,
		ground: 9345443,
		backdrop: {
			full: windy_welly_default,
			small: windy_welly_small_default
		}
	},
	"alpine-crossing": {
		diorama: true,
		topPattern: "scoria",
		wall: {
			base: "rock",
			top: "none",
			post: "none"
		},
		skyTop: 8899306,
		skyBottom: 15131346,
		sunColour: WARM,
		ground: 9197120,
		backdrop: {
			full: alpine_crossing_default,
			small: alpine_crossing_small_default
		}
	},
	"wide-hill": {
		diorama: true,
		topPattern: "grass",
		wall: {
			base: "planks",
			top: "log",
			post: "round",
			tint: 12098164
		},
		skyTop: 8308714,
		skyBottom: 15397072,
		sunColour: WARM,
		ground: 10272092,
		backdrop: {
			full: wide_hill_default,
			small: wide_hill_small_default
		}
	},
	"harbour-cranes": {
		diorama: true,
		topPattern: "concrete",
		wall: {
			base: "hazard",
			top: "pipe",
			post: "bollard"
		},
		skyTop: 7321830,
		skyBottom: 15004149,
		sunColour: WARM,
		ground: 3108751,
		backdrop: {
			full: harbour_cranes_default,
			small: harbour_cranes_small_default
		}
	},
	"steampunk-works": {
		diorama: true,
		topPattern: "concrete",
		wall: {
			base: "rock",
			top: "pipe",
			post: "bollard",
			tint: 15326400
		},
		skyTop: 10273756,
		skyBottom: 15853263,
		sunColour: WARM,
		ground: 9075294,
		backdrop: {
			full: steampunk_works_default,
			small: steampunk_works_small_default
		}
	},
	"gap-and-ice": {
		diorama: true,
		topPattern: "snow",
		wall: {
			base: "planks",
			top: "log",
			post: "round",
			snowy: true
		},
		skyTop: 11327465,
		skyBottom: 15265520,
		sunColour: COOL,
		ground: 13622760,
		backdrop: {
			full: gap_and_ice_default,
			small: gap_and_ice_small_default
		}
	}
};
function lookFor(courseId) {
	return LOOKS[courseId] ?? PLAIN;
}
//#endregion
//#region src/games/marble/props.ts
/** Which props move (the lead does the animation). */
var PROP_ANIM = {
	gull: "flap",
	"harbour-buoy": "bob",
	fern: "sway",
	"dune-grass": "sway"
};
/** A steady number from 0 to 1 for three coordinates (no Math.random, so shapes never change). */
function hash3(x, y, z, seed = 0) {
	let h = Math.imul(Math.round(x * 1e3) | 0, 374761393) ^ Math.imul(Math.round(y * 1e3) | 0, 668265263) ^ Math.imul(Math.round(z * 1e3) | 0, 2147483647) ^ Math.imul(seed + 1, 1274126177);
	h = Math.imul(h ^ h >>> 13, 1274126177);
	h ^= h >>> 16;
	return (h >>> 0) / 4294967296;
}
/** Turn a shape into a coloured, placed, flat-shaded piece. */
function piece(geo, colour, at = {}, jitter = 0, seed = 0) {
	let g = geo;
	if (g.index) g = g.toNonIndexed();
	const m = new Matrix4();
	const s = at.s === void 0 ? [
		1,
		1,
		1
	] : typeof at.s === "number" ? [
		at.s,
		at.s,
		at.s
	] : at.s;
	m.compose(new Vector3(...at.p ?? [
		0,
		0,
		0
	]), new Quaternion().setFromEuler(new Euler(...at.r ?? [
		0,
		0,
		0
	])), new Vector3(s[0], s[1], s[2]));
	const pos = g.getAttribute("position");
	if (jitter > 0) for (let i = 0; i < pos.count; i++) {
		const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
		pos.setXYZ(i, x + (hash3(x, y, z, seed) - .5) * jitter, y + (hash3(x, y, z, seed + 7) - .5) * jitter, z + (hash3(x, y, z, seed + 13) - .5) * jitter);
	}
	g.applyMatrix4(m);
	const c = new Color(colour);
	const arr = new Float32Array(pos.count * 3);
	for (let i = 0; i < pos.count; i++) {
		const k = .94 + hash3(Math.floor(i / 3), 3, 5, seed) * .1;
		arr[i * 3] = c.r * k;
		arr[i * 3 + 1] = c.g * k;
		arr[i * 3 + 2] = c.b * k;
	}
	g.setAttribute("color", new BufferAttribute(arr, 3));
	g.deleteAttribute("uv");
	g.computeVertexNormals();
	return g;
}
var cyl = (rt, rb, h, seg = 10) => new CylinderGeometry(rt, rb, h, seg);
var box = (w, h, d) => new BoxGeometry(w, h, d);
var ball = (r, detail = 1) => new IcosahedronGeometry(r, detail);
var cone = (r, h, seg = 8) => new ConeGeometry(r, h, seg);
/** Merge pieces and drop them so the lowest point sits on y = 0. */
function finish$1(parts, ground = true) {
	const g = mergeGeometries(parts, false);
	for (const p of parts) p.dispose();
	g.computeBoundingBox();
	if (ground && g.boundingBox) g.translate(0, -g.boundingBox.min.y, 0);
	g.computeBoundingBox();
	g.computeBoundingSphere();
	return g;
}
/** A lumpy rock: a squashed icosahedron with jittered corners. */
function rock(r, colour, squash, jitter, seed, at = {}) {
	const p = at.p ?? [
		0,
		0,
		0
	];
	return piece(ball(r, 1), colour, {
		...at,
		p,
		s: squash
	}, jitter, seed);
}
var BUILDERS = {
	boulder: () => finish$1([rock(.3, 10129280, [
		1,
		.88,
		1
	], .05, 1, { p: [
		0,
		.27,
		0
	] }), piece(cyl(.292, .292, .035, 12), 7300699, { p: [
		0,
		.27,
		0
	] }, .02, 2)]),
	driftwood: () => finish$1([
		piece(cyl(.07, .085, .8, 7), 13617339, {
			p: [
				0,
				.08,
				0
			],
			r: [
				0,
				0,
				Math.PI / 2
			]
		}, .02, 3),
		piece(cyl(.035, .05, .3, 6), 12432806, {
			p: [
				.08,
				.2,
				.08
			],
			r: [
				.5,
				0,
				.5
			]
		}, .01, 4),
		piece(cyl(.075, .075, .02, 7), 10327172, {
			p: [
				-.4,
				.08,
				0
			],
			r: [
				0,
				0,
				Math.PI / 2
			]
		})
	]),
	"dune-grass": () => {
		const parts = [];
		for (let i = 0; i < 9; i++) {
			const a = i * 2.4;
			const d = .03 + i % 3 * .045;
			const h = .38 + hash3(i, 1, 1) * .22;
			const col = i % 2 ? 13223022 : 11123048;
			parts.push(piece(cone(.045, h, 4), col, {
				p: [
					Math.cos(a) * d,
					h / 2,
					Math.sin(a) * d
				],
				r: [
					Math.sin(a) * .3,
					0,
					-Math.cos(a) * .3
				]
			}));
		}
		return finish$1(parts);
	},
	gull: () => finish$1([
		piece(ball(.07, 1), 16514040, {
			p: [
				0,
				0,
				0
			],
			s: [
				1.5,
				.85,
				.9
			]
		}),
		piece(ball(.045, 1), 16514040, { p: [
			.095,
			.035,
			0
		] }),
		piece(cone(.018, .06, 4), 15972396, {
			p: [
				.16,
				.03,
				0
			],
			r: [
				0,
				0,
				-Math.PI / 2
			]
		}),
		piece(box(.1, .012, .19), 12041926, {
			p: [
				0,
				.02,
				.13
			],
			r: [
				.12,
				0,
				0
			]
		}),
		piece(box(.1, .012, .19), 12041926, {
			p: [
				0,
				.02,
				-.13
			],
			r: [
				-.12,
				0,
				0
			]
		}),
		piece(box(.08, .012, .06), 8226705, {
			p: [
				0,
				.04,
				.235
			],
			r: [
				.12,
				0,
				0
			]
		}),
		piece(box(.08, .012, .06), 8226705, {
			p: [
				0,
				.04,
				-.235
			],
			r: [
				-.12,
				0,
				0
			]
		}),
		piece(box(.1, .012, .05), 15790318, { p: [
			-.12,
			.01,
			0
		] })
	]),
	tussock: () => {
		const parts = [piece(ball(.26, 1), 13805658, {
			p: [
				0,
				.17,
				0
			],
			s: [
				1,
				.78,
				1
			]
		}, .05, 5)];
		for (let i = 0; i < 7; i++) {
			const a = i * .9;
			parts.push(piece(cone(.05, .3, 4), i % 2 ? 14859114 : 12753484, {
				p: [
					Math.cos(a) * .14,
					.3,
					Math.sin(a) * .14
				],
				r: [
					Math.sin(a) * .5,
					0,
					-Math.cos(a) * .5
				]
			}));
		}
		return finish$1(parts);
	},
	"road-sign": () => finish$1([
		piece(cyl(.03, .03, .8, 6), 9410204, { p: [
			0,
			.4,
			0
		] }),
		piece(box(.42, .42, .04), 16173365, {
			p: [
				0,
				.86,
				0
			],
			r: [
				0,
				0,
				Math.PI / 4
			]
		}),
		piece(box(.05, .16, .05), 3949129, { p: [
			-.03,
			.8,
			.025
		] }),
		piece(box(.15, .05, .05), 3949129, { p: [
			.03,
			.88,
			.025
		] }),
		piece(box(.05, .12, .05), 3949129, {
			p: [
				.09,
				.84,
				.025
			],
			r: [
				0,
				0,
				0
			]
		}),
		piece(box(.12, .05, .05), 3949129, {
			p: [
				.09,
				.78,
				.025
			],
			r: [
				0,
				0,
				.8
			]
		}),
		piece(cyl(.07, .09, .05, 7), 8159882, { p: [
			0,
			.025,
			0
		] })
	]),
	"schist-rock": () => finish$1([
		rock(.3, 9080982, [
			1.2,
			.3,
			.9
		], .05, 6, { p: [
			0,
			.1,
			0
		] }),
		rock(.24, 10791342, [
			1.1,
			.25,
			.85
		], .05, 7, {
			p: [
				.02,
				.24,
				.02
			],
			r: [
				0,
				.5,
				0
			]
		}),
		rock(.17, 8028294, [
			1,
			.3,
			.9
		], .04, 8, {
			p: [
				-.05,
				.35,
				0
			],
			r: [
				0,
				1,
				0
			]
		})
	]),
	"hot-pool": () => finish$1([
		piece(cyl(.6, .64, .07, 18), 15786690, { p: [
			0,
			.035,
			0
		] }, .02, 9),
		piece(cyl(.45, .45, .02, 18), 3525062, { p: [
			0,
			.075,
			0
		] }),
		piece(cyl(.26, .26, .012, 14), 8841437, { p: [
			.03,
			.088,
			-.02
		] })
	]),
	"silica-terrace": () => {
		const parts = [];
		for (const [r, h, col, y] of [
			[
				.6,
				.12,
				15785140,
				0
			],
			[
				.45,
				.12,
				15976851,
				.1
			],
			[
				.3,
				.12,
				15785140,
				.2
			]
		]) parts.push(piece(cyl(r * .92, r, h, 14), col, { p: [
			0,
			y + h / 2,
			0
		] }, .02, 10));
		parts.push(piece(cyl(.2, .2, .014, 12), 6932707, { p: [
			0,
			.327,
			0
		] }));
		parts.push(piece(cyl(.12, .12, .014, 10), 6932707, { p: [
			.28,
			.227,
			.1
		] }));
		parts.push(piece(cyl(.1, .1, .014, 10), 6932707, { p: [
			-.3,
			.127,
			-.2
		] }));
		return finish$1(parts);
	},
	"mud-pot": () => finish$1([
		piece(cyl(.4, .46, .1, 14), 10653048, { p: [
			0,
			.05,
			0
		] }, .03, 11),
		piece(cyl(.3, .3, .02, 14), 8153688, { p: [
			0,
			.105,
			0
		] }),
		piece(ball(.07, 1), 10061171, {
			p: [
				.08,
				.11,
				.03
			],
			s: [
				1,
				.8,
				1
			]
		}),
		piece(ball(.05, 1), 10061171, {
			p: [
				-.1,
				.11,
				-.06
			],
			s: [
				1,
				.8,
				1
			]
		}),
		piece(ball(.04, 1), 10061171, {
			p: [
				0,
				.11,
				-.13
			],
			s: [
				1,
				.8,
				1
			]
		})
	]),
	"steam-vent": () => {
		const parts = [piece(cyl(.15, .17, .02, 10), 15241790, { p: [
			0,
			.2,
			0
		] }), piece(cyl(.2, .22, .05, 10), 15241790, { p: [
			0,
			.025,
			0
		] })];
		for (let i = 0; i < 7; i++) {
			const a = i / 7 * Math.PI * 2;
			parts.push(piece(ball(.11, 0), i % 2 ? 15786690 : 14930864, {
				p: [
					Math.cos(a) * .22,
					.08,
					Math.sin(a) * .22
				],
				s: [
					1,
					.8,
					1
				]
			}, .04, 12 + i));
		}
		parts.push(piece(cyl(.16, .16, .02, 10), 14977082, { p: [
			0,
			.075,
			0
		] }));
		return finish$1(parts);
	},
	"ice-block": () => finish$1([
		rock(.3, 11985906, [
			1,
			1.1,
			.9
		], .07, 20, { p: [
			0,
			.3,
			0
		] }),
		rock(.2, 14086650, [
			.9,
			1.2,
			.9
		], .06, 21, {
			p: [
				.22,
				.2,
				.1
			],
			r: [
				0,
				.6,
				0
			]
		}),
		rock(.12, 15268093, [
			1,
			1.2,
			1
		], .04, 22, { p: [
			-.18,
			.12,
			.2
		] })
	]),
	fern: () => {
		const parts = [piece(cyl(.06, .09, .75, 7), 8018492, { p: [
			0,
			.375,
			0
		] }, .015, 23)];
		for (let i = 0; i < 8; i++) {
			const a = i / 8 * Math.PI * 2;
			parts.push(piece(cone(.1, .6, 4), i % 2 ? 6202954 : 4887616, {
				p: [
					Math.cos(a) * .24,
					.72,
					Math.sin(a) * .24
				],
				r: [
					Math.sin(a) * 1.15,
					0,
					-Math.cos(a) * 1.15
				],
				s: [
					1,
					1,
					.45
				]
			}));
		}
		parts.push(piece(ball(.08, 1), 6202954, { p: [
			0,
			.8,
			0
		] }));
		return finish$1(parts);
	},
	rimu: () => {
		const parts = [piece(cyl(.06, .09, .5, 7), 7228980, { p: [
			0,
			.25,
			0
		] })];
		[
			[
				.36,
				.44,
				.42
			],
			[
				.3,
				.4,
				.78
			],
			[
				.23,
				.36,
				1.12
			],
			[
				.15,
				.34,
				1.45
			]
		].forEach(([r, h, y], i) => parts.push(piece(cone(r, h, 8), i % 2 ? 5214034 : 4161608, { p: [
			0,
			y,
			0
		] }, .03, 30 + i)));
		return finish$1(parts);
	},
	"snowy-pine": () => {
		const parts = [piece(cyl(.05, .07, .25, 6), 6178097, { p: [
			0,
			.125,
			0
		] })];
		[
			[
				.34,
				.4,
				.4
			],
			[
				.26,
				.36,
				.7
			],
			[
				.18,
				.32,
				.98
			]
		].forEach(([r, h, y], i) => {
			parts.push(piece(cone(r, h, 8), 3107656, { p: [
				0,
				y,
				0
			] }, .02, 40 + i));
			parts.push(piece(cone(r * .62, h * .55, 8), 16186367, { p: [
				0,
				y + h * .25 + .02,
				0
			] }));
		});
		return finish$1(parts);
	},
	"snow-rock": () => finish$1([rock(.3, 8423567, [
		1.1,
		.8,
		.95
	], .07, 50, { p: [
		0,
		.22,
		0
	] }), rock(.26, 16054780, [
		1.05,
		.4,
		.9
	], .04, 51, { p: [
		0,
		.4,
		0
	] })]),
	container: (v) => {
		const cols = [
			13195850,
			5210032,
			5937770,
			14716988
		];
		const dark = [
			10765878,
			3892367,
			4487503,
			12284968
		];
		const c = cols[(v % 4 + 4) % 4], d = dark[(v % 4 + 4) % 4];
		const parts = [piece(box(1, .43, .45), c, { p: [
			0,
			.225,
			0
		] })];
		for (let i = 0; i < 9; i++) {
			const x = -.4 + i * .1;
			parts.push(piece(box(.035, .38, .47), d, { p: [
				x,
				.225,
				0
			] }));
		}
		parts.push(piece(box(1.04, .03, .49), d, { p: [
			0,
			.44,
			0
		] }));
		parts.push(piece(box(.03, .4, .4), d, { p: [
			.505,
			.225,
			0
		] }));
		return finish$1(parts);
	},
	crane: () => {
		const red = 14174011, white = 16052714, grey = 9081497;
		const parts = [];
		for (const [x, z] of [
			[-.32, -.25],
			[.32, -.25],
			[-.32, .25],
			[.32, .25]
		]) parts.push(piece(box(.07, 1.2, .07), white, {
			p: [
				x * .8,
				.6,
				z
			],
			r: [
				0,
				0,
				-x * .12
			]
		}));
		parts.push(piece(box(.8, .07, .6), red, { p: [
			0,
			.6,
			0
		] }));
		parts.push(piece(box(.8, .07, .6), red, { p: [
			0,
			1.2,
			0
		] }));
		parts.push(piece(box(.9, .05, .7), grey, { p: [
			0,
			.03,
			0
		] }));
		parts.push(piece(box(.4, .3, .36), red, { p: [
			-.05,
			1.37,
			0
		] }));
		parts.push(piece(box(.18, .12, .02), 12575727, { p: [
			.14,
			1.4,
			.19
		] }));
		parts.push(piece(box(1.6, .07, .1), white, {
			p: [
				.5,
				1.7,
				0
			],
			r: [
				0,
				0,
				.3
			]
		}));
		parts.push(piece(box(.9, .05, .05), red, {
			p: [
				-.2,
				1.62,
				0
			],
			r: [
				0,
				0,
				-.5
			]
		}));
		parts.push(piece(cyl(.01, .01, .4, 4), 3159355, { p: [
			1.25,
			1.7,
			0
		] }));
		parts.push(piece(box(.12, .08, .12), 3159355, { p: [
			1.25,
			1.46,
			0
		] }));
		parts.push(piece(box(.35, .2, .3), grey, { p: [
			-.45,
			1.36,
			0
		] }));
		return finish$1(parts);
	},
	"cable-car": () => finish$1([
		piece(cyl(.04, .06, 1.1, 6), 9410204, { p: [
			-.55,
			.55,
			0
		] }),
		piece(cyl(.04, .06, 1.1, 6), 9410204, { p: [
			.55,
			.55,
			0
		] }),
		piece(box(1.2, .025, .025), 4870232, { p: [
			0,
			1.08,
			0
		] }),
		piece(box(.025, .2, .025), 4870232, { p: [
			0,
			.97,
			0
		] }),
		piece(box(.4, .26, .28), 14174011, { p: [
			0,
			.75,
			0
		] }),
		piece(box(.44, .04, .32), 11090481, { p: [
			0,
			.89,
			0
		] }),
		piece(box(.44, .03, .32), 16052714, { p: [
			0,
			.62,
			0
		] }),
		piece(box(.12, .12, .02), 12575727, { p: [
			-.1,
			.77,
			.145
		] }),
		piece(box(.12, .12, .02), 12575727, { p: [
			.1,
			.77,
			.145
		] }),
		piece(box(.12, .12, .02), 12575727, { p: [
			-.1,
			.77,
			-.145
		] }),
		piece(box(.12, .12, .02), 12575727, { p: [
			.1,
			.77,
			-.145
		] }),
		piece(cyl(.1, .12, .05, 8), 8159882, { p: [
			-.55,
			.025,
			0
		] }),
		piece(cyl(.1, .12, .05, 8), 8159882, { p: [
			.55,
			.025,
			0
		] })
	], false),
	"harbour-buoy": () => finish$1([
		piece(cyl(.2, .2, .12, 12), 16052714, { p: [
			0,
			.06,
			0
		] }),
		piece(new SphereGeometry(.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 14174011, { p: [
			0,
			.12,
			0
		] }),
		piece(cyl(.2, .2, .1, 12), 14174011, {
			p: [
				0,
				.17,
				0
			],
			s: [
				1.02,
				1,
				1.02
			]
		}),
		piece(cyl(.05, .1, .22, 8), 16052714, { p: [
			0,
			.34,
			0
		] }),
		piece(ball(.06, 1), 15972396, { p: [
			0,
			.49,
			0
		] }),
		piece(new TorusGeometry(.2, .025, 5, 12), 4870232, {
			p: [
				0,
				.03,
				0
			],
			r: [
				Math.PI / 2,
				0,
				0
			]
		})
	]),
	"volcanic-rock": () => finish$1([
		rock(.3, 8014396, [
			1,
			1.3,
			.9
		], .14, 60, { p: [
			0,
			.3,
			0
		] }),
		rock(.2, 6043438, [
			.9,
			1.5,
			.8
		], .12, 61, {
			p: [
				.24,
				.25,
				.1
			],
			r: [
				0,
				.4,
				.2
			]
		}),
		rock(.16, 9658445, [
			1,
			1.1,
			1
		], .1, 62, { p: [
			-.2,
			.15,
			.15
		] })
	]),
	"emerald-lake": () => finish$1([
		piece(cyl(.88, .92, .07, 22), 15129796, { p: [
			0,
			.035,
			0
		] }, .04, 63),
		piece(cyl(.72, .72, .02, 22), 1357962, { p: [
			0,
			.075,
			0
		] }),
		piece(cyl(.45, .45, .012, 18), 4184498, { p: [
			.05,
			.088,
			.03
		] }),
		piece(cyl(.2, .2, .012, 14), 9105616, { p: [
			.1,
			.098,
			.06
		] })
	]),
	"round-tree": () => finish$1([
		piece(cyl(.07, .1, .5, 7), 8017464, { p: [
			0,
			.25,
			0
		] }),
		piece(ball(.36, 1), 6203482, { p: [
			0,
			.75,
			0
		] }, .04, 70),
		piece(ball(.24, 1), 7322214, { p: [
			.22,
			.62,
			.1
		] }, .04, 71),
		piece(ball(.22, 1), 5808212, { p: [
			-.2,
			.64,
			-.08
		] }, .04, 72)
	]),
	"hay-bale": () => finish$1([
		piece(cyl(.3, .3, .45, 14), 14858581, {
			p: [
				0,
				.3,
				0
			],
			r: [
				0,
				0,
				Math.PI / 2
			]
		}),
		piece(cyl(.305, .305, .03, 14), 13212220, {
			p: [
				-.1,
				.3,
				0
			],
			r: [
				0,
				0,
				Math.PI / 2
			]
		}),
		piece(cyl(.305, .305, .03, 14), 13212220, {
			p: [
				.1,
				.3,
				0
			],
			r: [
				0,
				0,
				Math.PI / 2
			]
		}),
		piece(cyl(.12, .12, .47, 10), 13673286, {
			p: [
				0,
				.3,
				0
			],
			r: [
				0,
				0,
				Math.PI / 2
			]
		})
	]),
	sheep: () => {
		const wool = 16184300, dark = 4869973;
		const parts = [
			piece(ball(.2, 1), wool, {
				p: [
					0,
					.3,
					0
				],
				s: [
					1.25,
					.95,
					.95
				]
			}, .03, 80),
			piece(ball(.13, 1), wool, { p: [
				-.12,
				.38,
				.03
			] }, .03, 81),
			piece(ball(.12, 1), wool, { p: [
				.1,
				.4,
				-.04
			] }, .03, 82),
			piece(ball(.09, 1), dark, {
				p: [
					.3,
					.36,
					0
				],
				s: [
					1.1,
					1,
					.9
				]
			}),
			piece(ball(.045, 1), wool, { p: [
				.25,
				.46,
				0
			] }),
			piece(box(.04, .02, .1), dark, { p: [
				.28,
				.43,
				0
			] })
		];
		for (const [x, z] of [
			[-.14, -.08],
			[-.14, .08],
			[.14, -.08],
			[.14, .08]
		]) parts.push(piece(cyl(.025, .03, .17, 5), dark, { p: [
			x,
			.085,
			z
		] }));
		return finish$1(parts);
	},
	flowers: (v) => {
		const c = [
			15765424,
			16176458,
			16777215,
			11901672
		][(v % 4 + 4) % 4];
		const parts = [piece(cyl(.34, .36, .03, 10), 8368741, { p: [
			0,
			.015,
			0
		] })];
		[
			[0, 0],
			[.17, .08],
			[-.15, .12],
			[.06, -.18],
			[-.14, -.14],
			[.22, -.12],
			[-.02, .22]
		].forEach(([x, z], i) => {
			const h = .14 + i % 3 * .04;
			parts.push(piece(cyl(.008, .008, h, 4), 5216842, { p: [
				x,
				.03 + h / 2,
				z
			] }));
			parts.push(piece(ball(.05, 0), i % 3 === 1 ? 16773800 : c, {
				p: [
					x,
					.03 + h,
					z
				],
				s: [
					1,
					.6,
					1
				]
			}));
			parts.push(piece(ball(.02, 0), 15972396, { p: [
				x,
				.03 + h + .025,
				z
			] }));
		});
		return finish$1(parts);
	}
};
/** The shape of a prop: base at y = 0, centred on x = z = 0, sized in tiles. */
function propGeometry(kind, variant = 0) {
	return BUILDERS[kind](variant);
}
/** A chunky rounded slab of land: a flat top at island.top, bevelled edges and a rocky underside that tapers down. */
function islandGeometry(island, topColour, sideColour) {
	const { x, y, w, h, top } = island;
	const cx = x + w / 2, cz = y + h / 2;
	const bevel = .18;
	const depth = .8;
	const topC = new Color(topColour), sideC = new Color(sideColour);
	const pos = [];
	const col = [];
	const tri = (a, b, c, colour, shade) => {
		const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
		const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
		const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
		const mx = (a[0] + b[0] + c[0]) / 3 - cx, my = (a[1] + b[1] + c[1]) / 3 - (top - depth / 2), mz = (a[2] + b[2] + c[2]) / 3 - cz;
		const pts = nx * mx + ny * my + nz * mz < 0 ? [
			a,
			c,
			b
		] : [
			a,
			b,
			c
		];
		for (const p of pts) {
			pos.push(p[0], p[1], p[2]);
			col.push(colour.r * shade, colour.g * shade, colour.b * shade);
		}
	};
	const seg = (n) => Math.max(2, Math.round(n * 2));
	const nx = seg(w), nz = seg(h);
	const outline = [];
	for (let i = 0; i < nx; i++) outline.push([
		x + w * i / nx,
		y,
		0,
		-1
	]);
	for (let i = 0; i < nz; i++) outline.push([
		x + w,
		y + h * i / nz,
		1,
		0
	]);
	for (let i = 0; i < nx; i++) outline.push([
		x + w - w * i / nx,
		y + h,
		0,
		1
	]);
	for (let i = 0; i < nz; i++) outline.push([
		x,
		y + h - h * i / nz,
		-1,
		0
	]);
	const n = outline.length;
	const toward = (px, pz, k) => [px + (cx - px) * k, pz + (cz - pz) * k];
	const rings = [];
	const make = (inset, drop, jit, seed) => outline.map(([px, pz], i) => {
		const [qx, qz] = toward(px, pz, inset);
		const j = (hash3(px, pz, seed, i) - .5) * jit;
		const dy = (hash3(pz, px, seed + 3, i) - .5) * jit * .8;
		return [
			qx + j,
			top - drop + dy,
			qz + j * .7
		];
	});
	const r0 = make(bevel * .6, 0, 0, 1);
	const r1 = outline.map(([px, pz]) => [
		px,
		top - bevel,
		pz
	]);
	const r2 = make(.04, depth * .45, .14, 2);
	const r3 = make(.18, depth * .85, .2, 3);
	const r4 = make(.34, depth, .14, 4);
	rings.push({
		pts: r0,
		colour: topC,
		shade: 1
	}, {
		pts: r1,
		colour: topC,
		shade: .9
	}, {
		pts: r2,
		colour: sideC,
		shade: 1
	}, {
		pts: r3,
		colour: sideC,
		shade: .82
	}, {
		pts: r4,
		colour: sideC,
		shade: .7
	});
	for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < n; i++) {
		const j = (i + 1) % n;
		const a = rings[k].pts[i], b = rings[k].pts[j], c = rings[k + 1].pts[j], d = rings[k + 1].pts[i];
		const colour = rings[k + 1].colour, shade = rings[k + 1].shade * (.94 + hash3(i, k, 9) * .1);
		tri(a, b, c, colour, shade);
		tri(a, c, d, colour, shade);
	}
	const topMid = [
		cx,
		top,
		cz
	];
	for (let i = 0; i < n; i++) tri(topMid, r0[i], r0[(i + 1) % n], topC, 1.02);
	const botMid = [
		cx,
		top - depth - .05,
		cz
	];
	for (let i = 0; i < n; i++) tri(botMid, r4[i], r4[(i + 1) % n], sideC, .62);
	const g = new BufferGeometry();
	g.setAttribute("position", new Float32BufferAttribute(pos, 3));
	g.setAttribute("color", new Float32BufferAttribute(col, 3));
	g.computeVertexNormals();
	g.computeBoundingBox();
	g.computeBoundingSphere();
	return g;
}
//#endregion
//#region src/games/marble/scenery.ts
/**
* Where the scenery goes. Each course is a strip of track floating over its painted backdrop. Scenery sits on small
* islands of land in the empty space beside the track (never on it, never touching it), plus a few seagulls in the air.
* Everything here is worked out from the course data with a seeded hash, so it is the same every time. No Math.random.
* This file only says WHERE things go; props.ts says what each one looks like.
*/
var k = (kind, weight, lo, hi, foot, t) => ({
	kind,
	weight,
	scale: [lo, hi],
	foot,
	t
});
var lm = (kind, at, count, lo, hi, foot, minW = 2, minH = 2) => ({
	kind,
	at,
	count,
	scale: [lo, hi],
	foot,
	minW,
	minH
});
var KITS = {
	"boulder-beach": {
		kit: [
			k("boulder", 3, .7, 1.1, .5),
			k("driftwood", 3, .8, 1.2, .6),
			k("dune-grass", 4, .8, 1.2, .35)
		],
		landmarks: [lm("boulder", "start", 4, 1.5, 2.1, .9, 3, 2), lm("boulder", .55, 3, 1.4, 1.9, .9, 3, 2)],
		gulls: 7
	},
	"crown-range": {
		kit: [
			k("tussock", 5, .8, 1.3, .4),
			k("schist-rock", 3, .8, 1.3, .5),
			k("road-sign", .5, .9, 1.1, .3)
		],
		landmarks: [
			lm("road-sign", .2, 1, 1.2, 1.2, .4, 1, 1),
			lm("road-sign", .5, 1, 1.2, 1.2, .4, 1, 1),
			lm("road-sign", .8, 1, 1.2, 1.2, .4, 1, 1)
		],
		gulls: 0
	},
	"geyser-valley": {
		kit: [
			k("hot-pool", 3, .8, 1.1, .9),
			k("silica-terrace", 1.5, .9, 1.2, 1),
			k("mud-pot", 2.5, .8, 1.1, .7),
			k("steam-vent", 3, .8, 1.2, .5)
		],
		landmarks: [
			lm("hot-pool", .12, 1, 1.2, 1.4, 1.2),
			lm("hot-pool", .4, 1, 1.2, 1.4, 1.2),
			lm("hot-pool", .7, 1, 1.2, 1.4, 1.2),
			lm("silica-terrace", .55, 1, 1.4, 1.7, 1.4, 3, 2),
			lm("mud-pot", .3, 1, 1.2, 1.4, 1)
		],
		gulls: 0
	},
	"glacier-run": {
		kit: [
			k("ice-block", 4, .8, 1.4, .6, [.45, 1]),
			k("snow-rock", 2.5, .8, 1.3, .5, [.35, 1]),
			k("snowy-pine", 2, .9, 1.3, .6, [.3, .8]),
			k("fern", 4, .9, 1.3, .6, [0, .6]),
			k("rimu", 3, .9, 1.3, .7, [0, .55]),
			k("snow-rock", 1, .8, 1.2, .5, [0, .35])
		],
		landmarks: [
			lm("ice-block", "start", 4, 1.4, 2, .9, 3, 2),
			lm("ice-block", .2, 3, 1.3, 1.8, .9, 2, 2),
			lm("rimu", .75, 2, 1.3, 1.6, .8, 2, 2),
			lm("rimu", "finish", 2, 1.3, 1.7, .8, 2, 2),
			lm("fern", .65, 3, 1.1, 1.4, .6, 2, 2)
		],
		gulls: 0
	},
	"windy-welly": {
		kit: [
			k("container", 4, .9, 1.1, .8),
			k("harbour-buoy", 2, .8, 1.1, .4),
			k("crane", .4, .9, 1.1, 1)
		],
		landmarks: [
			lm("cable-car", .45, 1, 1.1, 1.2, 1.6, 3, 2),
			lm("crane", .15, 1, 1, 1.2, 1.2, 2, 2),
			lm("crane", .8, 1, 1, 1.2, 1.2, 2, 2),
			lm("container", .6, 3, 1, 1.1, .8, 2, 2)
		],
		gulls: 6
	},
	"alpine-crossing": {
		kit: [k("volcanic-rock", 6, .8, 1.5, .6), k("steam-vent", 2.5, .8, 1.2, .5)],
		landmarks: [
			lm("emerald-lake", "finish", 1, 1.2, 1.4, 1.6, 2, 2),
			lm("emerald-lake", .88, 1, 1, 1.2, 1.5, 2, 2),
			lm("steam-vent", .5, 2, 1.1, 1.4, .5, 2, 2)
		],
		gulls: 0
	},
	"wide-hill": {
		kit: [
			k("round-tree", 3, .9, 1.4, .7),
			k("hay-bale", 2, .9, 1.2, .5),
			k("sheep", 3, .9, 1.1, .45),
			k("flowers", 3, .9, 1.3, .4)
		],
		landmarks: [
			lm("sheep", "start", 4, 1, 1.2, .5, 3, 2),
			lm("hay-bale", .5, 3, 1.1, 1.3, .6, 2, 2),
			lm("round-tree", "finish", 2, 1.5, 1.9, .9, 2, 2)
		],
		gulls: 0
	},
	"gap-and-ice": {
		kit: [
			k("ice-block", 4, .8, 1.4, .6),
			k("snow-rock", 3, .8, 1.3, .5),
			k("snowy-pine", 3, .9, 1.3, .6)
		],
		landmarks: [
			lm("snowy-pine", "start", 3, 1.3, 1.7, .7, 3, 2),
			lm("ice-block", .5, 4, 1.4, 2, .9, 3, 2),
			lm("ice-block", "finish", 3, 1.3, 1.8, .9, 2, 2)
		],
		gulls: 0
	}
};
/** Island sizes to try, biggest first (w x h in tiles). */
var SIZES = [
	[3, 2],
	[2, 3],
	[2, 2],
	[3, 1],
	[1, 3],
	[2, 1],
	[1, 2],
	[1, 1]
];
var PAD = 7;
var MAX_NEAR = 6;
var MIN_PROPS_CAP = 200;
function hashString(s) {
	let h = 2166136261;
	for (let i = 0; i < s.length; i++) {
		h ^= s.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}
function makeRng(seed) {
	let a = hashString(seed);
	return () => {
		a = a + 1831565813 >>> 0;
		let t = a;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
var between = (rng, lo, hi) => lo + (hi - lo) * rng();
function buildField(course) {
	const w = course.width + 14;
	const h = course.height + 14;
	const dist = new Int16Array(w * h).fill(-1);
	const level = new Int16Array(w * h);
	const idx = (x, y) => (y + PAD) * w + (x + PAD);
	const inside = (x, y) => x >= -7 && y >= -7 && x < course.width + PAD && y < course.height + PAD;
	let frontier = [];
	for (let y = 0; y < course.height; y++) for (let x = 0; x < course.width; x++) {
		const t = course.tiles[y * course.width + x];
		if (t.ch === ".") continue;
		dist[idx(x, y)] = 0;
		level[idx(x, y)] = t.level;
		frontier.push(x, y);
	}
	for (let d = 1; d <= PAD && frontier.length; d++) {
		const next = [];
		for (let i = 0; i < frontier.length; i += 2) {
			const fx = frontier[i];
			const fy = frontier[i + 1];
			for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
				const nx = fx + dx;
				const ny = fy + dy;
				if (!inside(nx, ny) || dist[idx(nx, ny)] >= 0) continue;
				dist[idx(nx, ny)] = d;
				level[idx(nx, ny)] = level[idx(fx, fy)];
				next.push(nx, ny);
			}
		}
		frontier = next;
	}
	return {
		w,
		h,
		dist,
		level,
		idx,
		inside
	};
}
/** A route point list turned into a place a fraction of the way along it. */
function pointAlong(course, at) {
	if (at === "start") return [course.start.x, course.start.y];
	const route = course.def.route;
	if (at === "finish" || route.length < 2) {
		const last = route[route.length - 1];
		return last ? [last[0], last[1]] : [course.start.x, course.start.y];
	}
	let total = 0;
	for (let i = 1; i < route.length; i++) total += Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]);
	let want = total * at;
	for (let i = 1; i < route.length; i++) {
		const seg = Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]);
		if (want <= seg || i === route.length - 1) {
			const f = seg > 0 ? Math.min(1, want / seg) : 0;
			return [route[i - 1][0] + (route[i][0] - route[i - 1][0]) * f, route[i - 1][1] + (route[i][1] - route[i - 1][1]) * f];
		}
		want -= seg;
	}
	return [route[0][0], route[0][1]];
}
function planScenery(course) {
	const id = course.def.id;
	const kit = KITS[id];
	if (!kit) return {
		islands: [],
		props: []
	};
	const { idx, inside, dist, level } = buildField(course);
	const blocked = /* @__PURE__ */ new Set();
	const islands = [];
	const landmarkAt = [];
	const tileOk = (x, y) => inside(x, y) && dist[idx(x, y)] >= 2 && dist[idx(x, y)] <= MAX_NEAR && !blocked.has(idx(x, y));
	const rectOk = (x, y, w, h) => {
		for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!tileOk(x + i, y + j)) return false;
		return true;
	};
	const addIsland = (x, y, w, h) => {
		const cx = Math.min(Math.max(Math.floor(x + w / 2), -7), course.width + PAD - 1);
		const cy = Math.min(Math.max(Math.floor(y + h / 2), -7), course.height + PAD - 1);
		const lv = level[idx(cx, cy)];
		const island = {
			x,
			y,
			w,
			h,
			top: Math.max(-1.5, lv * LEVEL - .6)
		};
		islands.push(island);
		for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) if (inside(x + i, y + j)) blocked.add(idx(x + i, y + j));
		return island;
	};
	kit.landmarks.forEach((spec, n) => {
		const [tx, ty] = pointAlong(course, spec.at);
		const rng = makeRng(`${id}:landmark:${n}`);
		const shapes = [[spec.minW, spec.minH], [spec.minH, spec.minW]];
		let best = null;
		for (let y = -7; y < course.height + PAD; y++) for (let x = -7; x < course.width + PAD; x++) for (const [w, h] of shapes) {
			if (!rectOk(x, y, w, h)) continue;
			const d = Math.hypot(x + w / 2 - tx, y + h / 2 - ty) + rng() * .3;
			if (!best || d < best.d) best = {
				x,
				y,
				w,
				h,
				d
			};
		}
		if (best) landmarkAt.push({
			island: addIsland(best.x, best.y, best.w, best.h),
			lm: spec
		});
	});
	let edge = 0;
	for (let y = 0; y < course.height; y++) for (let x = 0; x < course.width; x++) {
		if (course.tiles[y * course.width + x].ch === ".") continue;
		let touchesVoid = false;
		for (const [dx, dy] of [
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1]
		]) {
			const nx = x + dx;
			const ny = y + dy;
			if (nx < 0 || ny < 0 || nx >= course.width || ny >= course.height || course.tiles[ny * course.width + nx].ch === ".") touchesVoid = true;
		}
		if (touchesVoid) edge++;
	}
	const target = Math.max(14, Math.round(edge / 5));
	const pool = [];
	for (let y = -7; y < course.height + PAD; y++) for (let x = -7; x < course.width + PAD; x++) if (dist[idx(x, y)] >= 2 && dist[idx(x, y)] <= MAX_NEAR) pool.push(x, y);
	const fillRng = makeRng(`${id}:islands`);
	let misses = 0;
	while (islands.length < target && pool.length && misses < 160) {
		let best = null;
		for (let s = 0; s < 14; s++) {
			const p = Math.floor(fillRng() * (pool.length / 2)) * 2;
			const px = pool[p];
			const py = pool[p + 1];
			if (blocked.has(idx(px, py))) continue;
			const first = Math.floor(fillRng() * fillRng() * 5);
			for (let si = first; si < SIZES.length; si++) {
				const [w, h] = SIZES[si];
				if (!rectOk(px, py, w, h)) continue;
				let near = 99;
				for (const o of islands) near = Math.min(near, Math.hypot(o.x + o.w / 2 - (px + w / 2), o.y + o.h / 2 - (py + h / 2)));
				const score = near - dist[idx(px, py)] * .4;
				if (near >= 2.5 && (!best || score > best.score)) best = {
					x: px,
					y: py,
					w,
					h,
					score
				};
				break;
			}
		}
		if (best) {
			addIsland(best.x, best.y, best.w, best.h);
			misses = 0;
		} else misses++;
	}
	const props = [];
	let lo = Infinity;
	let hi = -Infinity;
	for (const t of course.tiles) {
		if (t.ch === ".") continue;
		lo = Math.min(lo, t.level);
		hi = Math.max(hi, t.level);
	}
	const norm = (lv) => hi > lo ? (lv - lo) / (hi - lo) : .5;
	const landmarkOf = new Map(landmarkAt.map((l) => [l.island, l.lm]));
	islands.forEach((island, n) => {
		const rng = makeRng(`${id}:props:${n}`);
		const placed = [];
		const put = (kind, x, y, scale, foot, priority) => {
			placed.push({
				x,
				y,
				r: foot * scale
			});
			props.push({
				kind,
				x,
				y,
				z: island.top,
				rot: rng() * Math.PI * 2,
				scale,
				priority,
				variant: Math.floor(rng() * 4)
			});
		};
		const spot = (r) => {
			for (let tries = 0; tries < 10; tries++) {
				const m = Math.min(.22, island.w / 2, island.h / 2);
				const x = between(rng, island.x + m, island.x + island.w - m);
				const y = between(rng, island.y + m, island.y + island.h - m);
				if (placed.every((p) => Math.hypot(p.x - x, p.y - y) >= (p.r + r) * .7)) return [x, y];
			}
			return null;
		};
		const mark = landmarkOf.get(island);
		if (mark) for (let c = 0; c < mark.count; c++) {
			const scale = between(rng, mark.scale[0], mark.scale[1]);
			if (mark.count === 1) put(mark.kind, island.x + island.w / 2, island.y + island.h / 2, scale, mark.foot, 0);
			else {
				const at = spot(mark.foot * scale * .45);
				if (at) put(mark.kind, at[0], at[1], scale, mark.foot * .45, .05 + c * .1);
			}
		}
		const cx = Math.min(Math.max(Math.floor(island.x + island.w / 2), -7), course.width + PAD - 1);
		const cy = Math.min(Math.max(Math.floor(island.y + island.h / 2), -7), course.height + PAD - 1);
		const t = norm(level[idx(cx, cy)]);
		const usable = kit.kit.filter((e) => !e.t || t >= e.t[0] && t <= e.t[1]);
		const total = usable.reduce((a, e) => a + e.weight, 0);
		const tiles = island.w * island.h;
		for (let i = 0; i < tiles; i++) {
			const want = 1 + Math.floor(rng() * 2.6) - (mark ? 1 : 0);
			for (let c = 0; c < want && total > 0; c++) {
				let pick = rng() * total;
				let entry = usable[0];
				for (const e of usable) {
					pick -= e.weight;
					if (pick <= 0) {
						entry = e;
						break;
					}
				}
				const scale = between(rng, entry.scale[0], entry.scale[1]);
				const at = spot(entry.foot * scale);
				if (at) put(entry.kind, at[0], at[1], scale, entry.foot, .1 + rng() * .85);
			}
		}
	});
	if (props.length > MIN_PROPS_CAP) {
		props.sort((a, b) => a.priority - b.priority);
		props.length = MIN_PROPS_CAP;
	}
	const gullRng = makeRng(`${id}:gulls`);
	const air = [];
	for (let y = -7; y < course.height + PAD; y++) for (let x = -7; x < course.width + PAD; x++) if (dist[idx(x, y)] >= 1 && dist[idx(x, y)] <= 5) air.push(x, y);
	for (let g = 0; g < kit.gulls && air.length; g++) {
		const p = Math.floor(gullRng() * (air.length / 2)) * 2;
		const x = air[p] + gullRng();
		const y = air[p + 1] + gullRng();
		const lv = level[idx(air[p], air[p + 1])];
		props.push({
			kind: "gull",
			x,
			y,
			z: lv * LEVEL + between(gullRng, 1.5, 2.5),
			rot: gullRng() * Math.PI * 2,
			scale: between(gullRng, .9, 1.2),
			priority: .2 + gullRng() * .5,
			variant: 0
		});
	}
	return {
		islands,
		props
	};
}
//#endregion
//#region src/games/marble/sceneryView.ts
/** Simple quality shows only the most important props. */
var SIMPLE_PRIORITY = .45;
/** Props are drawn a little bigger than their placement size, so they read at game zoom. */
var PROP_SIZE = 1.25;
/** The colour of the land on top of the islands, for each place's track pattern. */
var LAND = {
	sand: 15390374,
	tarmac: 13151852,
	sinter: 15524294,
	snow: 15857146,
	concrete: 12830408,
	scoria: 10247237,
	grass: 9420636,
	none: 14272928
};
/** Props that steam gently. */
var STEAMY = {
	"hot-pool": .5,
	"steam-vent": 1,
	"mud-pot": .35
};
/** A soft round puff for the steam. */
function puffTexture() {
	const c = document.createElement("canvas");
	c.width = c.height = 64;
	const g = c.getContext("2d");
	if (g) {
		const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
		grad.addColorStop(0, "rgba(255,255,255,0.9)");
		grad.addColorStop(.5, "rgba(255,255,255,0.4)");
		grad.addColorStop(1, "rgba(255,255,255,0)");
		g.fillStyle = grad;
		g.fillRect(0, 0, 64, 64);
	}
	const tex = new CanvasTexture(c);
	tex.colorSpace = SRGBColorSpace;
	return tex;
}
/**
* The scenery around a course (diorama look only): little islands of land beside the track with props on them.
* Every kind of prop is one instanced mesh, so the whole lot costs a couple of dozen draw calls.
*/
function createScenery(scene, course, look, sideColour, quality, reducedMotion) {
	const plan = planScenery(course);
	const root = new Group();
	root.name = "scenery";
	scene.add(root);
	const disposables = [];
	let islandMesh = null;
	if (plan.islands.length) {
		const top = LAND[look.topPattern];
		const parts = plan.islands.map((i) => islandGeometry(i, top, sideColour));
		const merged = mergeGeometries(parts);
		parts.forEach((p) => p.dispose());
		if (merged) {
			const mat = new MeshLambertMaterial({
				vertexColors: true,
				flatShading: true
			});
			islandMesh = new Mesh(merged, mat);
			islandMesh.castShadow = false;
			islandMesh.receiveShadow = true;
			root.add(islandMesh);
			disposables.push(merged, mat);
		}
	}
	const byKey = /* @__PURE__ */ new Map();
	for (const p of plan.props) {
		const key = `${p.kind}:${p.kind === "container" || p.kind === "flowers" ? p.variant : 0}`;
		const list = byKey.get(key) ?? [];
		list.push(p);
		byKey.set(key, list);
	}
	const material = new MeshLambertMaterial({
		vertexColors: true,
		flatShading: true
	});
	disposables.push(material);
	const groups = [];
	const m4 = new Matrix4();
	const q = new Quaternion();
	const up = new Vector3(0, 1, 0);
	const pos = new Vector3();
	const scl = new Vector3();
	const tilt = new Quaternion();
	const side = new Vector3(1, 0, 0);
	function place(g, k, p, t) {
		let y = p.z;
		tilt.identity();
		if (g.anim && !reducedMotion) {
			const phase = (p.x * 1.7 + p.y * 2.3) % (Math.PI * 2);
			if (g.anim === "bob") y += Math.sin(t * 1.6 + phase) * .04;
			else if (g.anim === "sway") tilt.setFromAxisAngle(side, Math.sin(t * 1.3 + phase) * .06);
			else if (g.anim === "flap") {
				const a = t * .35 + phase;
				pos.set(p.x + Math.cos(a) * 1.2, y + Math.sin(t * 2 + phase) * .12, p.y + Math.sin(a) * 1.2);
				q.setFromAxisAngle(up, -a);
				m4.compose(pos, q, scl.setScalar(p.scale * PROP_SIZE));
				g.mesh.setMatrixAt(k, m4);
				return;
			}
		}
		pos.set(p.x, y, p.y);
		q.setFromAxisAngle(up, p.rot).multiply(tilt);
		m4.compose(pos, q, scl.setScalar(p.scale * PROP_SIZE));
		g.mesh.setMatrixAt(k, m4);
	}
	for (const [key, props] of byKey) {
		const [kind, variant] = key.split(":");
		props.sort((a, b) => a.priority - b.priority);
		const geo = propGeometry(kind, Number(variant));
		disposables.push(geo);
		const mesh = new InstancedMesh(geo, material, props.length);
		mesh.name = `prop-${kind}`;
		mesh.castShadow = !(kind === "hot-pool" || kind === "emerald-lake" || kind === "mud-pot" || kind === "flowers" || kind === "steam-vent");
		mesh.receiveShadow = true;
		const g = {
			mesh,
			props,
			simpleCount: props.filter((p) => p.priority < SIMPLE_PRIORITY).length,
			anim: PROP_ANIM[kind]
		};
		props.forEach((p, k) => place(g, k, p, 0));
		mesh.instanceMatrix.needsUpdate = true;
		mesh.computeBoundingSphere();
		if (g.anim === "flap") mesh.frustumCulled = false;
		root.add(mesh);
		groups.push(g);
	}
	const steamSources = plan.props.filter((p) => STEAMY[p.kind]);
	const puffs = [];
	let puffTex = null;
	if (steamSources.length) {
		puffTex = puffTexture();
		disposables.push(puffTex);
		const perSource = reducedMotion ? 1 : 3;
		for (const src of steamSources.slice(0, 30)) for (let k = 0; k < perSource; k++) {
			const mat = new SpriteMaterial({
				map: puffTex,
				transparent: true,
				depthWrite: false,
				opacity: 0
			});
			disposables.push(mat);
			const sprite = new Sprite(mat);
			root.add(sprite);
			puffs.push({
				sprite,
				src,
				offset: k / perSource,
				strength: STEAMY[src.kind] ?? .5
			});
		}
	}
	let steamOn = true;
	function setQuality(ql) {
		const simple = ql === "simple";
		for (const g of groups) g.mesh.count = simple ? g.simpleCount : g.props.length;
		steamOn = !simple;
		for (const p of puffs) p.sprite.visible = steamOn;
	}
	setQuality(quality);
	return {
		setQuality,
		update(clock) {
			for (const g of groups) {
				if (!g.anim || reducedMotion) continue;
				for (let k = 0; k < g.mesh.count; k++) place(g, k, g.props[k], clock);
				g.mesh.instanceMatrix.needsUpdate = true;
			}
			if (!steamOn) return;
			const speed = reducedMotion ? .08 : .22;
			for (const p of puffs) {
				const life = (clock * speed + p.offset + (p.src.x * .37 + p.src.y * .61) % 1) % 1;
				const s = (.45 + life * .9) * p.src.scale;
				p.sprite.position.set(p.src.x + Math.sin(life * 3 + p.src.x) * .15, p.src.z + .15 + life * 1.3, p.src.y);
				p.sprite.scale.set(s, s, 1);
				p.sprite.material.opacity = Math.sin(life * Math.PI) * .55 * p.strength;
			}
		},
		dispose() {
			scene.remove(root);
			for (const g of groups) g.mesh.dispose();
			for (const d of disposables) d.dispose();
		}
	};
}
//#endregion
//#region src/games/marble/trackTextures.ts
/** Small textures drawn once on a canvas, for the "toy diorama" look. Nothing to download. */
/** A tiny repeatable random number maker, so the textures look the same every time. */
function random(seed) {
	let a = seed;
	return () => {
		a = a + 1831565813 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function canvasOf(w, h) {
	const canvas = document.createElement("canvas");
	canvas.width = w;
	canvas.height = h;
	return [canvas, canvas.getContext("2d")];
}
function finish(canvas, repeat, anisotropy) {
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	if (repeat) texture.wrapS = texture.wrapT = RepeatWrapping;
	texture.anisotropy = anisotropy;
	return texture;
}
/** Sand: soft ripples and a few speckles. Repeats without a seam, covering SAND_TILES × SAND_TILES tiles. */
function sandTexture(anisotropy = 4) {
	const S = 512;
	const [canvas, g] = canvasOf(S, S);
	if (g) {
		const rnd = random(7);
		g.fillStyle = "#efd493";
		g.fillRect(0, 0, S, S);
		for (let i = 0; i < 14; i++) {
			const x = rnd() * S;
			const y = rnd() * S;
			const r = 50 + rnd() * 70;
			const light = i % 2 === 0;
			for (const dx of [
				-512,
				0,
				S
			]) for (const dy of [
				-512,
				0,
				S
			]) {
				const grad = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
				grad.addColorStop(0, light ? "rgba(255,244,205,0.30)" : "rgba(200,155,80,0.18)");
				grad.addColorStop(1, "rgba(255,255,255,0)");
				g.fillStyle = grad;
				g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
			}
		}
		g.lineCap = "round";
		for (let i = 0; i < 9; i++) {
			const y0 = (i + .5) * (S / 9) + (rnd() - .5) * 14;
			const waves = 2 + Math.floor(rnd() * 2);
			const amp = 5 + rnd() * 6;
			const phase = rnd() * Math.PI * 2;
			for (const [offset, style, width] of [[
				0,
				"rgba(176,132,62,0.20)",
				4
			], [
				5,
				"rgba(255,246,214,0.38)",
				3
			]]) {
				g.strokeStyle = style;
				g.lineWidth = width;
				g.beginPath();
				for (let x = 0; x <= S; x += 8) {
					const y = y0 + offset + Math.sin(x / S * Math.PI * 2 * waves + phase) * amp;
					if (x === 0) g.moveTo(x, y);
					else g.lineTo(x, y);
				}
				g.stroke();
			}
		}
		for (let i = 0; i < 420; i++) {
			const x = rnd() * S;
			const y = rnd() * S;
			const r = .8 + rnd() * 1.8;
			g.fillStyle = rnd() < .5 ? "rgba(140,100,50,0.30)" : "rgba(255,255,240,0.45)";
			for (const dx of [
				-512,
				0,
				S
			]) {
				if (x + dx < -4 || x + dx > 516) continue;
				g.beginPath();
				g.arc(x + dx, y, r, 0, Math.PI * 2);
				g.fill();
			}
		}
	}
	return finish(canvas, true, anisotropy);
}
/** The height one plank texture covers, in world units. */
var PLANK_HEIGHT = .5;
/** Weathered pale driftwood boards, standing upright: soft gaps, a little colour change per board, fine grain. Repeats. */
function plankTexture(anisotropy = 4) {
	const W = 512;
	const H = 512;
	const BOARDS = 6;
	const [canvas, g] = canvasOf(W, H);
	if (g) {
		const rnd = random(33);
		const bw = W / BOARDS;
		const tones = [
			[
				205,
				192,
				170
			],
			[
				196,
				181,
				158
			],
			[
				212,
				199,
				178
			],
			[
				190,
				176,
				154
			],
			[
				201,
				187,
				163
			],
			[
				208,
				195,
				172
			]
		];
		for (let i = 0; i < BOARDS; i++) {
			const [r, gg, b] = tones[i];
			const x0 = i * bw;
			const base = g.createLinearGradient(0, 0, 0, H);
			base.addColorStop(0, `rgb(${r + 8},${gg + 7},${b + 6})`);
			base.addColorStop(1, `rgb(${r - 8},${gg - 8},${b - 8})`);
			g.fillStyle = base;
			g.fillRect(x0, 0, bw, H);
			for (let k = 0; k < 26; k++) {
				const x = x0 + 5 + rnd() * 75.33333333333333;
				g.strokeStyle = rnd() < .55 ? "rgba(110,92,66,0.14)" : "rgba(255,250,236,0.20)";
				g.lineWidth = .7 + rnd() * 1.6;
				g.beginPath();
				const wob = (rnd() - .5) * 5;
				g.moveTo(x, 0);
				g.bezierCurveTo(x + wob, H * .33, x - wob, H * .66, x + wob * .5, H);
				g.stroke();
			}
			if (i % 2 === 1) {
				const cx = x0 + bw * (.35 + rnd() * .3);
				const cy = H * (.2 + rnd() * .6);
				const grad = g.createRadialGradient(cx, cy, 1, cx, cy, 14);
				grad.addColorStop(0, "rgba(110,90,62,0.5)");
				grad.addColorStop(1, "rgba(110,90,62,0)");
				g.fillStyle = grad;
				g.fillRect(cx - 16, cy - 16, 32, 32);
			}
		}
		for (let i = 0; i <= BOARDS; i++) {
			const x = i % BOARDS * bw;
			for (const cx of i === BOARDS ? [W] : i === 0 ? [0, W] : [x]) {
				const grad = g.createLinearGradient(cx - 7, 0, cx + 7, 0);
				grad.addColorStop(0, "rgba(120,100,74,0)");
				grad.addColorStop(.5, "rgba(120,100,74,0.55)");
				grad.addColorStop(1, "rgba(120,100,74,0)");
				g.fillStyle = grad;
				g.fillRect(cx - 7, 0, 14, H);
			}
		}
		for (let i = 0; i < 500; i++) {
			g.fillStyle = rnd() < .5 ? "rgba(120,100,74,0.18)" : "rgba(255,255,245,0.25)";
			g.fillRect(rnd() * W, rnd() * H, 1.5, 1.5);
		}
	}
	return finish(canvas, true, anisotropy);
}
/** A weathered log: grain along its length (the V direction), a few rings and knots. Repeats. */
function logTexture(anisotropy = 4) {
	const S = 256;
	const [canvas, g] = canvasOf(S, S);
	if (g) {
		const rnd = random(77);
		const base = g.createLinearGradient(0, 0, S, 0);
		base.addColorStop(0, "#c9ba9e");
		base.addColorStop(.5, "#d6c9ad");
		base.addColorStop(1, "#c9ba9e");
		g.fillStyle = base;
		g.fillRect(0, 0, S, S);
		for (let k = 0; k < 40; k++) {
			const x = rnd() * S;
			g.strokeStyle = rnd() < .55 ? "rgba(110,92,66,0.16)" : "rgba(255,250,236,0.22)";
			g.lineWidth = 1 + rnd() * 2;
			g.beginPath();
			g.moveTo(x, 0);
			g.lineTo(x, S);
			g.stroke();
		}
		for (let i = 0; i < 2; i++) {
			const cx = rnd() * S;
			const cy = rnd() * S;
			const grad = g.createRadialGradient(cx, cy, 1, cx, cy, 16);
			grad.addColorStop(0, "rgba(105,86,60,0.5)");
			grad.addColorStop(1, "rgba(105,86,60,0)");
			g.fillStyle = grad;
			g.fillRect(cx - 18, cy - 18, 36, 36);
		}
	}
	return finish(canvas, true, anisotropy);
}
/** Run `draw` at `x,y` and at every shifted copy that pokes over an edge, so the picture wraps without a seam. */
function wrapDraw(size, x, y, r, draw) {
	const [W, H] = size;
	for (const dx of [
		-W,
		0,
		W
	]) {
		if (x + dx + r < 0 || x + dx - r > W) continue;
		for (const dy of [
			-H,
			0,
			H
		]) {
			if (y + dy + r < 0 || y + dy - r > H) continue;
			draw(x + dx, y + dy);
		}
	}
}
/** Soft round patches of colour, wrapping at the edges. `colours` are used in turn. */
function patches(g, size, rnd, count, minR, maxR, colours) {
	for (let i = 0; i < count; i++) {
		const x = rnd() * size[0];
		const y = rnd() * size[1];
		const r = minR + rnd() * (maxR - minR);
		const colour = colours[i % colours.length];
		const clear = colour.replace(/[\d.]+\)$/, "0)");
		wrapDraw(size, x, y, r, (px, py) => {
			const grad = g.createRadialGradient(px, py, 0, px, py, r);
			grad.addColorStop(0, colour);
			grad.addColorStop(1, clear);
			g.fillStyle = grad;
			g.fillRect(px - r, py - r, r * 2, r * 2);
		});
	}
}
/** Tiny dots, wrapping at the edges. */
function dots(g, size, rnd, count, minR, maxR, colours) {
	for (let i = 0; i < count; i++) {
		const x = rnd() * size[0];
		const y = rnd() * size[1];
		const r = minR + rnd() * (maxR - minR);
		g.fillStyle = colours[Math.floor(rnd() * colours.length)];
		wrapDraw(size, x, y, r, (px, py) => {
			g.beginPath();
			g.arc(px, py, r, 0, Math.PI * 2);
			g.fill();
		});
	}
}
function drawTarmac(g, S) {
	const size = [S, S];
	const rnd = random(101);
	g.fillStyle = "#8c867f";
	g.fillRect(0, 0, S, S);
	patches(g, size, rnd, 16, 50, 110, ["rgba(120,114,106,0.22)", "rgba(170,163,152,0.2)"]);
	patches(g, size, rnd, 2, 90, 130, ["rgba(176,168,156,0.26)"]);
	dots(g, size, rnd, 2600, .8, 2, [
		"rgba(222,214,200,0.42)",
		"rgba(84,78,72,0.36)",
		"rgba(176,154,130,0.32)",
		"rgba(120,112,104,0.30)"
	]);
	dots(g, size, rnd, 90, 2, 3.4, ["rgba(214,206,192,0.36)", "rgba(96,90,84,0.30)"]);
}
function drawSinter(g, S) {
	const size = [S, S];
	const rnd = random(202);
	g.fillStyle = "#e8d6a8";
	g.fillRect(0, 0, S, S);
	patches(g, size, rnd, 16, 50, 110, ["rgba(250,238,200,0.34)", "rgba(214,176,110,0.2)"]);
	for (let i = 0; i < 7; i++) {
		const x = rnd() * S;
		const y = rnd() * S;
		const rx = 36 + rnd() * 50;
		const ry = rx * (.5 + rnd() * .4);
		const rot = rnd() * Math.PI;
		wrapDraw([S, S], x, y, rx, (px, py) => {
			g.save();
			g.translate(px, py);
			g.rotate(rot);
			g.scale(1, ry / rx);
			const grad = g.createRadialGradient(0, 0, 0, 0, 0, rx);
			grad.addColorStop(0, "rgba(232,148,70,0.34)");
			grad.addColorStop(.7, "rgba(226,160,84,0.18)");
			grad.addColorStop(1, "rgba(226,160,84,0)");
			g.fillStyle = grad;
			g.beginPath();
			g.arc(0, 0, rx, 0, Math.PI * 2);
			g.fill();
			g.strokeStyle = "rgba(255,246,214,0.45)";
			g.lineWidth = 3;
			g.beginPath();
			g.arc(0, 0, rx * .62, 0, Math.PI * 2);
			g.stroke();
			g.restore();
		});
	}
	g.lineJoin = "round";
	for (let i = 0; i < 16; i++) {
		let x = rnd() * S;
		let y = rnd() * S;
		let a = rnd() * Math.PI * 2;
		const pts = [[x, y]];
		for (let k = 0; k < 6; k++) {
			a += (rnd() - .5) * 1.2;
			x += Math.cos(a) * (14 + rnd() * 16);
			y += Math.sin(a) * (14 + rnd() * 16);
			pts.push([x, y]);
		}
		for (const dx of [
			-S,
			0,
			S
		]) for (const dy of [
			-S,
			0,
			S
		]) for (const [w, style] of [[4, "rgba(255,248,222,0.30)"], [1.6, "rgba(150,108,56,0.40)"]]) {
			g.strokeStyle = style;
			g.lineWidth = w;
			g.beginPath();
			pts.forEach(([px, py], j) => j ? g.lineTo(px + dx, py + dy) : g.moveTo(px + dx, py + dy));
			g.stroke();
		}
	}
	dots(g, size, rnd, 500, .7, 1.6, ["rgba(255,250,230,0.5)", "rgba(176,128,70,0.28)"]);
}
function drawSnow(g, S) {
	const size = [S, S];
	const rnd = random(303);
	g.fillStyle = "#f1f6fb";
	g.fillRect(0, 0, S, S);
	patches(g, size, rnd, 18, 50, 120, [
		"rgba(150,184,226,0.26)",
		"rgba(255,255,255,0.5)",
		"rgba(176,204,236,0.2)"
	]);
	dots(g, size, rnd, 260, .8, 1.7, ["rgba(255,255,255,0.9)", "rgba(170,198,232,0.35)"]);
	g.lineCap = "round";
	for (let i = 0; i < 26; i++) {
		const x = rnd() * S;
		const y = rnd() * S;
		const r = 2.5 + rnd() * 2;
		wrapDraw(size, x, y, r, (px, py) => {
			g.strokeStyle = "rgba(255,255,255,0.95)";
			g.lineWidth = 1.2;
			g.beginPath();
			g.moveTo(px - r, py);
			g.lineTo(px + r, py);
			g.moveTo(px, py - r);
			g.lineTo(px, py + r);
			g.stroke();
		});
	}
}
function drawConcrete(g, S) {
	const size = [S, S];
	const rnd = random(404);
	const tile = S / 4;
	g.fillStyle = "#c4c4be";
	g.fillRect(0, 0, S, S);
	for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
		g.fillStyle = rnd() < .5 ? "rgba(255,255,250,0.10)" : "rgba(110,110,104,0.08)";
		g.fillRect(i * tile, j * tile, tile, tile);
	}
	patches(g, size, rnd, 14, 40, 100, ["rgba(120,118,110,0.14)", "rgba(236,236,230,0.22)"]);
	patches(g, size, rnd, 5, 16, 40, ["rgba(96,94,86,0.18)"]);
	patches(g, size, rnd, 2, 14, 26, ["rgba(176,128,92,0.16)"]);
	dots(g, size, rnd, 700, .7, 1.5, ["rgba(120,118,110,0.24)", "rgba(244,244,238,0.4)"]);
	for (let i = 0; i < 4; i++) {
		const c = i * tile;
		for (const horizontal of [false, true]) for (const [off, w, style] of [[
			0,
			3.2,
			"rgba(98,96,90,0.42)"
		], [
			3,
			2,
			"rgba(250,250,244,0.38)"
		]]) {
			g.strokeStyle = style;
			g.lineWidth = w;
			g.beginPath();
			for (const wrapped of [0, S]) {
				const p = c + off + wrapped;
				if (horizontal) {
					g.moveTo(0, p);
					g.lineTo(S, p);
				} else {
					g.moveTo(p, 0);
					g.lineTo(p, S);
				}
			}
			g.stroke();
		}
	}
}
function drawScoria(g, S) {
	const size = [S, S];
	const rnd = random(505);
	g.fillStyle = "#7e5242";
	g.fillRect(0, 0, S, S);
	patches(g, size, rnd, 16, 50, 110, ["rgba(176,98,70,0.24)", "rgba(72,52,48,0.24)"]);
	const tones = [
		"#4f3d3a",
		"#5b433c",
		"#a05a44",
		"#b86a4c",
		"#6f4a3c",
		"#8c5440",
		"#3f3231"
	];
	for (let i = 0; i < 520; i++) {
		const x = rnd() * S;
		const y = rnd() * S;
		const rx = 2.2 + rnd() * 4.2;
		const ry = rx * (.65 + rnd() * .35);
		const rot = rnd() * Math.PI;
		const tone = tones[Math.floor(rnd() * tones.length)];
		wrapDraw(size, x, y, rx + 2, (px, py) => {
			g.fillStyle = "rgba(46,32,30,0.30)";
			g.beginPath();
			g.ellipse(px + .8, py + 1.2, rx, ry, rot, 0, Math.PI * 2);
			g.fill();
			g.fillStyle = tone;
			g.beginPath();
			g.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
			g.fill();
			g.fillStyle = "rgba(255,214,190,0.22)";
			g.beginPath();
			g.ellipse(px - rx * .25, py - ry * .3, rx * .5, ry * .4, rot, 0, Math.PI * 2);
			g.fill();
		});
	}
}
function drawGrass(g, S) {
	const size = [S, S];
	const rnd = random(606);
	g.fillStyle = "#8cc267";
	g.fillRect(0, 0, S, S);
	patches(g, size, rnd, 20, 50, 110, ["rgba(184,222,126,0.34)", "rgba(86,148,74,0.24)"]);
	g.lineCap = "round";
	for (let i = 0; i < 620; i++) {
		const x = rnd() * S;
		const y = rnd() * S;
		const len = 5 + rnd() * 7;
		const lean = (rnd() - .5) * 5;
		const style = rnd() < .5 ? "rgba(206,240,150,0.5)" : rnd() < .5 ? "rgba(70,128,64,0.34)" : "rgba(120,184,92,0.4)";
		wrapDraw(size, x, y, len + 3, (px, py) => {
			g.strokeStyle = style;
			g.lineWidth = 1.1 + rnd() * .7;
			g.beginPath();
			g.moveTo(px, py);
			g.quadraticCurveTo(px + lean * .3, py - len * .5, px + lean, py - len);
			g.stroke();
		});
	}
	dots(g, size, rnd, 16, 1.7, 2.6, [
		"rgba(255,255,248,0.92)",
		"rgba(255,224,96,0.92)",
		"rgba(250,176,200,0.9)"
	]);
}
var TOP_DRAWERS = {
	tarmac: drawTarmac,
	sinter: drawSinter,
	snow: drawSnow,
	concrete: drawConcrete,
	scoria: drawScoria,
	grass: drawGrass
};
/** The top surface for a place. Each covers TOP_TILES × TOP_TILES tiles and repeats without a seam. Sand is the Boulder Beach one. */
function topTexture(pattern, anisotropy = 4) {
	if (pattern === "sand") return sandTexture(anisotropy);
	const S = 512;
	const [canvas, g] = canvasOf(S, S);
	if (g) TOP_DRAWERS[pattern](g, S);
	return finish(canvas, true, anisotropy);
}
function drawBoardwalk(g, W, H) {
	const rnd = random(701);
	const ROWS = 5;
	const bh = H / ROWS;
	const tones = [
		[
			150,
			112,
			76
		],
		[
			140,
			104,
			70
		],
		[
			156,
			119,
			82
		],
		[
			136,
			100,
			67
		],
		[
			146,
			109,
			74
		]
	];
	for (let i = 0; i < ROWS; i++) {
		const [r, gg, b] = tones[i];
		const y0 = i * bh;
		const base = g.createLinearGradient(0, y0, 0, y0 + bh);
		base.addColorStop(0, `rgb(${r + 10},${gg + 9},${b + 7})`);
		base.addColorStop(1, `rgb(${r - 9},${gg - 8},${b - 6})`);
		g.fillStyle = base;
		g.fillRect(0, y0, W, bh);
		for (let k = 0; k < 9; k++) {
			const y = y0 + 6 + rnd() * (bh - 12);
			g.strokeStyle = rnd() < .55 ? "rgba(80,56,36,0.20)" : "rgba(236,208,170,0.22)";
			g.lineWidth = .7 + rnd() * 1.4;
			g.beginPath();
			g.moveTo(0, y);
			g.bezierCurveTo(W * .3, y + (rnd() - .5) * 3, W * .65, y + (rnd() - .5) * 3, W, y);
			g.stroke();
		}
		if (i % 2 === 0) {
			const cx = W * (.2 + rnd() * .6);
			const cy = y0 + bh * .5;
			const grad = g.createRadialGradient(cx, cy, 1, cx, cy, 13);
			grad.addColorStop(0, "rgba(76,52,34,0.5)");
			grad.addColorStop(1, "rgba(76,52,34,0)");
			g.fillStyle = grad;
			g.fillRect(cx - 14, cy - 14, 28, 28);
		}
	}
	for (let i = 0; i <= ROWS; i++) {
		const y = i * bh;
		const grad = g.createLinearGradient(0, y - 6, 0, y + 6);
		grad.addColorStop(0, "rgba(70,48,32,0)");
		grad.addColorStop(.5, "rgba(70,48,32,0.6)");
		grad.addColorStop(1, "rgba(70,48,32,0)");
		g.fillStyle = grad;
		g.fillRect(0, y - 6, W, 12);
	}
	for (let i = 0; i < 400; i++) {
		g.fillStyle = rnd() < .5 ? "rgba(70,48,32,0.18)" : "rgba(255,240,216,0.2)";
		g.fillRect(rnd() * W, rnd() * H, 1.5, 1.5);
	}
}
function drawConcreteWall(g, W, H) {
	const rnd = random(702);
	const base = g.createLinearGradient(0, 0, 0, H);
	base.addColorStop(0, "#d2d2cc");
	base.addColorStop(.12, "#c0c0ba");
	base.addColorStop(1, "#a4a49e");
	g.fillStyle = base;
	g.fillRect(0, 0, W, H);
	const size = [W, H];
	patches(g, size, rnd, 12, 40, 100, ["rgba(120,118,110,0.14)", "rgba(240,240,234,0.18)"]);
	patches(g, size, rnd, 4, 14, 34, ["rgba(92,90,82,0.18)"]);
	dots(g, size, rnd, 500, .7, 1.4, ["rgba(110,108,100,0.22)", "rgba(244,244,238,0.36)"]);
	const top = g.createLinearGradient(0, 0, 0, 40);
	top.addColorStop(0, "rgba(255,255,250,0.75)");
	top.addColorStop(.45, "rgba(255,255,250,0.28)");
	top.addColorStop(1, "rgba(255,255,250,0)");
	g.fillStyle = top;
	g.fillRect(0, 0, W, 40);
	for (const x of [0, W]) {
		const grad = g.createLinearGradient(x - 6, 0, x + 6, 0);
		grad.addColorStop(0, "rgba(90,88,82,0)");
		grad.addColorStop(.5, "rgba(90,88,82,0.4)");
		grad.addColorStop(1, "rgba(90,88,82,0)");
		g.fillStyle = grad;
		g.fillRect(x - 6, 0, 12, H);
	}
}
function drawRock(g, W, H) {
	const rnd = random(703);
	g.fillStyle = "#4a3c36";
	g.fillRect(0, 0, W, H);
	const ROWS = 3;
	const rh = H / ROWS;
	const tones = [
		"#86736a",
		"#7a665d",
		"#93806f",
		"#806c62",
		"#9a8574",
		"#735f57"
	];
	for (let r = 0; r < ROWS; r++) {
		const count = 3 + r % 2;
		const widths = Array.from({ length: count }, () => .7 + rnd() * .6);
		const total = widths.reduce((a, b) => a + b, 0);
		let x = r % 2 * W / (count * 2);
		for (let k = 0; k < count; k++) {
			const w = widths[k] / total * W;
			const y = r * rh;
			const tone = tones[Math.floor(rnd() * tones.length)];
			for (const dx of [
				-W,
				0,
				W
			]) {
				const bx = x + dx + 4;
				const by = y + 4;
				const bw = w - 8;
				const bh = rh - 8;
				if (bx > W || bx + bw < 0) continue;
				const rad = 18;
				g.beginPath();
				g.roundRect(bx, by, bw, bh, rad);
				const grad = g.createLinearGradient(bx, by, bx + bw * .4, by + bh);
				grad.addColorStop(0, "#a8968a");
				grad.addColorStop(.35, tone);
				grad.addColorStop(1, "#5a4a43");
				g.fillStyle = grad;
				g.fill();
				g.save();
				g.clip();
				for (let f = 0; f < 4; f++) {
					const fx = bx + rnd() * bw;
					const fy = by + rnd() * bh;
					g.fillStyle = f % 2 ? "rgba(255,236,216,0.10)" : "rgba(30,22,20,0.16)";
					g.beginPath();
					g.moveTo(fx, fy);
					g.lineTo(fx + 30 + rnd() * 40, fy + (rnd() - .5) * 30);
					g.lineTo(fx + (rnd() - .5) * 50, fy + 24 + rnd() * 30);
					g.closePath();
					g.fill();
				}
				for (let p = 0; p < 10; p++) {
					g.fillStyle = "rgba(30,22,20,0.26)";
					g.beginPath();
					g.arc(bx + rnd() * bw, by + rnd() * bh, 1.2 + rnd() * 2, 0, Math.PI * 2);
					g.fill();
				}
				g.restore();
				g.strokeStyle = "rgba(255,232,210,0.22)";
				g.lineWidth = 2;
				g.beginPath();
				g.roundRect(bx + 1, by + 1, bw - 2, bh - 2, rad);
				g.stroke();
			}
			x += w;
		}
	}
}
function drawSnowbank(g, W, H) {
	const rnd = random(704);
	const base = g.createLinearGradient(0, 0, 0, H);
	base.addColorStop(0, "#ffffff");
	base.addColorStop(.35, "#f1f7fc");
	base.addColorStop(.75, "#d3e2f2");
	base.addColorStop(1, "#b4cbe6");
	g.fillStyle = base;
	g.fillRect(0, 0, W, H);
	const size = [W, H];
	patches(g, size, rnd, 16, 40, 100, ["rgba(160,192,230,0.22)", "rgba(255,255,255,0.5)"]);
	dots(g, size, rnd, 220, .8, 1.6, ["rgba(255,255,255,0.9)", "rgba(150,184,224,0.32)"]);
}
function drawHazard(g, W, H) {
	const rnd = random(705);
	const PERIOD = 128;
	g.fillStyle = "#f0c030";
	g.fillRect(0, 0, W, H);
	g.fillStyle = "#35322e";
	for (let x = -H - PERIOD; x <= W + PERIOD; x += PERIOD) {
		g.beginPath();
		g.moveTo(x, H);
		g.lineTo(x + PERIOD / 2, H);
		g.lineTo(x + PERIOD / 2 + H, 0);
		g.lineTo(x + H, 0);
		g.closePath();
		g.fill();
	}
	patches(g, [W, H], rnd, 10, 30, 70, ["rgba(255,244,200,0.16)", "rgba(110,84,30,0.14)"]);
	g.lineCap = "round";
	for (let i = 0; i < 40; i++) {
		const x = rnd() * W;
		const y = rnd() * H;
		g.strokeStyle = rnd() < .6 ? "rgba(240,200,80,0.34)" : "rgba(70,64,56,0.3)";
		g.lineWidth = 1 + rnd() * 1.5;
		g.beginPath();
		g.moveTo(x, y);
		g.lineTo(x + 5 + rnd() * 10, y + (rnd() - .5) * 6);
		g.stroke();
	}
	const shade = g.createLinearGradient(0, 0, 0, H);
	shade.addColorStop(0, "rgba(255,250,220,0.22)");
	shade.addColorStop(.2, "rgba(255,250,220,0)");
	shade.addColorStop(.8, "rgba(60,44,20,0)");
	shade.addColorStop(1, "rgba(60,44,20,0.26)");
	g.fillStyle = shade;
	g.fillRect(0, 0, W, H);
}
var WALL_DRAWERS = {
	boardwalk: drawBoardwalk,
	concrete: drawConcreteWall,
	rock: drawRock,
	snowbank: drawSnowbank,
	hazard: drawHazard
};
/** The side of a wall. Mapped like plankTexture: PLANK_TILES across, PLANK_HEIGHT up. Repeats sideways without a seam. */
function wallTexture(base, anisotropy = 4) {
	if (base === "planks") return plankTexture(anisotropy);
	const S = 512;
	const [canvas, g] = canvasOf(S, S);
	if (g) WALL_DRAWERS[base](g, S, S);
	return finish(canvas, true, anisotropy);
}
/** The rail on top of a wall. 'log' is the driftwood log; 'pipe' is brushed galvanised steel (grain along V, round across U). */
function wallTopTexture(top, anisotropy = 4) {
	if (top === "log") return logTexture(anisotropy);
	const S = 256;
	const [canvas, g] = canvasOf(S, S);
	if (g) {
		const rnd = random(801);
		const base = g.createLinearGradient(0, 0, S, 0);
		base.addColorStop(0, "#a9b3bc");
		base.addColorStop(.28, "#eef3f6");
		base.addColorStop(.5, "#bcc6ce");
		base.addColorStop(.82, "#7f8a95");
		base.addColorStop(1, "#a9b3bc");
		g.fillStyle = base;
		g.fillRect(0, 0, S, S);
		for (let k = 0; k < 90; k++) {
			const x = rnd() * S;
			g.strokeStyle = rnd() < .5 ? "rgba(90,100,110,0.14)" : "rgba(255,255,255,0.22)";
			g.lineWidth = .6 + rnd() * 1.2;
			g.beginPath();
			g.moveTo(x, 0);
			g.lineTo(x, S);
			g.stroke();
		}
		patches(g, [S, S], rnd, 6, 14, 30, ["rgba(255,255,255,0.14)", "rgba(110,122,134,0.12)"]);
	}
	return finish(canvas, true, anisotropy);
}
/** A sky that fades from `top` to `bottom`. */
function skyTexture(top, bottom) {
	const [canvas, g] = canvasOf(8, 256);
	if (g) {
		const hex = (n) => `#${n.toString(16).padStart(6, "0")}`;
		const grad = g.createLinearGradient(0, 0, 0, 256);
		grad.addColorStop(0, hex(top));
		grad.addColorStop(1, hex(bottom));
		g.fillStyle = grad;
		g.fillRect(0, 0, 8, 256);
	}
	return finish(canvas, false, 1);
}
//#endregion
//#region src/games/marble/renderer.ts
/**
* Draws a Marble Rush run with three.js: low-poly blocks in flat colours, an isometric camera that follows the marble.
* Loaded only when someone opens the game (RunScreen imports this file lazily), so the rest of the site stays quick.
* Nothing here affects the physics: it only reads the run's state.
*/
/** How thick a block looks where nothing is beside it, in tiles. */
var THICK = 1.2;
/** Walls stand this far above the floor beside them. */
var WALL_HEIGHT = .7;
/** The diorama look: rails are lower, and bevelled this much at the top. */
var RAIL_HEIGHT = .5;
var BASE_HEIGHT = .26;
var CHUNKY_HEIGHT = .33;
var RAIL_BEVEL = .04;
var LOG_RADIUS = .16;
/** Steel pipe rails: a thin round rail on short posts, this high above the wall's base. */
var PIPE_RADIUS = .07;
var PIPE_LIFT = .2;
/** Colours for the slope chevrons and the drop-off strip on plain tops of the non-sand courses. */
var TOP_INK = {
	sand: {
		ink: 0,
		edge: 0
	},
	none: {
		ink: 0,
		edge: 0
	},
	tarmac: {
		ink: 5660006,
		edge: 13225684
	},
	sinter: {
		ink: 12159562,
		edge: 16773588
	},
	snow: {
		ink: 8363970,
		edge: 16777215
	},
	concrete: {
		ink: 6713723,
		edge: 15133422
	},
	scoria: {
		ink: 4858904,
		edge: 14262917
	},
	grass: {
		ink: 5210416,
		edge: 13625242
	}
};
/** A repeatable number from 0 to 1 for a tile (no Math.random, so the rocks look the same every time). */
function tileHash(x, y) {
	let h = Math.imul(x + 1013, 668265261) ^ Math.imul(y + 7919, 374761393);
	h = Math.imul(h ^ h >>> 15, 2246822507);
	h ^= h >>> 13;
	return (h >>> 0) / 4294967296;
}
/** How wide the light strip along a drop-off is, in tiles. */
var EDGE_STRIP = .1;
/** Which way a conveyor belt carries you (grid x, y). */
var CONVEYOR_DIR = {
	e: [1, 0],
	w: [-1, 0],
	n: [0, -1],
	o: [0, 1]
};
/** Boost strips (drawn like belts, with bright arrows). */
var BOOST_DIR = {
	R: [1, 0],
	L: [-1, 0],
	U: [0, -1],
	V: [0, 1]
};
/** Tiles drawn as moving parts (crumbling slabs, moving platforms, turning bridges), not in the fixed layout. */
var MOVING_TILES = "xldr";
function corners(t) {
	const hi = t.level * LEVEL;
	const lo = (t.level - 1) * LEVEL;
	switch (t.slope) {
		case "E": return [
			hi,
			lo,
			lo,
			hi
		];
		case "W": return [
			lo,
			hi,
			hi,
			lo
		];
		case "S": return [
			hi,
			hi,
			lo,
			lo
		];
		case "N": return [
			lo,
			lo,
			hi,
			hi
		];
		default: return [
			hi,
			hi,
			hi,
			hi
		];
	}
}
/** A colour part-way between two colours (hex numbers). */
function mix(a, b, t) {
	return new Color(a).lerp(new Color(b), t).getHex();
}
/** Triangles with a colour each; flat shading comes from computing normals on unshared vertices. */
var Soup = class {
	positions = [];
	colors = [];
	uvs = [];
	col = new Color();
	/** `shades` (one per point, 0–1) darken the colour at each corner; `uvOf` adds texture positions. */
	tri(a, b, c, color, shades, uvOf) {
		this.col.setHex(color);
		[
			a,
			b,
			c
		].forEach((p, i) => {
			const k = shades ? shades[i] : 1;
			this.positions.push(p[0], p[1], p[2]);
			this.colors.push(this.col.r * k, this.col.g * k, this.col.b * k);
			if (uvOf) this.uvs.push(...uvOf(p));
		});
	}
	/** A quad a-b-c-d, counter-clockwise seen from the side it faces. */
	quad(a, b, c, d, color, shades, uvOf) {
		this.tri(a, b, c, color, shades && [
			shades[0],
			shades[1],
			shades[2]
		], uvOf);
		this.tri(a, c, d, color, shades && [
			shades[0],
			shades[2],
			shades[3]
		], uvOf);
	}
	/** A quad lying on the ground (or a slope), whichever way round the points come: it always faces up. */
	upQuad(a, b, c, d, color) {
		if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0) this.quad(a, b, c, d, color);
		else this.quad(a, d, c, b, color);
	}
	mesh(material) {
		const g = new BufferGeometry();
		g.setAttribute("position", new Float32BufferAttribute(this.positions, 3));
		g.setAttribute("color", new Float32BufferAttribute(this.colors, 3));
		if (this.uvs.length) g.setAttribute("uv", new Float32BufferAttribute(this.uvs, 2));
		g.computeVertexNormals();
		return new Mesh(g, material ?? new MeshLambertMaterial({ vertexColors: true }));
	}
};
/** A sign's picture: big, high-contrast text on a rounded plate, drawn once. */
function signTexture(text, arrow) {
	const canvas = document.createElement("canvas");
	canvas.width = 256;
	canvas.height = 128;
	const g = canvas.getContext("2d");
	if (g) {
		g.fillStyle = arrow ? "#fde047" : "#ffffff";
		g.strokeStyle = "#1e293b";
		g.lineWidth = 8;
		g.beginPath();
		g.roundRect(6, 6, 244, 116, 22);
		g.fill();
		g.stroke();
		g.fillStyle = "#0f172a";
		g.textAlign = "center";
		g.textBaseline = "middle";
		g.font = `800 ${text.length <= 3 ? 84 : text.length <= 5 ? 66 : 46}px system-ui, sans-serif`;
		g.fillText(text, 128, 68, 230);
	}
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	return texture;
}
/** How long an answer takes to pop in, in seconds. */
var POP_IN = .35;
/** A pop with a little overshoot: 0 to 1, peaking just over 1. */
function popScale(t) {
	if (t >= 1) return 1;
	const c = 1.9;
	const u = t - 1;
	return 1 + 2.9 * u * u * u + c * u * u;
}
function createView(canvas, course, world, palette, reducedMotion, otherKinds = [], signs = [], gems = [], stopSigns = false, startQuality = "normal", hundred = false) {
	const renderer = new WebGLRenderer({
		canvas,
		antialias: true,
		alpha: false,
		powerPreference: "low-power"
	});
	renderer.setClearColor(palette.sky);
	const scene = new Scene();
	const look = lookFor(course.def.id);
	const dio = look.diorama;
	let quality = startQuality;
	/** Marbles that change their material with the quality level. */
	const qualityAware = [];
	const skyUniforms = makeSkyUniforms({
		skyTop: look.skyTop,
		skyBottom: look.skyBottom,
		sunColour: dio ? look.sunColour : 16774368,
		ground: look.ground
	});
	const follow = new Vector3(course.start.x, 0, course.start.y);
	const hemi = new HemisphereLight(dio ? 16774888 : 16777215, dio ? 10258536 : 9075302, dio ? 1.25 : 1.55);
	scene.add(hemi);
	const sun = new DirectionalLight(dio ? look.sunColour : 16774368, dio ? 1.6 : 1.1);
	sun.position.set(-6, 10, 4);
	scene.add(sun);
	const SUN_OFFSET = new Vector3(-8, 13, 5).multiplyScalar(1.4);
	const SHADOW_REACH = 13;
	if (dio) {
		sun.position.copy(SUN_OFFSET);
		sun.target.position.set(0, 0, 0);
		scene.add(sun.target);
		renderer.shadowMap.type = 2;
		const cam = sun.shadow.camera;
		cam.left = -13;
		cam.right = SHADOW_REACH;
		cam.top = SHADOW_REACH;
		cam.bottom = -13;
		cam.near = 1;
		cam.far = 80;
		cam.updateProjectionMatrix();
		sun.shadow.bias = -4e-4;
		sun.shadow.normalBias = .04;
		scene.background = skyTexture(look.skyTop, look.skyBottom);
	}
	let backdrop = null;
	const skyDome = dio ? makeSkyDome(skyUniforms) : null;
	if (skyDome) {
		skyDome.setVisible(quality !== "simple");
		scene.add(skyDome.object);
	}
	let viewAspect = 16 / 9;
	const BACKDROP_ZOOM = 1.08;
	const PARALLAX = .035;
	/** Fits the picture to the view without stretching it, then shifts it by (px, py), each from -1 to 1. */
	function fitBackdrop(px = 0, py = 0) {
		const image = backdrop?.image;
		if (!backdrop || !image) return;
		const imageAspect = image.width / image.height;
		let rx = 1;
		let ry = 1;
		if (viewAspect > imageAspect) ry = imageAspect / viewAspect;
		else rx = viewAspect / imageAspect;
		rx /= BACKDROP_ZOOM;
		ry /= BACKDROP_ZOOM;
		backdrop.repeat.set(rx, ry);
		backdrop.offset.set((1 - rx) / 2 + px * Math.min(PARALLAX, (1 - rx) / 2), (1 - ry) / 2 + py * Math.min(PARALLAX, (1 - ry) / 2));
	}
	if (dio && look.backdrop) new TextureLoader().load(quality === "simple" ? look.backdrop.small : look.backdrop.full, (loaded) => {
		let tex = loaded;
		const img = loaded.image;
		const cv = document.createElement("canvas");
		cv.width = img.width;
		cv.height = img.height;
		const c2 = cv.getContext("2d");
		if (c2) {
			c2.filter = "saturate(0.85)";
			c2.drawImage(img, 0, 0);
			c2.filter = "none";
			c2.fillStyle = "rgba(255,250,240,0.14)";
			c2.fillRect(0, 0, cv.width, cv.height);
			tex = new CanvasTexture(cv);
			loaded.dispose();
		}
		tex.colorSpace = SRGBColorSpace;
		tex.wrapS = tex.wrapT = ClampToEdgeWrapping;
		backdrop = tex;
		fitBackdrop();
		if (scene.background instanceof Texture) scene.background.dispose();
		scene.background = tex;
		skyDome?.setVisible(false);
	}, void 0, () => {});
	const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
	const marbleObj = dio || hundred ? makeMarble("player", hundred, {
		sky: skyUniforms,
		quality
	}) : null;
	if (marbleObj) qualityAware.push(marbleObj);
	let marble;
	let roller;
	if (marbleObj) {
		marble = marbleObj.root;
		roller = marbleObj.ball;
	} else {
		const swirl = document.createElement("canvas");
		swirl.width = swirl.height = 128;
		const g = swirl.getContext("2d");
		if (g) {
			g.fillStyle = "#2563eb";
			g.fillRect(0, 0, 128, 128);
			g.fillStyle = "#f8fafc";
			for (let i = 0; i < 4; i++) g.fillRect(0, i * 32 + 8, 128, 12);
			g.fillStyle = "#facc15";
			g.fillRect(60, 0, 10, 128);
		}
		marble = roller = new Mesh(new SphereGeometry(BALL_RADIUS, 28, 18), new MeshStandardMaterial({
			map: new CanvasTexture(swirl),
			roughness: .18,
			metalness: .25
		}));
	}
	scene.add(marble);
	let fx = null;
	let trail = null;
	const soup = new Soup();
	const bank = dio ? look.ground ?? mix(palette.side, 15917752, .5) : palette.side;
	const topSoup = new Soup();
	const woodSoup = new Soup();
	const wallStyle = look.wall;
	const { width: W, height: H } = course;
	const WALL_TILE = {
		ch: "=",
		level: 0,
		surface: "normal",
		slope: null,
		door: -1
	};
	const VOID_TILE = {
		ch: ".",
		level: 0,
		surface: "normal",
		slope: null,
		door: -1
	};
	const hideGateDoors = new Set(stopSigns ? course.gates.flatMap((g) => g.tunnels.map((t) => t.door)) : []);
	const tile = (x, y) => {
		if (x < 0 || y < 0 || x >= W || y >= H) return VOID_TILE;
		const t = course.tiles[y * W + x];
		if (t.door >= 0 && hideGateDoors.has(t.door)) return {
			...t,
			ch: "#",
			door: -1
		};
		if (t.door >= 0) return world.open.has(t.door) ? {
			...t,
			ch: "#"
		} : WALL_TILE;
		if (MOVING_TILES.includes(t.ch)) return VOID_TILE;
		return t.ch === "q" ? {
			...t,
			ch: "#"
		} : t;
	};
	const isFloor = (t) => t.ch !== "." && t.ch !== "=";
	const drawsTop = (t) => t.ch !== "." && t.ch !== "=" && t.ch !== "t";
	/** Heights of the neighbour's edge facing us, matched to our two corners; null if no floor there. */
	const across = (x, y, side) => {
		const n = tile(x + (side === "E" ? 1 : side === "W" ? -1 : 0), y + (side === "S" ? 1 : side === "N" ? -1 : 0));
		if (!isFloor(n)) return null;
		const c = corners(n);
		return side === "N" ? [c[3], c[2]] : side === "S" ? [c[0], c[1]] : side === "E" ? [c[0], c[3]] : [c[1], c[2]];
	};
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const t = tile(x, y);
		if (!drawsTop(t)) continue;
		const [nw, ne, se, sw] = corners(t);
		let top = (x + y) % 2 === 0 ? palette.floorA : palette.floorB;
		if (t.ch === "i") top = palette.ice;
		else if (t.ch === "m") top = palette.mud;
		else if (t.ch === "s") top = palette.start;
		else if (t.ch === "c") top = palette.checkpoint;
		else if (t.ch === "k" || t.ch === "h") top = palette.stop;
		else if (t.ch === "f") top = (x + y) % 2 === 0 ? palette.finishA : palette.finishB;
		else if (t.ch === "j") top = palette.pad;
		else if (t.door >= 0) top = palette.door;
		else if (CONVEYOR_DIR[t.ch]) top = palette.belt;
		else if (t.ch === "g") top = palette.geyser;
		else if (t.ch === "p") top = palette.brake;
		else if (BOOST_DIR[t.ch]) top = palette.boost;
		const P = (cx, cy, h) => [
			x + cx,
			h,
			y + cy
		];
		const cornerH = [
			nw,
			ne,
			se,
			sw
		];
		/** The top surface's height at a spot in the tile (u across, v down); slopes are flat planes, so this is exact. */
		const surface = (u, v) => nw * (1 - u) * (1 - v) + ne * u * (1 - v) + se * u * v + sw * (1 - u) * v;
		const plain = top === palette.floorA || top === palette.floorB;
		if (!dio) soup.quad(P(0, 0, nw), P(0, 1, sw), P(1, 1, se), P(1, 0, ne), top);
		else {
			const dark = (cx, cy) => {
				const mine = cornerH[cx === 0 ? cy === 0 ? 0 : 3 : cy === 0 ? 1 : 2];
				const dx = cx === 1 ? 1 : -1;
				const dy = cy === 1 ? 1 : -1;
				const blocks = (nx, ny, weight) => {
					const n = tile(nx, ny);
					if (n.ch === "=") return weight;
					if (!isFloor(n)) return 0;
					const u = x + cx - nx;
					const v = y + cy - ny;
					return corners(n)[u === 0 ? v === 0 ? 0 : 3 : v === 0 ? 1 : 2] > mine + .05 ? weight : 0;
				};
				return Math.max(.5, 1 - blocks(x + dx, y, .22) - blocks(x, y + dy, .22) - blocks(x + dx, y + dy, .12));
			};
			const shades = [
				dark(0, 0),
				dark(0, 1),
				dark(1, 1),
				dark(1, 0)
			];
			if (plain && look.topPattern !== "none") {
				const tint = (x + y) % 2 === 0 ? 16777215 : look.topPattern === "sand" || look.topPattern === "sinter" ? 15854560 : look.topPattern === "tarmac" ? 16119285 : 15527922;
				topSoup.quad(P(0, 0, nw), P(0, 1, sw), P(1, 1, se), P(1, 0, ne), tint, shades, (p) => [p[0] / 4, p[2] / 4]);
			} else soup.quad(P(0, 0, nw), P(0, 1, sw), P(1, 1, se), P(1, 0, ne), top, shades);
			if (t.slope) {
				const d = t.slope === "E" ? [1, 0] : t.slope === "W" ? [-1, 0] : t.slope === "S" ? [0, 1] : [0, -1];
				const side = [-d[1], d[0]];
				const ink = plain && look.topPattern !== "sand" && look.topPattern !== "none" ? TOP_INK[look.topPattern].ink : mix(top, 9067038, .3);
				for (const along of [-.22, .2]) {
					const tip = [.5 + d[0] * (along + .12), .5 + d[1] * (along + .12)];
					for (const sign of [-1, 1]) {
						const end = [tip[0] - d[0] * .2 + side[0] * .26 * sign, tip[1] - d[1] * .2 + side[1] * .26 * sign];
						const [a, b, c, e] = [
							tip,
							end,
							[end[0] - d[0] * .09, end[1] - d[1] * .09],
							[tip[0] - d[0] * .09, tip[1] - d[1] * .09]
						].map(([u, v]) => [
							x + u,
							surface(u, v) + .012,
							y + v
						]);
						soup.upQuad(a, b, c, e, ink);
					}
				}
			}
		}
		if (t.ch === "i") {
			const h = nw + .012;
			for (const [dx, dy] of [
				[.3, .3],
				[.7, .65],
				[.35, .75]
			]) {
				const s = .09;
				soup.quad([
					x + dx,
					h,
					y + dy - s
				], [
					x + dx - s,
					h,
					y + dy
				], [
					x + dx,
					h,
					y + dy + s
				], [
					x + dx + s,
					h,
					y + dy
				], 16777215);
			}
		} else if (t.ch === "m") {
			const h = nw + .012;
			for (const [dx, dy] of [
				[.25, .3],
				[.65, .25],
				[.5, .7],
				[.8, .75]
			]) {
				const s = .1;
				soup.quad([
					x + dx - s,
					h,
					y + dy - s
				], [
					x + dx - s,
					h,
					y + dy + s
				], [
					x + dx + s,
					h,
					y + dy + s
				], [
					x + dx + s,
					h,
					y + dy - s
				], 4074006);
			}
		}
		const belt = CONVEYOR_DIR[t.ch] ?? BOOST_DIR[t.ch];
		if (belt) {
			const h = nw + .012;
			for (const k of [.25, .6]) {
				const cx = x + .5 + belt[0] * (k - .5);
				const cy = y + .5 + belt[1] * (k - .5);
				const fx = belt[0] * .16;
				const fy = belt[1] * .16;
				const px = -belt[1] * .22;
				const py = belt[0] * .22;
				soup.tri([
					cx + fx,
					h,
					cy + fy
				], [
					cx + px,
					h,
					cy + py
				], [
					cx - px,
					h,
					cy - py
				], BOOST_DIR[t.ch] ? 16775106 : 16777215);
			}
		}
		const edges = [
			[
				"N",
				[nw, ne],
				[[0, 0], [1, 0]]
			],
			[
				"E",
				[ne, se],
				[[1, 0], [1, 1]]
			],
			[
				"S",
				[se, sw],
				[[1, 1], [0, 1]]
			],
			[
				"W",
				[sw, nw],
				[[0, 1], [0, 0]]
			]
		];
		for (const [side, mine, pts] of edges) {
			const nb = across(x, y, side);
			if (tile(x + (side === "E" ? 1 : side === "W" ? -1 : 0), y + (side === "S" ? 1 : side === "N" ? -1 : 0)).ch === "=") continue;
			const theirs = nb ? side === "N" || side === "S" ? side === "N" ? [nb[0], nb[1]] : [nb[1], nb[0]] : side === "E" ? [nb[0], nb[1]] : [nb[1], nb[0]] : null;
			const bottoms = mine.map((m, i) => {
				const them = theirs ? theirs[i] : null;
				return them === null ? m - THICK : Math.min(m, them);
			});
			if (bottoms[0] >= mine[0] - 1e-9 && bottoms[1] >= mine[1] - 1e-9) continue;
			const a = [
				x + pts[0][0],
				mine[0],
				y + pts[0][1]
			];
			const b = [
				x + pts[1][0],
				mine[1],
				y + pts[1][1]
			];
			const b2 = [
				b[0],
				bottoms[1],
				b[2]
			];
			const a2 = [
				a[0],
				bottoms[0],
				a[2]
			];
			if (!dio) soup.quad(a, a2, b2, b, palette.side);
			else {
				soup.quad(a, a2, b2, b, bank, [
					.95,
					.7,
					.7,
					.95
				]);
				const inward = side === "N" ? [0, 1] : side === "S" ? [0, -1] : side === "E" ? [-1, 0] : [1, 0];
				const lift = (px, py) => [
					x + px,
					surface(px, py) + .012,
					y + py
				];
				const outer = pts.map(([px, py]) => lift(px, py));
				const inner = pts.map(([px, py]) => lift(px + inward[0] * EDGE_STRIP, py + inward[1] * EDGE_STRIP));
				soup.upQuad(outer[0], outer[1], inner[1], inner[0], plain && look.topPattern !== "sand" && look.topPattern !== "none" ? TOP_INK[look.topPattern].edge : mix(top, 16777215, .78));
			}
		}
	}
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		if (tile(x, y).ch !== "=") continue;
		let base = -Infinity;
		for (const [dx, dy] of [
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1],
			[1, 1],
			[1, -1],
			[-1, 1],
			[-1, -1]
		]) {
			const n = tile(x + dx, y + dy);
			if (isFloor(n)) base = Math.max(base, Math.max(...corners(n)));
		}
		if (base === -Infinity) continue;
		const isDoor = course.tiles[y * W + x].door >= 0;
		if (dio) {
			addRail(x, y, base, isDoor);
			continue;
		}
		const top = base + WALL_HEIGHT;
		const colour = course.tiles[y * W + x].door >= 0 ? palette.door : palette.rail;
		soup.quad([
			x,
			top,
			y
		], [
			x,
			top,
			y + 1
		], [
			x + 1,
			top,
			y + 1
		], [
			x + 1,
			top,
			y
		], colour);
		const sides = [
			[
				0,
				-1,
				[x, y],
				[x + 1, y]
			],
			[
				1,
				0,
				[x + 1, y],
				[x + 1, y + 1]
			],
			[
				0,
				1,
				[x + 1, y + 1],
				[x, y + 1]
			],
			[
				-1,
				0,
				[x, y + 1],
				[x, y]
			]
		];
		for (const [dx, dy, p, q] of sides) {
			const n = tile(x + dx, y + dy);
			if (n.ch === "=") continue;
			const bottom = isFloor(n) ? Math.min(...corners(n)) : base - THICK;
			soup.quad([
				p[0],
				top,
				p[1]
			], [
				p[0],
				bottom,
				p[1]
			], [
				q[0],
				bottom,
				q[1]
			], [
				q[0],
				top,
				q[1]
			], colour === palette.door ? palette.door : palette.side);
		}
	}
	const trackMeshes = [];
	/** The floor height a wall tile stands on (the highest floor beside it), or null if it's buried in other walls. */
	function wallBase(x, y) {
		if (tile(x, y).ch !== "=") return null;
		let b = -Infinity;
		for (const [dx, dy] of [
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1],
			[1, 1],
			[1, -1],
			[-1, 1],
			[-1, -1]
		]) {
			const n = tile(x + dx, y + dy);
			if (isFloor(n)) b = Math.max(b, Math.max(...corners(n)));
		}
		return b === -Infinity ? null : b;
	}
	function doorAt(x, y) {
		return course.tiles[y * W + x].door >= 0;
	}
	/** How tall the wall body (below any rail) is on a tile. Doors are always the low plank height; rock varies a little from tile to tile. */
	function bodyHeight(x, y) {
		if (doorAt(x, y)) return BASE_HEIGHT;
		if (wallStyle.base === "rock") return CHUNKY_HEIGHT + .09 * tileHash(x, y);
		if (wallStyle.base === "snowbank") return .35000000000000003;
		return BASE_HEIGHT;
	}
	/** The top edge's shape, from the flat top outwards: [how far in from the side, how far down]. The last step ends on the side wall itself. */
	function profileOf(x, y) {
		if (doorAt(x, y)) return [[RAIL_BEVEL, 0], [0, RAIL_BEVEL]];
		if (wallStyle.base === "snowbank") return [
			[.17, 0],
			[.1, .035],
			[.045, .1],
			[0, .19]
		];
		if (wallStyle.base === "rock") return [[.07, 0], [0, .07]];
		return [[RAIL_BEVEL, 0], [0, RAIL_BEVEL]];
	}
	/** A wall tile: same footprint on every course, a bevelled top, a textured body (or a door in its own colour). */
	function addRail(x, y, base, isDoor) {
		const top = base + bodyHeight(x, y);
		const out = isDoor ? soup : woodSoup;
		const colour = isDoor ? palette.door : wallStyle.tint ?? 16777215;
		const wood = isDoor ? void 0 : (p) => [(p[0] + p[2]) / 1, p[1] / PLANK_HEIGHT];
		const woodTop = isDoor ? void 0 : (p) => [p[0] / 1, p[2] / PLANK_HEIGHT];
		const sides = [
			[
				0,
				-1,
				[x, y],
				[x + 1, y]
			],
			[
				1,
				0,
				[x + 1, y],
				[x + 1, y + 1]
			],
			[
				0,
				1,
				[x + 1, y + 1],
				[x, y + 1]
			],
			[
				-1,
				0,
				[x, y + 1],
				[x, y]
			]
		];
		const exposed = sides.map(([dx, dy]) => tile(x + dx, y + dy).ch !== "=");
		let lowest = base;
		for (const [dx, dy] of [
			[1, 0],
			[-1, 0],
			[0, 1],
			[0, -1],
			[1, 1],
			[1, -1],
			[-1, 1],
			[-1, -1]
		]) {
			const n = tile(x + dx, y + dy);
			if (isFloor(n)) lowest = Math.min(lowest, Math.min(...corners(n)));
		}
		const profile = profileOf(x, y);
		const ring = (k, pt) => {
			const [inset, drop] = profile[k];
			return [
				pt[0] === x ? x + (exposed[3] ? inset : 0) : x + 1 - (exposed[1] ? inset : 0),
				top - drop,
				pt[1] === y ? y + (exposed[0] ? inset : 0) : y + 1 - (exposed[2] ? inset : 0)
			];
		};
		const corner = (cx, cy) => ring(0, [x + cx, y + cy]);
		out.quad(corner(0, 0), corner(0, 1), corner(1, 1), corner(1, 0), colour, [
			1,
			1,
			1,
			1
		], woodTop);
		const sideDrop = profile[profile.length - 1][1];
		sides.forEach(([dx, dy, p, q], i) => {
			const n = tile(x + dx, y + dy);
			if (!exposed[i]) {
				const below = wallBase(x + dx, y + dy);
				const theirTop = below === null ? -Infinity : below + bodyHeight(x + dx, y + dy);
				if (theirTop < top - 1e-9) {
					const to = below === null ? lowest - THICK : theirTop;
					out.quad([
						p[0],
						top,
						p[1]
					], [
						p[0],
						to,
						p[1]
					], [
						q[0],
						to,
						q[1]
					], [
						q[0],
						top,
						q[1]
					], colour, [
						1,
						.86,
						.86,
						1
					], wood);
				}
				return;
			}
			const bottom = isFloor(n) ? Math.min(...corners(n)) : lowest - THICK;
			const sideTop = top - sideDrop;
			for (let k = 0; k < profile.length - 1; k++) out.quad(ring(k, p), ring(k + 1, p), ring(k + 1, q), ring(k, q), isDoor ? mix(palette.door, 16777215, .15) : colour, [
				1,
				1,
				1,
				1
			], wood);
			const planks = isFloor(n) ? bottom : Math.max(bottom, base);
			out.quad([
				p[0],
				sideTop,
				p[1]
			], [
				p[0],
				planks,
				p[1]
			], [
				q[0],
				planks,
				q[1]
			], [
				q[0],
				sideTop,
				q[1]
			], colour, wallStyle.base === "snowbank" ? [
				1,
				.93,
				.93,
				1
			] : [
				.95,
				.82,
				.82,
				.95
			], wood);
			if (planks > bottom + 1e-9) soup.quad([
				p[0],
				planks,
				p[1]
			], [
				p[0],
				bottom,
				p[1]
			], [
				q[0],
				bottom,
				q[1]
			], [
				q[0],
				planks,
				q[1]
			], bank, [
				.95,
				.72,
				.72,
				.95
			]);
		});
	}
	const woodLogs = [];
	const doorLogs = [];
	const pipeParts = [];
	const poleParts = [];
	const poleTips = [];
	const ironParts = [];
	const snowParts = [];
	if (dio) {
		const isWall = (x, y) => wallBase(x, y) !== null;
		const railStyle = (x, y) => doorAt(x, y) ? "log" : wallStyle.top;
		const railRadius = (x, y) => railStyle(x, y) === "pipe" ? PIPE_RADIUS : LOG_RADIUS;
		const centre = (x, y) => {
			const lift = railStyle(x, y) === "pipe" ? PIPE_LIFT : LOG_RADIUS * .8;
			return new Vector3(x + .5, (wallBase(x, y) ?? 0) + bodyHeight(x, y) + lift, y + .5);
		};
		const up = new Vector3(0, 1, 0);
		/** Squashes geometry flat (in height) about a point, for snow lying on top of things. */
		const flatten = (geo, about, k) => {
			geo.translate(-about.x, -about.y, -about.z);
			geo.scale(1, k, 1);
			geo.translate(about.x, about.y, about.z);
			return geo;
		};
		for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
			if (!isWall(x, y)) continue;
			const a = centre(x, y);
			const door = doorAt(x, y);
			const style = railStyle(x, y);
			for (const [dx, dy] of [[1, 0], [0, 1]]) {
				if (!isWall(x + dx, y + dy)) continue;
				const nextDoor = doorAt(x + dx, y + dy);
				const useStyle = door || nextDoor ? "log" : style;
				if (useStyle === "none") continue;
				const rad = useStyle === "pipe" ? PIPE_RADIUS : LOG_RADIUS;
				const b = centre(x + dx, y + dy);
				if (Math.abs(b.y - a.y) > .01) continue;
				const dir = new Vector3().subVectors(b, a);
				const len = dir.length();
				const geo = new CylinderGeometry(rad, rad, len, useStyle === "pipe" ? 10 : 12, 1);
				const mid = a.clone().add(b).multiplyScalar(.5);
				geo.applyMatrix4(new Matrix4().compose(mid, new Quaternion().setFromUnitVectors(up, dir.clone().normalize()), new Vector3(1, 1, 1)));
				(useStyle === "pipe" ? pipeParts : door || nextDoor ? doorLogs : woodLogs).push(geo);
				if (wallStyle.snowy && useStyle === "log") {
					const strip = new CylinderGeometry(rad * .95, rad * .95, len, 10, 1);
					strip.applyMatrix4(new Matrix4().compose(mid.clone().add(new Vector3(0, rad * .6, 0)), new Quaternion().setFromUnitVectors(up, dir.clone().normalize()), new Vector3(1, 1, 1)));
					snowParts.push(flatten(strip, mid.clone().add(new Vector3(0, rad * .6, 0)), .6));
				}
			}
			const east = isWall(x + 1, y);
			const west = isWall(x - 1, y);
			const north = isWall(x, y - 1);
			const south = isWall(x, y + 1);
			const alongX = east && west && !north && !south;
			const alongY = north && south && !east && !west;
			const post = [
				[1, 0],
				[-1, 0],
				[0, 1],
				[0, -1]
			].some(([dx, dy]) => isWall(x + dx, y + dy) && Math.abs(centre(x + dx, y + dy).y - a.y) > .01) || !(alongX || alongY) || alongX && x % 3 === 0 || alongY && y % 3 === 0;
			const baseTop = (wallBase(x, y) ?? 0) + bodyHeight(x, y);
			if (style !== "none") {
				const rad = railRadius(x, y);
				const joint = new SphereGeometry(rad, 12, 8);
				joint.translate(a.x, a.y, a.z);
				(style === "pipe" ? pipeParts : door ? doorLogs : woodLogs).push(joint);
				if (style === "pipe") {
					const h = a.y - baseTop;
					const leg = new CylinderGeometry(.04, .045, h, 8);
					leg.translate(a.x, baseTop + h / 2, a.z);
					pipeParts.push(leg);
				}
			}
			if (door && post || !door && post && wallStyle.post === "round") {
				const h = .36;
				const postBase = door ? a.y - LOG_RADIUS * .8 : baseTop;
				const body = new CylinderGeometry(.18, .21, h, 14);
				body.translate(a.x, postBase + h / 2, a.z);
				const cap = new SphereGeometry(.18, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2);
				cap.translate(a.x, postBase + h, a.z);
				(door ? doorLogs : woodLogs).push(body);
				if (wallStyle.snowy && !door) snowParts.push(flatten(new SphereGeometry(.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(a.x, postBase + h - .01, a.z), new Vector3(a.x, postBase + h - .01, a.z), .9));
				else (door ? doorLogs : woodLogs).push(cap);
			} else if (post && wallStyle.post === "snowpole") {
				const h = .9 - (baseTop - (wallBase(x, y) ?? 0));
				const pole = new CylinderGeometry(.035, .04, h, 8);
				pole.translate(a.x, baseTop + h / 2, a.z);
				poleParts.push(pole);
				const tip = new CylinderGeometry(.043, .043, .17, 8);
				tip.translate(a.x, baseTop + h - .085, a.z);
				const cap = new SphereGeometry(.043, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2);
				cap.translate(a.x, baseTop + h, a.z);
				poleTips.push(tip, cap);
			} else if (post && wallStyle.post === "bollard") {
				const h = .34;
				const body = new CylinderGeometry(.1, .13, h, 12);
				body.translate(a.x, baseTop + h / 2, a.z);
				const cap = new SphereGeometry(.15, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
				cap.scale(1, .7, 1);
				cap.translate(a.x, baseTop + h, a.z);
				const band = new CylinderGeometry(.135, .135, .04, 12);
				band.translate(a.x, baseTop + .08, a.z);
				ironParts.push(body, cap, band);
			}
		}
	}
	const soupMesh = soup.mesh(dio ? new MeshLambertMaterial({
		vertexColors: true,
		side: 2
	}) : void 0);
	scene.add(soupMesh);
	if (dio) {
		const topMesh = look.topPattern !== "none" ? topSoup.mesh(new MeshLambertMaterial({
			map: topTexture(look.topPattern, anisotropy),
			vertexColors: true
		})) : null;
		const woodMesh = woodSoup.mesh(new MeshLambertMaterial({
			map: wallTexture(wallStyle.base, anisotropy),
			vertexColors: true,
			side: 2,
			emissive: {
				rock: 9071190,
				concrete: 3815994,
				snowbank: 10729680
			}[wallStyle.base] ?? 0
		}));
		scene.add(woodMesh);
		if (topMesh) scene.add(topMesh);
		const addMerged = (parts, material) => {
			if (parts.length) scene.add(new Mesh(mergeGeometries(parts), material));
		};
		addMerged(woodLogs, new MeshLambertMaterial({
			map: wallTopTexture("log", anisotropy),
			color: wallStyle.tint ? mix(16777215, wallStyle.tint, .6) : 16777215
		}));
		addMerged(doorLogs, new MeshLambertMaterial({ color: palette.door }));
		addMerged(pipeParts, new MeshLambertMaterial({ map: wallTopTexture("pipe", anisotropy) }));
		addMerged(poleParts, new MeshLambertMaterial({ color: 16185594 }));
		addMerged(poleTips, new MeshLambertMaterial({ color: 15225887 }));
		addMerged(ironParts, new MeshLambertMaterial({ color: 3159355 }));
		addMerged(snowParts, new MeshLambertMaterial({ color: 16251903 }));
		trackMeshes.push(soupMesh);
		if (topMesh) trackMeshes.push(topMesh);
	}
	const solid = (colour) => new MeshLambertMaterial({ color: colour });
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const t = tile(x, y);
		const h = Math.max(...corners(t));
		if ((t.ch === "b" || t.ch === "y") && dio) {
			const parts = [
				[
					.38,
					.4,
					.26,
					.13,
					palette.bumper
				],
				[
					.385,
					.385,
					.14,
					.33,
					16777215
				],
				[
					.3,
					.385,
					.14,
					.47,
					palette.bumper
				]
			];
			for (const [rt, rb, ht, cy, colour] of parts) {
				const m = new Mesh(new CylinderGeometry(rt, rb, ht, 24), solid(colour));
				m.position.set(x + .5, h + cy, y + .5);
				scene.add(m);
			}
			const knob = new Mesh(new SphereGeometry(.13, 16, 10), solid(16777215));
			knob.position.set(x + .5, h + .6, y + .5);
			scene.add(knob);
		} else if (t.ch === "b" || t.ch === "y") {
			const post = new Mesh(new CylinderGeometry(.34, .4, .5, 20), solid(palette.bumper));
			post.position.set(x + .5, h + .25, y + .5);
			scene.add(post);
			const cap = new Mesh(new CylinderGeometry(.24, .34, .12, 20), solid(16777215));
			cap.position.set(x + .5, h + .56, y + .5);
			scene.add(cap);
		} else if (t.ch === "j") for (const dz of [-.18, .12]) {
			const arrow = new Mesh(new ConeGeometry(.22, .2, 4), solid(16777215));
			arrow.position.set(x + .5, h + .12, y + .5 + dz);
			arrow.rotation.y = Math.PI / 4;
			scene.add(arrow);
		}
		else if ((t.ch === "c" || t.ch === "f") && tile(x - 1, y).ch !== t.ch && tile(x, y - 1).ch !== t.ch) {
			const pole = new Mesh(new CylinderGeometry(.035, .035, 1.1, 8), solid(3621201));
			pole.position.set(x + .12, h + .55, y + .12);
			scene.add(pole);
			const flag = new Mesh(new BoxGeometry(.5, .3, .03), solid(t.ch === "c" ? 15680580 : 1120295));
			flag.position.set(x + .4, h + .95, y + .12);
			scene.add(flag);
		}
	}
	const gateHeight = (dio ? RAIL_HEIGHT : WALL_HEIGHT) + .1;
	const trapdoors = [];
	const gates = [];
	const geysers = [];
	const plumeMat = new MeshBasicMaterial({
		color: 16777215,
		transparent: true,
		opacity: .65,
		depthWrite: false
	});
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const t = course.tiles[y * W + x];
		const h = t.level * LEVEL;
		if (t.ch === "t") {
			const mesh = new Mesh(new BoxGeometry(.96, .22, .96), solid(palette.trapdoor));
			mesh.position.set(x + .5, h - .11, y + .5);
			scene.add(mesh);
			trapdoors.push({
				mesh,
				tx: x
			});
		} else if (t.ch === "q") {
			const mesh = new Mesh(new BoxGeometry(1, gateHeight, 1), solid(palette.gate));
			mesh.position.set(x + .5, h + gateHeight / 2, y + .5);
			scene.add(mesh);
			gates.push({
				mesh,
				tx: x
			});
		} else if (t.ch === "g") {
			const plume = new Mesh(new CylinderGeometry(.2, .32, 1, 14), plumeMat);
			plume.position.set(x + .5, h, y + .5);
			scene.add(plume);
			geysers.push({
				plume,
				tx: x,
				ty: y
			});
		}
	}
	const crumbleSlabs = [];
	course.tiles.forEach((t, i) => {
		if (t.ch !== "x") return;
		const mesh = new Mesh(new BoxGeometry(.94, .28, .94), solid(palette.crumble));
		const h = t.level * LEVEL;
		mesh.position.set(i % W + .5, h - .14, Math.floor(i / W) + .5);
		mesh.castShadow = mesh.receiveShadow = true;
		scene.add(mesh);
		crumbleSlabs.push({
			mesh,
			id: i,
			h,
			puffed: false
		});
	});
	const platforms = course.lanes.map((lane) => {
		const wide = lane.across[1] - lane.across[0];
		const along = PLATFORM.size;
		const group = new Group();
		const deck = new Mesh(new BoxGeometry(lane.axis === "x" ? along - .04 : wide - .06, .26, lane.axis === "x" ? wide - .06 : along - .04), solid(palette.platform));
		deck.position.y = -.13;
		deck.castShadow = deck.receiveShadow = true;
		group.add(deck);
		for (const end of [-1, 1]) {
			const strip = new Mesh(new BoxGeometry(lane.axis === "x" ? .12 : wide - .06, .04, lane.axis === "x" ? wide - .06 : .12), solid(16436245));
			strip.position.set(lane.axis === "x" ? end * (along / 2 - .08) : 0, .005, lane.axis === "x" ? 0 : end * (along / 2 - .08));
			group.add(strip);
		}
		scene.add(group);
		const h = lane.level * LEVEL;
		for (const side of [lane.across[0] + .08, lane.across[1] - .08]) {
			const rail = new Mesh(new BoxGeometry(lane.axis === "x" ? lane.len : .06, .06, lane.axis === "x" ? .06 : lane.len), solid(4674921));
			if (lane.axis === "x") rail.position.set(lane.from + lane.len / 2, h - .3, side);
			else rail.position.set(side, h - .3, lane.from + lane.len / 2);
			scene.add(rail);
		}
		return {
			lane,
			group,
			h
		};
	});
	const bridges = course.bridges.map((b) => {
		const h = b.level * LEVEL;
		const size = 2 * b.arm + b.width;
		const cx = b.x + size / 2;
		const cy = b.y + size / 2;
		const middle = new Mesh(new BoxGeometry(b.width - .04, .34, b.width - .04), solid(palette.bridge));
		middle.position.set(cx, h - .17, cy);
		middle.castShadow = middle.receiveShadow = true;
		scene.add(middle);
		const barMat = new MeshLambertMaterial({
			color: palette.bridge,
			emissive: 0
		});
		const bar = new Mesh(new BoxGeometry(size - .04, .28, b.width - .08), barMat);
		bar.castShadow = bar.receiveShadow = true;
		const pivot = new Group();
		pivot.position.set(cx, h - .15, cy);
		pivot.add(bar);
		const gear = new Mesh(new CylinderGeometry(b.width * .32, b.width * .32, .06, 12), solid(11817737));
		gear.position.y = .16;
		pivot.add(gear);
		scene.add(pivot);
		return {
			b,
			pivot,
			barMat
		};
	});
	const sweepers = course.sweepers.map((sw) => {
		const h = sw.level * LEVEL;
		const pivot = new Group();
		pivot.position.set(sw.x, h, sw.y);
		const bar = new Mesh(new BoxGeometry(SWEEPER.length * 2, .18, SWEEPER.thick * 2 + .04), solid(palette.sweeper));
		bar.position.y = .2;
		bar.castShadow = true;
		pivot.add(bar);
		for (const end of [-1, 1]) {
			const cap = new Mesh(new BoxGeometry(.16, .22, SWEEPER.thick * 2 + .1), solid(16436245));
			cap.position.set(end * (SWEEPER.length - .08), .2, 0);
			pivot.add(cap);
		}
		scene.add(pivot);
		return {
			sw,
			pivot
		};
	});
	const wind = course.def.wind;
	const streaks = [];
	if (wind) {
		const mat = new MeshBasicMaterial({
			color: 16777215,
			transparent: true,
			opacity: .8,
			depthWrite: false
		});
		for (let i = 0; i < 16; i++) {
			const m = new Mesh(new PlaneGeometry(1.1, .05), mat);
			m.rotation.x = -Math.PI / 2;
			m.rotation.z = Math.atan2(-wind.dy, wind.dx);
			m.visible = false;
			scene.add(m);
			streaks.push(m);
		}
	}
	const shadowTex = document.createElement("canvas");
	shadowTex.width = shadowTex.height = 64;
	const sg = shadowTex.getContext("2d");
	if (sg) {
		const grad = sg.createRadialGradient(32, 32, 4, 32, 32, 32);
		grad.addColorStop(0, "rgba(0,0,0,0.45)");
		grad.addColorStop(1, "rgba(0,0,0,0)");
		sg.fillStyle = grad;
		sg.fillRect(0, 0, 64, 64);
	}
	const shadow = new Mesh(new PlaneGeometry(BALL_RADIUS * 3.2, BALL_RADIUS * 3.2), new MeshBasicMaterial({
		map: new CanvasTexture(shadowTex),
		transparent: true,
		depthWrite: false
	}));
	shadow.rotation.x = -Math.PI / 2;
	scene.add(shadow);
	const camera = new OrthographicCamera(-8, 8, 6, -6, .1, 200);
	let halfH = 4.5;
	const D = 22;
	function resize(width, height) {
		const aspect = width / Math.max(1, height);
		halfH = Math.max(4.4, 5.6 / aspect);
		camera.left = -halfH * aspect;
		camera.right = halfH * aspect;
		camera.top = halfH;
		camera.bottom = -halfH;
		camera.zoom = otherKinds.includes("rival") ? .72 : 1;
		camera.updateProjectionMatrix();
		renderer.setSize(width, height, false);
		viewAspect = aspect;
		skyDome?.setAspect(aspect);
		fitBackdrop();
	}
	const dpr = window.devicePixelRatio || 1;
	let shadowsOn = false;
	const MIN_SCALE = .6;
	const SLOW_MS = 22;
	const FAST_MS = 18;
	let renderScale = 1;
	let smoothMs = 16.7;
	let lastDrawAt = 0;
	let framesSinceStep = 0;
	let stepUpBlocked = 0;
	let lastStepWasUp = false;
	const baseRatio = () => dio ? settingsFor(quality, dpr).pixelRatio : quality === "simple" ? 1 : Math.min(1.5, dpr);
	function applyRatio() {
		renderer.setPixelRatio(baseRatio() * renderScale);
	}
	/** Looks at how long frames take and moves the scale by 0.1 if needed. */
	function adaptScale() {
		const t = performance.now();
		const ms = t - lastDrawAt;
		lastDrawAt = t;
		if (ms <= 0 || ms > 250) return;
		smoothMs += (ms - smoothMs) * .1;
		framesSinceStep++;
		if (stepUpBlocked > 0) stepUpBlocked--;
		if (framesSinceStep < 24) return;
		let next = renderScale;
		if (smoothMs > SLOW_MS && renderScale > .61) {
			next = renderScale - .1;
			if (lastStepWasUp && framesSinceStep < 150) stepUpBlocked = 900;
			lastStepWasUp = false;
		} else if (smoothMs < FAST_MS && renderScale < .99 && stepUpBlocked === 0) {
			next = renderScale + .1;
			lastStepWasUp = true;
		}
		next = Math.max(MIN_SCALE, Math.min(1, Math.round(next * 10) / 10));
		if (next === renderScale) return;
		renderScale = next;
		framesSinceStep = 0;
		applyRatio();
		resize(canvas.clientWidth, canvas.clientHeight);
	}
	/** Applies a quality level. Other courses only ever change the pixel ratio, as before. */
	function setQuality(q) {
		quality = q;
		const st = settingsFor(q, dpr);
		renderScale = 1;
		framesSinceStep = 0;
		stepUpBlocked = 0;
		lastStepWasUp = false;
		smoothMs = 16.7;
		applyRatio();
		skyDome?.setVisible(q !== "simple" && !backdrop);
		for (const m of qualityAware) m.setQuality(q);
		if (dio) {
			const resized = sun.shadow.mapSize.x !== st.shadowMapSize && st.shadows;
			if (resized) {
				sun.shadow.mapSize.set(st.shadowMapSize, st.shadowMapSize);
				sun.shadow.map?.dispose();
				sun.shadow.map = null;
			}
			if (st.shadows !== shadowsOn || resized) {
				shadowsOn = st.shadows;
				renderer.shadowMap.enabled = shadowsOn;
				sun.castShadow = shadowsOn;
				scene.traverse((o) => {
					if (!(o instanceof Mesh)) return;
					(Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.needsUpdate = true);
				});
			}
		}
	}
	setQuality(quality);
	const spin = new Quaternion();
	const axis = new Vector3();
	const others = otherKinds.map((kind) => {
		let mesh;
		let made = null;
		if (dio) {
			made = makeMarble(kind, false, {
				sky: skyUniforms,
				quality
			});
			qualityAware.push(made);
			mesh = made.root;
		} else mesh = new Mesh(new SphereGeometry(BALL_RADIUS, 20, 14), kind === "ghost" ? new MeshBasicMaterial({
			color: 14742270,
			transparent: true,
			opacity: .45,
			depthWrite: false
		}) : new MeshStandardMaterial({
			color: 16347926,
			roughness: .2,
			metalness: .25
		}));
		mesh.visible = false;
		scene.add(mesh);
		return {
			kind,
			mesh,
			made
		};
	});
	const rivalAt = otherKinds.indexOf("rival");
	const signSprites = signs.map((sign) => {
		const sprite = new Sprite(new SpriteMaterial({
			map: signTexture(sign.text, sign.arrow),
			transparent: true,
			depthTest: false
		}));
		const floor = course.tiles[sign.ty * W + sign.tx].level * LEVEL;
		sprite.position.set(sign.x, floor + 1.5, sign.y);
		sprite.scale.set(1.9, .95, 1);
		sprite.renderOrder = 10;
		scene.add(sprite);
		return sprite;
	});
	let focusOn;
	/** How far each answer has popped in (0 to 1): gate signs, then gem labels. */
	const signPop = signs.map(() => 1);
	const stopSprites = [];
	if (stopSigns) for (let stop = 0; stop < course.pitCount; stop++) {
		const kind = course.pitKind[stop];
		if (kind === "c") continue;
		const cells = [];
		course.pitAt.forEach((p, i) => p === stop && cells.push(i));
		const mid = cells[Math.floor(cells.length / 2)];
		const tx = mid % W;
		const ty = Math.floor(mid / W);
		const sprite = new Sprite(new SpriteMaterial({
			map: signTexture(kind === "k" ? "−1s" : "−½s", false),
			transparent: true,
			depthTest: false
		}));
		sprite.position.set(tx + .5, course.tiles[mid].level * LEVEL + 1.2, ty + .5);
		sprite.scale.set(1.3, .65, 1);
		sprite.renderOrder = 10;
		scene.add(sprite);
		stopSprites.push(sprite);
	}
	const gemGeometry = new OctahedronGeometry(.2);
	const gemMaterial = new MeshStandardMaterial({
		color: 2282478,
		roughness: .25,
		metalness: .2,
		emissive: 947344,
		emissiveIntensity: .4
	});
	const gemObjects = gems.map((gem) => {
		const floor = course.tiles[gem.ty * W + gem.tx].level * LEVEL;
		const mesh = new Mesh(gemGeometry, gemMaterial);
		mesh.position.set(gem.x, floor + .45, gem.y);
		const label = new Sprite(new SpriteMaterial({
			map: signTexture(gem.text, false),
			transparent: true,
			depthTest: false
		}));
		label.position.set(gem.x, floor + 1.15, gem.y);
		label.scale.set(1.2, .6, 1);
		label.renderOrder = 10;
		scene.add(mesh, label);
		return {
			id: gem.id,
			trail: gem.trail,
			mesh,
			label,
			pop: 1
		};
	});
	/** Whether an answer shows now: always, unless one question at a time is on and it isn't this one's. */
	const answerShows = (kind, index) => focusOn === void 0 || focusOn?.kind === kind && focusOn.index === index;
	/** Grows a popping answer: `t` is how far it has popped (reset to 0 when hidden). */
	const popOn = (t, dt) => reducedMotion ? 1 : Math.min(1, t + Math.min(dt, .1) / POP_IN);
	if (dio) {
		scene.traverse((o) => {
			if (!(o instanceof Mesh) || o === shadow) return;
			const type = o.material.type;
			const lit = type === "MeshLambertMaterial" || type === "MeshStandardMaterial" || type === "MeshPhysicalMaterial";
			o.castShadow = lit || !!o.userData.castsShadow;
			o.material.shadowSide = 2;
			o.receiveShadow = lit;
		});
		for (const m of trackMeshes) m.castShadow = false;
	}
	const scenery = dio ? createScenery(scene, course, look, bank, quality, reducedMotion) : null;
	let sceneryTime = 0;
	const fxSettings = () => settingsFor(quality, dpr);
	if (dio) {
		const gemPos = (id) => gemObjects.find((o) => o.id === id)?.mesh.position;
		fx = createFx(scene, fxSettings(), reducedMotion, gemPos);
		trail = makeTrail(fxSettings(), reducedMotion);
		scene.add(trail.object);
	}
	let seen = null;
	let lastFloor = 0;
	const doorsOpen = new Set(world.open);
	let first = true;
	return {
		resize,
		focus(on) {
			focusOn = on;
		},
		setQuality(q) {
			setQuality(q);
			scenery?.setQuality(q);
			fx?.setQuality(fxSettings());
			trail?.setQuality(fxSettings());
			resize(canvas.clientWidth, canvas.clientHeight);
		},
		atMinRenderScale: () => renderScale <= .61 && smoothMs > SLOW_MS,
		setLowQuality(l) {
			setQuality(l ? "simple" : startQuality);
			scenery?.setQuality(l ? "simple" : startQuality);
			fx?.setQuality(fxSettings());
			trail?.setQuality(fxSettings());
			resize(canvas.clientWidth, canvas.clientHeight);
		},
		draw(prev, now, alpha, dt, drawOthers = []) {
			const x = prev.x + (now.x - prev.x) * alpha;
			const y = prev.y + (now.y - prev.y) * alpha;
			const z = prev.z + (now.z - prev.z) * alpha;
			marble.position.set(x, z + BALL_RADIUS, y);
			const speed = Math.sqrt(now.vx * now.vx + now.vy * now.vy);
			if (speed > .01 && dt > 0) {
				axis.set(now.vy, 0, -now.vx).normalize();
				spin.setFromAxisAngle(axis, speed * dt / BALL_RADIUS);
				roller.quaternion.premultiply(spin);
			}
			const under = floorHeightAt(world, x, y);
			shadow.visible = under !== null && under <= z + .05 && !shadowsOn;
			shadow.position.set(x, (under ?? z) + .02, y);
			if (under !== null && under <= z + .05) lastFloor = under;
			if (fx && trail) {
				trail.push(x, z + BALL_RADIUS, y, speed);
				if (seen && now.steps >= seen.steps) {
					if (now.steps !== seen.steps || now.held !== seen.held || now.falls !== seen.falls || now.outcome !== seen.outcome) fx.onEvents(runEvents(seen, now).map((e) => e.kind === "fall" ? {
						...e,
						z: lastFloor
					} : e));
				}
				if (!seen || now.steps !== seen.steps || now.held !== seen.held || now.falls !== seen.falls || now.outcome !== seen.outcome) seen = {
					...now,
					gemsTaken: [...now.gemsTaken]
				};
				for (const d of world.open) {
					if (doorsOpen.has(d) || hideGateDoors.has(d)) continue;
					doorsOpen.add(d);
					course.tiles.forEach((t, i) => {
						if (t.door === d) fx?.doorOpen(i % W + .5, t.level * LEVEL + .35, Math.floor(i / W) + .5);
					});
				}
				fx.update(dt);
			}
			if (scenery) {
				sceneryTime += Math.min(dt, .1);
				scenery.update(sceneryTime, dt);
			}
			if (skyDome && !reducedMotion) skyDome.update(sceneryTime);
			adaptScale();
			let seenRival = null;
			others.forEach((o, i) => {
				const p = drawOthers[i];
				o.mesh.visible = !!p;
				if (!p) return;
				const ox = p.prev.x + (p.now.x - p.prev.x) * alpha;
				const oy = p.prev.y + (p.now.y - p.prev.y) * alpha;
				const oz = p.prev.z + (p.now.z - p.prev.z) * alpha;
				o.mesh.position.set(ox, oz + BALL_RADIUS, oy);
				if (i === rivalAt) seenRival = {
					x: ox,
					y: oy,
					z: oz
				};
			});
			const rival = seenRival;
			const target = rival ? new Vector3((x + rival.x) / 2, Math.max((z + rival.z) / 2, 0), (y + rival.y) / 2) : new Vector3(x, Math.max(z, 0), y);
			if (first) {
				follow.copy(target);
				first = false;
			} else {
				const k = 1 - Math.pow(reducedMotion ? .02 : 8e-4, Math.min(dt, .1));
				follow.lerp(target, k);
			}
			const clock = world.t;
			for (const g of gemObjects) {
				const taken = now.gemsTaken.includes(g.id);
				g.mesh.visible = !taken;
				const shows = !taken && answerShows("gems", g.trail);
				g.pop = shows ? popOn(g.pop, dt) : 0;
				g.label.visible = shows;
				const k = popScale(g.pop);
				g.label.scale.set(1.2 * k, .6 * k, 1);
				if (!reducedMotion) g.mesh.rotation.y = clock * .04;
			}
			signs.forEach((sign, i) => {
				if (sign.arrow) return;
				const shows = answerShows("gate", sign.gate);
				signPop[i] = shows ? popOn(signPop[i], dt) : 0;
				signSprites[i].visible = shows;
				const k = popScale(signPop[i]);
				signSprites[i].scale.set(1.9 * k, .95 * k, 1);
			});
			for (const d of trapdoors) {
				const solidNow = trapdoorSolid(clock, d.tx);
				const warning = solidNow && !trapdoorSolid(clock + TIMED.trapdoor.warn, d.tx);
				d.mesh.visible = solidNow && !(warning && Math.floor(clock / 6) % 2 === 0);
			}
			for (const d of gates) d.mesh.visible = !gateOpen(clock, d.tx);
			const tPrev = clock - 1 + alpha;
			for (const c of crumbleSlabs) {
				let touched = -1;
				for (let i = 0; i < world.crumbles.length; i += 2) if (world.crumbles[i] === c.id) touched = world.crumbles[i + 1];
				const since = touched < 0 ? -1 : tPrev - touched;
				const x = c.id % W + .5;
				const y = Math.floor(c.id / W) + .5;
				if (since < 0) {
					c.mesh.visible = true;
					c.mesh.position.set(x, c.h - .14, y);
					c.puffed = false;
				} else if (since < CRUMBLE.warn) {
					const k = reducedMotion ? 0 : .035;
					c.mesh.visible = true;
					c.mesh.position.set(x + Math.sin(since * 2.3) * k, c.h - .14, y + Math.cos(since * 3.1) * k);
				} else {
					const drop = since - CRUMBLE.warn;
					c.mesh.position.set(x, c.h - .14 - drop * drop * .002, y);
					c.mesh.visible = drop < 40;
					if (!c.puffed) {
						c.puffed = true;
						fx?.doorOpen(x, c.h, y);
					}
				}
			}
			for (const p of platforms) {
				const at = platformAt(p.lane, Math.floor(tPrev)) + (platformAt(p.lane, Math.floor(tPrev) + 1) - platformAt(p.lane, Math.floor(tPrev))) * (tPrev - Math.floor(tPrev));
				const mid = p.lane.from + at + PLATFORM.size / 2;
				const side = (p.lane.across[0] + p.lane.across[1]) / 2;
				if (p.lane.axis === "x") p.group.position.set(mid, p.h, side);
				else p.group.position.set(side, p.h, mid);
			}
			for (const br of bridges) {
				const { phase, through } = bridgePhase(Math.max(0, Math.floor(tPrev)), br.b.offset);
				const turn = phase === 0 ? 0 : phase === 1 ? through : phase === 2 ? 1 : 1 + through;
				br.pivot.rotation.y = turn * Math.PI / 2;
				const soon = (phase === 0 || phase === 2) && through > 1 - 30 / BRIDGE.hold;
				br.barMat.emissive.setHex(soon && Math.floor(clock / 8) % 2 === 0 ? 5583616 : 0);
			}
			for (const sp of sweepers) {
				const turn = ((tPrev + sp.sw.offset) % SWEEPER.period + SWEEPER.period) % SWEEPER.period;
				sp.pivot.rotation.y = -(turn / SWEEPER.period) * Math.PI * 2;
			}
			for (const d of geysers) {
				const phase = geyserPhase(clock, d.tx, d.ty);
				d.plume.visible = phase > 0;
				const tall = phase === 2 ? 1.6 : .5;
				d.plume.scale.y = tall;
				d.plume.position.y = course.tiles[d.ty * W + d.tx].level * LEVEL + tall / 2;
			}
			if (wind) {
				const blowing = windBlowing(world, clock, true);
				streaks.forEach((m, i) => {
					m.visible = blowing;
					if (!blowing) return;
					const along = (clock * .12 + i * 1.37) % 9 - 4.5;
					const across = i * 2.31 % 7 - 3.5;
					m.position.set(follow.x + wind.dx * along - wind.dy * across, follow.y + .5 + i % 3 * .4, follow.z + wind.dy * along + wind.dx * across);
				});
			}
			if (dio) {
				const texel = 26 / Math.max(1, sun.shadow.mapSize.x);
				const toSun = SUN_OFFSET.clone().normalize();
				const right = new Vector3(0, 1, 0).cross(toSun).normalize();
				const upL = toSun.clone().cross(right);
				const a = follow.dot(right);
				const b = follow.dot(upL);
				const snapped = follow.clone().addScaledVector(right, Math.round(a / texel) * texel - a).addScaledVector(upL, Math.round(b / texel) * texel - b);
				sun.target.position.copy(snapped);
				sun.position.copy(snapped).add(SUN_OFFSET);
			}
			if (backdrop) {
				const span = Math.max(1, W + H);
				fitBackdrop(reducedMotion ? 0 : -(follow.x - follow.z) / span * 2, reducedMotion ? 0 : -(follow.x + follow.z) / span * 1);
			}
			camera.position.set(follow.x + D, follow.y + D, follow.z + D);
			camera.lookAt(follow);
			renderer.render(scene, camera);
		},
		dispose() {
			gemGeometry.dispose();
			gemMaterial.dispose();
			for (const g of gemObjects) {
				g.label.material.map?.dispose();
				g.label.material.dispose();
			}
			for (const sprite of [...signSprites, ...stopSprites]) {
				sprite.material.map?.dispose();
				sprite.material.dispose();
			}
			scene.traverse((o) => {
				if (o instanceof Mesh) {
					o.geometry.dispose();
					const m = o.material;
					(Array.isArray(m) ? m : [m]).forEach((mm) => {
						mm.map?.dispose();
						mm.dispose();
					});
				}
			});
			fx?.dispose();
			skyDome?.dispose();
			scenery?.dispose();
			trail?.dispose();
			marbleObj?.dispose();
			for (const o of others) o.made?.dispose();
			if (scene.background instanceof Texture) scene.background.dispose();
			sun.shadow.map?.dispose();
			renderer.dispose();
		}
	};
}
//#endregion
export { createView };
