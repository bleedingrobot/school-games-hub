import { t as seeded } from "./seededRandom-BjQa-DaJ.js";
import { T as GIRDER_WARN_STEPS, bt as carById } from "./config-g9syuZYi.js";
import { b as VERGE, w as spotAt } from "./items-CN2UkQxX.js";
import { An as Vector3, Cn as TorusGeometry, E as ConeGeometry, F as DirectionalLight, H as Float32BufferAttribute, Ht as PerspectiveCamera, I as DodecahedronGeometry, Kt as Points, Nt as MeshStandardMaterial, Ot as Mesh, Pt as MirroredRepeatWrapping, W as Fog, Wt as PlaneGeometry, Y as Group, Z as HemisphereLight, _ as BufferGeometry, an as SRGBColorSpace, bn as Texture, cn as ShaderMaterial, g as BufferAttribute, gt as LineSegments, h as BoxGeometry, in as RingGeometry, k as CylinderGeometry, kn as Vector2, kt as MeshBasicMaterial, l as WebGLRenderer, mn as SphereGeometry, mt as LineBasicMaterial, pt as Line, rn as RepeatWrapping, sn as Scene, v as CanvasTexture, w as Color, x as CircleGeometry } from "./index-BBKM3kX_.js";
import { i as EffectComposer, n as RenderPass, r as OutputPass, t as UnrealBloomPass } from "./UnrealBloomPass-BAW3Do3N.js";
import { n as SWING_R, r as hazardNow, t as flameOf } from "./IronPlay-CPs4n90_.js";
import { t as buildCar } from "./cars-DMWLS5CO.js";
//#region src/games/iron/arenaFx.ts
/**
* The arena games' extras in the 3D race (docs/IRON-PLAN.md, section 6; shared/iron/arena.ts): in Flag Raid each team's base
* is a red or blue gate across the road with its flag beside it while it is home, a carried flag flies above its carrier,
* and every car has a small team marker. Derby and Free-for-all need nothing extra (the HUD keeps their score).
*/
var TEAM_COLOURS = ["#ff3b30", "#2f8dff"];
/** The sample nearest a distance along the lap. */
function sampleAt(T, s) {
	let best = 0;
	for (let i = 0; i < T.n; i++) if (Math.abs(T.s[i] - s) < Math.abs(T.s[best] - s)) best = i;
	return best;
}
function makeFlag(colour) {
	const g = new Group();
	const pole = new Mesh(new CylinderGeometry(.07, .07, 3.2, 6), new MeshStandardMaterial({
		color: "#d9d9d9",
		metalness: .6,
		roughness: .4
	}));
	pole.position.y = 1.6;
	const cloth = new Mesh(new PlaneGeometry(1.6, 1), new MeshStandardMaterial({
		color: colour,
		emissive: colour,
		emissiveIntensity: .55,
		side: 2
	}));
	cloth.position.set(.8, 2.65, 0);
	g.add(pole, cloth);
	return g;
}
function createArenaFx(scene, w) {
	const A = w.arena;
	if (!A || A.mode !== "flag") return null;
	const T = w.track;
	const homes = [];
	const carried = [];
	for (let t = 0; t < 2; t++) {
		const i = sampleAt(T, A.base[t]);
		const half = T.w[i] + 1.2;
		const colour = TEAM_COLOURS[t];
		const mat = new MeshStandardMaterial({
			color: colour,
			emissive: colour,
			emissiveIntensity: .35
		});
		const heading = Math.atan2(T.dz[i], T.dx[i]);
		for (const side of [-1, 1]) {
			const p = spotAt(T, i, side * half);
			const post = new Mesh(new BoxGeometry(.5, 6, .5), mat);
			post.position.set(p.x, p.y + 3, p.z);
			scene.add(post);
		}
		const mid = spotAt(T, i, 0);
		const bar = new Mesh(new BoxGeometry(.6, .8, half * 2 + .5), mat);
		bar.position.set(mid.x, mid.y + 6, mid.z);
		bar.rotation.y = -heading;
		scene.add(bar);
		const home = makeFlag(colour);
		const hp = spotAt(T, i, half + 1.5);
		home.position.set(hp.x, hp.y, hp.z);
		scene.add(home);
		homes.push(home);
		const flying = makeFlag(colour);
		flying.visible = false;
		scene.add(flying);
		carried.push(flying);
	}
	const markers = w.cars.map((_, k) => {
		const m = new Mesh(new ConeGeometry(.35, .6, 4), new MeshBasicMaterial({
			color: TEAM_COLOURS[A.team[k]],
			toneMapped: false
		}));
		m.rotation.x = Math.PI;
		scene.add(m);
		return m;
	});
	return { draw(world, carAt, t, follow) {
		const S = world.arena;
		if (!S) return;
		for (let team = 0; team < 2; team++) {
			const carrier = S.flag[team];
			homes[team].visible = carrier < 0;
			carried[team].visible = carrier >= 0;
			if (carrier >= 0) {
				const p = carAt(carrier);
				carried[team].position.set(p.x, p.y + 1.4, p.z);
				carried[team].rotation.y = t * 3;
			}
		}
		world.cars.forEach((c, k) => {
			const p = carAt(k);
			markers[k].visible = k !== follow && !c.out && c.tow <= 0;
			markers[k].position.set(p.x, p.y + 3.4 + Math.sin(t * 4 + k) * .15, p.z);
		});
	} };
}
//#endregion
//#region src/games/iron/hazardFx.ts
/**
* Draws the tracks' timed hazards (shared/iron/hazards.ts) from the same `hazardNow` the physics uses, so what you see
* is what hits you: the Scrapyard's presses (rise, shudder, SLAM) and magnet crane (glows and pulls), the Foundry's
* ladles (tip, then pour a glowing column) and belts (scrolling arrows), the Canyon's rockfalls (a shadow that darkens,
* then a rock drops) and the Docks' container swinging across the road on its crane.
*/
var STRIPES = () => {
	const c = document.createElement("canvas");
	c.width = 64;
	c.height = 64;
	const g = c.getContext("2d");
	if (g) {
		g.fillStyle = "#1b1b1b";
		g.fillRect(0, 0, 64, 64);
		g.fillStyle = "#f2b705";
		for (let x = -64; x < 128; x += 32) {
			g.beginPath();
			g.moveTo(x, 0);
			g.lineTo(x + 16, 0);
			g.lineTo(x + 80, 64);
			g.lineTo(x + 64, 64);
			g.fill();
		}
	}
	const t = new CanvasTexture(c);
	t.wrapS = t.wrapT = RepeatWrapping;
	t.colorSpace = SRGBColorSpace;
	return t;
};
function createHazardFx(scene, T, patch, beltTex) {
	const drawn = [];
	let follow = 0;
	const stripes = STRIPES();
	const stripeMat = new MeshBasicMaterial({
		map: stripes,
		transparent: true,
		opacity: .55,
		depthWrite: false
	});
	const steel = new MeshStandardMaterial({
		color: "#3a3d42",
		metalness: .75,
		roughness: .4
	});
	const yellow = new MeshStandardMaterial({
		color: "#d9a400",
		metalness: .5,
		roughness: .5
	});
	const hot = new Color("#ff7a1a");
	const dust = new Color("#c9925e");
	const spark = new Color("#ffcf5a");
	const blue = new Color("#7cc8ff");
	/** A point `d` m right of the zone's middle, `along` m on down the road. */
	const at = (h, d, along = 0) => {
		const mid = (h.dMin + h.dMax) / 2;
		return new Vector3(h.x - h.az * (d - mid) + h.ax * along, h.y, h.z + h.ax * (d - mid) + h.az * along);
	};
	const yaw = (h) => -Math.atan2(h.az, h.ax);
	/** The zone painted on the road (warning stripes or belt arrows). */
	const zone = (h, mat) => {
		const group = new Group();
		for (let i = h.from; i !== h.to; i = (i + 1) % T.n) group.add(new Mesh(patch(T, i, h.dMin, h.dMax, .05), mat));
		scene.add(group);
		return group;
	};
	/** Two posts and a beam over the road across the zone. */
	const gantry = (h, height) => {
		const g = new Group();
		const span = T.w[h.from] + 1.5;
		for (const s of [-1, 1]) {
			const post = new Mesh(new BoxGeometry(.6, height, .6), yellow);
			post.position.set(0, height / 2, s * span);
			g.add(post);
		}
		const beam = new Mesh(new BoxGeometry(1, 1, span * 2 + .6), yellow);
		beam.position.y = height;
		g.add(beam);
		const p = at(h, 0);
		g.position.set(p.x, h.y, p.z);
		g.rotation.y = yaw(h);
		scene.add(g);
		return g;
	};
	T.hazards.forEach((h, n) => {
		const wide = h.dMax - h.dMin;
		if (h.kind === "crusher") {
			zone(h, stripeMat);
			gantry(h, 9);
			const press = new Mesh(new BoxGeometry(h.length, 2.2, wide), steel);
			const face = new Mesh(new BoxGeometry(h.length + .1, .5, wide + .1), stripeMat.clone());
			face.material.opacity = 1;
			face.position.y = -1.1;
			press.add(face);
			const p = at(h, (h.dMin + h.dMax) / 2);
			press.position.set(p.x, h.y + 6, p.z);
			press.rotation.y = yaw(h);
			scene.add(press);
			let was = false;
			drawn.push({
				h,
				n,
				update(_w, now, t, kit) {
					let y = 6.5;
					if (now.active) y = 1.1;
					else if (now.phase < 24) y = 1.1 + 5.4 * now.phase / 24;
					const shudder = !now.active && now.warn > .8 ? Math.sin(t * 60) * .12 : 0;
					press.position.set(p.x + shudder, h.y + y, p.z);
					if (now.active && !was) {
						kit.burst(p.x, h.y + .4, p.z, 18, spark, 9, .5, .35);
						kit.burst(p.x, h.y + .4, p.z, 8, dust, 3, 1, 1.6, true);
					}
					was = now.active;
				}
			});
		} else if (h.kind === "magnet") {
			zone(h, stripeMat);
			gantry(h, 10);
			const glow = new MeshBasicMaterial({
				color: "#2a3a48",
				toneMapped: false
			});
			const magnet = new Mesh(new CylinderGeometry(2.4, 2.4, 1, 16), glow);
			const side = h.power >= 0 ? (h.dMin + h.dMax) / 2 + wide * .35 : (h.dMin + h.dMax) / 2 - wide * .35;
			const p = at(h, side);
			magnet.position.set(p.x, h.y + 8.2, p.z);
			scene.add(magnet);
			drawn.push({
				h,
				n,
				update(_w, now, t, kit) {
					glow.color.set(now.active ? "#3aa0ff" : now.warn > .8 && Math.sin(t * 20) > 0 ? "#1d5b8c" : "#2a3a48");
					magnet.rotation.y = t * (now.active ? 3 : .4);
					if (now.active && Math.random() < .6) {
						const q = at(h, h.dMin + Math.random() * wide, (Math.random() - .5) * h.length);
						kit.trail(q.x, h.y + 1 + Math.random() * 6, q.z, blue, .35, .5);
					}
				}
			});
		} else if (h.kind === "pour") {
			zone(h, stripeMat);
			const p = at(h, (h.dMin + h.dMax) / 2);
			const ladle = new Group();
			const pot = new Mesh(new CylinderGeometry(2, 1.5, 2.4, 12, 1, true), steel);
			ladle.add(pot);
			const melt = new Mesh(new CircleGeometry(1.9, 12), new MeshBasicMaterial({
				color: "#ff8a1a",
				toneMapped: false
			}));
			melt.rotation.x = -Math.PI / 2;
			melt.position.y = 1;
			ladle.add(melt);
			ladle.position.set(p.x, h.y + 10, p.z);
			ladle.rotation.y = yaw(h);
			scene.add(ladle);
			const hook = new Mesh(new CylinderGeometry(.08, .08, 14, 4), steel);
			hook.position.set(p.x, h.y + 18, p.z);
			scene.add(hook);
			const columnMat = new MeshBasicMaterial({
				color: "#ff9a2a",
				toneMapped: false,
				transparent: true,
				opacity: .95
			});
			const column = new Mesh(new CylinderGeometry(wide * .3, wide * .42, 9, 12, 1, true), columnMat);
			column.position.set(p.x, h.y + 4.5, p.z);
			scene.add(column);
			const puddle = new Mesh(new CircleGeometry(wide * .55, 16), new MeshBasicMaterial({
				color: "#ff6a00",
				toneMapped: false,
				transparent: true
			}));
			puddle.rotation.x = -Math.PI / 2;
			puddle.position.set(p.x, h.y + .08, p.z);
			scene.add(puddle);
			drawn.push({
				h,
				n,
				update(_w, now, t, kit) {
					const tip = now.active ? .9 : now.warn > .7 ? (now.warn - .7) / .3 * .9 : 0;
					ladle.rotation.z = tip;
					column.visible = now.active;
					column.scale.set(1 + Math.sin(t * 30) * .05, 1, 1 + Math.cos(t * 27) * .05);
					const pm = puddle.material;
					pm.opacity = now.active ? .95 : Math.max(0, .6 - (now.phase - h.on) / 40);
					puddle.visible = pm.opacity > .02;
					if (now.active && Math.random() < .8) kit.burst(p.x, h.y + .3, p.z, 2, hot, 6, .5, .35);
				}
			});
		} else if (h.kind === "belt") {
			const tex = beltTex.clone();
			tex.needsUpdate = true;
			const mat = new MeshBasicMaterial({
				map: tex,
				toneMapped: false,
				color: h.power > 0 ? "#7dff9a" : "#ff6a5a",
				transparent: true,
				opacity: .85
			});
			if (h.power < 0) tex.repeat.y = -1;
			zone(h, mat);
			drawn.push({
				h,
				n,
				update(_w, _now, t) {
					tex.offset.y = -t * (h.power > 0 ? 1.6 : -1.6);
				}
			});
		} else if (h.kind === "rock") {
			const shadowMat = new MeshBasicMaterial({
				color: "#000000",
				transparent: true,
				opacity: 0,
				depthWrite: false
			});
			const shadow = new Mesh(new CircleGeometry(2.4, 16), shadowMat);
			shadow.rotation.x = -Math.PI / 2;
			scene.add(shadow);
			const rock = new Mesh(new DodecahedronGeometry(1.7, 0), new MeshStandardMaterial({
				color: "#9a5a38",
				roughness: 1,
				flatShading: true
			}));
			scene.add(rock);
			let landed = -1;
			drawn.push({
				h,
				n,
				update(w, now, t, kit) {
					const p = at(h, now.d);
					const fallFrom = h.on - 15;
					shadow.position.set(p.x, h.y + .06, p.z);
					shadowMat.opacity = now.active ? .5 : now.phase >= h.on * .4 && now.phase < h.on ? .15 + .4 * ((now.phase - h.on * .4) / (h.on * .6)) : 0;
					shadow.visible = shadowMat.opacity > 0;
					if (now.phase >= fallFrom && now.phase < h.on) {
						rock.visible = true;
						const f = (now.phase - fallFrom) / 15;
						rock.position.set(p.x, h.y + 1.2 + 28 * (1 - f * f), p.z);
					} else if (now.active) {
						rock.visible = true;
						rock.position.set(p.x, h.y + 1.2, p.z);
						if (landed !== now.cycle) {
							landed = now.cycle;
							kit.burst(p.x, h.y + .5, p.z, 16, dust, 5, 1.2, 2, true);
							const me = w.cars[follow];
							if (me && Math.hypot(me.x - p.x, me.z - p.z) < 25) kit.shake(.6);
						}
					} else rock.visible = false;
					rock.rotation.set(t * 2, t * 1.3, 0);
					if (now.phase >= h.on + 8 && now.phase < h.on + 8 + 1) kit.burst(p.x, h.y + .5, p.z, 10, dust, 3, 1, 1.5, true);
				}
			});
		} else {
			gantry(h, 14).scale.set(1, 1, 1.15);
			const box = new Mesh(new BoxGeometry(SWING_R * 2.2, 2.6, SWING_R * 1.9), new MeshStandardMaterial({
				color: "#1f6fb2",
				metalness: .3,
				roughness: .6
			}));
			scene.add(box);
			const cable = new Mesh(new CylinderGeometry(.07, .07, 1, 4), steel);
			scene.add(cable);
			const top = at(h, (h.dMin + h.dMax) / 2);
			drawn.push({
				h,
				n,
				update(_w, now) {
					const p = at(h, now.d);
					box.position.set(p.x, h.y + 1.6, p.z);
					box.rotation.y = yaw(h);
					const mx = (p.x + top.x) / 2;
					const mz = (p.z + top.z) / 2;
					const dx = top.x - p.x;
					const dz = top.z - p.z;
					const len = Math.hypot(dx, 11, dz);
					cable.position.set(mx, h.y + 3 + 11 / 2, mz);
					cable.scale.set(1, len, 1);
					cable.lookAt(top.x, h.y + 14, top.z);
					cable.rotateX(Math.PI / 2);
				}
			});
		}
	});
	return { draw(w, t, kit, followK) {
		follow = followK;
		for (const d of drawn) d.update(w, hazardNow(w, d.n), t, kit);
	} };
}
//#endregion
//#region src/games/iron/scenery.ts
/**
* The scenery outside each track's walls (docs/IRON-PLAN.md, section 5), built from simple shapes and merged where it
* can be (one draw call for every crushed car, rock or girder): the Scrapyard's crushed-car stacks, containers, cranes
* and floodlights; the Steel Foundry's chimneys, glowing furnaces and pipes; Desert Canyon's red mesas, boulders and
* cacti; Night Docks' container stacks, gantry cranes, lamps and the harbour water. Never near the road.
*/
function mergeAll(geos) {
	let count = 0;
	for (const g of geos) count += g.index ? g.index.count : g.attributes.position.count;
	const pos = new Float32Array(count * 3);
	const col = new Float32Array(count * 3);
	let o = 0;
	for (const g0 of geos) {
		const g = g0.index ? g0.toNonIndexed() : g0;
		pos.set(g.attributes.position.array, o * 3);
		col.set(g.attributes.color.array, o * 3);
		o += g.attributes.position.count;
	}
	const out = new BufferGeometry();
	out.setAttribute("position", new BufferAttribute(pos, 3));
	out.setAttribute("color", new BufferAttribute(col, 3));
	out.computeVertexNormals();
	return out;
}
var colourGeo = (g, col) => {
	const c = new Color(col);
	const arr = new Float32Array(g.attributes.position.count * 3);
	for (let i = 0; i < arr.length; i += 3) [arr[i], arr[i + 1], arr[i + 2]] = [
		c.r,
		c.g,
		c.b
	];
	g.setAttribute("color", new BufferAttribute(arr, 3));
	g.deleteAttribute("uv");
	return g;
};
/** The track's middle and how far it reaches from there. */
function trackMiddle(T) {
	let cx = 0;
	let cz = 0;
	for (let i = 0; i < T.n; i++) {
		cx += T.x[i] / T.n;
		cz += T.z[i] / T.n;
	}
	let reach = 0;
	for (let i = 0; i < T.n; i++) reach = Math.max(reach, Math.hypot(T.x[i] - cx, T.z[i] - cz));
	return {
		cx,
		cz,
		reach
	};
}
function buildScenery(scene, T, theme, container, night) {
	const rand = seeded(7);
	const merged = [];
	const pick = (list) => list[Math.floor(rand() * list.length)];
	const clear = (x, z, r) => {
		for (let i = 0; i < T.n; i += 3) {
			const lim = T.w[i] + VERGE + r + 2;
			if ((T.x[i] - x) ** 2 + (T.z[i] - z) ** 2 < lim * lim) return false;
		}
		return true;
	};
	const steel = new MeshStandardMaterial({
		color: theme === "docks" ? "#c9a227" : "#d9a400",
		metalness: .6,
		roughness: .45
	});
	const dark = new MeshStandardMaterial({
		color: "#2f3237",
		metalness: .7,
		roughness: .45
	});
	const lampMat = new MeshBasicMaterial({
		color: night ? "#ffe6a8" : "#fff4cf",
		toneMapped: false
	});
	const glowMat = new MeshBasicMaterial({
		color: "#ff7a1a",
		toneMapped: false
	});
	const containerMat = (col) => new MeshStandardMaterial({
		color: col,
		map: container,
		roughness: .6
	});
	const box = (w, h, d, x, y, z, ry, col) => {
		const g = new BoxGeometry(w, h, d);
		g.rotateY(ry);
		g.translate(x, y, z);
		merged.push(colourGeo(g, col));
	};
	const lamp = (x, z, h) => {
		const pole = new Mesh(new CylinderGeometry(.25, .35, h, 6), theme === "docks" ? dark : steel);
		pole.position.set(x, h / 2, z);
		scene.add(pole);
		const head = new Mesh(new BoxGeometry(2.4, 1.2, 1.2), lampMat);
		head.position.set(x, h + .3, z);
		scene.add(head);
	};
	/** A spot `out` m beyond the wall beside a random sample, or null if something is there. */
	const spot = (minOut, spread, r) => {
		const i = Math.floor(rand() * T.n);
		const side = rand() < .5 ? -1 : 1;
		const out = T.w[i] + VERGE + minOut + rand() * spread;
		const x = T.x[i] - T.dz[i] * side * out;
		const z = T.z[i] + T.dx[i] * side * out;
		return clear(x, z, r) ? {
			x,
			z,
			i
		} : null;
	};
	let placed = 0;
	const want = theme === "canyon" ? 120 : 140;
	for (let tries = 0; tries < 1e3 && placed < want; tries++) {
		const kind = rand();
		if (theme === "scrapyard") {
			if (kind < .55) {
				const p = spot(5, 30, 3);
				if (!p) continue;
				const levels = 2 + Math.floor(rand() * 4);
				for (let l = 0; l < levels; l++) {
					const g = new BoxGeometry(3.6, 1, 1.9);
					g.rotateY(rand() * .4 - .2 + (rand() < .5 ? 0 : Math.PI / 2));
					g.rotateZ(rand() * .08 - .04);
					g.translate(p.x + rand() * .6 - .3, .5 + l * 1, p.z + rand() * .6 - .3);
					merged.push(colourGeo(g, pick([
						"#7a3b1f",
						"#8e5a2b",
						"#5b4a3a",
						"#6b2f2f",
						"#4a5a5f",
						"#7f6a3a"
					])));
				}
			} else if (kind < .75) {
				const p = spot(5, 30, 7);
				if (!p) continue;
				const m = new Mesh(new BoxGeometry(12, 2.6, 2.5), containerMat(pick([
					"#c0392b",
					"#1f6fb2",
					"#2e8b57",
					"#e67e22"
				])));
				m.position.set(p.x, 1.3 + (rand() < .3 ? 2.6 : 0), p.z);
				m.rotation.y = rand() * Math.PI;
				scene.add(m);
			} else if (kind < .85) {
				const p = spot(5, 30, 4);
				if (!p) continue;
				lamp(p.x, p.z, 16);
			} else if (kind < .92) {
				const p = spot(8, 30, 10);
				if (!p) continue;
				const tower = new Mesh(new BoxGeometry(1.4, 26, 1.4), steel);
				tower.position.set(p.x, 13, p.z);
				scene.add(tower);
				const a = rand() * Math.PI * 2;
				const jib = new Mesh(new BoxGeometry(22, 1.1, 1.1), steel);
				jib.position.set(p.x + Math.cos(a) * 7, 26, p.z + Math.sin(a) * 7);
				jib.rotation.y = -a;
				scene.add(jib);
				const magnet = new Mesh(new CylinderGeometry(1.6, 1.6, .8, 12), dark);
				magnet.position.set(p.x + Math.cos(a) * 15, 13.6, p.z + Math.sin(a) * 15);
				scene.add(magnet);
			} else {
				const p = spot(6, 30, 6);
				if (!p) continue;
				const g = new ConeGeometry(4 + rand() * 4, 3 + rand() * 4, 7);
				g.translate(p.x, 1.5, p.z);
				merged.push(colourGeo(g, pick([
					"#7a3b1f",
					"#5b4a3a",
					"#6b2f2f",
					"#7f6a3a"
				])));
			}
		} else if (theme === "foundry") {
			if (kind < .2) {
				const p = spot(12, 60, 6);
				if (!p) continue;
				const h = 26 + rand() * 22;
				const r = 1.8 + rand() * 1.4;
				const g = new CylinderGeometry(r * .8, r, h, 10);
				g.translate(p.x, h / 2, p.z);
				merged.push(colourGeo(g, pick([
					"#5a3a30",
					"#4a3a36",
					"#62423a"
				])));
				const band = new CylinderGeometry(r * .83, r * .85, 1.6, 10);
				band.translate(p.x, h * .85, p.z);
				merged.push(colourGeo(band, "#b8321e"));
				const mouth = new Mesh(new CylinderGeometry(r * .7, r * .7, .4, 10), glowMat);
				mouth.position.set(p.x, h + .1, p.z);
				scene.add(mouth);
			} else if (kind < .42) {
				const p = spot(6, 35, 8);
				if (!p) continue;
				const w = 10 + rand() * 8;
				const h = 7 + rand() * 6;
				const ry = rand() * Math.PI;
				box(w, h, 9, p.x, h / 2, p.z, ry, pick([
					"#3e3936",
					"#4b4440",
					"#3a3230"
				]));
				box(w * 1.02, .6, 9.4, p.x, h, p.z, ry, "#2a2523");
				const win = new Mesh(new BoxGeometry(w * .8, 1.2, 9.2), glowMat);
				win.position.set(p.x, h * .62, p.z);
				win.rotation.y = ry;
				scene.add(win);
			} else if (kind < .62) {
				const p = spot(5, 30, 4);
				if (!p) continue;
				const ry = rand() * Math.PI;
				for (let l = 0; l < 2 + Math.floor(rand() * 3); l++) box(7, .5, .6, p.x + rand() * .4, .3 + l * .55, p.z + l % 2 * .7, ry + rand() * .1, pick([
					"#6a6e74",
					"#7a5a48",
					"#585c62"
				]));
			} else if (kind < .8) {
				const p = spot(6, 40, 6);
				if (!p) continue;
				const ry = rand() * Math.PI;
				const pipe = new CylinderGeometry(.7, .7, 16, 8);
				pipe.rotateZ(Math.PI / 2);
				pipe.rotateY(ry);
				pipe.translate(p.x, 5, p.z);
				merged.push(colourGeo(pipe, pick(["#8a8f96", "#a0553a"])));
				for (const s of [-6, 6]) box(.5, 5, .5, p.x + Math.cos(ry) * s, 2.5, p.z - Math.sin(ry) * s, ry, "#3a3d42");
			} else if (kind < .9) {
				const p = spot(5, 30, 4);
				if (!p) continue;
				lamp(p.x, p.z, 15);
			} else {
				const p = spot(6, 30, 6);
				if (!p) continue;
				const g = new ConeGeometry(4 + rand() * 4, 3 + rand() * 3, 7);
				g.translate(p.x, 1.5, p.z);
				merged.push(colourGeo(g, pick(["#2e2a28", "#3a3230"])));
			}
		} else if (theme === "canyon") {
			if (kind < .3) {
				const p = spot(18, 110, 20);
				if (!p) continue;
				const r = 10 + rand() * 22;
				const h = 14 + rand() * 40;
				const g = new CylinderGeometry(r * .85, r, h, 7);
				g.rotateY(rand() * Math.PI);
				g.translate(p.x, h / 2, p.z);
				merged.push(colourGeo(g, pick([
					"#a8502e",
					"#b85c34",
					"#94462a",
					"#c06a3c"
				])));
				const cap = new CylinderGeometry(r * .88, r * .86, 2.5, 7);
				cap.translate(p.x, h - 1, p.z);
				merged.push(colourGeo(cap, "#d08050"));
			} else if (kind < .55) {
				const p = spot(4, 30, 3);
				if (!p) continue;
				const r = 1 + rand() * 2.5;
				const g = new DodecahedronGeometry(r, 0);
				g.scale(1, .7, 1);
				g.translate(p.x, r * .5, p.z);
				merged.push(colourGeo(g, pick([
					"#9a5a38",
					"#8a5030",
					"#b0704a"
				])));
			} else if (kind < .8) {
				const p = spot(4, 35, 2);
				if (!p) continue;
				const h = 3 + rand() * 3;
				const t = new CylinderGeometry(.35, .4, h, 6);
				t.translate(p.x, h / 2, p.z);
				merged.push(colourGeo(t, "#4f7a3a"));
				for (const s of rand() < .5 ? [1] : [1, -1]) {
					const a = new CylinderGeometry(.25, .25, 1.6, 6);
					a.translate(p.x + s * .8, h * .55 + .6, p.z);
					merged.push(colourGeo(a, "#4f7a3a"));
					const j = new CylinderGeometry(.25, .25, .8, 6);
					j.rotateZ(Math.PI / 2);
					j.translate(p.x + s * .5, h * .55, p.z);
					merged.push(colourGeo(j, "#4f7a3a"));
				}
			} else {
				const p = spot(3, 30, 2);
				if (!p) continue;
				const g = new ConeGeometry(1 + rand(), 1 + rand(), 6);
				g.translate(p.x, .5, p.z);
				merged.push(colourGeo(g, pick([
					"#7a6a3a",
					"#8a7a48",
					"#6a5a30"
				])));
			}
		} else if (kind < .5) {
			const p = spot(5, 30, 7);
			if (!p) continue;
			const ry = rand() < .5 ? Math.atan2(T.dz[p.i], T.dx[p.i]) : rand() * Math.PI;
			for (let l = 0; l < 1 + Math.floor(rand() * 3); l++) {
				const m = new Mesh(new BoxGeometry(12, 2.6, 2.5), containerMat(pick([
					"#c0392b",
					"#1f6fb2",
					"#2e8b57",
					"#e67e22",
					"#7d3c98",
					"#d4ac0d"
				])));
				m.position.set(p.x, 1.3 + l * 2.6, p.z);
				m.rotation.y = -ry + (rand() - .5) * .08;
				scene.add(m);
			}
		} else if (kind < .62) {
			const p = spot(10, 40, 12);
			if (!p) continue;
			const ry = rand() * Math.PI;
			for (const s of [-7, 7]) box(1.2, 30, 1.2, p.x + Math.cos(ry) * s, 15, p.z - Math.sin(ry) * s, ry, "#b8321e");
			box(18, 1.6, 1.6, p.x, 30, p.z, ry, "#b8321e");
			box(26, 1, 1, p.x + Math.sin(ry) * 4, 28, p.z + Math.cos(ry) * 4, ry + Math.PI / 2, "#8a2a18");
			const cab = new Mesh(new BoxGeometry(2, 1.6, 2), lampMat);
			cab.position.set(p.x, 27.5, p.z);
			scene.add(cab);
		} else if (kind < .85) {
			const p = spot(3, 25, 3);
			if (!p) continue;
			lamp(p.x, p.z, 12);
		} else {
			const p = spot(2, 20, 2);
			if (!p) continue;
			const g = new CylinderGeometry(.4, .5, 1, 8);
			g.translate(p.x, .5, p.z);
			merged.push(colourGeo(g, "#d4ac0d"));
		}
		placed++;
	}
	if (merged.length) {
		const mat = new MeshStandardMaterial({
			vertexColors: true,
			roughness: .85,
			metalness: .2,
			flatShading: true
		});
		scene.add(new Mesh(mergeAll(merged), mat));
	}
}
//#endregion
//#region src/games/iron/weaponFx.ts
/**
* The weapon looks for the race view (docs/IRON-PLAN.md, section 3): crates, everything flying, and what weapons do to
* cars (armour bubble, crusher press, squashed flat, tow hook cable), plus bursts, rings and shakes for each event.
* It only reads the world; renderer.ts calls it every frame. Code-built shapes, nothing to download.
*/
var C = (s) => new Color(s);
var FIRE = [
	C("#ff3b1f"),
	C("#ff9a1f"),
	C("#ffe066")
];
var OIL_COL = C("#2a1f3a");
var PURPLE = C("#c04bff");
var GREEN = C("#4dff9a");
var BLUE = C("#5ad1ff");
var MUD = C("#6b4a2a");
var STEEL = C("#c9d2dc");
function questionTexture() {
	const c = document.createElement("canvas");
	c.width = c.height = 128;
	const g = c.getContext("2d");
	const grd = g.createLinearGradient(0, 0, 128, 128);
	grd.addColorStop(0, "#ffcf3a");
	grd.addColorStop(1, "#ff7a1a");
	g.fillStyle = grd;
	g.fillRect(0, 0, 128, 128);
	g.strokeStyle = "#5a2b00";
	g.lineWidth = 10;
	g.strokeRect(5, 5, 118, 118);
	g.fillStyle = "#fff8e0";
	g.font = "bold 92px system-ui, sans-serif";
	g.textAlign = "center";
	g.textBaseline = "middle";
	g.fillText("?", 64, 70);
	const t = new CanvasTexture(c);
	t.colorSpace = SRGBColorSpace;
	return t;
}
/** A small pool of meshes: `take()` the next one each frame, `end()` hides the rest. */
function pool(scene, n, make) {
	const list = Array.from({ length: n }, () => {
		const o = make();
		o.visible = false;
		scene.add(o);
		return o;
	});
	let used = 0;
	return {
		list,
		take() {
			return used < n ? list[used++] : null;
		},
		end() {
			for (let i = used; i < n; i++) list[i].visible = false;
			used = 0;
		}
	};
}
function createWeaponFx(scene, T, cars) {
	const qTex = questionTexture();
	const crateMat = new MeshBasicMaterial({
		map: qTex,
		toneMapped: false
	});
	const crateBad = new MeshBasicMaterial({
		color: "#3a1f55",
		toneMapped: false
	});
	const crateGeo = new BoxGeometry(1.4, 1.4, 1.4);
	const crates = T.crates.map((b) => {
		const m = new Mesh(crateGeo, crateMat);
		m.position.set(b.x, b.y + 1.2, b.z);
		scene.add(m);
		return m;
	});
	const missiles = pool(scene, 16, () => {
		const g = new Group();
		const body = new Mesh(new CylinderGeometry(.18, .22, 1.4, 8), new MeshStandardMaterial({
			color: "#e6e6e6",
			metalness: .7,
			roughness: .3
		}));
		body.rotation.z = Math.PI / 2;
		const nose = new Mesh(new ConeGeometry(.2, .5, 8), new MeshBasicMaterial({
			color: "#ff2a2a",
			toneMapped: false
		}));
		nose.rotation.z = -Math.PI / 2;
		nose.position.x = .95;
		const fin = new Mesh(new BoxGeometry(.35, .6, .06), new MeshBasicMaterial({ color: "#ff2a2a" }));
		fin.position.x = -.6;
		g.add(body, nose, fin);
		return g;
	});
	const balls = pool(scene, 16, () => {
		const g = new Group();
		const ball = new Mesh(new SphereGeometry(.9, 16, 12), new MeshStandardMaterial({
			color: "#2b2b30",
			metalness: .95,
			roughness: .25
		}));
		const band = new Mesh(new TorusGeometry(.92, .07, 6, 20), new MeshBasicMaterial({
			color: "#ffb020",
			toneMapped: false
		}));
		g.add(ball, band);
		return g;
	});
	const oils = pool(scene, 40, () => {
		const g = new Group();
		const pool1 = new Mesh(new CircleGeometry(1.7, 20), new MeshStandardMaterial({
			color: "#120d18",
			metalness: 1,
			roughness: .05
		}));
		const sheen = new Mesh(new RingGeometry(.6, 1.2, 20), new MeshBasicMaterial({
			color: "#8a4dff",
			transparent: true,
			opacity: .35,
			toneMapped: false
		}));
		pool1.rotation.x = sheen.rotation.x = -Math.PI / 2;
		sheen.position.y = .01;
		g.add(pool1, sheen);
		return g;
	});
	const drones = pool(scene, 8, () => {
		const g = new Group();
		const disc = new Mesh(new CylinderGeometry(.9, .5, .35, 14), new MeshStandardMaterial({
			color: "#30363f",
			metalness: .8,
			roughness: .3
		}));
		const dome = new Mesh(new SphereGeometry(.35, 12, 8), new MeshBasicMaterial({
			color: "#4dff9a",
			toneMapped: false
		}));
		dome.position.y = .2;
		const ring = new Mesh(new TorusGeometry(1.15, .06, 6, 24), new MeshBasicMaterial({
			color: "#4dff9a",
			toneMapped: false
		}));
		ring.rotation.x = Math.PI / 2;
		const beam = new Mesh(new ConeGeometry(1.2, 4, 16, 1, true), new MeshBasicMaterial({
			color: "#4dff9a",
			transparent: true,
			opacity: .18,
			side: 2,
			depthWrite: false,
			toneMapped: false
		}));
		beam.position.y = -2.1;
		g.add(disc, dome, ring, beam);
		return g;
	});
	const girders = pool(scene, 8, () => {
		const g = new Group();
		const steel = new MeshStandardMaterial({
			color: "#d0582a",
			metalness: .7,
			roughness: .4
		});
		const web = new Mesh(new BoxGeometry(5, .9, .15), steel);
		const top = new Mesh(new BoxGeometry(5, .12, .7), steel);
		const bot = top.clone();
		top.position.y = .45;
		bot.position.y = -.45;
		g.add(web, top, bot);
		return g;
	});
	const warnings = pool(scene, 8, () => {
		const m = new Mesh(new RingGeometry(2.2, 2.8, 28), new MeshBasicMaterial({
			color: "#ff2020",
			transparent: true,
			opacity: .8,
			toneMapped: false,
			depthWrite: false
		}));
		m.rotation.x = -Math.PI / 2;
		return m;
	});
	const shields = Array.from({ length: cars }, () => {
		const m = new Mesh(new SphereGeometry(3, 20, 14), new MeshBasicMaterial({
			color: "#4dff9a",
			transparent: true,
			opacity: .22,
			depthWrite: false,
			toneMapped: false
		}));
		m.scale.set(1, .6, .75);
		m.visible = false;
		scene.add(m);
		return m;
	});
	const presses = Array.from({ length: cars }, () => {
		const g = new Group();
		const steel = new MeshStandardMaterial({
			color: "#8a9099",
			metalness: .9,
			roughness: .35
		});
		const plate = new Mesh(new BoxGeometry(3.2, .35, 2.4), steel);
		const ram = new Mesh(new CylinderGeometry(.25, .25, 1.6, 10), steel);
		ram.position.y = .9;
		const stripe = new Mesh(new BoxGeometry(3.22, .12, 2.42), new MeshBasicMaterial({
			color: "#ffd43b",
			toneMapped: false
		}));
		stripe.position.y = -.2;
		g.add(plate, ram, stripe);
		g.visible = false;
		scene.add(g);
		return g;
	});
	const cables = Array.from({ length: cars }, () => {
		const geo = new BufferGeometry().setFromPoints([new Vector3(), new Vector3()]);
		const l = new Line(geo, new LineBasicMaterial({
			color: "#fff3a0",
			toneMapped: false
		}));
		l.frustumCulled = false;
		l.visible = false;
		scene.add(l);
		return l;
	});
	const squashNow = new Float64Array(cars).fill(1);
	const rings = pool(scene, 6, () => {
		const m = new Mesh(new TorusGeometry(1, .15, 6, 40), new MeshBasicMaterial({
			color: "#5ad1ff",
			transparent: true,
			toneMapped: false,
			depthWrite: false
		}));
		m.rotation.x = Math.PI / 2;
		return m;
	});
	const ringLive = [];
	return {
		squash: (k) => squashNow[k],
		draw(w, clockT, seconds, carAt, kit, followK) {
			const st = w.step;
			const scrambled = w.scramble > st;
			crates.forEach((m, n) => {
				m.visible = w.crates[n] <= st;
				m.material = scrambled ? crateBad : crateMat;
				m.rotation.set(.4, clockT * 1.6 + n, .3);
				m.position.y = T.crates[n].y + 1.25 + Math.sin(clockT * 2.6 + n) * .22;
			});
			for (const s of w.shots) if (s.kind === "missile") {
				const o = missiles.take();
				if (!o) continue;
				o.visible = true;
				o.position.set(s.x, s.y + .3, s.z);
				o.rotation.set(0, -s.heading, 0);
				kit.trail(s.x - Math.cos(s.heading) * .9, s.y + .3, s.z - Math.sin(s.heading) * .9, FIRE[Math.random() * 3 | 0], .55, .25);
				kit.trail(s.x - Math.cos(s.heading) * 1.2, s.y + .3, s.z - Math.sin(s.heading) * 1.2, STEEL, .9, .7, true);
			} else if (s.kind === "ball") {
				const o = balls.take();
				if (!o) continue;
				o.visible = true;
				o.position.set(s.x, s.y + .9, s.z);
				o.rotation.set(0, -s.heading, -(st - s.born) * .28);
				if (Math.random() < .4) kit.trail(s.x, s.y + .1, s.z, FIRE[1], .3, .3);
			} else if (s.kind === "oil") {
				const o = oils.take();
				if (!o) continue;
				o.visible = true;
				const grow = Math.min(1, (st - s.born) / 8);
				o.position.set(s.x, s.y + .06, s.z);
				o.scale.setScalar(.3 + grow * .7);
				o.children[1].rotation.z = clockT * .6;
			} else if (s.kind === "drone") {
				const o = drones.take();
				if (!o) continue;
				o.visible = true;
				o.position.set(s.x, s.y + 1.4, s.z);
				o.rotation.y = clockT * 4;
				if (Math.random() < .5) kit.trail(s.x, s.y + 1.2, s.z, GREEN, .4, .35);
			} else if (s.kind === "girder") {
				const t = w.cars[s.target];
				const left = Math.max(0, s.until - st) / GIRDER_WARN_STEPS;
				const ring = warnings.take();
				if (ring) {
					ring.visible = true;
					ring.position.set(t.x, t.y + .08, t.z);
					ring.scale.setScalar(.8 + .25 * Math.sin(clockT * 20));
				}
				const o = girders.take();
				if (!o) continue;
				o.visible = true;
				o.position.set(t.x, t.y + 1.5 + left * left * 16, t.z);
				o.rotation.set(0, -t.heading + Math.PI / 2 + left * 1.5, left * .6);
			}
			missiles.end();
			balls.end();
			oils.end();
			drones.end();
			girders.end();
			warnings.end();
			w.cars.forEach((c, k) => {
				const at = carAt(k);
				const sh = shields[k];
				sh.visible = c.armour > 0;
				if (sh.visible) {
					sh.position.set(at.x, at.y + .9, at.z);
					sh.rotation.y = clockT * 1.5;
					sh.material.opacity = .16 + .1 * Math.sin(clockT * 8) + (c.armour < 60 && Math.sin(clockT * 25) > 0 ? .15 : 0);
				}
				const pr = presses[k];
				pr.visible = c.crush > 0;
				if (pr.visible) {
					pr.position.set(at.x, at.y + 3.1 + Math.abs(Math.sin(clockT * 6)) * .8, at.z);
					pr.rotation.y = -c.heading;
				}
				const want = c.flat > 0 ? .45 : 1;
				squashNow[k] += (want - squashNow[k]) * Math.min(1, seconds * (want < squashNow[k] ? 30 : 4));
				const cb = cables[k];
				cb.visible = c.hookLeft > 0 && c.hookTarget >= 0;
				if (cb.visible) {
					const to = carAt(c.hookTarget);
					const pos = cb.geometry.attributes.position;
					pos.setXYZ(0, at.x, at.y + 1, at.z);
					pos.setXYZ(1, to.x, to.y + 1, to.z);
					pos.needsUpdate = true;
					if (Math.random() < .5) {
						const f = Math.random();
						kit.trail(at.x + (to.x - at.x) * f, at.y + 1 + (to.y - at.y) * f, at.z + (to.z - at.z) * f, C("#fff3a0"), .25, .2);
					}
				}
				if (c.slowLeft > 0 && Math.random() < .35) kit.trail(at.x, at.y + 1.6, at.z, PURPLE, .35, .4);
				if (c.mud > 0 && k !== followK && Math.random() < .3) kit.trail(at.x, at.y + 1.3, at.z, MUD, .6, .5, true);
			});
			for (let i = ringLive.length - 1; i >= 0; i--) {
				const r = ringLive[i];
				r.age += seconds;
				if (r.age >= r.max) ringLive.splice(i, 1);
			}
			for (const r of ringLive) {
				const o = rings.take();
				if (!o) break;
				o.visible = true;
				const t = r.age / r.max;
				o.position.set(r.x, r.y + .8, r.z);
				o.scale.setScalar(1 + t * 40);
				const mat = o.material;
				mat.color.copy(r.col);
				mat.opacity = 1 - t;
			}
			rings.end();
		},
		event(e, w, kit, mine) {
			const c = e.car >= 0 ? w.cars[e.car] : null;
			const y = c ? c.y + .8 : .8;
			switch (e.kind) {
				case "crate":
					kit.burst(e.x, y + .5, e.z, 18, FIRE[2], 7, .6, .4);
					kit.burst(e.x, y + .5, e.z, 8, FIRE[1], 4, .5, .6);
					if (mine) kit.kick(.4);
					break;
				case "arm":
					if (mine) kit.kick(.3);
					break;
				case "fire":
					kit.burst(e.x, y, e.z, 10, FIRE[1], 5, .3, .45);
					if (e.power === 8) {
						ringLive.push({
							x: e.x,
							y: c?.y ?? 0,
							z: e.z,
							age: 0,
							max: .9,
							col: BLUE
						});
						kit.burst(e.x, y, e.z, 30, BLUE, 14, .6, .4);
						if (mine) kit.shake(.5);
					} else if (e.power === 5) kit.burst(e.x, y + 1, e.z, 26, PURPLE, 9, .8, .5);
					else if (e.power === 3 && mine) kit.kick(1);
					else if (e.power === 6) kit.burst(e.x, y + 2, e.z, 16, STEEL, 5, .5, .4);
					break;
				case "hit":
				case "boom":
					if (e.kind === "boom" && e.power === 7) {
						kit.burst(e.x, y, e.z, 20, GREEN, 8, .6, .45);
						break;
					}
					for (const col of FIRE) kit.burst(e.x, y, e.z, 12, col, 11, .6, .6);
					kit.burst(e.x, y, e.z, 12, STEEL, 3, 1.4, 2, true);
					if (mine) kit.shake(1);
					break;
				case "slowed":
					kit.burst(e.x, y, e.z, 10, e.power === 0 ? OIL_COL : PURPLE, 4, .5, .5, e.power === 0);
					if (mine) kit.shake(.35);
					break;
				case "armour":
					kit.burst(e.x, y, e.z, 20, GREEN, 6, .5, .4);
					break;
				case "armour-pop":
					kit.burst(e.x, y, e.z, 28, GREEN, 10, .6, .35);
					if (mine) kit.shake(.4);
					break;
				case "bounce":
					kit.burst(e.x, 1, e.z, 10, FIRE[2], 6, .35, .3);
					break;
				case "scramble":
					kit.burst(e.x, y + 1, e.z, 30, PURPLE, 12, .9, .5);
					break;
				case "mud":
					kit.burst(e.x, y + .6, e.z, 16, MUD, 5, .8, 1.2, true);
					break;
				case "hook":
					if (mine) kit.kick(.8);
					break;
				case "girder":
					ringLive.push({
						x: e.x,
						y: c?.y ?? 0,
						z: e.z,
						age: 0,
						max: .5,
						col: C("#ffb020")
					});
					kit.burst(e.x, y, e.z, 26, FIRE[2], 9, .5, .4);
					kit.burst(e.x, y, e.z, 14, C("#b99572"), 4, 1.2, 1.8, true);
					if (mine) kit.shake(1);
			}
		}
	};
}
//#endregion
//#region src/games/iron/renderer.ts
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
function snapshot(w, into) {
	const n = w.cars.length;
	const s = into ?? {
		x: new Float64Array(n),
		y: new Float64Array(n),
		z: new Float64Array(n),
		h: new Float64Array(n)
	};
	w.cars.forEach((c, k) => {
		s.x[k] = c.x;
		s.y[k] = c.y;
		s.z[k] = c.z;
		s.h[k] = c.heading;
	});
	return s;
}
var PARTICLES = 200;
/** Flame colours by flameOf(): blue, orange, purple nitro, white-hot. */
var FLAMES = [
	"#000000",
	"#3ba7ff",
	"#ff7a1a",
	"#c04bff",
	"#fff3c4"
].map((c) => new Color(c));
function canvasTexture(w, h, paint, repeat = true) {
	const c = document.createElement("canvas");
	c.width = w;
	c.height = h;
	paint(c.getContext("2d"));
	const t = new CanvasTexture(c);
	t.colorSpace = SRGBColorSpace;
	if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
	t.anisotropy = 4;
	return t;
}
function speckle(g, w, h, base, dots, n, rand) {
	g.fillStyle = base;
	g.fillRect(0, 0, w, h);
	for (let i = 0; i < n; i++) {
		g.fillStyle = dots[i % dots.length];
		g.globalAlpha = .25 + rand() * .4;
		const s = 1 + rand() * 3;
		g.fillRect(rand() * w, rand() * h, s, s);
	}
	g.globalAlpha = 1;
}
function textures(ground, dots) {
	const rand = seeded(42);
	return {
		road: canvasTexture(256, 256, (g) => {
			speckle(g, 256, 256, "#3a3a40", [
				"#55555c",
				"#2a2a2e",
				"#6a6a70"
			], 2200, rand);
			g.fillStyle = "rgba(0,0,0,0.25)";
			g.fillRect(70, 0, 10, 256);
			g.fillRect(176, 0, 10, 256);
			g.fillStyle = "#f2d14a";
			g.fillRect(124, 20, 8, 90);
			g.fillRect(124, 148, 8, 90);
			g.fillStyle = "#e8e8e8";
			g.fillRect(2, 0, 6, 256);
			g.fillRect(248, 0, 6, 256);
		}),
		gravel: canvasTexture(128, 128, (g) => speckle(g, 128, 128, "#8a6a48", [
			"#a7845c",
			"#6b5036",
			"#b99a70"
		], 1400, rand)),
		dirt: canvasTexture(256, 256, (g) => {
			speckle(g, 256, 256, ground, dots, 3e3, rand);
		}),
		kerb: canvasTexture(64, 64, (g) => {
			g.fillStyle = "#e8e8e8";
			g.fillRect(0, 0, 64, 64);
			g.fillStyle = "#d6332b";
			g.fillRect(0, 0, 64, 32);
		}),
		wall: canvasTexture(128, 64, (g) => {
			g.fillStyle = "#b7b2a8";
			g.fillRect(0, 0, 128, 64);
			g.fillStyle = "#f0b400";
			for (let x = -64; x < 128; x += 32) {
				g.beginPath();
				g.moveTo(x, 64);
				g.lineTo(x + 16, 64);
				g.lineTo(x + 48, 40);
				g.lineTo(x + 32, 40);
				g.fill();
			}
			g.fillStyle = "#1d1d1d";
			g.fillRect(0, 36, 128, 4);
			g.fillStyle = "rgba(0,0,0,0.18)";
			g.fillRect(0, 0, 128, 6);
		}),
		pad: canvasTexture(128, 128, (g) => {
			g.fillStyle = "#1b0f00";
			g.fillRect(0, 0, 128, 128);
			g.strokeStyle = "#ffb21e";
			g.lineWidth = 14;
			g.lineCap = "round";
			for (const y of [24, 80]) {
				g.beginPath();
				g.moveTo(22, y + 34);
				g.lineTo(64, y);
				g.lineTo(106, y + 34);
				g.stroke();
			}
		}),
		start: canvasTexture(128, 32, (g) => {
			for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) {
				g.fillStyle = (x + y) % 2 ? "#111" : "#f5f5f5";
				g.fillRect(x * 8, y * 8, 8, 8);
			}
		}),
		container: canvasTexture(128, 64, (g) => {
			g.fillStyle = "#ffffff";
			g.fillRect(0, 0, 128, 64);
			g.fillStyle = "rgba(0,0,0,0.22)";
			for (let x = 0; x < 128; x += 8) g.fillRect(x, 0, 3, 64);
			g.fillStyle = "rgba(0,0,0,0.35)";
			g.fillRect(0, 0, 128, 4);
			g.fillRect(0, 60, 128, 4);
		}),
		shadow: canvasTexture(64, 64, (g) => {
			const grad = g.createRadialGradient(32, 32, 4, 32, 32, 30);
			grad.addColorStop(0, "rgba(0,0,0,0.6)");
			grad.addColorStop(1, "rgba(0,0,0,0)");
			g.fillStyle = grad;
			g.fillRect(0, 0, 64, 64);
		}, false)
	};
}
/** A strip along the track between lateral offsets `a` and `b` (m right of centre), `lift` above the ground. */
function strip(T, a, b, lift, vScale, skip) {
	const pos = [];
	const uv = [];
	const idx = [];
	const point = (i, d) => {
		const j = i % T.n;
		return [
			T.x[j] - T.dz[j] * d,
			T.h[j] + d * T.bank[j] + lift,
			T.z[j] + T.dx[j] * d
		];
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
	const g = new BufferGeometry();
	g.setAttribute("position", new Float32BufferAttribute(pos, 3));
	g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
	g.setIndex(idx);
	g.computeVertexNormals();
	return g;
}
/** Walls: a vertical ribbon on each side at the wall line. */
function walls(T) {
	const pos = [];
	const uv = [];
	const idx = [];
	for (const side of [1, -1]) {
		const base = pos.length / 3;
		for (let i = 0; i <= T.n; i++) {
			const j = i % T.n;
			const d = side * (T.w[j] + VERGE + .2);
			const x = T.x[j] - T.dz[j] * d;
			const z = T.z[j] + T.dx[j] * d;
			const y = T.h[j] + d * T.bank[j];
			const bottom = T.pit[j] ? y - 4 : y - .3;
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
	const g = new BufferGeometry();
	g.setAttribute("position", new Float32BufferAttribute(pos, 3));
	g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
	g.setIndex(idx);
	g.computeVertexNormals();
	return g;
}
function buildTrack(scene, T, tex, wet) {
	const noPit = (i) => T.pit[i] === 1;
	const mat = (map, extra = {}) => new MeshStandardMaterial({
		map,
		roughness: .95,
		metalness: 0,
		...extra
	});
	tex.road.repeat.set(1, 1);
	scene.add(new Mesh(strip(T, -Infinity, Infinity, .02, 12, noPit), mat(tex.road, wet ? {
		roughness: .32,
		metalness: .25
	} : {})));
	const vergeMat = mat(tex.gravel);
	const kerbMat = mat(tex.kerb);
	for (const side of [1, -1]) {
		scene.add(new Mesh(offsetStrip(T, side, 0, VERGE + .3, .01, 4, noPit), vergeMat));
		scene.add(new Mesh(offsetStrip(T, side, -.1, .7, .04, 1.6, noPit), kerbMat));
	}
	const wallMat = mat(tex.wall, {
		side: 2,
		roughness: .8
	});
	scene.add(new Mesh(walls(T), wallMat));
	const pitMat = new MeshStandardMaterial({
		color: "#120c0a",
		roughness: 1
	});
	const rampMat = new MeshStandardMaterial({
		color: "#8f2f1d",
		roughness: .7,
		metalness: .4,
		side: 2
	});
	for (let i = 0; i < T.n; i++) {
		const j = (i + 1) % T.n;
		if (T.pit[i]) {
			const w = T.w[i] + VERGE + .3;
			const m = new Mesh(new BoxGeometry(T.len[i] + .05, .2, w * 2), pitMat);
			m.position.set((T.x[i] + T.x[j]) / 2, T.h[i] - 6, (T.z[i] + T.z[j]) / 2);
			m.rotation.y = -Math.atan2(T.dz[i], T.dx[i]);
			scene.add(m);
		}
		if (T.ramp[i] && T.h[i] > .05) for (const side of [1, -1]) {
			const d = side * (T.w[i] + .1);
			const h = T.h[i] + d * T.bank[i];
			const m = new Mesh(new BoxGeometry(T.len[i] + .05, h, .3), rampMat);
			m.position.set(T.x[i] - T.dz[i] * d + T.dx[i] * T.len[i] / 2, h / 2, T.z[i] + T.dx[i] * d + T.dz[i] * T.len[i] / 2);
			m.rotation.y = -Math.atan2(T.dz[i], T.dx[i]);
			scene.add(m);
		}
	}
	const startLine = new Mesh(new PlaneGeometry(2.2, T.w[0] * 2), new MeshStandardMaterial({
		map: tex.start,
		roughness: .9
	}));
	startLine.rotation.x = -Math.PI / 2;
	startLine.rotation.z = -Math.atan2(T.dz[0], T.dx[0]);
	startLine.position.set(T.x[0], T.h[0] + .04, T.z[0]);
	tex.start.repeat.set(1, T.w[0] / 2);
	scene.add(startLine);
	const gantry = new Group();
	const steel = new MeshStandardMaterial({
		color: "#2f3237",
		metalness: .7,
		roughness: .4
	});
	const span = T.w[0] + VERGE + .6;
	for (const side of [1, -1]) {
		const post = new Mesh(new BoxGeometry(.5, 7, .5), steel);
		post.position.set(0, 3.5, side * span);
		gantry.add(post);
	}
	const beam = new Mesh(new BoxGeometry(.8, 1.4, span * 2 + .5), steel);
	beam.position.set(0, 7, 0);
	gantry.add(beam);
	const lights = [];
	for (let k = 0; k < 4; k++) {
		const m = new MeshBasicMaterial({
			color: "#3a0d0d",
			toneMapped: false
		});
		lights.push(m);
		const bulb = new Mesh(new SphereGeometry(.45, 10, 8), m);
		bulb.position.set(-.45, 7, (k - 1.5) * 1.3);
		gantry.add(bulb);
	}
	gantry.position.set(T.x[0], T.h[0], T.z[0]);
	gantry.rotation.y = -Math.atan2(T.dz[0], T.dx[0]);
	scene.add(gantry);
	const padMat = new MeshBasicMaterial({
		map: tex.pad,
		toneMapped: false,
		color: "#ffffff"
	});
	tex.pad.repeat.set(1, 1);
	for (const p of T.pads) for (let i = p.from; i !== p.to; i = (i + 1) % T.n) {
		const g = offsetPatch(T, i, p.dMin, p.dMax, .06);
		scene.add(new Mesh(g, padMat));
	}
	const containerColours = [
		"#c0392b",
		"#1f6fb2",
		"#2e8b57",
		"#e67e22",
		"#7d3c98"
	];
	T.boxes.forEach((b, n) => {
		const colour = b.kind === "container" ? containerColours[n % containerColours.length] : b.kind === "crusher" ? "#555" : "#9c6b30";
		const m = new Mesh(new BoxGeometry(b.halfLength * 2, b.height, b.halfWidth * 2), new MeshStandardMaterial({
			color: colour,
			map: b.kind === "container" ? tex.container : null,
			roughness: .6,
			metalness: .3
		}));
		m.position.set(b.x, groundAt(T, b.x, b.z) + b.height / 2, b.z);
		m.rotation.y = -Math.atan2(b.az, b.ax);
		scene.add(m);
		if (b.kind === "container") {
			const top = m.clone();
			top.scale.set(.85, .9, 1);
			top.position.y += b.height * .95;
			top.rotation.y += .12;
			top.material = new MeshStandardMaterial({
				color: containerColours[(n + 2) % 5],
				map: tex.container,
				roughness: .6,
				metalness: .3
			});
			scene.add(top);
		}
	});
	const tyre = new MeshStandardMaterial({
		color: "#1e1e1e",
		roughness: .9
	});
	const barrel = new MeshStandardMaterial({
		color: "#d7261e",
		roughness: .5,
		metalness: .4
	});
	const rock = new MeshStandardMaterial({
		color: "#8a7060",
		roughness: 1,
		flatShading: true
	});
	for (const c of T.circles) {
		const y = groundAt(T, c.x, c.z);
		if (c.kind === "tyres") for (let k = 0; k < 4; k++) {
			const t = new Mesh(new TorusGeometry(c.r * .7, c.r * .3, 6, 12), tyre);
			t.rotation.x = Math.PI / 2;
			t.position.set(c.x, y + .3 + k * .5, c.z);
			scene.add(t);
		}
		else if (c.kind === "barrel") {
			const m = new Mesh(new CylinderGeometry(c.r, c.r, 1.4, 12), barrel);
			m.position.set(c.x, y + .7, c.z);
			scene.add(m);
		} else {
			const m = new Mesh(new DodecahedronGeometry(c.r * 1.1, 0), rock);
			m.position.set(c.x, y + c.r * .6, c.z);
			scene.add(m);
		}
	}
	return {
		lights,
		padTex: tex.pad
	};
}
/** A strip from `side × (w + a)` to `side × (w + b)` (relative to each sample's half width). */
function offsetStrip(T, side, a, b, lift, vScale, skip) {
	const pos = [];
	const uv = [];
	const idx = [];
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
	const g = new BufferGeometry();
	g.setAttribute("position", new Float32BufferAttribute(pos, 3));
	g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
	g.setIndex(idx);
	g.computeVertexNormals();
	return g;
}
/** One sample's piece of road between two lateral offsets (a boost pad). */
function offsetPatch(T, i, d0, d1, lift) {
	const j = (i + 1) % T.n;
	const p = (k, d) => [
		T.x[k] - T.dz[k] * d,
		T.h[k] + d * T.bank[k] + lift,
		T.z[k] + T.dx[k] * d
	];
	const v0 = T.s[i] / 4 % 1;
	const v1 = v0 + T.len[i] / 4;
	const g = new BufferGeometry();
	g.setAttribute("position", new Float32BufferAttribute([
		...p(i, d0),
		...p(i, d1),
		...p(j, d0),
		...p(j, d1)
	], 3));
	g.setAttribute("uv", new Float32BufferAttribute([
		0,
		v0,
		1,
		v0,
		0,
		v1,
		1,
		v1
	], 2));
	g.setIndex([
		0,
		1,
		2,
		1,
		3,
		2
	]);
	return g;
}
/** Ground height near a point (scenery only: the nearest sample). */
function groundAt(T, x, z) {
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
function buildSky(scene, loaded, cx, cz) {
	const R = 850;
	const top = new Color(loaded.top);
	const low = new Color(loaded.look.fog);
	const g = new SphereGeometry(900, 24, 12);
	const colours = [];
	const pos = g.attributes.position;
	const c = new Color();
	for (let i = 0; i < pos.count; i++) {
		const y = pos.getY(i) / 900;
		c.copy(low).lerp(top, Math.min(1, Math.max(0, (y + .05) / .5)));
		colours.push(c.r, c.g, c.b);
	}
	g.setAttribute("color", new Float32BufferAttribute(colours, 3));
	const dome = new Mesh(g, new MeshBasicMaterial({
		vertexColors: true,
		side: 1,
		fog: false,
		depthWrite: false
	}));
	dome.position.set(cx, 0, cz);
	dome.renderOrder = -2;
	scene.add(dome);
	if (!loaded.sky) return;
	const tex = new Texture(loaded.sky);
	tex.colorSpace = SRGBColorSpace;
	tex.wrapS = MirroredRepeatWrapping;
	tex.repeat.set(4, 1);
	tex.needsUpdate = true;
	const H = 2 * Math.PI * R / 4 / (loaded.sky.naturalWidth / loaded.sky.naturalHeight);
	const band = new Mesh(new CylinderGeometry(R, R, H, 64, 1, true), new MeshBasicMaterial({
		map: tex,
		side: 1,
		fog: false,
		depthWrite: false
	}));
	band.position.set(cx, H / 2 - (1 - loaded.look.horizon) * H, cz);
	band.renderOrder = -1;
	scene.add(band);
}
/**
* Rain (wet tracks and the Harbour Cup's twist): streaks falling round the camera. Dust (Desert Canyon): a light haze
* always, and on the Dust Cup's storm twist a storm rolls through every 45 s for 12 s, closing the fog right in (only
* the picture: the race is the same).
*/
function makeWeather(scene, rain) {
	const DROPS = 500;
	const pos = new Float32Array(DROPS * 6);
	const g = new BufferGeometry();
	g.setAttribute("position", new BufferAttribute(pos, 3));
	const lines = new LineSegments(g, new LineBasicMaterial({
		color: "#b8c8e8",
		transparent: true,
		opacity: .45,
		fog: false
	}));
	lines.frustumCulled = false;
	if (rain) scene.add(lines);
	for (let i = 0; i < DROPS; i++) {
		pos[i * 6] = (Math.random() - .5) * 70;
		pos[i * 6 + 1] = Math.random() * 30;
		pos[i * 6 + 2] = (Math.random() - .5) * 70;
	}
	return { update(cam, seconds, wind) {
		if (!rain) return;
		for (let i = 0; i < DROPS; i++) {
			const o = i * 6;
			pos[o + 1] -= seconds * 38;
			pos[o] += seconds * wind;
			if (pos[o + 1] < -2) {
				pos[o + 1] += 30;
				pos[o] = (Math.random() - .5) * 70;
				pos[o + 2] = (Math.random() - .5) * 70;
			}
			pos[o + 3] = pos[o] + wind * .03;
			pos[o + 4] = pos[o + 1] + 1.1;
			pos[o + 5] = pos[o + 2];
		}
		lines.position.set(cam.x, cam.y - 8, cam.z);
		g.attributes.position.needsUpdate = true;
	} };
}
function makeParticles(count, additive) {
	const pos = new Float32Array(count * 3);
	const col = new Float32Array(count * 3);
	const alpha = new Float32Array(count);
	const size = new Float32Array(count);
	const vel = new Float32Array(count * 3);
	const life = new Float32Array(count);
	const maxLife = new Float32Array(count);
	const base = new Float32Array(count);
	const grow = new Float32Array(count);
	const g = new BufferGeometry();
	g.setAttribute("position", new BufferAttribute(pos, 3));
	g.setAttribute("color", new BufferAttribute(col, 3));
	g.setAttribute("alpha", new BufferAttribute(alpha, 1));
	g.setAttribute("size", new BufferAttribute(size, 1));
	const mat = new ShaderMaterial({
		transparent: true,
		depthWrite: false,
		blending: additive ? 2 : 1,
		vertexColors: true,
		uniforms: { scale: { value: 600 } },
		vertexShader: `
      attribute float alpha; attribute float size; varying float vA; varying vec3 vC; uniform float scale;
      void main() { vA = alpha; vC = color; vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * scale / max(0.5, -mv.z); gl_Position = projectionMatrix * mv; }`,
		fragmentShader: `
      varying float vA; varying vec3 vC;
      void main() { vec2 p = gl_PointCoord - 0.5; float d = dot(p, p); if (d > 0.25) discard;
        gl_FragColor = vec4(vC, vA * (1.0 - d * 4.0)); }`
	});
	mat.toneMapped = false;
	const points = new Points(g, mat);
	points.frustumCulled = false;
	let next = 0;
	const p = {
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
				vel[i * 3 + 1] -= (additive ? 2 : -.6) * dt;
				alpha[i] = additive ? t : t * .55;
				size[i] = base[i] * (1 + grow[i] * (1 - t));
			}
			g.attributes.position.needsUpdate = true;
			g.attributes.color.needsUpdate = true;
			g.attributes.alpha.needsUpdate = true;
			g.attributes.size.needsUpdate = true;
		}
	};
	return p;
}
function createRaceView(canvas, w, quality, opts) {
	const L = opts.look.look;
	const renderer = new WebGLRenderer({
		canvas,
		antialias: true,
		powerPreference: "high-performance"
	});
	renderer.outputColorSpace = SRGBColorSpace;
	renderer.toneMapping = 4;
	renderer.toneMappingExposure = L.exposure;
	const scene = new Scene();
	const fog = new Fog(L.fog, L.fogNear, L.fogFar);
	scene.fog = fog;
	const fogCol = new Color(L.fog);
	const stormCol = new Color("#c08a5a");
	const camera = new PerspectiveCamera(70, 1, .3, 2e3);
	scene.add(new HemisphereLight(L.hemi[0], L.hemi[1], L.hemi[2]));
	const sunLight = new DirectionalLight(L.sun[0], L.sun[1]);
	sunLight.position.set(-300, 120, -250);
	scene.add(sunLight);
	const T = w.track;
	const tex = textures(L.ground, L.dots);
	const { cx, cz, reach } = trackMiddle(T);
	buildSky(scene, opts.look, cx, cz);
	if (L.theme === "docks") {
		const quay = new Mesh(new CircleGeometry(reach + 70, 48), new MeshStandardMaterial({
			map: tex.dirt,
			roughness: .6
		}));
		tex.dirt.repeat.set(40, 40);
		quay.rotation.x = -Math.PI / 2;
		quay.position.set(cx, -.05, cz);
		scene.add(quay);
		const water = new Mesh(new PlaneGeometry(2e3, 2e3), new MeshStandardMaterial({
			color: "#141a2a",
			roughness: .15,
			metalness: .6
		}));
		water.rotation.x = -Math.PI / 2;
		water.position.set(cx, -1.2, cz);
		scene.add(water);
	} else {
		const ground = new Mesh(new PlaneGeometry(2e3, 2e3), new MeshStandardMaterial({
			map: tex.dirt,
			roughness: 1
		}));
		tex.dirt.repeat.set(160, 160);
		ground.rotation.x = -Math.PI / 2;
		ground.position.y = -.05;
		scene.add(ground);
	}
	const wet = T.wet || !!w.wet;
	const { lights, padTex } = buildTrack(scene, T, tex, wet);
	buildScenery(scene, T, L.theme, tex.container, !!L.night);
	const hazards = createHazardFx(scene, T, offsetPatch, tex.pad);
	const weather = makeWeather(scene, wet);
	const dusty = T.dust;
	const storms = dusty && opts.twist === "storm";
	const canMat = new MeshBasicMaterial({
		color: "#b44bff",
		toneMapped: false
	});
	const canCap = new MeshStandardMaterial({
		color: "#e6e6e6",
		metalness: .9,
		roughness: .3
	});
	const cans = T.cans.map((c) => {
		const g = new Group();
		const body = new Mesh(new CylinderGeometry(c.big ? .55 : .38, c.big ? .55 : .38, c.big ? 1.3 : .9, 10), canMat);
		const cap = new Mesh(new CylinderGeometry(.2, .2, .25, 8), canCap);
		cap.position.y = c.big ? .75 : .55;
		g.add(body, cap);
		g.position.set(c.x, c.y + 1.1, c.z);
		scene.add(g);
		return g;
	});
	const weaponFx = createWeaponFx(scene, T, w.cars.length);
	const carPos = w.cars.map(() => new Vector3());
	const arenaFx = createArenaFx(scene, w);
	const boltMeshes = (w.salvage?.bolts ?? []).map((b) => {
		const g = new Group();
		const nut = new Mesh(new CylinderGeometry(.75, .75, .45, 6), new MeshStandardMaterial({
			color: "#ffcc33",
			emissive: "#a86b00",
			emissiveIntensity: .7,
			metalness: .9,
			roughness: .25
		}));
		nut.rotation.x = Math.PI / 2;
		const hole = new Mesh(new CylinderGeometry(.3, .3, .5, 12), new MeshBasicMaterial({ color: "#3a2600" }));
		hole.rotation.x = Math.PI / 2;
		const beam = new Mesh(new CylinderGeometry(.12, .5, 8, 8, 1, true), new MeshBasicMaterial({
			color: "#ffe066",
			transparent: true,
			opacity: .25,
			depthWrite: false,
			toneMapped: false
		}));
		beam.position.y = 3;
		g.add(nut, hole, beam);
		g.position.set(b.x, b.y + 1.3, b.z);
		scene.add(g);
		return g;
	});
	const shadowMat = new MeshBasicMaterial({
		map: tex.shadow,
		transparent: true,
		depthWrite: false
	});
	const models = w.cars.map((c, k) => {
		const m = buildCar(carById(c.carId), opts.looks?.[k]);
		scene.add(m.group);
		const shadow = new Mesh(new PlaneGeometry(5.2, 3.2), shadowMat);
		shadow.rotation.x = -Math.PI / 2;
		scene.add(shadow);
		return {
			m,
			shadow,
			spin: 0
		};
	});
	let ghostCar = null;
	const ghostMats = [];
	const makeGhost = (carId) => {
		if (ghostCar?.id === carId) return ghostCar.m;
		if (ghostCar) scene.remove(ghostCar.m.group);
		const m = buildCar(carById(carId));
		m.group.traverse((o) => {
			if (!(o instanceof Mesh)) return;
			const mat = new MeshBasicMaterial({
				color: "#9fe3ff",
				transparent: true,
				opacity: .32,
				depthWrite: false,
				toneMapped: false
			});
			ghostMats.push(mat);
			o.material = mat;
		});
		scene.add(m.group);
		ghostCar = {
			id: carId,
			m
		};
		return m;
	};
	const headings = new Float64Array(w.cars.length);
	const glow = makeParticles(PARTICLES / 2, true);
	const smoke = makeParticles(PARTICLES / 2, false);
	scene.add(glow.points, smoke.points);
	const composer = new EffectComposer(renderer);
	composer.addPass(new RenderPass(scene, camera));
	const bloom = new UnrealBloomPass(new Vector2(256, 256), .6, .45, .85);
	composer.addPass(bloom);
	composer.addPass(new OutputPass());
	let chosen = quality;
	let running = quality === "smooth" ? "smooth" : "pretty";
	let slowFor = 0;
	let fpsAvg = 60;
	const applyQuality = () => {
		const ratio = Math.min(window.devicePixelRatio || 1, 1.75) * (running === "smooth" ? .75 : 1);
		renderer.setPixelRatio(ratio);
		glow.limit = running === "smooth" ? PARTICLES / 4 : PARTICLES / 2;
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
		camera.fov = wpx < hpx ? 82 : 68;
		camera.updateProjectionMatrix();
		const pr = renderer.getPixelRatio();
		for (const p of [glow, smoke]) p.points.material.uniforms.scale.value = hpx * pr / 2;
	}
	applyQuality();
	let followK = 0;
	let showroom = true;
	let orbit = 0;
	const camPos = new Vector3();
	const camLook = new Vector3();
	let camReady = false;
	let shake = 0;
	let fovKick = 0;
	let clockT = 0;
	const tmp = new Vector3();
	const flameCol = new Color();
	const flamesOf = w.cars.map((_, k) => {
		const f = opts.looks?.[k]?.flames;
		return f ? [
			FLAMES[0],
			...f.map((c) => new Color(c)),
			FLAMES[4]
		] : FLAMES;
	});
	const sparkCol = new Color("#ffcf5a");
	const dustCol = new Color("#b99572");
	const smokeCol = new Color("#d8d2cc");
	const kit = {
		burst(x, y, z, n, col, speed, life, size, isSmoke) {
			const sys = isSmoke ? smoke : glow;
			for (let i = 0; i < n; i++) {
				const a = Math.random() * Math.PI * 2;
				const v = speed * (.4 + Math.random() * .8);
				sys.spawn(x, y, z, Math.cos(a) * v, Math.random() * speed * .6, Math.sin(a) * v, life * (.6 + Math.random() * .6), size, col, 1);
			}
		},
		trail(x, y, z, col, size, life, isSmoke) {
			(isSmoke ? smoke : glow).spawn(x, y, z, (Math.random() - .5) * .6, .3, (Math.random() - .5) * .6, life, size, col, isSmoke ? 1.5 : 0);
		},
		shake(a) {
			shake = Math.max(shake, a);
		},
		kick(a) {
			fovKick = Math.max(fovKick, a);
		}
	};
	return {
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
			running = q === "smooth" ? "smooth" : "pretty";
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
				const y = c ? c.y + .6 : .6;
				const mine = e.car === followK;
				const burst = (n, col, speed, life, size, sys = glow) => {
					for (let i = 0; i < n; i++) {
						const a = Math.random() * Math.PI * 2;
						const v = speed * (.4 + Math.random() * .8);
						sys.spawn(e.x, y, e.z, Math.cos(a) * v, Math.random() * speed * .6, Math.sin(a) * v, life * (.6 + Math.random() * .6), size, col, 1);
					}
				};
				weaponFx.event(e, world, kit, mine);
				switch (e.kind) {
					case "bump":
						burst(14, sparkCol, 8, .45, .35);
						if (mine || world.cars[followK] && Math.hypot(world.cars[followK].x - e.x, world.cars[followK].z - e.z) < 6) shake = Math.max(shake, Math.min(1, (e.power ?? 3) / 8));
						break;
					case "crash":
						burst(24, sparkCol, 10, .6, .4);
						burst(10, smokeCol, 3, 1.2, 1.6, smoke);
						if (mine) shake = 1;
						break;
					case "scrape":
						burst(8, sparkCol, 6, .35, .3);
						if (mine) shake = Math.max(shake, .25);
						break;
					case "land":
						burst(10, dustCol, 4, .9, 1.6, smoke);
						if (mine) shake = Math.max(shake, Math.min(.9, (e.power ?? 4) / 10));
						break;
					case "launch-big":
					case "launch-small":
					case "boost-orange":
					case "boost-blue":
					case "pad":
					case "slip-boost":
						if (mine) fovKick = Math.max(fovKick, e.kind === "launch-big" || e.kind === "boost-orange" ? 1 : .6);
						break;
					case "can":
						burst(16, new Color("#d48bff"), 5, .5, .45);
						break;
					case "tow":
						burst(12, smokeCol, 2, 1.2, 1.8, smoke);
						break;
					case "towed":
						burst(20, new Color("#ffe066"), 4, .6, .4);
						break;
					case "out":
						burst(30, new Color("#ff4d4d"), 8, .9, .5);
						burst(14, smokeCol, 3, 1.4, 2, smoke);
						if (mine) shake = 1;
						break;
					case "finish": if (mine) for (let i = 0; i < 3; i++) burst(20, new Color([
						"#ff4d4d",
						"#ffd43b",
						"#4dabf7"
					][i]), 9, 1.2, .45);
				}
			}
		},
		draw(world, prev, alpha, seconds, steer) {
			clockT += seconds;
			if (seconds > 0) fpsAvg = fpsAvg * .9 + 1 / seconds * .1;
			if (chosen === "auto" && running === "pretty") {
				slowFor = fpsAvg < 45 ? slowFor + seconds : 0;
				if (slowFor > 3) {
					running = "smooth";
					applyQuality();
				}
			}
			const st = world.step;
			const lit = Math.floor(st / 30);
			lights.forEach((m, k) => m.color.set(st >= 90 ? st < 150 ? "#39ff6a" : "#3a0d0d" : k < lit + 1 && st > 0 ? "#ff2020" : "#3a0d0d"));
			padTex.offset.y = -clockT * 1.8;
			cans.forEach((g, n) => {
				g.visible = world.cans[n] <= st;
				g.rotation.y = clockT * 2 + n;
				g.position.y = T.cans[n].y + 1.1 + Math.sin(clockT * 3 + n) * .2;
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
				const outFor = c.out ? world.step - c.finished : -1;
				const lift = towing ? (1 - c.tow / 36) * 6 : outFor >= 0 ? Math.min(1, outFor / 40) * 9 : 0;
				m.group.visible = !(towing && c.tow < 6) && !(outFor > 45);
				shadow.visible = outFor < 0;
				const drift = c.slide * (.32 + Math.min(.18, c.slideSteps / 300));
				m.group.position.set(x, y + lift, z);
				m.group.rotation.set(0, -(h + drift), 0);
				const pitch = c.grounded ? Math.atan2(c.vy, Math.max(4, Math.abs(c.speed))) : Math.max(-.35, Math.min(.35, c.vy * .03));
				const bank = T.bank[c.seg] ?? 0;
				m.body.position.y = c.bounce;
				const flat = weaponFx.squash(k);
				m.body.scale.set(1 + (1 - flat) * .3, flat, 1 + (1 - flat) * .2);
				carPos[k].set(x, y + lift, z);
				m.body.rotation.set(-c.roll + bank * .8, 0, pitch);
				models[k].spin += c.speed * seconds / m.wheelR;
				const steerAngle = k === followK ? steer * .45 : 0;
				for (const wh of m.wheels) wh.rotation.z = -models[k].spin;
				for (const wh of m.front) wh.rotation.y = c.slide ? -c.slide * .3 : -steerAngle;
				shadow.position.set(x, (c.grounded ? y : T.pit[c.seg] ? T.h[c.seg] - 6 : T.h[c.seg] + c.d * T.bank[c.seg]) + .06, z);
				headings[k] = h;
				shadow.rotation.z = -h;
				if (towing) shadow.visible = false;
				const level = flameOf(c);
				const fx = Math.cos(h);
				const fz = Math.sin(h);
				if (level > 0 && Math.random() < (running === "smooth" ? .5 : .9)) {
					flameCol.copy(flamesOf[k][level]);
					for (const e of m.exhausts) {
						tmp.copy(e).applyEuler(m.group.rotation).add(m.group.position);
						glow.spawn(tmp.x, tmp.y, tmp.z, -fx * 6 + (Math.random() - .5), .5 + Math.random(), -fz * 6 + (Math.random() - .5), .18 + Math.random() * .12, level >= 3 ? .7 : .55, flameCol);
					}
				}
				if (c.slide !== 0 && c.grounded && Math.random() < .6) {
					const back = -1.3;
					smoke.spawn(x + fx * back + (Math.random() - .5), y + .3, z + fz * back + (Math.random() - .5), -fx * 2, 1, -fz * 2, .9, 1.1, smokeCol, 2);
					if (c.slideSteps >= 30) {
						flameCol.copy(flamesOf[k][c.slideSteps >= 90 ? 2 : 1]);
						const rx = -fz * c.slide * .9;
						const rz = fx * c.slide * .9;
						glow.spawn(x + fx * back - rx, y + .2, z + fz * back - rz, (Math.random() - .5) * 4, 2 + Math.random() * 2, (Math.random() - .5) * 4, .3, .3, flameCol);
					}
				}
				if (c.grounded && Math.abs(c.d) > T.w[c.seg] && Math.abs(c.speed) > 6 && Math.random() < .5) smoke.spawn(x - fx * 1.5, y + .3, z - fz * 1.5, -fx * 2, 1.2, -fz * 2, .8, 1.3, dustCol, 1.5);
			});
			weaponFx.draw(world, clockT, seconds, (k) => carPos[k], kit, followK);
			arenaFx?.draw(world, (k) => carPos[k], clockT, followK);
			world.salvage?.bolts.forEach((b, n) => {
				const g = boltMeshes[n];
				if (!g) return;
				g.visible = b.got < 0;
				g.rotation.y = clockT * 2 + n;
				g.position.y = b.y + 1.3 + Math.sin(clockT * 3 + n) * .2;
			});
			hazards.draw(world, clockT, kit, followK);
			if (dusty) {
				const t = Math.max(0, (world.step - 90) / 30);
				const inStorm = storms ? t % 45 : 99;
				const s = inStorm > 30 && inStorm < 42 ? Math.min(1, (inStorm - 30) / 2, (42 - inStorm) / 2) : 0;
				fog.far = L.fogFar - (L.fogFar - 70) * s;
				fog.near = L.fogNear - (L.fogNear - 8) * s;
				fog.color.copy(fogCol).lerp(stormCol, s);
				const me = world.cars[followK];
				if (me && Math.random() < .25 + s * .75) {
					const n = s > 0 ? 3 : 1;
					for (let q = 0; q < n; q++) smoke.spawn(me.x + (Math.random() - .5) * 40, me.y + Math.random() * 4, me.z + (Math.random() - .5) * 40, 6 + s * 10, .2, 2, 1.6, 3 + s * 3, dustCol, 1);
				}
			}
			glow.update(seconds);
			smoke.update(seconds);
			const me = world.cars[followK];
			if (me) {
				const k = followK;
				const x = prev.x[k] + (me.x - prev.x[k]) * alpha;
				const y = prev.y[k] + (me.y - prev.y[k]) * alpha;
				const z = prev.z[k] + (me.z - prev.z[k]) * alpha;
				const h = headings[k];
				if (showroom) {
					orbit += seconds * .35;
					const upright = camera.aspect < 1;
					camPos.set(x + Math.cos(orbit) * (upright ? 11 : 9), y + 3.2, z + Math.sin(orbit) * (upright ? 11 : 9));
					camLook.set(x, y + (upright ? -2.2 : 1.1), z);
					camera.position.copy(camPos);
				} else {
					const back = 7.5 + Math.min(2, Math.abs(me.speed) * .04);
					const want = tmp.set(x - Math.cos(h) * back, y + 3.1, z - Math.sin(h) * back);
					if (!camReady) {
						camPos.copy(want);
						camLook.set(x, y + 1, z);
						camReady = true;
					}
					const ease = 1 - Math.exp(-seconds * 7);
					camPos.lerp(want, ease);
					camPos.y = Math.max(camPos.y, y + 1.2);
					camLook.lerp(new Vector3(x + Math.cos(h) * 6, y + 1.2, z + Math.sin(h) * 6), 1 - Math.exp(-seconds * 12));
					camera.position.copy(camPos);
					weather.update(camPos, seconds, 4);
					if (shake > 0) {
						camera.position.x += (Math.random() - .5) * shake * .6;
						camera.position.y += (Math.random() - .5) * shake * .6;
						shake = Math.max(0, shake - seconds * 2.5);
					}
				}
				camera.lookAt(camLook);
				const boostFov = showroom ? 0 : Math.min(14, (me.speed - 20) * .6) * (me.speed > 20 ? 1 : 0) + fovKick * 10;
				fovKick = Math.max(0, fovKick - seconds * 1.2);
				const fov = (camera.aspect < 1 ? 82 : 68) + boostFov;
				if (Math.abs(camera.fov - fov) > .05) {
					camera.fov += (fov - camera.fov) * Math.min(1, seconds * 6);
					camera.updateProjectionMatrix();
				}
			}
			if (running === "pretty") composer.render(seconds);
			else renderer.render(scene, camera);
		},
		dispose() {
			for (const m of ghostMats) m.dispose();
			renderer.dispose();
			composer.dispose();
			scene.traverse((o) => {
				if (o instanceof Mesh || o instanceof Points) o.geometry.dispose();
			});
		}
	};
}
//#endregion
export { createRaceView, snapshot };
