import { t as seeded } from "./seededRandom-BjQa-DaJ.js";
import { C as GIRDER_SLOW, Ct as steps, F as MUD_MAX_STEPS, G as OWN_SAFE_STEPS, I as MUD_MIN_STEPS, J as PICKUP_RESPAWN_STEPS, N as MISSILE_LIFE_STEPS, O as HOOK_STEPS, P as MISSILE_TURN, Q as ROULETTE_STEPS, St as sin, T as GIRDER_WARN_STEPS, U as OIL_SLOW, V as OIL_LIFE_STEPS, W as OIL_SLOW_STEPS, _ as DRONE_SLOW, _t as TURBO_STEPS, d as COUNTDOWN_STEPS, et as SAFE_STEPS, g as DRONE_LIFE_STEPS, h as CRUSH_SLOW_STEPS, i as BOOST_FADE_STEPS, it as SKIP_STEPS, m as CRUSH_SLOW, mt as SPIN_STEPS, n as ARMOUR_STEPS, p as CRUSHER_STEPS, r as BALL_LIFE_STEPS, tt as SCRAMBLE_STEPS, u as CLASSES, v as DRONE_SLOW_STEPS, w as GIRDER_SLOW_STEPS, x as EMP_SLOW, xt as cos, y as DT, z as NO_HOMING_STEPS } from "./config-g9syuZYi.js";
//#region shared/iron/track.ts
/**
* An Iron Thunder track for physics is a simple shape (docs/IRON-PLAN.md, section 2): a closed centre line of points
* with a width each side, banking and height, marked spans for a jump ramp and its pit, boost pads, nitro cans, and a
* handful of box and circle obstacles. Cars only ever touch these, never the 3D scenery.
*
* Coordinates: x and z on the ground, y up, metres. A car's heading h points along (cos h, sin h); its right is
* (−sin h, cos h), so steering right makes h bigger. A point's `d` is how far right of the centre line it is.
*/
/** The rough strip between the tarmac's edge and the wall, m. */
var VERGE = 2.5;
/** About this far between centre-line samples, m. */
var SPACING = 2;
/** Catmull-Rom between b and c. */
var cr = (a, b, c, d, t) => .5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
function buildTrack(def) {
	const P = def.points;
	const m = P.length;
	const get = (k) => P[(k % m + m) % m];
	const xs = [];
	const zs = [];
	const hs = [];
	const ws = [];
	const bs = [];
	const cpIndex = [];
	for (let k = 0; k < m; k++) {
		const [a, b, c, d] = [
			get(k - 1),
			get(k),
			get(k + 1),
			get(k + 2)
		];
		const ex = c[0] - b[0];
		const ez = c[1] - b[1];
		const n = Math.max(2, Math.ceil(Math.sqrt(ex * ex + ez * ez) / SPACING));
		cpIndex.push(xs.length);
		for (let j = 0; j < n; j++) {
			const t = j / n;
			xs.push(cr(a[0], b[0], c[0], d[0], t));
			zs.push(cr(a[1], b[1], c[1], d[1], t));
			hs.push(cr(a[2] ?? 0, b[2] ?? 0, c[2] ?? 0, d[2] ?? 0, t));
			ws.push((b[3] ?? def.width) * (1 - t) + (c[3] ?? def.width) * t);
			bs.push((b[4] ?? 0) * (1 - t) + (c[4] ?? 0) * t);
		}
	}
	const n = xs.length;
	const T = {
		id: def.id,
		name: def.name,
		x: Float64Array.from(xs),
		z: Float64Array.from(zs),
		h: Float64Array.from(hs),
		w: Float64Array.from(ws),
		bank: Float64Array.from(bs),
		dx: new Float64Array(n),
		dz: new Float64Array(n),
		len: new Float64Array(n),
		s: new Float64Array(n),
		pit: new Uint8Array(n),
		wall: new Uint8Array(n).fill(1),
		ramp: new Uint8Array(n),
		n,
		length: 0,
		cpIndex,
		boxes: [],
		circles: [],
		cans: [],
		crates: [],
		pads: [],
		hazards: [],
		wet: !!def.wet,
		dust: !!def.dust,
		shortFrom: -1,
		shortTo: -1
	};
	let s = 0;
	for (let i = 0; i < n; i++) {
		const j = (i + 1) % n;
		const ex = T.x[j] - T.x[i];
		const ez = T.z[j] - T.z[i];
		const l = Math.sqrt(ex * ex + ez * ez);
		T.dx[i] = ex / l;
		T.dz[i] = ez / l;
		T.len[i] = l;
		T.s[i] = s;
		s += l;
	}
	T.length = s;
	const sOf = (p) => (T.s[cpIndex[p.cp % m]] + p.at + s) % s;
	const sampleAt = (dist) => {
		let i = 0;
		while (i < n - 1 && T.s[i + 1] <= dist) i++;
		return i;
	};
	const worldAt = (dist, lat) => {
		const i = sampleAt(dist);
		const t = (dist - T.s[i]) / T.len[i];
		const cx = T.x[i] + T.dx[i] * T.len[i] * t;
		const cz = T.z[i] + T.dz[i] * T.len[i] * t;
		return {
			x: cx - T.dz[i] * lat,
			z: cz + T.dx[i] * lat,
			i,
			ax: T.dx[i],
			az: T.dz[i]
		};
	};
	for (const j of def.jumps ?? []) {
		const s0 = sOf(j);
		for (let i = 0; i < n; i++) {
			const along = (T.s[i] - s0 + s) % s;
			if (along <= j.rise) {
				T.h[i] += j.height * along / j.rise;
				T.ramp[i] = 1;
			} else if (along <= j.rise + j.gap) {
				T.h[i] += j.height;
				T.pit[i] = 1;
			}
		}
	}
	for (const o of def.open ?? []) {
		const s0 = sOf(o);
		for (let i = 0; i < n; i++) if ((T.s[i] - s0 + s) % s <= o.length) T.wall[i] = 0;
	}
	for (const p of def.pads ?? []) {
		const s0 = sOf(p);
		const from = sampleAt(s0);
		const to = Math.max(from + 1, sampleAt((s0 + p.length) % s));
		T.pads.push({
			from,
			to,
			dMin: (p.lat ?? 0) - p.half,
			dMax: (p.lat ?? 0) + p.half
		});
	}
	for (const c of def.cans ?? []) {
		const w = worldAt(sOf(c), c.lat ?? 0);
		T.cans.push({
			x: w.x,
			z: w.z,
			y: T.h[w.i] + (c.lat ?? 0) * T.bank[w.i],
			big: !!c.big
		});
	}
	for (const row of def.crates ?? []) {
		const at = sOf(row);
		const half = T.w[sampleAt(at)] - 1.5;
		for (let q = 0; q < row.count; q++) {
			const lat = (row.lat ?? 0) + (row.count === 1 ? 0 : -half + 2 * half * q / (row.count - 1));
			const w = worldAt(at, lat);
			T.crates.push({
				x: w.x,
				z: w.z,
				y: T.h[w.i] + lat * T.bank[w.i]
			});
		}
	}
	for (const b of def.boxes ?? []) {
		const w = worldAt(sOf(b), b.lat ?? 0);
		T.boxes.push({
			x: w.x,
			z: w.z,
			ax: w.ax,
			az: w.az,
			halfWidth: b.halfWidth,
			halfLength: b.halfLength,
			height: b.height,
			kind: b.kind
		});
	}
	for (const c of def.circles ?? []) {
		const w = worldAt(sOf(c), c.lat ?? 0);
		T.circles.push({
			x: w.x,
			z: w.z,
			r: c.r,
			kind: c.kind
		});
	}
	for (const h of def.hazards ?? []) {
		const s0 = sOf(h);
		const from = sampleAt(s0);
		const to = Math.max(from + 1, sampleAt((s0 + h.length) % s));
		const mid = worldAt((s0 + h.length / 2) % s, h.lat ?? 0);
		T.hazards.push({
			kind: h.kind,
			from,
			to,
			dMin: (h.lat ?? 0) - h.half,
			dMax: (h.lat ?? 0) + h.half,
			x: mid.x,
			z: mid.z,
			y: T.h[mid.i],
			ax: mid.ax,
			az: mid.az,
			period: h.period,
			on: h.on,
			power: h.power ?? 0,
			length: h.length
		});
	}
	if (def.shortcut) {
		T.shortFrom = sampleAt(sOf(def.shortcut));
		T.shortTo = sampleAt((sOf(def.shortcut) + def.shortcut.length) % s);
	}
	return T;
}
/**
* Where a point is on the track, walking from the last known sample `hint` (a few steps at most, since a car moves well
* under one sample a step). Pure + − × ÷.
*/
function locate(T, x, z, hint) {
	let i = (hint % T.n + T.n) % T.n;
	let t = 0;
	for (let k = 0; k < 12; k++) {
		t = ((x - T.x[i]) * T.dx[i] + (z - T.z[i]) * T.dz[i]) / T.len[i];
		if (t > 1) i = (i + 1) % T.n;
		else if (t < 0) i = (i - 1 + T.n) % T.n;
		else break;
	}
	if (t < 0) t = 0;
	else if (t > 1) t = 1;
	const d = -(x - T.x[i]) * T.dz[i] + (z - T.z[i]) * T.dx[i];
	const j = (i + 1) % T.n;
	const ground = T.pit[i] ? null : T.h[i] + (T.h[j] - T.h[i]) * t + d * (T.bank[i] + (T.bank[j] - T.bank[i]) * t);
	return {
		i,
		s: T.s[i] + T.len[i] * t,
		d,
		ground
	};
}
/** A sample's centre moved `d` right: the spot (and ground height) the tow crane drops a car on. */
function spotAt(T, i, d) {
	return {
		x: T.x[i] - T.dz[i] * d,
		z: T.z[i] + T.dx[i] * d,
		y: T.h[i] + d * T.bank[i]
	};
}
/** A heading along sample i's direction, from + − × ÷ only (an angle from a direction without Math.atan2). */
function headingOf(T, i) {
	return atan2(T.dz[i], T.dx[i]);
}
/** atan2 from + − × ÷ and sqrt, good to about 1e-10 (Math.atan2 may differ between browsers). */
function atan2(y, x) {
	if (x === 0 && y === 0) return 0;
	const ax = x < 0 ? -x : x;
	const ay = y < 0 ? -y : y;
	let q = ax >= ay ? ay / ax : ax / ay;
	q = q / (1 + Math.sqrt(1 + q * q));
	q = q / (1 + Math.sqrt(1 + q * q));
	const q2 = q * q;
	let sum = 0;
	let term = q;
	for (let k = 0; k < 12; k++) {
		sum += term / (2 * k + 1);
		term *= -q2;
	}
	let a = 4 * sum;
	if (ay > ax) a = Math.PI / 2 - a;
	if (x < 0) a = Math.PI - a;
	return y < 0 ? -a : a;
}
/** Seconds a crate's answer adds to the clock. */
var SALVAGE_TIME = {
	triple: 10,
	right: 5,
	plain: 3,
	wrong: 0,
	skip: -10
};
function newSalvage(w, seed) {
	const T = w.track;
	const rand = seeded(seed ^ 23066);
	const bolts = [];
	for (let b = 0; b < 12; b++) {
		const along = .06 + .9 * (b + .2 + rand() * .6) / 12;
		const i = Math.min(T.n - 1, Math.floor(along * T.n));
		const p = spotAt(T, i, (rand() * 2 - 1) * T.w[i] * (b % 3 === 0 ? .75 : .45));
		bolts.push({
			x: p.x,
			y: p.y,
			z: p.z,
			got: -1
		});
	}
	return {
		bolts,
		ends: COUNTDOWN_STEPS + 2700
	};
}
/** A crate's answer landed: time on the clock instead of a weapon. */
function salvageArm(w, k, kind, ev) {
	const S = w.salvage;
	if (!S) return;
	const add = SALVAGE_TIME[kind];
	S.ends += add * 30;
	const c = w.cars[k];
	ev.push({
		kind: "time",
		car: k,
		x: c.x,
		z: c.z,
		power: add
	});
}
/** Once a step: bolts picked up, and the end (all found, or the clock). */
function stepSalvage(w, ev) {
	const S = w.salvage;
	if (!S) return;
	for (let k = 0; k < w.cars.length; k++) {
		const c = w.cars[k];
		if (c.finished >= 0) continue;
		for (const b of S.bolts) {
			if (b.got >= 0) continue;
			const dx = c.x - b.x;
			const dz = c.z - b.z;
			if (dx * dx + dz * dz >= 2.6 * 2.6 || Math.abs(c.y - b.y) > 3) continue;
			b.got = w.step;
			ev.push({
				kind: "bolt",
				car: k,
				x: b.x,
				z: b.z,
				power: boltsFound(S)
			});
		}
		if (boltsFound(S) === S.bolts.length || w.step >= S.ends) {
			c.finished = w.step;
			ev.push({
				kind: "finish",
				car: k,
				x: c.x,
				z: c.z
			});
		}
	}
}
var boltsFound = (S) => S.bolts.filter((b) => b.got >= 0).length;
/** Seconds left on the clock. */
var salvageLeft = (S, step) => Math.max(0, Math.ceil((S.ends - step) / 30));
//#endregion
//#region shared/iron/arena.ts
/**
* Iron Thunder's arena modes (docs/IRON-PLAN.md, section 6; Stages 7 and 7b): Demolition Derby, Free-for-all and Flag Raid,
* played on the race tracks (each circuit is the arena) for 3 minutes with the arena weapon odds.
*
* - Demolition Derby: 3 lives; every weapon hit that lands costs one; no lives left = out (pulled off by the tow crane).
*   Last car running wins; else, at the whistle, most lives, then most hits landed.
* - Free-for-all: +1 for each hit you land on another car, −1 for hitting yourself; most points wins.
* - Flag Raid: two teams (grid order: even cars Red, odd cars Blue; solo, you are Red). Each team's flag sits at its base
*   (Red's a quarter of the way round, Blue's three quarters). Drive through their base to take their flag, then through
*   your own to score (your own flag needn't be home: on a loop both teams carry at once, so that rule only stalled
*   games). A hit on the carrier, or the tow crane, sends the flag home. Teammates' weapons don't hit each other.
*
* Everything that changes a score is a **claim** ([kind, car, arg, step]: a hit that landed, a flag taken, a flag home),
* and `arenaClaim` applies one to the score. Solo, the engine makes and applies claims inside the step, so the server's
* replay scores a game exactly. Live (Stage 7b), each device claims only for the cars it drives and sends them to the room
* (shared/iron/room.ts), which applies them in the order they come and passes on the ones that count; every device then
* applies those, in that order, so every scoreboard agrees. The room's final order is what the server pays out on.
*
* A car hit again within GRACE_STEPS of a counted hit doesn't count again (one weapon, one hit).
* Imports only types from physics.ts (physics.ts and items.ts call in here).
*/
var ARENA_MODES = [
	"derby",
	"ffa",
	"flag"
];
var isArenaMode = (m) => typeof m === "string" && ARENA_MODES.includes(m);
var GRACE_STEPS = 90;
var TEAM_NAMES = ["Red", "Blue"];
var arenaEnds = () => COUNTDOWN_STEPS + 5400;
/** A fresh score for `n` cars (`L`: the lap length, for Flag Raid's bases; `s`: where each car starts along the lap). */
function freshArena(mode, n, L = 0, s = []) {
	return {
		mode,
		ends: arenaEnds(),
		lives: Array.from({ length: n }, () => mode === "derby" ? 3 : 0),
		pts: Array.from({ length: n }, () => 0),
		caps: Array.from({ length: n }, () => 0),
		team: Array.from({ length: n }, (_, k) => k % 2),
		grace: Array.from({ length: n }, () => 0),
		outAt: Array.from({ length: n }, () => -1),
		lastS: Array.from({ length: n }, (_, k) => s[k] ?? 0),
		base: [L * .25, L * .75],
		flag: [-1, -1],
		score: [0, 0]
	};
}
var newArena = (mode, w) => freshArena(mode, w.cars.length, w.track.length, w.cars.map((c) => c.s));
/** Teammates in Flag Raid: their weapons pass each other by. */
function friendly(w, a, b) {
	const A = w.arena;
	return !!A && A.mode === "flag" && a !== b && A.team[a] === A.team[b];
}
/** Cars still running (Derby). */
var running = (A) => A.outAt.filter((x) => x < 0).length;
/** Applies one claim to the score: what it did ([] = it didn't count). The room and every device run exactly this. */
function arenaClaim(A, [kind, car, arg, step]) {
	const n = A.team.length;
	if (!(car >= 0 && car < n) || !(step <= A.ends) || A.outAt[car] >= 0) return [];
	if (A.mode === "derby" && running(A) <= 1) return [];
	const out = [];
	if (kind === 0) {
		const owner = arg;
		if (!(owner >= 0 && owner < n) || step < A.grace[car]) return [];
		if (A.mode === "flag" && owner !== car && A.team[owner] === A.team[car]) return [];
		A.grace[car] = step + GRACE_STEPS;
		if (A.mode === "ffa") {
			A.pts[owner] += owner === car ? -1 : 1;
			out.push({
				kind: "score",
				car: owner,
				power: A.pts[owner]
			});
			return out;
		}
		if (owner !== car) A.pts[owner]++;
		if (A.mode === "flag") {
			for (let t = 0; t < 2; t++) {
				if (A.flag[t] !== car) continue;
				A.flag[t] = -1;
				out.push({
					kind: "flag-drop",
					car,
					power: t
				});
			}
			if (owner !== car) out.push({
				kind: "score",
				car: owner,
				power: A.pts[owner]
			});
			return out;
		}
		A.lives[car]--;
		out.push({
			kind: "life",
			car,
			power: A.lives[car]
		});
		if (A.lives[car] > 0) return out;
		A.outAt[car] = step;
		out.push({
			kind: "out",
			car,
			power: running(A) + 1
		});
		if (running(A) === 1) out.push({
			kind: "last",
			car: A.outAt.findIndex((x) => x < 0),
			power: 1
		});
		return out;
	}
	if (A.mode !== "flag" || kind !== 1 && kind !== 2) return [];
	const mine = A.team[car];
	const theirs = 1 - mine;
	if (kind === 1) {
		if (A.flag[theirs] !== -1) return [];
		A.flag[theirs] = car;
		return [{
			kind: "flag-take",
			car,
			power: theirs
		}];
	}
	if (A.flag[theirs] !== car) return [];
	A.flag[theirs] = -1;
	A.score[mine]++;
	A.caps[car]++;
	return [{
		kind: "flag-score",
		car,
		power: mine
	}];
}
/** A claim's effects on the race: a Derby car out stops (its finish is when it went); the last one running wins. */
function applyEffects(w, fx, step, ev) {
	for (const f of fx) {
		const c = w.cars[f.car];
		if (!c) continue;
		if (f.kind === "out") {
			c.out = true;
			c.finished = step;
			c.slide = 0;
			c.speed = 0;
		}
		if (f.kind === "last") {
			if (c.finished < 0) c.finished = step;
			ev.push({
				kind: "finish",
				car: f.car,
				x: c.x,
				z: c.z
			});
			continue;
		}
		ev.push({
			kind: f.kind,
			car: f.car,
			x: c.x,
			z: c.z,
			power: f.power
		});
	}
}
/**
* A claim made on this device: solo, applied at once; live, kept to send to the room (live.ts LiveWorld.claims) and
* applied when the room passes it on.
*/
function claim(w, c, ev) {
	if (w.live) {
		(w.live.claims ??= []).push(c);
		return;
	}
	applyEffects(w, arenaClaim(w.arena, c), w.step, ev);
}
/** Car `owner`'s weapon has just landed on car `victim` (items.ts; live: only ever on a car this device drives). */
function arenaHit(w, victim, owner, ev) {
	const c = w.cars[victim];
	if (!w.arena || c.out || c.finished >= 0) return;
	claim(w, [
		0,
		victim,
		owner,
		w.step
	], ev);
}
/** Did a car go forward from `from` to `to` (along a lap of length L) through the point `at`? */
function crossed(from, to, at, L) {
	let d = to - from;
	if (d < -L / 2) d += L;
	if (d <= 0 || d > L / 2) return false;
	const gap = ((at - from) % L + L) % L;
	return gap > 0 && gap <= d;
}
/** Once a step, after the weapons: Flag Raid's takes and scores (live: for the cars this device drives), and the whistle. */
function stepArena(w, ev) {
	const A = w.arena;
	if (!A) return;
	const L = w.track.length;
	if (A.mode === "flag") for (let k = 0; k < w.cars.length; k++) {
		const c = w.cars[k];
		const from = A.lastS[k];
		A.lastS[k] = c.s;
		if (w.live && !w.live.mine[k]) continue;
		if (c.out || c.finished >= 0) continue;
		const mine = A.team[k];
		const theirs = 1 - mine;
		if (c.tow > 0) {
			if (A.flag[theirs] === k && w.step >= A.grace[k]) claim(w, [
				0,
				k,
				k,
				w.step
			], ev);
			continue;
		}
		if (A.flag[theirs] === -1 && crossed(from, c.s, A.base[theirs], L)) claim(w, [
			1,
			k,
			0,
			w.step
		], ev);
		else if (A.flag[theirs] === k && crossed(from, c.s, A.base[mine], L)) claim(w, [
			2,
			k,
			0,
			w.step
		], ev);
	}
	if (w.step === A.ends) for (let k = 0; k < w.cars.length; k++) {
		const c = w.cars[k];
		if (c.finished >= 0) continue;
		c.finished = w.step;
		ev.push({
			kind: "finish",
			car: k,
			x: c.x,
			z: c.z
		});
	}
}
/** The sort keys of car k (bigger first). Derby: running beats out, of two out the one that lasted longer, then lives, then hits. */
function keys(A, k) {
	if (A.mode === "derby") return [
		A.outAt[k] < 0 ? 1 : 0,
		A.outAt[k] < 0 ? 0 : A.outAt[k],
		A.lives[k],
		A.pts[k]
	];
	if (A.mode === "ffa") return [A.pts[k]];
	const t = A.team[k];
	return [
		A.score[t] - A.score[1 - t],
		A.caps[k],
		A.pts[k]
	];
}
/** Is car a ahead of car b in an arena game? Ties go to the lower car number. */
function arenaAheadOf(A, a, b) {
	const ka = keys(A, a);
	const kb = keys(A, b);
	for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i]) return ka[i] > kb[i];
	return a < b;
}
/** places.ts: an arena game's order. */
var arenaAhead = (w, a, b) => arenaAheadOf(w.arena, a, b);
/** Car numbers from first to last. */
var arenaOrder = (A) => A.team.map((_, k) => k).sort((a, b) => a === b ? 0 : arenaAheadOf(A, a, b) ? -1 : 1);
/** Seconds left on the clock. */
var arenaLeft = (A, step) => Math.max(0, Math.ceil((A.ends - step) / 30));
//#endregion
//#region shared/iron/places.ts
/**
* Who is ahead of whom (docs/IRON-PLAN.md, sections 2 and 3): places for the results and the weapon odds. Kept apart from
* physics.ts so items.ts can use it without the two files importing each other.
*/
/** How far round the race a car is (for places): laps done × lap length + distance into this lap. */
function progressOf(c, T) {
	const behind = c.cps === 0 && c.s > T.length * .75;
	return c.lap * T.length + (behind ? c.s - T.length : c.s);
}
/** Is car a ahead of car b? Finished cars by when they finished, then by how far round; ties go to the lower number. */
function isAhead(w, a, b) {
	if (w.arena) return arenaAhead(w, a, b);
	const A = w.cars[a];
	const B = w.cars[b];
	if (A.out || B.out) {
		if (!B.out) return false;
		if (!A.out) return true;
		return A.finished > B.finished || A.finished === B.finished && a < b;
	}
	if (A.finished >= 0 || B.finished >= 0) {
		if (A.finished < 0) return false;
		if (B.finished < 0) return true;
		return A.finished < B.finished || A.finished === B.finished && a < b;
	}
	const pa = progressOf(A, w.track);
	const pb = progressOf(B, w.track);
	return pa > pb || pa === pb && a < b;
}
/** Car numbers from first to last. */
function placings(w) {
	return w.cars.map((_, k) => k).sort((a, b) => a === b ? 0 : isAhead(w, a, b) ? -1 : 1);
}
/** Car k's place, 1 = first. */
function placeOf(w, k) {
	let place = 1;
	for (let j = 0; j < w.cars.length; j++) if (j !== k && isAhead(w, j, k)) place++;
	return place;
}
//#endregion
//#region shared/iron/items.ts
/**
* Weapon crates and the 10 weapons (docs/IRON-PLAN.md, section 3), run inside the physics step so every device and the
* server's replay agree on who smashed which crate, what it gave, and every hit.
*
* A crate smashed by a car with empty hands (and no question open) opens a question for a person, or a quick pick for a
* computer car. The weapon lands ROULETTE_STEPS later at the earliest: for a person, at the step written in the race's
* arms list (`World.arms[car][slot]`), which the browser fills when the answer is marked and the server rebuilds from
* its own marks. Right = a weapon from the odds table (a quick right answer in a solo race = the triple version); wrong =
* one Oil Slick; 'plain' = a weapon with no triple (no signal: the answer is marked at the finish instead).
*
* The odds come from the race size and your place (blended from leader to last), never Turbo or Hunter Drone for the
* leader, no Homing Missiles or Drones in the first 15 s; each pick comes from the race seed, the car and its crate
* number, so the server picks the same. Pure + − × ÷ and sqrt, plus Math.imul for the seeded picks (exact everywhere).
*/
var WEAPONS = [
	{
		id: "oil",
		name: "Oil Slick",
		icon: "🛢️",
		triple: true,
		how: "Drop it behind you. Hold brake as you fire to wear it as armour for 10 s."
	},
	{
		id: "missile",
		name: "Homing Missile",
		icon: "🚀",
		triple: true,
		how: "Chases the nearest car ahead."
	},
	{
		id: "ball",
		name: "Wrecking Ball",
		icon: "⚫",
		triple: true,
		how: "Rolls straight ahead and bounces off walls."
	},
	{
		id: "turbo",
		name: "Turbo Charge",
		icon: "⚡",
		triple: true,
		how: "A huge burst of speed."
	},
	{
		id: "hook",
		name: "Tow Hook",
		icon: "🪝",
		triple: false,
		how: "Drags you up to the car ahead. A miss splats mud on their windscreen."
	},
	{
		id: "scrambler",
		name: "Scrambler",
		icon: "🔀",
		triple: false,
		how: "For 5 s crates act like oil slicks, and oil slicks give crates."
	},
	{
		id: "crusher",
		name: "Crusher",
		icon: "🔨",
		triple: false,
		how: "A press on your roof for 10 s flattens cars that get close."
	},
	{
		id: "drone",
		name: "Hunter Drone",
		icon: "🛸",
		triple: false,
		how: "Hunts down whoever is 1st and flattens them."
	},
	{
		id: "emp",
		name: "EMP Pulse",
		icon: "📡",
		triple: false,
		how: "Slows every car ahead of you."
	},
	{
		id: "girder",
		name: "Falling Girder",
		icon: "🏗️",
		triple: false,
		how: "Drops a steel girder on the leader."
	}
];
var OIL = 0;
var MISSILE = 1;
var BALL = 2;
var TURBO = 3;
var HOOK = 4;
var SCRAMBLER = 5;
var CRUSHER = 6;
var DRONE = 7;
var EMP = 8;
var GIRDER = 9;
/**
* Odds rows (weights, in WEAPONS order) for the leader, the middle of the pack and last place. A race of n cars blends
* them by the fraction of the way from 1st to last, so each race size has its own table (oddsTable).
*/
var LEADER_ROW = [
	25,
	8,
	25,
	0,
	17,
	5,
	20,
	0,
	0,
	0
];
var MIDDLE_ROW = [
	14,
	18,
	16,
	14,
	12,
	6,
	8,
	4,
	4,
	4
];
var LAST_ROW = [
	4,
	14,
	6,
	34,
	8,
	4,
	2,
	12,
	10,
	6
];
/** Arenas (Stage 7): missiles and wrecking balls, no turbos. */
var ARENA_ROW = [
	15,
	35,
	35,
	0,
	0,
	5,
	10,
	0,
	0,
	0
];
function blendRow(f) {
	const [a, b, t] = f <= .5 ? [
		LEADER_ROW,
		MIDDLE_ROW,
		f * 2
	] : [
		MIDDLE_ROW,
		LAST_ROW,
		(f - .5) * 2
	];
	return a.map((x, i) => x + (b[i] - x) * t);
}
/** The odds table for a race of `size` cars: one row per place, 1st first. */
function oddsTable(size) {
	if (size <= 1) return [blendRow(.5)];
	return Array.from({ length: size }, (_, p) => blendRow(p / (size - 1)));
}
/** The odds for one crate: by race size and place, missiles and drones held back in the first 15 s. */
function oddsFor(size, place, sinceGo, arena = false) {
	const row = arena ? [...ARENA_ROW] : oddsTable(size)[Math.min(size, Math.max(1, place)) - 1].slice();
	if (sinceGo < NO_HOMING_STEPS) {
		row[MISSILE] = 0;
		row[DRONE] = 0;
	}
	return row;
}
/** Picks from weights with r in [0, 1). */
function pick(weights, r) {
	let total = 0;
	for (const w of weights) total += w;
	let at = r * total;
	for (let i = 0; i < weights.length; i++) {
		if (weights[i] <= 0) continue;
		at -= weights[i];
		if (at < 0) return i;
	}
	return weights.findIndex((w) => w > 0);
}
function mix(a) {
	a = Math.imul(a ^ a >>> 16, 73244475);
	a = Math.imul(a ^ a >>> 16, 73244475);
	return (a ^ a >>> 16) >>> 0;
}
/** A number in [0, 1) from the race seed, the car and which of its crates this is (and a salt for other picks). */
function crateRandom(seed, car, n, salt = 0) {
	return mix(mix(seed | 0) ^ Math.imul(car + 1, 2654435761) ^ Math.imul(n + 1, 2246822507) ^ Math.imul(salt + 7, 3266489909)) / 4294967296;
}
/** What a new race needs for crates and weapons. */
function freshItems(T, seed = 0) {
	return {
		seed,
		crates: T.crates.map(() => 0),
		shots: [],
		scramble: 0,
		arms: []
	};
}
/** A weapon for a crate: from the odds (wrong = one oil slick; triple = 3 of a triple-able weapon). */
function rollFor(w, k, kind) {
	if (kind === "wrong") return {
		item: OIL,
		count: 1
	};
	const c = w.cars[k];
	const item = liveItem(w, pick(oddsFor(w.cars.length, placeOf(w, k), w.step - COUNTDOWN_STEPS, !!w.arena), crateRandom(w.seed, k, c.crates)));
	return {
		item,
		count: kind === "triple" && WEAPONS[item].triple ? 3 : 1
	};
}
/** A live race: the tow hook and the Scrambler are a Turbo (physics.ts LiveWorld). */
var liveItem = (w, item) => w.live && (item === HOOK || item === SCRAMBLER) ? TURBO : item;
/**
* Car `owner`'s weapon hits car k. A live race: only a car this device decides is hit, at the end of the step (and
* recorded); never by its own weapons.
*/
function hitOn(w, k, owner, e, ev) {
	if (friendly(w, k, owner)) return;
	if (!w.live) {
		if (applyEffect(w, k, e, ev)) arenaHit(w, k, owner, ev);
	} else if (k !== owner && w.live.mine[k]) w.live.pending.push({
		car: k,
		e,
		by: owner
	});
}
/** A hit: slowed (then the speed × after; `e[6]`: only if it isn't safe) or blasted. True if it landed. */
function applyEffect(w, k, e, ev) {
	if (e[0] === 1) return blast(w, k, e[1], ev);
	const c = w.cars[k];
	if (e[6] === 1 && c.safe !== 0) return false;
	const landed = slow(w, k, e[1], e[2], e[3], ev, e[4] === 1);
	if (e[5] !== 1) c.speed *= e[5];
	return landed;
}
/** Spins a car out: 1.5 s × the class's knock factor, then 7 s it can't be hit. */
function spinOut(c, safeSteps) {
	if (c.safe > 0 || c.tow > 0) return false;
	c.spin = Math.round(SPIN_STEPS * CLASSES[c.cls].knock);
	c.safe = c.spin + safeSteps;
	c.slide = 0;
	c.slideSteps = 0;
	return true;
}
/** Armour soaks one hit. True if it did. */
function armoured(c, k, ev) {
	if (c.armour <= 0) return false;
	c.armour = 0;
	ev.push({
		kind: "armour-pop",
		car: k,
		x: c.x,
		z: c.z
	});
	return true;
}
/** A missile or wrecking ball: spun out (unless armoured, safe or towed). */
function blast(w, k, cause, ev) {
	const c = w.cars[k];
	if (c.tow > 0 || armoured(c, k, ev)) return false;
	if (!spinOut(c, SAFE_STEPS)) return false;
	c.speed *= .4;
	ev.push({
		kind: "hit",
		car: k,
		x: c.x,
		z: c.z,
		power: cause
	});
	return true;
}
/** Slowed to `by` × top speed for `n` steps (oil, crusher, drone, EMP, girder); `flat` squashes the car in the drawing. */
function slow(w, k, by, n, cause, ev, flat = false) {
	const c = w.cars[k];
	if (c.tow > 0 || c.finished >= 0 || armoured(c, k, ev)) return false;
	c.slowBy = c.slowLeft > 0 ? Math.min(c.slowBy, by) : by;
	c.slowLeft = Math.max(c.slowLeft, n);
	if (flat) c.flat = Math.max(c.flat, n);
	ev.push({
		kind: "slowed",
		car: k,
		x: c.x,
		z: c.z,
		power: cause
	});
	return true;
}
/** The sample about `metres` ahead of sample i. */
function ahead(T, i, metres) {
	let j = i;
	for (let left = metres; left > 0; j = (j + 1) % T.n) left -= T.len[j];
	return j;
}
/** The car in 1st place that isn't `not` (−1 if none is racing). */
function leaderBut(w, not) {
	let best = -1;
	for (let j = 0; j < w.cars.length; j++) {
		if (j === not || w.cars[j].finished >= 0) continue;
		if (best < 0 || isAhead(w, j, best)) best = j;
	}
	return best;
}
/** The nearest racing car ahead of k by distance round the race, within `range` m (−1 if none). */
function nextAhead(w, k, range) {
	const me = progressOf(w.cars[k], w.track);
	let car = -1;
	let gap = Infinity;
	for (let j = 0; j < w.cars.length; j++) {
		if (j === k || w.cars[j].finished >= 0) continue;
		const g = progressOf(w.cars[j], w.track) - me;
		if (g > 0 && g < gap) {
			gap = g;
			car = j;
		}
	}
	return gap <= range ? {
		car,
		gap
	} : {
		car: -1,
		gap
	};
}
/** Turns heading `h` towards angle `to` by at most `max` radians. */
function turnTowards(h, to, max) {
	let d = to - h;
	while (d > Math.PI) d -= 2 * Math.PI;
	while (d < -Math.PI) d += 2 * Math.PI;
	return h + (d > max ? max : d < -max ? -max : d);
}
function newShot(w, k, kind, back, target, life) {
	const c = w.cars[k];
	const x = c.x + cos(c.heading) * back;
	const z = c.z + sin(c.heading) * back;
	return {
		kind,
		x,
		z,
		y: c.y,
		heading: c.heading,
		seg: locate(w.track, x, z, c.seg).i,
		owner: k,
		target,
		born: w.step,
		until: w.step + life
	};
}
/** Car k fires its weapon. */
function fire(w, k, input, ev) {
	const c = w.cars[k];
	const item = liveItem(w, c.item);
	ev.push({
		kind: "fire",
		car: k,
		x: c.x,
		z: c.z,
		power: item
	});
	if (item === OIL) {
		if (input.throttle < 0) {
			c.armour = ARMOUR_STEPS;
			ev.push({
				kind: "armour",
				car: k,
				x: c.x,
				z: c.z
			});
		} else w.shots.push(newShot(w, k, "oil", -3.4, -1, OIL_LIFE_STEPS));
	} else if (item === MISSILE) w.shots.push(newShot(w, k, "missile", 2.6, nextAhead(w, k, 90).car, MISSILE_LIFE_STEPS));
	else if (item === BALL) w.shots.push(newShot(w, k, "ball", 2.8, -1, BALL_LIFE_STEPS));
	else if (item === TURBO) {
		c.turboLeft = TURBO_STEPS + BOOST_FADE_STEPS;
		c.speed += 4;
	} else if (item === HOOK) {
		const next = nextAhead(w, k, Infinity);
		if (next.car >= 0 && next.gap <= 60) {
			c.hookLeft = HOOK_STEPS;
			c.hookTarget = next.car;
			ev.push({
				kind: "hook",
				car: k,
				x: c.x,
				z: c.z,
				power: next.car
			});
		} else if (next.car >= 0) {
			const t = w.cars[next.car];
			t.mud = MUD_MIN_STEPS + Math.floor(crateRandom(w.seed, k, c.crates, w.step) * (MUD_MAX_STEPS - MUD_MIN_STEPS + 1));
			ev.push({
				kind: "mud",
				car: next.car,
				x: t.x,
				z: t.z
			});
		}
	} else if (item === SCRAMBLER) {
		w.scramble = w.step + SCRAMBLE_STEPS;
		ev.push({
			kind: "scramble",
			car: k,
			x: c.x,
			z: c.z
		});
	} else if (item === CRUSHER) c.crush = CRUSHER_STEPS;
	else if (item === DRONE) {
		const t = leaderBut(w, k);
		if (t >= 0) w.shots.push({
			...newShot(w, k, "drone", 0, t, DRONE_LIFE_STEPS),
			y: c.y + 4
		});
	} else if (item === EMP) {
		const me = progressOf(c, w.track);
		for (let j = 0; j < w.cars.length; j++) {
			const o = w.cars[j];
			if (j === k || o.finished >= 0 || !isAhead(w, j, k)) continue;
			const gap = progressOf(o, w.track) - me;
			const n = steps(1 + 2 * Math.min(1, gap / 200) + Math.min(1, Math.max(0, o.speed) / 25));
			hitOn(w, j, k, [
				0,
				EMP_SLOW,
				n,
				EMP,
				0,
				1,
				0
			], ev);
		}
	} else if (item === GIRDER) {
		const t = leaderBut(w, k);
		if (t >= 0) {
			w.shots.push({
				...newShot(w, k, "girder", 0, t, GIRDER_WARN_STEPS),
				x: w.cars[t].x,
				z: w.cars[t].z
			});
			ev.push({
				kind: "girder-warn",
				car: t,
				x: w.cars[t].x,
				z: w.cars[t].z
			});
		}
	}
	if (--c.itemCount <= 0) {
		c.item = -1;
		c.itemCount = 0;
	}
	c.itemAt = w.step;
}
/** Gives car k a crate: a question (a person) or a quick pick (a computer car) opens, if its hands are empty. */
function smash(w, k, ev) {
	const c = w.cars[k];
	if (c.item >= 0 || c.waiting >= 0) return;
	c.waiting = w.step;
	ev.push({
		kind: "ask",
		car: k,
		x: c.x,
		z: c.z,
		power: c.crates
	});
	c.crates++;
}
/** Moves a missile, ball or drone; true when it is spent. */
function fly(w, s, ev) {
	const T = w.track;
	if (s.kind === "missile") {
		const t = s.target >= 0 ? w.cars[s.target] : null;
		let to;
		if (t && t.finished < 0 && t.tow === 0) to = atan2(t.z - s.z, t.x - s.x);
		else {
			const p = spotAt(T, ahead(T, s.seg, 14), 0);
			to = atan2(p.z - s.z, p.x - s.x);
		}
		s.heading = turnTowards(s.heading, to, MISSILE_TURN * DT);
		s.x += cos(s.heading) * 38 * DT;
		s.z += sin(s.heading) * 38 * DT;
	} else if (s.kind === "ball") {
		s.x += cos(s.heading) * 25 * DT;
		s.z += sin(s.heading) * 25 * DT;
	} else {
		const t = w.cars[s.target];
		if (!t || t.finished >= 0) return true;
		const dx = t.x - s.x;
		const dz = t.z - s.z;
		const d = Math.sqrt(dx * dx + dz * dz) || 1;
		const move = Math.min(d, 48 * DT);
		s.x += dx / d * move;
		s.z += dz / d * move;
		s.y += (t.y + 1.2 - s.y) * .08;
		s.heading = atan2(dz, dx);
	}
	const at = locate(T, s.x, s.z, s.seg);
	s.seg = at.i;
	if (s.kind === "ball") {
		const edge = T.w[at.i] + VERGE - .7;
		if (at.d > edge || at.d < -edge) {
			if (!T.wall[at.i]) return true;
			s.heading = 2 * headingOf(T, at.i) - s.heading;
			const back = at.d - (at.d > 0 ? edge : -edge);
			s.x += T.dz[at.i] * back;
			s.z -= T.dx[at.i] * back;
			ev.push({
				kind: "bounce",
				car: s.owner,
				x: s.x,
				z: s.z
			});
		}
		s.y = at.ground ?? s.y;
	} else if (s.kind === "missile") s.y += ((at.ground ?? s.y) + .9 - s.y) * .2;
	for (let j = 0; j < w.cars.length; j++) {
		if (j === s.owner && (w.live || w.step - s.born < OWN_SAFE_STEPS * 2)) continue;
		if (s.kind === "drone" && j !== s.target) continue;
		const c = w.cars[j];
		const dx = c.x - s.x;
		const dz = c.z - s.z;
		const dy = c.y - s.y;
		const r = s.kind === "drone" ? 2.6 : 2;
		if (dx * dx + dz * dz > r * r || dy > 2.5 || dy < -2.5 || c.tow > 0) continue;
		if (s.kind === "drone") hitOn(w, j, s.owner, [
			0,
			DRONE_SLOW,
			DRONE_SLOW_STEPS,
			DRONE,
			1,
			1,
			0
		], ev);
		else hitOn(w, j, s.owner, [1, s.kind === "missile" ? MISSILE : BALL], ev);
		ev.push({
			kind: "boom",
			car: j,
			x: s.x,
			z: s.z,
			power: s.kind === "missile" ? MISSILE : s.kind === "ball" ? BALL : DRONE
		});
		return true;
	}
	if (w.step >= s.until) {
		ev.push({
			kind: "boom",
			car: -1,
			x: s.x,
			z: s.z,
			power: -1
		});
		return true;
	}
	return false;
}
/**
* One step of crates and weapons, after every car has moved (physics.ts `step` calls it once GO has gone). Changes `w`.
*/
function stepItems(w, inputs, ev) {
	const now = w.step;
	const scrambled = !w.live && w.scramble > now;
	const cars = w.cars;
	for (let k = 0; k < cars.length; k++) {
		const c = cars[k];
		if (c.armour > 0) c.armour--;
		if (c.slowLeft > 0) c.slowLeft--;
		if (c.oily > 0) c.oily--;
		if (c.flat > 0) c.flat--;
		if (c.turboLeft > 0) c.turboLeft--;
		if (c.mud > 0) c.mud--;
		if (c.hookLeft > 0) {
			const t = cars[c.hookTarget];
			const dx = t.x - c.x;
			const dz = t.z - c.z;
			c.hookLeft = dx * dx + dz * dz < 25 || c.tow > 0 || c.spin > 0 ? 0 : c.hookLeft - 1;
		}
		if (c.crush > 0) {
			c.crush--;
			for (let j = 0; j < cars.length; j++) {
				const o = cars[j];
				if (j === k || o.flat > 0 || o.safe > 0) continue;
				const dx = o.x - c.x;
				const dz = o.z - c.z;
				if (dx * dx + dz * dz < 13 && (o.y - c.y) * (o.y - c.y) < 4) hitOn(w, j, k, [
					0,
					CRUSH_SLOW,
					CRUSH_SLOW_STEPS,
					CRUSHER,
					1,
					1,
					0
				], ev);
			}
		}
		if (c.tow > 0 || c.finished >= 0) {
			c.prevFire = inputs[k].fire;
			continue;
		}
		const T = w.track;
		const crates = w.live ? w.live.crates[k] : w.crates;
		for (let n = 0; n < T.crates.length; n++) {
			if (crates[n] > now) continue;
			const box = T.crates[n];
			const ex = c.x - box.x;
			const ez = c.z - box.z;
			if (ex * ex + ez * ez >= 3.24 || c.y > box.y + 2.5) continue;
			crates[n] = now + PICKUP_RESPAWN_STEPS;
			ev.push({
				kind: "crate",
				car: k,
				x: box.x,
				z: box.z,
				power: n
			});
			if (scrambled) slow(w, k, OIL_SLOW, OIL_SLOW_STEPS, OIL, ev);
			else smash(w, k, ev);
		}
		if (c.waiting >= 0 && now >= c.waiting + ROULETTE_STEPS && (!w.live || w.live.mine[k])) {
			const arm = c.bot ? {
				step: now,
				kind: "right"
			} : w.arms[k]?.[c.crates - 1];
			if (arm && arm.step <= now && w.salvage) {
				c.waiting = -1;
				salvageArm(w, k, arm.kind, ev);
			} else if (arm && arm.step <= now && arm.kind === "skip") {
				c.waiting = -1;
				c.spin = Math.round(SPIN_STEPS * CLASSES[c.cls].knock);
				c.slide = 0;
				c.slideSteps = 0;
				c.oily = SKIP_STEPS;
				ev.push({
					kind: "slowed",
					car: k,
					x: c.x,
					z: c.z,
					power: OIL
				});
				ev.push({
					kind: "oily",
					car: k,
					x: c.x,
					z: c.z
				});
			} else if (arm && arm.step <= now) {
				const got = w.live?.rolls?.[k]?.[c.crates - 1] ?? rollFor(w, k, arm.kind);
				w.live?.onRoll?.(k, c.crates - 1, got.item, got.count);
				c.item = got.item;
				c.itemCount = got.count;
				c.itemAt = now;
				c.waiting = -1;
				ev.push({
					kind: "arm",
					car: k,
					x: c.x,
					z: c.z,
					power: got.item,
					n: got.count
				});
			}
		}
		const input = inputs[k];
		if (input.fire && !c.prevFire && c.item >= 0 && c.spin === 0) fire(w, k, input, ev);
		c.prevFire = input.fire;
	}
	const keep = [];
	for (const s of w.shots) if (s.kind === "oil") {
		let gone = now >= s.until;
		for (let j = 0; j < cars.length && !gone; j++) {
			if (j === s.owner && (w.live || now - s.born < OWN_SAFE_STEPS)) continue;
			const c = cars[j];
			const dx = c.x - s.x;
			const dz = c.z - s.z;
			if (dx * dx + dz * dz >= 1.7 * 1.7 || !c.grounded || c.tow > 0 || c.finished >= 0) continue;
			gone = true;
			if (scrambled) smash(w, j, ev);
			else hitOn(w, j, s.owner, [
				0,
				OIL_SLOW,
				OIL_SLOW_STEPS,
				OIL,
				0,
				.75,
				0
			], ev);
		}
		if (!gone) keep.push(s);
	} else if (s.kind === "girder") {
		const t = cars[s.target];
		s.x = t.x;
		s.z = t.z;
		if (now >= s.until) {
			hitOn(w, s.target, s.owner, [
				0,
				GIRDER_SLOW,
				GIRDER_SLOW_STEPS,
				GIRDER,
				1,
				GIRDER_SLOW,
				1
			], ev);
			ev.push({
				kind: "girder",
				car: s.target,
				x: t.x,
				z: t.z
			});
		} else keep.push(s);
	} else if (!fly(w, s, ev)) keep.push(s);
	if (w.live) {
		const L = w.live;
		const from = L.inject?.(now);
		if (from) for (const e of from) L.pending.push({
			car: L.mine.indexOf(true),
			e,
			by: -1
		});
		for (const p of L.pending) {
			L.onEffect?.(p.car, now, p.e);
			if (applyEffect(w, p.car, p.e, ev) && p.by >= 0) arenaHit(w, p.car, p.by, ev);
		}
		L.pending.length = 0;
	}
	while (keep.length > 60) keep.splice(keep.findIndex((s) => s.kind === "oil"), 1);
	w.shots = keep;
}
//#endregion
export { locate as C, headingOf as S, newSalvage as _, placings as a, VERGE as b, applyEffects as c, arenaOrder as d, freshArena as f, boltsFound as g, stepArena as h, stepItems as i, arenaClaim as l, newArena as m, freshItems as n, progressOf as o, isArenaMode as p, spinOut as r, TEAM_NAMES as s, WEAPONS as t, arenaLeft as u, salvageLeft as v, spotAt as w, buildTrack as x, stepSalvage as y };
