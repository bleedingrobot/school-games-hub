import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { a as useSound, t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { _o as itemSell, ao as liveHollow, bo as plotCost, co as CROPS, do as PRODUCTS, fo as RAIN_MAX, go as itemName, ho as TOWNSFOLK, lo as ORDER_BONUS, mo as SLOW_SPEED, oo as HollowError, po as SLOW_CAP, so as BUILDINGS, uo as POINTS, vo as itemXp, yo as levelXp } from "./registry-CrLE76EO.js";
import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import { r as nzDate } from "./dayArc-D4VWiOnm.js";
import { a as seededRandom } from "./serverQuestions-Cgvqi0_2.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { i as speak } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { t as MusicButton } from "./GameMusic-D725CURl.js";
import { An as Vector3, F as DirectionalLight, Ht as PerspectiveCamera, In as QuestionModal, Ot as Mesh, Pt as MirroredRepeatWrapping, Ut as Plane, W as Fog, Wt as PlaneGeometry, Y as Group, Z as HemisphereLight, _ as BufferGeometry, _n as Sprite, an as SRGBColorSpace, g as BufferAttribute, gt as LineSegments, h as BoxGeometry, jt as MeshLambertMaterial, k as CylinderGeometry, kn as Vector2, kt as MeshBasicMaterial, l as WebGLRenderer, m as Box3, mt as LineBasicMaterial, rn as RepeatWrapping, sn as Scene, tn as Raycaster, v as CanvasTexture, vn as SpriteMaterial, w as Color, wt as MOUSE, x as CircleGeometry, xn as TextureLoader, yn as TOUCH } from "./index-BBKM3kX_.js";
import { t as GLTFLoader } from "./GLTFLoader-Bguxhp6F.js";
import { t as MeshoptDecoder } from "./meshopt_decoder.module-DfP_aULO.js";
import { t as OrbitControls } from "./OrbitControls-CFPM4CLB.js";
//#region src/games/hollow/art/npc-fern.webp?url
var npc_fern_default = new URL("npc-fern-CZRnBCsz.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/npc-hazel.webp?url
var npc_hazel_default = new URL("npc-hazel-DTavyRaj.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/npc-juniper.webp?url
var npc_juniper_default = new URL("npc-juniper-kEZc-Z5a.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/npc-mabel.webp?url
var npc_mabel_default = new URL("npc-mabel-7EVYk9hM.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/npc-ollie.webp?url
var npc_ollie_default = new URL("npc-ollie--vtJKwgz.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/npc-rosie.webp?url
var npc_rosie_default = new URL("npc-rosie-B1o8ez8u.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/npc-tom.webp?url
var npc_tom_default = new URL("npc-tom-BcNaodni.webp", import.meta.url).href;
//#endregion
//#region shared/hollow/engine.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Harvest Hollow's rules (docs/HOLLOW-PLAN.md): pure functions the server decides with and the browser predicts with.
* Times are server time in ms. Growing is counted in seconds of full speed: rain gives full speed, no rain gives
* SLOW_SPEED for at most SLOW_CAP after the rain stopped.
*/
var cropOf = (id) => CROPS.find((c) => c.id === id);
var buildingOf = (id) => BUILDINGS.find((b) => b.id === id);
var recipeOf = (b, id) => buildingOf(b)?.recipes.find((r) => r.id === id);
var isRipe = (p) => {
	const c = cropOf(p.crop);
	return !!c && p.grown >= c.grow;
};
/** Seconds of full-speed growing between `from` and `to` (ms). */
function growthBetween(from, to, rainUntil) {
	if (to <= from) return 0;
	const full = Math.max(0, Math.min(to, rainUntil) - from);
	const slowStart = Math.max(from, rainUntil);
	const slowEnd = Math.min(to, rainUntil + SLOW_CAP * 1e3);
	return (full + Math.max(0, slowEnd - slowStart) * SLOW_SPEED) / 1e3;
}
/** Seconds of rain left at `now`. */
var rainLeft = (farm, now) => Math.max(0, (farm.rainUntil - now) / 1e3);
/** The farm worked out to `now`: crops and jobs grown, waiting order slots refilled. */
function advance(farm, now) {
	if (now <= farm.at) return farm;
	const g = growthBetween(farm.at, now, farm.rainUntil);
	const plots = farm.plots.map((p) => {
		const c = cropOf(p.crop);
		return c && p.grown < c.grow ? {
			...p,
			grown: Math.min(c.grow, p.grown + g)
		} : p;
	});
	const buildings = {};
	for (const [b, jobs] of Object.entries(farm.buildings)) buildings[b] = jobs.map((j) => {
		const r = recipeOf(b, j.recipe);
		return r && j.grown < r.time ? {
			...j,
			grown: Math.min(r.time, j.grown + g)
		} : j;
	});
	let next = {
		...farm,
		plots,
		buildings,
		at: now
	};
	next = refill(next, now);
	return next;
}
/** Orders still to fill today (NZ day) at time `now`. */
var ordersLeftToday = (farm, now) => Math.max(0, 8 - (farm.day === nzDate(new Date(now)) ? farm.dayOrders : 0));
/** Items an order may ask for at this farm (crops unlocked; things its buildings can make). */
function orderPool(farm) {
	const crops = CROPS.filter((c) => c.level <= farm.level).map((c) => c.id);
	const made = BUILDINGS.filter((b) => farm.buildings[b.id]).flatMap((b) => b.recipes.filter((r) => r.level <= farm.level).map((r) => r.makes));
	return [...crops, ...new Set(made)];
}
/** Order number `n` for this farm (the same farm and number always give the same order). */
function makeOrder(farm, n) {
	const rnd = seededRandom(`${farm.seed}:${n}`);
	const pool = orderPool(farm);
	const kinds = Math.min(pool.length, 1 + Math.floor(rnd() * Math.min(3, 1 + Math.floor(farm.level / 3))));
	const items = {};
	const left = [...pool];
	for (let i = 0; i < kinds && left.length; i++) {
		const k = Math.min(left.length - 1, Math.floor(Math.pow(rnd(), .7) * left.length));
		const id = left.splice(left.length - 1 - k, 1)[0];
		items[id] = PRODUCTS.some((p) => p.id === id) ? 1 + Math.floor(rnd() * 2) : 2 + Math.floor(rnd() * (3 + Math.floor(farm.level / 3)));
	}
	const value = Object.entries(items).reduce((s, [id, q]) => s + itemSell(id) * q, 0);
	const xp = Object.entries(items).reduce((s, [id, q]) => s + itemXp(id) * q, 0);
	return {
		n,
		who: TOWNSFOLK[Math.floor(rnd() * TOWNSFOLK.length)].id,
		items,
		coins: Math.round(value * ORDER_BONUS) + 5,
		xp: xp + 2 + farm.level
	};
}
function refill(farm, now) {
	if (!farm.orders.some((o, i) => !o && (farm.orderWait[i] ?? 0) <= now)) return farm;
	let made = farm.made;
	const orders = farm.orders.map((o, i) => {
		if (o || (farm.orderWait[i] ?? 0) > now) return o;
		return makeOrder(farm, made++);
	});
	return {
		...farm,
		orders,
		made
	};
}
function addXp(farm, xp) {
	let { level, xp: have } = farm;
	have += xp;
	while (level < 20 && have >= levelXp(level)) {
		have -= levelXp(level);
		level++;
	}
	if (level >= 20) have = Math.min(have, levelXp(20));
	return {
		...farm,
		level,
		xp: have,
		best: Math.max(farm.best, level)
	};
}
var take = (barn, needs) => {
	const out = { ...barn };
	for (const [id, n] of Object.entries(needs)) {
		if ((out[id] ?? 0) < n) return null;
		out[id] -= n;
		if (!out[id]) delete out[id];
	}
	return out;
};
/** One action at the farm's own time (call `advance` first). Null if it can't be done. */
function act(farm, a) {
	switch (a.t) {
		case "plant": {
			const p = farm.plots[a.plot];
			const c = cropOf(a.crop);
			if (!p || p.crop || !c || c.level > farm.level || farm.coins < c.seed) return null;
			const plots = farm.plots.slice();
			plots[a.plot] = {
				crop: c.id,
				grown: 0
			};
			return {
				...farm,
				plots,
				coins: farm.coins - c.seed
			};
		}
		case "harvest": {
			const p = farm.plots[a.plot];
			const c = p && cropOf(p.crop);
			if (!p || !c || !isRipe(p)) return null;
			const plots = farm.plots.slice();
			plots[a.plot] = {
				crop: null,
				grown: 0
			};
			const barn = {
				...farm.barn,
				[c.id]: (farm.barn[c.id] ?? 0) + c.yield
			};
			return addXp({
				...farm,
				plots,
				barn,
				harvested: farm.harvested + c.yield
			}, c.xp * c.yield);
		}
		case "sell": {
			const have = farm.barn[a.item] ?? 0;
			if (!Number.isInteger(a.n) || a.n < 1 || a.n > have) return null;
			const barn = {
				...farm.barn,
				[a.item]: have - a.n
			};
			if (!barn[a.item]) delete barn[a.item];
			return {
				...farm,
				barn,
				coins: farm.coins + itemSell(a.item) * a.n
			};
		}
		case "fill": {
			const o = farm.orders[a.slot];
			if (!o || ordersLeftToday(farm, farm.at) <= 0) return null;
			const barn = take(farm.barn, o.items);
			if (!barn) return null;
			const orders = farm.orders.slice();
			orders[a.slot] = null;
			const orderWait = farm.orderWait.slice();
			orderWait[a.slot] = 0;
			return refill(addXp({
				...farm,
				barn,
				orders,
				orderWait,
				coins: farm.coins + o.coins,
				ordersDone: farm.ordersDone + 1,
				day: nzDate(new Date(farm.at)),
				dayOrders: 8 - ordersLeftToday(farm, farm.at) + 1
			}, o.xp), farm.at);
		}
		case "skip": {
			if (!farm.orders[a.slot]) return null;
			const orders = farm.orders.slice();
			orders[a.slot] = null;
			const orderWait = farm.orderWait.slice();
			orderWait[a.slot] = farm.at + 6e4;
			return {
				...farm,
				orders,
				orderWait
			};
		}
		case "plot": {
			if (farm.plots.length >= 24) return null;
			const cost = plotCost(farm.plots.length);
			if (farm.coins < cost) return null;
			return {
				...farm,
				coins: farm.coins - cost,
				plots: [...farm.plots, {
					crop: null,
					grown: 0
				}]
			};
		}
		case "build": {
			const b = buildingOf(a.id);
			if (!b || farm.buildings[b.id] || b.level > farm.level || farm.coins < b.cost) return null;
			return {
				...farm,
				coins: farm.coins - b.cost,
				buildings: {
					...farm.buildings,
					[b.id]: []
				}
			};
		}
		case "make": {
			const b = buildingOf(a.b);
			const r = recipeOf(a.b, a.recipe);
			const jobs = farm.buildings[a.b];
			if (!b || !r || !jobs || r.level > farm.level || jobs.length >= b.slots) return null;
			const barn = take(farm.barn, r.needs);
			if (!barn) return null;
			return {
				...farm,
				barn,
				buildings: {
					...farm.buildings,
					[a.b]: [...jobs, {
						recipe: r.id,
						grown: 0
					}]
				}
			};
		}
		case "collect": {
			const jobs = farm.buildings[a.b];
			if (!jobs) return null;
			const done = jobs.filter((j) => j.grown >= (recipeOf(a.b, j.recipe)?.time ?? Infinity));
			if (!done.length) return null;
			const barn = { ...farm.barn };
			let xp = 0;
			for (const j of done) {
				const r = recipeOf(a.b, j.recipe);
				barn[r.makes] = (barn[r.makes] ?? 0) + 1;
				xp += itemXp(r.makes);
			}
			return addXp({
				...farm,
				barn,
				buildings: {
					...farm.buildings,
					[a.b]: jobs.filter((j) => !done.includes(j))
				}
			}, xp);
		}
	}
}
/** Actions in order, each skipped if it can't be done. `done` counts the ones that were. */
function applyActions(farm, actions) {
	let f = farm;
	let done = 0;
	for (const a of actions) {
		const next = act(f, a);
		if (next) {
			f = next;
			done++;
		}
	}
	return {
		farm: f,
		done
	};
}
var tipOf = (farm) => 2 + farm.level;
//#endregion
//#region src/games/hollow/models/apple_tree.glb?url
var apple_tree_default = new URL("apple_tree-CZP3eO00.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/bakery.glb?url
var bakery_default = new URL("bakery-BEdO7Sb2.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/barn.glb?url
var barn_default = new URL("barn-BBXHbTjh.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/cherry_tree.glb?url
var cherry_tree_default = new URL("cherry_tree-DECl7zNJ.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/chicken.glb?url
var chicken_default = new URL("chicken--TXvNa4n.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/coop.glb?url
var coop_default = new URL("coop-D_nkztbX.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/cow.glb?url
var cow_default = new URL("cow-C6_Oirvi.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/cowshed.glb?url
var cowshed_default = new URL("cowshed-B7wD5zIe.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/crop-blueberry.glb?url
var crop_blueberry_default = new URL("crop-blueberry-C2leMfrD.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/crop-cabbage.glb?url
var crop_cabbage_default = new URL("crop-cabbage-DCiVgom1.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/crop-carrot.glb?url
var crop_carrot_default = new URL("crop-carrot-952iEXVz.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/crop-corn.glb?url
var crop_corn_default = new URL("crop-corn-DwzljN-3.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/crop-potato.glb?url
var crop_potato_default = new URL("crop-potato-CKvd7CBC.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/crop-pumpkin.glb?url
var crop_pumpkin_default = new URL("crop-pumpkin-C8Kvxr09.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/crop-rose.glb?url
var crop_rose_default = new URL("crop-rose-BAxcTmv7.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/crop-strawberry.glb?url
var crop_strawberry_default = new URL("crop-strawberry-CMGuf5eH.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/crop-sunflower.glb?url
var crop_sunflower_default = new URL("crop-sunflower-CmXR0Eg5.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/crop-tomato.glb?url
var crop_tomato_default = new URL("crop-tomato-5UOg7RT7.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/crop-watermelon.glb?url
var crop_watermelon_default = new URL("crop-watermelon-Cn3fwnld.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/crop-wheat.glb?url
var crop_wheat_default = new URL("crop-wheat-B8hgz1_e.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/farmhouse.glb?url
var farmhouse_default = new URL("farmhouse-DERLvopx.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/flower_bed.glb?url
var flower_bed_default = new URL("flower_bed-cG-Yq8bL.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/hay_bales.glb?url
var hay_bales_default = new URL("hay_bales-2OEHE1Uk.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/kitchen.glb?url
var kitchen_default = new URL("kitchen-DPFT6NV9.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/mailbox.glb?url
var mailbox_default = new URL("mailbox-694kCjBc.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/market_stand.glb?url
var market_stand_default = new URL("market_stand-DecQ0znS.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/milk_churn.glb?url
var milk_churn_default = new URL("milk_churn-DRvIWkwa.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/order_board.glb?url
var order_board_default = new URL("order_board-9aGire0I.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/picket_fence.glb?url
var picket_fence_default = new URL("picket_fence-srjoclir.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/pine.glb?url
var pine_default$1 = new URL("pine-CecvM8HM.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/plot.glb?url
var plot_default = new URL("plot-DFzdGhvh.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/props.glb?url
var props_default = new URL("props-o8-TMnYN.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/scarecrow.glb?url
var scarecrow_default = new URL("scarecrow-B0KV8Xuk.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/well.glb?url
var well_default = new URL("well-MDO-DytY.glb", import.meta.url).href;
//#endregion
//#region src/games/hollow/models/wheelbarrow.glb?url
var wheelbarrow_default = new URL("wheelbarrow-uvN3oTnM.glb", import.meta.url).href;
//#endregion
//#region node_modules/three/examples/jsm/controls/MapControls.js
var _plane = new Plane();
var _raycaster = new Raycaster();
var _mouse = new Vector2();
var _panCurrent = new Vector3();
/**
* This class is intended for transforming a camera over a map from bird's eye perspective.
* The class shares its implementation with {@link OrbitControls} but uses a specific preset
* for mouse/touch interaction and disables screen space panning by default.
*
* - Orbit: Right mouse, or left mouse + ctrl/meta/shiftKey / touch: two-finger rotate.
* - Zoom: Middle mouse, or mousewheel / touch: two-finger spread or squish.
* - Pan: Left mouse, or arrow keys / touch: one-finger move.
*
* @augments OrbitControls
* @three_import import { MapControls } from 'three/addons/controls/MapControls.js';
*/
var MapControls = class extends OrbitControls {
	constructor(object, domElement) {
		super(object, domElement);
		/**
		* Overwritten and set to `false` to pan orthogonal to world-space direction `camera.up`.
		*
		* @type {boolean}
		* @default false
		*/
		this.screenSpacePanning = false;
		/**
		* This object contains references to the mouse actions used by the controls.
		*
		* ```js
		* controls.mouseButtons = {
		* 	LEFT: THREE.MOUSE.PAN,
		* 	MIDDLE: THREE.MOUSE.DOLLY,
		* 	RIGHT: THREE.MOUSE.ROTATE
		* }
		* ```
		* @type {Object}
		*/
		this.mouseButtons = {
			LEFT: MOUSE.PAN,
			MIDDLE: MOUSE.DOLLY,
			RIGHT: MOUSE.ROTATE
		};
		/**
		* This object contains references to the touch actions used by the controls.
		*
		* ```js
		* controls.mouseButtons = {
		* 	ONE: THREE.TOUCH.PAN,
		* 	TWO: THREE.TOUCH.DOLLY_ROTATE
		* }
		* ```
		* @type {Object}
		*/
		this.touches = {
			ONE: TOUCH.PAN,
			TWO: TOUCH.DOLLY_ROTATE
		};
		this._panWorldStart = new Vector3();
	}
	_handleMouseDownPan(event) {
		super._handleMouseDownPan(event);
		this._panOffset.set(0, 0, 0);
		if (this.screenSpacePanning === true) return;
		_plane.setFromNormalAndCoplanarPoint(this.object.up, this.target);
		const rect = this.domElement.getBoundingClientRect();
		_mouse.x = (event.clientX - rect.left) / rect.width * 2 - 1;
		_mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
		_raycaster.setFromCamera(_mouse, this.object);
		_raycaster.ray.intersectPlane(_plane, this._panWorldStart);
	}
	_handleMouseMovePan(event) {
		if (this.screenSpacePanning === true) {
			super._handleMouseMovePan(event);
			return;
		}
		const rect = this.domElement.getBoundingClientRect();
		_mouse.x = (event.clientX - rect.left) / rect.width * 2 - 1;
		_mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
		_raycaster.setFromCamera(_mouse, this.object);
		if (_raycaster.ray.intersectPlane(_plane, _panCurrent)) {
			_panCurrent.sub(this._panWorldStart);
			this._panOffset.copy(_panCurrent).negate();
			this.update();
		}
	}
};
//#endregion
//#region src/games/hollow/art/paint/crops/blueberry-1.webp?url
var blueberry_1_default = new URL("blueberry-1-CbOOJ-nL.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/blueberry-2.webp?url
var blueberry_2_default = new URL("blueberry-2-Do5FWk7b.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/blueberry-3.webp?url
var blueberry_3_default = new URL("blueberry-3-CZFNtif2.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/cabbage-1.webp?url
var cabbage_1_default = new URL("cabbage-1-B2nBhSpB.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/cabbage-2.webp?url
var cabbage_2_default = new URL("cabbage-2-DtwzuuAA.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/cabbage-3.webp?url
var cabbage_3_default = new URL("cabbage-3-CtK3AvyV.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/carrot-1.webp?url
var carrot_1_default = new URL("carrot-1-fguHSQBM.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/carrot-2.webp?url
var carrot_2_default = new URL("carrot-2-DN7SjJF9.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/carrot-3.webp?url
var carrot_3_default = new URL("carrot-3-CcwIhUbq.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/corn-1.webp?url
var corn_1_default = new URL("corn-1-Bei8s7eL.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/corn-2.webp?url
var corn_2_default = new URL("corn-2-FapmkNzI.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/corn-3.webp?url
var corn_3_default = new URL("corn-3-BBhvkF5Q.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/potato-1.webp?url
var potato_1_default = new URL("potato-1-CnssVC_Q.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/potato-2.webp?url
var potato_2_default = new URL("potato-2-Bf7Q4AXm.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/potato-3.webp?url
var potato_3_default = new URL("potato-3-Dz-Osn1e.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/pumpkin-1.webp?url
var pumpkin_1_default = new URL("pumpkin-1-BGlaVysU.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/pumpkin-2.webp?url
var pumpkin_2_default = new URL("pumpkin-2-D54SYWJ6.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/pumpkin-3.webp?url
var pumpkin_3_default = new URL("pumpkin-3-BrYhBTgW.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/rose-1.webp?url
var rose_1_default = new URL("rose-1-TZGXO_bm.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/rose-2.webp?url
var rose_2_default = new URL("rose-2-ChqUyWAU.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/rose-3.webp?url
var rose_3_default = new URL("rose-3-BvW2tpTi.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/sprout.webp?url
var sprout_default = new URL("sprout-DpocPMpK.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/strawberry-1.webp?url
var strawberry_1_default = new URL("strawberry-1-DNbW9WeL.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/strawberry-2.webp?url
var strawberry_2_default = new URL("strawberry-2-BKJEiRY8.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/strawberry-3.webp?url
var strawberry_3_default = new URL("strawberry-3-68T0sn3l.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/sunflower-1.webp?url
var sunflower_1_default = new URL("sunflower-1-Bxwre28a.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/sunflower-2.webp?url
var sunflower_2_default = new URL("sunflower-2-D-qKgH1w.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/sunflower-3.webp?url
var sunflower_3_default = new URL("sunflower-3-B_GkjBMF.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/tomato-1.webp?url
var tomato_1_default = new URL("tomato-1-CccMUlw3.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/tomato-2.webp?url
var tomato_2_default = new URL("tomato-2-D8p9Drae.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/tomato-3.webp?url
var tomato_3_default = new URL("tomato-3-CPr5F8PN.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/watermelon-1.webp?url
var watermelon_1_default = new URL("watermelon-1-wtlj4SsR.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/watermelon-2.webp?url
var watermelon_2_default = new URL("watermelon-2-BZRC3AU3.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/watermelon-3.webp?url
var watermelon_3_default = new URL("watermelon-3-DXAG8ue8.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/wheat-1.webp?url
var wheat_1_default = new URL("wheat-1-CGrFOgMX.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/wheat-2.webp?url
var wheat_2_default = new URL("wheat-2-Bm49cors.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/crops/wheat-3.webp?url
var wheat_3_default = new URL("wheat-3-wPQfPyo1.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/ground/grass.webp?url
var grass_default = new URL("grass-C2w56K4X.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/ground/path.webp?url
var path_default = new URL("path-OgJ1H-H2.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/ground/soil.webp?url
var soil_default = new URL("soil-DijxAYBb.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/sky/horizon-800.webp?url
var horizon_800_default = new URL("horizon-800-ovRXeQz2.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/sky/horizon.webp?url
var horizon_default = new URL("horizon-CvUY3poc.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/trees/apple.webp?url
var apple_default = new URL("apple-JAi-Hb69.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/trees/bush.webp?url
var bush_default = new URL("bush-DkP3HbOW.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/trees/cherry.webp?url
var cherry_default = new URL("cherry-DjGQOxdT.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/trees/oak.webp?url
var oak_default = new URL("oak-CIJTspfN.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/art/paint/trees/pine.webp?url
var pine_default = new URL("pine-CjXfm3JC.webp", import.meta.url).href;
//#endregion
//#region src/games/hollow/ground.ts
var PAINT = /* #__PURE__ */ Object.assign({
	"./art/paint/crops/blueberry-1.webp": blueberry_1_default,
	"./art/paint/crops/blueberry-2.webp": blueberry_2_default,
	"./art/paint/crops/blueberry-3.webp": blueberry_3_default,
	"./art/paint/crops/cabbage-1.webp": cabbage_1_default,
	"./art/paint/crops/cabbage-2.webp": cabbage_2_default,
	"./art/paint/crops/cabbage-3.webp": cabbage_3_default,
	"./art/paint/crops/carrot-1.webp": carrot_1_default,
	"./art/paint/crops/carrot-2.webp": carrot_2_default,
	"./art/paint/crops/carrot-3.webp": carrot_3_default,
	"./art/paint/crops/corn-1.webp": corn_1_default,
	"./art/paint/crops/corn-2.webp": corn_2_default,
	"./art/paint/crops/corn-3.webp": corn_3_default,
	"./art/paint/crops/potato-1.webp": potato_1_default,
	"./art/paint/crops/potato-2.webp": potato_2_default,
	"./art/paint/crops/potato-3.webp": potato_3_default,
	"./art/paint/crops/pumpkin-1.webp": pumpkin_1_default,
	"./art/paint/crops/pumpkin-2.webp": pumpkin_2_default,
	"./art/paint/crops/pumpkin-3.webp": pumpkin_3_default,
	"./art/paint/crops/rose-1.webp": rose_1_default,
	"./art/paint/crops/rose-2.webp": rose_2_default,
	"./art/paint/crops/rose-3.webp": rose_3_default,
	"./art/paint/crops/sprout.webp": sprout_default,
	"./art/paint/crops/strawberry-1.webp": strawberry_1_default,
	"./art/paint/crops/strawberry-2.webp": strawberry_2_default,
	"./art/paint/crops/strawberry-3.webp": strawberry_3_default,
	"./art/paint/crops/sunflower-1.webp": sunflower_1_default,
	"./art/paint/crops/sunflower-2.webp": sunflower_2_default,
	"./art/paint/crops/sunflower-3.webp": sunflower_3_default,
	"./art/paint/crops/tomato-1.webp": tomato_1_default,
	"./art/paint/crops/tomato-2.webp": tomato_2_default,
	"./art/paint/crops/tomato-3.webp": tomato_3_default,
	"./art/paint/crops/watermelon-1.webp": watermelon_1_default,
	"./art/paint/crops/watermelon-2.webp": watermelon_2_default,
	"./art/paint/crops/watermelon-3.webp": watermelon_3_default,
	"./art/paint/crops/wheat-1.webp": wheat_1_default,
	"./art/paint/crops/wheat-2.webp": wheat_2_default,
	"./art/paint/crops/wheat-3.webp": wheat_3_default,
	"./art/paint/ground/grass.webp": grass_default,
	"./art/paint/ground/path.webp": path_default,
	"./art/paint/ground/soil.webp": soil_default,
	"./art/paint/sky/horizon-800.webp": horizon_800_default,
	"./art/paint/sky/horizon.webp": horizon_default,
	"./art/paint/trees/apple.webp": apple_default,
	"./art/paint/trees/bush.webp": bush_default,
	"./art/paint/trees/cherry.webp": cherry_default,
	"./art/paint/trees/oak.webp": oak_default,
	"./art/paint/trees/pine.webp": pine_default
});
var paintUrl = (name) => PAINT[`./art/paint/${name}.webp`];
var loader = new TextureLoader();
/** A painted texture that repeats every `size` units, or null when it isn't painted yet. */
function tile(name, repeatX, repeatY, anisotropy) {
	const u = paintUrl(name);
	if (!u) return null;
	const t = loader.load(u);
	t.colorSpace = SRGBColorSpace;
	t.wrapS = t.wrapT = RepeatWrapping;
	t.repeat.set(repeatX, repeatY);
	t.anisotropy = anisotropy;
	return t;
}
/** A soft-edged mask: white in the middle fading to clear at the edges (round or a rounded box), drawn once. */
function softMask(round, edge = .22) {
	if (typeof document === "undefined") return null;
	const c = document.createElement("canvas");
	c.width = c.height = 128;
	const g = c.getContext("2d");
	if (!g) return null;
	const img = g.createImageData(128, 128);
	for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
		const u = (x + .5) / 128 * 2 - 1;
		const v = (y + .5) / 128 * 2 - 1;
		const wobble = .04 * Math.sin(u * 9 + v * 4) + .03 * Math.sin(v * 11 - u * 3);
		const d = round ? Math.hypot(u, v) : Math.max(Math.abs(u) ** 6 + Math.abs(v) ** 6, 0) ** (1 / 6);
		const a = Math.min(1, Math.max(0, (1 + wobble - d) / edge));
		const i = (y * 128 + x) * 4;
		img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.round(a * 255);
		img.data[i + 3] = 255;
	}
	g.putImageData(img, 0, 0);
	return new CanvasTexture(c);
}
function flat(w, h, mat, x, y, z, turn = 0) {
	const m = new Mesh(new PlaneGeometry(w, h), mat);
	m.rotation.x = -Math.PI / 2;
	m.rotation.z = turn;
	m.position.set(x, y, z);
	m.receiveShadow = true;
	return m;
}
/**
* `yards`: [x, z, radius] spots of worn dirt under buildings. `field`: the first row's middle [x, z], the field's width,
* the gap between rows and the most rows.
*/
function buildGround(anisotropy, field, yards) {
	const grassTex = tile("ground/grass", 48, 48, anisotropy);
	const grass = new Mesh(new CircleGeometry(90, 48), new MeshLambertMaterial(grassTex ? {
		map: grassTex,
		color: "#dcefc4"
	} : { color: "#7cbf4e" }));
	grass.rotation.x = -Math.PI / 2;
	grass.receiveShadow = true;
	const extras = [];
	const box = softMask(false);
	const round = softMask(true);
	const dirt = (w, h, name, colour, size, mask) => {
		const map = tile(name, w / size, h / size, anisotropy);
		return new MeshLambertMaterial({
			...map ? { map } : { color: colour },
			...mask ? {
				alphaMap: mask,
				transparent: true
			} : {},
			depthWrite: false,
			polygonOffset: true,
			polygonOffsetFactor: -1
		});
	};
	extras.push(flat(44, 4.2, dirt(44, 4.2, "ground/path", "#d9c08f", 4, box), 0, .012, -7));
	for (const [x, z, r] of yards) extras.push(flat(r * 2, r * 2, dirt(r * 2, r * 2, "ground/path", "#cdb27f", 4, round), x, .008, z));
	const [fx, fz, fw, gap, most] = field;
	const fd = most * gap + 1.6;
	const soil = flat(fw, fd, dirt(fw, fd, "ground/soil", "#8a6243", 3.5, box), fx, .016, fz);
	extras.push(soil);
	const fieldRows = (rows) => {
		const n = Math.max(1, Math.min(most, rows));
		soil.scale.y = (n * gap + 1.6) / fd;
		soil.position.z = fz + (n - 1) * gap / 2;
	};
	fieldRows(1);
	const sky = paintUrl("sky/horizon");
	if (sky) {
		const t = loader.load(sky);
		t.colorSpace = SRGBColorSpace;
		t.wrapS = MirroredRepeatWrapping;
		t.repeat.set(4, 1);
		const ring = new Mesh(new CylinderGeometry(88, 88, 44, 64, 1, true), new MeshBasicMaterial({
			map: t,
			side: 1,
			fog: false
		}));
		ring.position.y = 14;
		extras.push(ring);
	}
	return {
		grass,
		extras,
		fieldRows
	};
}
var spriteMats = /* @__PURE__ */ new Map();
var shadowTex;
/**
* A painted tree (docs/hollow-art/config.json, folder trees) standing at its foot, `height` units tall, with a soft shadow
* under it; null until that painting exists (the 3D model stands in).
*/
function paintedTree(name, height) {
	const s = paintedSprite(`trees/${name}`, height);
	if (!s) return null;
	const g = new Group();
	g.add(s);
	if (shadowTex === void 0) shadowTex = softMask(true, .9);
	if (shadowTex) {
		const sh = flat(height * .7, height * .45, new MeshBasicMaterial({
			color: "#203a10",
			alphaMap: shadowTex,
			transparent: true,
			opacity: .35,
			depthWrite: false
		}), .4, .02, .2);
		sh.raycast = () => {};
		g.add(sh);
	}
	return g;
}
/** One painted cut-out (e.g. 'trees/oak', 'crops/corn-3') standing at its foot, `height` units tall; null until painted. */
function paintedSprite(name, height) {
	const u = paintUrl(name);
	if (!u) return null;
	let mat = spriteMats.get(name);
	if (!mat) {
		const t = loader.load(u, (tex) => {
			const img = tex.image;
			for (const s of sprites.get(name) ?? []) s.scale.set(s.userData.h * img.width / img.height, s.userData.h, 1);
		});
		t.colorSpace = SRGBColorSpace;
		mat = new SpriteMaterial({
			map: t,
			alphaTest: .4,
			fog: true
		});
		spriteMats.set(name, mat);
	}
	const s = new Sprite(mat);
	s.center.set(.5, .02);
	s.userData.h = height;
	const img = mat.map?.image;
	s.scale.set(img?.width ? height * img.width / img.height : height, height, 1);
	s.raycast = () => {};
	sprites.set(name, [...sprites.get(name) ?? [], s]);
	return s;
}
/** How tall each crop stands when ripe (units; a plot is about 2 wide), and how many plants fill a plot. */
var CROP_LOOK = {
	wheat: {
		h: 1.3,
		n: 3
	},
	carrot: {
		h: .85,
		n: 3
	},
	corn: {
		h: 2.3,
		n: 3
	},
	tomato: {
		h: 1.5,
		n: 2
	},
	strawberry: {
		h: .7,
		n: 3
	},
	potato: {
		h: 1,
		n: 2
	},
	sunflower: {
		h: 2.6,
		n: 2
	},
	pumpkin: {
		h: 1,
		n: 1
	},
	blueberry: {
		h: 1.3,
		n: 2
	},
	cabbage: {
		h: .9,
		n: 2
	},
	watermelon: {
		h: .9,
		n: 1
	},
	rose: {
		h: 1.4,
		n: 2
	}
};
var STAGE_H = [
	.3,
	.45,
	.75,
	1
];
var SPOTS$1 = {
	1: [[0, 0]],
	2: [[-.45, -.15], [.45, .15]],
	3: [
		[-.6, -.3],
		[.6, -.3],
		[0, .3]
	]
};
/**
* A plot's painted plants (docs/hollow-art/config.json, folder crops) at growth `stage` 0-3: a seedling at 0, then the
* crop's own young, growing and ripe paintings. Null until that painting exists (the 3D model stands in).
*/
function paintedCrop(id, stage) {
	const look = CROP_LOOK[id] ?? {
		h: 1,
		n: 2
	};
	const name = stage <= 0 ? "crops/sprout" : `crops/${id}-${stage}`;
	if (!paintUrl(name)) return null;
	const n = stage <= 0 ? 3 : look.n;
	const h = (stage <= 0 ? .35 : look.h * STAGE_H[stage]) * 1.45;
	const g = new Group();
	for (const [x, z] of SPOTS$1[n]) {
		const s = paintedSprite(name, h);
		if (!s) return null;
		s.position.set(x, .05, z);
		g.add(s);
	}
	return g;
}
var sprites = /* @__PURE__ */ new Map();
//#endregion
//#region src/games/hollow/scene.ts
var MODEL_URLS = /* #__PURE__ */ Object.assign({
	"./models/apple_tree.glb": apple_tree_default,
	"./models/bakery.glb": bakery_default,
	"./models/barn.glb": barn_default,
	"./models/cherry_tree.glb": cherry_tree_default,
	"./models/chicken.glb": chicken_default,
	"./models/coop.glb": coop_default,
	"./models/cow.glb": cow_default,
	"./models/cowshed.glb": cowshed_default,
	"./models/crop-blueberry.glb": crop_blueberry_default,
	"./models/crop-cabbage.glb": crop_cabbage_default,
	"./models/crop-carrot.glb": crop_carrot_default,
	"./models/crop-corn.glb": crop_corn_default,
	"./models/crop-potato.glb": crop_potato_default,
	"./models/crop-pumpkin.glb": crop_pumpkin_default,
	"./models/crop-rose.glb": crop_rose_default,
	"./models/crop-strawberry.glb": crop_strawberry_default,
	"./models/crop-sunflower.glb": crop_sunflower_default,
	"./models/crop-tomato.glb": crop_tomato_default,
	"./models/crop-watermelon.glb": crop_watermelon_default,
	"./models/crop-wheat.glb": crop_wheat_default,
	"./models/farmhouse.glb": farmhouse_default,
	"./models/flower_bed.glb": flower_bed_default,
	"./models/hay_bales.glb": hay_bales_default,
	"./models/kitchen.glb": kitchen_default,
	"./models/mailbox.glb": mailbox_default,
	"./models/market_stand.glb": market_stand_default,
	"./models/milk_churn.glb": milk_churn_default,
	"./models/order_board.glb": order_board_default,
	"./models/picket_fence.glb": picket_fence_default,
	"./models/pine.glb": pine_default$1,
	"./models/plot.glb": plot_default,
	"./models/props.glb": props_default,
	"./models/scarecrow.glb": scarecrow_default,
	"./models/well.glb": well_default,
	"./models/wheelbarrow.glb": wheelbarrow_default
});
var url = (name) => MODEL_URLS[`./models/${name}.glb`];
/** The field: 6 plots a row, up to 4 rows. */
var COLS = 6;
var GAP = 2.25;
var FIELD_Z = .5;
function plotSpot(i) {
	const col = i % COLS;
	const row = Math.floor(i / COLS);
	return new Vector3((col - 5 / 2) * GAP, 0, FIELD_Z + (row - 1.5) * GAP);
}
/** Where things stand (x, z, turn). */
var SPOTS = {
	farmhouse: [
		-12,
		-10.5,
		.35
	],
	barn: [
		12,
		-10.5,
		-.35
	],
	well: [
		-9.5,
		-1.5,
		.4
	],
	market: [
		9.5,
		6,
		Math.PI + .3
	],
	orders: [
		-9.5,
		6,
		Math.PI - .3
	],
	coop: [
		-15.5,
		0,
		.9
	],
	cowshed: [
		16.5,
		0,
		-.9
	],
	bakery: [
		4,
		-11,
		0
	],
	kitchen: [
		17,
		9.5,
		-.7
	]
};
var STAGES = [
	0,
	.1,
	.4,
	1
];
/** Lifts a model whose lowest point is below the ground so it stands on the grass, not sunk into it. */
function sitOnGround(obj) {
	obj.updateWorldMatrix(true, true);
	const box = new Box3().setFromObject(obj);
	if (Number.isFinite(box.min.y) && box.min.y < 0) obj.position.y -= box.min.y - .01;
}
var FarmScene = class {
	host;
	renderer;
	scene = new Scene();
	camera;
	controls;
	models = /* @__PURE__ */ new Map();
	plots = [];
	plotKeys = [];
	buildings = /* @__PURE__ */ new Map();
	animals = [];
	animalsFor = /* @__PURE__ */ new Set();
	rain;
	rainOn = 0;
	sun;
	hemi;
	sparkles = [];
	forSale;
	labels = /* @__PURE__ */ new Map();
	labelLayer;
	raf = 0;
	running = true;
	last = performance.now();
	start = performance.now();
	ready;
	ground;
	fieldRows = () => {};
	/** Every model is in (a farm drawn before then would have plots with no soil). */
	loaded = false;
	drawn = false;
	down = null;
	farm = null;
	now = 0;
	onPick = () => {};
	constructor(host) {
		this.host = host;
		const small = Math.min(window.innerWidth, window.innerHeight) < 700;
		this.renderer = new WebGLRenderer({
			antialias: !small,
			powerPreference: "high-performance"
		});
		this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2));
		this.renderer.shadowMap.enabled = true;
		this.renderer.shadowMap.type = 1;
		this.renderer.outputColorSpace = SRGBColorSpace;
		this.renderer.toneMapping = 4;
		this.renderer.toneMappingExposure = 1.05;
		host.appendChild(this.renderer.domElement);
		this.renderer.domElement.className = "hh-canvas";
		this.labelLayer = document.createElement("div");
		this.labelLayer.className = "hh-labels";
		host.appendChild(this.labelLayer);
		this.scene.background = new Color("#9fd3f0");
		this.scene.fog = new Fog("#bfe3f5", 85, 170);
		this.camera = new PerspectiveCamera(42, 1, .5, 300);
		this.camera.position.set(0, 26, 27);
		this.hemi = new HemisphereLight("#fff6e0", "#5d8a3a", 1.6);
		this.scene.add(this.hemi);
		this.sun = new DirectionalLight("#fff1d0", 2.4);
		this.sun.position.set(-18, 30, 14);
		this.sun.castShadow = true;
		this.sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
		const s = this.sun.shadow.camera;
		s.left = -30;
		s.right = 30;
		s.top = 30;
		s.bottom = -30;
		s.far = 90;
		this.sun.shadow.bias = -5e-4;
		this.scene.add(this.sun);
		const rows = Math.ceil(24 / COLS);
		const yards = [
			[...SPOTS.farmhouse.slice(0, 2), 3.6],
			[...SPOTS.barn.slice(0, 2), 4],
			[...SPOTS.bakery.slice(0, 2), 2.8],
			[...SPOTS.coop.slice(0, 2), 2.6],
			[...SPOTS.cowshed.slice(0, 2), 3],
			[...SPOTS.kitchen.slice(0, 2), 2.8],
			[...SPOTS.market.slice(0, 2), 2.6],
			[...SPOTS.well.slice(0, 2), 1.8]
		];
		const ground = buildGround(this.renderer.capabilities.getMaxAnisotropy(), [
			0,
			FIELD_Z - 1.5 * GAP,
			15.1,
			GAP,
			rows
		], yards);
		this.fieldRows = ground.fieldRows;
		this.ground = ground.grass;
		this.scene.add(this.ground, ...ground.extras);
		const drops = 1400;
		const pos = new Float32Array(drops * 6);
		for (let i = 0; i < drops; i++) {
			const x = (Math.random() - .5) * 60;
			const y = Math.random() * 30;
			const z = (Math.random() - .5) * 50;
			pos.set([
				x,
				y,
				z,
				x + .15,
				y - .9,
				z
			], i * 6);
		}
		const rg = new BufferGeometry();
		rg.setAttribute("position", new BufferAttribute(pos, 3));
		this.rain = new LineSegments(rg, new LineBasicMaterial({
			color: "#dff1ff",
			transparent: true,
			opacity: 0
		}));
		this.rain.frustumCulled = false;
		this.scene.add(this.rain);
		this.forSale = new Group();
		const post = new Mesh(new BoxGeometry(.15, 1.1, .15), new MeshLambertMaterial({ color: "#7a5230" }));
		post.position.y = .55;
		const board = new Mesh(new BoxGeometry(1.2, .7, .08), new MeshLambertMaterial({ color: "#c99a5b" }));
		board.position.y = 1.1;
		const soil = new Mesh(new BoxGeometry(1.8, .05, 1.8), new MeshLambertMaterial({
			color: "#6f8f4a",
			transparent: true,
			opacity: .7
		}));
		this.forSale.add(post, board, soil);
		this.forSale.userData.pick = { kind: "buyplot" };
		this.scene.add(this.forSale);
		this.controls = new MapControls(this.camera, this.renderer.domElement);
		this.controls.target.set(0, 0, 0);
		this.controls.enableDamping = true;
		this.controls.screenSpacePanning = false;
		this.controls.minDistance = 14;
		this.controls.maxDistance = 72;
		this.controls.minPolarAngle = .45;
		this.controls.maxPolarAngle = 1.1;
		this.controls.minAzimuthAngle = -.7;
		this.controls.maxAzimuthAngle = .7;
		this.controls.addEventListener("change", () => {
			const t = this.controls.target;
			t.x = Math.max(-18, Math.min(18, t.x));
			t.z = Math.max(-12, Math.min(12, t.z));
			t.y = 0;
		});
		const el = this.renderer.domElement;
		el.addEventListener("pointerdown", this.onDown);
		el.addEventListener("pointerup", this.onUp);
		window.addEventListener("resize", this.resize);
		document.addEventListener("visibilitychange", this.onVisible);
		this.resize();
		this.ready = this.load();
		this.loop();
	}
	/** Loads every model once. */
	async load() {
		const loader = new GLTFLoader();
		loader.setMeshoptDecoder(MeshoptDecoder);
		const names = Object.keys(MODEL_URLS).map((k) => k.replace("./models/", "").replace(".glb", ""));
		await Promise.all(names.map((n) => new Promise((resolve) => {
			loader.load(url(n), (g) => {
				g.scene.traverse((o) => {
					const m = o;
					if (m.isMesh) {
						m.castShadow = true;
						m.receiveShadow = true;
					}
				});
				this.models.set(n, g.scene);
				resolve();
			}, void 0, () => resolve());
		})));
		this.loaded = true;
		this.dress();
		if (this.farm) this.show(this.farm, this.now);
	}
	/** A copy of one named part of a model (or the whole model). */
	part(model, name) {
		const g = this.models.get(model);
		if (!g) return null;
		const src = name ? g.getObjectByName(name) : g;
		if (!src) return null;
		const c = src.clone(true);
		c.position.set(0, 0, 0);
		c.rotation.set(0, 0, 0);
		return c;
	}
	place(obj, x, z, turn = 0, scale = 1) {
		if (!obj) return null;
		obj.position.set(x, 0, z);
		obj.rotation.y = turn;
		obj.scale.multiplyScalar(scale);
		this.scene.add(obj);
		sitOnGround(obj);
		return obj;
	}
	/** The fixed scenery: farmhouse, barn, well, market, orders board, trees, fences. */
	dress() {
		for (const [model, name, spot, pick] of [
			[
				"farmhouse",
				"building-farmhouse",
				"farmhouse",
				null
			],
			[
				"barn",
				"building-barn",
				"barn",
				{ kind: "barn" }
			],
			[
				"well",
				"building-well",
				"well",
				{ kind: "well" }
			],
			[
				"market_stand",
				"building-market_stand",
				"market",
				{ kind: "market" }
			],
			[
				"order_board",
				"building-order_board",
				"orders",
				{ kind: "orders" }
			]
		]) {
			const [x, z, turn] = SPOTS[spot];
			const o = this.place(this.part(model, name), x, z, turn, model === "well" ? 1.1 : 1);
			if (o && pick) o.userData.pick = pick;
		}
		this.place(this.part("mailbox", "building-mailbox"), -7, -7.5, .3);
		this.place(this.part("scarecrow", "decor-scarecrow"), 7.8, 1, -.4);
		this.place(this.part("hay_bales", "decor-hay_bales"), 9.5, -7.5, .6);
		this.place(this.part("wheelbarrow", "decor-wheelbarrow"), -8.5, 2.8, 1.2);
		this.place(this.part("flower_bed", "decor-flower_bed"), -9.5, -7.5, 0);
		this.place(this.part("flower_bed", "decor-flower_bed"), -14.5, -6.5, 0);
		this.place(this.part("milk_churn", "decor-milk_churn"), 14, -6.5, 0);
		for (let x = -7; x <= 7; x += 2.1) this.place(this.part("picket_fence", "decor-picket_fence"), x, 6.4, 0);
		const trees = [
			[
				"apple_tree",
				"tree-apple_tree-ready",
				-19,
				-14
			],
			[
				"cherry_tree",
				"tree-cherry_tree-ready",
				-6,
				-14.5
			],
			[
				"apple_tree",
				"tree-apple_tree-mature",
				6.5,
				-15
			],
			[
				"cherry_tree",
				"tree-cherry_tree-mature",
				19.5,
				-13
			],
			[
				"pine",
				"tree-pine-mature",
				-22,
				-4
			],
			[
				"pine",
				"tree-pine-ready",
				23,
				-6
			],
			[
				"apple_tree",
				"tree-apple_tree-ready",
				-21,
				6
			],
			[
				"cherry_tree",
				"tree-cherry_tree-ready",
				22,
				5
			],
			[
				"pine",
				"tree-pine-young",
				-20,
				14
			]
		];
		const painted = {
			apple_tree: ["apple", 5],
			cherry_tree: ["cherry", 5],
			pine: ["pine", 6.5]
		};
		for (const [m, n, x, z] of trees) {
			const [pn, h] = painted[m];
			const p = paintedTree(pn, h);
			if (p) this.place(p, x, z);
			else this.place(this.part(m, n), x, z, x * .3);
		}
		const clumps = [
			"prop-forest_round_1",
			"prop-forest_round_2",
			"prop-forest_round_3",
			"prop-forest_pine_1",
			"prop-forest_pine_2"
		];
		for (let i = 0; i < 26; i++) {
			const a = i / 26 * Math.PI * 2;
			const r = 33 + i % 3 * 4;
			const size = 1.2 + i % 2 * .3;
			const x = Math.cos(a) * r;
			const z = Math.sin(a) * r * .8 - 2;
			const p = paintedTree(i % 5 >= 3 ? "pine" : "oak", (i % 5 >= 3 ? 8 : 7) * size);
			if (p) this.place(p, x, z);
			else this.place(this.part("props", clumps[i % clumps.length]), x, z, a, size);
		}
		for (let i = 0; i < 14; i++) {
			const a = i / 14 * Math.PI * 2 + .2;
			const x = Math.cos(a) * 25;
			const z = Math.sin(a) * 18;
			const bush = i % 2 ? paintedTree("bush", 1.8) : null;
			if (bush) this.place(bush, x, z);
			else this.place(this.part("props", i % 2 ? "prop-bush_1" : "prop-rock_1"), x, z, a);
		}
	}
	/** The farm as it is now: plots, crops, buildings, animals and rain. */
	show(farm, now) {
		this.farm = farm;
		this.now = now;
		if (!this.loaded) return;
		for (let i = 0; i < farm.plots.length; i++) {
			if (!this.plots[i]) {
				const g = new Group();
				g.position.copy(plotSpot(i));
				const soil = this.part("plot", "plot");
				if (soil) g.add(soil);
				g.userData.pick = {
					kind: "plot",
					i
				};
				this.scene.add(g);
				this.plots[i] = g;
				this.plotKeys[i] = "";
			}
			const p = farm.plots[i];
			const c = cropOf(p.crop);
			const progress = c ? p.grown / c.grow : 0;
			const stage = c ? STAGES.reduce((s, at, k) => progress >= at ? k : s, 0) : -1;
			const key = c ? `${c.id}:${stage}` : "";
			if (key !== this.plotKeys[i]) {
				const g = this.plots[i];
				const old = g.getObjectByName("crop");
				if (old) g.remove(old);
				if (c) {
					const painted = paintedCrop(c.id, stage);
					const crop = painted ?? this.part(`crop-${c.id}`, `crop-${c.id}-${stage}`);
					if (crop) {
						crop.name = "crop";
						if (!painted) crop.scale.multiplyScalar(this.cropScale(c.id));
						g.add(crop);
						if (!this.plotKeys[i] && this.drawn) g.userData.pop = performance.now();
					}
				}
				this.plotKeys[i] = key;
			}
			this.plots[i].userData.ripe = isRipe(p);
		}
		this.forSale.visible = farm.plots.length < 24;
		this.fieldRows(Math.ceil(farm.plots.length / COLS));
		if (this.forSale.visible) this.forSale.position.copy(plotSpot(farm.plots.length));
		for (const b of BUILDINGS) {
			const owned = !!farm.buildings[b.id];
			const have = this.buildings.get(b.id);
			if (have && have.owned === owned) continue;
			if (have) this.scene.remove(have.group);
			const model = b.id === "cowshed" ? "cowshed" : b.id;
			const name = b.id === "coop" ? "home-coop" : b.id === "cowshed" ? "home-cow_barn" : `building-${b.id}`;
			const obj = this.part(model, name);
			if (!obj) continue;
			const group = new Group();
			group.add(obj);
			const [x, z, turn] = SPOTS[b.id];
			group.position.set(x, 0, z);
			group.rotation.y = turn;
			if (!owned) obj.traverse((o) => {
				const m = o;
				if (m.isMesh) {
					m.castShadow = false;
					const mats = (Array.isArray(m.material) ? m.material : [m.material]).map((mat) => {
						const c = mat.clone();
						c.transparent = true;
						c.opacity = .3;
						c.depthWrite = false;
						return c;
					});
					m.material = Array.isArray(m.material) ? mats : mats[0];
				}
			});
			sitOnGround(obj);
			group.userData.pick = {
				kind: "building",
				id: b.id
			};
			this.scene.add(group);
			this.buildings.set(b.id, {
				group,
				owned
			});
		}
		for (const [home, model, name, count] of [[
			"coop",
			"chicken",
			"animal-chicken",
			3
		], [
			"cowshed",
			"cow",
			"animal-cow-rigid",
			2
		]]) {
			if (!farm.buildings[home] || this.animalsFor.has(home)) continue;
			this.animalsFor.add(home);
			const [hx, hz] = SPOTS[home];
			for (let k = 0; k < count; k++) {
				const a = this.part(model, name);
				if (!a) continue;
				const spot = new Vector3(hx + (hx < 0 ? 4.5 : -4.5) + (k - 1) * 1.2, 0, hz + 2.5 + k * 1.3);
				a.position.copy(spot);
				this.scene.add(a);
				this.animals.push({
					obj: a,
					home: spot,
					phase: k * 2.1,
					speed: model === "cow" ? .25 : .7
				});
			}
		}
		this.rainOn = farm.rainUntil > now ? 1 : 0;
		this.updateLabels(farm);
		this.drawn = true;
	}
	cropScales = /* @__PURE__ */ new Map();
	/** Every crop fits its plot: the ripe model's width decides the scale for all its stages. */
	cropScale(id) {
		const known = this.cropScales.get(id);
		if (known) return known;
		const ripe = this.part(`crop-${id}`, `crop-${id}-3`);
		let s = 1;
		if (ripe) {
			const size = new Box3().setFromObject(ripe).getSize(new Vector3());
			s = Math.min(1.15, 2 / Math.max(size.x, size.z, .01));
		}
		this.cropScales.set(id, s);
		return s;
	}
	/** Words over things: ready jobs, buildings to buy, and the big places. */
	updateLabels(farm) {
		const want = /* @__PURE__ */ new Map();
		const v = (x, y, z) => new Vector3(x, y, z);
		want.set("market", {
			text: "🧺 Market",
			at: v(SPOTS.market[0], 3.6, SPOTS.market[1]),
			cls: "place"
		});
		want.set("orders", {
			text: "📋 Orders",
			at: v(SPOTS.orders[0], 3.2, SPOTS.orders[1]),
			cls: "place"
		});
		want.set("barn", {
			text: "🏠 Barn",
			at: v(SPOTS.barn[0], 7.5, SPOTS.barn[1]),
			cls: "place"
		});
		want.set("well", {
			text: "💧 Rain well",
			at: v(SPOTS.well[0], 4, SPOTS.well[1]),
			cls: "place"
		});
		const raining = farm.rainUntil > this.now;
		farm.plots.forEach((pl, i) => {
			const at = plotSpot(i);
			const c = cropOf(pl.crop);
			if (!c) want.set(`plot${i}`, {
				text: "＋ plant",
				at: v(at.x, .6, at.z),
				cls: "empty"
			});
			else if (isRipe(pl)) want.set(`plot${i}`, {
				text: "✨ ready",
				at: v(at.x, 1.6, at.z),
				cls: "ripe"
			});
			else {
				const left = Math.ceil((c.grow - pl.grown) / (raining ? 1 : SLOW_SPEED));
				const time = left >= 3600 ? `${Math.floor(left / 3600)} h ${Math.ceil(left % 3600 / 60)} min` : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
				want.set(`plot${i}`, {
					text: `${raining ? "🌧️" : "🌱"} ${time}`,
					at: v(at.x, 1.2, at.z),
					cls: raining ? "wet" : "grow"
				});
			}
		});
		if (farm.plots.length < 24) {
			const p = plotSpot(farm.plots.length);
			want.set("buyplot", {
				text: "➕ Plot",
				at: v(p.x, 2, p.z),
				cls: "small"
			});
		}
		for (const b of BUILDINGS) {
			const [x, z] = SPOTS[b.id];
			const jobs = farm.buildings[b.id];
			if (!jobs) {
				want.set(b.id, {
					text: farm.level >= b.level ? `${b.emoji} ${b.name}: ${b.cost} coins` : `🔒 ${b.name}: level ${b.level}`,
					at: v(x, 4.5, z),
					cls: farm.level >= b.level ? "buy" : "locked"
				});
				continue;
			}
			const ready = jobs.filter((j) => j.grown >= (recipeOf(b.id, j.recipe)?.time ?? Infinity)).length;
			if (ready) want.set(b.id, {
				text: `${b.emoji} ${ready} ready!`,
				at: v(x, 4.8, z),
				cls: "ready"
			});
			else if (jobs.length) want.set(b.id, {
				text: `${b.emoji} working…`,
				at: v(x, 4.8, z),
				cls: "small"
			});
			else want.set(b.id, {
				text: `${b.emoji} ${b.name}`,
				at: v(x, 4.8, z),
				cls: "small"
			});
		}
		for (const [k, l] of this.labels) if (!want.has(k)) {
			l.el.remove();
			this.labels.delete(k);
		}
		for (const [k, w] of want) {
			let l = this.labels.get(k);
			if (!l) {
				const el = document.createElement("div");
				this.labelLayer.appendChild(el);
				l = {
					el,
					at: w.at
				};
				this.labels.set(k, l);
			}
			l.at = w.at;
			if (l.el.textContent !== w.text) l.el.textContent = w.text;
			const cls = `hh-label hh-label--${w.cls}`;
			if (l.el.className !== cls) l.el.className = cls;
		}
	}
	/** Where a farm spot is on the screen (for the guide's pointer), or null while it's off screen. */
	screenOf(p) {
		let at = null;
		if (p.kind === "plot") at = plotSpot(p.i).add(new Vector3(0, .6, 0));
		else if (p.kind === "market") at = new Vector3(SPOTS.market[0], 2, SPOTS.market[1]);
		else if (p.kind === "orders") at = new Vector3(SPOTS.orders[0], 2, SPOTS.orders[1]);
		else if (p.kind === "barn") at = new Vector3(SPOTS.barn[0], 3, SPOTS.barn[1]);
		else if (p.kind === "well") at = new Vector3(SPOTS.well[0], 1.5, SPOTS.well[1]);
		else if (p.kind === "building") at = new Vector3(SPOTS[p.id][0], 2, SPOTS[p.id][1]);
		if (!at) return null;
		const s = at.project(this.camera);
		if (s.z > 1 || Math.abs(s.x) > 1.05 || Math.abs(s.y) > 1.05) return null;
		const r = this.renderer.domElement.getBoundingClientRect();
		return {
			x: (s.x + 1) / 2 * r.width,
			y: (1 - s.y) / 2 * r.height
		};
	}
	/** The camera looks at the field again. */
	home() {
		this.controls.target.set(0, 0, 0);
		this.fitCamera();
	}
	fitCamera() {
		const r = this.host.getBoundingClientRect();
		const aspect = Math.max(.3, r.width / Math.max(1, r.height));
		const d = Math.min(70, Math.max(28, 22 / (.77 * aspect)));
		const dir = new Vector3(0, .72, .7).normalize();
		this.camera.position.copy(this.controls.target).addScaledVector(dir, d);
		this.camera.lookAt(this.controls.target);
	}
	resize = () => {
		const r = this.host.getBoundingClientRect();
		this.renderer.setSize(r.width, r.height, false);
		this.camera.aspect = r.width / Math.max(1, r.height);
		this.camera.updateProjectionMatrix();
		if (!this.fitted) {
			this.fitted = true;
			this.fitCamera();
		}
	};
	fitted = false;
	onVisible = () => {
		this.running = !document.hidden;
		if (this.running) this.loop();
	};
	onDown = (e) => {
		this.down = {
			x: e.clientX,
			y: e.clientY,
			t: performance.now()
		};
	};
	onUp = (e) => {
		const d = this.down;
		this.down = null;
		if (!d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || performance.now() - d.t > 700) return;
		const pick = this.pickAt(e.clientX, e.clientY);
		if (pick) this.onPick(pick);
	};
	/** What is under a point on the screen: a building or place first, else the plot under it. */
	pickAt(cx, cy) {
		const r = this.renderer.domElement.getBoundingClientRect();
		const ndc = new Vector2((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
		const ray = new Raycaster();
		ray.setFromCamera(ndc, this.camera);
		const hits = ray.intersectObjects(this.scene.children, true);
		for (const h of hits) {
			let o = h.object;
			while (o) {
				if (o.userData.pick) return o.userData.pick;
				o = o.parent;
			}
			if (h.object === this.ground) break;
		}
		const g = new Vector3();
		if (ray.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), 0), g) && this.farm) for (let i = 0; i < this.farm.plots.length; i++) {
			const p = plotSpot(i);
			if (Math.abs(p.x - g.x) < GAP / 2 && Math.abs(p.z - g.z) < GAP / 2) return {
				kind: "plot",
				i
			};
		}
		return null;
	}
	loop = () => {
		if (!this.running) return;
		cancelAnimationFrame(this.raf);
		this.raf = requestAnimationFrame(this.loop);
		const nowMs = performance.now();
		const dt = Math.min(.05, (nowMs - this.last) / 1e3);
		this.last = nowMs;
		const t = (nowMs - this.start) / 1e3;
		this.controls.update();
		const mat = this.rain.material;
		mat.opacity += (this.rainOn * .55 - mat.opacity) * Math.min(1, dt * 2);
		this.rain.visible = mat.opacity > .01;
		if (this.rain.visible) {
			this.rain.position.y = -(t * 22 % 30);
			this.rain.position.x = this.controls.target.x;
			this.rain.position.z = this.controls.target.z;
		}
		const wet = mat.opacity / .55;
		this.sun.intensity = 2.4 - wet * 1.1;
		this.scene.background.set("#9fd3f0").lerp(new Color("#8aa3b5"), wet * .8);
		for (const g of this.plots) {
			const crop = g?.getObjectByName("crop");
			if (!crop) continue;
			const ripe = g.userData.ripe === true;
			crop.position.y = ripe ? Math.abs(Math.sin(t * 3 + g.position.x)) * .12 : 0;
			const since = typeof g.userData.pop === "number" ? (nowMs - g.userData.pop) / 1e3 : 9;
			const hop = since < .6 ? Math.sin(since / .6 * Math.PI) * .25 : 0;
			g.scale.setScalar(1 + hop);
		}
		for (const a of this.animals) {
			const k = t * a.speed + a.phase;
			a.obj.position.set(a.home.x + Math.sin(k) * 1.2, 0, a.home.z + Math.sin(k * .7) * .8);
			a.obj.rotation.y = Math.atan2(Math.cos(k) * 1.2, Math.cos(k * .7) * .56);
		}
		this.forSale.rotation.y = Math.sin(t) * .05;
		this.renderer.render(this.scene, this.camera);
		const w = this.renderer.domElement.clientWidth;
		const h = this.renderer.domElement.clientHeight;
		for (const l of this.labels.values()) {
			const s = l.at.clone().project(this.camera);
			const off = s.z > 1 || Math.abs(s.x) > 1.1 || Math.abs(s.y) > 1.1;
			l.el.style.display = off ? "none" : "";
			if (!off) l.el.style.transform = `translate(-50%, -100%) translate(${(s.x + 1) / 2 * w}px, ${(1 - s.y) / 2 * h}px)`;
		}
	};
	/** Resolves once every model has loaded (for the loading screen). */
	whenReady() {
		return this.ready;
	}
	dispose() {
		this.running = false;
		cancelAnimationFrame(this.raf);
		window.removeEventListener("resize", this.resize);
		document.removeEventListener("visibilitychange", this.onVisible);
		this.controls.dispose();
		this.renderer.dispose();
		this.renderer.domElement.remove();
		this.labelLayer.remove();
		for (const s of this.sparkles) s.material.dispose();
	}
};
CROPS.map((c) => `crop-${c.id}`);
//#endregion
//#region src/games/hollow/sfx/build.mp3?url
var build_default = new URL("build-DvijPRRY.mp3", import.meta.url).href;
//#endregion
//#region src/games/hollow/sfx/click.mp3?url
var click_default = "data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//tYwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAADAAAEgACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMD///////////////////////////////////////////8AAAAATGF2YzYwLjMxAAAAAAAAAAAAAAAAJAPAAAAAAAAABIBYq7aVAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//tYxAAADPQ9UJSHgAJBOSo7JUAAkcQAAD/CJXpCIKCgoHAAhOzrjH4QQTQeguDhAZHgIAgCD/wQDD+UBAEAQBAHwfB8HzX5T+sHwfBwMcEHf//UCAIAmD4Pv/4nBAEAQd8EAQBAEATB8H/8uD4PggCAIAgCYPg+D4fBAMPAKAKQAAAAKoYQAAAAChBOREUsMggPLwOwAlZREBIZKBUIB4yoGORADXgNKCEHAZAOLOHERuvHLHOJUMar/jlDNG5NFMZX/9IvG1hyiAkV//8umRsYmTorNSl///kyRUurRUYl1pk6X///+smSaIsfSLxeRYyMS6XUlo/////+pZMmRssyLxeRYpEyTrItqLwGIbTHa0nQnuyZFBMtjxbdBhLE//tYxAmDDvR7Ij3NgAmmjCQMx5jowWASULAIYmMSuaAWhzMgHKwBtqcXfAA+CiUWCV/qVRRrjwwt2I7I38mZ+NzU5G605K61ikq26SrbqY26+VivlYrhACGA4CXSDyKSQsjkLpJyKSQsjkLpJyKSQsj1W1OYta7OrtBJtu2kI/EUuGwgkAXEpPcvI3h3iUAlgC0B6BDhni8H81q1dM6pUxgURQSNhI20a2TrROhI0BEgZB0iEgKIAqAiQVApEJAVgVARIKlSISAuMRWlvd//a/GIxntpYpDBto9MZZ//9Lfnf1JqAFrwkwJ4ChUBAQNNYkGgaBUFQVBUFgaBoGgaBUFQVBVX/61YNBUFTv//bBoGgaJEv//Z//6sqVCQNA0D//tYxB4DyMQM8kekQAAAADSAAAAEQGX//4KiIGjx5lVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV";
//#endregion
//#region src/games/hollow/sfx/cluck.mp3?url
var cluck_default = new URL("cluck-X7uC1oWU.mp3", import.meta.url).href;
//#endregion
//#region src/games/hollow/sfx/coin.mp3?url
var coin_default = "data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//tYwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAANAAAPwAAkJCQkJCQkNjY2NjY2NjZJSUlJSUlJSVtbW1tbW1ttbW1tbW1tbYCAgICAgICAkpKSkpKSkqSkpKSkpKSktra2tra2trbJycnJycnJ29vb29vb29vt7e3t7e3t7f////////8AAAAATGF2YzYwLjMxAAAAAAAAAAAAAAAAJAZAAAAAAAAAD8AAELDSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//tYxAAADv2LPZQaAAoFsum/FUAADgkRAACEhgADxjeQF60zMvm7puRgegAQAAwggDEBA0AAkOBnkAGeMAY4EGMCiLnGbJ9PqQQQQ///9NN/QQQQQQQQL5FxzyfKAhIGrBOhdEKCUBZA5hFCcNEEE0000/7f/////////TfqY6RcXIQREmxzxzyLm+YfABQBAAoAAAABgEAAIAAAAXC58FIPeACFPkaIK+w1gblTAR3YrgZO2AflCzJsAUlAHinFgYTsBhgo4jUOSEAkSGkRf/9T13SO//+giLUBmz4NjAzLUswGPAxhkBhKafWSgDnADQ8rN6LUv//////8jQTAiEhJJf/uEgoeH//cJARFlfrRUXiHF8G8oGAQAIggBgRC//tYxAiCEPWPJhwLAAnrQWf0LlKJEBh3EsBihFkBvXsUAoj4DDQBUDAuBgAIAwCgBh0jmjhMjVJ//////+jSMnE2hiUggAIJAMI4YAMSKJAMGZWQMPoMAMNIKAMDIDAvcTJASqoyR////////////9hkRAUWEOJAwEARAwJDPAYKQDckMSi4S4RYuq/+gAOAYD/9GOhTnkVyKYnkDxwqgUy9KUYWay6ltRh43CZqp5f7BGHtwgEgxLE+XzBtBdkFvuq7///uzniSE6gLpge+Faili6l///rUiXTYtE+RQjyaJ0kyfLi3b/fXdv////7dwaAwWEt/////////WpFFzQ3MDqTG4YoAACSMAVoNg//kaEEk5kwiP/6AqJK9rm9Z//tYxAyDEQoJVaDqlJoeQaWID1pT2YaeFu69DOrwgU3WMBoo0xUCkE3Gb2HBaM1tqzLnBW1JaDopepf//qTLhfDakf//92WYFsZkTaGoBbMBoyBsQQHwlAYUKCwQN+FBEqXDZloOiip29//////86Wv////////+6J0wLYrUAoGShualAMAD/7ztl+gIAiYi5R5gBgcA4All0ZrSsFAip8PmqkCQUTCcS2MBMA9Wx9yYL5oz/1Lb1f//61JmBDxGADw8gYRwVCgQoAkkjzt///VUZkMD2wMAhBwNIQExQBFy4ediO///////+3TBIA4KApQ/////////uzmRKiQAPB2BgVEQGpjoJswQWgg/8M7EveQMAGMbAeIwJASS7Tkx//tYxAoAEGILKiB60ooOQKp9kMsIqZiAYCWmu+S2zAEBIMSxOswKADEw3IIuXC+mg//////6KRdFJAGBtAw9AAFBAiACTxqkj///uo6QwPbAwADjA0YATFAEXLiCbEd////////1hjoLANQ/////////qWpItD2DYkDGQEMFAEDTKhuWSbzd//8ADMBGPzlUUaW/y1Fb2HIjl7FKQiMxEgoSEVmUsFiQzg03QusGgG7OF4g9g69RWruG+1Ls+0hPNi0su38N1MN8lZn7T/+hk0dehkhkhkwGwG6C2TUyar90DMyKhZHCyf////rF6Dx//9V1WXZdl3/2///rNf/////////84O96GVeABAomsNYa0mpMFGAgQsSGdWMTVwtT//tYxAwDECIFOyHykoIcwaIAr9rBMokbutaZi3d5H6lNimR7r1r6thuadoQReiNqK2dd13U7Ksqy7rv//62SMTI4boqdFTorZ13Xf/6imCRcC/FBalOyv/dbJKdlWU6K2dd1skp2+jb9K6KnRU6K2/SU/67f/////qHWDdY3Hqf//7f/0UoJYGBkAPMCwBNDAAgC4cACSIBIMCxAgTRL0KgwY8AzMBWAAA4A7AsAwMFiCAyhFzD//9X///////smaGxDhfhfgBIJQMGyIwPwQgwAAGBjcUAQQiZIBjzf3/1///////////9f/X/9EyMS8Tw4Q6YDA0DMDN0GUKBQDxjYJ8zI1Uv6////9kTh0lBTwgAEAMCRBeQgANQBQBID//tYxA0AT/oLDguC3EoqwaHsH9qJAMwAYCwMCBqJB02Bg2AAICgF+DgEAFgBMLkCCYy5DF//9f+meLxDhfhgwB4IwMFhrwPnQfwCAFByYrQghEyoGPf///b//6v////////q//uxsXSKjHBjoEQyAYuxEgDAGFmlJawxpGJNECYAlJtawa593///V25QtiJAA0wFIF4MADALjABgBUwDAAdMCtAfDUASjowYkAKCAKkaANgcAkO2KUIAUzn//+9f/6v//+317njYmhuh1AKgZAwOETA8LBnAWAII7GUJwkyoH5f//rt//////6v/3/////+mqomxZgAIFQMT4eAsXGYJ8uIBiv/5vr//9TiEZAZGQAwwB0GdMAaALzAEwBgw//tYxA0D0KILDAV+1gH/wSGAr9rADkAwMCuA6TVnBrUwYwA5MBVACAcAcgWAUHZGTIeUkX2/9Xt+3V////sv+542IcNUOoCEDIGBQVYHdYMYEABCbxlCKFcqCMv////////V/////arXovv//SWkXi6OcAQBkA4vILAFHotJi2qn/9v/+/Q40iGIShQAFMAHBfDAJQCQwBYAXMAwAOTAjwRo08kE+MFNAUDARABEDAEwDQARGw8FAxS//1N///9/9v/v92NiaHyJYCYEQMBALwOcwTwtQK+QAnCuaChn//+vV/2////f/evUv////9v90UTg+QkBYDAmDUWcWThPK1/////9lMUSAVPYwJA/TAYANMAsAYwGQJjBODnPXo1g//tYxBADzT4JEAL61gmgQSHAX1rAwxgQTAhAKBwAIaqGZNjE2R/////+/////2dkjIsjcCEAIBgEANkQKRICHkwaG54fX///9/6v////////////9zQZsDBaA4d5o6n//7f6f8pigEraYI4fBgQgDGAcAOYCwF5ggiHHo2xqYVYKRgMAIlmg1aLmMUjVL2/6/////////ZIyKI1Az8BYJQGvwE4lhHlxA+eH1b/+////3////X6t1/9/9X///RMg/ECwRB2mzGnGq2yBUWVtU+tz+vdfm/7GEv8YGAP4YAyW+MAEBIwDgqTc0UeMEIC8CgAK2jLEycY2b//9d/29f12+vr/V/7pGJYFZBIdAemBI/GaDOxS/9X7////b/Z1f//tYxCyADN4FFYF6tgGPQOGAX1rA+v6r70//////9Y+A/FVP///6/73YGbUwbQsAwEYBAMmAQBaYBojRy0zDmB+C0BAFUEQjEaxNm5advv+23///+/b//+ySRiPoOGCQggNLgGRaiyYIJsRz////////s33/6r/////rX93/disA0BYtt9ld9P29X+v0p92Fwx7zBsB5IgOQcAcAQIiQP02nJxAsCiSgIJSisD7IYTh9n/9b/9X/9f9v//7X0jpHCIhAhAP6BEZ4zMGdil3/9a/7r237b6v7b//+3r31//9v9Vm99Q+Q4w8yz0wFGMhCz03Nktl0T6TN/8gt3DBXA2HgI0RREAmAAujNZhjMBgDgRgCrADPkMJsvnn//6vb///tYxEyAjJYFDAL6tgGcQGHsL1bB6/7q9Vfv//ukYlgXoTNwHZgKQ46gzsZP/3/9v6/q/Vbb6666ldVJqtXt7////v/mAyqqrrmUCEApZdKK6eunv9/5wB2zBMAFEgEFREoBBgGhMmFk/IYHIFoIAAXOLMIGRQuJt/dPbXUv+rU9W//Z+rV1L9vqUssDdCE0ABkkhx1TZzr//9a/r/9//q/f//t/9/v+7f/6qQtzp799KLrX++f1yY0BetAwXwDwgB9GAgAJMCAKAyqJVzBoAwMAUAFYg55FCfL6Ds6rqt9f//qtTbtv/+/+3SdEyF6DVCAc+AJDjqDPMtq99/V//1d+tvX/7///r////p1Vba/OkEb/RWoCy0gA0WFLKRy1//tYxGwADMYFDyF6tgGaQGFAf1bAg7opP73r8rNabmGflAGkIEEACiIBzCUazqXxDL0ARYZCIElcuNRU1LWr87jrN1pWr3b7//1/XV///9TzIY0AYkB0CYrYxMBU9+0n//dffbWu+3Gvs/R/51lV4d3VTQDvH2h3z17zpbX6UPWfOltWMKnEn3R9aVRmQfnUilZZl7NRDIe8383//0N///nVoc6Ops5//6CSAyMBsd/1Ev4l///4Nf//5ZVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVeAAP//I+mEjK0wilMSfVlLAlor6YSSCGQjAiQ4WaKsJFjBguFAIrtkjrxeQxqIxKSxyJxAQOQ7OVFVFvqiLt//tYxIsADGkNFYD2lIE4IWP8PSrA6p////5TKg0SEhEJBEKCYgJiAyoct/FMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//tYxKUDyrkQpkDgtKgAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV";
//#endregion
//#region src/games/hollow/sfx/done.mp3?url
var done_default = new URL("done-CMZtkbJf.mp3", import.meta.url).href;
//#endregion
//#region src/games/hollow/sfx/levelup.mp3?url
var levelup_default = new URL("levelup-j_c0MSyw.mp3", import.meta.url).href;
//#endregion
//#region src/games/hollow/sfx/moo.mp3?url
var moo_default = new URL("moo-CZe6U5Fq.mp3", import.meta.url).href;
//#endregion
//#region src/games/hollow/sfx/order.mp3?url
var order_default = new URL("order-W5ZswdMx.mp3", import.meta.url).href;
//#endregion
//#region src/games/hollow/sfx/plant.mp3?url
var plant_default = "data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//tYwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAGAAAH4ABJSUlJSUlJSUlJSUlJSUlJbW1tbW1tbW1tbW1tbW1tbW2SkpKSkpKSkpKSkpKSkpKStra2tra2tra2tra2tra2trbb29vb29vb29vb29vb29vb2/////////////////////8AAAAATGF2YzYwLjMxAAAAAAAAAAAAAAAAJAOAAAAAAAAAB+DPLszLAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//tYxAAACOAfNvWBADLSm2Y3PZAAAEi4mpKXHa0BEHCh2ocFA4j2rnLkF4FNH4xpw+UBAxE4YygJvy4IAh4nfwQBAEwf4IdPnP/y///y5/gg7Lv5zp/////+XB8AAAAUAgEjNuSJgAAAAwKjyDMUEwMPxwI1EiITHlSXMyYnww6gaTAgBZMCYOQDFLmJeIGYjwEpgSAQJ7mC6BqyUDASBASRhMmzqYQYcmMppow211bAYFKU6X9U3ZWpYyeJw+w922uRJ34nKok77kw46sNuuo2vN5n7gSVxShl2py9TzUUnpZT0uVO/cJh6PSnC3TXYbhrU9OS+kqXZfZysVL1vf1O/zf91awBMkGDP//////9CIFt//3/+Z/H48Hg7HYEF//tYxAeAEOHFcbj2gAIJlyXPu7ABgkpQoZBNgyG9UoYwR72Vc7U5l82OJpKQdNR05rUUiUL6Q7gJuRJcGU6ZvTxwkkfSST/dTJpuggZJVo7/6Bun6CDLUkktkVP/9NOyDJpuhr/+pf/8zTT0+Zp1uXCQNKv1spdaqP//03ppug1BqabrMzc0kRX4VCQaALuAABoCHbvjD4bGUxdCMNDTREzFMLzDoPRgASYwjAACTAcAmVFs3FSJLJxhhUOOhTxWlhyErxd+bawwkwUbMrPwh3NcYDfUE5+2OfejXUQzEgMTBFJQy7s7TU2eudy/PDuPO5frm8O8w/W8f1/c8Mua1vf83r7/2QJreXvT2Ng6q5UAy7AAwMDU4CM47hAAwoAE//tYxAgDEHDhLm7gZ8nakuJB7LFYxqCQx+CcxjEgwqCYKkRDDgioR5qnDEXFQDPC4GbqyelnI1DsQdVeTUzBE5JAgzhFMyBnZbs/cJlQcSGFiqR0mUlh8qxwyggIBQUFJWNQwcYM4oKg6wVSUEatSDOKUmBoKWEzjBYNOCBIk1FFKg05JLKSYmMpVRMzYAHzV3I9NT5MkznCyTN5FHMQAOswrQIQEFoYOQZhgNgOGA0FMdT59DGnyxAwBAEQNAmCaWwMR01BQIOlKRCI/gyPniASF56PYWQFpkcSgJSOFaXGfTVhZs83RM9BS9aPRsxS9aYKN1NBpKlCYqMvKiL0qhLMq5YgyYK2jeaNtMNRHI1dTCDHJETMewQQw5BzjEjC//tYxBAAEGyNEDXsAAJpI+r3MPACoMHYAkLAVgYNwwRQGyYA8LAMMJQqWICKKVA7RJKmfiNSaOtMZ2nq9kkswG/sMW5bFKfU9XmqlJTS2l3T41Mv3lruWXLGO/3yrVMjJhyYUJbGJrT2ev2v0p+r///Z//7Pqu5ZYBju3tts1g1Gg1FAYACEmBmVNXKTq+OgnjVysdQYSa/jaG06pwf07PaqAYB6EUQrdtmQJmTtXQVbErXRxjgNBCHsJ9G///BvibljDAHoMiCrWWE+jf///iZk7OMXAnCEELLnmtcW36/////oWQg0EIJ2aarLgaCo1i2/X+2f/////+r1fHVisiK9/HVjyIz//8PggAw+CADD4IUAkA3ubs4tUE1JaY7Z//tYxAaADpRbEjnXgAJWwqOHOKABjY3yOcx+MsyAKExiA4xjEYiFQz2AYYAAwJCllqjxZ5HNXIHFXB3wDfsVyHQkKVjM+YtxLzxau9RmesHAJCxsJpUQmgLfPecuUj1KVOIpklLcOe22j1UEkbVLRu+vf9tG6vW2//29ylEAAHIjQc/DIJ3Z3kDmXgsbHHRkAMqHFYKQlGQAiwh9HLc+LvKucZlSYsAVBWxMp5PAoAVgpGSrGKeDeF6FOIj9/g1A0Bdheg1iI//8WhYH41FseDYWP/7/kZKPyAbDw8lH5n///+XHiko/QuPFLD9C//////jxSw/QuZLEblzGLEb///////k5AxY9zzGJCNzzGMI04hUBAAAAiBAABBA39Qy4//tYxAaAEBHJETmjgAAAADSDgAAEuIzv+ZINAWW/9d0Xxx/xsBHwyKQsb8XDwnGrzjvBaFADhGE4S//jUTA+HhOJI6n//jw8o1HTBsco1///x0wbHHjUdMHjnHR3////MGw8eNR0sNh48ajpYbDzjX/////x1hGHi4ijrCMPOIo6WGw8XEVSwqVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV";
//#endregion
//#region src/games/hollow/sfx/pluck.mp3?url
var pluck_default = new URL("pluck-DqmQcfiC.mp3", import.meta.url).href;
//#endregion
//#region src/games/hollow/sfx/register.mp3?url
var register_default = new URL("register-BELXshRE.mp3", import.meta.url).href;
//#endregion
//#region src/games/hollow/sfx/water.mp3?url
var water_default = new URL("water-CDhcdBdr.mp3", import.meta.url).href;
//#endregion
//#region src/games/hollow/sfx.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./sfx/build.mp3": build_default,
	"./sfx/click.mp3": click_default,
	"./sfx/cluck.mp3": cluck_default,
	"./sfx/coin.mp3": coin_default,
	"./sfx/done.mp3": done_default,
	"./sfx/levelup.mp3": levelup_default,
	"./sfx/moo.mp3": moo_default,
	"./sfx/order.mp3": order_default,
	"./sfx/plant.mp3": plant_default,
	"./sfx/pluck.mp3": pluck_default,
	"./sfx/register.mp3": register_default,
	"./sfx/water.mp3": water_default
});
var buffers = /* @__PURE__ */ new Map();
function bufferOf(ctx, name) {
	let b = buffers.get(name);
	if (!b) {
		const src = FILES[`./sfx/${name}.mp3`];
		b = src ? fetch(src).then((r) => r.arrayBuffer()).then((a) => new Promise((ok) => ctx.decodeAudioData(a, ok, () => ok(null)))).catch(() => null) : Promise.resolve(null);
		buffers.set(name, b);
	}
	return b;
}
/** Plays one sound (quietly does nothing where sound can't play). */
function sfx(name, volume = .6) {
	const ctx = sharedAudio();
	if (!ctx) return;
	bufferOf(ctx, name).then((buf) => {
		if (!buf) return;
		const src = ctx.createBufferSource();
		src.buffer = buf;
		const gain = ctx.createGain();
		gain.gain.value = volume;
		src.connect(gain).connect(ctx.destination);
		src.start();
	});
}
//#endregion
//#region src/games/hollow/HowToPlay.tsx
/** How to play, over the farm. Every number is read from the game's settings (shared/hollow/config.ts). */
var import_jsx_runtime = require_jsx_runtime();
function HowToPlay({ onClose }) {
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "hh-howto",
		"aria-labelledby": "hh-how-h",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "hh-howto__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					id: "hh-how-h",
					className: "hh-h",
					tabIndex: -1,
					ref: heading,
					children: "How to play"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "hh-btn",
					onClick: onClose,
					children: "Back to the farm"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "hh-h3",
				children: "Maths makes the rain"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Tap the rain cloud (or the well) for a question. Every right answer brings ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [60, " seconds of rain"] }),
				" and a few coins. Crops, animals and workshops all work at full speed while it rains. Keep answering in a row to store up to ",
				RAIN_MAX / 60,
				" minutes of rain, or go back to the farm whenever you like."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"With no rain your farm still grows slowly (",
				Math.round(SLOW_SPEED * 100),
				"% speed), even when the game is closed, for up to ",
				SLOW_CAP / 3600,
				" hours. There is no clock on the questions: take your time. You can get up to ",
				100,
				" right answers a day."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "hh-h3",
				children: "Grow, harvest, sell"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Pick a seed at the bottom, then tap an empty plot to plant it (or 🌱 Plant to fill every empty plot). Ripe crops bounce: tap them (or ✂️ Harvest) to put them in your barn. You start with ",
				6,
				" plots and can buy more, up to ",
				24,
				"."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "hh-howto__list",
				children: CROPS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: c.name }),
					" (level ",
					c.level,
					"): seeds ",
					c.seed,
					" coins, gives ",
					c.yield,
					", sells for ",
					c.sell,
					" each"
				] }, c.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"The ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "market stand" }),
				" buys anything for coins. The ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "orders board" }),
				" has ",
				3,
				" orders from the townsfolk: they pay much more, and give XP to level up. Skip an order you don’t like and a new one comes a minute later. You can fill ",
				8,
				" orders a day."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "hh-h3",
				children: "Animals and workshops"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "hh-howto__list",
				children: BUILDINGS.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [
						b.emoji,
						" ",
						b.name
					] }),
					" (level ",
					b.level,
					", ",
					b.cost,
					" coins): ",
					b.blurb
				] }, b.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "hh-h3",
				children: "Levels and points"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Harvests, orders and things you make give XP. Each level opens new seeds, buildings or recipes, up to level ",
				20,
				". Points: 1 for every ",
				POINTS.rightPerPoint,
				" right answers (up to ",
				POINTS.answerPointsPerDay,
				" a day) and ",
				POINTS.levelUp,
				" for each new level. Your farm is kept for good."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "hh-credit",
				children: [
					"Harvest Hollow is based on the open-source game ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { children: "Harvest Hollow" }),
					" by Krasimir Kralev (MIT licence). 3D models by Quaternius, Kenney and vertexcat (CC0). Music: “Champ de tournesol” by Komiku (CC0)."
				]
			})
		]
	});
}
//#endregion
//#region src/games/hollow/factText.ts
function factText(q, answer) {
	const money = q.parts.includes("$");
	const shown = q.choiceLabels?.[answer] ?? (money ? answer.toFixed(2) : String(answer));
	return q.parts.map((p) => p.includes("?") ? p.replace("?", shown) : p).join(money ? "" : " ");
}
//#endregion
//#region src/games/hollow/words.ts
/**
* Harvest Hollow's words for pupils (docs/HOLLOW-PLAN.md section 5): Grandma Hazel's guided first go and the status lines.
* Fixed lines here are read aloud by Bella (voiceLines.ts); lines with numbers in them are only shown.
*/
/** Grandma Hazel's guided first go: one thing at a time. */
var GUIDE = [
	{
		id: "harvest",
		say: "Hello, dear! I’m Grandma Hazel. Your wheat is ripe. Tap a golden wheat plot to harvest it."
	},
	{
		id: "plant",
		say: "Lovely! Now pick a seed at the bottom, then tap an empty plot to plant it."
	},
	{
		id: "rain",
		say: `Crops grow fastest in the rain. Tap the rain cloud and answer a question. Each right answer brings 60 seconds of rain.`
	},
	{
		id: "order",
		say: "The townsfolk want your crops. Tap Orders to fill an order for coins."
	}
];
var GUIDE_DONE = "That’s farming! Answer for rain, grow your crops, and fill orders to grow your farm.";
var SAY_DRY = "The rain has stopped. Answer a question to bring more rain!";
var SAY_LEVEL = "Level up! Something new is ready on your farm.";
var SAY_FULL_DAY = "That’s all the questions for today. Your farm keeps growing. Come back tomorrow!";
//#endregion
//#region src/games/hollow/voiceLines.ts
/** Relative to the page, so it works at bleedingrobot.github.io/school-games-hub/ too. */
var VOICE_FOLDER = "voice/hollow/";
//#endregion
//#region src/games/hollow/HollowGame.tsx
var PORTRAITS = /* #__PURE__ */ Object.assign({
	"./art/npc-fern.webp": npc_fern_default,
	"./art/npc-hazel.webp": npc_hazel_default,
	"./art/npc-juniper.webp": npc_juniper_default,
	"./art/npc-mabel.webp": npc_mabel_default,
	"./art/npc-ollie.webp": npc_ollie_default,
	"./art/npc-rosie.webp": npc_rosie_default,
	"./art/npc-tom.webp": npc_tom_default
});
var portrait = (id) => PORTRAITS[`./art/npc-${id}.webp`];
/** Taps wait this long for an answer to travel with, then go on their own. */
var SEND_MS = 1500;
var ITEM_EMOJI = {
	wheat: "🌾",
	carrot: "🥕",
	corn: "🌽",
	tomato: "🍅",
	strawberry: "🍓",
	potato: "🥔",
	sunflower: "🌻",
	pumpkin: "🎃",
	blueberry: "🫐",
	cabbage: "🥬",
	watermelon: "🍉",
	rose: "🌹",
	...Object.fromEntries(PRODUCTS.map((p) => [p.id, p.emoji]))
};
var emojiOf = (id) => ITEM_EMOJI[id] ?? "📦";
var secondsWords = (s) => s >= 90 ? `${Math.ceil(s / 60)} min` : `${Math.ceil(s)} s`;
function HollowGame({ backend, trial = false, tools }) {
	const { soundOn, setSoundOn } = useSound();
	const [view, setView] = (0, import_react.useState)(null);
	const [problem, setProblem] = (0, import_react.useState)("");
	const [, setTick] = (0, import_react.useState)(0);
	const [asking, setAsking] = (0, import_react.useState)(false);
	const [questionKey, setQuestionKey] = (0, import_react.useState)(0);
	const [seed, setSeed] = (0, import_react.useState)("wheat");
	const [panel, setPanel] = (0, import_react.useState)(null);
	const [toast, setToast] = (0, import_react.useState)("");
	const [howTo, setHowTo] = (0, import_react.useState)(false);
	const [guide, setGuide] = (0, import_react.useState)(null);
	const [loaded, setLoaded] = (0, import_react.useState)(false);
	const [earnKey, setEarnKey] = (0, import_react.useState)(0);
	const host = (0, import_react.useRef)(null);
	const scene = (0, import_react.useRef)(null);
	const base = (0, import_react.useRef)(null);
	const offset = (0, import_react.useRef)(0);
	const queued = (0, import_react.useRef)([]);
	const chain = (0, import_react.useRef)(Promise.resolve());
	const version = (0, import_react.useRef)(0);
	const sendTimer = (0, import_react.useRef)(null);
	const nextQuestion = (0, import_react.useRef)(null);
	const lastLevel = (0, import_react.useRef)(0);
	const wasRaining = (0, import_react.useRef)(false);
	const say = (0, import_react.useCallback)((text) => {
		if (soundOn) speak(text, VOICE_FOLDER);
	}, [soundOn]);
	const now = () => Date.now() + offset.current;
	const take = (0, import_react.useCallback)((reply, sent) => {
		base.current = reply.farm;
		offset.current = reply.serverNow - Date.now();
		version.current = reply.version;
		queued.current = queued.current.slice(sent);
	}, []);
	const load = (0, import_react.useCallback)(async () => {
		setProblem("");
		try {
			const r = await backend.load();
			queued.current = [];
			take(r, 0);
			setView(r);
			lastLevel.current = r.farm.level;
			setQuestionKey((k) => k + 1);
			if (!r.guideSeen) setGuide("harvest");
			else if (r.awayGrown > 0) setToast(`🌱 While you were away, ${r.awayGrown} plot${r.awayGrown === 1 ? "" : "s"} kept growing slowly.`);
		} catch (e) {
			setProblem(e instanceof Error ? e.message : "The farm couldn’t open just now.");
		}
	}, [backend, take]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	/** Sends the queued taps (and an answer, if given), after any request already on its way. */
	const send = (0, import_react.useCallback)((answer, open = false) => {
		if (sendTimer.current !== null) {
			window.clearTimeout(sendTimer.current);
			sendTimer.current = null;
		}
		const run = chain.current.catch(() => void 0).then(async () => {
			const actions = [...queued.current];
			try {
				const reply = await backend.act(version.current, actions, answer, open);
				take(reply, actions.length);
				setView((v) => v ? {
					...reply,
					question: answer ? v.question : reply.question
				} : reply);
				setEarnKey((k) => k + 1);
				return reply;
			} catch (e) {
				if (e instanceof HollowError && e.code === "moved") load();
				throw e;
			}
		});
		chain.current = run;
		return run;
	}, [
		backend,
		load,
		take
	]);
	const sendSoon = (0, import_react.useCallback)(() => {
		if (sendTimer.current !== null) window.clearTimeout(sendTimer.current);
		sendTimer.current = window.setTimeout(() => {
			sendTimer.current = null;
			send().catch(() => setProblem("Your farm couldn’t be saved just now. It will try again with your next answer."));
		}, SEND_MS);
	}, [send]);
	(0, import_react.useEffect)(() => () => {
		if (queued.current.length) send().catch(() => void 0);
	}, [send]);
	(0, import_react.useEffect)(() => {
		const t = window.setInterval(() => setTick((n) => n + 1), 250);
		return () => window.clearInterval(t);
	}, []);
	const farm = base.current ? applyActions(advance(base.current, now()), queued.current).farm : null;
	(0, import_react.useEffect)(() => {
		if (!host.current || scene.current) return;
		const s = new FarmScene(host.current);
		scene.current = s;
		s.whenReady().then(() => setLoaded(true));
		return () => {
			s.dispose();
			scene.current = null;
		};
	}, [view === null]);
	(0, import_react.useEffect)(() => {
		if (farm && scene.current) scene.current.show(farm, now());
	});
	(0, import_react.useEffect)(() => {
		if (!farm) return;
		if (lastLevel.current && farm.level > lastLevel.current) {
			sfx("levelup");
			setToast(`🎉 Level ${farm.level}! ${unlockWords(farm.level)}`);
			say(SAY_LEVEL);
		}
		lastLevel.current = farm.level;
		const raining = farm.rainUntil > now();
		if (wasRaining.current && !raining && !asking) say(SAY_DRY);
		wasRaining.current = raining;
	});
	(0, import_react.useEffect)(() => {
		if (!farm || !guide || guide === "done") return;
		const next = guide === "harvest" && farm.harvested > 0 ? "plant" : guide === "plant" && farm.plots.some((p) => p.crop && p.grown < (cropOf(p.crop)?.grow ?? 0)) ? "rain" : guide === "rain" && farm.rainUntil > now() ? "order" : guide === "order" && farm.ordersDone > 0 ? "done" : null;
		if (next) setGuide(next);
	});
	(0, import_react.useEffect)(() => {
		if (!guide) return;
		if (guide === "done") {
			say(GUIDE_DONE);
			backend.guideSeen().catch(() => void 0);
			const t = window.setTimeout(() => setGuide(null), 7e3);
			return () => window.clearTimeout(t);
		}
		say(GUIDE.find((g) => g.id === guide)?.say ?? "");
	}, [guide]);
	(0, import_react.useEffect)(() => {
		if (!toast) return;
		const t = window.setTimeout(() => setToast(""), 4500);
		return () => window.clearTimeout(t);
	}, [toast]);
	/** Does an action now (on screen at once) and sends it soon. False if it can't be done. */
	const doAction = (a) => {
		if (!farm) return false;
		const { done } = applyActions(farm, [a]);
		if (!done) return false;
		queued.current = [...queued.current, a];
		sendSoon();
		setTick((n) => n + 1);
		return true;
	};
	const ask = () => {
		if (!view?.question) return;
		if (view.rightToday >= 100) {
			setToast("That’s 100 right answers today. Your farm keeps growing: come back tomorrow!");
			say(SAY_FULL_DAY);
			return;
		}
		if (farm && rainLeft(farm, now()) > 1140) {
			setToast(`The rain store is full (${RAIN_MAX / 60} minutes). Come back when it runs low.`);
			return;
		}
		sfx("click");
		setPanel(null);
		setAsking(true);
		send(void 0, true).catch(() => void 0);
	};
	const plantAll = () => {
		if (!farm) return;
		let f = farm;
		let n = 0;
		farm.plots.forEach((p, i) => {
			if (p.crop) return;
			const a = {
				t: "plant",
				plot: i,
				crop: seed
			};
			const r = applyActions(f, [a]);
			if (r.done) {
				f = r.farm;
				queued.current = [...queued.current, a];
				n++;
			}
		});
		if (n) {
			sfx("plant");
			sendSoon();
			setTick((k) => k + 1);
		} else setToast(farm.plots.some((p) => !p.crop) ? `Not enough coins for ${cropOf(seed)?.name.toLowerCase()} seeds.` : "Every plot is planted.");
	};
	const harvestAll = () => {
		if (!farm) return;
		let n = 0;
		farm.plots.forEach((p, i) => {
			if (isRipe(p)) {
				queued.current = [...queued.current, {
					t: "harvest",
					plot: i
				}];
				n++;
			}
		});
		if (n) {
			sfx("pluck");
			sendSoon();
			setTick((k) => k + 1);
		} else setToast("Nothing is ripe yet. Make it rain to grow faster!");
	};
	const onPick = (p) => {
		if (!farm || asking) return;
		if (p.kind === "plot") {
			const plot = farm.plots[p.i];
			const c = cropOf(plot.crop);
			if (c && isRipe(plot)) {
				if (doAction({
					t: "harvest",
					plot: p.i
				})) sfx("pluck");
			} else if (c) {
				const left = c.grow - plot.grown;
				setToast(`${c.name}: ${secondsWords(left)} more in the rain${farm.rainUntil > now() ? "" : " (slow without rain)"}.`);
			} else {
				const s = cropOf(seed);
				if (s && doAction({
					t: "plant",
					plot: p.i,
					crop: s.id
				})) {
					sfx("plant");
					setToast(`🌱 ${s.name} planted! It grows fastest in the rain.`);
				} else setToast(s ? `${s.name} seeds cost ${s.seed} coins. Sell crops or fill orders for more.` : "Pick a seed first.");
			}
		} else if (p.kind === "well") ask();
		else if (p.kind === "market") setPanel("market");
		else if (p.kind === "orders") setPanel("orders");
		else if (p.kind === "barn") setPanel("barn");
		else if (p.kind === "buyplot") setPanel("shop");
		else if (p.kind === "building") setPanel(farm.buildings[p.id] ? { building: p.id } : "shop");
	};
	const pickRef = (0, import_react.useRef)(onPick);
	pickRef.current = onPick;
	(0, import_react.useEffect)(() => {
		if (scene.current) scene.current.onPick = (p) => pickRef.current(p);
	});
	const onSubmit = (value) => {
		const q = view.question;
		return send({
			slot: q.slot,
			value
		}).then((r) => {
			nextQuestion.current = r.question;
			const m = r.marked;
			if (m.correct && !m.quick) sfx("water");
			const reward = m.correct ? m.quick ? "A little too quick to count: take your time." : `🌧️ +60 s of rain and +${m.tip} coins` : void 0;
			return {
				correct: m.correct,
				fact: factText(q, m.answer),
				boxBefore: 0,
				boxAfter: 0,
				answer: m.answer,
				...reward ? { reward } : {}
			};
		});
	};
	const onDone = () => {
		const q = nextQuestion.current;
		const full = !farm || rainLeft(farm, now()) > 1140;
		if (!q || full || (view?.rightToday ?? 0) >= 100) return closeQuestion();
		nextQuestion.current = null;
		setView((v) => v ? {
			...v,
			question: q
		} : v);
		setQuestionKey((k) => k + 1);
	};
	const closeQuestion = () => {
		setAsking(false);
		const q = nextQuestion.current;
		nextQuestion.current = null;
		if (q) {
			setView((v) => v ? {
				...v,
				question: q
			} : v);
			setQuestionKey((k) => k + 1);
		}
	};
	if (!view || !farm) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "hh-window hh-window--text",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "hh-loading",
			children: problem ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: problem }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "hh-btn",
					onClick: () => void load(),
					children: "Try again"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					className: "hh-btn hh-btn--plain",
					href: "#/",
					children: "⌂ Back to the hub"
				})
			] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "🌾 Opening the farm gate…" })
		})
	});
	const rain = rainLeft(farm, now());
	const need = levelXp(farm.level);
	const ripe = farm.plots.filter(isRipe).length;
	const empty = farm.plots.filter((p) => !p.crop).length;
	const ordersReady = ordersLeftToday(farm, now()) > 0 ? farm.orders.filter((o) => o && canFill(farm, o)).length : 0;
	const readyJobs = Object.entries(farm.buildings).reduce((s, [b, jobs]) => s + jobs.filter((j) => j.grown >= (recipeOf(b, j.recipe)?.time ?? Infinity)).length, 0);
	const guideLine = guide && guide !== "done" ? GUIDE.find((g) => g.id === guide)?.say : guide === "done" ? GUIDE_DONE : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "hh-window",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hh-stage",
				ref: host
			}),
			!loaded && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hh-curtain",
				children: "🌾 Opening the farm gate…"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hh-top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "hh-hubbtns",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "hh-btn hh-btn--glass",
							href: "#/",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "⌂"
							}), " Hub"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MusicButton, { className: "hh-btn hh-btn--glass" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "hh-btn hh-btn--glass",
							"aria-pressed": soundOn,
							onClick: () => setSoundOn(!soundOn),
							title: soundOn ? "Sound is on: click to mute" : "Sound is off: click to turn on",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: soundOn ? "🔊" : "🔇"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hh-sr",
								children: "Sound"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "hh-btn hh-btn--glass" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "hh-btn hh-btn--glass",
							onClick: () => setHowTo(true),
							children: ["❔", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hh-sr",
								children: "How to play"
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hh-stats",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "hh-coins",
						title: "Coins",
						children: ["🪙 ", farm.coins.toLocaleString("en-NZ")]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "hh-level",
						title: `${farm.xp} of ${need} XP to the next level`,
						children: [
							"⭐ Level ",
							farm.level,
							farm.level < 20 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hh-bar",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${Math.min(100, farm.xp / need * 100)}%` } })
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hh-side",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "hh-side__btn",
						onClick: () => setPanel("orders"),
						children: [
							"📋",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Orders" }),
							ordersReady > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: ordersReady })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "hh-side__btn",
						onClick: () => setPanel("market"),
						children: ["🧺", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Market" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "hh-side__btn",
						onClick: () => setPanel("barn"),
						children: [
							"🏠",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Barn" }),
							readyJobs > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: readyJobs })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "hh-side__btn",
						onClick: () => setPanel("shop"),
						children: ["🔨", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Build" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "hh-side__btn",
						onClick: () => scene.current?.home(),
						children: ["🎯", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Centre" })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: `hh-cloud${rain > 0 ? " hh-cloud--wet" : ""}${guide === "rain" ? " hh-glow" : ""}`,
				onClick: ask,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hh-cloud__icon",
						"aria-hidden": "true",
						children: rain > 0 ? "🌧️" : "☁️"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hh-cloud__words",
						children: rain > 0 ? `Raining: ${secondsWords(rain)}` : "Make it rain!"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hh-cloud__bar",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${rain / RAIN_MAX * 100}%` } })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "hh-cloud__small",
						children: [
							"Answer for ",
							60,
							" s of rain"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hh-tray",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hh-seeds",
					role: "radiogroup",
					"aria-label": "Seeds",
					children: CROPS.map((c) => {
						const open = c.level <= farm.level;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "radio",
							"aria-checked": seed === c.id,
							disabled: !open,
							className: `hh-seed${seed === c.id ? " hh-seed--on" : ""}`,
							onClick: () => setSeed(c.id),
							title: open ? `${c.name}: seeds ${c.seed} coins, grows in ${secondsWords(c.grow)} of rain, gives ${c.yield}` : `${c.name}: level ${c.level}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hh-seed__emoji",
									"aria-hidden": "true",
									children: open ? emojiOf(c.id) : "🔒"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hh-seed__name",
									children: c.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hh-seed__cost",
									children: open ? `🪙${c.seed}` : `Lv ${c.level}`
								})
							]
						}, c.id);
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hh-tray__btns",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: `hh-btn${guide === "harvest" ? " hh-glow" : ""}`,
						onClick: harvestAll,
						disabled: !ripe,
						children: ["✂️ Harvest ", ripe || ""]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: `hh-btn${guide === "plant" ? " hh-glow" : ""}`,
						onClick: plantAll,
						disabled: !empty,
						children: ["🌱 Plant ", empty || ""]
					})]
				})]
			}),
			guideLine && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hh-guide",
				role: "status",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: portrait("hazel"),
						alt: ""
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: guideLine }),
					guide === "done" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "hh-btn",
						onClick: () => setGuide(null),
						children: "OK"
					}),
					guide === "order" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "hh-btn hh-btn--plain",
						onClick: () => setGuide("done"),
						children: "Skip"
					})
				]
			}),
			toast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hh-toast",
				role: "status",
				children: toast
			}),
			problem && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hh-toast hh-toast--bad",
				role: "alert",
				children: [
					problem,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "hh-btn hh-btn--plain",
						onClick: () => setProblem(""),
						children: "OK"
					})
				]
			}),
			panel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hh-sheet",
				role: "dialog",
				"aria-modal": "true",
				onClick: (e) => {
					if (e.target === e.currentTarget) setPanel(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hh-sheet__box",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "hh-sheet__close",
							onClick: () => setPanel(null),
							"aria-label": "Close",
							children: "✕"
						}),
						panel === "orders" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrdersPanel, {
							farm,
							now: now(),
							glow: guide === "order",
							onFill: (slot) => {
								if (doAction({
									t: "fill",
									slot
								})) {
									sfx("order");
									say("Order filled! Thank you, dear.");
								}
							},
							onSkip: (slot) => doAction({
								t: "skip",
								slot
							})
						}),
						panel === "market" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MarketPanel, {
							farm,
							onSell: (item, n) => {
								if (doAction({
									t: "sell",
									item,
									n
								})) sfx("register");
							}
						}),
						panel === "barn" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BarnPanel, {
							farm,
							open: (b) => setPanel({ building: b })
						}),
						panel === "shop" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShopPanel, {
							farm,
							onPlot: () => {
								if (doAction({ t: "plot" })) sfx("build");
							},
							onBuild: (id) => {
								if (doAction({
									t: "build",
									id
								})) {
									sfx("build");
									say("Your new building is ready! Tap it to start making things.");
									setPanel({ building: id });
								}
							}
						}),
						typeof panel === "object" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BuildingPanel, {
							farm,
							id: panel.building,
							onMake: (recipe) => {
								if (doAction({
									t: "make",
									b: panel.building,
									recipe
								})) sfx(panel.building === "coop" ? "cluck" : panel.building === "cowshed" ? "moo" : "click");
							},
							onCollect: () => {
								if (doAction({
									t: "collect",
									b: panel.building
								})) sfx("done");
							}
						})
					]
				})
			}),
			howTo && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hh-sheet",
				role: "dialog",
				"aria-modal": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hh-sheet__box hh-sheet__box--wide",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlay, { onClose: () => setHowTo(false) })
				})
			}),
			tools,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
				games: ["hollow"],
				watch: earnKey,
				off: trial
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
				games: ["hollow"],
				watch: earnKey,
				off: trial
			}),
			asking && view.question && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
				question: {
					...view.question,
					id: view.question.slot
				},
				title: "Make it rain",
				note: `A right answer: 60 seconds of rain and +${tipOf(farm)} coins. Rain stored: ${secondsWords(rain)} of 20 minutes. Keep answering to store more.`,
				onSubmit,
				onDone,
				onClose: closeQuestion,
				closeLabel: "Back to the farm",
				spot: "Harvest Hollow"
			}, questionKey)
		]
	});
}
var canFill = (farm, o) => Object.entries(o.items).every(([id, n]) => (farm.barn[id] ?? 0) >= n);
/** What a new level opens, in words. */
function unlockWords(level) {
	const things = [
		...CROPS.filter((c) => c.level === level).map((c) => `${c.name} seeds`),
		...BUILDINGS.filter((b) => b.level === level).map((b) => `the ${b.name.toLowerCase()}`),
		...BUILDINGS.flatMap((b) => b.recipes.filter((r) => r.level === level && r.level !== b.level).map((r) => itemName(r.makes).toLowerCase()))
	];
	return things.length ? `New: ${things.join(", ")}.` : "Orders get bigger and pay more.";
}
function OrdersPanel({ farm, now, glow, onFill, onSkip }) {
	const left = ordersLeftToday(farm, now);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "hh-h",
			children: "📋 Orders"
		}),
		left > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "hh-note",
			children: [
				"Fill an order with things from your barn. It pays more than the market. ",
				left === 1 ? "1 order" : `${left} orders`,
				" left today."
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "hh-note hh-note--done",
			children: [
				"🌙 You filled ",
				8,
				" orders today. Great farming! Come back tomorrow for more orders. You can still grow, sell and make things."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "hh-orders",
			children: farm.orders.map((o, slot) => {
				if (!o) {
					const wait = Math.max(0, ((farm.orderWait[slot] ?? 0) - now) / 1e3);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "hh-order hh-order--wait",
						children: [
							"A new order comes in ",
							secondsWords(wait),
							"."
						]
					}, slot);
				}
				const person = TOWNSFOLK.find((t) => t.id === o.who) ?? TOWNSFOLK[0];
				const ok = left > 0 && canFill(farm, o);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `hh-order${ok ? " hh-order--ok" : ""}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hh-order__who",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: portrait(person.id),
								alt: ""
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: person.name })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "hh-order__items",
							children: Object.entries(o.items).map(([id, n]) => {
								const have = farm.barn[id] ?? 0;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: have >= n ? "hh-have" : "",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											children: emojiOf(id)
										}),
										" ",
										n,
										" ",
										itemName(id).toLowerCase(),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
											"(",
											Math.min(have, n),
											" of ",
											n,
											")"
										] })
									]
								}, id);
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hh-order__pay",
							children: [
								"🪙 ",
								o.coins,
								" · ⭐ ",
								o.xp,
								" XP"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "hh-order__btns",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: `hh-btn${glow && ok ? " hh-glow" : ""}`,
								disabled: !ok,
								onClick: () => onFill(slot),
								children: "Fill order"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "hh-btn hh-btn--plain",
								onClick: () => onSkip(slot),
								children: "Skip"
							})]
						})
					]
				}, slot);
			})
		})
	] });
}
function MarketPanel({ farm, onSell }) {
	const items = Object.entries(farm.barn).filter(([, n]) => n > 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "hh-h",
			children: "🧺 Market stand"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "hh-note",
			children: "Sell what you don’t need for coins. Orders pay more!"
		}),
		!items.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "hh-note",
			children: "Your barn is empty. Harvest some crops first."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "hh-list",
			children: items.map(([id, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "hh-row",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "hh-row__what",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: emojiOf(id)
							}),
							" ",
							itemName(id),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["× ", n] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "hh-row__price",
						children: [
							"🪙 ",
							itemSell(id),
							" each"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "hh-btn",
						onClick: () => onSell(id, 1),
						children: "Sell 1"
					}),
					n > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "hh-btn",
						onClick: () => onSell(id, n),
						children: [
							"Sell ",
							n,
							": ",
							n,
							" × ",
							itemSell(id),
							" = 🪙",
							n * itemSell(id)
						]
					})
				]
			}, id))
		})
	] });
}
function BarnPanel({ farm, open }) {
	const items = Object.entries(farm.barn).filter(([, n]) => n > 0);
	const owned = BUILDINGS.filter((b) => farm.buildings[b.id]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "hh-h",
			children: "🏠 Barn"
		}),
		!items.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "hh-note",
			children: "Nothing stored yet. Harvest crops to fill your barn."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "hh-grid",
			children: items.map(([id, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "hh-tile",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: emojiOf(id)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: n }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: itemName(id) })
				]
			}, id))
		}),
		owned.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "hh-h3",
			children: "Animals and workshops"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "hh-grid",
			children: owned.map((b) => {
				const ready = farm.buildings[b.id].filter((j) => j.grown >= (recipeOf(b.id, j.recipe)?.time ?? Infinity)).length;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "hh-tile hh-tile--btn",
					onClick: () => open(b.id),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: b.emoji
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: b.name }),
						ready > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [ready, " ready"] })
					]
				}, b.id);
			})
		})] })
	] });
}
function ShopPanel({ farm, onPlot, onBuild }) {
	const cost = plotCost(farm.plots.length);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		className: "hh-h",
		children: "🔨 Build"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
		className: "hh-list",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "hh-row",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "hh-row__what",
				children: ["🟫 A new plot ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: [
					"(",
					farm.plots.length,
					" of ",
					24,
					")"
				] })]
			}), farm.plots.length < 24 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "hh-btn",
				disabled: farm.coins < cost,
				onClick: onPlot,
				children: ["Buy for 🪙", cost]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hh-note",
				children: "Your field is full!"
			})]
		}), BUILDINGS.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "hh-row",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "hh-row__what",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: b.emoji
					}),
					" ",
					b.name,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: b.blurb })
				]
			}), farm.buildings[b.id] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hh-note",
				children: "✓ Built"
			}) : farm.level < b.level ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "hh-note",
				children: ["🔒 Level ", b.level]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "hh-btn",
				disabled: farm.coins < b.cost,
				onClick: () => onBuild(b.id),
				children: ["Build for 🪙", b.cost]
			})]
		}, b.id))]
	})] });
}
function BuildingPanel({ farm, id, onMake, onCollect }) {
	const b = BUILDINGS.find((x) => x.id === id);
	const jobs = farm.buildings[id];
	if (!b || !jobs) return null;
	const ready = jobs.filter((j) => j.grown >= (recipeOf(id, j.recipe)?.time ?? Infinity)).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			className: "hh-h",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: b.emoji
				}),
				" ",
				b.name
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "hh-note",
			children: [
				b.blurb,
				" It works ",
				b.slots,
				" at a time, at full speed in the rain."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "hh-jobs",
			children: Array.from({ length: b.slots }, (_, i) => {
				const j = jobs[i];
				const r = j && recipeOf(id, j.recipe);
				if (!j || !r) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hh-job hh-job--free",
					children: "Free"
				}, i);
				const done = j.grown >= r.time;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `hh-job${done ? " hh-job--done" : ""}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: emojiOf(r.makes)
						}),
						" ",
						itemName(r.makes),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hh-bar",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${Math.min(100, j.grown / r.time * 100)}%` } })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: done ? "Ready!" : `${secondsWords(r.time - j.grown)} in the rain` })
					]
				}, i);
			})
		}),
		ready > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "hh-btn hh-btn--big",
			onClick: onCollect,
			children: ["Collect ", ready]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "hh-h3",
			children: "Make"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "hh-list",
			children: b.recipes.map((r) => {
				const open = r.level <= farm.level;
				const can = open && jobs.length < b.slots && Object.entries(r.needs).every(([k, n]) => (farm.barn[k] ?? 0) >= n);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "hh-row",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "hh-row__what",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: emojiOf(r.makes)
								}),
								" ",
								itemName(r.makes)
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hh-row__needs",
							children: open ? Object.entries(r.needs).map(([k, n]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: (farm.barn[k] ?? 0) >= n ? "hh-have" : "",
								children: [
									emojiOf(k),
									" ",
									Math.min(farm.barn[k] ?? 0, n),
									"/",
									n
								]
							}, k)) : `🔒 Level ${r.level}`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "hh-btn",
							disabled: !can,
							onClick: () => onMake(r.id),
							children: "Make"
						})
					]
				}, r.id);
			})
		})
	] });
}
//#endregion
//#region src/games/hollow/HollowPlay.tsx
/** Harvest Hollow in the hub, on the school's `hollow` server function (src/data/hollow.ts). */
function HollowPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HollowGame, { backend: liveHollow });
}
//#endregion
export { HollowPlay };
