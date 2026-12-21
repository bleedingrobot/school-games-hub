import { t as sharedAudio } from "./audio-ZrG5zczU.js";
import { r as ARENA$1 } from "./consts-ByL4bmJI.js";
import { S as ASSETS } from "./mount-BbIUjQ6O.js";
//#region src/games/boostball/engine/audio/mix.ts
var db = (d) => Math.pow(10, d / 20);
var MIX = {
	volumeCurve: 1,
	bus: {
		sfx: 0,
		engine: 0,
		crowd: 0,
		music: 0,
		ui: 0
	},
	master: {
		comp: {
			threshold: -10,
			knee: 6,
			ratio: 2,
			attack: .03,
			release: .25
		},
		limiter: {
			threshold: -4,
			knee: 0,
			ratio: 20,
			attack: .001,
			release: .07
		},
		clipKneeDb: -4.5,
		ceilingDb: -2.2
	},
	caps: {
		total: 52,
		ball: 8,
		car: 6,
		move: 12,
		step: 8,
		boost: 12,
		pad: 8,
		goal: 10,
		crowd: 4,
		ui: 6,
		match: 5
	},
	space: {
		panning: "equalpower",
		panComp: 3,
		ref: 10,
		rolloff: 1.4,
		maxDist: 400,
		airFull: 18e3,
		airHalf: 40,
		airFrom: 14,
		soundSpeed: 343,
		delayScale: .6,
		maxDelay: .2
	},
	slowmo: { pitch: .35 },
	replay: {
		db: -2,
		lowpass: 2500,
		pitch: .45,
		loopsDb: -2,
		ref: 25
	},
	pause: { fade: .05 },
	cut: {
		hold: .14,
		fade: .025
	},
	engine: {
		layers: [
			{
				file: "engine_exhaust_low",
				ratio: 1,
				db: -3
			},
			{
				file: "engine_exhaust_mid",
				ratio: 1.318,
				db: -4
			},
			{
				file: "engine_exhaust_high",
				ratio: 2.016,
				db: -2
			}
		],
		hp: 280,
		idle: {
			file: "engine_idle",
			db: -2,
			fadeEnd: 1.22,
			rateRise: .3
		},
		vmax: 23,
		gear: {
			up: 12.8,
			down: 10.8,
			r1: 2.45,
			drop: .8,
			top: 1,
			cut: .14,
			cutDb: -4,
			shiftTc: .05
		},
		rTop: 2.45,
		revCurve: .85,
		flare: .12,
		reverseRev: .75,
		launch: .75,
		launchTc: .55,
		airKeep: .55,
		airRev: .7,
		frozenRev: .5,
		revUp: .14,
		revDown: .24,
		playerDb: -19.5,
		othersDb: -16,
		liftDb: 0,
		speedDb: 2,
		lpLift: 220,
		lpLoad: 520,
		lpRev: .4,
		hissHp: 6e3,
		hissDb: -11,
		othersRef: 6,
		othersRolloff: 1.2,
		detune: .05,
		doppler: .7,
		tc: .05
	},
	boost: {
		loop: {
			file: "boost_roar_loop",
			playerDb: -21.5,
			othersDb: -18.5,
			attack: .02,
			release: .035,
			hp: 30,
			sub: 0,
			swellDb: 0,
			swellPeak: .42,
			swellTime: .62
		},
		start: {
			files: ["boost_ignition"],
			db: -16,
			cat: "boost",
			jitter: .04
		},
		thump: {
			files: [
				"land_light_1",
				["land_light_2", -2],
				"land_light_3"
			],
			db: -17,
			cat: "boost",
			jitter: .05,
			rate: .8,
			lp: 180
		},
		startFade: .04,
		end: {
			files: ["boost_release"],
			db: -28.4,
			cat: "boost",
			jitter: .04
		},
		minGap: .12,
		minBurn: .08
	},
	tyre: {
		skid: {
			file: "tyre_skid_loop",
			db: -21,
			slipFrom: 1.5,
			slipFull: 8,
			handbrakeShare: .65,
			rate: [.8, .95],
			lp: 5e3
		},
		roll: {
			file: "tyre_roll_loop",
			db: -24,
			rate: [.6, 1.3]
		}
	},
	move: {
		jump: {
			files: [
				"jump_air_1",
				"jump_air_2",
				"jump_air_3",
				"jump_air_4"
			],
			db: -18,
			cat: "move",
			jitter: .03,
			hp: 40,
			air: -5.5,
			airHz: 1200,
			body: [280, 3.5]
		},
		doubleJump: {
			files: [
				"jump_air_1",
				"jump_air_2",
				"jump_air_3",
				"jump_air_4"
			],
			db: -17,
			cat: "move",
			jitter: .03,
			rate: .93,
			hp: 40,
			air: -5.5,
			airHz: 1200,
			body: [280, 3.5]
		},
		whoosh: {
			files: [
				"dodge_air_1",
				"dodge_air_2",
				"dodge_air_3"
			],
			db: -18,
			cat: "move",
			jitter: .03,
			hp: 30,
			air: -8,
			airHz: 3200
		},
		landLight: {
			files: ["land_light_1", ["land_heavy_2", -4]],
			db: -9,
			cat: "move",
			jitter: .07
		},
		landHeavy: {
			files: [
				"land_heavy_1",
				"land_heavy_2",
				"land_heavy_3"
			],
			db: -11,
			cat: "move",
			jitter: .06,
			air: 6
		},
		step: {
			files: [
				"panda_step_1",
				"panda_step_2",
				"panda_step_3",
				"panda_step_4"
			],
			db: -15,
			cat: "step",
			jitter: .09,
			hp: 70
		},
		pose: {
			files: [
				"dodge_air_1",
				"dodge_air_2",
				"dodge_air_3"
			],
			db: -27,
			cat: "move",
			jitter: .05,
			rate: 1.5,
			hp: 200
		},
		kick: {
			files: [
				"dodge_air_1",
				"dodge_air_2",
				"dodge_air_3"
			],
			db: -17,
			cat: "move",
			jitter: .05,
			rate: 1.22,
			hp: 60
		},
		kickHit: {
			files: ["panda_kick_1", "panda_kick_2"],
			db: -8,
			cat: "move",
			jitter: .05
		},
		gas: {
			files: [
				"panda_gas_1",
				"panda_gas_2",
				"panda_gas_3",
				"panda_gas_4"
			],
			db: -15,
			cat: "boost",
			jitter: .12
		},
		gasEvery: .3,
		gasFlameDb: -14,
		gasOthersDb: -4,
		stepFrom: .6,
		stepSlow: 2.7,
		stepFast: 6.4,
		stepTop: 16,
		stepPlayerDb: 0,
		stepOthersDb: -4,
		landMin: 120,
		landHeavyFrom: 600,
		landMax: 2e3,
		landLightRange: 11,
		landHeavyRange: 6
	},
	ball: {
		light: {
			files: [
				"ball_kick_1",
				"ball_kick_2",
				"ball_kick_3",
				"ball_kick_4"
			],
			db: -18.5,
			cat: "ball",
			jitter: .06,
			ref: 14,
			lp: 2e3,
			cut: .12
		},
		medium: {
			files: [
				"ball_kick_1",
				"ball_kick_2",
				"ball_kick_3",
				"ball_kick_4"
			],
			db: -14.5,
			cat: "ball",
			jitter: .06,
			ref: 14,
			hp: 150
		},
		heavy: {
			files: [
				"ball_kick_1",
				"ball_kick_2",
				"ball_kick_3",
				"ball_kick_4"
			],
			db: -11,
			cat: "ball",
			jitter: .06,
			ref: 14
		},
		hitMin: 60,
		mediumFrom: 700,
		heavyFrom: 1700,
		hitMax: 3500,
		hitRange: 7,
		hitGap: .07,
		bounce: {
			files: [
				"ball_bounce_1",
				"ball_bounce_2",
				"ball_bounce_3",
				"ball_bounce_4"
			],
			db: -11,
			cat: "ball",
			jitter: .07
		},
		wall: {
			files: [
				"ball_wall_1",
				"ball_wall_2",
				["ball_wall_3", 2],
				"ball_wall_4"
			],
			db: -12,
			cat: "ball",
			jitter: .07
		},
		post: {
			files: [
				"post_ding_1",
				"post_ding_2",
				"post_ding_3"
			],
			db: -13,
			cat: "ball",
			jitter: .04
		},
		net: {
			files: ["ball_net_1"],
			db: -18,
			cat: "ball",
			ref: 25
		},
		bounceMin: 110,
		bounceMax: 1800,
		bounceRange: 15,
		bounceGap: .09,
		postBand: .9
	},
	car: {
		wall: {
			files: [
				["car_wall_1", -4],
				"car_wall_2",
				["car_wall_3", 2]
			],
			db: -13,
			cat: "car",
			jitter: .07
		},
		floor: {
			files: [
				"land_heavy_1",
				"land_heavy_2",
				"land_heavy_3"
			],
			db: -10,
			cat: "car",
			jitter: .07,
			rate: .92,
			air: 6
		},
		impactMin: 250,
		impactMax: 1800,
		impactRange: 12,
		impactGap: .25,
		bump: {
			files: [
				"car_bump_1",
				"car_bump_2",
				["car_bump_3", 3],
				["car_bump_4", -5]
			],
			db: -10,
			cat: "car",
			jitter: .07
		},
		bumpMin: 150,
		bumpMax: 1800,
		bumpRange: 11,
		bumpGap: .15,
		demo: {
			files: ["demo_explosion_1", "demo_explosion_2"],
			db: -10,
			cat: "car",
			jitter: .04,
			ref: 20
		}
	},
	pad: {
		small: {
			files: ["pad_small_1"],
			db: -13,
			cat: "pad",
			jitter: .06,
			hp: 2e3,
			air: 4
		},
		big: {
			files: ["pad_big_1", "pad_big_2"],
			db: -13,
			cat: "pad",
			jitter: .03,
			hp: 1500
		},
		thump: {
			files: [
				"land_light_1",
				["land_light_2", -2],
				"land_light_3"
			],
			db: -14,
			cat: "pad",
			jitter: .05,
			rate: .8,
			lp: 180
		},
		othersDb: -14
	},
	match: {
		beep: {
			files: ["countdown_beep"],
			db: -8,
			cat: "match"
		},
		go: {
			files: ["countdown_go"],
			db: -6,
			cat: "match"
		},
		tick: {
			files: ["countdown_beep"],
			db: -16,
			cat: "match"
		},
		whistleFirst: {
			files: ["whistle_long"],
			db: -21,
			cat: "match"
		},
		whistleRestart: {
			files: ["whistle_short"],
			db: -22,
			cat: "match"
		},
		whistleFinal: {
			files: ["whistle_final"],
			db: -19,
			cat: "match"
		},
		endHorn: {
			files: ["match_end_horn"],
			db: -8,
			cat: "match"
		},
		endHornDelay: .9,
		overtime: {
			files: ["overtime_horn"],
			db: -10,
			cat: "match"
		}
	},
	goal: {
		crack: {
			files: ["goal_explosion_crack"],
			db: -14,
			cat: "goal",
			hp: 300,
			air: 8
		},
		crackle: {
			files: ["goal_explosion_crackle"],
			db: -9,
			cat: "goal",
			air: 12
		},
		body: {
			files: ["goal_explosion_body"],
			db: -27,
			cat: "goal",
			ref: 30
		},
		sub: {
			files: ["goal_explosion_sub"],
			db: -25,
			cat: "goal"
		},
		horn: {
			files: ["match_end_horn"],
			db: -15,
			cat: "goal",
			rate: .5,
			lp: 380,
			fadeAt: 3.3,
			fadeTime: 1.5
		},
		hornDelay: .5,
		roar: {
			files: ["crowd_goal_roar_1", ["crowd_goal_roar_3", -1]],
			db: -13,
			cat: "goal"
		},
		roarDelay: .12,
		duck: {
			db: -12,
			hold: 3.5,
			release: 1.2
		},
		demoDuck: {
			db: -5,
			hold: .8,
			release: .6
		},
		replayDb: 0
	},
	crowd: {
		murmur: {
			file: "crowd_murmur_loop",
			matchDb: -15,
			freeplayDb: -23
		},
		chant: {
			file: "crowd_ambience_loop",
			calmDb: -24,
			excitedDb: -6,
			freeplayDb: -14,
			lpCalm: 1500,
			lpExcited: 9e3
		},
		ooh: {
			files: ["crowd_ooh_1"],
			db: -5,
			cat: "crowd"
		},
		cheer: {
			files: [
				"crowd_cheer_1",
				"crowd_cheer_2",
				["crowd_cheer_3", 2]
			],
			db: -7,
			cat: "crowd"
		},
		freeplayReactDb: -8,
		reactGap: 7,
		oohDelay: .25,
		nearMissSpeed: 500,
		nearMissSide: 6,
		nearMissUp: 4,
		saveCheerSpeed: 1100,
		up: .4,
		down: 2.6,
		base: .1,
		countdown: .35,
		goalHold: 5,
		replay: .3,
		proxNear: 8,
		proxFar: 45,
		speedFull: 30,
		shotSpeed: 10,
		shotTime: 1.6
	},
	music: {
		menuDb: 0,
		playDb: -9,
		levelTc: .5,
		crossfade: 2.5,
		switchAfter: 2
	},
	ui: {
		hover: {
			files: ["ui_hover"],
			db: -6,
			cat: "ui"
		},
		click: {
			files: ["ui_click"],
			db: -8,
			cat: "ui"
		},
		select: {
			files: ["ui_select"],
			db: -8,
			cat: "ui"
		},
		back: {
			files: ["ui_back"],
			db: -8,
			cat: "ui"
		},
		chat: {
			files: ["chat_ping"],
			db: -12,
			cat: "ui"
		},
		ballcam: {
			files: ["ballcam_click"],
			db: -14,
			cat: "ui"
		}
	}
};
var names = (o, out) => {
	if (!o || typeof o !== "object") return;
	const r = o;
	if (typeof r.file === "string") out.add(r.file);
	if (Array.isArray(r.files)) for (const f of r.files) out.add(typeof f === "string" ? f : f[0]);
	for (const k of Object.keys(r)) if (k !== "files") names(r[k], out);
};
function soundFiles() {
	const s = /* @__PURE__ */ new Set();
	names(MIX, s);
	return [...s].sort();
}
//#endregion
//#region src/games/boostball/engine/audio/mixer.ts
var makeCarSnap = () => ({
	x: 0,
	y: 0,
	z: 0,
	speed: 0,
	lat: 0,
	throttle: 0,
	boosting: false,
	onGround: true,
	handbrake: 0,
	demoed: false,
	frozen: false
});
var makeSnap = () => ({
	lx: 0,
	ly: 2,
	lz: 0,
	fx: 0,
	fy: 0,
	fz: 1,
	ux: 0,
	uy: 1,
	uz: 0,
	cars: [],
	nCars: 0,
	player: 0,
	bx: 0,
	by: 1,
	bz: 0,
	bvx: 0,
	bvy: 0,
	bvz: 0,
	ballGone: false,
	match: false,
	phase: "playing",
	paused: false,
	menu: false,
	timeScale: 1,
	replay: false,
	replaySpeed: 1,
	vMaster: .8,
	vSfx: 1,
	vMusic: .5,
	vCrowd: .7
});
var P = (p, v) => {
	p.value = v;
	return {
		p,
		v
	};
};
var set = (c, v, t, tc) => {
	if (Math.abs(v - c.v) <= 1e-4 * (1 + Math.abs(v))) return;
	c.v = v;
	c.p.setTargetAtTime(v, t, tc);
};
var clamp = (x, a, b) => x < a ? a : x > b ? b : x;
var smooth = (a, b, x) => {
	const t = clamp((x - a) / (b - a), 0, 1);
	return t * t * (3 - 2 * t);
};
var HALF_PI = Math.PI / 2;
var vol = (v) => Math.pow(clamp(v, 0, 1), MIX.volumeCurve);
var Mixer = class {
	/** The last node before the speakers: Boost Ball disconnects it when the game closes (the sound player is the site's, shared). */
	masterOut = null;
	ctx;
	buffers;
	opts;
	musicIn;
	output;
	log = null;
	stats = {
		started: {},
		dropped: {},
		maxVoices: {},
		maxTotal: 0,
		loops: 0,
		cuts: 0,
		pauses: 0
	};
	excitement = 0;
	sum;
	master;
	bus;
	gate;
	loopTone;
	loopLevel;
	loopsIn;
	musicLevel;
	duckGain;
	listener = null;
	cars = [];
	voices = [];
	lastPick = /* @__PURE__ */ new Map();
	last = makeSnap();
	lastT = -1;
	worldRate = 1;
	replay = false;
	paused = false;
	gateHold = -1;
	snapRevs = true;
	murmur = null;
	chant = null;
	chantF = null;
	excHold = 0;
	lastReact = -100;
	pendingOoh = -1;
	shotOnTarget = -100;
	lastBallHit = -100;
	lastBounce = -100;
	kickoffs = 0;
	rng;
	constructor(ctx, buffers, opts) {
		this.ctx = ctx;
		this.buffers = buffers;
		this.opts = opts;
		this.rng = (opts.seed ?? 12345) >>> 0;
		const M = MIX.master;
		this.sum = ctx.createGain();
		const masterNode = ctx.createGain();
		this.master = P(masterNode.gain, 0);
		if (opts.bypassMaster) {
			this.sum.connect(masterNode);
			this.output = this.sum;
		} else {
			const comp = ctx.createDynamicsCompressor();
			comp.threshold.value = M.comp.threshold;
			comp.knee.value = M.comp.knee;
			comp.ratio.value = M.comp.ratio;
			comp.attack.value = M.comp.attack;
			comp.release.value = M.comp.release;
			const t1 = ctx.createGain();
			t1.gain.value = opts.trims.comp;
			const lim = ctx.createDynamicsCompressor();
			lim.threshold.value = M.limiter.threshold;
			lim.knee.value = M.limiter.knee;
			lim.ratio.value = M.limiter.ratio;
			lim.attack.value = M.limiter.attack;
			lim.release.value = M.limiter.release;
			const t2 = ctx.createGain();
			t2.gain.value = opts.trims.limiter * .5;
			const clip = ctx.createWaveShaper();
			clip.curve = softClipCurve(db(M.clipKneeDb), db(M.ceilingDb));
			clip.oversample = "4x";
			this.sum.connect(comp).connect(t1).connect(lim).connect(t2).connect(clip).connect(masterNode);
			this.output = clip;
		}
		masterNode.connect(ctx.destination);
		this.masterOut = masterNode;
		const mk = (_name) => {
			const node = ctx.createGain();
			node.connect(this.sum);
			return {
				node,
				gain: P(node.gain, 0)
			};
		};
		this.bus = {
			sfx: mk("sfx"),
			engine: mk("engine"),
			crowd: mk("crowd"),
			music: mk("music"),
			ui: mk("ui")
		};
		this.loopsIn = ctx.createGain();
		const tone = ctx.createBiquadFilter();
		tone.type = "lowpass";
		tone.Q.value = .5;
		this.loopTone = P(tone.frequency, 2e4);
		const lvl = ctx.createGain();
		this.loopLevel = P(lvl.gain, 1);
		const gate = ctx.createGain();
		this.gate = P(gate.gain, 0);
		this.loopsIn.connect(tone).connect(lvl).connect(gate).connect(this.bus.engine.node);
		this.musicIn = ctx.createGain();
		const ml = ctx.createGain();
		this.musicLevel = P(ml.gain, db(MIX.music.playDb));
		this.duckGain = ctx.createGain();
		this.musicIn.connect(ml).connect(this.duckGain).connect(this.bus.music.node);
		const L = ctx.listener;
		if (L.positionX) this.listener = [
			P(L.positionX, 0),
			P(L.positionY, 2),
			P(L.positionZ, 0),
			P(L.forwardX, 0),
			P(L.forwardY, 0),
			P(L.forwardZ, 1),
			P(L.upX, 0),
			P(L.upY, 1),
			P(L.upZ, 0)
		];
	}
	rand() {
		let t = this.rng += 1831565813;
		t = Math.imul(t ^ t >>> 15, t | 1);
		t ^= t + Math.imul(t ^ t >>> 7, t | 61);
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	}
	loop(file, dest, t, gain = 0, filter) {
		const ctx = this.ctx;
		const src = ctx.createBufferSource();
		const buf = this.buffers.get(file);
		if (buf) src.buffer = buf;
		src.loop = true;
		const g = ctx.createGain();
		if (filter) {
			const bq = ctx.createBiquadFilter();
			bq.type = filter.type;
			bq.frequency.value = filter.f;
			bq.Q.value = .6;
			if (filter.shelf) {
				const sh = ctx.createBiquadFilter();
				sh.type = "lowshelf";
				sh.frequency.value = 90;
				sh.gain.value = filter.shelf;
				const dry = ctx.createBiquadFilter();
				dry.type = "lowpass";
				dry.frequency.value = 110;
				dry.Q.value = .6;
				src.connect(g);
				g.connect(bq).connect(dest);
				g.connect(dry).connect(sh).connect(dest);
			} else src.connect(g).connect(bq).connect(dest);
		} else src.connect(g).connect(dest);
		src.start(t, buf ? this.rand() * buf.duration * .9 : 0);
		this.stats.loops++;
		return {
			src,
			g,
			gain: P(g.gain, gain),
			rate: P(src.playbackRate, 1)
		};
	}
	makeCar(isPlayer, index, t) {
		const ctx = this.ctx;
		const E = MIX.engine;
		const out = ctx.createGain();
		const panner = ctx.createPanner();
		panner.panningModel = MIX.space.panning;
		panner.distanceModel = "inverse";
		panner.refDistance = E.othersRef;
		panner.rolloffFactor = E.othersRolloff;
		panner.maxDistance = MIX.space.maxDist;
		let direct = null, spatial = null, air = null, airF = null;
		if (isPlayer) {
			const d = ctx.createGain(), s = ctx.createGain();
			direct = P(d.gain, 1);
			spatial = P(s.gain, 0);
			out.connect(d).connect(this.loopsIn);
			out.connect(s).connect(panner).connect(this.loopsIn);
		} else {
			air = ctx.createBiquadFilter();
			air.type = "lowpass";
			air.Q.value = .5;
			airF = P(air.frequency, MIX.space.airFull);
			out.connect(air).connect(panner).connect(this.loopsIn);
		}
		const engLp = ctx.createBiquadFilter();
		engLp.type = "lowpass";
		engLp.Q.value = .6;
		const engLp2 = ctx.createBiquadFilter();
		engLp2.type = "lowpass";
		engLp2.Q.value = .6;
		const engG = ctx.createGain();
		engLp.connect(engLp2).connect(engG).connect(out);
		const layerHp = ctx.createBiquadFilter();
		layerHp.type = "highpass";
		layerHp.Q.value = .7;
		layerHp.frequency.value = E.hp;
		layerHp.connect(engLp);
		const hissHp = ctx.createBiquadFilter();
		hissHp.type = "highpass";
		hissHp.Q.value = .7;
		hissHp.frequency.value = E.hissHp;
		const hissG = ctx.createGain();
		hissG.gain.value = 0;
		layerHp.connect(hissHp).connect(hissG).connect(engG);
		const layers = E.layers.map((l) => this.loop(l.file, layerHp, t));
		const idle = isPlayer ? this.loop(E.idle.file, engLp, t) : null;
		return {
			isPlayer,
			out,
			outGain: P(out.gain, 1),
			panner,
			px: P(panner.positionX, 0),
			py: P(panner.positionY, 0),
			pz: P(panner.positionZ, 0),
			direct,
			spatial,
			air,
			airF,
			layers,
			idle,
			engLp,
			engF: P(engLp.frequency, E.lpLift),
			engF2: P(engLp2.frequency, E.lpLift),
			engGain: P(engG.gain, 0),
			hiss: P(hissG.gain, 0),
			boost: this.loop(MIX.boost.loop.file, out, t, 0, {
				type: "highpass",
				f: MIX.boost.loop.hp,
				shelf: MIX.boost.loop.sub
			}),
			skid: this.loop(MIX.tyre.skid.file, out, t, 0, {
				type: "lowpass",
				f: MIX.tyre.skid.lp
			}),
			roll: isPlayer ? this.loop(MIX.tyre.roll.file, out, t) : null,
			rev: 1,
			detune: isPlayer ? 1 : 1 + (index * .618 % 1 * 2 - 1) * E.detune,
			dist: -1,
			doppler: 1,
			gear: 1,
			shiftAt: -10,
			loadSlow: 0,
			boostOn: false,
			boostSince: 0,
			lastBoostShot: -10,
			gasAt: 0,
			boostShot: null,
			lastImpact: -10,
			lastLand: -10,
			lastBump: -10,
			stride: .5
		};
	}
	dropCar(c, t) {
		c.out.gain.setTargetAtTime(0, t, .03);
		const stop = t + .3;
		for (const l of [
			...c.layers,
			c.idle,
			c.boost,
			c.skid,
			c.roll
		]) if (l) l.src.stop(stop);
		const out = c.out, pan = c.panner;
		c.boost.src.onended = () => {
			out.disconnect();
			pan.disconnect();
		};
	}
	ensureCars(s, t) {
		const n = this.opts.playerOnly ? Math.min(1, s.nCars) : s.nCars;
		if (this.cars.length === n && (n === 0 || this.cars[s.player]?.isPlayer)) return;
		for (const c of this.cars) this.dropCar(c, t);
		this.cars = [];
		for (let i = 0; i < n; i++) this.cars.push(this.makeCar(i === s.player, i, t));
		this.snapRevs = true;
	}
	updateCar(c, s, snap, t, dt) {
		const E = MIX.engine, B = MIX.boost.loop, T = MIX.tyre;
		const alive = !s.demoed;
		const tc = E.tc;
		if (!c.isPlayer || snap.replay) {
			set(c.px, s.x, t, .03);
			set(c.py, s.y, t, .03);
			set(c.pz, s.z, t, .03);
			const dx = s.x - snap.lx, dy = s.y - snap.ly, dz = s.z - snap.lz;
			const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
			if (c.dist >= 0 && Math.abs(d - c.dist) < 5) c.doppler = clamp(1 - (d - c.dist) / dt / MIX.space.soundSpeed * E.doppler, .88, 1.12);
			else c.doppler = 1;
			c.dist = d;
			if (c.airF) set(c.airF, airCutoff(d), t, .08);
			let near = 1;
			if (snap.replay) {
				const R = MIX.replay.ref, r0 = E.othersRef, k = E.othersRolloff;
				near = R / (R + k * (Math.max(d, R) - R)) / (r0 / (r0 + k * (Math.max(d, r0) - r0)));
			}
			set(c.outGain, near, t, .05);
		} else {
			set(c.outGain, 1, t, .05);
			c.doppler = 1;
			c.dist = -1;
		}
		if (c.direct && c.spatial) {
			set(c.direct, snap.replay ? 0 : 1, t, .03);
			set(c.spatial, snap.replay ? 1 : 0, t, .03);
		}
		const load = alive ? s.boosting ? 1 : Math.min(1, Math.abs(s.throttle)) : 0;
		const speedN = Math.min(1, s.speed / E.vmax);
		const G = E.gear;
		const reverse = s.throttle < -.1;
		if (c.gear === 1 && s.speed > G.up && s.onGround && !s.frozen && !reverse) {
			c.gear = 2;
			if (!this.snapRevs) c.shiftAt = t;
		} else if (c.gear === 2 && (s.speed < G.down || reverse)) c.gear = 1;
		const rGround = c.gear === 1 ? 1 + (G.r1 - 1) * Math.pow(Math.min(1, s.speed / G.up), E.revCurve) * (reverse ? E.reverseRev : 1) : G.r1 * (G.drop + (G.top - G.drop) * clamp((s.speed - G.up) / (E.vmax - G.up), 0, 1));
		c.loadSlow += (load - c.loadSlow) * (1 - Math.exp(-dt / E.launchTc));
		const kick = s.onGround && !s.frozen ? Math.max(0, load - c.loadSlow) * (1 - Math.min(1, s.speed / G.up)) : 0;
		let rT;
		if (s.frozen) rT = 1 + (E.rTop - 1) * E.frozenRev * Math.min(1, Math.abs(s.throttle));
		else if (s.onGround) rT = rGround * (1 + E.flare * load) + E.launch * kick;
		else rT = Math.max(1 + (rGround - 1) * E.airKeep, 1 + (E.rTop - 1) * E.airRev * load);
		const shifting = t - c.shiftAt < G.cut;
		if (this.snapRevs) c.rev = rT;
		else c.rev += (rT - c.rev) * (1 - Math.exp(-dt / (shifting ? G.shiftTc : rT > c.rev ? E.revUp : E.revDown)));
		const r = c.rev;
		const pitch = c.detune * this.worldRate * c.doppler;
		const L = E.layers;
		const idleMix = c.idle ? clamp((r - 1) / (E.idle.fadeEnd - 1), 0, 1) : 1;
		const up = Math.sin(idleMix * HALF_PI);
		for (let i = 0; i < L.length; i++) {
			let g = 0;
			if (i === 0 && r <= L[0].ratio) g = 1;
			else if (i === L.length - 1 && r >= L[i].ratio) g = 1;
			else if (i < L.length - 1 && r >= L[i].ratio && r < L[i + 1].ratio) g = Math.cos(Math.log(r / L[i].ratio) / Math.log(L[i + 1].ratio / L[i].ratio) * HALF_PI);
			else if (i > 0 && r >= L[i - 1].ratio && r < L[i].ratio) g = Math.sin(Math.log(r / L[i - 1].ratio) / Math.log(L[i].ratio / L[i - 1].ratio) * HALF_PI);
			set(c.layers[i].gain, g * up * db(L[i].db), t, tc);
			set(c.layers[i].rate, clamp(r / L[i].ratio * pitch, .35, 2.4), t, tc);
		}
		if (c.idle) {
			set(c.idle.gain, Math.cos(idleMix * HALF_PI) * db(E.idle.db), t, tc);
			set(c.idle.rate, (1 + (r - 1) * E.idle.rateRise) * this.worldRate, t, tc);
		}
		const revN = clamp((r - 1) / (E.rTop - 1), 0, 1);
		const frozenLoad = s.frozen ? Math.min(1, Math.abs(s.throttle)) : shifting ? load * .3 : load;
		const engDb = (c.isPlayer ? E.playerDb : E.othersDb) + E.liftDb * (1 - frozenLoad) + E.speedDb * revN + (shifting ? G.cutDb : 0);
		const motor = alive && !s.onFoot;
		set(c.engGain, motor ? db(engDb) : 0, t, motor ? shifting ? .03 : .07 : .03);
		const engF = Math.min(16e3, (E.lpLift + (E.lpLoad - E.lpLift) * frozenLoad) * (1 + E.lpRev * revN));
		set(c.engF, engF, t, shifting ? .03 : .07);
		set(c.engF2, engF, t, shifting ? .03 : .07);
		set(c.hiss, motor ? frozenLoad * db(E.hissDb) : 0, t, .07);
		if (s.onFoot && alive && s.onGround && !s.frozen && s.speed > MIX.move.stepFrom && !snap.paused) {
			const V = MIX.move;
			c.stride += dt * snap.timeScale * (V.stepSlow + (V.stepFast - V.stepSlow) * Math.min(1, s.speed / V.stepTop));
			if (c.stride >= 1) {
				c.stride %= 1;
				this.shot(V.step, "step", t, {
					x: s.x,
					y: s.y,
					z: s.z,
					world: true,
					db: (c.isPlayer ? V.stepPlayerDb : V.stepOthersDb) - 5 * (1 - Math.min(1, s.speed / 6))
				});
			}
		} else if (!s.onGround) c.stride = .85;
		const burning = alive && s.boosting && !s.frozen;
		const since = t - c.boostSince;
		const swell = B.swellDb * (since < B.swellPeak ? since / B.swellPeak : clamp(1 - (since - B.swellPeak) / (B.swellTime - B.swellPeak), 0, 1));
		set(c.boost.gain, burning ? db((c.isPlayer ? B.playerDb : B.othersDb) + swell + (s.onFoot ? MIX.move.gasFlameDb : 0)) : 0, t, burning ? B.attack : B.release);
		set(c.boost.rate, (.96 + .1 * speedN) * pitch, t, .1);
		if (s.onFoot && burning && !snap.paused && t >= c.gasAt) {
			const V = MIX.move;
			c.gasAt = t + V.gasEvery * (.8 + .5 * this.rand());
			this.shot(V.gas, "gas", t, {
				x: s.x,
				y: s.y,
				z: s.z,
				world: true,
				db: c.isPlayer ? 0 : V.gasOthersDb,
				flat: c.isPlayer && !this.replay
			});
		} else if (!burning) c.gasAt = 0;
		const grip = motor && s.onGround ? 1 : 0;
		const slip = smooth(T.skid.slipFrom, T.skid.slipFull, s.lat) * (1 - T.skid.handbrakeShare + T.skid.handbrakeShare * s.handbrake) * grip;
		set(c.skid.gain, slip * db(T.skid.db), t, slip > c.skid.gain.v ? .05 : .09);
		set(c.skid.rate, (T.skid.rate[0] + (T.skid.rate[1] - T.skid.rate[0]) * speedN) * pitch, t, .1);
		if (c.roll) {
			set(c.roll.gain, grip * Math.pow(speedN, .7) * db(T.roll.db), t, .08);
			set(c.roll.rate, (T.roll.rate[0] + (T.roll.rate[1] - T.roll.rate[0]) * speedN) * this.worldRate, t, .1);
		}
	}
	pick(def) {
		const n = def.files.length;
		if (n === 1) return def.files[0];
		const last = this.lastPick.get(def) ?? -1;
		let i = Math.floor(this.rand() * (last < 0 ? n : n - 1));
		if (last >= 0 && i >= last) i++;
		this.lastPick.set(def, i);
		return def.files[i];
	}
	shot(def, group, t, o = {}) {
		const cat = def.cat;
		const st = this.stats;
		const world = !!o.world;
		const rp = world && (o.replay ?? this.replay);
		let inCat = 0, total = 0;
		for (const v of this.voices) if (v.end > t) {
			total++;
			if (v.cat === cat) inCat++;
		}
		if (inCat >= MIX.caps[cat] || total >= MIX.caps.total && cat !== "goal" && cat !== "match") {
			st.dropped[group] = (st.dropped[group] ?? 0) + 1;
			return null;
		}
		const ref = this.pick(def);
		const name = typeof ref === "string" ? ref : ref[0];
		const buf = this.buffers.get(name);
		if (!buf) return null;
		const ctx = this.ctx;
		const S = MIX.space;
		let gainDb = def.db + (typeof ref === "string" ? 0 : ref[1]) + (o.db ?? 0) + (rp ? MIX.replay.db : 0);
		let rate = (def.rate ?? 1) * (o.rate ?? 1) * (def.jitter ? 1 + (this.rand() * 2 - 1) * def.jitter : 1);
		if (world) rate *= this.worldRate;
		rate = clamp(rate, .4, 2.2);
		const positional = o.x !== void 0 && !o.flat;
		if (positional) gainDb += S.panComp;
		let dist = 0, delay = o.delay ?? 0;
		const src = ctx.createBufferSource();
		src.buffer = buf;
		src.playbackRate.value = rate;
		const g = ctx.createGain();
		g.gain.value = db(gainDb);
		let node = src.connect(g);
		let lp = null, pan = null, tone = null, shelf = null;
		if (def.air) {
			const sh = ctx.createBiquadFilter();
			sh.type = "highshelf";
			sh.frequency.value = def.airHz ?? 4e3;
			sh.gain.value = def.air;
			node = node.connect(sh);
			shelf = sh;
		}
		if (def.body) {
			const pk = ctx.createBiquadFilter();
			pk.type = "peaking";
			pk.frequency.value = def.body[0];
			pk.Q.value = 1;
			pk.gain.value = def.body[1];
			node = node.connect(pk);
			const prev = shelf;
			shelf = pk;
			if (prev) {
				const d = prev;
				src.addEventListener("ended", () => d.disconnect());
			}
		}
		if (def.hp || def.lp) {
			tone = ctx.createBiquadFilter();
			tone.type = def.hp ? "highpass" : "lowpass";
			tone.Q.value = .6;
			tone.frequency.value = def.hp ?? def.lp;
			node = node.connect(tone);
			if (def.hp && def.lp) {
				const t2 = ctx.createBiquadFilter();
				t2.type = "lowpass";
				t2.Q.value = .6;
				t2.frequency.value = def.lp;
				node = node.connect(t2);
			}
		}
		let cutoff = rp ? MIX.replay.lowpass : 0;
		if (positional) {
			const L = this.last;
			const dx = o.x - L.lx, dy = o.y - L.ly, dz = o.z - L.lz;
			dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
			delay += Math.min(S.maxDelay, dist / S.soundSpeed * S.delayScale);
			if (dist > S.airFrom) {
				const a = airCutoff(dist);
				cutoff = cutoff ? Math.min(cutoff, a) : a;
			}
		}
		if (cutoff) {
			lp = ctx.createBiquadFilter();
			lp.type = "lowpass";
			lp.Q.value = .5;
			lp.frequency.value = cutoff;
			node = node.connect(lp);
		}
		if (positional) {
			pan = ctx.createPanner();
			pan.panningModel = S.panning;
			pan.distanceModel = "inverse";
			const rd = rp ? Math.max(def.ref ?? S.ref, MIX.replay.ref) : def.ref ?? S.ref, ro = def.rolloff ?? S.rolloff;
			pan.refDistance = rd;
			pan.rolloffFactor = ro;
			pan.maxDistance = S.maxDist;
			pan.positionX.value = o.x;
			pan.positionY.value = o.y;
			pan.positionZ.value = o.z;
			node = node.connect(pan);
			gainDb += 20 * Math.log10(rd / (rd + ro * (Math.max(dist, rd) - rd)));
		}
		node.connect(this.bus[o.bus ?? (cat === "ui" ? "ui" : cat === "crowd" ? "crowd" : "sfx")].node);
		const at = t + delay;
		src.start(at);
		src.onended = () => {
			g.disconnect();
			shelf?.disconnect();
			tone?.disconnect();
			lp?.disconnect();
			pan?.disconnect();
		};
		let end = at + buf.duration / rate;
		if (def.fadeAt && def.fadeTime && def.fadeAt < end - at) {
			g.gain.setValueAtTime(db(gainDb), at + def.fadeAt);
			g.gain.linearRampToValueAtTime(0, at + def.fadeAt + def.fadeTime);
			const stop = Math.min(end, at + def.fadeAt + def.fadeTime + .02);
			src.stop(stop);
			end = stop;
		}
		if (def.cut && def.cut < end - at) {
			g.gain.setValueAtTime(db(gainDb), at + def.cut);
			g.gain.linearRampToValueAtTime(0, at + def.cut + .03);
			src.stop(at + def.cut + .04);
			end = at + def.cut + .04;
		}
		const voice = {
			cat,
			end,
			src,
			g,
			world
		};
		this.voices.push(voice);
		st.started[group] = (st.started[group] ?? 0) + 1;
		inCat++;
		total++;
		if (inCat > (st.maxVoices[cat] ?? 0)) st.maxVoices[cat] = inCat;
		if (total > st.maxTotal) st.maxTotal = total;
		if (this.log) this.log.push({
			t: at,
			name,
			group,
			cat,
			db: Math.round(gainDb * 10) / 10,
			dist: Math.round(dist * 10) / 10,
			rate: Math.round(rate * 1e3) / 1e3,
			replay: rp
		});
		return voice;
	}
	release(v, t, tc) {
		if (!v || v.end <= t) return;
		v.g.gain.cancelScheduledValues(t);
		v.g.gain.setTargetAtTime(0, t, tc / 3);
		v.src.stop(t + tc * 2);
		v.end = Math.min(v.end, t + tc * 2);
	}
	note(t, note) {
		if (this.log) this.log.push({
			t,
			name: "",
			group: "note",
			cat: "",
			db: 0,
			dist: 0,
			rate: 1,
			replay: this.replay,
			note
		});
	}
	scaleDb(speed, lo, hi, range) {
		return -range * (1 - clamp((speed - lo) / (hi - lo), 0, 1));
	}
	duck(t, d) {
		const p = this.duckGain.gain;
		p.cancelScheduledValues(t);
		p.setTargetAtTime(db(d.db), t, .06);
		p.setTargetAtTime(1, t + d.hold, d.release);
	}
	react(def, group, t, dbOff = 0) {
		if (t - this.lastReact < MIX.crowd.reactGap) return false;
		this.lastReact = t;
		this.shot(def, group, t, {
			db: dbOff + (this.last.match ? 0 : MIX.crowd.freeplayReactDb),
			bus: "crowd"
		});
		return true;
	}
	cut(t) {
		this.gateHold = t + MIX.cut.hold;
		this.snapRevs = true;
		this.stats.cuts++;
		for (const v of this.voices) if (v.world && v.end > t && v.cat !== "goal") {
			v.g.gain.setTargetAtTime(0, t, MIX.cut.fade);
			v.src.stop(t + .2);
			v.end = t + .2;
		}
		for (const c of this.cars) {
			c.boostOn = false;
			c.boostShot = null;
			c.dist = -1;
		}
		this.pendingOoh = -1;
		this.note(t, "cut");
	}
	event(e, t) {
		const s = this.last;
		const rp = !!e.rp;
		switch (e.k) {
			case "ballHit": {
				const B = MIX.ball;
				if (e.speed < B.hitMin || t - this.lastBallHit < B.hitGap) return;
				this.lastBallHit = t;
				const o = {
					x: e.x,
					y: e.y,
					z: e.z,
					world: true,
					replay: rp,
					db: 0
				};
				if (e.speed < B.mediumFrom) {
					o.db = this.scaleDb(e.speed, B.hitMin, B.mediumFrom, B.hitRange);
					this.shot(B.light, "ballHitLight", t, o);
				} else if (e.speed < B.heavyFrom) {
					o.db = this.scaleDb(e.speed, B.mediumFrom, B.heavyFrom, B.hitRange);
					this.shot(B.medium, "ballHitMedium", t, o);
				} else {
					o.db = this.scaleDb(e.speed, B.heavyFrom, B.hitMax, B.hitRange);
					this.shot(B.heavy, "ballHitHeavy", t, o);
				}
				if (!rp && s.match && t - this.shotOnTarget < .3 && e.speed > MIX.crowd.saveCheerSpeed) {
					this.excHold = Math.max(this.excHold, .8);
					this.react(MIX.crowd.cheer, "crowdCheer", t + .15);
				}
				return;
			}
			case "ballBounce": {
				const B = MIX.ball, A = this.opts.arena;
				if (e.speed < B.bounceMin || t - this.lastBounce < B.bounceGap) return;
				this.lastBounce = t;
				const o = {
					x: e.x,
					y: e.y,
					z: e.z,
					world: true,
					replay: rp,
					db: this.scaleDb(e.speed, B.bounceMin, B.bounceMax, B.bounceRange)
				};
				const ax = Math.abs(e.x);
				const atEnd = Math.abs(e.z) > A.halfLen - 1.2 && Math.abs(e.nz) > .5;
				if (atEnd && (Math.abs(ax - A.goalHalfW) < B.postBand && e.y < A.goalH + B.postBand || Math.abs(e.y - A.goalH) < B.postBand && ax < A.goalHalfW + B.postBand)) this.shot(B.post, "ballPost", t, o);
				else if (Math.abs(e.ny) > .7) this.shot(B.bounce, "ballBounce", t, o);
				else this.shot(B.wall, "ballWall", t, o);
				const C = MIX.crowd;
				if (!rp && atEnd && e.speed > C.nearMissSpeed && ax < A.goalHalfW + C.nearMissSide && e.y < A.goalH + C.nearMissUp && s.phase === "playing") {
					this.pendingOoh = t + C.oohDelay;
					this.excHold = Math.max(this.excHold, .75);
				}
				return;
			}
			case "carImpact": {
				const C = MIX.car, c = this.cars[e.car];
				if (!c || e.speed < C.impactMin || t - c.lastImpact < C.impactGap || t - c.lastLand < .12) return;
				c.lastImpact = t;
				const o = {
					x: e.x,
					y: e.y,
					z: e.z,
					world: true,
					replay: rp,
					db: this.scaleDb(e.speed, C.impactMin, C.impactMax, C.impactRange)
				};
				if (Math.abs(e.ny) > .7) this.shot(C.floor, "carFloor", t, o);
				else this.shot(C.wall, "carWall", t, o);
				return;
			}
			case "bump": {
				const C = MIX.car, c = this.cars[e.car];
				if (e.speed < C.bumpMin || c && t - c.lastBump < C.bumpGap) return;
				if (c) c.lastBump = t;
				this.shot(C.bump, "bump", t, {
					x: e.x,
					y: e.y,
					z: e.z,
					world: true,
					replay: rp,
					db: this.scaleDb(e.speed, C.bumpMin, C.bumpMax, C.bumpRange)
				});
				return;
			}
			case "demo":
				this.shot(MIX.car.demo, "demo", t, {
					x: e.x,
					y: e.y,
					z: e.z,
					world: true,
					replay: rp
				});
				if (!rp) {
					this.duck(t, MIX.goal.demoDuck);
					this.excHold = Math.max(this.excHold, .7);
					if (s.match) this.react(MIX.crowd.cheer, "crowdCheer", t + .3);
				}
				return;
			case "pad": {
				const mine = e.car === s.player && !this.replay;
				const def = e.big ? MIX.pad.big : MIX.pad.small;
				const big = e.big ? 3 : 0;
				if (mine) {
					this.shot(def, e.big ? "padBig" : "padSmall", t, {
						world: true,
						replay: rp
					});
					this.shot(MIX.pad.thump, "padThump", t, {
						world: true,
						replay: rp,
						db: big
					});
				} else {
					this.shot(def, e.big ? "padBigOther" : "padSmallOther", t, {
						x: e.x,
						y: e.y,
						z: e.z,
						world: true,
						replay: rp,
						db: MIX.pad.othersDb
					});
					this.shot(MIX.pad.thump, "padThump", t, {
						x: e.x,
						y: e.y,
						z: e.z,
						world: true,
						replay: rp,
						db: MIX.pad.othersDb + big
					});
				}
				return;
			}
			case "car": {
				const cs = s.cars[e.car], c = this.cars[e.car];
				if (!cs || !c) return;
				const o = {
					x: cs.x,
					y: cs.y,
					z: cs.z,
					world: true,
					replay: rp,
					db: 0,
					rate: 1
				};
				const V = MIX.move;
				switch (e.type) {
					case "jump":
						this.shot(V.jump, "jump", t, o);
						return;
					case "doubleJump":
						this.shot(V.doubleJump, "doubleJump", t, o);
						return;
					case "dodge":
						this.shot(V.whoosh, "dodge", t, o);
						return;
					case "pose":
						this.shot(V.pose, "pose", t, o);
						return;
					case "kick":
						this.shot(V.kick, "kick", t, o);
						return;
					case "kickHit":
						this.shot(V.kickHit, "kickHit", t, o);
						return;
					case "land": {
						const v = e.value;
						if (v < V.landMin || t - c.lastLand < .15) return;
						c.lastLand = t;
						if (v < V.landHeavyFrom) {
							o.db = this.scaleDb(v, V.landMin, V.landHeavyFrom, V.landLightRange);
							this.shot(V.landLight, "landLight", t, o);
						} else {
							o.db = this.scaleDb(v, V.landHeavyFrom, V.landMax, V.landHeavyRange);
							this.shot(V.landHeavy, "landHeavy", t, o);
						}
						return;
					}
					case "boostStart":
						c.boostOn = true;
						c.boostSince = t;
						if (t - c.lastBoostShot < MIX.boost.minGap) return;
						c.lastBoostShot = t;
						if (cs.onFoot) return;
						c.boostShot = this.shot(MIX.boost.start, "boostStart", t, {
							...o,
							flat: c.isPlayer && !this.replay
						});
						return;
					case "boostEnd":
						if (!c.boostOn) return;
						c.boostOn = false;
						this.release(c.boostShot, t, MIX.boost.startFade);
						c.boostShot = null;
						if (t - c.boostSince < MIX.boost.minBurn || t - c.lastBoostShot < MIX.boost.minGap) return;
						c.lastBoostShot = t;
						this.shot(MIX.boost.end, "boostEnd", t, {
							...o,
							flat: c.isPlayer && !this.replay
						});
						return;
				}
				return;
			}
			case "countdown":
				if (e.n > 0) this.shot(MIX.match.beep, "countdownBeep", t);
				else {
					this.shot(MIX.match.go, "countdownGo", t);
					this.shot(this.kickoffs === 0 ? MIX.match.whistleFirst : MIX.match.whistleRestart, "whistle", t + .05, { bus: "crowd" });
					this.kickoffs++;
				}
				return;
			case "tick":
				this.shot(MIX.match.tick, "clockTick", t);
				return;
			case "goal": {
				const G = MIX.goal;
				const at = {
					x: e.x,
					y: e.y,
					z: e.z
				};
				if (rp) {
					this.shot(G.body, "goalReplay", t, {
						...at,
						db: G.replayDb
					});
					this.shot(G.crack, "goalReplayCrack", t, { db: G.replayDb });
					this.shot(G.crackle, "goalReplayCrackle", t, { db: G.replayDb });
					return;
				}
				const fp = s.match ? 0 : MIX.crowd.freeplayReactDb;
				this.shot(G.crack, "goalCrack", t);
				this.shot(G.crackle, "goalCrackle", t);
				this.shot(G.body, "goalBody", t, at);
				this.shot(G.sub, "goalSub", t);
				this.shot(G.horn, "goalHorn", t + G.hornDelay);
				this.shot(MIX.ball.net, "ballNet", t, at);
				this.shot(G.roar, "crowdRoar", t + G.roarDelay, {
					bus: "crowd",
					db: fp
				});
				this.duck(t, G.duck);
				this.excHold = 1;
				this.pendingOoh = -1;
				this.lastReact = t;
				return;
			}
			case "overtime":
				this.shot(MIX.match.overtime, "overtime", t);
				this.excHold = Math.max(this.excHold, .8);
				return;
			case "ended":
				this.shot(MIX.match.whistleFinal, "whistle", t, { bus: "crowd" });
				this.shot(MIX.match.endHorn, "endHorn", t + MIX.match.endHornDelay);
				this.lastReact = -100;
				this.react(MIX.crowd.cheer, "crowdCheer", t + .6, 3);
				this.excHold = 1;
				return;
			case "cut":
				this.cut(t);
				return;
			case "reset":
				this.kickoffs = 0;
				this.excHold = 0;
				this.cut(t);
				return;
			case "ui":
				this.shot(MIX.ui[e.name], "ui:" + e.name, t);
				return;
		}
	}
	frame(s, t) {
		const dt = this.lastT < 0 ? 1 / 60 : clamp(t - this.lastT, .001, .1);
		this.lastT = t;
		const solo = this.opts.solo;
		const sfx = vol(s.vSfx);
		set(this.master, vol(s.vMaster), t, .03);
		set(this.bus.sfx.gain, !solo || solo === "sfx" ? sfx * db(MIX.bus.sfx) : 0, t, .03);
		set(this.bus.engine.gain, !solo || solo === "engine" ? sfx * db(MIX.bus.engine) : 0, t, .03);
		set(this.bus.ui.gain, !solo || solo === "sfx" ? sfx * db(MIX.bus.ui) : 0, t, .03);
		set(this.bus.crowd.gain, !solo || solo === "crowd" ? vol(s.vCrowd) * db(MIX.bus.crowd) : 0, t, .03);
		set(this.bus.music.gain, !solo || solo === "music" ? vol(s.vMusic) * db(MIX.bus.music) : 0, t, .03);
		const L = this.listener;
		if (L) {
			set(L[0], s.lx, t, .02);
			set(L[1], s.ly, t, .02);
			set(L[2], s.lz, t, .02);
			set(L[3], s.fx, t, .02);
			set(L[4], s.fy, t, .02);
			set(L[5], s.fz, t, .02);
			set(L[6], s.ux, t, .02);
			set(L[7], s.uy, t, .02);
			set(L[8], s.uz, t, .02);
		} else {
			const l = this.ctx.listener;
			l.setPosition(s.lx, s.ly, s.lz);
			l.setOrientation(s.fx, s.fy, s.fz, s.ux, s.uy, s.uz);
		}
		this.replay = s.replay;
		const slow = s.replay ? 1 - (1 - clamp(s.replaySpeed, .1, 1)) * MIX.replay.pitch : 1 - (1 - clamp(s.timeScale, .1, 1)) * MIX.slowmo.pitch;
		this.worldRate += (slow - this.worldRate) * (1 - Math.exp(-dt / .08));
		if (s.paused !== this.paused) {
			this.paused = s.paused;
			this.stats.pauses++;
			this.note(t, s.paused ? "pause" : "resume");
		}
		const open = !s.paused && t >= this.gateHold;
		set(this.gate, open ? 1 : 0, t, s.paused ? MIX.pause.fade : open ? .04 : MIX.cut.fade);
		set(this.loopTone, s.replay ? MIX.replay.lowpass : 2e4, t, .05);
		set(this.loopLevel, s.replay ? db(MIX.replay.loopsDb) : 1, t, .05);
		this.ensureCars(s, t);
		for (let i = 0; i < this.cars.length; i++) this.updateCar(this.cars[i], s.cars[i], s, t, dt);
		this.snapRevs = false;
		this.updateCrowd(s, t, dt);
		set(this.musicLevel, db(s.menu || s.paused || s.phase === "ended" ? MIX.music.menuDb : MIX.music.playDb), t, MIX.music.levelTc);
		const vs = this.voices;
		for (let i = vs.length - 1; i >= 0; i--) if (vs[i].end <= t) {
			vs[i] = vs[vs.length - 1];
			vs.pop();
		}
		this.last = s;
	}
	updateCrowd(s, t, dt) {
		const C = MIX.crowd, A = this.opts.arena;
		if (!this.murmur) {
			this.murmur = this.loop(C.murmur.file, this.bus.crowd.node, t);
			const lp = this.ctx.createBiquadFilter();
			lp.type = "lowpass";
			lp.Q.value = .5;
			this.chantF = P(lp.frequency, C.chant.lpCalm);
			lp.connect(this.bus.crowd.node);
			this.chant = this.loop(C.chant.file, lp, t);
		}
		let target = C.base;
		if (s.replay) target = C.replay;
		else if (s.phase === "countdown") target = C.countdown;
		else if (s.phase === "playing" && !s.ballGone) {
			const side = Math.abs(s.bvz) > 1 ? Math.sign(s.bvz) : s.bz >= 0 ? 1 : -1;
			const dz = side * A.halfLen - s.bz;
			const dist = Math.sqrt(s.bx * s.bx + dz * dz);
			const prox = 1 - smooth(C.proxNear, C.proxFar, dist);
			const toward = Math.max(0, s.bvz * side);
			const spd = Math.min(1, toward / C.speedFull);
			let shot = 0;
			if (toward > C.shotSpeed) {
				const tt = Math.abs(dz) / toward;
				if (tt < C.shotTime) {
					const xAt = s.bx + s.bvx * tt;
					const yAt = s.by + s.bvy * tt - .5 * A.gravity * tt * tt;
					if (Math.abs(xAt) < A.goalHalfW + .5 && yAt < A.goalH + .5) {
						shot = 1;
						this.shotOnTarget = t;
					}
				}
			}
			target = clamp(C.base + .5 * prox + .45 * spd * prox + .2 * spd + .5 * shot, 0, 1);
		}
		this.excitement += (target - this.excitement) * (1 - Math.exp(-dt / (target > this.excitement ? C.up : C.down)));
		this.excHold *= Math.exp(-dt / C.goalHold);
		const exc = Math.max(this.excitement, this.excHold);
		if (this.pendingOoh > 0 && t >= this.pendingOoh) {
			this.pendingOoh = -1;
			if (s.phase === "playing") this.react(C.ooh, "crowdOoh", t);
		}
		const m = s.match;
		set(this.murmur.gain, db(m ? C.murmur.matchDb : C.murmur.freeplayDb), t, .5);
		const chantDb = C.chant.calmDb + (C.chant.excitedDb - C.chant.calmDb) * exc + (m ? 0 : C.chant.freeplayDb);
		set(this.chant.gain, db(chantDb), t, .15);
		set(this.chantF, C.chant.lpCalm * Math.pow(C.chant.lpExcited / C.chant.lpCalm, exc), t, .15);
	}
	playerRev() {
		return this.cars[this.last.player]?.rev ?? 0;
	}
	voiceCount(t) {
		let n = 0;
		for (const v of this.voices) if (v.end > t) n++;
		return n;
	}
	loopCount() {
		let n = 2;
		for (const c of this.cars) n += c.layers.length + (c.idle ? 1 : 0) + 2 + (c.roll ? 1 : 0);
		return n;
	}
};
function airCutoff(dist) {
	const S = MIX.space;
	return S.airFull / (1 + dist / S.airHalf);
}
function softClipCurve(knee, ceiling) {
	const n = 8193;
	const c = new Float32Array(n);
	for (let i = 0; i < n; i++) {
		const x = (i / 8192 * 2 - 1) * 2;
		const a = Math.abs(x);
		const y = a <= knee ? a : knee + (ceiling - knee) * Math.tanh((a - knee) / (ceiling - knee));
		c[i] = Math.sign(x) * y;
	}
	return c;
}
async function measureTrims() {
	const one = async (c) => {
		const sr = 48e3, n = sr / 2;
		const ctx = new OfflineAudioContext(1, n, sr);
		const buf = ctx.createBuffer(1, n, sr);
		const d = buf.getChannelData(0);
		const amp = .002;
		for (let i = 0; i < n; i++) d[i] = amp * Math.sin(2 * Math.PI * 1e3 * i / sr);
		const src = ctx.createBufferSource();
		src.buffer = buf;
		const comp = ctx.createDynamicsCompressor();
		comp.threshold.value = c.threshold;
		comp.knee.value = c.knee;
		comp.ratio.value = c.ratio;
		comp.attack.value = c.attack;
		comp.release.value = c.release;
		src.connect(comp).connect(ctx.destination);
		src.start();
		const out = (await ctx.startRendering()).getChannelData(0);
		let a = 0;
		for (let i = n / 2; i < n; i++) a += out[i] * out[i];
		const g = Math.sqrt(a / (n / 2)) / (amp / Math.SQRT2);
		return g > .05 && g < 20 ? 1 / g : 1;
	};
	return {
		comp: await one(MIX.master.comp),
		limiter: await one(MIX.master.limiter)
	};
}
//#endregion
//#region src/games/boostball/engine/audio/audio.ts
var HAVE = /* @__PURE__ */ new Set([
	"ball_bounce_1",
	"ball_bounce_2",
	"ball_bounce_3",
	"ball_bounce_4",
	"ball_hit_heavy_1",
	"ball_hit_light_1",
	"ball_hit_light_2",
	"ball_hit_light_3",
	"ball_hit_light_4",
	"ball_hit_medium_1",
	"ball_hit_medium_2",
	"ball_hit_medium_3",
	"ball_hit_medium_4",
	"chat_ping",
	"overtime_horn",
	"post_ding_1",
	"post_ding_2",
	"post_ding_3"
]);
var M = .5;
var CMS = 50;
var ARENA = {
	halfLen: ARENA$1.halfY * M,
	goalHalfW: ARENA$1.goalHalfW * M,
	goalH: ARENA$1.goalH * M,
	gravity: 13 * M
};
var url = (path) => new URL(`${ASSETS}${path}`, document.baseURI).href;
var AudioSystem = class AudioSystem {
	static instance = null;
	static ui(name) {
		AudioSystem.instance?.ui(name);
	}
	ctx = null;
	mixer = null;
	buffers = /* @__PURE__ */ new Map();
	trims = {
		comp: 1,
		limiter: 1
	};
	loaded = false;
	failed = [];
	rec = null;
	music = null;
	snap = makeSnap();
	analyser = null;
	meterBuf = null;
	hiddenPause = false;
	get nowPlaying() {
		const t = this.music?.track;
		return t ? {
			title: t.title,
			author: t.author
		} : null;
	}
	next() {
		if (this.ctx && this.music) this.music.next(this.ctx.currentTime);
	}
	ui(name) {
		this.send({
			k: "ui",
			name
		});
	}
	get running() {
		return !!this.mixer && this.ctx?.state === "running";
	}
	/** The game closed: stop every sound it made (the shared sound player itself carries on for the site). */
	dispose() {
		this.disposed = true;
		try {
			this.mixer?.masterOut?.disconnect();
		} catch {}
		this.mixer = null;
		if (AudioSystem.instance === this) AudioSystem.instance = null;
		for (const type of [
			"keydown",
			"pointerdown",
			"touchend"
		]) window.removeEventListener(type, this.unlockFn, { capture: true });
		document.removeEventListener("visibilitychange", this.visFn);
	}
	disposed = false;
	unlockFn = () => this.unlock();
	visFn = () => this.onVisibility();
	async init() {
		AudioSystem.instance = this;
		window.__audio = this;
		for (const type of [
			"keydown",
			"pointerdown",
			"touchend"
		]) window.addEventListener(type, this.unlockFn, {
			capture: true,
			passive: true
		});
		document.addEventListener("visibilitychange", this.visFn);
		const dec = new OfflineAudioContext(2, 1, 48e3);
		const [trims] = await Promise.all([measureTrims().catch(() => ({
			comp: 1,
			limiter: 1
		})), ...soundFiles().filter((n) => HAVE.has(n)).map(async (name) => {
			try {
				const r = await fetch(url(`audio/sfx/${name}.opus`));
				if (!r.ok) throw new Error(String(r.status));
				this.buffers.set(name, await dec.decodeAudioData(await r.arrayBuffer()));
			} catch {
				this.failed.push(name);
			}
		})]);
		this.trims = trims;
		this.loaded = true;
		if (this.failed.length) console.warn("audio: could not load", this.failed.join(", "));
		this.build();
	}
	unlock() {
		if (!this.ctx) {
			this.ctx = sharedAudio();
			if (!this.ctx) return;
		}
		if (this.ctx.state !== "running" && !document.hidden) this.ctx.resume().then(() => this.build(), () => {});
		else this.build();
	}
	build() {
		if (this.disposed || this.mixer || !this.ctx || !this.loaded || this.ctx.state !== "running") return;
		this.mixer = new Mixer(this.ctx, this.buffers, this.mixerOptions());
		this.music = null;
	}
	mixerOptions() {
		return {
			trims: this.trims,
			arena: ARENA,
			seed: Math.random() * 1e9 | 0
		};
	}
	onVisibility() {
		const ctx = this.ctx;
		if (!ctx) return;
		if (document.hidden) {
			if (ctx.state === "running" && this.mixer) {
				this.hiddenPause = true;
				this.mixer.masterOut?.disconnect();
			}
		} else if (this.hiddenPause) {
			this.hiddenPause = false;
			this.mixer?.masterOut?.connect(ctx.destination);
		}
	}
	send(e) {
		const m = this.mixer, ctx = this.ctx;
		if (!m || !ctx || ctx.state !== "running") return;
		const t = ctx.currentTime;
		if (this.rec) this.rec.events.push({
			t,
			e
		});
		m.event(e, t);
	}
	onReset() {
		this.send({ k: "reset" });
	}
	onWorldEvent(e, game) {
		if (!this.mixer) return;
		const rp = game.replaying;
		switch (e.type) {
			case "ballHit":
				this.send({
					k: "ballHit",
					car: e.car,
					speed: e.speed * CMS,
					x: e.pos.x * M,
					y: e.pos.z * M,
					z: e.pos.y * M,
					rp
				});
				break;
			case "ballBounce":
				this.send({
					k: "ballBounce",
					speed: e.speed * CMS,
					x: e.pos.x * M,
					y: e.pos.z * M,
					z: e.pos.y * M,
					ny: e.normal.z,
					nz: e.normal.y,
					rp
				});
				break;
			case "carImpact": {
				const n = rp ? null : game.world.cars[e.car]?.worldContact.normal;
				this.send({
					k: "carImpact",
					car: e.car,
					speed: e.speed * CMS,
					x: e.pos.x * M,
					y: e.pos.z * M,
					z: e.pos.y * M,
					ny: n ? n.z : 0,
					rp
				});
				break;
			}
			case "bump":
				this.send({
					k: "bump",
					car: e.car,
					speed: e.speed * CMS,
					x: e.pos.x * M,
					y: e.pos.z * M,
					z: e.pos.y * M,
					rp
				});
				break;
			case "demo":
				this.send({
					k: "demo",
					car: e.other,
					x: e.pos.x * M,
					y: e.pos.z * M,
					z: e.pos.y * M,
					rp
				});
				break;
			case "pad": {
				const p = game.world.pads[e.pad];
				if (p) this.send({
					k: "pad",
					car: e.car,
					big: e.big,
					x: p.x * M,
					y: p.z * M,
					z: p.y * M,
					rp
				});
				break;
			}
		}
	}
	onCarEvent(car, e, game) {
		if (!this.mixer) return;
		this.send({
			k: "car",
			car: car.id,
			type: e.type,
			value: (e.value ?? 0) * CMS,
			rp: game.replaying
		});
	}
	onMatchEvent(e, game) {
		if (!this.mixer) return;
		switch (e.type) {
			case "countdown":
				this.send({
					k: "countdown",
					n: e.n
				});
				break;
			case "goal":
				this.send({
					k: "goal",
					x: e.pos.x * M,
					y: e.pos.z * M,
					z: e.pos.y * M,
					rp: game.replaying
				});
				break;
			case "overtime":
				this.send({ k: "overtime" });
				break;
			case "ended":
				this.send({ k: "ended" });
				break;
			case "message":
				if (/^\d+$/.test(e.text)) this.send({ k: "tick" });
				break;
			case "kickoffReset":
			case "replayStart":
			case "replayEnd": this.send({ k: "cut" });
		}
	}
	frame(game) {
		if (!this.running) {
			if (this.ctx?.state !== "running" && !document.hidden) {
				const pads = navigator.getGamepads ? navigator.getGamepads() : [];
				for (const p of pads) {
					if (!p) continue;
					for (const b of p.buttons) if (b.pressed) {
						this.unlock();
						break;
					}
				}
			}
			return;
		}
		const ctx = this.ctx, mixer = this.mixer;
		const s = this.snap;
		const v = game.view;
		if (v) {
			s.lx = v.pos.x * .01;
			s.ly = v.pos.z * .01;
			s.lz = v.pos.y * .01;
			s.fx = v.forward.x;
			s.fy = v.forward.z;
			s.fz = v.forward.y;
			s.ux = v.up.x;
			s.uy = v.up.z;
			s.uz = v.up.y;
		}
		const cars = game.world.cars;
		const replay = game.replaying;
		const frozen = game.match.frozenCars && !replay;
		s.nCars = cars.length;
		s.player = game.player.id;
		while (s.cars.length < cars.length) s.cars.push(makeCarSnap());
		for (let i = 0; i < cars.length; i++) {
			const c = cars[i], o = s.cars[i], vis = game.visuals[i];
			const p = vis ? vis.pos : c.body.pos;
			const vel = c.body.vel, r = c.right;
			o.x = p.x * M;
			o.y = p.z * M;
			o.z = p.y * M;
			o.speed = Math.sqrt(vel.x * vel.x + vel.y * vel.y + vel.z * vel.z) * M;
			o.lat = Math.abs(vel.x * r.x + vel.y * r.y + vel.z * r.z) * M;
			o.boosting = c.isBoosting;
			o.onGround = c.isOnGround;
			o.handbrake = c.handbrakeVal;
			o.demoed = c.isDemoed;
			o.frozen = frozen;
			o.onFoot = !!vis?.root.userData.panda;
			if (replay) o.throttle = c.controls.throttle;
			else if (frozen) o.throttle = c === game.player && !game.menuOpen ? game.lastInput?.controls.throttle ?? 0 : 0;
			else o.throttle = c.controls.throttle;
		}
		const b = game.ballPos, bv = game.world.ball.vel;
		s.bx = b.x * M;
		s.by = b.z * M;
		s.bz = b.y * M;
		s.bvx = bv.x * M;
		s.bvy = bv.z * M;
		s.bvz = bv.y * M;
		s.ballGone = game.world.ballGone;
		s.match = game.match.mode === "match";
		s.phase = game.match.phase;
		s.paused = game.paused;
		s.menu = game.menuOpen;
		s.timeScale = Math.min(1, game.match.timeScale * game.timeScale);
		s.replay = replay;
		s.replaySpeed = replay ? game.replay.speed : 1;
		const a = game.settings.audio;
		s.vMaster = a.master;
		s.vSfx = a.sfx;
		s.vMusic = a.music;
		s.vCrowd = a.crowd;
		const t = ctx.currentTime;
		mixer.frame(s, t);
		const music = this.music;
		music?.update(game.menuOpen && !game.paused ? "menu" : "match", game.paused, t);
		if (this.rec && music) {
			this.rec.frames.push({
				t,
				s: structuredClone(s)
			});
			const m = music.position();
			const last = this.rec.music[this.rec.music.length - 1];
			if (m && (!last || last.file !== m.file)) this.rec.music.push({
				t,
				file: m.file,
				at: m.at
			});
		}
	}
	record(on) {
		const r = this.rec;
		this.rec = on ? {
			frames: [],
			events: [],
			music: []
		} : null;
		if (this.mixer) this.mixer.log = on ? [] : null;
		return r;
	}
	soundLog() {
		return this.mixer?.log ?? [];
	}
	meter() {
		if (!this.mixer || !this.ctx) return {
			peak: 0,
			rms: 0
		};
		if (!this.analyser) {
			this.analyser = this.ctx.createAnalyser();
			this.analyser.fftSize = 2048;
			this.mixer.output.connect(this.analyser);
			this.meterBuf = /* @__PURE__ */ new Float32Array(2048);
		}
		this.analyser.getFloatTimeDomainData(this.meterBuf);
		let peak = 0, sq = 0;
		for (const x of this.meterBuf) {
			peak = Math.max(peak, Math.abs(x));
			sq += x * x;
		}
		return {
			peak,
			rms: Math.sqrt(sq / 2048)
		};
	}
	debug() {
		const m = this.mixer, ctx = this.ctx;
		return {
			state: ctx?.state ?? "none",
			sampleRate: ctx?.sampleRate ?? 0,
			loaded: this.loaded,
			buffers: this.buffers.size,
			failed: this.failed,
			trims: this.trims,
			voices: m && ctx ? m.voiceCount(ctx.currentTime) : 0,
			loops: m ? m.loopCount() : 0,
			stats: m?.stats ?? null,
			excitement: m?.excitement ?? 0,
			music: this.music?.debug() ?? null,
			nowPlaying: this.nowPlaying
		};
	}
};
//#endregion
export { ARENA, AudioSystem };
