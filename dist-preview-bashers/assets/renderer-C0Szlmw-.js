import { An as Vector3, Bt as OctahedronGeometry, Cn as TorusGeometry, Dt as Matrix4, E as ConeGeometry, F as DirectionalLight, Ht as PerspectiveCamera, Kt as Points, Ot as Mesh, Q as IcosahedronGeometry, W as Fog, Y as Group, Yt as Quaternion, Z as HemisphereLight, _ as BufferGeometry, _n as Sprite, an as SRGBColorSpace, d as AmbientLight, g as BufferAttribute, gn as SpotLight, h as BoxGeometry, jt as MeshLambertMaterial, k as CylinderGeometry, kn as Vector2, kt as MeshBasicMaterial, l as WebGLRenderer, mn as SphereGeometry, qt as PointsMaterial, rn as RepeatWrapping, rt as InstancedMesh, sn as Scene, v as CanvasTexture, vn as SpriteMaterial, w as Color, x as CircleGeometry, xn as TextureLoader, z as Euler } from "./index-BBKM3kX_.js";
import { p as century_lamp_default } from "./unlocks-BMuyowh_.js";
import { i as EffectComposer, n as RenderPass, r as OutputPass, t as UnrealBloomPass } from "./UnrealBloomPass-BAW3Do3N.js";
import { D as REACTOR_RADIUS, O as ROBOTS, c as KEY_COLOURS, d as roomAt } from "./MinePlay-BZYFsn6L.js";
import { n as PICKUP_COLOURS, r as paletteFor, t as DOOR_COLOURS } from "./MineRun-CCKokZ6n.js";
//#region src/games/mine/art/rock/1.webp?url
var _1_default = new URL("1-CloCLwmt.webp", import.meta.url).href;
//#endregion
//#region src/games/mine/art/rock/2.webp?url
var _2_default = new URL("2-BRW8Ebx2.webp", import.meta.url).href;
//#endregion
//#region src/games/mine/art/rock/3.webp?url
var _3_default = new URL("3-DkFR1-pa.webp", import.meta.url).href;
//#endregion
//#region src/games/mine/art/rock/4.webp?url
var _4_default = new URL("4-Dkvnx_Nq.webp", import.meta.url).href;
//#endregion
//#region src/games/mine/art/rock/5.webp?url
var _5_default = new URL("5-Dw6b2rzI.webp", import.meta.url).href;
//#endregion
//#region src/games/mine/art/rock/6.webp?url
var _6_default = new URL("6-BBELZS25.webp", import.meta.url).href;
//#endregion
//#region src/games/mine/art/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./century-lamp.webp": century_lamp_default,
	"./rock/1.webp": _1_default,
	"./rock/2.webp": _2_default,
	"./rock/3.webp": _3_default,
	"./rock/4.webp": _4_default,
	"./rock/5.webp": _5_default,
	"./rock/6.webp": _6_default
});
/** The painted rock for a mine (1 to 6), or undefined. */
function rockArt(mine) {
	return FILES[`./rock/${mine}.webp`];
}
/** The painted golden helmet lamp (Century Club look), or undefined. */
function goldLampArt() {
	return FILES["./century-lamp.webp"];
}
//#endregion
//#region src/games/mine/decor.ts
function hash$1(x, y, z, f) {
	let h = x * 374761393 + y * 668265263 + z * 2147483647 + f * 1274126177 | 0;
	h = Math.imul(h ^ h >>> 13, 1274126177);
	return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
/** How thick the glow-worms are on the ceilings: most mines a few, the glow-worm caves a starry sky. */
function decorFor(level, wormShare, crystalsPerRoom = 7) {
	const { nx, ny, nz, solid } = level;
	const isSolid = (x, y, z) => x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz || solid[x + nx * (y + ny * z)] === 1;
	const crystals = [];
	for (const room of level.rooms) {
		if (room.index === level.start) continue;
		let placed = 0;
		for (let t = 0; t < 60 && placed < crystalsPerRoom; t++) {
			const a = hash$1(room.cx, room.cy, room.cz, t * 3);
			const b = hash$1(room.cx, room.cy, room.cz, t * 3 + 1);
			const c = hash$1(room.cx, room.cy, room.cz, t * 3 + 2);
			const x = room.cx - room.hx + Math.floor(a * (room.hx * 2 + 1));
			const y = room.cy - room.hy + Math.floor(b * (room.hy * 2 + 1));
			const z = room.cz - room.hz + (c < .65 ? 0 : Math.floor(c * room.hz));
			if (isSolid(x, y, z)) continue;
			const below = isSolid(x, y, z - 1);
			const wall = [
				[
					1,
					0,
					0
				],
				[
					-1,
					0,
					0
				],
				[
					0,
					1,
					0
				],
				[
					0,
					-1,
					0
				]
			].find(([dx, dy]) => isSolid(x + dx, y + dy, z));
			if (!below && !wall) continue;
			const edge = Math.abs(x - room.cx) >= room.hx - 1 || Math.abs(y - room.cy) >= room.hy - 1;
			if (below && !edge && !wall) continue;
			const [ox, oy, oz] = wall && (!below || c > .8) ? [
				-wall[0],
				-wall[1],
				0
			] : [
				0,
				0,
				1
			];
			const px = x + .5 - ox * .45, py = y + .5 - oy * .45, pz = z + .5 - oz * .45;
			crystals.push({
				x: px,
				y: pz,
				z: -py,
				nx: ox,
				ny: oz,
				nz: -oy,
				r: hash$1(x, y, z, 9)
			});
			placed++;
		}
	}
	const worms = [];
	if (wormShare > 0) for (let z = 1; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
		if (isSolid(x, y, z) || !isSolid(x, y, z + 1)) continue;
		for (let k = 0; k < 2; k++) {
			if (hash$1(x, y, z, 20 + k) >= wormShare) continue;
			const u = hash$1(x, y, z, 30 + k), v = hash$1(x, y, z, 40 + k);
			worms.push({
				x: x + u,
				y: z + .98,
				z: -(y + v),
				nx: 0,
				ny: -1,
				nz: 0,
				r: hash$1(x, y, z, 50 + k)
			});
		}
	}
	return {
		crystals,
		worms
	};
}
//#endregion
//#region src/games/mine/walls.ts
/**
* The mine's walls as triangles: only the faces of rock that touch open space, in flat colours, grouped in chunks
* (one per room of the coarse grid) so the screen can skip the ones out of view. No three.js in here, so it can be tested.
*
* Positions are already in the screen's own directions: the rules' x is across, y is forward and z is up, and the picture
* uses x across, y up and z towards the viewer, so (x, y, z) in the mine becomes (x, z, −y).
*/
/** A small repeatable shake of a number, from 0 up to 1. */
function hash(x, y, z, f) {
	let h = x * 374761393 + y * 668265263 + z * 2147483647 + f * 1274126177 | 0;
	h = Math.imul(h ^ h >>> 13, 1274126177);
	return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
/** How bright a face looks by the way it faces: floors are lightest, ceilings darkest. */
var SHADE = {
	zp: 1,
	zn: .5,
	xp: .82,
	xn: .82,
	yp: .66,
	yn: .66
};
function buildWalls(level, palette) {
	const S = 18;
	const { nx, ny, nz } = level;
	const [rx, ry, rz] = level.recipe.dims;
	const isSolid = (x, y, z) => x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz || level.solid[x + nx * (y + ny * z)] === 1;
	const out = [];
	for (let k = 0; k < rz; k++) for (let j = 0; j < ry; j++) for (let i = 0; i < rx; i++) {
		const pos = [];
		const nor = [];
		const col = [];
		const uv = [];
		let faces = 0;
		for (let z = k * S; z < (k + 1) * S; z++) for (let y = j * S; y < (j + 1) * S; y++) for (let x = i * S; x < (i + 1) * S; x++) {
			if (isSolid(x, y, z)) continue;
			const roomIndex = roomAt(level, x + .5, y + .5, z + .5);
			const inRoom = roomIndex >= 0;
			const base = inRoom ? palette.room : palette.tunnel;
			let warm = 0;
			if (inRoom) {
				const room = level.rooms[roomIndex];
				const ddx = (x - room.cx) / (room.hx + 1), ddy = (y - room.cy) / (room.hy + 1), ddz = (z - room.cz) / (room.hz + 1);
				warm = Math.max(0, 1 - Math.sqrt(ddx * ddx + ddy * ddy + ddz * ddz) / 1.6);
			}
			const tint = inRoom ? [
				1 + .45 * warm,
				1 + .3 * warm,
				1 + .08 * warm
			] : [
				.94,
				.98,
				1.06
			];
			for (let axis = 0; axis < 3; axis++) for (const sign of [1, -1]) {
				if (!isSolid(x + (axis === 0 ? sign : 0), y + (axis === 1 ? sign : 0), z + (axis === 2 ? sign : 0))) continue;
				const cell = [
					x,
					y,
					z
				];
				const plane = cell[axis] + (sign > 0 ? 1 : 0);
				const u = (axis + 1) % 3;
				const v = (axis + 2) % 3;
				const corner = (du, dv) => {
					const p = [
						0,
						0,
						0
					];
					p[axis] = plane;
					p[u] = cell[u] + du;
					p[v] = cell[v] + dv;
					return [
						p[0],
						p[2],
						-p[1]
					];
				};
				const a = corner(0, 0);
				let b = corner(1, 0);
				const c = corner(1, 1);
				let d = corner(0, 1);
				const n = [
					0,
					0,
					0
				];
				n[axis] = -sign;
				const nScreen = [
					n[0],
					n[2],
					-n[1]
				];
				const cx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
				const cy = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
				const cz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
				if (cx * nScreen[0] + cy * nScreen[1] + cz * nScreen[2] < 0) [b, d] = [d, b];
				const shade = SHADE[`${"xyz"[axis]}${-sign > 0 ? "p" : "n"}`] * (.92 + .16 * hash(x, y, z, axis * 2 + (sign > 0 ? 1 : 0)));
				const r = Math.min(1, base[0] * shade * tint[0]);
				const g = Math.min(1, base[1] * shade * tint[1]);
				const bl = Math.min(1, base[2] * shade * tint[2]);
				for (const p of [
					a,
					b,
					c,
					a,
					c,
					d
				]) {
					const sa = (axis + 1) % 3, sb = (axis + 2) % 3;
					const screen = (k) => k === 0 ? p[0] : k === 1 ? -p[2] : p[1];
					uv.push(screen(sa) / 4, screen(sb) / 4);
					pos.push(p[0], p[1], p[2]);
					nor.push(nScreen[0], nScreen[1], nScreen[2]);
					col.push(r, g, bl);
				}
				faces++;
			}
		}
		out.push({
			i,
			j,
			k,
			faces,
			positions: new Float32Array(pos),
			normals: new Float32Array(nor),
			colors: new Float32Array(col),
			uvs: new Float32Array(uv),
			centre: [
				(i + .5) * S,
				(k + .5) * S,
				-((j + .5) * S)
			]
		});
	}
	return out.filter((c) => c.faces > 0);
}
//#endregion
//#region src/games/mine/renderer.ts
/**
* Draws a Mine Runner run with three.js: flat-coloured low-poly walls, doors, keys, robots, pickups, pads, the reactor,
* the exit, shots and sparks. Loaded only when someone starts a level (the run screen imports this file lazily), so the rest
* of the site stays quick. Nothing here changes the rules: it only reads the run's state, and draws smoothly between steps.
*
* The rules' x is across, y is forward and z is up. The picture uses x across, y up and z towards the viewer, so a spot
* (x, y, z) in the mine is drawn at (x, z, −y).
*/
var CHASE_UP = .75;
/** It looks at a point this far ahead of the ship, so the middle of the screen is where the shots go. */
var CHASE_AHEAD = 10;
/** The camera stays this far out of the rock. */
var CHASE_MARGIN = .3;
/** Closer than this, the ship is hidden (it would fill the screen). */
var CHASE_MIN_SHOW = 1.3;
var v3 = (x, y, z) => new Vector3(x, z, -y);
var lerp = (a, b, t) => a + (b - a) * t;
function basic(colour, opacity = 1) {
	return new MeshBasicMaterial({
		color: colour,
		transparent: opacity < 1,
		opacity,
		depthWrite: opacity >= 1
	});
}
function lit(colour, emissive = 0, intensity = .4) {
	return new MeshLambertMaterial({
		color: colour,
		emissive,
		emissiveIntensity: intensity,
		flatShading: true
	});
}
function createView(canvas, session, options) {
	const level = session.world.level;
	const palette = paletteFor(level.recipe.id);
	const less = options.lessMotion;
	const renderer = new WebGLRenderer({
		canvas,
		antialias: false,
		powerPreference: "high-performance"
	});
	let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
	renderer.setPixelRatio(pixelRatio);
	renderer.setClearColor(palette.fog, 1);
	const scene = new Scene();
	scene.fog = new Fog(palette.fog, 7, 58);
	const camera = new PerspectiveCamera(85, 1, .08, 90);
	scene.add(camera);
	scene.add(new AmbientLight(11844822, 1));
	scene.add(new HemisphereLight(16773590, 2764602, .45));
	const lamp = new DirectionalLight(16774368, 2.4);
	lamp.position.set(.4, .8, .6);
	camera.add(lamp);
	camera.add(lamp.target);
	lamp.target.position.set(0, 0, -3);
	const owned = [];
	const own = (thing) => {
		owned.push(thing);
		return thing;
	};
	const headlamp = new SpotLight(16773328, 7, 34, .9, 1, 1.6);
	scene.add(headlamp);
	scene.add(headlamp.target);
	const ship = new Group();
	{
		const hull = own(lit(14212582, 2240580, .3));
		const dark = own(lit(2831428));
		const glowMat = own(basic(8382719));
		const body = new Mesh(own(new ConeGeometry(.2, .75, 6)), hull);
		body.rotation.x = -Math.PI / 2;
		ship.add(body);
		const wing = new Mesh(own(new BoxGeometry(.9, .05, .3)), hull);
		wing.position.set(0, -.02, .18);
		ship.add(wing);
		for (const side of [-1, 1]) {
			const pod = new Mesh(own(new BoxGeometry(.12, .12, .38)), dark);
			pod.position.set(side * .42, 0, .2);
			ship.add(pod);
			const engine = new Mesh(own(new CircleGeometry(.055, 8)), glowMat);
			engine.position.set(side * .42, 0, .4);
			ship.add(engine);
		}
		const canopy = new Mesh(own(new SphereGeometry(.11, 8, 6)), own(lit(3108342, 3108342, .6)));
		canopy.position.set(0, .09, -.02);
		canopy.scale.set(1, .7, 1.6);
		ship.add(canopy);
	}
	const goldColour = new Color(16761395);
	const normalColour = headlamp.color.clone();
	const goldLamp = new Group();
	{
		const art = goldLampArt();
		if (art) new TextureLoader().load(art, (tex) => {
			tex.colorSpace = SRGBColorSpace;
			const spr = new Sprite(own(new SpriteMaterial({
				map: tex,
				transparent: true
			})));
			spr.scale.setScalar(.34);
			goldLamp.add(spr);
			owned.push(tex);
			goldLamp.children.forEach((c) => c !== spr && (c.visible = false));
		});
		const cup = new Mesh(own(new CylinderGeometry(.07, .04, .09, 10)), own(basic(16761395)));
		cup.rotation.x = Math.PI / 2;
		const bulb = new Mesh(own(new SphereGeometry(.055, 8, 6)), own(basic(16773552)));
		bulb.position.z = -.06;
		goldLamp.add(cup, bulb);
		goldLamp.position.set(0, .13, -.28);
		goldLamp.visible = false;
		ship.add(goldLamp);
	}
	ship.scale.setScalar(.8);
	scene.add(ship);
	const shipPos = new Vector3();
	const chasePos = new Vector3();
	const chaseWant = new Vector3();
	let chaseReady = false;
	const solidAt = (sx, sy, sz) => {
		const x = Math.floor(sx), y = Math.floor(-sz), z = Math.floor(sy);
		if (x < 0 || y < 0 || z < 0 || x >= level.nx || y >= level.ny || z >= level.nz) return true;
		const idx = x + level.nx * (y + level.ny * z);
		const door = level.doorAt[idx];
		return level.solid[idx] === 1 || door >= 0 && session.state.doorsOpen[door] === 0;
	};
	/** The furthest spot from `from` towards `to` that stays out of the rock (a short march along the line). */
	const clearTo = (from, to, out) => {
		const d = tmp2.copy(to).sub(from);
		const len = d.length();
		const steps = Math.max(1, Math.ceil(len / .1));
		let ok = 0;
		for (let i = 1; i <= steps; i++) {
			const k = i / steps;
			if (solidAt(from.x + d.x * k, from.y + d.y * k, from.z + d.z * k)) break;
			ok = k;
		}
		const keep = ok >= 1 ? 1 : Math.max(0, ok * len - CHASE_MARGIN) / (len || 1);
		return out.copy(from).addScaledVector(d, keep);
	};
	const tmp2 = new Vector3();
	const tmp2b = new Vector3();
	const chaseUp = new Vector3();
	const wallMaterial = own(new MeshLambertMaterial({ vertexColors: true }));
	for (const chunk of buildWalls(level, palette)) {
		const g = own(new BufferGeometry());
		g.setAttribute("position", new BufferAttribute(chunk.positions, 3));
		g.setAttribute("normal", new BufferAttribute(chunk.normals, 3));
		g.setAttribute("color", new BufferAttribute(chunk.colors, 3));
		g.setAttribute("uv", new BufferAttribute(chunk.uvs, 2));
		g.computeBoundingSphere();
		scene.add(new Mesh(g, wallMaterial));
	}
	const rockUrl = rockArt(palette.mine);
	if (rockUrl) new TextureLoader().load(rockUrl, (tex) => {
		tex.wrapS = RepeatWrapping;
		tex.wrapT = RepeatWrapping;
		tex.colorSpace = SRGBColorSpace;
		tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
		own(tex);
		wallMaterial.map = tex;
		wallMaterial.color.setScalar(1.7);
		wallMaterial.needsUpdate = true;
	});
	const decor = decorFor(level, palette.worms);
	const glowColour = new Color(palette.glow);
	if (decor.crystals.length) {
		const shard = own(new OctahedronGeometry(.22, 0));
		shard.scale(.7, 2.2, .7);
		shard.translate(0, .3, 0);
		const crystalMat = own(new MeshBasicMaterial({ color: glowColour.clone().multiplyScalar(1.6) }));
		const perCluster = 3;
		const crystals = new InstancedMesh(shard, crystalMat, decor.crystals.length * perCluster);
		const m = new Matrix4();
		const q = new Quaternion();
		const tilt = new Quaternion();
		const up = new Vector3(0, 1, 0);
		const out = new Vector3();
		const pos = new Vector3();
		const size = new Vector3();
		let n = 0;
		for (const c of decor.crystals) {
			out.set(c.nx, c.ny, c.nz);
			for (let k = 0; k < perCluster; k++) {
				const spin = (c.r * 7 + k * 2.1) % (Math.PI * 2);
				q.setFromUnitVectors(up, out);
				tilt.setFromEuler(new Euler((k - 1) * .45, spin, (k === 1 ? .2 : -.3) * (c.r - .5)));
				q.multiply(tilt);
				const s = (.7 + c.r * .8) * (k === 0 ? 1.25 : .8);
				size.set(s, s, s);
				pos.set(c.x + (k - 1) * .18, c.y, c.z + (k * 7 % 3 - 1) * .15);
				m.compose(pos, q, size);
				crystals.setMatrixAt(n++, m);
			}
		}
		crystals.instanceMatrix.needsUpdate = true;
		crystals.computeBoundingSphere();
		scene.add(crystals);
	}
	let wormMat = null;
	if (decor.worms.length) {
		const g = own(new BufferGeometry());
		const p = new Float32Array(decor.worms.length * 3);
		decor.worms.forEach((w, i) => p.set([
			w.x,
			w.y,
			w.z
		], i * 3));
		g.setAttribute("position", new BufferAttribute(p, 3));
		wormMat = own(new PointsMaterial({
			color: new Color(10482943).multiplyScalar(1.5),
			size: .09,
			sizeAttenuation: true,
			transparent: true,
			opacity: .95,
			depthWrite: false,
			blending: 2
		}));
		scene.add(new Points(g, wormMat));
	}
	const DUST = less ? 0 : 140;
	const DUST_BOX = 8;
	const dustSeed = new Float32Array(DUST * 3).map(() => Math.random() * DUST_BOX);
	const dustPos = new Float32Array(DUST * 3);
	const dustGeo = own(new BufferGeometry());
	dustGeo.setAttribute("position", new BufferAttribute(dustPos, 3));
	const dustMat = own(new PointsMaterial({
		color: 16773584,
		size: .018,
		transparent: true,
		opacity: .5,
		depthWrite: false
	}));
	const dust = new Points(dustGeo, dustMat);
	dust.frustumCulled = false;
	if (DUST) scene.add(dust);
	const composer = new EffectComposer(renderer);
	composer.addPass(new RenderPass(scene, camera));
	const bloom = new UnrealBloomPass(new Vector2(256, 256), .6, .4, .92);
	composer.addPass(bloom);
	composer.addPass(new OutputPass());
	let bloomOn = true;
	const doorMeshes = [];
	const doorGlow = [];
	for (const door of level.doors) {
		const group = new Group();
		let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
		for (const idx of door.blocks) {
			const x = idx % level.nx;
			const y = Math.floor(idx / level.nx) % level.ny;
			const z = Math.floor(idx / (level.nx * level.ny));
			x0 = Math.min(x0, x);
			x1 = Math.max(x1, x + 1);
			y0 = Math.min(y0, y);
			y1 = Math.max(y1, y + 1);
			z0 = Math.min(z0, z);
			z1 = Math.max(z1, z + 1);
		}
		const colour = DOOR_COLOURS[door.kind];
		const mat = own(lit(colour, colour, .5));
		doorGlow.push(mat);
		const slab = new Mesh(own(new BoxGeometry(x1 - x0 - .04, z1 - z0 - .04, y1 - y0 - .04)), mat);
		group.add(slab);
		const trim = own(lit(2042167));
		const dx = x1 - x0, dy = z1 - z0, dz = y1 - y0;
		const lock = new Mesh(own(new BoxGeometry(dx > 1 ? .7 : .18, dy > 1 ? .7 : .18, dz > 1 ? .7 : .18)), trim);
		group.add(lock);
		group.position.set((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2);
		scene.add(group);
		doorMeshes.push(group);
	}
	const gateGroup = new Group();
	scene.add(gateGroup);
	let gateSprites = [];
	const numberTexture = (value) => {
		const canvas = document.createElement("canvas");
		canvas.width = 128;
		canvas.height = 128;
		const c = canvas.getContext("2d");
		if (c) {
			c.fillStyle = "rgba(15, 32, 60, 0.85)";
			c.beginPath();
			c.roundRect(6, 6, 116, 116, 22);
			c.fill();
			c.lineWidth = 7;
			c.strokeStyle = "#7ee8ff";
			c.stroke();
			c.fillStyle = "#ffffff";
			c.textAlign = "center";
			c.textBaseline = "middle";
			const text = String(value);
			c.font = `bold ${text.length > 4 ? 40 : text.length > 3 ? 50 : 64}px system-ui, sans-serif`;
			c.fillText(text, 64, 68);
		}
		return new CanvasTexture(canvas);
	};
	const keyGroups = level.keys.map((key) => {
		const g = new Group();
		const m = own(basic(DOOR_COLOURS[key.colour]));
		const ring = new Mesh(own(new TorusGeometry(.28, .09, 6, 12)), m);
		ring.position.y = .4;
		const shaft = new Mesh(own(new BoxGeometry(.12, .7, .12)), m);
		const tooth = new Mesh(own(new BoxGeometry(.3, .12, .12)), m);
		tooth.position.set(.15, -.25, 0);
		const tooth2 = tooth.clone();
		tooth2.position.set(.12, -.05, 0);
		g.add(ring, shaft, tooth, tooth2);
		g.scale.setScalar(1.15);
		const p = v3(key.x, key.y, key.z);
		g.position.copy(p);
		scene.add(g);
		return g;
	});
	const pickupGeos = {
		shield: own(new IcosahedronGeometry(.34, 0)),
		energy: own(new OctahedronGeometry(.4, 0)),
		missiles: own(new ConeGeometry(.28, .75, 5))
	};
	const pickupMeshes = level.pickups.map((p) => {
		const m = new Mesh(pickupGeos[p.kind], own(basic(PICKUP_COLOURS[p.kind])));
		m.position.copy(v3(p.x, p.y, p.z));
		scene.add(m);
		return m;
	});
	const padGlow = own(new MeshBasicMaterial({
		color: 16777215,
		transparent: true,
		opacity: .22,
		depthWrite: false
	}));
	const padMeshes = level.pads.map((p) => {
		const g = new Group();
		const colour = PICKUP_COLOURS[p.kind];
		const ring = new Mesh(own(new TorusGeometry(1.1, .12, 6, 20)), own(basic(colour)));
		ring.rotation.x = Math.PI / 2;
		const disc = new Mesh(own(new CylinderGeometry(1, 1, .06, 20)), own(basic(colour, .35)));
		const beam = new Mesh(own(new CylinderGeometry(.1, .1, 2.2, 6)), padGlow);
		beam.position.y = 1.1;
		g.add(ring, disc, beam);
		g.position.copy(v3(p.x, p.y, p.z));
		scene.add(g);
		return {
			g,
			ring,
			disc
		};
	});
	const reactor = new Group();
	const coreMat = own(lit(16742955, 16734746, 1));
	const core = new Mesh(own(new IcosahedronGeometry(REACTOR_RADIUS, 1)), coreMat);
	const cageMat = own(new MeshBasicMaterial({
		color: 16767392,
		wireframe: true
	}));
	const cage = new Mesh(own(new IcosahedronGeometry(REACTOR_RADIUS * 1.35, 0)), cageMat);
	const lockMat = own(new MeshBasicMaterial({
		color: 6742271,
		transparent: true,
		opacity: .28,
		depthWrite: false
	}));
	const lockShell = new Mesh(own(new IcosahedronGeometry(REACTOR_RADIUS * 1.75, 1)), lockMat);
	reactor.add(core, cage, lockShell);
	reactor.position.copy(v3(level.reactor.x, level.reactor.y, level.reactor.z));
	scene.add(reactor);
	const exit = new Group();
	const exitMat = own(new MeshBasicMaterial({
		color: 3526783,
		transparent: true,
		opacity: .25,
		depthWrite: false
	}));
	const exitRing = new Mesh(own(new TorusGeometry(2, .14, 6, 28)), exitMat);
	exitRing.rotation.x = Math.PI / 2;
	const exitBeam = new Mesh(own(new CylinderGeometry(.35, .35, 5, 8)), exitMat);
	exit.add(exitRing, exitBeam);
	exit.position.copy(v3(level.exit.x, level.exit.y, level.exit.z));
	scene.add(exit);
	const robotColour = {
		drone: 8359856,
		hunter: 12088892,
		turret: 7824538,
		brute: 9067080
	};
	const eyeOff = own(basic(8018474));
	const eyeOn = own(basic(16726832));
	const robots = session.state.robots.map((r) => {
		const g = new Group();
		const body = own(lit(robotColour[r.type]));
		const radius = ROBOTS[r.type].radius;
		if (r.type === "drone") {
			g.add(new Mesh(own(new OctahedronGeometry(radius, 0)), body));
			const fin = new Mesh(own(new BoxGeometry(radius * 2.4, .06, radius * .5)), body);
			g.add(fin);
		} else if (r.type === "hunter") {
			const cone = new Mesh(own(new ConeGeometry(radius, radius * 2.1, 6)), body);
			cone.rotation.x = Math.PI / 2;
			g.add(cone);
			const wing = new Mesh(own(new BoxGeometry(radius * 2.5, .07, radius * .7)), body);
			wing.position.z = -radius * .5;
			g.add(wing);
		} else if (r.type === "brute") {
			g.add(new Mesh(own(new BoxGeometry(radius * 1.5, radius * 1.1, radius * 1.7)), body));
			const track = own(lit(3879728));
			for (const side of [-1, 1]) {
				const t2 = new Mesh(own(new BoxGeometry(radius * .45, radius * .7, radius * 2)), track);
				t2.position.set(side * radius * .95, -radius * .35, 0);
				g.add(t2);
			}
			const drill = new Mesh(own(new ConeGeometry(radius * .4, radius * .9, 6)), own(lit(13222584)));
			drill.rotation.x = Math.PI / 2;
			drill.position.z = radius * 1.3;
			g.add(drill);
		} else {
			g.add(new Mesh(own(new BoxGeometry(radius * 1.6, radius * .9, radius * 1.6)), body));
			g.add(new Mesh(own(new SphereGeometry(radius * .7, 8, 6)), body));
			const barrel = new Mesh(own(new CylinderGeometry(.1, .12, radius * 1.4, 6)), own(lit(3880274)));
			barrel.rotation.x = Math.PI / 2;
			barrel.position.z = radius * .8;
			g.add(barrel);
		}
		const eye = new Mesh(own(new SphereGeometry(Math.max(.14, radius * .25), 8, 6)), eyeOff);
		eye.position.z = radius * (r.type === "hunter" ? 1.05 : .8);
		g.add(eye);
		g.position.copy(v3(r.x, r.y, r.z));
		scene.add(g);
		return {
			g,
			eye
		};
	});
	const laserGeo = own(new BoxGeometry(.07, .07, 1));
	const laserMat = own(basic(7336959));
	const missileGeo = own(new ConeGeometry(.16, .7, 6));
	const missileMat = own(basic(16754237));
	const boltGeo = own(new SphereGeometry(.2, 6, 5));
	const boltMat = own(basic(16734794));
	const pools = {
		lasers: [],
		missiles: [],
		bolts: []
	};
	function take(list, used, make) {
		if (!list[used]) {
			const m = make();
			scene.add(m);
			list.push(m);
		}
		list[used].visible = true;
		return list[used];
	}
	const sparkGeo = own(new BoxGeometry(.1, .1, .1));
	const sparkMats = [
		own(basic(16765803)),
		own(basic(16742971)),
		own(basic(16777215))
	];
	const sparks = [];
	const flashGeo = own(new SphereGeometry(1, 10, 8));
	const flashMat = own(new MeshBasicMaterial({
		color: 16756810,
		transparent: true,
		opacity: .8,
		depthWrite: false
	}));
	const flashes = [];
	function burst(x, y, z, count, speed, size) {
		const p = v3(x, y, z);
		const n = less ? Math.ceil(count / 3) : count;
		for (let i = 0; i < n; i++) {
			const mesh = new Mesh(sparkGeo, sparkMats[i % 3]);
			mesh.position.copy(p);
			scene.add(mesh);
			const a = Math.random() * Math.PI * 2;
			const b = Math.random() * 2 - 1;
			const c = Math.sqrt(1 - b * b);
			const s = speed * (.4 + Math.random() * .8);
			sparks.push({
				mesh,
				vx: Math.cos(a) * c * s,
				vy: b * s,
				vz: Math.sin(a) * c * s,
				life: .55 + Math.random() * .3,
				max: .85
			});
		}
		const f = new Mesh(flashGeo, flashMat);
		f.position.copy(p);
		scene.add(f);
		flashes.push({
			mesh: f,
			age: 0,
			size
		});
	}
	const tmp = new Vector3();
	const lookAtPoint = new Vector3();
	let clock = 0;
	let highlighted = null;
	let lastWidth = 1;
	let lastHeight = 1;
	function dropSpark(i) {
		scene.remove(sparks[i].mesh);
		sparks.splice(i, 1);
	}
	return {
		draw(alpha, seconds) {
			const s = session.state;
			const p = session.prev;
			clock += seconds;
			const t = clock;
			shipPos.copy(v3(lerp(p.px, s.px, alpha), lerp(p.py, s.py, alpha), lerp(p.pz, s.pz, alpha)));
			const f = v3(lerp(p.fx, s.fx, alpha), lerp(p.fy, s.fy, alpha), lerp(p.fz, s.fz, alpha)).normalize();
			const u = v3(lerp(p.ux, s.ux, alpha), lerp(p.uy, s.uy, alpha), lerp(p.uz, s.uz, alpha)).normalize();
			const behind = (options.view?.() ?? "cockpit") === "behind";
			ship.visible = behind;
			if (behind) {
				ship.position.copy(shipPos);
				ship.up.copy(u);
				ship.lookAt(tmp.copy(shipPos).sub(f));
				clearTo(shipPos, tmp2b.copy(shipPos).addScaledVector(u, CHASE_UP), chaseUp);
				clearTo(chaseUp, tmp2b.copy(chaseUp).addScaledVector(f, -2.3), chaseWant);
				if (!chaseReady || seconds > .5) chasePos.copy(chaseWant);
				else chasePos.lerp(chaseWant, 1 - Math.exp(-11 * seconds));
				clearTo(shipPos, chasePos, chasePos);
				chaseReady = true;
				ship.visible = chasePos.distanceTo(shipPos) > CHASE_MIN_SHOW;
				camera.position.copy(chasePos);
				camera.up.copy(u);
				lookAtPoint.copy(shipPos).addScaledVector(f, CHASE_AHEAD);
				camera.lookAt(lookAtPoint);
			} else {
				chaseReady = false;
				camera.position.copy(shipPos);
				camera.up.copy(u);
				lookAtPoint.copy(shipPos).add(f);
				camera.lookAt(lookAtPoint);
			}
			if (DUST) {
				const half = DUST_BOX / 2;
				for (let i = 0; i < DUST; i++) for (let a = 0; a < 3; a++) {
					const base = a === 0 ? shipPos.x : a === 1 ? shipPos.y : shipPos.z;
					const local = ((dustSeed[i * 3 + a] + t * (a === 1 ? -.05 : .03) - base) % DUST_BOX + DUST_BOX) % DUST_BOX - half;
					dustPos[i * 3 + a] = base + local;
				}
				dustGeo.attributes.position.needsUpdate = true;
			}
			if (wormMat && !less) wormMat.opacity = .8 + .15 * Math.sin(t * 1.3);
			const gold = options.goldLamp?.() === true;
			goldLamp.visible = gold;
			headlamp.color.copy(gold ? goldColour : normalColour);
			headlamp.position.copy(shipPos);
			headlamp.target.position.copy(shipPos).addScaledVector(f, 6);
			session.world.level.doors.forEach((d, i) => {
				doorMeshes[i].visible = s.doorsOpen[i] === 0;
				const near = highlighted && highlighted.kind === "door" && highlighted.id === d.id;
				doorGlow[i].emissiveIntensity = near ? .9 + (less ? 0 : .4 * Math.sin(t * 6)) : .5;
			});
			level.keys.forEach((k, i) => {
				const c = KEY_COLOURS.indexOf(k.colour);
				keyGroups[i].visible = s.keys[c] === 0;
				if (!less) keyGroups[i].rotation.y = t * 1.6;
				keyGroups[i].position.y = k.z + (less ? 0 : .12 * Math.sin(t * 2 + i));
			});
			level.pickups.forEach((pk, i) => {
				pickupMeshes[i].visible = s.pickupsTaken[i] === 0;
				if (!less) {
					pickupMeshes[i].rotation.y = t * 1.8 + i;
					pickupMeshes[i].position.y = pk.z + .1 * Math.sin(t * 2.4 + i);
				}
			});
			level.pads.forEach((pad, n) => {
				const used = s.padsUsed[n] >= 2;
				const near = highlighted && highlighted.kind === "pad" && highlighted.id === pad.id;
				padMeshes[n].ring.visible = !used;
				padMeshes[n].disc.visible = !used;
				padMeshes[n].g.children[2].visible = !used;
				padMeshes[n].g.scale.setScalar(near && !less ? 1 + .06 * Math.sin(t * 7) : 1);
			});
			exit.visible = s.reactorDown === 1;
			if (s.reactorDown) {
				coreMat.color.setHex(3815994);
				coreMat.emissive.setHex(0);
				cageMat.color.setHex(5592405);
				exitMat.opacity = .55 + (less ? 0 : .2 * Math.sin(t * 5));
			} else {
				const hurt = 1 - s.reactorHp / 160;
				coreMat.emissiveIntensity = .8 + hurt * .8 + (less ? 0 : .25 * Math.sin(t * 3));
				exitMat.opacity = .18;
			}
			lockShell.visible = s.reactorLock > 0 && !s.reactorDown;
			if (lockShell.visible) lockMat.opacity = (highlighted && highlighted.kind === "reactor" ? .4 : .24) + (less ? 0 : .08 * Math.sin(t * 4));
			if (!less) {
				reactor.rotation.y = t * .5;
				core.rotation.x = t * .7;
				exit.rotation.y = t * .4;
			}
			s.robots.forEach((r, i) => {
				const g = robots[i].g;
				g.visible = r.alive === 1;
				if (!r.alive) return;
				g.position.set(lerp(p.robots[i * 3], r.x, alpha), lerp(p.robots[i * 3 + 2], r.z, alpha), -lerp(p.robots[i * 3 + 1], r.y, alpha));
				if (r.alert) g.lookAt(shipPos);
				else if (!less) g.rotation.y += seconds * .6;
				robots[i].eye.material = r.alert ? eyeOn : eyeOff;
			});
			let lasers = 0, missiles = 0, bolts = 0;
			for (const shot of s.shots) {
				const back = 1 - alpha;
				const x = shot.x - shot.vx * back;
				const y = shot.y - shot.vy * back;
				const z = shot.z - shot.vz * back;
				let mesh;
				if (shot.k === 0) mesh = take(pools.lasers, lasers++, () => new Mesh(laserGeo, laserMat));
				else if (shot.k === 1) mesh = take(pools.missiles, missiles++, () => new Mesh(missileGeo, missileMat));
				else mesh = take(pools.bolts, bolts++, () => new Mesh(boltGeo, boltMat));
				mesh.position.copy(v3(x, y, z));
				if (shot.k !== 2) {
					tmp.copy(v3(shot.vx, shot.vy, shot.vz)).add(mesh.position);
					mesh.lookAt(tmp);
					if (shot.k === 1) mesh.rotateX(Math.PI / 2);
				}
			}
			for (let i = lasers; i < pools.lasers.length; i++) pools.lasers[i].visible = false;
			for (let i = missiles; i < pools.missiles.length; i++) pools.missiles[i].visible = false;
			for (let i = bolts; i < pools.bolts.length; i++) pools.bolts[i].visible = false;
			for (let i = sparks.length - 1; i >= 0; i--) {
				const sp = sparks[i];
				sp.life -= seconds;
				if (sp.life <= 0) {
					dropSpark(i);
					continue;
				}
				sp.mesh.position.x += sp.vx * seconds;
				sp.mesh.position.y += sp.vy * seconds;
				sp.mesh.position.z += sp.vz * seconds;
				sp.mesh.scale.setScalar(Math.max(.1, sp.life / sp.max));
			}
			for (let i = flashes.length - 1; i >= 0; i--) {
				const fl = flashes[i];
				fl.age += seconds;
				const k = fl.age / .28;
				if (k >= 1) {
					scene.remove(fl.mesh);
					flashes.splice(i, 1);
					continue;
				}
				fl.mesh.scale.setScalar(fl.size * (less ? .8 : .3 + k));
			}
			flashMat.opacity = .7;
			if (bloomOn) composer.render(seconds);
			else renderer.render(scene, camera);
		},
		resize(width, height) {
			lastWidth = Math.max(1, Math.floor(width));
			lastHeight = Math.max(1, Math.floor(height));
			renderer.setSize(lastWidth, lastHeight, false);
			composer.setPixelRatio(pixelRatio);
			composer.setSize(lastWidth, lastHeight);
			camera.aspect = lastWidth / lastHeight;
			camera.fov = camera.aspect < 1 ? 96 : 85;
			camera.updateProjectionMatrix();
		},
		react(events) {
			for (const e of events) if (e.kind === "robot-down") burst(e.x, e.y, e.z, 18, 4.5, 1.6);
			else if (e.kind === "boom") burst(e.x, e.y, e.z, 22, 5.5, 2.6);
			else if (e.kind === "reactor-hit") burst(level.reactor.x, level.reactor.y, level.reactor.z, 4, 3, .8);
			else if (e.kind === "reactor-down") burst(level.reactor.x, level.reactor.y, level.reactor.z, 40, 8, 4);
		},
		highlight(kind, id) {
			highlighted = kind ? {
				kind,
				id
			} : null;
		},
		showGate(panels) {
			for (const sprite of gateSprites) {
				gateGroup.remove(sprite);
				sprite.material.map?.dispose();
				sprite.material.dispose();
			}
			gateSprites = [];
			for (const p of panels ?? []) {
				const sprite = new Sprite(new SpriteMaterial({
					map: numberTexture(p.value),
					transparent: true,
					depthTest: false
				}));
				sprite.renderOrder = 10;
				sprite.scale.set(1.15, 1.15, 1);
				sprite.position.copy(v3(p.x, p.y, p.z));
				gateGroup.add(sprite);
				gateSprites.push(sprite);
			}
		},
		stats() {
			return {
				calls: renderer.info.render.calls,
				triangles: renderer.info.render.triangles,
				pixelRatio
			};
		},
		setQuality(ratio) {
			if (bloomOn && ratio < pixelRatio) {
				bloomOn = false;
				return pixelRatio;
			}
			pixelRatio = Math.min(Math.max(ratio, .5), Math.min(window.devicePixelRatio || 1, 1.5));
			renderer.setPixelRatio(pixelRatio);
			renderer.setSize(lastWidth, lastHeight, false);
			composer.setPixelRatio(pixelRatio);
			composer.setSize(lastWidth, lastHeight);
			return pixelRatio;
		},
		dispose() {
			for (const sprite of gateSprites) {
				sprite.material.map?.dispose();
				sprite.material.dispose();
			}
			for (const sp of sparks) scene.remove(sp.mesh);
			for (const thing of owned) thing.dispose();
			bloom.dispose();
			composer.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
		}
	};
}
//#endregion
export { createView };
