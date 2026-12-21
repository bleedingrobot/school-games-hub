const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./boot-CRaumIhV.js","./rolldown-runtime-Bk_YeHJf.js","./audio-ZrG5zczU.js","./preload-helper-u78yZ8EC.js","./index-BBKM3kX_.js","./react-DWkRC8Qv.js","./react-dom-C4ABt8b6.js","./jsx-runtime-bWfWZBRE.js","./AchievementPop-DOZROv5k.js","./registry-CrLE76EO.js","./supabase-DvvZNEBB.js","./classSettings-BdKcg3Cg.js","./profile-Cd519782.js","./teacher-CycJeEhG.js","./useSetting-BROqE9cY.js","./gameFunction-CDIvCaCG.js","./ladder-B3nY03dU.js","./focus-BKraHPbi.js","./ladder-DXE0-xb9.js","./seededRandom-BjQa-DaJ.js","./place-3nR5JgA_.js","./questionLog-BICzmRF_.js","./beanstalk-BHHGMMv-.js","./juniorClasses-Dg4bTUHZ.js","./slips-Bcb8RzFk.js","./help-yJkDNexp.js","./words-Cpi0qzrk.js","./bondMatch-YY4Ly5d2.js","./teacherData-CweowgRv.js","./mathsSwitch-5gxr6yXn.js","./circuit-BWwRrIRK.js","./road-C_TJxNQc.js","./classlive-pHSRIxCZ.js","./teacherData-BP7hMXl-.js","./diamond-BVVZYsyF.js","./config-Bqt0HubR.js","./teacherData-B0evN4Bc.js","./gems-DYn9c8Ny.js","./shortCache-aO8EVQRw.js","./engine-L9p6a3vm.js","./events-Cj9h1v1j.js","./hop-BKaTTk67.js","./words-iRxHyZAE.js","./config-g9syuZYi.js","./items-CN2UkQxX.js","./config-DwYxcrom.js","./words-Dtoh4tj-.js","./korora-CoCRy5em.js","./lizard-ByiGwKy0.js","./dayArc-D4VWiOnm.js","./sister-BibWA0FC.js","./multiplayer-YK1nK4Dy.js","./marble-BxTtwGLK.js","./unlimited-D6gB6xjU.js","./maths-66ldHmIk.js","./neonjump-B0r75DTd.js","./orderup-DCzipNqE.js","./serverQuestions-Cgvqi0_2.js","./mathsQuestion-DdVGBEsE.js","./untimed-BSX7JrLb.js","./parrot-C0nQcUrK.js","./swamphen-rc3U012-.js","./pigeon-DgdmUbW_.js","./words-DYsI2Yp7.js","./pipi-D23Pz7vQ.js","./teacherData-BaLvel9J.js","./robin-CEM3JCnN.js","./showdown--PNW_C8g.js","./stars-708Z1OY9.js","./teacherData-CsN3WQ2d.js","./teacherData-q5Ak8wmU.js","./levels--oYHrn-u.js","./toonflap-uRnMxyIR.js","./teacher-3-udw5T7.js","./trader-Buq9g9Ob.js","./tui-B0yrTmAk.js","./words-B3vrSnKA.js","./words-aBvqv1jx.js","./weka-DrmbI8Cz.js","./registry-nJkNcMrz.css","./AchievementPop-DkIRA3sm.css","./PhoneKit-D21PSKR1.js","./PhoneKit-FPkEaG-j.css","./speech-B5eBjngU.js","./TrophyWonLine-D_vsJW0g.js","./trophies-BX24VIqB.js","./earnedPictures-C7kiZu_8.js","./weta-cheer-BoWFfH2S.js","./weta-cheer-DRuL3NqA.js","./takahe-cheer-CNqj4jct.js","./lizard-sit-Bh9Oz4ff.js","./robin-QeHVh126.js","./sparrow-sit-BW6d21dZ.js","./weta-cheer-D-JdlsG7.js","./weka-sit-A-d9N81O.js","./weka-sit-BD9gOtqy.js","./tui-cheer-DQZS7ma0.js","./weka-cheer-Ck5bn73h.js","./TrophyWonLine-BH0d3k0z.css","./music-FT9h0hzh.js","./GameMusic-D725CURl.js","./GameMusic-Cu5uMJ1k.css","./index-BLyhmGer.css","./boot-BAXSrB18.css"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { t as __vitePreload } from "./preload-helper-u78yZ8EC.js";
import { t as askGameFunction } from "./gameFunction-CDIvCaCG.js";
import { t as PhoneFullScreenButton } from "./PhoneKit-D21PSKR1.js";
import { a as stopSpeaking, i as speak, o as useReadAloud } from "./speech-B5eBjngU.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { In as QuestionModal } from "./index-BBKM3kX_.js";
import { t as gated } from "./calls-BxI4nq_C.js";
import { t as pip_default } from "./pip-DMKKrI1Y.js";
//#region vendor/littlecity/src/core/phrase.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/** A line with its `{name}` details filled in; numbers through `num` (digit grouping). Unknown names stay as written. */
function fill(line, vars, num = String) {
	if (!vars) return line;
	return line.replace(/\{(\w+)\}/g, (whole, name) => {
		const v = vars[name];
		return v === void 0 ? whole : typeof v === "number" ? num(v) : v;
	});
}
var made = /* @__PURE__ */ new Set();
/**
* An English line the player may read, made where their language is not known (the core): the filled
* English, as it always was (analytics and tests read it). The line is remembered, so where the text is
* shown `say()` (src/i18n) can read it back and give it in the player's language; and tools/translate
* finds `phrase('…')` in the source, so the line gets translated.
*/
function phrase(line, vars) {
	made.add(line);
	return fill(line, vars);
}
/** The lines `phrase()` has made so far. */
function phrased() {
	return made;
}
/** World height of one cell (one storey). */
var CELL_H = .8;
/** World y of the sea surface: partway up level 0, below a beach top (h = 1). */
var SEA_Y = .5 * CELL_H;
function key(x, y, z) {
	return x | z << 6 | y << 12;
}
function keyX(k) {
	return k & 63;
}
function keyY(k) {
	return k >> 12;
}
function keyZ(k) {
	return k >> 6 & 63;
}
function inBounds(x, y, z) {
	return x >= 0 && x < 48 && z >= 0 && z < 48 && y >= 0 && y < 64;
}
function inColumnBounds(x, z) {
	return x >= 0 && x < 48 && z >= 0 && z < 48;
}
/** Index into per-column arrays (Terrain.height, Terrain.material). */
function columnIndex(x, z) {
	return x + z * 48;
}
/** [dx, dz] per Dir4. */
var DIR4 = [
	[0, -1],
	[1, 0],
	[0, 1],
	[-1, 0]
];
var DIR4_NAMES = [
	"n",
	"e",
	"s",
	"w"
];
function opposite(d) {
	return d + 2 & 3;
}
function turn(d, quarterTurns) {
	return ((d + quarterTurns) % 4 + 4) % 4;
}
/** The side neighbour of a cell at the same level, or NO_CELL outside the grid. */
function neighbor(k, d) {
	const x = (k & 63) + DIR4[d][0];
	const z = (k >> 6 & 63) + DIR4[d][1];
	if (x < 0 || x >= 48 || z < 0 || z >= 48) return -1;
	return key(x, k >> 12, z);
}
/** The cell above, or NO_CELL at the top of the grid. */
function above(k) {
	return k >> 12 >= 63 ? -1 : k + 4096;
}
/** The cell below, or NO_CELL at y = 0. */
function below(k) {
	return k >> 12 <= 0 ? -1 : k - 4096;
}
function unedge(e) {
	return {
		cell: e >> 1,
		side: e & 1 ? "S" : "E"
	};
}
/**
* The canonical edge on side `d` of a cell (N and W sides belong to the
* neighbour's S and E). NO_CELL if that would name a cell outside the grid.
*/
function edgeOf(cell, d) {
	if (d === 1) return cell * 2;
	if (d === 2) return cell * 2 + 1;
	const n = neighbor(cell, d);
	if (n === -1) return -1;
	return d === 3 ? n * 2 : n * 2 + 1;
}
/** The two cells an edge separates: [west or north cell, east or south cell (NO_CELL if outside)]. */
function edgeCells(e) {
	const cell = e >> 1;
	return [cell, neighbor(cell, e & 1 ? 2 : 1)];
}
/** World-space centre of a cell's floor (bottom face). */
function cellFloorCenter(k) {
	return [
		(k & 63) + .5,
		(k >> 12) * CELL_H,
		(k >> 6 & 63) + .5
	];
}
function chunkOf(x, z) {
	return chunkAt(Math.floor(x / 16), Math.floor(z / 16));
}
function chunkAt(cx, cz) {
	return {
		cx,
		cz,
		x0: cx * 16,
		z0: cz * 16,
		x1: Math.min(48, (cx + 1) * 16) - 1,
		z1: Math.min(48, (cz + 1) * 16) - 1
	};
}
function allChunks() {
	const out = [];
	for (let cz = 0; cz < 3; cz++) for (let cx = 0; cx < 3; cx++) out.push(chunkAt(cx, cz));
	return out;
}
//#endregion
//#region vendor/littlecity/src/core/kinds.ts
var base = {
	solid: false,
	building: false,
	autoTarget: false,
	merge: "none",
	mergeNeedsColor: false,
	needsWalkableTop: false,
	waterOnly: false,
	keepsFloor: false,
	variedColor: false,
	ramp: "none",
	empireOnly: false,
	freeBuild: false
};
var KINDS = {
	house: {
		...base,
		solid: true,
		building: true,
		autoTarget: true,
		merge: "touching",
		mergeNeedsColor: true,
		variedColor: true,
		ramp: "wall"
	},
	tower: {
		...base,
		solid: true,
		building: true,
		autoTarget: true,
		merge: "vertical",
		mergeNeedsColor: true,
		variedColor: true,
		ramp: "stone"
	},
	lighthouse: {
		...base,
		solid: true,
		building: true,
		autoTarget: true,
		merge: "vertical"
	},
	arch: {
		...base,
		solid: true,
		autoTarget: true,
		merge: "run",
		keepsFloor: true,
		ramp: "stone"
	},
	dock: {
		...base,
		solid: true,
		autoTarget: true,
		merge: "touching",
		waterOnly: true,
		ramp: "wood"
	},
	marble: {
		...base,
		solid: true,
		building: true,
		merge: "touching",
		mergeNeedsColor: true,
		ramp: "stone"
	},
	pillar: {
		...base,
		solid: true,
		merge: "vertical",
		ramp: "stone"
	},
	stairs: {
		...base,
		merge: "run",
		needsWalkableTop: true,
		ramp: "stone"
	},
	windmill: {
		...base,
		building: true,
		merge: "vertical",
		needsWalkableTop: true
	},
	tree: {
		...base,
		needsWalkableTop: true,
		keepsFloor: true
	},
	fountain: {
		...base,
		needsWalkableTop: true,
		keepsFloor: true
	},
	stall: {
		...base,
		needsWalkableTop: true,
		keepsFloor: true
	},
	fence: {
		...base,
		merge: "run",
		needsWalkableTop: true,
		keepsFloor: true
	},
	wall: {
		...base,
		merge: "run",
		needsWalkableTop: true,
		keepsFloor: true,
		ramp: "stone"
	},
	cannon: {
		...base,
		needsWalkableTop: true,
		keepsFloor: true,
		empireOnly: true,
		freeBuild: true
	},
	flag: {
		...base,
		needsWalkableTop: true,
		keepsFloor: true,
		empireOnly: true,
		freeBuild: true
	},
	monument: {
		...base,
		needsWalkableTop: true,
		keepsFloor: true,
		empireOnly: true,
		freeBuild: false
	}
};
/** The same facts for an unresolved Auto block: solid, a building block, varied colour. */
var AUTO_INFO = {
	...base,
	solid: true,
	building: true,
	variedColor: true,
	ramp: "wall"
};
function placedInfo(kind) {
	return kind === "auto" ? AUTO_INFO : KINDS[kind];
}
/**
* The fourteen kinds of Stage 0, in the kind table's order. Everything that walks this (the town
* maker, random edits, the codecs' tests, hashes and codes) sees exactly what it always saw. Empire's
* kinds are EMPIRE_KINDS; EVERY_KIND is both, Empire's last. Free build's tray walks FREE_KINDS.
*/
var ALL_KINDS = Object.keys(KINDS).filter((k) => !KINDS[k].empireOnly);
/** Empire's own kinds (design 7): Cannon, Flag and Monument. */
var EMPIRE_KINDS = Object.keys(KINDS).filter((k) => KINDS[k].empireOnly);
/** Every kind: Free build's, then Empire's. Codes made from it keep Free build's codes as they were. */
var EVERY_KIND = [...ALL_KINDS, ...EMPIRE_KINDS];
/** Every kind Free build's tray offers (1.1: the fourteen, then the Empire pieces marked freeBuild). */
var FREE_KINDS = EVERY_KIND.filter((k) => !KINDS[k].empireOnly || KINDS[k].freeBuild);
/** The kinds Auto can become, in Change-tool order (Auto → these → Auto). */
var AUTO_KINDS = [
	"house",
	"tower",
	"lighthouse",
	"arch",
	"dock"
];
var FLOOR_KINDS = [
	"path",
	"plaza",
	"garden",
	"field"
];
var EDGE_KINDS = ["fence", "wall"];
function isFloorKind(k) {
	return k === "path" || k === "plaza" || k === "garden" || k === "field";
}
//#endregion
//#region vendor/littlecity/src/core/style.ts
var registry = /* @__PURE__ */ new Map();
var version = 0;
function defineStyle(name, values, ranges = {}) {
	const existing = registry.get(name);
	if (existing) return existing.values;
	const live = { ...values };
	registry.set(name, {
		name,
		values: live,
		ranges,
		defaults: { ...values }
	});
	return live;
}
function allStyles() {
	return [...registry.values()].sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
}
/** Increases whenever any style value changes. Fold it into geometry cache keys. */
function styleVersion() {
	return version;
}
//#endregion
//#region vendor/littlecity/src/core/rand.ts
function mix(h, k) {
	k = Math.imul(k, 3432918353);
	k = k << 15 | k >>> 17;
	k = Math.imul(k, 461845907);
	h ^= k;
	h = h << 13 | h >>> 19;
	return Math.imul(h, 5) + 3864292196 | 0;
}
function fmix(h) {
	h ^= h >>> 16;
	h = Math.imul(h, 2246822507);
	h ^= h >>> 13;
	h = Math.imul(h, 3266489909);
	h ^= h >>> 16;
	return h >>> 0;
}
var f64 = /* @__PURE__ */ new Float64Array(1);
var u32 = new Uint32Array(f64.buffer);
/** A uint32 hash of a seed and any mix of numbers and strings. Order matters. */
function hash(seed, ...parts) {
	let h = mix(2538058380, seed | 0);
	for (let i = 0; i < parts.length; i++) {
		const p = parts[i];
		if (typeof p === "number") {
			if (Number.isInteger(p) && p >= -2147483648 && p <= 4294967295) h = mix(h, p | 0);
			else {
				f64[0] = p;
				h = mix(mix(h, u32[0] | 0), u32[1] | 0);
			}
			h = mix(h, 110);
		} else {
			for (let j = 0; j < p.length; j++) h = mix(h, p.charCodeAt(j));
			h = mix(h, 115 + p.length);
		}
	}
	return fmix(h ^ parts.length);
}
/** A float in [0, 1). */
function rand(seed, ...parts) {
	return hash(seed, ...parts) / 4294967296;
}
/** A float in [min, max). */
function randRange(min, max, seed, ...parts) {
	return min + (max - min) * rand(seed, ...parts);
}
/** An integer in [min, max] (both inclusive). */
function randInt(min, max, seed, ...parts) {
	return min + Math.floor((max - min + 1) * rand(seed, ...parts));
}
/**
* One item from a list. `weights` (same length, non-negative) biases the
* choice; null means uniform. Throws on an empty list.
*/
function pick(items, weights, seed, ...parts) {
	if (items.length === 0) throw new Error("pick: empty list");
	const r = rand(seed, ...parts);
	if (!weights) return items[Math.floor(r * items.length)];
	let total = 0;
	for (let i = 0; i < items.length; i++) total += Math.max(0, weights[i] ?? 0);
	if (total <= 0) return items[Math.floor(r * items.length)];
	let t = r * total;
	for (let i = 0; i < items.length; i++) {
		t -= Math.max(0, weights[i] ?? 0);
		if (t < 0) return items[i];
	}
	return items[items.length - 1];
}
/** Combine hashes (for content hashes). Order matters. */
function hashCombine(h, ...values) {
	let x = h | 0;
	for (let i = 0; i < values.length; i++) x = mix(x, values[i] | 0);
	return fmix(x);
}
/** Hash of a string alone (for folding ids and type names into content hashes). */
function hashString(s) {
	return hash(0, s);
}
//#endregion
//#region vendor/littlecity/src/style/depth.ts
var DEPTH = defineStyle("depth", {
	/** A straight street at least this long makes a vista of the facade it runs into. */
	vistaStreet: 5,
	/** Share of corner houses (2+ storeys at a street junction) that grow a corner turret. */
	cornerOriel: 1,
	/** A house on a square with a footprint of at least this many cells is the town hall. */
	hallFootprint: 8,
	/** Houses farther than this many column steps from every floor of the town are rustic. */
	edgeReach: 10,
	/** Share of small rustic houses (footprint up to 6) that are thatched. */
	rusticThatch: .6,
	/** A house taller than every house within this many column steps flies a vane. */
	vaneReach: 6,
	birdhouse: .1,
	/** A stork nests on the tallest chimney once the town has this many houses. */
	storkHouses: 12,
	beehives: .3,
	wheelbarrow: .5,
	trellis: .5,
	cannon: .15,
	fingerpost: .5,
	mailbox: .3,
	/** One pillar box on each street at least this long. */
	postboxStreet: 10,
	terrace: .6,
	stairPots: .3,
	swing: .2,
	hammock: .3,
	picnic: .35,
	kite: .1
}, {
	vistaStreet: [
		3,
		10,
		1
	],
	cornerOriel: [
		0,
		1,
		.05
	],
	hallFootprint: [
		4,
		20,
		1
	],
	edgeReach: [
		4,
		20,
		1
	],
	rusticThatch: [
		0,
		1,
		.05
	],
	vaneReach: [
		2,
		12,
		1
	],
	birdhouse: [
		0,
		1,
		.05
	],
	storkHouses: [
		1,
		40,
		1
	],
	beehives: [
		0,
		1,
		.05
	],
	wheelbarrow: [
		0,
		1,
		.05
	],
	trellis: [
		0,
		1,
		.05
	],
	cannon: [
		0,
		1,
		.05
	],
	fingerpost: [
		0,
		1,
		.05
	],
	mailbox: [
		0,
		1,
		.05
	],
	postboxStreet: [
		4,
		30,
		1
	],
	terrace: [
		0,
		1,
		.05
	],
	stairPots: [
		0,
		1,
		.05
	],
	swing: [
		0,
		1,
		.05
	],
	hammock: [
		0,
		1,
		.05
	],
	picnic: [
		0,
		1,
		.05
	],
	kite: [
		0,
		1,
		.05
	]
});
//#endregion
//#region vendor/littlecity/src/style/palette.ts
var PALETTE = defineStyle("palette", {
	ink: "#3a2f2a",
	paper: "#f2ede3",
	grass: "#b9dc94",
	grassSide: "#a3cf80",
	/** High ground: each terrace above the first leans a step toward this lighter, sunnier green. */
	grassHigh: "#d6eeae",
	dirt: "#dcc39c",
	dirtDark: "#c7a982",
	sand: "#f0e2b6",
	/** Cliff rock: a warm stone a step darker and greyer than the earth banks (`dirt`) it interleaves with. */
	rock: "#c8b59c",
	path: "#f3e8d0",
	plaza: "#ece3d1",
	garden: "#a9d488",
	sea: "#a7d1f0",
	seaDeep: "#8fc0ea",
	seaSide: "#86b6e0",
	foam: "#f4fbff",
	shallow: "#c3e3f6",
	stone: "#f4eee3",
	stoneShade: "#dfd5c5",
	wood: "#c99764",
	white: "#fdfaf3",
	glass: "#7b96cf",
	leaf: "#9bcd76",
	leafDark: "#6fab62",
	bush: "#88c26b",
	trunk: "#9a6b4a",
	brick: "#d98a6c",
	redDark: "#bb5a4d",
	red: "#e56b58",
	yellow: "#ffd96e",
	pink: "#f4a3bf",
	metal: "#4b4a55",
	marble: "#f8f5ef",
	magic: "#c6b2ff"
});
/** Block.color indexes one of these, depending on KINDS[kind].ramp. Eight entries each. */
var RAMPS = defineStyle("ramps", {
	wall: [
		"#f6d77c",
		"#c6b5e6",
		"#f5b0a6",
		"#b0dcc6",
		"#aacdee",
		"#faf3e6",
		"#f3c59a",
		"#d9e3a4"
	],
	stone: [
		"#f4eee3",
		"#e9e2d6",
		"#e3ddd6",
		"#efe6d2",
		"#dcd9d2",
		"#f1e9e0",
		"#e6dccb",
		"#d9d4cc"
	],
	wood: [
		"#c99764",
		"#b98656",
		"#d3a674",
		"#a97a50",
		"#c08d5e",
		"#dbb183",
		"#b48a63",
		"#9f7248"
	],
	roof: [
		"#e47a66",
		"#6d8ccf",
		"#eaa65c",
		"#7cbf9b",
		"#9a92b8"
	]
});
var FLAT = {
	lighthouse: "white",
	windmill: "white",
	tree: "leaf",
	fountain: "shallow",
	stall: "red",
	fence: "white",
	path: "path",
	plaza: "plaza",
	garden: "garden"
};
var RAMP_OF = {
	house: "wall",
	tower: "stone",
	arch: "stone",
	marble: "stone",
	pillar: "stone",
	stairs: "stone",
	wall: "stone",
	dock: "wood"
};
/** The base colour of a structure kind for a palette index. */
function rampColor(kind, index) {
	const ramp = RAMP_OF[kind];
	if (ramp) {
		const colors = RAMPS[ramp];
		return colors[(index % colors.length + colors.length) % colors.length];
	}
	return PALETTE[FLAT[kind] ?? "stone"];
}
//#endregion
//#region vendor/littlecity/src/style/houses.ts
var HOUSE = defineStyle("house", {
	/** Walls stand this far inside the cell edge (ART.md section 3). */
	inset: .07,
	/** How far plinth and trim bands stand proud of the wall. */
	proud: .03,
	plinthH: .08,
	trimH: .05,
	/** Eaves reach this far past the cell edge (so `inset` more past the wall). */
	eave: .06,
	/** Gable-end (rake) overhang past the cell edge. */
	rake: .04,
	/** The eave line sits this far below the wall top, like a hat pulled down. */
	eaveDrop: .035,
	/** Roof slab thickness shown at eaves and rakes. */
	roofThick: .05,
	/** Ridge rise for a half-span of 0.5, 1 and 1.5+ cells. */
	rise1: .5,
	rise2: .74,
	rise3: .95,
	/** Lean-to rise per cell of depth. */
	leanRise: .42,
	/** How far the middle of a ridge sags, per cell of ridge length (capped). */
	sag: .022,
	sagMax: .06,
	/** J03: ridge heights of neighbours differ by up to this much. */
	lift: .05,
	/** Flat terrace: parapet height and thickness. */
	parapetH: .14,
	/** Stone foundation: how far it stands out past the cell edge. */
	foundationOut: .035,
	/** Ridge and hip caps: width across and height proud of the roof. */
	capWidth: .06,
	capProud: .03,
	/** How far the tile tone of a long roof wanders between bands (0.06 = ±6%). */
	tileTone: .06,
	/** Chance of a small round window in a gable end. */
	gableWindow: .6
}, {
	inset: [
		.03,
		.12,
		.005
	],
	eave: [
		0,
		.12,
		.01
	],
	rake: [
		0,
		.12,
		.01
	],
	eaveDrop: [
		0,
		.1,
		.005
	],
	roofThick: [
		0,
		.1,
		.005
	],
	rise1: [
		.3,
		.7,
		.01
	],
	rise2: [
		.4,
		1,
		.01
	],
	rise3: [
		.5,
		1.3,
		.01
	],
	sag: [
		0,
		.06,
		.002
	],
	lift: [
		0,
		.1,
		.005
	]
});
var WINDMILL = defineStyle("windmill", {
	/** Body radius at the foot and under the cap. */
	footR: .4,
	neckR: .25,
	/** Sail length from the hub, for a mill one cell tall and for each cell more. */
	sail: .78,
	sailPerCell: .22,
	sailMax: 1.3
});
/** The six styles, numbered 1–6 by their place here (Block.style). Append only: the numbers are saved. */
var HOUSE_STYLES = [
	{
		name: "Harbour",
		wall: 5,
		hint: "Blue roof, boarded walls, a glazed door",
		roof: 1,
		roofFor: { 4: 4 },
		cover: "shingles",
		family: "square",
		door: "glazed",
		accent: [
			"redDark",
			"leafDark",
			"metal"
		],
		accent2: "white",
		trim: "white",
		storeyBands: false,
		timberGable: false,
		plankUpper: true,
		walls: "planks",
		chimney: {
			stack: "plaster",
			pots: 1
		}
	},
	{
		name: "Thatch",
		wall: 2,
		hint: "A straw roof and green shutters",
		roof: 0,
		cover: "thatch",
		family: "shuttered",
		door: "plank",
		accent: [
			"leafDark",
			"wood",
			"redDark"
		],
		accent2: "pink",
		trim: "white",
		storeyBands: false,
		timberGable: false,
		plankUpper: false,
		walls: null,
		chimney: {
			stack: "stone",
			pots: 1
		}
	},
	{
		name: "Tudor",
		wall: 6,
		hint: "Red tiles over half-timbered walls",
		roof: 0,
		cover: "shingles",
		family: "square",
		door: "arched",
		accent: [
			"wood",
			"redDark",
			"metal"
		],
		accent2: "red",
		trim: "white",
		storeyBands: false,
		timberGable: true,
		plankUpper: false,
		walls: "timber",
		chimney: {
			stack: "brick",
			pots: 2
		}
	},
	{
		name: "Manor",
		wall: 0,
		hint: "Slate roof, tall windows, bands between the storeys",
		roof: 4,
		roofFor: { 1: 0 },
		cover: "shingles",
		family: "tall",
		door: "panel",
		accent: [
			"metal",
			"glass",
			"redDark"
		],
		accent2: "white",
		trim: "white",
		storeyBands: true,
		timberGable: false,
		plankUpper: false,
		walls: null,
		chimney: {
			stack: "stone",
			pots: 2
		}
	},
	{
		name: "Farm",
		wall: 4,
		hint: "Green roof, timbered gables, boarded upper storeys",
		roof: 3,
		roofFor: {
			3: 0,
			7: 0
		},
		cover: "shingles",
		family: "shuttered",
		door: "plank",
		accent: [
			"wood",
			"redDark",
			"leafDark"
		],
		accent2: "yellow",
		trim: "white",
		storeyBands: false,
		timberGable: true,
		plankUpper: true,
		walls: null,
		chimney: {
			stack: "brick",
			pots: 1
		}
	},
	{
		name: "Villa",
		wall: 3,
		hint: "Orange tiles and round-topped windows",
		roof: 2,
		roofFor: {
			0: 0,
			6: 0
		},
		cover: "shingles",
		family: "arched",
		door: "arched",
		accent: [
			"glass",
			"leafDark",
			"wood"
		],
		accent2: "pink",
		trim: "white",
		storeyBands: true,
		timberGable: false,
		plankUpper: false,
		walls: null,
		chimney: {
			stack: "plaster",
			pots: 2
		}
	}
];
/** A valid Block.style value: 0 (Random) or 1–HOUSE_STYLES.length. */
function isHouseStyle(n) {
	return typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= HOUSE_STYLES.length;
}
/** The style a number names, or null for Random (and anything unknown). */
function houseStyle(n) {
	return n !== void 0 && n >= 1 ? HOUSE_STYLES[n - 1] ?? null : null;
}
/** The roof ramp index a style uses on a wall colour. */
function styleRoof(style, color) {
	const c = (color % 8 + 8) % 8;
	return style.roofFor?.[c] ?? style.roof;
}
/** The painted-wood colour a style uses on a wall colour. */
function styleAccent(style, color) {
	const c = (color % 8 + 8) % 8;
	return PALETTE[style.accent.find((a) => !ACCENT_CLASH[c].includes(a)) ?? style.accent[0]];
}
/** Roof ramp indices that sit badly on each wall ramp index (too close in hue or value). */
var ROOF_CLASH = [
	[2],
	[4],
	[],
	[3],
	[1],
	[],
	[2],
	[3]
];
/** Painted-wood accents (doors, shutters). Value and hue both differ from every wall pastel. */
var ACCENTS = [
	"redDark",
	"glass",
	"leafDark",
	"wood",
	"metal"
];
var ACCENT_CLASH = [
	[],
	["glass"],
	["redDark"],
	["leafDark"],
	["glass"],
	[],
	["wood"],
	["leafDark"]
];
/**
* A structure's personality, from its seed, wall colour, role and size in
* cells (only small cottages are thatched). Pure: the same structure always
* gets the same answers.
*
* `style` is the structure's house style (Block.style of its lowest-seq
* block): 0 rolls the look from the seed exactly as before styles existed;
* 1–6 give that style's look, except the parts a role dictates (a chapel's
* windows, door and roof, a keeper's cottage's colours, a greenhouse's glass,
* a town hall's front) and the seeded lean.
*/
function personalityOf(seed, color, role, size = 1, rustic = false, style = 0) {
	const chosen = houseStyle(style);
	if (chosen) return styledPersonality(chosen, style, seed, color, role);
	return rolledPersonality(seed, color, role, size, rustic);
}
/** The look a chosen style gives, with the role's say where it has one. */
function styledPersonality(st, style, seed, color, role) {
	const c = (color % 8 + 8) % 8;
	let roof = styleRoof(st, c);
	let cover = st.cover;
	let family = st.family;
	let door = st.door;
	let accent = styleAccent(st, c);
	let trim = PALETTE[st.trim];
	let storeyBands = st.storeyBands;
	let timberGable = st.timberGable;
	let plankUpper = st.plankUpper;
	if (role === "chapel") {
		family = "arched";
		door = "arched";
		roof = c === 4 ? 4 : 1;
		cover = "shingles";
		accent = PALETTE.wood;
		timberGable = false;
		plankUpper = false;
	} else if (role === "stilt-house") {
		family = "square";
		door = "plank";
		timberGable = false;
	} else if (role === "greenhouse") {
		cover = "glass";
		door = "glazed";
	} else if (role === "boathouse") family = "square";
	else if (role === "keepers-cottage") {
		roof = 0;
		cover = "shingles";
		accent = PALETTE.redDark;
		trim = PALETTE.red;
	} else if (role === "town-hall") {
		family = "tall";
		door = "panel";
		storeyBands = true;
	}
	return {
		family,
		roof,
		roofColor: cover === "thatch" ? PALETTE.sand : cover === "glass" ? PALETTE.glass : RAMPS.roof[roof],
		cover,
		trim,
		accent,
		accent2: PALETTE[st.accent2],
		door,
		storeyBands,
		timberGable,
		plankUpper,
		lean: rand(seed, "persona", "lean") * 2 - 1,
		rustic: role === "chapel" ? null : role === "barracks" ? "timber" : st.walls,
		style,
		chimney: st.chimney
	};
}
/** Random (style 0): the look rolled from the seed. Unchanged since before styles; screenshots depend on it. */
function rolledPersonality(seed, color, role, size = 1, rustic = false) {
	const r = (...p) => rand(seed, "persona", ...p);
	const c = (color % 8 + 8) % 8;
	const roofs = RAMPS.roof.map((_, i) => i).filter((i) => !ROOF_CLASH[c].includes(i));
	let roof = roofs[Math.floor(r("roof") * roofs.length)];
	const accents = ACCENTS.filter((a) => !ACCENT_CLASH[c].includes(a));
	let accent = PALETTE[accents[Math.floor(r("accent") * accents.length)]];
	const families = [
		"square",
		"square",
		"tall",
		"arched",
		"shuttered",
		"shuttered"
	];
	let family = families[Math.floor(r("family") * families.length)];
	const doors = [
		"plank",
		"panel",
		"panel",
		"arched",
		"glazed"
	];
	let door = doors[Math.floor(r("door") * doors.length)];
	let cover = "shingles";
	let trim = PALETTE.white;
	if (role === "chapel") {
		family = "arched";
		door = "arched";
		roof = c === 4 ? 4 : 1;
		accent = PALETTE.wood;
	} else if (role === "stilt-house") {
		family = "square";
		door = "plank";
	} else if (role === "greenhouse") {
		cover = "glass";
		door = "glazed";
	} else if (role === "manor") {
		family = r("family") < .5 ? "tall" : "arched";
		door = "panel";
	} else if (role === "boathouse") family = "square";
	else if (role === "keepers-cottage") {
		roof = 0;
		accent = PALETTE.redDark;
		trim = PALETTE.red;
	} else if (role === "town-hall") {
		family = "tall";
		door = "panel";
	} else if (role === "cottage" && size <= 4 && r("thatch") < .16) cover = "thatch";
	let rusticWalls = null;
	if (rustic) {
		if (size <= 6 && r("rustic-thatch") < DEPTH.rusticThatch) cover = "thatch";
		rusticWalls = [
			"timber",
			"timber",
			"stone",
			"planks"
		][Math.floor(r("rustic-walls") * 4)];
	}
	if (role === "barracks") {
		rusticWalls = "timber";
		cover = "shingles";
		family = "square";
		door = "plank";
	}
	const accent2 = [
		PALETTE.yellow,
		PALETTE.pink,
		PALETTE.red,
		PALETTE.white
	][hash(seed, "accent2") % 4];
	return {
		family,
		roof,
		roofColor: cover === "thatch" ? PALETTE.sand : cover === "glass" ? PALETTE.glass : RAMPS.roof[roof],
		cover,
		trim,
		accent,
		accent2,
		door,
		storeyBands: role === "town-hall" || rusticWalls !== "timber" && r("bands") < .7,
		timberGable: role !== "chapel" && role !== "stilt-house" && r("timber-gable") < .22,
		plankUpper: role !== "chapel" && r("plank-upper") < .18,
		lean: r("lean") * 2 - 1,
		rustic: rusticWalls
	};
}
/** Mixes two '#rrggbb' colours (t = 0 gives a, 1 gives b). For trims derived from palette colours. */
function mixColor(a, b, t) {
	const p = (s, i) => Number.parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
	return [
		0,
		1,
		2
	].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t));
}
//#endregion
//#region vendor/littlecity/src/core/world.ts
/** Top material of a terrain column. */
var MAT = {
	water: 0,
	sand: 1,
	grass: 2,
	rock: 3
};
//#endregion
//#region vendor/littlecity/src/style/island2.ts
var ISLAND2 = defineStyle("island2", {
	/** How often each character is rolled: gentle, hilly, steep, archipelago or lagoon. */
	characters: [
		45,
		30,
		15,
		10
	],
	/** How often an island has no river, one, or two. */
	rivers: [
		20,
		60,
		20
	],
	/** Of the islands with rivers, how often a river runs right across, coast to coast (splitting the land). */
	throughShare: .4,
	/** Share of rivers two columns wide (the rest are one wide, two at the bends). */
	wideShare: .45,
	/** Chance a river that ends inland ends in a round pool. */
	poolChance: .55,
	/** Chance a river has a small island in it. */
	riverIslandChance: .3,
	/** How hard rivers wind: the largest swing of the heading from the straight line, radians. */
	meander: .95,
	/** Columns of river per meander, range. */
	meanderLength: [6, 10],
	/** Ground lower than this is cut down into a valley by a river; higher ground makes a gorge. */
	gorgeAbove: 3.5,
	/** Columns of open water kept on every side of the map. */
	border: 5,
	/** Smallest flat low ground: columns at height 1 or 2 inside flat 3 × 3 patches. */
	flatMin: 60,
	/** Fewest sand columns on the sea shore. */
	beachMin: 8,
	/** Highest ground on a steep island, range. */
	steepPeak: [8, 10],
	/** Rock starts this many levels below the summit of a steep island (noise decides the edge). */
	rockBelowPeak: 2,
	/** A rim this many levels above the next column over is a cliff top and goes to rock. */
	rockRimDrop: 4,
	/** Starting trees, inclusive range. */
	trees: [6, 14],
	/** Re-rolls (same character and rivers) before easing the rivers, and in all. */
	attempts: 30
}, {
	throughShare: [
		0,
		1,
		.05
	],
	wideShare: [
		0,
		1,
		.05
	],
	poolChance: [
		0,
		1,
		.05
	],
	riverIslandChance: [
		0,
		1,
		.05
	],
	meander: [
		0,
		1.3,
		.05
	],
	gorgeAbove: [
		1.5,
		8,
		.5
	],
	rockBelowPeak: [
		1,
		6,
		1
	],
	rockRimDrop: [
		2,
		6,
		1
	]
});
//#endregion
//#region vendor/littlecity/src/terrain/noise.ts
var N$1 = 2304;
var D4 = [
	[1, 0],
	[-1, 0],
	[0, 1],
	[0, -1]
];
function smooth(t) {
	return t * t * (3 - 2 * t);
}
/** Value noise in [0, 1) on a lattice of the given cell size. */
function valueNoise(seed, layer, x, z, size) {
	const fx = x / size;
	const fz = z / size;
	const ix = Math.floor(fx);
	const iz = Math.floor(fz);
	const tx = smooth(fx - ix);
	const tz = smooth(fz - iz);
	const v = (a, b) => rand(seed, layer, a, b);
	const top = v(ix, iz) + (v(ix + 1, iz) - v(ix, iz)) * tx;
	return top + (v(ix, iz + 1) + (v(ix + 1, iz + 1) - v(ix, iz + 1)) * tx - top) * tz;
}
/** Two octaves of value noise, in [0, 1). */
function fbm(seed, layer, x, z, size) {
	return (valueNoise(seed, layer + "1", x, z, size) * 2 + valueNoise(seed, layer + "2", x, z, size / 2)) / 3;
}
function hAt(h, x, z) {
	return inColumnBounds(x, z) ? h[columnIndex(x, z)] : 0;
}
/** Labels 4-connected components of columns where `inSet` is true. Returns labels (−1 outside) and sizes. */
function components(inSet) {
	const label = new Int32Array(N$1).fill(-1);
	const sizes = [];
	const stack = [];
	for (let start = 0; start < N$1; start++) {
		if (label[start] !== -1 || !inSet(start)) continue;
		const id = sizes.length;
		let size = 0;
		label[start] = id;
		stack.push(start);
		while (stack.length) {
			const i = stack.pop();
			size++;
			const x = i % 48;
			const z = i / 48 | 0;
			for (const [dx, dz] of D4) {
				const nx = x + dx;
				const nz = z + dz;
				if (!inColumnBounds(nx, nz)) continue;
				const j = columnIndex(nx, nz);
				if (label[j] === -1 && inSet(j)) {
					label[j] = id;
					stack.push(j);
				}
			}
		}
		sizes.push(size);
	}
	return {
		label,
		sizes
	};
}
/** Steps (4-connected) from each column to the nearest column where `source` is true (0 on a source). */
function distanceFrom(source) {
	const dist = new Int32Array(N$1).fill(-1);
	const queue = [];
	for (let i = 0; i < N$1; i++) if (source(i)) {
		dist[i] = 0;
		queue.push(i);
	}
	for (let q = 0; q < queue.length; q++) {
		const i = queue[q];
		const x = i % 48;
		const z = i / 48 | 0;
		for (const [dx, dz] of D4) {
			const nx = x + dx;
			const nz = z + dz;
			if (!inColumnBounds(nx, nz)) continue;
			const j = columnIndex(nx, nz);
			if (dist[j] === -1) {
				dist[j] = dist[i] + 1;
				queue.push(j);
			}
		}
	}
	return dist;
}
/** Steps (4-connected) from each land column to the nearest water column. */
function coastDistance(h) {
	return distanceFrom((i) => h[i] === 0);
}
//#endregion
//#region vendor/littlecity/src/terrain/terrain2.ts
var CHARACTERS = [
	"gentle",
	"hilly",
	"steep",
	"archipelago"
];
var cx0 = 47 / 2;
var cz0 = 47 / 2;
var xOf$1 = (i) => i % 48;
var zOf$1 = (i) => i / 48 | 0;
var clamp01 = (v) => Math.min(1, Math.max(0, v));
/** Measures an island against the hard requirements of design section 6 (second generation). */
function checkTerrain2(t) {
	const h = t.height;
	let land = 0;
	let borderWater = Infinity;
	let beach = 0;
	let landings = 0;
	let highest = 0;
	let cliffs = 0;
	let rock = 0;
	const flat = new Uint8Array(N$1);
	for (let z = 0; z < 48; z++) for (let x = 0; x < 48; x++) {
		const i = columnIndex(x, z);
		const here = h[i];
		if (here > 0) {
			land++;
			borderWater = Math.min(borderWater, x, z, 47 - x, 47 - z);
			highest = Math.max(highest, here);
			if (t.material[i] === MAT.rock) rock++;
			let wet = false;
			for (const [dx, dz] of D4) {
				const n = hAt(h, x + dx, z + dz);
				if (n === 0) wet = true;
				if ((dx > 0 || dz > 0) && n > 0 && Math.abs(n - here) >= 2) cliffs++;
			}
			if (wet && t.material[i] === MAT.sand) beach++;
			if ((here === 1 || here === 2) && x + 2 < 48 && z + 2 < 48) {
				let same = true;
				for (let dz = 0; dz < 3 && same; dz++) for (let dx = 0; dx < 3 && same; dx++) same = hAt(h, x + dx, z + dz) === here;
				if (same) for (let dz = 0; dz < 3; dz++) for (let dx = 0; dx < 3; dx++) flat[columnIndex(x + dx, z + dz)] = 1;
			}
		} else {
			const l = D4.map(([dx, dz]) => hAt(h, x + dx, z + dz));
			const sides = l.filter((v) => v > 0).length;
			const opposite = l[0] > 0 && l[1] > 0 || l[2] > 0 && l[3] > 0;
			if ((sides >= 3 || sides === 2 && opposite) && l.some((v) => v === 1)) landings++;
		}
	}
	let flatLow = 0;
	for (let i = 0; i < N$1; i++) flatLow += flat[i];
	const islands = components((i) => h[i] > 0).sizes.length;
	const water = components((i) => h[i] === 0);
	const sea = water.label[0];
	let lakes = 0;
	for (let i = 0; i < N$1; i++) if (h[i] === 0 && water.label[i] !== sea) lakes++;
	const landFraction = land / N$1;
	const problems = [];
	if (landFraction < .2 || landFraction > .56) problems.push(`land ${(landFraction * 100).toFixed(1)}%`);
	if (borderWater < ISLAND2.border) problems.push(`only ${borderWater} columns of water at the border`);
	if (lakes) problems.push(`${lakes} lake columns`);
	if (highest > 10) problems.push(`height ${highest}`);
	if (beach < ISLAND2.beachMin) problems.push(`beach of ${beach} columns`);
	if (landings < 1) problems.push("no sheltered landing");
	if (flatLow < ISLAND2.flatMin) problems.push(`flat low ground ${flatLow} columns`);
	return {
		landFraction,
		borderWater,
		islands,
		lakes,
		beach,
		landings,
		flatLow,
		highest,
		cliffs,
		rock,
		problems
	};
}
function makeBlob(s, tag, cx, cz, r, stretch) {
	const harm = [
		2,
		3,
		4,
		5
	].map((k) => ({
		k,
		a: randRange(.03, .15, s, tag, "amp", k) / Math.sqrt(k - 1),
		p: randRange(0, Math.PI * 2, s, tag, "phase", k)
	}));
	return {
		cx,
		cz,
		ra: r * stretch,
		rb: r / stretch,
		angle: randRange(0, Math.PI, s, tag, "angle"),
		harm
	};
}
/** < 1 inside the blob. */
function blobD(b, x, z, scale) {
	const dx = x - b.cx;
	const dz = z - b.cz;
	const c = Math.cos(b.angle);
	const sn = Math.sin(b.angle);
	const u = (dx * c + dz * sn) / b.ra;
	const v = (-dx * sn + dz * c) / b.rb;
	const theta = Math.atan2(dz, dx);
	let r = 1;
	for (const { k, a, p } of b.harm) r += a * Math.sin(k * theta + p);
	return Math.hypot(u, v) / (scale * r);
}
function planLand(s, ch) {
	const jx = randRange(-1.5, 1.5, s, "cx");
	const jz = randRange(-1.5, 1.5, s, "cz");
	if (ch === "archipelago") {
		if (rand(s, "lagoon") < .4) return {
			blobs: [makeBlob(s, "ring", cx0 + jx, cz0 + jz, 16.5, randRange(1, 1.15, s, "stretch"))],
			ring: {
				inner: randRange(.42, .55, s, "inner"),
				gap: randRange(0, Math.PI * 2, s, "gap"),
				gapWidth: randRange(1.6, 2.6, s, "gapw")
			},
			share: [.24, .36]
		};
		const n = randInt(2, 3, s, "pieces");
		const a0 = randRange(0, Math.PI * 2, s, "a0");
		const blobs = [];
		for (let k = 0; k < n; k++) {
			const a = a0 + k * Math.PI * 2 / n + randRange(-.3, .3, s, "aj", k);
			const d = n === 2 ? randRange(8, 9.5, s, "ad", k) : randRange(9, 10.5, s, "ad", k);
			const r = (n === 2 ? 10 : 8.4) * randRange(.8, 1.15, s, "ar", k);
			blobs.push(makeBlob(s, `p${k}`, cx0 + jx + Math.cos(a) * d, cz0 + jz + Math.sin(a) * d, r, randRange(1, 1.3, s, "as", k)));
		}
		return {
			blobs,
			ring: null,
			share: [.28, .4]
		};
	}
	const stretch = ch === "steep" ? randRange(1.05, 1.35, s, "stretch") : randRange(1, 1.2, s, "stretch");
	const share = ch === "steep" ? [.34, .45] : ch === "hilly" ? [.37, .48] : [.38, .5];
	return {
		blobs: [makeBlob(s, "main", cx0 + jx, cz0 + jz, 16.5, stretch)],
		ring: null,
		share
	};
}
function rasterLand(s, plan, scale) {
	const m = ISLAND2.border;
	const land = new Uint8Array(N$1);
	for (let z = m; z < 48 - m; z++) for (let x = m; x < 48 - m; x++) {
		let d = Infinity;
		for (const b of plan.blobs) d = Math.min(d, blobD(b, x, z, scale));
		d += (fbm(s, "coast2", x, z, 5) - .5) * .38;
		let inside = d < 1;
		if (inside && plan.ring) {
			const b = plan.blobs[0];
			const inner = plan.ring.inner + (fbm(s, "lagoon", x, z, 4) - .5) * .18;
			if (d < inner) inside = false;
			const a = Math.atan2(z - b.cz, x - b.cx);
			if (Math.abs(Math.atan2(Math.sin(a - plan.ring.gap), Math.cos(a - plan.ring.gap))) * Math.hypot(x - b.cx, z - b.cz) < plan.ring.gapWidth) inside = false;
		}
		if (inside) land[columnIndex(x, z)] = 1;
	}
	return land;
}
function share(mask) {
	let n = 0;
	for (let i = 0; i < N$1; i++) if (mask[i] > 0) n++;
	return n / N$1;
}
/** Drops specks of land smaller than `min`, then fills water cut off from the sea. */
function tidy(h, min, keep) {
	const land = components((i) => h[i] > 0);
	for (let i = 0; i < N$1; i++) if (h[i] > 0 && land.sizes[land.label[i]] < min && !keep?.[i]) h[i] = 0;
	const water = components((i) => h[i] === 0);
	const sea = water.label[0];
	for (let i = 0; i < N$1; i++) if (h[i] === 0 && water.label[i] !== sea) h[i] = 1;
}
/** No two water columns (and so no two land columns) meet only at a corner: such a pinch is drawn shut. */
function unpinch(h, river) {
	for (let pass = 0; pass < 6; pass++) {
		let changed = false;
		for (let z = 0; z + 1 < 48; z++) for (let x = 0; x + 1 < 48; x++) {
			const a = columnIndex(x, z), b = columnIndex(x + 1, z), c = columnIndex(x, z + 1), d = columnIndex(x + 1, z + 1);
			const wa = h[a] === 0, wb = h[b] === 0, wc = h[c] === 0, wd = h[d] === 0;
			let fix = -1;
			if (wa && wd && !wb && !wc) fix = h[b] <= h[c] ? b : c;
			else if (wb && wc && !wa && !wd) fix = h[a] <= h[d] ? a : d;
			if (fix < 0) continue;
			const isRiver = river[a] || river[b] || river[c] || river[d];
			h[fix] = 0;
			if (isRiver) river[fix] = 1;
			changed = true;
		}
		if (!changed) return;
	}
}
/**
* No lone pillars or spurs: a column higher than three or four of its sides (a stump the rounded mesh
* draws as a cylinder, or the tip of a one-wide spur) comes down to the highest of them, repeatedly, so
* a spur is eaten back to the wall it sticks out of.
*/
function dePillar(h, keep) {
	for (let pass = 0; pass < 6; pass++) {
		let changed = false;
		for (let i = 0; i < N$1; i++) {
			if (h[i] < 2 || keep?.[i]) continue;
			const x = xOf$1(i), z = zOf$1(i);
			const lower = D4.map(([dx, dz]) => hAt(h, x + dx, z + dz)).filter((v) => v < h[i]);
			if (lower.length < 3 || lower.filter((v) => h[i] - v >= 2).length < 2) continue;
			h[i] = Math.max(1, ...lower);
			changed = true;
		}
		if (!changed) return;
	}
}
/** Levels for the land: a height field by character, rounded to whole levels. */
function sculpt2(s, ch, land) {
	const h = new Uint8Array(N$1);
	const cd = distanceFrom((i) => land[i] === 0);
	let far = 0;
	let sx = 0, sz = 0, n = 0;
	for (let i = 0; i < N$1; i++) {
		if (!land[i]) continue;
		far = Math.max(far, cd[i]);
		sx += xOf$1(i);
		sz += zOf$1(i);
		n++;
	}
	const mx = sx / Math.max(1, n), mz = sz / Math.max(1, n);
	const inland = (min) => {
		const out = [];
		for (let i = 0; i < N$1; i++) if (land[i] && cd[i] >= Math.min(far, min)) out.push(i);
		return out;
	};
	const E = new Float32Array(N$1);
	const hillAt = (hl, x, z) => {
		const dx = x - hl.x, dz = z - hl.z;
		const d = Math.hypot(dx, dz) * (1 + (fbm(s, "hedge", x, z, 4) - .5) * .5);
		const k = 1 + hl.steep * Math.max(0, Math.cos(Math.atan2(dz, dx) - hl.steepDir));
		return hl.peak * (1 - d * k / hl.r);
	};
	const rollHills = (count, peak, radius, minInland, spread) => {
		const spots = inland(minInland);
		const hills = [];
		for (let k = 0; k < count && spots.length; k++) {
			let best = spots[0], bestScore = -Infinity;
			for (let tr = 0; tr < 6; tr++) {
				const c = spots[Math.floor(rand(s, "hill", k, tr) * spots.length)];
				let near = Infinity;
				for (const o of hills) near = Math.min(near, Math.hypot(xOf$1(c) - o.x, zOf$1(c) - o.z));
				const score = Math.min(near, spread) + rand(s, "hillj", k, tr);
				if (score > bestScore) {
					bestScore = score;
					best = c;
				}
			}
			hills.push({
				x: xOf$1(best),
				z: zOf$1(best),
				peak: randInt(peak[0], peak[1], s, "peak", k),
				r: randRange(radius[0], radius[1], s, "hr", k),
				steepDir: randRange(0, Math.PI * 2, s, "sd", k),
				steep: randRange(.6, 2.4, s, "st", k)
			});
		}
		return hills;
	};
	let peakH;
	let lowDir = randRange(0, Math.PI * 2, s, "lowDir");
	if (ch === "gentle") {
		const hills = rollHills(randInt(1, 2, s, "hills"), [2, 4], [7, 11], 5, 10);
		for (const hl of hills) hl.steep *= .35;
		for (let i = 0; i < N$1; i++) {
			if (!land[i]) continue;
			const x = xOf$1(i), z = zOf$1(i);
			let e = 1;
			if (cd[i] >= 3 && fbm(s, "terr", x, z, 10) > .63) e = 2;
			for (const hl of hills) e = Math.max(e, hillAt(hl, x, z));
			E[i] = Math.min(e, cd[i] + 1);
		}
		peakH = 5;
	} else if (ch === "hilly") {
		const hills = rollHills(randInt(3, 5, s, "hills"), [5, 6], [4.5, 7.5], 4, 11);
		for (let i = 0; i < N$1; i++) {
			if (!land[i]) continue;
			const x = xOf$1(i), z = zOf$1(i);
			let e = 1 + Math.max(0, fbm(s, "roll", x, z, 10) - .38) * 6 * clamp01((cd[i] - 1) / 4);
			for (const hl of hills) e = Math.max(e, hillAt(hl, x, z));
			E[i] = Math.min(e, Math.floor(cd[i] * 1.5) + 1);
		}
		peakH = 6;
	} else if (ch === "steep") {
		peakH = randInt(ISLAND2.steepPeak[0], ISLAND2.steepPeak[1], s, "peak");
		const ux = Math.cos(lowDir), uz = Math.sin(lowDir);
		let pMax = -Infinity;
		for (let i = 0; i < N$1; i++) if (land[i]) pMax = Math.max(pMax, (xOf$1(i) - mx) * ux + (zOf$1(i) - mz) * uz);
		const back = randRange(.5, 3, s, "back");
		const ax = mx - ux * back, az = mz - uz * back;
		const ridge = rand(s, "ridge") < .55;
		const ra = lowDir + Math.PI / 2 + randRange(-.5, .5, s, "ridgeA");
		const half = ridge ? randRange(3, 6.5, s, "ridgeL") : 0;
		const R = randRange(12, 15.5, s, "R");
		const plainDepth = randRange(4.5, 6.5, s, "plain");
		const sheer = lowDir + Math.PI + randRange(-.9, .9, s, "sheer");
		const sheerK = randRange(.8, 1.6, s, "sheerK");
		const tiers = [1, 2];
		for (let t = 2, k = 0; t < peakH; k++) {
			t = Math.min(peakH, t + randInt(2, 3, s, "tier", k));
			if (peakH - t === 1) t = peakH;
			tiers.push(t);
		}
		for (let i = 0; i < N$1; i++) {
			if (!land[i]) continue;
			const x = xOf$1(i), z = zOf$1(i);
			const px = x - ax, pz = z - az;
			const along = Math.max(-half, Math.min(half, px * Math.cos(ra) + pz * Math.sin(ra)));
			const qx = px - Math.cos(ra) * along, qz = pz - Math.sin(ra) * along;
			const steepen = 1 + sheerK * Math.max(0, Math.cos(Math.atan2(qz, qx) - sheer));
			const d = Math.hypot(qx, qz) * steepen * (1 + (fbm(s, "medge", x, z, 4) - .5) * .45);
			let e = (peakH + .8) * Math.pow(clamp01(1 - d / R), .55) + (fbm(s, "crag", x, z, 3) - .5) * 1.2;
			if (e > 2.5) {
				const j = e + (fbm(s, "tierEdge", x, z, 4) - .5) * 1.4;
				let lv = 2;
				for (const t of tiers) if (Math.abs(t - j) < Math.abs(lv - j)) lv = t;
				e = lv;
			}
			e = Math.max(1, e);
			if ((x - mx) * ux + (z - mz) * uz + (fbm(s, "plainEdge", x, z, 5) - .5) * 3 > pMax - plainDepth) e = Math.min(e, cd[i] >= 3 && fbm(s, "pterr", x, z, 6) > .6 ? 2 : 1);
			const seaCliff = fbm(s, "seacliff", x, z, 7) > .45;
			E[i] = Math.min(e, seaCliff ? cd[i] * 3 + 1 : cd[i] + 1);
		}
	} else {
		const comps = components((i) => land[i] > 0);
		const hills = [];
		for (let c = 0; c < comps.sizes.length; c++) {
			if (comps.sizes[c] < 70) continue;
			let best = -1;
			for (let i = 0; i < N$1; i++) if (comps.label[i] === c && (best < 0 || cd[i] > cd[best] || cd[i] === cd[best] && rand(s, "knoll", i) > .7)) best = i;
			hills.push({
				x: xOf$1(best),
				z: zOf$1(best),
				peak: randInt(3, comps.sizes[c] > 200 ? 5 : 4, s, "kpeak", c),
				r: randRange(3.5, 6, s, "kr", c),
				steepDir: randRange(0, Math.PI * 2, s, "ksd", c),
				steep: randRange(.5, 2, s, "kst", c)
			});
		}
		for (let i = 0; i < N$1; i++) {
			if (!land[i]) continue;
			const x = xOf$1(i), z = zOf$1(i);
			let e = cd[i] >= 3 && fbm(s, "terr", x, z, 8) > .55 ? 2 : 1;
			for (const hl of hills) e = Math.max(e, hillAt(hl, x, z));
			E[i] = Math.min(e, cd[i] + 1);
		}
		peakH = 5;
	}
	for (let i = 0; i < N$1; i++) if (land[i]) h[i] = Math.max(1, Math.min(peakH, 10, Math.round(E[i])));
	for (let i = 0; i < N$1; i++) {
		if (!h[i]) continue;
		const x = xOf$1(i), z = zOf$1(i);
		let lo = 99, hi = 0;
		for (const [dx, dz] of D4) {
			const v = hAt(h, x + dx, z + dz);
			if (v === 0) {
				lo = 0;
				continue;
			}
			lo = Math.min(lo, v);
			hi = Math.max(hi, v);
		}
		if (lo > 0 && h[i] > hi) h[i] = hi;
		else if (lo > 0 && h[i] < lo) h[i] = lo;
	}
	dePillar(h);
	if (ch !== "steep") lowDir = Math.atan2(mz - cz0, mx - cx0);
	let top = 0;
	for (let i = 0; i < N$1; i++) top = Math.max(top, h[i]);
	return {
		h,
		peak: top,
		lowDir
	};
}
/** The last land column (and the first sea point beyond it) walking from the island's middle out along an angle. */
function coastAlong(h, mx, mz, a) {
	let lastLand = null;
	for (let r = 0; r < 40; r += .25) {
		const x = mx + Math.cos(a) * r, z = mz + Math.sin(a) * r;
		if (hAt(h, Math.round(x), Math.round(z)) > 0) lastLand = [x, z];
		else if (lastLand && r > 2) {
			const x2 = mx + Math.cos(a) * (r + 1.5), z2 = mz + Math.sin(a) * (r + 1.5);
			if (hAt(h, Math.round(x2), Math.round(z2)) === 0) return {
				landX: lastLand[0],
				landZ: lastLand[1],
				seaX: x + Math.cos(a) * .8,
				seaZ: z + Math.sin(a) * .8
			};
		}
	}
	return null;
}
/** Walks from (x, z) toward the target, swinging either side of the line. Null if it never arrives. */
function walk$1(s, tag, x, z, tx, tz, through, h) {
	const step = .3;
	const wl = randRange(ISLAND2.meanderLength[0], ISLAND2.meanderLength[1], s, tag, "wl");
	const phase = randRange(0, Math.PI * 2, s, tag, "phase");
	const amp = ISLAND2.meander * randRange(.75, 1.2, s, tag, "amp");
	const out = [];
	let t = 0;
	let onLand = false;
	for (let k = 0; k < 500; k++) {
		const toT = Math.atan2(tz - z, tx - x);
		const dist = Math.hypot(tx - x, tz - z);
		const fade = through ? 1 : clamp01((dist - 1) / 4);
		const heading = toT + (amp * Math.sin(phase + t * Math.PI * 2 / wl) + (valueNoise(s, tag + "n", t, 0, 3) - .5) * .5) * fade;
		out.push({
			x,
			z,
			t,
			heading
		});
		if (!through && dist < .6) return out;
		x += Math.cos(heading) * step;
		z += Math.sin(heading) * step;
		t += step;
		const land = hAt(h, Math.round(x), Math.round(z)) > 0;
		if (land) onLand = true;
		if (through && onLand && t > 8 && !land && hAt(h, Math.round(x + Math.cos(heading) * 1.5), Math.round(z + Math.sin(heading) * 1.5)) === 0) {
			out.push({
				x,
				z,
				t,
				heading
			});
			return out;
		}
	}
	return null;
}
/**
* Carves one river into h (marking `river`). `a` is the angle from the island's middle to the mouth.
* `low` is the ground before any river, for telling valleys from gorges.
*/
function carveRiver(s, k, h, low, river, mx, mz, a, through, gorgeAbove, keep) {
	const tag = `river${k}`;
	const mouth = coastAlong(h, mx, mz, a);
	if (!mouth) return {
		ok: false,
		through
	};
	let tx, tz;
	if (through) {
		const exit = coastAlong(h, mx, mz, a + Math.PI + randRange(-.45, .45, s, tag, "exit"));
		if (!exit) return {
			ok: false,
			through
		};
		tx = exit.seaX + (exit.seaX - mx) * .3;
		tz = exit.seaZ + (exit.seaZ - mz) * .3;
	} else {
		const f = k === 0 ? randRange(-.1, .45, s, tag, "reach") : randRange(-.6, -.25, s, tag, "reach");
		tx = mx + (mx - mouth.landX) * f + randRange(-2, 2, s, tag, "sx");
		tz = mz + (mz - mouth.landZ) * f + randRange(-2, 2, s, tag, "sz");
	}
	const path = walk$1(s, tag, mouth.seaX, mouth.seaZ, tx, tz, through, h);
	if (!path || path.length < 10) return {
		ok: false,
		through
	};
	const total = path[path.length - 1].t;
	const wide = rand(s, tag, "wide") < ISLAND2.wideShare;
	const pool = !through && rand(s, tag, "pool") < ISLAND2.poolChance;
	const baseR = wide ? .98 : .82;
	const mine = new Uint8Array(N$1);
	const radiusAt = (p) => {
		let r = baseR + (valueNoise(s, tag + "w", p.t, 0, 4) - .5) * .12;
		r += .62 * clamp01(1 - p.t / 3);
		if (through) r += .62 * clamp01(1 - (total - p.t) / 3);
		if (pool) r = Math.max(r, 1.5 * clamp01(1 - (total - p.t) / 1.6) + .3);
		return r;
	};
	for (const p of path) {
		const r = radiusAt(p);
		for (let z = Math.floor(p.z - r - 1); z <= Math.ceil(p.z + r + 1); z++) for (let x = Math.floor(p.x - r - 1); x <= Math.ceil(p.x + r + 1); x++) {
			if (!inColumnBounds(x, z) || Math.hypot(x - p.x, z - p.z) > r) continue;
			mine[columnIndex(x, z)] = 1;
		}
	}
	const nearest = (x, z) => {
		let best = path[0], bd = Infinity;
		for (const p of path) {
			const d = (p.x - x) ** 2 + (p.z - z) ** 2;
			if (d < bd) {
				bd = d;
				best = p;
			}
		}
		return best;
	};
	const at = (x, z) => inColumnBounds(x, z) && mine[columnIndex(x, z)] === 1;
	const add = [];
	for (let i = 0; i < N$1; i++) {
		if (!mine[i]) continue;
		const x = xOf$1(i), z = zOf$1(i);
		const p = nearest(x, z);
		if (!at(x - 1, z) && !at(x + 1, z) && (at(x, z - 1) || at(x, z + 1))) {
			const nx = x + (p.x >= x ? 1 : -1);
			if (inColumnBounds(nx, z)) add.push(columnIndex(nx, z));
		}
		if (!at(x, z - 1) && !at(x, z + 1) && (at(x - 1, z) || at(x + 1, z))) {
			const nz = z + (p.z >= z ? 1 : -1);
			if (inColumnBounds(x, nz)) add.push(columnIndex(x, nz));
		}
	}
	for (const i of add) mine[i] = 1;
	const islandCells = [];
	if (rand(s, tag, "islet") < ISLAND2.riverIslandChance) {
		const mid = path.filter((p) => p.t > total * .35 && p.t < total * .7 && low[columnIndex(Math.round(p.x), Math.round(p.z))] > 0 && low[columnIndex(Math.round(p.x), Math.round(p.z))] < gorgeAbove);
		if (mid.length) {
			const p = mid[Math.floor(rand(s, tag, "isletAt") * mid.length)];
			const ux = Math.cos(p.heading), uz = Math.sin(p.heading);
			const seg = (x, z, half) => {
				const along = Math.max(-half, Math.min(half, (x - p.x) * ux + (z - p.z) * uz));
				return Math.hypot(x - p.x - ux * along, z - p.z - uz * along);
			};
			for (let z = Math.floor(p.z - 4); z <= Math.ceil(p.z + 4); z++) for (let x = Math.floor(p.x - 4); x <= Math.ceil(p.x + 4); x++) {
				if (!inColumnBounds(x, z)) continue;
				const d = seg(x, z, 1.1);
				if (d < .75) islandCells.push(columnIndex(x, z));
				else if (d < 2.05) mine[columnIndex(x, z)] = 1;
			}
		}
	}
	const ds = distanceFrom((i) => h[i] === 0 && !river[i]);
	const dOther = distanceFrom((i) => river[i] === 1);
	let land = 0;
	for (let i = 0; i < N$1; i++) {
		if (!mine[i]) continue;
		if (dOther[i] >= 0 && dOther[i] < 4 && ds[i] > 1) return {
			ok: false,
			through
		};
		if (h[i] > 0) land++;
	}
	if (land < 8) return {
		ok: false,
		through
	};
	for (let i = 0; i < N$1; i++) {
		if (!mine[i]) continue;
		if (h[i] > 0) river[i] = 1;
		h[i] = 0;
	}
	for (const i of islandCells) {
		h[i] = 1;
		river[i] = 0;
		keep[i] = 1;
	}
	if (rand(s, tag, "spit") < .7) {
		const p0 = path[0];
		const ox = -Math.cos(p0.heading), oz = -Math.sin(p0.heading);
		const side = rand(s, tag, "spitSide") < .5 ? 1 : -1;
		const px = -oz * side, pz = ox * side;
		const len = randInt(1, 3, s, tag, "spitLen");
		for (let k = -1; k <= len; k++) {
			const x = Math.round(p0.x + ox * k + px * 2.1), z = Math.round(p0.z + oz * k + pz * 2.1);
			if (!inColumnBounds(x, z) || river[columnIndex(x, z)] || h[columnIndex(x, z)] > 0) continue;
			if (x < ISLAND2.border || z < ISLAND2.border || x >= 48 - ISLAND2.border || z >= 48 - ISLAND2.border) continue;
			h[columnIndex(x, z)] = 1;
		}
	}
	return {
		ok: true,
		through
	};
}
/** Cuts low ground beside the rivers into a valley; high ground stays, so the river runs in a gorge there. */
function valleys(s, h, low, river, gorgeAbove, keep) {
	const dr = distanceFrom((i) => river[i] === 1);
	for (let i = 0; i < N$1; i++) {
		if (!h[i] || keep[i] || dr[i] < 1) continue;
		if (low[i] < gorgeAbove) {
			const cap = 1 + Math.floor((dr[i] - 1) * .75);
			h[i] = Math.max(1, Math.min(h[i], cap));
			continue;
		}
		if (fbm(s, "sheerWall", xOf$1(i), zOf$1(i), 5) > .74) continue;
		if (dr[i] > 3) continue;
		const cap = [
			0,
			1,
			4,
			8
		][dr[i]];
		h[i] = Math.max(1, Math.min(h[i], cap));
	}
}
function materials(s, ch, h, river, peak) {
	const mat = new Uint8Array(N$1);
	const sea = (i) => h[i] === 0 && !river[i];
	const ds = distanceFrom(sea);
	const nb = (x, z, f) => {
		for (const [dx, dz] of D4) {
			const nx = x + dx, nz = z + dz;
			if (inColumnBounds(nx, nz) && f(columnIndex(nx, nz))) return true;
		}
		return false;
	};
	const rockTop = peak - ISLAND2.rockBelowPeak;
	for (let i = 0; i < N$1; i++) {
		const x = xOf$1(i), z = zOf$1(i);
		const here = h[i];
		if (here === 0) {
			mat[i] = river[i] ? 4 : MAT.water;
			continue;
		}
		mat[i] = MAT.grass;
		if (here === 1) {
			if (nb(x, z, sea)) mat[i] = MAT.sand;
			else if (nb(x, z, (j) => river[j] === 1) && (ds[i] <= 3 || fbm(s, "bar", x, z, 4) > .72)) mat[i] = MAT.sand;
			continue;
		}
		if (here < 3) continue;
		let drop = 0;
		let gorge = false;
		for (const [dx, dz] of D4) {
			const v = hAt(h, x + dx, z + dz);
			drop = Math.max(drop, here - v);
			if (v === 0 && inColumnBounds(x + dx, z + dz) && river[columnIndex(x + dx, z + dz)]) gorge = true;
		}
		const n = fbm(s, "rock", x, z, 4);
		if (ch === "steep" && here >= rockTop + (n - .5) * 2.4) mat[i] = MAT.rock;
		else if (ch !== "steep" && here >= 5 && here === peak && n > .42) mat[i] = MAT.rock;
		if (drop >= ISLAND2.rockRimDrop + (ch === "steep" ? 0 : 1) && n > .28) mat[i] = MAT.rock;
		if (gorge && here >= 3) mat[i] = MAT.rock;
	}
	const next = mat.slice();
	for (let i = 0; i < N$1; i++) {
		if (h[i] < 3) continue;
		const x = xOf$1(i), z = zOf$1(i);
		let rocky = 0, sides = 0;
		for (const [dx, dz] of D4) {
			const nx = x + dx, nz = z + dz;
			if (!inColumnBounds(nx, nz) || h[columnIndex(nx, nz)] === 0) continue;
			sides++;
			if (mat[columnIndex(nx, nz)] === MAT.rock) rocky++;
		}
		if (mat[i] === MAT.grass && sides >= 3 && rocky >= sides - 0) next[i] = MAT.rock;
		else if (mat[i] === MAT.rock && rocky === 0 && sides === 4) next[i] = MAT.grass;
	}
	return next;
}
function rollIsland(s, ch, wantRivers, throughWanted) {
	const plan = planLand(s, ch);
	let scale = 1;
	let land = rasterLand(s, plan, scale);
	const target = (plan.share[0] + plan.share[1]) / 2;
	for (let k = 0; k < 4; k++) {
		const sh = share(land);
		if (sh >= plan.share[0] && sh <= plan.share[1]) break;
		scale *= Math.sqrt(target / Math.max(sh, .01));
		land = rasterLand(s, plan, scale);
	}
	tidy(land, ch === "archipelago" ? 30 : 12);
	const sc = sculpt2(s, ch, land);
	const h = sc.h;
	const low = h.slice();
	const river = new Uint8Array(N$1);
	const keep = new Uint8Array(N$1);
	const gorgeAbove = ch === "gentle" ? 99 : ch === "steep" ? Math.min(ISLAND2.gorgeAbove, 3) : ISLAND2.gorgeAbove;
	let mx = 0, mz = 0, n = 0;
	for (let i = 0; i < N$1; i++) {
		if (!h[i]) continue;
		mx += xOf$1(i);
		mz += zOf$1(i);
		n++;
	}
	mx /= Math.max(1, n);
	mz /= Math.max(1, n);
	let rivers = 0, through = 0;
	const a0 = sc.lowDir + randRange(-.9, .9, s, "mouth");
	for (let k = 0; k < wantRivers; k++) {
		const a = k === 0 ? a0 : a0 + randRange(Math.PI * .55, Math.PI * 1.45, s, "mouth2");
		const r = carveRiver(s, k, h, low, river, mx, mz, a, throughWanted && k === 0, gorgeAbove, keep);
		if (!r.ok) return null;
		rivers++;
		if (r.through) through++;
	}
	if (rivers) {
		valleys(s, h, low, river, gorgeAbove, keep);
		dePillar(h, keep);
	}
	unpinch(h, river);
	tidy(h, 3, keep);
	const comps = components((i) => h[i] > 0);
	for (let c = 0; c < comps.sizes.length; c++) {
		if (comps.sizes[c] >= 30) continue;
		let kept = false;
		for (let i = 0; i < N$1 && !kept; i++) if (comps.label[i] === c && keep[i]) kept = true;
		if (!kept) return null;
	}
	for (let i = 0; i < N$1; i++) if (h[i] > 0) river[i] = 0;
	let top = 0;
	for (let i = 0; i < N$1; i++) top = Math.max(top, h[i]);
	return {
		terrain: {
			seed: s,
			height: h,
			material: materials(s, ch, h, river, top)
		},
		character: ch,
		rivers,
		through,
		river,
		attempts: 1,
		fellBack: false
	};
}
/** The character and river count a seed rolls (before any re-roll). */
function rollCharacter(seed) {
	const character = pick(CHARACTERS, ISLAND2.characters, seed, "character");
	const rivers = pick([
		0,
		1,
		2
	], ISLAND2.rivers, seed, "rivers");
	return {
		character,
		rivers,
		through: rivers > 0 && rand(seed, "through") < ISLAND2.throughShare
	};
}
/** Generator 2's island for a seed, with what it rolled. Pure and deterministic. */
function generateIsland2(seed, fallback) {
	const want = rollCharacter(seed);
	const tries = [[
		want.character,
		want.rivers,
		want.through
	]];
	if (want.through) tries.push([
		want.character,
		want.rivers,
		false
	]);
	for (let r = want.rivers - 1; r >= 0; r--) tries.push([
		want.character,
		r,
		false
	]);
	if (want.character !== "gentle") tries.push([
		"gentle",
		0,
		false
	]);
	let attempts = 0;
	for (let stage = 0; stage < tries.length; stage++) {
		const [ch, rivers, through] = tries[stage];
		const budget = stage === 0 ? ISLAND2.attempts : Math.ceil(ISLAND2.attempts / 3);
		for (let a = 0; a < budget; a++) {
			attempts++;
			const isl = rollIsland(stage === 0 && a === 0 ? seed : hash(seed, "reroll2", stage, a) | 0, ch, rivers, through);
			if (!isl) continue;
			if (checkTerrain2(isl.terrain).problems.length) continue;
			return {
				...isl,
				terrain: {
					...isl.terrain,
					seed
				},
				attempts
			};
		}
	}
	return {
		terrain: fallback(seed),
		character: "gentle",
		rivers: 0,
		through: 0,
		river: new Uint8Array(N$1),
		attempts,
		fellBack: true
	};
}
/** True if the player may reshape this column (it is not in the sea border). */
function landEditable(x, z) {
	return x >= 5 && z >= 5 && x < 43 && z < 43;
}
/** Derived island → the island it was derived from. */
var bases = /* @__PURE__ */ new WeakMap();
/** Edits map → the island they make on a base (one base per edits map in practice). */
var derived = /* @__PURE__ */ new WeakMap();
/** The generated (or hand-made) island under a possibly edited one. */
function baseOf(t) {
	return bases.get(t) ?? t;
}
/**
* The island this world stands on, given the island it was generated on or
* any island derived from that one. Never throws on a well-formed world.
*/
function islandOf(w, t) {
	const base = baseOf(t);
	const edits = w.terrainEdits;
	if (!edits || edits.size === 0) return base;
	const hit = derived.get(edits);
	if (hit && hit.base === base) return hit.terrain;
	const terrain = deriveTerrain(base, edits);
	if (terrain !== base) bases.set(terrain, base);
	derived.set(edits, {
		base,
		terrain
	});
	return terrain;
}
/**
* The edits that make this island from the one it was derived from (none for a generated island). For
* code handed only an island (Grow a town) that builds a world of its own on it.
*/
function editsOf(t) {
	const base = bases.get(t);
	if (!base) return void 0;
	const out = /* @__PURE__ */ new Map();
	for (let i = 0; i < N$1; i++) if (t.height[i] !== base.height[i]) out.set(i, t.height[i]);
	if (!out.size) return void 0;
	derived.set(out, {
		base,
		terrain: t
	});
	return out;
}
var xOf = (i) => i % 48;
var zOf = (i) => i / 48 | 0;
/** The edited island: base heights with the edits laid over, materials derived (see the file header). */
function deriveTerrain(base, edits) {
	const bh = base.height;
	const h = bh.slice();
	for (const [i, v] of edits) if (Number.isInteger(i) && i >= 0 && i < N$1) h[i] = Math.max(0, Math.min(10, v | 0));
	const changed = new Uint8Array(N$1);
	let any = false;
	for (let i = 0; i < N$1; i++) if (h[i] !== bh[i]) {
		changed[i] = 1;
		any = true;
	}
	if (!any) return base;
	return {
		seed: base.seed,
		height: h,
		material: deriveMaterials(base, h, changed)
	};
}
function deriveMaterials(base, h, changed) {
	const bh = base.height;
	const bm = base.material;
	const m = bm.slice();
	const at = (x, z) => inColumnBounds(x, z) ? h[columnIndex(x, z)] : 0;
	const water = components((i) => h[i] === 0);
	const seaLabels = /* @__PURE__ */ new Set();
	for (let x = 0; x < 48; x++) for (const z of [0, 47]) {
		const l = water.label[columnIndex(x, z)];
		if (l >= 0) seaLabels.add(l);
	}
	for (let z = 0; z < 48; z++) for (const x of [0, 47]) {
		const l = water.label[columnIndex(x, z)];
		if (l >= 0) seaLabels.add(l);
	}
	const dug = (i) => h[i] === 0 && bh[i] > 0;
	const narrow = (i) => {
		const x = xOf(i), z = zOf(i);
		for (const [dx, dz] of [[1, 0], [0, 1]]) {
			let a = 0, b = 0;
			while (a < 3 && at(x - dx * (a + 1), z - dz * (a + 1)) === 0 && inColumnBounds(x - dx * (a + 1), z - dz * (a + 1))) a++;
			while (b < 3 && at(x + dx * (b + 1), z + dz * (b + 1)) === 0 && inColumnBounds(x + dx * (b + 1), z + dz * (b + 1))) b++;
			const landA = inColumnBounds(x - dx * (a + 1), z - dz * (a + 1)) && at(x - dx * (a + 1), z - dz * (a + 1)) > 0;
			const landB = inColumnBounds(x + dx * (b + 1), z + dz * (b + 1)) && at(x + dx * (b + 1), z + dz * (b + 1)) > 0;
			if (landA && landB && a + b + 1 <= 3) return true;
		}
		return false;
	};
	const baseRiver = (i) => h[i] === 0 && bh[i] === 0 && bm[i] === 4;
	const channel = new Uint8Array(N$1);
	for (let i = 0; i < N$1; i++) if (dug(i) && narrow(i) || baseRiver(i)) channel[i] = 1;
	const runs = components((i) => channel[i] === 1);
	const runRiver = new Uint8Array(runs.sizes.length);
	for (let i = 0; i < N$1; i++) {
		const l = runs.label[i];
		if (l < 0) continue;
		if (baseRiver(i) || runs.sizes[l] >= 3) runRiver[l] = 1;
	}
	for (let i = 0; i < N$1; i++) {
		if (h[i] !== 0) continue;
		if (!seaLabels.has(water.label[i])) m[i] = 5;
		else if (bh[i] === 0) m[i] = bm[i] === 5 ? MAT.water : bm[i];
		else m[i] = runs.label[i] >= 0 && runRiver[runs.label[i]] ? 4 : MAT.water;
	}
	const dirty = new Uint8Array(N$1);
	for (let i = 0; i < N$1; i++) {
		const reclassed = h[i] === 0 && m[i] !== bm[i];
		if (!changed[i] && !reclassed) continue;
		const x = xOf(i), z = zOf(i);
		const r = changed[i] ? 1 : 0;
		for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
			if (!r && dx !== 0 && dz !== 0) continue;
			if (inColumnBounds(x + dx, z + dz)) dirty[columnIndex(x + dx, z + dz)] = 1;
		}
	}
	const isSea = (i) => h[i] === 0 && m[i] !== 4 && m[i] !== 5;
	let toSea = null;
	const seaDistance = (i) => (toSea ??= distanceFrom(isSea))[i];
	const seed = base.seed;
	const rimDrop = ISLAND2.rockRimDrop;
	for (let i = 0; i < N$1; i++) {
		if (!dirty[i] || h[i] === 0) continue;
		const x = xOf(i), z = zOf(i);
		const here = h[i];
		let bySea = false, byRiver = false, drop = 0, highest = true;
		for (const [dx, dz] of D4) {
			const nx = x + dx, nz = z + dz;
			const v = at(nx, nz);
			drop = Math.max(drop, here - v);
			if (v > here) highest = false;
			if (v !== 0 || !inColumnBounds(nx, nz)) continue;
			const j = columnIndex(nx, nz);
			if (m[j] === 4) byRiver = true;
			else if (m[j] !== 5) bySea = true;
		}
		const same = here === bh[i];
		if (here === 1) {
			if (bySea) m[i] = MAT.sand;
			else if (byRiver) m[i] = seaDistance(i) >= 0 && seaDistance(i) <= 3 ? MAT.sand : same && bm[i] === MAT.sand ? MAT.sand : MAT.grass;
			else m[i] = MAT.grass;
			continue;
		}
		if (here < 3) {
			m[i] = MAT.grass;
			continue;
		}
		if (same && bm[i] === MAT.rock) continue;
		const n = fbm(seed, "rock", x, z, 4);
		let rock = false;
		if (drop >= rimDrop && n > .28) rock = true;
		if (byRiver) rock = true;
		if (here >= 9 || here >= 7 && n > .3 || here >= 5 && highest && n > .42) rock = true;
		m[i] = rock ? MAT.rock : same && bm[i] !== MAT.sand ? bm[i] : MAT.grass;
	}
	const next = m.slice();
	for (let i = 0; i < N$1; i++) {
		if (!dirty[i] || h[i] < 3) continue;
		const x = xOf(i), z = zOf(i);
		let rocky = 0, sides = 0;
		for (const [dx, dz] of D4) {
			const nx = x + dx, nz = z + dz;
			if (!inColumnBounds(nx, nz) || h[columnIndex(nx, nz)] === 0) continue;
			sides++;
			if (m[columnIndex(nx, nz)] === MAT.rock) rocky++;
		}
		if (m[i] === MAT.grass && sides >= 3 && rocky >= sides) next[i] = MAT.rock;
		else if (m[i] === MAT.rock && rocky === 0 && sides === 4 && !(h[i] === bh[i] && bm[i] === MAT.rock)) next[i] = MAT.grass;
	}
	return next;
}
/** The edits map after columns change height: entries equal to the base are dropped. Null when nothing is left. */
function editsWith(base, edits, heights) {
	const out = new Map(edits ?? []);
	for (const [i, v] of heights) if (v === base.height[i]) out.delete(i);
	else out.set(i, v);
	if (out.size === 0) return null;
	return new Map([...out].sort((a, b) => a[0] - b[0]));
}
var SOUND = Object.freeze({
	stage: 0,
	cause: "fire",
	mending: false,
	settling: false,
	progress: 0
});
var STAGE = 3;
var BLAST = 4;
var MENDING = 8;
var SETTLING = 16;
var PROGRESS_SHIFT = 5;
var PROGRESS = 992;
/** Every bit a saved ruin may have (settling is never saved). */
var SAVED_RUIN_BITS = 1007;
function packRuin(d) {
	const progress = d.mending ? Math.max(0, Math.min(31, Math.floor(d.progress ?? 0))) : Math.max(0, Math.min(4, Math.floor(d.fall ?? 0)));
	const v = d.stage & STAGE | (d.cause === "blast" ? BLAST : 0) | (d.mending ? MENDING : 0) | (d.settling ? SETTLING : 0) | progress << PROGRESS_SHIFT;
	return isRuin(v) ? v : 0;
}
/** A legal non-zero packed value: stage 1–3, or stage 0 while mending. */
function isRuin(v) {
	if (typeof v !== "number" || !Number.isInteger(v) || v <= 0 || v > 1023) return false;
	if ((v & MENDING) === 0 && (v & PROGRESS) >> PROGRESS_SHIFT > 4) return false;
	return (v & STAGE) !== 0 || (v & MENDING) !== 0;
}
function unpackRuin(v) {
	if (!v) return SOUND;
	return {
		stage: v & STAGE,
		cause: v & BLAST ? "blast" : "fire",
		mending: (v & MENDING) !== 0,
		settling: (v & SETTLING) !== 0,
		progress: v & MENDING ? (v & PROGRESS) >> PROGRESS_SHIFT : 0,
		fall: v & MENDING ? 0 : (v & PROGRESS) >> PROGRESS_SHIFT
	};
}
/** How far mending has got, 0 to 1 (0 when not mending). */
var ruinProgress = (v) => ruinMending(v) ? (((v ?? 0) & PROGRESS) >> PROGRESS_SHIFT) / 32 : 0;
/** The way a blown-over thing fell (0 N, 1 E, 2 S, 3 W), or -1 if not said. */
var ruinFall = (v) => ruinMending(v) ? -1 : (((v ?? 0) & PROGRESS) >> PROGRESS_SHIFT) - 1;
var ruinStage = (v) => (v ?? 0) & STAGE;
var ruinCause = (v) => (v ?? 0) & BLAST ? "blast" : "fire";
var ruinMending = (v) => ((v ?? 0) & MENDING) !== 0;
var ruinSettling = (v) => ((v ?? 0) & SETTLING) !== 0;
/** Houses nobody, has no dressing, no shop: half-destroyed or worse, or in scaffolding. */
var ruinUninhabitable = (v) => ruinStage(v) >= 2 || ruinMending(v);
/** The value saved for a block (settling dropped; a value that drops to nothing is still a ruin of its stage). */
function savedRuin(v) {
	return (v ?? 0) & SAVED_RUIN_BITS;
}
//#endregion
//#region vendor/littlecity/src/world/rangecoder.ts
/** Probability of a 1, 16-bit; kept clear of 0 and 1. */
var P_MIN = 64;
var P_MAX = 65472;
var RATE = Array.from({ length: 256 }, (_, n) => 1 / Math.max(n + 1.5, 16));
var Contexts = class {
	p;
	n;
	constructor(size) {
		this.p = new Uint16Array(size).fill(32768);
		this.n = new Uint8Array(size);
	}
	/** P(0) in 12 bits, for the coder. */
	p0(ctx) {
		return 4096 - (this.p[ctx] >>> 4);
	}
	update(ctx, bit) {
		const p = this.p[ctx];
		const n = this.n[ctx];
		const next = p + Math.trunc(((bit ? 65536 : 0) - p) * RATE[n]);
		this.p[ctx] = Math.min(P_MAX, Math.max(P_MIN, next));
		if (n < 255) this.n[ctx] = n + 1;
	}
};
var RangeEncoder = class {
	low = 0;
	range = 4294967295;
	cache = 0;
	cacheSize = 1;
	out = [];
	ctx;
	constructor(contexts) {
		this.ctx = new Contexts(contexts);
	}
	bit(ctx, bit) {
		const b = bit ? 1 : 0;
		const bound = (this.range >>> 12) * this.ctx.p0(ctx);
		if (b === 0) this.range = bound;
		else {
			this.low += bound;
			this.range -= bound;
		}
		this.ctx.update(ctx, b);
		while (this.range < 16777216) {
			this.range = this.range * 256 >>> 0;
			this.shiftLow();
		}
		return b;
	}
	shiftLow() {
		if (this.low < 4278190080 || this.low >= 4294967296) {
			const carry = this.low >= 4294967296 ? 1 : 0;
			let temp = this.cache;
			do {
				this.out.push(temp + carry & 255);
				temp = 255;
			} while (--this.cacheSize !== 0);
			this.cache = this.low >>> 24 & 255;
		}
		this.cacheSize++;
		this.low = this.low % 16777216 * 256;
	}
	/** The coded bytes: the always-zero first byte dropped, trailing zeros trimmed. */
	finish() {
		for (let k = 32; k >= 0; k--) {
			const unit = 2 ** k;
			const v = Math.ceil(this.low / unit) * unit;
			if (v < this.low + this.range) {
				this.low = v;
				break;
			}
		}
		for (let i = 0; i < 5; i++) this.shiftLow();
		let end = this.out.length;
		while (end > 1 && this.out[end - 1] === 0) end--;
		return Uint8Array.from(this.out.slice(1, end));
	}
};
var RangeDecoder = class {
	src;
	code = 0;
	range = 4294967295;
	pos = 0;
	ctx;
	constructor(src, contexts) {
		this.src = src;
		this.ctx = new Contexts(contexts);
		for (let i = 0; i < 4; i++) this.code = (this.code << 8 | this.next()) >>> 0;
	}
	/** Past the end, zeros (the encoder trimmed them). Every loop that reads is bounded, so this ends. */
	next() {
		return this.pos < this.src.length ? this.src[this.pos++] : 0;
	}
	bit(ctx, _bit) {
		const bound = (this.range >>> 12) * this.ctx.p0(ctx);
		let b;
		if (this.code < bound) {
			this.range = bound;
			b = 0;
		} else {
			this.code -= bound;
			this.range -= bound;
			b = 1;
		}
		this.ctx.update(ctx, b);
		while (this.range < 16777216) {
			this.range = this.range * 256 >>> 0;
			this.code = this.code * 256 + this.next() >>> 0;
		}
		return b;
	}
};
/** Longest length prefix: values up to 2^31 − 2. */
var MAX_BITS = 31;
/** An unsigned integer: Elias-gamma shaped, every bit adaptive. */
function uint(c, ctx, v) {
	const x = v + 1;
	let n = 0;
	while (n < MAX_BITS && x >= 2 ** (n + 1)) n++;
	let len = 0;
	while (c.bit(ctx + len, len < n ? 1 : 0)) {
		len++;
		if (len >= MAX_BITS) throw new RangeError("number too long");
	}
	let out = 1;
	for (let i = len - 1; i >= 0; i--) {
		const slot = len - 1 - i < 2 ? len - 1 - i : 2;
		out = out * 2 + c.bit(ctx + 32 + len * 3 + slot, Math.floor(x / 2 ** i) & 1);
	}
	return out - 1;
}
/** A signed integer: zero?, sign, then the magnitude less one (separate statistics per sign). */
function sint(c, ctx, v) {
	if (c.bit(ctx, v === 0 ? 1 : 0)) return 0;
	const neg = c.bit(ctx + 1, v < 0 ? 1 : 0);
	const m = uint(c, ctx + 2 + neg * 128, Math.abs(v) - 1) + 1;
	return neg ? -m : m;
}
/** A `bits`-bit symbol down a binary tree, each node its own context. */
function sym(c, ctx, v, bits) {
	let node = 1;
	for (let i = bits - 1; i >= 0; i--) node = node * 2 + c.bit(ctx + node, v >> i & 1);
	return node - (1 << bits);
}
//#endregion
//#region vendor/littlecity/src/world/codec5.ts
/** Why a body was refused. */
var Bad = class extends Error {
	otherVersion;
	constructor(otherVersion) {
		super(otherVersion ? "other version" : "damaged");
		this.otherVersion = otherVersion;
	}
};
var damaged = () => {
	throw new Bad(false);
};
/** Kind codes. Append only: the order is part of the format (the same list as versions 1 to 4). */
var PLACED = [
	"auto",
	"house",
	"tower",
	"lighthouse",
	"arch",
	"dock",
	"marble",
	"pillar",
	"stairs",
	"windmill",
	"tree",
	"fountain",
	"stall",
	"fence",
	"wall"
];
/**
* Version 6 (Little City 1.1): the kinds past the four-bit field, the Empire pieces Free build has too.
* In a version 6 body the kind field's last value (ESCAPE, 15, never a kind in PLACED) is followed by
* the piece's place in this list (two bits, under a context of its own). Append only, like PLACED.
* A version 5 body never holds ESCAPE: there it is a damaged code, as it always was.
*/
var PLACED_MORE = [
	"cannon",
	"flag",
	"monument"
];
var KIND_BITS = 4;
var ESCAPE = 15;
var MORE_BITS = 2;
var FLOOR_BITS = 3;
var EDGE_BITS = 2;
var N = 48;
var size = 0;
var take = (n) => {
	const at = size;
	size += n;
	return at;
};
var SYM_KIND = 16;
var SYM_FLOOR = 8;
var SYM_EDGE = 4;
var C = {
	gen: take(1),
	blocks: take(128),
	gap: take(128),
	/** Is this block on the block after the one under the last block (a storey repeating the one below)? By the last answer. */
	above: take(2),
	/** Is this step the one that followed the last step the last time it was taken? By the last answer. */
	follow: take(2),
	/** The same step as the last block's? By the last "above" answer. */
	same: take(2),
	dy: take(516),
	dx: take(516),
	dz: take(1032),
	kind: take(512),
	color: take(256),
	rot: take(4),
	styled: take(4),
	style: take(8),
	nextSeq: take(128),
	floorHas: take(16),
	floorKind: take(648),
	floorY: take(516),
	floorStep: take(128),
	floorMore: take(1),
	edges: take(128),
	edgeGap: take(128),
	edgeKind: take(16),
	sections: take(128),
	landHas: take(8),
	landHeight: take(16),
	landStep: take(258),
	ruined: take(4),
	ruinSame: take(1),
	ruin: take(1024),
	tallBlocks: take(128),
	tallRuined: take(1),
	tallFloors: take(1),
	tallEdges: take(128),
	more: take(4)
};
var CONTEXTS = size;
/** A step (each axis −64 to 63) as one number. */
var moveKey = (dx, dy, dz) => dx + 64 << 14 | dy + 64 << 7 | dz + 64;
var unMove = (m) => [
	(m >> 14) - 64,
	(m >> 7 & 127) - 64,
	(m & 127) - 64
];
/** Does the town hold a piece only version 6 can write (PLACED_MORE)? */
function hasMorePieces(w) {
	for (const b of w.blocks.values()) if (PLACED_MORE.includes(b.kind)) return true;
	return false;
}
/** Codes (src given) or reads (src null) a town body; `more`: a version 6 body (the kinds of PLACED_MORE after ESCAPE). */
function walk(c, src, moreFlags = 0, more = false) {
	const enc = src !== null;
	const terrainGen = c.bit(C.gen, src?.terrainGen === 2 ? 1 : 0) ? 2 : 1;
	const all = src ? [...src.blocks].sort((a, b) => a[1].seq - b[1].seq) : [];
	const list = all.filter(([cell]) => keyY(cell) < 32);
	const highList = all.filter(([cell]) => keyY(cell) >= 32);
	const allFloors = src ? [...src.floors].sort((a, b) => a[0] - b[0]) : [];
	const allEdges = src ? [...src.edges.keys()].sort((a, b) => a - b) : [];
	const edgeLow = (e) => keyY(e >> 1) < 32;
	const blocks = /* @__PURE__ */ new Map();
	const order = [];
	const indexOf = /* @__PURE__ */ new Map();
	const kinds = [];
	const colors = [];
	let px = 0, py = 0, pz = 0, pdx = 0, pdy = 0, pdz = 0;
	let pseq = 0, pk = 0, pc = 0, pstyled = 0, ptr = -1, lastHit = 0, lastFollow = 0;
	const followed = /* @__PURE__ */ new Map();
	/** Codes or reads one block, the next in `order`, which must lie on levels lo to hi − 1. */
	const codeBlock = (tcell, tb, lo, hi) => {
		const i = order.length;
		const tx = keyX(tcell), ty = keyY(tcell), tz = keyZ(tcell);
		const seq = pseq + 1 + uint(c, C.gap, tb ? tb.seq - pseq - 1 : 0);
		let x, y, z;
		let placed = false;
		if (ptr >= 0 && ptr + 1 < i) {
			const q = order[ptr + 1];
			const qx = keyX(q), qy = keyY(q) + 1, qz = keyZ(q);
			lastHit = c.bit(C.above + lastHit, enc && tx === qx && ty === qy && tz === qz ? 1 : 0);
			if (lastHit) {
				[x, y, z] = [
					qx,
					qy,
					qz
				];
				placed = true;
			}
		}
		const lastMove = moveKey(pdx, pdy, pdz);
		const follow = followed.get(lastMove);
		if (!placed && follow !== void 0 && follow !== lastMove) {
			const [fx, fy, fz] = unMove(follow);
			lastFollow = c.bit(C.follow + lastFollow, enc && tx - px === fx && ty - py === fy && tz - pz === fz ? 1 : 0);
			if (lastFollow) {
				[x, y, z] = [
					px + fx,
					py + fy,
					pz + fz
				];
				placed = true;
			}
		}
		if (!placed) {
			if (c.bit(C.same + lastHit, enc && tx - px === pdx && ty - py === pdy && tz - pz === pdz ? 1 : 0)) [x, y, z] = [
				px + pdx,
				py + pdy,
				pz + pdz
			];
			else {
				const dy = sint(c, C.dy + (pdy !== 0 ? 258 : 0), ty - py);
				const dx = sint(c, C.dx + (dy !== 0 ? 258 : 0), tx - px);
				const dz = sint(c, C.dz + ((dy !== 0 ? 2 : 0) + (dx !== 0 ? 1 : 0)) * 258, tz - pz);
				[x, y, z] = [
					px + dx,
					py + dy,
					pz + dz
				];
			}
		}
		if (!inBounds(x, y, z) || y < lo || y >= hi) damaged();
		const cell = key(x, y, z);
		if (blocks.has(cell)) damaged();
		[pdx, pdy, pdz] = [
			x - px,
			y - py,
			z - pz
		];
		followed.set(lastMove, moveKey(pdx, pdy, pdz));
		[px, py, pz] = [
			x,
			y,
			z
		];
		const below = y > 0 ? indexOf.get(key(x, y - 1, z)) : void 0;
		const tMore = tb && more ? PLACED_MORE.indexOf(tb.kind) : -1;
		const k = sym(c, C.kind + (below !== void 0 ? 16 + kinds[below] : pk) * SYM_KIND, tb ? tMore >= 0 ? ESCAPE : PLACED.indexOf(tb.kind) : 0, KIND_BITS);
		const kind = k === ESCAPE && more ? PLACED_MORE[sym(c, C.more, Math.max(tMore, 0), MORE_BITS)] : PLACED[k];
		if (kind === void 0) damaged();
		const cctx = below !== void 0 && kinds[below] === k ? colors[below] : k === pk ? 8 + pc : 16 + k;
		const color = sym(c, C.color + cctx * 8, tb ? tb.color : 0, 3);
		if (color >= 8) damaged();
		const rot = kind === "stairs" ? sym(c, C.rot, tb ? tb.rot : 0, 2) : 0;
		const styled = c.bit(C.styled + (kind === "house" ? 2 : 0) + pstyled, tb?.style ? 1 : 0);
		const block = {
			kind,
			color,
			rot,
			seq
		};
		if (styled) {
			const style = sym(c, C.style, tb ? tb.style : 0, 3);
			if (style === 0 || !isHouseStyle(style)) damaged();
			block.style = style;
		}
		blocks.set(cell, block);
		indexOf.set(cell, i);
		order.push(cell);
		kinds.push(k);
		colors.push(color);
		[pseq, pk, pc, pstyled] = [
			seq,
			k,
			color,
			styled
		];
		ptr = below ?? -1;
	};
	const n = uint(c, C.blocks, list.length);
	if (n > 73728) damaged();
	for (let i = 0; i < n; i++) {
		const [tcell, tb] = enc ? list[i] : [0, null];
		codeBlock(tcell, tb, 0, 32);
	}
	const nextSeq = pseq + 1 + uint(c, C.nextSeq, src ? src.nextSeq - pseq - 1 : 0);
	/**
	* Floors on levels lo to hi − 1, column by column (rows of z, x along each), lowest first in a
	* column; `first` is the level the first floor is guessed at when no neighbour has one.
	*/
	const codeFloors = (have, lo, hi, first) => {
		const byColumn = /* @__PURE__ */ new Map();
		for (const [cell, f] of have) {
			const col = keyX(cell) + keyZ(cell) * N;
			const at = byColumn.get(col) ?? [];
			at.push([keyY(cell), FLOOR_KINDS.indexOf(f)]);
			byColumn.set(col, at);
		}
		/** Per column, the lowest floor's level and kind (−1: none). */
		const firstY = (/* @__PURE__ */ new Int8Array(2304)).fill(-1);
		const firstKind = (/* @__PURE__ */ new Int8Array(2304)).fill(-1);
		const out = [];
		let lastY = first;
		for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
			const col = x + z * N;
			const w = x > 0 ? col - 1 : -1;
			const nn = z > 0 ? col - N : -1;
			const nw = x > 0 && z > 0 ? col - N - 1 : -1;
			const ne = x < 47 && z > 0 ? col - N + 1 : -1;
			const has = (i) => i >= 0 && firstKind[i] >= 0 ? 1 : 0;
			const here = byColumn.get(col);
			if (!c.bit(C.floorHas + has(w) + 2 * has(nn) + 4 * has(nw) + 8 * has(ne), here ? 1 : 0)) continue;
			const kctx = (w >= 0 ? firstKind[w] + 1 : 0) * 9 + (nn >= 0 ? firstKind[nn] + 1 : 0);
			let prevY = -1;
			for (let j = 0;; j++) {
				if (j >= hi - lo) damaged();
				const [ty, tk] = here?.[j] ?? [0, 0];
				const k = sym(c, C.floorKind + kctx * SYM_FLOOR, tk, FLOOR_BITS);
				const kind = FLOOR_KINDS[k];
				if (kind === void 0) damaged();
				let y;
				if (j === 0) {
					const from = has(w) ? firstY[w] : has(nn) ? firstY[nn] : -1;
					const pred = from >= 0 ? from : lastY;
					y = pred + sint(c, C.floorY + (from >= 0 ? 258 : 0), ty - pred);
				} else y = prevY + 1 + uint(c, C.floorStep, ty - prevY - 1);
				if (y < lo || y >= hi) damaged();
				if (j === 0) {
					firstY[col] = y;
					firstKind[col] = k;
				}
				out.push([key(x, y, z), kind]);
				prevY = lastY = y;
				if (!c.bit(C.floorMore, here && j + 1 < here.length ? 1 : 0)) break;
			}
		}
		return out;
	};
	const floorList = codeFloors(allFloors.filter(([cell]) => keyY(cell) < 32), 0, 32, 1);
	/** Edges whose cells lie on levels lo to hi − 1, in key order, each a step on from the last (the first from `from`). */
	const codeEdges = (have, ctx, from, lo, hi) => {
		const count = uint(c, ctx, have.length);
		if (count > 2304 * (hi - lo) * 2) damaged();
		let prev = from;
		let pek = 0;
		for (let i = 0; i < count; i++) {
			const te = have[i] ?? 0;
			const e = prev + 1 + uint(c, C.edgeGap, te - prev - 1);
			prev = e;
			const [a, b] = edgeCells(e);
			if (a < 0 || a >= 262144 || !inBounds(keyX(a), keyY(a), keyZ(a)) || keyY(a) < lo || keyY(a) >= hi || b === -1) damaged();
			const k = sym(c, C.edgeKind + pek * SYM_EDGE, src ? EDGE_KINDS.indexOf(src.edges.get(te)) : 0, EDGE_BITS);
			const kind = EDGE_KINDS[k];
			if (kind === void 0) damaged();
			edges.set(e, kind);
			pek = k;
		}
	};
	const edges = /* @__PURE__ */ new Map();
	codeEdges(allEdges.filter(edgeLow), C.edges, -1, 0, 32);
	const tEdits = src?.terrainEdits && src.terrainEdits.size > 0 ? src.terrainEdits : null;
	const tRuins = src ? order.map((cell) => savedRuin(src.blocks.get(cell).ruin)) : [];
	const tall = highList.length > 0 || allFloors.some(([cell]) => keyY(cell) >= 32) || allEdges.some((e) => !edgeLow(e));
	const flags = uint(c, C.sections, (tEdits ? 1 : 0) | (tRuins.some((r) => r) ? 2 : 0) | (tall ? 8 : 0) | moreFlags);
	if (!enc && flags & -12) throw new Bad(true);
	let terrainEdits;
	if (flags & 1) {
		const edits = /* @__PURE__ */ new Map();
		for (let col = 0; col < 2304; col++) {
			const x = col % N, z = col / N | 0;
			const w = x > 0 ? edits.get(col - 1) : void 0;
			const nn = z > 0 ? edits.get(col - N) : void 0;
			const th = tEdits?.get(col);
			const ctx = (landEditable(x, z) ? 4 : 0) + (w !== void 0 ? 1 : 0) + (nn !== void 0 ? 2 : 0);
			if (!c.bit(C.landHas + ctx, th !== void 0 ? 1 : 0)) continue;
			const pred = w ?? nn;
			const h = pred === void 0 ? sym(c, C.landHeight, th ?? 0, 4) : pred + sint(c, C.landStep, (th ?? 0) - pred);
			if (!landEditable(x, z) || h < 0 || h > 10) damaged();
			edits.set(col, h);
		}
		if (edits.size === 0) damaged();
		terrainEdits = edits;
	}
	if (flags & 2) {
		let count = 0;
		let lastRuin = -1;
		const ruined = new Uint8Array(order.length);
		for (let i = 0; i < order.length; i++) {
			const cell = order[i];
			const below = keyY(cell) > 0 ? indexOf.get(cell - 4096) : void 0;
			const tr = tRuins[i] ?? 0;
			const ctx = (i > 0 ? ruined[i - 1] : 0) + 2 * (below !== void 0 ? ruined[below] : 0);
			if (!c.bit(C.ruined + ctx, tr ? 1 : 0)) continue;
			const ruin = c.bit(C.ruinSame, tr === lastRuin ? 1 : 0) ? lastRuin : sym(c, C.ruin, tr, 10);
			if (!isRuin(ruin) || savedRuin(ruin) !== ruin) damaged();
			ruined[i] = 1;
			lastRuin = ruin;
			count++;
			blocks.set(cell, {
				...blocks.get(cell),
				ruin
			});
		}
		if (count === 0) damaged();
	}
	if (flags & 8) {
		const used = /* @__PURE__ */ new Set();
		if (!enc) for (const b of blocks.values()) used.add(b.seq);
		const first = order.length;
		const nHigh = uint(c, C.tallBlocks, highList.length);
		if (nHigh > 73728) damaged();
		pseq = 0;
		for (let i = 0; i < nHigh; i++) {
			const [tcell, tb] = enc ? highList[i] : [0, null];
			codeBlock(tcell, tb, 32, 64);
			if (!enc && (pseq >= nextSeq || used.has(pseq))) damaged();
		}
		const hRuins = src ? order.slice(first).map((cell) => savedRuin(src.blocks.get(cell).ruin)) : [];
		if (c.bit(C.tallRuined, hRuins.some((r) => r) ? 1 : 0)) {
			let count = 0;
			let lastRuin = -1;
			for (let i = first; i < order.length; i++) {
				const cell = order[i];
				const tr = hRuins[i - first] ?? 0;
				const ctx = (i > first && blocks.get(order[i - 1]).ruin ? 1 : 0) + 2 * (blocks.get(cell - 4096)?.ruin ? 1 : 0);
				if (!c.bit(C.ruined + ctx, tr ? 1 : 0)) continue;
				const ruin = c.bit(C.ruinSame, tr === lastRuin ? 1 : 0) ? lastRuin : sym(c, C.ruin, tr, 10);
				if (!isRuin(ruin) || savedRuin(ruin) !== ruin) damaged();
				lastRuin = ruin;
				count++;
				blocks.set(cell, {
					...blocks.get(cell),
					ruin
				});
			}
			if (count === 0) damaged();
		}
		const highFloors = allFloors.filter(([cell]) => keyY(cell) >= 32);
		if (c.bit(C.tallFloors, highFloors.length > 0 ? 1 : 0)) {
			const more = codeFloors(highFloors, 32, 64, 32);
			if (more.length === 0) damaged();
			floorList.push(...more);
		}
		codeEdges(allEdges.filter((e) => !edgeLow(e)), C.tallEdges, 262143, 32, 64);
		if (!enc && order.length === first && floorList.every(([cell]) => keyY(cell) < 32) && [...edges.keys()].every(edgeLow)) damaged();
	}
	floorList.sort((a, b) => a[0] - b[0]);
	const out = {
		terrainGen,
		nextSeq,
		blocks,
		floors: new Map(floorList),
		edges
	};
	if (terrainEdits) out.terrainEdits = terrainEdits;
	return out;
}
/**
* The body of a version 5 code for this town, or with `more` of a version 6 code (the town may hold the
* pieces of PLACED_MORE). `moreFlags` sets section flags with nothing behind them (tests: a section
* from a later version).
*/
function encodeBody(w, moreFlags = 0, more = false) {
	if (!more && hasMorePieces(w)) throw new Error("a town with a Cannon, Flag or Monument needs version 6");
	const e = new RangeEncoder(CONTEXTS);
	walk(e, w, moreFlags, more);
	return e.finish();
}
/** The town in a version 5 body, or with `more` a version 6 body (seed from the header). Throws Bad, or anything else, if it is not one. */
function decodeBody(body, seed, more = false) {
	const d = walk(new RangeDecoder(body, CONTEXTS), null, 0, more);
	let world = {
		version: 1,
		seed,
		nextSeq: d.nextSeq,
		blocks: d.blocks,
		floors: d.floors,
		edges: d.edges
	};
	if (d.terrainGen === 2) world = {
		...world,
		terrainGen: 2
	};
	if (d.terrainEdits) world = {
		...world,
		terrainEdits: d.terrainEdits
	};
	return world;
}
//#endregion
//#region vendor/littlecity/src/world/deflate.ts
var LEN_BASE = [
	3,
	4,
	5,
	6,
	7,
	8,
	9,
	10,
	11,
	13,
	15,
	17,
	19,
	23,
	27,
	31,
	35,
	43,
	51,
	59,
	67,
	83,
	99,
	115,
	131,
	163,
	195,
	227,
	258
];
var LEN_EXTRA = [
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	1,
	1,
	1,
	1,
	2,
	2,
	2,
	2,
	3,
	3,
	3,
	3,
	4,
	4,
	4,
	4,
	5,
	5,
	5,
	5,
	0
];
var DIST_BASE = [
	1,
	2,
	3,
	4,
	5,
	7,
	9,
	13,
	17,
	25,
	33,
	49,
	65,
	97,
	129,
	193,
	257,
	385,
	513,
	769,
	1025,
	1537,
	2049,
	3073,
	4097,
	6145,
	8193,
	12289,
	16385,
	24577
];
var DIST_EXTRA = [
	0,
	0,
	0,
	0,
	1,
	1,
	2,
	2,
	3,
	3,
	4,
	4,
	5,
	5,
	6,
	6,
	7,
	7,
	8,
	8,
	9,
	9,
	10,
	10,
	11,
	11,
	12,
	12,
	13,
	13
];
var CL_ORDER = [
	16,
	17,
	18,
	0,
	8,
	7,
	9,
	6,
	10,
	5,
	11,
	4,
	12,
	3,
	13,
	2,
	14,
	1,
	15
];
var BitWriter = class {
	bytes = [];
	acc = 0;
	n = 0;
	bits(value, count) {
		for (let i = 0; i < count; i++) {
			this.acc |= (value >>> i & 1) << this.n;
			if (++this.n === 8) {
				this.bytes.push(this.acc);
				this.acc = 0;
				this.n = 0;
			}
		}
	}
	/** A Huffman code, most significant bit first. */
	code(code, len) {
		for (let i = len - 1; i >= 0; i--) this.bits(code >>> i & 1, 1);
	}
	/** Pads to a whole byte. */
	align() {
		if (this.n > 0) {
			this.bytes.push(this.acc);
			this.acc = 0;
			this.n = 0;
		}
	}
	finish() {
		this.align();
		return Uint8Array.from(this.bytes);
	}
};
/** Length 3–258 → its index in LEN_BASE (symbol 257 + index). */
var LEN_INDEX = /* @__PURE__ */ new Uint8Array(259);
for (let i = 0; i < LEN_BASE.length; i++) for (let l = LEN_BASE[i]; l < (LEN_BASE[i + 1] ?? 259); l++) LEN_INDEX[l] = i;
/** Distance 1–32768 → its distance symbol (made on first use). */
var DIST_INDEX = null;
function distIndex(d) {
	if (!DIST_INDEX) {
		DIST_INDEX = /* @__PURE__ */ new Uint8Array(32769);
		for (let i = 0; i < DIST_BASE.length; i++) for (let v = DIST_BASE[i]; v < (DIST_BASE[i + 1] ?? 32769); v++) DIST_INDEX[v] = i;
	}
	return DIST_INDEX[d];
}
var MIN_MATCH = 3;
var MAX_MATCH = 258;
var WINDOW = 32768;
/** Candidates tried per position. Towns are small; this finds nearly every useful match. */
var CHAIN = 512;
function findMatches(data) {
	const n = data.length;
	const start = new Int32Array(n + 1);
	const lens = [];
	const dists = [];
	const head = (/* @__PURE__ */ new Int32Array(65536)).fill(-1);
	const prev = new Int32Array(n).fill(-1);
	const hash = (i) => (data[i] << 8 ^ data[i + 1] << 4 ^ data[i + 2]) & 65535;
	for (let i = 0; i < n; i++) {
		start[i] = lens.length;
		if (i + MIN_MATCH > n) continue;
		const h = hash(i);
		const max = Math.min(MAX_MATCH, n - i);
		let best = 2;
		let cand = head[h];
		for (let chain = CHAIN; cand >= 0 && i - cand <= WINDOW && chain > 0; chain--, cand = prev[cand]) {
			if (data[cand + best] !== data[i + best]) continue;
			let len = 0;
			while (len < max && data[cand + len] === data[i + len]) len++;
			if (len > best) {
				best = len;
				lens.push(len);
				dists.push(i - cand);
				if (len === max) break;
			}
		}
		prev[i] = head[h];
		head[h] = i;
	}
	start[n] = lens.length;
	return {
		start,
		len: Int32Array.from(lens),
		dist: Int32Array.from(dists)
	};
}
function costsFrom(litLens, distLens, missing) {
	const c = (l) => l > 0 ? l : missing;
	const lit = /* @__PURE__ */ new Float64Array(256);
	for (let s = 0; s < 256; s++) lit[s] = c(litLens[s]);
	const len = /* @__PURE__ */ new Float64Array(259);
	for (let l = MIN_MATCH; l <= MAX_MATCH; l++) len[l] = c(litLens[257 + LEN_INDEX[l]]) + LEN_EXTRA[LEN_INDEX[l]];
	const dist = /* @__PURE__ */ new Float64Array(30);
	for (let d = 0; d < 30; d++) dist[d] = c(distLens[d]) + DIST_EXTRA[d];
	return {
		lit,
		len,
		dist
	};
}
/** The cheapest parse under these costs (a shortest path over positions). */
function optimalParse(data, m, costs) {
	const n = data.length;
	const cost = new Float64Array(n + 1).fill(Infinity);
	const stepLen = new Int32Array(n + 1);
	const stepDist = new Int32Array(n + 1);
	cost[0] = 0;
	for (let i = 0; i < n; i++) {
		const here = cost[i];
		const lit = here + costs.lit[data[i]];
		if (lit < cost[i + 1]) {
			cost[i + 1] = lit;
			stepLen[i + 1] = 1;
			stepDist[i + 1] = 0;
		}
		let from = MIN_MATCH;
		for (let k = m.start[i]; k < m.start[i + 1]; k++) {
			const to = m.len[k];
			const d = m.dist[k];
			const dc = here + costs.dist[distIndex(d)];
			for (let l = from; l <= to; l++) {
				const c = dc + costs.len[l];
				if (c < cost[i + l]) {
					cost[i + l] = c;
					stepLen[i + l] = l;
					stepDist[i + l] = d;
				}
			}
			from = to + 1;
		}
	}
	const len = [];
	const dist = [];
	for (let at = n; at > 0; at -= stepLen[at]) {
		len.push(stepLen[at]);
		dist.push(stepDist[at]);
	}
	len.reverse();
	dist.reverse();
	return {
		len,
		dist
	};
}
/** Symbol counts of a parse (end of block included). */
function symbolCounts(data, p) {
	const lit = /* @__PURE__ */ new Uint32Array(286);
	const dist = /* @__PURE__ */ new Uint32Array(30);
	let at = 0;
	for (let i = 0; i < p.len.length; i++) {
		const l = p.len[i];
		if (l === 1) lit[data[at]]++;
		else {
			lit[257 + LEN_INDEX[l]]++;
			dist[distIndex(p.dist[i])]++;
		}
		at += l;
	}
	lit[256]++;
	return {
		lit,
		dist
	};
}
/** Huffman code lengths for these counts, none longer than `limit`, at least two codes (so the code is complete). */
function huffmanLengths(freqs, limit) {
	const out = new Uint8Array(freqs.length);
	const used = [];
	for (let s = 0; s < freqs.length; s++) if (freqs[s] > 0) used.push(s);
	for (let s = 0; used.length < 2; s++) if (!used.includes(s)) used.push(s);
	used.sort((a, b) => freqs[a] - freqs[b] || a - b);
	const leaves = used.map((s) => ({
		w: freqs[s],
		leaves: [s]
	}));
	let row = leaves;
	for (let level = 1; level < limit; level++) {
		const packages = [];
		for (let i = 0; i + 1 < row.length; i += 2) packages.push({
			w: row[i].w + row[i + 1].w,
			leaves: row[i].leaves.concat(row[i + 1].leaves)
		});
		const merged = [];
		let a = 0;
		let b = 0;
		while (a < leaves.length || b < packages.length) if (b >= packages.length || a < leaves.length && leaves[a].w <= packages[b].w) merged.push(leaves[a++]);
		else merged.push(packages[b++]);
		row = merged;
	}
	for (let i = 0; i < 2 * used.length - 2; i++) for (const s of row[i].leaves) out[s]++;
	return out;
}
/** Canonical codes for these lengths (RFC 1951 3.2.2). */
function canonicalCodes(lengths) {
	const blCount = /* @__PURE__ */ new Uint16Array(16);
	for (let i = 0; i < lengths.length; i++) if (lengths[i]) blCount[lengths[i]]++;
	const next = /* @__PURE__ */ new Uint16Array(16);
	let code = 0;
	for (let bits = 1; bits < 16; bits++) {
		code = code + blCount[bits - 1] << 1;
		next[bits] = code;
	}
	const out = new Uint16Array(lengths.length);
	for (let i = 0; i < lengths.length; i++) if (lengths[i]) out[i] = next[lengths[i]]++;
	return out;
}
/** The literal and distance code lengths in the code-length alphabet: [symbol, extra bits] pairs. */
function runLengths(lens) {
	const out = [];
	for (let i = 0; i < lens.length;) {
		const v = lens[i];
		let run = 1;
		while (i + run < lens.length && lens[i + run] === v) run++;
		i += run;
		if (v === 0) {
			while (run >= 11) {
				const r = Math.min(run, 138);
				out.push([18, r - 11]);
				run -= r;
			}
			if (run >= 3) {
				out.push([17, run - 3]);
				run = 0;
			}
		} else {
			out.push([v, 0]);
			run--;
			while (run >= 3) {
				const r = Math.min(run, 6);
				out.push([16, r - 3]);
				run -= r;
			}
		}
		for (; run > 0; run--) out.push([v, 0]);
	}
	return out;
}
/** Extra bits of code-length symbols 16, 17, 18. */
var CL_EXTRA = [
	2,
	3,
	7
];
function planDynamic(data, p) {
	const f = symbolCounts(data, p);
	const lit = huffmanLengths(f.lit, 15);
	const dist = huffmanLengths(f.dist, 15);
	let hlit = 286;
	while (hlit > 257 && lit[hlit - 1] === 0) hlit--;
	let hdist = 30;
	while (hdist > 1 && dist[hdist - 1] === 0) hdist--;
	const all = new Uint8Array(hlit + hdist);
	all.set(lit.subarray(0, hlit));
	all.set(dist.subarray(0, hdist), hlit);
	const rle = runLengths(all);
	const clFreq = /* @__PURE__ */ new Uint32Array(19);
	for (const [s] of rle) clFreq[s]++;
	const cl = huffmanLengths(clFreq, 7);
	let hclen = 19;
	while (hclen > 4 && cl[CL_ORDER[hclen - 1]] === 0) hclen--;
	let bits = 17 + 3 * hclen;
	for (const [s] of rle) bits += cl[s] + (s >= 16 ? CL_EXTRA[s - 16] : 0);
	for (let s = 0; s < 286; s++) bits += f.lit[s] * (lit[s] + (s >= 257 ? LEN_EXTRA[s - 257] : 0));
	for (let d = 0; d < 30; d++) bits += f.dist[d] * (dist[d] + DIST_EXTRA[d]);
	return {
		lit,
		dist,
		hlit,
		hdist,
		hclen,
		rle,
		cl,
		bits
	};
}
var FIXED_LENS = null;
function fixedLengths() {
	if (!FIXED_LENS) {
		const l = /* @__PURE__ */ new Uint8Array(288);
		l.fill(8, 0, 144);
		l.fill(9, 144, 256);
		l.fill(7, 256, 280);
		l.fill(8, 280, 288);
		FIXED_LENS = [l, (/* @__PURE__ */ new Uint8Array(30)).fill(5)];
	}
	return FIXED_LENS;
}
function fixedBits(data, p) {
	const [lit, dist] = fixedLengths();
	const f = symbolCounts(data, p);
	let bits = 3;
	for (let s = 0; s < 286; s++) bits += f.lit[s] * (lit[s] + (s >= 257 ? LEN_EXTRA[s - 257] : 0));
	for (let d = 0; d < 30; d++) bits += f.dist[d] * (dist[d] + DIST_EXTRA[d]);
	return bits;
}
function writeSymbols(w, data, p, litLens, distLens) {
	const litCodes = canonicalCodes(litLens);
	const distCodes = canonicalCodes(distLens);
	let at = 0;
	for (let i = 0; i < p.len.length; i++) {
		const l = p.len[i];
		if (l === 1) w.code(litCodes[data[at]], litLens[data[at]]);
		else {
			const li = LEN_INDEX[l];
			w.code(litCodes[257 + li], litLens[257 + li]);
			w.bits(l - LEN_BASE[li], LEN_EXTRA[li]);
			const d = p.dist[i];
			const di = distIndex(d);
			w.code(distCodes[di], distLens[di]);
			w.bits(d - DIST_BASE[di], DIST_EXTRA[di]);
		}
		at += l;
	}
	w.code(litCodes[256], litLens[256]);
}
/** Rounds of re-costing; gains stop after a handful. */
var ROUNDS = 8;
/**
* Compresses bytes into one raw deflate block: dynamic Huffman, fixed Huffman
* or stored, whichever is smallest. Deterministic: the same bytes always make
* the same stream.
*/
function deflateRaw(data) {
	const m = findMatches(data);
	const [fixLit, fixDist] = fixedLengths();
	const fixedParse = optimalParse(data, m, costsFrom(fixLit, fixDist, 9));
	let best = fixedParse;
	let plan = planDynamic(data, best);
	let last = plan;
	for (let round = 0; round < ROUNDS; round++) {
		const missing = Math.log2(Math.max(2, data.length)) + 1;
		const next = optimalParse(data, m, costsFrom(last.lit, last.dist, missing));
		const nextPlan = planDynamic(data, next);
		if (nextPlan.bits >= last.bits && nextPlan.bits >= plan.bits) break;
		last = nextPlan;
		if (nextPlan.bits < plan.bits) {
			best = next;
			plan = nextPlan;
		}
	}
	const fixed = fixedBits(data, fixedParse);
	const stored = 42 + 8 * data.length;
	const w = new BitWriter();
	w.bits(1, 1);
	if (data.length <= 65535 && stored < plan.bits && stored < fixed) {
		w.bits(0, 2);
		w.align();
		w.bits(data.length, 16);
		w.bits(data.length ^ 65535, 16);
		for (let i = 0; i < data.length; i++) w.bits(data[i], 8);
		return w.finish();
	}
	if (fixed <= plan.bits) {
		w.bits(1, 2);
		writeSymbols(w, data, fixedParse, fixLit, fixDist);
		return w.finish();
	}
	w.bits(2, 2);
	w.bits(plan.hlit - 257, 5);
	w.bits(plan.hdist - 1, 5);
	w.bits(plan.hclen - 4, 4);
	for (let i = 0; i < plan.hclen; i++) w.bits(plan.cl[CL_ORDER[i]], 3);
	const clCodes = canonicalCodes(plan.cl);
	for (const [s, extra] of plan.rle) {
		w.code(clCodes[s], plan.cl[s]);
		if (s >= 16) w.bits(extra, CL_EXTRA[s - 16]);
	}
	writeSymbols(w, data, best, plan.lit, plan.dist);
	return w.finish();
}
function buildHuffman(lengths) {
	const counts = /* @__PURE__ */ new Uint16Array(16);
	for (let i = 0; i < lengths.length; i++) counts[lengths[i]]++;
	counts[0] = 0;
	let left = 1;
	for (let len = 1; len < 16; len++) {
		left = (left << 1) - counts[len];
		if (left < 0) throw new Error("deflate: over-subscribed code");
	}
	const offs = /* @__PURE__ */ new Uint16Array(16);
	for (let len = 1; len < 15; len++) offs[len + 1] = offs[len] + counts[len];
	const symbols = new Uint16Array(lengths.length);
	for (let s = 0; s < lengths.length; s++) if (lengths[s]) symbols[offs[lengths[s]]++] = s;
	return {
		counts,
		symbols
	};
}
var FIXED_LIT = null;
var FIXED_DIST = null;
function fixedTables() {
	if (!FIXED_LIT) {
		const l = /* @__PURE__ */ new Uint8Array(288);
		l.fill(8, 0, 144);
		l.fill(9, 144, 256);
		l.fill(7, 256, 280);
		l.fill(8, 280, 288);
		FIXED_LIT = buildHuffman(l);
		FIXED_DIST = buildHuffman((/* @__PURE__ */ new Uint8Array(30)).fill(5));
	}
	return [FIXED_LIT, FIXED_DIST];
}
/**
* Decompresses a raw deflate stream. Throws on anything malformed; output is
* capped at `maxOut` bytes. With `exact`, bytes left over after the final
* block are an error too.
*/
function inflateRaw(src, maxOut = 1 << 22, exact = false) {
	let pos = 0;
	let bitBuf = 0;
	let bitCnt = 0;
	let out = new Uint8Array(Math.max(1024, src.length * 4));
	let outLen = 0;
	const need = (n) => {
		while (bitCnt < n) {
			if (pos >= src.length) throw new Error("deflate: unexpected end of data");
			bitBuf |= src[pos++] << bitCnt;
			bitCnt += 8;
		}
		const v = bitBuf & (1 << n) - 1;
		bitBuf >>>= n;
		bitCnt -= n;
		return v;
	};
	const push = (b) => {
		if (outLen >= out.length) {
			if (out.length >= maxOut) throw new Error("deflate: output too large");
			const bigger = new Uint8Array(Math.min(maxOut, out.length * 2));
			bigger.set(out);
			out = bigger;
		}
		out[outLen++] = b;
	};
	const decode = (h) => {
		let code = 0;
		let first = 0;
		let index = 0;
		for (let len = 1; len < 16; len++) {
			code |= need(1);
			const count = h.counts[len];
			if (code - count < first) return h.symbols[index + (code - first)];
			index += count;
			first += count;
			first <<= 1;
			code <<= 1;
		}
		throw new Error("deflate: bad code");
	};
	let final;
	do {
		final = need(1);
		const type = need(2);
		if (type === 0) {
			bitBuf = 0;
			bitCnt = 0;
			if (pos + 4 > src.length) throw new Error("deflate: unexpected end of data");
			const len = src[pos] | src[pos + 1] << 8;
			const nlen = src[pos + 2] | src[pos + 3] << 8;
			pos += 4;
			if ((len ^ 65535) !== nlen) throw new Error("deflate: bad stored block");
			if (pos + len > src.length) throw new Error("deflate: unexpected end of data");
			for (let i = 0; i < len; i++) push(src[pos++]);
			continue;
		}
		let lit;
		let dist;
		if (type === 1) [lit, dist] = fixedTables();
		else if (type === 2) {
			const hlit = need(5) + 257;
			const hdist = need(5) + 1;
			const hclen = need(4) + 4;
			const clLens = /* @__PURE__ */ new Uint8Array(19);
			for (let i = 0; i < hclen; i++) clLens[CL_ORDER[i]] = need(3);
			const cl = buildHuffman(clLens);
			const lens = new Uint8Array(hlit + hdist);
			for (let i = 0; i < hlit + hdist;) {
				const sym = decode(cl);
				if (sym < 16) lens[i++] = sym;
				else {
					let rep;
					let val = 0;
					if (sym === 16) {
						if (i === 0) throw new Error("deflate: repeat with no previous length");
						val = lens[i - 1];
						rep = 3 + need(2);
					} else if (sym === 17) rep = 3 + need(3);
					else rep = 11 + need(7);
					if (i + rep > hlit + hdist) throw new Error("deflate: too many lengths");
					while (rep--) lens[i++] = val;
				}
			}
			lit = buildHuffman(lens.subarray(0, hlit));
			dist = buildHuffman(lens.subarray(hlit));
		} else throw new Error("deflate: bad block type");
		for (;;) {
			const sym = decode(lit);
			if (sym < 256) push(sym);
			else if (sym === 256) break;
			else {
				const li = sym - 257;
				if (li >= 29) throw new Error("deflate: bad length");
				const len = LEN_BASE[li] + need(LEN_EXTRA[li]);
				const di = decode(dist);
				if (di >= 30) throw new Error("deflate: bad distance");
				const d = DIST_BASE[di] + need(DIST_EXTRA[di]);
				if (d > outLen) throw new Error("deflate: distance too far back");
				for (let k = 0; k < len; k++) push(out[outLen - d]);
			}
		}
	} while (!final);
	if (exact && pos !== src.length) throw new Error("deflate: trailing data");
	return out.slice(0, outLen);
}
var B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
var B64_INDEX = (/* @__PURE__ */ new Int16Array(128)).fill(-1);
for (let i = 0; i < 64; i++) B64_INDEX[B64.charCodeAt(i)] = i;
function toBase64Url(bytes) {
	let s = "";
	for (let i = 0; i < bytes.length; i += 3) {
		const n = bytes[i] << 16 | (bytes[i + 1] ?? 0) << 8 | (bytes[i + 2] ?? 0);
		s += B64[n >> 18 & 63] + B64[n >> 12 & 63];
		if (i + 1 < bytes.length) s += B64[n >> 6 & 63];
		if (i + 2 < bytes.length) s += B64[n & 63];
	}
	return s;
}
/** Null if the string is not base64url (padding and whitespace are tolerated). */
function fromBase64Url(s) {
	const clean = s.replace(/[\s=]+/g, "");
	if (clean.length % 4 === 1) return null;
	const out = new Uint8Array(Math.floor(clean.length * 3 / 4));
	let o = 0;
	let acc = 0;
	let bits = 0;
	for (let i = 0; i < clean.length; i++) {
		const c = clean.charCodeAt(i);
		let v = c < 128 ? B64_INDEX[c] : -1;
		if (v < 0 && (c === 43 || c === 47)) v = c === 43 ? 62 : 63;
		if (v < 0) return null;
		acc = acc << 6 | v;
		bits += 6;
		if (bits >= 8) {
			bits -= 8;
			out[o++] = acc >> bits & 255;
		}
	}
	return out.subarray(0, o);
}
//#endregion
//#region vendor/littlecity/src/world/save.ts
/** The first format, still written for towns with no styled block. */
var VERSION_1 = 1;
/** Version 1 plus a house style on blocks that have one. */
var VERSION_2 = 2;
/** Version 2 plus the island generator (a byte after the seed). */
var VERSION_3 = 3;
/** Version 3 plus optional sections after the edges (the reshaped land). */
var VERSION_4 = 4;
/** Everything range-coded under learned contexts (codec5.ts). */
var VERSION_5 = 5;
/** Version 5 with the Cannon, the Flag and the Monument (codec5.ts PLACED_MORE); written only for a town with one. */
var VERSION_6 = 6;
/** Section flags (versions 4 and 5) and the kind codes are codec5.ts's: one list for every version. */
var KNOWN_SECTIONS = 3;
var NOT_A_TOWN = phrase("This is not a Little City town.");
var DAMAGED = phrase("This town link is damaged or incomplete.");
var OTHER_VERSION = phrase("This town was made by a different version of Little City.");
var Writer = class {
	bytes = [];
	byte(b) {
		this.bytes.push(b & 255);
	}
	u32(v) {
		for (let i = 0; i < 4; i++) this.byte(v >>> 8 * i);
	}
	varint(v) {
		let n = Math.max(0, Math.floor(v));
		while (n >= 128) {
			this.byte(n & 127 | 128);
			n = Math.floor(n / 128);
		}
		this.byte(n);
	}
};
var Reader = class {
	b;
	pos = 0;
	constructor(b) {
		this.b = b;
	}
	get done() {
		return this.pos >= this.b.length;
	}
	byte() {
		if (this.pos >= this.b.length) throw new RangeError("truncated");
		return this.b[this.pos++];
	}
	u32() {
		let v = 0;
		for (let i = 0; i < 4; i++) v |= this.byte() << 8 * i;
		return v >>> 0;
	}
	varint() {
		let v = 0;
		let mul = 1;
		for (let i = 0; i < 5; i++) {
			const b = this.byte();
			v += (b & 127) * mul;
			if (!(b & 128)) return v;
			mul *= 128;
		}
		throw new RangeError("varint too long");
	}
};
function zigzag(n) {
	return n >= 0 ? n * 2 : -n * 2 - 1;
}
function unzigzag(n) {
	return n & 1 ? -(n + 1) / 2 : n / 2;
}
function checksum(bytes) {
	let h = 2166136261;
	for (let i = 0; i < bytes.length; i++) h = Math.imul(h ^ bytes[i], 16777619);
	return h >>> 0;
}
function sortedKeys(m) {
	return [...m.keys()].sort((a, b) => a - b);
}
/**
* A URL-safe string holding the whole town: version 5, or the deflated
* format (version 1 to 4) when that comes out shorter (a town of exact
* machine-made repeats can); a tie goes to version 5.
*/
function encodeTown(w) {
	const ranged = encodeRanged(w);
	if (isTall(w) || hasMorePieces(w)) return ranged;
	const deflated = encodeDeflated(w);
	return deflated.length < ranged.length ? deflated : ranged;
}
/**
* Version 5: "LC" 5 | checksum (u32 LE, of everything after it) | seed (i32 LE) | range-coded body.
* A town with a Cannon, Flag or Monument is written the same way as version 6.
*/
function encodeRanged(w, moreFlags = 0) {
	const six = hasMorePieces(w);
	const body = encodeBody(w, moreFlags, six);
	const all = new Uint8Array(11 + body.length);
	all.set([
		76,
		67,
		six ? VERSION_6 : VERSION_5
	]);
	const seed = w.seed | 0;
	for (let i = 0; i < 4; i++) all[7 + i] = seed >>> 8 * i & 255;
	all.set(body, 11);
	const sum = checksum(all.subarray(7));
	for (let i = 0; i < 4; i++) all[3 + i] = sum >>> 8 * i & 255;
	return toBase64Url(all);
}
/** Has the town a block, floor or edge piece above level 31 (codec5.ts, LOW)? */
function isTall(w) {
	for (const c of w.blocks.keys()) if (keyY(c) >= 32) return true;
	for (const c of w.floors.keys()) if (keyY(c) >= 32) return true;
	for (const e of w.edges.keys()) if (keyY(e >> 1) >= 32) return true;
	return false;
}
/**
* The deflated format: version 1, 2, 3 or 4, the lowest that holds the town. These versions were
* made for the 32-storey world and are read only up to level 31: a taller town is not written this way
* (encodeTown writes version 5), and what this makes of one does not open. Nor have they a kind for the
* Cannon, the Flag or the Monument (encodeTown writes version 6): such a town is refused here.
*/
function encodeDeflated(w) {
	if (hasMorePieces(w)) throw new Error("a town with a Cannon, Flag or Monument is written as version 6 only");
	const version = deflatedVersion(w);
	const p = new Writer();
	p.u32(w.seed | 0);
	if (version >= VERSION_3) p.byte(w.terrainGen ?? 1);
	p.varint(w.nextSeq);
	const blocks = [...w.blocks].sort((a, b) => a[1].seq - b[1].seq);
	p.varint(blocks.length);
	let px = 0, py = 0, pz = 0, pseq = 0;
	for (const [cell, b] of blocks) {
		p.varint(b.seq - pseq - 1);
		pseq = b.seq;
		p.varint(zigzag(keyX(cell) - px));
		p.varint(zigzag(keyY(cell) - py));
		p.varint(zigzag(keyZ(cell) - pz));
		px = keyX(cell);
		py = keyY(cell);
		pz = keyZ(cell);
		const styled = version !== VERSION_1 && !!b.style;
		p.byte(PLACED.indexOf(b.kind) | b.color << 4 | (styled ? 128 : 0));
		if (b.kind === "stairs") p.byte(b.rot);
		if (styled) p.byte(b.style);
	}
	let prev = -1;
	const floors = sortedKeys(w.floors);
	p.varint(floors.length);
	for (const cell of floors) {
		p.varint(cell - prev);
		prev = cell;
		p.byte(FLOOR_KINDS.indexOf(w.floors.get(cell)));
	}
	prev = -1;
	const edges = sortedKeys(w.edges);
	p.varint(edges.length);
	for (const e of edges) {
		p.varint(e - prev);
		prev = e;
		p.byte(EDGE_KINDS.indexOf(w.edges.get(e)));
	}
	if (version === VERSION_4) writeSections(p, w, blocks.map(([, b]) => b));
	const payload = Uint8Array.from(p.bytes);
	const head = new Writer();
	head.byte(76);
	head.byte(67);
	head.byte(version);
	head.u32(checksum(payload));
	const packed = deflateRaw(payload);
	const all = new Uint8Array(head.bytes.length + packed.length);
	all.set(head.bytes);
	all.set(packed, head.bytes.length);
	return toBase64Url(all);
}
/** Version 4's optional sections: the flags, then each present section with its length. */
function writeSections(p, w, order) {
	let flags = 0;
	const sections = [];
	if (w.terrainEdits && w.terrainEdits.size > 0) {
		flags |= 1;
		const s = new Writer();
		const cols = sortedKeys(w.terrainEdits);
		s.varint(cols.length);
		let prev = -1;
		for (const c of cols) {
			s.varint(c - prev);
			prev = c;
			s.byte(w.terrainEdits.get(c));
		}
		sections.push(s.bytes);
	}
	const ruined = [];
	order.forEach((b, i) => {
		const r = savedRuin(b.ruin);
		if (r) ruined.push([i, r]);
	});
	if (ruined.length > 0) {
		flags |= 2;
		const s = new Writer();
		s.varint(ruined.length);
		let prev = -1;
		for (const [i, r] of ruined) {
			s.varint(i - prev);
			prev = i;
			s.varint(r);
		}
		sections.push(s.bytes);
	}
	p.varint(flags);
	for (const bytes of sections) {
		p.varint(bytes.length);
		for (const b of bytes) p.byte(b);
	}
}
/** Reads version 4's sections into the world's optional fields; a reason string if they are damaged. */
function readSections(r, out, order, blocks) {
	const flags = r.varint();
	if (flags & ~KNOWN_SECTIONS) return OTHER_VERSION;
	if (flags & 1) {
		const length = r.varint();
		const end = r.pos + length;
		const edits = /* @__PURE__ */ new Map();
		const n = r.varint();
		if (n < 1 || n > 2304) return DAMAGED;
		let prev = -1;
		for (let i = 0; i < n; i++) {
			const c = prev + r.varint();
			if (c === prev || c >= 2304 || !landEditable(c % 48, c / 48 | 0)) return DAMAGED;
			prev = c;
			const h = r.byte();
			if (h > 10) return DAMAGED;
			edits.set(c, h);
		}
		if (r.pos !== end) return DAMAGED;
		out.terrainEdits = edits;
	}
	if (flags & 2) {
		const length = r.varint();
		const end = r.pos + length;
		const n = r.varint();
		if (n < 1 || n > order.length) return DAMAGED;
		let prev = -1;
		for (let i = 0; i < n; i++) {
			const at = prev + r.varint();
			const cell = order[at];
			if (at === prev || cell === void 0) return DAMAGED;
			prev = at;
			const ruin = r.varint();
			if (!isRuin(ruin) || savedRuin(ruin) !== ruin) return DAMAGED;
			blocks.set(cell, {
				...blocks.get(cell),
				ruin
			});
		}
		if (r.pos !== end) return DAMAGED;
	}
	return null;
}
/** The deflated format's version for a town: 4 with reshaped land or a damaged block, 3 on generator 2's island, else 2 if any block has a house style, else 1. */
function deflatedVersion(w) {
	if (w.terrainEdits && w.terrainEdits.size > 0) return VERSION_4;
	for (const b of w.blocks.values()) if (savedRuin(b.ruin)) return VERSION_4;
	if (w.terrainGen === 2) return VERSION_3;
	for (const b of w.blocks.values()) if (b.style) return VERSION_2;
	return VERSION_1;
}
/** A cell of the 32-storey world versions 1 to 4 were made for. */
function cellOk(cell) {
	return cell >= 0 && cell < 131072 && inBounds(keyX(cell), keyY(cell), keyZ(cell));
}
/** Never throws: a bad code comes back as { ok: false, reason }. */
function decodeTown(code) {
	try {
		return decode(code);
	} catch {
		return {
			ok: false,
			reason: DAMAGED
		};
	}
}
function decode(code) {
	if (typeof code !== "string" || code.trim() === "") return {
		ok: false,
		reason: phrase("There is no town in this link.")
	};
	const bytes = fromBase64Url(code.trim());
	if (!bytes || bytes.length < 2 || bytes[0] !== 76 || bytes[1] !== 67) return {
		ok: false,
		reason: NOT_A_TOWN
	};
	if (bytes.length < 3) return {
		ok: false,
		reason: DAMAGED
	};
	const version = bytes[2];
	if (version === VERSION_5 || version === VERSION_6) return decode5(bytes, version === VERSION_6);
	if (version !== VERSION_1 && version !== VERSION_2 && version !== VERSION_3 && version !== VERSION_4) return {
		ok: false,
		reason: OTHER_VERSION
	};
	if (bytes.length < 8) return {
		ok: false,
		reason: DAMAGED
	};
	const sum = new Reader(bytes.subarray(3, 7)).u32();
	let payload;
	try {
		payload = inflateRaw(bytes.subarray(7), 1 << 20, true);
	} catch {
		return {
			ok: false,
			reason: DAMAGED
		};
	}
	if (checksum(payload) !== sum) return {
		ok: false,
		reason: DAMAGED
	};
	const r = new Reader(payload);
	const seed = r.u32() | 0;
	let terrainGen = 1;
	if (version === VERSION_3 || version === VERSION_4) {
		const g = r.byte();
		if (g !== 1 && g !== 2) return {
			ok: false,
			reason: OTHER_VERSION
		};
		terrainGen = g;
	}
	const nextSeq = r.varint();
	if (nextSeq < 1) return {
		ok: false,
		reason: DAMAGED
	};
	const blocks = /* @__PURE__ */ new Map();
	const nBlocks = r.varint();
	if (nBlocks > 73728) return {
		ok: false,
		reason: DAMAGED
	};
	let px = 0, py = 0, pz = 0, pseq = 0;
	/** Cells in the order they were read (the ruins section points into it). */
	const order = [];
	for (let i = 0; i < nBlocks; i++) {
		const seq = pseq + 1 + r.varint();
		pseq = seq;
		px += unzigzag(r.varint());
		py += unzigzag(r.varint());
		pz += unzigzag(r.varint());
		if (!inBounds(px, py, pz) || py >= 32) return {
			ok: false,
			reason: DAMAGED
		};
		const cell = key(px, py, pz);
		if (blocks.has(cell) || seq >= nextSeq) return {
			ok: false,
			reason: DAMAGED
		};
		order.push(cell);
		const kc = r.byte();
		const kind = PLACED[kc & 15];
		const styled = version !== VERSION_1 && (kc & 128) !== 0;
		const color = styled ? kc >> 4 & 7 : kc >> 4;
		if (kind === void 0 || color >= 8) return {
			ok: false,
			reason: DAMAGED
		};
		let rot = 0;
		if (kind === "stairs") {
			const rr = r.byte();
			if (rr > 3) return {
				ok: false,
				reason: DAMAGED
			};
			rot = rr;
		}
		if (styled) {
			const style = r.byte();
			if (style === 0 || !isHouseStyle(style)) return {
				ok: false,
				reason: DAMAGED
			};
			blocks.set(cell, {
				kind,
				color,
				rot,
				seq,
				style
			});
		} else blocks.set(cell, {
			kind,
			color,
			rot,
			seq
		});
	}
	const floors = /* @__PURE__ */ new Map();
	let prev = -1;
	const nFloors = r.varint();
	if (nFloors > 73728) return {
		ok: false,
		reason: DAMAGED
	};
	for (let i = 0; i < nFloors; i++) {
		const cell = prev + r.varint();
		if (cell === prev || !cellOk(cell)) return {
			ok: false,
			reason: DAMAGED
		};
		prev = cell;
		const kind = FLOOR_KINDS[r.byte()];
		if (!kind) return {
			ok: false,
			reason: DAMAGED
		};
		floors.set(cell, kind);
	}
	const edges = /* @__PURE__ */ new Map();
	prev = -1;
	const nEdges = r.varint();
	if (nEdges > 147456) return {
		ok: false,
		reason: DAMAGED
	};
	for (let i = 0; i < nEdges; i++) {
		const e = prev + r.varint();
		if (e === prev) return {
			ok: false,
			reason: DAMAGED
		};
		prev = e;
		const [a, b] = edgeCells(e);
		if (!cellOk(a) || b === -1) return {
			ok: false,
			reason: DAMAGED
		};
		const kind = EDGE_KINDS[r.byte()];
		if (!kind) return {
			ok: false,
			reason: DAMAGED
		};
		edges.set(e, kind);
	}
	const extra = {};
	if (version === VERSION_4) {
		const bad = readSections(r, extra, order, blocks);
		if (bad) return {
			ok: false,
			reason: bad
		};
	}
	if (!r.done) return {
		ok: false,
		reason: DAMAGED
	};
	let world = {
		version: 1,
		seed,
		nextSeq,
		blocks,
		floors,
		edges
	};
	if (terrainGen === 2) world = {
		...world,
		terrainGen
	};
	if (extra.terrainEdits) world = {
		...world,
		terrainEdits: extra.terrainEdits
	};
	return {
		ok: true,
		world
	};
}
/** Version 5: "LC" 5 | checksum (u32 LE, of everything after it) | seed (i32 LE) | range-coded body. */
/** Version 5, or with `six` version 6 (the same but for the Empire pieces after the kind field's escape). */
function decode5(bytes, six = false) {
	if (bytes.length < 11) return {
		ok: false,
		reason: DAMAGED
	};
	const head = new Reader(bytes.subarray(3, 11));
	const sum = head.u32();
	const seed = head.u32() | 0;
	if (checksum(bytes.subarray(7)) !== sum) return {
		ok: false,
		reason: DAMAGED
	};
	try {
		return {
			ok: true,
			world: decodeBody(bytes.subarray(11), seed, six)
		};
	} catch (e) {
		return {
			ok: false,
			reason: e instanceof Bad && e.otherVersion ? OTHER_VERSION : DAMAGED
		};
	}
}
//#endregion
//#region shared/tinytown/bricks.ts
function bricksUsed(world) {
	let n = world.floors.size + world.edges.size;
	for (const b of world.blocks.values()) if (b.kind !== "tree") n++;
	return n;
}
var NO_BRICKS = "You need more bricks! Tap Get bricks.";
/**
* The edit guard: an edit that would use more bricks than were earned is refused, unless it uses no more than the town did
* before (erasing, painting and mischief are always fine).
*/
function budgetGuard(earned) {
	return (next, now) => {
		const after = bricksUsed(next);
		if (after <= earned() || after <= bricksUsed(now)) return { ok: true };
		return {
			ok: false,
			reason: NO_BRICKS
		};
	};
}
//#endregion
//#region shared/tinytown/maps.ts
var MAPS = [
	{
		id: 1,
		name: "Home Island",
		kind: null,
		goal: 0,
		blurb: "Your very first island."
	},
	{
		id: 2,
		name: "Rolling Hills",
		kind: "hills",
		goal: 30,
		blurb: "Green hills to build up and down."
	},
	{
		id: 3,
		name: "River Valley",
		kind: "valley",
		goal: 50,
		blurb: "A river runs right across. Bridges!"
	},
	{
		id: 4,
		name: "Island Chain",
		kind: "islands",
		goal: 80,
		blurb: "Lots of little islands in a lagoon."
	},
	{
		id: 5,
		name: "Big Mountain",
		kind: "mountain",
		goal: 120,
		blurb: "A tall, rocky peak to climb."
	}
];
var MAP_COUNT = MAPS.length;
var mapInfo = (id) => MAPS[Math.max(1, Math.min(MAP_COUNT, Math.floor(id))) - 1];
/** "Build 30 pieces on Home Island" for a locked map. */
var goalText = (id) => {
	const m = mapInfo(id);
	return m.goal ? `Build ${m.goal} pieces on ${mapInfo(id - 1).name} to open it.` : "";
};
//#endregion
//#region shared/tinytown/progress.ts
/** The next-step line's words (fixed, so Bella has a clip for each). */
var NEXT_STEPS = {
	first: "Tap a house on the bottom bar, then tap the island to build.",
	firstCart: "Tap Get bricks to fill your brick cart with maths.",
	low: "You are nearly out of bricks. Tap Get bricks!",
	build: "Keep building! Try putting houses next to each other.",
	noCarts: "No brick carts left today. Build with the bricks you have!"
};
/** One sentence, one action: what to do next. `used` is bricks in the town now, `cartsLeft` null when unlimited. */
function nextStep(p, used, cartsLeft) {
	const left = p.bricksEarned - used;
	if (used === 0) return NEXT_STEPS.first;
	if (left <= 5) return cartsLeft === 0 ? NEXT_STEPS.noCarts : p.carts === 0 ? NEXT_STEPS.firstCart : NEXT_STEPS.low;
	if (p.carts === 0 && used >= 15) return NEXT_STEPS.firstCart;
	return NEXT_STEPS.build;
}
//#endregion
//#region src/games/tinytown/backend.ts
/**
* What Tiny Town's screens ask of the server: the calls of the `tinytown` function, exactly as shared/tinytown/server.ts reads
* them (`body.type`). The school's server is `liveTinyTown`; the preview runs the very same rules in the browser through
* `fromServer` with memory services. Nothing that counts is decided here: the server marks every answer and counts every brick.
*/
/** A refusal or failure, with words a child can be shown, and the server's code ('busy', 'turns', 'bricks' ...). */
var TinyTownError = class extends Error {
	code;
	constructor(message, code) {
		super(message);
		this.code = code;
	}
};
function fromServer(send) {
	async function ask(body) {
		const r = await send(body);
		if (r.status === 200) return r.body;
		throw new TinyTownError(typeof r.body.error === "string" ? r.body.error : "Something went wrong. Please try again soon.", typeof r.body.code === "string" ? r.body.code : void 0);
	}
	return {
		load: async (map) => await ask({
			type: "load",
			...map ? { map } : {}
		}),
		cart: async () => await ask({ type: "cart" }),
		answer: async (seed, slot, value, ms) => await ask({
			type: "answer",
			seed,
			slot,
			value,
			ms
		}),
		finish: async (seed) => await ask({
			type: "finish",
			seed
		}),
		save: async (code, map) => await ask({
			type: "save",
			code,
			map
		}),
		guideDone: async () => (await ask({ type: "guide" })).progress
	};
}
/** The real school server. */
var liveTinyTown = fromServer((body) => askGameFunction("tinytown", body, "Tiny Town couldn’t be reached. Check the internet and try again.", 2e4));
//#endregion
//#region src/games/tinytown/words.ts
/**
* Every fixed line Tiny Town shows and Bella reads (voiceLines.ts builds the clip list from these). Pip is the guide: a
* pūkeko builder in a yellow hard hat. Numbers that change are never in a spoken line.
*/
var VOICE_FOLDER = "tinytown";
var PIP = {
	welcome: "Kia ora! I’m Pip. Welcome to Tiny Town!",
	bricks: "Every piece you build uses one brick. Trees and land shaping are free.",
	start: "You have some bricks to start. Let’s build a house!",
	cart: "Answer the questions to fill your brick cart.",
	cartGood: "Great work! Your new bricks are ready.",
	cartPerfect: "All five right! You earned bonus bricks!",
	cartSome: "Nice try! Every right answer gives bricks.",
	noBricks: NO_BRICKS,
	noCarts: "That’s all your brick carts for today. Come back tomorrow for more!",
	special: "Try putting pieces together to make special buildings.",
	maps: "Each map is its own island. Your bricks work on every map.",
	newMap: "A brand new island! Every piece you build here uses your bricks too.",
	startedOver: "A fresh start! All the bricks from this map are back."
};
/** What Pip says when a save opens a map ("You opened Rolling Hills! Tap Maps to go there."). */
var mapOpenLine = (id) => `You opened ${MAPS[id - 1]?.name ?? "a new map"}! Tap Maps to go there.`;
var MAP_LINES = MAPS.slice(1).map((m) => mapOpenLine(m.id));
function howToPlay() {
	return [
		{
			title: "Build",
			text: "Pick a piece on the bottom bar, then tap the island to put it down. Houses next to each other grow into a town."
		},
		{
			title: "Bricks",
			text: `Every piece you build uses one brick. Trees and shaping the land are free. Erasing a piece gives its brick back. You start with 40 bricks.`
		},
		{
			title: "Brick carts",
			text: `Tap Get bricks for a brick cart of 5 questions. Each right answer gives 5 bricks, and all 5 right gives 5 more. You get 8 brick carts a day.`
		},
		{
			title: "Special buildings",
			text: "Some pieces turn into special buildings when you put them together, like a lighthouse by the sea. Open the Almanac in the menu to see them all."
		},
		{
			title: "Maps",
			text: "Build enough pieces on a map to open the next one. There are five maps, each a new kind of island. Tap Maps to move between them."
		},
		{
			title: "Look around",
			text: "Drag to turn the island, pinch or scroll to zoom, and tap the plane to fly down into your town."
		}
	];
}
/** Every line Pip can say (with the next-step lines, which come from the rules). */
var PIP_LINES = [
	...Object.values(PIP),
	...Object.values(NEXT_STEPS),
	...MAP_LINES
];
//#endregion
//#region src/games/tinytown/voiceLines.ts
/**
* Every line Bella says in Tiny Town (a clip each: public/voice/tinytown/<slug>.mp3, made by
* `python3 -I scripts/voice-clips.py tinytown`). Built from words.ts, the same words the screens show.
*/
function allVoiceLines() {
	return [.../* @__PURE__ */ new Set([...PIP_LINES, ...howToPlay().map((h) => h.text)])];
}
var said = null;
/** The line itself if Bella has a clip for it, otherwise null (so questions and changing numbers are never read). */
function voiceLine(text) {
	said ??= new Set(allVoiceLines());
	return said.has(text) ? text : null;
}
//#endregion
//#region src/games/tinytown/art/paint/maps/1-800.webp?url
var _1_800_default = new URL("1-800-TPS5vgSp.webp", import.meta.url).href;
//#endregion
//#region src/games/tinytown/art/paint/maps/1.webp?url
var _1_default = new URL("1-DuekuLCg.webp", import.meta.url).href;
//#endregion
//#region src/games/tinytown/art/paint/maps/2-800.webp?url
var _2_800_default = new URL("2-800-InjTo122.webp", import.meta.url).href;
//#endregion
//#region src/games/tinytown/art/paint/maps/2.webp?url
var _2_default = new URL("2-DdUyfPIf.webp", import.meta.url).href;
//#endregion
//#region src/games/tinytown/art/paint/maps/3-800.webp?url
var _3_800_default = new URL("3-800-Csbee0gf.webp", import.meta.url).href;
//#endregion
//#region src/games/tinytown/art/paint/maps/3.webp?url
var _3_default = new URL("3-UXhG1jAU.webp", import.meta.url).href;
//#endregion
//#region src/games/tinytown/art/paint/maps/4-800.webp?url
var _4_800_default = new URL("4-800-DsoohaPL.webp", import.meta.url).href;
//#endregion
//#region src/games/tinytown/art/paint/maps/4.webp?url
var _4_default = new URL("4-B4j9Q5j4.webp", import.meta.url).href;
//#endregion
//#region src/games/tinytown/art/paint/maps/5-800.webp?url
var _5_800_default = new URL("5-800-Dge8C_Ex.webp", import.meta.url).href;
//#endregion
//#region src/games/tinytown/art/paint/maps/5.webp?url
var _5_default = new URL("5-DOVf_Gu1.webp", import.meta.url).href;
//#endregion
//#region src/games/tinytown/art.ts
var FILES = /* #__PURE__ */ Object.assign({
	"./art/paint/guide/pip.webp": pip_default,
	"./art/paint/maps/1-800.webp": _1_800_default,
	"./art/paint/maps/1.webp": _1_default,
	"./art/paint/maps/2-800.webp": _2_800_default,
	"./art/paint/maps/2.webp": _2_default,
	"./art/paint/maps/3-800.webp": _3_800_default,
	"./art/paint/maps/3.webp": _3_default,
	"./art/paint/maps/4-800.webp": _4_800_default,
	"./art/paint/maps/4.webp": _4_default,
	"./art/paint/maps/5-800.webp": _5_800_default,
	"./art/paint/maps/5.webp": _5_default
});
var artUrl = (path) => FILES[`./art/paint/${path}.webp`];
//#endregion
//#region src/games/tinytown/TinyTownGame.tsx
/**
* Tiny Town (docs/TINYTOWN-PLAN.md): the pupil's island town, drawn by Little City's engine (./city/boot.ts, loaded on
* open), filling the whole window. Over it: the way back to the hub, the bricks left, Get bricks (a cart of maths questions
* in the shared question box) and Pip the guide. The town is sent to the server a moment after each change; the server
* counts its bricks again, so nothing here decides what counts.
*/
var import_jsx_runtime = require_jsx_runtime();
/** "6 × 7 = 42" from a question's parts and its answer. */
function factText(parts, answer) {
	if (!Number.isFinite(answer)) return "";
	return parts.some((p) => p.includes("?")) ? parts.map((p) => p.replace("?", String(answer))).join(" ") : `${parts.join(" ")} = ${answer}`;
}
function TinyTownGame({ backend, onServer = false }) {
	const [loaded, setLoaded] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [progress, setProgress] = (0, import_react.useState)(null);
	const [used, setUsed] = (0, import_react.useState)(0);
	/** Bricks the other maps use (the bricks are shared). */
	const [othersUsed, setOthersUsed] = (0, import_react.useState)(0);
	const [maps, setMaps] = (0, import_react.useState)([]);
	const [switching, setSwitching] = (0, import_react.useState)(false);
	/** Goes up each time a town is loaded, so the city starts again. */
	const [cityKey, setCityKey] = (0, import_react.useState)(0);
	const [confirmText, setConfirmText] = (0, import_react.useState)("");
	const [cartsLeft, setCartsLeft] = (0, import_react.useState)(null);
	const [cart, setCart] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [say, setSay] = (0, import_react.useState)(null);
	const [sheet, setSheet] = (0, import_react.useState)(null);
	const [cityReady, setCityReady] = (0, import_react.useState)(false);
	const [cityFailed, setCityFailed] = (0, import_react.useState)(false);
	const [finished, setFinished] = (0, import_react.useState)(null);
	const [nudge, setNudge] = (0, import_react.useState)(0);
	const hostRef = (0, import_react.useRef)(null);
	const cityRef = (0, import_react.useRef)(null);
	const progressRef = (0, import_react.useRef)(null);
	progressRef.current = progress;
	const othersRef = (0, import_react.useRef)(0);
	othersRef.current = othersUsed;
	const voice = useReadAloud({ defaultOn: true });
	const talk = (0, import_react.useCallback)((text, tone) => {
		setSay({
			text,
			tone
		});
		const line = voiceLine(text);
		if (voice.on && line) speak(line, VOICE_FOLDER);
	}, [voice.on]);
	(0, import_react.useEffect)(() => stopSpeaking, []);
	const took = (0, import_react.useCallback)((r) => {
		setLoaded(r);
		setProgress(r.progress);
		setUsed(r.used);
		setOthersUsed(r.othersUsed);
		setMaps(r.maps);
		setCartsLeft(r.cartsLeft);
		setCityReady(false);
		setCityKey((k) => k + 1);
	}, []);
	const load = (0, import_react.useCallback)(() => {
		setFailed(false);
		backend.load().then((r) => {
			took(r);
			if (!r.progress.guideDone && r.enabled) setSheet("welcome");
		}, () => setFailed(true));
	}, [backend, took]);
	(0, import_react.useEffect)(load, [load]);
	const pending = (0, import_react.useRef)(null);
	const sendSave = (0, import_react.useCallback)(async () => {
		const waiting = pending.current;
		if (waiting === null) return;
		const { code, map } = waiting;
		const out = await gated("tinytown-save", async () => {
			pending.current = null;
			try {
				const r = await backend.save(code, map);
				setProgress(r.progress);
				setOthersUsed(r.othersUsed);
				setMaps((ms) => ms.map((m) => m.id === map ? {
					...m,
					used: r.used
				} : r.unlocked === m.id ? {
					...m,
					open: true
				} : m));
				if (r.unlocked) talk(mapOpenLine(r.unlocked), "good");
				return r;
			} catch (e) {
				if (e instanceof TinyTownError && e.code === "bricks") {
					talk(PIP.noBricks, "bad");
					return {
						used: 0,
						progress: progressRef.current
					};
				}
				if (pending.current === null) pending.current = waiting;
				throw e;
			}
		}, 3e3);
		if (out && pending.current !== null) sendSave();
		else if (!out && pending.current !== null) setTimeout(() => void sendSave(), 3500);
	}, [backend, talk]);
	const enabled = loaded?.enabled === true;
	(0, import_react.useEffect)(() => {
		if (!enabled || !loaded || !hostRef.current) return;
		let city = null;
		let gone = false;
		const host = hostRef.current;
		const guard = budgetGuard(() => (progressRef.current?.bricksEarned ?? 0) - othersRef.current);
		const map = loaded.map;
		__vitePreload(async () => {
			const { startCity } = await import("./boot-CRaumIhV.js");
			return { startCity };
		}, __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103]), import.meta.url).then(({ startCity }) => {
			if (gone) return;
			city = startCity({
				host,
				code: loaded.town,
				kind: mapInfo(map).kind,
				guard(next, now) {
					const verdict = guard(next, now);
					if (!verdict.ok) setNudge((n) => n + 1);
					return verdict;
				},
				onChange(code, world) {
					setUsed(bricksUsed(world));
					pending.current = {
						code,
						map
					};
					sendSave();
				},
				onReady: () => setCityReady(true)
			});
			cityRef.current = city;
		}).catch(() => setCityFailed(true));
		return () => {
			gone = true;
			city?.dispose();
			cityRef.current = null;
		};
	}, [enabled, cityKey]);
	(0, import_react.useEffect)(() => {
		if (!cityReady) return;
		const count = () => cityRef.current && setUsed(bricksUsed(cityRef.current.world));
		const t = window.setTimeout(count, 300);
		const every = window.setInterval(count, 500);
		return () => {
			window.clearTimeout(t);
			window.clearInterval(every);
		};
	}, [cityReady, nudge]);
	const lastUsed = (0, import_react.useRef)(null);
	/** Pip's next line outlasts one change of the count (Start over empties the map and says so). */
	const keepSay = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (lastUsed.current !== null && lastUsed.current !== used && !keepSay.current) setSay((s) => s && s.tone !== "bad" && !finished ? null : s);
		if (lastUsed.current !== used) keepSay.current = false;
		lastUsed.current = used;
	}, [used, finished]);
	(0, import_react.useEffect)(() => {
		if (nudge > 0) talk(cartsLeft === 0 ? PIP.noCarts : PIP.noBricks, "bad");
	}, [nudge]);
	const holding = cart !== null || sheet !== null;
	(0, import_react.useEffect)(() => {
		document.documentElement.dataset.lcHold = holding ? "1" : "";
		return () => {
			delete document.documentElement.dataset.lcHold;
		};
	}, [holding]);
	const getBricks = async () => {
		if (busy) return;
		setBusy(true);
		setFinished(null);
		try {
			const reply = await backend.cart();
			if (!reply.maths || reply.questions.length === 0) {
				const done = await backend.finish(reply.seed);
				afterCart(done);
			} else {
				setCart({
					reply,
					slot: 0,
					right: 0
				});
				talk(PIP.cart);
			}
		} catch (e) {
			if (e instanceof TinyTownError && e.code === "turns") {
				setCartsLeft(0);
				talk(PIP.noCarts, "bad");
			} else setSay({
				text: e instanceof Error && e.message ? e.message : "Couldn’t get a brick cart. Please try again.",
				tone: "bad"
			});
		}
		setBusy(false);
	};
	/** Saves this map now, then loads map `id` and draws it. */
	const goToMap = async (id) => {
		if (switching || !loaded) return;
		setSheet(null);
		if (id === loaded.map) return;
		setSwitching(true);
		cityRef.current?.flush();
		for (let i = 0; i < 20 && pending.current !== null; i++) {
			await sendSave();
			if (pending.current !== null) await new Promise((r) => setTimeout(r, 500));
		}
		try {
			const r = await backend.load(id);
			took(r);
			setFinished(null);
			talk(r.town ? PIP.maps : PIP.newMap);
		} catch {
			setSay({
				text: "Couldn’t open that map. Please try again.",
				tone: "bad"
			});
		}
		setSwitching(false);
	};
	const afterCart = (done) => {
		setProgress(done.progress);
		setCartsLeft(done.cartsLeft);
		setFinished(done);
		talk(done.perfect ? PIP.cartPerfect : done.right > 0 || !loaded?.maths ? PIP.cartGood : PIP.cartSome, "good");
	};
	const nextQuestion = async (slot, right) => {
		if (!cart) return;
		if (slot + 1 < cart.reply.questions.length) {
			setCart({
				...cart,
				slot: slot + 1,
				right
			});
			return;
		}
		const seed = cart.reply.seed;
		setCart(null);
		try {
			afterCart(await backend.finish(seed));
		} catch (e) {
			setSay({
				text: e instanceof Error && e.message ? e.message : "Your bricks will be there next time.",
				tone: "bad"
			});
			load();
		}
	};
	if (failed) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "tt-card",
		role: "alert",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Tiny Town couldn’t load." }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "tt-row",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "tt-btn tt-btn--go",
				onClick: load,
				children: "Try again"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "tt-btn",
				href: "#/",
				children: "⌂ Hub"
			})]
		})]
	}) });
	if (!loaded || !progress) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "tt-card tt-loading",
		role: "status",
		children: "Drawing your town…"
	}) });
	if (!loaded.enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Window, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "tt-card",
		role: "status",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Tiny Town isn’t switched on for your class yet." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			className: "tt-btn",
			href: "#/",
			children: "⌂ Hub"
		})]
	}) });
	const left = Math.max(0, progress.bricksEarned - othersUsed - used);
	const step = nextStep(progress, used + othersUsed, cartsLeft);
	const here = mapInfo(loaded.map);
	const q = cart ? cart.reply.questions[cart.slot] : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Window, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "tt-town",
			ref: hostRef
		}),
		!cityReady && !cityFailed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "tt-card tt-loading",
			role: "status",
			children: "Drawing your town…"
		}),
		cityFailed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "tt-card",
			role: "alert",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "This device couldn’t draw the town. Try another browser or device." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "tt-btn",
				href: "#/",
				children: "⌂ Hub"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "tt-hud",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					className: "tt-btn tt-btn--small",
					href: "#/",
					onClick: () => cityRef.current?.flush(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "⌂"
					}), " Hub"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: `tt-bricks${left <= 5 ? " tt-bricks--low" : ""}`,
					"aria-live": "polite",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "🧱"
						}),
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: left }),
						" ",
						left === 1 ? "brick" : "bricks"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: `tt-btn tt-btn--go${left <= 5 && cartsLeft !== 0 ? " tt-btn--pulse" : ""}`,
					disabled: busy || cartsLeft === 0,
					onClick: () => void getBricks(),
					children: ["Get bricks", cartsLeft !== null ? ` (${cartsLeft} left)` : ""]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: `tt-btn tt-btn--small${maps.some((m) => m.open && m.used === 0 && m.id > 1) ? " tt-btn--new" : ""}`,
					disabled: switching,
					onClick: () => {
						cityRef.current?.flush();
						setSheet("maps");
					},
					title: here.name,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "🗺️"
					}), " Maps"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "tt-btn tt-btn--small",
					onClick: () => setSheet("howto"),
					"aria-label": "How to play",
					children: "?"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "tt-btn tt-btn--small",
					"aria-pressed": voice.on,
					onClick: () => voice.setOn(!voice.on),
					title: "Pip’s voice",
					children: voice.on ? "🗣️" : "🔇"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneFullScreenButton, { className: "tt-btn tt-btn--small" })
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `tt-pip${say?.tone ? ` tt-pip--${say.tone}` : ""}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipFace, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: finished ? `+${finished.bricks} bricks! ${say?.text ?? ""}` : say?.text ?? step }),
				say && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "tt-pip__x",
					"aria-label": "Close",
					onClick: () => {
						setSay(null);
						setFinished(null);
					},
					children: "×"
				})
			]
		}),
		cart && q && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionModal, {
			question: {
				id: q.slot,
				parts: q.parts,
				spoken: q.spoken,
				prompt: q.prompt,
				choices: q.choices,
				choiceLabels: q.choiceLabels,
				maxLength: q.maxLength,
				input: q.input,
				figure: q.figure
			},
			title: `Brick cart: question ${cart.slot + 1} of 5`,
			note: `${cart.right} right so far. Each right answer gives bricks.`,
			spot: "tinytown",
			onClose: () => void nextQuestion(cart.slot, cart.right),
			closeLabel: "Skip",
			onSubmit: async (value, ms) => {
				try {
					const r = await backend.answer(cart.reply.seed, q.slot, value, ms);
					return {
						correct: r.correct,
						fact: factText(q.parts, r.answer),
						boxBefore: 0,
						boxAfter: 0,
						answer: r.answer,
						...r.correct ? { reward: "+ bricks!" } : {}
					};
				} catch {
					return {
						correct: false,
						fact: "",
						boxBefore: 0,
						boxAfter: 0
					};
				}
			},
			onDone: (res) => void nextQuestion(cart.slot, cart.right + (res.correct ? 1 : 0))
		}, `${cart.reply.seed}:${cart.slot}`),
		sheet === "welcome" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
			onClose: () => {
				setSheet(null);
				backend.guideDone().then(setProgress, () => void 0);
				talk(PIP.start);
			},
			label: "Let’s build!",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PipFace, { big: true }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: PIP.welcome }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: PIP.bricks }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Tap ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "Get bricks" }),
					" for a brick cart of ",
					5,
					" questions. Right answers give you more bricks."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: PIP.special })
			]
		}),
		sheet === "maps" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
			onClose: () => setSheet(null),
			label: `Stay on ${here.name}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Your maps" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: PIP.maps }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "tt-maps",
					children: MAPS.map((m) => {
						const state = maps.find((x) => x.id === m.id);
						const open = state?.open === true;
						const before = maps.find((x) => x.id === m.id - 1);
						const toGo = !open && before?.open ? Math.min(before.used, m.goal) : 0;
						const pic = artUrl(`maps/${m.id}`);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `tt-map${open ? "" : " tt-map--locked"}${m.id === loaded.map ? " tt-map--here" : ""}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `tt-map__pic tt-map__pic--${m.id}`,
									style: pic ? { backgroundImage: `url(${pic})` } : void 0,
									"aria-hidden": "true",
									children: open ? "" : "🔒"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tt-map__text",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: m.name }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: open ? m.blurb : goalText(m.id) }),
										open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "tt-map__count",
											children: state?.used ? `${state.used} pieces` : "Not built yet"
										}),
										!open && before?.open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "tt-map__bar",
											role: "progressbar",
											"aria-valuemin": 0,
											"aria-valuemax": m.goal,
											"aria-valuenow": toGo,
											"aria-label": `${toGo} of ${m.goal} pieces`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { width: `${100 * toGo / m.goal}%` } }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("em", { children: [
												toGo,
												" / ",
												m.goal
											] })]
										})
									]
								}),
								open && (m.id === loaded.map ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "tt-map__side",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "tt-map__here",
										children: "You’re here"
									}), used > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "tt-btn tt-btn--small tt-map__over",
										onClick: () => {
											setConfirmText("");
											setSheet("startover");
										},
										children: "Start over"
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "tt-btn tt-btn--go tt-map__go",
									disabled: switching,
									onClick: () => void goToMap(m.id),
									children: "Go"
								}))
							]
						}, m.id);
					})
				})
			]
		}),
		sheet === "startover" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "tt-sheet-back",
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "tt-over-title",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "tt-sheet",
				onSubmit: (e) => {
					e.preventDefault();
					if (confirmText.trim().toLowerCase() !== "yes") return;
					keepSay.current = true;
					cityRef.current?.startOver();
					setSheet(null);
					setFinished(null);
					talk(PIP.startedOver, "good");
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						id: "tt-over-title",
						children: [
							"Start ",
							here.name,
							" again?"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Every piece on this map will go, and all ",
						used,
						" ",
						used === 1 ? "brick comes" : "bricks come",
						" back to you. Your other maps stay just as they are. This can’t be undone."
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "tt-over__label",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Type ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: "yes" }),
							" to start over"
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "tt-over__input",
							autoFocus: true,
							autoComplete: "off",
							value: confirmText,
							onChange: (e) => setConfirmText(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "tt-btn tt-btn--danger",
						disabled: confirmText.trim().toLowerCase() !== "yes",
						children: "Start over"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "tt-btn",
						onClick: () => setSheet(null),
						children: "Keep my town"
					})
				]
			})
		}),
		switching && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "tt-card tt-loading",
			role: "status",
			children: "Sailing to your next island…"
		}),
		sheet === "howto" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
			onClose: () => setSheet(null),
			label: "Back to my town",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "How to play" }),
				howToPlay().map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [h.title, "."] }),
					" ",
					h.text,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "tt-say",
						"aria-label": `Read “${h.title}” aloud`,
						onClick: () => talk(h.text),
						children: "🔊"
					})
				] }, h.title)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "tt-credit",
					children: "Tiny Town is built on Little City by Derek Yao and contributors (littlecity.io), shared under the MIT licence. Thank you!"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
			games: ["tinytown"],
			watch: finished ?? progress.maps,
			off: !onServer
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
			games: ["tinytown"],
			watch: finished ?? `${progress.piecesBest}:${progress.maps}`,
			off: !onServer
		})
	] });
}
function Sheet({ children, onClose, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "tt-sheet-back",
		role: "dialog",
		"aria-modal": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "tt-sheet",
			children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "tt-btn tt-btn--go",
				autoFocus: true,
				onClick: onClose,
				children: label
			})]
		})
	});
}
/** Pip: a pūkeko builder (deep blue, red beak, yellow hard hat), drawn until the painting arrives. */
function PipFace({ big = false }) {
	const s = big ? 96 : 52;
	const painted = artUrl("guide/pip");
	if (painted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		className: "tt-pipface",
		src: painted,
		width: s,
		height: s,
		alt: ""
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		className: "tt-pipface",
		width: s,
		height: s,
		viewBox: "0 0 64 64",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "32",
				cy: "38",
				r: "22",
				fill: "#24357a"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "32",
				cy: "40",
				r: "16",
				fill: "#2e4aa0"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M28 30 L36 30 L34 48 L30 48 Z",
				fill: "#d8281e"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "32",
				cy: "27",
				r: "5",
				fill: "#d8281e"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "24",
				cy: "34",
				r: "4.5",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "40",
				cy: "34",
				r: "4.5",
				fill: "#fff"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "25",
				cy: "34",
				r: "2.2",
				fill: "#111"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "39",
				cy: "34",
				r: "2.2",
				fill: "#111"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M10 22 Q32 0 54 22 Z",
				fill: "#ffcc1f",
				stroke: "#a37a00",
				strokeWidth: "2"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "8",
				y: "20",
				width: "48",
				height: "5",
				rx: "2.5",
				fill: "#ffcc1f",
				stroke: "#a37a00",
				strokeWidth: "2"
			})
		]
	});
}
/** Tiny Town covers the whole window, over the hub's bar (docs/game-guide/3-files-and-clashes.md "Full window"). */
function Window({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "tt-window",
		children
	});
}
//#endregion
//#region src/games/tinytown/TinyTownPlay.tsx
/** Tiny Town in the hub, on the school's `tinytown` server function (./backend.ts). */
function TinyTownPlay() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TinyTownGame, {
		backend: liveTinyTown,
		onServer: true
	});
}
//#endregion
export { EDGE_KINDS as $, WINDMILL as A, phrase as At, DEPTH as B, coastDistance as C, keyY as Ct, MAT as D, turn as Dt, hAt as E, opposite as Et, styleAccent as F, rand as G, hashCombine as H, styleRoof as I, allStyles as J, randInt as K, PALETTE as L, isHouseStyle as M, mixColor as N, HOUSE as O, unedge as Ot, personalityOf as P, AUTO_KINDS as Q, RAMPS as R, N$1 as S, keyX as St, fbm as T, TinyTownPlay, neighbor as Tt, hashString as U, hash as V, pick as W, styleVersion as X, defineStyle as Y, ALL_KINDS as Z, islandOf as _, edgeCells as _t, packRuin as a, isFloorKind as at, rollCharacter as b, inColumnBounds as bt, ruinMending as c, DIR4 as ct, ruinStage as d, above as dt, EMPIRE_KINDS as et, ruinUninhabitable as f, allChunks as ft, editsWith as g, columnIndex as gt, editsOf as h, chunkOf as ht, isRuin as i, KINDS as it, houseStyle as j, phrased as jt, HOUSE_STYLES as k, fill as kt, ruinProgress as l, DIR4_NAMES as lt, baseOf as m, cellFloorCenter as mt, encodeTown as n, FLOOR_KINDS as nt, ruinCause as o, placedInfo as ot, unpackRuin as p, below as pt, randRange as q, isTall as r, FREE_KINDS as rt, ruinFall as s, CELL_H as st, decodeTown as t, EVERY_KIND as tt, ruinSettling as u, SEA_Y as ut, landEditable as v, edgeOf as vt, components as w, keyZ as wt, D4 as x, key as xt, generateIsland2 as y, inBounds as yt, rampColor as z };
