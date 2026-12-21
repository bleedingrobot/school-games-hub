import { Ot as Mesh, Vt as OrthographicCamera, Wt as PlaneGeometry, cn as ShaderMaterial, sn as Scene } from "./index-BBKM3kX_.js";
import { _ as readAutoState, h as guessTier, m as gpuName, v as writeAutoState, x as life } from "./mount-BbIUjQ6O.js";
//#region src/games/boostball/engine/render/autoctl.ts
var TIER_ORDER = [
	"low",
	"medium",
	"high"
];
var SCALES = [
	1,
	.9,
	.8,
	.7,
	.6,
	.5
];
var OwnCost = class {
	secs = [];
	add(ms) {
		this.secs.push(ms);
		if (this.secs.length > 20) this.secs.shift();
	}
	forget() {
		this.secs.shift();
	}
	value() {
		return this.secs.length < 10 ? null : [...this.secs].sort((a, b) => a - b)[this.secs.length >> 1];
	}
};
var UP_AFTER = 4;
var DOWN_AFTER = 2;
var QUICK = .6;
var AutoController = class AutoController {
	idx;
	divider = 1;
	bad = 0;
	good = 0;
	holdUntil = 0;
	backoff = 8e3;
	lastUpAt = -1e9;
	lastUpFrom = null;
	goodTopMs = 0;
	bottomBadMs = 0;
	starvedMs = 0;
	playMs = 0;
	cpuBound = false;
	constructor(startIdx = 0) {
		this.idx = Math.max(0, Math.min(SCALES.length - 1, startIdx));
	}
	get scale() {
		return SCALES[this.idx];
	}
	static maxDivider(displayMs) {
		return Math.max(1, Math.floor(1e3 / displayMs / 60 + .08));
	}
	static quick(s) {
		return s.own !== void 0 && s.own !== null && s.own < s.displayMs * QUICK;
	}
	static judge(s, divider) {
		if (s.hidden || s.frames < 3) return "idle";
		const budget = s.displayMs * divider;
		const work = Math.max(s.cpuP90, s.gpuP90 ?? 0);
		const share = s.missed / s.frames;
		const slow = share > .04 || s.intervalP50 > budget * 1.2;
		if (slow && AutoController.quick(s)) return "shared";
		if (slow) {
			if (s.gpuP90 !== null && work < budget * .45) return "held";
			if (s.gpuP90 === null && s.intervalP50 > 250 && s.cpuP90 < budget * .25) return "held";
			return "bad";
		}
		const roomy = s.gpuP90 !== null ? work < budget * .55 : s.cpuP90 < budget * .4;
		return share < .02 && roomy ? "good" : "ok";
	}
	step(s, now) {
		const maxDiv = AutoController.maxDivider(s.displayMs);
		if (this.divider > maxDiv) {
			this.divider = maxDiv;
			this.bad = this.good = 0;
			this.lastUpFrom = null;
			return {
				scale: this.scale,
				divider: this.divider,
				why: "a slower display: fewer frames skipped"
			};
		}
		const v = AutoController.judge(s, this.divider);
		const budget = s.displayMs * this.divider;
		const work = Math.max(s.cpuP90, s.gpuP90 ?? 0);
		if (v !== "idle") this.playMs += 1e3;
		if ((v === "shared" || v === "held") && s.intervalP50 > Math.max(20.5, s.displayMs * 1.2) && s.intervalP50 < 100) this.starvedMs += 1e3;
		if (v === "idle" || v === "held") return null;
		if (AutoController.quick(s)) {
			this.bad = 0;
			if (v === "good" && this.idx === 0 && this.divider === 1 && work < budget * .3) this.goodTopMs += 1e3;
			if (this.idx === 0 && this.divider === 1) return null;
			this.idx = 0;
			this.divider = 1;
			this.lastUpFrom = null;
			return {
				scale: this.scale,
				divider: this.divider,
				why: "quick enough on its own: full resolution and rate"
			};
		}
		if (v === "good" && this.idx === 0 && this.divider === 1 && work < budget * .3) this.goodTopMs += 1e3;
		if (v === "bad") {
			this.good = 0;
			if (++this.bad < DOWN_AFTER) return null;
			this.bad = 0;
			return this.down(s, maxDiv, now);
		}
		this.bad = 0;
		if (v === "ok" && !this.climbable(s)) {
			this.good = 0;
			return null;
		}
		if (++this.good < UP_AFTER || now < this.holdUntil) return null;
		this.good = 0;
		return this.up(s, now);
	}
	climbable(s) {
		if (s.gpuP90 === null || s.missed > 0 || this.idx === 0) return false;
		const budget = s.displayMs * this.divider;
		const k = SCALES[this.idx - 1] / SCALES[this.idx];
		return s.cpuP90 < budget * .6 && s.gpuP90 * (.5 + .5 * k * k) < budget * .75;
	}
	rungsDown(s, budget) {
		if (s.gpuP90 === null || s.gpuP90 <= budget * .8) return 1;
		const want = this.scale * Math.sqrt(budget * .8 / s.gpuP90);
		let n = 1;
		while (n < 3 && this.idx + n < SCALES.length - 1 && SCALES[this.idx + n] > want) n++;
		return n;
	}
	rungsUp(s) {
		if (s.gpuP90 === null) return 1;
		const budget = s.displayMs * this.divider;
		let n = 1;
		while (this.idx - n - 1 >= 0) {
			const k = SCALES[this.idx - n - 1] / this.scale;
			if (s.gpuP90 * k * k > budget * .55 || Math.max(s.cpuP90, 0) > budget * .55) break;
			n++;
		}
		return n;
	}
	down(s, maxDiv, now) {
		const budget = s.displayMs * this.divider;
		if (this.lastUpFrom && now - this.lastUpAt < 15e3) {
			const from = this.lastUpFrom;
			this.lastUpFrom = null;
			this.holdUntil = now + this.backoff;
			this.backoff = Math.min(this.backoff * 2, 12e4);
			this.idx = from.idx;
			this.divider = from.divider;
			return {
				scale: this.scale,
				divider: this.divider,
				why: "back down: the step up did not hold"
			};
		}
		this.lastUpFrom = null;
		this.cpuBound = s.cpuP90 > budget * .7 && (s.gpuP90 === null || s.cpuP90 >= s.gpuP90);
		if (this.cpuBound) {
			if (this.divider < maxDiv) {
				this.divider++;
				return {
					scale: this.scale,
					divider: this.divider,
					why: "JavaScript-bound: a frame every " + this.divider + " display frames"
				};
			}
			this.bottomBadMs += 2e3;
			return null;
		}
		const last = SCALES.length - 1;
		const floor = this.divider < maxDiv ? 3 : last;
		const rungs = this.rungsDown(s, budget);
		if (this.idx < floor) {
			this.idx = Math.min(floor, this.idx + rungs);
			return {
				scale: this.scale,
				divider: this.divider,
				why: "GPU-bound: fewer pixels"
			};
		}
		if (this.divider < maxDiv) {
			this.divider++;
			return {
				scale: this.scale,
				divider: this.divider,
				why: "GPU-bound at " + this.scale + ": a frame every " + this.divider + " display frames"
			};
		}
		if (this.idx < last) {
			this.idx = Math.min(last, this.idx + rungs);
			return {
				scale: this.scale,
				divider: this.divider,
				why: "GPU-bound: fewer pixels"
			};
		}
		this.bottomBadMs += 2e3;
		return null;
	}
	up(s, now) {
		const from = {
			idx: this.idx,
			divider: this.divider
		};
		const work = Math.max(s.cpuP90, s.gpuP90 ?? 0);
		if (this.divider > 1 && (s.gpuP90 === null || work < s.displayMs * (this.divider - 1) * .5)) this.divider--;
		else if (this.idx > 0) this.idx = Math.max(0, this.idx - this.rungsUp(s));
		else return null;
		this.lastUpAt = now;
		this.lastUpFrom = from;
		return {
			scale: this.scale,
			divider: this.divider,
			why: "room to spare: up a rung"
		};
	}
};
var FAILED_FOR_MS = 12096e5;
function nextVisit(cur, ctl, ceiling = "high", now = 0) {
	const i = TIER_ORDER.indexOf(cur.tier);
	const failed = cur.failed.filter((f) => now - f.at < FAILED_FOR_MS);
	const starved = (ctl.starvedMs ?? 0) >= 6e4 && (ctl.starvedMs ?? 0) > (ctl.playMs ?? 0) / 2;
	if (i > 0 && (cur.idx >= 4 || ctl.bottomBadMs >= 6e3 || starved)) {
		if (cur.up && !failed.some((f) => f.tier === cur.tier)) failed.push({
			tier: cur.tier,
			at: now
		});
		return {
			tier: TIER_ORDER[i - 1],
			idx: 1,
			divider: 1,
			failed,
			up: false
		};
	}
	const up = TIER_ORDER[i + 1];
	if (up && ctl.goodTopMs >= 3e4 && !failed.some((f) => f.tier === up) && TIER_ORDER.indexOf(up) <= TIER_ORDER.indexOf(ceiling)) return {
		tier: up,
		idx: 1,
		divider: 1,
		failed,
		up: true
	};
	return {
		tier: cur.tier,
		idx: Math.max(0, cur.idx - 1),
		divider: cur.divider,
		failed,
		up: false
	};
}
//#endregion
//#region src/games/boostball/engine/render/autoquality.ts
var Q = new URLSearchParams(typeof location !== "undefined" ? location.search : "");
var SLOW_TEST = Number(Q.get("autoslow") ?? "") || 0;
var GPU_SLOW_TEST = Number(Q.get("gpuslow") ?? "") || 0;
var LOG = Q.has("autoqlog");
var slow = null;
function slowGpu(renderer, n) {
	if (!slow) {
		const mat = new ShaderMaterial({
			uniforms: { uN: { value: 0 } },
			vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
			fragmentShader: "uniform float uN; void main() { float a = 0.0; for (int i = 0; i < 16384; i++) { if (float(i) >= uN) break; a += sin(a + gl_FragCoord.x * 0.001 + float(i)); } gl_FragColor = vec4(a * 1e-30); }",
			transparent: true,
			blending: 2,
			depthTest: false,
			depthWrite: false,
			toneMapped: false
		});
		const scene = new Scene();
		const quad = new Mesh(new PlaneGeometry(2, 2), mat);
		quad.frustumCulled = false;
		scene.add(quad);
		slow = {
			scene,
			cam: new OrthographicCamera(-1, 1, 1, -1, 0, 1),
			mat
		};
	}
	slow.mat.uniforms.uN.value = n;
	const clear = renderer.autoClear;
	renderer.autoClear = false;
	renderer.setRenderTarget(null);
	renderer.render(slow.scene, slow.cam);
	renderer.autoClear = clear;
}
var RATES = [
	30,
	48,
	50,
	60,
	70,
	72,
	75,
	85,
	90,
	100,
	110,
	120,
	144,
	160,
	165,
	170,
	180,
	200,
	240,
	360
];
var snap = (ms) => {
	const hz = 1e3 / ms;
	let best = hz, err = Infinity;
	for (const r of RATES) {
		const e = Math.abs(r - hz) / r;
		if (e < .05 && e < err) {
			best = r;
			err = e;
		}
	}
	return 1e3 / best;
};
var pct = (a, p) => {
	if (!a.length) return 0;
	const s = [...a].sort((x, y) => x - y);
	return s[Math.min(s.length - 1, Math.floor(p * s.length))];
};
var AutoQuality = class {
	ctl = new AutoController(0);
	displayMs = 1e3 / 60;
	screenId = "";
	moved = false;
	quickFrames = 0;
	wasAuto = false;
	lastCallT = 0;
	lastDrawnT = 0;
	secStart = 0;
	raw = [];
	drawnIv = [];
	cpu = [];
	gpu = [];
	cost = new OwnCost();
	wantDivider = 1;
	pending = null;
	tick = 0;
	hidden = false;
	timer = null;
	gpu_ = "";
	failed = [];
	up = false;
	secondsAt = /* @__PURE__ */ new Map();
	played = 0;
	lastSave = 0;
	view = {
		displayHz: 60,
		scale: 1,
		divider: 1,
		tier: "medium",
		auto: false,
		gpuTimer: false,
		cpuMs: 0,
		gpuMs: null,
		intervalMs: 0,
		missed: 0,
		frames: 0,
		verdict: "",
		changes: [],
		seconds: 0
	};
	init(game) {
		const B = game.bundle;
		const gl = B.renderer.getContext();
		this.gpu_ = gpuName(gl);
		const learned = readAutoState(this.gpu_);
		this.failed = learned?.failed ?? [];
		this.up = learned?.up === true && learned.tier === B.quality;
		if (learned && learned.tier === B.quality) {
			this.ctl = new AutoController(learned.idx);
			this.wantDivider = Math.max(1, learned.divider);
		}
		const start = Q.get("autostart");
		if (start !== null) {
			this.ctl = new AutoController(Number(start) || 0);
			this.wantDivider = 1;
		}
		if (B.auto) B.setAutoScale(this.ctl.scale);
		try {
			const ext = gl.getExtension("EXT_disjoint_timer_query_webgl2");
			if (ext) this.timer = {
				ext,
				gl,
				free: [],
				busy: []
			};
			gl.canvas?.addEventListener?.("webglcontextrestored", () => {
				if (!this.timer) return;
				gl.getExtension("EXT_disjoint_timer_query_webgl2");
				this.timer.free.length = this.timer.busy.length = 0;
			});
		} catch {}
		this.view.gpuTimer = !!this.timer;
		window.__autoq = this.view;
		document.addEventListener("visibilitychange", () => {
			if (!document.hidden) return;
			this.hidden = true;
			this.save(game);
		}, { signal: life.signal });
		window.addEventListener("pagehide", () => this.save(game), { signal: life.signal });
		const frame = game.frame.bind(game);
		game.frame = (now) => {
			if (this.lastCallT) this.raw.push(now - this.lastCallT);
			this.lastCallT = now;
			if (B.auto && this.ctl.divider > 1 && this.lastDrawnT && now - this.lastDrawnT < (this.ctl.divider - .5) * this.displayMs) return;
			if (this.lastDrawnT) this.drawnIv.push(now - this.lastDrawnT);
			this.lastDrawnT = now;
			if (this.pending !== null) {
				B.setAutoScale(this.pending);
				this.pending = null;
			}
			const q = this.tick++ % 4 === 0 || window.__autoqGpuSamples ? this.begin() : null;
			const t0 = performance.now();
			try {
				if (SLOW_TEST > 0) {
					const until = t0 + SLOW_TEST;
					while (performance.now() < until);
				}
				frame(now);
				const gs = window.__autoqGpuSlow ?? GPU_SLOW_TEST;
				if (gs > 0 && !game.drawHeld) slowGpu(B.renderer, gs);
			} finally {
				this.cpu.push(performance.now() - t0);
				this.end(q);
			}
			this.poll();
			if (!this.secStart) this.secStart = now;
			if (now - this.secStart >= 1e3) this.second(game, now);
		};
	}
	ceiling() {
		const host = window.patch?.quality;
		const guess = guessTier(this.gpu_);
		return (host === "low" || host === "medium") && TIER_ORDER.indexOf(host) < TIER_ORDER.indexOf(guess) ? host : guess;
	}
	begin() {
		const T = this.timer;
		if (!T || T.busy.length > 8) return null;
		const q = T.free.pop() ?? T.gl.createQuery();
		if (!q) return null;
		T.gl.beginQuery(T.ext.TIME_ELAPSED_EXT, q);
		return q;
	}
	end(q) {
		const T = this.timer;
		if (!T || !q) return;
		T.gl.endQuery(T.ext.TIME_ELAPSED_EXT);
		T.busy.push(q);
	}
	poll() {
		const T = this.timer;
		if (!T || !T.busy.length) return;
		const gl = T.gl;
		const disjoint = gl.getParameter(T.ext.GPU_DISJOINT_EXT);
		while (T.busy.length) {
			const q = T.busy[0];
			if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break;
			const ns = gl.getQueryParameter(q, gl.QUERY_RESULT);
			if (!disjoint) {
				this.gpu.push(ns / 1e6);
				window.__autoqGpuSamples?.push(ns / 1e6);
			}
			T.busy.shift();
			T.free.push(q);
		}
	}
	own(playing) {
		if (playing && (this.gpu.length < 3 || this.cpu.length < 3)) this.cost.forget();
		else if (playing) {
			const k = 1 / this.ctl.scale;
			const gpu = Math.min(pct(this.gpu, .5), pct(this.gpu, .1) * 1.8) * (.5 + .5 * k * k);
			const cpu = Math.min(pct(this.cpu, .5), pct(this.cpu, .1) * 1.8);
			this.cost.add(Math.max(gpu, cpu));
		}
		return this.timer ? this.cost.value() : null;
	}
	second(game, now) {
		const B = game.bundle;
		const lifted = window.__loadTimes?.lift;
		const cpuP90 = pct(this.cpu, .9);
		const gpuP90 = this.timer && this.gpu.length ? pct(this.gpu, .9) : null;
		if (this.raw.length >= 8) {
			const quick = pct(this.raw, .1);
			const cand = snap(pct(this.raw.filter((x) => x < quick * 1.5), .5));
			const id = typeof screen === "undefined" ? "" : [
				screen.width,
				screen.height,
				screen.availLeft,
				screen.availTop
			].join();
			if (this.moved) {
				this.displayMs = Math.min(cand, 1e3 / 60);
				this.quickFrames = 0;
			}
			this.moved = this.screenId !== "" && id !== this.screenId;
			this.screenId = id;
			for (const x of this.raw) if (x > 3 && x < 22) this.quickFrames++;
			const light = Math.max(cpuP90, gpuP90 ?? 0) < cand * .5 && (cand < 21 || gpuP90 !== null && this.quickFrames < 4);
			if (cand < this.displayMs * .95 || light && cand > this.displayMs * 1.05) this.displayMs = cand;
		}
		const displayMs = this.timer ? this.displayMs : Math.max(this.displayMs, 1e3 / 60);
		const budget = displayMs * this.ctl.divider;
		const hidden = this.hidden || document.hidden || game.drawHeld || !lifted;
		const s = {
			frames: this.drawnIv.length,
			missed: this.drawnIv.filter((x) => x > budget * 1.5).length,
			displayMs,
			intervalP50: pct(this.drawnIv, .5),
			cpuP90,
			gpuP90,
			hidden,
			own: this.own(!hidden && !game.menuOpen && !game.paused)
		};
		const verdict = AutoController.judge(s, this.ctl.divider);
		if (B.auto && !this.wasAuto && this.view.seconds > 0) this.pending = this.ctl.scale;
		this.wasAuto = B.auto;
		if (B.auto) {
			const change = this.ctl.step(s, now);
			if (change) {
				this.wantDivider = 1;
				this.pending = change.scale;
				this.view.changes.push({
					t: Math.round(now),
					scale: change.scale,
					divider: change.divider,
					why: change.why
				});
				if (this.view.changes.length > 40) this.view.changes.shift();
				if (LOG) console.info(`auto quality: ${change.why} (scale ${change.scale}, a frame every ${change.divider} display frame(s))`);
			}
			const most = AutoController.maxDivider(displayMs);
			if (!hidden && this.wantDivider > 1 && most > 1) {
				this.ctl.divider = Math.min(this.wantDivider, most);
				this.wantDivider = 1;
			}
			if (verdict !== "idle" && verdict !== "held") {
				this.played++;
				const k = `${this.ctl.idx}/${this.ctl.divider}`;
				this.secondsAt.set(k, (this.secondsAt.get(k) ?? 0) + 1);
			}
			if (this.played >= 10 && now - this.lastSave > 5e3) this.save(game);
		}
		Object.assign(this.view, {
			displayHz: Math.round(1e3 / this.displayMs),
			scale: this.ctl.scale,
			divider: this.ctl.divider,
			tier: B.quality,
			auto: B.auto,
			cpuMs: +pct(this.cpu, .5).toFixed(2),
			gpuMs: this.gpu.length ? +pct(this.gpu, .5).toFixed(2) : null,
			intervalMs: +s.intervalP50.toFixed(2),
			missed: s.missed,
			frames: s.frames,
			verdict,
			seconds: this.view.seconds + 1
		});
		if (LOG) console.log(`[autoq] ${verdict} ${this.view.displayHz}Hz /${this.ctl.divider} scale ${this.ctl.scale} frames ${s.frames} late ${s.missed} cpu ${cpuP90.toFixed(1)} gpu ${gpuP90?.toFixed(1) ?? "-"}`);
		this.raw.length = 0;
		this.drawnIv.length = 0;
		this.cpu.length = 0;
		this.gpu.length = 0;
		this.hidden = false;
		this.secStart = now;
	}
	save(game) {
		const B = game.bundle;
		if (!B.auto || this.played < 10) return;
		this.lastSave = performance.now();
		let settled = `${this.ctl.idx}/${this.ctl.divider}`, most = -1;
		for (const [k, n] of this.secondsAt) if (n > most) {
			most = n;
			settled = k;
		}
		const [idx, divider] = settled.split("/").map(Number);
		const cap = this.ceiling();
		const next = nextVisit({
			tier: B.quality,
			idx,
			divider,
			failed: this.failed,
			up: this.up
		}, this.ctl, cap, Date.now());
		if (TIER_ORDER.indexOf(next.tier) > TIER_ORDER.indexOf(cap)) next.tier = cap;
		writeAutoState({
			gpu: this.gpu_,
			...next,
			at: Date.now()
		});
	}
};
//#endregion
export { AutoQuality };
