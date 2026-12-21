import { An as Vector3, Dt as Matrix4, Mt as MeshPhysicalMaterial, Nt as MeshStandardMaterial, Ot as Mesh, Y as Group, _ as BufferGeometry, a as ShaderChunk, at as InterleavedBufferAttribute, g as BufferAttribute, it as InterleavedBuffer, kt as MeshBasicMaterial, m as Box3, w as Color } from "./index-BBKM3kX_.js";
import { F as CM } from "./consts-ByL4bmJI.js";
import { t as GLTFLoader } from "./GLTFLoader-Bguxhp6F.js";
import { t as MeshoptDecoder } from "./meshopt_decoder.module-DfP_aULO.js";
import { S as ASSETS, a as shadowCascade, b as World, g as liveTier } from "./mount-BbIUjQ6O.js";
//#region src/games/boostball/engine/render/cars.ts
var CAR_SLUGS = [
	"box-hatch",
	"cartoon-sports",
	"rally-hatch",
	"cartoon-suv",
	"toon-muscle",
	"offroad"
];
var PLAYABLE_CARS = ["box-hatch"];
var EXACT = /* @__PURE__ */ new Set(["box-hatch"]);
var TEAM_PAINT = ["#1f6dff", "#ff7a12"];
var q = new URLSearchParams(typeof location === "undefined" ? "" : location.search);
var PAINT_METAL = Number(q.get("pmetal") ?? .12);
var PAINT_ROUGH = Number(q.get("prough") ?? .5);
var COAT_ROUGH = Number(q.get("ccrough") ?? .06);
var DEEP = Number(q.get("pdeep") ?? .5);
var CAR_FILE = q.get("carfile");
var isPaint = (n) => n === "paint" || n.startsWith("paint.") || n.startsWith("paint_");
var isDarkPaint = (n) => n.startsWith("paint_dark");
var isEmitter = (n) => n.startsWith("light") || n.startsWith("tail_light") || n.startsWith("hub_light");
var GRAPHITE = new Color("#0b0d11");
var darkShade = (paint, out) => out.set(paint).lerp(GRAPHITE, .93);
var HSL = {
	h: 0,
	s: 0,
	l: 0
};
var deepShade = (paint, out) => {
	out.set(paint).getHSL(HSL);
	const warm = Math.max(0, Math.cos((HSL.h - .075) * Math.PI * 2));
	return out.setHSL(HSL.h + .012 * warm, Math.min(1, HSL.s * 1.05), HSL.l * (DEEP + (.9 - DEEP) * warm));
};
var EMITTER_INTENSITY = 3;
var TAIL_INTENSITY = .9;
var GLOW_INTENSITY = 4.2;
var THRUSTER_INTENSITY = .85;
var WHITE_HOT = new Color(1, .86, 1);
var STUDIO = `
#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
float carStep( float a, float x, float w ) { return smoothstep( a - w, a + w, x ); }
float carStudio( vec3 r, float w ) {
  const float lo = CAR_STUDIO_LOW;
  float e = r.y;
  float az = atan( r.z, r.x );
  // the skyline's waves stay broad: the body's curved panels and glass sweep the reflected azimuth fast, and a fine
  // ripple there turns into a sawtooth edge
  float line = CAR_STUDIO_LINE + 0.02 * sin( az * 3.0 + 0.6 ) + 0.005 * sin( az * 7.0 );
  float v = mix( lo, 1.0, carStep( line, e, w ) );                       // stands below, sky above
  v *= mix( 1.25, 0.8, carStep( 0.5, e, 0.18 + w ) );                      // bright low sky, a little dimmer overhead
  float band = carStep( 0.6, e, w ) * ( 1.0 - carStep( 0.655, e, w ) );    // floodlights round the roof's edge
  v += 2.6 * band * carStep( 0.55, cos( az * 9.0 ), 0.12 + w * 6.0 );
  v *= mix( 0.45, 1.0, carStep( -0.02, e, w ) );                           // the pitch
  return v;
}
vec3 carStudioRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
  vec3 r = normalize( transformDirectionByInverseViewMatrix( reflect( - viewDir, normal ), viewMatrix ) );
  // colour from the stadium in that direction, brightness from the studio, at the level of the light overhead
  vec3 tint = textureCubeUV( envMap, envMapRotation * r, max( roughness, 0.55 ) ).rgb;
  float level = dot( textureCubeUV( envMap, envMapRotation * vec3( 0.0, 1.0, 0.0 ), 1.0 ).rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  vec3 hue = mix( vec3( 1.0 ), tint / max( dot( tint, vec3( 0.2126, 0.7152, 0.0722 ) ), 1e-4 ), CAR_STUDIO_HUE );
  float w = clamp( length( fwidth( r ) ) * 0.8, 0.002, 0.25 ) + roughness * 0.3;
  vec3 sharp = hue * ( level * carStudio( r, w ) * CAR_STUDIO_GAIN );
  // rough surfaces go back to the plain picture
  return mix( sharp, textureCubeUV( envMap, envMapRotation * r, roughness ).rgb, smoothstep( 0.35, 0.7, roughness ) ) * envMapIntensity;
}
#endif
`;
var STUDIO_GAIN = {
	coat: Number(q.get("sgain") ?? 2),
	base: Number(q.get("bgain") ?? 1.5)
};
var STUDIO_HUE = Number(q.get("shue") ?? .7);
var COAT_SHADE = Number(q.get("cshade") ?? .6);
var STUDIO_LINE = Number(q.get("sline") ?? .13);
var COAT_F0 = Number(q.get("ccf0") ?? .1);
var STUDIO_LOW = {
	coat: Number(q.get("slow") ?? .25),
	base: Number(q.get("blow") ?? .4)
};
function studio(mat, kind) {
	mat.onBeforeCompile = (shader) => {
		shader.fragmentShader = shader.fragmentShader.replace("#include <envmap_physical_pars_fragment>", `#include <envmap_physical_pars_fragment>
#define CAR_STUDIO_GAIN ${STUDIO_GAIN[kind].toFixed(3)}
#define CAR_STUDIO_LOW ${STUDIO_LOW[kind].toFixed(3)}
#define CAR_STUDIO_LINE ${STUDIO_LINE.toFixed(3)}
#define CAR_STUDIO_HUE ${STUDIO_HUE.toFixed(3)}
#define CAR_COAT_SHADE 1.0
${STUDIO}`).replace("#include <lights_fragment_maps>", ShaderChunk.lights_fragment_maps.replace(kind === "coat" ? "clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );" : "vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );", kind === "coat" ? "clearcoatRadiance += carStudioRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness ) * CAR_COAT_SHADE;" : "vec3 iblRadiance = carStudioRadiance( geometryViewDir, geometryNormal, material.roughness );"));
		if (kind === "coat") shader.fragmentShader = shader.fragmentShader.replace("#include <lights_physical_fragment>", ShaderChunk.lights_physical_fragment.replace("material.clearcoatF0 = vec3( 0.04 );", `material.clearcoatF0 = vec3( ${COAT_F0.toFixed(3)} );`));
	};
	mat.customProgramCacheKey = () => "carstudio-" + kind;
}
function shadeCoat(mat) {
	const inner = mat.onBeforeCompile;
	mat.onBeforeCompile = (shader, renderer) => {
		inner.call(mat, shader, renderer);
		if (shader.fragmentShader.includes("float smSun")) shader.fragmentShader = shader.fragmentShader.replace("#define CAR_COAT_SHADE 1.0", `#define CAR_COAT_SHADE mix( 1.0, smSun, ${COAT_SHADE.toFixed(3)} )`);
	};
}
var studioKind = (m) => {
	if (m.isMeshPhysicalMaterial && m.clearcoat > 0) return "coat";
	const n = m.name;
	if (m.isMeshStandardMaterial && (n.startsWith("glass") || n.startsWith("lens") || n.startsWith("rim") || n.startsWith("chrome"))) return "base";
	return null;
};
function finish(mat, low) {
	const sm = mat;
	if (!sm.isMeshStandardMaterial) return mat;
	const name = mat.name;
	if (isPaint(name)) {
		sm.metalness = Math.max(sm.metalness, PAINT_METAL);
		sm.roughness = PAINT_ROUGH;
		sm.envMapIntensity = 1.15;
		if (low) {
			sm.roughness = .4;
			return sm;
		}
		let pm = sm;
		if (!pm.isMeshPhysicalMaterial) {
			pm = new MeshPhysicalMaterial();
			MeshStandardMaterial.prototype.copy.call(pm, sm);
		}
		pm.clearcoat = 1;
		pm.clearcoatRoughness = COAT_ROUGH;
		return pm;
	}
	if (name.startsWith("glass") && sm.transparent && sm.color.r + sm.color.g + sm.color.b < .6) {
		sm.roughness = Math.min(sm.roughness, .06);
		sm.envMapIntensity = 1.6;
		sm.side = 2;
		sm.depthWrite = false;
		return sm;
	}
	if (name.startsWith("lens") && sm.transparent) {
		sm.envMapIntensity = 1.4;
		sm.depthWrite = false;
		return sm;
	}
	if (name.startsWith("rim") || name.startsWith("chrome")) {
		sm.metalness = 1;
		sm.roughness = Math.min(sm.roughness, .34);
		return sm;
	}
	if (name.startsWith("thruster")) {
		sm.emissiveIntensity = THRUSTER_INTENSITY;
		return sm;
	}
	if (isEmitter(name)) {
		if (sm.emissive.r + sm.emissive.g + sm.emissive.b < .01) sm.emissive.copy(sm.color);
		sm.emissiveIntensity = name.endsWith("_glow") ? GLOW_INTENSITY : name.startsWith("tail_light") ? TAIL_INTENSITY : EMITTER_INTENSITY;
		return sm;
	}
	return sm;
}
var CASTER_MATERIAL = new MeshBasicMaterial({
	side: 2,
	colorWrite: false,
	depthWrite: false
});
CASTER_MATERIAL.name = "car-shadow";
var ShadowCaster = class extends Mesh {
	intersectsFrustum(frustum) {
		return shadowCascade(frustum) >= 0 && super.intersectsFrustum(frustum);
	}
};
var plainCaster = (o) => {
	const m = o;
	if (!m.isMesh || !m.castShadow || !m.visible || m.children.length || m.isSkinnedMesh || m.isInstancedMesh) return false;
	if (o.name.endsWith("_caliper") || Array.isArray(m.material) || !m.material.visible) return false;
	const mat = m.material;
	if (mat.alphaTest > 0 || mat.alphaToCoverage || mat.displacementMap || mat.clippingPlanes?.length) return false;
	const g = m.geometry;
	return !!g.attributes.position && !Object.keys(g.morphAttributes).length && g.drawRange.start === 0 && g.drawRange.count === Infinity;
};
var IDENTITY = new Matrix4();
var rawOf = (a) => {
	const il = a;
	return il.isInterleavedBufferAttribute ? {
		array: il.data.array,
		stride: il.data.stride,
		offset: il.offset
	} : {
		array: a.array,
		stride: a.itemSize,
		offset: 0
	};
};
function mergePositions(parts) {
	const first = parts[0].geometry.attributes.position;
	let verts = 0, ids = 0;
	for (const p of parts) {
		p.updateMatrix();
		const n = p.geometry.attributes.position.count;
		verts += n;
		ids += p.geometry.index ? p.geometry.index.count : n;
	}
	const same = parts.every((p) => {
		const a = p.geometry.attributes.position;
		return a.itemSize === 3 && a.normalized === first.normalized && rawOf(a).array.constructor === rawOf(first).array.constructor && p.matrix.equals(IDENTITY);
	});
	const stride = same && rawOf(first).stride === 4 ? 4 : 3;
	const pos = new (same ? rawOf(first).array.constructor : Float32Array)(verts * stride);
	const index = verts > 65535 ? new Uint32Array(ids) : new Uint16Array(ids);
	const v = new Vector3();
	let vo = 0, io = 0;
	for (const p of parts) {
		const a = p.geometry.attributes.position;
		if (same) {
			const { array, stride: s, offset } = rawOf(a);
			for (let i = 0; i < a.count; i++) for (let k = 0; k < 3; k++) pos[(vo + i) * stride + k] = array[i * s + offset + k];
		} else for (let i = 0; i < a.count; i++) v.fromBufferAttribute(a, i).applyMatrix4(p.matrix).toArray(pos, (vo + i) * 3);
		const ix = p.geometry.index;
		const n = ix ? ix.count : a.count;
		for (let i = 0; i < n; i++) index[io + i] = vo + (ix ? ix.getX(i) : i);
		io += n;
		vo += a.count;
	}
	const normalized = same && first.normalized;
	const geo = new BufferGeometry();
	geo.setAttribute("position", stride === 4 ? new InterleavedBufferAttribute(new InterleavedBuffer(pos, 4), 3, 0, normalized) : new BufferAttribute(pos, 3, normalized));
	geo.setIndex(new BufferAttribute(index, 1));
	geo.computeBoundingSphere();
	return geo;
}
function addShadowCasters(root) {
	const sets = [];
	root.traverse((o) => {
		const parts = o.children.filter(plainCaster);
		if (parts.length > 1) sets.push({
			parent: o,
			parts
		});
	});
	for (const { parent, parts } of sets) {
		const caster = new ShadowCaster(mergePositions(parts), CASTER_MATERIAL);
		caster.name = parent.name + "_shadow";
		caster.castShadow = true;
		caster.receiveShadow = false;
		caster.userData.shadowCaster = true;
		parent.add(caster);
		for (const p of parts) p.castShadow = false;
	}
}
function splitTwoSided(root) {
	const split = /* @__PURE__ */ new Map();
	root.traverse((o) => {
		const m = o;
		if (!m.isMesh || Array.isArray(m.material)) return;
		const mat = m.material;
		if (!mat.transparent || mat.side !== 2 || mat.forceSinglePass) return;
		let pair = split.get(mat);
		if (!pair) {
			const back = mat.clone(), front = mat.clone();
			back.side = 1;
			front.side = 0;
			split.set(mat, pair = [back, front]);
		}
		const g = m.geometry;
		const n = g.index ? g.index.count : g.attributes.position.count;
		g.clearGroups();
		g.addGroup(0, n, 0);
		g.addGroup(0, n, 1);
		m.material = pair;
	});
}
var CarLibrary = class {
	templates = /* @__PURE__ */ new Map();
	lods = /* @__PURE__ */ new Map();
	restLength = null;
	async load(slugs = CAR_SLUGS) {
		const loader = new GLTFLoader();
		loader.setMeshoptDecoder(MeshoptDecoder);
		const asked = new URLSearchParams(location.search).get("q");
		const low = (asked === "low" || asked === "medium" || asked === "high" ? asked : liveTier.value) === "low";
		const read = async (file) => {
			const gltf = await loader.loadAsync(`${ASSETS}cars/${file}.glb`);
			const size = new Box3().setFromObject(gltf.scene).getSize(new Vector3());
			const done = /* @__PURE__ */ new Map();
			const one = (mat) => {
				let f = done.get(mat);
				if (!f) {
					f = finish(mat, low);
					if (!f.transparent) f.side = 2;
					done.set(mat, f);
				}
				return f;
			};
			gltf.scene.traverse((o) => {
				const m = o;
				if (m.isMesh) {
					m.castShadow = true;
					m.receiveShadow = false;
					m.material = Array.isArray(m.material) ? m.material.map(one) : one(m.material);
				}
			});
			addShadowCasters(gltf.scene);
			splitTwoSided(gltf.scene);
			return {
				scene: gltf.scene,
				length: size.z,
				width: size.x,
				height: size.y
			};
		};
		await Promise.all(slugs.map(async (slug) => {
			try {
				const file = slug === CAR_SLUGS[0] && CAR_FILE && /^[\w-]+$/.test(CAR_FILE) ? CAR_FILE : slug;
				this.templates.set(slug, await read(file));
			} catch (e) {
				console.warn("car model failed to load:", slug, e);
			}
			if (EXACT.has(slug)) try {
				this.lods.set(slug, await read(`${slug}-lod`));
			} catch {}
		}));
	}
	has(slug) {
		return this.templates.has(slug);
	}
	get loaded() {
		const known = CAR_SLUGS.filter((s) => this.templates.has(s));
		return [...known, ...[...this.templates.keys()].filter((k) => !known.includes(k))];
	}
	rest(car) {
		if (!this.restLength) {
			const w = new World();
			const c = w.addCar(0, car.config);
			c.place(0, 0, 17, 0);
			w.ballGone = true;
			for (let i = 0; i < 240; i++) w.step();
			this.restLength = c.wheels.map((x) => x.suspensionLength);
			this.restHeight = c.body.pos.z;
		}
		return this.restLength;
	}
	restHeight = 17 * CM;
	make(car, slug, paint, prepare, lod = false) {
		const t = (lod && !CAR_FILE ? this.lods.get(slug) : void 0) ?? this.templates.get(slug);
		if (!t) return null;
		const rest = this.rest(car);
		const cfg = car.config;
		const root = new Group();
		const model = t.scene.clone(true);
		const mats = /* @__PURE__ */ new Map();
		const painted = [];
		const tint = (colour) => {
			for (const p of painted) if (isDarkPaint(p.name)) darkShade(colour, p.color);
			else deepShade(colour, p.color);
		};
		model.traverse((o) => {
			const m = o;
			if (!m.isMesh || m.userData.shadowCaster) return;
			const swap = (mat) => {
				let c = mats.get(mat);
				if (!c) {
					c = mat.clone();
					if (isPaint(c.name)) painted.push(c);
					const kind = studioKind(c);
					if (kind) studio(c, kind);
					if (prepare && !c.isMeshBasicMaterial) prepare(c);
					if (kind === "coat") shadeCoat(c);
					mats.set(mat, c);
				}
				return c;
			};
			m.material = Array.isArray(m.material) ? m.material.map(swap) : swap(m.material);
		});
		tint(paint);
		root.userData.setPaint = tint;
		const lenses = [];
		for (const c of mats.values()) {
			const sm = c;
			if (sm.isMeshStandardMaterial && sm.name.startsWith("thruster")) lenses.push({
				m: sm,
				base: sm.emissive.clone()
			});
		}
		const lit = new Color();
		root.userData.setHoles = (level, hot, r, g, b) => {
			if (!lenses.length) return;
			lit.setRGB(r, g, b).lerp(WHITE_HOT, .85 * hot);
			for (const { m, base } of lenses) {
				m.emissive.copy(base).lerp(lit, Math.min(1, level * 1.4));
				m.emissiveIntensity = THRUSTER_INTENSITY + level * 5.5;
			}
		};
		root.userData.hasHoles = lenses.length > 0;
		const L = cfg.hitboxSize[0] * .01;
		const W = cfg.hitboxSize[1] * .01;
		const boxTop = this.restHeight * .5 + (cfg.hitboxOffset[2] + cfg.hitboxSize[2] / 2) * .01;
		const exact = EXACT.has(slug);
		const k = exact ? 1 : L * 1.045 / t.length;
		const clamp = (v) => Math.min(1.15, Math.max(.9, v));
		const ax = exact ? 1 : clamp(W * .82 / (t.width * k));
		const ay = exact ? 1 : clamp(boxTop * .965 / (t.height * k));
		model.scale.set(k, k, k);
		const bodyNode = model.getObjectByName("body");
		if (bodyNode) {
			bodyNode.scale.set(bodyNode.scale.x * ax, bodyNode.scale.y * ay, bodyNode.scale.z);
			bodyNode.position.set(bodyNode.position.x * ax, bodyNode.position.y * ay, bodyNode.position.z);
		}
		model.position.set(0, -this.restHeight * .5, exact ? 0 : (cfg.hitboxOffset[0] - cfg.hitboxSize[0] * .09) * .01);
		root.add(model);
		const names = [
			"wheel_fr",
			"wheel_fl",
			"wheel_rr",
			"wheel_rl"
		];
		const steer = [];
		for (let i = 0; i < 4; i++) {
			const node = model.getObjectByName(names[i]);
			if (!node) return null;
			node.rotation.order = "YXZ";
			node.position.x *= ax;
			const wb = new Box3().setFromObject(node);
			const radius = Math.max(.01, (wb.max.y - wb.min.y) / 2);
			node.userData.base = node.position.clone();
			node.userData.rest = rest[i];
			node.userData.modelScaleY = k;
			node.userData.radius = radius;
			node.userData.model = true;
			steer.push(node);
			const caliper = node.children.find((c) => c.name.endsWith("_caliper"));
			if (caliper) {
				const pivot = new Group();
				node.add(pivot);
				pivot.add(caliper);
				caliper.castShadow = false;
				caliper.onBeforeRender = () => {
					pivot.rotation.x = -node.rotation.x;
					pivot.updateMatrix();
					pivot.matrixWorld.multiplyMatrices(node.matrixWorld, pivot.matrix);
					caliper.matrixWorld.multiplyMatrices(pivot.matrixWorld, caliper.matrix);
				};
			}
		}
		return {
			root,
			body: model.getObjectByName("body") ?? model,
			steer
		};
	}
};
//#endregion
export { CAR_SLUGS, CarLibrary, PLAYABLE_CARS, TEAM_PAINT };
