import { J as GOAL_SCORE_EXTRA, a as ARENA_RESTITUTION, i as ARENA_FRICTION, l as BALL, r as ARENA, z as DT } from "./consts-ByL4bmJI.js";
import { n as arenaDistance } from "./arena-DdcqPWxh.js";
var PATH_DT = 2 * DT;
var PATH_N = Math.round(4 / PATH_DT) + 1;
function makePath() {
	const f = () => new Float64Array(PATH_N);
	return {
		tick: -1,
		touchTick: -2,
		n: 0,
		x: f(),
		y: f(),
		z: f(),
		vx: f(),
		vy: f(),
		vz: f(),
		goalIndex: -1,
		goalTeam: 0
	};
}
var R = BALL.radius;
var SKIN = R + ARENA.margin;
var RANGE = .02;
var MU = Math.min(BALL.friction, ARENA_FRICTION);
var REST = Math.max(BALL.restitution, ARENA_RESTITUTION);
var DAMP = Math.pow(1 - BALL.drag, DT);
var G = -13 * DT;
var GOAL_Y = ARENA.halfY + GOAL_SCORE_EXTRA + R;
var INV_I = 1 / (.4 * R * R);
var H = .001;
function predictBall(world, out) {
	const b = world.ball;
	let px = b.pos.x, py = b.pos.y, pz = b.pos.z;
	let vx = b.vel.x, vy = b.vel.y, vz = b.vel.z;
	let wx = b.angVel.x, wy = b.angVel.y, wz = b.angVel.z;
	out.tick = world.tick;
	out.touchTick = world.ballLastTouch.tick;
	out.goalIndex = -1;
	const dt = DT;
	const still = vx === 0 && vy === 0 && vz === 0 && wx === 0 && wy === 0 && wz === 0;
	let i = 0;
	for (; i < PATH_N; i++) {
		out.x[i] = px;
		out.y[i] = py;
		out.z[i] = pz;
		out.vx[i] = vx;
		out.vy[i] = vy;
		out.vz[i] = vz;
		if (still || world.ballGone) continue;
		if (py > GOAL_Y || py < -GOAL_Y) {
			out.goalIndex = i;
			out.goalTeam = py > 0 ? 0 : 1;
			i++;
			break;
		}
		for (let s = 0; s < 2; s++) {
			const raw = arenaDistance(px, py, pz);
			const d = raw - SKIN;
			if (d < RANGE) {
				let nx = 0, ny = 0, nz = 1;
				if (raw !== pz) {
					nx = arenaDistance(px + H, py, pz) - arenaDistance(px - H, py, pz);
					ny = arenaDistance(px, py + H, pz) - arenaDistance(px, py - H, pz);
					nz = arenaDistance(px, py, pz + H) - arenaDistance(px, py, pz - H);
					const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
					if (l < 1e-12) {
						nx = 0;
						ny = 0;
						nz = 1;
					} else {
						nx /= l;
						ny /= l;
						nz /= l;
					}
				}
				let cx = vx - R * (wy * nz - wz * ny);
				let cy = vy - R * (wz * nx - wx * nz);
				let cz = vz - R * (wx * ny - wy * nx);
				const vn0 = cx * nx + cy * ny + cz * nz;
				const rest = Math.abs(vn0) >= .2 ? Math.max(0, -REST * vn0) : 0;
				let tx = cx - nx * vn0, ty = cy - ny * vn0, tz = cz - nz * vn0;
				const tl2 = tx * tx + ty * ty + tz * tz;
				const hasT = tl2 > 1.1920929e-7;
				if (hasT) {
					const k = 1 / Math.sqrt(tl2);
					tx *= k;
					ty *= k;
					tz *= k;
				}
				vx *= DAMP;
				vy *= DAMP;
				vz = vz * DAMP + G;
				let err = rest - (vx * nx + vy * ny + vz * nz);
				if (d > 0) err -= d / dt;
				if (err > 0) {
					vx += nx * err;
					vy += ny * err;
					vz += nz * err;
					if (hasT) {
						cx = vx - R * (wy * nz - wz * ny);
						cy = vy - R * (wz * nx - wx * nz);
						cz = vz - R * (wx * ny - wy * nx);
						let jt = -(cx * tx + cy * ty + cz * tz) / 3.5;
						const lim = MU * err;
						if (jt > lim) jt = lim;
						else if (jt < -lim) jt = -lim;
						vx += tx * jt;
						vy += ty * jt;
						vz += tz * jt;
						const k = -R * jt * INV_I;
						wx += (ny * tz - nz * ty) * k;
						wy += (nz * tx - nx * tz) * k;
						wz += (nx * ty - ny * tx) * k;
					}
				}
				if (d < 0) {
					const push = -d * .8;
					px += nx * push;
					py += ny * push;
					pz += nz * push;
				}
			} else {
				vx *= DAMP;
				vy *= DAMP;
				vz = vz * DAMP + G;
			}
			px += vx * dt;
			py += vy * dt;
			pz += vz * dt;
			const sp2 = vx * vx + vy * vy + vz * vz;
			if (sp2 > BALL.maxSpeed * BALL.maxSpeed) {
				const k = BALL.maxSpeed / Math.sqrt(sp2);
				vx *= k;
				vy *= k;
				vz *= k;
			}
			const w2 = wx * wx + wy * wy + wz * wz;
			if (w2 > BALL.maxAngSpeed * BALL.maxAngSpeed) {
				const k = BALL.maxAngSpeed / Math.sqrt(w2);
				wx *= k;
				wy *= k;
				wz *= k;
			}
		}
	}
	out.n = i;
	for (let j = i; j < PATH_N; j++) {
		out.x[j] = out.x[i - 1];
		out.y[j] = out.y[i - 1];
		out.z[j] = out.z[i - 1];
		out.vx[j] = 0;
		out.vy[j] = 0;
		out.vz[j] = 0;
	}
}
//#endregion
export { predictBall as i, PATH_N as n, makePath as r, PATH_DT as t };
