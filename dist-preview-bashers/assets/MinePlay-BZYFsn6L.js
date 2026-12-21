const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./MineRun-CCKokZ6n.js","./rolldown-runtime-Bk_YeHJf.js","./react-DWkRC8Qv.js","./jsx-runtime-bWfWZBRE.js","./AchievementPop-DOZROv5k.js","./react-dom-C4ABt8b6.js","./registry-CrLE76EO.js","./supabase-DvvZNEBB.js","./classSettings-BdKcg3Cg.js","./profile-Cd519782.js","./teacher-CycJeEhG.js","./useSetting-BROqE9cY.js","./preload-helper-u78yZ8EC.js","./gameFunction-CDIvCaCG.js","./ladder-B3nY03dU.js","./focus-BKraHPbi.js","./ladder-DXE0-xb9.js","./seededRandom-BjQa-DaJ.js","./place-3nR5JgA_.js","./questionLog-BICzmRF_.js","./beanstalk-BHHGMMv-.js","./juniorClasses-Dg4bTUHZ.js","./slips-Bcb8RzFk.js","./help-yJkDNexp.js","./words-Cpi0qzrk.js","./bondMatch-YY4Ly5d2.js","./teacherData-CweowgRv.js","./mathsSwitch-5gxr6yXn.js","./circuit-BWwRrIRK.js","./road-C_TJxNQc.js","./classlive-pHSRIxCZ.js","./teacherData-BP7hMXl-.js","./diamond-BVVZYsyF.js","./config-Bqt0HubR.js","./teacherData-B0evN4Bc.js","./gems-DYn9c8Ny.js","./shortCache-aO8EVQRw.js","./engine-L9p6a3vm.js","./events-Cj9h1v1j.js","./hop-BKaTTk67.js","./words-iRxHyZAE.js","./config-g9syuZYi.js","./items-CN2UkQxX.js","./config-DwYxcrom.js","./words-Dtoh4tj-.js","./korora-CoCRy5em.js","./lizard-ByiGwKy0.js","./dayArc-D4VWiOnm.js","./sister-BibWA0FC.js","./multiplayer-YK1nK4Dy.js","./marble-BxTtwGLK.js","./unlimited-D6gB6xjU.js","./maths-66ldHmIk.js","./neonjump-B0r75DTd.js","./orderup-DCzipNqE.js","./serverQuestions-Cgvqi0_2.js","./mathsQuestion-DdVGBEsE.js","./untimed-BSX7JrLb.js","./parrot-C0nQcUrK.js","./swamphen-rc3U012-.js","./pigeon-DgdmUbW_.js","./words-DYsI2Yp7.js","./pipi-D23Pz7vQ.js","./teacherData-BaLvel9J.js","./robin-CEM3JCnN.js","./showdown--PNW_C8g.js","./stars-708Z1OY9.js","./teacherData-CsN3WQ2d.js","./teacherData-q5Ak8wmU.js","./levels--oYHrn-u.js","./toonflap-uRnMxyIR.js","./teacher-3-udw5T7.js","./trader-Buq9g9Ob.js","./tui-B0yrTmAk.js","./words-B3vrSnKA.js","./words-aBvqv1jx.js","./weka-DrmbI8Cz.js","./registry-nJkNcMrz.css","./audio-ZrG5zczU.js","./AchievementPop-DkIRA3sm.css","./index-BBKM3kX_.js","./PhoneKit-D21PSKR1.js","./PhoneKit-FPkEaG-j.css","./speech-B5eBjngU.js","./TrophyWonLine-D_vsJW0g.js","./trophies-BX24VIqB.js","./earnedPictures-C7kiZu_8.js","./weta-cheer-BoWFfH2S.js","./weta-cheer-DRuL3NqA.js","./takahe-cheer-CNqj4jct.js","./lizard-sit-Bh9Oz4ff.js","./robin-QeHVh126.js","./sparrow-sit-BW6d21dZ.js","./weta-cheer-D-JdlsG7.js","./weka-sit-A-d9N81O.js","./weka-sit-BD9gOtqy.js","./tui-cheer-DQZS7ma0.js","./weka-cheer-Ck5bn73h.js","./TrophyWonLine-BH0d3k0z.css","./music-FT9h0hzh.js","./GameMusic-D725CURl.js","./GameMusic-Cu5uMJ1k.css","./index-BLyhmGer.css","./kit-Bej5Vtz7.js","./keyLabels-CTismscV.js","./kit-CxIXvQIa.css","./unlocks-BMuyowh_.js","./century-trail-Bvtz_V0B.js","./century-C68RitsS.js","./unlocks-BAqHQzWF.css"])))=>i.map(i=>d[i]);
import { r as __toESM } from "./rolldown-runtime-Bk_YeHJf.js";
import { t as require_react } from "./react-DWkRC8Qv.js";
import { t as require_jsx_runtime } from "./jsx-runtime-bWfWZBRE.js";
import { t as AchievementPop } from "./AchievementPop-DOZROv5k.js";
import { Ai as bestKey, Fi as loadServerBests, Li as queuedRuns, Mi as fetchMineMaths, Ni as flushRuns, Pi as loadBoard, Ri as startRun } from "./registry-CrLE76EO.js";
import { t as __vitePreload } from "./preload-helper-u78yZ8EC.js";
import { t as TrophyWonLine } from "./TrophyWonLine-D_vsJW0g.js";
import { n as useAuth } from "./AuthContext-bSOSpC-1.js";
import { a as KeyBadge, o as useGameKeys } from "./kit-Bej5Vtz7.js";
import { E as hasUnlock, n as useCenturyDays, t as CenturyLock } from "./unlocks-BMuyowh_.js";
import { t as AvatarImage } from "./AvatarImage-CyRJFL-N.js";
//#region shared/mine/medals.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var MEDALS = {
	l1: {
		gold: 95,
		silver: 130,
		bronze: 200
	},
	l2: {
		gold: 100,
		silver: 140,
		bronze: 210
	},
	l3: {
		gold: 165,
		silver: 230,
		bronze: 350
	},
	l4: {
		gold: 230,
		silver: 320,
		bronze: 480
	},
	l5: {
		gold: 310,
		silver: 430,
		bronze: 650
	},
	l6: {
		gold: 450,
		silver: 630,
		bronze: 950
	},
	"l1:hard": {
		gold: 105,
		silver: 145,
		bronze: 215
	},
	"l2:hard": {
		gold: 125,
		silver: 170,
		bronze: 260
	},
	"l3:hard": {
		gold: 185,
		silver: 255,
		bronze: 385
	},
	"l4:hard": {
		gold: 250,
		silver: 350,
		bronze: 520
	},
	"l5:hard": {
		gold: 330,
		silver: 455,
		bronze: 685
	},
	"l6:hard": {
		gold: 475,
		silver: 665,
		bronze: 1e3
	}
};
/** The medal for a finish time in clock steps (30 a second), or null if it's slower than bronze. */
function medalFor(levelId, finishSteps) {
	const m = MEDALS[levelId];
	if (!m) return null;
	const seconds = finishSteps / 30;
	if (seconds <= m.gold) return "gold";
	if (seconds <= m.silver) return "silver";
	if (seconds <= m.bronze) return "bronze";
	return null;
}
var DT = 1 / 30;
/** The longest run a replay accepts (15 minutes), so a server can't be made to work for ever. */
var MAX_RUN_STEPS = 27e3;
/** A room is 11 or 13 blocks across each way (half of it, not counting the middle block). Still two sizes, so each mine keeps its maze. */
var ROOM_HALF_SIZES = [5, 6];
var SHIP_RADIUS = .45;
/** The share of speed lost each step. Top speed is about ACCEL × DT ÷ DRAG = 10 units/s. */
var DRAG = .08;
/** Each unit of turn input turns the ship by this many radians a step. Inputs go from −TURN_MAX to TURN_MAX. */
var TURN_UNIT = .012;
var ROLL_UNIT = .03;
/** In steady flight the ship can look up or down this far (the vertical part of "forward") before it stops. */
var STEADY_PITCH_LIMIT = .97;
/** Easy turns half as fast again as classic, so a corner never feels like a fight. */
var EASY_TURN_UNIT = .018;
/** Holding Go flies the ship forward at up to this speed (classic tops out at MAX_SPEED). */
var EASY_MAX_SPEED = 7.5;
/** Not holding Go: no push and this much more speed lost each step, so the ship comes to a stop. */
var EASY_BRAKE_DRAG = .2;
/** Walls closer than this (in blocks, along each way) push the ship gently back towards the middle. */
var WALL_ASSIST_RANGE = 1.5;
var EASY_AIM_COS = .95;
var LASER_SPEED = 40 * DT;
var ENERGY_REGEN = .3;
var MISSILE_SPEED = 18 * DT;
var MISSILE_SPLASH = 2.5;
var ROBOTS = {
	drone: {
		hp: 24,
		speed: 3.2,
		radius: .6,
		damage: 9,
		cooldown: 36,
		sight: 18,
		keepAway: 5,
		spread: .12,
		shotSpeed: 14 * DT
	},
	hunter: {
		hp: 48,
		speed: 5.2,
		radius: .7,
		damage: 13,
		cooldown: 26,
		sight: 22,
		keepAway: 6,
		spread: .08,
		shotSpeed: 18 * DT
	},
	turret: {
		hp: 70,
		speed: 0,
		radius: .8,
		damage: 15,
		cooldown: 22,
		sight: 24,
		keepAway: 0,
		spread: .06,
		shotSpeed: 20 * DT
	},
	/** A slow, heavy digger: lots of armour, a hard hit, a slow shot. Best dealt with from a distance. */
	brute: {
		hp: 110,
		speed: 2.4,
		radius: 1,
		damage: 22,
		cooldown: 50,
		sight: 20,
		keepAway: 7,
		spread: .1,
		shotSpeed: 12 * DT
	}
};
var ROBOT_TYPES = [
	"drone",
	"hunter",
	"turret",
	"brute"
];
var REACTOR_RADIUS = 1.2;
var AIM_ASSIST_COS = .94;
var EXIT_RADIUS = 2.5;
var PICKUP_RADIUS = 1.4;
var KEY_RADIUS = 1.4;
//#endregion
//#region shared/mine/level.ts
/**
* Making a mine (docs/MINE-PLAN.md, section 3).
*
* A level is made from a recipe and a seed, so the browser and the server build exactly the same
* mine. The mine is a 3D grid of blocks (1 unit each). Rooms sit on a coarse grid and are joined by
* 5-block tunnels that bend up, down and sideways, like a twisty maze. Keys and doors are placed so
* the level can always be finished: key 1 is somewhere you can reach with no keys, key 2 is behind
* door 1, and so on. Question doors are opened by a right answer (a GRANT input), not a key.
*
* Everything here is whole numbers and a seeded counter, so a level is identical everywhere.
*/
var KEY_COLOURS = [
	"blue",
	"yellow",
	"red"
];
/** The number a GRANT uses for the reactor's console: after all the doors and pads. */
function reactorTargetId(level) {
	return level.doors.length + level.pads.length;
}
/** A small repeatable stream of whole numbers (exact everywhere). */
function makeRng(seed) {
	let s = Math.floor(Math.abs(seed)) % 2147483646 + 1;
	return () => {
		s = s * 48271 % 2147483647;
		return s;
	};
}
function makeLevel(recipe) {
	const rng = makeRng(recipe.seed);
	const pick = (n) => rng() % n;
	const [rx, ry, rz] = recipe.dims;
	const count = rx * ry * rz;
	const S = 18;
	const nx = rx * S;
	const ny = ry * S;
	const nz = rz * S;
	const index = (i, j, k) => i + rx * (j + ry * k);
	const rooms = [];
	for (let k = 0; k < rz; k++) for (let j = 0; j < ry; j++) for (let i = 0; i < rx; i++) rooms.push({
		index: index(i, j, k),
		i,
		j,
		k,
		cx: i * S + S / 2,
		cy: j * S + S / 2,
		cz: k * S + S / 2,
		hx: ROOM_HALF_SIZES[pick(ROOM_HALF_SIZES.length)],
		hy: ROOM_HALF_SIZES[pick(ROOM_HALF_SIZES.length)],
		hz: ROOM_HALF_SIZES[pick(ROOM_HALF_SIZES.length)]
	});
	const neighbours = (r) => {
		const { i, j, k } = rooms[r];
		const out = [];
		if (i > 0) out.push(index(i - 1, j, k));
		if (i < rx - 1) out.push(index(i + 1, j, k));
		if (j > 0) out.push(index(i, j - 1, k));
		if (j < ry - 1) out.push(index(i, j + 1, k));
		if (k > 0) out.push(index(i, j, k - 1));
		if (k < rz - 1) out.push(index(i, j, k + 1));
		return out;
	};
	const start = pick(count);
	const seen = new Uint8Array(count);
	const parent = new Int32Array(count).fill(-1);
	const tree = [];
	const stack = [start];
	seen[start] = 1;
	while (stack.length) {
		const here = stack[stack.length - 1];
		const options = neighbours(here).filter((n) => !seen[n]);
		if (options.length === 0) {
			stack.pop();
			continue;
		}
		const next = options[pick(options.length)];
		seen[next] = 1;
		parent[next] = here;
		tree.push([here, next]);
		stack.push(next);
	}
	const depth = new Int32Array(count).fill(-1);
	depth[start] = 0;
	const queue = [start];
	const adj = Array.from({ length: count }, () => []);
	for (const [a, b] of tree) {
		adj[a].push(b);
		adj[b].push(a);
	}
	for (let q = 0; q < queue.length; q++) {
		const here = queue[q];
		for (const n of adj[here]) if (depth[n] < 0) {
			depth[n] = depth[here] + 1;
			queue.push(n);
		}
	}
	let reactorRoom = start;
	for (let r = 0; r < count; r++) if (depth[r] > depth[reactorRoom]) reactorRoom = r;
	const path = [];
	for (let r = reactorRoom; r !== -1; r = parent[r]) path.push(r);
	path.reverse();
	const edgesOnPath = path.length - 1;
	if (edgesOnPath < recipe.doors.length + 1) throw new Error(`level ${recipe.id}: the way to the reactor is too short for ${recipe.doors.length} doors`);
	if (recipe.doors.length + recipe.pads.length + 1 > 64) throw new Error(`level ${recipe.id}: too many doors and pads`);
	const doorEdges = [];
	for (let d = 0; d < recipe.doors.length; d++) doorEdges.push(Math.max(d + 1, Math.floor((d + 1) * edgesOnPath / (recipe.doors.length + 1))));
	for (let d = 1; d < doorEdges.length; d++) if (doorEdges[d] <= doorEdges[d - 1]) doorEdges[d] = doorEdges[d - 1] + 1;
	const edgeKey = (a, b) => a < b ? `${a}-${b}` : `${b}-${a}`;
	const doorOfEdge = /* @__PURE__ */ new Map();
	doorEdges.forEach((e, d) => doorOfEdge.set(edgeKey(path[e - 1], path[e]), d));
	const region = new Int32Array(count).fill(-1);
	let regions = 0;
	for (let r = 0; r < count; r++) {
		if (region[r] >= 0) continue;
		region[r] = regions;
		const todo = [r];
		while (todo.length) {
			const here = todo.pop();
			for (const n of adj[here]) if (region[n] < 0 && !doorOfEdge.has(edgeKey(here, n))) {
				region[n] = regions;
				todo.push(n);
			}
		}
		regions++;
	}
	const edges = tree.map(([a, b]) => [a, b]);
	const joined = new Set(edges.map(([a, b]) => edgeKey(a, b)));
	const spare = [];
	for (let r = 0; r < count; r++) for (const n of neighbours(r)) if (n > r && !joined.has(edgeKey(r, n)) && region[r] === region[n]) spare.push([r, n]);
	for (let l = 0; l < recipe.loops && spare.length; l++) {
		const at = pick(spare.length);
		edges.push(spare[at]);
		spare.splice(at, 1);
	}
	const cavern = rooms[reactorRoom];
	cavern.hx = 7;
	cavern.hy = 7;
	cavern.hz = 7;
	const solid = new Uint8Array(nx * ny * nz).fill(1);
	const doorAt = new Int8Array(nx * ny * nz).fill(-1);
	const at = (x, y, z) => x + nx * (y + ny * z);
	const carve = (x0, x1, y0, y1, z0, z1) => {
		for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) solid[at(x, y, z)] = 0;
	};
	for (const r of rooms) carve(r.cx - r.hx, r.cx + r.hx, r.cy - r.hy, r.cy + r.hy, r.cz - r.hz, r.cz + r.hz);
	const tw = 3;
	for (const [a, b] of edges) {
		const A = rooms[a];
		const B = rooms[b];
		carve(Math.min(A.cx, B.cx) - tw, Math.max(A.cx, B.cx) + tw, Math.min(A.cy, B.cy) - tw, Math.max(A.cy, B.cy) + tw, Math.min(A.cz, B.cz) - tw, Math.max(A.cz, B.cz) + tw);
	}
	const doors = recipe.doors.map((kind, id) => {
		const a = rooms[path[doorEdges[id] - 1]];
		const b = rooms[path[doorEdges[id]]];
		const mx = (a.cx + b.cx) / 2;
		const my = (a.cy + b.cy) / 2;
		const mz = (a.cz + b.cz) / 2;
		const axis = a.cx !== b.cx ? 0 : a.cy !== b.cy ? 1 : 2;
		const blocks = [];
		for (let u = -3; u <= tw; u++) for (let v = -3; v <= tw; v++) {
			const bx = axis === 0 ? mx : mx + u;
			const by = axis === 1 ? my : axis === 0 ? my + u : my + v;
			const bz = axis === 2 ? mz : mz + v;
			const idx = at(bx, by, bz);
			doorAt[idx] = id;
			blocks.push(idx);
		}
		return {
			id,
			kind,
			gate: kind === "question" && (recipe.gates ?? []).includes(id),
			rooms: [a.index, b.index],
			blocks,
			x: mx + .5,
			y: my + .5,
			z: mz + .5
		};
	});
	const keys = [];
	const keyRooms = /* @__PURE__ */ new Set();
	const doorEdgeSet = (from) => {
		const blocked = /* @__PURE__ */ new Set();
		doorEdges.forEach((e, d) => {
			if (d >= from) blocked.add(edgeKey(path[e - 1], path[e]));
		});
		return blocked;
	};
	doors.forEach((door, d) => {
		if (door.kind === "question") return;
		const blocked = doorEdgeSet(d);
		const reach = new Uint8Array(count);
		reach[start] = 1;
		const todo = [start];
		while (todo.length) {
			const here = todo.pop();
			for (const n of adj[here]) if (!reach[n] && !blocked.has(edgeKey(here, n))) {
				reach[n] = 1;
				todo.push(n);
			}
		}
		let options = [];
		for (let r = 0; r < count; r++) if (reach[r] && r !== start && r !== reactorRoom && !keyRooms.has(r)) options.push(r);
		if (options.length === 0) options = [start];
		const room = options[pick(options.length)];
		keyRooms.add(room);
		keys.push({
			colour: door.kind,
			room,
			...spotIn(rooms[room], rng, 1)
		});
	});
	const others = [];
	for (let r = 0; r < count; r++) if (r !== start) others.push(r);
	const anyRoom = () => others[pick(others.length)];
	const pickups = [];
	[
		"shield",
		"energy",
		"missiles"
	].forEach((kind) => {
		for (let n = 0; n < recipe.pickups[kind]; n++) {
			const room = anyRoom();
			pickups.push({
				kind,
				room,
				...spotIn(rooms[room], rng, 1)
			});
		}
	});
	const pads = recipe.pads.map((kind, n) => {
		const room = anyRoom();
		return {
			id: doors.length + n,
			kind,
			room,
			...spotIn(rooms[room], rng, 1)
		};
	});
	const mix = [
		recipe.mix[0],
		recipe.mix[1],
		recipe.mix[2],
		recipe.mix[3] ?? 0
	];
	const total = mix[0] + mix[1] + mix[2] + mix[3];
	const robotType = () => {
		let roll = pick(total);
		for (let t = 0; t < 4; t++) {
			if (roll < mix[t]) return ROBOT_TYPES[t];
			roll -= mix[t];
		}
		return "drone";
	};
	const robots = [];
	for (let n = 0; n < recipe.robots; n++) {
		const room = anyRoom();
		robots.push({
			type: robotType(),
			room,
			...spotIn(rooms[room], rng, 0, true)
		});
	}
	const rr = rooms[reactorRoom];
	for (let n = 0; n < recipe.guards; n++) robots.push({
		type: robotType(),
		room: reactorRoom,
		...spotIn(rr, rng, 0, true)
	});
	const reactor = {
		x: rr.cx + .5,
		y: rr.cy + .5,
		z: rr.cz + .5
	};
	const sr = rooms[start];
	const exit = {
		x: sr.cx + .5,
		y: sr.cy + .5,
		z: sr.cz + .5
	};
	const pathLength = edgesOnPath * S;
	const escapeSteps = (Math.floor(pathLength / 6 * recipe.escapeFactor) + 20) * 30;
	return {
		recipe,
		nx,
		ny,
		nz,
		solid,
		doorAt,
		rooms,
		edges,
		start,
		reactorRoom,
		doors,
		keys,
		pickups,
		pads,
		robots,
		reactor,
		exit,
		path,
		pathLength,
		escapeSteps
	};
}
/** A spot inside a room, at least `margin` blocks from its walls, on a whole number of blocks (+ ½ to be in the middle of one). */
function spotIn(room, rng, margin, clearOfShafts = false) {
	const span = (half) => Math.max(0, half - margin);
	const off = (half) => rng() % (2 * span(half) + 1) - span(half);
	let dx = off(room.hx);
	let dy = off(room.hy);
	for (let tries = 0; clearOfShafts && Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && tries < 12; tries++) {
		dx = off(room.hx);
		dy = off(room.hy);
	}
	return {
		x: room.cx + dx + .5,
		y: room.cy + dy + .5,
		z: room.cz + off(room.hz) + .5
	};
}
/** The room a spot is inside (its walls plus a block), or −1 if it is in a tunnel. */
function roomAt(level, x, y, z) {
	const S = 18;
	const i = Math.floor(x / S);
	const j = Math.floor(y / S);
	const k = Math.floor(z / S);
	const [rx, ry, rz] = level.recipe.dims;
	if (i < 0 || j < 0 || k < 0 || i >= rx || j >= ry || k >= rz) return -1;
	const r = level.rooms[i + rx * (j + ry * k)];
	if (Math.abs(x - (r.cx + .5)) <= r.hx + .5 && Math.abs(y - (r.cy + .5)) <= r.hy + .5 && Math.abs(z - (r.cz + .5)) <= r.hz + .5) return r.index;
	return -1;
}
/**
* The six levels. Fixed seeds, so the boards compare like with like. The first two are gentle (few robots, only
* slow drones), so nearly everyone finishes them in their first lesson; levels 5 and 6 are the real challenge.
*/
var RECIPES = [
	{
		id: "l1",
		seed: 101,
		dims: [
			3,
			3,
			2
		],
		doors: ["blue", "question"],
		robots: 3,
		guards: 1,
		mix: [
			1,
			0,
			0
		],
		pickups: {
			shield: 3,
			energy: 2,
			missiles: 2
		},
		pads: ["shield"],
		loops: 1,
		escapeFactor: 3.4
	},
	{
		id: "l2",
		seed: 202,
		dims: [
			4,
			3,
			2
		],
		doors: [
			"blue",
			"question",
			"question"
		],
		gates: [2],
		robots: 5,
		guards: 1,
		mix: [
			5,
			1,
			0
		],
		pickups: {
			shield: 3,
			energy: 3,
			missiles: 3
		},
		pads: ["shield", "missiles"],
		loops: 2,
		escapeFactor: 3
	},
	{
		id: "l3",
		seed: 303,
		dims: [
			4,
			4,
			2
		],
		doors: [
			"blue",
			"question",
			"yellow",
			"question"
		],
		gates: [3],
		robots: 10,
		guards: 3,
		mix: [
			3,
			3,
			1
		],
		pickups: {
			shield: 4,
			energy: 3,
			missiles: 3
		},
		pads: [
			"shield",
			"energy",
			"missiles"
		],
		loops: 3,
		escapeFactor: 2.3
	},
	{
		id: "l4",
		seed: 404,
		dims: [
			4,
			4,
			3
		],
		doors: [
			"blue",
			"question",
			"yellow",
			"question",
			"question"
		],
		gates: [3],
		robots: 14,
		guards: 4,
		mix: [
			2,
			3,
			2,
			1
		],
		pickups: {
			shield: 5,
			energy: 4,
			missiles: 4
		},
		pads: [
			"shield",
			"energy",
			"missiles"
		],
		loops: 3,
		escapeFactor: 2.1
	},
	{
		id: "l5",
		seed: 505,
		dims: [
			5,
			4,
			3
		],
		doors: [
			"blue",
			"question",
			"yellow",
			"question",
			"red",
			"question"
		],
		gates: [3, 5],
		robots: 18,
		guards: 5,
		mix: [
			2,
			3,
			3,
			1
		],
		pickups: {
			shield: 6,
			energy: 5,
			missiles: 5
		},
		pads: [
			"shield",
			"shield",
			"energy",
			"missiles"
		],
		loops: 4,
		escapeFactor: 1.9
	},
	{
		id: "l6",
		seed: 606,
		dims: [
			5,
			5,
			3
		],
		doors: [
			"blue",
			"question",
			"yellow",
			"question",
			"red",
			"question",
			"question"
		],
		gates: [3, 6],
		robots: 24,
		guards: 6,
		mix: [
			2,
			3,
			3,
			2
		],
		pickups: {
			shield: 7,
			energy: 6,
			missiles: 6
		},
		pads: [
			"shield",
			"shield",
			"energy",
			"energy",
			"missiles"
		],
		loops: 5,
		escapeFactor: 1.7
	}
];
/**
* Hard mode: the same mine (same seed, so the same tunnels, keys and doors) with more robots, tougher kinds, fewer
* pickups and a shorter escape timer. Its times go on their own board (`l1:hard`).
*/
function hardRecipe(r) {
	const m = r.mix;
	return {
		...r,
		id: `${r.id}:hard`,
		robots: Math.ceil(r.robots * 1.5),
		guards: r.guards + 2,
		mix: [
			Math.max(1, m[0] - 1),
			m[1] + 2,
			m[2] + 1,
			(m[3] ?? 0) + 1
		],
		pickups: {
			shield: Math.max(1, r.pickups.shield - 1),
			energy: r.pickups.energy,
			missiles: Math.max(1, r.pickups.missiles - 1)
		},
		escapeFactor: Math.max(1.3, r.escapeFactor - .4)
	};
}
//#endregion
//#region src/games/mine/levels.ts
/** The levels on the picker: six New Zealand mines, each with a hard mode that has its own board. */
/**
* The practice mine: small, two slow robots and no questions, to learn the controls. Nothing is saved.
* (An addition for the screen: the six real levels are `RECIPES` in shared/mine/level.ts.)
*/
var PRACTICE_RECIPE = {
	id: "practice",
	seed: 7,
	dims: [
		2,
		2,
		2
	],
	doors: ["blue"],
	robots: 2,
	guards: 0,
	mix: [
		1,
		0,
		0
	],
	pickups: {
		shield: 2,
		energy: 2,
		missiles: 3
	},
	pads: [],
	loops: 1,
	escapeFactor: 5
};
/**
* Made-up mines in the style of real New Zealand mining country. No real mine is named (some real places carry
* sad history), so these are about the kind of place, not a place.
*/
var NAMES = [
	"Greenstone Hollow",
	"Otago Diggings",
	"Coromandel Gold Tunnel",
	"West Coast Coal Seam",
	"Glow-worm Caverns",
	"Volcanic Deep"
];
var BLURBS = [
	"A cave of glowing greenstone. A blue key, a question door and a few slow drones. A good first dive.",
	"Old gold-rush tunnels. A blue key, a question door and your first number gate.",
	"A twisty gold mine. Two keys, two question doors and more robots.",
	"Deep coal tunnels. Three question doors, and hunters, turrets and heavy diggers join in.",
	"Caverns under glowing ceilings. Three keys and three question doors.",
	"The deepest mine, deep under a volcano. Lots of robots and lots of doors."
];
var needsQuestions = (r) => r.doors.includes("question") || r.pads.length > 0;
var LEVELS = RECIPES.map((recipe, i) => ({
	id: recipe.id,
	name: NAMES[i],
	difficulty: i + 1,
	blurb: BLURBS[i],
	recipe,
	practice: false,
	needsQuestions: needsQuestions(recipe),
	hard: false
}));
/** The hard version of a mine: same tunnels, more and tougher robots, a shorter escape. Its times are kept apart. */
function hardOf(level) {
	if (level.practice || level.hard) return level;
	return {
		...level,
		id: `${level.id}:hard`,
		name: `${level.name} (hard)`,
		recipe: hardRecipe(level.recipe),
		hard: true
	};
}
/** The normal version of a mine, whichever version is given. */
function baseOf(level) {
	return level.hard ? LEVELS.find((l) => `${l.id}:hard` === level.id) ?? level : level;
}
var PRACTICE = {
	id: "practice",
	name: "Practice mine",
	difficulty: 0,
	blurb: "Learn the controls. Small, slow robots, nothing is saved.",
	recipe: PRACTICE_RECIPE,
	practice: true,
	needsQuestions: false,
	hard: false
};
/** "1:05.3" for a count of steps (30 a second). */
function formatClock(steps) {
	const tenths = Math.floor(steps * 10 / 30);
	const m = Math.floor(tenths / 600);
	const s = Math.floor(tenths % 600 / 10);
	return `${m}:${String(s).padStart(2, "0")}.${tenths % 10}`;
}
//#endregion
//#region src/games/mine/MineBoard.tsx
/**
* The school board for one mine: the ten fastest in the pupil's own school (display names and avatars only) and the
* pupil's own place, with or without maths. Hard mode is its own board.
*/
var import_jsx_runtime = require_jsx_runtime();
function MineBoard({ level, defaultMaths, showMaths, onBack }) {
	const [maths, setMaths] = (0, import_react.useState)(defaultMaths);
	const [board, setBoard] = (0, import_react.useState)(void 0);
	const heading = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => heading.current?.focus(), []);
	(0, import_react.useEffect)(() => {
		let current = true;
		setBoard(void 0);
		loadBoard(level.id, maths).then((b) => current && setBoard(b));
		return () => {
			current = false;
		};
	}, [level.id, maths]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mn-picker",
		"aria-label": `${level.name}: school board`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				ref: heading,
				tabIndex: -1,
				children: [level.name, ": school board"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mn-card",
				children: [
					showMaths && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mn-row",
						role: "group",
						"aria-label": "With or without maths",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light mn-btn",
							"aria-pressed": !maths,
							onClick: () => setMaths(false),
							children: "Without maths"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light mn-btn",
							"aria-pressed": maths,
							onClick: () => setMaths(true),
							children: "With maths"
						})]
					}),
					board === void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						children: "Loading…"
					}),
					board === null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "The board can’t be reached right now." }),
					board && board.top.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No times yet. Be the first!" }),
					board && board.top.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "mn-board__list",
						children: board.top.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: row.me ? "mn-board__me" : void 0,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mn-board__rank",
									"aria-label": `Place ${row.rank}`,
									children: row.rank
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AvatarImage, {
									avatar: row.avatar,
									size: 24
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "mn-board__name",
									children: [row.name, row.me ? " (you)" : ""]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mn-board__time",
									children: formatClock(row.steps)
								})
							]
						}, row.rank))
					}),
					board?.me && board.me.rank > 10 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"You are number ",
						board.me.rank,
						" of ",
						board.total,
						": ",
						formatClock(board.me.steps),
						"."
					] }),
					board && !board.me && board.total > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Finish this mine to get on the board." }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mn-hint",
						children: "Only pupils in your school are on this board. It shows names and avatars, nothing else."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mn-row",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "button button--play mn-btn",
					"data-key": "enter esc",
					onClick: onBack,
					children: "Back to the mines"
				})
			})
		]
	});
}
//#endregion
//#region src/games/mine/prefs.ts
var DEFAULT_PREFS = {
	scheme: "easy",
	hand: "right",
	touch: "auto",
	steady: true,
	arrow: true,
	lock: false,
	lessMotion: null,
	sensitivity: 2,
	invertY: false,
	view: "behind",
	maths: true,
	lamp: "normal"
};
var keyFor = (player) => `mine-runner-prefs-v1${player ? `:${player}` : ""}`;
function parsePrefs(raw) {
	const o = raw && typeof raw === "object" ? raw : {};
	const bool = (k, fallback) => typeof o[k] === "boolean" ? o[k] : fallback;
	const sens = typeof o.sensitivity === "number" && Number.isFinite(o.sensitivity) ? Math.min(2.5, Math.max(.4, o.sensitivity)) : DEFAULT_PREFS.sensitivity;
	return {
		scheme: o.scheme === "classic" ? "classic" : "easy",
		hand: o.hand === "left" ? "left" : "right",
		touch: o.touch === "on" || o.touch === "off" ? o.touch : "auto",
		steady: bool("steady", DEFAULT_PREFS.steady),
		arrow: bool("arrow", DEFAULT_PREFS.arrow),
		lock: bool("lock", DEFAULT_PREFS.lock),
		lessMotion: typeof o.lessMotion === "boolean" ? o.lessMotion : null,
		sensitivity: sens,
		invertY: bool("invertY", DEFAULT_PREFS.invertY),
		view: o.view === "cockpit" ? "cockpit" : "behind",
		maths: bool("maths", DEFAULT_PREFS.maths),
		lamp: o.lamp === "gold" ? "gold" : "normal"
	};
}
function loadPrefs(player) {
	try {
		return parsePrefs(JSON.parse(localStorage.getItem(keyFor(player)) ?? "{}"));
	} catch {
		return DEFAULT_PREFS;
	}
}
function savePrefs(prefs, player) {
	try {
		localStorage.setItem(keyFor(player), JSON.stringify(prefs));
	} catch {}
}
/** Does the device ask for less movement? */
function systemWantsLessMotion() {
	try {
		return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	} catch {
		return false;
	}
}
var wantsLessMotion = (p) => p.lessMotion === null ? systemWantsLessMotion() : p.lessMotion;
/** Does this device have a touch screen as its main way to point? */
function isTouchDevice() {
	try {
		return window.matchMedia("(pointer: coarse)").matches;
	} catch {
		return false;
	}
}
var showTouchControls = (p) => p.touch === "on" ? true : p.touch === "off" ? false : isTouchDevice();
var bestsKey = (player) => `mine-runner-bests-v1${player ? `:${player}` : ""}`;
function loadBests(player) {
	try {
		const raw = JSON.parse(localStorage.getItem(bestsKey(player)) ?? "{}");
		const out = {};
		for (const [k, v] of Object.entries(raw)) if (typeof v === "number" && Number.isFinite(v) && v > 0) out[k] = v;
		return out;
	} catch {
		return {};
	}
}
/** Records a finish. Returns the new bests and whether this was the best so far. */
function withFinish(bests, level, steps) {
	const old = bests[level];
	if (old !== void 0 && old <= steps) return {
		bests,
		isBest: false
	};
	return {
		bests: {
			...bests,
			[level]: steps
		},
		isBest: true
	};
}
function saveBests(bests, player) {
	try {
		localStorage.setItem(bestsKey(player), JSON.stringify(bests));
	} catch {}
}
//#endregion
//#region src/games/mine/Settings.tsx
/** The choices a pupil can change, remembered on this device: flight, goal arrow, motion, mouse and touch. */
function SettingsPanel({ prefs, onChange, inRun = false }) {
	const days = useCenturyDays();
	const lampOpen = hasUnlock("mine-lamp", days ?? 0);
	const set = (key, value) => onChange({
		...prefs,
		[key]: value
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mn-settings",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Settings" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mn-field",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Controls ", inRun ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "(changes the next time you start a mine)" }) : null] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: prefs.scheme,
					onChange: (e) => set("scheme", e.target.value),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "easy",
						children: "Easy: hold Go to fly, let go to stop, you steer"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "classic",
						children: "Classic: move every way yourself"
					})]
				})]
			}),
			prefs.scheme === "classic" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mn-check",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: prefs.steady,
					onChange: (e) => set("steady", e.target.checked)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Steady flight ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("small", { children: ["Keeps your ship level, so up is always up. Best for most pilots. ", inRun ? "Changes the next time you start a mine." : ""] })] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mn-check",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					disabled: !lampOpen,
					checked: lampOpen && prefs.lamp === "gold",
					onChange: (e) => set("lamp", e.target.checked ? "gold" : "normal")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
					"Golden helmet lamp ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "A golden lamp and a warm gold glow. Looks only: you see just the same." }),
					!lampOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CenturyLock, { unlock: "mine-lamp" })
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mn-field",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Camera" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: prefs.view,
					onChange: (e) => set("view", e.target.value),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "behind",
						children: "Behind the ship: see your ship and the walls round it"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "cockpit",
						children: "From the cockpit"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mn-check",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: prefs.arrow,
					onChange: (e) => set("arrow", e.target.checked)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Arrow to the next goal ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Points the way to the next key, door, reactor or exit." })] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mn-field",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Less motion" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: prefs.lessMotion === null ? "auto" : prefs.lessMotion ? "on" : "off",
					onChange: (e) => set("lessMotion", e.target.value === "auto" ? null : e.target.value === "on"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "auto",
							children: "Same as my device"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "on",
							children: "On: no spinning or bobbing, fewer sparks"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "off",
							children: "Off"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mn-field",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Turning speed: ", prefs.sensitivity.toFixed(1)] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "range",
					min: "0.4",
					max: "2.5",
					step: "0.1",
					value: prefs.sensitivity,
					onChange: (e) => set("sensitivity", Number(e.target.value))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mn-check",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: prefs.invertY,
					onChange: (e) => set("invertY", e.target.checked)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Flip looking up and down" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mn-check",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "checkbox",
					checked: prefs.lock,
					onChange: (e) => set("lock", e.target.checked)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Capture the mouse ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Move the mouse to look, click to fire. Press Esc to let go. If it does not work on your computer, leave it off and drag to look." })] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mn-field",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "On-screen sticks and buttons" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: prefs.touch,
					onChange: (e) => set("touch", e.target.value),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "auto",
							children: "Only on a touch screen"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "on",
							children: "Always show them"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "off",
							children: "Never"
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mn-field",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Which hand steers?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
					value: prefs.hand,
					onChange: (e) => set("hand", e.target.value),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "right",
						children: "Right hand looks, left hand moves"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: "left",
						children: "Left hand looks, right hand moves"
					})]
				})]
			})
		]
	});
}
function ControlsHelp({ easy = true }) {
	if (easy) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mn-controls",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Controls (Easy)" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Hold Go to fly forward. Let go and your ship stops. Steer, and shoot." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mn-keys-list",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Mouse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Point where you want to go: the ship turns towards it. Click to fire." })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "W or Shift" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Go (hold it to fly forward, let go to stop)" })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Arrow keys, or A and D" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Steer" })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Space" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Fire the laser (it bends towards a robot near the middle)" })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "X or right-click" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Launch a missile" })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Enter" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Use a question door, pad or the reactor lock" })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "M" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Map" })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Esc or P" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Pause" })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Touch" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "The stick steers, hold GO to fly, the big red button fires" })] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Want to move every way yourself? Pick Classic controls in Settings." }) })
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mn-controls",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: "Controls (Classic)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
			className: "mn-keys-list",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "W / S" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Forward and back" })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "A / D" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Slide left and right" })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "R / F" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Rise and sink" })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Arrow keys" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Turn and look up or down" })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Q / E" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Roll (only if steady flight is off)" })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Space" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Fire the laser" })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Shift or X" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Launch a missile" })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Enter" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Use a question door, pad or the reactor lock" })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "M" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Map" })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Esc or P" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Pause" })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Mouse" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Drag to look, quick tap to fire (or capture the mouse in Settings)" })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Touch" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: "Left stick moves, right stick looks, big buttons fire" })] })
			]
		})]
	});
}
function HowToPlayBody({ questions }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mn-howto",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "You fly a little ship through a mine. The tunnels twist up, down and round the corner, so use the map and the arrow." }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Find the keys." }), " A coloured key opens the door of the same colour. Fly near the door with the key and it opens by itself."] }),
				questions && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Answer the question doors." }),
					" Fly up to a purple door and press Enter. A right answer opens it. A wrong answer costs ",
					20,
					" shield and adds ",
					Math.round(6),
					" seconds, and you try again with a new question."
				] }),
				questions && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Number gates" }), " are question doors with numbers floating in front of them. Fly into the number that answers the question. You can still press Enter to answer in a pop-up instead."] }),
				questions && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Glowing pads" }), " give you a big refill when you answer two questions right. A wrong answer costs nothing, and you get five tries."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Shoot the robots" }), " with lasers (they use energy) and missiles. They are only machines."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Destroy the reactor." }),
					" It is the glowing orange ball in a cage, in the furthest room. ",
					questions && `It is locked inside a blue shell until you answer 3 questions right (fly close and press Enter). `,
					"Keep shooting it until it breaks (missiles hit hardest). Then an escape timer starts."
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Race back to the exit" }), " before the timer runs out."] })
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"If your shield runs out, your ship is rebuilt in the last room you were in and ",
				Math.round(20),
				" seconds are added to your time. You never lose your keys."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Your best time on each mine goes on your school’s board (names and avatars only). Finish a mine for the first time for ",
				2,
				" points, and beat your own best for ",
				1,
				" ",
				"point (once a day for each mine). Right answers earn no points, so there is no need to rush them."
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Feeling dizzy? Turn on Less motion in Settings, and slow down (in Easy, just let go of Go)." })
		]
	});
}
//#endregion
//#region src/games/mine/MinePlay.tsx
/**
* Mine Runner: the level picker and a run.
*
* The real game talks to the school's server (src/data/mine.ts): a counted dive starts there, every question is marked
* there, and a finished run is sent there to be replayed and kept. If the server can't be reached the mine can still be
* flown as practice and nothing counts. The phone preview (`trial`) never calls the server: its question doors and pads
* use trial questions made in the browser (trialMaths.ts), and best times stay on the device.
*/
var MineRun = (0, import_react.lazy)(() => __vitePreload(() => import("./MineRun-CCKokZ6n.js").then((m) => ({ default: m.MineRun })), __vite__mapDeps([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109]), import.meta.url));
var MEDAL_WORDS = {
	gold: "gold medal",
	silver: "silver medal",
	bronze: "bronze medal"
};
function Heading({ children }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => ref.current?.focus(), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
		ref,
		tabIndex: -1,
		children
	});
}
/**
* `trial` is for the stand-alone preview (no server): question doors and pads use trial questions made and marked in the
* browser, and nothing is sent anywhere.
*/
function MineScreens({ trial, onSaved, keysRef }) {
	const { profile } = useAuth();
	const player = profile?.id ?? "";
	const [prefs, setPrefs] = (0, import_react.useState)(() => loadPrefs(player));
	const [deviceBests, setDeviceBests] = (0, import_react.useState)(() => loadBests(player));
	const [serverBests, setServerBests] = (0, import_react.useState)(null);
	const [mathsSwitch, setMathsSwitch] = (0, import_react.useState)(null);
	const [run, setRun] = (0, import_react.useState)(null);
	useGameKeys(keysRef, !run);
	const [screen, setScreen] = (0, import_react.useState)("picker");
	const [boardFor, setBoardFor] = (0, import_react.useState)(LEVELS[0]);
	const [hard, setHard] = (0, import_react.useState)(false);
	const [starting, setStarting] = (0, import_react.useState)(null);
	const [notice, setNotice] = (0, import_react.useState)(null);
	function changePrefs(p) {
		setPrefs(p);
		savePrefs(p, player);
	}
	const reloadBests = () => {
		loadServerBests().then((b) => b && setServerBests(b));
	};
	(0, import_react.useEffect)(() => {
		if (trial) return;
		let current = true;
		fetchMineMaths().then((m) => current && setMathsSwitch(m));
		if (player && queuedRuns(player).length) flushRuns(player).then(() => current && reloadBests());
		else reloadBests();
		return () => {
			current = false;
		};
	}, [trial, player]);
	/** Does this pupil fly with maths? The teacher's switch decides, or the pupil does when the teacher lets them. */
	const wantsMaths = mathsSwitch === "on" ? true : mathsSwitch === "off" ? false : prefs.maths;
	const flight = prefs.scheme === "easy" ? "easy" : prefs.steady ? "steady" : "free";
	/** Starts a dive. Anything that isn't practice asks the server first. Returns when the dive screen is up (or the notice is). */
	async function dive(level, round) {
		if (trial || level.practice) {
			setRun({
				level,
				round,
				started: null
			});
			return;
		}
		setNotice(null);
		setStarting(level.id);
		let result = await startRun(level.id, flight, wantsMaths);
		if (!result.ok && (result.reason === "maths-off" || result.reason === "maths-on")) {
			setMathsSwitch(result.reason === "maths-off" ? "off" : "on");
			result = await startRun(level.id, flight, result.reason === "maths-on");
		}
		setStarting(null);
		if (result.ok) {
			setRun({
				level,
				round,
				started: result.run
			});
			return;
		}
		setRun(null);
		setNotice(result.reason === "offline" ? {
			text: result.message,
			practice: level
		} : { text: result.message });
	}
	if (run) {
		const index = LEVELS.findIndex((l) => l.id === baseOf(run.level).id);
		const following = index >= 0 && index < LEVELS.length - 1 ? LEVELS[index + 1] : null;
		const next = following && run.level.hard ? hardOf(following) : following;
		const serverBest = run.started ? serverBests?.[bestKey(run.level.id, run.started.maths)] ?? null : null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
			fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "mn-loading",
				children: "Loading the mine…"
			}),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MineRun, {
				level: run.level,
				prefs,
				onPrefs: changePrefs,
				player,
				trial,
				started: run.started,
				serverBest,
				onFinish: () => {
					if (trial) setDeviceBests(loadBests(player));
					else reloadBests();
					onSaved();
				},
				onAgain: () => dive(run.level, run.round + 1),
				onNext: next ? () => dive(next, 0) : null,
				onExit: () => setRun(null)
			}, `${run.level.id}-${run.round}`)
		});
	}
	if (screen === "howto" || screen === "controls") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mn-picker",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, { children: screen === "howto" ? "How to play Mine Runner" : "Controls" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mn-card",
				children: screen === "howto" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HowToPlayBody, { questions: true }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ControlsHelp, { easy: prefs.scheme === "easy" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "button button--play mn-btn",
				"data-key": "enter esc",
				onClick: () => setScreen("picker"),
				children: "Back to the mines"
			})
		]
	});
	if (screen === "board") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MineBoard, {
		level: boardFor,
		defaultMaths: wantsMaths,
		showMaths: mathsSwitch !== "off" && mathsSwitch !== "on",
		onBack: () => setScreen("picker")
	});
	const card = (base) => {
		const l = hard ? hardOf(base) : base;
		const bestSteps = trial ? deviceBests[l.id] : serverBests?.[bestKey(l.id, wantsMaths)];
		const medal = bestSteps !== void 0 ? medalFor(l.id, bestSteps) : null;
		const goals = MEDALS[l.id];
		const slot = base.id === PRACTICE.id ? 0 : LEVELS.findIndex((x) => x.id === base.id) + 1;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "mn-level",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mn-level__head",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: l.name }), !l.practice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mn-level__dots",
						role: "img",
						"aria-label": `Difficulty ${l.difficulty} out of 6`,
						children: ["●".repeat(l.difficulty), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "○".repeat(6 - l.difficulty)
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: l.blurb }),
				!l.practice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mn-level__best",
					children: bestSteps !== void 0 ? `${trial ? "Best on this device" : "Your best"}: ${formatClock(bestSteps)}${medal ? ` (${MEDAL_WORDS[medal]})` : ""}` : "No time yet"
				}),
				goals && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mn-hint",
					children: [
						"Medals: gold ",
						formatClock(goals.gold * 30),
						", silver ",
						formatClock(goals.silver * 30),
						", bronze ",
						formatClock(goals.bronze * 30)
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mn-level__actions",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "button button--play mn-btn",
						"data-key": slot < 9 ? String(slot + 1) : void 0,
						disabled: starting !== null,
						onClick: () => void dive(l, 0),
						children: [slot < 9 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyBadge, { k: String(slot + 1) }), starting === l.id ? "Starting…" : `Play ${l.name}`]
					}), !trial && !l.practice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light mn-btn",
						onClick: () => {
							setBoardFor(l);
							setScreen("board");
						},
						children: "School board"
					})]
				})
			]
		}, l.id);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mn-picker",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mn-picker__top",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heading, { children: "Mine Runner" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mn-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light mn-btn",
						onClick: () => setScreen("howto"),
						children: "How to play"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "button button--light mn-btn",
						onClick: () => setScreen("controls"),
						children: "Controls"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mn-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mn-intro",
						children: "Fly your ship down the mine, find the keys, blow up the reactor and race back to the exit. A wrecked ship is rebuilt a little way back. It never means game over."
					}),
					trial && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mn-trialnote",
						children: "Preview: question doors use trial questions, and nothing is sent to the school. Best times stay on this device."
					}),
					!trial && mathsSwitch === "choose" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mn-check",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: prefs.maths,
							onChange: (e) => changePrefs({
								...prefs,
								maths: e.target.checked
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Fly with maths questions ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("small", { children: "Question doors and power-up pads ask a maths question. Flights with and without maths have their own boards." })] })]
					}),
					!trial && mathsSwitch === "on" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mn-hint",
						children: "Your class flies with maths questions at the doors and pads."
					}),
					!trial && mathsSwitch === "off" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mn-hint",
						children: "Maths questions are switched off for your class, so the question doors are open."
					}),
					notice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mn-notice",
						role: "alert",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: notice.text }), notice.practice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "button button--light mn-btn",
							onClick: () => {
								setNotice(null);
								setRun({
									level: notice.practice,
									round: 0,
									started: null
								});
							},
							children: "Fly it as practice (nothing is saved)"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "mn-more",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", { children: "Settings" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsPanel, {
							prefs,
							onChange: changePrefs
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mn-subhead",
				children: "Start here"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mn-levels",
				children: card(PRACTICE)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "mn-subhead",
				children: "The mines"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mn-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mn-check",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: hard,
						onChange: (e) => setHard(e.target.checked)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Hard mode: more and tougher robots, fewer pick-ups, a shorter escape. It has its own times." })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mn-levels",
				children: LEVELS.map(card)
			})
		]
	});
}
function MineRoot({ trial }) {
	const [saves, setSaves] = (0, import_react.useState)(0);
	const keysRef = (0, import_react.useRef)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			ref: keysRef,
			style: { display: "contents" },
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MineScreens, {
				trial,
				onSaved: () => setSaves((n) => n + 1),
				keysRef
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrophyWonLine, {
			games: ["mine"],
			watch: saves || null,
			off: trial
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementPop, {
			games: ["mine"],
			watch: saves || null,
			off: trial
		})
	] });
}
var MinePlay = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MineRoot, { trial: false });
//#endregion
export { SHIP_RADIUS as A, MAX_RUN_STEPS as C, REACTOR_RADIUS as D, PICKUP_RADIUS as E, medalFor as F, TURN_UNIT as M, MinePlay, WALL_ASSIST_RANGE as N, ROBOTS as O, MEDALS as P, LASER_SPEED as S, MISSILE_SPLASH as T, EASY_MAX_SPEED as _, wantsLessMotion as a, EXIT_RADIUS as b, KEY_COLOURS as c, roomAt as d, AIM_ASSIST_COS as f, EASY_BRAKE_DRAG as g, EASY_AIM_COS as h, showTouchControls as i, STEADY_PITCH_LIMIT as j, ROLL_UNIT as k, makeLevel as l, DT as m, loadBests as n, withFinish as o, DRAG as p, saveBests as r, formatClock as s, SettingsPanel as t, reactorTargetId as u, EASY_TURN_UNIT as v, MISSILE_SPEED as w, KEY_RADIUS as x, ENERGY_REGEN as y };
