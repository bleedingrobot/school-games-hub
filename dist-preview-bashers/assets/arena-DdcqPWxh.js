import { r as ARENA } from "./consts-ByL4bmJI.js";
//#region src/games/boostball/engine/sim/arena.ts
var A = ARENA;
var CORNER_SUM = A.halfX + A.halfY - A.cornerCut;
var CR = A.cornerRadius;
var CORNER_ARCS = {
	r: CR,
	sideX: A.halfX - CR,
	sideY: CORNER_SUM - (A.halfX - CR) - CR * Math.SQRT2,
	endX: CORNER_SUM - (A.halfY - CR) - CR * Math.SQRT2,
	endY: A.halfY - CR
};
var { sideX: C1X, sideY: C1Y, endX: C2X, endY: C2Y } = CORNER_ARCS;
function quarter(a, b) {
	if (a < 0 || b < 0) {
		const da = a < 0 ? -a : 0;
		const db = b < 0 ? -b : 0;
		return Math.sqrt(da * da + db * db);
	}
	return -(a < b ? a : b);
}
function fillet(a, b, r) {
	if (a < r && b < r) {
		const u = r - a;
		const v = r - b;
		return r - Math.sqrt(u * u + v * v);
	}
	return a < b ? a : b;
}
function wallDistance(ax, ay, z) {
	let w;
	const v1x = ax - C1X, v1y = ay - C1Y;
	const v2x = ax - C2X, v2y = ay - C2Y;
	if (v1y > 0 && v1y < v1x) w = CR - Math.sqrt(v1x * v1x + v1y * v1y);
	else if (v2x > 0 && v2x < v2y) w = CR - Math.sqrt(v2x * v2x + v2y * v2y);
	else {
		w = A.halfX - ax;
		const corner = (CORNER_SUM - ax - ay) * Math.SQRT1_2;
		if (corner < w) w = corner;
	}
	const by = ay - A.halfY;
	const post = quarter(ax - A.goalHalfW, by);
	if (post < w) w = post;
	const bar = quarter(z - A.goalH, by);
	const back = A.halfY + A.goalDepth - ay;
	const goal = A.goalFillet > 0 ? fillet(bar, back, A.goalFillet) : Math.min(bar, back);
	if (goal < w) w = goal;
	return w;
}
function arenaDistance(x, y, z) {
	return fillet(fillet(wallDistance(x < 0 ? -x : x, y < 0 ? -y : y, z), z, A.filletFloor), A.height - z, A.filletCeil);
}
var H = .001;
function arenaNormal(x, y, z) {
	const nx = arenaDistance(x + H, y, z) - arenaDistance(x - H, y, z);
	const ny = arenaDistance(x, y + H, z) - arenaDistance(x, y - H, z);
	const nz = arenaDistance(x, y, z + H) - arenaDistance(x, y, z - H);
	const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
	if (l < 1e-12) return {
		x: 0,
		y: 0,
		z: 1
	};
	return {
		x: nx / l,
		y: ny / l,
		z: nz / l
	};
}
function arenaRaycast(origin, dir, maxDist, skin = 0) {
	let t = 0;
	if (arenaDistance(origin.x, origin.y, origin.z) - skin <= 0) return {
		t: 0,
		point: {
			x: origin.x,
			y: origin.y,
			z: origin.z
		},
		normal: arenaNormal(origin.x, origin.y, origin.z)
	};
	for (let i = 0; i < 48; i++) {
		const px = origin.x + dir.x * t;
		const py = origin.y + dir.y * t;
		const pz = origin.z + dir.z * t;
		const d = arenaDistance(px, py, pz) - skin;
		if (d < 1e-5) return {
			t,
			point: {
				x: px,
				y: py,
				z: pz
			},
			normal: arenaNormal(px, py, pz)
		};
		t += d;
		if (t > maxDist) return null;
	}
	if (t <= maxDist) {
		const px = origin.x + dir.x * t;
		const py = origin.y + dir.y * t;
		const pz = origin.z + dir.z * t;
		return {
			t,
			point: {
				x: px,
				y: py,
				z: pz
			},
			normal: arenaNormal(px, py, pz)
		};
	}
	return null;
}
//#endregion
export { arenaRaycast as i, arenaDistance as n, arenaNormal as r, CORNER_ARCS as t };
