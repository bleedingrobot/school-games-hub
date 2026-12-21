var DT = 1 / 30;
var START_X = 3.5;
var START_Z = .5;
/** How tall the blocks are: `1`, `2` and `3` in a road. */
var BLOCK_HEIGHTS = {
	"1": .5,
	"2": .75,
	"3": 1
};
/** A floor tile is a slab this thick (its top is at height 0). */
var FLOOR_THICKNESS = .25;
/** A tunnel (data cable) has a roof this high, this thick: jump inside and you bump your head. */
var TUNNEL_ROOF = 1.2;
var TUNNEL_ROOF_THICKNESS = .2;
/** Below this speed braking is gentler (this share of BRAKE), so a racer never stalls by accident. */
var LOW_SPEED = 2.5;
var LOW_BRAKE_SHARE = .4;
/**
* Steering, lanes a second at top speed (OpenRoads' grip plus 20% for kids). Sideways speed grows with forward
* speed, from TURN_AT_REST of it when stopped, so a stopped racer can still edge sideways.
*/
var TURN_RATE = 3.6;
var TURN_AT_REST = .4;
/** Gravity per world, units a second each second (world 1 a little lighter for longer hang time). */
var GRAVITY = {
	motherboard: 16,
	graphics: 18,
	memory: 26,
	cloud: 11,
	quantum: 9
};
/** Clip a block's corner and you are pushed sideways this far instead of stopping. */
var WALL_NUDGE = .25;
/** Steering into a block's side costs this much speed each step you scrape it. */
var SCRAPE_SLOW = .4;
/** Half the racer's width: it checks for floor this far either side, for the ledge slip. */
var HALF_WIDTH = .3;
var BOUNCE_MIN = 4.5;
var BOUNCE = .5;
/**
* Battery drain by speed. A road's `battery` is how many seconds it lasts at top speed; slower driving drains it
* by this mix of the speed share and its square, so a careful racer goes further on one charge.
*/
var BATTERY_LINEAR = .25;
var BATTERY_SQUARED = .75;
/** A road's `signal` is how many seconds it lasts; it drains with time whatever you do. */
/** Auto-Pilot: when a jump would miss, it tries changing steering, then speed, by these shares until it would land. */
var AUTO_PILOT_TRIES = [
	.1,
	.2,
	.3,
	.4,
	.5,
	.6
];
/** It checks once a jump, when the upward speed has dropped to this share of the jump speed. */
var AUTO_PILOT_AT = .4;
/** A data gate has this many signed lanes. */
var GATE_LANES = {
	min: 2,
	max: 4
};
/** A port answered wrong (or not answered) refills to this share of FULL; a right answer to all of it. */
var HALF_REFILL = .5;
//#endregion
//#region shared/circuit/road.ts
/**
* Circuit Racer's road format (docs/CIRCUIT-PLAN.md, section 3): our own text grid.
*
* A road is a list of rows, the start first. Each row is 7 letters, one per lane, left to right:
*
*   .  gap (nothing)          g  cooling gel (slippery: no steering)
*   -  plain trace            +  recharge port (full battery and signal)
*   >  overclock (speed up)   1 2 3  blocks, 0.5 / 0.75 / 1.0 high
*   r  resistor (slow down)   t  tunnel (a data cable: floor with a roof)
*   x  short circuit (boom)   ?  data gate lane (from world 2)
*
* A row may end with ` xN` to repeat it N times (`"--...-- x6"`), so long straight bits stay short in a PR.
* Each road also sets its own gravity, battery (seconds at top speed) and signal (seconds).
*
* Maths spots (Stage 3): a run of rows with `+` is one recharge port; a run of rows with `?` is one data gate, and the
* lanes with `?` in its first row (the split row) are its signed lanes, left to right (2 to 4). Every port and gate asks
* one question, so they are at least QUESTION_GAP rows apart, and no short-circuit tile sits near a gate.
*
* Checkpoints (Stage 4): a row ending with ` @` puts a checkpoint on its first row. Roads over a minute have them: crash or
* fall after one and the racer restarts there (physics.ts), on the plain trace nearest the middle.
*/
var CELLS = ".->rxg+123t?";
var ROW = /^([.\->rxg+123t?]{7})(?: x([1-9]\d{0,3}))?( @)?$/;
/** Reads a road, or throws with the row that is wrong. */
function parseRoad(def) {
	let cells = "";
	const checkpoints = [];
	def.rows.forEach((text, i) => {
		const m = ROW.exec(text);
		if (!m) throw new Error(`${def.id}: row ${i + 1} "${text}" is not 7 road letters (${CELLS}), with an optional " xN" and " @"`);
		if (m[3]) {
			if (!m[1].includes("-")) throw new Error(`${def.id}: the checkpoint on row ${i + 1} needs a plain trace to restart on`);
			checkpoints.push(cells.length / 7);
		}
		cells += m[1].repeat(m[2] ? Number(m[2]) : 1);
	});
	if (cells.length === 0) throw new Error(`${def.id}: no rows`);
	const length = cells.length / 7;
	const rowHas = (row, cell) => cells.slice(row * 7, row * 7 + 7).includes(cell);
	const spots = (cell) => {
		const list = [];
		const at = [];
		for (let row = 0; row < length; row++) if (!rowHas(row, cell)) at.push(-1);
		else {
			if (row === 0 || !rowHas(row - 1, cell)) list.push({
				first: row,
				last: row
			});
			list[list.length - 1].last = row;
			at.push(list.length - 1);
		}
		return {
			list,
			at
		};
	};
	const p = spots("+");
	const g = spots("?");
	const gates = g.list.map((spot) => ({
		...spot,
		lanes: [...Array(7).keys()].filter((lane) => cells[spot.first * 7 + lane] === "?")
	}));
	const road = {
		def,
		length,
		cells,
		ports: p.list,
		gates,
		portAt: p.at,
		gateAt: g.at,
		checkpoints
	};
	checkMathsSpots(road);
	return road;
}
/** Throws if the ports and gates break the rules: one question at a time, 2 to 4 signed lanes, no short circuits near a gate. */
function checkMathsSpots(road) {
	const id = road.def.id;
	const all = [...road.ports, ...road.gates].sort((a, b) => a.first - b.first);
	for (let i = 1; i < all.length; i++) if (all[i].first - all[i - 1].last - 1 < 8) throw new Error(`${id}: rows ${all[i - 1].last + 1} and ${all[i].first + 1} are two questions less than 8 rows apart`);
	for (const gate of road.gates) {
		if (gate.lanes.length < GATE_LANES.min || gate.lanes.length > GATE_LANES.max) throw new Error(`${id}: the gate at row ${gate.first + 1} needs ${GATE_LANES.min} to ${GATE_LANES.max} lanes`);
		for (let row = Math.max(0, gate.first - 24); row <= gate.last; row++) if (road.cells.slice(row * 7, row * 7 + 7).includes("x")) throw new Error(`${id}: a short circuit at row ${row + 1} is too near the gate at row ${gate.first + 1}`);
	}
}
/** Where a racer restarts at a checkpoint row: the plain-trace lane nearest the middle (left first). */
function restartLane(road, row) {
	for (const d of [
		0,
		-1,
		1,
		-2,
		2,
		-3,
		3
	]) if (cellAt(road, 3 + d, row) === "-") return 3 + d;
	return 3;
}
/** The cell in a lane and row. Outside the road (either side, before the start, after the end) is a gap. */
function cellAt(road, lane, row) {
	if (lane < 0 || lane >= 7 || row < 0 || row >= road.length) return ".";
	return road.cells[row * 7 + lane];
}
/** The height of a block cell's top, or 0 for a floor tile, or null for a gap. */
function topOf(cell) {
	if (cell === ".") return null;
	if (cell === "1" || cell === "2" || cell === "3") return BLOCK_HEIGHTS[cell];
	return 0;
}
/** True if a whole row is gap (the gaps a guided go bridges; a gap beside a trace is just the road's edge). */
var gapRow = (road, row) => row >= 0 && row < road.length && road.cells.slice(row * 7, row * 7 + 7) === ".".repeat(7);
/** The gap runs (first and last row of each run of whole-gap rows), in road order. */
function gapRuns(road) {
	const runs = [];
	for (let row = 0; row < road.length; row++) {
		if (!gapRow(road, row)) continue;
		if (gapRow(road, row - 1)) runs[runs.length - 1].last = row;
		else runs.push({
			first: row,
			last: row
		});
	}
	return runs;
}
var bridged = /* @__PURE__ */ new WeakMap();
/**
* The road with every whole-gap row before `upTo` bridged with plain trace, in the lanes of the last real row before the
* gap (so the bridge carries on the road's shape). Read once per road and `upTo`.
*/
function bridgedRoad(road, upTo) {
	let byEnd = bridged.get(road);
	if (!byEnd) bridged.set(road, byEnd = /* @__PURE__ */ new Map());
	let out = byEnd.get(upTo);
	if (out) return out;
	const cells = road.cells.split("");
	let shape = "-".repeat(7);
	for (let row = 0; row < Math.min(upTo, road.length); row++) {
		const text = road.cells.slice(row * 7, row * 7 + 7);
		if (!gapRow(road, row)) {
			shape = text;
			continue;
		}
		for (let lane = 0; lane < 7; lane++) if (shape[lane] !== ".") cells[row * 7 + lane] = "-";
	}
	out = {
		...road,
		cells: cells.join("")
	};
	byEnd.set(upTo, out);
	return out;
}
/**
* After the guided go's first jump at `row`: the bridges left (rows before the returned row). A bridge the racer is on stays
* (the rest of its run too); every gap after it is real.
*/
function bridgesAfterJump(road, row) {
	const run = gapRuns(road).find((r) => row >= r.first && row <= r.last);
	return run ? run.last + 1 : Math.max(1, row + 1);
}
//#endregion
export { START_X as C, TURN_AT_REST as D, TUNNEL_ROOF_THICKNESS as E, TURN_RATE as O, SCRAPE_SLOW as S, TUNNEL_ROOF as T, GRAVITY as _, parseRoad as a, LOW_BRAKE_SHARE as b, AUTO_PILOT_AT as c, BATTERY_SQUARED as d, BLOCK_HEIGHTS as f, FLOOR_THICKNESS as g, DT as h, gapRuns as i, WALL_NUDGE as k, AUTO_PILOT_TRIES as l, BOUNCE_MIN as m, bridgesAfterJump as n, restartLane as o, BOUNCE as p, cellAt as r, topOf as s, bridgedRoad as t, BATTERY_LINEAR as u, HALF_REFILL as v, START_Z as w, LOW_SPEED as x, HALF_WIDTH as y };
